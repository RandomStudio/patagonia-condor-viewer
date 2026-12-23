#!/usr/bin/env bash
# Turns a normal (flat) video into a video for the binocular viewer, made like the try-out images: full screen
# (2420 × 1668, the iPad's own pixels in landscape) with the picture drawn once on each lens.
#
# Framing "C": each eye's picture is 768 × 432 px (74 × 42 mm), a little smaller than the round view through the
# lens (about 540 px across). Each eye sees about 70% of the width, with thin black edges at the top and bottom,
# where the lens is blurry anyway. Videos that aren't 16:9 are cropped to 16:9 first. No sound for now.
#
# Run: scripts/viewer-video.sh input.mov public/media/video/name.mp4   (needs ffmpeg)
set -euo pipefail
IN=$1
OUT=$2

W=2420 H=1668  # the screen
CX=1210 CY=834 # its centre; the lenses sit 330 px (31.75 mm) either side
PW=768 PH=432  # each eye's picture
SHIFT=16       # px towards the centre, so a flat picture appears 0.84 m away (as in tryout-images.mjs)
GUARD=5        # px kept black either side of the centre line (behind the divider)

TOP=$((CY - PH / 2))
LEFT=$((CX - 330 + SHIFT - PW / 2))  # where the left eye's picture starts
RIGHT=$((CX + 330 - SHIFT - PW / 2)) # where the right eye's picture starts
KEEP=$((CX - GUARD - LEFT))          # the part of the left eye's picture before the centre line
CUT=$((CX + GUARD - RIGHT))          # the part of the right eye's picture before the centre line

ffmpeg -y -i "$IN" -filter_complex "
  [0:v]scale=$PW:$PH:force_original_aspect_ratio=increase:flags=lanczos,crop=$PW:$PH,setsar=1,split[a][b];
  [a]crop=$KEEP:$PH:0:0,pad=$W:$H:$LEFT:$TOP:black[left];
  [b]crop=$((PW - CUT)):$PH:$CUT:0[right];
  [left][right]overlay=$((RIGHT + CUT)):$TOP,format=yuv420p[out]" \
  -map '[out]' -an -c:v libx264 -preset slow -crf 20 -movflags +faststart \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 "$OUT"
