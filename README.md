# Minted Proofing, Preflight & Letterpress Automation Suite

An end-to-end proofing, quality-control preflight, order folder workflow, and Adobe Illustrator automation toolkit for Minted Design Associates (DA) and Quality Control (QC) specialists.

---

## Included Tools & Scripts

| File | Description |
| :--- | :--- |
| **[`minted_checklist.html`](./minted_checklist.html)** | **DA & QC Productivity Tracker, Interactive Checklists & Order Folder Hub.** Features live DA/QC checklists, **Auto-Detected QC Notes** (43+ templates with quick picker), Customer Proofing Notes, Product Limitations, Proofing Guide, 4,091-font search directory, 1-click **Excel Row / CSV & Daily DA+QC Export**, Order Folder ZIP/AI extraction, and **Local Illustrator Bridge** auto-open/close integration. |
| **[`minted_checklist_preflight_illustrator_automation.jsx`](./minted_checklist_preflight_illustrator_automation.jsx)** | **Always-Open Floating Illustrator Preflight & Auto-Fixer Palette.** Audits 4,091 official Minted font minimums & strokes, white/light-colored unstroked elements, calendar dates vs. days of the week, Proofing Guide punctuation, same-case missing spaces, `0.225"` safety margins & Minted Logo visibility, `300 MB` file size limit, text overlaps, `>= 240 PPI` photo resolution, Custom Foil Text (`id:foil_artwork`), Photo Mount, Envelope addressing (`+2 pt`), and full Wedding Letterpress layer/color/overprint compliance. |
| **[`minted_letterpress_setup_automation.jsx`](./minted_letterpress_setup_automation.jsx)** | **1-Click Wedding Letterpress File Setup Wizard.** Automates `id:bg` cleanup, moving `guides` to the bottom color layer, Pantone Spot Color layer naming (including `NeutralBlackU`, `WarmGray11U`, and `BlindDeboss`), `100%` Spot swatch recoloring, Letterpress font strokes (`>= 0.1 pt` / `0.2 pt` Mrs. Eaves / `0.3 pt` Burgues Script), line thickness (`>= 0.75 pt`), locked/hidden `editable` group creation, text outlining + `Object > Expand` Stroke & Fill into a stroke-free `compound` path, `Overprint Fill`/`Overprint Stroke`, and 1-click Reproof revert. |
| **[`start_illustrator_bridge.bat`](./start_illustrator_bridge.bat)** + **[`illustrator_bridge.ps1`](./illustrator_bridge.ps1)** | **Windows Local Adobe Illustrator Bridge (Zero-Dependency, No Admin Required).** Lightweight localhost server (`127.0.0.1:47891`) that lets `minted_checklist.html` auto-open extracted `.ai` files and close active/previous documents directly in Adobe Illustrator. |
| **[`start_illustrator_bridge.command`](./start_illustrator_bridge.command)** + **[`illustrator_bridge_mac.py`](./illustrator_bridge_mac.py)** | **macOS Local Adobe Illustrator Bridge (Python 3 + AppleScript).** Companion localhost bridge (`127.0.0.1:47891`) providing the same `.ai` auto-open, auto-close, and native folder picker integration on macOS. |

---

## Documentation & Reference Guides (`doc/`)

- **[Local Adobe Illustrator Bridge Integration Guide (`doc/illustrator_bridge_guide.md`)](./doc/illustrator_bridge_guide.md)** — Complete setup, configuration, daily workflow, security/API reference, and troubleshooting for auto-opening and closing `.ai` files from `minted_checklist.html` on Windows and macOS.
- **[Preflight & Auto-Fixer Documentation (`doc/preflight_automation_guide.md`)](./doc/preflight_automation_guide.md)** — Complete guide for the floating preflight palette, interface walkthrough, all automated checks, in-place auto-fixing, 4,091-font search, and CS6 export.
- **[Letterpress Setup & Preflight Automation User Guide (`doc/letterpress_automation_guide.md`)](./doc/letterpress_automation_guide.md)** — Complete step-by-step instructions with screenshots on how to install and use the Illustrator scripts.
- **[Letterpress File Setup — Layers (`doc/letterpress_file_setup_layers.md`)](./doc/letterpress_file_setup_layers.md)** — Layer naming conventions, the 3 color layer exceptions (`NeutralBlackU`, `WarmGray11U`, `BlindDeboss`), `editable` + `compound` setup, and expanding strokes & fills.
- **[Letterpress File Setup — Details (`doc/letterpress_file_setup_details.md`)](./doc/letterpress_file_setup_details.md)** — Line thickness (`>= 0.75 pt`), common font stroke weights, knockout type (`+2 pt`), overprinting, trapping, and overlapping Blind Deboss QC.
- **[Wedding Letterpress Color Management (`doc/wedding_letterpress_color_management.md`)](./doc/wedding_letterpress_color_management.md)** — Solid Uncoated (`U`) spot colors, 3-color maximum, heavy ink coverage (`> 0.5"`), 1-color Blind Deboss QC notes, and Pantone Bridge (`UP`) CMYK matching for associated digital orders.
- **[Proofing & Punctuation Guide (`doc/proof_guide.md`)](./doc/proof_guide.md)** — Dates, times (`o'clock`, `half past`), 1-line vs. 2-line addresses, and company/registry spelling rules.
- **[Product Limitations Guide (`doc/product_limit.md`)](./doc/product_limit.md)** — Core product restrictions across Standard, Foil-Pressed, Letterpress, Postcards, All-In-One (AIO), Disney, and PYOD cards.
- **[QC & Proofing Notes Reference (`doc/qc_notes.md`)](./doc/qc_notes.md)** — Structured library of 43+ DA/QC customer note templates (Photos, Fonts & Sizing, Foil & Letterpress, Addressing & Cards, Discontinued Photo Templates).
- **[Customer Proofing Notes (`doc/note.md`)](./doc/note.md)** — Additional copy-ready customer note templates for DA and QC proofing.
- **[Minted Font Minimums Database (`doc/font_minimum_size.csv`)](./doc/font_minimum_size.csv)** — Official 4,091-font dataset with minimum point sizes, minimum stroke weights, style categories, special character flags, and envelope eligibility.

---

## Quick Start: Local Illustrator Bridge (Auto-Open & Close `.ai`)

Connect **[`minted_checklist.html`](./minted_checklist.html)** to Adobe Illustrator so extracted order `.ai` files open automatically and previous/finished files close on demand (or on **`SUBMIT`**).

### 1. Keep the Bridge Files Together
Keep `minted_checklist.html` and your OS bridge pair in the same local folder:
- **Windows:** `start_illustrator_bridge.bat` + `illustrator_bridge.ps1`
- **macOS:** `start_illustrator_bridge.command` + `illustrator_bridge_mac.py`

### 2. Start the Local Bridge
- **Windows:** Double-click **`start_illustrator_bridge.bat`** *(no Administrator permissions or extra installs required)* and leave the window open while working.
- **macOS:** First time only, run `chmod +x start_illustrator_bridge.command` in Terminal (or right-click → **Open** if Gatekeeper prompts), then double-click **`start_illustrator_bridge.command`**. Click **OK** if macOS asks to allow Terminal to control Adobe Illustrator.

### 3. Connect Inside `minted_checklist.html`
1. Open **`minted_checklist.html`** in **Chrome** or **Edge**.
2. Click **`📁 Folder`** (next to Order Number) and verify the top bar displays **🟢 Illustrator Bridge Connected** *(click **`↻ Check`** if needed)*.
3. Open **`⚙️ Settings`** → **`4. Adobe Illustrator Bridge (Auto-Open & Close .ai)`**:
   - Click **`📂 Browse via Bridge`** to save the exact OS path to your **DA Proof Directory**.
   - Configure your automation checkboxes:
     - **Auto-open extracted `.ai` file(s) in Adobe Illustrator** *(default: on)*
     - **Auto-close previous open `.ai` file(s) before opening new order**
     - **Auto-close active `.ai` in Illustrator after clicking SUBMIT**
   - Pick your close save mode (**`Prompt to save changes (safest)`**, **`Save automatically before closing`**, or **`Close without saving`**).
4. Click **`✓ Save & Close Settings`**.

See **[`doc/illustrator_bridge_guide.md`](./doc/illustrator_bridge_guide.md)** for full setup details, local API endpoints (`127.0.0.1:47891`), security notes, and troubleshooting.

---

## Quick Start in Adobe Illustrator (Preflight & Letterpress Scripts)

### Option 1: Keep in Your Own Local Folder (Recommended — No Admin Required)

1. Create your own folder (e.g., `Documents\Minted Tools\` on Windows or `~/Documents/Minted Tools/` on macOS).
2. Copy **both** `.jsx` script files into that same folder _(keeping both together allows the **`LP Setup Wizard...`** button inside the Preflight Palette to launch automatically)_:
   - **[`minted_checklist_preflight_illustrator_automation.jsx`](./minted_checklist_preflight_illustrator_automation.jsx)**
   - **[`minted_letterpress_setup_automation.jsx`](./minted_letterpress_setup_automation.jsx)**
3. Open your `.ai` file in **Adobe Illustrator**.
4. Press **`Ctrl + F12`** (Windows) or **`Cmd + F12`** (Mac) — or go to **`File > Scripts > Other Script...`** — and select either script from your folder.

### Option 2: Permanent `File > Scripts > Minted Tools` Submenu (Optional)

1. Create a **`Minted Tools`** subfolder inside your Adobe Illustrator **`Scripts`** directory:
   - **Windows:** `C:\Program Files\Adobe\Adobe Illustrator <Version>\Presets\en_US\Scripts\Minted Tools\` _(click **Continue** if prompted for Administrator permission; replace `en_US` if you use another language)_
   - **macOS:** `/Applications/Adobe Illustrator <Version>/Presets.localized/en_US/Scripts/Minted Tools/` _(or `/Applications/Adobe Illustrator <Version>/Presets/en_US/Scripts/Minted Tools/`)_
2. Copy **both** `.jsx` script files into that **`Minted Tools`** subfolder.
3. Restart **Adobe Illustrator**. Both scripts will now appear grouped under **`File > Scripts > Minted Tools`**.

See **[`doc/letterpress_automation_guide.md`](./doc/letterpress_automation_guide.md)** for the full visual walkthrough.
