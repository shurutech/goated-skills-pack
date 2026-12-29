---
name: video-styles
description: Use whenever a video, explainer film, animation or narrated clip is asked for, or when someone asks which style, look, story or voice a video should have, wants new styles, or says a video looks generic or like AI. Offers the three best-fitting styles from a catalogue, plans and attacks the story from the viewer's side, then builds it with a recipe for most styles (3D worlds in three.js, drawn SVG, Manim, chalk, comic). Hand the film mechanics to clear-explainer, product-video or hyperframes.
---

# Video styles

A style is a way to explain, not a skin. If the same scene would work with the
colours swapped, the style is doing nothing: pick another.

## 1. Pick

1. Say the topic in one line and choose its kind: `python3 pick.py` lists the kinds,
   `python3 pick.py <kind> [styles used lately]` gives the best three.
2. Offer those three in plain words, each with one sentence saying what this topic would
   look like in it. Put your recommendation first. Link the style page, where every
   style plays: see `PAGE.txt` if it exists.
3. Ask in the same message only what changes the film: who watches it, how long, and
   which voice. Give a default for each. If a style was already named, skip the offer.
4. A new idea beats the catalogue when the topic owns a better object. Say so and offer it as
   the third choice (section 6).

## 2. Plan the story, then attack it

Read `references/story.md`. The order is fixed:

1. List what this viewer comes with and wants. That list is the test.
2. Choose the example: a topic about people shows people; anything else gets a metaphor or
   analogy the viewer already knows.
3. Write three different story shapes in two lines each. The first is usually the obvious one.
4. Write the script for the best one. Then have it attacked by fresh readers before any
   picture is drawn. Fix, attack again if anything big changed, then freeze it.

No scene is built on a script that has not been attacked.

## 3. Plan the pictures

Read `references/film-craft.md` (camera, cuts, pace, sound) and `references/not-ai.md`
(what gives machine-made films away). Write one line per beat: what is said, what is seen,
where the camera is and why it moves, what is heard.

## 4. Build

Read `references/build.md` for the recipe of the chosen style. Voices: `references/voices.md`.
Make one 10 to 15 second test scene first and show it when the film is over a minute.

## 5. Check and hand over

1. Look at one frame per second and at every beat's last frame. Then name the three things
   the owner would complain about first, and fix them.
2. Give the finished film to one fresh viewer with no script. It retells the story and
   names the first moment it got lost. A wrong retelling is a fault in the film.
3. Hand over with `python3 finish.py <film folder> "<Readable name>"`: the video with captions
   on, never burnt in, plus subtitles, a transcript and a cover picture in `~/Movies`.
4. Films over three minutes: list the chapters with times, and end with one question that
   checks the idea. Say what nobody checked, such as listening to the whole sound.

## 6. Add or change a style

1. Start from the topic's own objects and materials, and write what each part means
   (thread = path, knot = problem). No mapping, no style.
2. Build a 15 second sample with a different everyday story from the others.
3. Add it to `styles.json`: one honest "avoid", the topics it fits, best first. The script and the page
   both read that file.
4. When someone reacts to a style, fix the recipe the second time you hear the same complaint.
