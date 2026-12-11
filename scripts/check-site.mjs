// Fails when the website or README is out of step with the repo:
// a skill, hook or the rules file missing from the site, a site entry with no
// file behind it, or a skill/hook count that no longer matches.
// Run: node scripts/check-site.mjs
import { readFileSync, readdirSync, existsSync } from "node:fs";

const root = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(root + p, "utf8");
const site = read("site/index.html");
const readme = read("README.md");

const repo = new Map();
for (const d of readdirSync(root + "skills"))
  if (existsSync(`${root}skills/${d}/SKILL.md`)) repo.set(d, "skill");
for (const f of readdirSync(root + "hooks"))
  if (f.endsWith(".js")) repo.set(f.slice(0, -3), "hook");
if (existsSync(root + "rules/CLAUDE.md")) repo.set("rules", "rules");

const onSite = new Map(
  [...site.matchAll(/\["([a-z0-9-]+)","(skill|hook|rules)",/g)].map((m) => [m[1], m[2]]),
);

const errors = [];
for (const [name, kind] of repo)
  if (onSite.get(name) !== kind) errors.push(`${kind} "${name}" is in the repo but not listed on the site as a ${kind}`);
for (const [name, kind] of onSite)
  if (!repo.has(name)) errors.push(`site lists ${kind} "${name}" but the repo has no such file`);

const count = (k) => [...repo.values()].filter((v) => v === k).length;
const checks = [
  ["skills", count("skill"), [...site.matchAll(/\b(\d+) skills\b/g), ...readme.matchAll(/badge\/skills-(\d+)/g)]],
  ["hooks", count("hook"), [...site.matchAll(/\b(\d+) hooks\b/g), ...readme.matchAll(/badge\/hooks-(\d+)/g)]],
];
for (const [what, n, found] of checks)
  for (const m of found)
    if (+m[1] !== n) errors.push(`"${m[0]}" says ${m[1]} ${what}, the repo has ${n}`);

if (errors.length) {
  console.error([...new Set(errors)].map((e) => "- " + e).join("\n"));
  process.exit(1);
}
console.log(`site and README match the repo: ${count("skill")} skills, ${count("hook")} hooks, rules`);
