# Painted characters

1. `python paint.py jobs.json`: paints pictures from a description (see `example-paint.json`) into `art/`. Keep descriptions under 77 tokens, or the figure breaks.
2. `python repaint.py job.json`: repaints only the mouth or eyes of one picture, for talking and blinking (see `example-repaint.json`).
3. `python cutout.py isnet-anime.onnx picture.png mask.png`: separates the character from the background.
4. `engine/puppet.py` animates the result. See `videos/yoru-test/scene3d.py`.

Needs torch, diffusers, transformers, accelerate, peft, onnxruntime, and about 7 GB for the models. About 1-2 minutes per picture on 4 CPU cores.
Models: Animagine XL 4.0 and SDXL-Lightning (CreativeML Open RAIL++-M, commercial use allowed). Cut-out: ISNet-anime from the rembg project.
Run from a folder with an `art/` directory. These copies download the models themselves; the originals were run with local model folders.

# The four friends (flat style)

Leo, Mina, Anya and Sam live in `cast/friends`. To add a host: paint a body with arms down (`hosts.py`, prompts in `cast/friends/source`), cut it out (`cutout.py`), enlarge it (`upscale.py`, Real-ESRGAN anime weights), then list eyes, mouth and head positions for `rig_flat.py`.
`engine/friends.js` draws the moving mouth, eyelids and hands, so nothing else has to be painted. In a scene: `host('leo', x, y, size, t, { talking: true, arms: [...] })`; see `videos/gps-friends/scene.js`.
For several voices, give `script.json` a `"voices"` map and a `"who"` on every line, then run `voice.py`.
