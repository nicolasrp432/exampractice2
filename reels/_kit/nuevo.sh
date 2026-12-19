#!/bin/bash
# Kit 42 Prep Studio · crea la carpeta de un vídeo nuevo: reels/_kit/nuevo.sh <cat> <id>
set -e
K="$(cd "$(dirname "$0")" && pwd)"; D="$K/../$1/$2"
mkdir -p "$D"/_build "$D"/assets/escenas "$D"/assets/voice "$D"/qc "$D"/renders "$D"/compositions/frames
cp "$K"/hyperframes.json "$K"/package.json "$K"/AGENTS.md "$K"/CLAUDE.md "$D"/
echo "{\"id\":\"$2\",\"name\":\"$2\",\"createdAt\":\"2026-12-16T00:00:00.000Z\"}" > "$D"/meta.json
cp -R "$K"/assets/fonts "$K"/assets/sfx-stock "$K"/assets/gsap.min.js "$D"/assets/
cp "$K"/assets/voice/*.py "$D"/assets/voice/
echo "ok $D"
