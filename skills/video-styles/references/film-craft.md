# Film craft for short explainers

Numbers marked * come from a source listed at the end. The rest are starting values: tune by eye and ear.

## Camera

- Choose the shot by what it must say. Wide: where things are and how they connect. Close: one
  thing matters. Very close: one detail decides it.
- Start still, then move. Every move needs a reason you can name: reveal, follow, compare or realise.
  Otherwise keep the camera still. One move per idea.
- Push in for tension or a decision. Pull back to show the cost or the whole. Follow a thing that carries the story.
- Keep one direction of travel. If requests go left to right, they do so all film.
- Wide lens and closer camera for space. Long lens and distant camera for a calm, private look.
  Blur the background only when one item matters. Shift focus only when the story shifts.
- Leave empty space on the side things move towards. Put a lone fact in the middle, a relation off it.
- One light idea per scene, from a source the viewer could point at. Key to fill: 2 to 1 is natural,
  4 to 1 dramatic, 8 to 1 severe.* A dark film starts near 4 to 1 with an edge light, so shapes stay readable.

## Cuts

- A cut is right first for feeling, then story, then rhythm. Murch puts them at 51, 23 and 10 percent.*
- Cut on movement and let it carry on after the cut. Keep the sound running across it.*
- Put the next important thing where the eye already is.
- Best of all, do not cut: let the camera travel, or let one thing become the next.
- Bring the next scene's sound in 0.3 to 0.8 seconds early to pull the viewer on. Let the last line
  run over the next picture to make it land.

## Pace

- Show a thing as it is named. In eight of eight tests that beat showing it later.* The picture may lead by up to
  0.3 seconds. For a reveal, the voice leads.
- One new thing at a time. Then hold still for 0.5 to 1 second.
- Words on screen stay at least 1.5 seconds, or one second per ten letters if longer.
- About 150 to 170 spoken words a minute. Slow down for the one hard sentence, not the whole film.
- Vary it: a slow build, a quick change, a still result. An even pace is what makes films feel automatic.
- Chapters under six minutes.*
- "Change something every three seconds" has no study behind it that we could find. Change the picture when the idea changes.
- Nothing flashes more than three times a second.

## Music and sound

- Music changes at story turns, not at every scene. Simple held chords under speech.*
- Set the tempo from the film: a bar lasts 240 / bpm seconds. Move the tempo a little so two to four big moments
  land on the first beat of a bar. Leave the rest alone.
- Take the music out 0.5 to 1.5 seconds before the reveal. Keep a trace of room sound, or it seems broken.
- Music sits 10 to 15 dB under the voice, 20 when the talk is dense. In `mix.py`, `"music":{"file":..,"db":-20}` turns the track down by 20,
  and 9 more while someone speaks. Tracks differ, so measure or listen.
- Every sound belongs to something seen. Change pitch and level a little each time a sound repeats.
- Finish between -16 and -14 LUFS with peaks under -1 dB.* `mix.py` does the levelling.
- Use music with a licence you can name, and write the name down.

## Beat sheet for one minute

| Seconds | Picture | Sound |
|---|---|---|
| 0-5 | close on the problem, still | room sound, the question |
| 5-14 | pull back, name the parts | music enters on a first beat |
| 14-30 | how it works, one step per 4 to 6 seconds | music well under the voice |
| 30-40 | it goes wrong: harder light, slow push in | tighter rhythm |
| 40-46 | the answer, then hold still 2 seconds | silence, then the hit |
| 46-60 | the first scene again, now working | one line, the music resolves |

## Sources

Murch's order: https://cloud.wikis.utexas.edu/wiki/spaces/rtf318/pages/80022510/Murch+s+Rule+of+Six .
Light ratios: https://www.studiobinder.com/blog/lighting-ratios .
Cutting on movement: https://bop.unibe.ch/JEMR/article/view/2264 and https://ualresearchonline.arts.ac.uk/id/eprint/21152/ .
Showing as it is named, segments: https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf .
Six minutes: https://up.csail.mit.edu/other-pubs/las2014-pguo-engagement.pdf .
Music under speech: https://www.izotope.com/en/learn/writing-music-to-picture-film-tv-beyond .
Loudness: https://productionadvice.co.uk/youtube-loudness/ and https://tech.ebu.ch/docs/r/r128s4.pdf .
