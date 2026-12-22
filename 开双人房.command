#!/bin/zsh
cd "$(dirname "$0")" || exit 1
exec /usr/bin/python3 ./房间服务.py --open

