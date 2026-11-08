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

    var regex = /\b(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\b[\s,\.\-\u2014]*(?:the\s+)?(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.?\s+(\d{1,2})(?:st|nd|rd|th)?[\s,\.\-\u2014]+(\d{4})\b/ig;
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

  // Checks Proofing Guide rules from doc/proof_guide.md:
  // 1. No comma between Month (or Holiday) and Year (e.g., "August, 2026" -> "August 2026")
  // 2. No comma in inverted dates (e.g., "19 January, 2026" -> "19 January 2026")
  // 3. No trailing comma on line 1 of a 2-line address before City, ST ZIP
  // 4. "o'clock" only with exact hours (never "half past ... o'clock" or "thirty o'clock")
  // 5. "Half past" must not be hyphenated ("half-past" -> "half past")
  // 6. Company & Registry name formatting (Williams-Sonoma, Crate and Barrel, Bed Bath & Beyond, buybuyBaby)
  function checkProofGuideRules(text) {
    var findings = [];
    var m;

    // Rule 1: Month + comma + Year (when not preceded by a day number)
    var monthYearCommaRegex = /(?:^|[^\d\s]\s+)\b(January|February|March|April|May|June|July|August|September|October|November|December|Christmas|Easter|Thanksgiving|Hanukkah),\s+(\d{4})\b/ig;
    while ((m = monthYearCommaRegex.exec(text)) !== null) {
      findings.push({
        category: "Proof Guide / Date",
        message: 'No comma needed between month/holiday and year: "' + m[1] + ", " + m[2] + '" -> "' + m[1] + " " + m[2] + '"'
      });
    }

    // Rule 2: Inverted date with comma (e.g., "19 January, 2026" or "19, January 2026")
    var invertedDateCommaRegex = /\b(\d{1,2})(?:,\s*|\s+)(January|February|March|April|May|June|July|August|September|October|November|December),\s*(\d{4})\b/ig;
    while ((m = invertedDateCommaRegex.exec(text)) !== null) {
      findings.push({
        category: "Proof Guide / Date",
        message: 'No comma needed in inverted date: "' + m[0] + '" -> "' + m[1] + " " + m[2] + " " + m[3] + '"'
      });
    }

    // Rule 3: 2-line address with trailing comma at the end of the street line
    var twoLineAddrCommaRegex = /(\d+\s+[^\r\n,]+),\s*[\r\n]+\s*([A-Za-z\.\s]+,\s*[A-Z]{2}\s+\d{5})/g;
    while ((m = twoLineAddrCommaRegex.exec(text)) !== null) {
      findings.push({
        category: "Proof Guide / Address",
        message: '2-line address should not have a comma at the end of the street line: "' + trimStr(m[1]) + ',"'
      });
    }

    // Rule 4: "o'clock" used with "half past" or non-exact hour minutes
    if (/\bhalf[\s\-]+past\s+[a-z]+\s+o['\u2019]clock\b/i.test(text) ||
        /\b(?:fifteen|twenty|thirty|forty|forty[\s\-]?five|fifty)\s+o['\u2019]clock\b/i.test(text)) {
      findings.push({
        category: "Proof Guide / Time",
        message: '"o\'clock" should only be used with exact hours (never with "half past" or minutes).'
      });
    }

    // Rule 5: "half-past" with a hyphen
    if (/\bhalf-past\b/i.test(text)) {
      findings.push({
        category: "Proof Guide / Time",
        message: '"Half past" are separate words and should not have a hyphen ("half-past" -> "half past").'
      });
    }

    // Rule 6: Company & Registry spelling/formatting
    if (/\bWilliams\s+Sonoma\b/i.test(text)) {
      findings.push({
        category: "Proof Guide / Registry",
        message: 'Registry formatting: "Williams Sonoma" should be hyphenated as "Williams-Sonoma".'
      });
    }
    if (/\bCrate\s*&\s*Barrel\b/i.test(text)) {
      findings.push({
        category: "Proof Guide / Registry",
        message: 'Registry formatting: "Crate & Barrel" should be spelled out as "Crate and Barrel".'
      });
    }
    if (/\bBed\s+Bath\s+and\s+Beyond\b/i.test(text)) {
      findings.push({
        category: "Proof Guide / Registry",
        message: 'Registry formatting: "Bed Bath and Beyond" should use ampersand: "Bed Bath & Beyond".'
      });
    }
    if (/\bbuy\s+buy\s+baby\b/i.test(text)) {
      findings.push({
        category: "Proof Guide / Registry",
        message: 'Registry formatting: "buy buy baby" should be formatted as "buybuyBaby".'
      });
    }

    return findings;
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
    var hadProofGuideIssue = false;
    var spelledYearHyphenated = null; // true if "twenty-three", false if "twenty three"
    var spelledTimeHyphenated = null; // true if "five-thirty", false if "five thirty"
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

      // 2e. Zip Code, Website URL & Proofing Guide checks (doc/proof_guide.md)
      var zipIssues = checkZipAndPhoneIssues(raw);
      for (var z = 0; z < zipIssues.length; z++) {
        addEntry("WARN", "Text / Zip", zipIssues[z] + ' in "' + snippet + '"', tf);
      }
      var urls = extractWebsiteURLs(raw);
      for (var u = 0; u < urls.length; u++) {
        report.detectedURLs.push(urls[u]);
        addEntry("WARN", "Website URL", 'Verify URL works & check case/password: ' + urls[u], tf);
      }
      var pgIssues = checkProofGuideRules(raw);
      for (var pg = 0; pg < pgIssues.length; pg++) {
        hadProofGuideIssue = true;
        addEntry("WARN", pgIssues[pg].category, pgIssues[pg].message, tf);
      }

      // Check spelled-out year & time hyphenation consistency across document
      if (/\btwenty[\s\-]+(twenty|thirty)\s*-\s*(one|two|three|four|five|six|seven|eight|nine)\b/i.test(raw)) {
        spelledYearHyphenated = true;
      } else if (/\btwenty\s+(twenty|thirty)\s+(one|two|three|four|five|six|seven|eight|nine)\b/i.test(raw)) {
        if (spelledYearHyphenated === null) spelledYearHyphenated = false;
      }
      if (/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s*-\s*(fifteen|thirty|forty|forty-five)\b/i.test(raw)) {
        spelledTimeHyphenated = true;
      } else if (/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(fifteen|thirty|forty)\b/i.test(raw)) {
        if (spelledTimeHyphenated === null) spelledTimeHyphenated = false;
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
    if (spelledYearHyphenated !== null && spelledTimeHyphenated !== null && spelledYearHyphenated !== spelledTimeHyphenated) {
      addEntry("WARN", "Proof Guide / Hyphen", "Spelled-out Year and Time hyphenation are inconsistent (if hyphen is used on Year, Time must also be hyphenated).", null);
    } else if (!hadProofGuideIssue) {
      addEntry("PASS", "Proof Guide", "Dates, 2-line addresses, 'o'clock'/'half past', and registries follow Proofing Guide.", null);
    }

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

      if (doc.artboards.length > 1) {
        addEntry("WARN", "Product Limit", "Multiple artboards detected -- remember Back of Card printing is NOT allowed on any Letterpress card.", null);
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
  // UI DIALOG (Theme-Responsive to Illustrator Light / Medium / Dark UI)
  // --------------------------------------------------------------------------
  var ICON_PASS = "\u2714"; // ✔
  var ICON_FAIL = "\u2716"; // ✖
  var ICON_WARN = "\u26A0"; // ⚠
  var ICON_DOT  = "\u2022"; // •

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function setBgColor(ctrl, rgbArray) {
    try {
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

  var dlg = new Window("dialog", "Minted Checklist Preflight & Auto-Fixer");
  dlg.orientation = "column";
  dlg.alignChildren = ["fill", "top"];
  dlg.spacing = 12;
  dlg.margins = 18;

  // Detect Illustrator's active UI brightness theme from the native dialog background
  function detectThemePalette(win) {
    var base = [0.92, 0.92, 0.92];
    try {
      var c = win.graphics.backgroundColor.color;
      if (c && c.length >= 3) {
        base = [c[0], c[1], c[2]];
      }
    } catch (e) {}

    var lum = (base[0] * 0.299) + (base[1] * 0.587) + (base[2] * 0.114);
    var isDark = (lum < 0.5);

    // Offset helper so panels/cards stay harmonious with the exact Illustrator UI shade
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
        headerBg:   shiftBg(-0.05),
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
        headerBg:   shiftBg(0.05),
        cardBg:     shiftBg(0.05),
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

  var THEME = detectThemePalette(dlg);

  // ==========================================================================
  // 1. HEADER BANNER
  // ==========================================================================
  var headerBanner = dlg.add("panel", undefined, "");
  headerBanner.orientation = "row";
  headerBanner.alignChildren = ["fill", "center"];
  headerBanner.margins = [14, 10, 14, 10];
  headerBanner.spacing = 12;
  setBgColor(headerBanner, THEME.headerBg);

  var titleCol = headerBanner.add("group");
  titleCol.orientation = "column";
  titleCol.alignChildren = ["left", "center"];
  titleCol.spacing = 2;

  var appTitle = titleCol.add("statictext", undefined, "MINTED PREFLIGHT & AUTO-FIXER");
  setFont(appTitle, "BOLD", 14);
  setFgColor(appTitle, THEME.textMain);

  var docMetaStr =
    "Document: " + doc.name +
    "   |   Color Space: " + (doc.documentColorSpace === DocumentColorSpace.CMYK ? "CMYK" : "RGB") +
    "   |   Artboards: " + doc.artboards.length;
  var docSubtitle = titleCol.add("statictext", undefined, docMetaStr);
  setFont(docSubtitle, "REGULAR", 11);
  setFgColor(docSubtitle, THEME.textMuted);

  var headerRight = headerBanner.add("group");
  headerRight.orientation = "column";
  headerRight.alignment = ["right", "center"];
  headerRight.alignChildren = ["right", "center"];
  headerRight.spacing = 4;

  var readinessBadge = headerRight.add("statictext", undefined, "SCANNING...                     ");
  setFont(readinessBadge, "BOLD", 12);
  setFgColor(readinessBadge, THEME.textMain);

  var healthBar = headerRight.add("progressbar", [0, 0, 180, 8], 0, 100);

  // ==========================================================================
  // 2. KPI SCORECARDS ROW (Fails / Warnings / Passed / Fixable)
  // ==========================================================================
  var kpiRow = dlg.add("group");
  kpiRow.orientation = "row";
  kpiRow.alignChildren = ["fill", "fill"];
  kpiRow.spacing = 10;

  function createScoreCard(parent, labelText) {
    var card = parent.add("panel", undefined, "");
    card.orientation = "column";
    card.alignChildren = ["center", "center"];
    card.margins = [14, 8, 14, 8];
    card.spacing = 2;
    card.preferredSize = [180, 56];
    setBgColor(card, THEME.cardBg);

    var valTxt = card.add("statictext", undefined, "0     ");
    setFont(valTxt, "BOLD", 18);
    setFgColor(valTxt, THEME.textMain);

    var lblTxt = card.add("statictext", undefined, labelText);
    setFont(lblTxt, "BOLD", 10);
    setFgColor(lblTxt, THEME.textMuted);

    return { panel: card, value: valTxt, label: lblTxt };
  }

  var cardFail = createScoreCard(kpiRow, "CRITICAL FAILS");
  var cardWarn = createScoreCard(kpiRow, "WARNINGS / CHECK");
  var cardPass = createScoreCard(kpiRow, "PASSED CHECKS");
  var cardFix  = createScoreCard(kpiRow, "1-CLICK FIXABLE");

  // ==========================================================================
  // 3. WORKFLOW & FILTER TOOLBAR (Uses native panel surface so checkbox is crisp)
  // ==========================================================================
  var toolbarPanel = dlg.add("panel", undefined, "");
  toolbarPanel.orientation = "row";
  toolbarPanel.alignChildren = ["left", "center"];
  toolbarPanel.margins = [12, 8, 12, 8];
  toolbarPanel.spacing = 12;

  var modeLabel = toolbarPanel.add("statictext", undefined, "Product Mode:");
  setFont(modeLabel, "BOLD", 11);
  setFgColor(modeLabel, THEME.textMain);

  var modeDropdown = toolbarPanel.add("dropdownlist", undefined, [
    "Standard / General (DA & QC)",
    "Custom Foil Text (CFT)",
    "Standard Letterpress",
    "Photo Mount"
  ]);
  modeDropdown.preferredSize = [210, 26];

  var detectedMode = autoDetectProductMode();
  if (detectedMode === "Custom Foil Text") modeDropdown.selection = 1;
  else if (detectedMode === "Standard Letterpress") modeDropdown.selection = 2;
  else modeDropdown.selection = 0;

  var showPassedChk = toolbarPanel.add("checkbox", undefined, "Show Passed Checks");
  showPassedChk.value = true;

  var toolbarSpacer = toolbarPanel.add("group");
  toolbarSpacer.alignment = ["fill", "center"];

  var safetyGuidesBtn = toolbarPanel.add("button", undefined, 'Toggle 0.225" Safety Guides');
  var notesGuideBtn = toolbarPanel.add("button", undefined, "Notes & Limits Guide");
  var rescanBtn = toolbarPanel.add("button", undefined, "Re-Scan");

  // ==========================================================================
  // 4. INTERACTIVE MULTI-COLUMN FINDINGS TABLE (Sorted: FAIL -> WARN -> PASS)
  // ==========================================================================
  var tableGroup = dlg.add("group");
  tableGroup.orientation = "column";
  tableGroup.alignChildren = ["fill", "top"];
  tableGroup.spacing = 6;

  var issueList = tableGroup.add("listbox", [0, 0, 780, 275], [], {
    numberOfColumns: 4,
    showHeaders: true,
    columnTitles: [
      "Status",
      "Checklist Area",
      "Finding Details  (Double-click any flagged row to Zoom & Select)",
      "Artboard / Layer"
    ],
    columnWidths: [80, 125, 445, 115]
  });

  // ==========================================================================
  // 5. SELECTED FINDING INSPECTOR PANEL
  // ==========================================================================
  var inspectorPanel = dlg.add("panel", undefined, "Selected Finding Inspector");
  inspectorPanel.orientation = "row";
  inspectorPanel.alignChildren = ["fill", "center"];
  inspectorPanel.margins = [12, 12, 12, 10];
  inspectorPanel.spacing = 10;

  var detailBox = inspectorPanel.add(
    "edittext",
    [0, 0, 585, 44],
    "Click any row above to inspect full details, or double-click a flagged row to jump directly to that object on the artboard.",
    { multiline: true, readonly: true }
  );

  var inspectorBtnCol = inspectorPanel.add("group");
  inspectorBtnCol.orientation = "column";
  inspectorBtnCol.alignChildren = ["fill", "center"];
  inspectorBtnCol.spacing = 6;
  inspectorBtnCol.preferredSize = [165, 56];

  var zoomSelectedBtn = inspectorBtnCol.add("button", undefined, "Zoom & Select Item");
  var openUrlBtn = inspectorBtnCol.add("button", undefined, "Open Website URL");

  // ==========================================================================
  // 6. BOTTOM ACTION FOOTER (Auto-Fix + Select All + 1-Click CS6 Save)
  // ==========================================================================
  var footerGroup = dlg.add("group");
  footerGroup.orientation = "row";
  footerGroup.alignChildren = ["left", "center"];
  footerGroup.spacing = 10;

  var autoFixBtn = footerGroup.add("button", undefined, "Auto-Fix Text & Typography (0)");
  autoFixBtn.preferredSize = [235, 32];

  var selectAllFlaggedBtn = footerGroup.add("button", undefined, "Select All Flagged (0)");
  selectAllFlaggedBtn.preferredSize = [165, 32];

  var footerSpacer = footerGroup.add("group");
  footerSpacer.alignment = ["fill", "center"];

  var saveCS6Btn = footerGroup.add("button", undefined, "Save Down to CS6 (.ai)");
  saveCS6Btn.preferredSize = [185, 32];

  var closeBtn = footerGroup.add("button", undefined, "Close", { name: "ok" });
  closeBtn.preferredSize = [90, 32];

  // ==========================================================================
  // STATE & RENDER LOGIC
  // ==========================================================================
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

  function getStatusPriority(status) {
    if (status === "FAIL") return 1;
    if (status === "WARN") return 2;
    return 3;
  }

  function refreshAuditDisplay() {
    var mode = getSelectedProductMode();
    currentAudit = runChecklistAudit(mode);

    var totalFixable =
      currentAudit.fixableDoubleSpaces +
      currentAudit.fixablePrimeMarks +
      currentAudit.fixableScriptTracking +
      currentAudit.fixableScriptStrokeJoins;

    // Update KPI Scorecards with theme-aware colors
    cardFail.value.text = String(currentAudit.failCount);
    cardWarn.value.text = String(currentAudit.warnCount);
    cardPass.value.text = String(currentAudit.passCount);
    cardFix.value.text  = String(totalFixable);

    if (currentAudit.failCount > 0) {
      setFgColor(cardFail.value, THEME.failFg);
      setBgColor(cardFail.panel, THEME.failBg);
    } else {
      setFgColor(cardFail.value, THEME.passFg);
      setBgColor(cardFail.panel, THEME.cardBg);
    }

    if (currentAudit.warnCount > 0) {
      setFgColor(cardWarn.value, THEME.warnFg);
      setBgColor(cardWarn.panel, THEME.warnBg);
    } else {
      setFgColor(cardWarn.value, THEME.textMuted);
      setBgColor(cardWarn.panel, THEME.cardBg);
    }

    setFgColor(cardPass.value, THEME.passFg);
    setBgColor(cardPass.panel, currentAudit.failCount === 0 && currentAudit.warnCount === 0 ? THEME.passBg : THEME.cardBg);

    setFgColor(cardFix.value, totalFixable > 0 ? THEME.fixFg : THEME.textMuted);
    setBgColor(cardFix.panel, totalFixable > 0 ? THEME.fixBg : THEME.cardBg);

    // Update Readiness Header Badge & Health Bar
    var totalChecks = currentAudit.failCount + currentAudit.warnCount + currentAudit.passCount;
    var passRatio = totalChecks > 0 ? Math.round((currentAudit.passCount / totalChecks) * 100) : 100;
    healthBar.value = passRatio;

    if (currentAudit.failCount > 0) {
      readinessBadge.text = ICON_FAIL + " ACTION REQUIRED (" + currentAudit.failCount + " FAIL)";
      setFgColor(readinessBadge, THEME.failFg);
    } else if (currentAudit.warnCount > 0) {
      readinessBadge.text = ICON_WARN + " REVIEW WARNINGS (" + currentAudit.warnCount + ")";
      setFgColor(readinessBadge, THEME.warnFg);
    } else {
      readinessBadge.text = ICON_PASS + " ALL CHECKS PASSED";
      setFgColor(readinessBadge, THEME.passFg);
    }

    // Sort entries so FAIL is always at the top, then WARN, then PASS
    var sorted = currentAudit.entries.slice(0);
    sorted.sort(function (a, b) {
      return getStatusPriority(a.status) - getStatusPriority(b.status);
    });

    issueList.removeAll();
    displayedEntries = [];

    for (var i = 0; i < sorted.length; i++) {
      var entry = sorted[i];
      if (!showPassedChk.value && entry.status === "PASS") continue;

      var statusTag =
        entry.status === "FAIL" ? (ICON_FAIL + " FAIL") :
        (entry.status === "WARN" ? (ICON_WARN + " WARN") : (ICON_PASS + " PASS"));

      var row = issueList.add("item", statusTag);
      row.subItems[0].text = entry.category;
      row.subItems[1].text = entry.message;
      row.subItems[2].text = entry.location;
      displayedEntries.push(entry);
    }

    // Auto-select first row if an issue exists so the inspector is populated immediately
    if (displayedEntries.length > 0 && (displayedEntries[0].status === "FAIL" || displayedEntries[0].status === "WARN")) {
      issueList.selection = 0;
    } else {
      zoomSelectedBtn.enabled = false;
    }

    autoFixBtn.text = "Auto-Fix Text & Typography (" + totalFixable + ")";
    autoFixBtn.enabled = totalFixable > 0;

    selectAllFlaggedBtn.text = "Select All Flagged (" + currentAudit.offendingItems.length + ")";
    selectAllFlaggedBtn.enabled = currentAudit.offendingItems.length > 0;

    openUrlBtn.enabled = currentAudit.detectedURLs.length > 0;
    safetyGuidesBtn.text = hasSafetyGuidesLayer()
      ? 'Hide 0.225" Safety Guides'
      : 'Show 0.225" Safety Guides';
  }

  issueList.onChange = function () {
    if (!issueList.selection) {
      zoomSelectedBtn.enabled = false;
      return;
    }
    var idx = issueList.selection.index;
    var entry = displayedEntries[idx];
    if (!entry) return;
    detailBox.text =
      "[" + entry.status + "  " + ICON_DOT + "  " + entry.category + "  " + ICON_DOT + "  " + entry.location + "]\r\n" +
      entry.message +
      (entry.item ? "   (Double-click row or click 'Zoom & Select Item' to jump to this object)" : "");
    zoomSelectedBtn.enabled = (entry.item !== null);
  };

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

  // Companion Reference Dialog: Customer Notes (doc/note), Product Limits (doc/product_limit), Proofing Guide (doc/proof_guide.md)
  var PROOF_NOTES_LIBRARY = [
    {
      title: "1. General Response To Requests",
      body: "Hello [CUSTOMER FIRST NAME],\r\nThank you for your notes. I made the following changes:\r\n\r\n- A brief summary of request/DA change\r\n- A brief summary of request/DA change\r\n- A brief summary of request/DA change\r\n\r\nIf everything looks perfect, simply approve your proof for print. If you\u2019d like to make additional changes, I\u2019d be happy to help. Thank you for choosing Minted!"
    },
    {
      title: "2. General Note Without Design Requests",
      body: "Hello [CUSTOMER FIRST NAME],\r\nThank you for your order.\r\nIf everything looks perfect, simply approve your proof for print. If you\u2019d like to make additional changes, I\u2019d be happy to help. Thanks for choosing Minted!"
    },
    {
      title: "3. Reproof Note",
      body: "Hello [CUSTOMER FIRST NAME],\r\nI reviewed your notes and appreciate your feedback. I made the following changes:\r\n\u2022 A brief summary of request/DA change\r\n\u2022 A brief summary of request/DA change\r\n\u2022 A brief summary of request/DA change\r\nIf everything looks ready, please approve your design for print."
    },
    {
      title: "4. Foil Note",
      body: "The [ELEMENTS] will be pressed in [COLOR] foil as you requested. Keep in mind that this is just a preview and your final printed product will have real hand-pressed foil with a luxurious, shiny finish."
    },
    {
      title: "5. General Letterpress Note",
      body: "Best wishes on your upcoming wedding! Your requested colors will be produced with letterpress printing. Please note that your final printed product uses Pantone ink and may vary slightly from the colors seen on our website. If everything looks perfect, simply approve your proof for print. If you\u2019d like to make additional changes, I\u2019d be happy to help."
    },
    {
      title: "6. Concerned About Photo Quality (< 240 PPI)",
      body: "I noticed your image is [ISSUE / low resolution], which may not print well. If you\u2019d like to change the photo, you can upload a replacement photo by clicking \u201Cchange photo\u201D at the bottom of your proof."
    },
    {
      title: "7. Uploading A New Photo (Photo SKU)",
      body: "I noticed your interest in changing photos. You can upload a replacement photo by clicking \u201Cchange photo\u201D at the bottom of your proof. If you have any questions, please visit minted.com/help."
    },
    {
      title: "8. Uploading Photo, Logo, or Image on a Non-Photo SKU",
      body: "Hello [CUSTOMER FIRST NAME],\r\nI\u2019d be happy to include a [ITEM] in your design. Please send an email to help@minted.com, with a file (.jpg, .png, .gif) of at least 500 KB attached, using the subject line \u201CAdd a [ITEM] to My Design\u201D and your order number. Then, request a change to your proof and let us know how you would like your [ITEM] incorporated. If you have any questions, please visit minted.com/help."
    },
    {
      title: "9. RCP Design Changes",
      body: "For envelopes containing recipient address printing, we\u2019re unable to provide a proof, and the colors, fonts and design elements cannot be modified."
    },
    {
      title: "10. RAP And RCP Design Changes",
      body: "For envelopes containing both return and recipient address printing, we\u2019re unable to provide a proof, and the colors, fonts and design elements cannot be modified."
    },
    {
      title: "11. Modifying RCP Elements [Postcards]",
      body: "Thank you for your note about changing the [ELEMENT] of your recipient address printing. The colors, design elements, and fonts for recipient addressing cannot be modified on our postcards."
    },
    {
      title: "12. Validating QR Codes",
      body: "Concerning data privacy, we are unable to confirm or validate QR codes provided by customers. Please test your QR code as seen in your digital proof before approving your proof for print."
    },
    {
      title: "13. Multiple Options",
      body: "I have created multiple versions for your [INSERT ITEM HERE]. The major difference between the [INSERT NUMBER OF VERSIONS HERE] is [DESCRIBE DIFFERENCES HERE]. This option [DESCRIBE DETAILS HERE]."
    },
    {
      title: "14. RAP Preview Not Updating",
      body: "Thank you for updating your note.\r\nDue to a preview error, the preview of your return address isn\u2019t displaying properly. I made sure the return address and name on your envelopes read:\r\n[Enter correct name and address here]\r\nIf you have any questions, please get in touch with us at minted.com/help."
    },
    {
      title: "15. Adding Back Of Card Printing",
      body: "I noticed your interest in adding to the back of your card.\r\nI\u2019d be happy to make this customization for you. Our back-of-card printing comes to an additional fee of $[##] for the quantity of cards you\u2019ve purchased. [This fee includes your [##]% discount and any local taxes.]\r\nIf you\u2019d like to continue with back-of-card printing, please request a change and leave a note approving the fee. If you\u2019re happy with your card as-is and would no longer like printing on the back of your card, simply approve your design for print."
    },
    {
      title: "16. Missing Reply-By Date",
      body: "I noticed that you didn\u2019t have a chance to include a reply-by date on your card. If you\u2019d like to include one, please leave me a note with your preferred date."
    },
    {
      title: "17. Updating Multiple Addresses At Once",
      body: "You can add or edit your recipient address from within your address book at minted.com/addressbook/my-account. If you need to modify more than 10 entries, I recommend you upload a new spreadsheet of addresses. You\u2019re free to edit your addresses at any point of the proofing process, however, we cannot change any addresses after you\u2019ve approved your final item for print. If you have any questions, please visit minted.com/help."
    },
    {
      title: "18. Adding Liner After Order Placed",
      body: "I noticed your interest in adding a liner to your order. Please note that we're unable to add a liner after the order has been placed. However, you can place a separate order for your liner at https://www.minted.com/search?s=liner&feature=search&event=type&value=liner. You can reach us at minted.com/help to assist you with your order."
    },
    {
      title: "19. [REFERENCE] Product Limitations Summary",
      body: "=== APPLIES TO ALL CARDS ===\r\n\u2022 Cannot change card format/size or card shape\r\n\u2022 Cannot use design from a different community artist\r\n\u2022 Cannot add/remove backer printing without price adjustment (except Thank You cards)\r\n\u2022 No back-of-card printing on ANY Letterpress card\r\n\u2022 Foil color can only be changed on Round 1 (reach out to TL/SME if requested post-proof)\r\n\u2022 Cannot create QR code for non-Minted website\r\n\r\n=== LOGO & DISNEY & PYOD ===\r\n\u2022 Cannot remove or edit Minted logo on standard or All-In-One cards (Black/White only)\r\n\u2022 Disney: Never edit/move/resize/recolor Disney artwork; Disney logo color can only change for visibility\r\n\u2022 PYOD: No edits beyond exposure/saturation/tint; no conversion to CFT/Letterpress; remove artist name from Minted logo (except Wedding/Sub-Wedding)\r\n\r\n=== FOIL / AIO / POSTCARDS ===\r\n\u2022 Standard Foil Pressed: Cannot edit/remove/move/add foil elements, no foil on BOC, no multiple foil colors\r\n\u2022 All-In-One (AIO): Portrait only, available in Foil-Press (NOT CFT or Letterpress), RCP textbox cannot be moved or styled"
    },
    {
      title: "20. [REFERENCE] Proofing & Punctuation Guide",
      body: "=== DATES & TIMES ===\r\n\u2022 No comma between Month/Holiday and Year: 'August 2011', 'Christmas 2005'\r\n\u2022 Use comma after Day of Week: 'Wednesday, August 31, and...'\r\n\u2022 No comma in inverted dates: '19 January 1996'\r\n\u2022 'o\'clock' ONLY on exact hours ('five o\'clock'); never 'half past four o\'clock'\r\n\u2022 'Half past' has NO hyphen\r\n\u2022 Spelled-out Year & Time hyphens must be consistent ('five-thirty' + 'twenty twenty-three')\r\n\r\n=== ADDRESSES & REGISTRIES ===\r\n\u2022 1-Line Address: '12 Meadowbrook Ln., Phoenixville, PA 19460'\r\n\u2022 2-Line Address: NO comma at end of street line ('12 Meadowbrook Ln' / 'Phoenixville, PA 19460')\r\n\u2022 Registries: 'Babylist', 'buybuyBaby', 'Bed Bath & Beyond', 'Williams-Sonoma', 'Crate and Barrel'"
    }
  ];

  notesGuideBtn.onClick = function () {
    var refDlg = new Window("dialog", "Minted Proofing Notes, Product Limits & Guide");
    refDlg.orientation = "column";
    refDlg.alignChildren = ["fill", "top"];
    refDlg.spacing = 10;
    refDlg.margins = 16;

    var filterRow = refDlg.add("group");
    filterRow.orientation = "row";
    filterRow.alignChildren = ["left", "center"];
    filterRow.spacing = 8;

    filterRow.add("statictext", undefined, "Template / Guide:");
    var titles = [];
    for (var i = 0; i < PROOF_NOTES_LIBRARY.length; i++) {
      titles.push(PROOF_NOTES_LIBRARY[i].title);
    }
    var tplDropdown = filterRow.add("dropdownlist", undefined, titles);
    tplDropdown.preferredSize = [310, 26];

    filterRow.add("statictext", undefined, "Customer First Name:");
    var custNameInput = filterRow.add("edittext", [0, 0, 140, 24], "");

    var noteBox = refDlg.add("edittext", [0, 0, 680, 260], "", {
      multiline: true,
      scrolling: true
    });

    function updateNoteText() {
      var idx = tplDropdown.selection ? tplDropdown.selection.index : 0;
      var raw = PROOF_NOTES_LIBRARY[idx].body;
      var cName = trimStr(custNameInput.text);
      if (cName.length > 0) {
        raw = raw.replace(/\[(CUSTOMER )?FIRST NAME\]/ig, cName);
      }
      noteBox.text = raw;
      noteBox.active = true;
    }

    tplDropdown.selection = 0;
    tplDropdown.onChange = updateNoteText;
    custNameInput.onChanging = updateNoteText;
    updateNoteText();

    var refFooter = refDlg.add("group");
    refFooter.orientation = "row";
    refFooter.alignment = ["right", "center"];
    refFooter.add("statictext", undefined, "Tip: Press Ctrl+A then Ctrl+C in the text box above to copy.");
    refFooter.add("button", undefined, "Close", { name: "ok" });

    refDlg.center();
    refDlg.show();
  };

  safetyGuidesBtn.onClick = function () {
    var created = toggleSafetyGuidesLayer();
    safetyGuidesBtn.text = created
      ? 'Hide 0.225" Safety Guides'
      : 'Show 0.225" Safety Guides';
    detailBox.text = created
      ? ICON_PASS + ' Added non-printing layer "' + SAFETY_GUIDE_LAYER_NAME + '" with 0.225" safety guides on all artboards.'
      : ICON_PASS + ' Removed "' + SAFETY_GUIDE_LAYER_NAME + '" safety guides layer.';
  };

  autoFixBtn.onClick = function () {
    var fixed = autoFixTextAndTypography(getSelectedProductMode());
    refreshAuditDisplay();
    detailBox.text =
      ICON_PASS + " Auto-Fix Complete (Mixed Fonts & Colors Preserved): " +
      "Spaces cleaned in " + fixed.spaces + " frame(s)  |  " +
      "Primes/quotes fixed in " + fixed.primes + " frame(s)  |  " +
      "Script tracking reset in " + fixed.tracking + " group(s)  |  " +
      "Script stroke joins rounded in " + fixed.joins + " group(s).";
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
    detailBox.text = "Opening detected URL in browser: " + fullUrl + " (Verify it loads and check if a password is required).";
    try {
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
        safetyGuidesBtn.text = 'Show 0.225" Safety Guides';
        detailBox.text = ICON_PASS + " Saved down to Illustrator CS6 in file directory:\r\n" + savedPath;
        readinessBadge.text = ICON_PASS + " SAVED AS CS6 (.AI)";
        setFgColor(readinessBadge, THEME.passFg);
      }
    } catch (e) {
      alert("Error saving as CS6:\n" + e.message);
    }
  };

  refreshAuditDisplay();
  dlg.center();
  dlg.show();
})();
