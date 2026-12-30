#!/bin/sh
# BPY is a Python executable with Blender 4.5 installed. No installation,
# web access, user preference change, GUI or offline render is performed.
set -eu
cd "$(dirname "$0")"
: "${BPY:?Set BPY to the existing Blender Python executable}"
ulimit -c 0
export TMPDIR="$PWD/" BLENDER_USER_CONFIG="$PWD/.bconfig" BLENDER_USER_SCRIPTS="$PWD/.bscripts"
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 VECLIB_MAXIMUM_THREADS=1 MKL_NUM_THREADS=1 NUMEXPR_NUM_THREADS=1 TBB_NUM_THREADS=1
nice -n 16 "$BPY" -B export104.py
node --check ../../officeObjects104.js
