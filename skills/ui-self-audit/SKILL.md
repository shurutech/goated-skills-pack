---
name: ui-self-audit
description: Use before handing back, publishing or opening a PR for any visual change (a page, landing site, component, artifact, redesign, responsive fix), and whenever the user reports a spacing, alignment, centering, overlap, sizing or "doesn't fit my screen" problem. Also use when the user says "look at it yourself", "why do I have to point this out", "make it perfect", "aligned", "symmetrical" or sends a screenshot of a layout defect.
---

# UI self-audit

The user should never be the one to find a misaligned column, a cramped gap or
an oversized icon. Before any visual change goes back, assess the **whole page**,
in **every state**, at **the user's real screen**, by **measurement and by eye**,
write the list, then fix it in one pass.

## Why this exists

Real failure, one session: the user had to report, one screenshot at a time, a
cramped caption gap, uneven button gaps, text bleeding under a pinned element on
phone, a hero that overflowed their 1146×675 laptop, a check icon that ballooned
in the "Copied" state, each section splitting its columns at a different point,
and an off-centre FAQ and call to action. Every one was findable with a
screenshot and a ruler. The agent had checked only the part it touched, at two
widths, in the default state, by eye.

## The pass

1. **Inventory first.** List every section and component on the page, and every
   state each one has: hover, focus, active tab, copied, expanded, open, empty,
   loading, error, longest real text. Write it down; this list is the audit scope.
2. **Viewport matrix.** 1920×1080, 1440×900, 1280×720, a short laptop (1146×675
   or 1366×768), 768×1024, and phones under real mobile emulation (Pixel 7,
   iPhone 13, and iPhone SE for 320 wide). A narrow desktop window is not a phone: it hides overflow that
   makes a real phone lay the page out wider and zoom it out, which also breaks
   sticky elements. If the user sent a screenshot or named a device, add it:
   that is the screen that matters most.
3. **Measure.** Run the script (needs Playwright; serve the page locally first):

   ```bash
   node scripts/audit.mjs http://localhost:8000/ ./audit-out [dir-whose-node_modules-has-playwright]
   ```

   It prints, per viewport: console errors, sideways scroll, text cut by the
   first-screen fold, sections whose columns are off the shared page edges and
   not centred, and tap targets under 44px on phone. It saves full-page and
   first-screen shots with the page edges (red) and centre (blue) drawn on.
4. **Look.** Open every screenshot. Go section by section against the checklist
   below. Then drive every state from step 1 (click copy, expand, switch tabs,
   hover) and screenshot each one. Numbers do not replace looking; looking does
   not replace numbers.
5. **Write the assessment** as a list before touching code: what is wrong, where,
   at which size, and the one rule that fixes it.
6. **Fix at the source.** One shared grid, one spacing scale, one control-height
   set. Change the token or the shared rule, not one section at a time.
7. **Re-run steps 3 and 4.** Then do "Be the critic first" below. Hand back when
   the audit list is empty and the three complaints named there are fixed. One more
   critic round after the fixes is enough; report what is left. Say what was checked
   and what was not (for example "animation not checked frame by frame").

## Be the critic first

Steps 1 to 7 find what is broken. They miss what is weak: empty, ugly, crowded,
confusing. A page can pass every measurement and still be one the user has to
correct.

Real failure: a 3D opening went back as "readable, nothing cut off". In that same
screenshot, blocks cut through each other and hid half the words. The next version
left most of the screen empty for several seconds, and that went back too. Both
faults were in frames the agent had opened. It was checking its own list (errors,
overflow, copy buttons) and looked at small tiles of a contact sheet.

1. **Pick the worst moments, not the best.** For anything that moves: the busiest
   frame, the emptiest frame, the middle of each change, and the last frame before
   it repeats. Open each one at full size. A contact sheet shows order, not quality.
2. **Describe before judging.** For each frame write what is literally there: what
   touches or covers what, which words cannot be read, how much of the screen is
   empty, where the eye goes first. Then judge it.
3. **Name the user's next three complaints.** Write them as the user would say
   them, worst first, and fix them. "None" means look again at full size.
4. **Treat a complaint as a family.** When the user reports one fault, name its
   kind (overlap, emptiness, too much text, dull colour) and look for that kind in
   every state, section and size before replying. Check the fix for the opposite
   fault: less text can leave a hole.
5. **Get cold eyes on new or reworked visuals.** Give a fresh agent the full-size
   frames and one sentence on what the thing is for. No history, no praise, no list
   of what you checked. Ask what looks wrong, empty, crowded or confusing, worst
   first. Fix what holds up. If agents are off, do steps 1 to 3 again from the
   images alone.
6. **Say what you caught.** In the handback, one line on what you found and fixed
   yourself, and one on what still bothers you.

## Checklist

| Area | Passes when |
|---|---|
| Edges | Every section starts and ends on the same left and right edges at every width |
| Columns | Every two-column section splits at the same point with the same gap; halves are equal unless the design says otherwise |
| Centring | Single-column blocks meant to be centred sit on the page centre line (within 2px) |
| Spacing | Gaps come from one scale (8px steps); equal siblings have equal gaps; section gaps are equal; a heading sits closer to its own text than to the block above |
| First screen | The hero fits the first screen on a short laptop, with equal space above and below; nothing important is cut by the fold |
| Controls | Buttons in a row share one height; icons have an explicit size in every state; labels never wrap or overflow |
| Phone | Page lays out exactly as wide as the screen under mobile emulation (no element, even a decorative canvas, overflows unclipped); no sideways scroll; tap targets at least 44px (Apple HIG; WCAG 2.5.8 minimum is 24px); nothing slides under a sticky or pinned element |
| States | Every state from the inventory looks as finished as the default one |
| Motion | Expanding or collapsing content animates instead of snapping; reduced-motion users get a still version |
| Meaning | Every illustration or 3D scene shows what the product does, not a generic shape |
| Console | No errors at any width |

## Rules

- **Measure every interactive element**, not just buttons. A "44px tap targets"
  claim made from measuring buttons alone missed 41px text links.
- **When a new ask conflicts with an earlier one** (an earlier "move it left" and
  a later "make it symmetrical"), say which one wins and why in the handback.
- **Assess, then fix.** Fixing the one item the user pointed at and handing back
  again is the failure this skill exists to stop.
- **Search for the convention** when unsure (spacing scale, tap target size, OG
  image size) and say what you found in one line.

## Red flags

| Thought | Reality |
|---|---|
| "I only changed this one section" | Shared rules move other sections. Audit the whole page. |
| "Looks fine at 1440" | The user's screen is rarely 1440. Test theirs. |
| "The default state is right" | The bug lives in the copied, expanded and hover states. |
| "It's roughly centred" | Measure it. 20px off-centre is visible. |
| "It passed the checks" | Checks answer the questions you thought of. Look at the picture and ask what is weak. |
| "They asked for less, so I removed it" | Look at what the space became. |
| "It overlaps, but you can tell them apart" | Two things of one colour need a dark edge or a clear step in shade. A badge in the colour of its card disappears. |
| "I'll fix what they reported" | Then they report the next one. Run the full pass. |
| "scrollTo shows the sticky part is fine" | `scrollTo` moves the page, not what the phone shows. Scroll with real touch gestures (CDP `Input.synthesizeScrollGesture`, `gestureSourceType: "touch"`) and compare against `visualViewport.offsetTop`. |
