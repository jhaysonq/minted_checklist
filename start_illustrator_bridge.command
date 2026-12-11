#!/bin/bash
cd "$(dirname "$0")"
echo "Starting Minted Local Illustrator Bridge on http://127.0.0.1:47891 ..."
echo "Keep this window open while using minted_checklist.html."
echo ""
if ! command -v python3 >/dev/null 2>&1; then
  echo "[ERROR] python3 is required on macOS. Install Xcode Command Line Tools (xcode-select --install) or Python 3."
  read -p "Press Enter to exit..."
  exit 1
fi
python3 "./illustrator_bridge_mac.py"
