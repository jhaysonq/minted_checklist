@echo off
setlocal enabledelayedexpansion

echo ============================================================
echo   Minted Tools - Adobe Illustrator Script Installer (Win)
echo ============================================================
echo.

:: Locate scripts folder (works from extracted release ZIP or repo root)
set "SCRIPT_SRC=%~dp0scripts"
if not exist "%SCRIPT_SRC%\minted_checklist_preflight_illustrator_automation.jsx" (
  set "SCRIPT_SRC=%~dp0"
)

if not exist "%SCRIPT_SRC%\minted_checklist_preflight_illustrator_automation.jsx" (
  echo [ERROR] Could not find minted_checklist_preflight_illustrator_automation.jsx
  echo Make sure you extracted the entire ZIP before running this installer.
  pause
  exit /b 1
)

:: Check for administrator privileges (Program Files requires elevation)
net session >nul 2>&1
if %errorlevel% neq 0 (
  echo Requesting Administrator privileges to install into Program Files...
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)

set "INSTALLED=0"

for /d %%A in ("C:\Program Files\Adobe\Adobe Illustrator*") do (
  for /d %%L in ("%%A\Presets\*") do (
    if exist "%%L\Scripts" (
      echo Installing to: %%L\Scripts
      copy /Y "%SCRIPT_SRC%\minted_checklist_preflight_illustrator_automation.jsx" "%%L\Scripts\" >nul
      if exist "%SCRIPT_SRC%\minted_letterpress_setup_automation.jsx" (
        copy /Y "%SCRIPT_SRC%\minted_letterpress_setup_automation.jsx" "%%L\Scripts\" >nul
      )
      if !errorlevel! equ 0 (
        set /a INSTALLED+=1
        echo   [OK] Installed successfully!
      ) else (
        echo   [WARN] Failed to copy to %%L\Scripts
      )
    )
  )
)

echo.
if %INSTALLED% equ 0 (
  echo [WARNING] No Adobe Illustrator installation was found in "C:\Program Files\Adobe\".
  echo You can manually copy the .jsx files from "%SCRIPT_SRC%" into your Illustrator Scripts folder,
  echo or run them via Illustrator: File ^> Scripts ^> Other Script...
) else (
  echo ============================================================
  echo   Done! Installed into %INSTALLED% Illustrator Scripts folder(s).
  echo   Restart Adobe Illustrator, then go to: File ^> Scripts
  echo ============================================================
)

echo.
pause
