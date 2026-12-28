<p align="center">
  <a href="https://shurutech.github.io/goated-skills-pack/"><img src="assets/banner.gif" alt="goated-skills-pack: Your agent says the tests pass. Make it show you. 20 skills, 7 hooks and always-on rules for Claude Code, Codex, Cursor and Gemini CLI." width="100%"></a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-5fae8c"></a>
  <img alt="20 skills" src="https://img.shields.io/badge/skills-20-7d93c9">
  <img alt="7 hooks" src="https://img.shields.io/badge/hooks-7-e0784f">
  <img alt="Works with Claude Code, Codex, Cursor, Gemini CLI" src="https://img.shields.io/badge/works%20with-Claude%20Code%20%C2%B7%20Codex%20%C2%B7%20Cursor%20%C2%B7%20Gemini%20CLI-555">
</p>

**Make your AI coding agent check before it claims, plan before it builds, and get reviewed by fresh eyes.** Skills, hooks and rules for Claude Code and other agent harnesses. MIT-licensed, not tied to any project, built from hundreds of real sessions.

**Website:** https://shurutech.github.io/goated-skills-pack/

**Jump to:** [Why](#why) · [Quick start](#quick-start) · [How it fits together](#how-it-fits-together) · [Find what you need](#find-what-you-need) · [Skills](#skills) · [Hooks](#hooks) · [Rules](#rules) · [Other harnesses](#other-harnesses) · [More](#more)

---

## Why

AI agents keep failing in the same few ways. Each piece of this pack exists because one of these kept happening.

| The agent... | What stops it |
|---|---|
| says **"tests pass"** without running them | [`claim-guard`](hooks/claim-guard.js) hook, `[V]`/`[I]` [rules](rules/CLAUDE.md) |
| **changes its answer** as soon as you ask "are you sure?" | [`verify-claim`](skills/verify-claim/SKILL.md), [`anti-sycophancy`](skills/anti-sycophancy/SKILL.md) |
| **pushes a PR** that then needs four follow-up fixes | [`plan-contract`](skills/plan-contract/SKILL.md), [`ship-pr`](skills/ship-pr/SKILL.md), [`ci-push-guard`](hooks/ci-push-guard.js) |
| lets the **docs drift** away from the code | [`doc-sync`](skills/doc-sync/SKILL.md) |
| hands you a **plan nobody tested** | [`research-and-attack`](skills/research-and-attack/SKILL.md) |
| explains things as a **wall of text** | [`clear-explainer`](skills/clear-explainer/SKILL.md) |

## Quick start

```bash
git clone https://github.com/shurutech/goated-skills-pack
cd goated-skills-pack

./install.sh                                # all skills
./install.sh verify-claim anti-sycophancy   # or just a few
./install.sh --hooks --rules                # plus hooks and rules
```

| To... | Do this |
|---|---|
| **Update** | `git pull && ./install.sh` |
| **Let your agent do it** | Tell it: *"Read AGENTS.md in this repo and set the pack up for my project."* |
| **Not on Claude Code?** | The skills use the open `SKILL.md` format. See [Other harnesses](#other-harnesses). |

> [!TIP]
> New here? Install [`verify-claim`](skills/verify-claim/SKILL.md) and [`anti-sycophancy`](skills/anti-sycophancy/SKILL.md) first. They need no setup and change how every answer is checked.

---

## How it fits together

Three layers. **Skills** are procedures the agent follows. **Hooks** are code that blocks a bad action even when the agent skips a procedure. **Rules** are habits that apply to every message.

```mermaid
flowchart TD
    REQ(["You: 'fix this' / 'build X'"]) --> INT{{issue-intake}}
    INT -- "medium or large change" --> PLAN[plan-contract]
    INT -- "small change" --> BUILD[feature builder<br/>frontend or backend]
    INT -- "assigned bugs" --> BUG[bugfix-loop]
    INT -- "redesign or responsive" --> MOD[module-loop]
    PLAN --> BUILD
    BUG --> BUILD
    MOD --> PLAN
    BUILD --> DOCS[doc-sync]
    DOCS --> SHIP[ship-pr]
    SHIP -- "after a deploy" --> VD[verify-deploy]

    BIZ(["You: 'how do we get customers?'"]) --> RES[research-and-attack]
    RES --> SAVE[("research/ folder<br/>sources, findings, attack")]
    SAVE -- "'explain it to me'" --> EXP[clear-explainer]
    VID(["You: 'make a video about this'"]) --> VS[video-styles]
    VS -- "of a product" --> PV[product-video]
    VS -- "to learn from" --> EXP
    WEB(["You: 'make a site for this'"]) --> PS[product-site]
    PS -- "the film" --> PV

    TUNE(["You: 'what do I keep repeating?'"]) --> WT[workflow-tune]
    WT --> FIX["memory, skills and rules<br/>tidied, backup first"]

    subgraph ALWAYS["Always on"]
        direction LR
        VER[verify-claim]
        ANTI[anti-sycophancy]
        RULES["rules: tag claims [V] or [I]"]
    end
```

---

## Find what you need

| I want to... | Use |
|---|---|
| Stop the agent folding when I ask "are you sure?" | [`verify-claim`](skills/verify-claim/SKILL.md) |
| Get an honest opinion, not agreement | [`anti-sycophancy`](skills/anti-sycophancy/SKILL.md) |
| Turn "fix this" or "build X" into a sized, de-duplicated task | [`issue-intake`](skills/issue-intake/SKILL.md) |
| Plan a medium or large change and have it attacked before coding | [`plan-contract`](skills/plan-contract/SKILL.md) |
| Build a frontend or backend feature end to end | [`frontend-feature-builder`](skills/frontend-feature-builder/SKILL.md) · [`backend-feature-builder`](skills/backend-feature-builder/SKILL.md) |
| Work through my assigned bugs one by one | [`bugfix-loop`](skills/bugfix-loop/SKILL.md) |
| Redesign a screen or make it responsive | [`module-loop`](skills/module-loop/SKILL.md) |
| Catch alignment, spacing and fit problems before the user does | [`ui-self-audit`](skills/ui-self-audit/SKILL.md) |
| Keep docs true after a code change | [`doc-sync`](skills/doc-sync/SKILL.md) |
| Review, run CI and merge my PRs safely | [`ship-pr`](skills/ship-pr/SKILL.md) (type `/ship-pr` or say "merge") |
| Check a deploy really works in a browser before calling it live | [`verify-deploy`](skills/verify-deploy/SKILL.md) |
| Research a business question and get a plan that survived an attack | [`research-and-attack`](skills/research-and-attack/SKILL.md) |
| Turn research into a page, guide or film I can learn from | [`clear-explainer`](skills/clear-explainer/SKILL.md) |
| Pick a video style, get a story that was attacked first, and build it | [`video-styles`](skills/video-styles/SKILL.md) |
| Make or edit a demo video, product film or README GIF | [`product-video`](skills/product-video/SKILL.md) |
| Make a product website or landing page that shows what it does | [`product-site`](skills/product-site/SKILL.md) |
| Understand what a commit did and whether it was needed | [`commit-review`](skills/commit-review/SKILL.md) |
| Get a verified summary of what I shipped today | [`standup-summary`](skills/standup-summary/SKILL.md) |
| Block "tests pass" with nothing run | [`claim-guard`](hooks/claim-guard.js) hook |
| Block pushing or merging before CI is green | [`ci-push-guard`](hooks/ci-push-guard.js) · [`main-ci-gate`](hooks/main-ci-gate.js) hooks |

---

## Skills

### 1. Honesty: start here

These need no setup.

| Skill | Use it when | What it does |
|---|---|---|
| [`anti-sycophancy`](skills/anti-sycophancy/SKILL.md) | You want an honest review or push back on an answer | Judges your claim on its merits, gives the conclusion first, and holds its position unless you give a reason to change |
| [`verify-claim`](skills/verify-claim/SKILL.md) | You ask "are you sure?" or need a PR body checked against its diff | Restates the claim as a plain sentence and has isolated checkers try to disprove it from the source, instead of re-reading its own answer |

<details>
<summary><b>Real examples</b></summary>

- **anti-sycophancy:** asked to swap loading skeletons for spinners, it pointed out the real problem: two skeletons that didn't match the shape of the content.
- **verify-claim:** 11 checkers tested a plan's claims before any code was written. One was wrong: an endpoint didn't return a field the plan relied on, so "no backend change needed" was withdrawn.

</details>

### 2. Build workflow: from "fix this" to a merged PR

Use the whole chain or pick pieces.

```mermaid
flowchart LR
    A["issue-intake<br/>ask, size, de-duplicate"] --> B["plan-contract<br/>plan, attack, freeze"]
    B --> C["feature builder<br/>build and prove it"]
    C --> D["doc-sync<br/>docs match code"]
    D --> E["ship-pr<br/>review, CI, PR;<br/>merge on your word"]
    E --> G["verify-deploy<br/>open the deployed site,<br/>check pages and the change"]
    F["bugfix-loop<br/>assigned bugs"] --> C
```

| Skill | Use it when | What it does |
|---|---|---|
| [`issue-intake`](skills/issue-intake/SKILL.md) | Any code-change request, before a branch or ticket exists | Asks all blocking questions at once, sizes the work, checks for duplicate tickets and open PRs, then routes it |
| [`plan-contract`](skills/plan-contract/SKILL.md) | The change touches queries, endpoints, permissions, migrations, deletes or renames | Investigates, checks claims against the code, writes per-file task cards, and has fresh agents attack the plan before it's frozen |
| [`frontend-feature-builder`](skills/frontend-feature-builder/SKILL.md) · [`backend-feature-builder`](skills/backend-feature-builder/SKILL.md) | Building or fixing a feature | Reuses what exists, verifies the API contract field by field, and proves the change in a real browser or with a real request. Reference stacks: Next.js and FastAPI |
| [`bugfix-loop`](skills/bugfix-loop/SKILL.md) | "Fix my assigned bugs" | Pulls bugs from Linear, Jira or GitHub Issues and fixes them one branch at a time, each verified by exercising it and leaving a permanent test built from the reporter's steps |
| [`doc-sync`](skills/doc-sync/SKILL.md) | A change altered behaviour, routes or file names | One agent updates every doc citing the changed files; a second, told the edits are wrong, checks them against the code |
| [`ship-pr`](skills/ship-pr/SKILL.md) | You type `/ship-pr` or say "merge" or "raise the PR" (it merges only on your word) | Fresh-eyes review, local CI on the exact commit, then PRs opened and merged bottom-up, each merge confirmed with git |
| [`verify-deploy`](skills/verify-deploy/SKILL.md) | A deploy just finished, or "is it working on staging?" | Opens the deployed site in a headless browser, loads your key pages plus the changed ones, fails on errors, failed requests, blank pages or a bounce to sign-in, then exercises the change itself |
| [`module-loop`](skills/module-loop/SKILL.md) | Redesigning one area of a web app, or making it responsive | Builds clickable variants inside the running app for you to pick from, then plans and ships the chosen one |
| [`ui-self-audit`](skills/ui-self-audit/SKILL.md) | Before handing back any visual change, or when you report a layout problem | Lists every section and state, measures edges, centring, fit and tap targets at eight screen sizes plus yours, writes the full list and fixes it in one pass. Then plays the critic: names the three complaints you would have and fixes those too |

<details>
<summary><b>Real examples</b></summary>

- **issue-intake:** found that two tickets for the requested work already existed, so nothing got built twice.
- **plan-contract:** the attack caught a typo path that would have wiped saved data, a lookup missing its tenant scope, and an undo action without a permission check, all before any code existed.
- **doc-sync:** exists because a docs linter passed clean while about 60 facts in the docs were wrong.
- **ship-pr:** the review caught personal data on its way into an error tracker's logs, before merge.

</details>

> [!NOTE]
> The builders start with a **"Configure for your project"** table: test commands, default branch and so on. Fill it in once, or ask your agent to.

### 3. Research and plans: before anyone acts on them

```mermaid
flowchart TB
    subgraph S1["1. Research"]
        direction LR
        G["Ground in<br/>the product"] --> Q["Ask blocking<br/>questions once"] --> R["4 agents research:<br/>market, tactics,<br/>customer quotes, gaps"] --> D["Check their claims,<br/>save the research,<br/>draft the plan"]
    end
    subgraph S2["2. Attack and publish"]
        direction LR
        A["4 fresh agents attack:<br/>buyer, CFO,<br/>code and legal, pre-mortem"] --> V["Verify the attack,<br/>revise"] --> A2["2 more agents attack<br/>the finished page"] --> P["Check readers, private<br/>notes, copies; publish"]
    end
    S1 --> S2
```

| Skill | Use it when | What it does |
|---|---|---|
| [`research-and-attack`](skills/research-and-attack/SKILL.md) | Go-to-market, converting leads, pricing, positioning, competitors, customer feedback, or "attack this plan" | Grounds itself in what the product already does and promises, researches in parallel, drafts a plan, has four fresh agents attack it, and fact-checks the finished page before it goes live |
| [`clear-explainer`](skills/clear-explainer/SKILL.md) | "Explain this to me", "too text heavy", "add a quiz", or you want an explainer page, film or plain PDF | Builds chapters in three layers (idea, picture, detail), with something to try and questions that explain their answers, then has a fresh reader say where it lost them. For films: samples first, script attacked before recording, every line checked against its frame |
| [`video-styles`](skills/video-styles/SKILL.md) | You want any video and have not picked a look, or a film looks generic or AI-made | Offers the three best of its 16 ready styles for the topic, plans the story from a list of what the viewer looks for, has fresh agents attack it, then builds it from a recipe: 3D worlds, drawn scenes, Manim, chalk or comic. Includes a builder for a style page that plays your own rendered clips |
| [`product-video`](skills/product-video/SKILL.md) | "Make a demo video", "add sound", "cut this down", or you want a product film or README GIF | Offers 3 stories to pick from, runs the real product and records it, explains it with simple animation, a voice, music and optional captions, then reads the finished frames in order. Includes a terminal recorder and a clip maker |
| [`product-site`](skills/product-site/SKILL.md) | "Make a site for this", "the page looks empty", "make it pop", or you want a landing page, share image or website film that loads fast | Shows openings to pick from, puts install and copy in the first screen, acts out what the product does around one focal point, then checks its emptiest and busiest moments at four screen sizes before you see it |

<p align="center"><img src="assets/video-styles.jpg" alt="Nine of the video styles: a lock cut open, a marble machine, stitching on denim, a kitchen table, a lit door at night, an overhead projector, simple shapes on black, a detective board and a pixel game." width="100%"></p>

<details>
<summary><b>Real example</b></summary>

The attack cut a launch target that needed 3 times the normal trial conversion rate and removed a refund the Terms forbid. The second-round fact-check found that two "missing features" the plan wanted to build already existed in the code.

</details>

### 4. Everyday helpers

| Skill | Use it when | What it does |
|---|---|---|
| [`commit-review`](skills/commit-review/SKILL.md) | "Explain this commit" or "was this change needed?" | Explains it in plain English: what changed, whether it was needed, and whether frontend and backend agree |
| [`standup-summary`](skills/standup-summary/SKILL.md) | "What did I do today?" | A verified summary of what you shipped, built from GitHub and your tracker |
| [`workflow-tune`](skills/workflow-tune/SKILL.md) | "What do I keep repeating?", "clean up memory and skills", or once a month | Reads what you typed in past sessions, counts the nudges you repeat, finds unused or stale memories and skills, then fixes them with a backup first |

---

## Hooks

Skills are instructions, and agents sometimes skip instructions. **Hooks are code that blocks the action.** They're for Claude Code; wiring is in [`hooks/README.md`](hooks/README.md).

Where each hook fires in a normal change:

```mermaid
flowchart LR
    subgraph T["1. Tests, lint, build"]
        H1{{heavy-job-lock}}
    end
    subgraph C["2. git commit"]
        H2{{no-ai-attribution}}
    end
    subgraph P["3. Push, open PR"]
        direction TB
        H3{{ci-push-guard}}
        H4{{pr-claim-review}}
        H7{{pr-needs-images<br/>asks for images}}
    end
    subgraph M["4. Merge"]
        direction TB
        H5{{main-ci-gate}}
        H8{{pr-needs-images<br/>blocks without them}}
    end
    T --> C --> P --> M

    subgraph R["Every reply that says 'it works'"]
        H6{{claim-guard}}
    end
```

| Hook | Fires | Stops | Born from |
|---|---|---|---|
| [`claim-guard`](hooks/claim-guard.js) | When the agent finishes a reply | "Tests pass" with no output to prove it | Agents passing off a helper's test results as their own |
| [`pr-claim-review`](hooks/pr-claim-review.js) | After a PR is created or edited | PR descriptions that don't match the diff | It caught "removed everywhere" when the item was still in a side panel |
| [`ci-push-guard`](hooks/ci-push-guard.js) | Before `git push` / `gh pr create` | Pushing before local CI passes on that commit | A PR that needed four follow-up fixes |
| [`main-ci-gate`](hooks/main-ci-gate.js) | Before `gh pr merge` | Merging while main's CI is red | One day: 25 merges, 15 cancelled and 4 failed CI runs |
| [`heavy-job-lock`](hooks/heavy-job-lock.js) | Before tests, lint, typecheck, builds | Agents running heavy jobs in parallel | 6 parallel lint runs, load at 51 on 15 cores |
| [`no-ai-attribution`](hooks/no-ai-attribution.js) | Before commits, PRs, releases, comments | AI co-author lines | Teams that want a clean history |
| [`pr-needs-images`](hooks/pr-needs-images.js) | After a PR is opened, before it is merged | A visible change with no before and after images | Teams that review UI from the PR page |

> [!IMPORTANT]
> The repo-specific hooks (`ci-push-guard`, `main-ci-gate`, `heavy-job-lock`) stay **off until you name your repos** in their environment variables.

**Rough edge:** `claim-guard` also fires on quoted examples. Use its escape token when you're quoting.

---

## Rules

[`rules/CLAUDE.md`](rules/CLAUDE.md) holds always-on habits. The main ones:

| Rule | In practice |
|---|---|
| Tag every claim | **`[V]` verified** with proof, or **`[I]` inferred** with what would check it |
| Pushback isn't evidence | "Are you sure?" means re-check the source, not fold |
| Ask up front | All blocking questions at the start, each with a default |
| Fresh eyes review | Reviews go to a fresh agent, never the one that wrote the code |

Install with `./install.sh --rules`, or paste the file into your `AGENTS.md` / `GEMINI.md` / Cursor rules.

---

## Other harnesses

| Harness | How |
|---|---|
| **Claude Code** | `./install.sh` (add `--project` for `./.claude`, `--link` to symlink so `git pull` updates) |
| **Codex, Gemini CLI, OpenCode, Cursor, Windsurf, Copilot** | Copy `skills/*` into the harness's skills folder, or append `rules/CLAUDE.md` to its rules file. Step by step in [`AGENTS.md`](AGENTS.md) |
| **Hooks elsewhere** | Hooks are Claude Code only. Carry their intent over as rules, for example "never push without a green local CI run on this exact commit" |

---

## More

- **Pairs well with:** superpowers, marketing, three.js, motion design and other skills, all linked in [`THIRD_PARTY.md`](THIRD_PARTY.md).
- **Contributing:** PRs welcome. A new skill should come from a failure you actually saw and include one real example. No project-specific names. Also add it to the list in `site/index.html` and update the counts; `node scripts/check-site.mjs` (run on every PR) fails until the site list, the site's skill and hook counts and the README badge counts match the repo. It does not check the README tables, so add the skill there too.
- **License:** MIT. `anti-sycophancy` is adapted from [mskadu/opencode-agent-skills](https://github.com/mskadu/opencode-agent-skills) (MIT).
