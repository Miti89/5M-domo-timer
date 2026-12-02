/**
 * CASPER™ V1 — NO.7 GEOMETRY Caliber SVG Engine (geometry-watch-engine.js)
 * Forensic Tribute to Bauhaus Gangreserve (Power Reserve):
 *   - Slim parallel-walled mirror-polished 316L Bauhaus straight lugs
 *   - Double-stepped mirror-polished stainless steel bezel with high-contrast chrome reflections
 *   - Finely fluted 3 o'clock cylindrical steel crown (0단 잠금 · 1단 ±1분 · 2단 ±5분)
 *   - Warm galvanized silver-white matte dial with soft outer rehaut depth & fine grain
 *   - Custom razor-slim condensed Bauhaus vector numerals (12, 2, 4, 8, 10) radially oriented
 *     alternating with long hairline black baton indices (1, 3, 5, 7, 9, 11)
 *   - Iconic 1 o'clock recessed circular Gangreserve (Power Reserve) aperture with live
 *     crimson-red crescent arc tracking study timer reserve (and classic crescent in Desk Clock)
 *   - Asymmetric 9:30 wide-tracked Bauhaus brand signature ("CASPER / V1 · NO.7")
 *     + micro curved 6 o'clock perimeter legend ("NO.7 GEOMETRY")
 *   - Sunken concentric-lathe 6 o'clock small-seconds subdial with 12 hairline ticks
 *   - Tapered thermally flame-blued cobalt steel hands with prominent circular blued center hub
 */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const XLINK_NS = 'http://www.w3.org/1999/xlink';
  const CX = 150;
  const CY = 150;

  // 1 o'clock recessed Gangreserve (Power Reserve) aperture geometry (forensic Bauhaus proportion)
  const PRX = 166.5;
  const PRY = 108.2;
  const PR_R = 14.5;

  // 6 o'clock sunken Small Seconds subdial geometry (forensic Bauhaus proportion)
  const SSX = 150.0;
  const SSY = 201.5;
  const SS_R = 28.4;

  function createSvgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        el.setAttribute(k, String(attrs[k]));
      });
    }
    return el;
  }

  function polar(cx, cy, r, deg) {
    const rad = (deg - 90) * (Math.PI / 180);
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function describeArc(cx, cy, r, startDeg, endDeg, ccw) {
    const span = Math.min(359.5, Math.abs(endDeg - startDeg));
    const end = startDeg + (endDeg >= startDeg ? span : -span);
    const s = polar(cx, cy, r, startDeg);
    const e = polar(cx, cy, r, end);
    const largeArc = span > 180 ? 1 : 0;
    const sweep = ccw ? 0 : (endDeg >= startDeg ? 1 : 0);
    return 'M ' + s.x.toFixed(2) + ' ' + s.y.toFixed(2) +
      ' A ' + r.toFixed(2) + ' ' + r.toFixed(2) + ' 0 ' + largeArc + ' ' + sweep + ' ' +
      e.x.toFixed(2) + ' ' + e.y.toFixed(2);
  }

  function describeAnnularSector(cx, cy, rIn, rOut, startDeg, endDeg) {
    const span = Math.max(0, Math.min(359.2, endDeg - startDeg));
    if (span < 0.5) return '';
    const p1 = polar(cx, cy, rOut, startDeg);
    const p2 = polar(cx, cy, rOut, startDeg + span);
    const p3 = polar(cx, cy, rIn, startDeg + span);
    const p4 = polar(cx, cy, rIn, startDeg);
    const largeArc = span > 180 ? 1 : 0;
    return 'M ' + p1.x.toFixed(2) + ' ' + p1.y.toFixed(2) +
      ' A ' + rOut.toFixed(2) + ' ' + rOut.toFixed(2) + ' 0 ' + largeArc + ' 1 ' + p2.x.toFixed(2) + ' ' + p2.y.toFixed(2) +
      ' L ' + p3.x.toFixed(2) + ' ' + p3.y.toFixed(2) +
      ' A ' + rIn.toFixed(2) + ' ' + rIn.toFixed(2) + ' 0 ' + largeArc + ' 0 ' + p4.x.toFixed(2) + ' ' + p4.y.toFixed(2) +
      ' Z';
  }

  /**
   * Appends authentic ultra-condensed geometric Bauhaus Bauhaus vector numerals
   * (12, 2, 4, 8, 10) rotated radially outward from center to match reference macro.
   */
  function appendBauhausNumeral(parent, numStr, cx, cy, rotDeg) {
    const g = createSvgEl('g', {
      transform: 'translate(' + cx.toFixed(2) + ', ' + cy.toFixed(2) + ') rotate(' + rotDeg + ')',
      class: 'geo-bauhaus-glyph'
    });

    const strokeAttrs = {
      fill: 'none',
      stroke: '#13171D',
      'stroke-width': '1.68',
      'stroke-linecap': 'butt',
      'stroke-linejoin': 'miter',
      class: 'geo-bauhaus-stroke'
    };

    function addPath(d, tx) {
      const attrs = Object.assign({}, strokeAttrs, { d: d });
      if (tx) attrs.transform = tx;
      g.appendChild(createSvgEl('path', attrs));
    }

    if (numStr === '12') {
      // Narrow tall Bauhaus Bauhaus "1" (crisp top-left serif bracket, clean vertical stem)
      addPath('M -7.0,-10.2 L -4.5,-11.9 L -4.5,12.0');
      // Signature Bauhaus "2" with high narrow arch, diagonal stem, flat base & TALL UPWARD RIGHT SERIF!
      addPath('M -0.6,-6.8 C -0.6,-12.5 6.3,-12.5 6.3,-6.7 C 6.3,-2.9 3.6,-0.2 -0.6,11.3 L 6.6,11.3 L 6.6,6.1');
    } else if (numStr === '2') {
      // Signature Bauhaus "2" with tall upward right-end serif
      addPath('M -4.2,-7.0 C -4.2,-12.7 3.9,-12.7 3.9,-6.8 C 3.9,-2.9 1.4,-0.2 -4.3,11.4 L 4.4,11.4 L 4.4,6.1');
    } else if (numStr === '4') {
      // Authentic Bauhaus Bauhaus "4" (sharp tall apex, horizontal crossbar with subtle right serif)
      addPath('M 2.2,12.0 L 2.2,-11.4 L -5.4,5.0 L 5.4,5.0');
      addPath('M 5.4,5.0 L 5.4,3.2');
    } else if (numStr === '8') {
      // Pure geometric stacked Bauhaus Bauhaus double-oval "8" (smaller upper loop, fuller lower loop)
      g.appendChild(createSvgEl('ellipse', Object.assign({}, strokeAttrs, {
        cx: '0', cy: '-6.4', rx: '3.55', ry: '5.35'
      })));
      g.appendChild(createSvgEl('ellipse', Object.assign({}, strokeAttrs, {
        cx: '0', cy: '5.4', rx: '4.35', ry: '6.45'
      })));
    } else if (numStr === '10') {
      // Condensed Bauhaus "1" with crisp top-left serif spur + tall narrow stadium "0"
      addPath('M -7.3,-10.2 L -4.8,-11.9 L -4.8,12.0');
      addPath('M -0.4,-7.1 A 3.85,4.9 0 0,1 7.3,-7.1 L 7.3,7.1 A 3.85,4.9 0 0,1 -0.4,7.1 Z');
    }

    parent.appendChild(g);
  }

  function buildBauhausCrown() {
    const crownEl = createSvgEl('g', {
      id: 'no5CrownControl',
      class: 'crown-control',
      transform: 'rotate(0 150 150)',
      filter: 'url(#geoSoftShadow)'
    });
    crownEl.appendChild(createSvgEl('rect', {
      class: 'crown-hit', x: '274', y: '118', width: '44', height: '64', rx: '6', fill: 'transparent'
    }));
    crownEl.appendChild(createSvgEl('rect', {
      id: 'no5CrownStem',
      x: '277', y: '146.2', width: '16', height: '7.6',
      fill: 'url(#geoCrownNeck)', stroke: '#2A3039', 'stroke-width': '0.75'
    }));

    const crownSlideEl = createSvgEl('g', { id: 'no5CrownSlide', class: 'crown-slide' });
    // Stepped slim neck collar emerging from 3h case flank
    crownSlideEl.appendChild(createSvgEl('rect', {
      x: '278.5', y: '140.0', width: '3.2', height: '20',
      fill: 'url(#geoCrownNeck)', stroke: '#353D48', 'stroke-width': '0.65'
    }));
    // Prominent finely fluted cylindrical Bauhaus crown body (measured height 36.8, protrusion ~17.4)
    crownSlideEl.appendChild(createSvgEl('rect', {
      x: '280.8', y: '131.6', width: '16.6', height: '36.8', rx: '2.4',
      class: 'crown-body', fill: 'url(#geoCrownCyl)', stroke: '#343C48', 'stroke-width': '1.0'
    }));

    const crownKnurlsEl = createSvgEl('g', { id: 'no5CrownKnurls', 'clip-path': 'url(#geoCrownClip)' });
    for (let y = 133.2; y <= 167.2; y += 2.65) {
      crownKnurlsEl.appendChild(createSvgEl('line', {
        x1: '281.6', y1: y.toFixed(2), x2: '295.8', y2: y.toFixed(2),
        stroke: 'rgba(22, 27, 36, 0.56)', 'stroke-width': '1.05'
      }));
      crownKnurlsEl.appendChild(createSvgEl('line', {
        x1: '281.6', y1: (y + 1.05).toFixed(2), x2: '295.8', y2: (y + 1.05).toFixed(2),
        stroke: 'rgba(255, 255, 255, 0.86)', 'stroke-width': '0.72'
      }));
    }
    crownSlideEl.appendChild(crownKnurlsEl);
    // Subtle vertical polished bevel along right cap rim
    crownSlideEl.appendChild(createSvgEl('line', {
      x1: '295.6', y1: '132.8', x2: '295.6', y2: '167.2',
      stroke: 'rgba(255,255,255,0.84)', 'stroke-width': '0.9'
    }));
    crownEl.appendChild(crownSlideEl);
    return { crownEl: crownEl, crownSlideEl: crownSlideEl, crownKnurlsEl: crownKnurlsEl };
  }

  function buildGeometrySvg() {
    const svg = createSvgEl('svg', {
      viewBox: '-16 -16 332 332',
      width: '100%',
      height: '100%',
      preserveAspectRatio: 'xMidYMid meet',
      class: 'no5-svg is-geometry-caliber is-bauhaus-gangreserve',
      role: 'img',
      'aria-label': 'NO.7 GEOMETRY — CASPER 바우하우스 파워리저브 시계'
    });

    const defs = createSvgEl('defs');
    const crownBuilt = buildBauhausCrown();

    // High-contrast liquid-chrome mirror-polished 316L Bauhaus bezel sheen
    const gCase = createSvgEl('linearGradient', { id: 'geoSteelCase', x1: '12%', y1: '4%', x2: '88%', y2: '96%' });
    [
      ['0%', '#FFFFFF'],
      ['16%', '#DCE2EB'],
      ['31%', '#697280'],
      ['46%', '#FFFFFF'],
      ['63%', '#CFD6E0'],
      ['80%', '#565E6B'],
      ['93%', '#ECEFF4'],
      ['100%', '#A2ABB8']
    ].forEach(function (s) {
      gCase.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gCase);

    // Mirror-polished inner bezel step ring gradient (contrasting phase for authentic double-step rim!)
    const gBezelStep = createSvgEl('linearGradient', { id: 'geoBezelStep', x1: '84%', y1: '8%', x2: '16%', y2: '92%' });
    [
      ['0%', '#424A56'],
      ['22%', '#F6F8FB'],
      ['44%', '#8B94A2'],
      ['66%', '#FFFFFF'],
      ['85%', '#5C6472'],
      ['100%', '#E4E9F0']
    ].forEach(function (s) {
      gBezelStep.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gBezelStep);

    // Mirror-polished parallel Bauhaus lug vertical chrome sheen
    const gLugChrome = createSvgEl('linearGradient', { id: 'geoLugChrome', x1: '0%', y1: '0%', x2: '100%', y2: '0%' });
    [
      ['0%', '#474F5C'],
      ['26%', '#F8FAFC'],
      ['52%', '#FFFFFF'],
      ['76%', '#9AA3B1'],
      ['100%', '#363D48']
    ].forEach(function (s) {
      gLugChrome.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gLugChrome);

    const gCrownCyl = createSvgEl('linearGradient', { id: 'geoCrownCyl', x1: '0%', y1: '0%', x2: '0%', y2: '100%' });
    [['0%', '#3A424E'], ['18%', '#DDE3EC'], ['38%', '#FFFFFF'], ['64%', '#B4BDCB'], ['86%', '#646D7A'], ['100%', '#2C323C']].forEach(function (s) {
      gCrownCyl.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gCrownCyl);

    const gCrownNeck = createSvgEl('linearGradient', { id: 'geoCrownNeck', x1: '0%', y1: '0%', x2: '0%', y2: '100%' });
    [['0%', '#2A2F37'], ['34%', '#89929E'], ['68%', '#505864'], ['100%', '#232830']].forEach(function (s) {
      gCrownNeck.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gCrownNeck);

    // Warm galvanized silver-white plated matte dial (iconic Bauhaus ivory-silver tone!)
    const gDial = createSvgEl('radialGradient', { id: 'geoSilverDial', cx: '46%', cy: '38%', r: '72%' });
    [['0%', '#FDFCF9'], ['58%', '#F6F5F0'], ['88%', '#ECEBE5'], ['100%', '#DFDDD5']].forEach(function (s) {
      gDial.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gDial);

    const pGrain = createSvgEl('pattern', { id: 'geoSilverGrain', width: '4', height: '4', patternUnits: 'userSpaceOnUse' });
    pGrain.appendChild(createSvgEl('circle', { cx: '1', cy: '1', r: '0.42', fill: 'rgba(130,136,142,0.09)' }));
    pGrain.appendChild(createSvgEl('circle', { cx: '3', cy: '3', r: '0.38', fill: 'rgba(255,255,255,0.32)' }));
    defs.appendChild(pGrain);

    const gDialAO = createSvgEl('radialGradient', { id: 'geoDialAO', cx: '50%', cy: '50%', r: '50%' });
    [['0%', 'rgba(15,23,42,0)'], ['90%', 'rgba(15,23,42,0)'], ['96%', 'rgba(15,23,42,0.06)'], ['100%', 'rgba(15,23,42,0.22)']].forEach(function (s) {
      gDialAO.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gDialAO);

    // Recessed Gangreserve aperture dish, smooth circular bevel & deeply sunken crimson cutout gradients
    const gPRWell = createSvgEl('radialGradient', { id: 'geoPRWell', cx: '60%', cy: '62%', r: '62%' });
    [['0%', '#F7F6F1'], ['68%', '#EFEEE8'], ['92%', '#E2DFD7'], ['100%', '#CBC7BE']].forEach(function (s) {
      gPRWell.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gPRWell);

    const gPRDishShadow = createSvgEl('radialGradient', { id: 'geoPRDishShadow', cx: '66%', cy: '68%', r: '64%' });
    [['0%', 'rgba(30, 26, 20, 0)'], ['56%', 'rgba(30, 26, 20, 0)'], ['78%', 'rgba(30, 26, 20, 0.14)'], ['92%', 'rgba(26, 22, 18, 0.30)'], ['100%', 'rgba(22, 18, 14, 0.44)']].forEach(function (s) {
      gPRDishShadow.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gPRDishShadow);

    const gPRRimBevel = createSvgEl('linearGradient', { id: 'geoPRRimBevel', x1: '12%', y1: '12%', x2: '88%', y2: '88%' });
    [['0%', 'rgba(130, 126, 118, 0.36)'], ['42%', 'rgba(210, 208, 202, 0.22)'], ['72%', 'rgba(255, 255, 255, 0.92)'], ['100%', 'rgba(255, 255, 255, 1.0)']].forEach(function (s) {
      gPRRimBevel.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gPRRimBevel);

    const gPRRed = createSvgEl('linearGradient', { id: 'geoPRRed', gradientUnits: 'userSpaceOnUse', x1: '160', y1: '100', x2: '179', y2: '121' });
    [['0%', '#7D0E1F'], ['24%', '#BD1B33'], ['58%', '#DF2E48'], ['88%', '#EE425A'], ['100%', '#D82740']].forEach(function (s) {
      gPRRed.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gPRRed);

    // Sunken 6 o'clock Small Seconds dish gradient (bright clean galvanized white matching Bauhaus macro)
    const gSub = createSvgEl('radialGradient', { id: 'geoSubDial', cx: '56%', cy: '58%', r: '62%' });
    [['0%', '#FAF9F5'], ['74%', '#F3F2ED'], ['100%', '#E7E5DD']].forEach(function (s) {
      gSub.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gSub);

    // 290°C Flame-Tempered Cobalt-Cerulean Heat-Blued Steel hands (userSpaceOnUse prevents 0-width bug!)
    const gBlued = createSvgEl('linearGradient', { id: 'geoBluedHand', gradientUnits: 'userSpaceOnUse', x1: '95', y1: '45', x2: '205', y2: '215' });
    [
      ['0%', '#06264B'],
      ['30%', '#0E5598'],
      ['54%', '#1D80C9'],
      ['76%', '#0C4782'],
      ['100%', '#051E3C']
    ].forEach(function (s) {
      gBlued.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gBlued);

    // Prominent circular flame-blued steel center boss gradient
    const gBluedHub = createSvgEl('radialGradient', { id: 'geoBluedHub', cx: '36%', cy: '32%', r: '70%' });
    [['0%', '#2B94DF'], ['45%', '#0E5496'], ['82%', '#072F5B'], ['100%', '#041A36']].forEach(function (s) {
      gBluedHub.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gBluedHub);

    // AR Sapphire crystal reflection
    const gGlass = createSvgEl('linearGradient', { id: 'geoGlassAR', x1: '8%', y1: '4%', x2: '92%', y2: '96%' });
    [
      ['0%', 'rgba(255,255,255,0.18)'],
      ['15%', 'rgba(186,218,255,0.06)'],
      ['30%', 'rgba(255,255,255,0)'],
      ['50%', 'rgba(147,197,253,0.03)'],
      ['58%', 'rgba(255,255,255,0)'],
      ['100%', 'rgba(15,23,42,0.05)']
    ].forEach(function (s) {
      gGlass.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gGlass);

    // Subtle floating shadows (userSpaceOnUse prevents WebKit/iOS Safari zero-width hand disappearance!)
    const fSoft = createSvgEl('filter', {
      id: 'geoSoftShadow', filterUnits: 'userSpaceOnUse', x: '-24', y: '-24', width: '348', height: '348'
    });
    fSoft.appendChild(createSvgEl('feDropShadow', { dx: '0.9', dy: '1.8', stdDeviation: '1.6', 'flood-color': '#141B26', 'flood-opacity': '0.26' }));
    defs.appendChild(fSoft);

    const fHand = createSvgEl('filter', {
      id: 'geoHandShadow', filterUnits: 'userSpaceOnUse', x: '-24', y: '-24', width: '348', height: '348'
    });
    fHand.appendChild(createSvgEl('feDropShadow', { dx: '0.9', dy: '1.9', stdDeviation: '1.35', 'flood-color': '#0F172A', 'flood-opacity': '0.28' }));
    defs.appendChild(fHand);

    const clipDial = createSvgEl('clipPath', { id: 'geoDialClip' });
    clipDial.appendChild(createSvgEl('circle', { cx: CX, cy: CY, r: '119.2' }));
    defs.appendChild(clipDial);

    const clipPR = createSvgEl('clipPath', { id: 'geoPRClip' });
    clipPR.appendChild(createSvgEl('circle', { cx: PRX, cy: PRY, r: '13.8' }));
    defs.appendChild(clipPR);

    const clipPRCutout = createSvgEl('clipPath', { id: 'geoPRCutoutClip' });
    const powerArcClipEl = createSvgEl('path', {
      id: 'geoPowerArcClipPath',
      d: describeAnnularSector(PRX, PRY, 6.2, 13.0, 74, 176)
    });
    clipPRCutout.appendChild(powerArcClipEl);
    defs.appendChild(clipPRCutout);

    const crownClip = createSvgEl('clipPath', { id: 'geoCrownClip' });
    crownClip.appendChild(createSvgEl('rect', { x: '280.8', y: '131.6', width: '16.6', height: '36.8', rx: '2.4' }));
    defs.appendChild(crownClip);

    // Bottom 6 o'clock curved micro legend path (sits cleanly in outer gallery below 28..32 ticks, exact Bauhaus "MADE IN GERMANY" radius!)
    defs.appendChild(createSvgEl('path', {
      id: 'geoBottomSigPath',
      d: describeArc(CX, CY, 113.6, 208, 152, true)
    }));

    svg.appendChild(defs);

    // LAYER (2): 3 o'clock Finely Fluted Cylindrical Crown (pure round lugless case)
    svg.appendChild(crownBuilt.crownEl);

    const dialClickableEl = createSvgEl('g', { class: 'dial-clickable' });

    // =========================================================================
    // LAYER (3): Double-Stepped Mirror-Polished 316L Bauhaus Case & Bezel
    // =========================================================================
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '130.0', fill: 'url(#geoSteelCase)', stroke: '#2F3642', 'stroke-width': '1.35', filter: 'url(#geoSoftShadow)'
    }));
    // Outer mirror step groove & contrasting inner polished bezel ring
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '126.0', fill: 'url(#geoBezelStep)', stroke: 'rgba(30,36,46,0.48)', 'stroke-width': '0.9'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '123.8', fill: 'none', stroke: 'rgba(255,255,255,0.92)', 'stroke-width': '1.0'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '121.4', fill: 'none', stroke: 'rgba(35,42,52,0.42)', 'stroke-width': '0.85'
    }));
    // Warm Galvanized Silver-White Matte Dial (measured opening r=119.2)
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '119.2', fill: 'url(#geoSilverDial)', stroke: '#4E5766', 'stroke-width': '0.85', class: 'geo-dial-face'
    }));

    const dialInner = createSvgEl('g', { 'clip-path': 'url(#geoDialClip)' });
    dialInner.appendChild(createSvgEl('circle', { cx: CX, cy: CY, r: '119.2', fill: 'url(#geoSilverGrain)', opacity: '0.68', 'pointer-events': 'none' }));
    dialInner.appendChild(createSvgEl('circle', { cx: CX, cy: CY, r: '119.2', fill: 'url(#geoDialAO)', 'pointer-events': 'none' }));

    // =========================================================================
    // LAYER (4): Precision 60-Minute Perimeter Track (exact Bauhaus 104.4..110.4 band,
    //            leaving generous outer gallery where 6h legend sits below 29..31 ticks!)
    // =========================================================================
    for (let m = 0; m < 60; m++) {
      const deg = m * 6;
      const isFive = m % 5 === 0;
      const isBottomCenter = m === 29 || m === 30 || m === 31;
      const isBottomFlank = m === 28 || m === 32;
      const rIn = isFive ? 104.2 : 104.8;
      const rOut = isBottomCenter ? 107.6 : (isBottomFlank ? 108.8 : 110.4);
      const p1 = polar(CX, CY, rIn, deg);
      const p2 = polar(CX, CY, rOut, deg);
      dialInner.appendChild(createSvgEl('line', {
        x1: p1.x.toFixed(2), y1: p1.y.toFixed(2),
        x2: p2.x.toFixed(2), y2: p2.y.toFixed(2),
        stroke: isFive ? '#11151C' : '#1E242D',
        'stroke-width': isFive ? '1.62' : '0.85',
        'stroke-linecap': 'butt',
        class: 'geo-tick'
      }));
    }

    // Bottom curved micro legend along 6 o'clock rim (Bauhaus "MADE IN GERMANY" position & style)
    const tBotSig = createSvgEl('text', { class: 'geo-bottom-sig' });
    const tBotPath = createSvgEl('textPath', { href: '#geoBottomSigPath', startOffset: '50%', 'text-anchor': 'middle' });
    tBotPath.setAttributeNS(XLINK_NS, 'xlink:href', '#geoBottomSigPath');
    tBotPath.textContent = 'NO.7 GEOMETRY';
    tBotSig.appendChild(tBotPath);
    dialInner.appendChild(tBotSig);

    // =========================================================================
    // LAYER (5): Radially-Oriented Bauhaus Bauhaus Vector Numerals (12, 2, 4, 8, 10)
    //            Upper half faces outward (10:-60°, 12:0°, 2:+60°);
    //            Lower half faces inward right-side-up (4:-60°, 8:+60°) — exact Bauhaus!
    // =========================================================================
    const numeralHours = { 12: '12', 2: '2', 4: '4', 8: '8', 10: '10' };
    const numeralRot = { 12: 0, 2: 60, 4: -60, 8: 60, 10: -60 };
    for (let h = 1; h <= 12; h++) {
      if (h === 6) continue;
      const deg = (h % 12) * 30;
      if (numeralHours[h]) {
        const pt = polar(CX, CY, 86.4, deg);
        appendBauhausNumeral(dialInner, numeralHours[h], pt.x, pt.y, numeralRot[h]);
      } else {
        const p1 = polar(CX, CY, 73.5, deg);
        const p2 = polar(CX, CY, 100.2, deg);
        dialInner.appendChild(createSvgEl('line', {
          x1: p1.x.toFixed(2), y1: p1.y.toFixed(2),
          x2: p2.x.toFixed(2), y2: p2.y.toFixed(2),
          stroke: '#12161D', 'stroke-width': '1.65', 'stroke-linecap': 'butt',
          class: 'geo-baton-idx'
        }));
      }
    }

    // =========================================================================
    // LAYER (6): Iconic 1 o'clock Deeply Milled Circular Gangreserve Aperture
    //            with Genuine 3D Sunken Crimson-Red Cutout Window (Bauhaus Macro)
    // =========================================================================
    const prG = createSvgEl('g', { id: 'geoGangreserve', class: 'geo-gangreserve' });
    // Soft chamfered outer dial halo & sunken white dish
    prG.appendChild(createSvgEl('circle', {
      cx: PRX, cy: PRY, r: PR_R,
      fill: 'url(#geoPRWell)', stroke: 'url(#geoPRRimBevel)', 'stroke-width': '1.6',
      class: 'geo-pr-well'
    }));
    const prClipG = createSvgEl('g', { 'clip-path': 'url(#geoPRClip)' });
    // Deep recessed top-left cylindrical wall shadow inside white aperture dish
    prClipG.appendChild(createSvgEl('circle', {
      cx: PRX, cy: PRY, r: '13.8',
      fill: 'url(#geoPRDishShadow)',
      'pointer-events': 'none'
    }));
    // Genuine 3D sunken crimson-red cutout window (clipped so inner cast shadows hug the cutout walls!)
    const initArcD = describeAnnularSector(PRX, PRY, 6.2, 13.0, 74, 176);
    const prCutoutG = createSvgEl('g', { 'clip-path': 'url(#geoPRCutoutClip)' });
    const powerArcEl = createSvgEl('path', {
      id: 'geoPowerArc',
      class: 'geo-pr-arc',
      d: initArcD,
      fill: 'url(#geoPRRed)'
    });
    prCutoutG.appendChild(powerArcEl);
    // Layered pure-vector top-left cast shadows from the upper white dial cutout lip onto the recessed red disc
    const powerArcShadow1El = createSvgEl('path', {
      d: initArcD,
      transform: 'translate(1.1, 1.35)',
      fill: 'none',
      stroke: 'rgba(62, 6, 16, 0.34)',
      'stroke-width': '2.6',
      'stroke-linejoin': 'round'
    });
    const powerArcShadow2El = createSvgEl('path', {
      d: initArcD,
      transform: 'translate(0.55, 0.7)',
      fill: 'none',
      stroke: 'rgba(48, 4, 12, 0.48)',
      'stroke-width': '1.35',
      'stroke-linejoin': 'round'
    });
    prCutoutG.appendChild(powerArcShadow1El);
    prCutoutG.appendChild(powerArcShadow2El);
    prClipG.appendChild(prCutoutG);
    // Subtle crisp bright bevel along cutout rim so the white plate visibly sits ABOVE the sunken red disc
    const powerArcRimEl = createSvgEl('path', {
      d: initArcD,
      fill: 'none',
      stroke: 'rgba(255, 255, 255, 0.45)',
      'stroke-width': '0.45',
      'stroke-linejoin': 'round'
    });
    prClipG.appendChild(powerArcRimEl);
    prG.appendChild(prClipG);
    dialInner.appendChild(prG);

    // =========================================================================
    // LAYER (7): Asymmetric 9:30 Wide-Tracked Bauhaus Signature (Bauhaus / GLASHÜTTE Position)
    // =========================================================================
    const tBrand = createSvgEl('text', { x: '103.0', y: '133.6', 'text-anchor': 'middle', class: 'geo-brand-txt' });
    tBrand.textContent = 'CASPER';
    dialInner.appendChild(tBrand);

    const tSub = createSvgEl('text', { x: '103.0', y: '141.0', 'text-anchor': 'middle', class: 'geo-sub-txt' });
    tSub.textContent = 'SEOUL';
    dialInner.appendChild(tSub);

    // =========================================================================
    // LAYER (8): Sunken Concentric-Lathe 6 o'clock Small Seconds Subdial
    // =========================================================================
    const subG = createSvgEl('g', { class: 'geo-subdial' });
    subG.appendChild(createSvgEl('circle', {
      cx: SSX, cy: SSY, r: SS_R,
      fill: 'url(#geoSubDial)', stroke: 'url(#geoPRRimBevel)', 'stroke-width': '1.05',
      class: 'geo-subdial-well'
    }));
    subG.appendChild(createSvgEl('circle', {
      cx: SSX, cy: SSY, r: SS_R - 0.5,
      fill: 'url(#geoPRDishShadow)',
      opacity: '0.26',
      'pointer-events': 'none'
    }));
    // Ultra-delicate concentric lathe rings inside sunken subdial
    for (let r = 6.5; r <= 23.5; r += 2.2) {
      subG.appendChild(createSvgEl('circle', {
        cx: SSX, cy: SSY, r: r.toFixed(1),
        fill: 'none', stroke: 'rgba(55, 62, 72, 0.06)', 'stroke-width': '0.35'
      }));
    }
    // 12 crisp radial Bauhaus small-seconds ticks (4 bold cardinal, 8 slim intermediate)
    for (let s = 0; s < 60; s += 5) {
      const deg = s * 6;
      const isQ = s % 15 === 0;
      const p1 = polar(SSX, SSY, isQ ? 19.4 : 20.0, deg);
      const p2 = polar(SSX, SSY, isQ ? 25.0 : 24.6, deg);
      subG.appendChild(createSvgEl('line', {
        x1: p1.x.toFixed(2), y1: p1.y.toFixed(2),
        x2: p2.x.toFixed(2), y2: p2.y.toFixed(2),
        stroke: '#13171D',
        'stroke-width': isQ ? '1.42' : '0.88',
        'stroke-linecap': 'butt',
        class: 'geo-tick'
      }));
    }
    // Tapered Flame-Blued Small-Seconds Hand + Prominent Blued Hub + Polished Pinion (centered on SSY=201.5)
    const secHandEl = createSvgEl('g', { id: 'geoSecHand', filter: 'url(#geoHandShadow)' });
    secHandEl.appendChild(createSvgEl('polygon', {
      points: '149.05,210.0 149.42,181.2 150.0,179.2 150.58,181.2 150.95,210.0',
      fill: 'url(#geoBluedHand)', class: 'geo-hand-fill'
    }));
    secHandEl.appendChild(createSvgEl('circle', {
      cx: SSX, cy: SSY, r: '3.8',
      fill: 'url(#geoBluedHub)', stroke: '#062040', 'stroke-width': '0.45', class: 'geo-hand-fill'
    }));
    secHandEl.appendChild(createSvgEl('circle', {
      cx: SSX, cy: SSY, r: '1.35', fill: '#E4EAF2'
    }));
    subG.appendChild(secHandEl);
    dialInner.appendChild(subG);

    // =========================================================================
    // LAYER (9): Tapered Flame-Tempered Cobalt-Blued Steel Hands (NO Rear Tail!)
    //            + Prominent Circular Blued Steel Center Boss (Bauhaus Signature r=8.1!)
    // =========================================================================
    const hourHandEl = createSvgEl('g', { id: 'geoHourHand', filter: 'url(#geoHandShadow)' });
    hourHandEl.appendChild(createSvgEl('polygon', {
      points: '148.25,150.0 149.1,83.5 150.0,80.6 150.9,83.5 151.75,150.0',
      fill: 'url(#geoBluedHand)', class: 'geo-hand-fill'
    }));
    hourHandEl.appendChild(createSvgEl('line', {
      x1: '149.55', y1: '146.0', x2: '149.85', y2: '83.5',
      stroke: 'rgba(186, 224, 255, 0.56)', 'stroke-width': '0.52'
    }));
    dialInner.appendChild(hourHandEl);

    const minHandEl = createSvgEl('g', { id: 'geoMinHand', filter: 'url(#geoHandShadow)' });
    minHandEl.appendChild(createSvgEl('polygon', {
      points: '148.55,150.0 149.35,45.0 150.0,42.0 150.65,45.0 151.45,150.0',
      fill: 'url(#geoBluedHand)', class: 'geo-hand-fill'
    }));
    minHandEl.appendChild(createSvgEl('line', {
      x1: '149.65', y1: '146.0', x2: '149.90', y2: '45.0',
      stroke: 'rgba(186, 224, 255, 0.62)', 'stroke-width': '0.46'
    }));
    dialInner.appendChild(minHandEl);

    // Prominent Bauhaus Circular Flame-Blued Center Boss & Stepped Steel Pinion (measured r=8.1)
    const hubG = createSvgEl('g', { filter: 'url(#geoHandShadow)' });
    hubG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '8.1', fill: 'url(#geoBluedHub)', stroke: '#052040', 'stroke-width': '0.6', class: 'geo-hand-fill'
    }));
    hubG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '7.1', fill: 'none', stroke: 'rgba(147, 210, 255, 0.44)', 'stroke-width': '0.55'
    }));
    hubG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '3.6', fill: '#0A3361', stroke: 'rgba(205, 232, 255, 0.62)', 'stroke-width': '0.7'
    }));
    hubG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '1.7', fill: '#DCE4EE'
    }));
    dialInner.appendChild(hubG);

    // Whisper-subtle AR Sapphire Crystal Reflection Overlay
    dialInner.appendChild(createSvgEl('circle', { cx: CX, cy: CY, r: '119.2', fill: 'url(#geoGlassAR)', 'pointer-events': 'none' }));
    dialInner.appendChild(createSvgEl('path', {
      d: 'M 54,82 Q 112,38 192,46 Q 134,64 74,114 Z',
      fill: 'rgba(255,255,255,0.12)', 'pointer-events': 'none'
    }));
    dialClickableEl.appendChild(dialInner);

    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '119.2', fill: 'none', stroke: 'rgba(255,255,255,0.58)', 'stroke-width': '1.05', 'pointer-events': 'none'
    }));

    const visualAlarmRingEl = createSvgEl('circle', {
      cx: CX, cy: CY, r: '134.5', fill: 'none', class: 'visual-alarm-ring', 'stroke-width': '3'
    });
    dialClickableEl.appendChild(visualAlarmRingEl);
    svg.appendChild(dialClickableEl);

    return {
      svg: svg,
      dialClickableEl: dialClickableEl,
      crownEl: crownBuilt.crownEl,
      crownKnurlsEl: crownBuilt.crownKnurlsEl,
      hourHandEl: hourHandEl,
      minHandEl: minHandEl,
      secHandEl: secHandEl,
      powerArcEl: powerArcEl,
      powerArcClipEl: powerArcClipEl,
      powerArcShadow1El: powerArcShadow1El,
      powerArcShadow2El: powerArcShadow2El,
      powerArcRimEl: powerArcRimEl,
      visualAlarmRingEl: visualAlarmRingEl
    };
  }

  function mount(containerEl, callbacks) {
    const cb = callbacks || {};
    containerEl.innerHTML = '';
    const parts = buildGeometrySvg();
    containerEl.appendChild(parts.svg);

    const crownOverlayEl = document.createElement('div');
    crownOverlayEl.id = 'no5CrownTouchOverlay';
    crownOverlayEl.className = 'crown-touch-overlay is-crown-3h';
    crownOverlayEl.setAttribute('tabindex', '0');
    crownOverlayEl.setAttribute('role', 'slider');
    crownOverlayEl.setAttribute('aria-label', '3시 용두 (0단 잠금) — 1회 클릭 1단(±1분), 2회 클릭 2단(±5분)');
    containerEl.appendChild(crownOverlayEl);

    let crownPosition = 0;
    let crownVisualShift = 0;
    let pointerDragging = false;
    let touchDragging = false;
    let downClientX = 0, downClientY = 0, lastClientX = 0, lastClientY = 0;
    let dragAccum = 0, gestureStepsEmitted = 0, lockedHintEmitted = false;
    let turnTimerId = null;

    function setCrownPosition(pos, silent) {
      const next = Math.max(0, Math.min(2, Math.round(Number(pos) || 0)));
      if (next === crownPosition) return;
      crownPosition = next;
      const isPulled = crownPosition > 0;
      parts.crownEl.classList.toggle('is-pulled', isPulled);
      parts.crownEl.classList.toggle('is-pos-1', crownPosition === 1);
      parts.crownEl.classList.toggle('is-pos-2', crownPosition === 2);
      parts.svg.classList.toggle('is-crown-pulled', isPulled);
      parts.svg.classList.toggle('is-crown-pos-1', crownPosition === 1);
      parts.svg.classList.toggle('is-crown-pos-2', crownPosition === 2);
      crownOverlayEl.classList.toggle('is-pulled', isPulled);
      crownOverlayEl.classList.toggle('is-pos-1', crownPosition === 1);
      crownOverlayEl.classList.toggle('is-pos-2', crownPosition === 2);
      if (!silent && typeof cb.onCrownPullChange === 'function') cb.onCrownPullChange(crownPosition);
    }

    function setCrownPulled(pulled, silent) {
      setCrownPosition(typeof pulled === 'number' ? pulled : (pulled ? 1 : 0), silent);
    }

    function cycleCrownPosition() { setCrownPosition((crownPosition + 1) % 3, false); }
    function notifyLockedAttempt() { if (typeof cb.onCrownLockedAttempt === 'function') cb.onCrownLockedAttempt(); }

    function animateCrown(delta) {
      crownVisualShift = ((crownVisualShift + delta) % 4 + 4) % 4;
      parts.crownKnurlsEl.setAttribute('transform', 'translate(0, ' + ((crownVisualShift - 1.5) * 0.7).toFixed(2) + ')');
      parts.crownEl.classList.add('is-turning');
      if (turnTimerId) clearTimeout(turnTimerId);
      turnTimerId = setTimeout(function () { parts.crownEl.classList.remove('is-turning'); }, 150);
    }

    function emitCrownStep(dir) {
      if (crownPosition === 0) { notifyLockedAttempt(); return; }
      animateCrown(dir > 0 ? 1 : -1);
      if (typeof cb.onCrownStep === 'function') cb.onCrownStep(dir * (crownPosition === 2 ? 5 : 1), crownPosition);
    }

    function applyCrownDelta(dx, dy, baseThresholdPx) {
      dragAccum += -dy;
      if (crownPosition === 0) {
        if (!lockedHintEmitted && Math.abs(dragAccum) >= 14) { lockedHintEmitted = true; notifyLockedAttempt(); }
        return;
      }
      const thresholdPx = crownPosition === 2 ? Math.max(14, baseThresholdPx + 5) : baseThresholdPx;
      while (Math.abs(dragAccum) >= thresholdPx) {
        const dir = dragAccum > 0 ? 1 : -1;
        dragAccum -= dir * thresholdPx;
        gestureStepsEmitted += 1;
        emitCrownStep(dir);
      }
    }

    function bindCrownTarget(targetEl) {
      if (!targetEl) return;
      targetEl.addEventListener('mouseenter', function () { parts.crownEl.classList.add('is-hover'); });
      targetEl.addEventListener('mouseleave', function () { parts.crownEl.classList.remove('is-hover'); });
      targetEl.addEventListener('wheel', function (e) {
        e.preventDefault(); e.stopPropagation();
        if (crownPosition === 0) { notifyLockedAttempt(); return; }
        emitCrownStep(e.deltaY < 0 ? 1 : -1);
      }, { passive: false });
      targetEl.addEventListener('touchstart', function (e) {
        if (!e.touches || !e.touches.length) return;
        e.preventDefault(); e.stopPropagation();
        touchDragging = true;
        downClientX = lastClientX = e.touches[0].clientX; downClientY = lastClientY = e.touches[0].clientY;
        dragAccum = 0; gestureStepsEmitted = 0; lockedHintEmitted = false;
        parts.crownEl.classList.add('is-dragging'); crownOverlayEl.classList.add('is-dragging');
      }, { passive: false });
      targetEl.addEventListener('touchmove', function (e) {
        if (!touchDragging || !e.touches || !e.touches.length) return;
        e.preventDefault(); e.stopPropagation();
        const cx = e.touches[0].clientX, cy = e.touches[0].clientY;
        applyCrownDelta(cx - lastClientX, cy - lastClientY, 9);
        lastClientX = cx; lastClientY = cy;
      }, { passive: false });
      function endTouch(e) {
        if (!touchDragging) return;
        if (e && e.cancelable) e.preventDefault();
        const wasTap = e && e.type === 'touchend' && gestureStepsEmitted === 0 && !lockedHintEmitted && Math.hypot(lastClientX - downClientX, lastClientY - downClientY) < 8;
        touchDragging = false; parts.crownEl.classList.remove('is-dragging'); crownOverlayEl.classList.remove('is-dragging');
        if (wasTap) cycleCrownPosition();
      }
      targetEl.addEventListener('touchend', endTouch, { passive: false });
      targetEl.addEventListener('touchcancel', endTouch, { passive: false });
      targetEl.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'touch') return;
        e.preventDefault(); e.stopPropagation();
        pointerDragging = true;
        downClientX = lastClientX = e.clientX; downClientY = lastClientY = e.clientY;
        dragAccum = 0; gestureStepsEmitted = 0; lockedHintEmitted = false;
        parts.crownEl.classList.add('is-dragging'); crownOverlayEl.classList.add('is-dragging');
        if (targetEl.setPointerCapture) { try { targetEl.setPointerCapture(e.pointerId); } catch (err) {} }
      });
      targetEl.addEventListener('pointermove', function (e) {
        if (!pointerDragging || e.pointerType === 'touch') return;
        e.preventDefault();
        applyCrownDelta(e.clientX - lastClientX, e.clientY - lastClientY, 10);
        lastClientX = e.clientX; lastClientY = e.clientY;
      });
      function endPointer(e) {
        if (!pointerDragging) return;
        const wasClick = e && e.type === 'pointerup' && gestureStepsEmitted === 0 && !lockedHintEmitted && Math.hypot(lastClientX - downClientX, lastClientY - downClientY) < 6;
        pointerDragging = false; parts.crownEl.classList.remove('is-dragging'); crownOverlayEl.classList.remove('is-dragging');
        if (e && targetEl.releasePointerCapture) { try { targetEl.releasePointerCapture(e.pointerId); } catch (err) {} }
        if (wasClick) cycleCrownPosition();
      }
      targetEl.addEventListener('pointerup', endPointer);
      targetEl.addEventListener('pointercancel', endPointer);
      targetEl.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); emitCrownStep(1); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); emitCrownStep(-1); }
        else if (e.key === 'Enter' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); cycleCrownPosition(); }
      });
    }

    bindCrownTarget(crownOverlayEl);
    bindCrownTarget(parts.crownEl);

    let lastDialClickMs = 0, dialSingleClickTimer = null;
    parts.dialClickableEl.addEventListener('click', function () {
      const now = Date.now();
      if (now - lastDialClickMs < 320) {
        lastDialClickMs = 0;
        if (dialSingleClickTimer) { clearTimeout(dialSingleClickTimer); dialSingleClickTimer = null; }
        if (typeof cb.onDialDoubleClick === 'function') cb.onDialDoubleClick();
        return;
      }
      lastDialClickMs = now;
      if (dialSingleClickTimer) clearTimeout(dialSingleClickTimer);
      dialSingleClickTimer = setTimeout(function () {
        dialSingleClickTimer = null;
        if (typeof cb.onDialClick === 'function') cb.onDialClick();
      }, 280);
    });

    function render(snapshot) {
      if (!snapshot) return;
      const tHours = Number(snapshot.tHours) || 0;
      const hrDeg = (tHours % 12) * 30;
      const minDeg = (tHours - Math.floor(tHours)) * 360;
      const secSweep = Number(snapshot.secondsSweep) || 0;

      parts.hourHandEl.setAttribute('transform', 'rotate(' + hrDeg.toFixed(2) + ' 150 150)');
      parts.minHandEl.setAttribute('transform', 'rotate(' + minDeg.toFixed(2) + ' 150 150)');
      parts.secHandEl.setAttribute('transform', 'rotate(' + (secSweep * 6).toFixed(2) + ' ' + SSX + ' ' + SSY + ')');

      // Live 1 o'clock Gangreserve (Power Reserve) deeply sunken crimson cutout indicator
      let prSpanDeg = 102;
      if (snapshot.isCountdown) {
        const reserveRatio = Math.max(0.05, Math.min(1, Number(snapshot.remainingRatio) || 0));
        prSpanDeg = 18 + reserveRatio * 252;
      }
      const nextArcD = describeAnnularSector(PRX, PRY, 6.2, 13.0, 74, 74 + prSpanDeg);
      parts.powerArcEl.setAttribute('d', nextArcD);
      if (parts.powerArcClipEl) parts.powerArcClipEl.setAttribute('d', nextArcD);
      if (parts.powerArcShadow1El) parts.powerArcShadow1El.setAttribute('d', nextArcD);
      if (parts.powerArcShadow2El) parts.powerArcShadow2El.setAttribute('d', nextArcD);
      if (parts.powerArcRimEl) parts.powerArcRimEl.setAttribute('d', nextArcD);

      parts.svg.classList.toggle('is-break-phase', snapshot.phase === 'break');
      parts.svg.classList.toggle('is-warning-phase', Boolean(snapshot.isWarning));
    }

    function triggerVisualAlarm() {
      parts.visualAlarmRingEl.classList.remove('is-pulsing');
      void parts.visualAlarmRingEl.offsetWidth;
      parts.visualAlarmRingEl.classList.add('is-pulsing');
    }

    function setFinish(finishId) {
      parts.svg.classList.remove('finish-blued', 'finish-gold', 'finish-lume');
      if (finishId === 'blued' || finishId === 'gold' || finishId === 'lume') {
        parts.svg.classList.add('finish-' + finishId);
      }
    }

    return {
      svgRoot: parts.svg,
      render: render,
      triggerVisualAlarm: triggerVisualAlarm,
      setCrownPosition: setCrownPosition,
      getCrownPosition: function () { return crownPosition; },
      setCrownPulled: setCrownPulled,
      isCrownPulled: function () { return crownPosition > 0; },
      setFinish: setFinish
    };
  }

  global.GeometryWatchEngine = {
    mount: mount
  };
})(typeof window !== 'undefined' ? window : globalThis);
