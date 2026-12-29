# Voices

Everything below runs on the machine, free. A voice is chosen by ear: play three on one real line of the script, then ask.

## Ready now: Kokoro (Apache 2.0)

- `af_heart` is the best single voice and the default narrator. The rest sound flat alone.
- Mix voices for more character: `"NARR": ["af_heart:60+af_bella:40", 1.0]` in `voices.json`. The weights can be any numbers.
- Official grades: af_heart A, af_bella A-, af_nicole and bf_emma B-, then am_fenrir, am_michael, am_puck, af_aoede, af_kore, af_sarah C+.
- It is weak on very short lines and rushes on very long ones. Write lines of 8 to 30 words. Join a two-word line to the next one.
- Give a cast clear contrast: age, pitch and speed (0.92 to 1.08), not eight similar voices. Two good voices beat five weak ones.

## Better models worth installing (as of December 2026)

Ranked from one public list of blind listening votes (first two) and from licence and features (last two). Not heard here, and sizes and ratings change: check before installing. Each is a download, so ask first and name the size.

| Use | Model | Size | Licence | Why |
|---|---|---|---|---|
| Narrator | Ming-3.0-tts-0.5B, voices UK_George or US_Emma | 3.0 GB | MIT | rated 1175 against Kokoro's 1062, follows directions such as a sigh or a breath |
| Cast | Phonon 31M (English) | 65 MB | Apache 2.0 | rated 1107, 42 ready voices, 12 of them characters, very fast |
| A voice made to order | VoxCPM2 | 5.0 GB | Apache 2.0 | makes a voice from a written description; save it and reuse it |
| Second choice for both | Qwen3-TTS 1.7B | 4.5 GB | Apache 2.0 | feelings by instruction, voice from a description |

Ming, VoxCPM2 and Qwen3-TTS run through `mlx-audio`; Phonon runs with `uvx ptts --lang en --quant q8 --voice Easton "Hello." -o speech.wav`.
Record one sentence at a time with every one of them: long takes drift or cut off. `tts.py` only knows Kokoro, so save other voices as
`assets/vo/<scene>_<line>.wav`, mono, 24 kHz, and the rest of the build works unchanged.

Ruled out: Fish Drama 3 (needs more memory), Breeze 2, Higgs v3 and Voxtral (no commercial use), Chatterbox and VibeVoice (rated below Kokoro).

Never copy a real person's voice without their clear yes. Prefer the built-in voices or one made from a description.

## Making it sound recorded

- Direct with the writing: full stops for weight, a question mark for lift, a `PAUSE: 0.6` line before the reveal.
- Slow only the hard line, by 5 percent.
- Voices are already set to the same level. If one hisses, soften 4 to 7 kHz. Compress gently, 2 to 1.
- Keep one faint room sound under all voices, so silence does not drop to nothing.
- Listen once to the whole film. Read names, numbers and letters aloud in the test: "A P I" for API, set under `say` in `voices.json`.

Sources: https://artificialanalysis.ai/text-to-speech/leaderboard/provider-voice/open-weights ,
https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md , https://github.com/inclusionAI/Ming-3.0-tts ,
https://huggingface.co/gradium/phonon-31m-en , https://huggingface.co/openbmb/VoxCPM2 , https://github.com/Neywa-Labs/mlx-audio
