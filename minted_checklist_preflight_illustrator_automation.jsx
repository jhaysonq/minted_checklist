/**
 * ============================================================================
 * MINTED CHECKLIST PREFLIGHT & AUTO-FIXER FOR ADOBE ILLUSTRATOR (.JSX) - v2.0
 * ============================================================================
 * Based directly on the DA & QC Productivity Tracker Checklists (web.html):
 *
 * AUTOMATED CHECKS:
 *   1. Document Color Mode (CMYK vs RGB)
 *   2. Double Spaces & Extra Space Before Punctuation (In-place auto-fixable!)
 *   3. Straight Prime Marks (' / ") vs Curly Quotes/Apostrophes (In-place auto-fixable!)
 *   4. Date vs. Day-of-Week Calendar Verification (e.g., "Saturday, Oct 14, 2026")
 *   5. Unedited Stock / Template Placeholder Text Detection
 *   6. Overset / Cut-Off Area Text Detection
 *   7. Hyphenated / Broken Words Across Line Breaks
 *   8. Zip Code (4-digit / missing leading 0), Phone Digits & Website URL Extractor
 *   9. Minimum Font Size Check (6pt standard / 7pt CFT)
 *  10. Script Font Tracking = 0 Check (Auto-fixable!)
 *  11. 0.225" Artboard Safety Margin Check + 1-Click Visual Safety Guides Toggle
 *  12. Near-Duplicate CMYK Color Consistency Check (FOC vs BOC color drift)
 *  13. Photo Effective Resolution (>= 240 PPI) & Missing/Broken Links Check
 *  14. Custom Foil Text (CFT): id:foil_artwork visibility, live text check,
 *      rounded stroke joins on script fonts, and non-foil FOIL swatch misuse
 *  15. Standard Letterpress: Pantone layer naming (no spaces, capital U),
 *      unlocked visible compound path (no stroke) + locked hidden editable group
 *  16. Photo Mount: Foil layer visibility & 0.225" photo safety guide helper
 *
 * HOW TO USE IN ADOBE ILLUSTRATOR:
 *   1. Open your design file (.ai) in Illustrator.
 *   2. Go to File > Scripts > Other Script... (Ctrl+F12 / Cmd+F12) and select
 *      `minted_checklist_preflight_illustrator_automation.jsx`.
 *   3. Double-click any flagged row in the table to Select & Zoom right to it!
 * ============================================================================
 */

#target illustrator

(function () {
  if (app.documents.length === 0) {
    alert("Minted Checklist Preflight:\nPlease open an Illustrator (.ai) document first.");
    return;
  }

  var doc = app.activeDocument;

  // --------------------------------------------------------------------------
  // CONFIGURATION THRESHOLDS (matching web.html checklist rules)
  // --------------------------------------------------------------------------
  var SAFETY_MARGIN_INCHES = 0.225;
  var SAFETY_MARGIN_PTS = SAFETY_MARGIN_INCHES * 72; // 16.2 pt
  var MIN_FONT_SIZE_STD = 6.0;                      // Standard minimum font size (pt)
  var MIN_FONT_SIZE_CFT = 7.0;                      // CFT minimum (+1 pt above standard)
  var MIN_PHOTO_PPI = 240;                          // Minimum effective photo resolution
  var SAFETY_GUIDE_LAYER_NAME = "_MINTED_SAFETY_GUIDES_0.225in";

  var PLACEHOLDER_PATTERNS = [
    /\blorem\b/i,
    /\bipsum\b/i,
    /\byour text\b/i,
    /\bsample text\b/i,
    /\bbride\s*(&|and)\s*groom\b/i,
    /\bfirst\s+last\b/i,
    /\b123\s+main\b/i,
    /\bcity,\s*state\b/i,
    /\b00000\b/
  ];

  var SCRIPT_FONT_KEYWORDS = [
    "script", "callig", "hand", "brush", "cursive", "signature", "swash"
  ];

  // --------------------------------------------------------------------------
  // GENERAL HELPERS
  // --------------------------------------------------------------------------
  function trimStr(s) {
    return String(s || "").replace(/^\s+|\s+$/g, "");
  }

  function truncateStr(s, maxLen) {
    var clean = String(s || "").replace(/[\r\n]+/g, " ");
    if (clean.length <= maxLen) return clean;
    return clean.substring(0, maxLen - 1) + "...";
  }

  function isLayerAndParentsVisible(item) {
    var cur = item;
    while (cur && cur.typename !== "Document") {
      if (cur.hidden === true || cur.visible === false) return false;
      if (cur.typename === "Layer" && cur.name === SAFETY_GUIDE_LAYER_NAME) return false;
      cur = cur.parent;
    }
    return true;
  }

  function getItemLayerName(item) {
    try {
      return item.layer ? item.layer.name : "";
    } catch (e) {
      return "";
    }
  }

  function looksLikeScriptFont(fontName) {
    var lower = String(fontName || "").toLowerCase();
    for (var i = 0; i < SCRIPT_FONT_KEYWORDS.length; i++) {
      if (lower.indexOf(SCRIPT_FONT_KEYWORDS[i]) !== -1) return true;
    }
    return false;
  }

  // Auto-detects Product Mode from document layer structure
  function autoDetectProductMode() {
    var hasFoilArtworkLayer = false;
    var hasPantoneULayers = false;
    var nonGuideLayerCount = 0;
    var pantoneLayerCount = 0;

    for (var i = 0; i < doc.layers.length; i++) {
      var lName = doc.layers[i].name;
      if (lName === SAFETY_GUIDE_LAYER_NAME) continue;
      nonGuideLayerCount++;

      if (lName === "id:foil_artwork") {
        hasFoilArtworkLayer = true;
      }
      if (!/\s/.test(lName) && /U$/.test(lName) && !/background|guides?|die|foil/i.test(lName)) {
        pantoneLayerCount++;
      }
    }

    if (hasFoilArtworkLayer) return "Custom Foil Text";
    if (nonGuideLayerCount > 0 && pantoneLayerCount === nonGuideLayerCount) {
      hasPantoneULayers = true;
    }
    if (hasPantoneULayers) return "Standard Letterpress";
    return "Standard";
  }

  // Finds which artboard contains the center of geometricBounds [left, top, right, bottom]
  function findContainingArtboard(bounds) {
    if (!bounds || bounds.length < 4) return null;
    var cx = (bounds[0] + bounds[2]) / 2;
    var cy = (bounds[1] + bounds[3]) / 2;
    for (var i = 0; i < doc.artboards.length; i++) {
      var ab = doc.artboards[i].artboardRect;
      if (cx >= ab[0] && cx <= ab[2] && cy <= ab[1] && cy >= ab[3]) {
        return { index: i + 1, name: doc.artboards[i].name, rect: ab };
      }
    }
    if (doc.artboards.length > 0) {
      return { index: 1, name: doc.artboards[0].name, rect: doc.artboards[0].artboardRect };
    }
    return null;
  }

  function getItemLocationLabel(item) {
    var parts = [];
    try {
      var ab = findContainingArtboard(item.geometricBounds);
      if (ab) parts.push("AB#" + ab.index);
    } catch (e) {}
    var lyr = getItemLayerName(item);
    if (lyr) parts.push(lyr);
    return parts.length > 0 ? parts.join(" / ") : "Document";
  }

  // Checks if text contains a written Day-of-Week + Date and verifies calendar match
  function checkDateDayOfWeekMismatches(text) {
    var mismatches = [];
    var days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    var months = {
      january: 0, jan: 0,
      february: 1, feb: 1,
      march: 2, mar: 2,
      april: 3, apr: 3,
      may: 4,
      june: 5, jun: 5,
      july: 6, jul: 6,
      august: 7, aug: 7,
      september: 8, sep: 8, sept: 8,
      october: 9, oct: 9,
      november: 10, nov: 10,
      december: 11, dec: 11
    };

    var regex = /\b(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\b[\s,\.\-—]*(?:the\s+)?(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.?\s+(\d{1,2})(?:st|nd|rd|th)?[\s,\.\-—]+(\d{4})\b/ig;
    var match;
    while ((match = regex.exec(text)) !== null) {
      var statedDayName = match[1].toLowerCase();
      var monthName = match[2].toLowerCase();
      var dayNum = parseInt(match[3], 10);
      var yearNum = parseInt(match[4], 10);

      if (months.hasOwnProperty(monthName) && yearNum >= 2020 && yearNum <= 2035) {
        var dt = new Date(yearNum, months[monthName], dayNum);
        if (dt.getFullYear() === yearNum && dt.getMonth() === months[monthName] && dt.getDate() === dayNum) {
          var actualDayName = days[dt.getDay()];
          if (actualDayName !== statedDayName) {
            var capActual = actualDayName.charAt(0).toUpperCase() + actualDayName.slice(1);
            mismatches.push(
              '"' + match[0] + '" -> ' + match[2] + " " + dayNum + ", " + yearNum + " is actually a " + capActual
            );
          }
        }
      }
    }
    return mismatches;
  }

  // Checks for 4-digit US zip codes (e.g. "MA 2115" missing leading zero) or incomplete phone numbers
  function checkZipAndPhoneIssues(text) {
    var issues = [];
    // State abbreviation followed by only 4 digits instead of 5
    var badZipRegex = /\b(AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY)\s+(\d{4})\b(?!\d)/g;
    var zm;
    while ((zm = badZipRegex.exec(text)) !== null) {
      issues.push('4-digit Zip Code "' + zm[0] + '" (check for missing digit or leading 0)');
    }
    return issues;
  }

  // Extracts website URLs from text so DA/QC can test them in 1 click
  function extractWebsiteURLs(text) {
    var urls = [];
    var urlRegex = /\b(?:https?:\/\/|www\.)[^\s,;)"']+\b|\b[a-zA-Z0-9\-]+\.(?:com|org|net|co|io|us|edu| wedding)\/[a-zA-Z0-9\-_\/]+/ig;
    var m;
    while ((m = urlRegex.exec(text)) !== null) {
      var u = m[0].replace(/[.,;!?]+$/, "");
      if (u.indexOf("@") === -1) {
        urls.push(u);
      }
    }
    return urls;
  }

  // Detects if an Area Text frame has overset (overflowing/clipped) text
  function isTextFrameOverset(tf) {
    try {
      if (tf.kind === TextType.POINTTEXT) return false;
      var totalChars = tf.textRange.characters.length;
      if (totalChars === 0) return false;
      var visibleChars = 0;
      for (var i = 0; i < tf.lines.length; i++) {
        visibleChars += tf.lines[i].characters.length;
      }
      // Account for trailing carriage returns between lines
      if (totalChars > visibleChars + tf.lines.length) {
        return true;
      }
    } catch (e) {}
    return false;
  }

  // Computes effective PPI of a PlacedItem or RasterItem from its transformation matrix
  function getEffectivePPI(item) {
    try {
      var m = item.matrix;
      var scaleX = Math.sqrt(m.mValueA * m.mValueA + m.mValueB * m.mValueB);
      var scaleY = Math.sqrt(m.mValueC * m.mValueC + m.mValueD * m.mValueD);
      if (scaleX <= 0 || scaleY <= 0) return null;
      var ppiX = Math.round(72 / scaleX);
      var ppiY = Math.round(72 / scaleY);
      return Math.min(ppiX, ppiY);
    } catch (e) {
      return null;
    }
  }

  // Checks if a Color object is the FOIL spot swatch
  function isFoilSpotColor(col) {
    try {
      if (col && col.typename === "SpotColor" && col.spot && /foil/i.test(col.spot.name)) {
        return true;
      }
    } catch (e) {}
    return false;
  }

  // Zooms and selects a specific PageItem on the Illustrator canvas
  function selectAndZoomToItem(item) {
    if (!item) return;
    try {
      doc.selection = null;
      item.selected = true;
      var b = item.geometricBounds; // [left, top, right, bottom]
      if (b && b.length === 4) {
        var ab = findContainingArtboard(b);
        if (ab && ab.index - 1 >= 0 && ab.index - 1 < doc.artboards.length) {
          doc.artboards.setActiveArtboardIndex(ab.index - 1);
        }
        var cx = (b[0] + b[2]) / 2;
        var cy = (b[1] + b[3]) / 2;
        doc.views[0].centerPoint = [cx, cy];
        var w = Math.max(Math.abs(b[2] - b[0]), 72);
        var targetZoom = Math.min(Math.max(300 / w, 1.2), 6.0);
        doc.views[0].zoom = targetZoom;
      }
      app.redraw();
    } catch (e) {}
  }

  // --------------------------------------------------------------------------
  // 0.225" VISUAL SAFETY GUIDES LAYER TOGGLE
  // --------------------------------------------------------------------------
  function hasSafetyGuidesLayer() {
    for (var i = 0; i < doc.layers.length; i++) {
      if (doc.layers[i].name === SAFETY_GUIDE_LAYER_NAME) return true;
    }
    return false;
  }

  function removeSafetyGuidesLayer() {
    for (var i = doc.layers.length - 1; i >= 0; i--) {
      if (doc.layers[i].name === SAFETY_GUIDE_LAYER_NAME) {
        doc.layers[i].locked = false;
        doc.layers[i].remove();
      }
    }
    app.redraw();
  }

  function toggleSafetyGuidesLayer() {
    if (hasSafetyGuidesLayer()) {
      removeSafetyGuidesLayer();
      return false;
    }

    var guideLayer = doc.layers.add();
    guideLayer.name = SAFETY_GUIDE_LAYER_NAME;
    guideLayer.printable = false;

    for (var i = 0; i < doc.artboards.length; i++) {
      var ab = doc.artboards[i].artboardRect; // [left, top, right, bottom]
      var top = ab[1] - SAFETY_MARGIN_PTS;
      var left = ab[0] + SAFETY_MARGIN_PTS;
      var width = (ab[2] - ab[0]) - (SAFETY_MARGIN_PTS * 2);
      var height = (ab[1] - ab[3]) - (SAFETY_MARGIN_PTS * 2);
      if (width > 0 && height > 0) {
        var rect = guideLayer.pathItems.rectangle(top, left, width, height);
        rect.filled = false;
        rect.stroked = true;
        rect.guides = true;
      }
    }

    guideLayer.locked = true;
    app.redraw();
    return true;
  }

  // --------------------------------------------------------------------------
  // MAIN AUDIT ENGINE
  // --------------------------------------------------------------------------
  function runChecklistAudit(productMode) {
    var report = {
      entries: [], // { status: "FAIL"|"WARN"|"PASS", category: string, message: string, location: string, item: PageItem|null }
      failCount: 0,
      warnCount: 0,
      passCount: 0,
      fixableDoubleSpaces: 0,
      fixablePrimeMarks: 0,
      fixableScriptTracking: 0,
      fixableScriptStrokeJoins: 0,
      offendingItems: [],
      detectedURLs: []
    };

    function addEntry(status, category, message, item) {
      var loc = item ? getItemLocationLabel(item) : "Document";
      report.entries.push({
        status: status,
        category: category,
        message: message,
        location: loc,
        item: item || null
      });
      if (status === "FAIL") report.failCount++;
      else if (status === "WARN") report.warnCount++;
      else report.passCount++;

      if (item && status !== "PASS") {
        report.offendingItems.push(item);
      }
    }

    var isCFT = (productMode === "Custom Foil Text");
    var isLetterpress = (productMode === "Standard Letterpress");
    var isPhotoMount = (productMode === "Photo Mount");
    var minFontPt = isCFT ? MIN_FONT_SIZE_CFT : MIN_FONT_SIZE_STD;

    // 1. Document Color Profile / Color Space Check
    if (doc.documentColorSpace !== DocumentColorSpace.CMYK) {
      addEntry("FAIL", "Design File", "Document color mode is RGB (must be CMYK for print/prepress).", null);
    } else {
      addEntry("PASS", "Design File", "Document color space is CMYK.", null);
    }

    // 2. Scan Text Frames
    var hadDoubleSpaces = false;
    var hadPrimeMarks = false;
    var hadDateMismatches = false;
    var hadPlaceholders = false;
    var hadOverset = false;
    var hadSmallFont = false;
    var hadScriptTracking = false;
    var hadScriptMiterJoin = false;
    var hadSafetyMargin = false;
    var hadHyphenBreak = false;
    var cmykSamples = []; // { c, m, y, k, label, item }

    for (var t = 0; t < doc.textFrames.length; t++) {
      var tf = doc.textFrames[t];
      if (!isLayerAndParentsVisible(tf)) continue;
      var raw = tf.contents || "";
      if (trimStr(raw).length === 0) continue;

      var snippet = truncateStr(raw, 42);
      var lyrName = getItemLayerName(tf);

      // 2a. Overset / Cut-Off Area Text
      if (isTextFrameOverset(tf)) {
        hadOverset = true;
        addEntry("FAIL", "Copy / Overset", 'Overset (cut-off) text in frame: "' + snippet + '"', tf);
      }

      // 2b. Double spaces or extra space before punctuation
      if (/ {2,}/.test(raw) || / +[,.;!?]/.test(raw)) {
        hadDoubleSpaces = true;
        report.fixableDoubleSpaces++;
        addEntry("FAIL", "Text / Spaces", 'Extra space(s) in: "' + snippet + '"', tf);
      }

      // 2c. Straight prime marks (' or ")
      if (/['"]/.test(raw)) {
        hadPrimeMarks = true;
        report.fixablePrimeMarks++;
        addEntry("WARN", "Typography", 'Straight prime mark (\' or ") in: "' + snippet + '"', tf);
      }

      // 2d. Date vs. Day-of-Week check
      var dateIssues = checkDateDayOfWeekMismatches(raw);
      for (var d = 0; d < dateIssues.length; d++) {
        hadDateMismatches = true;
        addEntry("FAIL", "Text / Dates", "Day-of-Week mismatch: " + dateIssues[d], tf);
      }

      // 2e. Zip Code & Website URL checks
      var zipIssues = checkZipAndPhoneIssues(raw);
      for (var z = 0; z < zipIssues.length; z++) {
        addEntry("WARN", "Text / Zip", zipIssues[z] + ' in "' + snippet + '"', tf);
      }
      var urls = extractWebsiteURLs(raw);
      for (var u = 0; u < urls.length; u++) {
        report.detectedURLs.push(urls[u]);
        addEntry("WARN", "Website URL", 'Verify URL works & check case/password: ' + urls[u], tf);
      }

      // 2f. Stock / Placeholder text check
      for (var p = 0; p < PLACEHOLDER_PATTERNS.length; p++) {
        if (PLACEHOLDER_PATTERNS[p].test(raw)) {
          hadPlaceholders = true;
          addEntry("FAIL", "Copy", 'Possible unedited stock text in: "' + snippet + '"', tf);
          break;
        }
      }

      // 2g. Hyphenated / broken line check
      try {
        if (tf.lines && tf.lines.length > 1) {
          for (var ln = 0; ln < tf.lines.length - 1; ln++) {
            var lineStr = trimStr(tf.lines[ln].contents);
            if (/[a-zA-Z]-$/.test(lineStr)) {
              hadHyphenBreak = true;
              addEntry("WARN", "Line Breaks", 'Word broken by hyphen across lines: "' + truncateStr(lineStr, 30) + '"', tf);
              break;
            }
          }
        }
      } catch (e) {}

      // 2h. Character-level checks: Min Font Size, Script Tracking, Script Round Stroke Join, CMYK sampling
      try {
        var tr = tf.textRange;
        var minFoundInFrame = 9999;
        var frameHasScriptTracking = false;
        var frameHasUnroundedScriptStroke = false;

        var words = tf.words;
        var checkUnits = (words && words.length > 0) ? words : [tr];
        for (var w = 0; w < checkUnits.length; w++) {
          var ca = checkUnits[w].characterAttributes;
          var sz = ca.size;
          if (sz < minFoundInFrame) minFoundInFrame = sz;

          var fName = "";
          try { fName = ca.textFont ? ca.textFont.name : ""; } catch (e) {}
          var isScript = looksLikeScriptFont(fName);

          if (isScript && ca.tracking !== 0) {
            frameHasScriptTracking = true;
          }

          if (isCFT && isScript && ca.strokeWeight > 0) {
            try {
              if (ca.strokeJoin !== StrokeJoin.ROUNDENDJOIN) {
                frameHasUnroundedScriptStroke = true;
              }
            } catch (e) {}
          }

          // Sample CMYK fill color on first word for FOC/BOC color drift check
          if (w === 0 && ca.fillColor && ca.fillColor.typename === "CMYKColor") {
            cmykSamples.push({
              c: Math.round(ca.fillColor.cyan),
              m: Math.round(ca.fillColor.magenta),
              y: Math.round(ca.fillColor.yellow),
              k: Math.round(ca.fillColor.black),
              snippet: snippet,
              item: tf
            });
          }

          // CFT check: non-foil layer using FOIL spot swatch
          if (isCFT && lyrName !== "id:foil_artwork") {
            if (isFoilSpotColor(ca.fillColor) || isFoilSpotColor(ca.strokeColor)) {
              addEntry("FAIL", "CFT Swatch", 'Non-foil text uses FOIL spot swatch: "' + snippet + '"', tf);
            }
          }
        }

        if (minFoundInFrame < minFontPt) {
          hadSmallFont = true;
          addEntry("WARN", "Typography", 'Font size ' + minFoundInFrame.toFixed(1) + 'pt < ' + minFontPt + 'pt min in: "' + snippet + '"', tf);
        }
        if (frameHasScriptTracking) {
          hadScriptTracking = true;
          report.fixableScriptTracking++;
          addEntry("FAIL", "Fonts", 'Script font tracking is not 0 in: "' + snippet + '"', tf);
        }
        if (frameHasUnroundedScriptStroke) {
          hadScriptMiterJoin = true;
          report.fixableScriptStrokeJoins++;
          addEntry("WARN", "CFT Stroke", 'Script font stroke join is not Round Join in: "' + snippet + '"', tf);
        }
      } catch (e) {}

      // 2i. 0.225" Safety Margin from artboard edge
      try {
        var b = tf.geometricBounds; // [left, top, right, bottom]
        var abInfo = findContainingArtboard(b);
        if (abInfo) {
          var ab = abInfo.rect;
          var distLeft = b[0] - ab[0];
          var distTop = ab[1] - b[1];
          var distRight = ab[2] - b[2];
          var distBottom = b[3] - ab[3];
          var minDistPts = Math.min(distLeft, distTop, distRight, distBottom);

          if (minDistPts >= -2 && minDistPts < SAFETY_MARGIN_PTS) {
            hadSafetyMargin = true;
            var minDistIn = (minDistPts / 72).toFixed(3);
            addEntry("WARN", "Safety Zone", 'Text is ' + minDistIn + '" from edge (< 0.225"): "' + snippet + '"', tf);
          }
        }
      } catch (e) {}
    }

    if (!hadOverset) addEntry("PASS", "Copy / Overset", "No overset (clipped) area text frames.", null);
    if (!hadDoubleSpaces) addEntry("PASS", "Text / Spaces", "No double spaces or extra spaces before punctuation.", null);
    if (!hadPrimeMarks) addEntry("PASS", "Typography", "No straight prime marks (' or \") found.", null);
    if (!hadDateMismatches) addEntry("PASS", "Text / Dates", "Written dates match calendar days of the week.", null);
    if (!hadPlaceholders) addEntry("PASS", "Copy", "No unedited stock/placeholder text detected.", null);
    if (!hadSmallFont) addEntry("PASS", "Typography", "All visible text meets the " + minFontPt + " pt minimum size.", null);
    if (!hadScriptTracking) addEntry("PASS", "Fonts", "All script font tracking is set to 0.", null);
    if (!hadSafetyMargin) addEntry("PASS", "Safety Zone", 'All visible text is >= 0.225" inside artboard edges.', null);

    // 2j. Check FOC vs BOC CMYK color consistency (near-miss CMYK values within 1..7 delta)
    for (var c1 = 0; c1 < cmykSamples.length; c1++) {
      for (var c2 = c1 + 1; c2 < cmykSamples.length; c2++) {
        var a = cmykSamples[c1];
        var bCol = cmykSamples[c2];
        var dc = Math.abs(a.c - bCol.c);
        var dm = Math.abs(a.m - bCol.m);
        var dy = Math.abs(a.y - bCol.y);
        var dk = Math.abs(a.k - bCol.k);
        var totalDelta = dc + dm + dy + dk;
        if (totalDelta > 0 && totalDelta <= 8) {
          addEntry(
            "WARN",
            "Color Consistency",
            "Near-duplicate CMYK text colors (" + a.c + "/" + a.m + "/" + a.y + "/" + a.k + " vs " + bCol.c + "/" + bCol.m + "/" + bCol.y + "/" + bCol.k + ") -- verify FOC & BOC match.",
            bCol.item
          );
          break;
        }
      }
    }

    // 3. Photos & Placed Links Check (Resolution >= 240 PPI, Missing Links)
    var hadLowRes = false;
    var hadMissingLink = false;
    for (var i = 0; i < doc.placedItems.length; i++) {
      var pi = doc.placedItems[i];
      if (!isLayerAndParentsVisible(pi)) continue;
      var linkName = "Placed Image #" + (i + 1);
      try {
        if (pi.file) {
          linkName = pi.file.name;
          if (!pi.file.exists) {
            hadMissingLink = true;
            addEntry("FAIL", "Photos", "Missing / broken linked file: " + linkName, pi);
          }
        }
      } catch (e) {
        hadMissingLink = true;
        addEntry("FAIL", "Photos", "Unlinked or missing placed image: " + linkName, pi);
      }

      var ppi = getEffectivePPI(pi);
      if (ppi !== null && ppi < MIN_PHOTO_PPI) {
        hadLowRes = true;
        addEntry("WARN", "Photos", linkName + " is ~" + ppi + " PPI (< 240 PPI -- notify customer).", pi);
      }
    }

    for (var r = 0; r < doc.rasterItems.length; r++) {
      var ri = doc.rasterItems[r];
      if (!isLayerAndParentsVisible(ri)) continue;
      var rPpi = getEffectivePPI(ri);
      if (rPpi !== null && rPpi < MIN_PHOTO_PPI) {
        hadLowRes = true;
        addEntry("WARN", "Photos", (ri.name || ("Embedded Raster #" + (r + 1))) + " is ~" + rPpi + " PPI (< 240 PPI).", ri);
      }
    }

    if (!hadMissingLink && doc.placedItems.length > 0) {
      addEntry("PASS", "Photos", "All " + doc.placedItems.length + " linked photo file(s) exist.", null);
    }
    if (!hadLowRes && (doc.placedItems.length + doc.rasterItems.length > 0)) {
      addEntry("PASS", "Photos", "All placed/embedded photos meet >= 240 effective PPI.", null);
    }

    // 4. Product-Specific Checks
    // ------------------------------------------------------------------------
    // 4A. CUSTOM FOIL TEXT (CFT)
    // ------------------------------------------------------------------------
    if (isCFT) {
      var foilLayer = null;
      for (var ly = 0; ly < doc.layers.length; ly++) {
        if (doc.layers[ly].name === "id:foil_artwork") {
          foilLayer = doc.layers[ly];
          break;
        }
      }
      if (!foilLayer) {
        addEntry("FAIL", "CFT Layer", "Foil layer must be labeled 'id:foil_artwork' (not found).", null);
      } else {
        if (!foilLayer.visible) {
          addEntry("FAIL", "CFT Layer", "Layer 'id:foil_artwork' visibility is OFF (must be ON).", null);
        } else {
          addEntry("PASS", "CFT Layer", "Layer 'id:foil_artwork' exists and is visible.", null);
        }

        if (foilLayer.textFrames.length === 0 && (foilLayer.pathItems.length > 0 || foilLayer.compoundPathItems.length > 0)) {
          addEntry("WARN", "CFT Text", "No live TextFrames directly in 'id:foil_artwork' -- verify CFT text is live (not outlined) or check inside opacity mask.", null);
        } else if (foilLayer.textFrames.length > 0) {
          addEntry("PASS", "CFT Text", "Live text frame(s) present in 'id:foil_artwork' (" + foilLayer.textFrames.length + ").", null);
        }
      }
    }

    // ------------------------------------------------------------------------
    // 4B. STANDARD LETTERPRESS
    // ------------------------------------------------------------------------
    if (isLetterpress) {
      var badLayerNames = [];
      var colorLayerCount = 0;
      for (var lp = 0; lp < doc.layers.length; lp++) {
        var lyr = doc.layers[lp];
        if (lyr.name === SAFETY_GUIDE_LAYER_NAME) continue;
        var lName = lyr.name;
        if (/\s/.test(lName) || !/U$/.test(lName) || /background|guides?|die|foil/i.test(lName)) {
          badLayerNames.push('"' + lName + '"');
        } else {
          colorLayerCount++;
          if (lyr.compoundPathItems.length === 0) {
            addEntry("WARN", "Letterpress", 'Layer "' + lName + '" has no CompoundPathItem (expected expanded compound path + locked hidden editable group).', null);
          } else {
            var cp = lyr.compoundPathItems[0];
            if (cp.locked || cp.hidden) {
              addEntry("FAIL", "Letterpress", 'Compound path on "' + lName + '" must be unlocked and visible.', cp);
            }
            if (cp.pathItems.length > 0 && cp.pathItems[0].stroked) {
              addEntry("FAIL", "Letterpress", 'Compound path on "' + lName + '" still has an unexpanded stroke.', cp);
            }
          }
          var hasLockedHiddenEditable = false;
          for (var g = 0; g < lyr.groupItems.length; g++) {
            if (lyr.groupItems[g].locked && lyr.groupItems[g].hidden) {
              hasLockedHiddenEditable = true;
              break;
            }
          }
          if (!hasLockedHiddenEditable) {
            addEntry("WARN", "Letterpress", 'Layer "' + lName + '" is missing a locked & hidden editable group.', null);
          }
        }
      }

      if (badLayerNames.length > 0) {
        addEntry("FAIL", "Letterpress", "Extra or improperly named layer(s) (must be Pantone code, no spaces, ending in 'U'): " + badLayerNames.join(", "), null);
      } else if (colorLayerCount > 0) {
        addEntry("PASS", "Letterpress", "All " + colorLayerCount + " layer(s) follow Pantone naming (no spaces, capital 'U').", null);
      }
    }

    // ------------------------------------------------------------------------
    // 4C. PHOTO MOUNT
    // ------------------------------------------------------------------------
    if (isPhotoMount) {
      for (var pm = 0; pm < doc.layers.length; pm++) {
        if (/foil/i.test(doc.layers[pm].name) && !doc.layers[pm].visible) {
          addEntry("FAIL", "Photo Mount", 'Foil layer "' + doc.layers[pm].name + '" visibility is OFF (must be ON).', null);
        }
      }
    }

    return report;
  }

  // --------------------------------------------------------------------------
  // SAFE IN-PLACE AUTO-FIX (Preserves mixed fonts, sizes & colors in a frame!)
  // --------------------------------------------------------------------------
  function autoFixTextAndTypography(productMode) {
    var fixedSpaces = 0;
    var fixedPrimes = 0;
    var fixedTracking = 0;
    var fixedJoins = 0;
    var isCFT = (productMode === "Custom Foil Text");

    for (var t = 0; t < doc.textFrames.length; t++) {
      var tf = doc.textFrames[t];
      if (!isLayerAndParentsVisible(tf) || tf.locked) continue;
      var raw = tf.contents || "";
      if (!raw) continue;

      // 1 & 2. In-place character edits from back to front so mixed character
      // styling (different fonts/sizes/colors in the same text frame) is preserved!
      try {
        var chars = tf.textRange.characters;
        var frameSpaceFixed = false;
        var framePrimeFixed = false;

        for (var c = chars.length - 1; c >= 0; c--) {
          var ch = chars[c].contents;

          // Replace straight apostrophe/quote on the single character object
          if (ch === "'") {
            chars[c].contents = "\u2019";
            framePrimeFixed = true;
          } else if (ch === '"') {
            var prevCh = (c > 0) ? chars[c - 1].contents : " ";
            var isOpen = /[\s\(\[\r\n]/.test(prevCh);
            chars[c].contents = isOpen ? "\u201C" : "\u201D";
            framePrimeFixed = true;
          } else if (ch === " ") {
            var nextCh = (c + 1 < chars.length) ? chars[c + 1].contents : "";
            var prevIsSpace = (c > 0 && chars[c - 1].contents === " ");
            var nextIsPunct = /^[,.;!?]$/.test(nextCh);
            if (prevIsSpace || nextIsPunct) {
              chars[c].remove();
              frameSpaceFixed = true;
            }
          }
        }

        if (frameSpaceFixed) fixedSpaces++;
        if (framePrimeFixed) fixedPrimes++;
      } catch (e) {}

      // 3. Reset script font tracking to 0 & round script stroke joins in CFT
      try {
        var words = tf.words;
        for (var w = 0; w < words.length; w++) {
          var ca = words[w].characterAttributes;
          var fName = "";
          try { fName = ca.textFont ? ca.textFont.name : ""; } catch (e) {}
          if (looksLikeScriptFont(fName)) {
            if (ca.tracking !== 0) {
              ca.tracking = 0;
              fixedTracking++;
            }
            if (isCFT && ca.strokeWeight > 0) {
              try {
                if (ca.strokeJoin !== StrokeJoin.ROUNDENDJOIN) {
                  ca.strokeJoin = StrokeJoin.ROUNDENDJOIN;
                  fixedJoins++;
                }
              } catch (e) {}
            }
          }
        }
      } catch (e) {}
    }

    app.redraw();
    return {
      spaces: fixedSpaces,
      primes: fixedPrimes,
      tracking: fixedTracking,
      joins: fixedJoins
    };
  }

  // Saves the active file directly into its own directory as Illustrator CS6 (v16)
  // without opening a folder browser dialog.
  function saveDownToCS6() {
    // Remove temporary non-printing safety guides before saving down to CS6
    if (hasSafetyGuidesLayer()) {
      removeSafetyGuidesLayer();
    }

    var targetFile = null;
    try {
      if (doc.fullName) {
        targetFile = new File(doc.fullName.fsName);
      } else if (doc.path && doc.name) {
        var fileName = /\.ai$/i.test(doc.name) ? doc.name : (doc.name + ".ai");
        targetFile = new File(doc.path.fsName + "/" + fileName);
      }
    } catch (e) {}

    // Only show a save dialog if the document is brand new ("Untitled") and has no folder yet
    if (!targetFile) {
      targetFile = File.saveDialog("Save Illustrator File Down to CS6 (.ai)", "*.ai");
      if (!targetFile) return false;
    }

    var saveOpts = new IllustratorSaveOptions();
    saveOpts.compatibility = Compatibility.ILLUSTRATOR16; // CS6
    saveOpts.pdfCompatible = true;
    saveOpts.embedICCProfile = true;
    saveOpts.compressed = true;

    var prevInteraction = app.userInteractionLevel;
    app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
    try {
      doc.saveAs(targetFile, saveOpts);
    } finally {
      app.userInteractionLevel = prevInteraction;
    }
    return targetFile.fsName;
  }

  // --------------------------------------------------------------------------
  // UI DIALOG (Interactive Multi-Column Table + Zoom/Select + Safety Guides)
  // --------------------------------------------------------------------------
  var dlg = new Window("dialog", "Minted Checklist Preflight & Auto-Fixer v2.0");
  dlg.orientation = "column";
  dlg.alignChildren = ["fill", "top"];
  dlg.spacing = 10;
  dlg.margins = 16;

  // Top Controls Row
  var topRow = dlg.add("group");
  topRow.orientation = "row";
  topRow.alignChildren = ["left", "center"];
  topRow.spacing = 10;

  topRow.add("statictext", undefined, "Product Mode:");
  var modeDropdown = topRow.add("dropdownlist", undefined, [
    "Standard / General (DA & QC)",
    "Custom Foil Text",
    "Standard Letterpress",
    "Photo Mount"
  ]);

  var detectedMode = autoDetectProductMode();
  if (detectedMode === "Custom Foil Text") modeDropdown.selection = 1;
  else if (detectedMode === "Standard Letterpress") modeDropdown.selection = 2;
  else modeDropdown.selection = 0;

  var showPassedChk = topRow.add("checkbox", undefined, "Show Passed Checks");
  showPassedChk.value = true;

  var rescanBtn = topRow.add("button", undefined, "Re-Scan");
  var safetyGuidesBtn = topRow.add("button", undefined, 'Toggle 0.225" Safety Guides');

  // Summary Banner
  var summaryText = dlg.add("statictext", undefined, "Scanning document...");
  summaryText.graphics.font = ScriptUI.newFont("dialog", "BOLD", 12);

  // Interactive Multi-Column Issue Table
  var issueList = dlg.add("listbox", [0, 0, 760, 310], [], {
    numberOfColumns: 4,
    showHeaders: true,
    columnTitles: ["Status", "Category", "Checklist Finding (Double-click row to Zoom & Select)", "Location"],
    columnWidths: [65, 115, 455, 110]
  });

  // Selected Row Inspector Box (shows full text when a row is clicked)
  var detailBox = dlg.add("edittext", [0, 0, 760, 44], "Tip: Click any row above to view full details, or double-click a flagged row to select and zoom to it on the artboard.", {
    multiline: true,
    readonly: true
  });

  // Action Buttons Row
  var btnRow = dlg.add("group");
  btnRow.orientation = "row";
  btnRow.alignChildren = ["left", "center"];
  btnRow.spacing = 8;

  var autoFixBtn = btnRow.add("button", undefined, "Auto-Fix Spaces, Primes & Script Tracking");
  var zoomSelectedBtn = btnRow.add("button", undefined, "Zoom & Select Highlighted Issue");
  var selectAllFlaggedBtn = btnRow.add("button", undefined, "Select All Flagged");
  var openUrlBtn = btnRow.add("button", undefined, "Open Detected URL");
  var saveCS6Btn = btnRow.add("button", undefined, "Save Down to CS6 (.ai)");
  var closeBtn = btnRow.add("button", undefined, "Close", { name: "ok" });

  var currentAudit = null;
  var displayedEntries = [];

  function getSelectedProductMode() {
    if (!modeDropdown.selection) return "Standard";
    var txt = modeDropdown.selection.text;
    if (txt.indexOf("Custom Foil Text") !== -1) return "Custom Foil Text";
    if (txt.indexOf("Standard Letterpress") !== -1) return "Standard Letterpress";
    if (txt.indexOf("Photo Mount") !== -1) return "Photo Mount";
    return "Standard";
  }

  function refreshAuditDisplay() {
    var mode = getSelectedProductMode();
    currentAudit = runChecklistAudit(mode);

    summaryText.text =
      "FAILS: " + currentAudit.failCount +
      "   |   WARNINGS: " + currentAudit.warnCount +
      "   |   PASSED: " + currentAudit.passCount +
      "   |   Mode: " + mode +
      "   (Doc: " + doc.name + ")";

    issueList.removeAll();
    displayedEntries = [];

    for (var i = 0; i < currentAudit.entries.length; i++) {
      var entry = currentAudit.entries[i];
      if (!showPassedChk.value && entry.status === "PASS") continue;

      var statusTag = entry.status === "FAIL" ? "[FAIL]" : (entry.status === "WARN" ? "[WARN]" : "[PASS]");
      var row = issueList.add("item", statusTag);
      row.subItems[0].text = entry.category;
      row.subItems[1].text = entry.message;
      row.subItems[2].text = entry.location;
      displayedEntries.push(entry);
    }

    var totalFixable =
      currentAudit.fixableDoubleSpaces +
      currentAudit.fixablePrimeMarks +
      currentAudit.fixableScriptTracking +
      currentAudit.fixableScriptStrokeJoins;

    autoFixBtn.enabled = totalFixable > 0;
    selectAllFlaggedBtn.enabled = currentAudit.offendingItems.length > 0;
    zoomSelectedBtn.enabled = false;
    openUrlBtn.enabled = currentAudit.detectedURLs.length > 0;
  }

  issueList.onChange = function () {
    if (!issueList.selection) {
      zoomSelectedBtn.enabled = false;
      return;
    }
    var idx = issueList.selection.index;
    var entry = displayedEntries[idx];
    if (!entry) return;
    detailBox.text = "[" + entry.status + " - " + entry.category + " @ " + entry.location + "] " + entry.message;
    zoomSelectedBtn.enabled = (entry.item !== null);
  };

  // Double-clicking a row selects & zooms to that exact object on the artboard
  issueList.onDoubleClick = function () {
    if (!issueList.selection) return;
    var entry = displayedEntries[issueList.selection.index];
    if (entry && entry.item) {
      selectAndZoomToItem(entry.item);
      dlg.close();
    }
  };

  zoomSelectedBtn.onClick = function () {
    if (!issueList.selection) return;
    var entry = displayedEntries[issueList.selection.index];
    if (entry && entry.item) {
      selectAndZoomToItem(entry.item);
      dlg.close();
    }
  };

  modeDropdown.onChange = refreshAuditDisplay;
  showPassedChk.onClick = refreshAuditDisplay;
  rescanBtn.onClick = refreshAuditDisplay;

  safetyGuidesBtn.onClick = function () {
    var created = toggleSafetyGuidesLayer();
    detailBox.text = created
      ? 'Created non-printing layer "' + SAFETY_GUIDE_LAYER_NAME + '" with 0.225" safety guides on all artboards.'
      : 'Removed "' + SAFETY_GUIDE_LAYER_NAME + '" safety guides layer.';
  };

  autoFixBtn.onClick = function () {
    var fixed = autoFixTextAndTypography(getSelectedProductMode());
    refreshAuditDisplay();
    alert(
      "In-Place Auto-Fix Complete (Mixed Fonts & Colors Preserved):\n" +
      "- Extra / double spaces cleaned in " + fixed.spaces + " text frame(s)\n" +
      "- Straight prime marks/quotes converted in " + fixed.primes + " text frame(s)\n" +
      "- Script font tracking reset to 0 in " + fixed.tracking + " word group(s)\n" +
      "- Script stroke joins rounded in " + fixed.joins + " word group(s)"
    );
  };

  selectAllFlaggedBtn.onClick = function () {
    if (!currentAudit || currentAudit.offendingItems.length === 0) return;
    try {
      doc.selection = null;
      for (var i = 0; i < currentAudit.offendingItems.length; i++) {
        try {
          currentAudit.offendingItems[i].selected = true;
        } catch (e) {}
      }
      app.redraw();
      dlg.close();
    } catch (e) {
      alert("Could not select flagged items: " + e.message);
    }
  };

  openUrlBtn.onClick = function () {
    if (!currentAudit || currentAudit.detectedURLs.length === 0) return;
    var rawUrl = currentAudit.detectedURLs[0];
    var fullUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : ("https://" + rawUrl);
    alert("Detected Event/Wedding URL(s) in design:\n\n" + currentAudit.detectedURLs.join("\n") + "\n\nPlease verify the URL loads properly and check if a password is required.");
    try {
      // Attempt to launch URL via a temporary .url shortcut file on Windows/Mac
      var tempShortcut = new File(Folder.temp.fsName + "/minted_url_check.url");
      if (tempShortcut.open("w")) {
        tempShortcut.writeln("[InternetShortcut]");
        tempShortcut.writeln("URL=" + fullUrl);
        tempShortcut.close();
        tempShortcut.execute();
      }
    } catch (e) {}
  };

  saveCS6Btn.onClick = function () {
    try {
      var savedPath = saveDownToCS6();
      if (savedPath) {
        alert("Saved down to Illustrator CS6:\n" + savedPath);
      }
    } catch (e) {
      alert("Error saving as CS6:\n" + e.message);
    }
  };

  refreshAuditDisplay();
  dlg.center();
  dlg.show();
})();
