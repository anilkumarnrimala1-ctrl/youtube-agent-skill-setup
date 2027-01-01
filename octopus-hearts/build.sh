#!/usr/bin/env bash
# One command: score → foley mix → frames → mux (two-pass loudnorm to −14 LUFS, film grain) → poster
set -euo pipefail
LIB=${LIB:-/root/lemo-opuscar}
P="$(cd "$(dirname "$0")" && pwd)"
PY="$LIB/.venv/bin/python"
mkdir -p "$P/out"
( cd "$P/music" && LIB="$LIB" "$PY" score.py )
( cd "$LIB" && node core/render/events.mjs "$P" --size 1080x1920 )
( cd "$P" && LIB="$LIB" "$PY" mix.py )
( cd "$LIB" && node core/render/readcheck.mjs "$P" --size 1080x1920 )
( cd "$LIB" && node core/render/video.mjs "$P" --fps 24 --workers 3 --size 1080x1920 --out "$P/out/video.mp4" )

# two-pass loudness to −14 LUFS / −1 dBTP
M=$(ffmpeg -hide_banner -i "$P/out/mix.wav" -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$M" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
AF="loudnorm=I=-14:TP=-1:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000"
ffmpeg -y -hide_banner -loglevel error -i "$P/out/video.mp4" -i "$P/out/mix.wav" \
  -vf "noise=alls=3:allf=t,format=yuv420p" -af "$AF" \
  -c:v libx264 -preset slow -crf 18 -r 24 -c:a aac -b:a 192k -movflags +faststart -shortest \
  "$P/three-hearts.mp4"
ffmpeg -y -hide_banner -loglevel error -ss 13.5 -i "$P/three-hearts.mp4" -frames:v 1 -q:v 2 "$P/poster.jpg"
echo "→ $P/three-hearts.mp4"
