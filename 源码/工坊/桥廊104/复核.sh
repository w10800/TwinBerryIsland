#!/bin/sh
# From the merged source folder: sh 工坊/桥廊104/复核.sh [source]
set -eu
base=""
if [ "$#" -ge 1 ]; then base=$(cd "$1" && pwd); fi
cd "$(dirname "$0")"
if [ -z "$base" ]; then base=$(cd ../.. && pwd); fi
for file in ../../podium10.js ../../podiumOffices104.js ../../桥廊素材/skyStudio104.js ../../检查工具/checkPodiumOffices104.js
do
 node --check "$file"
done
mkdir -p 报告
for check in directory meshes gauges portal legacy lifts rooms closeups paths
do
 echo "Checking $check"
 node --single-threaded 校核.cjs "$base" "校验/$check.cjs" > "报告/$check.log"
 tail -3 "报告/$check.log"
done
