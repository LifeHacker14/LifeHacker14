#!/bin/bash
# Start a new Ricks Clips Style video from the bundled working renderer, so it renders straight away.
#   bash new_video.sh <short-name> [--dir <parent>]   → ~/faceless-shorts/<short-name>/
set -eu
SKILL="$(cd "$(dirname "$0")/.." && pwd)"
NAME="${1:?usage: new_video.sh <short-name> [--dir <parent>]}"; shift
PARENT="$HOME/faceless-shorts"
while [ $# -gt 0 ]; do case "$1" in --dir) PARENT="${2:?}"; shift 2 ;; *) echo "unknown option $1" >&2; exit 2 ;; esac; done
SRC="$SKILL/renderer"
DST="$PARENT/$NAME"
[ -e "$DST" ] && { echo "$DST already exists: pick another name" >&2; exit 2; }
mkdir -p "$PARENT"; cp -R "$SRC" "$DST"; mkdir -p "$DST/renders" "$DST/review"
echo "$DST"
echo "style: Ricks Clips Style. Read references/style.md, then rewrite script.json + src/shots.js"
