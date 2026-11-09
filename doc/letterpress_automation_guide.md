# Minted Letterpress Setup & Preflight Automation — User Guide

This guide explains how to use **[`minted_letterpress_setup_automation.jsx`](../minted_letterpress_setup_automation.jsx)** and **[`minted_checklist_preflight_illustrator_automation.jsx`](../minted_checklist_preflight_illustrator_automation.jsx)** in Adobe Illustrator to automate Minted Wedding Letterpress file setup, proofing, reproofing, and QC preflight checks.

---

## Table of Contents

1. [Quick Start: How to Launch the Scripts in Illustrator](#1-quick-start-how-to-launch-the-scripts-in-illustrator)
2. [Recommended Workflow: Initial Proofing to Final CS6 Save](#2-recommended-workflow-initial-proofing-to-final-cs6-save)
3. [Using the Letterpress Setup Wizard (`minted_letterpress_setup_automation.jsx`)](#3-using-the-letterpress-setup-wizard-minted_letterpress_setup_automationjsx)
4. [What Each Automation Step Does Behind the Scenes](#4-what-each-automation-step-does-behind-the-scenes)
5. [How to Handle Reproofs in 1 Click ("Revert to Editable")](#5-how-to-handle-reproofs-in-1-click-revert-to-editable)
6. [Using the Always-Open Preflight & Auto-Fixer Palette](#6-using-the-always-open-preflight--auto-fixer-palette)
7. [Special Cases & Color Layer Name Exceptions Reference](#7-special-cases--color-layer-name-exceptions-reference)

---

## 1. Quick Start: How to Launch the Scripts in Illustrator

You can run the scripts in two ways:

### Option A: Run Directly via `File > Scripts` (No Installation Required)
1. Open your Minted `.ai` design file (WTP or product file) in **Adobe Illustrator**.
2. Go to **`File > Scripts > Other Script...`** (Shortcut: **`Ctrl + F12`** on Windows / **`Cmd + F12`** on Mac).
3. Select either:
   - **`minted_checklist_preflight_illustrator_automation.jsx`** — Opens the **Always-Open Floating Preflight & Auto-Fixer Palette** (which also includes a **`LP Setup Wizard...`** button in its bottom toolbar).
   - **`minted_letterpress_setup_automation.jsx`** — Opens the **Wedding Letterpress Setup Wizard** directly.

### Option B: Install into Illustrator's `Scripts` Menu (Optional Permanent Shortcut)
To make both scripts appear permanently under `File > Scripts`:
1. Copy `minted_checklist_preflight_illustrator_automation.jsx` and `minted_letterpress_setup_automation.jsx` into your Illustrator Scripts folder:
   - **Windows:** `C:\Program Files\Adobe\Adobe Illustrator <Version>\Presets\en_US\Scripts\`
   - **Mac:** `/Applications/Adobe Illustrator <Version>/Presets/en_US/Scripts/`
2. Restart Illustrator. Both scripts will now appear directly under **`File > Scripts`**.

---

## 2. Recommended Workflow: Initial Proofing to Final CS6 Save

When you first open a WTP file for a Wedding Letterpress order, the Layers panel typically looks like this (`color 1`, `color 2`, and `id:bg` with `FOR DA` and a white `<Path>` rectangle):

![Initial WTP Layer Setup](../public/asset/letterpress_file_setup_layers/layer_setup.png)

Here is the fastest, safest workflow from start to finish:

### Phase A — While Proofing & Editing Copy (Keep Text Live)
1. Launch **`minted_checklist_preflight_illustrator_automation.jsx`** so the **Preflight Palette** stays floating on your screen while you work.
2. Click **`LP Setup Wizard...`** at the bottom of the palette (or run `minted_letterpress_setup_automation.jsx`).
3. Assign the customer's requested **Pantone Spot Color** to each color layer (e.g., `175U` for Layer 1, `7762U` for Layer 2).
4. Click **`Run Steps 1-3 Only (Keep Text Live)`**:
   - Deletes `id:bg`, `FOR DA`, and the white background `<Path>`.
   - Moves any `guides` to the bottom of the last color layer.
   - Renames `color 1` / `color 2` to `175U` / `7762U` and applies the `100%` Pantone Spot Color swatch + required Letterpress font strokes (`>= 0.1 pt`, `0.2 pt` Mrs. Eaves, `0.3 pt` Burgues Script) while **keeping all text live and editable**.
5. Finish your copy edits and click **`Re-Scan`** / **`Auto-Fix Text & Typography`** in the Preflight Palette to fix any double spaces, straight quotes/primes, or script tracking.

### Phase B — Finalizing for PrePress (`editable` + `compound`)
1. Once your proofing is complete, click **`LP Setup Wizard...`** again.
2. Click **`Run Selected Setup Steps`** (with **Step 4** checked).
3. The script automatically creates the finalized layer structure:

![Finalized Correct Layer Setup](../public/asset/letterpress_file_setup_layers/correct_layer_setup.png)

4. In the Preflight Palette, verify **`✔ ALL CHECKS PASSED`** and click **`Save Down to CS6 (.ai)`** to save the file in CS6 format directly in its own folder.

---

## 3. Using the Letterpress Setup Wizard (`minted_letterpress_setup_automation.jsx`)

When you open the **Wedding Letterpress Setup Wizard**, it automatically scans the active `.ai` document and displays two sections:

### Section 1: Enter Pantone Spot Color for Each Color Layer (Max 3 Colors)
- **Direct Manual Color Input**: For each color layer, simply type the Pantone code or color name into the input field (e.g. `175`, `7762U`, `2041`, `Soft Black`, `Graphite`, `Blind Deboss`).
- **Real-Time Name Auto-Formatting**: As you type or tab away, the wizard automatically normalizes the entry into Minted's exact layer naming standards:
  - Numerical Pantone codes: typing `175` or `175 U` formats automatically as **`175U`**.
  - **3 Official Exceptions:**
    - `Soft Black` or `Neutral Black` $\rightarrow$ **`NeutralBlackU`**
    - `Graphite` or `Warm Gray` $\rightarrow$ **`WarmGray11U`**
    - `Blind Deboss` $\rightarrow$ **`BlindDeboss`** (no trailing `"U"`)
- **Pantone Spot Resolution**: The automation automatically matches or creates the genuine 100% Pantone spot color in the document and applies it across all non-guide artwork on that layer.

### Section 2: Select Letterpress Setup Steps to Run
You can toggle any combination of the 4 automated steps:
- [ ] **Step 1 (Getting Started):** Move guides to bottom of last color layer & delete `id:bg` / white background rectangle paths.
- [ ] **Step 2 (Color Layers):** Rename layers to Pantone code & apply `100%` Pantone Spot Color swatch to all layer items.
- [ ] **Step 3 (Fonts & Lines):** Apply Letterpress font strokes (`>= 0.1 pt` / `0.2 pt` Mrs. Eaves / `0.3 pt` Burgues Script) & fix lines `< 0.75 pt`.
- [ ] **Step 4 (Finalize Structure):** Create locked/hidden `editable` group + outline text, Expand Stroke & Fill, make `compound` path & Overprint.

### Real-Time Loading & Progress Indicator
When running either setup mode, a dedicated **Progress Window** appears with a real-time progress bar and step-by-step descriptions:
- Shows the current layer and task being processed (cleaning layers, applying Adobe spot swatches, outlining text, expanding strokes, assembling compound paths, setting Overprint).
- Ensures Illustrator remains responsive and you always know the exact stage of automation.

### Action Buttons at the Bottom
| Button | When to Use It |
| :--- | :--- |
| **`Revert to Editable (For Reproofs)`** | Deletes the expanded `compound` path on each color layer and unlocks/unhides the `editable` group so you can edit live text on a reproof. |
| **`Run Steps 1-3 Only (Keep Text Live)`** | Cleans up `id:bg`, moves guides, renames layers, applies Pantone Spot swatches, and adds Letterpress font strokes while keeping text live for editing. |
| **`Run Selected Setup Steps`** | Runs all checked steps (including **Step 4** to create the locked/hidden `editable` group and the expanded `compound` path with Overprint ON, without dropping or deleting any artwork). |

---

## 4. What Each Automation Step Does Behind the Scenes

### Step 1: Layer Cleanup, Guides & Die-Cut Shape Placement
- Collects any `guides` group or guide paths across the document and moves them into a single **locked, visible `guides` group at the very bottom of the bottom Pantone color layer**.
- Deletes extra layers (`id:bg`, `background`, `FOR DA`) and removes full-card white background rectangle paths (`<Path>`).
- If the card was ordered with a **die-cut shape** (`Shape` / `Die-Cut` layer), moves the shape layer to the **very top** above all Pantone layers.

### Step 2: Pantone Spot Color Swatches & Opacity/Tint Reset
- Renames each color layer to its exact Pantone code with no spaces (`175U`, `7762U`, `2178U`, `NeutralBlackU`, `WarmGray11U`, `BlindDeboss`).
- Finds the matching Pantone Spot swatch in `doc.spots` (or creates a genuine `ColorModel.SPOT` swatch if not yet in the document) and applies it at **`100%` tint** and **`100%` opacity** to all non-guide artwork on that layer—fixing MBO's CMYK conversion automatically.

### Step 3: Letterpress Font Strokes & Minimum Line Thickness (`>= 0.75 pt`)
- Applies the required Minted Letterpress stroke weight to live text in the layer's Pantone Spot Color:
  - **Burgues Script:** `0.3 pt` stroke (with `Round Join`)
  - **Mrs. Eaves:** `0.2 pt` stroke
  - **Engravers MT:** `0.1 pt` stroke
  - **Regular Fonts:** `>= 0.1 pt` stroke (`0.15 pt` on thin scripts, with `Round Join` and `0` tracking on script fonts)
- Checks standalone stroked lines/paths and bumps any line thinner than **`0.75 pt`** up to **`0.75 pt`** so fine lines do not wash off during plate-making.

### Step 4: Finalizing `editable` Group + `compound` Path + Overprint
1. Groups all live text and design elements on the color layer into a group named **`editable`**.
2. **Duplicates** the `editable` group in the **exact same position**.
3. **Hides and locks** the original `editable` group.
4. In the duplicate group:
   - Outlines all text (`createOutline()`).
   - Runs **Expand Stroke & Fill** (`Object > Path > Outline Stroke` + `Object > Expand Appearance`, repeating automatically until all strokes are converted to outline fills):

     ![Expand Dialog Box Options](../public/asset/letterpress_file_setup_layers/expand_panel.png)

    - **Unites** (Pathfinder > Unite) each expanded letter/shape so its fill and expanded stroke become one solid shape before the compound path is made.

   - Combines all expanded paths on the layer into a single unlocked, visible **Compound Path** displaying natively as **`<Compound Path>`** with **zero stroke**:

     ![Final Compound Path With No Stroke](../public/asset/letterpress_file_setup_layers/compound_path.png)

5. Enables **`Overprint Fill`** and **`Overprint Stroke`** (`Window > Attributes`) on all items to prevent plate knockouts.

---

## 5. How to Handle Reproofs in 1 Click ("Revert to Editable")

If an order comes back for a **reproof** after the file was already finalized into `compound` + `editable`:

1. Open the `.ai` file and launch **`LP Setup Wizard...`** (`minted_letterpress_setup_automation.jsx`).
2. Click **`Revert to Editable (For Reproofs)`**.
3. The script will:
   - Delete the old expanded `compound` path on each Pantone layer.
   - Unlock and unhide the `editable` group and restore the live text frames and design elements to the layer.
4. Make your customer text/design changes on the live text.
5. Run **`LP Setup Wizard...`** -> **`Run Selected Setup Steps`** to re-generate a fresh `editable` + `compound` setup in 1 click!

---

## 6. Using the Always-Open Preflight & Auto-Fixer Palette

Run **[`minted_checklist_preflight_illustrator_automation.jsx`](../minted_checklist_preflight_illustrator_automation.jsx)** to open the floating Preflight window:

- **Always-Open Floating Window**: Stays open while you click, type, and edit objects on the Illustrator artboard.
- **Compact / Expand Mode**: Click **`Compact`** in the top-right of the toolbar to collapse the window into a slim status bar while editing, and click **`Expand`** to view the full table.
- **Auto-Detects `Standard Letterpress` Mode**: Automatically switches to `Standard Letterpress` mode when Pantone `U` layers, `NeutralBlackU`, `WarmGray11U`, `BlindDeboss`, or `compound`/`editable` items are present.
- **Audits Hidden `editable` Groups**: Even after you finalize a Letterpress file (when live text is hidden inside the locked `editable` group), the Preflight script inspects the text inside `editable` (tagged `[editable]`) to verify:
  - Official **4,091 Minted Font Minimum Sizes** (strict `FAIL` in Letterpress if below minimum).
  - **Knockout Type** (`+2 pt` above Minted minimum font size + stroke).
  - **Letterpress Font Stroke Minimums** (`>= 0.1 pt` general, `0.3 pt` Burgues Script, `0.2 pt` Mrs. Eaves, `0.1 pt` Engravers MT).
  - **Calendar Day-of-Week vs. Date** verification, **double spaces**, **straight quotes/primes**, and **Proofing Guide punctuation**.
- **Double-Click to Zoom & Select**: Double-click any flagged row in the table to select and center-zoom right to that object on the artboard.
- **1-Click `Save Down to CS6 (.ai)`**: Automatically removes temporary `0.225"` safety guides and saves the `.ai` file as **Illustrator CS6** directly in the file's own folder without opening a folder browser dialog.

---

## 7. Special Cases & Color Layer Name Exceptions Reference

### Three Non-Standard Layer Name Exceptions
Memorize these three colors from the Minted Wedding Letterpress swatch library—the Setup Wizard formats them automatically:

| Swatch Color Name | Also Listed On Website As | Required Layer Name | Important Rule |
| :--- | :--- | :--- | :--- |
| **Neutral Black** | Soft Black | **`NeutralBlackU`** | No spaces; non-numeric prefix + `U` |
| **Warm Gray** | Graphite | **`WarmGray11U`** | No spaces; non-numeric prefix + `11U` |
| **Blind Deboss** | Blind Deboss | **`BlindDeboss`** | **NO `"U"`** is included in this layer name |

### 1-Color `BlindDeboss` Orders
- If a Wedding Letterpress card has **only 1 color layer** and that layer is **`BlindDeboss`**, the card will be pressed **without ink**.
- Both the Setup Wizard and the Preflight Palette will alert you so QC can include the **1-Color Blind Deboss Customer Note** (available in **`Notes & Limits Guide`** -> Template #20).

### Associated Orders & Pantone Bridge (`UP`) Swatches
- **Wedding Letterpress Cards:** Always use **Solid Uncoated (`U`)** Spot swatches (e.g., `Matte Silver 877 U` on layer `877U`).
- **Non-Letterpress Matching Digital Cards:** Always use **CMYK Bridge (`UP`)** swatches (e.g., `Matte Silver 877 UP`) in `CMYK` document color mode, and include the **Letterpress & Digital Items In Order** QC note (Template #19 in **`Notes & Limits Guide`**).

