#!/usr/bin/env node
'use strict';

/**
 * A PR that changes what people see must show it: before and after images in
 * the PR body, or one line saying why there is nothing to show.
 *
 * The rule lived in memory and was still re-asked, so it runs here instead.
 *
 * PostToolUse on Bash after `gh pr create`: exit 2 tells the model to add the
 * images now (the PR has to exist before images can be uploaded to it).
 * PreToolUse on Bash before `gh pr merge`: exit 2 blocks the merge.
 * Any failure to read the PR lets the call through.
 */

const fs = require('fs');
const { execFileSync } = require('child_process');

const VISUAL_FILE = /\.(tsx|jsx|vue|svelte|astro|html|css|scss|svg)$/i;
const NOT_VISUAL_PATH = /(^|\/)(__tests__|tests?|e2e|stories|\.storybook)\/|\.(test|spec|stories)\.[a-z]+$/i;
const HAS_IMAGE = /<img\s|!\[[^\]]*\]\(|user-attachments\/assets\//i;
const WAIVER = /no visual change/i;

let input;
try {
  input = JSON.parse(fs.readFileSync(0, 'utf8'));
} catch {
  process.exit(0);
}
if (input.tool_name !== 'Bash') process.exit(0);
const command = (input.tool_input && input.tool_input.command) || '';
const event = input.hook_event_name || '';

const isCreate = /\bgh\s+pr\s+create\b/.test(command);
const merge = command.match(/\bgh\s+pr\s+merge\b([^\n;&|]*)/);
if (event === 'PostToolUse' && !isCreate) process.exit(0);
if (event === 'PreToolUse' && !merge) process.exit(0);
if (!isCreate && !merge) process.exit(0);

const args = ['pr', 'view'];
const rest = merge ? merge[1] : command;
const repo = rest.match(/(?:--repo|-R)[=\s]+([\w.-]+\/[\w.-]+)/);
if (merge) {
  const target = merge[1].replace(/(?:--repo|-R)[=\s]+\S+/, '').match(/\s(\d+|https:\/\/\S+)/);
  if (target) args.push(target[1]);
} else {
  const head = command.match(/--head[=\s]+([\w./-]+)/);
  if (head) args.push(head[1]);
}
if (repo) args.push('--repo', repo[1]);
args.push('--json', 'body,url,files,author,headRefName');

let pr;
try {
  pr = JSON.parse(
    execFileSync('gh', args, { cwd: input.cwd || process.cwd(), encoding: 'utf8', timeout: 15000, stdio: ['ignore', 'pipe', 'ignore'] }),
  );
} catch {
  process.exit(0);
}

// A release PR (main into production) carries other PRs' work, not its own.
if (/^(main|master|develop)$/.test(pr.headRefName || '')) process.exit(0);

const visual = (pr.files || []).map((f) => f.path).filter((p) => VISUAL_FILE.test(p) && !NOT_VISUAL_PATH.test(p));
if (visual.length === 0) process.exit(0);
const body = pr.body || '';
if (HAS_IMAGE.test(body) || WAIVER.test(body)) process.exit(0);

// Only PRs opened from this account: a colleague's PR is theirs to illustrate.
try {
  const me = execFileSync('gh', ['api', 'user', '-q', '.login'], { encoding: 'utf8', timeout: 10000, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  if (me && pr.author && pr.author.login && pr.author.login !== me) process.exit(0);
} catch {
  // unknown author: keep the check
}

process.stderr.write(
  `${pr.url} changes ${visual.length} file(s) people can see (first: ${visual[0]}) but its body has no before and after images.\n` +
    (merge ? 'Merge blocked. ' : '') +
    'Add before and after images to the PR body now, taken from the real app. ' +
    'If nothing visible changed, add one line to the body: "No visual change: <why>".\n',
);
process.exit(2);
