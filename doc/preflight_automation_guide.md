# Minted Checklist Preflight & Auto-Fixer (`minted_checklist_preflight_illustrator_automation.jsx`) — Documentation

This document provides a complete guide to **[`minted_checklist_preflight_illustrator_automation.jsx`](../minted_checklist_preflight_illustrator_automation.jsx)**, an always-open, theme-responsive Adobe Illustrator preflight and auto-fixing palette built for Minted Design Associates (DAs) and Quality Control (QC) specialists.

---

## Table of Contents

1. [Overview & Key Features](#1-overview--key-features)
2. [How to Launch & Install in Adobe Illustrator](#2-how-to-launch--install-in-adobe-illustrator)
3. [Interface Walkthrough](#3-interface-walkthrough)
4. [Product Modes & Automatic Detection](#4-product-modes--automatic-detection)
5. [Complete Reference of All Automated Checks](#5-complete-reference-of-all-automated-checks)
6. [1-Click Safe In-Place Auto-Fixer](#6-1-click-safe-in-place-auto-fixer)
7. [Built-In Reference Hub: Notes, Limits, Proofing Guide & 4,091-Font Search](#7-built-in-reference-hub-notes-limits-proofing-guide--4091-font-search)
8. [1-Click Save Down to Illustrator CS6](#8-1-click-save-down-to-illustrator-cs6)

---

## 1. Overview & Key Features

- **Always-Open Floating Window (`#targetengine "main"` + `BridgeTalk`)**: Unlike standard modal Illustrator script dialogs that block the canvas, this palette stays floating on screen while you select, move, and edit artwork or switch between open `.ai` document tabs.
- **Theme-Responsive to Illustrator UI**: Automatically reads your Illustrator UI Brightness preference (`Dark`, `Medium Dark`, `Medium Light`, or `Light`) and styles all panels, scorecards, and compact views to match.
- **Compact Mode Toggle**: Collapse the window into a slim status bar while editing on the artboard, then expand it anytime with 1 click.
- **4,091-Font Official Minted Database Built-In**: Offline, zero-latency lookup of Minted's official minimum point sizes, minimum stroke weights, style classifications (`script`, `serif`, `sans serif`, `hand drawn`, etc.), special character support (`&`, `#`, `@`, `-`, `+`, `'`), and envelope eligibility.
- **Double-Click to Zoom & Highlight**: Double-click any flagged row in the findings table to automatically activate the item's artboard, zoom directly to it, and **visually select/highlight the exact offending text substring** (or select the object for non-text items) right on the artboard!
- **1-Click Native Spell Check ("Check Spelling...")**: Seamlessly triggers Adobe Illustrator's built-in dictionary-based spell checker (`Edit > Check Spelling...`), cycling through words and highlighting them on canvas.
- **Safe In-Place Auto-Fix**: Fixes double spaces, extra spaces before punctuation, straight prime marks (`'` / `"`), non-zero script tracking, missing `>= 0.1 pt` white text strokes, CFT script stroke joins, and Letterpress overprint/layer naming **without stripping mixed fonts, sizes, or colors inside a text frame**.

---

## 2. How to Launch & Install in Adobe Illustrator

### Method 1: Run On-Demand (`Ctrl + F12` / `Cmd + F12`)
1. Open any `.ai` design file in **Adobe Illustrator**.
2. Go to **`File > Scripts > Other Script...`** (or press **`Ctrl + F12`** on Windows / **`Cmd + F12`** on macOS).
3. Select **[`minted_checklist_preflight_illustrator_automation.jsx`](../minted_checklist_preflight_illustrator_automation.jsx)**.

### Method 2: Install Permanently into Illustrator's `File > Scripts` Menu
1. Copy `minted_checklist_preflight_illustrator_automation.jsx` (and `minted_letterpress_setup_automation.jsx`) into your Adobe Illustrator `Scripts` directory:
   - **Windows:** `C:\Program Files\Adobe\Adobe Illustrator <Version>\Presets\en_US\Scripts\`
   - **macOS:** `/Applications/Adobe Illustrator <Version>/Presets/en_US/Scripts/`
2. Restart Adobe Illustrator.
3. Launch anytime from **`File > Scripts > minted_checklist_preflight_illustrator_automation`**.

---

## 3. Interface Walkthrough

The floating palette is organized into **6 sections** from top to bottom:

### 1. Header Banner
- Displays the active **Document Name**, **Document Color Space** (`CMYK` or `RGB`), and **Artboard Count** (automatically updates when you switch `.ai` tabs and click **`Re-Scan`**).
- Shows the **Readiness Status Badge** (`✔ ALL CHECKS PASSED`, `⚠ REVIEW WARNINGS (N)`, or `✖ ACTION REQUIRED (N FAIL)`) and a visual **Health Progress Bar**.

### 2. KPI Scorecards Row
| Scorecard | Meaning |
| :--- | :--- |
| **`CRITICAL FAILS`** | Mandatory issues that must be resolved before saving (e.g., overset text, wrong calendar day-of-week, double spaces, missing linked photos, font > `1 pt` below minimum, missing Letterpress overprint/spot swatches). |
| **`WARNINGS / CHECK`** | Items requiring DA/QC attention or customer notes (e.g., font within `1 pt` below minimum, white text missing `>= 0.1 pt` stroke, photo `< 240 PPI`, text `< 0.225"` from trim edge, straight prime marks, Proofing Guide punctuation). |
| **`PASSED CHECKS`** | Total count of checklist categories that passed with zero issues. |
| **`1-CLICK FIXABLE`** | Count of issues that can be fixed immediately by clicking **`Auto-Fix Text & Typography`**. |

### 3. Workflow & Filter Toolbar
- **`Product Mode` Dropdown**: Switches audit rules for the current product type (auto-detected when the script opens).
- **`Show Passed Checks` Checkbox**: Uncheck to hide `✔ PASS` rows and focus strictly on `✖ FAIL` and `⚠ WARN` items.
- **`Safety Guides`**: Creates (or removes) a locked, non-printing layer (`_MINTED_SAFETY_GUIDES_0.225in`) drawing `0.225"` inset guide rectangles on every artboard.
- **`Notes Guide`**: Opens the companion reference dialog containing 25 customer note templates, product limitations, proofing rules, and the 4,091-font search tool.
- **`Check Spelling...`**: Launches Adobe Illustrator's built-in dictionary-based spell checker (`Edit > Check Spelling...`), cycling through words and highlighting them on canvas.
- **`Re-Scan`**: Re-audits the currently active Illustrator document after you make edits.
- **`Compact` / `Expand`**: Collapses the palette into a compact top bar so you have maximum screen space while working on the artboard.

### 4. Interactive Multi-Column Findings Table
- Columns: **`Status`** (`✖ FAIL` / `⚠ WARN` / `✔ PASS`), **`Checklist Area`**, **`Finding Details`**, and **`Artboard / Layer`** (e.g., `AB#1 / 175U`).
- **Single-Click a Row**: Displays the full finding message and object location in the **Selected Finding Inspector** below.
- **Double-Click a Row**: Selects the offending object on the artboard, zooms directly to it, and automatically highlights the exact offending text substring (e.g., misspelled word, typo, double space, straight quote, date mismatch, or placeholder text) inside the text frame.

### 5. Selected Finding Inspector Panel
- Shows full multi-line details for the selected row.
- **`Zoom & Highlight Text`**: Jumps to the flagged item on the canvas, centers the view, and visually highlights the exact offending text substring.
- **`Open Website URL`**: Enabled automatically whenever a URL (e.g., `theknot.com/us/...`, `zola.com/wedding/...`, `www.`) is detected in the card copy—opens the URL in your browser in 1 click so you can verify it loads and check if a password is required.

### 6. Bottom Action Footer
- **`Auto-Fix Text & Typography (N)`**: Runs all safe in-place fixes across the document and refreshes the audit table.
- **`Select All Flagged (N)`**: Selects every flagged PageItem in the document simultaneously.
- **`LP Setup Wizard...`**: Launches **[`minted_letterpress_setup_automation.jsx`](../minted_letterpress_setup_automation.jsx)** to automate Wedding Letterpress layer setup, then switches to `Standard Letterpress` mode and re-scans.
- **`Save Down to CS6 (.ai)`**: Strips temporary safety guides and saves the active file as **Illustrator CS6** right in its own folder.

---

## 4. Product Modes & Automatic Detection

When launched, [`autoDetectProductMode()`](../minted_checklist_preflight_illustrator_automation.jsx#L570-L614) inspects your document layers and selects the matching mode automatically:

| Product Mode | Auto-Detection Trigger | Special Rules Enforced |
| :--- | :--- | :--- |
| **1. Standard / General (DA & QC)** | Default mode when no CFT or Letterpress layers are detected. | Requires `CMYK` color mode, checks all 4,091 Minted font minimums & strokes, white text `>= 0.1 pt` stroke, dates, punctuation, `0.225"` safety margins, photos `>= 240 PPI`, FOC/BOC CMYK consistency, and Pantone Bridge (`UP`) usage. |
| **2. Custom Foil Text (CFT)** | Layer named `id:foil_artwork` is present. | Adds **`+1 pt`** to Minted font minimums for foil text; verifies `id:foil_artwork` exists and is visible; verifies live (unoutlined) text in `id:foil_artwork`; checks `Round Join` on stroked script fonts; flags non-foil layers using the `FOIL` spot swatch. |
| **3. Standard Letterpress** | Layers use Pantone `U` codes, `NeutralBlackU`, `WarmGray11U`, `BlindDeboss`, or contain `compound`/`editable` objects. | Allows `RGB` or `CMYK` for full Letterpress; enforces **max 3 Pantone colors**; validates Pantone layer names + 3 exceptions; allows `Shape` (die-cut) layer at top only; checks unlocked visible `compound` path (no stroke) + locked hidden `editable` group; audits hidden `editable` text for strict font minimums, Knockout Type (`+2 pt`), and Letterpress strokes (`>= 0.1 pt`, `0.2 pt` Mrs. Eaves, `0.3 pt` Burgues Script); checks lines `>= 0.75 pt`, `Overprint Fill`/`Stroke`, `100%` Spot tint/opacity, `> 0.5"` heavy ink coverage, and 1-color `BlindDeboss` QC alert. |
| **4. Photo Mount** | Manual selection for Photo Mount SKUs. | Verifies any `Foil` layer visibility is `ON` and checks `0.225"` safety margins and photo links. |
| **5. Envelope / Addressing (`+2pt Min`)** | Manual selection for Envelope / RAP / RCP files. | Adds **`+2 pt`** to Minted stationery font minimums and flags any font marked **Not Eligible for Envelopes** in the 4,091-font Minted database. |

---

## 5. Complete Reference of All Automated Checks

### A. Document, Photos & Layout Checks
| Check Category | Severity | Rule Description |
| :--- | :--- | :--- |
| **`Design File`** | `FAIL` | Flags `RGB` document color mode on digital/Bridge files (must be `CMYK`). Full Letterpress files pass in `CMYK` or `RGB`. |
| **`Photos` (Missing Links)** | `FAIL` | Flags any PlacedItem whose linked image file is missing or broken on disk. |
| **`Photos` (Resolution)** | `WARN` | Calculates effective PPI from the image transformation matrix and flags any PlacedItem or RasterItem `< 240 PPI`. |
| **`B&W Photo` (True B&W / Desaturation)** | `FAIL` / `PASS` | Inspects linked image headers (`JPEG`, `PNG`, `PSD`, `TIFF`) and samples image color regions via `app.convertSampleColor` to distinguish **True Black & White** photos (`1-channel Grayscale` or `100% desaturated R=G=B`) from **undesaturated / tinted "fake" B&W** photos (monochrome images with residual warm/sepia, cool/blue, green, or magenta casts, 4-channel CMYK B&W, or PSD Duotone). |
| **`Out-of-Gamut Photo`** | `WARN` / `PASS` | Checks color photographs for out-of-gamut / gamut-clamped vivid color regions (e.g., `vivid royal/electric blue`, `neon/bright green`, `vivid cyan/aqua`, `hot pink/magenta`, `bright orange/scarlet`) via Adobe Color Engine (`app.convertSampleColor`) round-trip and CMYK gamut-wall analysis so DA/QC can review the proof and include a customer note when necessary. |
| **`Safety Zone`** | `WARN` | Flags any visible text frame closer than **`0.225"` (`16.2 pt`)** to the artboard trim edge. |
| **`Color Consistency`** | `WARN` | Detects near-duplicate CMYK text colors across artboards (delta `1–8%`) to prevent unintentional FOC vs. BOC color drift. |
| **`Product Limit`** | `WARN` | Warns if a Letterpress document has multiple artboards (Back-of-Card printing is not permitted on any Letterpress card). |

### B. Typography, Minted Font Minimums & Stroke Checks
| Check Category | Severity | Auto-Fix? | Rule Description |
| :--- | :--- | :---: | :--- |
| **`Font Minimum` (> 1 pt below)** | `FAIL` | No | Font size is more than `1 pt` below its official Minted minimum (or **any** amount below minimum in `Standard Letterpress` mode). Includes `+1 pt` for CFT, `+2 pt` for Envelopes, and `+2 pt` for Letterpress Knockout Type. |
| **`Font Minimum` (<= 1 pt below)** | `WARN` | No | Font size is within `1 pt` below its official Minted minimum on non-Letterpress cards. |
| **`White Text Stroke`** | `WARN` / `FAIL` | **Yes** | Any white text (`0/0/0/0 CMYK`, `255/255/255 RGB`, `[Paper]`) must have at least a **`0.1 pt` stroke** (or the font's minimum stroke if `> 0.1 pt`). |
| **`Font Stroke Min` / `LP Font Stroke`** | `WARN` / `FAIL` | No | Checks the font's required minimum stroke from the 4,091-font database. In Letterpress mode, requires `>= 0.1 pt` on regular fonts, **`0.3 pt` on Burgues Script**, **`0.2 pt` on Mrs. Eaves**, and **`0.1 pt` on Engravers MT**. |
| **`Fonts` (Script Tracking)** | `FAIL` | **Yes** | Flags any script/calligraphy font whose tracking is not `0` (prevents disconnected or overlapping script loops). |
| **`Font Special Chars`** | `WARN` | No | Flags fonts marked in the Minted Font List as not supporting special characters (`&`, `#`, `@`, `-`, `+`, `'`) when those characters appear in the text. |
| **`Envelope Font`** | `FAIL` | No | In `Envelope / Addressing` mode, flags any font marked ineligible for envelope printing in the Minted Font List. |
| **`CFT Stroke`** | `WARN` | **Yes** | In `Custom Foil Text` mode, flags stroked script fonts whose stroke join is not `Round Join`. |

### C. Copy, Dates, Punctuation & Proofing Guide Checks
| Check Category | Severity | Auto-Fix? | Rule Description |
| :--- | :--- | :---: | :--- |
| **`Copy / Overset`** | `FAIL` | No | Detects Area Text frames where characters overflow and are clipped/cut off. |
| **`Text / Empty`** | `WARN` | **Yes** (Remove) | Detects empty or whitespace-only text frames across layers and safely removes them during 1-click Auto-Fix. |
| **`Color / Fill & Stroke`** | `FAIL` / `WARN` | No | Flags text or artwork paths where stroke weight > 0 but the stroke color does not match the fill color (critical FAIL on Letterpress and stroked typography). |
| **`Text / Spaces`** | `FAIL` | **Yes** | Detects double spaces (`  `) or extra spaces before punctuation (` ,`, ` .`, ` ;`, ` !`, ` ?`). |
| **`Text / Spaces` (No Spaces / Concatenated)** | `WARN` | No | Detects text strings with missing spaces between words (CamelCase like `SaveTheDate`, `DinnerAndDancing`), missing spaces after punctuation (`Saturday,September`), word/number concatenation (`September23`), and joined stationery phrases (`SAVETHEDATE`, `TOGETHERWITHTHEIRFAMILIES`). |
| **`Typography` (Prime Marks)** | `WARN` | **Yes** | Detects straight prime marks (`'` or `"`) instead of typographer's curly apostrophes/quotes (`’`, `“`, `”`). |
| **`Text / Dates` (Calendar Check)** | `FAIL` | No | Parses written dates with days of the week (e.g., `"Saturday, October 14, 2026"`) and verifies the actual calendar day of the week (`2020–2035`). |
| **`Copy` (Placeholders)** | `FAIL` | No | Flags unedited template placeholder text (`lorem`, `ipsum`, `your text`, `sample text`, `bride & groom`, `first last`, `123 main`, `city, state`, `00000`). |
| **`Spell Check` (Repeated Words)** | `FAIL` | No | Detects accidental duplicate words in copy (e.g., `"in the the garden"`, `"at at 5:00"`). |
| **`Spell Check` (Common Typos)** | `WARN` | No | Flags common stationery and wedding misspellings (e.g., `accomodate`, `seperate`, `recieve`, `untill`, `occured`, `tommorow`, `fourty`, `truely`, `restaraunt`, `febuary`, `wedensday`, `ceromony`). |
| **`Line Breaks`** | `WARN` | No | Flags words broken by a hyphen across line breaks. |
| **`Text / Zip`** | `WARN` | No | Detects 4-digit US zip codes after a state abbreviation (e.g., `MA 2115` missing a leading `0`). |
| **`Website URL`** | `WARN` | 1-Click Open | Extracts wedding/personal URLs so DA/QC can test them in 1 click via **`Open Website URL`**. |
| **`Proof Guide / Date`** | `WARN` | No | Flags commas between Month/Holiday and Year (`"August, 2026"` -> `"August 2026"`) or commas in inverted dates (`"19 January, 2026"` -> `"19 January 2026"`). |
| **`Proof Guide / Address`** | `WARN` | No | Flags trailing commas at the end of line 1 in a 2-line address. |
| **`Proof Guide / Time`** | `WARN` | No | Flags `"o'clock"` used with `"half past"` or minutes (only allowed on exact hours) and flags hyphenated `"half-past"`. |
| **`Proof Guide / Hyphen`** | `WARN` | No | Verifies that spelled-out Year and spelled-out Time hyphenation are consistent across the card. |
| **`Proof Guide / Registry`** | `WARN` | No | Enforces official Minted registry spellings: `Williams-Sonoma`, `Crate and Barrel`, `Bed Bath & Beyond`, `buybuyBaby`. |

### D. Wedding Letterpress Checks (`Standard Letterpress` Mode)
| Check Category | Severity | Auto-Fix? | Rule Description |
| :--- | :--- | :---: | :--- |
| **`LP Layer Name`** | `FAIL` | Wizard | Layer names must be the Pantone Solid Uncoated code with no spaces ending in `U` (e.g., `7764U`, `2178U`) or one of the 3 official exceptions: **`NeutralBlackU`**, **`WarmGray11U`**, or **`BlindDeboss`** (no `U`). |
| **`LP Die-Cut Layer`** | `PASS` / `FAIL` | Wizard | Allows a `Shape` / `Die-Cut` layer **only** when placed at the very top (`index 0`) above all Pantone layers. |
| **`LP Color Limit`** | `FAIL` | No | Flags a `FAIL` if more than **3 Pantone color layers** exist on a card. |
| **`LP Compound Path`** | `FAIL` / `WARN` | **Yes** (Name) | Each color layer must have 1 unlocked, visible `CompoundPathItem` named **`compound`** with `100%` opacity. |
| **`LP Expand Stroke`** | `FAIL` | Wizard | Verifies the `compound` path has **zero stroke** (`Object > Expand` Stroke & Fill must be applied before making the compound path). |
| **`LP Editable Group`** | `FAIL` / `WARN` | **Yes** | Each color layer must have a **locked and hidden** `GroupItem` named **`editable`** in the exact same position as `compound`. |
| **`LP Live Text` / `LP Extra Path`** | `FAIL` | Wizard | Flags any visible unoutlined live text left outside `editable` or leftover white background rectangle paths. |
| **`LP Spot Color` / `LP Layer Color`** | `FAIL` | Wizard | Flags MBO process `CMYK`/`RGB` colors, Pantone Bridge (`UP`) swatches on Letterpress layers, spot color tints `< 100%`, opacities `< 100%`, or items whose Spot swatch doesn't match the layer name. |
| **`LP Overprint`** | `FAIL` | **Yes** | Verifies **`Overprint Fill`** and **`Overprint Stroke`** (`Window > Attributes`) are enabled on all Letterpress paths to prevent plate knockouts. |
| **`LP Line Thickness`** | `FAIL` | Wizard | Flags any standalone stroked line/path thinner than **`0.75 pt`**. |
| **`LP Ink Coverage`** | `WARN` | No | Warns when solid filled areas larger than **`0.5"` (`36 pt`)** share a layer with thin lines or type. |
| **`LP Blind Deboss`** | `WARN` | Note #20 | Alerts QC when a 1-color card is `BlindDeboss` only (prints without ink) or when `BlindDeboss` overlaps ink layers (verify zero knockouts in Acrobat Output Preview). |

---

## 6. 1-Click Safe In-Place Auto-Fixer

Clicking **`Auto-Fix Text & Typography`** runs [`autoFixTextAndTypography()`](../minted_checklist_preflight_illustrator_automation.jsx#L1947-L2100):

1. **Removes Empty & Blank Textboxes**: Safely detects and deletes leftover empty or whitespace-only point/area textboxes from unlocked layers.
2. **Preserves Mixed Styling Within Text Frames**: Iterates through `textRange.characters` from back to front so replacing or removing characters never resets mixed fonts, point sizes, baselines, or colors inside a multi-style text frame.
3. **Fixes Double Spaces & Space Before Punctuation**: Removes duplicate spaces and extra spaces before `,`, `.`, `;`, `!`, and `?`.
4. **Converts Straight Primes to Curly Quotes/Apostrophes**: Converts `'` to `’` (`\u2019`) and contextually converts `"` to opening `“` (`\u201C`) or closing `”` (`\u201D`).
5. **Resets Script Font Tracking to `0`**: Sets `characterAttributes.tracking = 0` on any script font word.
6. **Applies `>= 0.1 pt` Stroke to White Text**: Applies the fill color as a `>= 0.1 pt` stroke (or the font's required minimum stroke if higher) on white text, with `Round Join` on script fonts.
7. **Applies `Round Join` on CFT Script Strokes**: In `Custom Foil Text` mode, sets `StrokeJoin.ROUNDENDJOIN` on stroked script words.
8. **Fixes Letterpress Overprint & Naming**: In `Standard Letterpress` mode, enables `Overprint Fill` and `Overprint Stroke` on all visible layer paths, renames the compound path to `"compound"`, and renames/hides/locks the `"editable"` group.

---

## 7. Built-In Reference Hub: Notes, Limits, Proofing Guide & 4,091-Font Search

Clicking **`Notes & Limits Guide`** in the toolbar opens a searchable companion dialog containing:

1. **25 Customer Proofing Note Templates & Reference Guides**:
   - Auto-fills `[CUSTOMER FIRST NAME]` across all templates when you type the customer's name.
   - Includes **General Response**, **Reproof Note**, **Foil Note**, **General Letterpress Note**, **Photo Quality (< 240 PPI)**, **RCP/RAP Changes**, **Validating QR Codes**, **Adding Back of Card Printing**, **Missing Reply-By Date**, **Adding Liner**, **Letterpress & Digital Items In Order (Pantone Bridge)**, **1-Color Blind Deboss (No Ink)**, and full reference summaries for **Letterpress Layers**, **Letterpress Details**, **Letterpress Color Management**, **Product Limitations**, and **Proofing & Punctuation Rules**.
2. **Instant 4,091-Font Minted Minimums Search**:
   - Type any font name (e.g., `Belluccia`, `Mrs Eaves`, `Burgues`, `Brandon`) to immediately view its **Stationery Minimum Size**, **CFT Minimum (`+1 pt`)**, **Envelope Minimum (`+2 pt`)**, **Minimum Stroke Weight**, **Style Category**, **Special Character Support**, and **Envelope Eligibility**.

---

## 8. 1-Click Save Down to Illustrator CS6 & Warning Override Dialog

Clicking **`Save Down to CS6 (.ai)`** in the bottom-right footer runs [`saveDownToCS6()`](../minted_checklist_preflight_illustrator_automation.jsx):

### Unresolved Fails & Warnings Override Checklist Dialog
If the active document contains any unresolved **Critical Fails** or **Warnings**, an interactive Preflight Alert dialog automatically intercepts the save command:
- **Interactive Issue Checklist**: Lists every failing and warning check with its category, description, and location.
- **Check to Disregard**: Individual checkboxes permit DA and QC specialists to review each issue and acknowledge/disregard acceptable items.
- **`Check All to Disregard` / `Uncheck All`**: 1-click bulk toggles for rapid review.
- **`Select Flagged on Artboard`**: Immediately selects all flagged elements in Illustrator behind the dialog so they can be inspected on canvas.
- **Safety Lockout**: The **`Disregard & Save Down to CS6 (.ai)`** button remains disabled until all items (or the master review checkbox) are confirmed.

### Clean Document Export
When all checks pass (or all flagged items are disregarded):
1. Automatically removes the temporary `_MINTED_SAFETY_GUIDES_0.225in` layer if it is currently shown on the artboard.
2. Configures `IllustratorSaveOptions` with `Compatibility.ILLUSTRATOR16` (**Illustrator CS6**), `pdfCompatible = true`, `embedICCProfile = true`, and `compressed = true`.
3. Saves the file **directly into the active document's own folder** without prompting you to browse directories (only showing a save dialog if the document is brand-new/`Untitled` and has never been saved).

