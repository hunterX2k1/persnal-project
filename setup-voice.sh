#!/usr/bin/env bash
# Optional: the human-sounding voice (about 6 GB). Downloads Qwen3-TTS on first use.
set -euo pipefail
cd "$(dirname "$0")"
[ -d .venv-voice ] || python3 -m venv .venv-voice
.venv-voice/bin/pip -q install torch torchaudio --index-url https://download.pytorch.org/whl/cpu
.venv-voice/bin/pip -q install qwen-tts faster-whisper soundfile numpy
