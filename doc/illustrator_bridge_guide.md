# Local Adobe Illustrator Bridge — Integration Guide

The **Local Adobe Illustrator Bridge** connects [`minted_checklist.html`](../minted_checklist.html) (running in Chrome or Edge) to your local **Adobe Illustrator** installation so you can:

- **Auto-open** `.ai` files immediately after Folder Automation extracts or moves a downloaded order ZIP/AI.
- **Auto-close** previous open `.ai` files when moving to the next order, or close the active `.ai` file automatically on **`SUBMIT`**.
- Control Illustrator directly from the Folder Automation bar (**`🎨 Open Extracted .ai`**, **`✕ Close Active .ai`**, **`✕ Close All .ai`**).

> **Why is a local bridge needed?** Web browsers sandbox pages and cannot launch desktop apps or control Adobe Illustrator directly. The bridge runs locally on `http://127.0.0.1:47891` with **zero external dependencies** (built-in Windows PowerShell or macOS Python 3 + AppleScript) and requires **no administrator privileges**.

---

## Included Files

Keep the launcher and its companion script in the **same folder** (alongside `minted_checklist.html` or in your local `Minted Tools` folder):

| Platform | Launcher (Double-Click to Run) | Bridge Engine |
| :--- | :--- | :--- |
| **Windows** | `start_illustrator_bridge.bat` | `illustrator_bridge.ps1` |
| **macOS** | `start_illustrator_bridge.command` | `illustrator_bridge_mac.py` |

---

## Step 1: Start the Local Bridge

### Windows (Windows 10 / 11)
1. Keep `start_illustrator_bridge.bat` and `illustrator_bridge.ps1` in the same folder.
2. Double-click **`start_illustrator_bridge.bat`**.
3. A terminal window opens showing:
   ```text
   Minted Local Illustrator Bridge listening on http://127.0.0.1:47891
   ```
4. Leave this window open (minimized is fine) while working in `minted_checklist.html`. Press **`Ctrl + C`** or close the window when your shift ends.

> **No Admin Required:** The Windows bridge uses a user-mode `TcpListener` bound strictly to `127.0.0.1:47891` and invokes `illustrator_bridge.ps1` with `-ExecutionPolicy Bypass`.

### macOS
1. Keep `start_illustrator_bridge.command` and `illustrator_bridge_mac.py` in the same folder.
2. Ensure **Python 3** is available (macOS includes `python3` once Xcode Command Line Tools are installed via `xcode-select --install`).
3. **First-time permission setup** (only needed once if macOS blocks double-clicking):
   - Open **Terminal** in that folder and run:
     ```bash
     chmod +x start_illustrator_bridge.command
     ```
   - If macOS Gatekeeper warns about an unverified developer, right-click `start_illustrator_bridge.command` → **Open** → **Open**.
4. Double-click **`start_illustrator_bridge.command`** and keep the Terminal window open while working.
5. On the first open/close action, macOS prompts: *"Terminal wants to control Adobe Illustrator."* Click **OK** to grant Automation permission (can also be managed later in **System Settings → Privacy & Security → Automation**).

---

## Step 2: Connect & Configure in `minted_checklist.html`

1. Open **`minted_checklist.html`** in **Google Chrome** or **Microsoft Edge**.
   - *(Note: Browser Folder Automation requires the File System Access API, supported in Chromium-based browsers such as Chrome, Edge, and Brave.)*
2. Click the **`📁 Folder`** button next to the Order Number field in the bottom dock to open **Order Folder Automation**.
3. Confirm the bridge status bar at the top shows **🟢 Illustrator Bridge Connected**.
   - If you started the bridge after opening the modal, click **`↻ Check`**.
   - If Chrome/Edge shows a one-time prompt asking to allow local network / localhost access, click **Allow**.
4. Click **`⚙️ Settings`** in the Folder Automation modal and scroll to **Section `4. Adobe Illustrator Bridge (Auto-Open & Close .ai)`**:
   - **DA Proof Directory Full OS Path:** Click **`📂 Browse via Bridge`** and select the same **DA Proof Directory** you configured in Section 1.
     - *Why?* Browser security hides full OS paths (it only exposes folder names). Setting this once lets the bridge resolve exact file paths instantly. If left blank, the bridge automatically searches common locations (`Desktop`, `Documents`, `Downloads`, `OneDrive`, `iCloud Drive`, and your home directory) matching your DA Proof folder name.
   - Click **`↻ Test`** to verify connectivity.
   - Choose your preferred automation toggles:
     - **`Auto-open extracted .ai file(s) in Adobe Illustrator`** *(on by default)* — Opens every `.ai` file immediately after extraction/move completes.
     - **`Auto-close previous open .ai file(s) before opening new order`** — Keeps Illustrator clean by closing the prior order before opening the new one.
     - **`Auto-close active .ai in Illustrator after clicking SUBMIT`** — Closes the active Illustrator document as soon as you log the order in the checklist.
   - **`When closing .ai files:`** choose the save behavior:
     - **`Prompt to save changes (safest)`** *(default)* — Illustrator asks before closing unsaved edits.
     - **`Save automatically before closing`** — Saves changes before closing.
     - **`Close without saving`** — Discards unsaved changes immediately.
5. Click **`✓ Save & Close Settings`**. Preferences are saved automatically in your browser's `localStorage`.

---

## Step 3: Daily Workflow

1. Launch the bridge (`start_illustrator_bridge.bat` or `start_illustrator_bridge.command`) at the start of your shift.
2. In `minted_checklist.html`, paste/fill your order details and click **`📁 Folder`**.
3. Click **`⚡ Extract & Organize`** (or run your normal folder action):
   - The ZIP/AI is moved and extracted into your DA Proof order folder.
   - Every extracted `.ai` file opens automatically in Adobe Illustrator.
4. Use the quick controls in the Folder Automation status bar anytime:
   - **`↻ Check`** — Re-checks bridge connection and updates open document count.
   - **`🎨 Open Extracted .ai`** — Re-opens the most recently extracted `.ai` file(s).
   - **`✕ Close Active .ai`** — Closes the currently focused Illustrator document.
   - **`✕ Close All .ai`** — Closes all open Illustrator documents using your chosen save mode.
5. When finished with the order, click **`SUBMIT`** in the dock (optionally auto-closing the active `.ai` document if enabled).

---

## Security & Architecture Notes

- **Localhost only:** The bridge binds strictly to `127.0.0.1` on port `47891` and is not reachable from other devices on your network.
- **File safety:** Only `.ai` files are accepted by `/open-ai`, and path traversal (`..`) is rejected.
- **Graceful fallback:** If the bridge is not running, `minted_checklist.html` continues working normally—Folder Automation still extracts and organizes files without blocking your workflow.
- **Illustrator control:**
  - **Windows:** Uses Adobe Illustrator COM automation (`Illustrator.Application` / `DoJavaScript`) to open/close documents in the running instance, with a `Start-Process` fallback if Illustrator is not yet open.
  - **macOS:** Uses AppleScript (`osascript`) targeting `application id "com.adobe.illustrator"`, with an `open -b com.adobe.illustrator` fallback.

---

## Local HTTP API Reference (`http://127.0.0.1:47891`)

| Method & Endpoint | Request Body (JSON) | Description |
| :--- | :--- | :--- |
| `GET /status` | — | Returns bridge health, OS platform, Illustrator running state, open document count/names, and last resolved base directory. |
| `POST /pick-folder` | `{ "initialPath": "..." }` | Opens the native OS folder picker dialog and returns `{ "ok": true, "path": "..." }`. |
| `POST /open-ai` | `{ "baseDir": "...", "proofDirName": "...", "relativePaths": ["..."], "closePrevious": false, "saveMode": "prompt" }` | Resolves and opens `.ai` files in Adobe Illustrator; optionally closes previously open documents first. |
| `POST /close-ai` | `{ "scope": "active" \| "all", "saveMode": "prompt" \| "save" \| "discard", "paths": [...] }` | Closes the active document, matching paths, or all open Illustrator documents. |

---

## Troubleshooting

| Symptom | Cause & Fix |
| :--- | :--- |
| Status shows **⚪ Illustrator Bridge Offline** | Make sure `start_illustrator_bridge.bat` (Windows) or `start_illustrator_bridge.command` (macOS) is still open, then click **`↻ Check`**. |
| Chrome/Edge blocks `127.0.0.1:47891` | Allow the browser's **Local Network / Private Network Access** prompt if shown (both bridges send `Access-Control-Allow-Origin: *` and `Access-Control-Allow-Private-Network: true`). |
| **"Could not locate `.ai` file on disk"** | Open **`📁 Folder → ⚙️ Settings → Section 4`** and click **`📂 Browse via Bridge`** to save the exact OS path to your **DA Proof Directory**. |
| Port `47891` already in use | Check if another bridge terminal window is already running and close the duplicate window. |
| macOS does not open/close Illustrator | Grant **Automation** permission for **Terminal → Adobe Illustrator** under **System Settings → Privacy & Security → Automation**, then retry. |
| macOS says `python3 is required` | Run `xcode-select --install` in Terminal (or install Python 3 from python.org) and relaunch `start_illustrator_bridge.command`. |
