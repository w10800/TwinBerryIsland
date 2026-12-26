@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0" || exit /b 1
where.exe py >nul 2>&1
if not errorlevel 1 (
  py -3 -B -X utf8 "房间服务.py" --open
) else (
  python -B -X utf8 "房间服务.py" --open
)
if errorlevel 1 (
  echo 请安装 Python 3 并确认游戏已完整解压。
  pause
)
endlocal
