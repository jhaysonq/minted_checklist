#!/bin/bash
set -e

echo "============================================================"
echo "  Minted Tools - Adobe Illustrator Script Installer (macOS)"
echo "============================================================"
echo ""

BASE_DIR="$(cd "$(dirname "$0")" && pwd)"
SCRIPT_SRC="${BASE_DIR}/scripts"
if [ ! -f "${SCRIPT_SRC}/minted_checklist_preflight_illustrator_automation.jsx" ]; then
  SCRIPT_SRC="${BASE_DIR}"
fi

if [ ! -f "${SCRIPT_SRC}/minted_checklist_preflight_illustrator_automation.jsx" ]; then
  echo "[ERROR] Could not find minted_checklist_preflight_illustrator_automation.jsx"
  echo "Make sure you extracted the entire ZIP before running this installer."
  exit 1
fi

INSTALLED=0

for AI_DIR in /Applications/Adobe\ Illustrator*; do
  [ -d "$AI_DIR" ] || continue
  for SCRIPTS_DIR in "$AI_DIR"/Presets.localized/*/Scripts "$AI_DIR"/Presets/*/Scripts; do
    [ -d "$SCRIPTS_DIR" ] || continue
    echo "Installing to: $SCRIPTS_DIR"
    cp -f "${SCRIPT_SRC}/minted_checklist_preflight_illustrator_automation.jsx" "$SCRIPTS_DIR/"
    if [ -f "${SCRIPT_SRC}/minted_letterpress_setup_automation.jsx" ]; then
      cp -f "${SCRIPT_SRC}/minted_letterpress_setup_automation.jsx" "$SCRIPTS_DIR/"
    fi
    echo "  [OK] Installed successfully!"
    INSTALLED=$((INSTALLED + 1))
  done
done

echo ""
if [ "$INSTALLED" -eq 0 ]; then
  echo "[WARNING] No Adobe Illustrator installation was found in /Applications/."
  echo "You can manually copy the .jsx files from \"${SCRIPT_SRC}\" into your Illustrator Scripts folder,"
  echo "or run them via Illustrator: File > Scripts > Other Script..."
else
  echo "============================================================"
  echo "  Done! Installed into ${INSTALLED} Illustrator Scripts folder(s)."
  echo "  Restart Adobe Illustrator, then go to: File > Scripts"
  echo "============================================================"
fi

echo ""
read -n 1 -s -r -p "Press any key to close..."
echo ""
