#!/bin/bash
# Proves the pipeline on this computer (~2-4 min): voice + Whisper on the bundled
# example, then check -> cues -> mix -> contact sheet -> a 4 s clip with sound.
# Prints SELFTEST PASSED. Use --no-voice to skip Kokoro/Whisper (estimated timing).
set -u
SKILL="$(cd "$(dirname "$0")/.." && pwd)"; PY="$SKILL/scripts/py"
T="$HOME/faceless-shorts/_selftest-ricks-clips"; rm -rf "$T"; mkdir -p "$T"; LOG="$T/selftest.log"; : > "$LOG"
VOICE=1; [ "${1:-}" = "--no-voice" ] && VOICE=0
bash "$SKILL/scripts/new_video.sh" ricks-clips --dir "$T" >> "$LOG" 2>&1 || { echo "FAILED to create (see $LOG)"; exit 1; }
P="$T/ricks-clips"
(
  cd "$P" || exit 1
  if [ $VOICE = 1 ]; then "$PY" "$SKILL/scripts/voice.py" . && "$PY" "$SKILL/scripts/words.py" . || exit 1
  else "$PY" "$SKILL/scripts/estimate.py" . || exit 1; fi
  node tools/capture.mjs check | tee review/check.txt; grep -q "CHECK OK" review/check.txt || exit 1
  node tools/capture.mjs cues && "$PY" tools/mix.py . || exit 1
  node tools/capture.mjs sheet review/all.jpg 1 8 || exit 1
  node tools/capture.mjs video renders/selftest.mp4 2 6 --draft || exit 1
) >> "$LOG" 2>&1
M="$P/renders/selftest.mp4"
if [ -f "$M" ]; then
  A=$(ffmpeg -v info -i "$M" -af volumedetect -vn -f null - 2>&1 | awk '/mean_volume/ {printf "%d", $5}')
  if [ "${A:--99}" -gt -50 ]; then echo "SELFTEST PASSED · sheet: $P/review/all.jpg · clip: $M"
  else echo "SELFTEST FAILED: clip is silent ($A dB)"; exit 1; fi
else echo "SELFTEST FAILED (see $LOG)"; exit 1; fi
