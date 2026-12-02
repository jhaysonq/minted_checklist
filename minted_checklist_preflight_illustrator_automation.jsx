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
 *   6. Repeated Words & Common Stationery Typo Detection
 *   7. 1-Click Native Illustrator Spell Check Integration ("Check Spelling...")
 *   8. Overset / Cut-Off Area Text Detection
 *   9. Hyphenated / Broken Words Across Line Breaks
 *  10. Empty Textboxes Detection & 1-Click Removal
 *  11. Inconsistent Color in Fill & Stroke Detection (Text & Artwork Paths)
 *  12. No Spaces Texts & Concatenated Words (CamelCase, same-case joined words like "ourlives", missing spaces after punctuation)
 *  13. Zip Code (4-digit / missing leading 0), Phone Digits & Website URL Extractor
 *  14. Minimum Font Size Check (6pt standard / 7pt CFT)
 *  15. Script Font Tracking = 0 Check (Auto-fixable!)
 *  16. 0.225" Artboard Safety Margin Check + 1-Click Visual Safety Guides Toggle
 *  17. Near-Duplicate CMYK Color Consistency Check (FOC vs BOC color drift)
 *  18. Photo Effective Resolution (>= 240 PPI), Missing/Broken Links,
 *      True Black-and-White / Desaturated Photo & Out-of-Gamut Color Detection
 *  19. Custom Foil Text (CFT): id:foil_artwork visibility, live text check,
 *      rounded stroke joins on script fonts, and non-foil FOIL swatch misuse
 *  20. Standard Letterpress (Layers, Details & Color Management):
 *      - Pantone layer naming (no spaces, capital U) + 3 official exceptions:
 *        NeutralBlackU, WarmGray11U, and BlindDeboss (no "U")
 *      - Optional Shape (die-cut) layer allowed at the very top above Pantone layers
 *      - Maximum 3 Pantone spot colors per card; 1-color BlindDeboss QC customer alert
 *      - Unlocked visible "compound" path (no stroke) + locked hidden "editable" group
 *      - Overprint Fill & Overprint Stroke verification + 1-click Auto-Fix
 *      - Line thickness >= 0.75 pt check; Heavy ink coverage (> 0.5") check
 *      - Spot color validation (no CMYK/RGB process leftovers, no Bridge "UP" on LP,
 *        no tints/screens/opacities < 100%, single matching Pantone swatch per layer)
 *      - Letterpress font strokes (>= 0.1pt general, 0.3pt Burgues Script, 0.2pt Mrs. Eaves,
 *        0.1pt Engravers MT) & Knockout Type (+2pt minimum size + stroke)
 *  21. Photo Mount: Foil layer visibility & 0.225" photo safety guide helper
 *  22. Preflight Warning & Alert Override Checklist Dialog prior to CS6 Export
 *  23. Orphan Text Detection (single-word last lines in wrapped paragraphs & manual breaks)
 *  24. Illustrator CS6 (.ai v16) File Version Detection (reads /RoundtripVersion & %%Creator)
 *  25. Document File Size Limit Check (<= 300 MB)
 *  26. Minted Logo Visibility & 0.225" Safe Guide Verification (checks all layers incl. Layer 4/5)
 *  27. Light-Colored Elements Stroke Check (flags unstroked near-white/light elements that may print/knock out)
 *  28. Text Overlap & Touching Detection (text-to-text and text-to-artwork collisions)
 *
 * HOW TO USE IN ADOBE ILLUSTRATOR:
 *   1. Open your design file (.ai) in Illustrator.
 *   2. Go to File > Scripts > Other Script... (Ctrl+F12 / Cmd+F12) and select
 *      `minted_checklist_preflight_illustrator_automation.jsx`.
 *   3. Double-click any flagged row in the table (or click "Zoom & Highlight Text")
 *      to Select, Zoom, and Highlight the exact offending text right on the artboard!
 *   4. Click "Check Spelling..." to run Illustrator's native dictionary spell check.
 * ============================================================================
 */

#target illustrator
#targetengine "main"

(function () {
  if (app.documents.length === 0) {
    alert("Minted Checklist Preflight:\nPlease open an Illustrator (.ai) document first.");
    return;
  }

  // Close any previous floating Preflight palette so we never stack duplicate windows
  if ($.global.__MintedPreflightPalette) {
    try {
      $.global.__MintedPreflightPalette.close();
    } catch (e) {}
    $.global.__MintedPreflightPalette = null;
  }

  var doc = null;
  try {
    if (app.documents && app.documents.length > 0) {
      try {
        doc = app.activeDocument;
      } catch (eInitAct) {
        doc = app.documents[0];
      }
    }
  } catch (eInit) {}

  var SCRIPT_DIR = "";
  try {
    SCRIPT_DIR = File($.fileName).parent.fsName;
  } catch (e) {}

  function syncActiveDocument() {
    try {
      if (app.documents && app.documents.length > 0) {
        // Try getting app.activeDocument first
        try {
          doc = app.activeDocument;
          if (doc) return true;
        } catch (eActive) {
          // In Adobe Illustrator, app.activeDocument throws when a ScriptUI modeless
          // palette has focus, when returning from modal dialogs, or when in text selection mode.
          // 1. Check if the currently targeted doc is still open in app.documents:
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
          // 2. Fall back to the first open document:
          try {
            doc = app.documents[0];
            if (doc) {
              try { doc.activate(); } catch (eAct2) {}
              return true;
            }
          } catch (eDoc0) {}
        }
      }
    } catch (eDocs) {}

    // Fallback: Check if previously referenced document is still open & accessible
    if (doc) {
      try {
        var verifyName = doc.name;
        try { doc.activate(); } catch (eAct3) {}
        return true;
      } catch (eValid) {}
    }

    // Ultimate fallback: if app.documents has an open document, never drop to null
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

  // --------------------------------------------------------------------------
  // CONFIGURATION THRESHOLDS (matching web.html checklist rules)
  // --------------------------------------------------------------------------
  var SAFETY_MARGIN_INCHES = 0.225;
  var SAFETY_MARGIN_PTS = SAFETY_MARGIN_INCHES * 72; // 16.2 pt
  var MIN_FONT_SIZE_STD = 6.0;                      // Fallback minimum font size (pt)
  var MIN_FONT_SIZE_CFT = 7.0;                      // Fallback CFT minimum (+1 pt above standard)
  var MIN_WHITE_TEXT_STROKE = 0.1;                  // White text must have at least 0.1 pt stroke
  var MIN_LETTERPRESS_TEXT_STROKE = 0.1;            // Letterpress fonts require >= 0.1 pt stroke (or higher for thin/script fonts)
  var MIN_LETTERPRESS_LINE_PT = 0.75;               // Letterpress lines must be >= 0.75 pt so they don't wash off plates
  var MAX_LETTERPRESS_COLORS = 3;                   // Maximum 3 Pantone spot colors offered per Letterpress card
  var HEAVY_INK_COVERAGE_PTS = 0.5 * 72;            // > 0.5 inch (36 pt) solid ink coverage threshold
  var MIN_PHOTO_PPI = 240;                          // Minimum effective photo resolution
  var MAX_FILE_SIZE_MB = 300;                       // Maximum allowed .ai file size (MB)
  var MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
  var LIGHT_COLOR_LUMINANCE_THRESHOLD = 0.82;       // Light non-white colors (>= 82% luminance) needing stroke review
  var TEXT_OVERLAP_TOLERANCE_PTS = 0.5;             // Touch/overlap tolerance (pt) for text collision detection
  var SAFETY_GUIDE_LAYER_NAME = "_MINTED_SAFETY_GUIDES_0.225in";

  // Three official Minted Wedding Letterpress color layer name exceptions (doc/letterpress_file_setup_layers.md)
  var LETTERPRESS_LAYER_EXCEPTIONS = {
    "NeutralBlackU": true, // Neutral Black (also listed as "Soft Black" on Minted website)
    "WarmGray11U": true,   // Warm Gray (also listed as "Graphite")
    "BlindDeboss": true    // Blind Deboss (no "U" is included in this layer name!)
  };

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

  // --------------------------------------------------------------------------
  // OFFICIAL MINTED FONT MINIMUMS DATABASE (4,091 Fonts - Nov 2026 Sheet)
  // Format per entry: "Font Name|minSizePt|minStrokePt|<styleCode><specialOk><envOk>"
  // styleCode: s=sans serif, r=serif, c=script, h=hand drawn, m=multi style,
  //            d=decorative, n=condensed, b=slab serif, o=other
  // --------------------------------------------------------------------------
  var MINTED_FONT_DATA_CHUNKS = [
    "Aabak Italic Light|15|0|r11;Aabak Regular|15|0|r11;ABC Circle Monogram|0|0|o00;ABC Width Diamond|0|0|o00;Abel Regular|8|0|s11;Abigail|8|0.1|r11;Abigail Basic|8|0.1|r11;Abigail Script|8|0|c00;Abington Bold|8|0|d11;Abington Bold Italic|8|0|d11;Abington Outline|10|0|d10;Abington Regular|8|0|d11;Abington Shadow|10|0|d10;Aboreto|8|0|s11;Abraham Lincoln|12|0|n11;Abramo Script|19|0.1|m11;Abramo Serif|11|0.1|m11;Absolute Beauty Script|22|0.3|c11;Academy Engraved Std|8|0|d00;Acapulco Bold|10|0.1|s11;Acapulco Regular|10|0.1|s11;Acknowledgement|7|0|b11;Adagio Pro|16|0|c11;Adalberta Monoline Pro|17|0.1|c11;Adalberta Pro|18|0|c11;Adediala|25|0.1|c11;Adelia|10|0|h11;Adelicia Script Clean|15|0.1|c11;Adelicia Script Rough|15|0.1|c11;Adelicia Script Slant|15|0.1|c11;Adelicia Script Slant Rough|15|0.1|c11;Adhiyasa Italic|11|0|r11;Adhiyasa Regular|11|0|r11;Adine Kirnberg Script|18|0.1|c00;Adios Script Pro|18|0.1|c11;Adobe Caslon Pro Bold|9|0|r11;Adobe Caslon Pro Bold Italic|9|0|r11;Adobe Caslon Pro Regular|9|0|r11;Adobe Caslon Pro Regular Italic|9|0|r11;Adobe Caslon Pro Semibold|9|0|r11;Adobe Caslon Pro Semibold italic|9|0|r11;Adobe Garamond Pro Bold|9|0|r11;Adobe Garamond Pro Italic|9|0|r11;Adobe Garamond Pro Regular|9|0|r11;Adora Bouton|19|0.1|c10",
    "Adora Bouton Swashes 1|19|0.1|o00;Adora Bouton Swashes 2|19|0.1|o00;Adorable Margherita Script|27|0.1|c11;Adore Calligraphy|13|0.1|c11;Adore Story Outline|14|0|m10;Adore Story Sans Italic|9|0.2|m11;Adore Story Sans Regular|9|0.2|m11;Adore Story Signature|12|0|m11;Adorn Story Script|25|0|m11;Adorn Story Serif|10|0.1|m11;Adreena Lovely Script|10|0|c11;Adrift Bold|14|0|d11;Adrift Medium|14|0|d11;Adrift Regular|14|0.1|d11;Adrift Shortened|10|0|d11;Aerokids|12|0|c11;Aesthet Nova Regular|9|0|r11;Affair|19|0.1|c10;Afta Serif Italic|8|0|r11;Afta Serif Regular|8|0|r11;Afterglow|8|0|r11;Agatha Bergman Regular|24|0|h11;Agatha Bergman Three|24|0|h11;Agatha Bergman Two|24|0|h11;Agondav|13|0|d11;Aguero Serif Italic|12|0.1|n11;Aguero Serif Regular|12|0.1|n11;Aidan|20|0|c10;Aikenap Regular|9|0|r11;Aire Bold Italic Pro|9|0.1|r11;Aire Bold Pro|9|0.1|r11;Aire Light Std|9|0.3|r11;Aire Roman Italic Pro|9|0.2|r11;Aire Roman Pro|9|0.2|r11;Aisha Lovely|11|0|c11;Akaya Kanadaka|10|0|d11;Akrobat Regular|8|0|n11;Al Fresco|15|0.1|c11;Alana Pro|12|0.1|c11;Alathena Bold|13|0|s11;Albra Light|8|0|r11;Alchemist Serif|9|0|r11;Alegance|14|0|c11;Alegreya Black|8|0|r11;Alegreya Black Italic|8|0|r11",
    "Alegreya Bold|8|0|r11;Alegreya Bold Italic|8|0|r11;Alegreya Italic|8|0|r11;Alegreya Medium|8|0|r11;Alegreya Medium Italic|8|0|r11;Alegreya Regular|8|0|r11;Alesandra Regular|13|0.1|c11;Alessa Beilaire Deluxe|18|0|h11;Alessa Beilaire Deluxe Italic|18|0|h11;Alessa Beilaire Deluxe Mini|18|0|h11;Alessandra|17|0.1|c10;Alex Brush|14|0|c11;Alfino Script|8|0|c11;Alfons Script|18|0|c11;Aliens&Cows|15|0|n11;Alinnea|16|0|h11;Alivia Regular|14|0|c00;Allegia|11|0|c11;Allexis Normal|13|0|h11;Allexis Wide Normal|13|0|h10;Allura Regular|15|0|c11;Almara|20|0|c11;Almondita Signature Script|23|0|h11;Almyra Regular|11|0|c11;Alpas Italic|9|0.1|s11;Alpas Regular|9|0.1|s11;Alphabet Pony|16|0|c11;Alternate Gothic No1 D|11|0|n11;Always in My Heart|13|0|c11;Amalfi Coast|11|0|h10;Amalyara Script|16|0|c10;Amaryllis Regular|8|0|s11;Amatic Bold|12|0|h11;Amatic Regular|12|0.05|h11;Ambarella|12|0|c11;Amberlight|13|0.1|m11;Amberlight Two|14|0|m00;Amberline|14|0|c11;Amelia Bloomer|22|0|h11;Amelia Harper Script|19|0.1|m11;Amelia Harper Serif|12|0.1|m11;Amelia Script Fine|16|0.1|c11;Amelie Script|22|0|c11;America Calligraphy|19|0|c11;American Lemon Regular|14|0|m11",
    "American Lemon Sans|12|0|m11;American Scribe|16|0|c11;American Typewriter Light|8|0.1|b11;American Typewriter Light Condensed|10|0.1|b11;American Typewriter Medium|8|0|b11;Amiko Bold|8|0|s11;Amiko Regular|8|0|s11;Amiko SemiBold|8|0|s11;Amira Madison Script|15|0|c10;Amithen|12|0|c11;Amolina Boutique Sans|7|0.1|m00;Amolina Boutique Script|20|0.1|m10;Amoret Sans|6|0|s11;Amoret Script|23|0.1|m11;Amoret Script Alt|23|0.1|m11;Amorie Bold|17|0|h11;Amorie Medium|17|0|h11;Amsterdam Four|14|0|c11;Amsterdam Four Slant|14|0|c11;Amsterdam One|11|0|c11;Amsterdam One Slant|11|0|c11;Amsterdam Three|11|0|c11;Amsterdam Three Slant|11|0|c11;Amsterdam Two|12|0|c11;Amsterdam Two Slant|12|0|c11;Anaheim Gothic|7|0|s11;Anastasia Boutiques Italic|22|0.1|c11;Anastasia Boutiques Regular|22|0.1|c11;Anchor Jack|8|0|d11;Anders|7|0|d00;Andria|16|0.05|c11;Angelic Bonques Sans Italic|9|0.1|m11;Angelic Bonques Sans Regular|9|0.1|m11;Angelic Bonques Script|17|0|m11;Angelica Berkeley Script|15|0|c11;Angkest Regular|10|0|s11;Anisha|17|0|c11;Anjel Script Regular|17|0|h11;Anjel Script Swash Regular|0|0|o00;Anna Clara|10|0.1|c11;Annabelle|12|0|d11;Annelouise Charm Regular|15|0|h11;Annelouise Charm Rough Regular|15|0.1|h11;Annette Bradford|14|0|h11;Anonymous Pro Bold|9|0|s11",
    "Anonymous Pro Bold Italic|9|0|s11;Anonymous Pro Italic|9|0|s11;Anonymous Pro Regular|9|0|s11;Anter|13|0.2|c00;Anthanista 1|16|0|h11;Anthanista 2|16|0|h11;Antic Didone Regular|9|0|r11;Antiga|9|0.1|n11;Antigua Presidente|16|0|h11;Antihero Regular|9|0|h11;Antoinetta|15|0.1|c11;Anton Regular|9|0|s11;Antonio Bold|9|0|n11;Antonio Extra Light|8|0|s11;Antonio Light|9|0|n11;Antonio Medium|8|0|s11;Antonio Regular|9|0|n11;Antonio SemiBold|8|0|s11;Antonio Thin|8|0|s11;Antura Script|10|0.1|c11;Apercu Pro Bold|8|0|s11;Aphrodite Slim Pro|10|0|c11;Apothecary|9|0|d00;Apothecary Script|15|0|m11;Apothecary Typewriter|24|0|m00;Appareo Black|9|0|r11;Appareo Black Italic|9|0|r11;Aprila Black|9|0|d11;Aprila Bold|9|0|d11;Aprila Extra Bold|9|0|d11;Aprila Light|9|0|d11;Aprila Medium|9|0|d11;Aprila Regular|9|0|d11;Aprila Semi-Bold|9|0|d11;Aquifer|7|0|r11;Arabilla Signature|23|0.1|h11;Aracne Condensed Light|11|0.1|h11;Aracne Condensed Regular|11|0|h11;Aracne Regular|9|0|h11;Archive Antique Extended|6|0|b00;Archive Penman Script|11|0.1|c00;Archive Tilt|10|0|d00;Archivo Black|8|0|s11;Archivo Narrow Bold|8|0|n11;Archivo Narrow Bold Italic|8|0|n11",
    "Archivo Narrow Italic|9|0|n11;Archivo Narrow Regular|9|0|n11;Argon Regular|8|0|d00;Argue|9|0.1|s11;Argyle Socks Regular|9|0|d11;Argyle Socks Thick|9|0|d11;Argyle Socks Thin|9|0.1|d11;Ariel Script Bold|16|0|h11;Ariel Script Regular|16|0|h11;Ariel Script Wide|9|0|h10;Arima Bold|9|0|s11;Arima Extra Light|9|0|s11;Arima Light|9|0|s11;Arima Medium|9|0|s11;Arima Regular|9|0|s11;Arima SemiBold|9|0|s11;Arima Thin|9|0|s11;Aristelle Sans|10|0|h11;Armament|12|0|d11;Aromatic|16|0|c11;Arsenale White|15|0.1|c11;Artisa Regular|10|0|s11;Artistic Sigature|25|0|c11;AS Palmer Sans Aged|8|0|d11;ASAP Bold|8|0|s11;ASAP Bold Italic|8|0|s11;ASAP Light|8|0|s11;ASAP Light Italic|8|0|s11;ASAP Medium|8|0|s11;ASAP Medium Italic|8|0|s11;ASAP Regular|8|0|s11;ASAP Regular Italic|8|0|s11;ASAP Semibold|8|0|s11;ASAP Semibold Italic|8|0|s11;Asfire Bold|9|0.3|r11;Asfire Bold Condensed|11|0.3|r11;Asfire Condensed|11|0.2|r11;Asfire Regular|9|0.2|r11;Assistant Bold|8|0|s11;Assistant Extra Bold|8|0|s11;Assistant Regular|8|0|s11;Assistant SemiBold|8|0|s11;Asterism|15|0.1|c11;Asterism Clean|15|0.1|c11;Asterism Clean Bold|15|0|c11",
    "Asterism Clean Monoline|17|0.1|c11;Aston Script|10|0.1|c11;Asul Bold|8|0|s11;Asul Regular|9|0|s11;AT Glanela|9|0|d11;Atari Bold|7|0|r11;Atari Bold Grunge|7|0|r11;Atari Grunge|7|0|r11;Atari Inline|7|0|r11;Atari Inline Grunge|7|0|r11;Atari Regular|7|0|r11;ATC Rosemary|8|0|r11;Atelier Femme Italic|11|0|m11;Atelier Femme Script|17|0.1|m11;Atelier Femme Serif|11|0|m11;ATSackersSolidAntRoman|11|0|r00;Attila|25|0|h11;Attila Alt|25|0|h11;Attila Regular|25|0|h11;Audrey & Reynold|18|0.1|c11;August Script|15|0.1|c11;August Stories Script|27|0|m11;August Stories Serif|8|0|m11;Augustia|24|0|c11;Augusto Alt|26|0.1|h00;Augusto Regular|26|0.1|h00;Aurelly Signature|24|0|h11;Aurelly Signature Alt|24|0|h11;Aurelly Signature Slant|24|0|h11;Aurelly Signature Slant Alt|24|0|h11;Auriga|11|0|c11;Aurora Aged|9|0|c11;Aurora Regular|9|0|c11;Auroxa Italic|8|0|s11;Auroxa Regular|8|0|s11;Australia Regular|15|0.1|h00;Australia Script|19|0|h11;Auteur Script|9|0|c11;Authentic Signature|15|0|h11;Autumn Melody|26|0.1|c11;Autumn Sweater|10|0|h11;Avalanche|7|0|r11;Avallon All Caps|9|0|h11;Avallon Alternate|12|0|h11;Avant Garde Book|8|0|s11",
    "Avant Garde Demi|7|0|s11;Avant Garde Std Extra Light|8|0|s11;Avellino|8|0|s11;Avenir LT Std 35 Light|8|0|s11;Avenir LT Std 45 Book Oblique|7|0|s11;Avenir LT Std 55 Roman|7|0|s11;Avenir LT Std 65 Medium|7|0|s11;Avenir LT Std 95 Black|7|0|s11;Avenir Lt Std Black Oblique|7|0|s11;Avenir Next Condensed Italic|8|0|s11;Avenir Next LT Pro Bold|7|0|s11;Avenir Next LT Pro Condensed|8|0|s11;Avenir Next LT Pro Medium|7|0|s11;Avenir Next LT Pro Medium Condensed|8|0|s11;Avenir Next LT Pro Ultra Light|9|0.1|s11;Averia Libre Bold|8|0|r11;Averia Libre Bold Italic|8|0|r11;Averia Libre Italic|8|0|r11;Averia Libre Light|8|0|r11;Averia Libre Light Italic|8|0|r11;Averia Libre Regular|8|0|r11;Averia Serif Bold|8|0|r11;Averia Serif Bold Italic|8|0|r11;Averia Serif Italic|8|0|r11;Averia Serif Light|8|0|r11;Averia Serif Light Italic|8|0|r11;Averia Serif Regular|8|0|r11;Aviano Flare Regular|7|0|s11;Aviano Slab Bold|6|0|b11;Aviola Memories|20|0|h11;AW Conqueror Carved Regular|7|0|m11;AW Conqueror Didot Light|8|0.1|m11;AW Conqueror Inline Regular|7|0|m11;AW Conqueror Sans Light|8|0.1|m11;AW Conqueror Slab Light|6|0.1|m11;Awesome Lathusca Italic|11|0.1|d11;Awesome Lathusca Regular|11|0.1|d11;Azeret Mono Black|8|0|s11;Azeret Mono Black Italic|8|0|s11;Azeret Mono Bold|8|0|s11;Azeret Mono Bold Italic|8|0|s11;Azeret Mono ExtraBold|8|0|s11;Azeret Mono ExtraBold Italic|8|0|s11;Azeret Mono ExtraLight|8|0.1|s11;Azeret Mono ExtraLight Italic|8|0.1|s11",
    "Azeret Mono Italic|8|0|s11;Azeret Mono Light|8|0|s11;Azeret Mono Light Italic|8|0|s11;Azeret Mono Medium|8|0|s11;Azeret Mono Medium Italic|8|0|s11;Azeret Mono Regular|8|0|s11;Azeret Mono SemiBold|8|0|s11;Azeret Mono SemiBold Italic|8|0|s11;Azeret Mono Thin|8|0.1|s11;Azeret Mono Thin Italic|8|0.1|s11;Azkasia|12|0|c11;Bachelorette Bold|14|0|h11;Bachelorette Bold Italic|14|0|h11;Bachelorette Italic|14|0|h11;Bachelorette Regular|14|0|h11;Backlash|20|0.1|c11;Baekrajan|12|0|h11;Bagian Regular|9|0.1|d11;Bahiytsah Bold|21|0|c11;Bahiytsah Script Regular|21|0.1|c11;Bahiytsah Slant 1 Italic|21|0.1|c11;Bahiytsah Slant Italic|21|0|c11;Baker Jackson|18|0|c11;Balava|10|0.1|m11;Balava Script|30|0|m11;Ball Pen Regular|13|0|h11;Ballegra Outline|22|0|c10;Ballegra Solid|18|0|c11;Ballet|15|0.2|c11;Balloon Base|9|0|d11;Balloon Glare|9|0|d00;Balloon Regular|9|0|d11;Balzak|17|0|h10;Balzak Swashes|17|0|h00;Bambinio Regular|12|0|h11;Bambinio Semibold|12|0|h11;Bank Gothic Bold|7|0|s11;Bank Gothic Medium|7|0|s11;Barcelona Nights Script|27|0.1|h11;Barden|16|0|h11;Barethelly Signature|25|0|h11;Bargemo Regular|10|0.1|r11;Barlow Black|8|0|s11;Barlow Black Italic|8|0|s11;Barlow Bold|8|0|s11",
    "Barlow Bold Italic|8|0|s11;Barlow Condensed Bold|9|0|s11;Barlow Condensed Bold Italic|9|0|s11;Barlow Condensed Light|9|0|s11;Barlow Condensed Light Italic|9|0|s11;Barlow Condensed Medium|9|0|s11;Barlow Condensed Medium Italic|9|0|s11;Barlow Extra Light|8|0|s11;Barlow Extra Light Italic|8|0|s11;Barlow Italic|8|0|s11;Barlow Light|8|0|s11;Barlow Light Italic|8|0|s11;Barlow Medium|8|0|s11;Barlow Medium Italic|8|0|s11;Barlow Regular|8|0|s11;Barlow SemiBold|8|0|s11;Barlow SemiBold Italic|8|0|s11;Barlow Thin|8|0.1|s11;Barlow Thin Italic|8|0.1|s11;Baro Contour|9|0.1|m10;Baro Line Four|8|0|m10;Baro Line One|9|0.1|m11;Baro Line Three|8|0|m10;Baro Line Two|8|0|m10;Baro Plain|8|0|m11;Baro Strip|8|0|m10;Barracuda Bold|9|0|r11;Barracuda Regular|10|0|r11;Bartond Typeface Outline|13|0|d10;Bartond Typeface Regular|13|0|d11;Bartond Typeface Shadow|13|0|d10;Basgem Condensed|9|0|r11;Basgem Condensed Italic|9|0|r11;Basgem Italic|9|0|r11;Basgem Regular|9|0|r11;Basic Pixel Standard|8|0|d11;Baskerville Book BQ Italic|8|0|r11;Baskerville Book BQ Medium|8|0|r11;Baskerville Book BQ Medium Italic|8|0|r11;Baskerville Book BQ Regular|8|0|r11;Baskerville MT Bold|8|0|r11;Baskerville MT Semibold|8|0|r11;Baskerville MT Semibold Italic|8|0|r11;Baskerville Old Face|8|0.1|r11;Bastia Bold|8|0|r11",
    "Bathey|8|0|c11;Batrisyia Script|22|0.1|c11;Batrisyia Script Alt|22|0.1|c10;Bazar|7|0|d00;Beach Script Regular|15|0|c00;Beachwalk Italic|13|0.1|r11;Beachwalk Regular|13|0.1|r11;Beachwood|11|0|m11;Beachwood Sans|10|0|m11;Beautiful Bloom Alt Regular|16|0|h11;Beautiful Bloom Regular|16|0|h11;Beautiful Struggle All Caps|12|0|m11;Beautiful Struggle Script|16|0|m11;Beauty Magnolia|11|0|d11;Beauty of Dandelion|15|0.1|c10;Beautylove Script|11|0|c11;Bebas Neue Bold|9|0|n11;Bebas Neue Book|9|0|n11;Bebas Neue Light|9|0.1|n11;Bebas Neue Regular|9|0|n11;Bebas Neue Thin|9|0.1|n11;Beckan Oblique|10|0|d11;Beckan Regular|10|0|d11;Beguns|9|0|s11;Belflower Script Regular|20|0.1|c11;Belgiana Script Regular|15|0|c11;Belgiana Script Slant|15|0|c11;Belgiano Serif Regular|9|0|r11;Belinda|12|0|c11;Bell Gothic Light|8|0|s11;Bell MT Bold|8|0|r11;Bell MT Italic|8|0|r11;Bell MT Regular|8|0|r11;Bell MT Semibold|8|0|r11;Bell MT Semibold Italic|8|0|r11;Bella Notte Font|14|0|h11;Bellamona|18|0|h11;Belle Hamilton|9|0|c11;Bellefair Regular|9|0|r11;Belleza Regular|9|0|s11;Bellisia Bold|19|0|c10;Bellisia Bold Italic|19|0|c10;Bellisia Italic|19|0|c10;Bellisia Regular|19|0|c10;Bellissima Script Redux|16|0.1|c11",
    "Belluccia|15|0.1|c11;Belluccia Contextual|15|0.1|c11;Belluccia Pro|15|0.1|c11;Belluccia Stylistic Regular|15|0.1|c11;Belluccia Swashes|15|0.1|o11;Bellwethers Regular|17|0.1|c10;Belmont Bold|19|0|h11;Belmont Bold Italic|19|0|h11;Belmont Italic|19|0|h11;Belmont Regular|19|0|h11;Beloved Gray|18|0.35|c10;Beloved Sans|8|0.1|s11;Beloved Sans Bold|8|0|s11;Beloved Script|16|0.1|c11;Beloved Script Bold|16|0|c11;Belovedly Script|26|0|h11;Bembo Bold|9|0|r11;Bembo Bold Italic|9|0|r11;Bembo Italic|9|0|r11;Bembo Regular|9|0|r11;Bembo Std Semibold|9|0|r11;Bembo Std Semibold Italic|9|0|r11;Benedeta Scotty|24|0.2|c11;Bentang|15|0|h11;Bentham|8|0|r11;Bentosa Script|13|0|c11;Bentosa Script Line|13|0.1|c11;Bergamot Regular|7|0|h11;Berkeley Oldstyle Book|9|0|r11;Bernaillo|15|0|h11;Bernhard Modern Bold|9|0.1|r11;Bernhard Modern Roman|9|0|r11;Bernier Distressed|9|0|d11;Bernier Regular|9|0|d11;Bernier Shade|9|0|d11;Bernitha Regular|9|0.1|d11;Berry Butter Sans Regular|13|0|m11;Berry Butter Script Regular|18|0|m11;Berylium Bold|8|0|r11;Berylium Bold Italic|8|0|r11;Berylium Italic|8|0|r11;Berylium Regular|8|0|r11;Beth Ellen|9|0|h11;Better Grade|25|0|h11;Better Times Alt|16|0|h11",
    "Better Times Regular|16|0|h11;Better Together|9|0|c11;BetterFly 2 Alt|20|0|m11;BetterFly 2 Regular|20|0|m11;BetterFly 2 Serif|7|0|m11;Bettylavia Regular|16|0|c11;Biancha|18|0|c10;Bickham Script Pro Regular|17|0.1|c11;Big John Pro Bold|9|0|s00;Big John Pro Light|9|0.1|s00;Big John Pro Regular|9|0|s00;Bigstars Either|7|0|r11;Biko Black|8|0|s00;Biko Bold|8|0|s11;Biko Light|8|0|s00;Biko Regular|8|0|s11;Billa Mount|13|0.3|c11;Billy Ohio Regular|14|0|h11;Bimuns Sharmosiar|19|0|c11;BingoBongo|10|0|h11;BioRhyme Bold|8|0|b11;BioRhyme Expanded Bold|7|0|b11;BioRhyme Expanded Extra Bold|7|0|b11;BioRhyme Expanded Extra Light|7|0|b11;BioRhyme Expanded Light|7|0|b11;BioRhyme Expanded Regular|7|0|b11;BioRhyme Extra Bold|8|0|b11;BioRhyme Extra Light|8|0|b11;BioRhyme Light|8|0|b11;BioRhyme Regular|8|0|b11;Birch|12|0|n11;Bird and Thorn|18|0|h11;Bird Charms Sans|9|0|m11;Bird Charms Script|12|0|m11;Birdhouse|14|0|c11;Birmingham New Street|9|0|d11;Bisous Sans|9|0|s11;Bisous Solid|23|0|h11;Bitlamero Bold Script|21|0|h11;Bitlamero Script Regular|21|0|h11;Bitlamero Slant Bold Script|21|0|h11;Bitlamero Slant Script Italic|21|0|h11;Black Forest Sans Regular|15|0|m11;Black Forest Script Regular|8|0|c11;Black Jack|10|0|c00",
    "Black Mango Black|8|0|s11;Black Mango Bold|8|0|s11;Black Mango Extra Bold|8|0|s11;Black Mango Extra Light|8|0.1|s11;Black Mango Light|8|0.1|s11;Black Mango Medium|8|0.1|s11;Black Mango Regular|8|0.1|s11;Black Mango Semi Bold|8|0|s11;Black Mango Thin|8|0.1|s11;Black Signature|14|0|h11;Blackberry Macarons Display|8|0|m11;Blackberry Macarons Sans|16|0|m11;Blackberry Macarons Script|17|0|m11;Blammix Regular|8|0|r11;Bliss Script Stylist 1 Bold|15|0|h11;Bliss Script Stylist 1 Regular|15|0|h11;Bliss Script Stylist 2 Bold|15|0|h11;Bliss Script Stylist 2 Regular|15|0|h11;Blockhead Unplugged|9|0|h11;Blondie Script|21|0.1|h11;Blooming Elegant|20|0|m11;Blooming Elegant Hand|13|0|m00;Blooming Elegant Monoline|20|0|m11;Blooming Elegant Monoline Bold|20|0|m11;Blooming Elegant Sans|10|0|m11;Blooming Elegant Sans Bold|10|0|m11;Blosta Regular|12|0.3|m11;Blosta Script|15|0.1|m10;Bluberry Grunge|8|0|h11;Bluberry Italic|8|0|h11;Bluberry Normal|8|0|h11;Bluberry Outline|8|0|h11;Bluberry Shadow|8|0|h11;Blueshift|14|0|m11;Blueshift Stick|12|0|m11;Blush|17|0.1|c10;BN Cringe Sans Black|8|0|s11;BN Cringe Sans Bold|8|0|s11;BN Cringe Sans Light|8|0.1|s11;BN Cringe Sans Medium|8|0|s11;BN Cringe Sans Regular|8|0|s11;BN Cringe Serif Black|9|0|r11;BN Cringe Serif Bold|9|0|r11;BN Cringe Serif Light|9|0|r11;BN Cringe Serif Medium|9|0|r11",
    "BN Cringe Serif Regular|9|0|r11;Bodega Script|20|0.3|c11;Bodoni Berthold BQ SC|9|0|r11;Bodoni Bold|9|0|r11;Bodoni Condensed|11|0|n11;Bodoni Egyptian Pro Black|8|0|b11;Bodoni Egyptian Pro Bold|8|0|b11;Bodoni Egyptian Pro Bold Italic|8|0|b11;Bodoni Egyptian Pro Extra Bold|8|0|b11;Bodoni Egyptian Pro Extra Bold Italic|8|0|b11;Bodoni Egyptian Pro Extra Light|20|0.1|b11;Bodoni Egyptian Pro Extra Light Italic|20|0.1|b11;Bodoni Egyptian Pro Light|8|0.1|b11;Bodoni Egyptian Pro Light Italic|8|0.1|b11;Bodoni Egyptian Pro Medium|8|0|b11;Bodoni Egyptian Pro Medium Italic|8|0|b11;Bodoni Egyptian Pro Regular|8|0|b11;Bodoni Egyptian Pro Regular Italic|8|0|b11;Bodoni Egyptian Pro Thin|20|0.1|b11;Bodoni Italic|9|0|r11;Bodoni LT Poster|8|0|r11;Bodoni LT Poster Compressed|8|0|r11;Bodoni Regular|9|0|r11;Bodoni Sans Bold|9|0|s11;Bodoni Sans Regular|9|0|s11;Bodoni Sans Text Regular|9|0|s11;Bodoni Serial Light|9|0|r11;Boheme Floral|22|0.1|c11;Bohemy Sans Serif|8|0|m11;Bohemy Script|25|0|m11;Bois de Jasmin Sans|11|0|m00;Bois de Jasmin Script|13|0|m11;Boisterous Signature Script|16|0|h11;Boketto Bold|10|0|r11;Boketto Italic Bold|10|0|r11;Bollent|11|0|r11;Bombshell Pro|11|0.1|c11;Bon Foyage|11|0|r11;Bongiorno|12|0|h11;Bonthing Bonthing|7|0.1|c11;Bonveno CF Light|6|0|s11;Boogaloo Regular|10|0|s11;Bookeyed Jack|12|0.1|h11;Bookman Old Style Bold|8|0|r11;Bookman Old Style Regular|8|0|r11",
    "Bordeaux|24|0|h11;Borest|9|0|s11;Bosca Bold|8|0|r11;Bosca Light|8|0|r11;Bosca Medium|8|0|r11;Bosca Regular|8|0|r11;Botanica|12|0|h11;Botdoh Regular|10|0.1|c11;Bottega Alternates One|11|0|h11;Bottega Alternates Two|11|0|h11;Bottega Regular|11|0|h11;Bougenville Script|11|0|c11;Bougenville Script Regular|30|0|h10;Boulders Beach Script|26|0.1|m11;Boulders Beach Serif|8|0|m11;Bourdeilles France Script|13|0|h11;Bourton Base|7|0|s11;Bourton Hand Base|7|0|s11;Boutinela Script|14|0|c10;Boutique Display Caps|9|0|d00;Boutique Script|16|0|h11;Braisetto Light|18|0|c11;Branch|13|0|r11;Brand|8|0|r11;Brandon Grotesque Black|9|0|s11;Brandon Grotesque Black Italic|9|0|s11;Brandon Grotesque Bold|9|0|s11;Brandon Grotesque Bold Italic|9|0|s11;Brandon Grotesque Light|9|0.1|s11;Brandon Grotesque Light Italic|9|0.1|s11;Brandon Grotesque Medium|9|0|s11;Brandon Grotesque Medium Italic|9|0|s11;Brandon Grotesque Regular|9|0|s11;Brandon Grotesque Regular Italic|9|0|s11;Brandon Grotesque Thin|9|0.1|s11;Brandon Grotesque Thin Italic|9|0.1|s11;Brandon Smith Alt|10|0|c11;Brandon Smith Regular|10|0|c11;Brandon Smith SS01|10|0|c10;Brandon Smith SS02|10|0|c10;Brandon Smith SS03|10|0|c10;Brandon Smith Stamp|10|0|c10;Brandon Smith Stamp Alt|10|0|c10;Brandon Smith Stamp SS01|10|0|c10;Braveblood|11|0|h00",
    "Braveheart|16|0|c11;Bravelove|16|0|h00;Breathe Poetry|12|0.1|c11;Breathe Pro|13|0.1|d11;Breathing Regular|10|0|h11;Breathing Solid Regular|20|0|h11;Breathing Swash|10|0|h10;Bree Serif Regular|9|0|b11;Breul Grotesk A Black Italic|9|0|s11;Breul Grotesk A Bold|9|0|s11;Breul Grotesk A Light|9|0|s11;Breul Grotesk A Regular|9|0|s11;Brian Strait|9|0|c10;Brice Bold Semi Condensed|8|0|s11;Brice Extra Light Condensed|11|0|s11;Briel Gregoria|21|0.1|c10;Brightera Himalaye Italic|17|0.1|c11;Brightera Himalaye Regular|17|0.1|c11;Brigitte Extra|19|0.1|o00;Brigitte Script|19|0.1|c11;Brilliant Grunge Bold|9|0|s11;Brilliant Grunge Bold Italic|9|0|s11;Brilliant Grunge Italic|9|0|s11;Brilliant Grunge Regular|9|0|s11;Brilliant Signature 1 Regular|17|0|c00;Brilliant Signature 1 Slant|17|0|c00;Brilliant Signature 2 Regular|17|0|c00;Brilliant Signature 2 Slant|17|0|c00;Brilliant Signature 3 Regular|17|0|c00;Brilliant Signature 3 Slant|17|0|c00;Brioche Bold|22|0|h11;Brioche Italic|22|0.1|h11;Brioche Outline|26|0|h10;Brioche Regular|22|0.1|h11;Brisca Regular|9|0.1|s11;Briston Regular|10|0|r11;Britany|18|0|c10;British Poems Regular|14|0|c11;British Poems Rough|14|0|c11;Brittany Signature|13|0|h11;Brittish Shorthair Script|16|0.2|h11;Brizel|11|0|h11;Bromello|12|0|c11;Bromello Italic|12|0|c11;Bronx Inline|18|0|d10",
    "Bronx Inline Outline|18|0|d10;Bronx Outline|11|0|d10;Bronx Regular|8|0|d11;Bronx Two Lines|18|0|d10;Bronx Two Lines Outline|18|0|d10;Brooke Black|10|0|r11;Brooke Bold|10|0.1|r11;Brooke Regular|10|0.2|r11;Brostars Regular|22|0|m11;Brostars Sans Regular|13|0|m11;Broted Young Plant Black|9|0.1|m11;Broted Young Plant Bold|9|0.1|m11;Broted Young Plant Demi Bold|9|0.1|m11;Broted Young Plant Extra Bold|9|0.1|m11;Broted Young Plant Extra Light|9|0.1|m11;Broted Young Plant Heavy|9|0.1|m11;Broted Young Plant Light|9|0.1|m11;Broted Young Plant Medium|9|0.1|m11;Broted Young Plant Normal|9|0.1|m11;Broted Young Plant Regular|9|0.1|m11;Broted Young Plant Script|9|0.1|m11;Broted Young Plant Semi Bold|9|0.1|m11;Broted Young Plant Thin|9|0.1|m11;Broted Young Plant Ultra Bold|9|0.1|m11;Broted Young Plant Ultra Light|9|0.1|m11;Brothers Regular|8|0|d11;Brothers Regular Alternates Medium|8|0|d11;Brothers Word Logos|8|0|o00;Brown Now One|15|0|h11;Brown Now One Italic|15|0|h11;Brown Now Two|15|0|h11;Brown Now Two Italic|15|0|h11;Brown Sugar|9|0.1|d11;Brunella Script|16|0.1|c11;Brunella Script Style|16|0.1|c11;Brush Pen Regular|11|0|h00;Budhayanti Regular|10|0|m11;Budhayanti Script Regular|10|0|m11;Buffalo Grunge|9|0|d11;Buffalo Inline|9|0|d11;Buffalo Inline 2|9|0|d11;Buffalo Inline 2 Grunge|9|0|d11;Buffalo Inline Grunge|9|0|d11;Buffalo Regular|9|0|d11;Bulgattie|18|0.1|c00",
    "Bulmer MT Pro Regular|9|0|r11;Bumble 3D|10|0|d10;Bumble Regular|10|0|d11;Bungee Inline|7|0|s11;Bungee Regular|7|0|s11;Buongiorno Rastellino|32|0|c10;Burford Base|10|0|d11;Burford Extrude C|10|0|d11;Burford Rustic Line Bold|11|0|s11;Burgues Script|13|0.1|c11;Business Penmanship|11|0.3|c11;Bustra Script Pro Black|13|0.1|c11;Bustra Script Pro Bold|13|0.1|c11;Bustra Script Pro Extra Bold|13|0.1|c11;Bustra Script Pro Extra Light|13|0.1|c11;Bustra Script Pro Light|13|0.1|c11;Bustra Script Pro Medium|13|0.1|c11;Bustra Script Pro Regular|13|0.1|c11;Bustra Script Pro SemiBold|13|0.1|c11;Bustra Script Pro Thin|13|0.1|c11;Butler|8|0.1|r11;Butler Black|8|0|r11;Butler Bold|8|0|r11;Butler Extra Bold|8|0|r11;Butler Light|8|0.1|r11;Butler Medium|8|0|r11;Butler Stencil|8|0.1|r11;Butler Stencil Black|8|0|r11;Butler Stencil Bold|8|0|r11;Butler Stencil Extra Bold|8|0|r11;Butler Stencil Light|8|0.1|r11;Butler Stencil Medium|8|0|r11;Butler Stencil Ultra Light|9|0|r11;Butler Ultra Light|9|0|r11;Buttermilk|13|0.1|c00;BW Vivant Light|8|0|s11;BW Vivant Skinny|8|0.1|s11;Bware Regular|17|0|c11;Bware Two|18|0|c11;C and B Handwriting|12|0|h00;Cabin Sketch Bold|8|0|d10;Cabin Sketch Regular|8|0|d10;Caferus Basic|15|0|m11;Caferus Inline Ornament|0|0|m00;Caferus Normal|16|0|m11",
    "Caferus Regular|17|0|m11;Caferus Shadow|17|0|m00;Caferus Slim Regular|17|0|m11;Cagliari Bold|7|0|r11;Calder Script|14|0|h11;Calderock Edge|8|0|s11;Calderock Edge Slant|8|0|s11;Calderock Inky|8|0|s11;Calderock Inky Slant|8|0|s11;Calderock Outline|8|0|s10;Calderock Outline Slant|8|0|s10;Calderock Regular|8|0|s11;Calderock Rounded|8|0|s11;Calderock Rounded Slant|8|0|s11;Caleb|6|0|h00;Caledo Bold|11|0|n11;Caledo Light|12|0|n11;Calgary|7|0.1|r11;Calisto|8|0|r11;Calisto MT Std Italic|8|0|r11;Callheart|17|0|h11;Calton Elegance Sans Italic|8|0|m11;Calton Elegance Sans Regular|8|0|m11;Calton Elegance Script|14|0|m11;Cambay Bold|7|0|s11;Cambay Bold Italic|7|0|s11;Cambay Italic|7|0|s11;Cambay Regular|7|0|s11;Camila Bold|8|0|r11;Camila Light|9|0|r11;Camila Medium|9|0|r11;Camila Medium Italic|9|0|r11;Camila Regular|9|0.1|r11;Camila Regular Italic|9|0.1|r11;Camp Press|8|0|s00;Camper Quotes|15|0|h11;Campground|15|0|c11;Canora Frente|17|0.1|c11;Canter Bold|12|0|n00;Canter Bold 3D|12|0|n00;Canter Bold Shadow|12|0|n00;Canter Bold Stripes|12|0|n00;Canter Light|12|0|n00;Canter Outline|38|0|n00;Cantoni Pro|17|0.1|c11",
    "Canvas Basic|6|0|m11;Canvas Curly Sans Combined|8|0|m11;Canvas Inline Heavy|11|0|m11;Canvas Inline Regular|10|0|m11;Canvas Text Sans|8|0|m11;Caprasimo Regular|9|0|d11;Captain Comic Bold|8|0|h11;Captain Comic Bold Italic|8|0|h11;Captain Comic Italic|8|0|h11;Captain Comic Regular|8|0|h11;Caramel Sauce Regular|11|0|h11;Caramello|15|0|c11;Cardo Bold|8|0|r11;Cardo Italic|8|0|r11;Cardo Regular|8|0|r11;Carena Serif|7|0|r11;Carley Regular|11|0|h11;Carneys Gallery Regular|8|0|m11;Carneys Gallery Script Regular|9|0.1|m10;Carola|11|0.1|r11;Carphe|10|0|m11;Carphe Script|17|0.1|m11;Carrig Basic Italic|7|0|r11;Carrig Basic Regular|7|0|r11;Carson Sans|8|0|m11;Carson Script|26|0|m11;Cascadia Mono Bold|8|0|s11;Cascadia Mono Bold Italic|8|0|s11;Cascadia Mono Extra Light|8|0.1|s11;Cascadia Mono Extra Light Italic|8|0.1|s11;Cascadia Mono Italic|8|0|s11;Cascadia Mono Light|8|0.1|s11;Cascadia Mono Light Italic|8|0.1|s11;Cascadia Mono Medium|8|0|s11;Cascadia Mono Medium Italic|8|0|s11;Cascadia Mono Regular|8|0|s11;Cascadia Mono SemiBold|8|0|s11;Cascadia Mono SemiBold Italic|8|0|s11;Caseopia Regular|10|0.1|r11;Caslon 540 BT Italic|9|0|r11;Caslon Graphique EF|8|0|r11;Caslon Twelve SC|9|0|r11;Cassiopeia Regular|11|0|r11;Castand|9|0|s11;Casual Line Script|16|0.1|c11",
    "Catalina Typewriter Bold|8|0|b11;Catalina Typewriter Bold Italic|8|0|b11;Catalogue Regular|13|0|d11;Catandra Brush Script|16|0|c11;Catavalo Bold|9|0|s11;Catavalo Light|9|0.1|s11;Catavalo Medium|9|0|s11;Catavalo Regular|9|0|s11;Catavalo SemiBold|9|0|s11;Catavalo Thin|9|0.1|s11;Catherine|10|0|c11;Cathiy Betiey|20|0|c10;Catties|14|0.1|c00;Catties Alternate|14|0.1|c00;Catties Swash|14|0.1|c00;Caveat Bold|11|0|h11;Caveat Brush Regular|10|0|h11;Caveat Medium|11|0|h11;Caveat Regular|11|0|h11;Caveat SemiBold|11|0|h11;Caviar Clean|16|0|c11;Caviar Dreams Bold|8|0|s11;Caviar Dreams Bold Italic|8|0|s11;Caviar Dreams Italic|8|0|s11;Caviar Dreams Reguar|8|0|s11;Caviar Regular|16|0|c11;Cavorting|10|0|h11;CCS Belvare Bold|11|0|r11;CCS Belvare Light|11|0|r11;CCS Belvare Regular|11|0|r11;Cecily|18|0.1|c11;Cedarville Cursive Regular|12|0|h11;Cenios Italic|8|0|s11;Cenios Regular|8|0|s11;Center Circle Monogram|20|0|d00;Century Gothic Bold|7|0|s11;Century Gothic Bold Italic|7|0|s11;Century Gothic Italic|7|0|s11;Century Gothic Regular|7|0|s11;Century Oldstyle BT Roman|8|0|r10;Century Schoolbook Bold|8|0|r11;Century Schoolbook Bold Italic|8|0|r11;Century Schoolbook Italic|8|0|r11;Century Schoolbook Regular|8|0|r11;Chalky Letters Label Regular|9|0|d11",
    "Challista Sans Regular|10|0|m11;Challista Sans Slant Regular|11|0|m11;Challista Script Regular|15|0|m11;Challista Slant Regular|15|0|m11;Chango|8|0|s11;Chantal Medium|8|0|h11;Chaparral Pro Bold|9|0|r11;Chaparral Pro Italic|9|0|r11;Chaparral Pro Regular|9|0|r11;Charcuterie Block|8|0|m11;Charcuterie Contrast|9|0|m11;Charcuterie Cursive|11|0|m11;Charcuterie Engraved|12|0|m11;Charcuterie Filigree|15|0|m11;Charcuterie Flared|10|0|m11;Charcuterie Flared Bold|10|0|m11;Charcuterie Serif|9|0|m11;Chardonnay Script|18|0.2|c11;Charleston Regular|9|0|m11;Charleston Script|15|0|m11;Charley And Beau|9|0|h00;Charlotte Calligraphy Regular|13|0.1|c11;Charlotte Calligraphy Slant|13|0.1|c11;Charlotte Line Regular|11|0.1|m11;Charlotte Sans Regular|11|0|m11;Charlotte Signature 2|16|0.1|m11;Charlotte Signature Regular|16|0.1|m11;Charm Bold|10|0|d11;Charm Flora Bold|16|0|d10;Charm Flora Outlined|27|0|d10;Charm Flora Regular|16|0|d10;Charm Flora Rounded|16|0|d10;Charm Flora Thin|16|0.1|d10;Charm Regular|10|0|d11;Charming Lines Regular|10|0|m11;Charming Lines Script|14|0|m11;Chasing Embers One|16|0|c11;Chasing Embers Two|16|0|c11;Chellaras Script|25|0.1|c11;Chelsea Market Regular|8|0|h11;Chelvin Serif Regular|10|0|r11;Cherry Cordial|14|0|c11;Cherry Cordial Alternates|14|0|c00;Chevalier Stripes SmallCaps|8|0|d11;Chica Maravilla|22|0.1|c10",
    "Chinchilla|11|0|h11;Chloe|9|0|s11;Chopin Script|13|0.1|c11;Christmas Card|10|0|d00;Christmas Decor|15|0.1|h11;Chunk Five Roman|8|0|b11;CINCIN Regular|15|0|h11;Cindelia|15|0.1|c00;Cindelia Alternates|15|0.1|c00;Cindelia Swash|15|0.1|c00;Cinnamon Sugar|17|0|c11;Cintha|15|0.1|c10;Cintha Alt|15|0.1|c00;Cintha Swashes 1|15|0.1|c00;Cintha Swashes 2|15|0.1|c00;Cintya Script|12|0|c11;Cinzel Decorative Black|7|0|d11;Cinzel Decorative Bold|8|0|d11;Cinzel Decorative Regular|8|0|d11;Citizen Bold|8|0|s11;City Streetwear Regular|16|0|h11;Clarendon Bold|8|0|r11;Clarendon Light|8|0|r11;Clarendon Roman|8|0|r11;Classical Authentic|9|0|r11;Classical Authentic Alternate|0|0|r00;Classical Calligraphy|16|0.1|c10;Classy Alternate|25|0.1|h11;Classy Regular|25|0.1|h11;Clathyn Keith Signature|10|0|h11;Cloak|8|0.1|d11;Cloister Black|12|0|d11;Cloister Initials|35|0|d00;Coastine Regular|10|0|s11;Coastine Slant|10|0|s11;Coax Regular|8|0|s11;Cochin LT Italic|9|0|r11;Cochin LT Regular|9|0|r11;Cochocib Script Latin Pro|19|0|c11;Coconat Bold Extended|7|0|s11;Coconat Regular|8|0|s11;Coffee Service Regular|10|0|c11;Colette|13|0|h11;Collection|18|0|c11;College Bold|8|0|d00",
    "College Regular|8|0|d00;College Semi-Condensed|9|0|d00;Colomby|22|0.1|c11;Comfortaa Bold|8|0|s11;Comfortaa Regular|8|0|s11;Comfortaa Thin|8|0.1|s11;Compendium|12|0.2|c11;Contender|9|0|s11;Contender Slant|9|0|s11;Contenu Book|9|0|r11;Contenu Book Italic|9|0|r11;Cooper Black|8|0|d11;Cooper Black Italic|8|0|d11;Cooper Hewitt Book|8|0|s11;Cooper Hewitt Book Italic|8|0|s11;Cooper Hewitt Thin|8|0.1|s11;Cooper Hewitt Thin Italic|8|0.1|s11;Cooper Medium Italic|8|0|d11;Copperplate Bold|8|0|r11;Copperplate Light|9|0|r11;Copperplate SHOP|7|0|r11;Coquette Light|10|0.1|d11;Coquette Regular|10|0|d11;Coral Blush Serif|7|0.2|r11;Cordon Italic|10|0|h11;Cordon Regular|10|0|h11;Core Deco Regular|8|0.1|s11;Corki Regular|10|0|n11;Corki Rounded Regular|10|0|n11;Corki Rounded Tuscan Regular|10|0|n11;Corki Tuscan|10|0|n11;Cormorant Bold|9|0|r11;Cormorant Bold Italic|10|0|r11;Cormorant Garamond Light|10|0|r11;Cormorant Garamond Light Italic|10|0|r11;Cormorant Garamond Medium|10|0|r11;Cormorant Garamond Medium Italic|10|0|r11;Cormorant Infant Bold|9|0|r11;Cormorant Infant Bold Italic|10|0|r11;Cormorant Infant Italic|10|0.1|r11;Cormorant Infant Light|9|0.1|r11;Cormorant Infant Medium|9|0|r11;Cormorant Infant Medium Italic|10|0|r11;Cormorant Infant Regular|9|0.1|r11;Cormorant Infant SemiBold|9|0|r11",
    "Cormorant Infant SemiBold Italic|10|0|r11;Cormorant Italic|10|0.1|r11;Cormorant Light|9|0.1|r11;Cormorant Light Italic|10|0.1|r11;Cormorant Medium|9|0.1|r11;Cormorant Medium Italic|10|0.1|r11;Cormorant Regular|9|0.1|r11;Cormorant SC Bold|9|0|r11;Cormorant SC Light|9|0.1|r11;Cormorant SC Medium|9|0|r11;Cormorant SC Regular|9|0.1|r11;Cormorant SC SemiBold|9|0|r11;Cormorant SemiBold|9|0|r11;Cormorant SemiBold Italic|10|0|r11;Cosmetic Thin|8|0.1|s11;Cotoris Bold|9|0|s11;Cotoris Heavy|9|0|s11;Cotoris Italic|9|0|s11;Cotoris Regular|9|0|s11;Cotta Regular|8|0|r11;Cottage|15|0|h11;Cottonwood Medium|8|0|d11;Courier New Bold|8|0|b11;Courier New Regular|8|0|b11;Craw Modern Bold|7|0|r11;Craw Modern Regular|8|0|r11;Crawley Regular|14|0|c11;Crawley Rough|14|0|c11;Crawley Round|14|0|c11;Crimson Pro Light|9|0|r11;Crimson Pro Light Italic|9|0|r11;Crimson Pro Medium|9|0|r11;Crimson Pro Medium Italic|9|0|r11;Crimson Text Bold|9|0|r11;Crimson Text Bold Italic|9|0|r11;Crimson Text Italic|9|0|r11;Crimson Text Regular|9|0|r11;Crimson Text Semi Bold|9|0|r11;Crimson Text Semi Bold Italic|9|0|r11;Croc|8|0|r11;Crumble|15|0|c11;Crystal Noir|13|0|s11;CS Danse Liberte|14|0|h11;Cubano Regular|8|0|d11;Curely Pro|13|0|d11",
    "Curiosity|10|0|h11;Currency|7|0|d11;Cursive Script|19|0|c11;Cursive Script Alternate|19|0|c11;Cursive Standard|10|0.1|c11;Cute Tiger|11|0|h11;Cutive Mono Regular|8|0|b11;Daddy's Hand|20|0|h11;Dalmatins|6|0|h11;Daniel Walker|30|0.2|h00;DanielaScript|18|0.2|c11;DanielaScriptBold|18|0.1|c11;Darling Harbour Brush|16|0|c11;Darling Harbour Slant|16|0|c11;Darling Vintage Regular|16|0|h11;Daubenton|7|0|r00;David and Sovhie Regular|18|0.2|c00;Dazzle Unicase Medium|7|0|s11;De Lionist Regular|11|0|h11;Dead Saloon|11|0|d00;Dear Ivy Regular|8|0.2|r11;Dear Jane Script|10|0|c11;Dear John|9|0|r11;Dear John Italic|9|0|r11;Dear John Uneven|10|0|r11;Dear John Uneven Italic|10|0|r11;Dear Maison|19|0|c11;Dear Sarah Pro|10|0.1|c11;Deellma Script|17|0.1|h00;DejaVu Sans Bold|7|0|s11;DejaVu Sans Bold Oblique|7|0|s11;DejaVu Sans Book|7|0|s11;DejaVu Sans Mono Bold|7|0|s11;DejaVu Sans Mono Bold Oblique|7|0|s11;DejaVu Sans Mono Book|7|0|s11;DejaVu Sans Mono Oblique|7|0|s11;DejaVu Sans Oblique|7|0|s11;Delayuna Fosqheu|24|0.2|c10;Delicious Bold|9|0|s11;Delicious Bold Italic|9|0|s11;Delicious Heavy|9|0|s11;Delicious Italic|9|0|s11;Delicious Regular|9|0|s11;Delicious Sans Regular|9|0|r00;Delius Regular|8|0|h11",
    "Della Respira|9|0|r11;Deming EP Regular|6|0|b11;Denmark|10|0|h11;Desmond|10|0|h11;Despeinada|17|0.1|c11;DeValencia|12|0|n11;Devious Regular|11|0|d11;Devious Two|10|0|d11;Diana Webber Caps Solid|8|0|m11;Diana Webber Script Solid|19|0|m11;Diary Notes|8|0|h11;Diastema Bold|9|0|r11;Diastema Bold Italic|9|0|r11;Diastema Italic|9|0|r11;Diastema Regular|9|0|r11;Didonesque Bold|8|0|r11;Didonesque Display|9|0|r11;Didonesque Ghost Bold|8|0.2|r11;Didonesque Ghost Bold Italic|8|0.2|r11;Didonesque Ghost Italic|8|0.3|r11;Didonesque Ghost Light|9|0.3|r11;Didonesque Ghost Regular|8|0.3|r11;Didonesque Italic|8|0|r11;Didonesque Stencil Condensed Black|10|0|n11;Didonesques Roman|8|0|r11;Didot LT Std Bold|9|0|r11;Didot LT Std Bold Italic|9|0|r11;Didot LT Std Headline|9|0.1|r11;Didot LT Std Italic|9|0.1|r11;Didot LT Std Roman|9|0.1|r11;Diffrenlight|10|0.2|c11;Digital|12|0|d11;Diplomatic|13|0.1|c11;Divine Light Hand|21|0|m11;Divine Light Serif|10|0|m11;DJB Linda H Script Normal|8|0|h11;DM Sans Black|8|0|s11;DM Sans Black Italic|8|0|s11;DM Sans Bold|8|0|s11;DM Sans Bold Italic|8|0|s11;DM Sans Extra Bold|8|0|s11;DM Sans Extra Bold Italic|8|0|s11;DM Sans Extra Light|8|0.1|s11;DM Sans Extra Light Italic|8|0.1|s11;DM Sans Italic|8|0|s11",
    "DM Sans Light|8|0|s11;DM Sans Light Italic|8|0|s11;DM Sans Medium|8|0|s11;DM Sans Medium Italic|8|0|s11;DM Sans Regular|8|0|s11;DM Sans SemiBold|8|0|s11;DM Sans SemiBold Italic|8|0|s11;DM Sans Thin|8|0.1|s11;DM Sans Thin Italic|8|0.1|s11;Dolce Vintage Regular|18|0|h10;Dolce Vita ALT Regular|6|0.1|c10;Dolce Vita Bold Regular|6|0|c10;Dolce Vita Regular|6|0.1|c10;Domestic Manners Regular|10|0|h11;Dongle Bold|13|0|s11;Dongle Light|13|0|s11;Dongle Regular|13|0|s11;Doodlesack|11|0|h11;Dorris Black|9|0|d11;Dorris Bold|9|0|d11;Dorris Light|9|0|d11;Dorris Medium|9|0|d11;Dorris Ornaments|9|0|o00;Dorris Regular|9|0|d11;Dorris Semi Bold|9|0|d11;Dorris Thin|9|0|d11;Dorris Ultra Bold|9|0|d11;Dorris Ultra Light|9|0|d11;Dorrotthy Alternate 1|21|0|c11;Dorrotthy Alternate 2|21|0|c11;Dorrotthy Regular|21|0|c11;Drama|17|0|h11;Dramatico Script|14|0|c11;Dream Avenue|11|0.1|r11;Dreamcatcher|8|0|h00;Dreaming Outloud AllCaps Slanted|10|0|m11;Dreaming Outloud Script Slanted PRO|11|0|m11;Drina|11|0|h11;Dropslide Alt Regular|10|0|r11;Dropslide Inline Alt Regular|15|0|r10;Dropslide Inline Regular|15|0|r10;Dropslide Regular|10|0|r11;Dry Gulch FLF|7|0|d11;DTC Cozy|9|0|h00;Duckbite Alternate Regular|10|0|m00",
    "Duckbite Extras Regular|0|0|o00;Duckbite Regular|17|0|m11;Duckbite Sans Regular|18|0|m00;Duckbite Sans Skinny Regular|18|0|m00;Duckbite Swashes Regular|0|0|o00;Duende Light Pro|21|0.1|c11;Earth Tone Bold|8|0|h11;Earth Tone Light|8|0|h11;Earth Tone Regular|8|0|h11;East Liberty Sans|14|0|m00;East Liberty Signature|16|0|m11;Eastpine|11|0.1|c11;Eccentric|10|0|d11;ED Checa Regular|12|0|n11;ED Drayton|18|0.2|c11;ED Fayetteville Script|14|0.1|c11;ED Frogmore|18|0.1|c11;ED Lavonia Regular|15|0.1|c11;ED Lochaline|9|0.1|r11;ED Venta Nueva Sans|10|0|m11;ED Venta Nueva Script|15|0.1|m11;Edgethorn Italic|11|0|r11;Edu SA Beginner Bold|10|0|s11;Edu SA Beginner Medium|10|0|s11;Edu SA Beginner Regular|10|0|s11;Edu SA Beginner SemiBold|10|0|s11;Edwardian Script|14|0.1|c11;Edwardian Script Alternates|14|0.1|c11;El Camino Bold|7|0|m11;El Camino Caps|8|0|m11;El Camino Caps Outline|9|0|m10;El Camino Outline|10|0|m10;El Camino Regular|8|0|m11;El Camino Slim|8|0|m11;El Camino Soft Edges|8|0|m11;El Camino Soft Edges Caps|8|0|m11;El Camino Texture|8|0|m10;El Camino Texture Caps|8|0|m10;El Capitan|8|0|d11;Elagern Italic|11|0.1|r11;Elagern Regular|11|0.1|r11;Elegant Vintage Regular|12|0|h11;Elephant Regular|8|0|r11;Elipses Caps|11|0.1|s11;Elisabeth Darlington Regular|16|0|h11",
    "Elisabeth Darlington Upright Regular|16|0|h11;Ella FY Thin|11|0.1|d11;Ello Collection Bold|14|0.1|d11;Ello Collection Italic|14|0.1|d11;Ello Collection Light|14|0.1|d11;Ello Collection Regular|14|0.1|d11;Eloquent JF Pro Italic|7|0|r11;Eloquent JF Pro Regular|7|0|r11;Elsie Black|8|0|d11;Elsie Regular|9|0|d11;Elsie Swash Caps Black|8|0|d11;Elsie Swash Caps Regular|9|0|d11;Emillyne|17|0.1|c11;Emitha Script|27|0|h11;Emitha Swashes|0|0|o00;Emmascript|11|0.1|c11;Empire Regular|20|0|n11;Enamel Base|13|0|n11;Enamel Inline|13|0|n11;Enamel Line|13|0.2|n11;Enchanted Brush Regular|15|0|c11;Engravers Bold Face|10|0|r11;Engravers Gothic Bold|6|0|s11;Engravers Gothic Regular|7|0|s11;Engravers MT Bold|7|0|r11;Engravers MT Regular|6|0|r11;Epical Comeback Regular|10|0.1|d11;Epilogue Black|8|0|s11;Epilogue Black Italic|8|0|s11;Epilogue Bold|8|0|s11;Epilogue Bold Italic|8|0|s11;Epilogue ExtraBold|8|0|s11;Epilogue ExtraBold Italic|8|0|s11;Epilogue ExtraLight|8|0.1|s11;Epilogue ExtraLight Italic|8|0.1|s11;Epilogue Italic|8|0|s11;Epilogue Light|8|0|s11;Epilogue Light Italic|8|0|s11;Epilogue Medium|8|0|s11;Epilogue Medium Italic|8|0|s11;Epilogue Regular|8|0|s11;Epilogue SemiBold|8|0|s11;Epilogue SemiBold Italic|8|0|s11;Epilogue Thin|8|0.1|s11;Epilogue Thin Italic|8|0.1|s11",
    "Erlinka Hillary|10|0.1|c11;Escafina High|8|0|d11;Escafina Low|8|0|d11;Escafina Medium|8|0|d11;Espial Display|10|0.2|r11;Espiritu Script|13|0|c11;Esther|10|0|r11;Estilo|9|0|s11;Estrada Signature|18|0|h11;Eternal Blossom|18|0|h11;Ethanol Sans|13|0|h11;Euphorigenic|9|0|n11;Eveleth Clean Regular|8|0|s11;Eveleth Regular|8|0|s11;Eveleth Regular Bold|8|0|s11;Eveleth Thin|8|0|s11;Ever Enigmatic Alt Regular|25|0|m11;Ever Enigmatic Regular|25|0|m11;Ever Enigmatic Sans Regular|10|0.1|s11;Exmouth|16|0.1|c11;Eyelash|16|0.1|c11;Fairwater Deco Serif Regular|9|0|m11;Fairwater Open Serif|9|0|m11;Fairwater Sans Bold|7|0|m11;Fairwater Sans Light|7|0.1|m11;Fairwater Script Light|9|0.1|m11;Fairwater Script Regular|9|0|m11;Fairy Tales|11|0|d11;Fantasque Sans Mono Bold|9|0|s11;Fantasque Sans Mono Bold Italic|9|0|s11;Fantasque Sans Mono Italic|9|0|s11;Fantasque Sans Mono Regular|9|0|s11;Fanwood Text Italic|9|0|r11;Fanwood Text Regular|9|0|r11;Farewell Regular|15|0.1|h11;Farmers Market Outline|14|0|h10;Farmers Market Regular|12|0|h11;Farmhouse Country Regular|24|0|m11;Farmhouse Country Sans|15|0|m11;Farmhouse Country Smooth|24|0|m11;Farmhouse Doodles|0|0|o00;Farmhouse Sans|11|0|h00;Father Casual Script|19|0|h11;Faustine Lower Swashes|19|0|h00;Faustine Regular|19|0|h11",
    "Faustine Upper Swashes|19|0|h00;Feel Script|14|0.1|c11;Felix Titling MT Std|7|0|r11;Feminist|16|0.1|h11;Ferly|9|0.1|r11;Ferments Regular|20|0|h11;Ferments Slant|20|0|h11;Feruci|8|0|d11;Feruci Bold|7|0|d11;Festive Script Pure|25|0.1|c10;FG Rakel|12|0|h10;Fifty Fifty Italic|9|0.1|r11;Fifty Fifty Regular|9|0.1|r11;Figtree Black|8|0|s11;Figtree Black Italic|8|0|s11;Figtree Bold|8|0|s11;Figtree Bold Italic|8|0|s11;Figtree ExtraBold|8|0|s11;Figtree ExtraBold Italic|8|0|s11;Figtree Italic|8|0|s11;Figtree Light|8|0|s11;Figtree Light Italic|8|0|s11;Figtree Medium|8|0|s11;Figtree Medium Italic|8|0|s11;Figtree Regular|8|0|s11;Figtree SemiBold|8|0|s11;Figtree SemiBold Italic|8|0|s11;Filia|8|0|d11;Filigree Hand Monogram Outline|26|0|d00;Filigree Hand Monogram Solid|21|0|d00;Filosofia Grand|10|0|r11;Filosofia Regular|9|0|r11;Filosofia Unicase|7|0|r11;Filson Soft Medium|8|0|s11;Fino Sans Bold Italic|10|0|n11;Fino Sans Regular|10|0|n11;Fino Sans Title Light|10|0|n11;Fino Sans Title Ultra Thin|10|0.1|n11;Fiona Regular|11|0|s11;Fira Sans Italic|8|0|s11;Fira Sans Medium|8|0|s11;Fira Sans Medium Italic|8|0|s11;Fira Sans Regular|8|0|s11;Fitri|15|0.1|c11;Fjalla One|8|0|n11",
    "Floral Hearts|14|0.1|c11;Floral Hearts Regular|14|0.1|c11;Florancia Bold|11|0.1|r11;Florancia Regular|11|0.1|r11;Floreal Italic|10|0|r11;Floreal Regular|10|0|r11;Flowers In December|18|0|h00;Flowers in December Sans|12|0|h00;Flowery|14|0|d11;Flowery Stylized|14|0|d11;Flux Architect Bold|6|0|h11;Flux Architect Bold Italic|6|0|h11;Flux Architect Italic|7|0|h11;Flux Architect Regular|7|0|h11;Folk Solid|10|0|h11;Folkies Vantage Sans|10|0|m11;Folkies Vantage Script|10|0|m11;Fondamento Italic|8|0|r11;Fondamento Regular|8|0|r11;Fonde|9|0.1|r11;Fonseca Light|8|0|s11;Font Diner|13|0|d11;Footle|8|0.1|r11;Forum|9|0|r11;Fox and Bear|14|0|h11;Fragile Regular|13|0|d11;Franklin Gothic Book|8|0|s11;Franklin Gothic Demi|8|0|s11;Franklin Gothic Heavy|8|0|s11;Franklin Gothic Medium|8|0|s11;Freebooter Script|12|0.1|c11;French Script|14|0.1|c11;Fresh Lemonade|11|0|c11;Friendly Advice Regular|8|0|d11;Friendly Felt Tips Italic|8|0|h11;Friendly Felt Tips Regular|8|0|h11;Frontage Bold|7|0|s11;Frontage Bulb|7|0.1|s00;Frontage Condensed Outline|11|0|n11;Frontage Condensed Regular|10|0|n11;Frontage Outline|7|0|s00;Frontage Regular|7|0|s11;Frosted|11|0|h11;Futura BT Bold|8|0|s11;Futura BT Bold Italic|8|0|s11",
    "Futura BT Extra Black|8|0|s11;Futura BT Light|8|0.1|s11;Futura BT Light Italic|8|0.1|s11;Futura BT Medium|8|0|s11;Futura Oblique|8|0|s11;Futura Std Bold|8|0|s11;Futura Std Bold Condensed|8|0|s11;Futura Std Bold Condensed Italic|8|0|s11;Futura Std Bold Italic|8|0|s11;Futura Std Book|8|0|s11;Futura Std Book Italic|8|0|s11;Futura Std Extra Bold|8|0|s11;Futura Std Extra Bold Condensed|8|0|s11;Futura Std Extra Bold Condensed Italic|8|0|s11;Futura Std Extra Bold Italic|8|0|s11;Futura Std Heavy|8|0|s11;Futura Std Heavy Italic|8|0|s11;Futura Std Light|8|0.1|s11;Futura Std Light Condensed|8|0.1|s11;Futura Std Light Italic|8|0.1|s11;Futura Std Medium|8|0|s11;Futura Std Medium Condensed|8|0|s11;Futura Std Medium Condensed Italic|8|0|s11;Futura Std Medium Italic|8|0|s11;Gabriela Regular|8|0|d11;Gabriela SemiBold|8|0|r11;Gabriela Stencil Ultra Light|8|0.2|r11;Gadhen|9|0.1|s11;Gaincero|14|0|d10;Galanthia Regular|28|0.3|c10;Galaxy Valley|16|0|h11;Galdeano|10|0|s11;Galimo Alternate|14|0|h00;Galimo Regular|14|0|h00;Gallerya|12|0.1|r11;Gantari Bold|8|0|s11;Gantari Bold Italic|8|0|s11;Gantari ExtraBold|8|0|s11;Gantari ExtraBold Italic|8|0|s11;Gantari Italic|8|0|s11;Gantari Regular|8|0|s11;Gantari SemiBold|8|0|s11;Gantari SemiBold Italic|8|0|s11;Garden Walk Script|11|0|m11;Garden Walk Serif|9|0|m11",
    "Gardena Holmes Script|16|0|m11;Gardena Holmes Serif|8|0|m11;Gardens Secrets Regular|9|0|m11;Gardens Secrets Rough|9|0|m11;Gardens Secrets Sans|8|0|m11;Gardens Secrets Serif|9|0|m11;Gardens Secrets Serif Rough|9|0|m11;Garogier Regular|10|0|r11;Gasthony Signature|10|0|c11;Gastromond|8|0|r11;Gatlik Saphir|15|0.1|c10;Gaylen Regular|12|0|s11;Gazpacho Regular|7|0|r11;Geared Slab Bold|9|0|b11;Geared Slab Extra Bold|9|0|b11;Geared Slab Regular|9|0|b11;Geared Slab Thin|9|0|b11;Gemline Black|9|0|d11;Gemline Filled|9|0|d00;Gemline Gems|9|0|d00;Gemline Regular|9|0|d11;Geneva Sans Light|7|0|m11;Geneva Sans Light Italic|7|0|m11;Geneva Sans Regular|8|0|m11;Geneva Sans Regular Italic|8|0|m11;Geneva Serif Bold|8|0|m11;Geneva Serif Bold Italic|8|0|m11;Geneva Serif Regular|8|0|m11;Geneva Serif Regular Italic|8|0|m11;Gentle Whisper Floral|17|0.1|c10;Gentle Whisper Regular|17|0.1|c11;Geologica Black|7|0|s11;Geologica Bold|7|0|s11;Geologica ExtraBold|7|0|s11;Geologica ExtraLight|8|0.1|s11;Geologica Light|8|0.1|s11;Geologica Medium|7|0|s11;Geologica Regular|7|0|s11;Geologica SemiBold|7|0|s11;Geologica Thin|8|0.1|s11;George Signature Regular|27|0|h11;Georgia|8|0|r11;Georgia Bold|8|0|r11;Georgia Italic|8|0|r11;Georgia Script|22|0.1|c11",
    "Geosans Light|9|0.2|s11;Germany Sans Regular|8|0|m10;Germany Script 2 Regular|15|0.1|m11;Germany Script Regular|15|0.1|m11;Giantoli Italic|11|0|m11;Giantoli Regular|12|0|m11;Giantoli Serif|9|0|m11;Giaza Pro|9|0|d11;Giaza Stencil|9|0|d11;Gilda Display|8|0|r11;Gill Sans Display MT Pro Bold|8|0|s11;Gill Sans Display MT Pro Extra Bold|8|0|s11;Gill Sans MT Pro Bold|8|0|s11;Gill Sans MT Pro Bold Condensed|8|0|s11;Gill Sans MT Pro Bold Extra Condensed|8|0|s11;Gill Sans MT Pro Bold Italic|8|0|s11;Gill Sans MT Pro Book|8|0|s11;Gill Sans MT Pro Book Italic|8|0|s11;Gill Sans MT Pro Condensed|8|0|s11;Gill Sans MT Pro Extra Bold|8|0|s11;Gill Sans MT Pro Heavy|8|0|s11;Gill Sans MT Pro Heavy Italic|8|0|s11;Gill Sans MT Pro Light|8|0.1|s11;Gill Sans MT Pro Light Italic|8|0.1|s11;Gill Sans MT Pro Medium|8|0|s11;Gill Sans MT Pro Medium Italic|8|0|s11;Gill Sans MT Pro Ultra Bold|8|0|s11;Gill Sans MT Pro Ultra Bold Condensed|8|0|s11;Gilodas Regular|15|0|h11;Gineva Script|10|0|c11;Ginger Regular|10|0|s11;Giovanna|9|0|r11;Gisella|18|0.1|c11;Glacial Indifference Bold|8|0|s11;Glacial Indifference Italic|8|0|s11;Glacial Indifference Regular|8|0|s11;Glamour Luxury Bold|10|0|r11;Glamour Luxury Light|10|0.1|r11;Glamour Luxury Regular|10|0|r11;Glamour Luxury Round|10|0|r11;Glamour Luxury Thin|10|0.1|r11;Glasgow Bold|7|0|s11;Glasgow Light|7|0|s11;Glasgow Regular|7|0|s11;Glore|6|0|r11",
    "Glorify Black|9|0|s11;Glorify Bold|9|0|s11;Glorify Extra Light|9|0|s11;Glorify ExtraBold|9|0|s11;Glorify Light|9|0|s11;Glorify Medium|9|0|s11;Glorify Regular|9|0|s11;Glorify SemiBold|9|0|s11;Glossy|11|0|h11;Glow Better Script|9|0|m11;Glow Better Serif|9|0|m11;Glowist|13|0|d11;Gnosis Regular|10|0.2|d11;GoBold Bold|8|0|n11;GoBold CUTS|8|0|n11;GoBold CUTS Italic|8|0|n11;GoBold Extra 1|8|0|n11;GoBold Extra 1 Italic|8|0|n11;GoBold Extra 2|8|0|n11;GoBold Extra 2 Italic|8|0|n11;GoBold High|11|0|n11;GoBold High Bold|11|0|n11;GoBold High Bold Italic|11|0|n11;GoBold High Italic|11|0|n11;GoBold High Thin|11|0|n11;GoBold High Thin Italic|11|0|n11;GoBold Hollow|11|0.1|n11;GoBold Hollow Bold|11|0|n11;GoBold Hollow Bold Italic|11|0|n11;GoBold Hollow Italic|11|0.1|n11;GoBold Italic|8|0|n11;Gobold Lowplus|8|0|n11;Gobold Lowplus Italic|8|0|n11;Gobold Regular|8|0|n11;Gobold Thin|8|0|n11;Gobold Thin Italic|8|0|n11;Gobold Thin Light|8|0|n11;Gobold Thin Light Italic|8|0|n11;Gobold Uplow|8|0|n11;Gobold Uplow Italic|8|0|n11;Goku|9|0|d11;Goku Stencil|9|0|d11;Golden Rouge Regular|14|0.1|c11;Golden Stanbury Regular|9|0|m11;Golden Stanbury Signature|16|0|m11",
    "Golden Way Bold|7|0.1|r11;Golden Way Bold Oblique|7|0.1|r11;Golden Way Oblique|7|0.1|r11;Golden Way Regular|7|0.1|r11;Goldenbook Bold|9|0.1|r11;Goldenbook Extrabold|9|0|r11;Goldenbook Light|9|0.1|r11;Goldenbook Regular|9|0.1|r11;Gonestones Signature|12|0|h11;Goodwood|9|0|n11;Google Sans Flex Black|7|0|s11;Google Sans Flex Bold|7|0|s11;Google Sans Flex ExtraBold|7|0|s11;Google Sans Flex ExtraLight|7|0|s11;Google Sans Flex Light|7|0|s11;Google Sans Flex Medium|7|0|s11;Google Sans Flex Regular|7|0|s11;Google Sans Flex SemiBold|7|0|s11;Google Sans Flex Thin|7|0.1|s11;Gorgeously You|18|0|c00;Gorni Regular|8|0|r11;Gorni SC|8|0|r11;Goudy Bookletter 1911|8|0|r11;Goudy Old Style TL Bold|8|0|r11;Goudy Old Style TL Bold Italic|8|0|r11;Goudy Old Style TL Italic|8|0|r11;Goudy Old Style TL Roman|8|0|r11;Gourmet Le French Regular|9|0|m11;Gourmet Le French Script|21|0|m10;Gowun Batang Bold|8|0|r11;Gowun Batang Regular|8|0|r11;Grache Regular|11|0.1|r11;Graduate Regular|8|0|b11;Gramers Bold|7|0|s11;Gramers Light|7|0|s11;Gramers Medium|7|0|s11;Gramers Regular|7|0|s11;Gramers Semi Bold|7|0|s11;Grand Cru Bold M|7|0|r11;Grand Junction Script|11|0.1|c10;Grandstander ExtraBold|8|0|h11;Grandstander ExtraBold Italic|8|0|h11;Grandstander Italic|8|0|h11;Grandstander Medium|8|0|h11;Grandstander Medium Italic|8|0|h11",
    "Grandstander Regular|8|0|h11;Granjon LT Roman|8|0|r11;Granjon Small Caps|9|0|r11;Great Vibes Script|13|0|c11;Greatesque Brush Script|16|0|h11;Greconian|9|0|d11;Grold Semi Light|8|0|s11;Groovy Love Font|11|0|d00;Groovy Syndrome Extrude|15|0|d10;Groovy Syndrome Outline|15|0|d10;Groovy Syndrome Regular|15|0|d11;Guadalupe Essential|7|0.3|r11;Gullick|15|0|h11;Gwendolyn|13|0.1|c11;HA Luminoir Sans Bold|11|0|s11;HA Luminoir Sans Bold Italic|11|0|s11;HA Luminoir Sans Extra-Bold|11|0|s11;HA Luminoir Sans Extra-Bold Italic|11|0|s11;HA Luminoir Sans Light|11|0.1|s11;HA Luminoir Sans Light Italic|11|0.1|s11;HA Luminoir Sans Medium|11|0|s11;HA Luminoir Sans Medium Italic|11|0|s11;HA Luminoir Sans Regular|11|0|s11;HA Luminoir Sans Regular Italic|11|0|s11;HA Luminoir Sans Semi-Bold|11|0|s11;HA Luminoir Sans Semi-Bold Italic|11|0|s11;Hafidz|15|0|h11;Halogen|9|0|h11;Halosense|30|0.1|c11;Hamilton Signature|14|0|c11;Hammersmith One|8|0|s11;Hamorry|16|0|h00;Hand Writing|28|0.1|h11;Handy Regular|26|0|h00;Hank BT Regular|10|0|h11;Hanken Grotesk Black|8|0|s11;Hanken Grotesk Black Italic|8|0|s11;Hanken Grotesk Bold|8|0|s11;Hanken Grotesk Bold Italic|8|0|s11;Hanken Grotesk ExtraBold|8|0|s11;Hanken Grotesk ExtraBold Italic|8|0|s11;Hanken Grotesk ExtraLight|8|0.1|s11;Hanken Grotesk ExtraLight Italic|8|0.1|s11;Hanken Grotesk Italic|8|0|s11;Hanken Grotesk Light|8|0|s11",
    "Hanken Grotesk Light Italic|8|0|s11;Hanken Grotesk Medium|8|0|s11;Hanken Grotesk Medium Italic|8|0|s11;Hanken Grotesk Regular|8|0|s11;Hanken Grotesk SemiBold|8|0|s11;Hanken Grotesk SemiBold Italic|8|0|s11;Hanken Grotesk Thin|8|0.1|s11;Hanken Grotesk Thin Italic|8|0.1|s11;Hariston Regular|17|0|h11;Harold Graham|15|0|h11;Harris Signature|25|0|h11;Hattami Regular|18|0|h11;Hatton Light|8|0|s11;Hatton Ultralight|8|0.1|s11;Haystack Regular|18|0|c11;Headline Two HPLHS|9|0|h00;Headsome & Modif|8|0|d11;Heart Affairs Script|21|0.1|m10;Heart Affairs Serif|8|0.1|m11;Heart and Soul|16|0.1|c11;Heart and Soul Alternates|16|0.1|c00;Heartsoul|22|0|h11;Heartwell|18|0|c11;Heather Knit Regular|12|0|m11;Heather Knit Serif|8|0|m11;Heather Knit Stitched|18|0|m10;Heather Small Caps|12|0|h00;Heavenly Bold|18|0|c11;Heavenly Bold Italic|18|0|c11;Heavenly Italic|18|0.1|c11;Heavenly Regular|18|0.1|c11;Hebrew Basic|13|0|o00;Hector Alternate|20|0|c00;Hector Ink|20|0|c11;Hector Regular|20|0|c11;Heisenberg|12|0.1|h11;Hellenic Wide JF Regular|6|0|b11;Heller Regular|8|0|s00;Heller Rough|8|0|s00;Heller Round|8|0|s00;Hello Beautiful|14|0|m11;Hello Beautiful Alternates|14|0|m00;Hello Beautiful Marker|10|0|m11;Hello Beautiful Swashes|14|0|o00;Hello Lucky|11|0|m11",
    "Hello Lucky Ink|13|0|m11;Hello Santtiny|14|0|h11;Hello Sweets|16|0|c11;Hello Sweets Swashes|0|0|o00;Hellow Script|20|0.2|c10;Helmet Neue Regular|9|0|s11;Helsing|9|0|d11;Helvegen Inky|9|0|s11;Helvegen Outline|12|0|s10;Helvegen Regular|9|0|s11;Helvegen Rough|9|0|s11;Helvegen Rounded|9|0|s11;Helvegen Stamp|12|0|s11;Helvetica LT 56 Italic|8|0|s11;Helvetica Neue LT Com 33 Thin Extended|8|0.1|s11;Helvetica Neue LT Com 35 Thin|8|0.1|s11;Helvetica Neue LT Com 55 Roman|8|0|s11;Helvetica Neue LT Com 75 Bold|8|0|s11;Helvetica Neue LT Com 95 Black|8|0|s11;Helvetica Neue LT Std 25 Ultra Light|8|0.2|s11;Helvetica Neue LT Std 76 Bold Italic|8|0|s11;Henderson Slab ExtraLight|7|0|b11;Henderson Slab SemiBold|7|0|b11;Henderson Slab Thin|7|0.1|b11;Heritage|13|0|c11;Hermes Alternative|8|0|h11;Hermes Regular|8|0|h11;Hermitage|13|0.1|c11;Hermitage Serif|8|0.1|r11;Hero Light|9|0.1|s11;Hero Regular|9|0|s11;Heroliga Bold|9|0|s11;Heroliga Bold Italic|9|0|s11;Heroliga Italic|9|0|s11;Heroliga Regular|9|0|s11;Herr Von Muellerhoff|14|0|c11;Heuristica Bold|7|0|r11;Heuristica Bold Italic|7|0|r11;Heuristica Italic|7|0|r11;Heuristica Regular|7|0|r11;Hey Lovely 2nd|16|0|h11;Hey Lovely Regular|16|0|h11;Highflier Block|12|0|h10;Highflier Regular|12|0|h11;Highflier Scribble|12|0|h10",
    "Highflier Shadow|12|0|h10;Highflier Slice|12|0|h10;Hijrnotes|15|0|c10;Himalaya|18|0|m11;Himalaya Sans Serif|7|0|m11;Hipster Letter|19|0|d11;Hipsteria|15|0.1|c11;His Torical|8|0|h00;Histeagin Sans Italic|9|0.1|s11;Histeagin Sans Regular|9|0.1|s11;History Regular|17|0.1|c11;HK Grotesk Italic|8|0|s11;HK Grotesk Medium|8|0|s11;HK Grotesk Medium Italic|8|0|s11;HK Grotesk Regular|8|0|s11;HK Grotesk SemiBold|8|0|s11;HK Grotesk SemiBold Italic|8|0|s11;Hoedown|8|0|d11;Holiday|11|0|h11;Holland|17|0|c11;Holland Monoline Clean|21|0|c11;Holland Monoline Rough|21|0|c11;Hollyhock|32|0.1|c11;Homemade Apple|8|0|c11;Homestead Display|8|0|b11;Homestead Inline|8|0|b11;Homestead One|8|0|b10;Homestead Regular|8|0|b11;Homestead Three|8|0|b10;Homestead Two|8|0|b10;Honey Cream Regular|14|0.1|c11;Honey Script Light|14|0.1|c11;Honey Script Semibold|15|0|c11;Honey Vineyard|19|0|c10;Hopeless Romantic Society|12|0|h10;Horse Wallop Bold|13|0|h11;Horse Wallop Bold Wide|13|0|h11;Horse Wallop Regular|13|0|h11;Housegrind|13|0|c11;Hubballi Regular|10|0|s11;Hudso Plump|10|0|d11;Hudso Regular|11|0|d11;Hudso Skinny|11|0.1|d11;Hudso Slim|11|0|d11;Hulleva Alternate|18|0|c11",
    "Hulleva Regular|18|0|c11;Hullist|17|0.1|c10;Humble Hearts|12|0.1|c11;Hunter|8|0|r11;Hurgey|12|0|c11;HV Alizee Grande|9|0.1|d11;HV Aurelius Italic|8|0|r00;HV Aurelius Regular|8|0|r00;HV Clio|8|0.1|s11;HV Constantine Italic|8|0|r11;HV Constantine Regular|8|0|r11;HV Muse Italic|9|0.3|r11;HV Muse Regular|9|0.3|r11;HV Weist Havanah Alternative|8|0|r11;HV Weist Havanah Book|8|0|r11;HV Weist Havanah Regular|8|0.1|r11;HVD Bodedo|8|0|d11;Ibarra Real Nova Italic|9|0|r11;Ibarra Real Nova Regular|9|0|r11;Imbue Black|10|0|n11;Imbue Bold|10|0|n11;Imbue Extra Bold|10|0|n11;Imbue Extra Light|11|0|n11;Imbue Light|11|0|n11;Imbue Medium|10|0|n11;Imbue Regular|10|0|n11;Imbue Semi Bold|10|0|n11;Imbue Thin|11|0|n11;Impact|9|0|s11;Impact Label Reversed|10|0|d11;Indesign Signature Script|12|0|h11;Indulge Script|11|0|c11;Ingo|9|0.1|d11;Ink Bandits Extra|10|0|o00;Ink Bandits Sans|10|0|m11;Ink Bandits Script|12|0|m11;Instrument Serif Italic|11|0|r11;Instrument Serif Regular|11|0|r11;Inter Black|7|0|s11;Inter Black Italic|7|0|s11;Inter Bold|7|0|s11;Inter Bold Italic|7|0|s11;Inter Extra Bold|7|0|s11;Inter Extra Bold Italic|7|0|s11;Inter Extra Light|7|0.1|s11",
    "Inter Extra Light Italic|7|0.1|s11;Inter Italic|7|0|s11;Inter Light|7|0|s11;Inter Light Italic|7|0|s11;Inter Medium|7|0|s11;Inter Medium Italic|7|0|s11;Inter Regular|7|0|s11;Inter SemiBold|7|0|s11;Inter SemiBold Italic|7|0|s11;Inter Thin|7|0.1|s11;Inter Thin Italic|7|0.1|s11;Intro Rust Book Base|7|0|m11;Intro Script R Base|10|0|m11;Introblues Script|13|0|c11;Isabella Script|20|0.1|c11;Isabella Script Monoline|15|0|c11;Isbell Bold|6|0|r11;Isbell Bold Italic|6|0|r11;Isbell Book|7|0|r11;Italiana Regular|9|0.1|s11;ITC Grouch|9|0|r11;Its Marison Brieny|18|0|c11;Jackson Regular|12|0|c11;Jackson Script|15|0|c11;Jamberry|17|0|h11;Janda As Long As You Love Me|11|0|c11;January Love|9|0|r11;Jasper|10|0.1|s11;Jazmin Alt Bold|7|0|s11;Jazmin Alt Bold Italic|7|0|s11;Jazmin Alt Extra Light|8|0.1|s11;Jazmin Alt Extra Light Italic|8|0.1|s11;Jazmin Alt Medium|8|0|s11;Jazmin Alt SemiBold|8|0|s11;Jazmin Alt SemiBold Italic|8|0|s11;Jazmin Alt Thin|8|0.1|s11;Jazmin Alt Thin Italic|8|0.1|s11;Jazmin Extra Light|8|0.1|s11;Jazmin Extra Light Italic|8|0.1|s11;Jazmin Light|8|0|s11;Jazmin Light Italic|8|0|s11;Jazmin Medium|8|0|s11;Jazmin Medium Italic|8|0|s11;Jazmin Regular|8|0|s11;Jazmin Regular Italic|8|0|s11",
    "Jazmin SemiBold|8|0|s11;Jazmin SemiBold Italic|8|0|s11;Jazmin Thin|8|0.1|s11;Jazmin Thin Italic|8|0.1|s11;Jealous Punk Dot|9|0|d10;Jealous Punk Dot 2|9|0|d10;Jealous Punk Line 2|9|0|d11;Jealous Punk Regular|9|0|d11;Jedha|27|0|h00;Jelly Cloud|19|0|h11;Jemmy Script Clean|13|0|c11;Jemmy Script Rough|13|0|c11;Jenna Sue|15|0.1|h11;Jenson Pro Bold|9|0|r11;Jenson Pro Bold Italic|9|0|r11;Jenson Pro Regular|9|0|r11;Jitzu Black|9|0|d11;Jitzu Bold|10|0|d11;Jitzu Display|10|0|d11;Jitzu Medium|10|0|d11;Jitzu Regular|11|0|d11;Jitzu Swash Black|10|0|d11;Jitzu Swash Bold|10|0|d11;Jitzu Swash Display|10|0|d11;Jitzu Swash Medium|10|0|d11;Jitzu Swash Regular|11|0|d11;Joella|11|0|c11;Joella Alternate|11|0|c11;John Davidson|15|0.1|c11;Josefin Sans Bold|8|0|s11;Josefin Sans Bold Italic|8|0|s11;Josefin Sans Light|9|0|s11;Josefin Sans Light Italic|9|0|s11;Josefin Sans Regular|9|0|s11;Josefin Sans Regular Italic|9|0|s11;Josefin Sans Semi Bold|8|0|s11;Josefin Sans Semi Bold Italic|8|0|s11;Josefin Sans Thin|9|0.1|s11;Josefin Sans Thin Italic|9|0.1|s11;Josefin Slab Bold|8|0|b11;Josefin Slab Bold italic|8|0|b11;Josefin Slab Italic|8|0|b11;Josefin Slab Light|8|0.1|b11;Josefin Slab Light Italic|8|0.1|b11;Josefin Slab Regular|8|0|b11",
    "Josefin Slab Semibold|8|0|b11;Josefin Slab Semibold Italic|8|0|b11;Josefin Slab Thin|8|0.2|b11;Josefin Slab Thin Italic|8|0.2|b11;Josephino Regular|12|0|h11;Jost Black|8|0|s11;Jost Black Italic|8|0|s11;Jost Bold|8|0|s11;Jost Bold Italic|8|0|s11;Jost Extra Bold|8|0|s11;Jost Extra Bold Italic|8|0|s11;Jost Italic|8|0|s11;Jost Light|8|0.1|s11;Jost Light Italic|8|0.1|s11;Jost Medium|8|0|s11;Jost Medium Italic|8|0|s11;Jost Regular|8|0|s11;Jost SemiBold|8|0|s11;Jost SemiBold Italic|8|0|s11;Journey Soft Bold|10|0|h11;Joyce Script|22|0|h11;Judson Bold|8|0|r11;Judson Italic|8|0|r11;Judson Regular|8|0|r11;Juliette|20|0|h10;Juliette Script Alt 01|11|0|m11;Juliette Script Ligature|11|0|m00;Juliette Script Regular|11|0|m11;Juliette Serif Alt 01|7|0|m11;Juliette Serif Regular|7|0|m11;Junction Bold|8|0|s11;Junction Light|8|0.1|s11;Junction Regular|8|0.1|s11;Jungle Giant Print|9|0|m00;Jungle Giant Print Italic|9|0|m00;Jungle Giant Script|11|0|m11;Junicode Bold|9|0|r11;Junicode Bold Condensed|10|0|r11;Junicode Bold Italic|9|0|r11;Junicode Bold Italic Condensed|10|0|r11;Junicode Italic|9|0|r11;Junicode Italic Condensed|10|0|r11;Junicode Regular|9|0|r11;Junicode Regular Condensed|10|0|r11;Jupiter|6|0|r11",
    "Jupiter Pro|6|0|r11;Jupiter Pro Bold|6|0|r11;Just Awesome Regular|10|0.1|m11;Just Awesome Script|25|0.1|m11;Just Sunday Bold|16|0|h11;Just Sunday Regular|16|0.1|h11;Kalista Alt|18|0|h11;Kalista Roman|18|0|h11;Kallimata Script|16|0|c11;Kanit Black|8|0|s11;Kanit Black Italic|8|0|s11;Kanit Bold|8|0|s11;Kanit Bold Italic|8|0|s11;Kanit ExtraBold|8|0|s11;Kanit ExtraBold Italic|8|0|s11;Kanit ExtraLight|8|0.1|s11;Kanit ExtraLight Italic|8|0.1|s11;Kanit Italic|8|0|s11;Kanit Light|8|0|s11;Kanit Light Italic|8|0|s11;Kanit Medium|8|0|s11;Kanit Medium Italic|8|0|s11;Kanit Regular|8|0|s11;Kanit SemiBold|8|0|s11;Kanit SemiBold Italic|8|0|s11;Kanit Thin|8|0.1|s11;Kanit Thin Italic|8|0.1|s11;Kapra Neue Regular Condensed|11|0|s11;Kapra Neue SemiBold Condensed|11|0|s11;Karatone|10|0|r11;Karin Bold|9|0|r11;Karin Light|9|0|r11;Karin Medium|9|0|r11;Karin Regular|9|0|r11;Karla Bold|8|0|s11;Karla Bold Italic|8|0|s11;Karla Extra Light|9|0|s11;Karla Extra Light Italic|9|0|s11;Karla Italic|8|0|s11;Karla Regular|8|0|s11;Karlotte Italic|9|0.1|r11;Karlotte Regular|9|0.1|r11;Kate Johnson Alt Medium|18|0.1|h11;Kate Johnson Medium|18|0.1|h11;Kate Lindstrom|11|0|h11",
    "Kazootie|9|0|h11;Kelmi|10|0.1|c00;Kenstein Regular|14|0|c00;Kepler Medium|8|0|r11;Kepler Regular|8|0|r11;KG All Of Me|9|0|d11;KG Bless Your Heart|11|0|d11;KG Drops of Jupiter|7|0|h11;KG Happy Solid|6|0|h11;Kindel Serif Regular|8|0|r00;Kindel Serif Style 1|8|0|r00;Kindel Serif Style 2|8|0|r00;Kindel Serif Style 3|8|0|r00;Kinder|8|0|r11;Kindred Bold|11|0.1|r11;Kindred Bold Italic|11|0.1|r11;Kindred Italic|11|0.1|r11;Kindred Regular|11|0.1|r11;Kinfolk Regular|7|0.1|r11;King Basil Doubles|9|0|c00;King Basil Left|9|0|c00;King Basil Regular|9|0|c11;King Basil Right|9|0|c00;King Bloser|22|0.3|c10;Kingthings Calligraphica 2|13|0|h11;Kingthings Calligraphica Italic|13|0|h11;Kingthings Calligraphica Light|13|0|h11;Kingthings Trypewriter 2|7|0|b11;Kingthings Xstitch|15|0|d10;Kiramba Regular|30|0|c00;Kiwi Regular|9|0|d11;Klamp 105 Mono Light|8|0.1|s11;Klast|17|0.2|c10;Knewave Outline|9|0|h11;Knewave Regular|9|0|h11;KoHo Bold|9|0|s11;KoHo Bold Italic|9|0|s11;KoHo Extra Light|9|0.1|s11;KoHo Extra Light Italic|9|0.1|s11;KoHo Italic|9|0|s11;KoHo Light|9|0.1|s11;KoHo Light Italic|9|0.1|s11;KoHo Medium|9|0|s11;KoHo Medium Italic|9|0|s11;KoHo Regular|9|0|s11",
    "KoHo SemiBold|9|0|s11;KoHo SemiBold Italic|9|0|s11;Koln|10|0|r11;Komrile Condensed|10|0.1|r11;Komrile Condensed Italic|10|0.1|r11;Komrile Italic|9|0.1|r11;Komrile Regular|9|0.1|r11;Kontrapunkt Bold|7|0|b11;Kontrapunkt Light|7|0|b11;Kontrapunkt Light Italic|7|0|b11;Kuenstler Script LT Medium|16|0.1|c11;La Belle Aurore|11|0|h11;La Luxes Script|17|0.1|m11;La Luxes Serif (all caps version only)|8|0|m11;La Paloma Regular|8|0|h11;La Pimienta|14|0|h11;La Portenia de la Boca|13|0.1|c11;La Portenia de la Recoleta|13|0.1|c11;La Roche Script|22|0|c11;La Roche Serif|9|0|r11;Labrada Extra Light|9|0|b11;Lady Rene|10|0.1|h11;Lakesight|12|0|c11;Langdon|9|0|n11;Lara Book|8|0|r11;Lara Book Italic|8|0|r11;Lara Light|8|0|r11;Lara Light Italic|8|0|r11;Lara Regular|8|0|r11;Lara Regular Italic|8|0|r11;Lasso Lore|20|0|d10;Last Factory|17|0|c11;Laterlocks|12|0.1|r11;Lato Black|8|0|s11;Lato Black Italic|8|0|s11;Lato Bold|8|0|s11;Lato Bold Italic|8|0|s11;Lato Hairline|8|0.1|s11;Lato Hairline Italic|8|0.1|s11;Lato Heavy|8|0|s11;Lato Heavy Italic|8|0|s11;Lato Italic|8|0|s11;Lato Light|8|0|s11;Lato Light Italic|8|0|s11;Lato Medium|8|0|s11",
    "Lato Medium Italic|8|0|s11;Lato Regular|8|0|s11;Lato Semibold|8|0|s11;Lato Semibold Italic|8|0|s11;Lato Thin|8|0.1|s11;Lato Thin Italic|8|0.1|s11;Lavender Lullaby Regular|13|0|h11;Lazydog|8|0|h11;LazyFox Medium|8|0|h11;LB Sweetie|12|0|h11;LB Sweetie Bold|12|0|h11;Le Festin|11|0|h11;Le Mores Collection Script|14|0|m11;Le Mores Collection Serif|8|0|m11;Le Studio Nocturne Aged|10|0|c11;Le Studio Nocturne Bold|10|0|c11;Le Studio Nocturne Cross Stitch|17|0.1|c10;Le Studio Nocturne Regular|10|0|c11;Le Studio Nocturne Superfine|10|0.1|c11;Le Studio Nocturne Thin Rough|10|0.1|c11;League Gothic|10|0|n11;League Script|9|0.1|c11;League Spartan Black|9|0|s11;League Spartan Bold|9|0|s11;League Spartan ExtraBold|9|0|s11;League Spartan ExtraLight|9|0.1|s11;League Spartan Light|9|0.1|s11;League Spartan Medium|9|0|s11;League Spartan Regular|9|0|s11;League Spartan SemiBold|9|0|s11;League Spartan Thin|9|0.1|s11;Learning Curve|13|0.1|c11;Learning Curve Dashed|13|0.1|c11;Leckerli One|9|0|c11;Left Circle Monogram|20|0|d00;Lemon Biscuit Regular|12|0|h11;Lemon Grass Regular|26|0|h00;Lengking|7|0|d11;Leony|10|0.2|r11;Les Palmiers Regular|14|0|h11;Letter Gothic MT Std|7|0|s11;Letter Gothic MT Std Bold|7|0|s11;Letter Gothic MT Std Bold Oblique|7|0|s11;Letter Lisa|16|0|c10;Letters from Madelyn Bold|11|0|h11",
    "Letters from Madelyn Regular|11|0|h11;Letters from Madelyn SemiBold|11|0|h11;Lexend Black|8|0|s11;Lexend Bold|8|0|s11;Lexend Extra Bold|8|0|s11;Lexend Extra Light|8|0.1|s11;Lexend Light|8|0|s11;Lexend Medium|8|0|s11;Lexend Regular|8|0|s11;Lexend SemiBold|8|0|s11;Lexend Thin|8|0.1|s11;Liberty BT Regular|15|0.1|d11;Lie to Me|12|0|c11;Life Savers Bold|9|0|r11;Life Savers Extra Bold|9|0|r11;Life Savers Regular|9|0|r11;Life Sugar|10|0.1|r11;Light Butterfly|24|0|h11;Lile Dahliya|13|0.3|c11;Lilly Pad|11|0|h00;Limoncello Recipe|11|0|h11;Lindsey Smith Alt 1|16|0.1|c10;Lindsey Smith Alt 2|16|0.1|c10;Lindsey Smith Regular|16|0.1|c10;Lisbon Script|15|0|c11;Little Bleach Medium|9|0|m11;Little Bleach Script|15|0|m11;Little Days|10|0.1|c00;Little Dreams|26|0|h11;Lobster 1.4|10|0|c11;Londrina Solid Black|10|0|d11;Londrina Solid Light|10|0|d11;Londrina Solid Regular|10|0|d11;Londrina Solid Thin|10|0.1|d11;Lora Bold|7|0|r11;Lora Bold Italic|7|0|r11;Lora Italic|7|0|r11;Lora Regular|7|0|r11;Losta Bonita Black|8|0|r11;Losta Bonita Bold|8|0|r11;Losta Bonita Extra Bold|8|0|r11;Losta Bonita Extra Light|8|0|r11;Losta Bonita Light|8|0|r11;Losta Bonita Medium|8|0|r11;Losta Bonita Regular|8|0|r11",
    "Losta Bonita SemiBold|8|0|r11;Losta Bonita Thin|8|0|r11;Losta Masta Black|8|0|r11;Losta Masta Bold|8|0|r11;Losta Masta Extra Bold|8|0|r11;Losta Masta Light|9|0|r11;Losta Masta Medium|8|0|r11;Losta Masta Regular|9|0|r11;Losta Masta Thin|9|0.1|r11;Losta Parka Black|8|0|r11;Losta Parka Bold|8|0|r11;Losta Parka Extra Bold|8|0|r11;Losta Parka Extra Light|8|0.1|r11;Losta Parka Light|8|0|r11;Losta Parka Medium|8|0|r11;Losta Parka Regular|8|0|r11;Losta Parka SemiBold|8|0|r11;Losta Parka Thin|8|0.1|r11;Loubag Black|7|0|s11;Loubag Bold|7|0|s11;Loubag ExtraBold|7|0|s11;Loubag Light|7|0|s11;Loubag Medium|7|0|s11;Loubag Regular|7|0|s11;Loubag SemiBold|7|0|s11;Loubag Thin|7|0|s11;Loubag UltraLight|7|0|s11;Louise2|12|0|c00;Lourena|11|0|d11;Love Hewits|22|0|c11;Love Moon|8|0|r11;Love Potion|25|0|h11;Love Script Regular|20|0|h11;Lovelace Light|8|0.1|r11;Lovelo Black|7|0|s00;Lovelo Line Bold|8|0|d00;Lovelo Line Light|8|0.1|d00;Lovely Flower Regular|11|0|c11;Lovely May Italic|8|0.1|m11;Lovely May Regular|8|0.1|m11;Lovely May Script|14|0.1|m11;Lovepen|18|0.1|c11;Loverica Bold|9|0|r11;Loverica Regular|9|0|r11;Lovers In New York Bold|7|0|h11",
    "Lovers In New York Regular|7|0|h11;Lubalin Graph Book|7|0|b11;Lubalin Graph Medium|6|0|b11;Lucia BT Regular|16|0.1|c11;Lucky Bloom|17|0|h11;Luella|11|0|h11;Luisa|10|0|h11;Lulo Clean Bold|7|0|s11;Lulo Clean Regular|6|0.2|s11;Luna Bold|6|0|s11;Luna Light|6|0.1|s11;Luna Medium|6|0|s11;Luna Regular|6|0|s11;Luna Thin|6|0.1|s11;Lunaria Celesttial|25|0|c10;Lunchbox Bold|12|0|m11;Lunchbox Light|12|0|m11;Lunchbox Regular|12|0|m11;Lunchbox Slab Bold|12|0|m11;Lunchbox Slab Regular|12|0|m11;Luscious Script Regular|15|0|h11;Lust Didone|8|0|r11;Lust Display|8|0|r11;Lust Italic|8|0|r11;Lust Pro Didone Demi No. 1|9|0.1|r11;Lust Script Display|9|0|d11;Luxurious Script Regular|19|0.1|c11;Mabrick Serif|7|0|m11;Mabrick Signature|17|0|m11;Macabro|7|0|h11;Macadamia Smooth|21|0.1|c11;Macadamia Textured|21|0|c11;Macarons|10|0|h11;Macarons Sketch|10|0|h11;Machineat Bold|12|0|c11;Machineat Regular|11|0|c11;MADE Canvas Black|8|0|r11;MADE Canvas Light|8|0.3|r11;MADE Canvas Regular|8|0.2|r11;Madfont|6|0|d11;Madina Script|11|0|c11;Madison Street Pro|18|0.1|c10;Magdalen Script|14|0|c11;Magdallena Regular|9|0|c11;Magellan Deco|8|0|d11",
    "Magenta Bold|13|0|h11;Magenta Monoline Bold|13|0|h11;Magenta Regular|13|0|h11;Magical Time Cutout|12|0|m11;Magical Time Regular|12|0|m11;Magical Time Script|17|0|m11;Maglite|9|0|r11;Magnat Poster Light|9|0.1|s11;Magnat Poster Regular|9|0.1|s11;Magnolia|11|0.1|r11;Magnolia Plantation Inline|14|0|h11;Magnolia Plantation Regular|14|0|h11;Maigre|10|0|r11;Maison De Fleur|14|0.1|c10;Maison Sezanne|22|0|h11;Malamondo Regular|9|0|d11;Malibu Alternate|17|0|h11;Malibu Regular|17|0|h11;Mandevilla Bold|9|0|d11;Mandevilla Light|9|0.3|d11;Mandevilla Regular|9|0.1|d11;Mango|13|0.1|r11;Manhattan|6|0.4|r11;Manhattan Darling Extras|16|0|c00;Manhattan Darling Regular|16|0|c11;Manila Regular|20|0|c00;Maradona Signature|7|0|h11;Marcella|13|0|c11;Marcellus|8|0|r11;Margarita Script|14|0.3|c11;Margin Italic|11|0|r11;Margin Regular|11|0|r11;Marguerite|22|0.1|c10;Marguerite Heavy|22|0.1|c10;Marguerite Lite|22|0.2|c10;Maribon Script|27|0.1|m11;Maribon Serif|9|0.1|m11;Marion Bold|8|0|r11;Marion Italic|9|0|r11;Marion Regular|8|0|r11;Marisa Bold|8|0|s11;Marisa Light|8|0.1|s11;Marisa Medium|8|0|s11;Marisa Regular|8|0.1|s11;Marisa Script|16|0.1|c11",
    "Marishka Roseville Oblique|12|0|n11;Marishka Roseville Regular|12|0|n11;Marker Bold|8|0|h00;Marketing Script|10|0|c11;Marlowe|9|0.1|s11;Marmale|10|0|c11;Marschel Bold|8|0|r11;Marschel Inline|8|0|r11;Marschel Light|9|0|r11;Marschel Printed|7|0|r11;Marschel Regular|9|0|r11;Marschel Stencil|8|0|r11;Marseline|12|0|c00;Martoni|19|0|h10;Martoni Rough|19|0|h10;Marujo|10|0|h11;Marujo Pictures|12|0|o00;Marvelius|13|0.2|r11;Mary June|10|0.1|d11;Masqualero Demibold|9|0|r11;Masqualero Demibold Italic|9|0|r11;Masqualero Italic|9|0|r11;Masqualero Regular|9|0|r11;Matchbook|14|0.1|n11;Matchmaker|12|0.1|c11;Mathanifo Script|18|0|c11;Matilde|18|0.1|d11;Maven Pro Regular|8|0|s11;Maven Pro SemiBold|8|0|s11;May Wilde|16|0|c11;Mayflores|8|0|h11;Medio|9|0.1|r11;Meie Script Regular|13|0|c11;Melange Bold|9|0|r11;Melange Bold Italic|9|0|r11;Melange Italic|9|0|r11;Melange Regular|9|0|r11;Melanie Script|17|0|c11;Melany Lane Regular|15|0.1|c11;Melika Letter|15|0.2|c11;Melika Script|11|0.1|c11;Mellodate Regular|22|0.1|h11;Mellony Dry Brush|12|0|c11;Mellony Dry Brush Italic|12|0|c11;Mellony Italic|12|0|c11",
    "Mellony Regular|12|0|c11;Mellow Line Regular|13|0|c11;Melony|8|0|h11;MeMima|13|0.1|c11;MeMima Regular|13|0.1|c11;Mendulang|13|0.1|c11;Menina Carinhosa|35|0|d00;Mensch|8|0|n00;Meow Script Regular|15|0|c11;Merbina Expanded|10|0.2|r11;Merbina Expanded Italic|10|0.2|r11;Merbina Italic|11|0.2|r11;Merbina Regular|11|0.2|r11;Mereoleona Regular|9|0|m11;Mereoleona Script|19|0|m11;Mereoleona Script Alt|19|0|m11;Meritocracy|15|0|h11;Merodine Script|11|0.1|c11;Messapia Bold|6|0|m11;Messapia Regular|7|0.1|m11;Messy Nessy Script|19|0|m11;Messy Nessy Script 1|25|0|m11;Messy Nessy Serif|8|0|m11;Metagraph One Regular|15|0|h11;Metagraph Three Regular|23|0|h11;Metagraph Two Regular|29|0.1|h00;Metallophile Sp8 Medium|9|0|s11;Metropolis Black|7|0|s11;Metropolis Black Italic|7|0|s11;Metropolis Bold|7|0|s11;Metropolis Bold Italic|7|0|s11;Metropolis Extra Bold|7|0|s11;Metropolis Extra Bold Italic|7|0|s11;Metropolis Extra Light|7|0|s11;Metropolis Extra Light Italic|7|0|s11;Metropolis Italic|7|0|s11;Metropolis Light|7|0|s11;Metropolis Light Italic|7|0|s11;Metropolis Medium|7|0|s11;Metropolis Medium Italic|7|0|s11;Metropolis Regular|7|0|s11;Metropolis SemiBold|7|0|s11;Metropolis SemiBold Italic|7|0|s11;Metropolis Thin|7|0.1|s11;Metropolis Thin Italic|7|0.1|s11",
    "Micaroline Regular|12|0|s11;Michaela Script|18|0.1|c11;Mighty Mountain Regular|12|0|h11;Mighty Mtn Multiple Regular|12|0|h00;Mightype Bold Serif|8|0|m11;Mightype Brush|8|0|m11;Mightype Casual|9|0|m11;Mightype Cursive|11|0|m11;Mightype Sans|9|0|m11;Mightype Script-Italic|12|0|m11;Mightype Serif|11|0|m11;Mightype Slab Serif|9|0|m11;Migueto|10|0.1|r11;Milanesa Serif Thin|8|0|r11;Milano Sky|23|0|h11;Milestone Script Regular|16|0|m00;Milestones Serif Regular|24|0|m00;Millik|9|0|r11;Minion Pro Medium|9|0|r11;Minion Pro Medium Italic|9|0|r11;Minion Pro Regular|9|0|r11;Minion Pro Semibold|9|0|r11;Minion Pro Semibold Italic|9|0|r11;Minted Signature|14|0|h11;Mirabela|10|0.1|r11;Mirabella|14|0.1|c11;Mirosa|7|0|d11;Misguided Two|17|0|h11;Miss Fajardose|24|0|c11;Miss Le Gatees|16|0.1|c11;Mistrully Regular|13|0|h11;Mittwoch|7|0|r11;Moche Bold|8|0|d11;Moche Light|8|0|d11;Moche Regular|8|0|d11;Modern 20 BT Roman|9|0|r11;Modern Avenue|10|0.2|d11;Modern Script|10|0|c11;Modern Symphony Script|28|0.2|c11;Modern Symphony Serif|7|0|m11;Modernist|28|0|c11;Modernline|10|0|h11;Modernline Bold|10|0|h11;Modisframe Script|19|0.1|h11;Mogilte Italic|8|0|r11",
    "Mogilte Regular|8|0|r11;Molle|10|0|c11;Mollie Glaston|9|0|r11;Molly Script|15|0|c11;Molly Script Slant|15|0|c11;Monalisa Script Bold|13|0.1|c11;Monalisa Script Regular|13|0.2|c11;Mondia Thin|9|0|r11;Monfem Regular|12|0.1|d11;Monologues Sans Italic|7|0|m11;Monologues Sans Regular|7|0|m11;Monologues Script Regular|24|0|m11;Monopolix Bold|10|0|s11;Monopolix Inline|10|0|s11;Monopolix Light|10|0|s11;Monoton|9|0|d00;Monsieur La Doulaise|16|0.1|c11;Montage Serif|8|0|r11;Montana Regular|15|0|h00;Montana Rough|15|0|h00;Monte Carlo Regular|12|0|c11;Monterio Bold|13|0|s11;Monterio Light|13|0.1|s11;Monterio Regular|13|0|s11;Monterio Semibold|13|0|s11;Month Glade|12|0.1|c11;Mood 14 Pt|8|0|s11;Moon Chin|17|0|c11;Moonfrost|12|0|c11;Moonlight Sailing Script|13|0|c11;Moonstone|16|0|h11;Morgan Script|19|0|m11;Morgan Serif|10|0.2|m11;Moric|8|0.1|d11;Morise|8|0.1|d11;Morison Display Light|8|0.1|r11;Morison Display Regular|8|0.1|r11;Morison Regular|8|0|r11;Mortdecai Script|18|0|c11;MORVA Italic|10|0|d11;MORVA Ornaments|0|0|o00;MORVA Regular|10|0|d11;Moscato Script|14|0|h11;Mothenary|17|0.1|c11;Mozart Script Black|12|0.25|c10",
    "Mozart Script Bold|12|0.25|c10;Mozart Script Ext Black|12|0.25|c10;Mozart Script Ext Bold|12|0.25|c10;Mozart Script Ext Regular|12|0.25|c10;Mozart Script Ext Thin|12|0.25|c10;Mozart Script Regular|12|0.25|c10;Mozart Script Thin|12|0.25|c10;Mr Christo|14|0.1|c11;Mr. Sheffield|18|0.1|c11;Mrs Butler Regular|12|0|h11;Mrs Saint Delafield|15|0|c11;Mrs Von Eckley Pro|14|0|c11;Mrs. Blackfort|11|0.1|c11;Mrs. Eaves All Petite Caps|12|0|r11;Mrs. Eaves Bold|9|0|r11;Mrs. Eaves Italic|11|0|r11;Mrs. Eaves Petite Caps|12|0|r11;Mrs. Eaves Roman|9|0|r11;Mrs. Eaves Small Caps|9|0|r11;Ms Augustine Regular|17|0.1|h11;Ms Claudy|25|0.3|c11;Ms Jollie|26|0.1|c11;Musalina|11|0.1|c11;Museo 300 Regular|8|0|m11;Museo 500 Regular|8|0|m11;Museo 700 Regular|8|0|m11;Museo Sans 500|8|0|m11;Museo Sans 500 Italic|8|0|m11;Museo Sans Rounded 300|8|0|m11;Mussica Italic|9|0|r11;Mustadelic|17|0|c11;My Dear|14|0.1|c10;My Everything|14|0|h11;Myriad Pro Bold|8|0|s11;Myriad Pro Italic|8|0|s11;Myriad Pro Regular|8|0|s11;Myriad Pro Semibold|8|0|s11;Mythshire Regular|14|0|h11;Naive Bold|9|0|m11;Naive Deco Sans Double|10|0|m11;Naive Deco Sans Part 1|10|0|m10;Naive Deco Sans Part 2|10|0|m00;Naive Deco Sans Part 3|10|0|m00;Naive Deco Sans Triple|10|0|m11;Naive Fantaisies Bold|10|0|m00",
    "Naive Fantaisies Light|10|0.1|m00;Naive Fantaisies Medium|10|0|m00;Naive Inline Bold|10|0|m11;Naive Inline Full|10|0|m00;Naive Inline Half|10|0|m00;Naive Inline Light|12|0.1|m11;Naive Inline Medium|11|0|m11;Naive Inline Sans Bold|10|0|m11;Naive Inline Sans Demi|10|0|m00;Naive Inline Sans Diamond|10|0|m00;Naive Inline Sans Full|10|0|m00;Naive Inline Sans Half|10|0|m00;Naive Inline Sans Light|12|0.1|m11;Naive Inline Sans Medium|11|0|m11;Naive Light|9|0|m11;Naive Medium|9|0|m11;Naive Sans Black|9|0|m11;Naive Sans Bold|9|0|m11;Naive Sans Extra Black|9|0|m11;Naive Sans Light|9|0.1|m11;Naive Sans Medium|9|0|m11;Narnia|12|0|d00;Native Medium Instapress|9|0|d11;Naughty Dogs Regular|9|0|m11;Naughty Dogs Script|12|0|m11;Nazeefa Script|13|0|c11;NCL Amhiney Regular|12|0|c11;Negaroa Black|9|0|r11;Negaroa Bold|9|0|r11;Negaroa Extra Bold|9|0|r11;Negaroa Light|9|0|r11;Negaroa Medium|9|0|r11;Negaroa Regular|9|0|r11;Negaroa Thin|9|0.1|r11;Negaroa Ultra Light|9|0.1|r11;Neue Haas Unica Regular|8|0|s11;Neumann|10|0|n11;Neuton Bold|9|0|r11;Neuton ExtraBold|9|0|r11;Neuton ExtraLight|9|0.1|r11;Neuton Italic|10|0|r11;Neuton Light|9|0|r11;Neuton Regular|9|0|r11;Neva|15|0|h00;New Century Schoolbook 56 Italic|8|0|r11",
    "New Icon Script|11|0.3|m11;New Icon Serif Condensed|11|0|m11;New Icon Serif Regular|11|0|m11;New York|9|0|r11;News Gothic Bold|7|0|s11;News Gothic Bold Oblique|7|0|s11;News Gothic Medium|8|0|s11;News Gothic Oblique|8|0|s11;Newsreader Italic|8|0|r11;Newsreader Regular|8|0|r11;Next Southerland Script|20|0|m11;Next Southerland Serif|6|0|m11;Nickainley Script|14|0|c11;Nicole White Alt|27|0|c11;Nicole White Alt Slanted|27|0|c11;Nicole White Jilid 2|25|0|c11;Nicole White Jilid 2 Alt|25|0|c11;Nicole White Jilid 2 Alt Slanted|25|0|c11;Nicole White Jilid 2 Slanted|25|0|c11;Nicole White Regular|25|0|c11;Nicole White Slanted|25|0|c11;Nirotica|10|0|r11;Nirotica Bold|10|0|r11;Nomark|7|0.1|r11;Nometica|15|0|c11;Norffo Italic|14|0|c11;Norffo Regular|14|0|c11;North Carossela|10|0|n11;Northern Soul Caps|12|0|m11;Northern Soul Script|15|0|m11;Northwell|15|0|c11;Northwell Alternates|15|0|c11;Nostalgia Regular|15|0|c11;Nostalgic Words Italic|15|0.1|h11;Nostalgic Words Regular|15|0.1|h11;Notera|22|0.1|c10;Noto Sans Hebrew Black|7|0|s11;Noto Sans Hebrew Bold|7|0|s11;Noto Sans Hebrew ExtraBold|7|0|s11;Noto Sans Hebrew ExtraLight|7|0.1|s11;Noto Sans Hebrew Light|7|0|s11;Noto Sans Hebrew Medium|7|0|s11;Noto Sans Hebrew Regular|7|0|s11;Noto Sans Hebrew SemiBold|7|0|s11;Noto Sans Hebrew Thin|7|0.1|s11",
    "Noto Sans SemiBold|7|0|s11;Noto Sans SemiBold Italic|7|0|s11;Noto Serif Condensed|7|0|r11;Noto Serif Condensed Italic|7|0|r11;Noto Serif Display Condensed Light|7|0.1|r11;Noto Serif Display Condensed Light Italic|7|0.1|r11;Noto Serif Display Light|8|0.1|r11;Noto Serif Display Light Italic|8|0.1|r11;Noto Serif Hebrew Black|7|0|r11;Noto Serif Hebrew Bold|7|0|r11;Noto Serif Hebrew ExtraBold|7|0|r11;Noto Serif Hebrew ExtraLight|7|0.1|r11;Noto Serif Hebrew Light|7|0|r11;Noto Serif Hebrew Medium|7|0|r11;Noto Serif Hebrew Regular|7|0|r11;Noto Serif Hebrew SemiBold|7|0|r11;Noto Serif Hebrew Thin|7|0.1|r11;Noto Serif Italic|7|0|r11;Noto Serif Light|7|0|r11;Noto Serif Light Italic|7|0|r11;Noto Serif Medium|7|0|r11;Noto Serif Medium Italic|7|0|r11;Noto Serif Regular|7|0|r11;Noto Serif Semi Bold|7|0|r11;Noto Serif Semi Bold Italic|7|0|r11;Novara|9|0.1|r11;November Starlight|16|0|c11;Nunito Black|9|0|s11;Nunito Black Italic|9|0|s11;Nunito Bold|9|0|s11;Nunito Bold Italic|9|0|s11;Nunito Extra Bold|9|0|s11;Nunito Extra Bold Italic|9|0|s11;Nunito Extra Light|9|0|s11;Nunito Extra Light Italic|9|0|s11;Nunito Italic|9|0|s11;Nunito Light|9|0|s11;Nunito Light Italic|9|0|s11;Nunito Medium|9|0|s11;Nunito Medium Italic|9|0|s11;Nunito Regular|9|0|s11;Nunito SemiBold|9|0|s11;Nunito SemiBold Italic|9|0|s11;Nuptial Script|14|0.1|r11;Nyam Complete|8|0|d11",
    "Nyam Regular|8|0|d11;Nyam Shape|10|0|d11;Nyam Topping 1|8|0|d11;Nyam Topping 2|8|0|d11;Oakland|9|0|r11;Octavia Script|21|0.1|c11;Octin Vintage Free|8|0|b11;Oh Darling|15|0|h11;Oh Samantha|12|0.1|c11;Oh Savannah Alt|26|0|h11;Oh Savannah Regular|26|0|h11;Oh Wonder Regular|14|0|m11;Oh Wonder Sans|8|0|m11;Oh Wonder Sans Bold|8|0|m11;Oh Wonder Upright|14|0|m11;Ojuju Bold|10|0|d11;Ojuju ExtraBold|10|0|d11;Ojuju ExtraLight|10|0.1|d11;Ojuju Light|10|0.1|d11;Ojuju Medium|10|0|d11;Ojuju Regular|10|0|d11;Ojuju SemiBold|10|0|d11;Old Claude LP Std|8|0|r11;Oliver Notes|18|0|h11;Oliver Quin|20|0.1|c10;Olivie Script|26|0|h11;Ondise|16|0.1|c11;Only You Regular|23|0.1|c11;Open Sans SemiBold|8|0|s11;Open Sans SemiBold Italic|8|0|s11;Optima Bold|8|0|s11;Optima LT Italic|8|0|s11;Optima LT Roman|8|0|s11;Opulent Brush|20|0|h11;Opulent Brush Alt|20|0|h11;Opulent Solid|20|0|h11;Opulent Solid Alt|20|0|h11;Oranienbaum|9|0|r11;Orator Std Medium|8|0|s11;Orlando Regular|13|0.1|r11;Osbourne 01 Bold|8|0|r11;Ostrich Sans Black|11|0|n10;Ostrich Sans Bold|11|0|n11;Ostrich Sans Condensed Light|11|0.3|n11;Ostrich Sans Dashed|11|0.4|n11",
    "Ostrich Sans Inline Italic|11|0|n11;Ostrich Sans Inline Regular|11|0|n11;Ostrich Sans Medium|11|0|n11;Ostrich Sans Rounded|11|0|n10;Oswald Light|8|0|n11;Otentic Signature Alt|25|0|h11;Otentic Signature Regular|25|0|h11;Ottanta|8|0|d00;Outfit Black|9|0|s11;Outfit Bold|9|0|s11;Outfit Extra Bold|9|0|s11;Outfit Extra light|9|0|s11;Outfit Light|9|0|s11;Outfit Medium|9|0|s11;Outfit Regular|9|0|s11;Outfit SemiBold|9|0|s11;Outfit Thin|9|0.1|s11;Overpass Black|7|0|s11;Overpass Black Italic|7|0|s11;Overpass Bold|7|0|s11;Overpass Bold Italic|7|0|s11;Overpass Extra Bold|7|0|s11;Overpass Extra Bold Italic|7|0|s11;Overpass Extra Light|7|0|s11;Overpass Extra Light Italic|7|0|s11;Overpass Italic|7|0|s11;Overpass Light|7|0|s11;Overpass Light Italic|7|0|s11;Overpass Regular|7|0|s11;Overpass Semi Bold|7|0|s11;Overpass Semi Bold Italic|7|0|s11;Overpass Thin|7|0|s11;Overpass Thin Italic|7|0|s11;Ovo|9|0|r11;Oxtail Black|8|0|r11;Oxtail Medium|8|0|r11;Oxtail Medium Italic|8|0|r11;P22 Allyson|20|0.1|c10;P22 Cezanne Regular|15|0.1|c11;Pacific Coast|16|0|c11;Pacific Northwest Letters|10|0|h11;Pacific Northwest Regular|10|0|h11;Pacific Northwest Rough|24|0|h11;Pacific Northwest Rough Letters|24|0|h11;Palash|7|0|r11",
    "Palatino Linotype Bold|8|0|r11;Palatino Linotype Bold Italic|8|0|r11;Palatino Linotype Italic|9|0|r11;Palatino Linotype Roman|9|0|r11;Palm Beach Sans Clean|6|0|m11;Palm Beach Sans Rough|6|0|m11;Palm Beach Script Clean|11|0|m11;Palm Beach Script Rough|11|0|m11;Palm Canyon Drive Regular|15|0|c11;Palmer Lake Print|17|0|m11;Palmer Lake Script|15|0|m11;Palmore Bold|14|0|r11;Palmore Light|14|0.1|r11;Palmore Regular|14|0|r11;Palmore Semibold|14|0|r11;Palomino Sans One|12|0|m11;Palomino Sans Two|9|0|m11;Palomino Script|9|0|m11;Pangram Black|7|0|s11;Pangram Extra Light|8|0.1|s11;Pangram Regular|7|0|s11;Papercute Regular|10|0|h11;Paradine Alt|18|0|h10;Paradine Regular|18|0|h11;Paradise Thoughts Alternate|25|0|h11;Paradise Thoughts Regular|25|0|h11;Paris|22|0.1|h11;Paris Pro Hairline|9|0.2|s11;Paris Sans Regular|8|0|m11;Paris Sans Slant|8|0|m11;Paris Script|11|0|m11;Paris Serif Black|12|0|h00;Parisian|14|0|d11;Parker|10|0|h00;Parlour|8|0|n11;Parlour Pro|8|0|n11;Passion One Black|11|0|s11;Passion One Bold|9|0|s11;Passion One Regular|9|0|s11;Patricia Dorothy|16|0.1|c11;Patriciana Thin|8|0.1|s11;Patrick Hand|9|0|h11;Patrick Hand SC|10|0|h11;Pauraque Sans Regular|9|0|s11;Pauraque Sans Rough|9|0|s11",
    "Pauraque Serif Regular|9|0|s11;Pauraque Serif Rough|9|0|s11;Pea Jane In A Hurry|7|0|h00;Peach Cobbler|9|0.1|h11;Pearl District|7|0|h00;Pearlone Bold|9|0|d11;Pearlone Regular|9|0|d11;Pecita|11|0|h11;Peignot Light|10|0|d11;Pen Swan|22|0|c11;Pen Swan Monoline Italic|24|0.1|c11;Peoni Pro Regular|16|0.1|c11;Perfect Sunset All Caps|8|0|h11;Perfect Sunset Alt|15|0|h11;Perfect Sunset Regular|15|0|h11;Perfect Thoughts Regular|15|0|b00;Perfect Thoughts Stamp Regular|16|0|b00;Perfect Thoughts Straight Regular|15|0|b00;Perfecta Liner|17|0|h11;Perfections Regular|14|0.25|c11;Perfectly Nineties Italic|9|0|r11;Perfectly Nineties Regular|9|0|r11;Perfetto|18|0|h11;Perfograma|7|0|d11;Permanent Marker|9|0|h11;Peter Jhons Regular|27|0|h11;Petit Formal Script|8|0.1|c11;Petit Nuage Signature|13|0.1|c10;Photograph Signature Regular|15|0|h11;Pineapple|20|0|h00;Pink Script Bold|18|0|h11;Pink Script Regular|18|0|h11;Pink Script Slant|18|0|h11;Pink Script Slant Bold|18|0|h11;Pinyon Script|14|0.1|c11;Pirata One Regular|11|0|d11;Pitaloka|8|0|c11;Playfair Display Black|8|0|r11;Playfair Display Black Italic|8|0|r11;Playfair Display Bold|8|0|r11;Playfair Display Bold Italic|8|0|r11;Playfair Display Italic|8|0|r11;Playfair Display Regular|8|0|r11;Playlist Caps|9|0|m00;Playlist Script|13|0|m11",
    "Pluma Primeyra|13|0.1|d11;Poem Script|18|0.2|c11;Poetica Chancery IV|11|0|d11;Poiret One|8|0.1|s11;Pop Warner|9|0|d11;Poppins Black|7|0|s11;Poppins Black Italic|7|0|s11;Poppins Bold|7|0|s11;Poppins Bold Italic|7|0|s11;Poppins Extra Bold|7|0|s11;Poppins Extra Bold Italic|7|0|s11;Poppins Extra Light|8|0|s11;Poppins Extra Light Italic|8|0|s11;Poppins Italic|7|0|s11;Poppins Light|7|0|s11;Poppins Light Italic|7|0|s11;Poppins Medium|7|0|s11;Poppins Medium Italic|7|0|s11;Poppins Regular|7|0|s11;Poppins Semi Bold|7|0|s11;Poppins SemiBold Italic|8|0|s11;Poppins Thin|8|0.1|s11;Poppins Thin Italic|8|0.1|s11;Popstone Black|11|0|d11;Popstone Bold|11|0|d11;Popstone ExtraBold|11|0|d11;Popstone ExtraLight|10|0|d11;Popstone Heavy|11|0|d11;Popstone Light|10|0|d11;Popstone Medium|10|0|d11;Popstone Regular|10|0|d11;Popstone SemiBold|11|0|d11;Popstone Thin|10|0|d11;Populaire|12|0|h11;Portrait Script Alts|18|0|c10;Portrait Script Alts Bold|18|0|c10;Portrait Script Bold|21|0|c10;Portrait Script Bounce|16|0|c10;Portrait Script Bounce Bold|16|0|c10;Portrait Script Regular|21|0|c10;Prequel Italic|6|0|s11;Prequel Regular|6|0|s11;Press Start 2P Regular|6|0|d11;Prestige Elite Std Bold|8|0|b11;Prestigious|14|0|s11",
    "Pretty Rose|8|0|c11;Pringleton Bold|13|0|h11;Pringleton Bold Wide|13|0|h11;Pringleton Regular|13|0|h11;Printed Moments|9|0|h11;Priscilla Script|14|0|c11;Promenade de la Croisette|15|0|n00;Proprietor Open Regular|9|0|m11;Proprietor Roman Regular|8|0|m11;Proprietor Script Regular|16|0.1|m11;Proprietor Wide Open Regular|6|0|m11;Proprietor Wide Regular|6|0|m11;PT Mono Regular|8|0|r11;PT Serif Bold|7|0|r11;PT Serif Bold Italic|7|0|r11;PT Serif Caption|7|0|r11;PT Serif Caption Italic|7|0|r11;PT Serif Italic|7|0|r11;PT Serif Regular|7|0|r11;PW Perspective|14|0|d00;Qara|9|0.1|r11;Qellia Oblique|11|0.1|r11;Qellia Regular|11|0.1|r11;Quadrian Regular|16|0.1|c11;Quagera|9|0.1|r11;Queen|18|0|c11;Queen California Regular|11|0|m11;Queen California Script|12|0.1|m11;Queensila|9|0.1|s11;Quentin|13|0|c11;Questa Whitte Script|12|0|c11;Questrial Regular|8|0|s11;Quiche Display Black|8|0|s11;Quiche Display Black Italic|8|0|s11;Quiche Display Bold|8|0|s11;Quiche Display Bold Italic|8|0|s11;Quiche Display Extra Bold|8|0|s11;Quiche Display Extra Bold Italic|8|0|s11;Quiche Display Italic|8|0|s11;Quiche Display Light|8|0|s11;Quiche Display Light Italic|8|0|s11;Quiche Display Medium|8|0|s11;Quiche Display Medium Italic|8|0|s11;Quiche Display Regular|8|0|s11;Quiche Display Thin|8|0|s11",
    "Quiche Display Thin Italic|8|0|s11;Quiche Fine Black|8|0|s11;Quiche Fine Black Italic|8|0|s11;Quiche Fine Bold|8|0|s11;Quiche Fine Bold Italic|8|0|s11;Quiche Fine Extra Bold|8|0|s11;Quiche Fine Extra Bold Italic|8|0|s11;Quiche Fine Italic|8|0|s11;Quiche Fine Light Italic|8|0|s11;Quiche Fine Medium|8|0|s11;Quiche Fine Medium Italic|8|0|s11;Quiche Fine Regular|8|0|s11;Quiche Fine Thin|8|0|s11;Quiche Fine Thin Italic|8|0|s11;Quiche Flare Medium|8|0|r11;Quiche Flare Regular|8|0|r11;Quiche Sans Bold|8|0|s11;Quiche Sans Italic|8|0|s11;Quiche Sans Light|8|0|s11;Quiche Sans Light Italic|8|0|s11;Quiche Sans Medium|8|0|s11;Quiche Sans Medium Italic|8|0|s11;Quiche Sans Regular|8|0|s11;Quiche Sans Thin|8|0|s11;Quiche Stencil Black|8|0|s11;Quiche Stencil Black Italic|8|0|s11;Quiche Stencil Bold|8|0|s11;Quiche Stencil Bold Italic|8|0|s11;Quiche Stencil Extra Bold|8|0|s11;Quiche Stencil Extra Bold Italic|8|0|s11;Quiche Stencil Italic|8|0|s11;Quiche Stencil Light|8|0|s11;Quiche Stencil Light Italic|8|0|s11;Quiche Stencil Medium|8|0|s11;Quiche Stencil Medium Italic|8|0|s11;Quiche Stencil Regular|8|0|s11;Quiche Stencil Thin|8|0|s11;Quiche Stencil Thin Italic|8|0|s11;Quiche Text Bold|8|0|s11;Quiche Text Bold Italic|8|0|s11;Quiche Text Extra Bold|8|0|s11;Quiche Text Extra Bold Italic|8|0|s11;Quiche Text Italic|8|0|s11;Quiche Text Light|8|0|s11;Quiche Text Light Italic|8|0|s11",
    "Quiche Text Medium|8|0|s11;Quiche Text Medium Italic|8|0|s11;Quiche Text Regular|8|0|s11;Quick Bold|6|0|s11;Quick Bold Italic|6|0|s11;Quick Italic|6|0|s11;Quick Light|6|0.1|s11;Quick Light Italic|6|0.1|s11;Quick Regular|6|0.1|s11;Quickbrush|12|0|c11;Quickfox|11|0|h11;Quickpen|12|0.1|c11;Quicksand Bold|8|0|s11;Quicksand Bold Oblique|8|0|s11;Quicksand Book|8|0.1|s11;Quicksand Book Oblique|8|0.1|s11;Quicksand Dash|8|0.1|s11;Quicksand Light|8|0.2|s11;Quincy CF Black|8|0|r11;Quincy CF Bold|8|0|r11;Quincy CF Light|8|0.1|r11;Quincy CF Light Italic|8|0|r11;Quincy CF Regular|8|0|r11;Quinn|7|0|h00;Quipley|9|0|d00;Quotable Font Vector|11|0|h11;Rabble Italic|10|0.2|s11;Rabble Regular|10|0.2|s11;Rabble Style 1|10|0.2|s11;Rabble Style 2|10|0.2|s11;Radiograph Regular|9|0|r11;Raleway Black|9|0|s11;Raleway Black Italic|9|0|s11;Raleway Bold|9|0|s11;Raleway Bold Italic|9|0|s11;Raleway Extra Bold|9|0|s11;Raleway Extra Bold Italic|9|0|s11;Raleway Extra Light|9|0|s11;Raleway Extra Light Italic|9|0|s11;Raleway Italic|9|0|s11;Raleway Light|9|0|s11;Raleway Light Italic|9|0|s11;Raleway Medium|9|0|s11;Raleway Medium Italic|9|0|s11;Raleway Regular|9|0|s11",
    "Raleway Semibold|9|0|s11;Raleway Semibold Italic|9|0|s11;Raleway Thin|9|0.1|s11;Raleway Thin Italic|9|0.1|s11;Raluxe Bold|8|0|m11;Raluxe Medium|8|0|m11;Raluxe Medium Italic|8|0|m11;Raluxe Regular|8|0|m11;Raluxe Script|28|0|m11;Rampage Monoline Regular|12|0|c11;Rampage Monoline Rounded|12|0|c00;Rampage Monoline Swashes|0|0|o00;Rampage Monoline Swashes Round|0|0|o00;Ranuella Regular|26|0|c11;Rare Bird Specimen II|21|0.1|c11;Rather Pale Script|19|0.1|c10;Ravensara Sans Bold|9|0|s11;Ravensara Sans Light|9|0.1|s11;Ravensara Sans Medium|9|0|s11;Ravensara Sans Regular|9|0|s11;Ravensara Sans Thin|9|0.1|s11;Rawengulk Bold|7|0|b11;Real Kindly Bold|14|0|h11;Real Kindly Regular|14|0|h11;Recoleta Alt Bold|8|0|r11;Recoleta Alt Regular|8|0|r11;Recoleta Regular|8|0|r11;Recoleta Semi Bold|8|0|r11;Redmarch|21|0.1|c11;Reenie Beanie Regular|14|0|h11;Regina|15|0.1|c11;Regoza|9|0.1|r11;Regoza Italic|9|0.1|r11;Regular 39 Smooth|10|0|h11;Regulator Thin|8|0.2|s11;Remember Script|15|0|m11;Remember Two|14|0|m00;Reshuffle Alternate Regular|12|0|c11;Reshuffle Regular|12|0|c11;Reshuffle Sans Regular|9|0|m11;Reshuffle Slant Regular|12|0|c11;Restgold|6|0|d11;Restora Extra Light|8|0|r11;Retro Vintage Regular|10|0|c11;Retro Vintage Shadow|10|0|c10",
    "Revelstoke Bold|9|0|s11;Revelstoke Bold Grunge|9|0|s11;Revelstoke Condensed|10|0|s11;Revelstoke Grunge|9|0|s11;Revelstoke Regular|9|0|s11;Revisella|12|0|h11;Revista Regular|8|0|r11;Revista Stencil Regular|8|0.1|r11;Ribbon Monogram Regular|13|0|d00;Ribbon Regular|9|0|d11;Ricardo Montero|17|0|h11;Right Circle Monogram|20|0|d00;Right Hand Bold|9|0|s11;Right Hand Bold Dash|9|0|s11;Right Hand Bold Italic|9|0|s11;Right Hand Bold Italic Dash|9|0|s11;Right Hand Extra Bold|9|0|s11;Right Hand Extra Bold Dash|9|0|s11;Right Hand Extra Bold Italic|9|0|s11;Right Hand Extra Bold Italic Dash|9|0|s11;Right Hand Hairline|9|0.1|s11;Right Hand Hairline Dash|9|0.1|s11;Right Hand Hairline Italic|9|0.1|s11;Right Hand Hairline Italic Dash|9|0.1|s11;Right Hand Italic|9|0|s11;Right Hand Italic Dash|9|0|s11;Right Hand Light|9|0.1|s11;Right Hand Light Dash|9|0.1|s11;Right Hand Light Italic|9|0.1|s11;Right Hand Light Italic Dash|9|0.1|s11;Right Hand Regular|9|0|s11;Right Hand Regular Dash|9|0|s11;Rion Light|9|0.1|r11;Rionaldo Angelo|29|0|h11;Risuali|12|0.1|d11;River Jade|19|0|h11;Riverside Avenue Alt|24|0|h11;Riverside Avenue Regular|24|0|h11;Road Crew Regular|12|0|c11;RoadTripPrint Medium|8|0|s11;Roben Elegante Script|10|0|m11;Roben Elegante Serif|12|0|m11;Roboto Black|8|0|s11;Roboto Black Italic|8|0|s11;Roboto Bold|8|0|s11",
    "Roboto Bold Italic|8|0|s11;Roboto Condensed Black|8|0|s11;Roboto Condensed Black Italic|8|0|s11;Roboto Condensed Bold|8|0|s11;Roboto Condensed Bold Italic|8|0|s11;Roboto Condensed ExtraBold|8|0|s11;Roboto Condensed ExtraBold Italic|8|0|s11;Roboto Condensed ExtraLight|8|0.1|s11;Roboto Condensed ExtraLight Italic|8|0.1|s11;Roboto Condensed Italic|8|0|s11;Roboto Condensed Light|8|0.1|s11;Roboto Condensed Light Italic|8|0.1|s11;Roboto Condensed Medium|8|0|s11;Roboto Condensed Medium Italic|8|0|s11;Roboto Condensed Regular|8|0|s11;Roboto Condensed SemiBold|8|0|s11;Roboto Condensed SemiBold Italic|8|0|s11;Roboto Condensed Thin|8|0.1|s11;Roboto Condensed Thin Italic|8|0.1|s11;Roboto Italic|8|0|s11;Roboto Light|8|0.1|s11;Roboto Light Italic|8|0.1|s11;Roboto Medium|8|0|s11;Roboto Medium Italic|8|0|s11;Roboto Mono Bold|8|0|s11;Roboto Mono Bold Italic|8|0|s11;Roboto Mono ExtraLight|8|0.1|s11;Roboto Mono ExtraLight Italic|8|0.1|s11;Roboto Mono Italic|8|0|s11;Roboto Mono Light|8|0.1|s11;Roboto Mono Light Italic|8|0.1|s11;Roboto Mono Medium|8|0|s11;Roboto Mono Medium Italic|8|0|s11;Roboto Mono Regular|8|0|s11;Roboto Mono SemiBold|8|0|s11;Roboto Mono SemiBold Italic|8|0|s11;Roboto Mono Thin|8|0.1|s11;Roboto Mono Thin Italic|8|0.1|s11;Roboto Regular|8|0|s11;Roboto Slab Bold|8|0|b11;Roboto Slab Light|8|0|b11;Roboto Slab Regular|8|0|b11;Roboto Thin|8|0.1|s11;Roboto Thin Italic|8|0.1|s11;Rochemont|12|0|h11",
    "Rockeby Script One Bold|10|0|c11;Rocking Horse|12|0|h11;Rockwell Bold|8|0|b11;Rockwell Regular|8|0|b11;Rodeo Cowgirls|9|0|h11;Rodetta|8|0.25|m11;Rodetta Rossie Script|12|0|m11;Rollgates Luxury Italic|8|0|s11;Rollgates Luxury Regular|8|0|s11;Rolling Pen Basic One|10|0.1|c11;Rolling Pen Basic Two|10|0.1|c11;Rolling Pen Complete|10|0.1|c11;Rolling Pen Curly|10|0.1|c11;Romance Sunday|16|0|h11;Romans R Examples Long Serif|7|0|r11;Romantic Italic|25|0|h00;Romantic Regular|25|0|h00;Romantique Classico Regular|25|0|d00;Romeral|8|0|b11;Ronachy Italic|10|0.1|n11;Ronachy Regular|10|0.1|n11;Rondal Bold|9|0|r11;Rondal Regular|10|0|r11;Rondal Semibold|9|0|r11;Roper Press Heavy|9|0|d11;Roper Press Light|9|0|d11;Rosalia|12|0.1|d11;RosaliaItalic Italic|9|0.1|r11;RosaliaRegular Regular|9|0.1|r11;Rosalina|18|0|h11;Rose Mary Regular|19|0|h11;Rose Orchard Garden Bold|12|0|c11;Rose Orchard Garden Regular|12|0.1|c11;Roseberry Beatrice|14|0|c11;Roseberry Beatrice Swashes|14|0|c00;Roseblade|13|0|d10;Rosefield Alt Regular|17|0|h11;Rosefield Regular|17|0|h11;Roselife|20|0|c11;Rosella Deco|7|0|d11;Rosella Engraved|7|0|d11;Roselyne Script|26|0.1|c11;Roseritta Regular|8|0|r11;Roseritta Standard|8|0|r11;Rotterburg Stylish Display|9|0|r11",
    "Rough Puff|9|0|h11;Roxale Story Calligraphy|9|0|r11;Roxale Story Italic|9|0|r11;Roxale Story Regular|9|0|r11;Roxie Rossa|9|0|r11;Royal Castle Black|9|0|s11;Royal Castle Bold|9|0|s11;Royal Castle Extra Black|9|0|s11;Royal Castle ExtraBold|9|0|s11;Royal Castle Medium|9|0|s11;Royal Castle Regular|9|0|s11;Royal Castle SemiBold|9|0|s11;Royale 30|13|0|d11;Royale Couture Sans|8|0|m11;Royale Couture Script|15|0|m11;Royale Couture Serif|8|0|m11;Rufina Bold|8|0|r11;Rufina Regular|8|0|r11;Rumble Brave|10|0|m11;Rumble Brave Outline|10|0|m11;Rumble Brave Rough|10|0|m11;Rumble Brave Rough Script Italic|12|0|m11;Rumble Brave Script Italic|12|0|m11;Rumble Brave Shadow 3D|10|0|m10;Ruminate Alternate|10|0.1|r11;Ruminate Italic|10|0.1|r11;Ruminate Regular|10|0.1|r11;Run Wild|14|0|c11;Runalto|9|0|r11;Rushistly|12|0|c11;Rushistly Ornaments|12|0|o00;Rust and Nails Regular|10|0|b11;Rust and Nails Rough|10|0|b10;Rusty Bucket|14|0|h11;Rye Regular|12|0|d10;Rylan Serif|8|0|r11;SA Nevada|8|0|s00;SA Verona|9|0.1|r11;Sabon LT Std Roman|8|0|r11;Sackers Open Antique Regular|12|0|d11;Sacred Letter Regular|16|0.1|c11;Saint Agnes|14|0|h11;Saint Amour Regular|27|0.1|c11;Saint Viet Regular|27|0|c11;Saissant|31|0.1|c11",
    "Sallie|17|0|h11;Salonikia VKF|8|0|h11;Saloon Girl|11|0|d11;Salted Caramel|15|0|c11;Salted Mocha|14|0|c00;Salty Dish Sans|8|0|m11;Salty Dish Script|9|0|m11;Salty Feathers|19|0|h11;Salvalyn|9|0.1|r11;Samshel Alt Regular|17|0.1|h00;Samshel Regular|19|0.1|h00;Samshen Alt Regular|17|0.1|h00;Samshen Regular|19|0.1|h00;Sanchez Italic|8|0|b11;Sanchez Regular|8|0|b11;Sancreek Regular|8|0|d10;Sanrossi Script Italic|16|0.1|c11;Santa Fe Spring|13|0|h11;Santorini Regular|12|0|h10;Sarcastic Inline|12|0|d11;Sarcastic Regular|12|0|d11;Sarina Regular|9|0|c11;Sarlotte Bold|10|0|r11;Sarlotte Bold Italic|10|0|r11;Sarlotte Italic|10|0|r11;Sarlotte Regular|10|0|r11;Satisfy Regular|10|0|c11;Saturday Champagne|22|0|c11;Saturday Vibes|18|0|h11;Saudagar|9|0.1|s11;Savannah Alternate|18|0|c11;Savannah Regular|22|0|c11;Savate Black|9|0|d11;Savate Black Italic|9|0|d11;Savate Bold|9|0|d11;Savate Bold Italic|9|0|d11;Savate Extra Bold|9|0|d11;Savate Extra Bold Italic|9|0|d11;Savate Extra Light|8|0.1|d11;Savate Extra Light Italic|8|0.1|d11;Savate Italic|8|0|d11;Savate Light|8|0|d11;Savate Light Italic|8|0|d11;Savate Medium|8|0|d11;Savate Medium Italic|8|0|d11",
    "Savate Regular|8|0|d11;Savate SemiBold|8|0|d11;Savate SemiBold Italic|8|0|d11;Scallion|17|0|c11;Scheherazade Bold|10|0|r11;Scheherazade Regular|10|0|r11;Schooner Script|21|0.1|c11;Scoder Hand|8|0|h00;Scotch Roman MT Std Italic|9|0|r11;Scotch Roman MT Std Regular|9|0|r11;Scrumptious One|23|0|h11;Scrumptious Three|23|0|h11;Scrumptious Two|23|0|h11;Seaspray|9|0.1|d00;Sebastian Bobby Alt|20|0|h11;Sebastian Bobby Alt Slanted|20|0|h11;Sebastian Bobby Regular|19|0|h11;Sebastian Bobby Slanted|19|0|h11;Segatha|13|0.2|c11;Selfie Light|15|0|c11;Selfie Regular|15|0|c11;Sen Bold|9|0|s11;Sen Extra Bold|9|0|s11;Sen Regular|9|0|s11;Senja Mentari|25|0.1|c11;Senja Santuy|15|0|h11;Serameyer|17|0.1|h11;Serlio Regular|11|0|r11;Sexsmith Regular|11|0|n11;SF Collegiate Regular|15|0|d00;SF Collegiate Solid Regular|11|0|d00;SF Kingston Black|9|0|d11;SF Kingston Bold|9|0|d11;SF Kingston Extra Light|11|0|d11;SF Kingston Light|11|0|d11;SF Kingston Medium|10|0|d11;SF Kingston Regular|10|0|d11;SG Sunblum Regular|11|0|d11;Shallou|15|0.1|h11;Shameless Deluxe|15|0.1|c11;Shanika Regular|19|0|c11;Sheer Beauty Regular|15|0.1|c11;Sheilova Script|15|0|c11;Shelley Allegro Script|14|0.1|c11;Sheraton Script|13|0.1|c11",
    "Sherin Brush Script Regular|15|0|h11;Shopping Script|27|0.2|c10;Shorelines Script Bold|8|0|m11;Shorelines Script Light|8|0|m11;Shortblack|18|0|h11;Showcase Script|12|0.1|c10;Showguide Normal|12|0|d00;Shrikhand|10|0|r11;Shutter Stone Bold|18|0|h11;Shutter Stone Italic|18|0|h11;Shutter Stone Regular|18|0|h11;Sidaghis|14|0|c11;Signatie|11|0|h11;Signature Flavour ALT|21|0|h11;Signature Flavour Regular|21|0|h11;Signature Flavour Slant|21|0|h11;Signature Flavour Slant ALT|21|0|h11;Signika Bold|8|0|s11;Signika Light|8|0|s11;Signika Regular|8|0|s11;Signika Semibold|8|0|s11;Silenter|17|0.1|c11;Silk Serif Bold|8|0.1|r11;Silk Serif Regular|8|0.1|r11;Silk Serif SemiBold|8|0.1|r11;Silkscreen Bold|8|0|d11;Silkscreen Normal|9|0|d11;Silver South Script|19|0|m11;Silver South Script Alternate|19|0|m11;Silver South Script Ligatures|19|0|m00;Silver South Serif|7|0.1|m11;Silver South Serif Lowercase|8|0.1|m11;Silverkids|11|0|h00;Simphony Cinta Sans|11|0|m11;Simphony Cinta Script|18|0|m11;Simple Beauty Alt Regular|17|0|h11;Simple Beauty Regular|16|0|h11;Simple Serenity Script|20|0|m11;Simple Serenity Serif|9|0|m11;Simplicity Angela|29|0.1|c11;Sketchbook Set Two|23|0|h11;Skinny Joe Bold|9|0.1|d11;Skinny Joe Light|9|0.1|d11;Skinny Joe Medium|9|0.1|d11;Skinny Joe Regular|9|0.1|d11",
    "Skinny Joe Thin|9|0.2|d11;Skitch Fill|9|0|h00;Skitch Regular|9|0|h11;Skylight Bold|9|0|s11;Skylight Regular|9|0|s11;Slight Regular|10|0.2|c11;Sloop Script One|14|0.1|c11;Small Business Club Display|15|0|m11;Small Business Club Script|13|0|m11;Smoothie|14|0|h11;Snell Roundhand|11|0.1|c11;Soage Modern|9|0|r11;Sofa Sans Hand Monoline|8|0|s11;Sofa Sans Hand Regular|8|0|s11;Sofia Pro Bold|9|0|s11;Sofia Pro Regular|9|0|s11;Sofia Pro Semi Bold|9|0|s11;Sokatiga|25|0|c11;Solasta|16|0.1|h11;Solidaritha Script|14|0.3|c11;Solmet Brush|14|0|h00;Solo Bold|9|0|s11;Solo Italic Bold|9|0|s11;Solo Italic Regular|9|0|s11;Solo Outline Regular|14|0|s11;Solo Regular|9|0|s11;Somerset Garden Regular|15|0|c11;Somersette Script|13|0.1|h11;Sonata Serif Regular|10|0|r11;Songstar Italic|22|0.1|c11;Songstar Ligature|22|0.1|c00;Songstar Ligature Italic|22|0.1|c00;Songstar Regular|22|0.1|c11;Sophia EXT Bold|16|0|c10;Sophia EXT Medium|16|0|c10;Sophia EXT Regular|16|0|c10;Sophia Martini|8|0.1|c11;Sophia Ronald|25|0.1|c11;Sophia Script Bold|16|0|c10;Sophia Script Extra Bold|16|0|c10;Sophia Script Medium|16|0.1|c10;Sophia Script Regular|16|0.1|c10;Sophie Comic Regular|12|0|h00;Sophiscated Regular|17|0|c11;Soulbeams Regular|16|0.1|c11",
    "Soulmater|25|0.1|c11;Source Serif Pro Bold|8|0|r11;Source Serif Pro Bold Italic|8|0|r11;Source Serif Pro Italic|8|0|r11;Source Serif Pro Regular|8|0|r11;Source Serif Pro SemiBold|8|0|r11;Source Serif Pro SemiBold Italic|8|0|r11;South and North Sans|12|0|m11;South and North Solid|19|0|m11;South Rose|11|0|d00;South Wind Script|19|0|h11;South Wind Script 1 No Ligatures|19|0|h11;South Wind Script 2 Alternates 1|19|0|h11;South Wind Script 3 Alternates 2|19|0|h11;South Wind Script 4 Alternates 3|19|0|h11;South Wind Script Italic|19|0|h11;Southern Margarita|28|0.2|c11;Space Mono Bold|9|0|s11;Space Mono Bold Italic|9|0|s11;Space Mono Italic|9|0|s11;Space Mono Regular|9|0|s11;Special Elite|8|0|b11;Sporting Grotesque Gras|7|0|s11;Sporting Grotesque Normal|7|0|s11;Sprimosk Regular|8|0|h11;Sprout Sans Serif|13|0.1|n11;Square Peg|15|0|h11;SS Nickson Eight|12|0|m11;SS Nickson Five|8|0|s11;SS Nickson Four|7|0|r11;SS Nickson One|11|0|r11;SS Nickson Seven|13|0|c11;SS Nickson Six|10|0|s11;SS Nickson Three|12|0|s11;SS Nickson Two|8|0|s11;Staiger|24|0|c11;Stalemate|18|0|c11;Stanley|5|0|d00;Starlit Drive|22|0|h11;Stateface|0|0|o00;Stay Classy Duo Script|16|0|m11;Stay Classy Duo Script Brush|16|0|m11;Stay Classy Duo Serif|8|0|m11;Stay Dreaming|17|0|h11;Stay Dreaming Alt|17|0|h11",
    "Steelfish Regular|11|0|n11;Stickwithu Regular|18|0|h11;Sticky Lollipop|12|0|h11;Stigmature|13|0|h11;Stitches|18|0|d10;STIX Two Text Italic|9|0|r11;STIX Two Text Regular|9|0|r11;Stoic|15|0|c11;Stolen Love Black|10|0|r11;Stolen Love Bold|10|0|r11;Stolen Love Extra Bold|10|0|r11;Stolen Love Light|10|0|r11;Stolen Love Regular|10|0|r11;Stolen Love Rough|10|0|r11;Stone Harbour Italic|11|0|h10;Stone Harbour Regular|11|0|h10;Stone Harbour Swash|0|0|o00;Storyteller Sans Condensed Contrast Bold|10|0|s11;Storywells|14|0|c11;Strangelove Text|15|0.3|h11;Stranger Inline|9|0|m11;Stranger Regular|9|0|m11;Stranger Script Caps|10|0|m11;Stranger Script Inline|10|0|m10;Stranger Script Texture|10|0|m11;Stranger Slim|10|0|m11;Stranger Slim Texture|10|0|m11;Stranger Texture|9|0|m11;Stranger Wide|7|0|m11;Stranger Wide Texture|7|0|m11;Strawberry Dreams|9|0|m11;Strawberry Dreams Alternate|9|0|m11;Strawberry Dreams Block|9|0|m11;Stud|7|0|b11;Stuyvesant|14|0.1|d00;Styled Concept|21|0|h11;Stylish Brush|14|0|c11;Stylish Calligraphy|15|0.1|c11;Stylish Delight|9|0.1|d11;Suddenly Bold|18|0|h11;Suddenly Italic|18|0|h11;Suddenly Regular|18|0|h11;Sue Ellen Francisco|10|0|h11;Sugary Pancake|8|0|h11;Sulphur Point Bold|8|0|s11",
    "Sulphur Point Light|8|0.1|s11;Sulphur Point Regular|8|0|s11;Summer Friday|10|0|h11;Summer Vibes Bold|10|0|h00;Summer Vibes Light|10|0|h00;Summer Vibes Regular|10|0|h00;Summer Vibes Solid|9|0|h11;Summer Wave|11|0|c11;Sundays|9|0.3|r11;Sunydale Regular|14|0|h11;Sunydale Serif|10|0|h11;Super Fantastic Regular|12|0|h11;Svarga|9|0.1|r11;Swanish|26|0|c11;Swanish Two|26|0|c11;Sweater Weather|12|0|h11;Sweet and Salty|11|0|d11;Sweet Apricot|13|0|h11;Sweet Autumn Regular|9|0|m11;Sweet Autumn Script|10|0|m11;Sweet Lilly|13|0|h00;Sweet Lollipop|12|0|h11;Sweet Water|11|0|h00;Sweet Waves Regular|18|0|c11;Sydney Alternate|14|0|m11;Sydney Regular|14|0|m11;Sydney Sans Serif|9|0|s11;Symphony Script|17|0.1|c11;Synopsis Deco One|13|0|r11;Synopsis Deco Two|13|0|r11;Synopsis Solid|13|0|r11;Taken By Vultures|25|0|h11;Taken By Vultures Alternates|25|0|h11;Tall Dark and Handsome|12|0|n11;Tamoro Script Black|10|0|c11;Tamoro Script Bold|10|0|c11;Tamoro Script Regular|10|0.1|c11;Tamoro Script Thin|10|0.1|c11;Tant Gertrud Regular|16|0|d10;Telegraphem Regular|7|0|s11;Ten Pounds|9|0|r11;Tenez Bold|9|0|r11;Tenez Bold Italic|9|0|r11;Tenez Italic|9|0|r11;Tenez Light|9|0|r11",
    "Tenez Light Italic|9|0|r11;Tenez Reguar|9|0|r11;Tenor Sans|8|0|s11;Texas Hero|12|0.1|c11;TF Hillmark|16|0|h11;Thankful Display Filigree|7|0|m00;Thankful Display Plain|7|0|m00;Thankful Display Rough|7|0|m00;Thankful Display Shadow|7|0|m00;Thankful Extras Catchwords|0|0|o00;Thankful Extras Centers|0|0|o00;Thankful Extras Sides|0|0|o00;Thankful Modern Decorative|7|0|m00;Thankful Modern Filigree|7|0|m00;Thankful Modern Illuminated|7|0|m00;Thankful Modern Outline|7|0|m00;Thankful Modern Plain|7|0|m00;Thankful Modern Shadow|7|0|m00;Thankful Modern Woodcut|7|0|m00;Thankful Modern Woodcut Simple|7|0|m00;Thankful Ornate Plain|9|0|m00;Thankful Ornate Plain Pro|9|0|m00;Thankful Ornate Shaded|9|0|m00;Thankful Ornate Shaded Pro|9|0|m00;Thankful Sans Fancy|9|0|m11;Thankful Sans Plain|9|0|m11;Thankful Sans Slim|9|0|m11;Thankful Script Regular|10|0|m00;Thankful Serif Engraved|8|0|m11;Thankful Serif Regular|8|0|m11;Thankful Slab Bold|7|0|m11;Thankful Slab Bold Engraved|7|0|m11;Thankful Slab Bold Outlined|7|0|m11;Thankful Slab Regular|7|0|m11;The Artist|12|0|h00;The Billion|15|0|h11;The Billion Monoline|15|0|h11;The Coastal|21|0|h11;The Editorial Method Bold|10|0|h11;The Editorial Method Regular|10|0|h11;The Essential|11|0|c11;The Fioresque|18|0.1|h11;The Florist Handwriting|16|0|c11;The Franky Dunkey|12|0|d11;The Goblick|14|0|h10",
    "The Great Sunday|10|0|c11;The Hand Extra Black|10|0|h11;The Impressionist|10|0|h11;The Moritza Bold|18|0|c10;The Moritza Italic|18|0.1|c11;The Moritza Regular|18|0.1|c11;The Rivers Regular|9|0|s11;The Rose Atelier Bold|16|0|d11;The Rose Atelier Regular|16|0|d11;The Sangria|22|0|h11;The Seasons Light|9|0|r11;The Secret Library|6|0.1|d11;The Secret PP|14|0|c11;The Secret Regular|14|0|c11;The Secret Things|15|0|h11;The Stockholm Font|15|0|h11;The Styled Edit Ligatures|16|0|h11;The Styled Edit Regular|16|0|h11;The Stylish Babes|18|0|h11;The Wedding Script Bold|10|0.1|c10;The Wedding Script Bold Bold|10|0.1|c10;The Wedding Script Medium|10|0.1|c10;The Wedding Script Medium Medium|10|0.1|c10;The Wedding Script PT Bold|10|0.1|c10;The Wedding Script PT Medium|10|0.1|c10;The Wedding Script PT Regular|10|0.3|c10;The Wedding Script Regular|10|0.3|c10;The Wedding Script Regular Regular|10|0.3|c10;The Yoshi|12|0|h10;Theano Didot Regular|8|0|r11;TheanoModernRegular|8|0|r11;Theater Brillion Regular|11|0.1|r11;Theodore|10|0|c11;Think Pink|16|0|h11;Think Regular|10|0|s11;Thirsty Rough Bold|9|0|c11;Thirsty Rough Bold Two|9|0|c11;Thirsty Rough Light|9|0|c11;Thirsty Rough Light One|9|0|c11;Thirsty Rough Regular|9|0|c11;Thirsty Rough Regular One|9|0|c11;Thirsty Script Black|9|0|c11;Thirsty Script Regular|9|0|c11;Thirsty Soft Light|9|0|c11;Thistails Regular|12|0|m11",
    "Thistails Rough|12|0|m11;Thistails Sans Regular|8|0|m11;Thistails Sans Rough|8|0|m11;Thrift Italic|10|0|r11;Thrift Regular|10|0|r11;Thriftshop Brush Serif|10|0|d00;Thunderpants|8|0|d11;Times New Italic|9|0|r11;Times New Roman|8|0|r11;Tinos Bold|8|0|r11;Tinos Bold Italic|8|0|r11;Tinos Italic|8|0|r11;Tinos Regular|8|0|r11;Toddler Writing|9|0|h11;Tokyo Digs Trace|16|0.2|d11;Tokyo Merged|7|0|s11;Tokyo Outline|8|0|s11;Tokyo Regular|7|0|s11;Torino Modern|9|0|r11;Torple|15|0|h00;Tostada|8|0|d00;Tostada Italic|8|0|d00;Trade Gothic LT|8|0|s11;Trade Gothic LT Bold|8|0|s11;Trade Gothic LT Std Bold Condensed No. 20|8|0|s11;Trade Gothic LT Std Condensed No. 18|9|0|s11;Trajan Pro Regular|8|0|r11;Trend Sans One|8|0|m11;Trend Slab One|8|0|m11;Trendencia|20|0.1|c11;Trendsetter Alt|13|0|h11;Trendsetter Regular|13|0|h11;Triester Sans Outline|12|0|m10;Triester Sans Regular|10|0|m11;Triester Vector|22|0|m11;Tropical Brush Script|15|0|m11;Tropical Hard Brush|17|0|m11;Tropical Hard Brush Caps|14|0|m11;Tropical Monoline Script|17|0|m11;Tropical Sans|12|0|m11;Troye Sans|7|0|m11;Troye Script|14|0|m11;Troye Serif|8|0.3|m11;True North Rough Black|7|0|d11;True North Rough Inline|7|0|d11",
    "True North Textures|9|0|d11;Truelike|15|0|c11;TT Drugs Regular|7|0|s11;TT Knickerbockers Grotesk|11|0|n11;TT Ramillas Bold|8|0|r11;TT Ramillas Light|8|0|r11;TT Ramillas Medium Italic|8|0|r11;TT Rounds Condensed Regular|8|0|n11;Tuesday Script|10|0|c11;Tutti Frutti|8|0|s11;Typnic Headline Slab|8|0|b11;Typnic Headline Slab Fill|8|0.1|b11;Typnic Headline Slab Highlighted|8|0|b11;Typnic Headline Slab Inline|8|0|b11;Typnic Headline Slab Shadow|8|0|b00;Typnic Titling|7|0|d00;Ubuntu Bold|8|0|s11;Ubuntu Bold Italic|8|0|s11;Ubuntu Light|8|0|s11;Ubuntu Light Italic|8|0|s11;Ubuntu Medium|8|0|s11;Ubuntu Medium Italic|8|0|s11;Ubuntu Mono Bold|9|0|s11;Ubuntu Mono Bold Italic|9|0|s11;Ubuntu Mono Italic|9|0|s11;Ubuntu Mono Regular|9|0|s11;Ubuntu Regular|8|0|s11;Ubuntu Regular Italic|8|0|s11;Ultimate Class Script|15|0.1|c11;Unicorn Flakes|9|0|h11;Univers 45 Light Bold|8|0|s11;Unna Italic|9|0|r11;Unna Regular|9|0|r11;Urania Czech|9|0|b00;Vagabond Bold|8|0|s11;Valen Valentine Script|17|0|m11;Valen Valentine Serif|8|0|m11;Valencia Black|20|0|n00;Valencia Black Oblique|20|0|n00;Valencia Bold|20|0|n00;Valencia Bold Oblique|20|0|n00;Valencia Hairline|20|0.1|n00;Valencia Hairline Oblique|20|0.1|n00;Valencia Light|20|0|n00;Valencia Light Oblique|20|0|n00",
    "Valencia Regular|20|0|n00;Valencia Regular Oblique|20|0|n00;Valo Condensed|7|0|s11;Vanilla Ravioli|10|0|r11;Vanitas|9|0.2|s11;Vanitas Bold|9|0.1|s11;Varsity Team Bold|8|0|b11;Vedorra Stania Script|11|0|c10;Vektra|11|0|d11;Vellesa Script|18|0.1|c11;Velour Regular|9|0|r11;Vena Amoris|14|0|c11;Vendetta Bold|10|0|r11;Vendetta Medium|10|0|r11;Veneer Clean Regular|9|0|n11;Veneer Regular|10|0|d11;Veneer Two|10|0|d11;Venera 100|6|0.1|s00;Venera 300|6|0|s00;Venera 500|6|0|s00;Venera 700|6|0|s00;Venera 900|6|0|s00;Venetian 301 BT Regular|10|0|r11;Venice|10|0.1|r11;Ventura|9|0.1|c11;Vermandois|34|0.1|c11;Versailles|8|0|s11;Vevey|11|0|n11;Victoria Bold|14|0|c11;Victoria Ext|14|0|c11;Victoria Regular|14|0|c11;Victorianna Thin Italic|9|0.1|r11;Victorianna Thin Regular|9|0.1|r11;Vintage Goods|16|0|c11;Violetta Sans|7|0|m11;Violetta Script|13|0|m11;Violetta Script Alternate|13|0|m11;Violetta Script Extended|12|0|m10;Voire Display Bold|8|0.1|r11;Voire Display Extra Light|8|0.1|r11;Voire Display Light|8|0.1|r11;Voire Display Medium|8|0.1|r11;Voire Display Regular|8|0.1|r11;Volina App Regular|25|0|c10;Volt Deco V02 Bold|10|0|s11",
    "Volt Deco V02 Bold Italic|10|0|s11;Volt Deco V02 Italic|10|0|s11;Volt Deco V02 Regular|10|0|s11;Voltaire Regular|8|0|s11;Voster|8|0|s11;VTypewriter Telegram|13|0|d00;Walkway Black|8|0|s11;Walkway Bold|8|0.1|s11;Walkway Rounded|9|0|s11;Waltus|16|0.1|c10;Wanderlust Decorative Pro|13|0|h11;Washington|10|0|h00;Watercoral Regular|17|0.1|h00;Wedding Monograms Wide Back|30|0|d00;Wedding Monograms Wide Line|30|0|d00;Wendy Medium|13|0|c11;Westbury Signature Alt 1|23|0|h11;Westbury Signature Alt 2|23|0|h11;Westbury Signature Swash 1|23|0|h00;Westbury Signature Swash 2 Italic|23|0|h00;Weston Free|8|0|b00;Weston Light Free|8|0.1|b00;What I Want for Christmas|12|0|c11;Whimsical Romance Sans|12|0|m10;Whimsical Romance Script|12|0|m11;Whistlewoods Bold|14|0|h11;Whistlewoods Regular|14|0.1|h11;White Angelica Signature|10|0|c11;White Garden Regular|18|0.1|c11;White Garden Script Three|16|0.1|c11;White Garden Script Two|16|0.1|c11;White Garden Wide Regular|18|0.1|c10;White Star|11|0|h11;Wholler|16|0.1|c11;Wild and Folk Serif|7|0|r00;Wild Chance Italic|7|0|b11;Wild Chance Regular|7|0|b11;Wild Magnolia|20|0|c11;Wild Spirit|20|0|h11;Wild Spirit Alternate|20|0|h11;Wilde Rosa|9|0|r11;Wildflower|19|0|h11;WindSong Medium|13|0|c10;WindSong Regular|13|0|c10;Windsore Regular|7|0|m11",
    "Windsore Script|16|0|m11;Windsore Serif|10|0|m11;Wink Wink Cursive|15|0|m11;Wink Wink Print|7|0|m11;Winterlady|8|0.1|h11;Wisdom Script|10|0|c11;With Love Mercy|13|0|h11;Wonder Bay|12|0|c11;Wonder Garden Sans|7|0|m11;Wonder Garden Script|32|0|m11;Wonderfall Dingbats|0|0|o00;Wonderfall Script|14|0|h11;Wondershine|9|0.1|r11;Wood Font Four|16|0|d00;Work Sans Black|8|0|s11;Work Sans Bold|7|0|s11;Work Sans Extra Bold|8|0|s11;Work Sans Extra Light|7|0.1|s11;Work Sans Light|7|0|s11;Work Sans Medium|7|0|s11;Work Sans Regular|7|0|s11;Work Sans Semi Bold|7|0|s11;Work Sans Thin|7|0.1|s11;WUB Salira Regular|12|0.2|m11;WUB Salira Sans|9|0|m11;Yadon Black|8|0|s11;Yadon Bold|8|0|s11;Yadon Heavy Distorted|8|0|s11;Yadon Light|9|0|s11;Yadon Medium|9|0|s11;Yadon Regular|9|0.1|s11;Yadont Thin|9|0.1|s11;Yantramanav Black|9|0|s11;Yantramanav Bold|9|0|s11;Yantramanav Light|9|0.1|s11;Yantramanav Medium|9|0|s11;Yantramanav Regular|9|0|s11;Yantramanav Thin|9|0.1|s11;Yellowtail Regular|11|0|c11;Yeseva One|8|0|r11;Yorkshire|27|0|c10;Young Baroque Plain|23|0.1|c00;Young Morin|10|0|d10;Young Vigor Regular|13|0|m11;Young Vigor Sans|10|0|m11",
    "Your Life Bold|8|0|r11;Your Life Bold Italic|8|0|r11;Your Life Italic|8|0|r11;Your Life Light|8|0|r11;Your Life Light Italic|8|0|r11;Your Life Medium|8|0|r11;Your Life Medium Italic|8|0|r11;Your Life Regular|8|0|r11;Your Life Semibold|8|0|r11;Your Life Semibold Italic|8|0|r11;Youthness Bold|17|0|h00;Youthness Italic|17|0.1|h00;Youthness Regular|17|0.1|h00;Yuji Syuku Regular|9|0|r11;ZCOOL QingKe HuangYou|10|0|d11;Zeanica Regular|8|0|h10;Zesta Italic|7|0|r11;Zesta Light|7|0.1|r11;Zesta Medium|7|0|r11;Zesta Regular|7|0|r11;Ziernitialen|7|0|d00;Zilla Slab Bold|8|0|b11;Zilla Slab Bold Italic|8|0|b11;Zilla Slab Highlight Bold|8|0|b11;Zilla Slab Highlight Regular|8|0|b11;Zilla Slab Light|8|0|b11;Zilla Slab Light Italic|8|0|b11;Zilla Slab Medium|8|0|b11;Zilla Slab Medium Italic|8|0|b11;Zilla Slab Regular|8|0|b11;Zilla Slab Regular Italic|8|0|b11;Zilla Slab Semi Bold|8|0|b11;Zilla Slab Semi Bold Italic|8|0|b11;Zofiere Italic|9|0|r11;Zofiere Regular|9|0|r11;Zooja Light|15|0|h11;Zoxi|11|0.1|c11;ZP April Bold|10|0.1|d11;ZP April Bold Italic|10|0.1|d11;ZP April Italic|10|0.1|d11;ZP April Regular|10|0.1|d11"
  ];

  var MINTED_FONT_INDEX = null;

  function normFontKey(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/\u00e9/g, "e")
      .replace(/[^a-z0-9]/g, "");
  }

  function canonicalStyleKey(str) {
    var s = String(str || "")
      .toLowerCase()
      .replace(/\u00e9/g, "e")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/[\-_\.]+/g, " ");
    // Expand common PostScript abbreviations
    s = s
      .replace(/\b(semibd|smbd|semibold|semi bold)\b/g, "semibold")
      .replace(/\b(demibd|demibold|demi bold|demi)\b/g, "semibold")
      .replace(/\b(extbd|xbd|extrabold|extra bold)\b/g, "extrabold")
      .replace(/\b(ultlt|ultralight|ultra light)\b/g, "ultralight")
      .replace(/\b(extlt|xlt|extralight|extra light)\b/g, "extralight")
      .replace(/\b(cond|cn|condensed)\b/g, "condensed")
      .replace(/\b(obl|oblique)\b/g, "oblique")
      .replace(/\b(it|ital|italic)\b/g, "italic")
      .replace(/\b(bd|bold)\b/g, "bold")
      .replace(/\b(lt|light)\b/g, "light")
      .replace(/\b(med|medium)\b/g, "medium")
      .replace(/\b(rg|reg|rom|roman|normal|book|regular)\b/g, "regular")
      .replace(/\b(std|pro|mt|bq|ps)\b/g, " ")
      .replace(/\b\d{2}\b/g, " ");
    return s.replace(/[^a-z0-9]/g, "");
  }

  function baseFamilyKey(str) {
    var s = String(str || "")
      .toLowerCase()
      .replace(/\u00e9/g, "e")
      .replace(/[\-_\.]+/g, " ");
    s = s.replace(
      /\b(regular|bold|italic|light|medium|semibold|semi|black|thin|extra|ultra|condensed|narrow|oblique|roman|book|slant|normal|demi|heavy|std|pro|mt|lt|bq|\d{2})\b/g,
      " "
    );
    return s.replace(/[^a-z0-9]/g, "");
  }

  function buildMintedFontIndex() {
    if (MINTED_FONT_INDEX) return MINTED_FONT_INDEX;
    var exactMap = {};
    var aliasMap = {};
    var canonMap = {};
    var familyMap = {};
    var allList = [];

    var styleNames = {
      s: "sans serif",
      r: "serif",
      c: "script",
      h: "hand drawn",
      m: "multi style",
      d: "decorative",
      n: "condensed",
      b: "slab serif",
      o: "other"
    };

    function registerFontEntry(name, minSize, minStroke, styleCat, specialOk, envOk) {
      var isScript = (styleCat === "script") || looksLikeScriptFont(name);
      var spec = {
        matched: true,
        name: name,
        minSize: minSize,
        minStroke: minStroke,
        style: styleCat,
        isScript: isScript,
        specialOk: specialOk,
        envOk: envOk
      };
      allList.push(spec);

      var k = normFontKey(name);
      if (!k) return;
      exactMap[k] = spec;

      // Alias with/without trailing "regular"
      if (k.length > 7 && k.substring(k.length - 7) === "regular") {
        var stripped = k.substring(0, k.length - 7);
        if (!aliasMap[stripped]) aliasMap[stripped] = spec;
      } else {
        var withReg = k + "regular";
        if (!aliasMap[withReg]) aliasMap[withReg] = spec;
      }

      // Alias without 2-digit weight numbers (e.g., "Avenir LT Std 55 Roman")
      var noNum = normFontKey(name.replace(/\b\d{2}\b/g, ""));
      if (noNum && noNum !== k && !aliasMap[noNum]) {
        aliasMap[noNum] = spec;
      }

      var ck = canonicalStyleKey(name);
      if (ck && !canonMap[ck]) canonMap[ck] = spec;
      if (ck && ck.length > 7 && ck.substring(ck.length - 7) === "regular") {
        var ckBase = ck.substring(0, ck.length - 7);
        if (!canonMap[ckBase]) canonMap[ckBase] = spec;
      }

      var fk = baseFamilyKey(name);
      if (fk) {
        if (!familyMap[fk] || /regular|roman|book/i.test(name)) {
          familyMap[fk] = spec;
        }
      }
    }

    for (var c = 0; c < MINTED_FONT_DATA_CHUNKS.length; c++) {
      var items = MINTED_FONT_DATA_CHUNKS[c].split(";");
      for (var i = 0; i < items.length; i++) {
        var parts = items[i].split("|");
        if (parts.length < 4) continue;
        var fName = parts[0];
        var minSz = parseFloat(parts[1]) || 0;
        var minSt = parseFloat(parts[2]) || 0;
        var flags = parts[3] || "o11";
        var sCat = styleNames[flags.charAt(0)] || "other";
        var spOk = flags.charAt(1) !== "0";
        var evOk = flags.charAt(2) !== "0";
        registerFontEntry(fName, minSz, minSt, sCat, spOk, evOk);
      }
    }

    // Optional live override if doc/font_minimum_size.csv sits beside the script
    try {
      var scriptFile = new File($.fileName);
      var csvFile = new File(scriptFile.parent.fsName + "/doc/font_minimum_size.csv");
      if (csvFile.exists && csvFile.open("r")) {
        var lineIdx = 0;
        while (!csvFile.eof) {
          var line = csvFile.readln();
          lineIdx++;
          if (lineIdx <= 3 || !line) continue;
          var cols = line.split(",");
          if (cols.length >= 7 && trimStr(cols[0]).length > 0) {
            var csvName = trimStr(cols[0]).replace(/^"|"$/g, "");
            var csvMin = parseFloat(trimStr(cols[1])) || 0;
            var rawStroke = trimStr(cols[2]);
            var csvStroke = (rawStroke === "9" || rawStroke === "-") ? 0 : (parseFloat(rawStroke) || 0);
            var csvStyle = trimStr(cols[3]).toLowerCase();
            var csvSp = trimStr(cols[5]).toLowerCase() === "yes";
            var csvEv = trimStr(cols[6]).toLowerCase() === "yes";
            registerFontEntry(csvName, csvMin, csvStroke, csvStyle, csvSp, csvEv);
          }
        }
        csvFile.close();
      }
    } catch (e) {}

    MINTED_FONT_INDEX = {
      exactMap: exactMap,
      aliasMap: aliasMap,
      canonMap: canonMap,
      familyMap: familyMap,
      allList: allList
    };
    return MINTED_FONT_INDEX;
  }

  function lookupMintedFontSpec(textFont) {
    var idx = buildMintedFontIndex();
    var psName = "";
    var family = "";
    var style = "";
    try {
      if (textFont) {
        psName = textFont.name || "";
        family = textFont.family || "";
        style = textFont.style || "";
      }
    } catch (e) {}

    var displayLabel = family
      ? (style ? (family + " " + style) : family)
      : (psName || "Unknown Font");

    var candidates = [];
    if (family && style) candidates.push(family + " " + style);
    if (psName) candidates.push(psName);
    if (family) {
      candidates.push(family + " Regular");
      candidates.push(family);
    }

    // 1. Exact & direct alias lookup
    for (var i = 0; i < candidates.length; i++) {
      var k = normFontKey(candidates[i]);
      if (!k) continue;
      if (idx.exactMap.hasOwnProperty(k)) return idx.exactMap[k];
      if (idx.aliasMap.hasOwnProperty(k)) return idx.aliasMap[k];
    }

    // 2. Canonical style lookup (handles PostScript abbreviations like SemiBd, It, Cond, Std/Pro)
    for (var j = 0; j < candidates.length; j++) {
      var ck = canonicalStyleKey(candidates[j]);
      if (ck && idx.canonMap.hasOwnProperty(ck)) return idx.canonMap[ck];
    }

    // 3. Base family lookup
    var fk = baseFamilyKey(family || psName);
    if (fk && idx.familyMap.hasOwnProperty(fk)) {
      return idx.familyMap[fk];
    }

    return {
      matched: false,
      name: displayLabel,
      minSize: MIN_FONT_SIZE_STD,
      minStroke: 0,
      style: "unlisted",
      isScript: looksLikeScriptFont(displayLabel + " " + psName),
      specialOk: true,
      envOk: true
    };
  }


  // --------------------------------------------------------------------------
  // LETTERPRESS HELPERS (doc/letterpress_file_setup_layers.md,
  // doc/letterpress_file_setup_details.md, doc/wedding_letterpress_color_management.md)
  // --------------------------------------------------------------------------
  function isDieCutShapeLayerName(lName) {
    return /^(shape|die[\s\-_]*cut|die|kiss[\s\-_]*cut)$/i.test(trimStr(lName));
  }

  function isValidLetterpressLayerName(lName) {
    var s = String(lName || "");
    if (LETTERPRESS_LAYER_EXCEPTIONS.hasOwnProperty(s) && LETTERPRESS_LAYER_EXCEPTIONS[s] === true) {
      return true;
    }
    // Standard Pantone Solid Uncoated layer naming: numerals + "U" (no spaces, capital U, e.g. 7764U, 2178U, 877U)
    if (/^[0-9]+[A-Za-z0-9]*U$/.test(s) && !/UP$/i.test(s)) {
      return true;
    }
    return false;
  }

  function diagnoseLetterpressLayerName(lName) {
    var s = String(lName || "");
    if (/^blind\s*deboss\s*u$/i.test(s)) {
      return 'Layer "' + s + '" must be named "BlindDeboss" (no "U" is included in the Blind Deboss layer name).';
    }
    if (/blind\s*deboss/i.test(s) && s !== "BlindDeboss") {
      return 'Layer "' + s + '" must be named "BlindDeboss" (exact exception name: no spaces, no "U").';
    }
    if (/neutral\s*black|soft\s*black/i.test(s) && s !== "NeutralBlackU") {
      return 'Layer "' + s + '" must be named "NeutralBlackU" (exception name for Neutral Black / Soft Black).';
    }
    if (/warm\s*gr[ae]y|graphite/i.test(s) && s !== "WarmGray11U") {
      return 'Layer "' + s + '" must be named "WarmGray11U" (exception name for Warm Gray / Graphite).';
    }
    if (/UP$/i.test(s)) {
      return 'Layer "' + s + '" uses a Pantone Bridge ("UP") suffix -- Letterpress layers must use Solid Uncoated ("U") spot colors.';
    }
    if (/background|^bg$/i.test(s)) {
      return 'Delete extra background layer "' + s + '" (move any guides to the bottom of one of the color layers).';
    }
    if (/guides?/i.test(s)) {
      return 'Move guides from layer "' + s + '" to the bottom of one of the color layers and delete "' + s + '".';
    }
    if (/\s/.test(s) || /-/.test(s)) {
      return 'Layer "' + s + '" contains spaces or color names -- rename to the Pantone code only with no spaces (e.g., "2041U", "2178U", "NeutralBlackU", "WarmGray11U", or "BlindDeboss").';
    }
    return 'Improperly named layer "' + s + '" -- must be Pantone code with no spaces ending in "U" (or exception: NeutralBlackU, WarmGray11U, BlindDeboss).';
  }

  // Extracts the canonical Letterpress layer code from an Illustrator Spot Swatch name
  // e.g. "Merlot - 2041 U" -> "2041U", "Matte Silver 877 U" -> "877U",
  //      "Neutral Black - NeutralBlackU" / "Soft Black" -> "NeutralBlackU",
  //      "Warm Gray 11 U" / "Graphite" -> "WarmGray11U", "Blind Deboss" -> "BlindDeboss"
  function extractPantoneLayerCodeFromSpotName(spotName) {
    var s = trimStr(spotName);
    if (!s) return null;
    if (/blind\s*deboss/i.test(s)) return "BlindDeboss";
    if (/neutral\s*black|soft\s*black/i.test(s)) return "NeutralBlackU";
    if (/warm\s*gr[ae]y|graphite/i.test(s)) return "WarmGray11U";
    var m = s.match(/\b(\d{2,5})\s*(U|UP)\b/i) || s.match(/(\d{2,5})(U|UP)$/i);
    if (m) {
      return m[1] + m[2].toUpperCase();
    }
    return null;
  }

  // Checks if a TextFrame is inside the locked & hidden "editable" group on a visible Letterpress layer
  // so that font sizes, strokes, and copy inside the "editable" group are still audited after outlining!
  function isInsideLetterpressEditableGroup(item) {
    try {
      if (!item || !item.layer || !item.layer.visible) return false;
      if (item.layer.name === SAFETY_GUIDE_LAYER_NAME) return false;
      var cur = item.parent;
      var foundEditableGroup = false;
      while (cur && cur.typename !== "Layer" && cur.typename !== "Document") {
        if (cur.typename === "GroupItem") {
          if (/^editable$/i.test(trimStr(cur.name)) || (cur.locked && cur.hidden)) {
            foundEditableGroup = true;
          }
        }
        cur = cur.parent;
      }
      return foundEditableGroup;
    } catch (e) {
      return false;
    }
  }

  // Returns the required minimum stroke weight for a font in Letterpress mode
  // per doc/letterpress_file_setup_details.md:
  // - Burgues Script: 0.3 pt stroke
  // - Mrs. Eaves: 0.2 pt stroke
  // - Engravers MT: 0.1 pt stroke
  // - General Letterpress fonts: >= 0.1 pt stroke (or higher if Minted Font Minimums specifies > 0.1 pt)
  function getLetterpressMinStroke(fontName, fontSpec) {
    var lower = String(fontName || "").toLowerCase();
    var sheetStroke = (fontSpec && fontSpec.matched && fontSpec.minStroke > 0) ? fontSpec.minStroke : 0;
    if (lower.indexOf("burgues") !== -1) return Math.max(0.3, sheetStroke);
    if (/mrs\.?\s*eaves/.test(lower)) return Math.max(0.2, sheetStroke);
    if (lower.indexOf("engravers mt") !== -1 || lower.indexOf("engraversmt") !== -1) return Math.max(0.1, sheetStroke);
    return Math.max(MIN_LETTERPRESS_TEXT_STROKE, sheetStroke);
  }

  // Auto-detects Product Mode from document layer structure
  function autoDetectProductMode() {
    var hasFoilArtworkLayer = false;
    var nonGuideLayerCount = 0;
    var pantoneLayerCount = 0;
    var shapeLayerCount = 0;
    var hasCompoundAndEditable = false;

    for (var i = 0; i < doc.layers.length; i++) {
      var lyr = doc.layers[i];
      var lName = lyr.name;
      if (lName === SAFETY_GUIDE_LAYER_NAME) continue;
      nonGuideLayerCount++;

      if (lName === "id:foil_artwork") {
        hasFoilArtworkLayer = true;
      }
      if (isValidLetterpressLayerName(lName)) {
        pantoneLayerCount++;
      } else if (isDieCutShapeLayerName(lName)) {
        shapeLayerCount++;
      }

      // Also detect Letterpress if a layer has both a compound path and an "editable" group
      try {
        var hasCp = (lyr.compoundPathItems.length > 0);
        var hasEd = false;
        for (var g = 0; g < lyr.groupItems.length; g++) {
          if (/^editable$/i.test(trimStr(lyr.groupItems[g].name))) {
            hasEd = true;
            break;
          }
        }
        if (hasCp || hasEd) hasCompoundAndEditable = true;
      } catch (e) {}
    }

    if (hasFoilArtworkLayer) return "Custom Foil Text";
    if (pantoneLayerCount > 0 && (pantoneLayerCount + shapeLayerCount) === nonGuideLayerCount) {
      return "Standard Letterpress";
    }
    if (hasCompoundAndEditable && pantoneLayerCount > 0) {
      return "Standard Letterpress";
    }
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
            mismatches.push({
              message: '"' + match[0] + '" -> ' + match[2] + " " + dayNum + ", " + yearNum + " is actually a " + capActual,
              rawMatch: match[0]
            });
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
      issues.push({
        message: '4-digit Zip Code "' + zm[0] + '" (check for missing digit or leading 0)',
        rawMatch: zm[0]
      });
    }
    return issues;
  }

  // Checks for accidental repeated words (e.g., "in the the garden" or "at at 5:00")
  function checkRepeatedWords(text) {
    var issues = [];
    var repeatRegex = /\b(the|in|at|to|of|for|on|and|with|is|it|you|we|our|your|that|this)\s+\1\b/ig;
    var rm;
    while ((rm = repeatRegex.exec(text)) !== null) {
      issues.push({
        message: 'Accidental repeated word: "' + rm[0] + '"',
        rawMatch: rm[0]
      });
    }
    return issues;
  }

  // Common stationery and wedding typography spelling errors
  var COMMON_STATIONERY_TYPOS = {
    "accomodate": "accommodate",
    "accomodation": "accommodation",
    "accomodations": "accommodations",
    "seperate": "separate",
    "recieve": "receive",
    "recieved": "received",
    "untill": "until",
    "occured": "occurred",
    "defanitely": "definitely",
    "definitly": "definitely",
    "tommorow": "tomorrow",
    "tommorrow": "tomorrow",
    "fourty": "forty",
    "truely": "truly",
    "restaraunt": "restaurant",
    "febuary": "february",
    "wedensday": "wednesday",
    "embarass": "embarrass",
    "millenium": "millennium",
    "greatfully": "gratefully",
    "attendence": "attendance",
    "ceromony": "ceremony"
  };

  function checkCommonTypos(text) {
    var issues = [];
    var wordRegex = /\b[A-Za-z]{3,}\b/g;
    var wm;
    while ((wm = wordRegex.exec(text)) !== null) {
      var lower = wm[0].toLowerCase();
      if (COMMON_STATIONERY_TYPOS.hasOwnProperty(lower)) {
        issues.push({
          message: 'Possible misspelling: "' + wm[0] + '" -> did you mean "' + COMMON_STATIONERY_TYPOS[lower] + '"?',
          rawMatch: wm[0]
        });
      }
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
        message: 'No comma needed between month/holiday and year: "' + m[1] + ", " + m[2] + '" -> "' + m[1] + " " + m[2] + '"',
        rawMatch: m[1] + ", " + m[2]
      });
    }

    // Rule 2: Inverted date with comma (e.g., "19 January, 2026" or "19, January 2026")
    var invertedDateCommaRegex = /\b(\d{1,2})(?:,\s*|\s+)(January|February|March|April|May|June|July|August|September|October|November|December),\s*(\d{4})\b/ig;
    while ((m = invertedDateCommaRegex.exec(text)) !== null) {
      findings.push({
        category: "Proof Guide / Date",
        message: 'No comma needed in inverted date: "' + m[0] + '" -> "' + m[1] + " " + m[2] + " " + m[3] + '"',
        rawMatch: m[0]
      });
    }

    // Rule 3: 2-line address with trailing comma at the end of the street line
    var twoLineAddrCommaRegex = /(\d+\s+[^\r\n,]+),\s*[\r\n]+\s*([A-Za-z\.\s]+,\s*[A-Z]{2}\s+\d{5})/g;
    while ((m = twoLineAddrCommaRegex.exec(text)) !== null) {
      findings.push({
        category: "Proof Guide / Address",
        message: '2-line address should not have a comma at the end of the street line: "' + trimStr(m[1]) + ',"',
        rawMatch: m[1] + ","
      });
    }

    // Rule 4: "o'clock" used with "half past" or non-exact hour minutes
    if (/\bhalf[\s\-]+past\s+[a-z]+\s+o['\u2019]clock\b/i.test(text) ||
        /\b(?:fifteen|twenty|thirty|forty|forty[\s\-]?five|fifty)\s+o['\u2019]clock\b/i.test(text)) {
      findings.push({
        category: "Proof Guide / Time",
        message: "\"o'clock\" should only be used with exact hours (never with \"half past\" or minutes).",
        rawMatch: "o'clock"
      });
    }

    // Rule 5: "half-past" with a hyphen
    if (/\bhalf-past\b/i.test(text)) {
      findings.push({
        category: "Proof Guide / Time",
        message: '"Half past" are separate words and should not have a hyphen ("half-past" -> "half past").',
        rawMatch: "half-past"
      });
    }

    // Rule 6: Company & Registry spelling/formatting
    if (/\bWilliams\s+Sonoma\b/i.test(text)) {
      findings.push({
        category: "Proof Guide / Registry",
        message: 'Registry formatting: "Williams Sonoma" should be hyphenated as "Williams-Sonoma".',
        rawMatch: "Williams Sonoma"
      });
    }
    if (/\bCrate\s*&\s*Barrel\b/i.test(text)) {
      findings.push({
        category: "Proof Guide / Registry",
        message: 'Registry formatting: "Crate & Barrel" should be spelled out as "Crate and Barrel".',
        rawMatch: "Crate & Barrel"
      });
    }
    if (/\bBed\s+Bath\s+and\s+Beyond\b/i.test(text)) {
      findings.push({
        category: "Proof Guide / Registry",
        message: 'Registry formatting: "Bed Bath and Beyond" should use ampersand: "Bed Bath & Beyond".',
        rawMatch: "Bed Bath and Beyond"
      });
    }
    if (/\bbuy\s+buy\s+baby\b/i.test(text)) {
      findings.push({
        category: "Proof Guide / Registry",
        message: 'Registry formatting: "buy buy baby" should be formatted as "buybuyBaby".',
        rawMatch: "buy buy baby"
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

  // Detects text strings, concatenated words, and phrases missing spaces
  function checkNoSpacesText(text) {
    var issues = [];
    if (!text || text.length === 0) return issues;

    // Remove URLs and emails so they don't produce false positive no-spaces matches
    var cleanedText = text
      .replace(/https?:\/\/[^\s]+/gi, "")
      .replace(/www\.[^\s]+/gi, "")
      .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "");

    // 1. Lowercase followed immediately by uppercase without a space (CamelCase / PascalCase)
    // E.g. "SaveTheDate", "DinnerAndDancing", "TogetherWithTheirFamilies", "MrAndMrs"
    // Whitelist common brands/exceptions
    var camelRegex = /\b(?!(?:iPhone|iPad|iPod|eBay|MacBook|Minted)\b)([A-Za-z]*[a-z][A-Z][A-Za-z]*)\b/g;
    var cMatch;
    while ((cMatch = camelRegex.exec(cleanedText)) !== null) {
      var cWord = cMatch[1];
      if (/[a-z][A-Z]/.test(cWord)) {
        issues.push({
          message: 'Missing space between words (CamelCase): "' + cWord + '"',
          rawMatch: cWord
        });
      }
    }

    // 2. Missing space after punctuation before a letter
    // E.g. "Saturday,September", "Denver,CO", "Dinner;Dancing", "RSVP:October"
    var punctRegex = /\b([A-Za-z0-9]+[,;!?][A-Za-z]+)\b/g;
    var pMatch;
    while ((pMatch = punctRegex.exec(cleanedText)) !== null) {
      issues.push({
        message: 'Missing space after punctuation: "' + pMatch[1] + '"',
        rawMatch: pMatch[1]
      });
    }

    // Period without space before a capitalized word (excluding web extensions)
    var periodRegex = /\b([A-Za-z]{3,}\.[A-Z][a-z]+)\b/g;
    var perMatch;
    while ((perMatch = periodRegex.exec(cleanedText)) !== null) {
      if (!/\.(?:com|org|net|edu|gov|io|co|uk|ca)\b/i.test(perMatch[1])) {
        issues.push({
          message: 'Missing space after period: "' + perMatch[1] + '"',
          rawMatch: perMatch[1]
        });
      }
    }

    // 3. Concatenated word and number without space
    // E.g. "September23", "October2024", "2024Reception" (excluding ordinals like 1st, 2nd, 3rd, 4th)
    var wordNumRegex = /\b([A-Za-z]{3,}\d{1,4})\b/g;
    var wnMatch;
    while ((wnMatch = wordNumRegex.exec(cleanedText)) !== null) {
      issues.push({
        message: 'Missing space between word and number: "' + wnMatch[1] + '"',
        rawMatch: wnMatch[1]
      });
    }

    var numWordRegex = /\b(\d{1,4}(?!(?:st|nd|rd|th)\b)[A-Za-z]{3,})\b/gi;
    var nwMatch;
    while ((nwMatch = numWordRegex.exec(cleanedText)) !== null) {
      issues.push({
        message: 'Missing space between number and word: "' + nwMatch[1] + '"',
        rawMatch: nwMatch[1]
      });
    }

    // 4. Common stationery phrases concatenated without spaces (case-insensitive, catches ALL-CAPS too!)
    var stationeryPhrases = [
      { regex: /\b(save\s*the\s*date|savethedate)\b/i, label: "Save the Date" },
      { regex: /\b(togetherwith(?:their)?families)\b/i, label: "Together with their families" },
      { regex: /\b(receptiontofollow)\b/i, label: "Reception to follow" },
      { regex: /\b(dinneranddancing(?:tofollow)?)\b/i, label: "Dinner and dancing" },
      { regex: /\b(mrandmrs)\b/i, label: "Mr. and Mrs." },
      { regex: /\b(honorofyourpresence|honourofourpresence)\b/i, label: "Honor of your presence" },
      { regex: /\b(pleasersvp|rsvpby)\b/i, label: "Please RSVP" },
      { regex: /\b(formalinvitation|cordiallyinvited)\b/i, label: "Formal invitation" },
      { regex: /\b(happilyeverafter)\b/i, label: "Happily ever after" },
      { regex: /\b(celebratewithus)\b/i, label: "Celebrate with us" },
      { regex: /\b(cocktailhour)\b/i, label: "Cocktail hour" },
      { regex: /\b(blacktieoptional|blacktie)\b/i, label: "Black tie" },
      { regex: /\b(restofourlives)\b/i, label: "rest of our lives" },
      { regex: /\b(daysofourlives)\b/i, label: "days of our lives" },
      { regex: /\b(bestdayever)\b/i, label: "best day ever" },
      { regex: /\b(seeyouthere)\b/i, label: "see you there" },
      { regex: /\b(loveyoumore)\b/i, label: "love you more" },
      { regex: /\b(fortheloveof)\b/i, label: "for the love of" }
    ];

    for (var sp = 0; sp < stationeryPhrases.length; sp++) {
      var spObj = stationeryPhrases[sp];
      var spMatch = cleanedText.match(spObj.regex);
      if (spMatch && spMatch[0].indexOf(" ") === -1) {
        issues.push({
          message: 'Stationery phrase concatenated with no spaces ("' + spObj.label + '"): "' + spMatch[0] + '"',
          rawMatch: spMatch[0]
        });
      }
    }

    // 5. Unusually long unbroken alphabetic string (>= 18 characters) with no spaces, tabs or newlines
    var longWordRegex = /\b([A-Za-z]{18,})\b/g;
    var lwMatch;
    while ((lwMatch = longWordRegex.exec(cleanedText)) !== null) {
      var lwWord = lwMatch[1];
      var alreadyFlagged = false;
      for (var f = 0; f < issues.length; f++) {
        if (issues[f].rawMatch === lwWord) { alreadyFlagged = true; break; }
      }
      if (!alreadyFlagged) {
        issues.push({
          message: 'Long unbroken text with no spaces (' + lwWord.length + ' letters): "' + lwWord + '"',
          rawMatch: lwWord
        });
      }
    }

    // 6. Missing spaces between words with the same casing (e.g., "ourlives" -> "our lives", "OURLIVES" -> "OUR LIVES")
    var sameCaseMatches = detectSameCaseConcatenatedWords(cleanedText);
    for (var sc = 0; sc < sameCaseMatches.length; sc++) {
      var scItem = sameCaseMatches[sc];
      var scAlready = false;
      for (var sf = 0; sf < issues.length; sf++) {
        if (issues[sf].rawMatch === scItem.rawMatch) { scAlready = true; break; }
      }
      if (!scAlready) {
        issues.push(scItem);
      }
    }

    return issues;
  }

  // Lazy-initialized lookup sets for same-case missing space detection (ES3-compatible)
  var SAME_CASE_DICT_CACHE = null;

  function buildSameCaseWordDict() {
    if (SAME_CASE_DICT_CACHE) return SAME_CASE_DICT_CACHE;

    function toSet(str) {
      var map = {};
      var arr = str.split(" ");
      for (var i = 0; i < arr.length; i++) {
        if (arr[i]) map[arr[i]] = true;
      }
      return map;
    }

    // Valid English words & compounds that naturally split into two shorter words — NEVER flag these
    var exclusions = toSet(
      "about above across after afterlife aftermath afternoon aftershock aftertaste afterthought afterward afterwards " +
      "airport allay alley alliance allied alligator allocate allot allow allowance allowed alloy allude allure ally " +
      "almanac almighty almond almost alone along alongside aloof aloud already also altar alter alternate although " +
      "altitude altogether always amaze amber ambient ambition amend amenity amethyst amid amidst amiss among amongst " +
      "amount ample amplify amuse android angel anger angle angry animal ankle annex announce annual another answer " +
      "anthem antique anybody anyone anything anytime anyway anyways anywhere around assert assign assist assume " +
      "assure attach attain attempt attend attendance attended attending attends attention attest autumn autumnal " +
      "away awesome babies babysit babysitter babysitting backyard ballroom barber bare barefoot barely bargain barge " +
      "bark barley barn barnyard baron baroque barrel barren barrier barter bartender bathroom bayside beach beachside " +
      "beachfront became because become becomes bedroom before beforehand begin beginning begins behalf behave behind " +
      "behold belong belongs beloved below beneath beside besides bestman bestow bestseller between beyond birthday " +
      "birthdays birthplace blackbird blackboard blackberry blacksmith blacktop blackout blessed blessing blissful " +
      "boardroom boathouse bookmark bookstore bookcase booklet bookshelf breakfast bride brides bridesmaid bridesmaids " +
      "bridal bringing brings brownstone brunch brunches butterfly button bypass calendar caller calling called calls " +
      "candlelight cannot capable cardboard cardigan cardinal carefree careful careless caress caregiver caretaker " +
      "carolina causeway celebrate celebration ceremonial ceremonies ceremony centerpiece checkbook checkered checkers " +
      "checkin checklist checkmate checkout checkpoint checkup cheerful cheerfully cheering cheered cheers cheery " +
      "childhood christmas church churches classroom clockwise clubhouse cobblestone cocktail cocktails colorful " +
      "colorado comeback comedy comfort comfortable coming comes countryside courtyard couple couples coupling " +
      "craftsman cupcake cupcakes curbside dance danced dancer dances dancing datebook dateline dated dates dating " +
      "daybreak daydream daylight daytime dayside deadline delicate delightful dinner dinnerware dinners dogwood " +
      "dollar domain donate doorway double downtown driftwood drinkable drinker drinking drinks driveway earring " +
      "earthly eastern easygoing eater eatery eating eats doorway entryway evergreen everlast everlasting evermore " +
      "everybody everyday everyone everything everywhere eventful fallback falling fallen falls fallout family " +
      "families farewell farmhouse farmyard fatherland faithful fairway feedback fellowship festival fireplace " +
      "fireside fireworks firstborn firsthand flagstone flower flowers floral fondly fondness football footnote " +
      "footprint forbid force forced forces forecast forefront forehead foreign forest forever forevermore forget " +
      "forgive fork form formal formally format formation former formerly formula forsake fort forth fortify " +
      "fortnight fortunate fortunately fortune forty forum forward foster found founder fountain four fourth " +
      "freeway friendly friendliness friendship friendships fromage fundraiser fundraising gangway garden gardener " +
      "gardening gardens gateway gift gifted gifting gifts godfather godmother godparent godparents golden goodbye " +
      "goodness goodwill gospel gossip graceful grandchild grandchildren granddaughter grandfather grandma grandmother " +
      "grandpa grandparent grandparents grandson grateful greatly greatness greenhouse groom groomed grooming grooms " +
      "groomsman groomsmen guestbook guestroom guests hallway hallmark handbook handcraft handcrafted handful " +
      "handkerchief handle handled handles handling handmade handout handrail handshake handsome handwork handwriting " +
      "handwritten handy happily happiness happy harbor headline headstone heartache heartbeat heartbreak heartbroken " +
      "heartburn heartfelt hearth heartily heartland heartless heartwarming hearty heaven heavenly heavens helpful " +
      "hereafter herself highway hillside himself holiday holidays homecoming homeland homeless homely homemade " +
      "homesick homespun homestead hometown homeward homework honeymoon honeydew honor honorable honored honoring " +
      "honour hopeful hopefully hopeless hoping hoped hopes hotel hotels hour hourglass household housekeeper " +
      "housewarming housework housing housed houses however inbox income incoming indeed indoor indoors infant " +
      "inform informal information inline inland inlet input inset inside insight insist install instant instead " +
      "instill intake intend intense intent interact interest interior internal internet interpret interval intimate " +
      "into invite invited invites inviting island islands isolate issue issues joiner joinery joining joint jointly " +
      "joyful joyfully joyous keepsake keynote kindhearted kindly kindness kindred landmark lakefront lakeshore " +
      "lakeside lakeview layout lifetime lifelike lifelong lifestyle lighthouse likewise limestone lively liven " +
      "liver livestock living lookout lovable loveliness lover lovers lovesick loving lovingly lunch luncheon lunches " +
      "mailbox mailman mailer mailing mailed mails mainland mainstream mandate mankind manner manor mansion mantle " +
      "manual marketplace masterpiece maybe meadow meantime meanwhile meaningful meeting meetings meets memorable " +
      "merrily merriment merry midday midnight midlife midsummer midtown midway midweek midwinter midyear milestone " +
      "minnesota mississippi missouri monograms monthly months moonlight morning mornings motherhood myself namesake " +
      "nearby necklace network newborn newcomer newfound newsletter newspaper newsstand newsworthy newly newlywed " +
      "newlyweds nightfall nightgown nightlife nightmare nighttime nobody normal normally northeast northern " +
      "northbound northwest notable nothing notice noticed notion nowhere notebook notepad offshore offline offset " +
      "often offer offered offering offers office offices official online oneself ongoing onto onward openhouse " +
      "oranges orbit order ordered orders organ organic orient origin original otherwise outcome outdoor outdoors " +
      "outfit outfits outgoing outlaw outlet outline outlook outpost output outrage outset outside outspoken " +
      "outstanding outward oval overall overcome overdo overdue overflow overhaul overhead overjoyed overlap overlay " +
      "overload overlook overnight overpass overrate override overrun oversee overseen oversight overtake overtaken " +
      "overtime overture overturn overwhelm overwhelmed overwhelming park parked parking parks parkway partake " +
      "partial particle particular partisan partner partners partnership party parties partied partying pass passage " +
      "passion past pasta pastel pastor pastry pasture pathway peaceful peanut penthouse people percent perhaps " +
      "person photobooth photocopy photogenic photograph photographer photography photos photoshop pineapple " +
      "place placed placement places plain playful playground playhouse playing playlist playmate playoff playroom " +
      "playtime pleasant please pleased pleasure poolside popcorn portable postcard postcards postage postal poster " +
      "postman postmark postpone postscript pray prayed prayer prayers praying prays presence present pretty " +
      "rainbow raindrop railway readout ready reception receptionist receptions redwood rehearse rehearsed rehearsing " +
      "rehearsals reply report request requests respect respectful respond response restful ringbearer riverside " +
      "roadside roommate roommates rooms roomy rosewood runway sandstone Saturday saving savings saved saver savior " +
      "savor savory schoolhouse seafood seaport seaside season seasonal seasoned seasoning seasons seating second " +
      "seconds secret section secure seeing seem seemed seems seen select self sell send sender sending senior " +
      "sense sent sentence separate september series serious serve service session settle seven several severe " +
      "share shared shareholder shares sharing showroom showplace shower showered showering showers showery side " +
      "sidewalk sideways sight sign signal signature simple simply since sincere sincerely sincerity single sister " +
      "site skylight skyline small smart smile smiles snowflake snowfall snowman software solid solve some somebody " +
      "someday somehow someone something sometimes somewhat somewhere songbook soon sorry soulful souls sound sounds " +
      "southbound southeast southern southwest special species specific spring springing springs springtime stairway " +
      "starlight start startup state station stationery stay stayed staying stays stepfather stepmother stock " +
      "stonework storyboard straightforward strawberry streetcar subway succeed success successful such sudden " +
      "suitable suitcase summer summers summertime summery summit sunbeam sunburst Sunday sunflower sunglasses " +
      "sunlight sunny sunrise sunset sunshine super supper supply support suppose supreme surface surprise surround " +
      "sweeten sweetener sweetheart sweetie sweetly sweetmeat sweetness sweets table tabletop tablecloth takeaway " +
      "takeout teammate teamwork teapot textbook textile texture thankful thankfully thankless thanksgiving theater " +
      "theatre theatrical theirs them thematic theme themes themselves then thence theology theorem theory therapy " +
      "there thereby therefore therein thereof thermal these thesis they thorough thoughtful throughout Thursday " +
      "timeline timeless timely timepiece timeshare timetable today together tomorrow tonight toothpaste topic " +
      "total totally totality tote touch touched touching tough tour tourism tourist tournament toward towards " +
      "tower town townhouse township trademark tradition trail trailer travel treasure treatment treehouse tribute " +
      "truly truthful Tuesday twilight two-tone umbrella underdog undergo underground underline underlying undermine " +
      "underneath understand understanding understood undertake undertaking underwear unfold unforgettable uniform " +
      "union unique united universal university unlike unlimited unlock unpack upbeat update updated updates upgrade " +
      "uphold upkeep upland uplift upload upon upper upright uproar upset upside upstairs upstate upstream uptown " +
      "upward usable useful useless usually vacation valuable venue vineyard vintage violet visit visited visiting " +
      "visitor visitors vista walkway wallpaper warehouse warm warmed warmer warmest warming warmly warmth warmup " +
      "waterfall waterfront waterway website wedding weddings weekday weekend weekends weeknight weekly weeks " +
      "welcome welcomed welcoming welfare wellbeing western westbound whatever whenever where whereas whereby " +
      "wherever whichever while whitewash whoever wholehearted wholesale wholesome widespread wildflower wildflowers " +
      "winery winter winters wintertime wintery wintry wireless wisdom wish wished wishes wishful wishing withdraw " +
      "withdrawn wither withhold within without withstand witness womanhood wonderful woodblock woodland woodwork " +
      "workbook workday workforce workout workplace workshop world worldwide worthwhile worthy wrapper yearbook " +
      "yearlong yearly yearn yearning years yesterday yourself yourselves youthful"
    );

    // High-confidence left words (length >= 3) that frequently lose their trailing space
    var leftWords = toSet(
      "our your their his her its the and for with from this that these those all both each every many more most " +
      "much some such very just only also now new old big one two three four five six seven eight nine ten first " +
      "next last best good great true pure full free real dear sweet warm kind happy merry joyful lovely little " +
      "small special thank thanks please kindly join save share love wish hope send come stay play dine drink " +
      "dance toast cheer celebrate honor honour welcome invite visit check find see meet call text email mail " +
      "rsvp reply dress wear bring enjoy eat baby bridal wedding bride groom family friends couple guest guests " +
      "party dinner lunch brunch drinks music cocktail cocktails ceremony reception rehearsal shower birthday " +
      "holiday christmas season winter spring summer autumn fall morning evening night day days year years month " +
      "week time date place home house church chapel hotel park garden beach lake room hall club card gift gifts " +
      "photo photos life lives heart hearts soul hand hands forever always together happily cordially joyfully " +
      "warmly fondly truly sincerely formal black white filled lots part rest start excited pleased honored " +
      "thrilled delighted blessed grateful thankful ready looking cannot cant peace joy food you they who"
    );

    // 2-letter left words allowed ONLY when paired with a strict right word below (prevents prefix false positives)
    var short2Left = toSet("in on at to of by my we us is as or");

    // High-confidence right words paired with length >= 3 left words
    var rightWords = toSet(
      "lives life love loves loved loving heart hearts soul souls home homes house family families friend friends " +
      "wedding weddings bride groom couple marriage marry married ceremony reception rehearsal dinner lunch brunch " +
      "breakfast drinks drink cocktails cocktail hour hours dancing dance music party celebration celebrate " +
      "celebrating shower birthday holiday holidays christmas year years day days date dates time times night " +
      "nights evening morning afternoon weekend week month months season seasons winter spring summer fall autumn " +
      "moment moments memory memories story stories journey future chapter adventure beginning start dream dreams " +
      "wish wishes blessing blessings joy peace hope faith grace bliss laughter happiness happy forever always " +
      "together after follow following presence company honor honour pleasure invitation invite invited join " +
      "joining share sharing visit visiting rsvp reply respond response info information details detail website " +
      "registry address location venue place hotel hotels travel accommodations attire tie dress optional casual " +
      "formal black white garden estate manor church chapel temple hall room club park beach lake vineyard farm " +
      "barn street avenue road lane drive city state town world earth sun moon stars sky light baby boy girl child " +
      "children son daughter kids parents mother father mom dad sister brother grandma grandpa guest guests " +
      "everyone everybody all both each every many more most some other others one two three four five six seven " +
      "eight nine ten first second third next last new old big little small great good best special sweet dear " +
      "warm kind true pure beautiful wonderful amazing lovely merry bright the and for with from this that these " +
      "those our your their his her its you they them him she are was were will would can could should have has " +
      "had been being does did out off over under into onto about around through forward back here there where " +
      "when while now then soon today tonight tomorrow again still just only also very much well too not wait see " +
      "meet thank thanks please welcome cheers toast gift gifts card cards photo photos picture pictures ring " +
      "rings vows cake food wine champagne flowers floral name names hand hands side way ways thing things people " +
      "person work school class grad graduate graduation degree college university team game fun smiles smile " +
      "hugs kisses kiss hug lots full part rest end ever never"
    );

    // Strict right words paired with 2-letter left words (e.g. "inthe", "inour", "inlove", "atthe", "tothe", "toshare", "mylove", "weare")
    var strictRightFor2 = toSet(
      "the our your their this that you love life lives heart hearts home house family families friends wedding " +
      "bride groom couple date day days year years night evening morning church chapel hotel park garden room " +
      "hall club party dinner ceremony reception celebrate share follow join visit rsvp honor honour memory " +
      "all are will have wait wish hope new best first last next now here there time world"
    );

    // Specific safe 2-letter right words allowed after >= 3-letter left words (e.g. "joinus", "withus", "fullof", "happyto", "thisis")
    var allowedShort2RightPairs = toSet(
      "joinus withus forus fromus callus textus emailus tellme sendus showus giveus " +
      "allof fullof lotsof partof restof mostof oneof twoof daysof yearsof startof honorof honourof pleasureof loveof " +
      "happyto excitedto pleasedto honoredto thrilledto delightedto blessedto readyto loveto wantto needto hopeto wishto cometo " +
      "thisis thatis whatis hereis thereis loveis lifeis timeis " +
      "andwe forwe andmy formy withmy frommy allmy andus forit withit fromit"
    );

    SAME_CASE_DICT_CACHE = {
      exclusions: exclusions,
      leftWords: leftWords,
      short2Left: short2Left,
      rightWords: rightWords,
      strictRightFor2: strictRightFor2,
      allowedShort2RightPairs: allowedShort2RightPairs
    };
    return SAME_CASE_DICT_CACHE;
  }

  // Detects same-case concatenated two-word tokens such as "ourlives" ("our lives") or "OURLIVES" ("OUR LIVES")
  function detectSameCaseConcatenatedWords(cleanedText) {
    var findings = [];
    if (!cleanedText) return findings;
    var dict = buildSameCaseWordDict();

    var tokenRe = /\b([A-Za-z]{5,17})\b/g;
    var m;
    var seenTokens = {};

    while ((m = tokenRe.exec(cleanedText)) !== null) {
      var token = m[1];
      // Must be same-case (all lowercase, all UPPERCASE, or Titlecase with single leading capital)
      var isAllLower = /^[a-z]+$/.test(token);
      var isAllUpper = /^[A-Z]+$/.test(token);
      var isTitleCase = /^[A-Z][a-z]+$/.test(token);
      if (!isAllLower && !isAllUpper && !isTitleCase) continue;

      var lower = token.toLowerCase();
      if (seenTokens[token]) continue;
      if (
        dict.exclusions[lower] ||
        (lower.length >= 6 && lower.charAt(lower.length - 1) === "s" && dict.exclusions[lower.substring(0, lower.length - 1)])
      ) {
        continue;
      }

      var bestSplitIdx = -1;

      // Check explicit safe short-right pairs first (e.g. "joinus", "withus", "allof", "happyto", "thisis")
      if (dict.allowedShort2RightPairs[lower]) {
        bestSplitIdx = lower.length - 2;
      } else {
        // Prefer longer, well-balanced splits (try split positions from 3..len-3 first, then 2..len-3)
        for (var i = 3; i <= lower.length - 3; i++) {
          var left = lower.substring(0, i);
          var right = lower.substring(i);
          if (dict.leftWords[left] && dict.rightWords[right]) {
            // Avoid splitting common English -s/-es/-ed/-ing/-er/-ly/-ness/-ment/-ful/-less derivatives
            if (right === "led" || right === "ing" || right === "ion" || right === "ers") continue;
            bestSplitIdx = i;
            break;
          }
        }
        // Try 2-letter left word + strict right word (e.g. "inthe", "inour", "inlove", "atthe", "tothe", "mylove", "weare")
        if (bestSplitIdx === -1 && lower.length >= 5) {
          var left2 = lower.substring(0, 2);
          var right2 = lower.substring(2);
          if (dict.short2Left[left2] && dict.strictRightFor2[right2]) {
            bestSplitIdx = 2;
          }
        }
      }

      if (bestSplitIdx > 0) {
        seenTokens[token] = true;
        var suggested = token.substring(0, bestSplitIdx) + " " + token.substring(bestSplitIdx);
        findings.push({
          message: 'Missing space between same-case words: "' + token + '" (should be "' + suggested + '")',
          rawMatch: token
        });
      }
    }

    return findings;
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

  // Detects orphan text: a single word left stranded alone on the final line of a
  // multi-line wrapped paragraph (or an accidental manual return leaving a lone
  // lowercase word at the end of a sentence). Skips URLs/emails and narrow 1-word columns.
  function checkOrphanText(tf) {
    var issues = [];
    if (!tf) return issues;
    var urlOrEmailRe = /^(https?:\/\/|www\.|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}|\S+\.(com|org|net|io|co|us|edu|wedding)\b)/i;

    function splitWords(str) {
      var clean = trimStr(str);
      if (!clean) return [];
      var rawParts = clean.split(/\s+/);
      var out = [];
      for (var i = 0; i < rawParts.length; i++) {
        // Ignore standalone punctuation/bullets (e.g. "•", "-", "|")
        if (/[A-Za-z0-9]/.test(rawParts[i])) {
          out.push(rawParts[i]);
        }
      }
      return out;
    }

    try {
      var paras = tf.paragraphs;
      if (!paras || paras.length === 0) return issues;

      // 1. Wrapped multi-line paragraphs (Area Text auto-wrap or Point Text soft returns)
      for (var p = 0; p < paras.length; p++) {
        var para = paras[p];
        var pLines = null;
        try { pLines = para.lines; } catch (ePL) { pLines = null; }
        if (!pLines || pLines.length < 2) continue;

        // Collect non-empty visual lines in this paragraph
        var nonEmptyLines = [];
        for (var l = 0; l < pLines.length; l++) {
          var lTxt = trimStr(pLines[l].contents || "");
          if (lTxt.length > 0) nonEmptyLines.push(lTxt);
        }
        if (nonEmptyLines.length < 2) continue;

        var lastLineStr = nonEmptyLines[nonEmptyLines.length - 1];
        var prevLineStr = nonEmptyLines[nonEmptyLines.length - 2];
        var lastWords = splitWords(lastLineStr);
        var prevWords = splitWords(prevLineStr);

        if (lastWords.length === 1 && prevWords.length >= 2) {
          var orphanWord = lastWords[0];
          if (!urlOrEmailRe.test(orphanWord)) {
            issues.push({
              message: 'Orphan word ("' + orphanWord + '") alone on last line of paragraph',
              rawMatch: orphanWord
            });
          }
        }
      }

      // 2. Manual line-break orphan in Point Text / multi-paragraph frames:
      //    Previous paragraph has >= 4 words with no sentence-ending punctuation,
      //    followed by a 1-line, 1-word paragraph starting with a lowercase letter.
      if (issues.length === 0 && paras.length >= 2) {
        for (var q = 1; q < paras.length; q++) {
          var prevParaTxt = trimStr(paras[q - 1].contents || "");
          var currParaTxt = trimStr(paras[q].contents || "");
          if (!prevParaTxt || !currParaTxt) continue;
          var prevParaWords = splitWords(prevParaTxt);
          var currParaWords = splitWords(currParaTxt);
          if (
            prevParaWords.length >= 4 &&
            !/[.!?:;]$/.test(prevParaTxt) &&
            currParaWords.length === 1 &&
            /^[a-z]/.test(currParaWords[0]) &&
            !urlOrEmailRe.test(currParaWords[0])
          ) {
            issues.push({
              message: 'Possible orphan word ("' + currParaWords[0] + '") on separate line after "' + truncateStr(prevParaTxt, 28) + '"',
              rawMatch: currParaWords[0]
            });
            break;
          }
        }
      }
    } catch (eOrph) {}

    return issues;
  }

  // Maps an Adobe Illustrator major file format version number to a readable label
  function formatAiVersionLabel(majorVer) {
    if (majorVer === 16) return "Illustrator CS6 (v16)";
    if (majorVer === 17) return "Illustrator CC (v17)";
    if (majorVer === 24) return "Illustrator 2020+ (v24)";
    if (majorVer >= 18) return "Illustrator CC / v" + majorVer;
    if (majorVer === 15) return "Illustrator CS5 (v15)";
    if (majorVer === 14) return "Illustrator CS4 (v14)";
    if (majorVer === 13) return "Illustrator CS3 (v13)";
    if (majorVer === 12) return "Illustrator CS2 (v12)";
    if (majorVer === 11) return "Illustrator CS (v11)";
    return "Illustrator v" + majorVer;
  }

  // Parses raw .ai file header/tail bytes to detect whether the file on disk was
  // saved as Adobe Illustrator CS6 (Compatibility.ILLUSTRATOR16 / RoundtripVersion 16).
  function parseAiCS6Metadata(rawText) {
    if (!rawText) {
      return { status: "unknown", isCS6: false, majorVersion: null, versionLabel: "Unknown", detail: "" };
    }

    // Priority 1: /RoundtripVersion (exact saved compatibility version inside PDF-compatible .ai files)
    var rtMatch = rawText.match(/\/RoundtripVersion\s+(\d+)/);
    if (rtMatch) {
      var rtVer = parseInt(rtMatch[1], 10);
      if (rtVer === 16) {
        return { status: "cs6", isCS6: true, majorVersion: 16, versionLabel: "Illustrator CS6 (v16)", detail: "RoundtripVersion 16" };
      }
      return { status: "other_version", isCS6: false, majorVersion: rtVer, versionLabel: formatAiVersionLabel(rtVer), detail: "RoundtripVersion " + rtVer };
    }

    // Priority 2: %%Creator: Adobe Illustrator(R) <major>.<minor>
    var psCreatorMatch = rawText.match(/%%Creator:\s*Adobe Illustrator(?:\(R\))?\s+(\d+)(?:\.(\d+))?/i);
    if (psCreatorMatch) {
      var psVer = parseInt(psCreatorMatch[1], 10);
      if (psVer === 16) {
        return { status: "cs6", isCS6: true, majorVersion: 16, versionLabel: "Illustrator CS6 (v16)", detail: "Creator 16.0" };
      }
      return { status: "other_version", isCS6: false, majorVersion: psVer, versionLabel: formatAiVersionLabel(psVer), detail: "Creator " + psCreatorMatch[1] + (psCreatorMatch[2] ? ("." + psCreatorMatch[2]) : "") };
    }

    // Priority 3: XMP <xmp:CreatorTool> or PDF /Creator(...)
    var xmpMatch = rawText.match(/<xmp:CreatorTool>([^<]+)<\/xmp:CreatorTool>/i);
    var pdfCreatorMatch = rawText.match(/\/Creator\s*\(([^)]+)\)/);
    var toolStr = (xmpMatch && xmpMatch[1]) || (pdfCreatorMatch && pdfCreatorMatch[1]) || "";
    if (toolStr) {
      if (/\bCS6\b/i.test(toolStr) || /\bIllustrator\s*\(?R?\)?\s*16\b/i.test(toolStr)) {
        return { status: "cs6", isCS6: true, majorVersion: 16, versionLabel: "Illustrator CS6 (v16)", detail: trimStr(toolStr) };
      }
      var verInTool = toolStr.match(/Illustrator\s+(?:CC\s*)?(\d{2})(?:\.\d+)?/i);
      if (verInTool) {
        var tVer = parseInt(verInTool[1], 10);
        if (tVer === 16) {
          return { status: "cs6", isCS6: true, majorVersion: 16, versionLabel: "Illustrator CS6 (v16)", detail: trimStr(toolStr) };
        }
        return { status: "other_version", isCS6: false, majorVersion: tVer, versionLabel: formatAiVersionLabel(tVer), detail: trimStr(toolStr) };
      }
      if (/Illustrator\s+CC/i.test(toolStr)) {
        return { status: "other_version", isCS6: false, majorVersion: 17, versionLabel: "Illustrator CC", detail: trimStr(toolStr) };
      }
    }

    return { status: "unknown", isCS6: false, majorVersion: null, versionLabel: "Unknown", detail: "" };
  }

  // Checks the active Illustrator document's on-disk file size against the 300 MB limit
  function checkDocumentFileSize(targetDoc) {
    try {
      if (!targetDoc) return { status: "unknown", bytes: 0, mb: 0 };
      var f = null;
      try {
        if (targetDoc.fullName) f = new File(targetDoc.fullName.fsName);
      } catch (eFull) {}
      if (!f || !f.exists) {
        return { status: "unsaved", bytes: 0, mb: 0 };
      }
      var sizeBytes = f.length;
      if (typeof sizeBytes !== "number" || isNaN(sizeBytes) || sizeBytes < 0) {
        return { status: "unknown", bytes: 0, mb: 0 };
      }
      var sizeMB = sizeBytes / (1024 * 1024);
      return {
        status: (sizeBytes > MAX_FILE_SIZE_BYTES) ? "exceeds" : "ok",
        bytes: sizeBytes,
        mb: sizeMB,
        fileName: f.name
      };
    } catch (e) {
      return { status: "unknown", bytes: 0, mb: 0 };
    }
  }

  // Inspects the active document's file on disk to verify if it is saved as Illustrator CS6 (.ai)
  function detectIllustratorCS6File(targetDoc) {
    var f = null;
    try {
      if (targetDoc && targetDoc.fullName) {
        f = new File(targetDoc.fullName.fsName);
      }
    } catch (eFullName) {
      f = null;
    }

    if (!f || !f.exists) {
      return {
        status: "unsaved",
        isCS6: false,
        majorVersion: null,
        versionLabel: "Unsaved",
        message: "Document is not saved to disk yet — click 'Save Down to CS6 (.ai)' before uploading."
      };
    }

    if (!/\.ai$/i.test(f.name)) {
      return {
        status: "not_ai",
        isCS6: false,
        majorVersion: null,
        versionLabel: f.name,
        message: 'Active file ("' + f.name + '") is not an Illustrator (.ai) file — save down as Illustrator CS6 (.ai).'
      };
    }

    var chunk = "";
    var chunkSize = 262144; // 256 KB head/tail scan
    try {
      f.encoding = "BINARY";
      if (f.open("r")) {
        try {
          chunk = f.read(chunkSize);
          var parsed = parseAiCS6Metadata(chunk);
          // If not resolved from the first 256 KB and file is larger, also inspect the final 256 KB
          if (parsed.status === "unknown" && f.length > chunkSize) {
            try {
              f.seek(Math.max(0, f.length - chunkSize), 0);
              var tailChunk = f.read(chunkSize);
              parsed = parseAiCS6Metadata(tailChunk);
            } catch (eTail) {}
          }
          // Fallback to live XMPString if still unknown
          if (parsed.status === "unknown") {
            try {
              if (targetDoc.XMPString) {
                parsed = parseAiCS6Metadata(targetDoc.XMPString);
              }
            } catch (eXmp) {}
          }
          return parsed;
        } finally {
          try { f.close(); } catch (eClose) {}
        }
      }
    } catch (eRead) {}

    return { status: "unknown", isCS6: false, majorVersion: null, versionLabel: "Unknown", detail: "" };
  }

  // Checks the active Illustrator document's on-disk file size against the 300 MB limit
  function checkDocumentFileSize(targetDoc) {
    try {
      if (!targetDoc) return { status: "unknown", bytes: 0, mb: 0 };
      var f = null;
      try {
        if (targetDoc.fullName) f = new File(targetDoc.fullName.fsName);
      } catch (eFull) {}
      if (!f || !f.exists) {
        return { status: "unsaved", bytes: 0, mb: 0 };
      }
      var sizeBytes = f.length;
      if (typeof sizeBytes !== "number" || isNaN(sizeBytes) || sizeBytes < 0) {
        return { status: "unknown", bytes: 0, mb: 0 };
      }
      var sizeMB = sizeBytes / (1024 * 1024);
      return {
        status: (sizeBytes > MAX_FILE_SIZE_BYTES) ? "exceeds" : "ok",
        bytes: sizeBytes,
        mb: sizeMB,
        fileName: f.name
      };
    } catch (e) {
      return { status: "unknown", bytes: 0, mb: 0 };
    }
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

  // --------------------------------------------------------------------------
  // TRUE BLACK & WHITE / DESATURATED PHOTO DETECTION ENGINE
  // Enforces DA & QC Checklist Rule:
  //   - DA: "Black-and-white photos should be desaturated"
  //   - QC: "Are all black and white photos totally desaturated?"
  //
  // Distinguishes between:
  //   1. TRUE_BW_GRAYSCALE : 1-channel Grayscale mode (RasterItem GrayScale or
  //                          JPEG 1-component / PNG colorType 0,4 / PSD Grayscale / TIFF BlackIsZero)
  //   2. TRUE_BW_DESATURATED: 3-channel RGB where R = G = B across the image (zero color cast)
  //   3. FAKE_BW_TINTED    : Photo looks Black & White visually (very low overall saturation),
  //                          but still has a warm/sepia/cool/magenta/green color cast (R != G != B)
  //                          or is in Duotone mode — MUST be desaturated!
  //   4. COLOR_PHOTO       : Normal full-color photograph
  // --------------------------------------------------------------------------
  var PHOTO_BW_ANALYSIS_CACHE = {};
  var TEMP_BW_PROBE_LAYER_NAME = "_MINTED_TEMP_BW_PROBE";

  // Reads the binary header of a linked image file (.jpg, .png, .psd, .tif) in < 2 ms
  // to determine its native color space and channel count on disk.
  function inspectImageFileHeader(imgFile) {
    if (!imgFile) return null;
    var f = null;
    try {
      f = new File(imgFile.fsName);
      if (!f.exists) return null;
      f.encoding = "BINARY";
      if (!f.open("r")) return null;
      var head = f.read(65536); // First 64 KB
      if (!head || head.length < 16) {
        f.close();
        return null;
      }

      var b0 = head.charCodeAt(0) & 0xFF;
      var b1 = head.charCodeAt(1) & 0xFF;
      var b2 = head.charCodeAt(2) & 0xFF;
      var b3 = head.charCodeAt(3) & 0xFF;

      // 1. PNG (\x89PNG\r\n\x1A\n)
      if (b0 === 0x89 && b1 === 0x50 && b2 === 0x4E && b3 === 0x47 && head.length >= 29) {
        f.close();
        var colorType = head.charCodeAt(25) & 0xFF;
        if (colorType === 0) {
          return { format: "PNG", channels: 1, colorSpace: "Grayscale", isTrueGrayscaleHeader: true };
        }
        if (colorType === 4) {
          return { format: "PNG", channels: 2, colorSpace: "Grayscale+Alpha", isTrueGrayscaleHeader: true };
        }
        if (colorType === 3) {
          // Indexed-color PNG: inspect PLTE palette chunk directly if present in header
          var plteIdx = head.indexOf("PLTE");
          if (plteIdx >= 4) {
            var plteLen =
              ((head.charCodeAt(plteIdx - 4) & 0xFF) << 24) |
              ((head.charCodeAt(plteIdx - 3) & 0xFF) << 16) |
              ((head.charCodeAt(plteIdx - 2) & 0xFF) << 8) |
              (head.charCodeAt(plteIdx - 1) & 0xFF);
            var dataStart = plteIdx + 4;
            if (plteLen >= 3 && plteLen <= 768 && dataStart + plteLen <= head.length) {
              var numColors = Math.floor(plteLen / 3);
              var sumDelta = 0;
              var maxDelta = 0;
              var highChromaCount = 0;
              for (var c = 0; c < numColors; c++) {
                var pr = head.charCodeAt(dataStart + c * 3) & 0xFF;
                var pg = head.charCodeAt(dataStart + c * 3 + 1) & 0xFF;
                var pb = head.charCodeAt(dataStart + c * 3 + 2) & 0xFF;
                var d = Math.max(pr, pg, pb) - Math.min(pr, pg, pb);
                sumDelta += d;
                if (d > maxDelta) maxDelta = d;
                if (d > 28) highChromaCount++;
              }
              var avgD = sumDelta / numColors;
              if (maxDelta <= 1) {
                return { format: "PNG", channels: 3, colorSpace: "Indexed (Neutral Gray Palette)", isTrueGrayscaleHeader: false, isNeutralIndexed: true };
              } else if (avgD <= 20 && (highChromaCount / numColors) < 0.1) {
                return { format: "PNG", channels: 3, colorSpace: "Indexed (Tinted Palette)", isTrueGrayscaleHeader: false, isTintedIndexed: true, avgDelta: avgD };
              }
            }
          }
          return { format: "PNG", channels: 3, colorSpace: "Indexed", isTrueGrayscaleHeader: false };
        }
        return {
          format: "PNG",
          channels: colorType === 6 ? 4 : 3,
          colorSpace: colorType === 6 ? "RGBA" : "RGB",
          isTrueGrayscaleHeader: false
        };
      }

      // 2. PSD ("8BPS")
      if (b0 === 0x38 && b1 === 0x42 && b2 === 0x50 && b3 === 0x53 && head.length >= 26) {
        f.close();
        var psdChannels = ((head.charCodeAt(12) & 0xFF) << 8) | (head.charCodeAt(13) & 0xFF);
        var psdMode = ((head.charCodeAt(24) & 0xFF) << 8) | (head.charCodeAt(25) & 0xFF);
        // PSD Modes: 0=Bitmap, 1=Grayscale, 2=Indexed, 3=RGB, 4=CMYK, 7=Multichannel, 8=Duotone, 9=Lab
        if (psdMode === 0 || psdMode === 1) {
          return { format: "PSD", channels: psdChannels, colorSpace: "Grayscale", isTrueGrayscaleHeader: true };
        }
        if (psdMode === 8) {
          return { format: "PSD", channels: psdChannels, colorSpace: "Duotone", isTrueGrayscaleHeader: false, isDuotone: true };
        }
        var psdModeName = (psdMode === 3) ? "RGB" : (psdMode === 4 ? "CMYK" : (psdMode === 9 ? "Lab" : "Color"));
        return { format: "PSD", channels: psdChannels, colorSpace: psdModeName, isTrueGrayscaleHeader: false };
      }

      // 3. TIFF ("II*\0" little-endian or "MM\0*" big-endian)
      if ((b0 === 0x49 && b1 === 0x49 && b2 === 0x2A && b3 === 0x00) ||
          (b0 === 0x4D && b1 === 0x4D && b2 === 0x00 && b3 === 0x2A)) {
        var isLE = (b0 === 0x49);
        function readU16(buf, off) {
          return isLE
            ? (((buf.charCodeAt(off + 1) & 0xFF) << 8) | (buf.charCodeAt(off) & 0xFF))
            : (((buf.charCodeAt(off) & 0xFF) << 8) | (buf.charCodeAt(off + 1) & 0xFF));
        }
        function readU32(buf, off) {
          return isLE
            ? (((buf.charCodeAt(off + 3) & 0xFF) * 16777216) + ((buf.charCodeAt(off + 2) & 0xFF) << 16) + ((buf.charCodeAt(off + 1) & 0xFF) << 8) + (buf.charCodeAt(off) & 0xFF))
            : (((buf.charCodeAt(off) & 0xFF) * 16777216) + ((buf.charCodeAt(off + 1) & 0xFF) << 16) + ((buf.charCodeAt(off + 2) & 0xFF) << 8) + (buf.charCodeAt(off + 3) & 0xFF));
        }
        var ifdOffset = readU32(head, 4);
        f.close();
        if (ifdOffset >= 8 && ifdOffset + 2 < head.length) {
          var numDir = readU16(head, ifdOffset);
          var photometric = -1;
          var samplesPerPixel = 1;
          for (var dIdx = 0; dIdx < numDir; dIdx++) {
            var entryOff = ifdOffset + 2 + dIdx * 12;
            if (entryOff + 12 > head.length) break;
            var tag = readU16(head, entryOff);
            var fieldType = readU16(head, entryOff + 2);
            var val = (fieldType === 3) ? readU16(head, entryOff + 8) : readU32(head, entryOff + 8);
            if (tag === 262) photometric = val;      // PhotometricInterpretation: 0/1=Gray, 2=RGB, 5=CMYK
            if (tag === 277) samplesPerPixel = val;  // SamplesPerPixel
          }
          if ((photometric === 0 || photometric === 1) && samplesPerPixel <= 2) {
            return { format: "TIFF", channels: samplesPerPixel, colorSpace: "Grayscale", isTrueGrayscaleHeader: true };
          }
          if (photometric === 5) {
            return { format: "TIFF", channels: samplesPerPixel || 4, colorSpace: "CMYK", isTrueGrayscaleHeader: false };
          }
          if (photometric === 2) {
            return { format: "TIFF", channels: samplesPerPixel || 3, colorSpace: "RGB", isTrueGrayscaleHeader: false };
          }
        }
        return { format: "TIFF", channels: 3, colorSpace: "RGB/CMYK", isTrueGrayscaleHeader: false };
      }

      // 4. JPEG (\xFF\xD8)
      if (b0 === 0xFF && b1 === 0xD8) {
        // If the JPEG has large Photoshop APP1/APP13 metadata blocks, read up to 256 KB
        if (!f.eof && head.length >= 65536) {
          try {
            head += f.read(196608);
          } catch (eMore) {}
        }
        f.close();

        var pos = 2;
        var len = head.length;
        while (pos + 9 < len) {
          if ((head.charCodeAt(pos) & 0xFF) !== 0xFF) {
            pos++;
            continue;
          }
          var marker = head.charCodeAt(pos + 1) & 0xFF;
          while (marker === 0xFF && pos + 2 < len) {
            pos++;
            marker = head.charCodeAt(pos + 1) & 0xFF;
          }
          pos += 2;

          // Standalone markers without a segment length
          if (marker === 0xD8 || marker === 0x01 || (marker >= 0xD0 && marker <= 0xD7)) {
            continue;
          }
          // Stop at Start of Scan (SOS) or End of Image (EOI)
          if (marker === 0xDA || marker === 0xD9) {
            break;
          }
          if (pos + 2 >= len) break;
          var segLen = ((head.charCodeAt(pos) & 0xFF) << 8) | (head.charCodeAt(pos + 1) & 0xFF);
          if (segLen < 2) break;

          // SOFn markers (Start of Frame) — exclude 0xC4 (DHT), 0xC8 (JPG), 0xCC (DAC)
          var isSOF =
            (marker >= 0xC0 && marker <= 0xC3) ||
            (marker >= 0xC5 && marker <= 0xC7) ||
            (marker >= 0xC9 && marker <= 0xCB) ||
            (marker >= 0xCD && marker <= 0xCF);

          if (isSOF && pos + 7 < len) {
            var numComp = head.charCodeAt(pos + 7) & 0xFF;
            if (numComp === 1) {
              return { format: "JPEG", channels: 1, colorSpace: "Grayscale", isTrueGrayscaleHeader: true };
            }
            if (numComp === 4) {
              return { format: "JPEG", channels: 4, colorSpace: "CMYK", isTrueGrayscaleHeader: false };
            }
            return { format: "JPEG", channels: numComp, colorSpace: "RGB", isTrueGrayscaleHeader: false };
          }

          pos += segLen;
        }
        return { format: "JPEG", channels: 3, colorSpace: "RGB", isTrueGrayscaleHeader: false };
      }

      f.close();
    } catch (eHeader) {
      try { if (f) f.close(); } catch (eCl) {}
    }
    return null;
  }

  // Samples the color distribution of a PlacedItem or RasterItem natively inside Illustrator
  // by creating a tiny 36x36 px thumbnail on a temporary scratch layer, tracing its color regions,
  // and measuring RGB channel spread (max(R,G,B) - min(R,G,B)) via Adobe Color Engine (app.convertSampleColor).
  function sampleItemColorDistribution(item) {
    if (!item || !doc) return null;
    var tempLayer = null;
    var prevSelection = null;
    try {
      try { prevSelection = doc.selection; } catch (eSel0) {}

      tempLayer = doc.layers.add();
      tempLayer.name = TEMP_BW_PROBE_LAYER_NAME;

      var dup = item.duplicate(tempLayer, ElementPlacement.PLACEATBEGINNING);
      dup.hidden = false;
      dup.locked = false;

      // Normalize to a small 36pt x 36pt box at 72 PPI (36x36 pixels) for ultra-fast, silent sampling
      try {
        dup.width = 36;
        dup.height = 36;
        dup.position = [0, 36];
      } catch (eDim) {}

      var ro = new RasterizeOptions();
      ro.resolution = 72;
      ro.transparency = false;
      ro.antiAliasingMethod = AntiAliasingMethod.None;
      try {
        ro.colorModel = RasterizationColorModel.DEFAULTCOLORMODEL;
      } catch (eCm) {}

      var smallRaster = doc.rasterize(dup, dup.geometricBounds, ro);
      try { dup.remove(); } catch (eRmDup) {}

      var pluginItem = smallRaster.trace();
      var tOpts = pluginItem.tracing.tracingOptions;
      try { tOpts.tracingMode = TracingModeType.TRACINGMODECOLOR; } catch (eTm) {}
      try { tOpts.palette = TracingColorType.TRACINGFULLCOLOR; } catch (eTp) {}
      try { tOpts.colorFidelity = 100; } catch (eCf) {}
      try { tOpts.maxColors = 24; } catch (eMc) {}
      try { tOpts.pathFidelity = 20; } catch (ePf) {}
      try { tOpts.cornerFidelity = 20; } catch (eCr) {}
      try { tOpts.noiseFidelity = 1; } catch (eNf) {}

      var expandedGrp = pluginItem.tracing.expandTracing();
      var paths = expandedGrp.pathItems;
      if (!paths || paths.length === 0) {
        tempLayer.remove();
        try { doc.selection = prevSelection; } catch (eSel1) {}
        return null;
      }

      var totalWeight = 0;
      var weightedDeltaSum = 0;
      var maxDelta = 0;
      var highChromaWeight = 0;
      var midChromaWeight = 0;
      var oogWeight = 0;
      var maxOogShift = 0;
      var oogHuesMap = {};
      var sumR = 0;
      var sumG = 0;
      var sumB = 0;
      var sampleCount = 0;

      function classifyOogHueFamily(rVal, gVal, bVal, cVal, mVal, yVal) {
        if (cVal !== null && mVal !== null && yVal !== null) {
          if (cVal >= 78 && mVal >= 58 && yVal <= 10) return "vivid royal/electric blue";
          if (cVal >= 58 && yVal >= 72 && mVal <= 10) return "neon/bright green";
          if (cVal >= 78 && mVal <= 8 && yVal <= 30) return "vivid cyan/aqua";
          if (mVal >= 76 && cVal <= 18 && yVal <= 22) return "hot pink/magenta";
          if (mVal >= 74 && yVal >= 80 && cVal <= 6) return "bright orange/scarlet";
        }
        if (bVal > rVal + 40 && bVal > gVal + 25) return "vivid royal/electric blue";
        if (gVal > rVal + 35 && gVal > bVal + 35) return "neon/bright green";
        if (gVal > 165 && bVal > 165 && rVal < 70) return "vivid cyan/aqua";
        if (rVal > 175 && bVal > 110 && gVal < 75) return "hot pink/magenta";
        if (rVal > 195 && gVal < 130 && bVal < 50) return "bright orange/scarlet";
        return "vivid saturated color";
      }

      for (var p = 0; p < paths.length; p++) {
        var pi = paths[p];
        if (!pi.filled || !pi.fillColor || pi.fillColor.typename === "NoColor") continue;

        var weight = 1;
        try {
          var gb = pi.geometricBounds;
          var area = Math.abs((gb[2] - gb[0]) * (gb[1] - gb[3]));
          if (area > 0.01) weight = area;
        } catch (eArea) {}

        var fc = pi.fillColor;
        var r = 128, g = 128, b = 128;
        var delta = 0;
        var isRegionOOG = false;
        var regionOogShift = 0;
        var regionHueLabel = "";

        if (fc.typename === "GrayColor") {
          var gVal = Math.round((100 - fc.gray) * 2.55);
          r = gVal; g = gVal; b = gVal;
          delta = 0;
        } else if (fc.typename === "RGBColor") {
          r = fc.red;
          g = fc.green;
          b = fc.blue;
          delta = Math.max(r, g, b) - Math.min(r, g, b);

          // Exact Adobe Color Engine (ACE) RGB -> CMYK -> RGB round-trip gamut check
          if (delta >= 55) {
            try {
              var cmykRT = app.convertSampleColor(
                ImageColorSpace.RGB,
                [r, g, b],
                ImageColorSpace.CMYK,
                ColorConvertPurpose.defaultpurpose
              );
              var rgbRT = app.convertSampleColor(
                ImageColorSpace.CMYK,
                cmykRT,
                ImageColorSpace.RGB,
                ColorConvertPurpose.defaultpurpose
              );
              if (rgbRT && rgbRT.length >= 3) {
                var dr = r - rgbRT[0];
                var dg = g - rgbRT[1];
                var db = b - rgbRT[2];
                regionOogShift = Math.sqrt(dr * dr + dg * dg + db * db);
                if (regionOogShift >= 28) {
                  isRegionOOG = true;
                  regionHueLabel = classifyOogHueFamily(r, g, b, cmykRT[0], cmykRT[1], cmykRT[2]);
                }
              }
            } catch (eRt) {}
          }
        } else if (fc.typename === "CMYKColor") {
          var c = fc.cyan;
          var m = fc.magenta;
          var y = fc.yellow;
          var k = fc.black;

          try {
            var rgbArr = app.convertSampleColor(
              ImageColorSpace.CMYK,
              [c, m, y, k],
              ImageColorSpace.RGB,
              ColorConvertPurpose.defaultpurpose
            );
            if (rgbArr && rgbArr.length >= 3) {
              r = rgbArr[0];
              g = rgbArr[1];
              b = rgbArr[2];
              delta = Math.max(r, g, b) - Math.min(r, g, b);
            }
          } catch (eConv) {
            var cmyMax = Math.max(c, m, y);
            var cmyMin = Math.min(c, m, y);
            delta = (cmyMax - cmyMin) * 2.55;
          }

          // Detect CMYK Gamut-Boundary Clamping (when an out-of-gamut RGB color is slammed
          // onto the outer primary/secondary CMYK ink wall with near-zero opposing ink)
          var isClampedBlue = (c >= 82 && m >= 62 && y <= 6 && k <= 18);
          var isClampedGreen = (c >= 62 && y >= 78 && m <= 6 && k <= 12);
          var isClampedCyan = (c >= 82 && m <= 4 && y <= 28 && k <= 6);
          var isClampedMagenta = (m >= 80 && c <= 14 && y <= 18 && k <= 6);
          var isClampedOrangeRed = (m >= 78 && y >= 85 && c <= 3 && k <= 5);
          var isExtremeChromaWall = (delta >= 165 && Math.min(r, g, b) <= 18 && Math.max(r, g, b) >= 215 && k <= 8);

          if (isClampedBlue || isClampedGreen || isClampedCyan || isClampedMagenta || isClampedOrangeRed || isExtremeChromaWall) {
            isRegionOOG = true;
            regionOogShift = Math.max(32, (delta - 110) * 0.6);
            regionHueLabel = classifyOogHueFamily(r, g, b, c, m, y);
          }
        } else {
          continue;
        }

        totalWeight += weight;
        weightedDeltaSum += delta * weight;
        if (delta > maxDelta) maxDelta = delta;
        if (delta > 30) highChromaWeight += weight;
        if (delta > 3.2) midChromaWeight += weight;
        if (isRegionOOG) {
          oogWeight += weight;
          if (regionOogShift > maxOogShift) maxOogShift = regionOogShift;
          if (regionHueLabel) oogHuesMap[regionHueLabel] = true;
        }
        sumR += r * weight;
        sumG += g * weight;
        sumB += b * weight;
        sampleCount++;
      }

      tempLayer.remove();
      tempLayer = null;
      try { doc.selection = prevSelection; } catch (eSel2) {}

      if (sampleCount === 0 || totalWeight <= 0) return null;

      var avgDelta = weightedDeltaSum / totalWeight;
      var highChromaRatio = highChromaWeight / totalWeight;
      var midChromaRatio = midChromaWeight / totalWeight;
      var oogRatio = oogWeight / totalWeight;
      var meanR = sumR / totalWeight;
      var meanG = sumG / totalWeight;
      var meanB = sumB / totalWeight;

      var oogHuesList = [];
      for (var hk in oogHuesMap) {
        if (oogHuesMap.hasOwnProperty(hk)) oogHuesList.push(hk);
      }
      var hasOutOfGamut = (oogRatio >= 0.025) || (oogRatio >= 0.012 && maxOogShift >= 40);

      // Determine dominant tint cast direction for undesaturated/tinted B&W photos
      var castLabel = "subtle RGB color cast";
      if (meanR - meanB >= 2.2 && meanG >= meanB) {
        castLabel = "warm / sepia / yellow-red cast";
      } else if (meanB - meanR >= 2.2) {
        castLabel = "cool / blue cast";
      } else if (meanG - Math.max(meanR, meanB) >= 2.0) {
        castLabel = "greenish cast";
      } else if (Math.min(meanR, meanB) - meanG >= 2.0) {
        castLabel = "magenta / purple cast";
      }

      var isCMYKDoc = (doc.documentColorSpace === DocumentColorSpace.CMYK);
      var pureNeutralThreshold = isCMYKDoc ? 3.2 : 1.8;
      var pureNeutralMax = isCMYKDoc ? 5.5 : 3.5;

      if (avgDelta <= pureNeutralThreshold && maxDelta <= pureNeutralMax && midChromaRatio < 0.08) {
        return {
          classification: "TRUE_BW_DESATURATED",
          avgDelta: avgDelta,
          maxDelta: maxDelta,
          castLabel: "none",
          hasOutOfGamut: false,
          oogRatio: 0,
          oogHues: []
        };
      }

      // Visual B&W / Monochrome with residual color cast (low overall saturation, very few strongly colored regions)
      if (avgDelta <= 22.0 && highChromaRatio < 0.10) {
        return {
          classification: "FAKE_BW_TINTED",
          avgDelta: avgDelta,
          maxDelta: maxDelta,
          castLabel: castLabel,
          hasOutOfGamut: false,
          oogRatio: 0,
          oogHues: []
        };
      }

      return {
        classification: "COLOR_PHOTO",
        avgDelta: avgDelta,
        maxDelta: maxDelta,
        castLabel: castLabel,
        hasOutOfGamut: hasOutOfGamut,
        oogRatio: oogRatio,
        oogHues: oogHuesList
      };
    } catch (eSample) {
      if (tempLayer) {
        try { tempLayer.remove(); } catch (eClean) {}
      }
      try { if (prevSelection !== null) doc.selection = prevSelection; } catch (eSel3) {}
      return null;
    }
  }

  // High-level analyzer for any PlacedItem or RasterItem (with caching per file / raster item)
  function analyzePhotoColorAndBW(item, displayName) {
    if (!item) return null;

    // 1. Embedded RasterItem
    if (item.typename === "RasterItem") {
      try {
        if (item.imageColorSpace === ImageColorSpace.GrayScale || item.channels === 1) {
          return {
            status: "TRUE_BW_GRAYSCALE",
            colorSpace: "Grayscale (1-channel)",
            hasOutOfGamut: false,
            message: displayName + " is a True Black & White photo (1-channel Grayscale — 100% desaturated)."
          };
        }
      } catch (eRiCs) {}

      var riB = [0, 0, 0, 0];
      try { riB = item.geometricBounds; } catch (eRb) {}
      var riKey = "RASTER|" + (item.name || "") + "|" + Math.round(riB[0]) + "," + Math.round(riB[1]) + "," + Math.round(riB[2]) + "," + Math.round(riB[3]);
      if (PHOTO_BW_ANALYSIS_CACHE.hasOwnProperty(riKey)) {
        return PHOTO_BW_ANALYSIS_CACHE[riKey];
      }

      var riSample = sampleItemColorDistribution(item);
      var riResult = null;
      var riCsName = "RGB/CMYK";
      try {
        if (item.imageColorSpace === ImageColorSpace.RGB) riCsName = "RGB";
        else if (item.imageColorSpace === ImageColorSpace.CMYK) riCsName = "CMYK";
      } catch (eCsN) {}

      if (riSample) {
        if (riSample.classification === "TRUE_BW_DESATURATED") {
          riResult = {
            status: "TRUE_BW_DESATURATED",
            colorSpace: riCsName + " (R=G=B Desaturated)",
            hasOutOfGamut: false,
            message: displayName + " is a True Black & White photo (100% desaturated " + riCsName + ", zero color cast)."
          };
        } else if (riSample.classification === "FAKE_BW_TINTED") {
          riResult = {
            status: "FAKE_BW_TINTED",
            colorSpace: riCsName,
            hasOutOfGamut: false,
            message: displayName + " appears to be a Black & White photo in " + riCsName + " mode but is NOT totally desaturated (" + riSample.castLabel + ", chroma delta ~" + riSample.avgDelta.toFixed(1) + ") -- convert to Grayscale (Edit > Edit Colors > Convert to Grayscale)."
          };
        } else {
          var riOogPct = Math.max(1, Math.round((riSample.oogRatio || 0) * 100));
          var riHues = (riSample.oogHues && riSample.oogHues.length > 0) ? riSample.oogHues.join(", ") : "vivid saturated colors";
          riResult = {
            status: "COLOR_PHOTO",
            colorSpace: riCsName,
            hasOutOfGamut: riSample.hasOutOfGamut === true,
            oogMessage: riSample.hasOutOfGamut
              ? (displayName + " contains out-of-gamut / gamut-clamped color regions (~" + riOogPct + "% area: " + riHues + ") that may shift or dull in CMYK print -- check proof & add customer note if necessary.")
              : ""
          };
        }
      }
      if (riResult) PHOTO_BW_ANALYSIS_CACHE[riKey] = riResult;
      return riResult;
    }

    // 2. Linked PlacedItem
    if (item.typename === "PlacedItem") {
      var linkedFile = null;
      try {
        if (item.file && item.file.exists) linkedFile = item.file;
      } catch (eLf) {}
      if (!linkedFile) return null;

      var modTime = 0;
      try { if (linkedFile.modified) modTime = linkedFile.modified.getTime(); } catch (eMt) {}
      var cacheKey = "LINK|" + linkedFile.fsName + "|" + linkedFile.length + "|" + modTime;
      if (PHOTO_BW_ANALYSIS_CACHE.hasOwnProperty(cacheKey)) {
        return PHOTO_BW_ANALYSIS_CACHE[cacheKey];
      }

      var headerInfo = inspectImageFileHeader(linkedFile);
      if (headerInfo) {
        if (headerInfo.isTrueGrayscaleHeader) {
          var grayRes = {
            status: "TRUE_BW_GRAYSCALE",
            colorSpace: headerInfo.format + " Grayscale (" + headerInfo.channels + "-channel)",
            hasOutOfGamut: false,
            message: displayName + " is a True Black & White photo (" + headerInfo.format + " 1-channel Grayscale — 100% desaturated)."
          };
          PHOTO_BW_ANALYSIS_CACHE[cacheKey] = grayRes;
          return grayRes;
        }
        if (headerInfo.isNeutralIndexed) {
          var idxGrayRes = {
            status: "TRUE_BW_DESATURATED",
            colorSpace: "PNG Indexed (R=G=B)",
            hasOutOfGamut: false,
            message: displayName + " is a True Black & White photo (PNG neutral gray palette — 100% desaturated)."
          };
          PHOTO_BW_ANALYSIS_CACHE[cacheKey] = idxGrayRes;
          return idxGrayRes;
        }
        if (headerInfo.isTintedIndexed) {
          var idxTintRes = {
            status: "FAKE_BW_TINTED",
            colorSpace: "PNG Indexed",
            hasOutOfGamut: false,
            message: displayName + " appears to be a B&W photo but has a tinted color palette (chroma delta ~" + headerInfo.avgDelta.toFixed(1) + ") -- desaturate completely in Photoshop."
          };
          PHOTO_BW_ANALYSIS_CACHE[cacheKey] = idxTintRes;
          return idxTintRes;
        }
        if (headerInfo.isDuotone) {
          var duoRes = {
            status: "FAKE_BW_TINTED",
            colorSpace: "PSD Duotone",
            hasOutOfGamut: false,
            message: displayName + " is saved in PSD Duotone mode (not totally desaturated) -- convert to Grayscale or desaturate in Photoshop."
          };
          PHOTO_BW_ANALYSIS_CACHE[cacheKey] = duoRes;
          return duoRes;
        }
      }

      // 3-channel RGB or 4-channel CMYK file: sample image regions to distinguish
      // 100% Desaturated RGB B&W vs. Tinted/Fake B&W vs. Full-Color Photo (and Out-of-Gamut colors)
      var sample = sampleItemColorDistribution(item);
      var csLabel = headerInfo ? (headerInfo.format + " " + headerInfo.colorSpace + " (" + headerInfo.channels + "-ch)") : "RGB/CMYK";
      var finalRes = null;

      if (sample) {
        if (sample.classification === "TRUE_BW_DESATURATED") {
          // Note: If the file on disk is 4-channel CMYK and looks B&W, warn if it's 4-color CMYK instead of Grayscale
          if (headerInfo && headerInfo.colorSpace === "CMYK") {
            finalRes = {
              status: "FAKE_BW_TINTED",
              colorSpace: csLabel,
              hasOutOfGamut: false,
              message: displayName + " is a B&W photo saved in 4-channel CMYK mode -- convert to Grayscale or desaturate in Photoshop to prevent 4-color print cast."
            };
          } else {
            finalRes = {
              status: "TRUE_BW_DESATURATED",
              colorSpace: csLabel + " [R=G=B]",
              hasOutOfGamut: false,
              message: displayName + " is a True Black & White photo (100% desaturated " + csLabel + ", R=G=B with zero color cast)."
            };
          }
        } else if (sample.classification === "FAKE_BW_TINTED") {
          finalRes = {
            status: "FAKE_BW_TINTED",
            colorSpace: csLabel,
            hasOutOfGamut: false,
            message: displayName + " appears to be a Black & White photo (" + csLabel + ") but is NOT totally desaturated (" + sample.castLabel + ", chroma delta ~" + sample.avgDelta.toFixed(1) + ") -- desaturate in Photoshop (Ctrl+Shift+U / Image > Mode > Grayscale)."
          };
        } else {
          var oogPct = Math.max(1, Math.round((sample.oogRatio || 0) * 100));
          var oogHuesStr = (sample.oogHues && sample.oogHues.length > 0) ? sample.oogHues.join(", ") : "vivid saturated colors";
          finalRes = {
            status: "COLOR_PHOTO",
            colorSpace: csLabel,
            hasOutOfGamut: sample.hasOutOfGamut === true,
            oogMessage: sample.hasOutOfGamut
              ? (displayName + " (" + csLabel + ") contains out-of-gamut / gamut-clamped color regions (~" + oogPct + "% area: " + oogHuesStr + ") that may shift in CMYK print -- check proof & add a customer note if necessary.")
              : ""
          };
        }
      }

      if (finalRes) {
        PHOTO_BW_ANALYSIS_CACHE[cacheKey] = finalRes;
      }
      return finalRes;
    }

    return null;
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

  // Checks if a Color object is White (0/0/0/0 CMYK, 0% Gray, 255/255/255 RGB, or [Paper]/White Spot)
  function isWhiteColor(col) {
    if (!col) return false;
    try {
      var t = col.typename;
      if (t === "CMYKColor") {
        return (col.cyan <= 0.5 && col.magenta <= 0.5 && col.yellow <= 0.5 && col.black <= 0.5);
      }
      if (t === "GrayColor") {
        return (col.gray <= 0.5);
      }
      if (t === "RGBColor") {
        return (col.red >= 254 && col.green >= 254 && col.blue >= 254);
      }
      if (t === "SpotColor") {
        if (isFoilSpotColor(col)) return false;
        if (col.tint <= 0.5) return true;
        var spName = (col.spot && col.spot.name) ? col.spot.name.toLowerCase() : "";
        if (spName === "[paper]" || spName === "white" || spName === "paper") return true;
        if (col.spot && col.spot.color) return isWhiteColor(col.spot.color);
      }
    } catch (e) {}
    return false;
  }

  // Computes perceptual relative luminance [0..1] (0 = black, 1 = white) for an Illustrator Color
  function getColorLuminance(col) {
    if (!col) return null;
    try {
      var t = col.typename;
      if (t === "NoColor" || t === "GradientColor" || t === "PatternColor") return null;
      if (t === "CMYKColor") {
        var c = Math.max(0, Math.min(100, col.cyan || 0)) / 100;
        var m = Math.max(0, Math.min(100, col.magenta || 0)) / 100;
        var y = Math.max(0, Math.min(100, col.yellow || 0)) / 100;
        var k = Math.max(0, Math.min(100, col.black || 0)) / 100;
        var r = (1 - c) * (1 - k);
        var g = (1 - m) * (1 - k);
        var b = (1 - y) * (1 - k);
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      }
      if (t === "RGBColor") {
        var rr = Math.max(0, Math.min(255, col.red || 0)) / 255;
        var gg = Math.max(0, Math.min(255, col.green || 0)) / 255;
        var bb = Math.max(0, Math.min(255, col.blue || 0)) / 255;
        return 0.2126 * rr + 0.7152 * gg + 0.0722 * bb;
      }
      if (t === "GrayColor") {
        var gr = Math.max(0, Math.min(100, col.gray || 0)) / 100;
        return 1 - gr;
      }
      if (t === "SpotColor") {
        if (isFoilSpotColor(col)) return null;
        var tintRatio = Math.max(0, Math.min(100, col.tint != null ? col.tint : 100)) / 100;
        var baseLum = 0;
        if (col.spot && col.spot.color) {
          var bl = getColorLuminance(col.spot.color);
          if (bl !== null) baseLum = bl;
        }
        return 1 - tintRatio * (1 - baseLum);
      }
    } catch (e) {}
    return null;
  }

  // Checks if a Color is light/near-white (NOT pure white, NOT foil) that may still print or knock out against white paper
  function isLightColor(col) {
    if (!col || isWhiteColor(col) || isFoilSpotColor(col)) return false;
    var lum = getColorLuminance(col);
    if (lum === null) return false;
    return lum >= LIGHT_COLOR_LUMINANCE_THRESHOLD;
  }

  // Checks whether two Illustrator Color objects represent consistent / matching colors
  function isColorConsistent(c1, c2) {
    if (!c1 || !c2) return true;
    var t1 = c1.typename;
    var t2 = c2.typename;
    if (t1 === "NoColor" || t2 === "NoColor") return true;
    if (t1 !== t2) return false;

    if (t1 === "CMYKColor") {
      return (
        Math.abs(c1.cyan - c2.cyan) < 1.0 &&
        Math.abs(c1.magenta - c2.magenta) < 1.0 &&
        Math.abs(c1.yellow - c2.yellow) < 1.0 &&
        Math.abs(c1.black - c2.black) < 1.0
      );
    }
    if (t1 === "RGBColor") {
      return (
        Math.abs(c1.red - c2.red) < 2.0 &&
        Math.abs(c1.green - c2.green) < 2.0 &&
        Math.abs(c1.blue - c2.blue) < 2.0
      );
    }
    if (t1 === "GrayColor") {
      return Math.abs(c1.gray - c2.gray) < 1.0;
    }
    if (t1 === "SpotColor") {
      var s1Name = (c1.spot && c1.spot.name) ? c1.spot.name : "";
      var s2Name = (c2.spot && c2.spot.name) ? c2.spot.name : "";
      return (s1Name === s2Name && Math.abs(c1.tint - c2.tint) < 1.0);
    }
    if (t1 === "GradientColor") {
      var g1 = (c1.gradient && c1.gradient.name) ? c1.gradient.name : "";
      var g2 = (c2.gradient && c2.gradient.name) ? c2.gradient.name : "";
      return g1 === g2;
    }
    if (t1 === "PatternColor") {
      var p1 = (c1.pattern && c1.pattern.name) ? c1.pattern.name : "";
      var p2 = (c2.pattern && c2.pattern.name) ? c2.pattern.name : "";
      return p1 === p2;
    }
    return true;
  }

  // Formats an Illustrator Color object into a readable descriptive string
  function formatColorLabel(col) {
    if (!col || col.typename === "NoColor") return "[None]";
    var t = col.typename;
    if (t === "CMYKColor") {
      return "CMYK(" + Math.round(col.cyan) + "/" + Math.round(col.magenta) + "/" + Math.round(col.yellow) + "/" + Math.round(col.black) + ")";
    }
    if (t === "RGBColor") {
      return "RGB(" + Math.round(col.red) + "/" + Math.round(col.green) + "/" + Math.round(col.blue) + ")";
    }
    if (t === "GrayColor") {
      return "Gray(" + Math.round(col.gray) + "%)";
    }
    if (t === "SpotColor") {
      var sName = (col.spot && col.spot.name) ? col.spot.name : "Spot";
      return 'Spot "' + sName + '" (' + Math.round(col.tint) + "%)";
    }
    if (t === "GradientColor") {
      return 'Gradient "' + ((col.gradient && col.gradient.name) || "") + '"';
    }
    if (t === "PatternColor") {
      return 'Pattern "' + ((col.pattern && col.pattern.name) || "") + '"';
    }
    return t;
  }

  // Safely attempts to highlight/select a specific text substring inside a TextFrame in Illustrator UI
  function highlightTextInFrame(tf, targetSubstr) {
    if (!tf || tf.typename !== "TextFrame" || !targetSubstr) return false;
    try {
      var raw = tf.contents || "";
      if (!raw) return false;

      // Unlock item and its ancestor layers/groups if locked so text selection is permitted
      if (tf.locked) {
        try { tf.locked = false; } catch (eL1) {}
      }
      if (tf.layer && tf.layer.locked) {
        try { tf.layer.locked = false; } catch (eL2) {}
      }
      var p = tf.parent;
      while (p && p.typename !== "Document") {
        if (p.hidden) { try { p.hidden = false; } catch (eH) {} }
        if (p.locked) { try { p.locked = false; } catch (eLK) {} }
        p = p.parent;
      }

      var idx = raw.indexOf(targetSubstr);
      if (idx === -1) {
        idx = raw.toLowerCase().indexOf(targetSubstr.toLowerCase());
      }
      if (idx === -1) return false;

      var targetLen = targetSubstr.length;

      // Method 1: Illustrator native textRange start & length selection
      try {
        var tr = tf.textRange;
        tr.start = idx;
        tr.length = targetLen;
        tr.select(false);
        return true;
      } catch (e1) {}

      // Method 2: Characters collection subrange selection
      try {
        var chars = tf.textRange.characters;
        if (chars && idx >= 0 && idx < chars.length) {
          var chRange = chars[idx];
          chRange.length = targetLen;
          chRange.select(false);
          return true;
        }
      } catch (e2) {}

      // Method 3: Word-level match via words collection
      try {
        var words = tf.words;
        if (words && words.length > 0) {
          var cleanTarget = trimStr(targetSubstr).toLowerCase();
          for (var w = 0; w < words.length; w++) {
            var wTxt = trimStr(words[w].contents || "").toLowerCase();
            if (wTxt === cleanTarget || (cleanTarget.length > 2 && wTxt.indexOf(cleanTarget) !== -1)) {
              words[w].select(false);
              return true;
            }
          }
        }
      } catch (e3) {}
    } catch (eGlobal) {}

    return false;
  }

  // Zooms and selects a specific PageItem on the Illustrator canvas, highlighting the target text if applicable
  function selectAndZoomToItem(item, targetSubstr) {
    if (!item) return;
    syncActiveDocument();
    try {
      if (item.locked) {
        try { item.locked = false; } catch (eL1) {}
      }
      if (item.layer && item.layer.locked) {
        try { item.layer.locked = false; } catch (eL2) {}
      }

      doc.selection = null;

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

      var textHighlighted = false;
      if (item.typename === "TextFrame" && targetSubstr) {
        textHighlighted = highlightTextInFrame(item, targetSubstr);
      }

      if (!textHighlighted) {
        try {
          item.selected = true;
        } catch (eSel) {}
      }

      app.redraw();
    } catch (e) {}
  }

  // --------------------------------------------------------------------------
  // 0.225" VISUAL SAFETY GUIDES LAYER TOGGLE
  // --------------------------------------------------------------------------
  function hasSafetyGuidesLayer() {
    if (!syncActiveDocument()) return false;
    for (var i = 0; i < doc.layers.length; i++) {
      if (doc.layers[i].name === SAFETY_GUIDE_LAYER_NAME) return true;
    }
    return false;
  }

  function removeSafetyGuidesLayer() {
    if (!syncActiveDocument()) return;
    for (var i = doc.layers.length - 1; i >= 0; i--) {
      if (doc.layers[i].name === SAFETY_GUIDE_LAYER_NAME) {
        doc.layers[i].locked = false;
        doc.layers[i].remove();
      }
    }
    app.redraw();
  }

  function toggleSafetyGuidesLayer() {
    if (!syncActiveDocument()) return false;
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
  // MINTED LOGO VISIBILITY & 0.225" SAFE GUIDE DETECTOR
  // Checks ALL layers (visible and hidden, including Layer 4 / Layer 5) so a
  // Minted Logo is never hidden in any layer and sits within the 0.225" safe guide.
  // --------------------------------------------------------------------------
  function getItemVisibilityDetails(item) {
    var cur = item;
    while (cur && cur.typename !== "Document") {
      try {
        if (cur.typename === "Layer") {
          if (cur.visible === false) {
            return { visible: false, reason: 'layer "' + (cur.name || "unnamed") + '" is hidden' };
          }
        } else if (cur.hidden === true) {
          var nm = "";
          try { nm = cur.name ? (' "' + cur.name + '"') : ""; } catch (eN) {}
          return { visible: false, reason: (cur.typename || "item") + nm + " is hidden" };
        }
      } catch (eVis) {}
      try {
        cur = cur.parent;
      } catch (ePar) {
        break;
      }
    }
    return { visible: true, reason: "" };
  }

  function findClosestArtboardForBounds(bounds) {
    var ab = findContainingArtboard(bounds);
    if (ab) return ab;
    if (!bounds || bounds.length !== 4 || !doc || !doc.artboards || doc.artboards.length === 0) return null;
    var cx = (bounds[0] + bounds[2]) / 2;
    var cy = (bounds[1] + bounds[3]) / 2;
    var bestIdx = 0;
    var bestDist = 1e18;
    for (var i = 0; i < doc.artboards.length; i++) {
      var r = doc.artboards[i].artboardRect;
      var acx = (r[0] + r[2]) / 2;
      var acy = (r[1] + r[3]) / 2;
      var d = (cx - acx) * (cx - acx) + (cy - acy) * (cy - acy);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return { index: bestIdx + 1, name: doc.artboards[bestIdx].name, rect: doc.artboards[bestIdx].artboardRect };
  }

  function evaluateSafeGuideBounds(bounds) {
    var abInfo = findClosestArtboardForBounds(bounds);
    if (!abInfo || !bounds || bounds.length !== 4) {
      return { checked: false, inside: true, minDistPts: 999, minDistIn: "0.000", edgeName: "", artboardIndex: 1 };
    }
    var ab = abInfo.rect; // [left, top, right, bottom]
    var distLeft = bounds[0] - ab[0];
    var distTop = ab[1] - bounds[1];
    var distRight = ab[2] - bounds[2];
    var distBottom = bounds[3] - ab[3];

    var minDistPts = distLeft;
    var edgeName = "Left";
    if (distTop < minDistPts) { minDistPts = distTop; edgeName = "Top"; }
    if (distRight < minDistPts) { minDistPts = distRight; edgeName = "Right"; }
    if (distBottom < minDistPts) { minDistPts = distBottom; edgeName = "Bottom"; }

    return {
      checked: true,
      inside: (minDistPts >= SAFETY_MARGIN_PTS - 0.5),
      minDistPts: minDistPts,
      minDistIn: (minDistPts / 72).toFixed(3),
      edgeName: edgeName,
      artboardIndex: abInfo.index
    };
  }

  function detectMintedLogoCandidates(targetDoc, isLetterpress) {
    var tier1 = []; // Explicit name/text matches across ALL layers (visible or hidden)
    var tier2 = []; // Positional Layer 4 / Layer 5 compact artwork fallback
    if (!targetDoc) return { candidates: [], tier: 0 };

    function isLogoNameStr(str) {
      if (!str) return false;
      if (str === SAFETY_GUIDE_LAYER_NAME) return false;
      return /(?:minted|mited|\blogo\b)/i.test(str);
    }

    function getBoundsSafe(it) {
      try {
        var b = it.visibleBounds;
        if (b && b.length === 4) return b;
      } catch (e1) {}
      try {
        var g = it.geometricBounds;
        if (g && g.length === 4) return g;
      } catch (e2) {}
      return null;
    }

    function isGuideOrEmpty(it) {
      try {
        if (it.typename === "PathItem" && it.guides) return true;
        if (it.typename === "CompoundPathItem" && it.pathItems.length > 0 && it.pathItems[0].guides) return true;
        if (it.typename === "TextFrame" && trimStr(it.contents || "").length === 0) return true;
      } catch (e) {}
      return false;
    }

    function isBackgroundRectForBounds(b) {
      if (!b || b.length !== 4) return false;
      var abInfo = findClosestArtboardForBounds(b);
      if (!abInfo) return false;
      var abW = Math.abs(abInfo.rect[2] - abInfo.rect[0]);
      var abH = Math.abs(abInfo.rect[1] - abInfo.rect[3]);
      var w = Math.abs(b[2] - b[0]);
      var h = Math.abs(b[1] - b[3]);
      return (abW > 0 && abH > 0 && w >= abW * 0.65 && h >= abH * 0.65);
    }

    function scanContainerForExplicitLogos(container, layerName, parentIsLogoLayer) {
      var items = null;
      try { items = container.pageItems; } catch (e) { return; }
      if (!items) return;

      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (isGuideOrEmpty(it)) continue;
        if (isLetterpress && isInsideLetterpressEditableGroup(it)) continue;

        var itName = "";
        try { itName = it.name || ""; } catch (eN) {}
        var matchedExplicit = parentIsLogoLayer || isLogoNameStr(itName);
        var matchSource = parentIsLogoLayer ? ('logo layer "' + layerName + '"') : ('item "' + itName + '"');

        if (!matchedExplicit && it.typename === "SymbolItem") {
          try {
            if (it.symbol && isLogoNameStr(it.symbol.name)) {
              matchedExplicit = true;
              matchSource = 'symbol "' + it.symbol.name + '"';
            }
          } catch (eSym) {}
        }
        if (!matchedExplicit && it.typename === "PlacedItem") {
          try {
            if (it.file && isLogoNameStr(it.file.name)) {
              matchedExplicit = true;
              matchSource = 'placed file "' + it.file.name + '"';
            }
          } catch (ePl) {}
        }
        if (!matchedExplicit && it.typename === "TextFrame") {
          try {
            var txt = it.contents || "";
            if (/\bminted(?:\.com)?\b/i.test(txt)) {
              matchedExplicit = true;
              matchSource = 'text "' + truncateStr(txt, 24) + '"';
            }
          } catch (eTxt) {}
        }

        if (matchedExplicit) {
          var b = getBoundsSafe(it);
          if (b && !isBackgroundRectForBounds(b)) {
            var visInfo = getItemVisibilityDetails(it);
            tier1.push({
              item: it,
              bounds: b,
              layerName: layerName,
              matchSource: matchSource,
              visible: visInfo.visible,
              hiddenReason: visInfo.reason,
              safeInfo: evaluateSafeGuideBounds(b)
            });
          }
          // Do not recurse into an already-matched logo group so we don't emit duplicate hits per letter path
          continue;
        }

        // Recurse into non-matching GroupItems to find nested Minted Logo groups/items
        if (it.typename === "GroupItem") {
          scanContainerForExplicitLogos(it, layerName, false);
        }
      }
    }

    function scanLayerTree(layerList, nonGuideTopLayers) {
      for (var l = 0; l < layerList.length; l++) {
        var lyr = layerList[l];
        if (!lyr || lyr.name === SAFETY_GUIDE_LAYER_NAME) continue;
        if (nonGuideTopLayers) nonGuideTopLayers.push(lyr);
        var lyrIsLogo = isLogoNameStr(lyr.name);
        scanContainerForExplicitLogos(lyr, lyr.name, lyrIsLogo);

        // If the layer itself is named as a logo layer and has no pageItems directly, still check sublayers
        try {
          if (lyr.layers && lyr.layers.length > 0) {
            scanLayerTree(lyr.layers, null);
          }
        } catch (eSub) {}
      }
    }

    var nonGuideTopLayers = [];
    scanLayerTree(targetDoc.layers, nonGuideTopLayers);

    if (tier1.length > 0) {
      return { candidates: tier1, tier: 1 };
    }

    // Tier 2 Fallback: Check Layer 4 and Layer 5 (by name "Layer 4"/"Layer 5" or 4th/5th layer from bottom)
    var candidateLayers = [];
    var seenLayerNames = {};
    for (var tl = 0; tl < nonGuideTopLayers.length; tl++) {
      var topLyr = nonGuideTopLayers[tl];
      if (/^layer\s*[45]\b/i.test(trimStr(topLyr.name || ""))) {
        candidateLayers.push(topLyr);
        seenLayerNames[topLyr.name + "|" + tl] = true;
      }
    }
    // If layers aren't literally named "Layer 4"/"Layer 5" and doc has >= 4 layers, inspect 4th & 5th from bottom
    if (candidateLayers.length === 0 && nonGuideTopLayers.length >= 4) {
      var idx4 = nonGuideTopLayers.length - 4; // 4th layer from bottom
      var idx5 = nonGuideTopLayers.length - 5; // 5th layer from bottom (if >= 5 layers)
      if (idx4 >= 0) candidateLayers.push(nonGuideTopLayers[idx4]);
      if (idx5 >= 0) candidateLayers.push(nonGuideTopLayers[idx5]);
    }

    for (var cl = 0; cl < candidateLayers.length; cl++) {
      var cLyr = candidateLayers[cl];
      var lyrName = cLyr.name || ("Layer #" + (cl + 1));
      var loosePathsByAb = {}; // abIndex -> { bounds, firstItem, allHidden, hiddenReason, count }

      var items2 = null;
      try { items2 = cLyr.pageItems; } catch (eItems) { continue; }
      if (!items2) continue;

      for (var p = 0; p < items2.length; p++) {
        var it2 = items2[p];
        if (isGuideOrEmpty(it2)) continue;
        if (isLetterpress && isInsideLetterpressEditableGroup(it2)) continue;

        var b2 = getBoundsSafe(it2);
        if (!b2 || isBackgroundRectForBounds(b2)) continue;

        var ab2 = findClosestArtboardForBounds(b2);
        if (!ab2) continue;
        var abW2 = Math.abs(ab2.rect[2] - ab2.rect[0]);
        var abH2 = Math.abs(ab2.rect[1] - ab2.rect[3]);
        var w2 = Math.abs(b2[2] - b2[0]);
        var h2 = Math.abs(b2[1] - b2[3]);

        // Skip large design illustrations or photos; focus on compact logo-sized items
        if (w2 > abW2 * 0.65 || h2 > abH2 * 0.30) continue;

        var vis2 = getItemVisibilityDetails(it2);
        if (it2.typename === "PathItem" && w2 < 72 && h2 < 45) {
          // Collect small ungrouped letter paths on Layer 4/5 into one combined bounding box per artboard
          var abKey = String(ab2.index);
          if (!loosePathsByAb[abKey]) {
            loosePathsByAb[abKey] = {
              bounds: [b2[0], b2[1], b2[2], b2[3]],
              firstItem: it2,
              anyHidden: !vis2.visible,
              hiddenReason: vis2.reason,
              count: 1
            };
          } else {
            var grp = loosePathsByAb[abKey];
            grp.bounds[0] = Math.min(grp.bounds[0], b2[0]);
            grp.bounds[1] = Math.max(grp.bounds[1], b2[1]);
            grp.bounds[2] = Math.max(grp.bounds[2], b2[2]);
            grp.bounds[3] = Math.min(grp.bounds[3], b2[3]);
            if (!vis2.visible && !grp.anyHidden) {
              grp.anyHidden = true;
              grp.hiddenReason = vis2.reason;
            }
            grp.count++;
          }
        } else if (w2 >= 8 && h2 >= 4) {
          tier2.push({
            item: it2,
            bounds: b2,
            layerName: lyrName,
            matchSource: 'Layer 4/5 artwork ("' + lyrName + '")',
            visible: vis2.visible,
            hiddenReason: vis2.reason,
            safeInfo: evaluateSafeGuideBounds(b2)
          });
        }
      }

      for (var ak in loosePathsByAb) {
        if (!loosePathsByAb.hasOwnProperty(ak)) continue;
        var lpGrp = loosePathsByAb[ak];
        var gw = Math.abs(lpGrp.bounds[2] - lpGrp.bounds[0]);
        var gh = Math.abs(lpGrp.bounds[1] - lpGrp.bounds[3]);
        if (gw >= 8 && gh >= 4) {
          tier2.push({
            item: lpGrp.firstItem,
            bounds: lpGrp.bounds,
            layerName: lyrName,
            matchSource: 'Layer 4/5 vector paths ("' + lyrName + '")',
            visible: !lpGrp.anyHidden,
            hiddenReason: lpGrp.hiddenReason,
            safeInfo: evaluateSafeGuideBounds(lpGrp.bounds)
          });
        }
      }
    }

    return { candidates: tier2, tier: tier2.length > 0 ? 2 : 0 };
  }

  // --------------------------------------------------------------------------
  // TEXT OVERLAP & TOUCHING DETECTOR (Text-to-Text & Text-to-Element)
  // --------------------------------------------------------------------------
  function boundsTouchOrOverlap(a, b, tol) {
    return (
      a[0] <= b[2] + tol &&
      a[2] >= b[0] - tol &&
      a[1] >= b[3] - tol &&
      a[3] <= b[1] + tol
    );
  }

  function boundsStrictlyEncloses(outer, inner, pad) {
    return (
      outer[0] <= inner[0] - pad &&
      outer[2] >= inner[2] + pad &&
      outer[1] >= inner[1] + pad &&
      outer[3] <= inner[3] - pad
    );
  }

  function getTightTextBounds(tf) {
    try {
      var b = tf.geometricBounds; // [left, top, right, bottom]
      if (!b || b.length !== 4) return null;
      var out = [b[0], b[1], b[2], b[3]];
      // For Area Text, trim empty trailing vertical space below the last rendered line
      if (tf.kind !== TextType.POINTTEXT && tf.lines && tf.lines.length > 0) {
        var estHeight = 0;
        for (var i = 0; i < tf.lines.length; i++) {
          var lineSize = 10;
          var lineLeading = 0;
          try {
            var ca = tf.lines[i].characterAttributes;
            if (ca.size && ca.size > 0) lineSize = ca.size;
            if (!ca.autoLeading && ca.leading && ca.leading > 0) {
              lineLeading = ca.leading;
            } else {
              lineLeading = lineSize * 1.25;
            }
          } catch (eLine) {
            lineLeading = 12;
          }
          estHeight += lineLeading;
        }
        var boxH = Math.abs(out[1] - out[3]);
        if (estHeight > 0 && boxH > estHeight + 6) {
          out[3] = Math.max(out[3], out[1] - estHeight - 2);
        }
      }
      return out;
    } catch (e) {
      return null;
    }
  }

  function getClippedElementBounds(item) {
    var b = null;
    try { b = item.visibleBounds; } catch (e1) {}
    if (!b || b.length !== 4) {
      try { b = item.geometricBounds; } catch (e2) {}
    }
    if (!b || b.length !== 4) return null;
    var eff = [b[0], b[1], b[2], b[3]];

    // Clamp to any ancestor clipping GroupItem's clipping path bounds
    try {
      var cur = item.parent;
      while (cur && cur.typename !== "Document" && cur.typename !== "Layer") {
        if (cur.typename === "GroupItem" && cur.clipped === true) {
          var maskBounds = null;
          for (var i = 0; i < cur.pageItems.length; i++) {
            var child = cur.pageItems[i];
            if (child.typename === "PathItem" && child.clipping) {
              maskBounds = child.geometricBounds;
              break;
            }
            if (child.typename === "CompoundPathItem" && child.pathItems.length > 0 && child.pathItems[0].clipping) {
              maskBounds = child.geometricBounds;
              break;
            }
          }
          if (maskBounds && maskBounds.length === 4) {
            eff[0] = Math.max(eff[0], maskBounds[0]);
            eff[1] = Math.min(eff[1], maskBounds[1]);
            eff[2] = Math.min(eff[2], maskBounds[2]);
            eff[3] = Math.max(eff[3], maskBounds[3]);
            if (eff[0] > eff[2] || eff[3] > eff[1]) return null;
          }
        }
        cur = cur.parent;
      }
    } catch (eClip) {}

    return eff;
  }

  function checkTextOverlaps(targetDoc, addEntry) {
    if (!targetDoc) return;
    var textInfos = [];
    var unionMinX = 1e18, unionMaxY = -1e18, unionMaxX = -1e18, unionMinY = 1e18;

    for (var t = 0; t < targetDoc.textFrames.length; t++) {
      var tf = targetDoc.textFrames[t];
      if (!isLayerAndParentsVisible(tf)) continue;
      var raw = tf.contents || "";
      if (trimStr(raw).length === 0) continue;
      var tb = getTightTextBounds(tf);
      if (!tb) continue;
      var ab = findClosestArtboardForBounds(tb);
      var abIdx = ab ? ab.index : 0;
      var abRect = ab ? ab.rect : null;
      var tw = Math.abs(tb[2] - tb[0]);
      var th = Math.abs(tb[1] - tb[3]);
      if (tw <= 0.5 || th <= 0.5) continue;

      textInfos.push({
        idx: textInfos.length,
        frame: tf,
        bounds: tb,
        area: tw * th,
        abIndex: abIdx,
        abRect: abRect,
        snippet: truncateStr(raw, 34),
        layerName: getItemLayerName(tf)
      });

      if (tb[0] < unionMinX) unionMinX = tb[0];
      if (tb[1] > unionMaxY) unionMaxY = tb[1];
      if (tb[2] > unionMaxX) unionMaxX = tb[2];
      if (tb[3] < unionMinY) unionMinY = tb[3];
    }

    if (textInfos.length === 0) return;

    var hadOverlap = false;
    var textElemFlagCount = {}; // tfIdx -> count of element collisions flagged
    var reportedPairKeys = {};  // dedupe keys

    // Pass A: Text-to-Text touches or overlaps
    for (var i = 0; i < textInfos.length; i++) {
      for (var j = i + 1; j < textInfos.length; j++) {
        var a = textInfos[i];
        var b = textInfos[j];
        if (a.abIndex !== b.abIndex) continue;
        if (!boundsTouchOrOverlap(a.bounds, b.bounds, TEXT_OVERLAP_TOLERANCE_PTS)) continue;

        var ox = Math.min(a.bounds[2], b.bounds[2]) - Math.max(a.bounds[0], b.bounds[0]);
        var oy = Math.min(a.bounds[1], b.bounds[1]) - Math.max(a.bounds[3], b.bounds[3]);
        var isClearOverlap = (ox > 2.0 && oy > 2.0);
        var relWord = (ox > 0.5 && oy > 0.5) ? "overlaps" : "touches";

        hadOverlap = true;
        addEntry(
          isClearOverlap ? "FAIL" : "WARN",
          "Text Overlap",
          'Text "' + a.snippet + '" ' + relWord + ' text "' + b.snippet + '" — check spacing and placement.',
          a.frame
        );
      }
    }

    var unionBounds = [unionMinX, unionMaxY, unionMaxX, unionMinY];

    function testElementAgainstTexts(elItem, elLabel, isPhotoOrRaster, isHollowClosedStroke, strokeW, isFilledShape) {
      var eb = getClippedElementBounds(elItem);
      if (!eb) return;
      if (!boundsTouchOrOverlap(eb, unionBounds, TEXT_OVERLAP_TOLERANCE_PTS)) return;

      var ew = Math.abs(eb[2] - eb[0]);
      var eh = Math.abs(eb[1] - eb[3]);
      if (ew <= 0.2 || eh <= 0.2) return;
      var elArea = ew * eh;
      var elLayer = getItemLayerName(elItem);

      // Dedupe container identity so a complex multi-path graphic triggers once per text frame
      var dedupeContainer = elLabel + "|" + elLayer;
      try {
        if (elItem.parent && elItem.parent.typename === "CompoundPathItem") {
          dedupeContainer = "CP|" + (elItem.parent.name || "") + "|" + elLayer;
        } else if (elItem.parent && elItem.parent.typename === "GroupItem") {
          var pB = elItem.parent.geometricBounds;
          dedupeContainer = "GRP|" + Math.round(pB[0]) + "," + Math.round(pB[1]) + "|" + elLayer;
        }
      } catch (eDc) {}

      for (var ti = 0; ti < textInfos.length; ti++) {
        var tInfo = textInfos[ti];
        if ((textElemFlagCount[ti] || 0) >= 2) continue; // cap to 2 element collision alerts per text frame
        if (!boundsTouchOrOverlap(tInfo.bounds, eb, TEXT_OVERLAP_TOLERANCE_PTS)) continue;

        // Skip background containers that intentionally sit behind text with generous padding
        if (isPhotoOrRaster) {
          if (boundsStrictlyEncloses(eb, tInfo.bounds, 6.0)) continue;
        } else if (isHollowClosedStroke) {
          var borderPad = (strokeW / 2) + 1.0;
          if (boundsStrictlyEncloses(eb, tInfo.bounds, borderPad)) continue;
        } else if (isFilledShape) {
          var isArtboardBg = false;
          if (tInfo.abRect) {
            var abW = Math.abs(tInfo.abRect[2] - tInfo.abRect[0]);
            var abH = Math.abs(tInfo.abRect[1] - tInfo.abRect[3]);
            if (abW > 0 && abH > 0 && ew >= abW * 0.45 && eh >= abH * 0.45) {
              isArtboardBg = true;
            }
          }
          if ((isArtboardBg || elArea >= tInfo.area * 2.5) && boundsStrictlyEncloses(eb, tInfo.bounds, 6.0)) {
            continue;
          }
        }

        var pairKey = ti + "|" + dedupeContainer;
        if (reportedPairKeys[pairKey]) continue;
        reportedPairKeys[pairKey] = true;
        textElemFlagCount[ti] = (textElemFlagCount[ti] || 0) + 1;

        var ox2 = Math.min(tInfo.bounds[2], eb[2]) - Math.max(tInfo.bounds[0], eb[0]);
        var oy2 = Math.min(tInfo.bounds[1], eb[1]) - Math.max(tInfo.bounds[3], eb[3]);
        var rel2 = (ox2 > 0.5 && oy2 > 0.5) ? "overlaps" : "touches";

        hadOverlap = true;
        addEntry(
          "WARN",
          "Text Overlap",
          'Text "' + tInfo.snippet + '" ' + rel2 + ' ' + elLabel + ' on layer "' + elLayer + '" — verify text does not collide with design elements.',
          tInfo.frame
        );
      }
    }

    // Pass B1: Placed & Raster photos/images (catches text colliding with photo edges)
    for (var pi = 0; pi < targetDoc.placedItems.length; pi++) {
      var placed = targetDoc.placedItems[pi];
      if (!isLayerAndParentsVisible(placed)) continue;
      var plLabel = "placed image";
      try { if (placed.file && placed.file.name) plLabel = 'photo "' + placed.file.name + '"'; } catch (ePn) {}
      testElementAgainstTexts(placed, plLabel, true, false, 0, true);
    }
    for (var ri = 0; ri < targetDoc.rasterItems.length; ri++) {
      var rast = targetDoc.rasterItems[ri];
      if (!isLayerAndParentsVisible(rast)) continue;
      var rsLabel = rast.name ? ('raster "' + rast.name + '"') : "embedded image";
      testElementAgainstTexts(rast, rsLabel, true, false, 0, true);
    }

    // Pass B2: SymbolItems
    for (var si = 0; si < targetDoc.symbolItems.length; si++) {
      var sym = targetDoc.symbolItems[si];
      if (!isLayerAndParentsVisible(sym)) continue;
      var syLabel = "symbol";
      try { if (sym.symbol && sym.symbol.name) syLabel = 'symbol "' + sym.symbol.name + '"'; } catch (eSn) {}
      testElementAgainstTexts(sym, syLabel, false, false, 0, true);
    }

    // Pass B3: Vector PathItems (including paths inside CompoundPaths & Groups)
    var maxPathsToScan = Math.min(targetDoc.pathItems.length, 12000);
    for (var k = 0; k < maxPathsToScan; k++) {
      var pItem = targetDoc.pathItems[k];
      try {
        if (pItem.guides || pItem.clipping) continue;
        if (!isLayerAndParentsVisible(pItem)) continue;

        var hasFill = (pItem.filled && pItem.fillColor && pItem.fillColor.typename !== "NoColor");
        var hasStroke = (pItem.stroked && pItem.strokeColor && pItem.strokeColor.typename !== "NoColor" && pItem.strokeWeight > 0);
        if (!hasFill && !hasStroke) continue;

        var isHollowBorder = (!hasFill && hasStroke && pItem.closed && pItem.pathPoints && pItem.pathPoints.length >= 4);
        var pathLbl = pItem.name ? ('artwork "' + pItem.name + '"') : (isHollowBorder ? "border/frame" : "artwork element");
        testElementAgainstTexts(pItem, pathLbl, false, isHollowBorder, hasStroke ? pItem.strokeWeight : 0, hasFill);
      } catch (eP) {}
    }

    if (!hadOverlap) {
      addEntry("PASS", "Text Overlap", "No text frames touch or overlap other text or design elements.", null);
    }
  }

  // --------------------------------------------------------------------------
  // MAIN AUDIT ENGINE
  // --------------------------------------------------------------------------
  function runChecklistAudit(productMode) {
    syncActiveDocument();
    var report = {
      entries: [], // { status: "FAIL"|"WARN"|"PASS", category: string, message: string, location: string, item: PageItem|null }
      failCount: 0,
      warnCount: 0,
      passCount: 0,
      fixableEmptyBoxes: 0,
      fixableDoubleSpaces: 0,
      fixablePrimeMarks: 0,
      fixableScriptTracking: 0,
      fixableScriptStrokeJoins: 0,
      fixableWhiteStrokes: 0,
      fixableLetterpressSetup: 0,
      offendingItems: [],
      detectedURLs: []
    };

    function addEntry(status, category, message, item, targetText) {
      var loc = item ? getItemLocationLabel(item) : "Document";
      report.entries.push({
        status: status,
        category: category,
        message: message,
        location: loc,
        item: item || null,
        targetText: targetText || null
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
    var isEnvelope = (productMode === "Envelope / Addressing");
    var minFontPt = isEnvelope ? (MIN_FONT_SIZE_STD + 2) : (isCFT ? MIN_FONT_SIZE_CFT : MIN_FONT_SIZE_STD);

    // 1. Document Color Profile / Color Space Check
    // Per doc/wedding_letterpress_color_management.md:
    // "Full letterpress items do not require a specific color mode (RGB or CMYK) because Pantone inks are used for printing.
    //  For digital items using Bridge swatches, the color mode should be CMYK."
    if (isLetterpress) {
      var lpColorSpaceName = (doc.documentColorSpace === DocumentColorSpace.CMYK) ? "CMYK" : "RGB";
      addEntry(
        "PASS",
        "Design File",
        "Document color space is " + lpColorSpaceName + " (Full Letterpress uses Pantone Spot inks; CMYK required only for digital Bridge items).",
        null
      );
    } else if (doc.documentColorSpace !== DocumentColorSpace.CMYK) {
      addEntry("FAIL", "Design File", "Document color mode is RGB (must be CMYK for digital print/prepress & Pantone Bridge items).", null);
    } else {
      addEntry("PASS", "Design File", "Document color space is CMYK.", null);
    }

    // 1b. Illustrator CS6 (.ai v16) File Version Check
    var cs6Info = detectIllustratorCS6File(doc);
    if (cs6Info.isCS6) {
      addEntry("PASS", "Design File / CS6", "File is saved as Illustrator CS6 (.ai)" + (cs6Info.detail ? (" [" + cs6Info.detail + "]") : "") + ".", null);
    } else if (cs6Info.status === "unsaved" || cs6Info.status === "not_ai") {
      addEntry("WARN", "Design File / CS6", cs6Info.message, null);
    } else if (cs6Info.status === "other_version") {
      if (cs6Info.majorVersion && cs6Info.majorVersion > 16) {
        addEntry(
          "FAIL",
          "Design File / CS6",
          "File is saved as " + cs6Info.versionLabel + " — NOT Illustrator CS6! Newer Illustrator versions can cause prepress errors; click 'Save Down to CS6 (.ai)'.",
          null
        );
      } else {
        addEntry(
          "WARN",
          "Design File / CS6",
          "File is saved as " + cs6Info.versionLabel + " (older than CS6) — re-save as Illustrator CS6 (.ai).",
          null
        );
      }
    } else {
      addEntry("WARN", "Design File / CS6", "Could not verify Illustrator CS6 version from file header — click 'Save Down to CS6 (.ai)' to be safe.", null);
    }

    // 1c. Document File Size Limit Check (<= 300 MB)
    var fileSizeInfo = checkDocumentFileSize(doc);
    if (fileSizeInfo.status === "exceeds") {
      addEntry(
        "FAIL",
        "Design File / Size",
        "File size is " + fileSizeInfo.mb.toFixed(1) + " MB — EXCEEDS the " + MAX_FILE_SIZE_MB + " MB limit! Compress/downsample raster assets or remove unused hidden artwork before saving.",
        null
      );
    } else if (fileSizeInfo.status === "unsaved") {
      addEntry(
        "WARN",
        "Design File / Size",
        "Document is not saved to disk yet — save first to verify file size does not exceed " + MAX_FILE_SIZE_MB + " MB.",
        null
      );
    } else if (fileSizeInfo.status === "ok") {
      if (fileSizeInfo.mb >= MAX_FILE_SIZE_MB * 0.9) {
        addEntry(
          "WARN",
          "Design File / Size",
          "File size is " + fileSizeInfo.mb.toFixed(1) + " MB — approaching the " + MAX_FILE_SIZE_MB + " MB limit.",
          null
        );
      } else {
        addEntry(
          "PASS",
          "Design File / Size",
          "File size is " + fileSizeInfo.mb.toFixed(2) + " MB (within the " + MAX_FILE_SIZE_MB + " MB limit).",
          null
        );
      }
    }

    // 1d. Minted Logo Visibility (not hidden in any layer) & 0.225" Safe Guide Check (commonly Layer 4 or Layer 5)
    var logoScan = detectMintedLogoCandidates(doc, isLetterpress);
    if (logoScan.candidates.length === 0) {
      if (!isEnvelope) {
        addEntry(
          "WARN",
          "Minted Logo",
          'Minted Logo not detected in any layer (checked all layers including Layer 4 & Layer 5) — verify the Minted Logo is present, visible, and inside the 0.225" safe guide.',
          null
        );
      }
    } else {
      var anyLogoPassed = false;
      var anyLogoFailed = false;
      var passedLogoDescs = [];
      for (var lc = 0; lc < logoScan.candidates.length; lc++) {
        var cand = logoScan.candidates[lc];
        var candFailed = false;
        if (!cand.visible) {
          candFailed = true;
          anyLogoFailed = true;
          addEntry(
            "FAIL",
            "Minted Logo",
            'Minted Logo is HIDDEN (' + cand.hiddenReason + ') on layer "' + cand.layerName + '" — ensure the Minted Logo is visible and not hidden in any layer.',
            cand.item
          );
        }
        if (cand.safeInfo && cand.safeInfo.checked && !cand.safeInfo.inside) {
          candFailed = true;
          anyLogoFailed = true;
          addEntry(
            "FAIL",
            "Minted Logo",
            'Minted Logo on layer "' + cand.layerName + '" is outside/crossing the 0.225" safe guide (' + cand.safeInfo.minDistIn + '" from ' + cand.safeInfo.edgeName + ' edge, Artboard ' + cand.safeInfo.artboardIndex + ') — move inside the safe guide.',
            cand.item
          );
        }
        if (!candFailed) {
          anyLogoPassed = true;
          passedLogoDescs.push('layer "' + cand.layerName + '" (' + (cand.safeInfo ? (cand.safeInfo.minDistIn + '" from edge') : "safe") + ")");
        }
      }
      if (anyLogoPassed && !anyLogoFailed) {
        addEntry(
          "PASS",
          "Minted Logo",
          'Minted Logo verified visible and within the 0.225" safe guide on ' + passedLogoDescs.join(", ") + ".",
          null
        );
      }
    }

    // 2. Scan Text Frames (including inside the locked & hidden "editable" group when in Letterpress mode)
    var hadEmptyTextBox = false;
    var hadDoubleSpaces = false;
    var hadNoSpaces = false;
    var hadPrimeMarks = false;
    var hadDateMismatches = false;
    var hadPlaceholders = false;
    var hadSpellIssues = false;
    var hadOverset = false;
    var hadSmallFont = false;
    var hadSmallStroke = false;
    var hadWhiteText = false;
    var hadWhiteStrokeIssue = false;
    var hadLightColorStrokeIssue = false;
    var hadScriptTracking = false;
    var verifiedFontsMap = {}; // fontName -> minPtRequired
    var hadScriptMiterJoin = false;
    var hadSafetyMargin = false;
    var hadHyphenBreak = false;
    var hadOrphanText = false;
    var hadProofGuideIssue = false;
    var hadInconsistentFillStroke = false;
    var detectedBridgeSwatches = {}; // swatchName -> true (for non-Letterpress associated order reminder)
    var detectedUncoatedOnDigital = {}; // swatchName -> item
    var spelledYearHyphenated = null; // true if "twenty-three", false if "twenty three"
    var spelledTimeHyphenated = null; // true if "five-thirty", false if "five thirty"
    var cmykSamples = []; // { c, m, y, k, label, item }

    for (var t = 0; t < doc.textFrames.length; t++) {
      var tf = doc.textFrames[t];
      var isVis = isLayerAndParentsVisible(tf);
      var inLpEditableGroup = (!isVis && isLetterpress && isInsideLetterpressEditableGroup(tf));
      if (!isVis && !inLpEditableGroup) continue;
      var raw = tf.contents || "";
      var lyrName = getItemLayerName(tf);
      var canAutoFixFrame = (isVis && !tf.locked);

      // 2-empty. Detect empty or blank textboxes
      if (trimStr(raw).length === 0) {
        hadEmptyTextBox = true;
        if (canAutoFixFrame) report.fixableEmptyBoxes++;
        addEntry("WARN", "Text / Empty", 'Empty or blank text box detected on layer "' + lyrName + '"', tf);
        continue;
      }

      var snippet = truncateStr(raw, 42) + (inLpEditableGroup ? " [editable]" : "");

      // 2a. Overset / Cut-Off Area Text
      if (isTextFrameOverset(tf)) {
        hadOverset = true;
        addEntry("FAIL", "Copy / Overset", 'Overset (cut-off) text in frame: "' + snippet + '"', tf);
      }

      // 2b. Double spaces or extra space before punctuation
      var spaceMatch = raw.match(/ {2,}| +[,.;!?]/);
      if (spaceMatch) {
        hadDoubleSpaces = true;
        if (canAutoFixFrame) report.fixableDoubleSpaces++;
        addEntry("FAIL", "Text / Spaces", 'Extra space(s) in: "' + snippet + '"', tf, spaceMatch[0]);
      }

      // 2b-2. Detect no spaces texts (CamelCase, missing spaces after punctuation, joined words)
      var noSpaceIssues = checkNoSpacesText(raw);
      for (var ns = 0; ns < noSpaceIssues.length; ns++) {
        hadNoSpaces = true;
        var nsMsg = noSpaceIssues[ns].message || noSpaceIssues[ns];
        var nsMatch = noSpaceIssues[ns].rawMatch || snippet;
        addEntry("WARN", "Text / Spaces", nsMsg + ' in: "' + snippet + '"', tf, nsMatch);
      }

      // 2c. Straight prime marks (' or ")
      var primeMatch = raw.match(/['"]/);
      if (primeMatch) {
        hadPrimeMarks = true;
        if (canAutoFixFrame) report.fixablePrimeMarks++;
        addEntry("WARN", "Typography", "Straight prime mark (' or \") in: \"" + snippet + "\"", tf, primeMatch[0]);
      }

      // 2d. Date vs. Day-of-Week check
      var dateIssues = checkDateDayOfWeekMismatches(raw);
      for (var d = 0; d < dateIssues.length; d++) {
        hadDateMismatches = true;
        var dMsg = dateIssues[d].message || dateIssues[d];
        var dRaw = dateIssues[d].rawMatch || dateIssues[d];
        addEntry("FAIL", "Text / Dates", "Day-of-Week mismatch: " + dMsg, tf, dRaw);
      }

      // 2e. Zip Code, Website URL & Proofing Guide checks (doc/proof_guide.md)
      var zipIssues = checkZipAndPhoneIssues(raw);
      for (var z = 0; z < zipIssues.length; z++) {
        var zMsg = zipIssues[z].message || zipIssues[z];
        var zRaw = zipIssues[z].rawMatch || zipIssues[z];
        addEntry("WARN", "Text / Zip", zMsg + ' in "' + snippet + '"', tf, zRaw);
      }
      var urls = extractWebsiteURLs(raw);
      for (var u = 0; u < urls.length; u++) {
        report.detectedURLs.push(urls[u]);
        addEntry("WARN", "Website URL", 'Verify URL works & check case/password: ' + urls[u], tf, urls[u]);
      }
      var pgIssues = checkProofGuideRules(raw);
      for (var pg = 0; pg < pgIssues.length; pg++) {
        hadProofGuideIssue = true;
        addEntry("WARN", pgIssues[pg].category, pgIssues[pg].message, tf, pgIssues[pg].rawMatch || null);
      }

      // 2e-2. Spell Check: Repeated words & common stationery typos
      var repIssues = checkRepeatedWords(raw);
      for (var r = 0; r < repIssues.length; r++) {
        hadSpellIssues = true;
        addEntry("FAIL", "Spell Check", repIssues[r].message + ' in: "' + snippet + '"', tf, repIssues[r].rawMatch);
      }
      var typoIssues = checkCommonTypos(raw);
      for (var ty = 0; ty < typoIssues.length; ty++) {
        hadSpellIssues = true;
        addEntry("WARN", "Spell Check", typoIssues[ty].message + ' in: "' + snippet + '"', tf, typoIssues[ty].rawMatch);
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
        var pm = PLACEHOLDER_PATTERNS[p].exec(raw);
        if (pm) {
          hadPlaceholders = true;
          addEntry("FAIL", "Copy", 'Possible unedited stock text in: "' + snippet + '"', tf, pm[0]);
          break;
        }
      }

      // 2g. Hyphenated / broken line check
      try {
        if (tf.lines && tf.lines.length > 1) {
          for (var ln = 0; ln < tf.lines.length - 1; ln++) {
            var lineStr = trimStr(tf.lines[ln].contents);
            var hm = lineStr.match(/[a-zA-Z]+-$/);
            if (hm) {
              hadHyphenBreak = true;
              addEntry("WARN", "Line Breaks", 'Word broken by hyphen across lines: "' + truncateStr(lineStr, 30) + '"', tf, hm[0]);
              break;
            }
          }
        }
      } catch (e) {}

      // 2g-2. Orphan text check (single word alone on the last line of a multi-line paragraph)
      var orphanIssues = checkOrphanText(tf);
      for (var oi = 0; oi < orphanIssues.length; oi++) {
        hadOrphanText = true;
        addEntry(
          "WARN",
          "Typography / Orphan",
          orphanIssues[oi].message + ' in: "' + snippet + '"',
          tf,
          orphanIssues[oi].rawMatch || null
        );
      }

      // 2h. Character-level checks: Official Minted Font Minimum Size & Stroke Weight, White Text Stroke >= 0.1pt, Script Tracking, CFT Stroke Join, CMYK sampling
      try {
        var tr = tf.textRange;
        var frameHasScriptTracking = false;
        var frameHasUnroundedScriptStroke = false;
        var frameScriptFontName = "";
        var frameScriptSampleWord = "";
        var frameUnroundedSampleWord = "";
        var frameFontSizeViolations = {};    // fontName -> { actualPt, reqPt, matched, modeNote, sampleWord }
        var frameStrokeViolations = {};      // fontName -> { actualStroke, reqStroke, note, sampleWord }
        var frameWhiteStrokeViolations = {}; // fontName -> { actualStroke, reqStroke, sampleWord }
        var frameLightColorViolations = {};  // fontName -> { actualStroke, reqStroke, colorLabel, sampleWord }
        var frameSpecialCharWarnings = {};   // fontName -> true
        var frameEnvelopeViolations = {};    // fontName -> true
        var frameInconsistentColors = {};    // colorKey -> { fill, stroke, weight, sampleWord }

        var words = tf.words;
        var checkUnits = (words && words.length > 0) ? words : [tr];
        for (var w = 0; w < checkUnits.length; w++) {
          var unitObj = checkUnits[w];
          var ca = unitObj.characterAttributes;
          var sz = ca.size;

          var tFont = null;
          try { tFont = ca.textFont; } catch (e) {}
          var fontSpec = lookupMintedFontSpec(tFont);
          var isScript = fontSpec.isScript;

          var isWhiteTextWord = isWhiteColor(ca.fillColor);
          var isFoilWord = isCFT && (lyrName === "id:foil_artwork" || isFoilSpotColor(ca.fillColor) || isFoilSpotColor(ca.strokeColor));
          var reqMinPt = minFontPt;
          var modeNote = "";
          if (fontSpec.matched) {
            if (fontSpec.minSize > 0) {
              reqMinPt = fontSpec.minSize;
              if (isFoilWord) {
                reqMinPt = fontSpec.minSize + 1;
                modeNote = " [+1pt CFT]";
              } else if (isEnvelope) {
                reqMinPt = fontSpec.minSize + 2;
                modeNote = " [+2pt Envelope]";
              } else if (isLetterpress && isWhiteTextWord) {
                // Knockout Type rule (doc/letterpress_file_setup_details.md):
                // "The knockout type should be 2+ points larger than Minted's minimum suggested font size."
                reqMinPt = fontSpec.minSize + 2;
                modeNote = " [+2pt LP Knockout Type]";
              }
            } else {
              // Swashes / ornaments / monograms with "-" in Minted Font Minimums sheet
              reqMinPt = 0;
            }
          } else if (isLetterpress && isWhiteTextWord) {
            reqMinPt = minFontPt + 2;
            modeNote = " [+2pt LP Knockout Type]";
          }

          if (reqMinPt > 0) {
            verifiedFontsMap[fontSpec.name] = reqMinPt;
            // Allow 0.05pt floating-point tolerance in Illustrator
            if (sz + 0.05 < reqMinPt) {
              var existingV = frameFontSizeViolations[fontSpec.name];
              if (!existingV || sz < existingV.actualPt) {
                frameFontSizeViolations[fontSpec.name] = {
                  actualPt: sz,
                  reqPt: reqMinPt,
                  matched: fontSpec.matched,
                  modeNote: modeNote,
                  sampleWord: unitObj.contents || ""
                };
              }
            }
          }

          // Check Stroke Weight:
          // - White text ALWAYS requires at least 0.1pt stroke (or higher if fontSpec.minStroke > 0.1)
          // - Letterpress text requires >= 0.1pt stroke (and 0.3pt Burgues Script, 0.2pt Mrs. Eaves, 0.1pt Engravers MT per doc/letterpress_file_setup_details.md)
          // - Other modes check fontSpec.minStroke from Minted Font Minimums sheet
          var hasStrokeApplied = false;
          try {
            hasStrokeApplied = (ca.strokeColor && ca.strokeColor.typename !== "NoColor");
          } catch (e) {}
          var actualSt = (hasStrokeApplied && ca.strokeWeight) ? ca.strokeWeight : 0;

          // Check inconsistent color in fill and stroke
          var hasFillColor = false;
          try {
            hasFillColor = (ca.fillColor && ca.fillColor.typename !== "NoColor");
          } catch (eFill) {}
          if (hasFillColor && hasStrokeApplied && actualSt > 0.001) {
            if (!isColorConsistent(ca.fillColor, ca.strokeColor)) {
              var wordSnippet = truncateStr(unitObj.contents || "", 20);
              var fillDesc = formatColorLabel(ca.fillColor);
              var strokeDesc = formatColorLabel(ca.strokeColor);
              var colorKey = fillDesc + " vs " + strokeDesc;
              if (!frameInconsistentColors[colorKey]) {
                frameInconsistentColors[colorKey] = {
                  fill: fillDesc,
                  stroke: strokeDesc,
                  weight: actualSt,
                  sampleWord: wordSnippet
                };
              }
            }
          }

          if (isWhiteTextWord) {
            hadWhiteText = true;
            var reqWhiteStroke = isLetterpress
              ? getLetterpressMinStroke(fontSpec.name, fontSpec)
              : ((fontSpec.matched && fontSpec.minStroke > MIN_WHITE_TEXT_STROKE) ? fontSpec.minStroke : MIN_WHITE_TEXT_STROKE);
            if (actualSt + 0.01 < reqWhiteStroke) {
              var existingWSt = frameWhiteStrokeViolations[fontSpec.name];
              if (!existingWSt || actualSt < existingWSt.actualStroke) {
                frameWhiteStrokeViolations[fontSpec.name] = {
                  actualStroke: actualSt,
                  reqStroke: reqWhiteStroke,
                  sampleWord: unitObj.contents || ""
                };
              }
            }
          } else if (hasFillColor && isLightColor(ca.fillColor)) {
            var reqLightStroke = isLetterpress
              ? getLetterpressMinStroke(fontSpec.name, fontSpec)
              : ((fontSpec.matched && fontSpec.minStroke > MIN_WHITE_TEXT_STROKE) ? fontSpec.minStroke : MIN_WHITE_TEXT_STROKE);
            if (actualSt + 0.01 < reqLightStroke) {
              var existingLSt = frameLightColorViolations[fontSpec.name];
              if (!existingLSt || actualSt < existingLSt.actualStroke) {
                frameLightColorViolations[fontSpec.name] = {
                  actualStroke: actualSt,
                  reqStroke: reqLightStroke,
                  colorLabel: formatColorLabel(ca.fillColor),
                  sampleWord: unitObj.contents || ""
                };
              }
            }
          } else if (isLetterpress) {
            var reqLpStroke = getLetterpressMinStroke(fontSpec.name, fontSpec);
            if (actualSt + 0.01 < reqLpStroke) {
              var existingLpSt = frameStrokeViolations[fontSpec.name];
              if (!existingLpSt || actualSt < existingLpSt.actualStroke) {
                frameStrokeViolations[fontSpec.name] = {
                  actualStroke: actualSt,
                  reqStroke: reqLpStroke,
                  isLpCommonOverride: (/burgues|mrs\.?\s*eaves|engravers\s*mt/i.test(fontSpec.name)),
                  sampleWord: unitObj.contents || ""
                };
              }
            }
          } else if (fontSpec.matched && fontSpec.minStroke > 0) {
            if (actualSt + 0.01 < fontSpec.minStroke) {
              var existingSt = frameStrokeViolations[fontSpec.name];
              if (!existingSt || actualSt < existingSt.actualStroke) {
                frameStrokeViolations[fontSpec.name] = {
                  actualStroke: actualSt,
                  reqStroke: fontSpec.minStroke,
                  isLpCommonOverride: false,
                  sampleWord: unitObj.contents || ""
                };
              }
            }
          }

          // Check Special Characters support (&, #, @, -, +, ')
          if (fontSpec.matched && !fontSpec.specialOk) {
            var unitTxt = "";
            try { unitTxt = unitObj.contents || raw; } catch (e) { unitTxt = raw; }
            if (/[&#@\-\+'\u2019]/.test(unitTxt)) {
              frameSpecialCharWarnings[fontSpec.name] = true;
            }
          }

          // Check Envelope Eligibility when in Envelope / Addressing mode
          if (isEnvelope && fontSpec.matched && !fontSpec.envOk) {
            frameEnvelopeViolations[fontSpec.name] = true;
          }

          if (isScript && ca.tracking !== 0) {
            frameHasScriptTracking = true;
            frameScriptFontName = fontSpec.name;
            frameScriptSampleWord = unitObj.contents || "";
          }

          if (isCFT && isScript && ca.strokeWeight > 0) {
            try {
              if (ca.strokeJoin !== StrokeJoin.ROUNDENDJOIN) {
                frameHasUnroundedScriptStroke = true;
                frameUnroundedSampleWord = unitObj.contents || "";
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

          // Pantone Bridge ("UP") vs Solid Uncoated ("U") check on non-Letterpress items
          // (doc/wedding_letterpress_color_management.md)
          if (!isLetterpress && ca.fillColor && ca.fillColor.typename === "SpotColor" && ca.fillColor.spot) {
            var spotNm = ca.fillColor.spot.name || "";
            if (/\bUP\b|UP$/i.test(spotNm)) {
              detectedBridgeSwatches[spotNm] = true;
            } else if (!isFoilSpotColor(ca.fillColor)) {
              var lpCode = extractPantoneLayerCodeFromSpotName(spotNm);
              if (lpCode && /U$/i.test(lpCode)) {
                detectedUncoatedOnDigital[spotNm] = tf;
              }
            }
          }

          // CFT check: non-foil layer using FOIL spot swatch
          if (isCFT && lyrName !== "id:foil_artwork") {
            if (isFoilSpotColor(ca.fillColor) || isFoilSpotColor(ca.strokeColor)) {
              addEntry("FAIL", "CFT Swatch", 'Non-foil text uses FOIL spot swatch: "' + snippet + '"', tf);
            }
          }
        }

        // Font Minimum Size violations:
        // - In Letterpress mode: ALWAYS FAIL ("Never use text sizes smaller than the Minted minimum guidelines. This is a must for letterpress cards.")
        // - In other modes: Within 1pt below minimum (reqPt - actualPt <= 1.05) -> WARN; more than 1pt -> FAIL
        for (var vfName in frameFontSizeViolations) {
          if (frameFontSizeViolations.hasOwnProperty(vfName)) {
            hadSmallFont = true;
            var vInfo = frameFontSizeViolations[vfName];
            var deficit = vInfo.reqPt - vInfo.actualPt;
            var isWithinOnePt = (!isLetterpress && deficit <= 1.05);
            if (vInfo.matched) {
              var severity = isWithinOnePt ? "WARN" : "FAIL";
              var msgDetail = isWithinOnePt
                ? ("within 1pt of Minted " + vInfo.reqPt + "pt min" + vInfo.modeNote)
                : ("Minted minimum is " + vInfo.reqPt + "pt" + vInfo.modeNote + (isLetterpress ? " -- strict must for Letterpress" : ""));
              addEntry(
                severity,
                "Font Minimum",
                'Font "' + vfName + '" is ' + vInfo.actualPt.toFixed(1) + "pt (" + msgDetail + ') in: "' + snippet + '"',
                tf,
                vInfo.sampleWord
              );
            } else {
              addEntry(
                isLetterpress ? "FAIL" : "WARN",
                "Font Minimum",
                'Unlisted font "' + vfName + '" is ' + vInfo.actualPt.toFixed(1) + "pt (< " + vInfo.reqPt + "pt fallback min" + vInfo.modeNote + ') in: "' + snippet + '"',
                tf,
                vInfo.sampleWord
              );
            }
          }
        }

        // White Text / Knockout Stroke violations (>= 0.1pt required)
        var frameHadWhiteStrokeFlag = false;
        for (var wfName in frameWhiteStrokeViolations) {
          if (frameWhiteStrokeViolations.hasOwnProperty(wfName)) {
            hadWhiteStrokeIssue = true;
            frameHadWhiteStrokeFlag = true;
            var wInfo = frameWhiteStrokeViolations[wfName];
            addEntry(
              isLetterpress ? "FAIL" : "WARN",
              isLetterpress ? "LP Knockout Stroke" : "White Text Stroke",
              (isLetterpress ? 'Knockout text ("' : 'White text ("') + wfName + '") requires >= ' + wInfo.reqStroke + "pt stroke weight (currently " + wInfo.actualStroke.toFixed(2).replace(/\.?0+$/, "") + 'pt) in: "' + snippet + '"',
              tf,
              wInfo.sampleWord
            );
          }
        }
        if (frameHadWhiteStrokeFlag && canAutoFixFrame) {
          report.fixableWhiteStrokes++;
        }

        // Light-colored text needing a stroke instead of being unstroked/near-white
        for (var lfName in frameLightColorViolations) {
          if (frameLightColorViolations.hasOwnProperty(lfName)) {
            hadLightColorStrokeIssue = true;
            var lInfo = frameLightColorViolations[lfName];
            addEntry(
              isLetterpress ? "FAIL" : "WARN",
              "Light Color / Stroke",
              'Light-colored text (' + lInfo.colorLabel + ', "' + lfName + '") has ' + lInfo.actualStroke.toFixed(2).replace(/\.?0+$/, "") + 'pt stroke (< ' + lInfo.reqStroke + 'pt) — add a stroke instead of leaving near-white (light colors still print and may knock out against white paper) in: "' + snippet + '"',
              tf,
              lInfo.sampleWord
            );
          }
        }

        for (var sfName in frameStrokeViolations) {
          if (frameStrokeViolations.hasOwnProperty(sfName)) {
            hadSmallStroke = true;
            var sInfo = frameStrokeViolations[sfName];
            var stSeverity = (isLetterpress && sInfo.isLpCommonOverride) ? "FAIL" : "WARN";
            addEntry(
              stSeverity,
              isLetterpress ? "LP Font Stroke" : "Font Stroke Min",
              'Font "' + sfName + '" requires >= ' + sInfo.reqStroke + "pt stroke weight" + (isLetterpress ? " for Letterpress plate-making" : "") + " (currently " + sInfo.actualStroke.toFixed(2).replace(/\.?0+$/, "") + 'pt) in: "' + snippet + '"',
              tf,
              sInfo.sampleWord
            );
          }
        }

        for (var spName in frameSpecialCharWarnings) {
          if (frameSpecialCharWarnings.hasOwnProperty(spName)) {
            addEntry(
              "WARN",
              "Font Special Chars",
              "Font \"" + spName + "\" does not support special characters (&, #, @, -, +, ') - verify glyphs in: \"" + snippet + "\"",
              tf
            );
          }
        }

        for (var envName in frameEnvelopeViolations) {
          if (frameEnvelopeViolations.hasOwnProperty(envName)) {
            addEntry(
              "FAIL",
              "Envelope Font",
              'Font "' + envName + '" is NOT eligible for Envelopes per Minted Font List in: "' + snippet + '"',
              tf
            );
          }
        }

        if (frameHasScriptTracking) {
          hadScriptTracking = true;
          if (canAutoFixFrame) report.fixableScriptTracking++;
          addEntry("FAIL", "Fonts", 'Script font (' + frameScriptFontName + ') tracking is not 0 in: "' + snippet + '"', tf, frameScriptSampleWord);
        }
        if (frameHasUnroundedScriptStroke) {
          hadScriptMiterJoin = true;
          if (canAutoFixFrame) report.fixableScriptStrokeJoins++;
          addEntry("WARN", "CFT Stroke", 'Script font stroke join is not Round Join in: "' + snippet + '"', tf, frameUnroundedSampleWord);
        }

        // Inconsistent fill and stroke color violations on text
        for (var icKey in frameInconsistentColors) {
          if (!frameInconsistentColors.hasOwnProperty(icKey)) continue;
          hadInconsistentFillStroke = true;
          var icInfo = frameInconsistentColors[icKey];
          addEntry(
            "FAIL",
            "Color / Fill & Stroke",
            'Inconsistent fill and stroke color on text ("' + icInfo.sampleWord + '"): Fill is ' + icInfo.fill + ', Stroke is ' + icInfo.stroke + ' (' + icInfo.weight + ' pt) in "' + snippet + '"',
            tf,
            icInfo.sampleWord
          );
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

    // 2j. Check path artwork for inconsistent fill/stroke colors & unstroked light-colored elements
    var lightPathFlagCount = 0;
    var lightPathOverflowCount = 0;
    var lightPathReportedKeys = {};
    for (var pi = 0; pi < doc.pathItems.length; pi++) {
      var pPath = doc.pathItems[pi];
      if (pPath.guides || pPath.clipping) continue;
      if (!isLayerAndParentsVisible(pPath)) continue;
      try {
        var pLyr = getItemLayerName(pPath);
        var isLpPath = isLetterpress || isValidLetterpressLayerName(pLyr);
        var pHasFill = (pPath.filled && pPath.fillColor && pPath.fillColor.typename !== "NoColor");
        var pHasStroke = (pPath.stroked && pPath.strokeColor && pPath.strokeColor.typename !== "NoColor" && pPath.strokeWeight > 0.001);

        if (pHasFill && pHasStroke) {
          if (!isColorConsistent(pPath.fillColor, pPath.strokeColor)) {
            hadInconsistentFillStroke = true;
            addEntry(
              isLpPath ? "FAIL" : "WARN",
              "Color / Fill & Stroke",
              'Inconsistent fill and stroke color on path: Fill is ' +
                formatColorLabel(pPath.fillColor) + ', Stroke is ' + formatColorLabel(pPath.strokeColor) +
                ' (' + pPath.strokeWeight + ' pt) on layer "' + pLyr + '"',
              pPath
            );
          }
        }

        // Light-colored filled artwork elements lacking >= 0.1pt stroke (skip full-card background fills)
        if (pHasFill && isLightColor(pPath.fillColor)) {
          var hasSufficientStroke = (pHasStroke && pPath.strokeWeight + 0.01 >= MIN_WHITE_TEXT_STROKE);
          if (!hasSufficientStroke) {
            var pbLight = pPath.geometricBounds;
            var isLargeBg = false;
            if (pbLight && pbLight.length === 4) {
              var abLight = findClosestArtboardForBounds(pbLight);
              if (abLight) {
                var abWL = Math.abs(abLight.rect[2] - abLight.rect[0]);
                var abHL = Math.abs(abLight.rect[1] - abLight.rect[3]);
                var pwL = Math.abs(pbLight[2] - pbLight[0]);
                var phL = Math.abs(pbLight[1] - pbLight[3]);
                if (abWL > 0 && abHL > 0 && pwL >= abWL * 0.65 && phL >= abHL * 0.65) {
                  isLargeBg = true;
                }
              }
            }
            if (!isLargeBg) {
              var lightTargetItem = pPath;
              var lightKey = pLyr + "|" + formatColorLabel(pPath.fillColor);
              if (pPath.parent && pPath.parent.typename === "CompoundPathItem") {
                lightTargetItem = pPath.parent;
                var cpb = pPath.parent.geometricBounds;
                lightKey += "|CP|" + Math.round(cpb[0]) + "," + Math.round(cpb[1]);
              } else if (pPath.parent && pPath.parent.typename === "GroupItem") {
                var gpb = pPath.parent.geometricBounds;
                lightKey += "|GRP|" + Math.round(gpb[0]) + "," + Math.round(gpb[1]);
              } else if (pbLight && pbLight.length === 4) {
                lightKey += "|P|" + Math.round(pbLight[0]) + "," + Math.round(pbLight[1]);
              }
              if (!lightPathReportedKeys[lightKey]) {
                lightPathReportedKeys[lightKey] = true;
                hadLightColorStrokeIssue = true;
                if (lightPathFlagCount < 25) {
                  lightPathFlagCount++;
                  addEntry(
                    isLpPath ? "FAIL" : "WARN",
                    "Light Color / Stroke",
                    'Light-colored element (' + formatColorLabel(pPath.fillColor) + ') lacks a >= 0.1pt stroke on layer "' + pLyr + '" — add a stroke instead of leaving near-white (light colors still print and may knock out against white paper).',
                    lightTargetItem
                  );
                } else {
                  lightPathOverflowCount++;
                }
              }
            }
          }
        }
      } catch (ePathColor) {}
    }
    if (lightPathOverflowCount > 0) {
      addEntry(
        "WARN",
        "Light Color / Stroke",
        lightPathOverflowCount + " additional unstroked light-colored element(s) detected — review light artwork strokes.",
        null
      );
    }

    // 2k. Text touching or overlapping other text or design elements
    checkTextOverlaps(doc, addEntry);

    if (!hadOverset) addEntry("PASS", "Copy / Overset", "No overset (clipped) area text frames.", null);
    if (!hadEmptyTextBox) addEntry("PASS", "Text / Empty", "No empty or blank text boxes detected.", null);
    if (!hadDoubleSpaces) addEntry("PASS", "Text / Spaces", "No double spaces or extra spaces before punctuation.", null);
    if (!hadNoSpaces) addEntry("PASS", "Text / Spaces", "Words and punctuation have proper spacing (no concatenated words without spaces).", null);
    if (!hadPrimeMarks) addEntry("PASS", "Typography", "No straight prime marks (' or \") found.", null);
    if (!hadOrphanText) addEntry("PASS", "Typography / Orphan", "No orphan single-word lines detected at the end of paragraphs.", null);
    if (!hadInconsistentFillStroke) addEntry("PASS", "Color / Fill & Stroke", "Fill and stroke colors are consistent on all stroked text and artwork.", null);
    if (!hadDateMismatches) addEntry("PASS", "Text / Dates", "Written dates match calendar days of the week.", null);
    if (!hadPlaceholders) addEntry("PASS", "Copy", "No unedited stock/placeholder text detected.", null);
    if (!hadSpellIssues) addEntry("PASS", "Spell Check", "No repeated words or common stationery typos detected.", null);
    if (!hadSmallFont) {
      var verifiedList = [];
      for (var kFont in verifiedFontsMap) {
        if (verifiedFontsMap.hasOwnProperty(kFont)) {
          verifiedList.push(kFont + " [min " + verifiedFontsMap[kFont] + "pt]");
        }
      }
      var fontSummaryMsg = verifiedList.length > 0
        ? ("All visible text meets Minted Font Minimums (" + verifiedList.slice(0, 4).join(", ") + (verifiedList.length > 4 ? ", +" + (verifiedList.length - 4) + " more" : "") + ").")
        : ("All visible text meets the " + minFontPt + " pt minimum size.");
      addEntry("PASS", "Font Minimum", fontSummaryMsg, null);
    }
    if (hadWhiteText && !hadWhiteStrokeIssue) {
      addEntry("PASS", "White Text Stroke", "All white text has >= 0.1 pt stroke weight.", null);
    }
    if (!hadLightColorStrokeIssue) {
      addEntry("PASS", "Light Color / Stroke", "No unstroked light-colored text or artwork elements detected.", null);
    }
    if (!hadScriptTracking) addEntry("PASS", "Fonts", "All script font tracking is set to 0.", null);
    if (!hadSafetyMargin) addEntry("PASS", "Safety Zone", 'All visible text is >= 0.225" inside artboard edges.', null);
    if (spelledYearHyphenated !== null && spelledTimeHyphenated !== null && spelledYearHyphenated !== spelledTimeHyphenated) {
      addEntry("WARN", "Proof Guide / Hyphen", "Spelled-out Year and Time hyphenation are inconsistent (if hyphen is used on Year, Time must also be hyphenated).", null);
    } else if (!hadProofGuideIssue) {
      addEntry("PASS", "Proof Guide", "Dates, 2-line addresses, 'o'clock'/'half past', and registries follow Proofing Guide.", null);
    }

    // Non-Letterpress Pantone Bridge ("UP") vs Uncoated ("U") checks (doc/wedding_letterpress_color_management.md)
    if (!isLetterpress) {
      for (var uSw in detectedUncoatedOnDigital) {
        if (detectedUncoatedOnDigital.hasOwnProperty(uSw)) {
          addEntry(
            "WARN",
            "Pantone Bridge",
            'Pantone Uncoated spot swatch ("' + uSw + '") used on non-Letterpress item -- use Wedding Letterpress CMYK Bridge ("UP") swatch to match Letterpress orders.',
            detectedUncoatedOnDigital[uSw]
          );
        }
      }
      var bridgeList = [];
      for (var bSw in detectedBridgeSwatches) {
        if (detectedBridgeSwatches.hasOwnProperty(bSw)) bridgeList.push(bSw);
      }
      if (bridgeList.length > 0) {
        addEntry(
          "WARN",
          "Pantone Bridge",
          'Pantone Bridge CMYK swatch (' + bridgeList.join(", ") + ') used -- remember to include the "Letterpress & Digital Items In Order" QC note for associated orders.',
          null
        );
      }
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

    // 3. Photos & Placed Links Check (Resolution >= 240 PPI, Missing Links, True B&W Desaturation & Out-of-Gamut Colors)
    var hadLowRes = false;
    var hadMissingLink = false;
    var hadUndesaturatedBW = false;
    var hadOutOfGamutPhoto = false;
    var verifiedColorPhotoCount = 0;
    var verifiedTrueBWPhotos = [];

    for (var i = 0; i < doc.placedItems.length; i++) {
      var pi = doc.placedItems[i];
      if (!isLayerAndParentsVisible(pi)) continue;
      var linkName = "Placed Image #" + (i + 1);
      var linkExists = false;
      try {
        if (pi.file) {
          linkName = pi.file.name;
          if (!pi.file.exists) {
            hadMissingLink = true;
            addEntry("FAIL", "Photos", "Missing / broken linked file: " + linkName, pi);
          } else {
            linkExists = true;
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

      if (linkExists) {
        var bwInfo = analyzePhotoColorAndBW(pi, linkName);
        if (bwInfo) {
          if (bwInfo.status === "FAKE_BW_TINTED") {
            hadUndesaturatedBW = true;
            addEntry("FAIL", "B&W Photo", bwInfo.message, pi);
          } else if (bwInfo.status === "TRUE_BW_GRAYSCALE" || bwInfo.status === "TRUE_BW_DESATURATED") {
            verifiedTrueBWPhotos.push(linkName + " [" + bwInfo.colorSpace + "]");
          } else if (bwInfo.status === "COLOR_PHOTO") {
            verifiedColorPhotoCount++;
            if (bwInfo.hasOutOfGamut) {
              hadOutOfGamutPhoto = true;
              addEntry("WARN", "Out-of-Gamut Photo", bwInfo.oogMessage, pi);
            }
          }
        }
      }
    }

    for (var r = 0; r < doc.rasterItems.length; r++) {
      var ri = doc.rasterItems[r];
      if (!isLayerAndParentsVisible(ri)) continue;
      var rName = ri.name || ("Embedded Raster #" + (r + 1));
      var rPpi = getEffectivePPI(ri);
      if (rPpi !== null && rPpi < MIN_PHOTO_PPI) {
        hadLowRes = true;
        addEntry("WARN", "Photos", rName + " is ~" + rPpi + " PPI (< 240 PPI).", ri);
      }

      var rBwInfo = analyzePhotoColorAndBW(ri, rName);
      if (rBwInfo) {
        if (rBwInfo.status === "FAKE_BW_TINTED") {
          hadUndesaturatedBW = true;
          addEntry("FAIL", "B&W Photo", rBwInfo.message, ri);
        } else if (rBwInfo.status === "TRUE_BW_GRAYSCALE" || rBwInfo.status === "TRUE_BW_DESATURATED") {
          verifiedTrueBWPhotos.push(rName + " [" + rBwInfo.colorSpace + "]");
        } else if (rBwInfo.status === "COLOR_PHOTO") {
          verifiedColorPhotoCount++;
          if (rBwInfo.hasOutOfGamut) {
            hadOutOfGamutPhoto = true;
            addEntry("WARN", "Out-of-Gamut Photo", rBwInfo.oogMessage, ri);
          }
        }
      }
    }

    if (!hadMissingLink && doc.placedItems.length > 0) {
      addEntry("PASS", "Photos", "All " + doc.placedItems.length + " linked photo file(s) exist.", null);
    }
    if (!hadLowRes && (doc.placedItems.length + doc.rasterItems.length > 0)) {
      addEntry("PASS", "Photos", "All placed/embedded photos meet >= 240 effective PPI.", null);
    }
    if (verifiedTrueBWPhotos.length > 0 && !hadUndesaturatedBW) {
      addEntry(
        "PASS",
        "B&W Photo",
        "True Black & White photo(s) verified 100% desaturated: " + verifiedTrueBWPhotos.join(", ") + ".",
        null
      );
    }
    if (verifiedColorPhotoCount > 0 && !hadOutOfGamutPhoto) {
      addEntry(
        "PASS",
        "Out-of-Gamut Photo",
        "All " + verifiedColorPhotoCount + " color photo(s) are within printable CMYK color gamut.",
        null
      );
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
    // 4B. STANDARD LETTERPRESS (Layers, Details & Color Management)
    //     Integrates:
    //     - doc/letterpress_file_setup_layers.md
    //     - doc/letterpress_file_setup_details.md
    //     - doc/wedding_letterpress_color_management.md
    // ------------------------------------------------------------------------
    if (isLetterpress) {
      var badLayerErrors = [];
      var colorLayerCount = 0;
      var validColorLayerNames = [];
      var hasBlindDebossLayer = false;
      var hadOverprintIssue = false;
      var hadSpotSwatchIssue = false;
      var hadThinLineIssue = false;
      var abRect0 = (doc.artboards.length > 0) ? doc.artboards[0].artboardRect : [0, 504, 360, 0];
      var abW = Math.abs(abRect0[2] - abRect0[0]);
      var abH = Math.abs(abRect0[1] - abRect0[3]);

      for (var lp = 0; lp < doc.layers.length; lp++) {
        var lyr = doc.layers[lp];
        if (lyr.name === SAFETY_GUIDE_LAYER_NAME) continue;
        var lName = lyr.name;

        // Rule: Shape (die-cut) layer is allowed ONLY at the very top, above all Pantone layer(s)
        if (isDieCutShapeLayerName(lName)) {
          if (colorLayerCount === 0) {
            addEntry("PASS", "LP Die-Cut Layer", 'Shape (die-cut) layer "' + lName + '" is present at the very top above Pantone layer(s).', null);
          } else {
            addEntry("FAIL", "LP Die-Cut Layer", 'Shape (die-cut) layer "' + lName + '" must be at the very top, above all Pantone layer(s).', null);
          }
          continue;
        }

        // Rule: Pantone Spot Color Layer Naming + 3 Exceptions (NeutralBlackU, WarmGray11U, BlindDeboss)
        if (!isValidLetterpressLayerName(lName)) {
          var diagMsg = diagnoseLetterpressLayerName(lName);
          badLayerErrors.push(diagMsg);
          addEntry("FAIL", "LP Layer Name", diagMsg, null);
          continue;
        }

        colorLayerCount++;
        validColorLayerNames.push(lName);
        if (lName === "BlindDeboss") hasBlindDebossLayer = true;

        if (!lyr.visible) {
          addEntry("FAIL", "LP Layer", 'Pantone color layer "' + lName + '" visibility is OFF (must be visible).', null);
        }

        // 1. Check Compound Path ("compound"): unlocked, visible, named "compound", and NO stroke
        var nonGuideCompounds = [];
        for (var ci = 0; ci < lyr.compoundPathItems.length; ci++) {
          var candCp = lyr.compoundPathItems[ci];
          if (candCp.pathItems.length > 0 && candCp.pathItems[0].guides) continue;
          nonGuideCompounds.push(candCp);
        }

        var cp = nonGuideCompounds.length > 0 ? nonGuideCompounds[0] : null;
        if (!cp) {
          addEntry(
            "FAIL",
            "LP Compound Path",
            'Layer "' + lName + '" has no CompoundPathItem (outline text, Object > Expand Stroke & Fill, and make a compound path named "compound").',
            null
          );
        } else {
          if (nonGuideCompounds.length > 1) {
            addEntry(
              "WARN",
              "LP Compound Path",
              'Layer "' + lName + '" has ' + nonGuideCompounds.length + ' compound paths (combine all outlined text & design elements into 1 compound path named "compound").',
              cp
            );
          }
          if (cp.locked || cp.hidden) {
            addEntry("FAIL", "LP Compound Path", 'Compound path on "' + lName + '" must be unlocked and visible.', cp);
          }
          // Compound path must be named "compound"
          if (cp.name !== "compound") {
            report.fixableLetterpressSetup++;
            addEntry(
              "WARN",
              "LP Compound Path",
              'Compound path on "' + lName + '" is named "' + (cp.name || "<Compound Path>") + '" (expected "compound" -- 1-click Auto-Fixable).',
              cp
            );
          }
          if (cp.opacity < 99.5) {
            addEntry(
              "FAIL",
              "LP Spot Color",
              'Compound path on "' + lName + '" has ' + Math.round(cp.opacity) + '% opacity -- never use opacities or screens on Letterpress spot colors.',
              cp
            );
          }

          // Check that stroke has been expanded (final compound path cannot have a stroke)
          var cpHasStroke = false;
          for (var cpi = 0; cpi < Math.min(cp.pathItems.length, 25); cpi++) {
            var subP = cp.pathItems[cpi];
            if (subP.stroked && subP.strokeColor && subP.strokeColor.typename !== "NoColor") {
              cpHasStroke = true;
              break;
            }
          }
          if (cpHasStroke) {
            addEntry(
              "FAIL",
              "LP Expand Stroke",
              'Compound path on "' + lName + '" still has a stroke -- run Object > Expand (Stroke & Fill) before creating the compound path.',
              cp
            );
          }
        }

        // 2. Check Editable Group ("editable"): locked, hidden, named "editable", and in the same placement
        var editableGrp = null;
        for (var g = 0; g < lyr.groupItems.length; g++) {
          var grp = lyr.groupItems[g];
          if (/^editable$/i.test(trimStr(grp.name))) {
            editableGrp = grp;
            break;
          }
          if (!editableGrp && grp.locked && grp.hidden) {
            editableGrp = grp;
          }
        }
        if (!editableGrp && lyr.groupItems.length === 1) {
          editableGrp = lyr.groupItems[0];
        }

        if (!editableGrp) {
          addEntry(
            "FAIL",
            "LP Editable Group",
            'Layer "' + lName + '" is missing the locked & hidden "editable" group (required to preserve live text for reproofs).',
            null
          );
        } else {
          if (editableGrp.name !== "editable") {
            report.fixableLetterpressSetup++;
            addEntry(
              "WARN",
              "LP Editable Group",
              'Editable group on "' + lName + '" is named "' + (editableGrp.name || "<unnamed>") + '" (must be named "editable" -- 1-click Auto-Fixable).',
              null
            );
          }
          if (!editableGrp.locked || !editableGrp.hidden) {
            report.fixableLetterpressSetup++;
            addEntry(
              "FAIL",
              "LP Editable Group",
              'Group "' + (editableGrp.name || "editable") + '" on "' + lName + '" must be LOCKED and HIDDEN (1-click Auto-Fixable).',
              editableGrp
            );
          }
          // Verify editable group is in the same placement as the compound path
          if (cp) {
            try {
              var cpB = cp.geometricBounds;
              var edB = editableGrp.geometricBounds;
              if (cpB && edB && cpB.length === 4 && edB.length === 4) {
                var dx = Math.abs(((cpB[0] + cpB[2]) / 2) - ((edB[0] + edB[2]) / 2));
                var dy = Math.abs(((cpB[1] + cpB[3]) / 2) - ((edB[1] + edB[3]) / 2));
                if (dx > 18 || dy > 18) {
                  addEntry(
                    "WARN",
                    "LP Editable Group",
                    'Editable group on "' + lName + '" appears offset from the "compound" path -- must stay in the exact same placement.',
                    null
                  );
                }
              }
            } catch (e) {}
          }
        }

        // 3. Flag any live visible TextFrames left outside the hidden "editable" group
        for (var lt = 0; lt < lyr.textFrames.length; lt++) {
          var ltf = lyr.textFrames[lt];
          if (!ltf.hidden) {
            addEntry(
              "FAIL",
              "LP Live Text",
              'Layer "' + lName + '" still has visible live text ("' + truncateStr(ltf.contents, 28) + '") -- lock & hide "editable" group, then outline & expand into "compound".',
              ltf
            );
            break;
          }
        }

        // 4. Inspect visible paths on the layer for:
        //    - Leftover white background rectangle path
        //    - Pantone Spot Color swatch (no MBO CMYK/RGB process leftovers, no Bridge "UP", single matching color per layer)
        //    - No Spot Color tints (< 100%) or opacities (< 100%)
        //    - Overprint Fill & Overprint Stroke attributes enabled (Window > Attributes)
        //    - Line thickness >= 0.75 pt on standalone stroked paths
        //    - Heavy ink coverage (> 0.5 inch / 36 pt solid area)
        var layerMissingOverprintFill = false;
        var layerMissingOverprintStroke = false;
        var layerMissingOverprintItem = null;
        var layerProcessColorItem = null;
        var layerProcessColorType = "";
        var layerTintIssueItem = null;
        var layerTintVal = 100;
        var layerBridgeSwatchItem = null;
        var layerBridgeSwatchName = "";
        var layerMismatchSwatchItem = null;
        var layerMismatchSwatchName = "";
        var layerHeavyInkItem = null;

        for (var piIdx = 0; piIdx < lyr.pathItems.length; piIdx++) {
          var pItem = lyr.pathItems[piIdx];
          if (pItem.guides) continue;
          if (!isLayerAndParentsVisible(pItem)) continue;

          var isInsideCp = ( pItem.parent && pItem.parent.typename === "CompoundPathItem" );

          // Check for leftover white background rectangle path (doc/letterpress_file_setup_layers.md)
          if (!isInsideCp && pItem.filled && isWhiteColor(pItem.fillColor)) {
            try {
              var pb = pItem.geometricBounds;
              var pw = Math.abs(pb[2] - pb[0]);
              var ph = Math.abs(pb[1] - pb[3]);
              if (pw >= abW * 0.75 && ph >= abH * 0.75) {
                addEntry(
                  "FAIL",
                  "LP Extra Path",
                  'White background rectangle path detected on "' + lName + '" -- delete extra background paths in Letterpress.',
                  pItem
                );
                continue;
              }
            } catch (e) {}
          }

          // Check opacity < 100% on standalone paths
          if (!isInsideCp && pItem.opacity < 99.5) {
            addEntry(
              "FAIL",
              "LP Spot Color",
              'Path on "' + lName + '" has ' + Math.round(pItem.opacity) + '% opacity -- never use opacities or screens of spot colors in Letterpress.',
              pItem
            );
          }

          // Check Overprint Fill & Overprint Stroke (doc/letterpress_file_setup_layers.md & details.md)
          if (pItem.filled && pItem.fillColor && pItem.fillColor.typename !== "NoColor") {
            if (!pItem.fillOverprint) {
              layerMissingOverprintFill = true;
              if (!layerMissingOverprintItem) layerMissingOverprintItem = isInsideCp ? pItem.parent : pItem;
            }
          }
          if (pItem.stroked && pItem.strokeColor && pItem.strokeColor.typename !== "NoColor") {
            if (!pItem.strokeOverprint) {
              layerMissingOverprintStroke = true;
              if (!layerMissingOverprintItem) layerMissingOverprintItem = isInsideCp ? pItem.parent : pItem;
            }
          }

          // Check Line Thickness >= 0.75 pt on standalone stroked paths (doc/letterpress_file_setup_details.md)
          if (!isInsideCp && pItem.stroked && pItem.strokeWeight > 0 && pItem.strokeWeight + 0.01 < MIN_LETTERPRESS_LINE_PT) {
            hadThinLineIssue = true;
            addEntry(
              "FAIL",
              "LP Line Thickness",
              'Line/path on "' + lName + '" has ' + pItem.strokeWeight.toFixed(2).replace(/\.?0+$/, "") + 'pt stroke (< 0.75pt Letterpress minimum -- thin lines wash off plates).',
              pItem
            );
          }

          // Check Heavy Ink Coverage (> 0.5" x 0.5" solid filled standalone shape) (doc/wedding_letterpress_color_management.md)
          if (!isInsideCp && !layerHeavyInkItem && pItem.filled && !pItem.clipping) {
            try {
              var hb = pItem.geometricBounds;
              var hw = Math.abs(hb[2] - hb[0]);
              var hh = Math.abs(hb[1] - hb[3]);
              if (hw > HEAVY_INK_COVERAGE_PTS && hh > HEAVY_INK_COVERAGE_PTS) {
                layerHeavyInkItem = pItem;
              }
            } catch (e) {}
          }

          // Inspect Fill / Stroke Color for Spot Color compliance (doc/wedding_letterpress_color_management.md)
          var colToCheck = (pItem.filled && pItem.fillColor && pItem.fillColor.typename !== "NoColor")
            ? pItem.fillColor
            : ((pItem.stroked && pItem.strokeColor && pItem.strokeColor.typename !== "NoColor") ? pItem.strokeColor : null);

          if (colToCheck) {
            var cType = colToCheck.typename;
            if (cType === "CMYKColor" || cType === "RGBColor" || cType === "GrayColor") {
              if (!isWhiteColor(colToCheck) && !layerProcessColorItem) {
                layerProcessColorItem = isInsideCp ? pItem.parent : pItem;
                layerProcessColorType = cType.replace("Color", "");
              }
            } else if (cType === "SpotColor") {
              if (colToCheck.tint < 99.5 && !layerTintIssueItem) {
                layerTintIssueItem = isInsideCp ? pItem.parent : pItem;
                layerTintVal = Math.round(colToCheck.tint);
              }
              var spObjName = (colToCheck.spot && colToCheck.spot.name) ? colToCheck.spot.name : "";
              if (/\bUP\b|UP$/i.test(spObjName)) {
                if (!layerBridgeSwatchItem) {
                  layerBridgeSwatchItem = isInsideCp ? pItem.parent : pItem;
                  layerBridgeSwatchName = spObjName;
                }
              } else {
                var mappedCode = extractPantoneLayerCodeFromSpotName(spObjName);
                if (mappedCode && mappedCode.toLowerCase() !== lName.toLowerCase() && !layerMismatchSwatchItem) {
                  layerMismatchSwatchItem = isInsideCp ? pItem.parent : pItem;
                  layerMismatchSwatchName = spObjName + " -> " + mappedCode;
                }
              }
            }
          }
        }

        if (layerProcessColorItem) {
          hadSpotSwatchIssue = true;
          addEntry(
            "FAIL",
            "LP Spot Color",
            'Process ' + layerProcessColorType + ' color detected on "' + lName + '" -- MBO converts colors to CMYK; you must apply the Pantone Spot Color swatch.',
            layerProcessColorItem
          );
        }
        if (layerBridgeSwatchItem) {
          hadSpotSwatchIssue = true;
          addEntry(
            "FAIL",
            "LP Spot Color",
            'Pantone Bridge CMYK swatch ("' + layerBridgeSwatchName + '") used on Letterpress layer "' + lName + '" -- use Solid Uncoated ("U") spot swatch.',
            layerBridgeSwatchItem
          );
        }
        if (layerTintIssueItem) {
          hadSpotSwatchIssue = true;
          addEntry(
            "FAIL",
            "LP Spot Color",
            'Spot color tint is ' + layerTintVal + '% on "' + lName + '" -- never use screens, tints (< 100%), or opacities of spot colors in Letterpress.',
            layerTintIssueItem
          );
        }
        if (layerMismatchSwatchItem) {
          hadSpotSwatchIssue = true;
          addEntry(
            "FAIL",
            "LP Layer Color",
            'Item on layer "' + lName + '" uses mismatched swatch (' + layerMismatchSwatchName + ') - all items on a layer must match the layer\'s Pantone code.',
            layerMismatchSwatchItem
          );
        }
        if (layerMissingOverprintFill || layerMissingOverprintStroke) {
          hadOverprintIssue = true;
          report.fixableLetterpressSetup++;
          var missingWhich = (layerMissingOverprintFill && layerMissingOverprintStroke)
            ? "Overprint Fill & Overprint Stroke"
            : (layerMissingOverprintFill ? "Overprint Fill" : "Overprint Stroke");
          addEntry(
            "FAIL",
            "LP Overprint",
            'Missing "' + missingWhich + '" on layer "' + lName + '" (Window > Attributes -- prevents plate knockouts; 1-click Auto-Fixable).',
            layerMissingOverprintItem
          );
        }
        if (layerHeavyInkItem) {
          addEntry(
            "WARN",
            "LP Ink Coverage",
            'Heavy solid ink area (> 0.5") detected on "' + lName + '" -- avoid heavy coverage on the same plate as thin type/lines.',
            layerHeavyInkItem
          );
        }
      }

      // Summary checks across all Letterpress layers:
      // 1. Maximum 3 spot colors per card (doc/wedding_letterpress_color_management.md)
      if (colorLayerCount > MAX_LETTERPRESS_COLORS) {
        addEntry(
          "FAIL",
          "LP Color Limit",
          "Document has " + colorLayerCount + " Pantone color layers (" + validColorLayerNames.join(", ") + ") -- maximum allowed for Wedding Letterpress is 3 colors.",
          null
        );
      } else if (badLayerErrors.length === 0 && colorLayerCount > 0) {
        addEntry(
          "PASS",
          "LP Layers",
          "All " + colorLayerCount + " color layer(s) (" + validColorLayerNames.join(", ") + ") follow Minted Pantone naming & <= 3 color limit.",
          null
        );
      }

      if (colorLayerCount > 0 && !hadSpotSwatchIssue) {
        addEntry("PASS", "LP Spot Color", "All Letterpress artwork uses 100% Solid Uncoated Pantone Spot swatches matching each layer.", null);
      }
      if (colorLayerCount > 0 && !hadOverprintIssue) {
        addEntry("PASS", "LP Overprint", "Overprint Fill / Overprint Stroke attributes are enabled across all Letterpress layers.", null);
      }
      if (colorLayerCount > 0 && !hadThinLineIssue) {
        addEntry("PASS", "LP Line Thickness", "All standalone lines/strokes meet the >= 0.75 pt Letterpress plate minimum.", null);
      }

      // 2. 1-Color BlindDeboss QC Alert (doc/wedding_letterpress_color_management.md)
      if (colorLayerCount === 1 && validColorLayerNames[0] === "BlindDeboss") {
        addEntry(
          "WARN",
          "LP Blind Deboss",
          '1-color Letterpress card is "BlindDeboss" only (no ink) -- QC must inform customer that the card will be pressed without Pantone ink.',
          null
        );
      } else if (colorLayerCount > 1 && hasBlindDebossLayer) {
        // Overlapping Blind Deboss + Ink (doc/letterpress_file_setup_details.md)
        addEntry(
          "WARN",
          "LP Blind Deboss",
          'Multi-color card includes "BlindDeboss" -- verify Output Preview (uncheck all except Blind Deboss) shows zero knockout spaces.',
          null
        );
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
  function isTextFrameEditable(tf) {
    if (!tf || tf.locked) return false;
    try {
      var cur = tf.parent;
      while (cur && cur.typename !== "Document") {
        if (cur.locked === true || cur.hidden === true || cur.visible === false) return false;
        if (cur.typename === "Layer" && cur.name === SAFETY_GUIDE_LAYER_NAME) return false;
        cur = cur.parent;
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function autoFixTextAndTypography(productMode) {
    syncActiveDocument();
    var fixedEmptyBoxes = 0;
    var fixedSpaces = 0;
    var fixedPrimes = 0;
    var fixedTracking = 0;
    var fixedJoins = 0;
    var fixedWhiteStrokes = 0;
    var fixedLpSetup = 0;
    var isCFT = (productMode === "Custom Foil Text");
    var isLetterpress = (productMode === "Standard Letterpress");

    for (var t = doc.textFrames.length - 1; t >= 0; t--) {
      var tf = doc.textFrames[t];
      if (!isTextFrameEditable(tf)) continue;
      var raw = tf.contents || "";
      if (!raw || trimStr(raw).length === 0) {
        try {
          tf.remove();
          fixedEmptyBoxes++;
        } catch (eRm) {}
        continue;
      }

      // 1 & 2. In-place character edits from back to front so mixed character
      // styling (different fonts/sizes/colors in the same text frame) is preserved!
      var hasSpaceFix = / {2,}| +[,.;!?]/.test(raw);
      var hasPrimeFix = /['"]/.test(raw);

      if (hasSpaceFix || hasPrimeFix) {
        var frameSpaceFixed = false;
        var framePrimeFixed = false;

        try {
          var numChars = tf.textRange.characters.length;
          for (var c = numChars - 1; c >= 0; c--) {
            var chObj = tf.textRange.characters[c];
            var ch = chObj.contents;

            // Straight single quote / apostrophe
            if (ch === "'") {
              var prevCh = " ";
              try {
                if (c > 0) prevCh = tf.textRange.characters[c - 1].contents;
              } catch (eP) {}
              var isOpen = /[\s\(\[\r\n\u201C\u201D"']/.test(prevCh);
              chObj.contents = isOpen ? "\u2018" : "\u2019";
              framePrimeFixed = true;
            }
            // Straight double quote
            else if (ch === '"') {
              var prevDCh = " ";
              try {
                if (c > 0) prevDCh = tf.textRange.characters[c - 1].contents;
              } catch (ePD) {}
              var isDOpen = /[\s\(\[\r\n]/.test(prevDCh);
              chObj.contents = isDOpen ? "\u201C" : "\u201D";
              framePrimeFixed = true;
            }
            // Double space or space before punctuation
            else if (ch === " ") {
              var prevIsSpace = false;
              try {
                if (c > 0 && tf.textRange.characters[c - 1].contents === " ") {
                  prevIsSpace = true;
                }
              } catch (ePS) {}

              var nextIsPunct = false;
              try {
                if (c + 1 < tf.textRange.characters.length) {
                  var nextCh = tf.textRange.characters[c + 1].contents;
                  if (/^[,.;!?]/.test(nextCh)) nextIsPunct = true;
                }
              } catch (eNP) {}

              if (prevIsSpace || nextIsPunct) {
                chObj.contents = "";
                frameSpaceFixed = true;
              }
            }
          }
        } catch (eChars) {
          // Fallback if character-level indexing throws on complex text frames
          try {
            var newContents = raw;
            if (hasSpaceFix) {
              newContents = newContents.replace(/ {2,}/g, " ").replace(/ +([,.;!?])/g, "$1");
            }
            if (hasPrimeFix) {
              newContents = newContents
                .replace(/'/g, "\u2019")
                .replace(/(^|[\s\(\[\r\n])"/g, "$1\u201C")
                .replace(/"/g, "\u201D");
            }
            if (newContents !== raw) {
              tf.contents = newContents;
              if (hasSpaceFix) frameSpaceFixed = true;
              if (hasPrimeFix) framePrimeFixed = true;
            }
          } catch (eFallback) {}
        }

        if (frameSpaceFixed) fixedSpaces++;
        if (framePrimeFixed) fixedPrimes++;
      }

      // 3. Reset script font tracking to 0, round script stroke joins in CFT, & apply >= 0.1pt stroke on white text
      try {
        var tr = tf.textRange;
        var checkUnits = [];
        try {
          if (tf.words && tf.words.length > 0) {
            for (var wi = 0; wi < tf.words.length; wi++) {
              checkUnits.push(tf.words[wi]);
            }
          }
        } catch (eW) {}
        if (checkUnits.length === 0) {
          checkUnits.push(tr);
        }

        var frameWhiteFixed = false;
        var frameTrackingFixed = false;
        var frameJoinFixed = false;

        for (var u = 0; u < checkUnits.length; u++) {
          var unit = checkUnits[u];
          var ca = null;
          try { ca = unit.characterAttributes; } catch (eCA) { continue; }
          if (!ca) continue;

          var tFont = null;
          try { tFont = ca.textFont; } catch (eTF) {}
          var fSpec = lookupMintedFontSpec(tFont);

          // White text stroke check (>= 0.1pt required)
          if (isWhiteColor(ca.fillColor)) {
            var reqWSt = isLetterpress
              ? getLetterpressMinStroke(fSpec.name, fSpec)
              : ((fSpec.matched && fSpec.minStroke > MIN_WHITE_TEXT_STROKE) ? fSpec.minStroke : MIN_WHITE_TEXT_STROKE);
            var hasSt = false;
            try { hasSt = (ca.strokeColor && ca.strokeColor.typename !== "NoColor"); } catch (e) {}
            var curWSt = (hasSt && ca.strokeWeight) ? ca.strokeWeight : 0;
            if (curWSt + 0.01 < reqWSt) {
              try {
                ca.strokeColor = ca.fillColor;
              } catch (eCol1) {
                try {
                  var wCol = new CMYKColor();
                  wCol.cyan = 0; wCol.magenta = 0; wCol.yellow = 0; wCol.black = 0;
                  ca.strokeColor = wCol;
                } catch (eCol2) {}
              }
              try {
                ca.strokeWeight = reqWSt;
                if (fSpec.isScript) {
                  ca.strokeJoin = StrokeJoin.ROUNDENDJOIN;
                }
                frameWhiteFixed = true;
              } catch (eSW) {}
            }
          }

          // Script tracking reset to 0
          if (fSpec.isScript) {
            try {
              if (ca.tracking !== 0) {
                ca.tracking = 0;
                frameTrackingFixed = true;
              }
            } catch (eTrk) {}

            // CFT Script Stroke Round Join
            if (isCFT) {
              try {
                var hasUnitStroke = (ca.strokeColor && ca.strokeColor.typename !== "NoColor" && ca.strokeWeight > 0);
                if (hasUnitStroke && ca.strokeJoin !== StrokeJoin.ROUNDENDJOIN) {
                  ca.strokeJoin = StrokeJoin.ROUNDENDJOIN;
                  frameJoinFixed = true;
                }
              } catch (eJn) {}
            }
          }

          // Letterpress overprint on live editable text
          if (isLetterpress) {
            try {
              ca.overprintFill = true;
              if (ca.strokeWeight > 0) ca.overprintStroke = true;
            } catch (eOP) {}
          }
        }

        if (frameWhiteFixed) fixedWhiteStrokes++;
        if (frameTrackingFixed) fixedTracking++;
        if (frameJoinFixed) fixedJoins++;
      } catch (eUnitFix) {}
    }

    // 4. Letterpress 1-Click Auto-Fix: Overprint Fill/Stroke + "compound" & "editable" naming/locking
    if (isLetterpress) {
      for (var lp = 0; lp < doc.layers.length; lp++) {
        var lyr = doc.layers[lp];
        if (lyr.name === SAFETY_GUIDE_LAYER_NAME || isDieCutShapeLayerName(lyr.name)) continue;
        if (!isValidLetterpressLayerName(lyr.name)) continue;

        try {
          // 4a. Ensure CompoundPathItem is named "compound"
          for (var ci = 0; ci < lyr.compoundPathItems.length; ci++) {
            var cp = lyr.compoundPathItems[ci];
            if (cp.pathItems.length > 0 && cp.pathItems[0].guides) continue;
            if (!cp.locked && !cp.hidden && cp.name !== "compound") {
              cp.name = "compound";
              fixedLpSetup++;
            }
            break;
          }

          // 4b. Ensure Editable Group is named "editable", hidden, and locked
          for (var gi = 0; gi < lyr.groupItems.length; gi++) {
            var grp = lyr.groupItems[gi];
            if (/^editable$/i.test(trimStr(grp.name)) || (grp.locked && grp.hidden)) {
              if (grp.name !== "editable") {
                grp.locked = false;
                grp.name = "editable";
                fixedLpSetup++;
              }
              if (!grp.hidden) {
                grp.locked = false;
                grp.hidden = true;
                fixedLpSetup++;
              }
              if (!grp.locked) {
                grp.locked = true;
                fixedLpSetup++;
              }
              break;
            }
          }

          // 4c. Enable Overprint Fill & Overprint Stroke across all visible artwork on the layer
          var layerOverprintFixed = false;
          // Direct paths & group paths
          for (var pi = 0; pi < lyr.pathItems.length; pi++) {
            var p = lyr.pathItems[pi];
            if (p.guides || !isLayerAndParentsVisible(p)) continue;
            try {
              if (p.filled && p.fillColor && p.fillColor.typename !== "NoColor" && !p.fillOverprint) {
                p.fillOverprint = true;
                layerOverprintFixed = true;
              }
            } catch (eF) {}
            try {
              if (p.stroked && p.strokeColor && p.strokeColor.typename !== "NoColor" && !p.strokeOverprint) {
                p.strokeOverprint = true;
                layerOverprintFixed = true;
              }
            } catch (eS) {}
          }
          // Sub-paths inside compoundPathItems
          for (var cpi = 0; cpi < lyr.compoundPathItems.length; cpi++) {
            var cpItm = lyr.compoundPathItems[cpi];
            if (cpItm.locked || cpItm.hidden) continue;
            for (var spi = 0; spi < cpItm.pathItems.length; spi++) {
              var subP = cpItm.pathItems[spi];
              if (subP.guides) continue;
              try {
                if (subP.filled && subP.fillColor && subP.fillColor.typename !== "NoColor" && !subP.fillOverprint) {
                  subP.fillOverprint = true;
                  layerOverprintFixed = true;
                }
              } catch (eCF) {}
              try {
                if (subP.stroked && subP.strokeColor && subP.strokeColor.typename !== "NoColor" && !subP.strokeOverprint) {
                  subP.strokeOverprint = true;
                  layerOverprintFixed = true;
                }
              } catch (eCS) {}
            }
          }
          if (layerOverprintFixed) fixedLpSetup++;
        } catch (eLP) {}
      }
    }

    app.redraw();
    return {
      emptyBoxes: fixedEmptyBoxes,
      spaces: fixedSpaces,
      primes: fixedPrimes,
      tracking: fixedTracking,
      joins: fixedJoins,
      whiteStrokes: fixedWhiteStrokes,
      lpSetup: fixedLpSetup
    };
  }

  // Saves the active file directly into its own directory as Illustrator CS6 (v16)
  // without opening a folder browser dialog.
  function saveDownToCS6() {
    syncActiveDocument();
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
  // PREFLIGHT WARNING & ALERT OVERRIDE DIALOG
  // When saving down to CS6 with unresolved fails or warnings, displays a modal
  // checklist allowing the operator to review and disregard them before saving.
  // --------------------------------------------------------------------------
  function showPreflightDisregardDialog(audit) {
    if (!audit) return true;
    var flagged = [];
    for (var i = 0; i < audit.entries.length; i++) {
      var ent = audit.entries[i];
      if (ent.status === "FAIL" || ent.status === "WARN") {
        flagged.push(ent);
      }
    }
    if (flagged.length === 0) return true;

    var dlg = new Window("dialog", "Preflight Alert - Fails & Warnings Detected");
    dlg.orientation = "column";
    dlg.alignChildren = ["fill", "top"];
    dlg.spacing = 12;
    dlg.margins = [16, 16, 16, 16];

    // Header banner with warning icon
    var headerGroup = dlg.add("group");
    headerGroup.orientation = "row";
    headerGroup.alignChildren = ["left", "center"];
    headerGroup.spacing = 12;

    var warnIcon = headerGroup.add("statictext", undefined, "\u26A0");
    try { warnIcon.graphics.font = ScriptUI.newFont("dialog", "BOLD", 26); } catch (eF) {}

    var headerTextGroup = headerGroup.add("group");
    headerTextGroup.orientation = "column";
    headerTextGroup.alignChildren = ["left", "top"];
    headerTextGroup.spacing = 4;

    var alertTitle = headerTextGroup.add("statictext", undefined, "PROOF HAS UNRESOLVED PREFLIGHT ISSUES");
    try { alertTitle.graphics.font = ScriptUI.newFont("dialog", "BOLD", 13); } catch (eF2) {}

    var subTitle = headerTextGroup.add(
      "statictext",
      undefined,
      "Found " + audit.failCount + " Critical Fail(s) and " + audit.warnCount + " Warning(s). Check items below to disregard and enable saving to CS6."
    );

    // Quick Action Bar
    var actionBar = dlg.add("group");
    actionBar.orientation = "row";
    actionBar.alignChildren = ["left", "center"];
    actionBar.spacing = 8;

    var checkAllBtn = actionBar.add("button", undefined, "Check All to Disregard");
    checkAllBtn.preferredSize = [150, 24];
    var uncheckAllBtn = actionBar.add("button", undefined, "Uncheck All");
    uncheckAllBtn.preferredSize = [100, 24];

    var actionSpacer = actionBar.add("group");
    actionSpacer.alignment = ["fill", "center"];

    var selectFlaggedBtn = actionBar.add("button", undefined, "Select Flagged on Artboard");
    selectFlaggedBtn.preferredSize = [170, 24];

    // Checklist Panel
    var listPanel = dlg.add("panel", undefined, "Preflight Issues Checklist (" + flagged.length + " items to review)");
    listPanel.orientation = "column";
    listPanel.alignChildren = ["fill", "top"];
    listPanel.margins = [10, 10, 10, 10];

    var maxVisible = 10;
    var rowHeight = 22;
    var containerHeight = Math.min(260, Math.max(90, flagged.length * rowHeight + 10));

    var scrollContainer = listPanel.add("group");
    scrollContainer.orientation = "row";
    scrollContainer.alignChildren = ["fill", "fill"];
    scrollContainer.preferredSize = [640, containerHeight];
    scrollContainer.maximumSize = [640, containerHeight];

    var checkGroup = scrollContainer.add("group");
    checkGroup.orientation = "column";
    checkGroup.alignChildren = ["left", "top"];
    checkGroup.spacing = 4;
    checkGroup.preferredSize = [600, flagged.length * rowHeight];

    var checkBoxes = [];
    for (var f = 0; f < flagged.length; f++) {
      var itm = flagged[f];
      var prefix = (itm.status === "FAIL" ? "[FAIL] " : "[WARN] ");
      var textLabel = prefix + itm.category + " \u2014 " + truncateStr(itm.message, 62) + " (" + itm.location + ")";
      var cb = checkGroup.add("checkbox", undefined, textLabel);
      cb.entryIndex = f;
      checkBoxes.push(cb);
    }

    // Scrollbar if needed
    if (flagged.length > maxVisible) {
      var scrollBar = scrollContainer.add("scrollbar", undefined, 0, 0, (flagged.length - maxVisible) * rowHeight);
      scrollBar.preferredSize = [18, containerHeight];
      scrollBar.onChanging = function () {
        checkGroup.location.y = -this.value;
      };
      scrollBar.onChange = function () {
        checkGroup.location.y = -this.value;
      };
    }

    // Master Confirmation Checkbox
    var masterGroup = dlg.add("group");
    masterGroup.orientation = "row";
    masterGroup.alignChildren = ["left", "center"];
    var masterChk = masterGroup.add("checkbox", undefined, " Disregard all unresolved fails and warnings and proceed with CS6 save");
    try { masterChk.graphics.font = ScriptUI.newFont("dialog", "BOLD", 11); } catch (eF3) {}

    // Status label
    var statusLabel = dlg.add("statictext", undefined, "Disregarded: 0 of " + flagged.length + " item(s) (check all or master box to enable Save)");

    // Button Row
    var btnGroup = dlg.add("group");
    btnGroup.orientation = "row";
    btnGroup.alignChildren = ["right", "center"];
    btnGroup.alignment = ["fill", "bottom"];
    btnGroup.spacing = 10;

    var cancelBtn = btnGroup.add("button", undefined, "Cancel (Return to Edit)");
    cancelBtn.preferredSize = [150, 32];

    var saveBtn = btnGroup.add("button", undefined, "Disregard & Save Down to CS6 (.ai)");
    saveBtn.preferredSize = [230, 32];
    saveBtn.enabled = false;

    function refreshStatus() {
      var checkedCount = 0;
      for (var c = 0; c < checkBoxes.length; c++) {
        if (checkBoxes[c].value) checkedCount++;
      }
      var allChecked = (checkedCount === checkBoxes.length && checkBoxes.length > 0);
      if (masterChk.value || allChecked) {
        saveBtn.enabled = true;
        statusLabel.text = "\u2714 All " + checkBoxes.length + " issues disregarded. Ready to save down to CS6.";
      } else {
        saveBtn.enabled = false;
        statusLabel.text = "Disregarded: " + checkedCount + " of " + checkBoxes.length + " item(s) (check all items or master box to enable Save).";
      }
    }

    for (var b = 0; b < checkBoxes.length; b++) {
      checkBoxes[b].onClick = function () {
        var allChecked = true;
        for (var k = 0; k < checkBoxes.length; k++) {
          if (!checkBoxes[k].value) { allChecked = false; break; }
        }
        masterChk.value = allChecked;
        refreshStatus();
      };
    }

    masterChk.onClick = function () {
      var val = masterChk.value;
      for (var k = 0; k < checkBoxes.length; k++) {
        checkBoxes[k].value = val;
      }
      refreshStatus();
    };

    checkAllBtn.onClick = function () {
      masterChk.value = true;
      for (var k = 0; k < checkBoxes.length; k++) {
        checkBoxes[k].value = true;
      }
      refreshStatus();
    };

    uncheckAllBtn.onClick = function () {
      masterChk.value = false;
      for (var k = 0; k < checkBoxes.length; k++) {
        checkBoxes[k].value = false;
      }
      refreshStatus();
    };

    selectFlaggedBtn.onClick = function () {
      try {
        doc.selection = null;
        for (var i = 0; i < audit.offendingItems.length; i++) {
          try { audit.offendingItems[i].selected = true; } catch (eSel) {}
        }
        app.redraw();
      } catch (eSelAll) {}
    };

    saveBtn.onClick = function () {
      dlg.close(1);
    };

    cancelBtn.onClick = function () {
      dlg.close(0);
    };

    var res = dlg.show();
    return (res === 1);
  }

  // --------------------------------------------------------------------------
  // QC NOTE GENERATOR  — formats all FAIL/WARN preflight findings into a
  // copy-ready revision note that can be pasted into the Minted QC workflow.
  // --------------------------------------------------------------------------
  function showQcPreflightNoteDialog(audit) {
    if (!audit) {
      alert("No audit data available. Please run a scan first.");
      return;
    }

    // Gather all FAIL and WARN entries, sorted FAIL first
    var issues = [];
    for (var i = 0; i < audit.entries.length; i++) {
      var ent = audit.entries[i];
      if (ent.status === "FAIL" || ent.status === "WARN") {
        issues.push(ent);
      }
    }

    if (issues.length === 0) {
      alert("QC Note Generator:\nNo fails or warnings found!\nAll preflight checks passed — this proof meets Minted standards.");
      return;
    }

    // Sort: FAIL first, then WARN
    issues.sort(function (a, b) {
      if (a.status === b.status) return 0;
      return a.status === "FAIL" ? -1 : 1;
    });

    // ---- Dialog ----
    var dlg = new Window("dialog", "QC Note Generator — Standards Not Met");
    dlg.orientation = "column";
    dlg.alignChildren = ["fill", "top"];
    dlg.spacing = 10;
    dlg.margins = [16, 16, 16, 16];

    // Header
    var headerGrp = dlg.add("group");
    headerGrp.orientation = "row";
    headerGrp.alignChildren = ["left", "center"];
    headerGrp.spacing = 10;

    var hdrIcon = headerGrp.add("statictext", undefined, "\uD83D\uDCCB");
    try { hdrIcon.graphics.font = ScriptUI.newFont("dialog", "BOLD", 20); } catch (eF) {}

    var hdrTextGrp = headerGrp.add("group");
    hdrTextGrp.orientation = "column";
    hdrTextGrp.alignChildren = ["left", "top"];
    hdrTextGrp.spacing = 2;

    var hdrTitle = hdrTextGrp.add("statictext", undefined, "QC REVISION NOTE — STANDARDS NOT MET");
    try { hdrTitle.graphics.font = ScriptUI.newFont("dialog", "BOLD", 12); } catch (eF2) {}

    hdrTextGrp.add("statictext", undefined,
      "Found " + audit.failCount + " Critical Fail(s) and " + audit.warnCount + " Warning(s). " +
      "Edit the note below and copy it to send your revision request."
    );

    // ---- Order Info Row ----
    var infoPanel = dlg.add("panel", undefined, "Order Information (Optional — fills note header)");
    infoPanel.orientation = "row";
    infoPanel.alignChildren = ["left", "center"];
    infoPanel.margins = [10, 12, 10, 10];
    infoPanel.spacing = 10;

    infoPanel.add("statictext", undefined, "Order #:");
    var orderInput = infoPanel.add("edittext", [0, 0, 120, 24], "");
    orderInput.helpTip = "Minted order number";

    infoPanel.add("statictext", undefined, "DA Name:");
    var daInput = infoPanel.add("edittext", [0, 0, 130, 24], "");
    daInput.helpTip = "Design Artist's display name";

    infoPanel.add("statictext", undefined, "Product:");
    var productInput = infoPanel.add("edittext", [0, 0, 150, 24], "");
    productInput.helpTip = "e.g. Standard, Custom Foil Text, Standard Letterpress";

    // ---- Findings Checklist ----
    var checkPanel = dlg.add("panel", undefined,
      "Preflight Findings (" + issues.length + " standards not met) — uncheck to exclude from note");
    checkPanel.orientation = "column";
    checkPanel.alignChildren = ["fill", "top"];
    checkPanel.margins = [10, 12, 10, 10];
    checkPanel.spacing = 2;

    var maxVisible = 12;
    var rowH = 20;
    var panelH = Math.min(240, Math.max(80, issues.length * rowH + 20));

    var scrollBox = checkPanel.add("group", [0, 0, 660, panelH]);
    scrollBox.orientation = "column";
    scrollBox.alignChildren = ["left", "top"];
    scrollBox.spacing = 2;

    var itemChecks = [];
    for (var j = 0; j < issues.length; j++) {
      var ent2 = issues[j];
      var prefix2 = ent2.status === "FAIL" ? "[\u274C FAIL] " : "[\u26A0 WARN] ";
      var labelText = prefix2 + "[" + ent2.category + "] " + ent2.message;
      if (ent2.location) labelText += "  (" + ent2.location + ")";
      // Truncate long lines for the checkbox label
      var labelShort = labelText.length > 110 ? labelText.substring(0, 107) + "..." : labelText;

      var rowGrp = scrollBox.add("group");
      rowGrp.orientation = "row";
      rowGrp.alignChildren = ["left", "center"];
      rowGrp.spacing = 6;

      var chk = rowGrp.add("checkbox", undefined, "");
      chk.value = true;
      chk._entry = ent2;
      chk._fullText = labelText;
      itemChecks.push(chk);

      var lbl = rowGrp.add("statictext", undefined, labelShort);
      lbl.helpTip = labelText;
    }

    // ---- Format Options Row ----
    var fmtPanel = dlg.add("panel", undefined, "Note Format");
    fmtPanel.orientation = "row";
    fmtPanel.alignChildren = ["left", "center"];
    fmtPanel.margins = [10, 12, 10, 10];
    fmtPanel.spacing = 14;

    fmtPanel.add("statictext", undefined, "Format:");
    var fmtBullet = fmtPanel.add("radiobutton", undefined, "Bullet List  (\u2022)");
    var fmtNumber = fmtPanel.add("radiobutton", undefined, "Numbered List");
    var fmtPlain  = fmtPanel.add("radiobutton", undefined, "Plain Sentences");
    fmtBullet.value = true;

    fmtPanel.add("statictext", undefined, "    Severity prefix:");
    var showSeverity = fmtPanel.add("checkbox", undefined, "Show FAIL / WARN tag");
    showSeverity.value = true;

    // ---- Additional Instructions ----
    var addlPanel = dlg.add("panel", undefined, "Additional Instructions (optional)");
    addlPanel.orientation = "column";
    addlPanel.alignChildren = ["fill", "top"];
    addlPanel.margins = [10, 12, 10, 10];
    var addlInput = addlPanel.add("edittext", [0, 0, 660, 50], "", { multiline: true });
    addlInput.helpTip = "Any extra guidance to include at the bottom of the note.";

    // ---- Live Note Preview ----
    var previewPanel = dlg.add("panel", undefined, "Generated QC Note (editable — Ctrl+A, Ctrl+C to copy)");
    previewPanel.orientation = "column";
    previewPanel.alignChildren = ["fill", "top"];
    previewPanel.margins = [10, 12, 10, 10];

    var noteBox = previewPanel.add("edittext", [0, 0, 660, 160], "", {
      multiline: true,
      scrolling: true
    });

    // ---- Generate Note Text ----
    function buildNote() {
      var order   = trimStr(orderInput.text);
      var da      = trimStr(daInput.text);
      var product = trimStr(productInput.text);

      var lines = [];

      // Header block
      lines.push("=== QC REVISION REQUEST ===");
      if (order)   lines.push("Order #: " + order);
      if (da)      lines.push("DA: " + da);
      if (product) lines.push("Product: " + product);
      lines.push("Date: " + getCurrentDateStr());
      lines.push("");
      lines.push("The following Minted standards were NOT met and require revision:");
      lines.push("");

      var lineNum = 1;
      var failBlock = [];
      var warnBlock = [];

      for (var k = 0; k < itemChecks.length; k++) {
        var c = itemChecks[k];
        if (!c.value) continue;
        var e = c._entry;
        var sev = showSeverity.value
          ? (e.status === "FAIL" ? "[CRITICAL FAIL] " : "[WARNING] ")
          : "";
        var body = sev + "[" + e.category + "] " + e.message;
        if (e.location) body += "  — " + e.location;

        if (e.status === "FAIL") failBlock.push({ body: body, num: lineNum++ });
        else                     warnBlock.push({ body: body, num: lineNum++ });
      }

      function formatBlock(block, heading) {
        if (block.length === 0) return;
        lines.push("--- " + heading + " ---");
        for (var bi = 0; bi < block.length; bi++) {
          var item = block[bi];
          if (fmtBullet.value)       lines.push("\u2022 " + item.body);
          else if (fmtNumber.value)  lines.push(item.num + ". " + item.body);
          else                       lines.push(item.body + ".");
        }
        lines.push("");
      }

      formatBlock(failBlock, "CRITICAL FAILS (" + failBlock.length + ") — Must Fix Before CS6 Save");
      formatBlock(warnBlock, "WARNINGS (" + warnBlock.length + ") — Review Required");

      var addl = trimStr(addlInput.text);
      if (addl.length > 0) {
        lines.push("--- ADDITIONAL INSTRUCTIONS ---");
        lines.push(addl);
        lines.push("");
      }

      lines.push("Please revise and re-submit for QC review.");
      return lines.join("\r\n");
    }

    function refreshNote() {
      noteBox.text = buildNote();
    }

    // Helper: get current date as "Nov 22, 2026"
    function getCurrentDateStr() {
      var d = new Date();
      var months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      return months[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear();
    }

    // Wire live refresh
    orderInput.onChanging = refreshNote;
    daInput.onChanging    = refreshNote;
    productInput.onChanging = refreshNote;
    addlInput.onChanging  = refreshNote;
    fmtBullet.onClick  = refreshNote;
    fmtNumber.onClick  = refreshNote;
    fmtPlain.onClick   = refreshNote;
    showSeverity.onClick = refreshNote;
    for (var ci = 0; ci < itemChecks.length; ci++) {
      itemChecks[ci].onClick = refreshNote;
    }

    // ---- Bottom Actions ----
    var footerGrp = dlg.add("group");
    footerGrp.orientation = "row";
    footerGrp.alignChildren = ["left", "center"];
    footerGrp.alignment = ["fill", "bottom"];
    footerGrp.spacing = 10;

    var checkAllBtn2 = footerGrp.add("button", undefined, "Include All Issues");
    checkAllBtn2.preferredSize = [130, 28];
    checkAllBtn2.onClick = function () {
      for (var xi = 0; xi < itemChecks.length; xi++) itemChecks[xi].value = true;
      refreshNote();
    };

    var uncheckWarnBtn = footerGrp.add("button", undefined, "Fails Only");
    uncheckWarnBtn.preferredSize = [90, 28];
    uncheckWarnBtn.onClick = function () {
      for (var xi = 0; xi < itemChecks.length; xi++) {
        itemChecks[xi].value = (itemChecks[xi]._entry.status === "FAIL");
      }
      refreshNote();
    };

    var fsGrp = footerGrp.add("group");
    fsGrp.alignment = ["fill", "center"];

    var copyBtn = footerGrp.add("button", undefined, "\uD83D\uDCCB Copy Note to Clipboard");
    copyBtn.preferredSize = [170, 28];
    copyBtn.onClick = function () {
      // Write to a temp file and copy via OS command (ExtendScript has no direct clipboard API)
      try {
        var tmp = new File(Folder.temp.fsName + "/minted_qc_note_clipboard.txt");
        if (tmp.open("w")) {
          tmp.encoding = "UTF-8";
          tmp.write(noteBox.text);
          tmp.close();

          // Windows: use clip.exe  |  Mac: use pbcopy
          if ($.os.indexOf("Windows") !== -1 || $.os.indexOf("Win") !== -1) {
            app.system("cmd /c type \"" + tmp.fsName.replace(/\//g, "\\") + "\" | clip");
          } else {
            app.system("cat \"" + tmp.fsName + "\" | pbcopy");
          }
          alert("QC Note copied to clipboard!\nPaste it into the Minted QC workflow or revision tool.");
        }
      } catch (eClip) {
        // Fallback: select all in noteBox so user can manually copy
        noteBox.active = true;
        alert("Note could not be auto-copied.\nPlease click in the text box above and press Ctrl+A, Ctrl+C to copy.");
      }
    };

    var closeBtn2 = footerGrp.add("button", undefined, "Close");
    closeBtn2.preferredSize = [80, 28];
    closeBtn2.onClick = function () { dlg.close(); };

    // ---- Auto-detect order info from document name if possible ----
    try {
      if (doc && doc.name) {
        // Typical Minted file names contain the order number, e.g. "12345678 MyProduct_DA.ai"
        var nameMatch = doc.name.match(/\b(\d{7,10})\b/);
        if (nameMatch) orderInput.text = nameMatch[1];
        // Auto-fill product from current mode dropdown label
        var modeText = modeDropdown && modeDropdown.selection ? modeDropdown.selection.text : "";
        if (modeText) productInput.text = modeText;
      }
    } catch (eDoc) {}

    // Initial render
    refreshNote();
    dlg.center();
    dlg.show();
  }

  // --------------------------------------------------------------------------
  // UI PALETTE (Always-Open Floating Window + Theme-Responsive to Illustrator UI)
  // --------------------------------------------------------------------------
  var ICON_PASS = "\u2714"; // ✔
  var ICON_FAIL = "\u2716"; // ✖
  var ICON_WARN = "\u26A0"; // ⚠
  var ICON_DOT  = "\u2022"; // •

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function setBgColor(ctrl, rgbArray) {
    // In ScriptUI on Windows, setting graphics.backgroundColor on containers
    // (Window, Palette, Panel, Group) corrupts GDI background erase and fills solid black (#000000).
    // Native ScriptUI controls already inherit Illustrator's active theme natively.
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

  var dlg = new Window("palette", "Minted Checklist Preflight & Auto-Fixer by Jhayson Quirao", undefined, { resizeable: true });
  dlg.orientation = "column";
  dlg.alignChildren = ["fill", "top"];
  dlg.spacing = 12;
  dlg.margins = 18;
  $.global.__MintedPreflightPalette = dlg;

  // Detect Illustrator's active UI brightness theme reliably (Note: Window("palette")
  // reports [0,0,0] before show() on Windows, so we read Illustrator's uiBrightness
  // preference and/or probe a temporary "dialog" surface).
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
        // Ignore [0,0,0] uninitialized brush on Windows
        if (c && c.length >= 3 && (c[0] > 0.05 || c[1] > 0.05 || c[2] > 0.05)) {
          base = [c[0], c[1], c[2]];
        }
      } catch (e) {}
    }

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
  readinessBadge.preferredSize = [240, 20];
  setFont(readinessBadge, "BOLD", 12);
  setFgColor(readinessBadge, THEME.textMain);

  var healthBar = headerRight.add("progressbar", [0, 0, 180, 8], 0, 100);

  // ==========================================================================
  // 2. KPI SCORECARDS ROW (Fails / Warnings / Passed / Fixable)
  // ==========================================================================
  var kpiRow = dlg.add("group");
  kpiRow.orientation = "row";
  kpiRow.alignChildren = ["fill", "fill"];
  kpiRow.alignment = ["fill", "top"];
  kpiRow.spacing = 10;

  function createScoreCard(parent, labelText) {
    var card = parent.add("panel", undefined, "");
    card.orientation = "column";
    card.alignChildren = ["center", "center"];
    card.alignment = ["fill", "fill"];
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
  toolbarPanel.alignment = ["fill", "top"];
  toolbarPanel.margins = [12, 8, 12, 8];
  toolbarPanel.spacing = 12;

  var modeLabel = toolbarPanel.add("statictext", undefined, "Product Mode:");
  setFont(modeLabel, "BOLD", 11);
  setFgColor(modeLabel, THEME.textMain);

  var modeDropdown = toolbarPanel.add("dropdownlist", undefined, [
    "Standard / General (DA & QC)",
    "Custom Foil Text (CFT)",
    "Standard Letterpress",
    "Photo Mount",
    "Envelope / Addressing (+2pt Min)"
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

  var safetyGuidesBtn = toolbarPanel.add("button", undefined, 'Safety Guides');
  safetyGuidesBtn.preferredSize = [105, 26];
  var notesGuideBtn = toolbarPanel.add("button", undefined, "Notes Guide");
  notesGuideBtn.preferredSize = [95, 26];
  var spellCheckBtn = toolbarPanel.add("button", undefined, "Check Spelling...");
  spellCheckBtn.preferredSize = [115, 26];
  var rescanBtn = toolbarPanel.add("button", undefined, "Re-Scan");
  rescanBtn.preferredSize = [70, 26];
  var compactBtn = toolbarPanel.add("button", undefined, "Compact");
  compactBtn.preferredSize = [70, 26];

  // ==========================================================================
  // 4. INTERACTIVE MULTI-COLUMN FINDINGS TABLE (Sorted: FAIL -> WARN -> PASS)
  // ==========================================================================
  var tableGroup = dlg.add("group");
  tableGroup.orientation = "column";
  tableGroup.alignChildren = ["fill", "fill"];
  tableGroup.alignment = ["fill", "fill"];
  tableGroup.spacing = 6;

  var issueList = tableGroup.add("listbox", undefined, [], {
    numberOfColumns: 4,
    showHeaders: true,
    columnTitles: [
      "Status",
      "Checklist Area",
      "Finding Details  (Double-click row to Zoom & Highlight text on artboard)",
      "Artboard / Layer"
    ],
    columnWidths: [80, 125, 445, 115]
  });
  issueList.preferredSize = [780, 275];
  issueList.alignment = ["fill", "fill"];

  // ==========================================================================
  // 5. SELECTED FINDING INSPECTOR PANEL
  // ==========================================================================
  var inspectorPanel = dlg.add("panel", undefined, "Selected Finding Inspector");
  inspectorPanel.orientation = "row";
  inspectorPanel.alignChildren = ["fill", "center"];
  inspectorPanel.alignment = ["fill", "bottom"];
  inspectorPanel.margins = [12, 12, 12, 10];
  inspectorPanel.spacing = 10;

  var detailBox = inspectorPanel.add(
    "edittext",
    undefined,
    "Click any row above to inspect full details, or double-click a flagged row to jump directly to that object and highlight the offending text on the artboard (window stays open!).",
    { multiline: true, readonly: true }
  );
  detailBox.preferredSize = [585, 44];
  detailBox.alignment = ["fill", "fill"];

  var inspectorBtnCol = inspectorPanel.add("group");
  inspectorBtnCol.orientation = "column";
  inspectorBtnCol.alignChildren = ["fill", "center"];
  inspectorBtnCol.alignment = ["right", "center"];
  inspectorBtnCol.spacing = 6;
  inspectorBtnCol.preferredSize = [165, 56];

  var zoomSelectedBtn = inspectorBtnCol.add("button", undefined, "Zoom & Highlight Text");
  var openUrlBtn = inspectorBtnCol.add("button", undefined, "Open Website URL");

  // ==========================================================================
  // 6. BOTTOM ACTION FOOTER (Auto-Fix + Select All + 1-Click CS6 Save)
  // ==========================================================================
  var footerGroup = dlg.add("group");
  footerGroup.orientation = "row";
  footerGroup.alignChildren = ["left", "center"];
  footerGroup.alignment = ["fill", "bottom"];
  footerGroup.spacing = 10;

  var autoFixBtn = footerGroup.add("button", undefined, "Auto-Fix Text & Typography (0)");
  autoFixBtn.preferredSize = [220, 32];

  var selectAllFlaggedBtn = footerGroup.add("button", undefined, "Select All Flagged (0)");
  selectAllFlaggedBtn.preferredSize = [150, 32];

  var lpSetupBtn = footerGroup.add("button", undefined, "LP Setup Wizard...");
  lpSetupBtn.preferredSize = [125, 32];

  var footerSpacer = footerGroup.add("group");
  footerSpacer.alignment = ["fill", "center"];

  var qcNoteBtn = footerGroup.add("button", undefined, "\u{1F4CB} QC Note");
  qcNoteBtn.preferredSize = [100, 32];
  qcNoteBtn.helpTip = "Generate a copy-ready QC revision note listing all preflight failures and warnings.";

  var saveCS6Btn = footerGroup.add("button", undefined, "Save Down to CS6 (.ai)");
  saveCS6Btn.preferredSize = [170, 32];

  var closeBtn = footerGroup.add("button", undefined, "Close");
  closeBtn.preferredSize = [90, 32];
  closeBtn.onClick = function () {
    dlg.close();
  };

  // ==========================================================================
  // STATE, BRIDGETALK PALETTE DISPATCHER & RENDER LOGIC
  // ==========================================================================
  var currentAudit = null;
  var displayedEntries = [];
  var isCompactMode = false;

  // Compact / Expand toggle so the always-open floating palette can collapse to a slim bar
  compactBtn.onClick = function () {
    isCompactMode = !isCompactMode;
    kpiRow.visible = !isCompactMode;
    tableGroup.visible = !isCompactMode;
    inspectorPanel.visible = !isCompactMode;
    footerGroup.visible = !isCompactMode;

    kpiRow.maximumSize = isCompactMode ? [0, 0] : [10000, 10000];
    tableGroup.maximumSize = isCompactMode ? [0, 0] : [10000, 10000];
    inspectorPanel.maximumSize = isCompactMode ? [0, 0] : [10000, 10000];
    footerGroup.maximumSize = isCompactMode ? [0, 0] : [10000, 10000];

    compactBtn.text = isCompactMode ? "Expand" : "Compact";
    dlg.minimumSize = isCompactMode ? [700, 80] : [820, 540];
    dlg.layout.layout(true);
    dlg.layout.resize();
  };

  function getSelectedProductMode() {
    if (!modeDropdown.selection) return "Standard";
    var txt = modeDropdown.selection.text;
    if (txt.indexOf("Custom Foil Text") !== -1) return "Custom Foil Text";
    if (txt.indexOf("Standard Letterpress") !== -1) return "Standard Letterpress";
    if (txt.indexOf("Photo Mount") !== -1) return "Photo Mount";
    if (txt.indexOf("Envelope") !== -1) return "Envelope / Addressing";
    return "Standard";
  }

  function getStatusPriority(status) {
    if (status === "FAIL") return 1;
    if (status === "WARN") return 2;
    return 3;
  }

  function refreshAuditDisplay() {
    if (!syncActiveDocument()) {
      readinessBadge.text = ICON_WARN + " NO OPEN DOCUMENT";
      setFgColor(readinessBadge, THEME.warnFg);
      docSubtitle.text = "No document open in Illustrator. Please open an .ai file and click 'Re-Scan'.";
      healthBar.value = 0;
      cardFail.value.text = "0";
      cardWarn.value.text = "0";
      cardPass.value.text = "0";
      cardFix.value.text  = "0";
      setFgColor(cardFail.value, THEME.textMuted);
      setBgColor(cardFail.panel, THEME.cardBg);
      setFgColor(cardWarn.value, THEME.textMuted);
      setBgColor(cardWarn.panel, THEME.cardBg);
      setFgColor(cardPass.value, THEME.textMuted);
      setBgColor(cardPass.panel, THEME.cardBg);
      setFgColor(cardFix.value, THEME.textMuted);
      setBgColor(cardFix.panel, THEME.cardBg);
      issueList.removeAll();
      detailBox.text = "No open document detected. Open a Minted artwork file in Adobe Illustrator and click 'Re-Scan'.";
      return;
    }

    // Update header subtitle in case the user switched active .ai tabs while the palette stayed open
    try {
      var subSizeInfo = checkDocumentFileSize(doc);
      var subSizeStr = (subSizeInfo.status === "ok" || subSizeInfo.status === "exceeds")
        ? ("   |   Size: " + subSizeInfo.mb.toFixed(1) + " MB")
        : "";
      docSubtitle.text =
        "Document: " + doc.name +
        "   |   Color Space: " + (doc.documentColorSpace === DocumentColorSpace.CMYK ? "CMYK" : "RGB") +
        "   |   Artboards: " + doc.artboards.length +
        subSizeStr;
    } catch (e) {}

    var mode = getSelectedProductMode();
    currentAudit = runChecklistAudit(mode);

    var totalFixable =
      (currentAudit.fixableEmptyBoxes || 0) +
      currentAudit.fixableDoubleSpaces +
      currentAudit.fixablePrimeMarks +
      currentAudit.fixableScriptTracking +
      currentAudit.fixableScriptStrokeJoins +
      currentAudit.fixableWhiteStrokes +
      currentAudit.fixableLetterpressSetup;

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
      ? 'Hide Guides'
      : 'Safety Guides';
  }

  // Register Illustrator DOM actions on $.global so BridgeTalk callbacks from the modeless
  // palette execute inside an active Illustrator script transaction while keeping the window open!
  $.global.__MintedPreflightActions = {
    rescan: function () {
      refreshAuditDisplay();
    },
    zoomToSelectedRow: function (rowIndex) {
      var entry = displayedEntries[rowIndex];
      if (entry && entry.item) {
        selectAndZoomToItem(entry.item, entry.targetText);
        var hlMsg = entry.targetText ? (' (Highlighted "' + truncateStr(entry.targetText, 25) + '")') : '';
        detailBox.text =
          ICON_PASS + ' Selected & zoomed to item on ' + entry.location + hlMsg + ': ' + entry.message +
          "\r\n(Edit the object on the artboard, then click 'Re-Scan' or 'Check Spelling...' to verify!)";
      }
    },
    toggleGuides: function () {
      var created = toggleSafetyGuidesLayer();
      safetyGuidesBtn.text = created
        ? 'Hide Guides'
        : 'Safety Guides';
      detailBox.text = created
        ? ICON_PASS + ' Added non-printing layer "' + SAFETY_GUIDE_LAYER_NAME + '" with 0.225" safety guides on all artboards.'
        : ICON_PASS + ' Removed "' + SAFETY_GUIDE_LAYER_NAME + '" safety guides layer.';
    },
    checkSpelling: function () {
      if (!syncActiveDocument()) {
        alert("Minted Preflight:\nPlease open an Illustrator (.ai) document first.");
        return;
      }
      try {
        detailBox.text =
          ICON_PASS + " Launched Illustrator native Check Spelling.\r\n" +
          "Review and correct misspelled words in Illustrator's dialog, then click 'Re-Scan' to update your preflight score.";
        app.executeMenuCommand("Check Spelling");
      } catch (e) {
        alert("Could not open Illustrator Check Spelling:\n" + e.message);
      }
    },
    autoFix: function () {
      if (!syncActiveDocument()) {
        alert("Minted Preflight:\nPlease open an Illustrator (.ai) document first.");
        return;
      }
      var fixed = autoFixTextAndTypography(getSelectedProductMode());
      refreshAuditDisplay();
      detailBox.text =
        ICON_PASS + " Auto-Fix Complete (Mixed Fonts & Colors Preserved):\r\n" +
        "• Empty Textboxes Removed: " + (fixed.emptyBoxes || 0) + "\r\n" +
        "• Spaces Cleaned: " + fixed.spaces + "\r\n" +
        "• Straight Quotes/Primes Fixed: " + fixed.primes + "\r\n" +
        "• Script Tracking Reset to 0: " + fixed.tracking + "\r\n" +
        "• White Text >=0.1pt Stroke: " + fixed.whiteStrokes + "\r\n" +
        "• CFT Script Round Joins: " + fixed.joins + "\r\n" +
        "• LP Overprint & Layer Setup: " + (fixed.lpSetup || 0);
    },
    selectAllFlagged: function () {
      if (!currentAudit || currentAudit.offendingItems.length === 0) return;
      syncActiveDocument();
      try {
        doc.selection = null;
        for (var i = 0; i < currentAudit.offendingItems.length; i++) {
          try {
            currentAudit.offendingItems[i].selected = true;
          } catch (e) {}
        }
        app.redraw();
        detailBox.text = ICON_PASS + " Selected all " + currentAudit.offendingItems.length + " flagged item(s) on the active document.";
      } catch (e) {
        alert("Could not select flagged items: " + e.message);
      }
    },
    saveCS6: function () {
      try {
        if (!syncActiveDocument()) {
          alert("Minted Preflight:\nPlease open an Illustrator (.ai) document first.");
          return;
        }

        // Run fresh audit to ensure up-to-date fail and warning counts
        var mode = getSelectedProductMode();
        currentAudit = runChecklistAudit(mode);

        if (currentAudit.failCount > 0 || currentAudit.warnCount > 0) {
          var confirmed = showPreflightDisregardDialog(currentAudit);
          if (!confirmed) {
            detailBox.text = ICON_WARN + " Save to CS6 cancelled by user. Resolve flagged issues or check items in the Disregard Checklist.";
            return;
          }
        }

        var savedPath = saveDownToCS6();
        if (savedPath) {
          refreshAuditDisplay();
          safetyGuidesBtn.text = 'Safety Guides';
          detailBox.text = ICON_PASS + " Saved down to Illustrator CS6 in file directory:\r\n" + savedPath;
          readinessBadge.text = ICON_PASS + " SAVED AS CS6 (.AI)";
          setFgColor(readinessBadge, THEME.passFg);
        }
      } catch (e) {
        alert("Error saving as CS6:\n" + e.message);
      }
    },
    qcNote: function () {
      if (!currentAudit) {
        // Run a fresh scan if no audit exists yet
        if (!syncActiveDocument()) {
          alert("Minted Preflight:\nPlease open an Illustrator (.ai) document first.");
          return;
        }
        currentAudit = runChecklistAudit(getSelectedProductMode());
      }
      showQcPreflightNoteDialog(currentAudit);
    },
    openLetterpressSetup: function () {
      try {
        var lpScriptFile = new File(SCRIPT_DIR + "/minted_letterpress_setup_automation.jsx");
        if (!lpScriptFile.exists) {
          lpScriptFile = File.openDialog("Locate minted_letterpress_setup_automation.jsx", "*.jsx");
        }
        if (lpScriptFile && lpScriptFile.exists) {
          $.evalFile(lpScriptFile);
          modeDropdown.selection = 2; // Switch Product Mode to Standard Letterpress
          refreshAuditDisplay();
        }
      } catch (e) {
        alert("Error running Letterpress Setup Wizard:\n" + e.message);
      }
    }
  };

  function runPaletteAction(actionName, arg) {
    syncActiveDocument();
    if (doc) {
      try { doc.activate(); } catch (eAct) {}
    }

    if (typeof BridgeTalk !== "undefined") {
      try {
        var bt = new BridgeTalk();
        bt.target = "illustrator";
        var argStr = (typeof arg === "number") ? String(arg) : "undefined";
        bt.body =
          "(function() {" +
          "  try {" +
          "    if (app.documents && app.documents.length > 0) {" +
          "      try { app.activeDocument; } catch(e) { try { app.documents[0].activate(); } catch(e2) {} }" +
          "    }" +
          "    if ($.global.__MintedPreflightActions && $.global.__MintedPreflightActions." + actionName + ") {" +
          "      $.global.__MintedPreflightActions." + actionName + "(" + argStr + ");" +
          "    }" +
          "  } catch(e) {" +
          "    alert('Preflight Action Error (" + actionName + "):\\n' + e.message + (e.line ? (' (line ' + e.line + ')') : ''));" +
          "  }" +
          "})();";
        bt.onError = function (err) {
          runDirectPaletteAction(actionName, arg);
        };
        bt.send();
        return;
      } catch (eBt) {}
    }

    runDirectPaletteAction(actionName, arg);
  }

  function runDirectPaletteAction(actionName, arg) {
    if ($.global.__MintedPreflightActions && $.global.__MintedPreflightActions[actionName]) {
      try {
        syncActiveDocument();
        if (doc) {
          try { doc.activate(); } catch (eAct) {}
        }
        $.global.__MintedPreflightActions[actionName](arg);
      } catch (e) {
        alert("Preflight Action Error (" + actionName + "):\n" + e.message + (e.line ? (" (line " + e.line + ")") : ""));
      }
    }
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
    var idx = issueList.selection.index;
    var entry = displayedEntries[idx];
    if (entry && entry.item) {
      runPaletteAction("zoomToSelectedRow", idx);
    }
  };

  zoomSelectedBtn.onClick = function () {
    if (!issueList.selection) return;
    var idx = issueList.selection.index;
    var entry = displayedEntries[idx];
    if (entry && entry.item) {
      runPaletteAction("zoomToSelectedRow", idx);
    }
  };

  modeDropdown.onChange = function () {
    runPaletteAction("rescan");
  };
  showPassedChk.onClick = function () {
    runPaletteAction("rescan");
  };
  rescanBtn.onClick = function () {
    runPaletteAction("rescan");
  };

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
      title: "19. Letterpress & Digital Items In Order (Pantone Bridge)",
      body: "Please note that your letterpress item(s) will be printed using Pantone spot ink, while your coordinating non-letterpress item(s) will be digitally printed using the closest CMYK Pantone Bridge equivalent. Because different printing processes and inks are used, slight color variations may occur between your letterpress and digitally printed pieces."
    },
    {
      title: "20. 1-Color Blind Deboss Letterpress Note (No Ink)",
      body: "Please note that your card is set up with Blind Deboss, which presses your design into the paper without using ink. If you intended for your card to be printed with Pantone ink instead, please request a change and let me know which color from our Wedding Letterpress swatch library you would like to use."
    },
    {
      title: "21. [REFERENCE] Letterpress Layer Setup & Exceptions",
      body: "=== LAYER NAMING & 3 EXCEPTIONS (doc/letterpress_file_setup_layers.md) ===\r\n\u2022 Separate layer for each Pantone spot color (max 3 colors per card).\r\n\u2022 Name each layer with its Pantone code, NO spaces, ending in 'U' (e.g. 7764U, 2178U, 2041U).\r\n\u2022 3 NON-STANDARD EXCEPTION NAMES (memorize these!):\r\n   1) Neutral Black ('Soft Black' on site) -> NeutralBlackU\r\n   2) Warm Gray ('Graphite' on site)       -> WarmGray11U\r\n   3) Blind Deboss (NO 'U' in layer name!) -> BlindDeboss\r\n\u2022 Die-Cut Shape Layer: If ordered with a shape, the shape layer must be at the VERY TOP above Pantone layers.\r\n\r\n=== LAYER STRUCTURE ('compound' + 'editable') ===\r\n\u2022 Delete background layer & white background rectangles; move guides to bottom of one color layer.\r\n\u2022 Group live text + design elements and name it 'editable'; duplicate in exact same position; LOCK & HIDE original 'editable' group.\r\n\u2022 In new group: Outline text -> Object > Expand (Stroke & Fill, repeat until no stroke remains) -> Make Compound Path named 'compound' (unlocked & visible, NO stroke).\r\n\u2022 Enable Overprint Fill & Overprint Stroke on each color layer."
    },
    {
      title: "22. [REFERENCE] Letterpress Details, Strokes & Overprint",
      body: "=== LINE THICKNESS & TYPE (doc/letterpress_file_setup_details.md) ===\r\n\u2022 Line Thickness: All lines must be >= 0.75 pt (thin lines wash off plates).\r\n\u2022 Font Size: Never use text smaller than Minted minimums (strict must for Letterpress).\r\n\u2022 Font Strokes: Add >= 0.1 pt stroke to most regular fonts; thicker stroke on thin/script fonts.\r\n\u2022 Common Font Minimum Strokes:\r\n   - Engravers MT:   0.1 pt stroke\r\n   - Mrs. Eaves:     0.2 pt stroke\r\n   - Burgues Script: 0.3 pt stroke\r\n\u2022 Knockout Type: Must be 2+ points larger than Minted minimum font size + add stroke.\r\n\r\n=== OVERPRINTING, TRAPPING & BLIND DEBOSS ===\r\n\u2022 Dark colors should be at the top of the layers, light colors at the bottom.\r\n\u2022 Check Overprint Fill & Overprint Stroke in Window > Attributes to avoid plate knockouts & registration gaps.\r\n\u2022 Trapping: When adjacent colors should NOT overlap, build in space so shifting doesn't cause overlap.\r\n\u2022 Overlapping Blind Deboss: All new vector/compound objects need Overprint Fill; text with stroke needs Overprint Fill & Overprint Stroke. In Acrobat Output Preview, uncheck all colors except Blind Deboss to verify zero knockouts."
    },
    {
      title: "23. [REFERENCE] Letterpress Color Management & Pantone Bridge",
      body: "=== SPOT COLORS & INK COVERAGE (doc/wedding_letterpress_color_management.md) ===\r\n\u2022 Max 3 spot colors per card from the 59-color Minted Wedding Letterpress Solid Uncoated ('U') library.\r\n\u2022 MBO converts colors to CMYK -- ALWAYS re-apply the Pantone Spot swatch using Recolor Artwork.\r\n\u2022 NEVER use screens, tints (< 100%), or opacities (< 100%) of spot colors.\r\n\u2022 Heavy Ink Coverage (> 1/2 inch / 0.5\"): Avoid when possible, especially on the same color layer as thin lines or type.\r\n\r\n=== PANTONE BRIDGE ('UP') & ASSOCIATED ORDERS ===\r\n\u2022 Wedding Letterpress cards use Solid Uncoated Spot swatches ('U', e.g. Matte Silver 877 U -> layer '877U').\r\n\u2022 Non-Letterpress matching digital cards in the same/associated order use CMYK Bridge swatches ('UP', e.g. Matte Silver 877 UP).\r\n\u2022 Color Mode: Full Letterpress items can be RGB or CMYK; digital Bridge items MUST be CMYK.\r\n\u2022 Always check for associated orders and include the 'Letterpress & Digital Items In Order' QC note when mixing Letterpress and CMYK Bridge items."
    },
    {
      title: "24. [REFERENCE] Product Limitations Summary",
      body: "=== APPLIES TO ALL CARDS ===\r\n\u2022 Cannot change card format/size or card shape\r\n\u2022 Cannot use design from a different community artist\r\n\u2022 Cannot add/remove backer printing without price adjustment (except Thank You cards)\r\n\u2022 No back-of-card printing on ANY Letterpress card\r\n\u2022 Foil color can only be changed on Round 1 (reach out to TL/SME if requested post-proof)\r\n\u2022 Cannot create QR code for non-Minted website\r\n\r\n=== LOGO & DISNEY & PYOD ===\r\n\u2022 Cannot remove or edit Minted logo on standard or All-In-One cards (Black/White only)\r\n\u2022 Disney: Never edit/move/resize/recolor Disney artwork; Disney logo color can only change for visibility\r\n\u2022 PYOD: No edits beyond exposure/saturation/tint; no conversion to CFT/Letterpress; remove artist name from Minted logo (except Wedding/Sub-Wedding)\r\n\r\n=== FOIL / AIO / POSTCARDS ===\r\n\u2022 Standard Foil Pressed: Cannot edit/remove/move/add foil elements, no foil on BOC, no multiple foil colors\r\n\u2022 All-In-One (AIO): Portrait only, available in Foil-Press (NOT CFT or Letterpress), RCP textbox cannot be moved or styled"
    },
    {
      title: "25. [REFERENCE] Proofing & Punctuation Guide",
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

    // Font Minimums Instant Lookup Panel inside Reference Dialog
    var fontPanel = refDlg.add("panel", undefined, "Minted Font Minimums Lookup (4,091 Fonts)");
    fontPanel.orientation = "column";
    fontPanel.alignChildren = ["fill", "top"];
    fontPanel.margins = [12, 12, 12, 10];
    fontPanel.spacing = 6;

    var fontSearchRow = fontPanel.add("group");
    fontSearchRow.orientation = "row";
    fontSearchRow.alignChildren = ["left", "center"];
    fontSearchRow.spacing = 8;
    fontSearchRow.add("statictext", undefined, "Search Font Name:");
    var fontSearchInput = fontSearchRow.add("edittext", [0, 0, 260, 24], "");
    fontSearchRow.add("statictext", undefined, "(Envelope min = Stationery min + 2pt | CFT min = Stationery min + 1pt)");

    var fontResultBox = fontPanel.add("edittext", [0, 0, 660, 110], "", {
      multiline: true,
      readonly: true,
      scrolling: true
    });

    function updateFontSearch() {
      var q = trimStr(fontSearchInput.text).toLowerCase();
      var idx = buildMintedFontIndex();
      var lines = [];
      if (q.length === 0) {
        lines.push("Type any font name above (e.g., Abramo, Caslon, Belluccia, Brandon) to check its Minted Minimum Size, Minimum Stroke Weight, Style Category, Special Chars, and Envelope Eligibility.");
      } else {
        var matches = 0;
        for (var i = 0; i < idx.allList.length; i++) {
          var f = idx.allList[i];
          if (f.name.toLowerCase().indexOf(q) !== -1) {
            matches++;
            if (matches <= 35) {
              var szStr = f.minSize > 0 ? (f.minSize + "pt (CFT: " + (f.minSize + 1) + "pt / Env: " + (f.minSize + 2) + "pt)") : "N/A (Ornament/Swash)";
              var stStr = f.minStroke > 0 ? (f.minStroke + "pt") : "None";
              lines.push(
                "\u2022 " + f.name +
                "  |  Min Size: " + szStr +
                "  |  Min Stroke: " + stStr +
                "  |  Style: " + f.style +
                "  |  Special Chars: " + (f.specialOk ? "Yes" : "NO") +
                "  |  Envelopes: " + (f.envOk ? "Yes" : "NO")
              );
            }
          }
        }
        if (matches === 0) {
          lines.push('No Minted font matching "' + fontSearchInput.text + '" found in the 4,091-font database.');
        } else if (matches > 35) {
          lines.push("...and " + (matches - 35) + " more matching fonts (refine your search).");
        }
      }
      fontResultBox.text = lines.join("\r\n");
    }

    fontSearchInput.onChanging = updateFontSearch;
    updateFontSearch();

    var refFooter = refDlg.add("group");
    refFooter.orientation = "row";
    refFooter.alignment = ["right", "center"];
    refFooter.add("statictext", undefined, "Tip: Press Ctrl+A then Ctrl+C in the text box above to copy.");
    refFooter.add("button", undefined, "Close", { name: "ok" });

    refDlg.center();
    refDlg.show();
  };

  safetyGuidesBtn.onClick = function () {
    runPaletteAction("toggleGuides");
  };

  spellCheckBtn.onClick = function () {
    runPaletteAction("checkSpelling");
  };

  autoFixBtn.onClick = function () {
    runPaletteAction("autoFix");
  };

  selectAllFlaggedBtn.onClick = function () {
    runPaletteAction("selectAllFlagged");
  };

  lpSetupBtn.onClick = function () {
    runPaletteAction("openLetterpressSetup");
  };

  qcNoteBtn.onClick = function () {
    // Show the QC Note generator directly — no BridgeTalk needed (read-only dialog)
    if (!currentAudit) {
      if (!syncActiveDocument()) {
        alert("Minted Preflight:\nPlease open an Illustrator (.ai) document first.");
        return;
      }
      currentAudit = runChecklistAudit(getSelectedProductMode());
      refreshAuditDisplay();
    }
    showQcPreflightNoteDialog(currentAudit);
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
    runPaletteAction("saveCS6");
  };

  function updateIssueListColumns() {
    try {
      if (issueList && issueList.size && issueList.size[0] > 100) {
        var totalW = issueList.size[0] - 30;
        var w0 = 80;
        var w1 = 125;
        var w3 = 115;
        var w2 = Math.max(200, totalW - (w0 + w1 + w3));
        issueList.columnWidths = [w0, w1, w2, w3];
      }
    } catch (e) {}
  }

  dlg.minimumSize = [820, 540];
  dlg.onResizing = dlg.onResize = function () {
    this.layout.resize();
    updateIssueListColumns();
  };

  refreshAuditDisplay();
  dlg.center();
  dlg.show();
  updateIssueListColumns();
})();
