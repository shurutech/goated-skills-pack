# Explainer films

Tested with HyperFrames (HTML rendered to video) and the free local Kokoro voices.
Load the `hyperframes` skill for its render rules if it is installed; this file adds
the order of work and the checks.

## Order of work

If the `video-styles` skill is installed, start there: it picks the style, plans and attacks
the story, and holds a build recipe for most styles. Steps 1 to 4 are then done by it.

1. **Samples before the film.** Make one 10 to 15 second scene in 3 looks, and the same
   two sentences in 4 to 6 voices. Put them where the user can play them side by side.
   Build the full film only in the picked look and voice, then delete the rest. If the
   user said not to stop, pick one, say which, and keep the samples.
2. **Ideas.** At least 5 storylines, one line each, in `STORYLINES.md`. A fresh agent
   attacks them: would the viewer follow it, does the story carry the facts or only
   decorate them? Pick after the attack.
3. **Script.** `script.md`, `### key` per scene and `NAME: text` per spoken
   line: one physical line each, the name one uppercase word, `PAUSE: 1.5` for a
   silence, `> text` for a note. Three things it must have: something the main person wants, a low point, and a decision the
   viewer could make themselves. Invented people, companies and numbers are called
   invented on screen and aloud; real facts show their source on screen.
4. **Attack the script** with fresh agents before any voice is recorded: one on facts, one on
   story, as the stated viewer. A changed line costs seconds here and a render later.
5. **Build** one sub-composition per scene, timed from the recorded lines.
6. **Look**, then render, then check the file.

## Scripts

`scripts/tts.py` records one file per line, one voice per character, and re-records only
changed lines. `scripts/mix.py` lays the lines on one track and evens the loudness.
`scripts/sheet.py` tiles frames into one picture. Copy them beside `script.md`, with a
`voices.json`:

```json
{"voices": {"NARR": ["af_heart:60+af_bella:40", 0.95], "SAM": ["am_puck", 1.05]},
 "say": [["AI", "A.I."]]}
```

A voice is one name, or a mix with weights as in `NARR` above.

Your build step writes `narration_cues.json`:
`{"film": 90.0, "cues": [{"file": "intro_0.wav", "start": 0.8, "end": 6.1}]}`. Optional: `"fx": [[2.0, "pop", 0.3, 1]]`
plays `assets/sfx/pop.mp3`, and `"music": {"file": "assets/music/x.mp3", "db": -20}` goes under the voice.
Run any `npx hyperframes tts "test"` once first; it downloads the voice model.

## Checks on the built film

| Check | How |
|---|---|
| Picture agrees with voice | View one frame near the end of every spoken line, beside that line. Ask what a stranger would think each tick, cross, colour and label refers to |
| A mark means one thing | A green tick means done. Work still to do gets an empty box |
| Everything said is shown | Each step, place or person named aloud appears |
| Age of facts | A rule or guide more than a year old has its year said or shown |
| Cold viewer | One fresh agent gets only the frames and captions, and retells the story. Where the retelling is wrong, the film is wrong |
| Final file | Frames every 5 seconds from the rendered file, not the preview; duration; loudness |
| Words | A machine transcript (whisper) against the script; fix names it mishears with `say` |

If a fact changes while a render runs, stop the render you started, fix the script,
the page and the source notes together, and render again.

Deliver the full file, a small copy that opens quickly, and captions (`.srt`). Say
plainly what nobody did: a machine checked the sound, no person listened to it.
