/**
 * ============================================================================
 * MINTED LETTERPRESS FILE SETUP AUTOMATION FOR ILLUSTRATOR (.JSX)
 * ============================================================================
 * Automates the complete Minted Letterpress proofing & finalization
 * workflow based on:
 *   - doc/letterpress_file_setup_layers.md
 *   - doc/letterpress_file_setup_details.md
 *   - doc/wedding_letterpress_color_management.md
 *
 * WHAT THIS SCRIPT AUTOMATES:
 *   1. Getting Started & Layer Cleanup:
 *      - Moves any guides to a locked "guides" group at the bottom of the
 *        bottom Pantone color layer.
 *      - Deletes "id:bg" / "background" layers, "FOR DA" notes, and leftover
 *        white background rectangle paths (<Path>).
 *      - Keeps any Shape (die-cut) layer at the very top above Pantone layers.
 *   2. Pantone Spot Color Swatches & Layer Naming (Max 3 Colors):
 *      - Bases colors directly on Adobe Libraries (Adobe CC Libraries & Swatches,
 *        open Swatch Library documents, or imported .ai/.ase Swatch Library files).
 *      - Renames each color layer ("color 1", "color 2", etc.) to the exact
 *        Pantone Solid Uncoated code with NO spaces (e.g., "175U", "7762U",
 *        "2178U", "2041U", "877U") or the 3 official exceptions:
 *          * Neutral Black / Soft Black -> "NeutralBlackU"
 *          * Warm Gray / Graphite       -> "WarmGray11U"
 *          * Blind Deboss (no "U"!)     -> "BlindDeboss"
 *      - Applies the authentic 100% Pantone Spot Color swatch to all artwork on each
 *        layer (replacing MBO CMYK conversions, tints < 100%, or opacities).
 *   3. Letterpress Font Strokes & Line Thickness (>= 0.75 pt):
 *      - Applies >= 0.1 pt stroke to regular fonts, 0.3 pt to Burgues Script,
 *        0.2 pt to Mrs. Eaves, 0.1 pt to Engravers MT (with Round Joins on scripts).
 *      - Bumps thin standalone lines (< 0.75 pt) up to 0.75 pt so they don't
 *        wash off during plate-making.
 *   4. Finalizing Layer Structure ("editable" + "compound" + Overprint):
 *      - Preserves user artwork hierarchy: groups all live text & design elements
 *        on each color layer into a group named "editable".
 *      - Duplicates "editable" in the exact same position, then locks & hides
 *        the original "editable" group for future reproofs.
 *      - In the duplicate group: Outlines all text, expands strokes & appearance
 *        (Object > Path > Outline Stroke & Object > Expand Appearance) so all
 *        strokes become filled outline shapes with zero lost detail.
 *      - Combines all expanded paths into a single unlocked, visible Compound Path
 *        named "compound" (with zero stroke, preserving stroke weight as fill geometry).
 *      - Enables Overprint Fill & Overprint Stroke (Window > Attributes) across
 *        all color layers to prevent plate knockouts.
 *   5. Live Loading & Progress Dialog:
 *      - Real-time progress window with progress bar and detailed step descriptions
 *        so you always know the automation is actively running.
 *   6. 1-Click Reproof Revert ("Revert to Editable"):
 *      - For reproofs, deletes the expanded "compound" path and unlocks/unhides
 *        the "editable" group so you can edit live text immediately!
 * ============================================================================
 */

#target illustrator
#targetengine "main"

(function () {
  if (app.documents.length === 0) {
    alert("Minted Letterpress Setup:\nPlease open an Illustrator (.ai) document first.");
    return;
  }

  var doc = null;
  try {
    if (app.documents && app.documents.length > 0) {
      try {
        doc = app.activeDocument;
      } catch (eAct) {
        doc = app.documents[0];
      }
    }
  } catch (eInit) {}

  function syncActiveDocument() {
    try {
      if (app.documents && app.documents.length > 0) {
        try {
          doc = app.activeDocument;
          if (doc) return true;
        } catch (eActive) {}

        if (doc) {
          try {
            var targetName = doc.name;
            for (var d = 0; d < app.documents.length; d++) {
              if (app.documents[d].name === targetName) {
                doc = app.documents[d];
                try { doc.activate(); } catch (eAct1) {}
                return true;
              }
            }
          } catch (eDocMatch) {}
        }

        try {
          doc = app.documents[0];
          if (doc) {
            try { doc.activate(); } catch (eAct2) {}
            return true;
          }
        } catch (eDoc0) {}
      }
    } catch (eDocs) {}

    try {
      if (app.documents && app.documents.length > 0) {
        doc = app.documents[0];
        try { doc.activate(); } catch (eActFallback) {}
        return true;
      }
    } catch (eFallback) {}

    doc = null;
    return false;
  }

  // Modeless floating palette singleton management
  if ($.global.__MintedLetterpressPalette) {
    try {
      $.global.__MintedLetterpressPalette.close();
    } catch (e) {}
    $.global.__MintedLetterpressPalette = null;
  }

  var SAFETY_GUIDE_LAYER_NAME = "_MINTED_SAFETY_GUIDES_0.225in";
  var MIN_LETTERPRESS_LINE_PT = 0.75;
  var MIN_LETTERPRESS_TEXT_STROKE = 0.1;

  // Complete Built-in Minted Letterpress Pantone Solid Uncoated Fallback Library
  // (59 Swatches + 3 Official Exceptions per doc/wedding_letterpress_color_management.md)
  var MINTED_LP_SWATCH_PRESETS = [
    { label: "Neutral Black (Soft Black) -> NeutralBlackU [Exception]", code: "NeutralBlackU", spotName: "Neutral Black - NeutralBlackU", cmyk: [65, 58, 57, 88] },
    { label: "Warm Gray (Graphite) -> WarmGray11U [Exception]",        code: "WarmGray11U",   spotName: "Warm Gray - WarmGray11U",       cmyk: [48, 42, 42, 25] },
    { label: "Blind Deboss (No Ink / No 'U') -> BlindDeboss [Exception]", code: "BlindDeboss", spotName: "Blind Deboss",                  cmyk: [15, 10, 12, 0]  },
    { label: "Burnt Sienna - 175 U -> 175U",       code: "175U",  spotName: "Burnt Sienna - 175 U",  cmyk: [25, 62, 65, 30] },
    { label: "Moss - 7762 U -> 7762U",             code: "7762U", spotName: "Moss - 7762 U",         cmyk: [52, 32, 74, 24] },
    { label: "Stone - 2178 U -> 2178U",            code: "2178U", spotName: "Stone - 2178 U",        cmyk: [52, 34, 30, 10] },
    { label: "Merlot - 2041 U -> 2041U",           code: "2041U", spotName: "Merlot - 2041 U",       cmyk: [28, 82, 45, 32] },
    { label: "Matte Silver - 877 U -> 877U",       code: "877U",  spotName: "Matte Silver 877 U",    cmyk: [28, 19, 19, 2]  },
    { label: "Matte Gold - 871 U -> 871U",         code: "871U",  spotName: "Matte Gold 871 U",      cmyk: [25, 32, 65, 10] },
    { label: "Rosewood - 1805 U -> 1805U",         code: "1805U", spotName: "Rosewood - 1805 U",     cmyk: [20, 85, 65, 18] },
    { label: "Scarlet - 186 U -> 186U",            code: "186U",  spotName: "Scarlet - 186 U",       cmyk: [10, 92, 78, 2]  },
    { label: "Azalea - 7424 U -> 7424U",           code: "7424U", spotName: "Azalea - 7424 U",       cmyk: [8, 82, 24, 0]   },
    { label: "Tulip - 198 U -> 198U",              code: "198U",  spotName: "Tulip - 198 U",         cmyk: [8, 72, 35, 0]   },
    { label: "Rose - 177 U -> 177U",               code: "177U",  spotName: "Rose - 177 U",          cmyk: [4, 52, 32, 0]   },
    { label: "Peach - 487 U -> 487U",              code: "487U",  spotName: "Peach - 487 U",         cmyk: [4, 36, 32, 0]   },
    { label: "Pumpkin - 152 U -> 152U",            code: "152U",  spotName: "Pumpkin - 152 U",       cmyk: [5, 60, 88, 0]   },
    { label: "Dandelion - 7406 U -> 7406U",        code: "7406U", spotName: "Dandelion - 7406 U",    cmyk: [4, 22, 88, 0]   },
    { label: "Faux Gold - 7407 U -> 7407U",        code: "7407U", spotName: "Faux Gold - 7407 U",    cmyk: [18, 36, 72, 4]  },
    { label: "Coffee - 476 U -> 476U",             code: "476U",  spotName: "Coffee - 476 U",        cmyk: [45, 64, 68, 48] },
    { label: "Toffee - 7517 U -> 7517U",           code: "7517U", spotName: "Toffee - 7517 U",       cmyk: [30, 62, 68, 22] },
    { label: "Dusty Rose - 7585 U -> 7585U",       code: "7585U", spotName: "Dusty Rose - 7585 U",   cmyk: [22, 56, 48, 8]  },
    { label: "Olive / Dark Moss - 7764 U -> 7764U", code: "7764U", spotName: "Olive - 7764 U",       cmyk: [58, 38, 82, 38] },
    { label: "Pistachio - 2306 U -> 2306U",        code: "2306U", spotName: "Pistachio - 2306 U",    cmyk: [42, 18, 68, 4]  },
    { label: "Surplus Green - 619 U -> 619U",      code: "619U",  spotName: "Surplus Green - 619 U", cmyk: [38, 28, 72, 12] },
    { label: "Mint - 7494 U -> 7494U",             code: "7494U", spotName: "Mint - 7494 U",         cmyk: [34, 10, 32, 0]  },
    { label: "Cucumber - 7726 U -> 7726U",         code: "7726U", spotName: "Cucumber - 7726 U",     cmyk: [68, 18, 56, 8]  },
    { label: "Shamrock - 340 U -> 340U",           code: "340U",  spotName: "Shamrock - 340 U",      cmyk: [78, 12, 68, 2]  },
    { label: "Pear - 7737 U -> 7737U",             code: "7737U", spotName: "Pear - 7737 U",         cmyk: [56, 12, 75, 2]  },
    { label: "Navy - 289 U -> 289U",               code: "289U",  spotName: "Navy - 289 U",          cmyk: [92, 72, 28, 42] },
    { label: "Slate - 5405 U -> 5405U",            code: "5405U", spotName: "Slate - 5405 U",        cmyk: [68, 45, 32, 18] },
    { label: "French Blue - 542 U -> 542U",        code: "542U",  spotName: "French Blue - 542 U",   cmyk: [62, 32, 14, 2]  },
    { label: "Sky - 551 U -> 551U",                code: "551U",  spotName: "Sky - 551 U",           cmyk: [32, 14, 10, 0]  },
    { label: "Eggplant - 519 U -> 519U",           code: "519U",  spotName: "Eggplant - 519 U",      cmyk: [68, 82, 32, 28] },
    { label: "Lavender - 529 U -> 529U",           code: "529U",  spotName: "Lavender - 529 U",      cmyk: [26, 36, 6, 0]   },
    { label: "Sea Glass - 7472 U -> 7472U",        code: "7472U", spotName: "Sea Glass - 7472 U",    cmyk: [55, 6, 28, 0]   },
    { label: "Spruce - 5483 U -> 5483U",           code: "5483U", spotName: "Spruce - 5483 U",       cmyk: [65, 25, 35, 12] },
    { label: "Midnight - 2965 U -> 2965U",         code: "2965U", spotName: "Midnight - 2965 U",     cmyk: [100, 75, 38, 55]},
    { label: "Indigo - 534 U -> 534U",             code: "534U",  spotName: "Indigo - 534 U",         cmyk: [95, 80, 30, 35] },
    { label: "Cloud - 290 U -> 290U",              code: "290U",  spotName: "Cloud - 290 U",          cmyk: [25, 8, 4, 0]    },
    { label: "Chalk - 7541 U -> 7541U",            code: "7541U", spotName: "Chalk - 7541 U",        cmyk: [8, 4, 6, 0]     },
    { label: "Dove - 422 U -> 422U",               code: "422U",  spotName: "Dove - 422 U",           cmyk: [20, 14, 15, 0]  },
    { label: "Charcoal - 424 U -> 424U",           code: "424U",  spotName: "Charcoal - 424 U",       cmyk: [45, 35, 35, 15] },
    { label: "Sand - 7527 U -> 7527U",             code: "7527U", spotName: "Sand - 7527 U",          cmyk: [12, 12, 18, 0]  },
    { label: "Oatmeal - 7529 U -> 7529U",          code: "7529U", spotName: "Oatmeal - 7529 U",       cmyk: [22, 22, 30, 2]  },
    { label: "Taupe - 7530 U -> 7530U",            code: "7530U", spotName: "Taupe - 7530 U",         cmyk: [30, 30, 40, 8]  },
    { label: "Linen - 468 U -> 468U",              code: "468U",  spotName: "Linen - 468 U",          cmyk: [10, 16, 32, 0]  },
    { label: "Khaki - 465 U -> 465U",              code: "465U",  spotName: "Khaki - 465 U",          cmyk: [20, 30, 55, 4]  },
    { label: "Butter - 155 U -> 155U",             code: "155U",  spotName: "Butter - 155 U",         cmyk: [2, 10, 35, 0]   },
    { label: "Cream - 7401 U -> 7401U",            code: "7401U", spotName: "Cream - 7401 U",         cmyk: [2, 6, 25, 0]    },
    { label: "Tangerine - 158 U -> 158U",          code: "158U",  spotName: "Tangerine - 158 U",      cmyk: [0, 62, 85, 0]   },
    { label: "Coral - 172 U -> 172U",              code: "172U",  spotName: "Coral - 172 U",          cmyk: [0, 75, 75, 0]   },
    { label: "Blush - 182 U -> 182U",              code: "182U",  spotName: "Blush - 182 U",          cmyk: [0, 42, 20, 0]   },
    { label: "Petal - 705 U -> 705U",              code: "705U",  spotName: "Petal - 705 U",          cmyk: [0, 20, 10, 0]   },
    { label: "Wine - 209 U -> 209U",               code: "209U",  spotName: "Wine - 209 U",           cmyk: [35, 95, 55, 40] },
    { label: "Plum - 222 U -> 222U",               code: "222U",  spotName: "Plum - 222 U",           cmyk: [30, 95, 40, 25] },
    { label: "Boysenberry - 242 U -> 242U",        code: "242U",  spotName: "Boysenberry - 242 U",    cmyk: [40, 100, 30, 20]},
    { label: "Violet - 2603 U -> 2603U",           code: "2603U", spotName: "Violet - 2603 U",        cmyk: [65, 95, 5, 0]   },
    { label: "Lilac - 7678 U -> 7678U",            code: "7678U", spotName: "Lilac - 7678 U",         cmyk: [48, 55, 12, 0]  },
    { label: "Sage - 5773 U -> 5773U",             code: "5773U", spotName: "Sage - 5773 U",          cmyk: [38, 20, 48, 2]  },
    { label: "Forest - 5753 U -> 5753U",           code: "5753U", spotName: "Forest - 5753 U",        cmyk: [65, 35, 80, 30] },
    { label: "Chartreuse - 583 U -> 583U",         code: "583U",  spotName: "Chartreuse - 583 U",     cmyk: [30, 5, 90, 0]   },
    { label: "Robin's Egg - 317 U -> 317U",        code: "317U",  spotName: "Robin's Egg - 317 U",    cmyk: [32, 0, 15, 0]   }
  ];

  function trimStr(s) {
    return String(s || "").replace(/^\s+|\s+$/g, "");
  }

  function isDieCutShapeLayerName(lName) {
    return /^(shape|die[\s\-_]*cut|die|kiss[\s\-_]*cut)$/i.test(trimStr(lName));
  }

  function isBackgroundOrGuideLayerName(lName) {
    return /^(id:bg|background|bg|guides?|for\s*da)$/i.test(trimStr(lName));
  }

  // Normalizes any user input or swatch name into the strict Minted Pantone Layer Name
  // e.g. "Merlot - 2041 U" -> "2041U"
  //      "Neutral Black" / "Soft Black" -> "NeutralBlackU"
  //      "Warm Gray" / "Graphite" -> "WarmGray11U"
  //      "Blind Deboss" / "BlindDebossU" -> "BlindDeboss"
  function normalizePantoneLayerCode(inputStr) {
    var s = trimStr(inputStr);
    if (!s) return "";
    if (/blind\s*deboss/i.test(s)) return "BlindDeboss";
    if (/neutral\s*black|soft\s*black/i.test(s)) return "NeutralBlackU";
    if (/warm\s*gr[ae]y|graphite/i.test(s)) return "WarmGray11U";

    // Extract digits + U if formatted like "Burnt Sienna - 175 U" or "PANTONE 7762 U"
    var m = s.match(/\b(\d{2,5})\s*U\b/i) || s.match(/(\d{2,5})U$/i);
    if (m) {
      return m[1] + "U";
    }
    // If just digits entered (e.g. "7764"), append "U"
    if (/^\d{2,5}$/.test(s)) {
      return s + "U";
    }
    // Remove all spaces and ensure trailing U unless BlindDeboss
    var compact = s.replace(/\s+/g, "");
    if (!/U$/i.test(compact)) {
      compact = compact + "U";
    } else {
      compact = compact.replace(/u$/, "U");
    }
    return compact;
  }

  function isWhiteColor(col) {
    if (!col) return false;
    try {
      var t = col.typename;
      if (t === "CMYKColor") {
        return (col.cyan <= 0.5 && col.magenta <= 0.5 && col.yellow <= 0.5 && col.black <= 0.5);
      }
      if (t === "GrayColor") return (col.gray <= 0.5);
      if (t === "RGBColor") return (col.red >= 254 && col.green >= 254 && col.blue >= 254);
      if (t === "SpotColor") {
        if (col.tint <= 0.5) return true;
        var spName = (col.spot && col.spot.name) ? col.spot.name.toLowerCase() : "";
        if (spName === "[paper]" || spName === "white" || spName === "paper") return true;
      }
    } catch (e) {}
    return false;
  }

  function looksLikeScriptFont(fontName) {
    var lower = String(fontName || "").toLowerCase();
    var kw = ["script", "callig", "hand", "brush", "cursive", "signature", "swash"];
    for (var i = 0; i < kw.length; i++) {
      if (lower.indexOf(kw[i]) !== -1) return true;
    }
    return false;
  }

  // Returns the required minimum stroke weight for a font in Letterpress mode
  // per doc/letterpress_file_setup_details.md:
  // - Burgues Script: 0.3 pt
  // - Mrs. Eaves: 0.2 pt
  // - Engravers MT: 0.1 pt
  // - Regular / other fonts: >= 0.1 pt
  function getRequiredLetterpressStroke(fontObj) {
    var fName = "";
    try {
      fName = (fontObj ? (fontObj.family + " " + fontObj.style + " " + fontObj.name) : "").toLowerCase();
    } catch (e) {}
    if (fName.indexOf("burgues") !== -1) return 0.3;
    if (/mrs\.?\s*eaves/.test(fName)) return 0.2;
    if (fName.indexOf("engravers mt") !== -1 || fName.indexOf("engraversmt") !== -1) return 0.1;
    if (looksLikeScriptFont(fName)) return 0.15;
    return MIN_LETTERPRESS_TEXT_STROKE; // 0.1 pt
  }

  // ==========================================================================
  // ADOBE LIBRARY & SPOT COLOR RESOLVER
  // ==========================================================================
  // Resolves SpotColors directly from Adobe Document swatches, open Adobe documents
  // (e.g. Letterpress-Pantone.ai), or imported Adobe Swatch Libraries (.ai/.ase).
  function getOrCreatePantoneSpotColor(layerCode, preferredSpotName) {
    var normCode = normalizePantoneLayerCode(layerCode);

    // 1. Search existing document spots first by exact spot name (Adobe Library Match)
    if (preferredSpotName) {
      for (var s0 = 0; s0 < doc.spots.length; s0++) {
        var sp0 = doc.spots[s0];
        if (!sp0 || !sp0.name || sp0.name === "[Registration]") continue;
        if (sp0.name.toLowerCase() === preferredSpotName.toLowerCase()) {
          var sc0 = new SpotColor();
          sc0.spot = sp0;
          sc0.tint = 100;
          return sc0;
        }
      }
    }

    // 2. Search existing document spots by normalized Pantone code
    for (var s1 = 0; s1 < doc.spots.length; s1++) {
      var sp1 = doc.spots[s1];
      if (!sp1 || !sp1.name || sp1.name === "[Registration]") continue;
      var existingCode = normalizePantoneLayerCode(sp1.name);
      if (existingCode.toLowerCase() === normCode.toLowerCase() && !/\bUP\b|UP$/i.test(sp1.name)) {
        var sc1 = new SpotColor();
        sc1.spot = sp1;
        sc1.tint = 100;
        return sc1;
      }
    }

    // 3. Search all other open documents in Illustrator (e.g. if the user opened
    // Letterpress-Pantone.ai or another swatch library as a tab/window)
    for (var od = 0; od < app.documents.length; od++) {
      var otherDoc = app.documents[od];
      if (otherDoc === doc) continue;
      try {
        for (var os = 0; os < otherDoc.spots.length; os++) {
          var oSp = otherDoc.spots[os];
          if (!oSp || !oSp.name || oSp.name === "[Registration]") continue;
          var oCode = normalizePantoneLayerCode(oSp.name);
          var matchesName = (preferredSpotName && oSp.name.toLowerCase() === preferredSpotName.toLowerCase());
          var matchesCode = (oCode.toLowerCase() === normCode.toLowerCase() && !/\bUP\b|UP$/i.test(oSp.name));

          if (matchesName || matchesCode) {
            // Import authentic Adobe Spot Color definition from the open library document into active doc
            var importedSpot = doc.spots.add();
            try {
              importedSpot.name = oSp.name;
            } catch (e) {
              importedSpot.name = normCode;
            }
            importedSpot.color = oSp.color;
            importedSpot.colorType = oSp.colorType;

            var scImport = new SpotColor();
            scImport.spot = importedSpot;
            scImport.tint = 100;
            return scImport;
          }
        }
      } catch (e) {}
    }

    // 4. Find official Minted preset name & screen preview CMYK values
    var cmykVals = [50, 40, 40, 15];
    var newSpotTitle = preferredSpotName || ("PANTONE " + normCode);
    if (normCode === "BlindDeboss") newSpotTitle = "Blind Deboss";
    else if (normCode === "NeutralBlackU") newSpotTitle = "Neutral Black - NeutralBlackU";
    else if (normCode === "WarmGray11U") newSpotTitle = "Warm Gray - WarmGray11U";

    for (var p = 0; p < MINTED_LP_SWATCH_PRESETS.length; p++) {
      if (MINTED_LP_SWATCH_PRESETS[p].code.toLowerCase() === normCode.toLowerCase()) {
        cmykVals = MINTED_LP_SWATCH_PRESETS[p].cmyk;
        if (!preferredSpotName) newSpotTitle = MINTED_LP_SWATCH_PRESETS[p].spotName;
        break;
      }
    }

    // 5. Create the authentic Spot swatch in the active document
    var newSpot = doc.spots.add();
    try {
      newSpot.name = newSpotTitle;
    } catch (e) {
      newSpot.name = normCode;
    }
    var previewColor = new CMYKColor();
    previewColor.cyan = cmykVals[0];
    previewColor.magenta = cmykVals[1];
    previewColor.yellow = cmykVals[2];
    previewColor.black = cmykVals[3];
    newSpot.color = previewColor;
    newSpot.colorType = ColorModel.SPOT;

    var spotCol = new SpotColor();
    spotCol.spot = newSpot;
    spotCol.tint = 100;
    return spotCol;
  }

  // Imports Spot Swatches from an external Adobe Swatch Library file (.ai or .ase) into the active document
  function importSwatchesFromAdobeLibraryFile(fileObj) {
    if (!fileObj || !fileObj.exists) return 0;
    var importedCount = 0;
    try {
      var libDoc = app.open(fileObj);
      if (libDoc) {
        for (var s = 0; s < libDoc.spots.length; s++) {
          var srcSpot = libDoc.spots[s];
          if (!srcSpot || !srcSpot.name || srcSpot.name === "[Registration]") continue;

          // Check if already in active doc
          var existsInDoc = false;
          for (var ds = 0; ds < doc.spots.length; ds++) {
            if (doc.spots[ds].name.toLowerCase() === srcSpot.name.toLowerCase()) {
              existsInDoc = true;
              break;
            }
          }
          if (!existsInDoc) {
            try {
              var newSpot = doc.spots.add();
              newSpot.name = srcSpot.name;
              newSpot.color = srcSpot.color;
              newSpot.colorType = srcSpot.colorType;
              importedCount++;
            } catch (e) {}
          }
        }
        libDoc.close(SaveOptions.DONOTSAVECHANGES);
      }
    } catch (e) {
      alert("Error importing swatches from library file:\n" + e.message);
    }
    return importedCount;
  }

  // Detects existing Pantone code on a layer (from layer name or first SpotColor object on the layer)
  function detectLayerInitialPantoneCode(lyr) {
    var lName = trimStr(lyr.name);
    if (/^(NeutralBlackU|WarmGray11U|BlindDeboss)$/i.test(lName) || /^[0-9]+[A-Za-z0-9]*U$/.test(lName)) {
      return normalizePantoneLayerCode(lName);
    }
    // Inspect items on the layer to see if a Pantone Spot swatch is already applied
    try {
      for (var t = 0; t < lyr.textFrames.length; t++) {
        var fc = lyr.textFrames[t].textRange.characterAttributes.fillColor;
        if (fc && fc.typename === "SpotColor" && fc.spot) {
          return normalizePantoneLayerCode(fc.spot.name);
        }
      }
      for (var p = 0; p < lyr.pathItems.length; p++) {
        var pi = lyr.pathItems[p];
        if (pi.guides) continue;
        if (pi.filled && pi.fillColor && pi.fillColor.typename === "SpotColor" && pi.fillColor.spot) {
          return normalizePantoneLayerCode(pi.fillColor.spot.name);
        }
      }
    } catch (e) {}
    return "";
  }

  // Recursively finds and styles all TextFrames across any container (Layer or GroupItem)
  function styleSingleTextFrame(tf, spotColor, applyFontStrokes) {
    if (!tf || tf.hidden) return;
    var wasLocked = tf.locked;
    if (wasLocked) tf.locked = false;
    try {
      tf.opacity = 100;
      var tr = tf.textRange;
      if (!isWhiteColor(tr.characterAttributes.fillColor)) {
        tr.characterAttributes.fillColor = spotColor;
        tr.characterAttributes.overprintFill = true;
      }

      if (applyFontStrokes) {
        var tFont = null;
        try { tFont = tr.characterAttributes.textFont; } catch (e) {}
        var reqSt = getRequiredLetterpressStroke(tFont);

        var curSt = 0;
        try {
          if (tr.characterAttributes.strokeColor && tr.characterAttributes.strokeColor.typename !== "NoColor") {
            curSt = tr.characterAttributes.strokeWeight || 0;
          }
        } catch (e) {}

        var finalSt = Math.max(reqSt, curSt);
        tr.characterAttributes.strokeColor = spotColor;
        tr.characterAttributes.strokeWeight = finalSt;
        tr.characterAttributes.overprintStroke = true;

        // In case words have specific font styles (e.g. script font accent)
        try {
          var words = tf.words;
          for (var w = 0; w < words.length; w++) {
            var wCa = words[w].characterAttributes;
            var wFont = null;
            try { wFont = wCa.textFont; } catch (e) {}
            var wReq = getRequiredLetterpressStroke(wFont);
            var wCur = 0;
            try {
              if (wCa.strokeColor && wCa.strokeColor.typename !== "NoColor") {
                wCur = wCa.strokeWeight || 0;
              }
            } catch (e) {}
            var wFinal = Math.max(wReq, wCur, finalSt);
            wCa.strokeColor = spotColor;
            wCa.strokeWeight = wFinal;
            wCa.overprintStroke = true;
            if (looksLikeScriptFont(wFont ? (wFont.family + " " + wFont.name) : "")) {
              try {
                if (wCa.tracking !== 0) wCa.tracking = 0;
                wCa.strokeJoin = StrokeJoin.ROUNDENDJOIN;
              } catch (e) {}
            }
          }
        } catch (eWords) {}
      }
    } catch (e) {}
    if (wasLocked) tf.locked = true;
  }

  function styleAllTextFramesInContainer(container, spotColor, applyFontStrokes) {
    if (!container) return;
    try {
      for (var t = 0; t < container.textFrames.length; t++) {
        styleSingleTextFrame(container.textFrames[t], spotColor, applyFontStrokes);
      }
      for (var g = 0; g < container.groupItems.length; g++) {
        var grp = container.groupItems[g];
        if (grp.guides) continue;
        styleAllTextFramesInContainer(grp, spotColor, applyFontStrokes);
      }
    } catch (e) {}
  }

  // Applies the Pantone SpotColor to all items inside a container (Layer or GroupItem)
  // and applies Minted Letterpress minimum font strokes & >= 0.75 pt line thickness
  function recolorAndPrepareLayerItems(lyr, spotColor, applyFontStrokes, fixThinLines) {
    var abRect0 = (doc.artboards.length > 0) ? doc.artboards[0].artboardRect : [0, 504, 360, 0];
    var abW = Math.abs(abRect0[2] - abRect0[0]);
    var abH = Math.abs(abRect0[1] - abRect0[3]);

    // 1. Delete leftover white background rectangle paths on the layer
    for (var p = lyr.pathItems.length - 1; p >= 0; p--) {
      var pathIt = lyr.pathItems[p];
      if (pathIt.guides) continue;
      if (pathIt.parent && pathIt.parent.typename === "GroupItem" && /^editable$/i.test(trimStr(pathIt.parent.name))) continue;
      if (pathIt.filled && isWhiteColor(pathIt.fillColor) && !pathIt.stroked) {
        try {
          var b = pathIt.geometricBounds;
          var pw = Math.abs(b[2] - b[0]);
          var ph = Math.abs(b[1] - b[3]);
          if (pw >= abW * 0.75 && ph >= abH * 0.75) {
            pathIt.locked = false;
            pathIt.remove();
            continue;
          }
        } catch (e) {}
      }
    }

    // 2. Style live TextFrames across the layer (Pantone Spot Fill + Letterpress Minimum Stroke + Overprint)
    styleAllTextFramesInContainer(lyr, spotColor, applyFontStrokes);

    // 3. Style visible non-guide PathItems (Pantone Spot Fill/Stroke, 100% Opacity, Line >= 0.75pt, Overprint)
    for (var pi = 0; pi < lyr.pathItems.length; pi++) {
      var pItem = lyr.pathItems[pi];
      if (pItem.guides || pItem.hidden || pItem.clipping) continue;
      // Skip paths inside a locked/hidden "editable" group
      if (pItem.parent && pItem.parent.typename === "GroupItem" && pItem.parent.hidden) continue;

      try {
        if (pItem.opacity < 100) pItem.opacity = 100;
        if (pItem.filled && pItem.fillColor && pItem.fillColor.typename !== "NoColor" && !isWhiteColor(pItem.fillColor)) {
          pItem.fillColor = spotColor;
          pItem.fillOverprint = true;
        }
        if (pItem.stroked && pItem.strokeColor && pItem.strokeColor.typename !== "NoColor") {
          pItem.strokeColor = spotColor;
          pItem.strokeOverprint = true;
          var isInsideCp = (pItem.parent && pItem.parent.typename === "CompoundPathItem");
          if (fixThinLines && !isInsideCp && pItem.strokeWeight > 0 && pItem.strokeWeight + 0.01 < MIN_LETTERPRESS_LINE_PT) {
            pItem.strokeWeight = MIN_LETTERPRESS_LINE_PT;
          }
        }
      } catch (e) {}
    }
  }

  var strokeExpandWarnings = [];

  // Collects paths AND compound paths (including outlined glyphs inside nested groups)
  // that still carry a visible stroke.
  // CRITICAL: Checks p.strokeWeight (Illustrator DOM property, NOT p.strokeWidth).
  function hasVisibleStroke(p) {
    try {
      if (!p || p.guides || p.clipping) return false;
      if (p.stroked && p.strokeColor && p.strokeColor.typename !== "NoColor") {
        var sw = 0;
        try { sw = p.strokeWeight; } catch (e) {}
        if (sw > 0) return true;
      }
    } catch (e) {}
    return false;
  }

  // Recursively traverses container (including all nested GroupItems) to collect all stroked targets.
  function collectStrokedTargets(container, list) {
    if (!list) list = [];
    if (!container) return list;
    try {
      for (var i = 0; i < container.pathItems.length; i++) {
        var p = container.pathItems[i];
        try {
          if (hasVisibleStroke(p)) list.push(p);
        } catch (eP) {}
      }
    } catch (e) {}
    try {
      for (var c = 0; c < container.compoundPathItems.length; c++) {
        var cp = container.compoundPathItems[c];
        try {
          var stroked = false;
          for (var sp = 0; sp < cp.pathItems.length; sp++) {
            if (hasVisibleStroke(cp.pathItems[sp])) { stroked = true; break; }
          }
          if (stroked) list.push(cp);
        } catch (eC) {}
      }
    } catch (e) {}
    try {
      for (var g = 0; g < container.groupItems.length; g++) {
        var grp = container.groupItems[g];
        try {
          if (grp.guides || grp.locked || grp.hidden) continue;
          collectStrokedTargets(grp, list);
        } catch (eG) {}
      }
    } catch (e) {}
    return list;
  }

  // Recursively unlocks and unhides all items inside a container
  function unlockAndUnhideRecursive(container) {
    if (!container) return;
    try {
      container.locked = false;
      container.hidden = false;
    } catch (e) {}
    try {
      for (var i = 0; i < container.pageItems.length; i++) {
        var itm = container.pageItems[i];
        try {
          itm.locked = false;
          itm.hidden = false;
        } catch (eItm) {}
        if (itm.typename === "GroupItem") {
          unlockAndUnhideRecursive(itm);
        }
      }
    } catch (eAll) {}
  }

  // Recursively selects all non-guide, unlocked, visible items inside a container
  function selectAllInContainer(container) {
    if (!container) return;
    try { container.selected = true; } catch (e) {}
    try {
      for (var i = 0; i < container.pageItems.length; i++) {
        var itm = container.pageItems[i];
        if (itm.guides || itm.locked || itm.hidden) continue;
        try { itm.selected = true; } catch (eSel) {}
        if (itm.typename === "GroupItem") {
          selectAllInContainer(itm);
        }
      }
    } catch (eAll) {}
  }

  // Removes degenerate 0-point or 1-point micro-paths to avoid preview buffer overflow (ID: -50)
  function cleanDegeneratePaths(container) {
    if (!container) return;
    try {
      for (var i = container.pathItems.length - 1; i >= 0; i--) {
        var p = container.pathItems[i];
        if (p.guides || p.clipping) continue;
        if (p.pathPoints.length < 2) {
          try { p.remove(); } catch (e) {}
        }
      }
    } catch (e1) {}
    try {
      for (var g = container.groupItems.length - 1; g >= 0; g--) {
        cleanDegeneratePaths(container.groupItems[g]);
      }
    } catch (e2) {}
  }

  // Recursively moves all valid PathItems into targetCompound without invalid nesting errors
  function moveAllPathsIntoCompound(sourceItem, targetCompound) {
    if (!sourceItem || sourceItem === targetCompound) return;
    if (sourceItem.locked || sourceItem.hidden || sourceItem.guides) return;
    try {
      if (sourceItem.typename === "PathItem") {
        sourceItem.move(targetCompound, ElementPlacement.PLACEATBEGINNING);
      } else if (sourceItem.typename === "CompoundPathItem") {
        for (var s = sourceItem.pathItems.length - 1; s >= 0; s--) {
          try {
            sourceItem.pathItems[s].move(targetCompound, ElementPlacement.PLACEATBEGINNING);
          } catch (eSub) {}
        }
        try { sourceItem.remove(); } catch (eRemCp) {}
      } else if (sourceItem.typename === "GroupItem") {
        for (var g = sourceItem.pageItems.length - 1; g >= 0; g--) {
          moveAllPathsIntoCompound(sourceItem.pageItems[g], targetCompound);
        }
        try { sourceItem.remove(); } catch (eRemGp) {}
      }
    } catch (e) {}
  }

  // Recursively ungroups any unlocked groups on a layer so all shapes are direct layer items
  function flattenUnlockedGroups(layer) {
    if (!layer) return;
    var hadGroups = true;
    var passes = 0;
    while (hadGroups && passes < 10) {
      hadGroups = false;
      passes++;
      for (var g = layer.groupItems.length - 1; g >= 0; g--) {
        var grp = layer.groupItems[g];
        if (grp.locked || grp.hidden || grp.guides) continue;
        if (/^(editable|guides?)$/i.test(trimStr(grp.name))) continue;
        hadGroups = true;
        for (var p = grp.pageItems.length - 1; p >= 0; p--) {
          try {
            grp.pageItems[p].move(layer, ElementPlacement.PLACEATBEGINNING);
          } catch (eM) {}
        }
        try { grp.remove(); } catch (eR) {}
      }
    }
  }

  // Expands strokes (Object > Expand & Object > Path > Outline Stroke) so that every stroked
  // character/shape has its stroke converted into filled outline geometry before Pathfinder Unite.
  // Performs operations in single passes with alerts suppressed to prevent preview buffer overflow (ID: -50).
  function expandStrokesIntoOutlines(container) {
    if (!container) return 0;
    var prevLevel = null;
    try {
      prevLevel = app.userInteractionLevel;
      app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
    } catch (e) {}

    try {
      // 1. Select the entire container and expand strokes into outline fill geometry
      doc.selection = null;
      selectAllInContainer(container);
      try { app.executeMenuCommand("Live Outline Stroke"); } catch (e1) {}
      try { app.executeMenuCommand("expandStyle"); } catch (e2) {}
      try { app.executeMenuCommand("Expand3"); } catch (e3) {}
      try { app.executeMenuCommand("expandStyle"); } catch (e4) {}

      // 2. Check if any stroked items remain in nested groups; if so, select and expand directly
      var remaining = collectStrokedTargets(container, []);
      if (remaining.length > 0) {
        doc.selection = null;
        for (var r = 0; r < remaining.length; r++) {
          try { remaining[r].selected = true; } catch (eSel) {}
        }
        try { app.executeMenuCommand("Live Outline Stroke"); } catch (e5) {}
        try { app.executeMenuCommand("expandStyle"); } catch (e6) {}
        try { app.executeMenuCommand("Expand3"); } catch (e7) {}
        try { app.executeMenuCommand("expandStyle"); } catch (e8) {}
      }
    } catch (eMain) {}

    try { doc.selection = null; } catch (e) {}
    try { if (prevLevel !== null) app.userInteractionLevel = prevLevel; } catch (e) {}

    // Clean up any degenerate zero-length micro paths generated during expand
    cleanDegeneratePaths(container);

    // Return count of residual stroked items (if 0, all strokes were successfully converted to outlines)
    return collectStrokedTargets(container, []).length;
  }

  // Recursively outlines all TextFrames inside a GroupItem
  function outlineAllTextInGroup(grp) {
    if (!grp) return 0;
    var outlinedCount = 0;
    try {
      for (var i = grp.pageItems.length - 1; i >= 0; i--) {
        var it = grp.pageItems[i];
        if (it.typename === "TextFrame") {
          try {
            it.locked = false;
            it.hidden = false;
            it.createOutline();
            outlinedCount++;
          } catch (e) {}
        } else if (it.typename === "GroupItem") {
          outlinedCount += outlineAllTextInGroup(it);
        }
      }
    } catch (e) {}
    return outlinedCount;
  }

  // Finalizes a single Pantone Color Layer per doc/letterpress_file_setup_layers.md:
  // 1. Groups all visible artwork & live text into "editable" (preserving internal hierarchies)
  // 2. Duplicates "editable" in the exact same position
  // 3. Hides and locks the original "editable" group
  // 4. Outlines all text in the duplicate group
  // 5. Expands strokes & appearance (Object > Path > Outline Stroke & Object > Expand Appearance)
  // 6. Combines all expanded paths into 1 Compound Path named "compound" (NO stroke, Overprint ON)
  function finalizeColorLayerStructure(lyr, spotColor) {
    lyr.locked = false;
    lyr.visible = true;
    doc.activeLayer = lyr;

    // 1. Check for existing "editable" group
    var editableGrp = null;
    for (var g = 0; g < lyr.groupItems.length; g++) {
      var grpCandidate = lyr.groupItems[g];
      if (/^editable$/i.test(trimStr(grpCandidate.name))) {
        editableGrp = grpCandidate;
        break;
      }
    }

    // 2. ONLY remove existing compound path IF this is a regeneration/reproof
    // (i.e. editableGrp already exists).
    // NEVER remove original artwork compound paths when setting up for the first time!
    if (editableGrp) {
      for (var cpIdx = lyr.compoundPathItems.length - 1; cpIdx >= 0; cpIdx--) {
        var cp = lyr.compoundPathItems[cpIdx];
        if (cp.pathItems.length > 0 && cp.pathItems[0].guides) continue;
        if (/^compound$/i.test(trimStr(cp.name)) || (!cp.locked && !cp.hidden)) {
          try {
            cp.locked = false;
            cp.remove();
          } catch (e) {}
        }
      }
    }

    if (editableGrp) {
      // Reproof flow: unlock & unhide existing editable group so we can access its artwork
      editableGrp.locked = false;
      editableGrp.hidden = false;
    } else {
      // First-time setup: collect ALL top-level items on this layer (outside "guides")
      var rawItems = [];
      for (var i = 0; i < lyr.pageItems.length; i++) {
        var it = lyr.pageItems[i];
        if (it.parent !== lyr) continue; // CRITICAL: Only direct layer children to preserve nested groups & clips!
        if (it.guides) continue;
        if (it.typename === "GroupItem" && /^guides?$/i.test(trimStr(it.name))) continue;
        rawItems.push(it);
      }
      if (rawItems.length === 0) return false;

      editableGrp = lyr.groupItems.add();
      editableGrp.name = "editable";
      for (var r = rawItems.length - 1; r >= 0; r--) {
        rawItems[r].locked = false;
        rawItems[r].hidden = false;
        try {
          rawItems[r].move(editableGrp, ElementPlacement.PLACEATBEGINNING);
        } catch (eMove1) {
          try {
            rawItems[r].move(editableGrp, ElementPlacement.PLACEATEND);
          } catch (eMove2) {}
        }
      }
    }

    if (!editableGrp || editableGrp.pageItems.length === 0) {
      if (editableGrp) {
        editableGrp.locked = false;
        editableGrp.hidden = true;
        editableGrp.locked = true;
      }
      return false;
    }

    // Guarantee that all live text in editableGrp has the required Pantone Spot fill & font stroke
    styleAllTextFramesInContainer(editableGrp, spotColor, true);

    // 3. Duplicate "editable" group into a working group for compound creation
    editableGrp.locked = false;
    editableGrp.hidden = false;
    var workGrp = null;
    try {
      // Place directly before editableGrp inside the same layer
      workGrp = editableGrp.duplicate(editableGrp, ElementPlacement.PLACEBEFORE);
    } catch (eDup1) {
      try {
        // Fallback: place at beginning of target layer
        workGrp = editableGrp.duplicate(lyr, ElementPlacement.PLACEATBEGINNING);
      } catch (eDup2) {
        try {
          workGrp = editableGrp.duplicate();
        } catch (eDup3) {
          workGrp = null;
        }
      }
    }

    if (!workGrp) {
      throw new Error("Unable to duplicate 'editable' group on layer \"" + lyr.name + "\".");
    }

    workGrp.name = "_work_compound_temp";
    workGrp.locked = false;
    workGrp.hidden = false;

    // 4. Safely hide and lock the original "editable" group
    editableGrp.hidden = true;
    editableGrp.locked = true;

    // Ensure all items in workGrp are unlocked and visible before operations
    unlockAndUnhideRecursive(workGrp);
    cleanDegeneratePaths(workGrp);

    // 5. Outline all live text in workGrp (Type > Create Outlines)
    outlineAllTextInGroup(workGrp);

    // 6. Expand strokes (Object > Expand & Object > Path > Outline Stroke)
    var residualStrokes = expandStrokesIntoOutlines(workGrp);

    // 7. Recursively ungroup workGrp so all resulting paths and compound paths are direct children of lyr
    function ungroupAllIntoLayer(container, targetLayer) {
      for (var p = container.pageItems.length - 1; p >= 0; p--) {
        var child = container.pageItems[p];
        if (child.typename === "GroupItem") {
          ungroupAllIntoLayer(child, targetLayer);
          try { child.remove(); } catch (e) {}
        } else {
          child.locked = false;
          child.hidden = false;
          child.move(targetLayer, ElementPlacement.PLACEATBEGINNING);
        }
      }
    }
    ungroupAllIntoLayer(workGrp, lyr);
    try { workGrp.remove(); } catch (e) {}

    // Clean up any degenerate micro-paths on the layer before Pathfinder Unite
    cleanDegeneratePaths(lyr);

    // 8. Select all direct unlocked artwork on the layer and UNITE WITH PATHFINDER
    // (Per Minted requirement: Fuses letter bodies, expanded stroke outlines & script overlaps into solid shapes)
    doc.selection = null;
    var selCount = 0;
    for (var b = 0; b < lyr.pageItems.length; b++) {
      var itemB = lyr.pageItems[b];
      if (itemB.parent !== lyr) continue;
      if (itemB.locked || itemB.hidden || itemB.guides) continue;
      if (itemB.typename === "GroupItem" && /^guides?$/i.test(trimStr(itemB.name))) continue;
      itemB.selected = true;
      selCount++;
    }

    if (selCount > 0) {
      var prevLevelUnite = null;
      try {
        prevLevelUnite = app.userInteractionLevel;
        app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
      } catch (e) {}

      try {
        // Group the selected artwork to provide required context for Live Pathfinder Add
        app.executeMenuCommand("group");
        app.executeMenuCommand("Live Pathfinder Add"); // Window > Pathfinder > Unite
        app.executeMenuCommand("expandStyle");         // Bake live Pathfinder result into real vector paths
      } catch (eUnite) {}

      try {
        if (prevLevelUnite !== null) app.userInteractionLevel = prevLevelUnite;
      } catch (e) {}

      // Flatten any group created by Pathfinder Add so paths are direct layer items
      flattenUnlockedGroups(lyr);
      cleanDegeneratePaths(lyr);
    }

    // 9. Re-select all direct unlocked artwork on the layer and make Compound Path (Ctrl+8)
    doc.selection = null;
    for (var c = 0; c < lyr.pageItems.length; c++) {
      var itemC = lyr.pageItems[c];
      if (itemC.parent !== lyr) continue;
      if (itemC.locked || itemC.hidden || itemC.guides) continue;
      if (itemC.typename === "GroupItem" && /^guides?$/i.test(trimStr(itemC.name))) continue;
      itemC.selected = true;
    }

    try {
      app.executeMenuCommand("compoundPath");
    } catch (eCp) {}

    // 10. Locate newly created CompoundPathItem
    var finalCompound = null;
    if (doc.selection && doc.selection.length > 0) {
      for (var s = 0; s < doc.selection.length; s++) {
        if (doc.selection[s].typename === "CompoundPathItem") {
          finalCompound = doc.selection[s];
          break;
        }
      }
    }
    if (!finalCompound) {
      for (var c = 0; c < lyr.compoundPathItems.length; c++) {
        var testCp = lyr.compoundPathItems[c];
        if (!testCp.locked && !testCp.hidden) {
          finalCompound = testCp;
          break;
        }
      }
    }

    // Fallback: If compoundPath did not combine into a single compound path,
    // manually assemble all remaining unlocked paths on the layer into one CompoundPathItem
    if (!finalCompound) {
      finalCompound = lyr.compoundPathItems.add();
    }

    // Move any leftover unlocked paths into finalCompound so NO artwork is missing!
    for (var rp = lyr.pageItems.length - 1; rp >= 0; rp--) {
      var itm = lyr.pageItems[rp];
      if (itm === finalCompound || itm.parent !== lyr || itm.locked || itm.hidden || itm.guides) continue;
      if (itm.typename === "GroupItem" && /^guides?$/i.test(trimStr(itm.name))) continue;
      moveAllPathsIntoCompound(itm, finalCompound);
    }

    // 11. Format final compound path per Minted Letterpress specifications
    if (finalCompound) {
      finalCompound.locked = false;
      finalCompound.hidden = false;
      finalCompound.opacity = 100;

      for (var pi = 0; pi < finalCompound.pathItems.length; pi++) {
        var subP = finalCompound.pathItems[pi];
        try {
          subP.filled = true;
          subP.fillColor = spotColor;
          subP.fillOverprint = true;
          // Only drop the stroke once it has been baked into fill geometry; never strip a live stroke
          if (residualStrokes === 0) {
            subP.stroked = false;
          }
          subP.strokeOverprint = true;
        } catch (e) {}
      }
      if (residualStrokes > 0) {
        strokeExpandWarnings.push(lyr.name + " (" + residualStrokes + " item(s))");
      }

      // Ensure compound path sits directly above "editable"
      try {
        finalCompound.move(editableGrp, ElementPlacement.PLACEBEFORE);
      } catch (eMoveCp) {
        try {
          finalCompound.move(lyr, ElementPlacement.PLACEATBEGINNING);
        } catch (eMoveCp2) {}
      }

      // Ensure compound path is named "compound" per Minted specifications
      try {
        finalCompound.name = "compound";
      } catch (e) {}
    }

    // Ensure any top-level unlocked compound path is named "compound"
    for (var cpi = 0; cpi < lyr.compoundPathItems.length; cpi++) {
      var cpItem = lyr.compoundPathItems[cpi];
      if (cpItem.pathItems.length > 0 && cpItem.pathItems[0].guides) continue;
      if (!cpItem.locked && !cpItem.hidden) {
        try {
          cpItem.name = "compound";
        } catch (e) {}
      }
    }

    // 12. Final sweep: recursively guarantee Overprint Fill & Stroke across ALL artwork on the layer
    function applyOverprintToAll(container) {
      if (!container) return;
      try {
        for (var p = 0; p < container.pathItems.length; p++) {
          var pItm = container.pathItems[p];
          if (pItm.guides) continue;
          try {
            if (pItm.filled && pItm.fillColor && pItm.fillColor.typename !== "NoColor") {
              pItm.fillOverprint = true;
            }
          } catch (eF) {}
          try {
            if (pItm.stroked && pItm.strokeColor && pItm.strokeColor.typename !== "NoColor") {
              pItm.strokeOverprint = true;
            }
          } catch (eS) {}
        }
      } catch (eP) {}
      try {
        for (var c = 0; c < container.compoundPathItems.length; c++) {
          var cItm = container.compoundPathItems[c];
          for (var sp = 0; sp < cItm.pathItems.length; sp++) {
            var cpSub = cItm.pathItems[sp];
            if (cpSub.guides) continue;
            try {
              if (cpSub.filled && cpSub.fillColor && cpSub.fillColor.typename !== "NoColor") {
                cpSub.fillOverprint = true;
              }
            } catch (eCF) {}
            try {
              if (cpSub.stroked && cpSub.strokeColor && cpSub.strokeColor.typename !== "NoColor") {
                cpSub.strokeOverprint = true;
              }
            } catch (eCS) {}
          }
        }
      } catch (eC) {}
      try {
        for (var g = 0; g < container.groupItems.length; g++) {
          var gItm = container.groupItems[g];
          if (gItm.guides || /^guides?$/i.test(trimStr(gItm.name))) continue;
          applyOverprintToAll(gItm);
        }
      } catch (eG) {}
      try {
        for (var t = 0; t < container.textFrames.length; t++) {
          var tf = container.textFrames[t];
          try { tf.textRange.characterAttributes.overprintFill = true; } catch (eTF) {}
          try { tf.textRange.characterAttributes.overprintStroke = true; } catch (eTS) {}
        }
      } catch (eT) {}
    }
    applyOverprintToAll(lyr);

    // 13. Final cleanup: ensure "editable" is locked & hidden, and selection is cleared
    editableGrp.locked = false;
    editableGrp.name = "editable";
    editableGrp.hidden = true;
    editableGrp.locked = true;
    doc.selection = null;

    // Ensure final compound path is named "compound"
    if (finalCompound) {
      try {
        finalCompound.name = "compound";
      } catch (e) {}
    }

    return (finalCompound !== null);
  }

  function revertLayersToEditable() {
    var revertedLayers = 0;
    for (var i = 0; i < doc.layers.length; i++) {
      var lyr = doc.layers[i];
      if (lyr.name === SAFETY_GUIDE_LAYER_NAME || isDieCutShapeLayerName(lyr.name)) continue;

      var editableGrp = null;
      for (var g = 0; g < lyr.groupItems.length; g++) {
        if (/^editable$/i.test(trimStr(lyr.groupItems[g].name)) || (lyr.groupItems[g].locked && lyr.groupItems[g].hidden)) {
          editableGrp = lyr.groupItems[g];
          break;
        }
      }
      if (!editableGrp) continue;

      lyr.locked = false;
      lyr.visible = true;

      // Remove the expanded "compound" path(s) on this layer
      for (var c = lyr.compoundPathItems.length - 1; c >= 0; c--) {
        var cp = lyr.compoundPathItems[c];
        if (cp.pathItems.length > 0 && cp.pathItems[0].guides) continue;
        if (/^compound$/i.test(trimStr(cp.name)) || (!cp.locked && !cp.hidden)) {
          try {
            cp.locked = false;
            cp.remove();
          } catch (e) {}
        }
      }

      // Unlock and unhide "editable" and move its items back to the top level of the layer
      editableGrp.locked = false;
      editableGrp.hidden = false;
      for (var m = editableGrp.pageItems.length - 1; m >= 0; m--) {
        try {
          editableGrp.pageItems[m].locked = false;
          editableGrp.pageItems[m].hidden = false;
          editableGrp.pageItems[m].move(lyr, ElementPlacement.PLACEATBEGINNING);
        } catch (e) {}
      }
      try {
        editableGrp.remove();
      } catch (e) {}

      revertedLayers++;
    }
    app.redraw();
    return revertedLayers;
  }

  // Moves all guides from background/extra layers into a locked "guides" group at the bottom
  // of the bottom color layer, deletes "id:bg" / "background" layers, and moves any Shape (die-cut)
  // layer to the very top above all Pantone layers.
  function safeLayerName(lyr) {
    if (!lyr) return "bottom layer";
    try {
      return lyr.name;
    } catch (e1) {
      syncActiveDocument();
      if (doc) {
        try { doc.activate(); } catch (eAct) {}
      }
      try {
        return lyr.name;
      } catch (e2) {
        return "bottom layer";
      }
    }
  }

  function cleanupLayersAndMoveGuides(bottomColorLayer) {
    syncActiveDocument();
    if (!doc && app.documents.length > 0) {
      doc = app.documents[0];
    }
    if (doc) {
      try { doc.activate(); } catch (eActClean) {}
    }
    var collectedGuides = [];

    // 1. Collect guides from all layers safely
    var numLayers = 0;
    try {
      numLayers = doc.layers.length;
    } catch (eLyrLen) {
      syncActiveDocument();
      if (doc) {
        try { doc.activate(); } catch (eAct2) {}
        try { numLayers = doc.layers.length; } catch (eLyrLen2) { numLayers = 0; }
      }
    }

    for (var i = 0; i < numLayers; i++) {
      var lyr = null;
      try {
        lyr = doc.layers[i];
      } catch (eGetLyr) {
        continue;
      }
      if (!lyr) continue;
      try {
        if (lyr.name === SAFETY_GUIDE_LAYER_NAME) continue;
        lyr.locked = false;
      } catch (eLyrLock) {
        continue;
      }

      // Check for a group named "guides"
      try {
        for (var g = lyr.groupItems.length - 1; g >= 0; g--) {
          var grp = lyr.groupItems[g];
          if (/^guides?$/i.test(trimStr(grp.name))) {
            grp.locked = false;
            grp.hidden = false;
            collectedGuides.push(grp);
          }
        }
      } catch (eGrp) {}

      // Check for individual guide PathItems
      try {
        for (var p = lyr.pathItems.length - 1; p >= 0; p--) {
          var pi = lyr.pathItems[p];
          if (pi && pi.guides) {
            if (pi.parent && pi.parent.typename === "GroupItem" && /^guides?$/i.test(trimStr(pi.parent.name))) {
              continue;
            }
            pi.locked = false;
            pi.hidden = false;
            collectedGuides.push(pi);
          }
        }
      } catch (ePi) {}
    }

    // 2. Place all collected guides into a single locked "guides" group at the bottom of bottomColorLayer
    if (bottomColorLayer && collectedGuides.length > 0) {
      bottomColorLayer.locked = false;
      var guidesGrp = null;
      for (var bg = 0; bg < bottomColorLayer.groupItems.length; bg++) {
        if (/^guides?$/i.test(trimStr(bottomColorLayer.groupItems[bg].name))) {
          guidesGrp = bottomColorLayer.groupItems[bg];
          guidesGrp.locked = false;
          break;
        }
      }
      if (!guidesGrp) {
        guidesGrp = bottomColorLayer.groupItems.add();
        guidesGrp.name = "guides";
      }
      for (var cg = 0; cg < collectedGuides.length; cg++) {
        var gObj = collectedGuides[cg];
        try {
          if (gObj !== guidesGrp) {
            gObj.locked = false;
            gObj.move(guidesGrp, ElementPlacement.PLACEATEND);
          }
        } catch (e) {}
      }
      guidesGrp.move(bottomColorLayer, ElementPlacement.PLACEATEND);
      guidesGrp.hidden = false;
      guidesGrp.locked = true;
    }

    // 3. Delete extra background / guide layers (e.g., "id:bg", "background", "guides")
    var removedBgLayers = 0;
    for (var d = doc.layers.length - 1; d >= 0; d--) {
      var candLayer = doc.layers[d];
      if (candLayer.name === SAFETY_GUIDE_LAYER_NAME) continue;
      if (candLayer === bottomColorLayer) continue;
      if (isBackgroundOrGuideLayerName(candLayer.name)) {
        try {
          candLayer.locked = false;
          candLayer.visible = true;
          candLayer.remove();
          removedBgLayers++;
        } catch (e) {}
      }
    }

    // 4. If a Shape (die-cut) layer exists, move it to the very top above all Pantone layers
    for (var s = 0; s < doc.layers.length; s++) {
      if (isDieCutShapeLayerName(doc.layers[s].name) && s > 0) {
        try {
          doc.layers[s].locked = false;
          doc.layers[s].move(doc.layers[0], ElementPlacement.PLACEBEFORE);
        } catch (e) {}
      }
    }

    return removedBgLayers;
  }

  // ==========================================================================
  // THEME DETECTION & SCRIPTUI STYLING HELPERS
  // ==========================================================================
  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function setBgColor(ctrl, rgbArray) {
    try {
      if (!ctrl || !rgbArray) return;
      var t = ctrl.type;
      if (t === "window" || t === "palette" || t === "dialog" || t === "group" || t === "panel") {
        return; // Preserve native theme background
      }
      var g = ctrl.graphics;
      g.backgroundColor = g.newBrush(g.BrushType.SOLID_COLOR, [rgbArray[0], rgbArray[1], rgbArray[2], 1]);
    } catch (e) {}
  }

  function setFgColor(ctrl, rgbArray) {
    try {
      var g = ctrl.graphics;
      g.foregroundColor = g.newPen(g.PenType.SOLID_COLOR, [rgbArray[0], rgbArray[1], rgbArray[2], 1], 1);
    } catch (e) {}
  }

  function setFont(ctrl, style, size) {
    try {
      ctrl.graphics.font = ScriptUI.newFont("dialog", style, size);
    } catch (e) {}
  }

  function detectThemePalette() {
    var base = [0.94, 0.94, 0.94];
    var gotPref = false;

    try {
      var uiBright;
      try {
        uiBright = app.preferences.getRealPreference("userInterfaceBrightness");
      } catch (e1) {
        try {
          uiBright = app.preferences.getRealPreference("uiBrightness");
        } catch (e2) {}
      }
      if (typeof uiBright === "number" && !isNaN(uiBright)) {
        gotPref = true;
        if (uiBright > 0.75) base = [0.94, 0.94, 0.94];       // Light
        else if (uiBright > 0.5) base = [0.72, 0.72, 0.72];  // Medium Light
        else if (uiBright > 0.25) base = [0.33, 0.33, 0.33]; // Medium Dark
        else base = [0.20, 0.20, 0.20];                      // Dark
      }
    } catch (e) {}

    if (!gotPref) {
      try {
        var probeDlg = new Window("dialog");
        var c = probeDlg.graphics.backgroundColor.color;
        if (c && c.length >= 3 && (c[0] > 0.05 || c[1] > 0.05 || c[2] > 0.05)) {
          base = [c[0], c[1], c[2]];
        }
      } catch (e) {}
    }

    var lum = (base[0] * 0.299) + (base[1] * 0.587) + (base[2] * 0.114);
    var isDark = (lum < 0.5);

    function shiftBg(delta) {
      return [
        clamp01(base[0] + delta),
        clamp01(base[1] + delta),
        clamp01(base[2] + delta)
      ];
    }

    if (isDark) {
      return {
        isDark: true,
        baseBg:     base,
        headerBg:   shiftBg(0.04),
        cardBg:     shiftBg(0.05),
        textMain:   [0.95, 0.95, 0.93],
        textMuted:  [0.72, 0.72, 0.70],
        failFg:     [1.00, 0.48, 0.44],
        failBg:     [0.29, 0.15, 0.14],
        warnFg:     [0.98, 0.80, 0.40],
        warnBg:     [0.28, 0.22, 0.13],
        passFg:     [0.50, 0.86, 0.58],
        passBg:     [0.14, 0.25, 0.17],
        fixFg:      [0.56, 0.80, 0.98],
        fixBg:      [0.14, 0.21, 0.28]
      };
    } else {
      return {
        isDark: false,
        baseBg:     base,
        headerBg:   base,
        cardBg:     shiftBg(0.04),
        textMain:   [0.13, 0.13, 0.12],
        textMuted:  [0.42, 0.42, 0.40],
        failFg:     [0.76, 0.15, 0.13],
        failBg:     [0.99, 0.91, 0.90],
        warnFg:     [0.68, 0.39, 0.04],
        warnBg:     [0.99, 0.95, 0.86],
        passFg:     [0.13, 0.52, 0.23],
        passBg:     [0.90, 0.97, 0.92],
        fixFg:      [0.15, 0.42, 0.68],
        fixBg:      [0.90, 0.95, 0.99]
      };
    }
  }

  var THEME = detectThemePalette();

  // ==========================================================================
  // REAL-TIME LOADING / PROGRESS WINDOW
  // ==========================================================================
  function createLoadingWindow(title, maxVal) {
    var pWin = null;
    try {
      pWin = new Window("palette", title || "Processing...", undefined, { closeButton: false });
      pWin.orientation = "column";
      pWin.alignChildren = ["fill", "top"];
      pWin.spacing = 10;
      pWin.margins = 18;
      pWin.preferredSize = [440, 115];

      var headerTxt = pWin.add("statictext", undefined, "Minted Letterpress Automation Running...");
      setFont(headerTxt, "BOLD", 13);
      setFgColor(headerTxt, THEME.textMain);

      var bar = pWin.add("progressbar", undefined, 0, maxVal || 100);
      bar.preferredSize = [404, 16];
      bar.alignment = ["fill", "top"];

      var statusTxt = pWin.add("statictext", undefined, "Initializing...");
      statusTxt.preferredSize = [404, 20];
      statusTxt.alignment = ["fill", "top"];
      setFont(statusTxt, "REGULAR", 11);
      setFgColor(statusTxt, THEME.textMuted);

      pWin.center();
      pWin.show();
      pWin.update();
    } catch (eWin) {
      pWin = null;
    }

    // Safety verify: make sure showing the progress palette didn't detach Illustrator document context
    var docAccessible = false;
    try {
      if (doc && doc.layers && doc.layers.length >= 0) {
        docAccessible = true;
      }
    } catch (eAcc) {
      docAccessible = false;
    }

    if (!docAccessible && pWin) {
      try { pWin.close(); } catch (eCloseP) {}
      pWin = null;
      syncActiveDocument();
      if (doc) {
        try { doc.activate(); } catch (eActP) {}
      }
    }

    return {
      window: pWin,
      update: function (val, text) {
        try {
          if (pWin) {
            if (val !== undefined && val !== null) bar.value = val;
            if (text) statusTxt.text = text;
            pWin.update();
          }
        } catch (e) {}
      },
      close: function () {
        try {
          if (pWin) pWin.close();
        } catch (e) {}
      }
    };
  }

  // ==========================================================================
  // BUILD INTERACTIVE LETTERPRESS SETUP DIALOG
  // ==========================================================================
  var candidateColorLayers = [];
  var detectedBgLayers = [];
  var detectedShapeLayers = [];

  for (var i = 0; i < doc.layers.length; i++) {
    var lyr = doc.layers[i];
    if (lyr.name === SAFETY_GUIDE_LAYER_NAME) continue;
    if (isDieCutShapeLayerName(lyr.name)) {
      detectedShapeLayers.push(lyr.name);
    } else if (isBackgroundOrGuideLayerName(lyr.name)) {
      detectedBgLayers.push(lyr.name);
    } else {
      candidateColorLayers.push(lyr);
    }
  }

  var dlg = new Window("dialog", "Minted Letterpress File Setup Automation by Jhayson Quirao", undefined, { resizeable: true });
  dlg.orientation = "column";
  dlg.alignChildren = ["fill", "top"];
  dlg.spacing = 12;
  dlg.margins = 18;

  // ==========================================================================
  // 1. HEADER BANNER
  // ==========================================================================
  var headerBanner = dlg.add("panel", undefined, "");
  headerBanner.orientation = "row";
  headerBanner.alignChildren = ["fill", "center"];
  headerBanner.alignment = ["fill", "top"];
  headerBanner.margins = [14, 10, 14, 10];
  headerBanner.spacing = 12;

  var titleCol = headerBanner.add("group");
  titleCol.orientation = "column";
  titleCol.alignChildren = ["left", "center"];
  titleCol.alignment = ["fill", "center"];
  titleCol.spacing = 2;

  var appTitle = titleCol.add("statictext", undefined, "MINTED LETTERPRESS SETUP WIZARD");
  setFont(appTitle, "BOLD", 13);
  setFgColor(appTitle, THEME.textMain);

  var docSubtitle = titleCol.add(
    "statictext",
    undefined,
    "Document: " + doc.name +
    "   |   Color Space: " + (doc.documentColorSpace === DocumentColorSpace.CMYK ? "CMYK" : "RGB") +
    "   |   Artboards: " + doc.artboards.length
  );
  setFont(docSubtitle, "REGULAR", 10);
  setFgColor(docSubtitle, THEME.textMuted);

  var infoText =
    "Detected Color Layers: " + candidateColorLayers.length +
    (detectedBgLayers.length > 0 ? ("   |   Extra Background: " + detectedBgLayers.join(", ")) : "   |   No extra background layers") +
    (detectedShapeLayers.length > 0 ? ("   |   Top Shape: " + detectedShapeLayers.join(", ")) : "");
  var infoSub = titleCol.add("statictext", undefined, infoText);
  setFont(infoSub, "REGULAR", 10);
  setFgColor(infoSub, THEME.textMuted);

  var statusBadge = headerBanner.add("statictext", undefined, "LETTERPRESS SETUP");
  statusBadge.alignment = ["right", "center"];
  setFont(statusBadge, "BOLD", 11);
  setFgColor(statusBadge, THEME.fixFg);

  // ==========================================================================
  // 2. COLOR LAYERS MANUAL INPUT PANEL
  // ==========================================================================
  var layersPanel = dlg.add("panel", undefined, "1. Enter Pantone Spot Color for Each Color Layer (Max 3 Colors)");
  layersPanel.orientation = "column";
  layersPanel.alignChildren = ["fill", "top"];
  layersPanel.alignment = ["fill", "top"];
  layersPanel.margins = [14, 14, 14, 12];
  layersPanel.spacing = 8;

  var layerRowsUI = [];
  if (candidateColorLayers.length === 0) {
    var noLayersTxt = layersPanel.add("statictext", undefined, "No artwork color layers detected in this document. Create or unlock an artwork layer to begin.");
    setFont(noLayersTxt, "ITALIC", 11);
    setFgColor(noLayersTxt, THEME.warnFg);
  }

  for (var cIdx = 0; cIdx < candidateColorLayers.length; cIdx++) {
    var cLyr = candidateColorLayers[cIdx];
    var row = layersPanel.add("group");
    row.orientation = "row";
    row.alignChildren = ["left", "center"];
    row.alignment = ["fill", "top"];
    row.spacing = 10;

    var includeChk = row.add("checkbox", undefined, "Layer #" + (cIdx + 1) + ' ("' + cLyr.name + '"):');
    includeChk.value = true;
    includeChk.preferredSize = [180, 24];
    includeChk.alignment = ["left", "center"];

    var colorLbl = row.add("statictext", undefined, "Pantone Color:");
    colorLbl.alignment = ["left", "center"];
    setFgColor(colorLbl, THEME.textMain);

    var initialCode = detectLayerInitialPantoneCode(cLyr) || cLyr.name;
    var normInitial = normalizePantoneLayerCode(initialCode);

    var codeInput = row.add("edittext", undefined, normInitial || initialCode);
    codeInput.preferredSize = [150, 24];
    codeInput.alignment = ["left", "center"];
    codeInput.helpTip = "Type Pantone code (e.g. 175, 175U, 7762), Soft Black (NeutralBlackU), Graphite (WarmGray11U), or BlindDeboss";

    var formatLabel = row.add("statictext", undefined, normInitial ? ("\u2192 Layer Name: " + normInitial) : "");
    formatLabel.alignment = ["fill", "center"];
    setFont(formatLabel, "BOLD", 11);
    setFgColor(formatLabel, THEME.fixFg);

    var rowObj = {
      layer: cLyr,
      includeChk: includeChk,
      codeInput: codeInput,
      formatLabel: formatLabel,
      preferredSpotName: null,
      normCode: normInitial
    };

    (function (rObj) {
      function syncColorInput() {
        var raw = trimStr(rObj.codeInput.text);
        if (!raw) {
          rObj.normCode = "";
          rObj.formatLabel.text = "";
          return;
        }
        var norm = normalizePantoneLayerCode(raw);
        rObj.normCode = norm;
        rObj.formatLabel.text = "\u2192 Layer Name: " + norm;
      }
      rObj.codeInput.onChanging = function () {
        syncColorInput();
      };
      rObj.codeInput.onChange = function () {
        syncColorInput();
        if (rObj.normCode) {
          rObj.codeInput.text = rObj.normCode;
        }
      };
    })(rowObj);

    layerRowsUI.push(rowObj);
  }

  var excNote = layersPanel.add(
    "statictext",
    undefined,
    "Tip: Type any Pantone code (e.g. 175 or 175U). Exception names auto-format: Soft Black \u2192 NeutralBlackU | Graphite \u2192 WarmGray11U | Blind Deboss \u2192 BlindDeboss"
  );
  excNote.alignment = ["fill", "top"];
  setFont(excNote, "REGULAR", 10);
  setFgColor(excNote, THEME.textMuted);

  // ==========================================================================
  // 3. AUTOMATION STEPS CHECKLIST PANEL
  // ==========================================================================
  var optsPanel = dlg.add("panel", undefined, "2. Select Letterpress Setup Steps to Run");
  optsPanel.orientation = "column";
  optsPanel.alignChildren = ["left", "top"];
  optsPanel.alignment = ["fill", "top"];
  optsPanel.margins = [14, 14, 14, 12];
  optsPanel.spacing = 6;

  var chkCleanupBg = optsPanel.add(
    "checkbox",
    undefined,
    "Step 1 (Getting Started): Move guides to bottom of last color layer & delete 'id:bg' / white background rectangle paths"
  );
  chkCleanupBg.alignment = ["fill", "top"];
  chkCleanupBg.value = true;

  var chkRecolorSpot = optsPanel.add(
    "checkbox",
    undefined,
    "Step 2 (Color Layers): Rename layers to Pantone code & apply 100% Pantone Spot Color swatch to all layer items"
  );
  chkRecolorSpot.alignment = ["fill", "top"];
  chkRecolorSpot.value = true;

  var chkFontStrokes = optsPanel.add(
    "checkbox",
    undefined,
    "Step 3 (Fonts & Lines): Apply Letterpress font strokes (>=0.1pt / 0.2pt Mrs. Eaves / 0.3pt Burgues Script) & fix lines < 0.75pt"
  );
  chkFontStrokes.alignment = ["fill", "top"];
  chkFontStrokes.value = true;

  var chkFinalizeCompound = optsPanel.add(
    "checkbox",
    undefined,
    "Step 4 (Finalize Structure): Create locked/hidden 'editable' group + outline text, Expand Stroke & Fill, make 'compound' path & Overprint"
  );
  chkFinalizeCompound.alignment = ["fill", "top"];
  chkFinalizeCompound.value = true;

  var chkTogglePreview = optsPanel.add(
    "checkbox",
    undefined,
    "Switch back to Preview Mode when done (disables Outline view)"
  );
  chkTogglePreview.alignment = ["fill", "top"];
  chkTogglePreview.value = true;

  // ==========================================================================
  // 4. ACTION BUTTONS FOOTER
  // ==========================================================================
  var btnRow = dlg.add("group");
  btnRow.orientation = "row";
  btnRow.alignChildren = ["left", "center"];
  btnRow.alignment = ["fill", "bottom"];
  btnRow.spacing = 10;

  var revertBtn = btnRow.add("button", undefined, "Revert to Editable (For Reproofs)");
  revertBtn.preferredSize = [215, 32];

  var togglePreviewBtn = btnRow.add("button", undefined, "Toggle Preview (Ctrl+Y)");
  togglePreviewBtn.preferredSize = [165, 32];
  togglePreviewBtn.helpTip = "Toggles between Outline View and Preview Mode (GPU/CPU Preview).";
  togglePreviewBtn.onClick = function () {
    try {
      app.executeMenuCommand("preview");
      app.redraw();
    } catch (e) {}
  };

  var spacer = btnRow.add("group");
  spacer.alignment = ["fill", "center"];

  var prepOnlyBtn = btnRow.add("button", undefined, "Run Steps 1-3 Only (Keep Text Live)");
  prepOnlyBtn.preferredSize = [225, 32];

  var runFullBtn = btnRow.add("button", undefined, "Run Selected Setup Steps");
  runFullBtn.preferredSize = [195, 32];

  var cancelBtn = btnRow.add("button", undefined, "Close");
  cancelBtn.preferredSize = [85, 32];

  function validateSetupForm() {
    var activeCount = 0;
    for (var r = 0; r < layerRowsUI.length; r++) {
      var row = layerRowsUI[r];
      if (row.includeChk.value) {
        var normCode = normalizePantoneLayerCode(row.codeInput.text);
        if (!normCode) {
          alert("Please enter a Pantone code for Layer #" + (r + 1) + ' ("' + row.layer.name + '").');
          return false;
        }
        row.normCode = normCode;
        activeCount++;
      }
    }

    if (activeCount === 0) {
      alert("No color layers selected.");
      return false;
    }
    if (activeCount > 3) {
      alert("Warning: Minted Letterpress offers a maximum of 3 spot colors per card (you selected " + activeCount + ").");
    }
    return true;
  }

  function executeSetup(forceSkipFinalize) {
    syncActiveDocument();
    if (!doc) {
      alert("Minted Letterpress Setup:\nPlease open an Illustrator (.ai) document first.");
      return false;
    }
    try { doc.activate(); } catch (eActExec) {}

    var progress = createLoadingWindow("Minted Letterpress Setup", 100);
    try {
      if (doc) {
        try { doc.activate(); } catch (eActExec2) {}
      }
      progress.update(5, "Analyzing document layers...");

      var activeRows = [];
      for (var r = 0; r < layerRowsUI.length; r++) {
        if (layerRowsUI[r].includeChk.value) {
          activeRows.push(layerRowsUI[r]);
        }
      }

      var bottomColorLayer = (activeRows.length > 0) ? activeRows[activeRows.length - 1].layer : null;
      var bName = safeLayerName(bottomColorLayer);
      var summaryLines = [];

      // 1. Clean up background layer & move guides to bottom of bottomColorLayer
      if (chkCleanupBg.value && bottomColorLayer) {
        progress.update(15, "Cleaning background layers & moving guides to bottom of " + bName + "...");
        var removedCount = cleanupLayersAndMoveGuides(bottomColorLayer);
        summaryLines.push("\u2022 Cleaned up " + removedCount + " background/extra layer(s) & moved guides to bottom of " + bName + ".");
      }

      var doFinalize = (!forceSkipFinalize && chkFinalizeCompound.value);
      var layerCount = activeRows.length;

      // 2, 3, 4. Process each active color layer
      for (var i = 0; i < layerCount; i++) {
        var rowInfo = activeRows[i];
        var lyr = rowInfo.layer;
        var code = rowInfo.normCode;
        var prefName = rowInfo.preferredSpotName;

        var stepBase = 20 + Math.round((i / layerCount) * 75);
        var stepSpan = Math.round(75 / layerCount);

        lyr.locked = false;
        lyr.visible = true;

        if (chkRecolorSpot.value) {
          lyr.name = code;
        }

        progress.update(stepBase, "Layer " + (i + 1) + "/" + layerCount + " (" + lyr.name + "): Resolving Pantone Spot (" + code + ")...");
        var spotCol = getOrCreatePantoneSpotColor(code, prefName);

        if (chkRecolorSpot.value || chkFontStrokes.value) {
          progress.update(
            stepBase + Math.round(stepSpan * 0.3),
            "Layer " + (i + 1) + "/" + layerCount + ": Applying Pantone Spot & letterpress font strokes..."
          );
          recolorAndPrepareLayerItems(lyr, spotCol, chkFontStrokes.value, chkFontStrokes.value);
        }

        if (doFinalize) {
          progress.update(
            stepBase + Math.round(stepSpan * 0.6),
            "Layer " + (i + 1) + "/" + layerCount + ": Outlining text, expanding strokes & making 'compound' path..."
          );
          finalizeColorLayerStructure(lyr, spotCol);
        }

        // Ensure "guides" group stays at the very bottom of the bottom color layer
        if (lyr === bottomColorLayer) {
          for (var g = 0; g < lyr.groupItems.length; g++) {
            if (/^guides?$/i.test(trimStr(lyr.groupItems[g].name))) {
              var gGrp = lyr.groupItems[g];
              gGrp.locked = false;
              gGrp.move(lyr, ElementPlacement.PLACEATEND);
              gGrp.locked = true;
              break;
            }
          }
        }

        summaryLines.push(
          "\u2022 Layer \"" + lyr.name + "\": Applied Pantone Spot (" + (spotCol.spot ? spotCol.spot.name : code) + ")" +
          (chkFontStrokes.value ? ", verified font/line strokes" : "") +
          (doFinalize ? ", created locked/hidden 'editable' group + expanded 'compound' path (no stroke, Overprint ON)." : " (kept live text).")
        );

        if ($.gc) {
          try { $.gc(); } catch (eGc) {}
        }
      }

      // Single-color BlindDeboss QC reminder
      if (activeRows.length === 1 && activeRows[0].normCode === "BlindDeboss") {
        summaryLines.push("\r\n[QC NOTE REMINDER]: This 1-color card is BlindDeboss only (no ink). Inform the customer that the card will be pressed without Pantone ink.");
      }

      if (strokeExpandWarnings.length > 0) {
        summaryLines.push("\r\n[WARNING]: Some strokes could not be auto-expanded and were left live (NOT removed): " + strokeExpandWarnings.join(", ") + ". Select the compound path and run Object > Expand (Stroke + Fill) manually.");
      }

      progress.update(98, "Finishing setup...");
      progress.update(100, "Done!");
      progress.close();

      // If setup completed with no errors, toggle preview to return to Preview mode (disabling Outline view)
      if (chkTogglePreview.value) {
        try {
          app.executeMenuCommand("preview");
          app.redraw();
        } catch (ePrv) {}
      }

      alert("Minted Letterpress Setup Complete!\r\n\r\n" + summaryLines.join("\r\n"));
      return true;
    } catch (err) {
      progress.close();
      alert("Error during Letterpress Setup:\n" + err.message + (err.line ? (" (line " + err.line + ")") : ""));
      return false;
    }
  }

  var runRequestedMode = null; // null | "full" | "prep_only" | "revert"

  prepOnlyBtn.onClick = function () {
    if (validateSetupForm()) {
      runRequestedMode = "prep_only";
      dlg.close(1);
    }
  };

  runFullBtn.onClick = function () {
    if (validateSetupForm()) {
      runRequestedMode = "full";
      dlg.close(1);
    }
  };

  revertBtn.onClick = function () {
    runRequestedMode = "revert";
    dlg.close(1);
  };

  cancelBtn.onClick = function () {
    runRequestedMode = null;
    dlg.close(0);
  };

  dlg.minimumSize = [780, 480];
  dlg.onResizing = dlg.onResize = function () {
    this.layout.resize();
  };

  dlg.center();
  var dlgResult = dlg.show();

  if (runRequestedMode === "prep_only") {
    syncActiveDocument();
    if (doc) { try { doc.activate(); } catch (eActP) {} }
    executeSetup(true);
  } else if (runRequestedMode === "full") {
    syncActiveDocument();
    if (doc) { try { doc.activate(); } catch (eActF) {} }
    executeSetup(false);
  } else if (runRequestedMode === "revert") {
    syncActiveDocument();
    if (doc) { try { doc.activate(); } catch (eActR) {} }
    var count = revertLayersToEditable();
    if (count > 0) {
      alert("Reverted " + count + " layer(s) back to live editable text & artwork (removed 'compound' path and unlocked/unhid 'editable' group).");
    } else {
      alert("No locked/hidden 'editable' groups found to revert.");
    }
  }
})();
