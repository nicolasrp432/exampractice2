#!/bin/bash
# uso: render_lane.sh id1 id2 ...  → render + finalize en serie
cd ~/Documents/exampractice2/exampractice2/reels/${LANE_CAT:-fundamentos}
unset PYTHONPATH; PY=~/.hermes/cache/venvs/hyperframes-audio/bin/python
for d in "$@"; do
  (cd $d && $PY ../../_kit/_build/assemble.py >/dev/null && $PY build_reel.py >/dev/null 2>&1 && \
   npx hyperframes render --quality high --output renders/video.mp4 > qc/render.log 2>&1; echo "EXIT $?" >> qc/render.log; \
   $PY ../../_kit/finalize.py > qc/finalize.log 2>&1; echo "EXIT $?" >> qc/finalize.log; echo "== $d render $(tail -1 qc/render.log) finalize $(tail -1 qc/finalize.log)")
done
