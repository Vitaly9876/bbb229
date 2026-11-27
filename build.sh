#!/usr/bin/env bash
# Assemble the single-file cartoon from src/ pieces.
set -euo pipefail
cd "$(dirname "$0")"
{
  cat src/00-shell.html
  echo "<script>"
  cat src/10-core.js src/20-fox.js src/30-squirrel.js src/40-props.js src/50-scenes-a.js src/51-scenes-b.js src/52-scenes-c.js src/60-audio.js src/70-player.js
  echo "</script>"
} > new-year-chase.html
echo "built new-year-chase.html ($(wc -c < new-year-chase.html) bytes)"
