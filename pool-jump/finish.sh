#!/usr/bin/env bash
# raw render + mix.wav -> hook text (0-2.4 s) -> two-pass loudnorm -14 LUFS -> pool-jump.mp4 + poster.jpg
set -euo pipefail; P="$(cd "$(dirname "$0")" && pwd)"; F="$P/film/Anton.ttf"
VF="drawtext=fontfile=$F:text='NEVER STAND NEAR THE POOL':fontsize=78:fontcolor=white:borderw=7:bordercolor=0x2a1612:x=(w-tw)/2:y=150:enable='lt(t,2.4)',drawtext=fontfile=$F:text='WHEN HE SAYS \"WATCH THIS\"':fontsize=78:fontcolor=0xffd23a:borderw=7:bordercolor=0x2a1612:x=(w-tw)/2:y=245:enable='lt(t,2.4)',format=yuv420p"
M=$(ffmpeg -hide_banner -i "$P/out/mix.wav" -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$M" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
AF="loudnorm=I=-14:TP=-1:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000"
ffmpeg -y -hide_banner -loglevel error -i "$P/out/pool-raw.mp4" -i "$P/out/mix.wav" -vf "$VF" -af "$AF" -c:v libx264 -preset slow -crf 18 -r 30 -c:a aac -b:a 192k -movflags +faststart -shortest "$P/pool-jump.mp4"
ffmpeg -y -hide_banner -loglevel error -ss "${POSTER_T:-5.95}" -i "$P/pool-jump.mp4" -frames:v 1 -q:v 2 "$P/poster.jpg"
echo "-> $P/pool-jump.mp4"
