#!/bin/bash
# Run from the repo root with three production builds served, for example:
#   node tools/perf/serve.mjs <dist/showcase/browser of build A> 4301   (and B on 4302, C on 4303)
# Every wave runs all three builds at once, so machine load hits them equally.
# Usage: tools/perf/reviews/2026-12-14/scripts/run.sh <out-dir> "4301=nameA 4302=nameB 4303=nameC"
OUT=${1:?out dir}; mkdir -p "$OUT"
declare -A NAME; for kv in ${2:?ports}; do NAME[${kv%%=*}]=${kv#*=}; done
HERE=tools/perf/reviews/2026-12-14/scripts
for r in $(seq 1 10); do for p in "${!NAME[@]}"; do
  timeout 600 node $HERE/frame-proxy-bench.mjs --base http://127.0.0.1:$p --runs 1 --json "$OUT/b1-${NAME[$p]}-r$r.json" > "$OUT/b1-${NAME[$p]}-r$r.log" 2>&1 &
done; done; wait
for r in $(seq 1 12); do
  for cpu in 1 4; do for mode in cold first-hover revisit; do for p in "${!NAME[@]}"; do
    f="$OUT/b2-${NAME[$p]}-$mode-cpu$cpu-r$r"
    timeout 300 node tools/perf/nav-bench.mjs --base http://127.0.0.1:$p --pages table --mode $mode --cpu $cpu --runs 1 \
      --ready-selector 'ruby-table tbody tr' --json "$f.json" > "$f.log" 2>&1 &
  done; done; done; wait
done
node $HERE/aggregate.mjs "$OUT"
