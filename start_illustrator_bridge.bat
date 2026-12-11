@echo off
title Minted Checklist - Local Illustrator Bridge
echo Starting Minted Local Illustrator Bridge on http://127.0.0.1:47891 ...
echo Keep this window open while using minted_checklist.html.
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0illustrator_bridge.ps1"
pause
