#!/bin/sh
# Use one local worker. No whole-island build, network profile or renderer.
set -eu
cd "$(dirname "$0")"
export UV_THREADPOOL_SIZE=1 RAYON_NUM_THREADS=1 OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
for f in ../../../../twin*.js; do node --check "$f"; done
node --v8-pool-size=1 run.cjs --bridges --full --sku --index --seats --tour --trees
node --v8-pool-size=1 run.cjs --people
node --v8-pool-size=1 run.cjs --exterior
for cluster in 0 1 2 3 4 5 6 7; do
 node --v8-pool-size=1 run.cjs --stream --chunk=$cluster
done
node verify.cjs
