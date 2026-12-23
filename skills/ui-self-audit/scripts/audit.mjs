// Usage: node audit.mjs <url> <out-dir> [dir-with-node_modules-holding-playwright]
// Per viewport: console errors, sideways scroll, text cut by the fold, sections
// off the shared content edges, small tap targets, and a full-page screenshot with edge and centre guides.
import { createRequire } from "module";
import { mkdirSync } from "fs";
const [url, out = "audit-out", pw = process.cwd()] = process.argv.slice(2);
if (!url) { console.error("usage: node audit.mjs <url> <out-dir> [playwright-dir]"); process.exit(2); }
const { chromium, devices } = createRequire(pw + "/")("playwright");
mkdirSync(out, { recursive: true });
// Phones use real mobile emulation (mobile viewport, touch, zoom-to-fit). A plain narrow
// desktop window hides overflow that makes a phone zoom the whole page out.
const VIEWPORTS = [[1920, 1080], [1440, 900], [1146, 675], [1280, 720], [768, 1024], "Pixel 7", "iPhone 13", "iPhone SE"];
const args = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
// Playwright's own browser first, then the installed Chrome when that was never downloaded.
const launch = () => chromium.launch({ args }).catch((e) => {
  if (!/Executable doesn't exist/.test(e.message)) throw e;
  return chromium.launch({ args, channel: "chrome" });
});
for (const v of VIEWPORTS) {
  const opts = typeof v === "string" ? devices[v] : { viewport: { width: v[0], height: v[1] } };
  const { width: w, height: h } = opts.viewport;
  const browser = await launch(); // fresh per size: many WebGL pages in one browser get blocked
  const context = await browser.newContext(opts);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(url, { waitUntil: "networkidle" });
  // smooth scrolling makes scrollTo() land late, so sideways scroll would read as none
  await page.addStyleTag({ content: "*{scroll-behavior:auto!important}" });
  // scroll through once so scroll-triggered content renders
  for (let y = 0; y < (await page.evaluate(() => document.body.scrollHeight)); y += h / 2) {
    await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(120);
  }
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400);
  const r = await page.evaluate(() => {
    const vis = (el) => { const s = getComputedStyle(el), b = el.getBoundingClientRect();
      return s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0 && b.width > 0 && b.height > 0; };
    // a section's columns: walk down single-child wrappers, then take the in-flow children
    const columns = (el) => { let c = el;
      while ([...c.children].filter(vis).length === 1) c = [...c.children].find(vis);
      return [...c.children].filter((k) => vis(k) && !["absolute", "fixed"].includes(getComputedStyle(k).position)); };
    const sections = [...document.querySelectorAll("header, section, footer")]
      .filter((s) => vis(s) && !s.parentElement.closest("header, section, footer")).map((s) => {
      let l = Infinity, r = -Infinity;
      for (const k of columns(s)) { const b = k.getBoundingClientRect(); l = Math.min(l, b.left); r = Math.max(r, b.right); }
      const b = s.getBoundingClientRect();
      return { id: s.id || s.className.split(" ")[0] || s.tagName, top: Math.round(b.top + scrollY), left: Math.round(l), right: Math.round(r) };
    });
    const cut = [...document.querySelectorAll("h1,h2,h3,p,a,button,pre,label")].filter(vis)
      .filter((el) => { const b = el.getBoundingClientRect(); return b.top < innerHeight && b.bottom > innerHeight; })
      .map((el) => el.textContent.trim().slice(0, 30));
    const small = [...document.querySelectorAll("a,button,input,select,[role=button]")].filter(vis)
      .map((el) => [el.textContent.trim().slice(0, 24) || el.getAttribute("aria-label") || el.tagName, el.getBoundingClientRect()])
      .filter(([, b]) => b.height < 44 || b.width < 44).map(([t, b]) => `${t} ${Math.round(b.width)}x${Math.round(b.height)}`);
    scrollTo(99999, 0); const sideways = scrollX > 0 || innerWidth > screen.width; scrollTo(0, 0);
    const layoutWidth = innerWidth;
    return { sideways, layoutWidth, sections, cut, small };
  });
  const edges = r.sections.filter((s) => isFinite(s.left));
  const mode = (xs) => xs.sort((a, b) => xs.filter((v) => v === b).length - xs.filter((v) => v === a).length)[0];
  const L = mode(edges.map((s) => s.left)), R = mode(edges.map((s) => s.right));
  console.log(`\n== ${typeof v === "string" ? v + " " : ""}${w}x${h}  errors:${errors.length}  sideways-scroll:${r.sideways}${r.layoutWidth > w ? ` (page lays out ${r.layoutWidth}px wide, phone zooms out)` : ""}  page edges ${L}..${R}, centre ${w / 2}`);
  if (r.cut.length) console.log("  text cut by the fold:", r.cut.join(" | "));
  for (const s of edges) {
    const off = (s.left + s.right) / 2 - w / 2; // a narrower block is fine when it is centred
    if ((s.left !== L || s.right !== R) && Math.abs(off) > 2)
      console.log(`  off the shared edges and not centred: ${String(s.id).padEnd(14)} ${s.left}..${s.right} (centre off by ${off.toFixed(0)}px)`);
  }
  if (w < 600 && r.small.length) console.log("  tap targets under 44px:", r.small.slice(0, 12).join(" | "));
  errors.slice(0, 5).forEach((e) => console.log("  error:", e));
  await page.evaluate(([L, R]) => { const d = document.createElement("div");
    d.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:2147483647";
    for (const [x, c] of [[L, "red"], [R, "red"], [innerWidth / 2, "#39f"]]) {
      const g = document.createElement("div"); g.style.cssText = `position:absolute;top:0;bottom:0;left:${x}px;width:1px;background:${c}`; d.appendChild(g); }
    document.body.style.position = "relative"; document.body.appendChild(d); }, [L, R]);
  // Phones (and any page whose full-page shot fails) get one shot per screen: a full-page
  // capture of a tall mobile page came back blank on software GL.
  const perScreen = async () => {
    const total = await page.evaluate(() => document.body.scrollHeight);
    for (let i = 0, y = 0; y < total; i++, y += h) {
      await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(250);
      await page.screenshot({ path: `${out}/${w}x${h}-screen${String(i).padStart(2, "0")}.png` });
    }
    await page.evaluate(() => scrollTo(0, 0));
  };
  if (typeof v === "string") await perScreen();
  else try { await page.screenshot({ path: `${out}/${w}x${h}-full.png`, fullPage: true }); } catch { await perScreen(); }
  await page.screenshot({ path: `${out}/${w}x${h}-fold.png` });
  await browser.close();
}
console.log(`\nScreenshots in ${out}. Open every one; the numbers do not replace looking.`);
