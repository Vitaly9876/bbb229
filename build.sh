#!/usr/bin/env bash
# Assemble the single-file films from src/ pieces.
set -euo pipefail
cd "$(dirname "$0")"
film() { # out shell pre-script files...
  local out=$1 shell=$2 pre=$3; shift 3
  { cat "$shell"; echo "<script>"; echo "$pre"; cat "$@"; echo "</script>"; } > "$out"
  echo "built $out ($(wc -c < "$out") bytes)"
}
film new-year-chase.html src/cartoon/shell.html "" \
  src/shared/core.js src/cartoon/fox.js src/cartoon/squirrel.js src/cartoon/props.js \
  src/cartoon/scenes-a.js src/cartoon/scenes-b.js src/cartoon/scenes-c.js \
  src/shared/synth.js src/cartoon/score.js src/shared/player.js
if [ -f src/birthday/shell.html ]; then
film luka-birthday.html src/birthday/shell.html "window.FILM_DURATION = 80; window.FILM_POSTER = 6.2;" \
  src/shared/core.js src/birthday/scenes-a.js src/birthday/scenes-b.js \
  src/shared/synth.js src/birthday/score.js src/shared/player.js
fi
