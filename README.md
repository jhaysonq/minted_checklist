# Minted Proofing, Preflight & Letterpress Automation Suite

An end-to-end proofing, quality-control preflight, and Adobe Illustrator automation toolkit for Minted Design Associates (DA) and Quality Control (QC) specialists.

---

## Included Tools & Scripts

| File                                                                                                                   | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| :--------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **[`minted_checklist_preflight_illustrator_automation.jsx`](./minted_checklist_preflight_illustrator_automation.jsx)** | **Always-Open Floating Illustrator Preflight & Auto-Fixer Palette.** Audits 4,091 official Minted font minimums & strokes, white text `>= 0.1 pt` strokes, calendar dates vs. days of the week, Proofing Guide punctuation, `0.225"` safety margins, `>= 240 PPI` photo resolution, Custom Foil Text (`id:foil_artwork`), Photo Mount, Envelope addressing (`+2 pt`), and full Wedding Letterpress layer/color/overprint compliance.                                                                                                                                         |
| **[`minted_letterpress_setup_automation.jsx`](./minted_letterpress_setup_automation.jsx)**                             | **1-Click Wedding Letterpress File Setup Wizard.** Automates `id:bg` cleanup, moving `guides` to the bottom color layer, Pantone Spot Color layer naming (including `NeutralBlackU`, `WarmGray11U`, and `BlindDeboss`), `100%` Spot swatch recoloring, Letterpress font strokes (`>= 0.1 pt` / `0.2 pt` Mrs. Eaves / `0.3 pt` Burgues Script), line thickness (`>= 0.75 pt`), locked/hidden `editable` group creation, text outlining + `Object > Expand` Stroke & Fill into a stroke-free `compound` path, `Overprint Fill`/`Overprint Stroke`, and 1-click Reproof revert. |
| **[`web.html`](./web.html)**                                                                                           | **DA & QC Productivity Tracker, Interactive Checklists & Reference Hub.** Features live DA/QC checklists, Customer Proofing Notes generator, Product Limitations, Proofing Guide, and an instant 4,091-font Minted Font Minimums search directory.                                                                                                                                                                                                                                                                                                                           |

---

## Documentation & Reference Guides (`doc/`)

- **[Preflight & Auto-Fixer Documentation (`doc/preflight_automation_guide.md`)](./doc/preflight_automation_guide.md)** — Complete guide for the floating preflight palette, interface walkthrough, all automated checks, in-place auto-fixing, 4,091-font search, and CS6 export.
- **[Letterpress Setup & Preflight Automation User Guide (`doc/letterpress_automation_guide.md`)](./doc/letterpress_automation_guide.md)** — Complete step-by-step instructions with screenshots on how to install and use the Illustrator scripts.
- **[Letterpress File Setup — Layers (`doc/letterpress_file_setup_layers.md`)](./doc/letterpress_file_setup_layers.md)** — Layer naming conventions, the 3 color layer exceptions (`NeutralBlackU`, `WarmGray11U`, `BlindDeboss`), `editable` + `compound` setup, and expanding strokes & fills.
- **[Letterpress File Setup — Details (`doc/letterpress_file_setup_details.md`)](./doc/letterpress_file_setup_details.md)** — Line thickness (`>= 0.75 pt`), common font stroke weights, knockout type (`+2 pt`), overprinting, trapping, and overlapping Blind Deboss QC.
- **[Wedding Letterpress Color Management (`doc/wedding_letterpress_color_management.md`)](./doc/wedding_letterpress_color_management.md)** — Solid Uncoated (`U`) spot colors, 3-color maximum, heavy ink coverage (`> 0.5"`), 1-color Blind Deboss QC notes, and Pantone Bridge (`UP`) CMYK matching for associated digital orders.
- **[Proofing & Punctuation Guide (`doc/proof_guide.md`)](./doc/proof_guide.md)** — Dates, times (`o'clock`, `half past`), 1-line vs. 2-line addresses, and company/registry spelling rules.
- **[Product Limitations Guide (`doc/product_limit.md`)](./doc/product_limit.md)** — Core product restrictions across Standard, Foil-Pressed, Letterpress, Postcards, All-In-One (AIO), Disney, and PYOD cards.
- **[Customer Proofing Notes (`doc/note.md`)](./doc/note.md)** — Copy-ready customer note templates for DA and QC proofing.
- **[Minted Font Minimums Database (`doc/font_minimum_size.csv`)](./doc/font_minimum_size.csv)** — Official 4,091-font dataset with minimum point sizes, minimum stroke weights, style categories, special character flags, and envelope eligibility.

---

## Quick Start in Adobe Illustrator

### Option 1: Manual Installation (Permanent `File > Scripts` Menu)

1. Copy both `.jsx` script files:
   - **`minted_checklist_preflight_illustrator_automation.jsx`**
   - **`minted_letterpress_setup_automation.jsx`**
2. Paste them into your Adobe Illustrator **`Scripts`** folder:
   - **Windows:** `C:\Program Files\Adobe\Adobe Illustrator <Version>\Presets\en_US\Scripts\` *(click **Continue** if prompted for Administrator permission; replace `en_US` if you use another language)*
   - **macOS:** `/Applications/Adobe Illustrator <Version>/Presets.localized/en_US/Scripts/` *(or `/Applications/Adobe Illustrator <Version>/Presets/en_US/Scripts/`)*
3. Restart **Adobe Illustrator**. Both scripts will now appear permanently under **`File > Scripts`**.

### Option 2: Run Directly Without Installing

1. Open your `.ai` file in **Adobe Illustrator**.
2. Press **`Ctrl + F12`** (Windows) or **`Cmd + F12`** (Mac) — or go to **`File > Scripts > Other Script...`**.
3. Select **[`minted_checklist_preflight_illustrator_automation.jsx`](./minted_checklist_preflight_illustrator_automation.jsx)** to open the floating Preflight Palette, or select **[`minted_letterpress_setup_automation.jsx`](./minted_letterpress_setup_automation.jsx)** (also accessible via the **`LP Setup Wizard...`** button inside the Preflight Palette) to automate Wedding Letterpress setup.
4. See **[`doc/letterpress_automation_guide.md`](./doc/letterpress_automation_guide.md)** for the full visual walkthrough.
