#!/usr/bin/env bash
# One-time setup: Python voice engine, Blender (bpy) for 3D videos, free Kokoro voice model (~350 MB).
# Also needs: ffmpeg, Node.js, and Playwright (npm i playwright && npx playwright install chromium).
set -euo pipefail
cd "$(dirname "$0")"
[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip -q install kokoro-onnx soundfile numpy bpy
mkdir -p models
B=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
for f in voices-v1.0.bin kokoro-v1.0.onnx; do
  [ -s "models/$f" ] || { curl -fSL -o "models/$f.part" "$B/$f"; mv "models/$f.part" "models/$f"; }
done
echo "Ready. Try: .venv/bin/python make.py gps"
