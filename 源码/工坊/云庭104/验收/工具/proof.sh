#!/bin/sh
set -eu
cd "$(dirname "$0")"
export UV_THREADPOOL_SIZE=1 RAYON_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
for region in bay step aero river pier falls arts sail; do
 node --v8-pool-size=1 run.cjs --proof --set=$region
done
for region in bay step aero pier river; do
 node --v8-pool-size=1 run.cjs --proof --detail --set=$region --name=$region-detail
done

node --v8-pool-size=1 run.cjs --proof --set=bay --custom --name=chambers --subjects=CommonReading,Workshop,Conference,Forum,FieldLab,Records,Tea,Materials
node --v8-pool-size=1 run.cjs --proof --set=bay --custom --name=skyrooms --subjects=bayASky,bayAPrep,bayBSky,bayBPrep,bayDSky,bayDTerrace
