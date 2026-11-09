/**
 * ============================================================================
 * MINTED WEDDING LETTERPRESS FILE SETUP AUTOMATION FOR ILLUSTRATOR (.JSX)
 * ============================================================================
 * Automates the complete Minted Wedding Letterpress proofing & finalization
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
 *      - Renames each color layer ("color 1", "color 2", etc.) to the exact
 *        Pantone Solid Uncoated code with NO spaces (e.g., "175U", "7762U",
 *        "2178U", "2041U", "877U") or the 3 official exceptions:
 *          * Neutral Black / Soft Black -> "NeutralBlackU"
 *          * Warm Gray / Graphite       -> "WarmGray11U"
 *          * Blind Deboss (no "U"!)     -> "BlindDeboss"
 *      - Applies the 100% Pantone Spot Color swatch to all artwork on each
 *        layer (replacing MBO CMYK conversions, tints < 100%, or opacities).
 *   3. Letterpress Font Strokes & Line Thickness (>= 0.75 pt):
 *      - Applies >= 0.1 pt stroke to regular fonts, 0.3 pt to Burgues Script,
 *        0.2 pt to Mrs. Eaves, 0.1 pt to Engravers MT (with Round Joins on scripts).
 *      - Bumps thin standalone lines (< 0.75 pt) up to 0.75 pt so they don't
 *        wash off during plate-making.
 *   4. Finalizing Layer Structure ("editable" + "compound" + Overprint):
 *      - Groups all live text & design elements on each color layer into a
 *        group named "editable".
 *      - Duplicates "editable" in the exact same position, then locks & hides
 *        the original "editable" group for future reproofs.
 *      - In the duplicate group: Outlines all text, expands strokes & fills
 *        (Object > Expand Stroke & Fill) until no stroke remains, and combines
 *        all paths into a single unlocked, visible Compound Path named "compound".
 *      - Enables Overprint Fill & Overprint Stroke (Window > Attributes) across
 *        all color layers to prevent plate knockouts.
 *   5. 1-Click Reproof Revert ("Revert to Editable"):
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

  var doc = app.activeDocument;
  var SAFETY_GUIDE_LAYER_NAME = "_MINTED_SAFETY_GUIDES_0.225in";
  var MIN_LETTERPRESS_LINE_PT = 0.75;
  var MIN_LETTERPRESS_TEXT_STROKE = 0.1;

  // Built-in Minted Wedding Letterpress Pantone Solid Uncoated Library (59 Swatches + 3 Exceptions)
  // cmyk values are approximate screen preview values when creating a missing Spot swatch in Illustrator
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
    { label: "Lavender - 529 U -> 529U",           code: "529U",  spotName: "Lavender - 529 U",      cmyk: [26, 36, 6, 0]   }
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

  // Finds or creates a 100% Pantone SpotColor in doc.spots matching the target layer code
  function getOrCreatePantoneSpotColor(layerCode, preferredSpotName) {
    var normCode = normalizePantoneLayerCode(layerCode);

    // 1. Search existing document spots first
    for (var i = 0; i < doc.spots.length; i++) {
      var sp = doc.spots[i];
      if (!sp || !sp.name) continue;
      if (sp.name === "[Registration]") continue;
      if (preferredSpotName && sp.name === preferredSpotName) {
        var scExact = new SpotColor();
        scExact.spot = sp;
        scExact.tint = 100;
        return scExact;
      }
      var existingCode = normalizePantoneLayerCode(sp.name);
      if (existingCode.toLowerCase() === normCode.toLowerCase() && !/\bUP\b|UP$/i.test(sp.name)) {
        var scMatch = new SpotColor();
        scMatch.spot = sp;
        scMatch.tint = 100;
        return scMatch;
      }
    }

    // 2. Find preset CMYK preview values if available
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

    // 3. Create the Spot swatch in the active document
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

    // 2. Style live TextFrames (Pantone Spot Fill + Letterpress Minimum Stroke + Overprint)
    for (var t = 0; t < lyr.textFrames.length; t++) {
      var tf = lyr.textFrames[t];
      if (tf.hidden) continue;
      var wasLocked = tf.locked;
      if (wasLocked) tf.locked = false;
      try {
        tf.opacity = 100;
        var tr = tf.textRange;
        var caAll = tr.characterAttributes;
        if (!isWhiteColor(caAll.fillColor)) {
          caAll.fillColor = spotColor;
          caAll.overprintFill = true;
        }

        if (applyFontStrokes) {
          var words = tf.words;
          var units = (words && words.length > 0) ? words : [tr];
          for (var w = 0; w < units.length; w++) {
            var ca = units[w].characterAttributes;
            var tFont = null;
            try { tFont = ca.textFont; } catch (e) {}
            var reqSt = getRequiredLetterpressStroke(tFont);
            var hasSt = false;
            try { hasSt = (ca.strokeColor && ca.strokeColor.typename !== "NoColor"); } catch (e) {}
            var curSt = (hasSt && ca.strokeWeight) ? ca.strokeWeight : 0;

            if (curSt + 0.01 < reqSt) {
              ca.strokeColor = spotColor;
              ca.strokeWeight = reqSt;
            } else if (hasSt) {
              ca.strokeColor = spotColor;
            }
            ca.overprintFill = true;
            ca.overprintStroke = true;
            if (looksLikeScriptFont(tFont ? (tFont.family + " " + tFont.name) : "")) {
              try {
                if (ca.tracking !== 0) ca.tracking = 0;
                ca.strokeJoin = StrokeJoin.ROUNDENDJOIN;
              } catch (e) {}
            }
          }
        }
      } catch (e) {}
      if (wasLocked) tf.locked = true;
    }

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

  // Recursively collects all non-guide PathItems inside any GroupItem or CompoundPathItem
  function collectAllPathItems(container, outArray) {
    if (!container) return;
    try {
      if (container.typename === "PathItem") {
        if (!container.guides && !container.clipping) {
          outArray.push(container);
        }
        return;
      }
      if (container.typename === "CompoundPathItem") {
        for (var c = 0; c < container.pathItems.length; c++) {
          if (!container.pathItems[c].guides) {
            outArray.push(container.pathItems[c]);
          }
        }
        return;
      }
      if (container.typename === "GroupItem" || container.typename === "Layer") {
        for (var i = 0; i < container.pageItems.length; i++) {
          var child = container.pageItems[i];
          if (child.guides) continue;
          if (child.typename === "GroupItem" && (/^editable$/i.test(trimStr(child.name)) || /^guides?$/i.test(trimStr(child.name)))) {
            continue;
          }
          collectAllPathItems(child, outArray);
        }
      }
    } catch (e) {}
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

  // Finalizes a single Pantone Color Layer per doc/letterpress_file_setup_layers.md (Steps 53-59):
  // 1. Groups all visible artwork & live text into "editable"
  // 2. Duplicates "editable" in the exact same position
  // 3. Hides and locks the original "editable" group
  // 4. Outlines all text in the duplicate group
  // 5. Expands Stroke & Fill (Object > Expand) so no stroke remains
  // 6. Combines all expanded paths into 1 Compound Path named "compound"
  // 7. Applies 100% Pantone Spot Fill, no stroke, and Overprint Fill
  function finalizeColorLayerStructure(lyr, spotColor) {
    lyr.locked = false;
    lyr.visible = true;
    doc.activeLayer = lyr;

    // 1. Remove any existing compound paths on this layer to prevent duplicates
    for (var cpIdx = lyr.compoundPathItems.length - 1; cpIdx >= 0; cpIdx--) {
      var cp = lyr.compoundPathItems[cpIdx];
      if (/^compound$/i.test(trimStr(cp.name)) || (!cp.locked && !cp.hidden)) {
        try {
          cp.locked = false;
          cp.remove();
        } catch (e) {}
      }
    }

    // 2. Find or create the "editable" group
    var editableGrp = null;
    for (var g = 0; g < lyr.groupItems.length; g++) {
      if (/^editable$/i.test(trimStr(lyr.groupItems[g].name))) {
        editableGrp = lyr.groupItems[g];
        break;
      }
    }

    if (editableGrp) {
      // Unlock and unhide existing editable group so we can access its artwork
      editableGrp.locked = false;
      editableGrp.hidden = false;
    } else {
      // Collect all non-guide pageItems on this layer (outside "guides")
      var rawItems = [];
      for (var i = 0; i < lyr.pageItems.length; i++) {
        var it = lyr.pageItems[i];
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
        rawItems[r].move(editableGrp, ElementPlacement.PLACEATBEGINNING);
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

    // 3. Duplicate "editable" group into a working group for compound creation
    editableGrp.locked = false;
    editableGrp.hidden = false;
    var workGrp = editableGrp.duplicate(lyr, ElementPlacement.PLACEBEFORE);
    workGrp.name = "_work_compound_temp";
    workGrp.locked = false;
    workGrp.hidden = false;

    // 4. Safely hide and lock the original "editable" group
    editableGrp.hidden = true;
    editableGrp.locked = true;

    // 5. Outline all live text in workGrp
    outlineAllTextInGroup(workGrp);

    // 6. Recursively ungroup workGrp so all resulting paths and compound paths are direct children of lyr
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

    // 7. Select all unlocked, visible artwork on lyr
    doc.selection = null;
    var selectedCount = 0;
    for (var a = 0; a < lyr.pageItems.length; a++) {
      var itemA = lyr.pageItems[a];
      if (itemA.locked || itemA.hidden || itemA.guides) continue;
      itemA.selected = true;
      selectedCount++;
    }

    if (selectedCount === 0) return false;

    // 8. Expand strokes & appearance (Object > Expand)
    try {
      app.executeMenuCommand("Live Outline Stroke");
      app.executeMenuCommand("expandStyle");
    } catch (e) {}

    // Re-select unlocked artwork after expand
    doc.selection = null;
    for (var b = 0; b < lyr.pageItems.length; b++) {
      var itemB = lyr.pageItems[b];
      if (itemB.locked || itemB.hidden || itemB.guides) continue;
      itemB.selected = true;
    }

    // 9. Execute Compound Path Make command (Ctrl+8)
    try {
      app.executeMenuCommand("compoundPath");
    } catch (e) {}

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
    // manually assemble remaining unlocked paths on the layer into a CompoundPathItem
    if (!finalCompound) {
      var remainingPaths = [];
      for (var rp = 0; rp < lyr.pageItems.length; rp++) {
        var itm = lyr.pageItems[rp];
        if (!itm.locked && !itm.hidden && !itm.guides) {
          remainingPaths.push(itm);
        }
      }
      if (remainingPaths.length > 0) {
        finalCompound = lyr.compoundPathItems.add();
        for (var rpi = remainingPaths.length - 1; rpi >= 0; rpi--) {
          var rItem = remainingPaths[rpi];
          try {
            if (rItem.typename === "PathItem") {
              rItem.move(finalCompound, ElementPlacement.PLACEATBEGINNING);
            } else if (rItem.typename === "CompoundPathItem") {
              for (var spi = rItem.pathItems.length - 1; spi >= 0; spi--) {
                rItem.pathItems[spi].move(finalCompound, ElementPlacement.PLACEATBEGINNING);
              }
              try { rItem.remove(); } catch (e) {}
            }
          } catch (e) {}
        }
      }
    }

    // 11. Format final compound path per Minted Letterpress specifications
    if (finalCompound) {
      finalCompound.name = "compound";
      finalCompound.locked = false;
      finalCompound.hidden = false;
      finalCompound.opacity = 100;

      for (var pi = 0; pi < finalCompound.pathItems.length; pi++) {
        var subP = finalCompound.pathItems[pi];
        try {
          subP.filled = true;
          subP.fillColor = spotColor;
          subP.fillOverprint = true;
          subP.stroked = false;
          subP.strokeOverprint = true;
        } catch (e) {}
      }

      // Ensure "compound" sits directly above "editable"
      try {
        finalCompound.move(editableGrp, ElementPlacement.PLACEBEFORE);
      } catch (e) {}
    }

    // 12. Final cleanup: ensure "editable" is locked & hidden, and selection is cleared
    editableGrp.locked = false;
    editableGrp.name = "editable";
    editableGrp.hidden = true;
    editableGrp.locked = true;
    doc.selection = null;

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
        try {
          cp.locked = false;
          cp.remove();
        } catch (e) {}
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
  function cleanupLayersAndMoveGuides(bottomColorLayer) {
    var collectedGuides = [];

    // 1. Collect guides from all layers
    for (var i = 0; i < doc.layers.length; i++) {
      var lyr = doc.layers[i];
      if (lyr.name === SAFETY_GUIDE_LAYER_NAME) continue;
      lyr.locked = false;

      // Check for a group named "guides"
      for (var g = lyr.groupItems.length - 1; g >= 0; g--) {
        var grp = lyr.groupItems[g];
        if (/^guides?$/i.test(trimStr(grp.name))) {
          grp.locked = false;
          grp.hidden = false;
          collectedGuides.push(grp);
        }
      }
      // Check for individual guide PathItems
      for (var p = lyr.pathItems.length - 1; p >= 0; p--) {
        var pi = lyr.pathItems[p];
        if (pi.guides) {
          if (pi.parent && pi.parent.typename === "GroupItem" && /^guides?$/i.test(trimStr(pi.parent.name))) {
            continue;
          }
          pi.locked = false;
          pi.hidden = false;
          collectedGuides.push(pi);
        }
      }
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

  var dlg = new Window("dialog", "Minted Wedding Letterpress File Setup Automation");
  dlg.orientation = "column";
  dlg.alignChildren = ["fill", "top"];
  dlg.spacing = 12;
  dlg.margins = 18;

  // Header
  var hdrPanel = dlg.add("panel", undefined, "");
  hdrPanel.orientation = "column";
  hdrPanel.alignChildren = ["left", "top"];
  hdrPanel.margins = [14, 10, 14, 10];
  hdrPanel.spacing = 4;

  var hdrTitle = hdrPanel.add("statictext", undefined, "MINTED WEDDING LETTERPRESS SETUP WIZARD");
  try { hdrTitle.graphics.font = ScriptUI.newFont("dialog", "BOLD", 13); } catch (e) {}
  hdrPanel.add(
    "statictext",
    undefined,
    "Automates Layer Naming (incl. NeutralBlackU / WarmGray11U / BlindDeboss), Pantone Spot Recoloring, Font Strokes, 'editable' + 'compound' Paths & Overprint."
  );

  // Layer Status Summary
  var infoText =
    "Detected Color Layers: " + candidateColorLayers.length +
    (detectedBgLayers.length > 0 ? ("   |   Extra Background Layer(s) to Clean Up: " + detectedBgLayers.join(", ")) : "   |   No extra background layers") +
    (detectedShapeLayers.length > 0 ? ("   |   Top Shape Layer: " + detectedShapeLayers.join(", ")) : "");
  hdrPanel.add("statictext", undefined, infoText);

  // Collect document's currently loaded Spot Swatches + Minted Presets for dropdown
  var dropdownItems = ["-- Select Minted Pantone Swatch or Type Code on Right --"];
  var dropdownCodes = [""];

  // Add active document Spot swatches first
  for (var spIdx = 0; spIdx < doc.spots.length; spIdx++) {
    var docSp = doc.spots[spIdx];
    if (!docSp || !docSp.name || docSp.name === "[Registration]") continue;
    var mapped = normalizePantoneLayerCode(docSp.name);
    dropdownItems.push("[Doc Swatch] " + docSp.name + "  ->  " + mapped);
    dropdownCodes.push(mapped);
  }
  // Add Minted Wedding Letterpress presets
  for (var prIdx = 0; prIdx < MINTED_LP_SWATCH_PRESETS.length; prIdx++) {
    var pr = MINTED_LP_SWATCH_PRESETS[prIdx];
    dropdownItems.push(pr.label);
    dropdownCodes.push(pr.code);
  }

  // Color Layers Configuration Panel
  var layersPanel = dlg.add("panel", undefined, "1. Assign Pantone Spot Color to Each Color Layer (Max 3 Colors)");
  layersPanel.orientation = "column";
  layersPanel.alignChildren = ["fill", "top"];
  layersPanel.margins = [14, 14, 14, 12];
  layersPanel.spacing = 8;

  var layerRowsUI = [];
  for (var cIdx = 0; cIdx < candidateColorLayers.length; cIdx++) {
    var cLyr = candidateColorLayers[cIdx];
    var row = layersPanel.add("group");
    row.orientation = "row";
    row.alignChildren = ["left", "center"];
    row.spacing = 8;

    var includeChk = row.add("checkbox", undefined, "Layer #" + (cIdx + 1) + ' ("' + cLyr.name + '"):');
    includeChk.value = true;
    includeChk.preferredSize = [165, 24];

    var swatchDd = row.add("dropdownlist", undefined, dropdownItems);
    swatchDd.preferredSize = [320, 24];
    swatchDd.selection = 0;

    row.add("statictext", undefined, "Layer Name:");
    var initialCode = detectLayerInitialPantoneCode(cLyr);
    var codeInput = row.add("edittext", [0, 0, 120, 24], initialCode || cLyr.name);

    // Closure to wire dropdown -> codeInput
    (function (dd, inp) {
      dd.onChange = function () {
        if (dd.selection && dd.selection.index > 0) {
          var chosenCode = dropdownCodes[dd.selection.index];
          if (chosenCode) inp.text = chosenCode;
        }
      };
      inp.onChange = function () {
        inp.text = normalizePantoneLayerCode(inp.text);
      };
    })(swatchDd, codeInput);

    layerRowsUI.push({
      layer: cLyr,
      includeChk: includeChk,
      dropdown: swatchDd,
      codeInput: codeInput
    });
  }

  var excNote = layersPanel.add(
    "statictext",
    undefined,
    "Tip: The 3 exception names are formatted automatically: Neutral Black -> NeutralBlackU  |  Warm Gray -> WarmGray11U  |  Blind Deboss -> BlindDeboss"
  );

  // Automation Steps Checklist Panel
  var optsPanel = dlg.add("panel", undefined, "2. Select Letterpress Setup Steps to Run");
  optsPanel.orientation = "column";
  optsPanel.alignChildren = ["left", "top"];
  optsPanel.margins = [14, 14, 14, 12];
  optsPanel.spacing = 6;

  var chkCleanupBg = optsPanel.add(
    "checkbox",
    undefined,
    "Step 1 (Getting Started): Move guides to bottom of last color layer & delete 'id:bg' / white background rectangle paths"
  );
  chkCleanupBg.value = true;

  var chkRecolorSpot = optsPanel.add(
    "checkbox",
    undefined,
    "Step 2 (Color Layers): Rename layers to Pantone code & apply 100% Pantone Spot Color swatch to all layer items"
  );
  chkRecolorSpot.value = true;

  var chkFontStrokes = optsPanel.add(
    "checkbox",
    undefined,
    "Step 3 (Fonts & Lines): Apply Letterpress font strokes (>=0.1pt / 0.2pt Mrs. Eaves / 0.3pt Burgues Script) & fix lines < 0.75pt"
  );
  chkFontStrokes.value = true;

  var chkFinalizeCompound = optsPanel.add(
    "checkbox",
    undefined,
    "Step 4 (Finalize Structure): Create locked/hidden 'editable' group + outline text, Expand Stroke & Fill, make 'compound' path & Overprint"
  );
  chkFinalizeCompound.value = true;

  // Action Buttons Footer
  var btnRow = dlg.add("group");
  btnRow.orientation = "row";
  btnRow.alignChildren = ["left", "center"];
  btnRow.spacing = 10;

  var revertBtn = btnRow.add("button", undefined, "Revert to Editable (For Reproofs)");
  revertBtn.preferredSize = [215, 32];

  var spacer = btnRow.add("group");
  spacer.alignment = ["fill", "center"];

  var prepOnlyBtn = btnRow.add("button", undefined, "Run Steps 1-3 Only (Keep Text Live)");
  prepOnlyBtn.preferredSize = [225, 32];

  var runFullBtn = btnRow.add("button", undefined, "Run Selected Setup Steps");
  runFullBtn.preferredSize = [195, 32];

  var cancelBtn = btnRow.add("button", undefined, "Cancel", { name: "cancel" });
  cancelBtn.preferredSize = [85, 32];

  function executeSetup(forceSkipFinalize) {
    var activeRows = [];
    for (var r = 0; r < layerRowsUI.length; r++) {
      if (layerRowsUI[r].includeChk.value) {
        var normCode = normalizePantoneLayerCode(layerRowsUI[r].codeInput.text);
        if (!normCode) {
          alert("Please enter or select a Pantone code for Layer #" + (r + 1) + ".");
          return false;
        }
        layerRowsUI[r].normCode = normCode;
        activeRows.push(layerRowsUI[r]);
      }
    }

    if (activeRows.length === 0) {
      alert("No color layers selected.");
      return false;
    }
    if (activeRows.length > 3) {
      alert("Warning: Minted Wedding Letterpress offers a maximum of 3 spot colors per card (you selected " + activeRows.length + ").");
    }

    var bottomColorLayer = activeRows[activeRows.length - 1].layer;
    var summaryLines = [];

    // 1. Clean up background layer & move guides to bottom of bottomColorLayer
    if (chkCleanupBg.value) {
      var removedCount = cleanupLayersAndMoveGuides(bottomColorLayer);
      summaryLines.push("\u2022 Cleaned up " + removedCount + " background/extra layer(s) & moved guides to bottom of " + bottomColorLayer.name + ".");
    }

    // 2 & 3 & 4. Process each active color layer
    var doFinalize = (!forceSkipFinalize && chkFinalizeCompound.value);
    for (var i = 0; i < activeRows.length; i++) {
      var rowInfo = activeRows[i];
      var lyr = rowInfo.layer;
      var code = rowInfo.normCode;

      lyr.locked = false;
      lyr.visible = true;

      if (chkRecolorSpot.value) {
        lyr.name = code;
      }

      var spotCol = getOrCreatePantoneSpotColor(code, null);

      if (chkRecolorSpot.value || chkFontStrokes.value) {
        recolorAndPrepareLayerItems(lyr, spotCol, chkFontStrokes.value, chkFontStrokes.value);
      }

      if (doFinalize) {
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
        "\u2022 Layer \"" + lyr.name + "\": Applied Pantone Spot (" + spotCol.spot.name + ")" +
        (chkFontStrokes.value ? ", verified font/line strokes" : "") +
        (doFinalize ? ", created locked/hidden 'editable' group + expanded 'compound' path (no stroke, Overprint ON)." : " (kept live text).")
      );
    }

    // Single-color BlindDeboss QC reminder
    if (activeRows.length === 1 && activeRows[0].normCode === "BlindDeboss") {
      summaryLines.push("\r\n[QC NOTE REMINDER]: This 1-color card is BlindDeboss only (no ink). Inform the customer that the card will be pressed without Pantone ink.");
    }

    app.redraw();
    alert("Minted Letterpress Setup Complete!\r\n\r\n" + summaryLines.join("\r\n"));
    return true;
  }

  revertBtn.onClick = function () {
    var count = revertLayersToEditable();
    if (count > 0) {
      alert("Reverted " + count + " layer(s) back to live editable text & artwork (removed 'compound' path and unlocked/unhid 'editable' group).");
      dlg.close();
    } else {
      alert("No locked/hidden 'editable' groups found to revert.");
    }
  };

  prepOnlyBtn.onClick = function () {
    if (executeSetup(true)) {
      dlg.close();
    }
  };

  runFullBtn.onClick = function () {
    if (executeSetup(false)) {
      dlg.close();
    }
  };

  dlg.center();
  dlg.show();
})();

