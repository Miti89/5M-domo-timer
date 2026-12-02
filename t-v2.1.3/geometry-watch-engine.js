/**
 * CASPER™ V2 — NO.7 GEOMETRY Caliber SVG Engine (geometry-watch-engine.js)
 * Minimalist Bauhaus Architectural Sector Power Reserve Dial (Cal. C07):
 *   - Pure round lugless double-stepped mirror-polished 316L stainless steel case (r=130.0)
 *     for exact 1:1 anchorCasebackToWatch() alignment with the Cal. C07 manual caseback
 *   - Finely fluted 3 o'clock cylindrical steel crown (0단 잠금 · 1단 ±1분 · 2단 ±5분)
 *   - Warm galvanized silver-white matte dial with fine frosted grain & outer rehaut depth
 *   - Restrained geometric sans-serif cardinal numerals (12 · 3 · 9) paired with razor-slim
 *     black baton line indices on all remaining hours & precision 60-minute perimeter track
 *   - Centered 12 o'clock CASPER / NO.7 GEOMETRY signature
 *   - 1 o'clock sunken 70° architectural fan-sector red power reserve gauge (smoothly filling
 *     CASPER vermilion sector arc tracking live timer reserve)
 *   - Sunken concentric-lathe 6 o'clock small-seconds subdial with 12 hairline ticks
 *   - Tapered thermally flame-blued cobalt steel straight baton hands + prominent circular blued hub
 *   - Strict per-mount SVG ID isolation (`geo_<seq>_`) & zero-filter pure vector cast shadows (60fps)
 */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const XLINK_NS = 'http://www.w3.org/1999/xlink';
  const CX = 150;
  const CY = 150;

  // 1 o'clock sunken 70° fan-sector Power Reserve gauge geometry (clock -5° .. +65°, midpoint +30° = 1:00)
  const PR_PX = 174.5;
  const PR_PY = 126.0;
  const PR_R_IN = 10.2;
  const PR_R_OUT = 23.6;
  const PR_START_DEG = -5.0;
  const PR_MAX_SPAN = 70.0;

  // 6 o'clock sunken Small Seconds subdial geometry
  const SSX = 150.0;
  const SSY = 201.5;
  const SS_R = 28.4;

  let instanceSeq = 0;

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

  function buildBauhausCrown(ctx) {
    const crownEl = createSvgEl('g', {
      id: ctx.id('crownControl'),
      class: 'crown-control',
      transform: 'rotate(0 150 150)'
    });
    crownEl.appendChild(createSvgEl('rect', {
      class: 'crown-hit', x: '274', y: '118', width: '44', height: '64', rx: '6', fill: 'transparent'
    }));
    crownEl.appendChild(createSvgEl('rect', {
      id: ctx.id('crownStem'),
      x: '277', y: '146.2', width: '16', height: '7.6',
      fill: ctx.ref('crownNeck'), stroke: '#2A3039', 'stroke-width': '0.75'
    }));

    const crownSlideEl = createSvgEl('g', { id: ctx.id('crownSlide'), class: 'crown-slide' });
    // Soft cast shadow behind crown body (pure vector, zero SVG filter)
    crownSlideEl.appendChild(createSvgEl('rect', {
      x: '281.5', y: '132.8', width: '16.6', height: '36.8', rx: '2.6',
      fill: 'rgba(18, 24, 34, 0.22)', 'pointer-events': 'none'
    }));
    // Stepped slim neck collar emerging from 3h case flank
    crownSlideEl.appendChild(createSvgEl('rect', {
      x: '278.5', y: '140.0', width: '3.2', height: '20',
      fill: ctx.ref('crownNeck'), stroke: '#353D48', 'stroke-width': '0.65'
    }));
    // Finely straight-fluted cylindrical steel crown body
    crownSlideEl.appendChild(createSvgEl('rect', {
      x: '280.8', y: '131.6', width: '16.6', height: '36.8', rx: '2.4',
      class: 'crown-body', fill: ctx.ref('crownCyl'), stroke: '#343C48', 'stroke-width': '1.0'
    }));

    const crownKnurlsEl = createSvgEl('g', { id: ctx.id('crownKnurls'), 'clip-path': ctx.ref('crownClip') });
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
    crownSlideEl.appendChild(createSvgEl('line', {
      x1: '295.6', y1: '132.8', x2: '295.6', y2: '167.2',
      stroke: 'rgba(255,255,255,0.84)', 'stroke-width': '0.9'
    }));
    crownEl.appendChild(crownSlideEl);
    return { crownEl: crownEl, crownSlideEl: crownSlideEl, crownKnurlsEl: crownKnurlsEl };
  }

  function buildGeometrySvg() {
    const uid = 'geo_' + (++instanceSeq) + '_';
    const ctx = {
      uid: uid,
      id: function (name) { return uid + name; },
      ref: function (name) { return 'url(#' + uid + name + ')'; }
    };

    const svg = createSvgEl('svg', {
      viewBox: '-16 -16 332 332',
      width: '100%',
      height: '100%',
      preserveAspectRatio: 'xMidYMid meet',
      class: 'no5-svg is-geometry-caliber is-bauhaus-sector',
      role: 'img',
      'aria-label': 'NO.7 GEOMETRY — CASPER 바우하우스 섹터 파워리저브 시계'
    });

    const defs = createSvgEl('defs');
    const crownBuilt = buildBauhausCrown(ctx);

    function addLinearGrad(name, attrs, stops) {
      const g = createSvgEl('linearGradient', Object.assign({ id: ctx.id(name) }, attrs));
      stops.forEach(function (s) { g.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] })); });
      defs.appendChild(g);
    }

    function addRadialGrad(name, attrs, stops) {
      const g = createSvgEl('radialGradient', Object.assign({ id: ctx.id(name) }, attrs));
      stops.forEach(function (s) { g.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] })); });
      defs.appendChild(g);
    }

    // Mirror-polished 316L double-stepped steel case & bezel sheen
    addLinearGrad('steelCase', { x1: '12%', y1: '4%', x2: '88%', y2: '96%' }, [
      ['0%', '#FFFFFF'], ['16%', '#DCE2EB'], ['31%', '#697280'], ['46%', '#FFFFFF'],
      ['63%', '#CFD6E0'], ['80%', '#565E6B'], ['93%', '#ECEFF4'], ['100%', '#A2ABB8']
    ]);
    addLinearGrad('bezelStep', { x1: '84%', y1: '8%', x2: '16%', y2: '92%' }, [
      ['0%', '#424A56'], ['22%', '#F6F8FB'], ['44%', '#8B94A2'],
      ['66%', '#FFFFFF'], ['85%', '#5C6472'], ['100%', '#E4E9F0']
    ]);
    addLinearGrad('crownCyl', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', '#3A424E'], ['18%', '#DDE3EC'], ['38%', '#FFFFFF'],
      ['64%', '#B4BDCB'], ['86%', '#646D7A'], ['100%', '#2C323C']
    ]);
    addLinearGrad('crownNeck', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', '#2A2F37'], ['34%', '#89929E'], ['68%', '#505864'], ['100%', '#232830']
    ]);

    // Warm galvanized silver-white Bauhaus matte dial
    addRadialGrad('silverDial', { cx: '46%', cy: '38%', r: '72%' }, [
      ['0%', '#FDFCF9'], ['58%', '#F6F5F0'], ['88%', '#ECEBE5'], ['100%', '#DFDDD5']
    ]);

    const pGrain = createSvgEl('pattern', { id: ctx.id('silverGrain'), width: '4', height: '4', patternUnits: 'userSpaceOnUse' });
    pGrain.appendChild(createSvgEl('circle', { cx: '1', cy: '1', r: '0.42', fill: 'rgba(130,136,142,0.09)' }));
    pGrain.appendChild(createSvgEl('circle', { cx: '3', cy: '3', r: '0.38', fill: 'rgba(255,255,255,0.32)' }));
    defs.appendChild(pGrain);

    addRadialGrad('dialAO', { cx: '50%', cy: '50%', r: '50%' }, [
      ['0%', 'rgba(15,23,42,0)'], ['90%', 'rgba(15,23,42,0)'],
      ['96%', 'rgba(15,23,42,0.06)'], ['100%', 'rgba(15,23,42,0.22)']
    ]);

    // 1 o'clock sunken fan-sector power reserve well & CASPER vermilion sector fill
    addLinearGrad('prSectorWell', { x1: '10%', y1: '10%', x2: '90%', y2: '90%' }, [
      ['0%', '#DCDAD1'], ['28%', '#ECEBE4'], ['72%', '#F5F4EE'], ['100%', '#EAE8E0']
    ]);
    addLinearGrad('prRimBevel', { x1: '12%', y1: '12%', x2: '88%', y2: '88%' }, [
      ['0%', 'rgba(126, 122, 114, 0.42)'], ['42%', 'rgba(210, 208, 202, 0.24)'],
      ['74%', 'rgba(255, 255, 255, 0.92)'], ['100%', 'rgba(255, 255, 255, 1.0)']
    ]);
    addLinearGrad('prRed', { gradientUnits: 'userSpaceOnUse', x1: '170', y1: '102', x2: '198', y2: '124' }, [
      ['0%', '#A21D19'], ['30%', '#C83228'], ['68%', '#DE3B30'], ['100%', '#B4261E']
    ]);

    // Sunken 6 o'clock Small Seconds dish
    addRadialGrad('subDial', { cx: '56%', cy: '58%', r: '62%' }, [
      ['0%', '#FAF9F5'], ['74%', '#F3F2ED'], ['100%', '#E7E5DD']
    ]);
    addRadialGrad('subShadow', { cx: '64%', cy: '66%', r: '64%' }, [
      ['0%', 'rgba(30, 26, 20, 0)'], ['58%', 'rgba(30, 26, 20, 0)'],
      ['82%', 'rgba(30, 26, 20, 0.14)'], ['100%', 'rgba(22, 18, 14, 0.34)']
    ]);

    // 290°C Flame-Tempered Cobalt-Cerulean Heat-Blued Steel hands
    addLinearGrad('bluedHand', { gradientUnits: 'userSpaceOnUse', x1: '95', y1: '45', x2: '205', y2: '215' }, [
      ['0%', '#06264B'], ['30%', '#0E5598'], ['54%', '#1D80C9'], ['76%', '#0C4782'], ['100%', '#051E3C']
    ]);
    addRadialGrad('bluedHub', { cx: '36%', cy: '32%', r: '70%' }, [
      ['0%', '#2B94DF'], ['45%', '#0E5496'], ['82%', '#072F5B'], ['100%', '#041A36']
    ]);

    // AR Sapphire crystal reflection
    addLinearGrad('glassAR', { x1: '8%', y1: '4%', x2: '92%', y2: '96%' }, [
      ['0%', 'rgba(255,255,255,0.18)'], ['15%', 'rgba(186,218,255,0.06)'], ['30%', 'rgba(255,255,255,0)'],
      ['50%', 'rgba(147,197,253,0.03)'], ['58%', 'rgba(255,255,255,0)'], ['100%', 'rgba(15,23,42,0.05)']
    ]);

    const clipDial = createSvgEl('clipPath', { id: ctx.id('dialClip') });
    clipDial.appendChild(createSvgEl('circle', { cx: CX, cy: CY, r: '119.2' }));
    defs.appendChild(clipDial);

    const sectorWellD = describeAnnularSector(PR_PX, PR_PY, PR_R_IN, PR_R_OUT, PR_START_DEG, PR_START_DEG + PR_MAX_SPAN);
    const clipPRSector = createSvgEl('clipPath', { id: ctx.id('prSectorClip') });
    clipPRSector.appendChild(createSvgEl('path', { d: sectorWellD }));
    defs.appendChild(clipPRSector);

    const crownClip = createSvgEl('clipPath', { id: ctx.id('crownClip') });
    crownClip.appendChild(createSvgEl('rect', { x: '280.8', y: '131.6', width: '16.6', height: '36.8', rx: '2.4' }));
    defs.appendChild(crownClip);

    // Bottom 6 o'clock curved micro legend path
    defs.appendChild(createSvgEl('path', {
      id: ctx.id('bottomSigPath'),
      d: describeArc(CX, CY, 113.6, 208, 152, true)
    }));

    svg.appendChild(defs);

    // LAYER (1): 3 o'clock Finely Fluted Cylindrical Crown
    svg.appendChild(crownBuilt.crownEl);

    const dialClickableEl = createSvgEl('g', { class: 'dial-clickable' });

    // =========================================================================
    // LAYER (2): Double-Stepped Mirror-Polished 316L Round Case & Bezel (r=130.0)
    // =========================================================================
    // Subtle outer elevation drop shadow (ellipse keeps primary <circle r="130.0"> exact for caseback anchoring)
    dialClickableEl.appendChild(createSvgEl('ellipse', {
      cx: (CX + 0.8).toFixed(1), cy: (CY + 1.5).toFixed(1), rx: '130.0', ry: '130.0',
      fill: 'rgba(16,22,32,0.22)', 'pointer-events': 'none'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '130.0', fill: ctx.ref('steelCase'), stroke: '#2F3642', 'stroke-width': '1.25'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '126.0', fill: ctx.ref('bezelStep'), stroke: 'rgba(30,36,46,0.48)', 'stroke-width': '0.9'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '123.8', fill: 'none', stroke: 'rgba(255,255,255,0.92)', 'stroke-width': '1.0'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '121.4', fill: 'none', stroke: 'rgba(35,42,52,0.42)', 'stroke-width': '0.85'
    }));
    // Warm Galvanized Silver-White Matte Dial (r=119.2)
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '119.2', fill: ctx.ref('silverDial'), stroke: '#4E5766', 'stroke-width': '0.85', class: 'geo-dial-face'
    }));

    const dialInner = createSvgEl('g', { 'clip-path': ctx.ref('dialClip') });
    dialInner.appendChild(createSvgEl('circle', { cx: CX, cy: CY, r: '119.2', fill: ctx.ref('silverGrain'), opacity: '0.68', 'pointer-events': 'none' }));
    dialInner.appendChild(createSvgEl('circle', { cx: CX, cy: CY, r: '119.2', fill: ctx.ref('dialAO'), 'pointer-events': 'none' }));

    // =========================================================================
    // LAYER (3): Precision 60-Minute Perimeter Track + 6h Micro Legend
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

    const tBotSig = createSvgEl('text', { class: 'geo-bottom-sig' });
    const botHref = '#' + ctx.id('bottomSigPath');
    const tBotPath = createSvgEl('textPath', { href: botHref, startOffset: '50%', 'text-anchor': 'middle' });
    tBotPath.setAttributeNS(XLINK_NS, 'xlink:href', botHref);
    tBotPath.textContent = 'CAL. C07 · SEOUL';
    tBotSig.appendChild(tBotPath);
    dialInner.appendChild(tBotSig);

    // =========================================================================
    // LAYER (4): Minimal Geometric Sans-Serif Cardinal Numerals (12 · 3 · 9)
    //            + Razor-Slim Black Baton Line Indices on Remaining Hours
    // =========================================================================
    const cardinalHours = { 12: '12', 3: '3', 9: '9' };
    for (let h = 1; h <= 12; h++) {
      if (h === 6) continue;
      const deg = (h % 12) * 30;
      if (cardinalHours[h]) {
        const pt = polar(CX, CY, 89.2, deg);
        const numEl = createSvgEl('text', {
          x: pt.x.toFixed(2),
          y: pt.y.toFixed(2),
          'text-anchor': 'middle',
          'dominant-baseline': 'central',
          class: 'geo-bauhaus-num'
        });
        numEl.textContent = cardinalHours[h];
        dialInner.appendChild(numEl);
      } else {
        const p1 = polar(CX, CY, 74.5, deg);
        const p2 = polar(CX, CY, 100.2, deg);
        dialInner.appendChild(createSvgEl('line', {
          x1: p1.x.toFixed(2), y1: p1.y.toFixed(2),
          x2: p2.x.toFixed(2), y2: p2.y.toFixed(2),
          stroke: '#12161D', 'stroke-width': '1.62', 'stroke-linecap': 'butt',
          class: 'geo-baton-idx'
        }));
      }
    }

    // =========================================================================
    // LAYER (5): Centered 12 o'clock Bauhaus Brand Signature (CASPER / NO.7 GEOMETRY)
    // =========================================================================
    const tBrand = createSvgEl('text', { x: CX, y: '84.0', 'text-anchor': 'middle', class: 'geo-brand-txt' });
    tBrand.textContent = 'CASPER';
    dialInner.appendChild(tBrand);

    const tSub = createSvgEl('text', { x: CX, y: '91.6', 'text-anchor': 'middle', class: 'geo-sub-txt' });
    tSub.textContent = 'NO.7 GEOMETRY';
    dialInner.appendChild(tSub);

    // =========================================================================
    // LAYER (6): 1 o'clock Sunken 70° Architectural Fan-Sector Red Power Reserve
    //            (Smooth CASPER vermilion arc filling proportionally to timer reserve)
    // =========================================================================
    const prG = createSvgEl('g', { id: ctx.id('powerReserve'), class: 'geo-power-reserve' });

    // Outer recessed bright chamfer bevel & sunken matte fan-sector trough
    prG.appendChild(createSvgEl('path', {
      d: sectorWellD,
      fill: ctx.ref('prSectorWell'),
      stroke: ctx.ref('prRimBevel'),
      'stroke-width': '1.35',
      'stroke-linejoin': 'round',
      class: 'geo-pr-well'
    }));

    // Clipped interior of the 70° recessed sector track
    const prClipG = createSvgEl('g', { 'clip-path': ctx.ref('prSectorClip') });

    // Subtle recessed top-left trough wall cast shadow inside the empty sector
    prClipG.appendChild(createSvgEl('path', {
      d: sectorWellD,
      fill: 'none',
      stroke: 'rgba(26, 30, 38, 0.24)',
      'stroke-width': '2.2',
      transform: 'translate(0.7, 0.9)',
      'pointer-events': 'none'
    }));

    // Live filling CASPER vermilion-red sector arc (starts at -5°, grows clockwise up to +65°)
    const initFillD = describeAnnularSector(PR_PX, PR_PY, PR_R_IN + 1.4, PR_R_OUT - 1.4, PR_START_DEG, PR_START_DEG + 48);
    const powerArcEl = createSvgEl('path', {
      id: ctx.id('powerArc'),
      class: 'geo-pr-arc',
      d: initFillD,
      fill: ctx.ref('prRed')
    });
    prClipG.appendChild(powerArcEl);

    // Crisp recessed shadow line hugging the upper-left wall of the red sector fill
    const powerArcShadowEl = createSvgEl('path', {
      d: initFillD,
      fill: 'none',
      stroke: 'rgba(72, 10, 12, 0.34)',
      'stroke-width': '1.1',
      transform: 'translate(0.45, 0.55)',
      'pointer-events': 'none'
    });
    prClipG.appendChild(powerArcShadowEl);
    prG.appendChild(prClipG);

    // Crisp hairline inner rim around the 70° fan-sector aperture
    prG.appendChild(createSvgEl('path', {
      d: sectorWellD,
      fill: 'none',
      stroke: 'rgba(54, 60, 70, 0.42)',
      'stroke-width': '0.55',
      'stroke-linejoin': 'round'
    }));

    // 5 Bauhaus precision outer arc calibration ticks along the 70° sector rim (0%..100%)
    for (let k = 0; k <= 4; k++) {
      const deg = PR_START_DEG + (PR_MAX_SPAN / 4) * k;
      const isEnd = (k === 0 || k === 4);
      const t1 = polar(PR_PX, PR_PY, PR_R_OUT + 0.8, deg);
      const t2 = polar(PR_PX, PR_PY, PR_R_OUT + (isEnd ? 3.2 : 2.1), deg);
      prG.appendChild(createSvgEl('line', {
        x1: t1.x.toFixed(2), y1: t1.y.toFixed(2),
        x2: t2.x.toFixed(2), y2: t2.y.toFixed(2),
        stroke: (k === 4) ? '#C83228' : '#262C36',
        'stroke-width': isEnd ? '0.95' : '0.62'
      }));
    }
    // Minimal Bauhaus anchor dot at the sector vertex
    prG.appendChild(createSvgEl('circle', {
      cx: PR_PX.toFixed(1), cy: PR_PY.toFixed(1), r: '1.15',
      fill: '#343C48'
    }));
    dialInner.appendChild(prG);

    // =========================================================================
    // LAYER (7): Sunken Concentric-Lathe 6 o'clock Small Seconds Subdial
    // =========================================================================
    const subG = createSvgEl('g', { class: 'geo-subdial' });
    subG.appendChild(createSvgEl('circle', {
      cx: SSX, cy: SSY, r: SS_R,
      fill: ctx.ref('subDial'), stroke: ctx.ref('prRimBevel'), 'stroke-width': '1.05',
      class: 'geo-subdial-well'
    }));
    subG.appendChild(createSvgEl('circle', {
      cx: SSX, cy: SSY, r: SS_R - 0.5,
      fill: ctx.ref('subShadow'),
      opacity: '0.26',
      'pointer-events': 'none'
    }));
    for (let r = 6.5; r <= 23.5; r += 2.2) {
      subG.appendChild(createSvgEl('circle', {
        cx: SSX, cy: SSY, r: r.toFixed(1),
        fill: 'none', stroke: 'rgba(55, 62, 72, 0.06)', 'stroke-width': '0.35'
      }));
    }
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
    // Tapered Flame-Blued Small-Seconds Hand (pure vector cast shadow)
    const secHandEl = createSvgEl('g', { id: ctx.id('secHand') });
    secHandEl.appendChild(createSvgEl('polygon', {
      points: '149.05,210.0 149.42,181.2 150.0,179.2 150.58,181.2 150.95,210.0',
      fill: 'rgba(12, 20, 34, 0.22)', transform: 'translate(0.75, 1.1)'
    }));
    secHandEl.appendChild(createSvgEl('polygon', {
      points: '149.05,210.0 149.42,181.2 150.0,179.2 150.58,181.2 150.95,210.0',
      fill: ctx.ref('bluedHand'), class: 'geo-hand-fill'
    }));
    secHandEl.appendChild(createSvgEl('circle', {
      cx: SSX, cy: SSY, r: '3.8',
      fill: ctx.ref('bluedHub'), stroke: '#062040', 'stroke-width': '0.45', class: 'geo-hand-fill'
    }));
    secHandEl.appendChild(createSvgEl('circle', {
      cx: SSX, cy: SSY, r: '1.35', fill: '#E4EAF2'
    }));
    subG.appendChild(secHandEl);
    dialInner.appendChild(subG);

    // =========================================================================
    // LAYER (8): Tapered Flame-Tempered Cobalt-Blued Steel Straight Baton Hands
    //            + Prominent Circular Blued Steel Center Boss (pure vector shadows)
    // =========================================================================
    const hourHandEl = createSvgEl('g', { id: ctx.id('hourHand') });
    hourHandEl.appendChild(createSvgEl('polygon', {
      points: '148.25,150.0 149.1,83.5 150.0,80.6 150.9,83.5 151.75,150.0',
      fill: 'rgba(12, 20, 34, 0.22)', transform: 'translate(0.95, 1.45)'
    }));
    hourHandEl.appendChild(createSvgEl('polygon', {
      points: '148.25,150.0 149.1,83.5 150.0,80.6 150.9,83.5 151.75,150.0',
      fill: ctx.ref('bluedHand'), class: 'geo-hand-fill'
    }));
    hourHandEl.appendChild(createSvgEl('line', {
      x1: '149.55', y1: '146.0', x2: '149.85', y2: '83.5',
      stroke: 'rgba(186, 224, 255, 0.56)', 'stroke-width': '0.52'
    }));
    dialInner.appendChild(hourHandEl);

    const minHandEl = createSvgEl('g', { id: ctx.id('minHand') });
    minHandEl.appendChild(createSvgEl('polygon', {
      points: '148.55,150.0 149.35,45.0 150.0,42.0 150.65,45.0 151.45,150.0',
      fill: 'rgba(12, 20, 34, 0.24)', transform: 'translate(1.15, 1.75)'
    }));
    minHandEl.appendChild(createSvgEl('polygon', {
      points: '148.55,150.0 149.35,45.0 150.0,42.0 150.65,45.0 151.45,150.0',
      fill: ctx.ref('bluedHand'), class: 'geo-hand-fill'
    }));
    minHandEl.appendChild(createSvgEl('line', {
      x1: '149.65', y1: '146.0', x2: '149.90', y2: '45.0',
      stroke: 'rgba(186, 224, 255, 0.62)', 'stroke-width': '0.46'
    }));
    dialInner.appendChild(minHandEl);

    // Circular Flame-Blued Center Boss & Stepped Steel Pinion
    const hubG = createSvgEl('g', { class: 'geo-center-hub' });
    hubG.appendChild(createSvgEl('circle', {
      cx: (CX + 0.9).toFixed(1), cy: (CY + 1.4).toFixed(1), r: '8.1',
      fill: 'rgba(12, 20, 34, 0.24)', 'pointer-events': 'none'
    }));
    hubG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '8.1', fill: ctx.ref('bluedHub'), stroke: '#052040', 'stroke-width': '0.6', class: 'geo-hand-fill'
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

    // AR Sapphire Crystal Reflection Overlay
    dialInner.appendChild(createSvgEl('circle', { cx: CX, cy: CY, r: '119.2', fill: ctx.ref('glassAR'), 'pointer-events': 'none' }));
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
      uid: uid,
      svg: svg,
      dialClickableEl: dialClickableEl,
      crownEl: crownBuilt.crownEl,
      crownKnurlsEl: crownBuilt.crownKnurlsEl,
      hourHandEl: hourHandEl,
      minHandEl: minHandEl,
      secHandEl: secHandEl,
      powerArcEl: powerArcEl,
      powerArcShadowEl: powerArcShadowEl,
      visualAlarmRingEl: visualAlarmRingEl
    };
  }

  function mount(containerEl, callbacks) {
    const cb = callbacks || {};
    containerEl.innerHTML = '';
    const parts = buildGeometrySvg();
    containerEl.appendChild(parts.svg);

    const crownOverlayEl = document.createElement('div');
    crownOverlayEl.id = parts.uid + 'crownTouchOverlay';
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

      // Live 1 o'clock sunken 70° fan-sector CASPER vermilion power reserve arc
      let reserveRatio = 0.68;
      if (snapshot.isCountdown) {
        reserveRatio = Math.max(0.05, Math.min(1, Number(snapshot.remainingRatio) || 0));
      } else if (snapshot.mode === 'stopwatch') {
        const elapsedMin = (Number(snapshot.rawHours) || 0) * 60;
        reserveRatio = Math.max(0.08, Math.min(1, 1 - (elapsedMin % 60) / 60));
      } else {
        // Desk clock mode: graceful reserve sweep across the day
        const dayFrac = ((tHours % 24) + 24) % 24 / 24;
        reserveRatio = 0.84 - dayFrac * 0.42;
      }
      const prSpanDeg = Math.max(3.5, reserveRatio * PR_MAX_SPAN);
      const nextArcD = describeAnnularSector(PR_PX, PR_PY, PR_R_IN + 1.4, PR_R_OUT - 1.4, PR_START_DEG, PR_START_DEG + prSpanDeg);
      parts.powerArcEl.setAttribute('d', nextArcD);
      if (parts.powerArcShadowEl) parts.powerArcShadowEl.setAttribute('d', nextArcD);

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
