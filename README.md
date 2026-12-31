# Explainer Shorts maker

Makes vertical (1080x1920) explainer videos from code: AI voice, animated captions, music and sound effects. No paid tools.

```
./setup.sh                                  # once
.venv/bin/python make.py gps --stills       # quick look: build/gps/stills.jpg
.venv/bin/python make.py gps                # full video: output/gps.mp4
```

Needs ffmpeg, Node.js and Playwright.

## Making a new video

Create `videos/<name>/` with two files:

- `script.json`: the spoken lines, the voice, and sound cues. Use `say` when a word needs a different spelling for the voice.
- `scene.js`: the animation for each line. **Draw this fresh for every video.** Do not just swap the text in an old one.

For a 3D video (like `drone`), add `scene3d.py`: a Blender scene built from code, using the helpers in `engine/blender_kit.py`. `scene.js` then only styles the labels. Always check `--stills` first: a full 3D render takes roughly 40 minutes on 4 CPU cores, and carries on where it stopped if you run it again.

For an anime video (like `lightning`), add `"cast": ["yoru"]` to `script.json` and call `yoru(x, y, scale, t, {...})` in `scene.js`. Yoru is this channel's own character (`cast/yoru.js`): use `mouth: talk()` for lip sync, `hand: 'palm'` or `'point'`, and `glowEyes`, `lift`, `brow` for mood. These render in about a minute.

Or ask Claude: "Make a new Short about <topic>, in a new visual style, and fact-check the script."

Voices include `am_michael`, `af_heart`, `bm_george` (English) and `hf_alpha`, `hm_omega` (Hindi, with `"lang": "hi"`; not tested yet).

### Human-sounding voice

Run `./setup-voice.sh` once (about 6 GB). Then describe the speaker in `script.json` as `"voice_design"` and record with `.venv-voice/bin/python voice.py <name>` before `make.py`. It records the whole script in one take and times the captions to the real words. Mark big caption words with `*stars*`. Samples are in `voices/`. The model (Qwen3-TTS) is Apache-2.0, so monetized videos are allowed.

## Before uploading

1. Watch it with sound. Check every fact yourself.
2. Is the first 2 seconds surprising with the sound off?
3. Does it look and feel different from your last video?
4. Rewrite at least part of the script in your own words. YouTube does not pay for content that looks mass-produced or templated.

## First 10 ideas

1. Why airplane windows are round
2. How noise-cancelling headphones delete sound
3. Why QR codes still work when torn
4. How a microwave heats food but not the plate
5. Why traffic jams appear with no accident
6. How a touchscreen feels your finger but not a pen
7. How your phone unlocks with a fingerprint
8. Why bridges have gaps in them
9. How Shazam finds a song in seconds
10. Why the sky is blue but sunsets are red

Look at retention in YouTube Studio after 10 videos and make more of whatever held viewers longest.
