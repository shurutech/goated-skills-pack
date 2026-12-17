# Agent briefs

Fill the brackets. Every brief keeps: objective, scope, output cap, sources per claim, UNCONFIRMED marks, stop condition. Launch each group in one message with `run_in_background: true`. Never pass `model:`.

## Grounding

**Code inventory** (Explore agent)
> Read-only investigation of [repo paths]. Do not edit. Goal: inventory what already exists that affects [sales/growth/the question], so a plan does not recommend building what is there. Report with file:line: 1. signup and trial (length, can payment be taken today, what happens at trial end); 2. onboarding (checklist, sample data, emails, import); 3. referral or partner code; 4. outward surfaces customers' clients see; 5. where public leads are captured and stored; 6. analytics; 7. landing and compare pages. Say NOT FOUND with what you searched. Before saying something is missing, open the UI component or route that would hold it, not only the docs. Under 600 words. Stop when all are answered.

## Research (one message, all four)

**Market and competitors**
> Web research, read-only. Product: [one paragraph: what, who, price, stage, counts, today's date]. Research: 1. competitors [names]: current pricing, trial or free tier, target size, how they got early customers; 2. what buyers complain about and what triggers switching (reviews, forums); 3. where buyers gather for free (groups, podcasts, coaches, associations, events next quarter); 4. seasonality and when they buy. Under 900 words, sections 1-4, a URL for every claim, UNCONFIRMED where you couldn't. Stop when every section has something sourced.

**Tactics and benchmarks**
> Web research, read-only. Context: [stage, lead count, signups, budget, team, season]. Research: 1. converting a small lead list to first paying customers (founder-led, video, concierge, founding offers, pilots), with benchmarks; 2. seasonal timing; 3. cold or warm email rules (sender requirements, domains, volume, reply rates); 4. free acquisition channels for this kind of business; 5. trial-to-paid levers and benchmarks. Under 1000 words, numbered tactics with a URL and a number each, UNCONFIRMED where unverified.

**Voice of customer**
> Load and follow the `customer-research` skill. Audience: [who]. Goal: what they say they need, hate and pay for. Mine Reddit (try `site:reddit.com` searches), X, review sites, trade press and forums. Find verbatim quotes with URL and date on: pains, the tools they use and their complaints, attitudes to [AI, recording, the key fear], switching triggers and blockers, price, and their own words. If a site can't be opened, say so; mark search-snippet quotes as snippets; mark weak evidence WEAK. Never invent a quote. End with "5 things that should change how we sell", each tied to quotes. Under 1000 words.

**Feature gap**
> Read-only. Step 1: build our capability list from [product doc and module notes paths], noting anything partial. Step 2: competitors' features from their own pages and reviews. Output: A. a table of feature, us (yes, partial or no with doc path), who has it, and how much buyers care (with source); B. the top 5 gaps that block a sale; C. the top 5 things only we have, confirmed absent on competitor pages; D. gaps not worth building. A competitor page saying nothing is not proof they lack it. Under 900 words.

## Attack (one message, all four; each reads only the draft file)

Common header: `You are attacking a plan. Read [draft path]. Default to the plan failing when unsure. Output: up to 8 findings, each with the problem, evidence (URL or file:line), severity (high, med or low), and a concrete fix. Under 550 words. Stop there.`

- **Buyer:** "You are the buyer, [persona], in [season]. Find every place the plan misreads you: would you open, reply, book, switch, pay at [price] when [competitor prices]? What scares you (legal, AI, trust, timing)? Use web search for real buyer voice."
- **Money:** "Pricing, offer and money as a skeptical CFO. Attack the price against competitors per seat size, the offer against what is already promised publicly, the payment fallback (speed, fees, risk), refund and renewal law, and the target arithmetic with benchmark rates."
- **Execution, legal and code:** "Code at [paths], read-only, no DB, no network to users. Check every claim in the facts section against code (file:line). Check emailing this list (consent, unsubscribe, list age), call or data consent, sender domain, conflicts with the Terms and landing, and whether [team] can do the timeline. Up to 10 findings, under 600 words."
- **Pre-mortem and strategy:** "It is [date + 3 months] and the plan produced [bad outcome]. Rank the likely reasons (max 6). Then attack the audience, the wedge, channel order, and missing high-leverage free channels. Verify any forcing event the plan relies on. Up to 6 strategy findings, under 650 words."

## Second round on the finished pages, before publishing (step 8)

- **Fact-check:** "Refute task. Read [extracted text of the section]. Check every factual claim cold against [code paths] and the web. Default to REFUTED when you can't confirm. Check hard: [the 4-6 claims everything rests on]. Output a table: rule, verdict (CONFIRMED, REFUTED or PARTLY), evidence, corrected wording. Under 600 words."
- **Domain expert:** "Attack as a [role] who has done this [N] times. Which rules are wrong or mis-ranked, which contradict each other, what is missing that most moves the result at this stage (with a mechanism), and which are too vague to act on Monday? Up to 10 findings with exact replacement wording. Under 650 words."
