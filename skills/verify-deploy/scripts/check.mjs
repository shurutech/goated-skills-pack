#!/usr/bin/env node
// Open a deployed site in a headless browser and report what a user would hit.
// Usage: node check.mjs --url https://staging.example.com --paths /,/settings
//          [--storage session.json] [--signin /signin] [--ignore 'regex']
//          [--min-text 40] [--out <folder>]
// Paths and --signin are relative to --url, so --url https://host/app/ checks /app/settings.
// Exit 0: every page passed. Exit 1: a page failed. Exit 2: bad input or setup problem.
import { createRequire } from "node:module";
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function setupError(message) {
  console.error(message);
  process.exit(2);
}

const args = {};
for (let i = 2; i < process.argv.length; i += 2) {
  const key = process.argv[i];
  const value = process.argv[i + 1];
  if (!key.startsWith("--") || value === undefined || value.startsWith("--")) {
    setupError(`bad argument near "${key}"`);
  }
  args[key.slice(2)] = value;
}
if (!args.url || !args.paths) setupError("need --url and --paths (comma separated, e.g. /,/settings)");

let base, ignore, minText;
try {
  base = new URL(args.url);
  ignore = args.ignore ? new RegExp(args.ignore) : null;
} catch (err) {
  setupError(`bad --url or --ignore: ${err.message}`);
}
minText = Number(args["min-text"] ?? 40);
if (!Number.isFinite(minText) || minText < 0) setupError("--min-text must be a number");

const basePath = base.pathname.replace(/\/$/, "");
const under = (path) => basePath + (path.startsWith("/") ? path : `/${path}`);
const paths = args.paths.split(",").map((p) => p.trim()).filter(Boolean);
const signin = args.signin ? under(args.signin) : null;
// Screenshots of signed-in pages can hold private data: default outside any repo.
const out = args.out ?? mkdtempSync(join(tmpdir(), "verify-deploy-"));
// Query strings can carry tokens: never print them.
const bare = (url) => url.split(/[?#]/)[0];

// Resolve Playwright from the project being checked, not from this skill's folder.
const projectRequire = createRequire(join(process.cwd(), "noop.js"));
let chromium;
for (const name of ["playwright", "@playwright/test", "playwright-core"]) {
  try {
    ({ chromium } = projectRequire(name));
    break;
  } catch {}
}
if (!chromium) {
  setupError("Playwright not found from this folder. Run from a project that has it, or: npm i -D playwright && npx playwright install chromium");
}

let browser, context;
try {
  mkdirSync(out, { recursive: true });
  browser = await chromium.launch();
  context = await browser.newContext(args.storage ? { storageState: args.storage } : {});
} catch (err) {
  if (browser) await browser.close();
  setupError(`setup failed: ${err.message.split("\n")[0]}`);
}

const results = [];
for (const [index, path] of paths.entries()) {
  const page = await context.newPage();
  const problems = [];
  const keep = (text) => !ignore || !ignore.test(text);

  page.on("pageerror", (err) => keep(err.message) && problems.push(`js error: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error" && keep(msg.text())) problems.push(`console error: ${msg.text()}`);
  });
  page.on("requestfailed", (req) => {
    // ERR_ABORTED is the browser cancelling a request (link prefetch, navigation), not a failure.
    if (req.failure()?.errorText === "net::ERR_ABORTED") return;
    const line = `request failed: ${req.method()} ${bare(req.url())} (${req.failure()?.errorText})`;
    if (keep(line)) problems.push(line);
  });
  page.on("response", (res) => {
    const line = `HTTP ${res.status()}: ${res.request().method()} ${bare(res.url())}`;
    if (res.status() >= 400 && keep(line)) problems.push(line);
  });

  const target = new URL(under(path), base.origin);
  let status = "no response";
  try {
    const res = await page.goto(target.toString(), { waitUntil: "load", timeout: 30_000 });
    // Let late requests settle, but do not fail pages that poll or keep a socket open.
    await page.waitForLoadState("networkidle", { timeout: 5_000 }).catch(() => {});
    status = res ? res.status() : status;
    if (!res || res.status() >= 400) problems.unshift(`page answered ${status}`);
    const landed = new URL(page.url());
    if (landed.origin !== base.origin) {
      problems.unshift(`left the site: landed on ${bare(landed.toString())} (external sign-in or redirect)`);
    } else if (signin && landed.pathname.startsWith(signin) && !target.pathname.startsWith(signin)) {
      problems.unshift(`redirected to sign-in (${landed.pathname}): session missing or expired`);
    } else if (landed.pathname !== target.pathname) {
      problems.push(`note: landed on ${landed.pathname}`);
    }
    const text = (await page.locator("body").innerText().catch(() => "")).trim();
    if (text.length < minText) problems.unshift(`page looks blank (${text.length} characters of text)`);
  } catch (err) {
    problems.unshift(`did not load: ${err.message.split("\n")[0]}`);
  }

  const slug = bare(path).replace(/[^a-z0-9]+/gi, "_").replace(/^_+|_+$/g, "") || "root";
  const shot = join(out, `${String(index + 1).padStart(2, "0")}-${slug}.png`);
  await page.screenshot({ path: shot, fullPage: true }).catch(() => {});
  const failures = [...new Set(problems)].filter((p) => !p.startsWith("note: "));
  const notes = problems.filter((p) => p.startsWith("note: "));
  results.push({ path, status, failures, notes, shot });
  await page.close();
}
await browser.close();

let failed = 0;
for (const r of results) {
  const ok = r.failures.length === 0;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${r.path}  (status ${r.status}, screenshot ${r.shot})`);
  for (const p of [...r.failures.slice(0, 10), ...r.notes]) console.log(`      ${p}`);
  if (r.failures.length > 10) console.log(`      ...and ${r.failures.length - 10} more`);
}
console.log(`\n${results.length - failed}/${results.length} pages passed on ${base.origin}${basePath}`);
process.exit(failed ? 1 : 0);
