/**
 * CASPER™ — NO.8 HARMONIC Caliber Pure SVG Engine (harmonic-watch-engine.js)
 * Acoustic Minute Repeater — Clous de Paris & Feuille Hands Dial (Cal. C08, Option 2-A):
 *   - 40mm mirror-polished stainless steel round case (r=132.0) with gently domed bezel
 *   - CASPER standard 3 o'clock straight-fluted cylindrical steel crown (0단 잠금 · 1단 ±1분 · 2단 ±5분)
 *   - Low-profile serrated 9:30–10:00 left-flank repeater slide lever (click or short downward drag)
 *   - Elevated matte silver-white outer hour ring + Royal Blue railroad minute track (bold 5-min markers)
 *   - Radially oriented Royal Blue Art Deco serif numerals 12, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11 (3 omitted)
 *   - Central silver Clous de Paris (hobnail) guilloché medallion + 12 o'clock softly arched matte silver
 *     brand plaque ("CASPER / NO.8 HARMONIC")
 *   - 9:30 stepped oval-arch repeater aperture revealing rose-bronze perlage plate,
 *     flat steel gong rim & Poli Noir (black-polished) mirror steel hammer with live strike physics
 *   - 7:30 sunken concentric-lathe small seconds subdial + straight steel counterweight seconds hand
 *   - 3 o'clock recessed 56-hour fan power reserve aperture (0 · 14 · 28 · 42 · 56) with miniature Feuille pointer
 *   - Flame-tempered Royal Blue Feuille (leaf) central hour & minute hands with neat steel center cap
 *   - Strict per-mount SVG ID isolation (har_<seq>_) & zero-filter pure vector cast shadows (60fps)
 */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const CX = 150;
  const CY = 150;

  // 7:30 sunken Small Seconds subdial coordinates (nestled below center & left of 6h)
  const SSX = 114.5;
  const SSY = 197.2;
  const SS_R = 24.4;

  // 3 o'clock Power Reserve fan pivot (where numeral '3' is omitted)
  const PR_PX = 235.5;
  const PR_PY = 150.0;
  const PR_ARC_R = 49.5; // Left concave arc reaches x = 186.0 (clear of center hub)

  // Repeater Hammer pivot (inner-lower corner of 9:30–10:30 aperture)
  const HAM_PX = 109.2;
  const HAM_PY = 139.6;

  let instanceSeq = 0;

  function createSvgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      const keys = Object.keys(attrs);
      for (let i = 0; i < keys.length; i++) {
        el.setAttribute(keys[i], String(attrs[keys[i]]));
      }
    }
    return el;
  }

  // Clock angle helper: 0° = 12 o'clock (up), +90° = 3 o'clock (right)
  function polar(cx, cy, r, deg) {
    const rad = (deg - 90) * (Math.PI / 180);
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function describeSectorPath(cx, cy, rIn, rOut, startDeg, endDeg) {
    const p1 = polar(cx, cy, rOut, startDeg);
    const p2 = polar(cx, cy, rOut, endDeg);
    const p3 = polar(cx, cy, rIn, endDeg);
    const p4 = polar(cx, cy, rIn, startDeg);
    const span = Math.abs(endDeg - startDeg);
    const largeArc = span > 180 ? 1 : 0;
    const sweepOut = endDeg >= startDeg ? 1 : 0;
    const sweepIn = sweepOut ? 0 : 1;
    return 'M ' + p1.x.toFixed(2) + ' ' + p1.y.toFixed(2) +
      ' A ' + rOut.toFixed(2) + ' ' + rOut.toFixed(2) + ' 0 ' + largeArc + ' ' + sweepOut + ' ' + p2.x.toFixed(2) + ' ' + p2.y.toFixed(2) +
      ' L ' + p3.x.toFixed(2) + ' ' + p3.y.toFixed(2) +
      ' A ' + rIn.toFixed(2) + ' ' + rIn.toFixed(2) + ' 0 ' + largeArc + ' ' + sweepIn + ' ' + p4.x.toFixed(2) + ' ' + p4.y.toFixed(2) +
      ' Z';
  }

  function buildFlutedCrown(uid) {
    const id = function (name) { return uid + name; };
    const crownEl = createSvgEl('g', {
      class: 'crown-control harmonic-crown',
      transform: 'rotate(0 150 150)'
    });
    crownEl.appendChild(createSvgEl('rect', {
      class: 'crown-hit', x: '276', y: '118', width: '42', height: '64', rx: '8', fill: 'transparent'
    }));
    // Stem tube visible when crown is pulled to stage 1 / 2
    crownEl.appendChild(createSvgEl('rect', {
      x: '278', y: '146.2', width: '16', height: '7.6',
      fill: 'url(#' + id('crownNeck') + ')', stroke: '#2A3039', 'stroke-width': '0.7'
    }));

    const crownSlideEl = createSvgEl('g', { class: 'crown-slide' });
    // Pure vector cast shadow behind crown body
    crownSlideEl.appendChild(createSvgEl('rect', {
      x: '283.8', y: '136.4', width: '14.6', height: '30.0', rx: '2.6',
      fill: 'rgba(16, 22, 32, 0.22)', 'pointer-events': 'none'
    }));
    // Slim polished crown collar
    crownSlideEl.appendChild(createSvgEl('rect', {
      x: '280.2', y: '141.6', width: '3.4', height: '16.8', rx: '0.8',
      fill: 'url(#' + id('crownNeck') + ')', stroke: '#353D48', 'stroke-width': '0.6'
    }));
    // CASPER standard straight-fluted cylindrical steel crown with flat chamfered cap
    crownSlideEl.appendChild(createSvgEl('rect', {
      x: '283.2', y: '135.0', width: '14.6', height: '30.0', rx: '2.4',
      class: 'crown-body',
      fill: 'url(#' + id('crownCyl') + ')',
      stroke: '#303844',
      'stroke-width': '0.95'
    }));

    // Uniform horizontal straight machined flutes clipped to crown profile
    const crownKnurlsEl = createSvgEl('g', { 'clip-path': 'url(#' + id('crownClip') + ')' });
    for (let y = 136.4; y <= 163.8; y += 2.55) {
      crownKnurlsEl.appendChild(createSvgEl('line', {
        x1: '283.8', y1: y.toFixed(2), x2: '296.0', y2: y.toFixed(2),
        stroke: 'rgba(18, 22, 30, 0.60)', 'stroke-width': '1.0'
      }));
      crownKnurlsEl.appendChild(createSvgEl('line', {
        x1: '283.8', y1: (y + 1.05).toFixed(2), x2: '296.0', y2: (y + 1.05).toFixed(2),
        stroke: 'rgba(255, 255, 255, 0.86)', 'stroke-width': '0.70'
      }));
    }
    crownSlideEl.appendChild(crownKnurlsEl);

    // Crisp vertical mirror chamfer along flat outer crown cap
    crownSlideEl.appendChild(createSvgEl('line', {
      x1: '295.8', y1: '136.2', x2: '295.8', y2: '163.8',
      stroke: 'rgba(255,255,255,0.84)', 'stroke-width': '0.88'
    }));
    crownEl.appendChild(crownSlideEl);
    return { crownEl: crownEl, crownSlideEl: crownSlideEl, crownKnurlsEl: crownKnurlsEl };
  }

  function buildRepeaterSlideLever(uid) {
    const id = function (name) { return uid + name; };
    const leverWrapEl = createSvgEl('g', {
      class: 'harmonic-repeater-lever',
      role: 'button',
      'aria-label': '미니트 리피터 슬라이드 레버 — 클릭하거나 아래로 당겨 현재 시각 타종'
    });

    // Generous transparent hit area along 9:15–10:30 case flank
    leverWrapEl.appendChild(createSvgEl('path', {
      class: 'harmonic-lever-hit',
      d: describeSectorPath(CX, CY, 124, 152, 272, 316),
      fill: 'transparent'
    }));

    const leverMotionEl = createSvgEl('g', {
      class: 'harmonic-lever-motion',
      transform: 'rotate(0 150 150)'
    });

    // Sleek low-profile curved slide lever hugging 40mm case contour (285°..307°, thumb lip at ~286°)
    const pTopIn = polar(CX, CY, 130.4, 307.0);
    const pTopOut = polar(CX, CY, 134.8, 305.4);
    const pMidOut = polar(CX, CY, 137.4, 294.5);
    const pCatchTip = polar(CX, CY, 141.6, 286.6);
    const pCatchBase = polar(CX, CY, 139.2, 284.4);
    const pBotIn = polar(CX, CY, 130.6, 284.6);

    const leverBodyD =
      'M ' + pTopIn.x.toFixed(2) + ' ' + pTopIn.y.toFixed(2) +
      ' L ' + pTopOut.x.toFixed(2) + ' ' + pTopOut.y.toFixed(2) +
      ' Q ' + pMidOut.x.toFixed(2) + ' ' + pMidOut.y.toFixed(2) + ' ' + pCatchTip.x.toFixed(2) + ' ' + pCatchTip.y.toFixed(2) +
      ' Q ' + pCatchBase.x.toFixed(2) + ' ' + pCatchBase.y.toFixed(2) + ' ' + pBotIn.x.toFixed(2) + ' ' + pBotIn.y.toFixed(2) +
      ' A 130.6 130.6 0 0 1 ' + pTopIn.x.toFixed(2) + ' ' + pTopIn.y.toFixed(2) + ' Z';

    // Cast shadow beneath lever
    leverMotionEl.appendChild(createSvgEl('path', {
      d: leverBodyD,
      fill: 'rgba(14, 20, 30, 0.28)',
      transform: 'translate(-0.9 1.4)'
    }));

    // Main polished stainless steel slide lever body
    leverMotionEl.appendChild(createSvgEl('path', {
      class: 'harmonic-lever-body',
      d: leverBodyD,
      fill: 'url(#' + id('leverSteel') + ')',
      stroke: '#303846',
      'stroke-width': '0.95',
      'stroke-linejoin': 'round'
    }));

    // Fine radial serrations along the outer edge of the slide lever (forensic grip detail)
    for (let deg = 288.0; deg <= 304.2; deg += 2.2) {
      const sIn = polar(CX, CY, 133.4, deg);
      const sOut = polar(CX, CY, deg < 292 ? 138.6 : 136.0, deg - 0.5);
      leverMotionEl.appendChild(createSvgEl('line', {
        x1: sIn.x.toFixed(2), y1: sIn.y.toFixed(2),
        x2: sOut.x.toFixed(2), y2: sOut.y.toFixed(2),
        stroke: 'rgba(26, 32, 42, 0.52)', 'stroke-width': '0.78'
      }));
      const hIn = polar(CX, CY, 133.6, deg + 0.7);
      const hOut = polar(CX, CY, deg < 292 ? 138.2 : 135.7, deg + 0.2);
      leverMotionEl.appendChild(createSvgEl('line', {
        x1: hIn.x.toFixed(2), y1: hIn.y.toFixed(2),
        x2: hOut.x.toFixed(2), y2: hOut.y.toFixed(2),
        stroke: 'rgba(255, 255, 255, 0.84)', 'stroke-width': '0.52'
      }));
    }

    leverWrapEl.appendChild(leverMotionEl);
    return { leverWrapEl: leverWrapEl, leverMotionEl: leverMotionEl };
  }

  function buildHarmonicSvg(uid) {
    const id = function (name) { return uid + name; };

    const svg = createSvgEl('svg', {
      viewBox: '-16 -16 332 332',
      width: '100%',
      height: '100%',
      preserveAspectRatio: 'xMidYMid meet',
      class: 'no5-svg is-harmonic-caliber',
      role: 'img',
      'aria-label': 'NO.8 HARMONIC — CASPER 미니트 리피터 기계식 시계'
    });

    const defs = createSvgEl('defs');

    // 1. Polished 40mm Stainless Steel Case, Domed Bezel & Curved Lugs Gradients
    const gSteelCase = createSvgEl('linearGradient', { id: id('steelCase'), x1: '10%', y1: '6%', x2: '90%', y2: '94%' });
    [
      ['0%', '#FFFFFF'],
      ['15%', '#DDE3EC'],
      ['30%', '#6A7382'],
      ['46%', '#FAFCFF'],
      ['62%', '#CFD6E0'],
      ['79%', '#525B68'],
      ['92%', '#ECEFF5'],
      ['100%', '#9DA6B4']
    ].forEach(function (s) {
      gSteelCase.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gSteelCase);

    const gBezelDome = createSvgEl('linearGradient', { id: id('bezelDome'), x1: '82%', y1: '8%', x2: '18%', y2: '92%' });
    [
      ['0%', '#4D5664'],
      ['18%', '#F8FAFD'],
      ['36%', '#AEB7C4'],
      ['52%', '#FFFFFF'],
      ['72%', '#757F8E'],
      ['88%', '#E6EBF2'],
      ['100%', '#565F6D']
    ].forEach(function (s) {
      gBezelDome.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gBezelDome);

    const gBezelInner = createSvgEl('linearGradient', { id: id('bezelInner'), x1: '14%', y1: '10%', x2: '86%', y2: '90%' });
    [
      ['0%', '#5C6573'],
      ['35%', '#E4E9F0'],
      ['65%', '#FFFFFF'],
      ['100%', '#495260']
    ].forEach(function (s) {
      gBezelInner.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gBezelInner);

    const gLugTop = createSvgEl('linearGradient', { id: id('lugChrome'), x1: '0%', y1: '0%', x2: '100%', y2: '0%' });
    [
      ['0%', '#434B58'],
      ['22%', '#E8EDF4'],
      ['46%', '#FFFFFF'],
      ['72%', '#9DA6B4'],
      ['100%', '#353C47']
    ].forEach(function (s) {
      gLugTop.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gLugTop);

    const gLeverSteel = createSvgEl('linearGradient', { id: id('leverSteel'), x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
    [
      ['0%', '#FFFFFF'],
      ['28%', '#D5DCE6'],
      ['55%', '#7B8492'],
      ['82%', '#E4E9F0'],
      ['100%', '#4E5764']
    ].forEach(function (s) {
      gLeverSteel.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gLeverSteel);

    const gCrownCyl = createSvgEl('linearGradient', { id: id('crownCyl'), x1: '0%', y1: '0%', x2: '0%', y2: '100%' });
    [['0%', '#363E4A'], ['20%', '#E0E6EF'], ['40%', '#FFFFFF'], ['64%', '#AEB7C5'], ['86%', '#5E6774'], ['100%', '#282E38']].forEach(function (s) {
      gCrownCyl.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gCrownCyl);

    const gCrownNeck = createSvgEl('linearGradient', { id: id('crownNeck'), x1: '0%', y1: '0%', x2: '0%', y2: '100%' });
    [['0%', '#282D35'], ['36%', '#8B94A0'], ['68%', '#4D5562'], ['100%', '#20252D']].forEach(function (s) {
      gCrownNeck.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gCrownNeck);

    // 2. Matte Silver-White Outer Hour Ring & Central Clous de Paris Guilloché Pattern
    const gHourRing = createSvgEl('radialGradient', { id: id('hourRing'), cx: '46%', cy: '38%', r: '72%' });
    [['0%', '#F7F6F2'], ['58%', '#EFEFE9'], ['88%', '#E5E4DD'], ['100%', '#D7D6CE']].forEach(function (s) {
      gHourRing.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gHourRing);

    const gCenterBase = createSvgEl('radialGradient', { id: id('centerBase'), cx: '44%', cy: '36%', r: '68%' });
    [['0%', '#F2F1EC'], ['62%', '#E5E4DE'], ['100%', '#D2D1CA']].forEach(function (s) {
      gCenterBase.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gCenterBase);

    // Precision Clous de Paris (Hobnail pyramid grid) pattern
    const pClous = createSvgEl('pattern', {
      id: id('clousDeParis'),
      width: '5.4',
      height: '5.4',
      patternUnits: 'userSpaceOnUse'
    });
    // 4-facet pyramid inside each 5.4x5.4 tile (center apex at 2.7, 2.7)
    pClous.appendChild(createSvgEl('polygon', { points: '0,0 5.4,0 2.7,2.7', fill: 'rgba(255,255,255,0.68)' }));
    pClous.appendChild(createSvgEl('polygon', { points: '0,0 2.7,2.7 0,5.4', fill: 'rgba(244,244,240,0.42)' }));
    pClous.appendChild(createSvgEl('polygon', { points: '5.4,0 5.4,5.4 2.7,2.7', fill: 'rgba(130,136,146,0.22)' }));
    pClous.appendChild(createSvgEl('polygon', { points: '0,5.4 2.7,2.7 5.4,5.4', fill: 'rgba(92,98,108,0.28)' }));
    // Subtle apex glint
    pClous.appendChild(createSvgEl('circle', { cx: '2.7', cy: '2.7', r: '0.45', fill: 'rgba(255,255,255,0.85)' }));
    defs.appendChild(pClous);

    // Fine frosted silver grain overlay
    const pGrain = createSvgEl('pattern', { id: id('silverGrain'), width: '4', height: '4', patternUnits: 'userSpaceOnUse' });
    pGrain.appendChild(createSvgEl('circle', { cx: '1', cy: '1', r: '0.4', fill: 'rgba(115,120,128,0.08)' }));
    pGrain.appendChild(createSvgEl('circle', { cx: '3', cy: '3', r: '0.35', fill: 'rgba(255,255,255,0.34)' }));
    defs.appendChild(pGrain);

    const gDialAO = createSvgEl('radialGradient', { id: id('dialAO'), cx: '50%', cy: '50%', r: '50%' });
    [['0%', 'rgba(15,23,42,0)'], ['88%', 'rgba(15,23,42,0)'], ['95%', 'rgba(15,23,42,0.07)'], ['100%', 'rgba(15,23,42,0.25)']].forEach(function (s) {
      gDialAO.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gDialAO);

    // 3. Warm CASPER Rose-Bronze Baseplate & Perlage Pattern (inside 9:30 Repeater Arch Cutout)
    const gRoseGold = createSvgEl('linearGradient', { id: id('roseGold'), x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
    [
      ['0%', '#F5C9AA'],
      ['32%', '#E4AD89'],
      ['68%', '#C88962'],
      ['100%', '#9E623E']
    ].forEach(function (s) {
      gRoseGold.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gRoseGold);

    const pRosePerlage = createSvgEl('pattern', { id: id('rosePerlage'), width: '6.2', height: '5.4', patternUnits: 'userSpaceOnUse' });
    [
      [3.1, 2.7], [0, 0], [6.2, 0], [0, 5.4], [6.2, 5.4]
    ].forEach(function (pt) {
      pRosePerlage.appendChild(createSvgEl('circle', {
        cx: pt[0], cy: pt[1], r: '2.9',
        fill: 'rgba(255, 232, 212, 0.24)',
        stroke: 'rgba(118, 64, 34, 0.36)',
        'stroke-width': '0.45'
      }));
      pRosePerlage.appendChild(createSvgEl('circle', {
        cx: pt[0], cy: pt[1], r: '1.5',
        fill: 'none',
        stroke: 'rgba(255, 240, 226, 0.38)',
        'stroke-width': '0.35'
      }));
    });
    defs.appendChild(pRosePerlage);

    // 4. Black-Polished (Poli Noir) Mirror Steel Hammer & Flat Scythe Gong Gradients
    const gPoliNoir = createSvgEl('linearGradient', { id: id('poliNoir'), x1: '12%', y1: '8%', x2: '88%', y2: '94%' });
    [
      ['0%', '#090B0F'],
      ['22%', '#242A34'],
      ['44%', '#9EA7B4'],
      ['56%', '#FFFFFF'],
      ['68%', '#DCE2EC'],
      ['84%', '#3A424E'],
      ['100%', '#0B0E14']
    ].forEach(function (s) {
      gPoliNoir.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gPoliNoir);

    const gGongSteel = createSvgEl('linearGradient', { id: id('gongSteel'), x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
    [['0%', '#2A303B'], ['35%', '#C8D0DC'], ['60%', '#FFFFFF'], ['85%', '#5C6574'], ['100%', '#1E242D']].forEach(function (s) {
      gGongSteel.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gGongSteel);

    const gCutoutBevel = createSvgEl('linearGradient', { id: id('cutoutBevel'), x1: '10%', y1: '0%', x2: '90%', y2: '100%' });
    [['0%', '#585F6B'], ['45%', '#D8DCE3'], ['78%', '#FFFFFF'], ['100%', '#A2AAB6']].forEach(function (s) {
      gCutoutBevel.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gCutoutBevel);

    // 5. Recessed Subdial (7:30) & Power Reserve Fan (3:00) Gradients
    const gSubDial = createSvgEl('radialGradient', { id: id('subDial'), cx: '58%', cy: '60%', r: '64%' });
    [['0%', '#F7F6F1'], ['72%', '#ECEBE4'], ['100%', '#DCDAD1']].forEach(function (s) {
      gSubDial.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gSubDial);

    const gPrFan = createSvgEl('linearGradient', { id: id('prFan'), x1: '10%', y1: '10%', x2: '90%', y2: '90%' });
    [['0%', '#DFDED6'], ['30%', '#EEEDE7'], ['72%', '#F6F5F0'], ['100%', '#EAE9E2']].forEach(function (s) {
      gPrFan.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gPrFan);

    // 6. Flame-Tempered Royal Blue Feuille (Leaf) Steel Hands (userSpaceOnUse prevents Safari 0-width bug)
    const gBluedHand = createSvgEl('linearGradient', {
      id: id('bluedHand'),
      gradientUnits: 'userSpaceOnUse',
      x1: '70', y1: '40', x2: '230', y2: '240'
    });
    [
      ['0%', '#2B68C8'],
      ['32%', '#14418B'],
      ['58%', '#0C2D66'],
      ['80%', '#2259B3'],
      ['100%', '#08214D']
    ].forEach(function (s) {
      gBluedHand.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gBluedHand);

    const gBluedHub = createSvgEl('radialGradient', { id: id('bluedHub'), cx: '36%', cy: '32%', r: '70%' });
    [['0%', '#3B82E6'], ['48%', '#144594'], ['82%', '#0A2B60'], ['100%', '#051838']].forEach(function (s) {
      gBluedHub.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gBluedHub);

    const gPinionSteel = createSvgEl('radialGradient', { id: id('pinionSteel'), cx: '34%', cy: '30%', r: '72%' });
    [['0%', '#F6F8FB'], ['55%', '#C6D0DE'], ['100%', '#7C8798']].forEach(function (s) {
      gPinionSteel.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gPinionSteel);

    // 7. AR Sapphire Crystal Reflection
    const gGlassAR = createSvgEl('linearGradient', { id: id('glassAR'), x1: '8%', y1: '4%', x2: '92%', y2: '96%' });
    [
      ['0%', 'rgba(255,255,255,0.20)'],
      ['18%', 'rgba(186,218,255,0.06)'],
      ['34%', 'rgba(255,255,255,0)'],
      ['54%', 'rgba(147,197,253,0.03)'],
      ['100%', 'rgba(15,23,42,0.06)']
    ].forEach(function (s) {
      gGlassAR.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(gGlassAR);

    // 8. Clip Paths (all unique uid; zero SVG <filter> for smooth 60fps mobile/desktop rendering)
    const clipDial = createSvgEl('clipPath', { id: id('dialClip') });
    clipDial.appendChild(createSvgEl('circle', { cx: CX, cy: CY, r: '114.2' }));
    defs.appendChild(clipDial);

    const clipCenter = createSvgEl('clipPath', { id: id('centerClip') });
    clipCenter.appendChild(createSvgEl('circle', { cx: CX, cy: CY, r: '79.6' }));
    defs.appendChild(clipCenter);

    const clipCrown = createSvgEl('clipPath', { id: id('crownClip') });
    clipCrown.appendChild(createSvgEl('rect', { x: '283.2', y: '135.0', width: '14.6', height: '30.0', rx: '2.4' }));
    defs.appendChild(clipCrown);

    // Stepped Oval-Arch Repeater Cutout (9:30 gallery: crisp symmetrical oval arch framing gong & hammer)
    const cutoutOuterD =
      'M 66.2,135.4 ' +
      'C 66.2,124.2 84.4,121.0 100.6,124.0 ' +
      'C 110.2,125.8 114.8,131.6 113.2,141.6 ' +
      'C 111.6,151.6 104.0,159.4 93.4,158.2 ' +
      'C 79.4,156.6 66.2,147.6 66.2,135.4 Z';
    const cutoutD =
      'M 68.4,135.6 ' +
      'C 68.4,126.2 84.8,123.3 99.6,126.0 ' +
      'C 107.8,127.6 112.0,132.6 110.6,141.2 ' +
      'C 109.2,149.8 102.6,156.4 93.4,155.4 ' +
      'C 80.8,154.0 68.4,146.2 68.4,135.6 Z';

    const clipCutout = createSvgEl('clipPath', { id: id('cutoutClip') });
    clipCutout.appendChild(createSvgEl('path', { d: cutoutD }));
    defs.appendChild(clipCutout);

    svg.appendChild(defs);

    // =========================================================================
    // LAYER 2: 3h Straight-Fluted Crown & 9:30–10:00 Left Repeater Slide Lever
    // =========================================================================
    const crownBuilt = buildFlutedCrown(uid);
    const leverBuilt = buildRepeaterSlideLever(uid);
    svg.appendChild(crownBuilt.crownEl);
    svg.appendChild(leverBuilt.leverWrapEl);

    const dialClickableEl = createSvgEl('g', { class: 'dial-clickable' });

    // =========================================================================
    // LAYER 3: 40mm Mirror-Polished Steel Case & Domed Bezel
    // (Largest filled <circle> is r=132.0 -> 1:1 anchorCasebackToWatch lock!)
    // =========================================================================
    // Subtle outer elevation drop shadow (ellipse keeps primary <circle r="132.0"> exact for caseback anchor)
    dialClickableEl.appendChild(createSvgEl('ellipse', {
      cx: (CX + 0.9).toFixed(1), cy: (CY + 1.6).toFixed(1), rx: '132.0', ry: '132.0',
      fill: 'rgba(16, 22, 34, 0.22)', 'pointer-events': 'none'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '132.0',
      fill: 'url(#' + id('steelCase') + ')',
      stroke: '#2F3744',
      'stroke-width': '1.25'
    }));
    // Smooth domed polished bezel band
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '126.4',
      fill: 'url(#' + id('bezelDome') + ')',
      stroke: 'rgba(28, 34, 44, 0.44)',
      'stroke-width': '0.9'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '123.6',
      fill: 'none', stroke: 'rgba(255, 255, 255, 0.90)', 'stroke-width': '1.15'
    }));
    // Inner bezel lip framing the silver dial
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '117.4',
      fill: 'url(#' + id('bezelInner') + ')',
      stroke: 'rgba(32, 38, 48, 0.48)',
      'stroke-width': '0.85'
    }));
    // Outer dial opening
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '114.2',
      fill: 'url(#' + id('hourRing') + ')',
      stroke: '#465060',
      'stroke-width': '0.85',
      class: 'harmonic-dial-face'
    }));

    const dialInner = createSvgEl('g', { 'clip-path': 'url(#' + id('dialClip') + ')' });
    dialInner.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '114.2', fill: 'url(#' + id('silverGrain') + ')', opacity: '0.62', 'pointer-events': 'none'
    }));

    // =========================================================================
    // LAYER 4: Recessed Central Clous de Paris (Hobnail) Guilloché Medallion
    // =========================================================================
    const centerG = createSvgEl('g', { 'clip-path': 'url(#' + id('centerClip') + ')' });
    centerG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '79.6', fill: 'url(#' + id('centerBase') + ')'
    }));
    centerG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '79.6', fill: 'url(#' + id('clousDeParis') + ')'
    }));
    // Subtle inner depth shadow cast by the raised outer hour ring onto the guilloché
    centerG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '79.2', fill: 'none', stroke: 'rgba(32, 38, 48, 0.24)', 'stroke-width': '1.8'
    }));
    dialInner.appendChild(centerG);
    // Crisp bright edge highlight on the raised hour-ring inner lip
    dialInner.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '80.1', fill: 'none', stroke: 'rgba(255, 255, 255, 0.85)', 'stroke-width': '0.9'
    }));

    // =========================================================================
    // LAYER 5: Royal Blue Railroad Minute Track + Bold 5-Minute Square Markers
    // =========================================================================
    const ROYAL_BLUE = '#153A7A';
    const trackG = createSvgEl('g', { class: 'harmonic-minute-track' });
    trackG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '110.8', fill: 'none', stroke: ROYAL_BLUE, 'stroke-width': '0.72'
    }));
    trackG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '106.2', fill: 'none', stroke: ROYAL_BLUE, 'stroke-width': '0.72'
    }));
    for (let m = 0; m < 60; m++) {
      const deg = m * 6;
      const isFive = m % 5 === 0;
      const p1 = polar(CX, CY, 106.2, deg);
      const p2 = polar(CX, CY, 110.8, deg);
      trackG.appendChild(createSvgEl('line', {
        x1: p1.x.toFixed(2), y1: p1.y.toFixed(2),
        x2: p2.x.toFixed(2), y2: p2.y.toFixed(2),
        stroke: ROYAL_BLUE,
        'stroke-width': isFive ? '2.55' : '0.68',
        'stroke-linecap': 'butt'
      }));
    }
    dialInner.appendChild(trackG);

    // =========================================================================
    // LAYER 6: Radially Oriented Royal Blue Art Deco Serif Numerals (3 omitted!)
    // =========================================================================
    const numeralsG = createSvgEl('g', { class: 'harmonic-numerals' });
    const numeralSpecs = [
      { label: '12', deg: 0,   r: 92.8, size: 19.2 },
      { label: '1',  deg: 30,  r: 93.0, size: 19.0 },
      { label: '2',  deg: 60,  r: 93.2, size: 19.0 },
      // 3 is omitted — 3 o'clock is the 56-hour power reserve pivot!
      { label: '4',  deg: 120, r: 93.2, size: 19.0 },
      { label: '5',  deg: 150, r: 93.0, size: 19.0 },
      { label: '6',  deg: 180, r: 93.0, size: 19.0 },
      { label: '7',  deg: 210, r: 93.0, size: 19.0 },
      { label: '8',  deg: 240, r: 93.0, size: 19.0 },
      { label: '9',  deg: 271, r: 93.6, size: 18.6 },
      { label: '10', deg: 302, r: 93.6, size: 17.6 },
      { label: '11', deg: 331, r: 92.8, size: 18.0 }
    ];
    numeralSpecs.forEach(function (n) {
      const pt = polar(CX, CY, n.r, n.deg);
      const t = createSvgEl('text', {
        x: pt.x.toFixed(2),
        y: pt.y.toFixed(2),
        transform: 'rotate(' + n.deg + ' ' + pt.x.toFixed(2) + ' ' + pt.y.toFixed(2) + ')',
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        fill: ROYAL_BLUE,
        'font-family': '"Didot", "Bodoni MT", "Palatino Linotype", "Georgia", serif',
        'font-size': String(n.size),
        'font-weight': '700',
        'letter-spacing': n.label.length > 1 ? '-0.6' : '0'
      });
      t.textContent = n.label;
      numeralsG.appendChild(t);
    });
    dialInner.appendChild(numeralsG);

    // =========================================================================
    // LAYER 7: 12 o'clock Softly Arched Matte Silver Brand Plaque ("CASPER / NO.8 HARMONIC")
    // =========================================================================
    const cartG = createSvgEl('g', { class: 'harmonic-cartouche' });
    const archPlaqueD =
      'M 115.4,85.2 Q 150.0,78.4 184.6,85.2 ' +
      'Q 188.6,86.2 188.6,90.4 L 188.6,99.4 ' +
      'Q 188.6,103.6 184.6,104.6 ' +
      'Q 150.0,111.0 115.4,104.6 ' +
      'Q 111.4,103.6 111.4,99.4 L 111.4,90.4 ' +
      'Q 111.4,86.2 115.4,85.2 Z';
    const archPlaqueInD =
      'M 116.4,86.3 Q 150.0,79.8 183.6,86.3 ' +
      'Q 187.2,87.2 187.2,90.8 L 187.2,99.0 ' +
      'Q 187.2,102.6 183.6,103.5 ' +
      'Q 150.0,109.6 116.4,103.5 ' +
      'Q 112.8,102.6 112.8,99.0 L 112.8,90.8 ' +
      'Q 112.8,87.2 116.4,86.3 Z';
    cartG.appendChild(createSvgEl('path', {
      d: archPlaqueD,
      fill: 'rgba(28, 34, 46, 0.14)',
      transform: 'translate(0.5 0.9)'
    }));
    cartG.appendChild(createSvgEl('path', {
      d: archPlaqueD,
      fill: '#F1F0EB',
      stroke: 'rgba(128, 134, 144, 0.48)',
      'stroke-width': '0.68'
    }));
    cartG.appendChild(createSvgEl('path', {
      d: archPlaqueInD,
      fill: 'none',
      stroke: 'rgba(255, 255, 255, 0.88)',
      'stroke-width': '0.60'
    }));
    const brandLine1 = createSvgEl('text', {
      x: CX, y: '92.4',
      'text-anchor': 'middle',
      fill: ROYAL_BLUE,
      'font-family': '"Didot", "Bodoni MT", "Georgia", serif',
      'font-size': '10.2',
      'font-weight': '700',
      'letter-spacing': '1.6'
    });
    brandLine1.textContent = 'CASPER';
    cartG.appendChild(brandLine1);

    const brandLine2 = createSvgEl('text', {
      x: CX, y: '101.6',
      'text-anchor': 'middle',
      fill: ROYAL_BLUE,
      'font-family': '"Avenir Next", "DIN Alternate", "Helvetica Neue", sans-serif',
      'font-size': '6.1',
      'font-weight': '700',
      'letter-spacing': '0.95'
    });
    brandLine2.textContent = 'NO.8 HARMONIC';
    cartG.appendChild(brandLine2);
    dialInner.appendChild(cartG);

    // =========================================================================
    // LAYER 8: 9:30 Stepped Oval-Arch Repeater Cutout Aperture
    //   Upper: Warm Rose-Bronze Perlage Baseplate
    //   Lower: Flat Steel Gong + Poli Noir Mirror Steel Hammer
    // =========================================================================
    const cutoutWrap = createSvgEl('g', { class: 'harmonic-repeater-cutout' });

    // Outer stepped chamfered oval-arch bezel ring
    cutoutWrap.appendChild(createSvgEl('path', {
      d: cutoutOuterD,
      fill: 'url(#' + id('cutoutBevel') + ')',
      stroke: 'rgba(66, 74, 86, 0.56)',
      'stroke-width': '0.78',
      'stroke-linejoin': 'round'
    }));
    // Inner stepped recess lip
    cutoutWrap.appendChild(createSvgEl('path', {
      d: cutoutD,
      fill: '#232830',
      stroke: 'rgba(255, 255, 255, 0.86)',
      'stroke-width': '1.35',
      'stroke-linejoin': 'round'
    }));

    const cutoutInterior = createSvgEl('g', { 'clip-path': 'url(#' + id('cutoutClip') + ')' });
    // Deep recessed shadow backing
    cutoutInterior.appendChild(createSvgEl('rect', {
      x: '64', y: '122', width: '52', height: '40', fill: '#1A1E24'
    }));
    // Upper interior: Warm Rose-Bronze Perlage plate
    cutoutInterior.appendChild(createSvgEl('path', {
      d: 'M 64,122 L 116,122 L 116,144 Q 90,141 64,132 Z',
      fill: 'url(#' + id('roseGold') + ')'
    }));
    cutoutInterior.appendChild(createSvgEl('path', {
      d: 'M 64,122 L 116,122 L 116,144 Q 90,141 64,132 Z',
      fill: 'url(#' + id('rosePerlage') + ')'
    }));
    // Tiny steel stud & rose-gold recess detail peeking in upper right of cutout
    cutoutInterior.appendChild(createSvgEl('circle', {
      cx: '101.8', cy: '132.4', r: '3.2', fill: 'rgba(92,48,22,0.38)'
    }));
    cutoutInterior.appendChild(createSvgEl('circle', {
      cx: '101.8', cy: '132.4', r: '2.1', fill: 'url(#' + id('gongSteel') + ')', stroke: '#4A2C1B', 'stroke-width': '0.45'
    }));
    // Lower dark recess cavity behind gong & hammer
    cutoutInterior.appendChild(createSvgEl('path', {
      d: 'M 64,132 Q 90,140 116,143 L 116,162 L 64,162 Z',
      fill: '#14171D'
    }));

    // Flat Scythe Steel Gong rim hugging the lower arc of the aperture
    const gongRimEl = createSvgEl('path', {
      class: 'harmonic-gong-rim',
      d: 'M 67.4,136.6 C 75.5,142.8 85.4,149.4 98.4,156.6 L 103.8,153.8 C 91.2,147.0 81.4,140.4 71.2,133.4 Z',
      fill: 'url(#' + id('gongSteel') + ')',
      stroke: '#222832',
      'stroke-width': '0.55'
    });
    cutoutInterior.appendChild(gongRimEl);
    // Bright resonance glint along gong edge (flashes briefly on strike)
    const gongGlintEl = createSvgEl('path', {
      class: 'harmonic-gong-glint',
      d: 'M 71.0,135.2 C 79.4,141.6 88.8,147.8 100.6,154.2',
      fill: 'none',
      stroke: '#FFFFFF',
      'stroke-width': '1.25',
      'stroke-linecap': 'round',
      opacity: '0.35'
    });
    cutoutInterior.appendChild(gongGlintEl);

    // Poli Noir (Black-Polished) Mirror Steel Repeater Hammer (pivots at HAM_PX, HAM_PY)
    const hammerGroupEl = createSvgEl('g', {
      class: 'harmonic-hammer',
      transform: 'rotate(0 ' + HAM_PX + ' ' + HAM_PY + ')'
    });
    const hammerD = 'M 75.8,131.6 ' +
      'Q 92.0,135.2 108.4,137.4 ' +
      'Q 111.0,138.0 110.2,141.2 ' +
      'L 103.6,152.2 ' +
      'Q 101.6,154.6 98.2,152.8 ' +
      'C 88.6,147.8 79.8,142.2 72.8,136.2 ' +
      'Q 71.6,134.8 72.8,133.0 ' +
      'Q 74.0,131.2 75.8,131.6 Z';
    // Hammer cast shadow inside aperture
    hammerGroupEl.appendChild(createSvgEl('path', {
      d: hammerD, fill: 'rgba(0, 0, 0, 0.55)', transform: 'translate(0.9 1.6)'
    }));
    // Poli Noir dramatic black-silver-white mirror finish body
    hammerGroupEl.appendChild(createSvgEl('path', {
      d: hammerD,
      fill: 'url(#' + id('poliNoir') + ')',
      stroke: '#161B23',
      'stroke-width': '0.65',
      'stroke-linejoin': 'round'
    }));
    // Specular mirror bevel highlight along hammer top edge
    hammerGroupEl.appendChild(createSvgEl('path', {
      d: 'M 75.4,132.4 Q 91.2,135.8 107.2,138.0',
      fill: 'none', stroke: 'rgba(255,255,255,0.92)', 'stroke-width': '0.75', 'stroke-linecap': 'round'
    }));
    // Hammer striking nose highlight
    hammerGroupEl.appendChild(createSvgEl('path', {
      d: 'M 74.0,135.4 C 81.4,141.4 89.8,146.6 99.0,151.6',
      fill: 'none', stroke: 'rgba(220,232,248,0.68)', 'stroke-width': '0.6', 'stroke-linecap': 'round'
    }));
    cutoutInterior.appendChild(hammerGroupEl);

    // Inner bevel depth shadow cast around top-left edge of aperture wall
    cutoutInterior.appendChild(createSvgEl('path', {
      d: cutoutD,
      fill: 'none',
      stroke: 'rgba(12, 16, 24, 0.55)',
      'stroke-width': '2.4',
      transform: 'translate(0.7 1.1)'
    }));
    cutoutWrap.appendChild(cutoutInterior);

    // Fine polished metallic inner frame rim
    cutoutWrap.appendChild(createSvgEl('path', {
      d: cutoutD,
      fill: 'none',
      stroke: '#555E6B',
      'stroke-width': '0.72',
      'stroke-linejoin': 'round'
    }));
    dialInner.appendChild(cutoutWrap);

    // =========================================================================
    // LAYER 9: 3 o'clock 56-Hour Fan Power Reserve Window (0 · 14 · 28 · 42 · 56)
    // =========================================================================
    const prG = createSvgEl('g', { class: 'harmonic-power-reserve' });
    // Fan geometry: rounded pivot cap at (PR_PX, PR_PY), tangent rays opening leftward to concave arc
    const prTopPt = polar(PR_PX, PR_PY, PR_ARC_R, 270 + 38);   // upper-left end (308° from pivot)
    const prBotPt = polar(PR_PX, PR_PY, PR_ARC_R, 270 - 38);   // lower-left end (232° from pivot)
    const prApexTop = polar(PR_PX, PR_PY, 7.4, 38);            // smooth right-top tangent on r=7.4 cap
    const prApexBot = polar(PR_PX, PR_PY, 7.4, 142);           // smooth right-bottom tangent on r=7.4 cap

    const prFanD =
      'M ' + prTopPt.x.toFixed(2) + ' ' + prTopPt.y.toFixed(2) +
      ' L ' + prApexTop.x.toFixed(2) + ' ' + prApexTop.y.toFixed(2) +
      ' A 7.4 7.4 0 0 1 ' + prApexBot.x.toFixed(2) + ' ' + prApexBot.y.toFixed(2) +
      ' L ' + prBotPt.x.toFixed(2) + ' ' + prBotPt.y.toFixed(2) +
      ' A ' + PR_ARC_R.toFixed(2) + ' ' + PR_ARC_R.toFixed(2) + ' 0 0 1 ' + prTopPt.x.toFixed(2) + ' ' + prTopPt.y.toFixed(2) + ' Z';

    // Sunken fan well + crisp chamfer rim
    prG.appendChild(createSvgEl('path', {
      d: prFanD,
      fill: 'url(#' + id('prFan') + ')',
      stroke: 'rgba(255, 255, 255, 0.90)',
      'stroke-width': '1.6',
      'stroke-linejoin': 'round'
    }));
    prG.appendChild(createSvgEl('path', {
      d: prFanD,
      fill: 'none',
      stroke: 'rgba(72, 78, 88, 0.34)',
      'stroke-width': '0.75',
      'stroke-linejoin': 'round'
    }));

    // Left concave arc scale labels: 0 · 14 · 28 · 42 · 56 (top to bottom) + intermediate dots
    const prScaleStops = [
      { label: '0',  deg: 302.5 },
      { label: '14', deg: 286.25 },
      { label: '28', deg: 270.0 },
      { label: '42', deg: 253.75 },
      { label: '56', deg: 237.5 }
    ];
    const prDotAngles = [294.4, 278.1, 261.9, 245.6];
    prDotAngles.forEach(function (d) {
      const pt = polar(PR_PX, PR_PY, PR_ARC_R - 6.0, d);
      prG.appendChild(createSvgEl('circle', {
        cx: pt.x.toFixed(2), cy: pt.y.toFixed(2), r: '0.85', fill: ROYAL_BLUE
      }));
    });
    prScaleStops.forEach(function (st) {
      const pt = polar(PR_PX, PR_PY, PR_ARC_R - 6.8, st.deg);
      const t = createSvgEl('text', {
        x: pt.x.toFixed(2),
        y: pt.y.toFixed(2),
        transform: 'rotate(' + (st.deg - 360).toFixed(1) + ' ' + pt.x.toFixed(2) + ' ' + pt.y.toFixed(2) + ')',
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        fill: ROYAL_BLUE,
        'font-family': '"Didot", "Georgia", serif',
        'font-size': '5.8',
        'font-weight': '700'
      });
      t.textContent = st.label;
      prG.appendChild(t);
    });

    // Power Reserve miniature flame-blued Feuille (leaf) hand (at 0° rotation points straight left along -X toward '28')
    const prHandEl = createSvgEl('g', {
      class: 'harmonic-pr-hand',
      transform: 'rotate(0 ' + PR_PX + ' ' + PR_PY + ')'
    });
    const prLeafD =
      'M 196.0,150.0 ' +
      'C 206.5,148.5 216.8,147.6 225.2,148.4 ' +
      'C 229.6,148.8 232.6,149.2 235.5,149.2 ' +
      'L 239.8,149.5 L 239.8,150.5 L 235.5,150.8 ' +
      'C 232.6,150.8 229.6,151.2 225.2,151.6 ' +
      'C 216.8,152.4 206.5,151.5 196.0,150.0 Z';
    prHandEl.appendChild(createSvgEl('path', {
      d: prLeafD,
      fill: 'rgba(10, 20, 38, 0.24)',
      transform: 'translate(0.7, 1.1)'
    }));
    prHandEl.appendChild(createSvgEl('path', {
      d: prLeafD,
      fill: 'url(#' + id('bluedHand') + ')',
      stroke: '#071E46',
      'stroke-width': '0.3'
    }));
    prHandEl.appendChild(createSvgEl('circle', {
      cx: PR_PX, cy: PR_PY, r: '2.75',
      fill: 'url(#' + id('bluedHub') + ')', stroke: '#071E46', 'stroke-width': '0.35'
    }));
    prHandEl.appendChild(createSvgEl('circle', {
      cx: PR_PX, cy: PR_PY, r: '1.25',
      fill: '#DCE4F0', stroke: '#092452', 'stroke-width': '0.32'
    }));
    prG.appendChild(prHandEl);
    dialInner.appendChild(prG);

    // =========================================================================
    // LAYER 10: 7:30 Sunken Concentric-Lathe Small Seconds Subdial
    // =========================================================================
    const subG = createSvgEl('g', { class: 'harmonic-small-seconds' });
    subG.appendChild(createSvgEl('circle', {
      cx: SSX, cy: SSY, r: (SS_R + 0.7).toFixed(2),
      fill: 'none', stroke: 'rgba(255, 255, 255, 0.92)', 'stroke-width': '1.0'
    }));
    subG.appendChild(createSvgEl('circle', {
      cx: SSX, cy: SSY, r: SS_R.toFixed(2),
      fill: 'url(#' + id('subDial') + ')',
      stroke: 'rgba(62, 70, 82, 0.36)',
      'stroke-width': '0.75'
    }));
    // Concentric lathe guilloché grooves
    for (let r = 4.2; r <= 19.6; r += 2.2) {
      subG.appendChild(createSvgEl('circle', {
        cx: SSX, cy: SSY, r: r.toFixed(1),
        fill: 'none', stroke: 'rgba(65, 72, 82, 0.08)', 'stroke-width': '0.35'
      }));
    }
    // Royal Blue miniature railroad track inside 7:30 subdial
    subG.appendChild(createSvgEl('circle', {
      cx: SSX, cy: SSY, r: '23.0', fill: 'none', stroke: ROYAL_BLUE, 'stroke-width': '0.52'
    }));
    subG.appendChild(createSvgEl('circle', {
      cx: SSX, cy: SSY, r: '20.4', fill: 'none', stroke: ROYAL_BLUE, 'stroke-width': '0.52'
    }));
    for (let s = 0; s < 60; s++) {
      const deg = s * 6;
      const isFive = s % 5 === 0;
      const p1 = polar(SSX, SSY, 20.4, deg);
      const p2 = polar(SSX, SSY, 23.0, deg);
      subG.appendChild(createSvgEl('line', {
        x1: p1.x.toFixed(2), y1: p1.y.toFixed(2),
        x2: p2.x.toFixed(2), y2: p2.y.toFixed(2),
        stroke: ROYAL_BLUE,
        'stroke-width': isFive ? '1.35' : '0.42'
      }));
    }

    // Flame-Blued Small-Seconds Hand with Clean Straight Steel Counterweight Tail
    const secHandEl = createSvgEl('g', {
      class: 'harmonic-sec-hand',
      transform: 'rotate(0 ' + SSX + ' ' + SSY + ')'
    });
    const secPts =
      (SSX - 0.95).toFixed(2) + ',' + (SSY + 7.6).toFixed(2) + ' ' +
      (SSX - 0.72).toFixed(2) + ',' + SSY.toFixed(2) + ' ' +
      (SSX - 0.34).toFixed(2) + ',' + (SSY - 19.6).toFixed(2) + ' ' +
      SSX.toFixed(2) + ',' + (SSY - 21.8).toFixed(2) + ' ' +
      (SSX + 0.34).toFixed(2) + ',' + (SSY - 19.6).toFixed(2) + ' ' +
      (SSX + 0.72).toFixed(2) + ',' + SSY.toFixed(2) + ' ' +
      (SSX + 0.95).toFixed(2) + ',' + (SSY + 7.6).toFixed(2);
    secHandEl.appendChild(createSvgEl('polygon', {
      points: secPts,
      fill: 'rgba(10, 20, 38, 0.24)',
      transform: 'translate(0.7, 1.0)'
    }));
    // Tapered front pointer + straight tapered blued steel counterweight
    secHandEl.appendChild(createSvgEl('polygon', {
      points: secPts,
      fill: 'url(#' + id('bluedHand') + ')',
      stroke: '#071E46',
      'stroke-width': '0.24'
    }));
    // Subtle steel counterweight cap tip & clean pivot boss
    secHandEl.appendChild(createSvgEl('line', {
      x1: SSX, y1: (SSY + 1.8).toFixed(2), x2: SSX, y2: (SSY + 7.1).toFixed(2),
      stroke: 'rgba(218, 232, 250, 0.65)', 'stroke-width': '0.52'
    }));
    secHandEl.appendChild(createSvgEl('circle', {
      cx: SSX, cy: SSY, r: '2.75',
      fill: 'url(#' + id('bluedHub') + ')', stroke: '#061D45', 'stroke-width': '0.42'
    }));
    secHandEl.appendChild(createSvgEl('circle', {
      cx: SSX, cy: SSY, r: '1.1', fill: '#E4EAF4'
    }));
    subG.appendChild(secHandEl);
    dialInner.appendChild(subG);

    // =========================================================================
    // LAYER 11: Central Flame-Tempered Royal Blue Feuille (Leaf) Hands & Steel Pinion Cap
    // =========================================================================
    // Hour Hand: Sculpted Royal Blue Feuille (leaf) — swells gracefully at midsection, tapers cleanly to both ends
    const hourHandEl = createSvgEl('g', {
      class: 'harmonic-hour-hand',
      transform: 'rotate(0 150 150)'
    });
    const hourLeafD =
      'M 150.00,82.00 ' +
      'C 151.60,97.50 154.05,112.50 153.85,126.50 ' +
      'C 153.65,137.00 152.10,144.40 151.35,149.40 ' +
      'L 150.90,159.20 L 149.10,159.20 L 148.65,149.40 ' +
      'C 147.90,144.40 146.35,137.00 146.15,126.50 ' +
      'C 145.95,112.50 148.40,97.50 150.00,82.00 Z';
    hourHandEl.appendChild(createSvgEl('path', {
      d: hourLeafD,
      fill: 'rgba(10, 18, 34, 0.26)',
      transform: 'translate(1.0, 1.7)'
    }));
    hourHandEl.appendChild(createSvgEl('path', {
      d: hourLeafD,
      fill: 'url(#' + id('bluedHand') + ')',
      stroke: '#071E46',
      'stroke-width': '0.35',
      'stroke-linejoin': 'round'
    }));
    hourHandEl.appendChild(createSvgEl('path', {
      d: 'M 149.65,88.0 C 148.20,104.0 147.30,118.0 148.10,137.5',
      fill: 'none', stroke: 'rgba(188, 224, 255, 0.46)', 'stroke-width': '0.52', 'stroke-linecap': 'round'
    }));
    dialInner.appendChild(hourHandEl);

    // Minute Hand: Slender Elongated Royal Blue Feuille (leaf) reaching railroad minute track (y=42.8)
    const minHandEl = createSvgEl('g', {
      class: 'harmonic-min-hand',
      transform: 'rotate(0 150 150)'
    });
    const minLeafD =
      'M 150.00,42.80 ' +
      'C 151.25,66.00 153.25,92.00 153.10,114.50 ' +
      'C 152.95,131.50 151.85,142.80 151.15,149.40 ' +
      'L 150.75,161.40 L 149.25,161.40 L 148.85,149.40 ' +
      'C 148.15,142.80 147.05,131.50 146.90,114.50 ' +
      'C 146.75,92.00 148.75,66.00 150.00,42.80 Z';
    minHandEl.appendChild(createSvgEl('path', {
      d: minLeafD,
      fill: 'rgba(10, 18, 34, 0.28)',
      transform: 'translate(1.2, 2.0)'
    }));
    minHandEl.appendChild(createSvgEl('path', {
      d: minLeafD,
      fill: 'url(#' + id('bluedHand') + ')',
      stroke: '#071E46',
      'stroke-width': '0.32',
      'stroke-linejoin': 'round'
    }));
    minHandEl.appendChild(createSvgEl('path', {
      d: 'M 149.72,49.5 C 148.55,75.0 147.85,101.0 148.45,136.0',
      fill: 'none', stroke: 'rgba(194, 228, 255, 0.48)', 'stroke-width': '0.46', 'stroke-linecap': 'round'
    }));
    dialInner.appendChild(minHandEl);

    // Compact Blued Hub Ring (r=4.2) + Neat Polished Steel Center Pinion Cap (r=2.6)
    const hubG = createSvgEl('g', { class: 'harmonic-center-pinion' });
    hubG.appendChild(createSvgEl('circle', {
      cx: (CX + 0.7).toFixed(1), cy: (CY + 1.1).toFixed(1), r: '4.2',
      fill: 'rgba(10, 18, 34, 0.24)', 'pointer-events': 'none'
    }));
    hubG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '4.2',
      fill: 'url(#' + id('bluedHub') + ')',
      stroke: '#071C40',
      'stroke-width': '0.45'
    }));
    hubG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '2.6',
      fill: 'url(#' + id('pinionSteel') + ')',
      stroke: '#0A2552',
      'stroke-width': '0.35'
    }));
    hubG.appendChild(createSvgEl('circle', {
      cx: (CX - 0.65).toFixed(2), cy: (CY - 0.65).toFixed(2), r: '0.82',
      fill: 'rgba(255, 255, 255, 0.86)'
    }));
    dialInner.appendChild(hubG);

    // =========================================================================
    // LAYER 12: Dial Edge Ambient Occlusion + AR Sapphire Crystal Reflection
    // =========================================================================
    dialInner.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '114.2', fill: 'url(#' + id('dialAO') + ')', 'pointer-events': 'none'
    }));
    dialInner.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '114.2', fill: 'url(#' + id('glassAR') + ')', 'pointer-events': 'none'
    }));
    dialInner.appendChild(createSvgEl('path', {
      d: 'M 58,84 Q 116,42 192,50 Q 134,68 76,116 Z',
      fill: 'rgba(255,255,255,0.13)', 'pointer-events': 'none'
    }));
    dialClickableEl.appendChild(dialInner);

    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '114.2',
      fill: 'none', stroke: 'rgba(255,255,255,0.56)', 'stroke-width': '1.0', 'pointer-events': 'none'
    }));

    // Visual alarm ring (ignored by anchorCasebackToWatch via .visual-alarm-ring)
    const visualAlarmRingEl = createSvgEl('circle', {
      cx: CX, cy: CY, r: '136.0', fill: 'none', class: 'visual-alarm-ring', 'stroke-width': '3'
    });
    dialClickableEl.appendChild(visualAlarmRingEl);
    svg.appendChild(dialClickableEl);

    return {
      svg: svg,
      dialClickableEl: dialClickableEl,
      crownEl: crownBuilt.crownEl,
      crownKnurlsEl: crownBuilt.crownKnurlsEl,
      leverWrapEl: leverBuilt.leverWrapEl,
      leverMotionEl: leverBuilt.leverMotionEl,
      hammerGroupEl: hammerGroupEl,
      gongGlintEl: gongGlintEl,
      hourHandEl: hourHandEl,
      minHandEl: minHandEl,
      secHandEl: secHandEl,
      prHandEl: prHandEl,
      visualAlarmRingEl: visualAlarmRingEl
    };
  }

  function mount(containerEl, callbacks) {
    const cb = callbacks || {};
    const uid = 'har_' + (++instanceSeq) + '_';
    containerEl.innerHTML = '';
    const parts = buildHarmonicSvg(uid);
    containerEl.appendChild(parts.svg);

    // 3 o'clock Crown HTML touch overlay (48px+ hit area matching NO.7 Geometry)
    const crownOverlayEl = document.createElement('div');
    crownOverlayEl.className = 'crown-touch-overlay is-crown-3h';
    crownOverlayEl.setAttribute('tabindex', '0');
    crownOverlayEl.setAttribute('role', 'slider');
    crownOverlayEl.setAttribute('aria-label', '3시 플루티드 용두 (0단 잠금) — 1회 클릭 1단(±1분), 2회 클릭 2단(±5분)');
    containerEl.appendChild(crownOverlayEl);

    // 9:30–10:00 Repeater Slide Lever HTML touch overlay (48px+ mobile hit area)
    const leverOverlayEl = document.createElement('div');
    leverOverlayEl.className = 'harmonic-lever-overlay';
    leverOverlayEl.setAttribute('tabindex', '0');
    leverOverlayEl.setAttribute('role', 'button');
    leverOverlayEl.setAttribute('aria-label', '미니트 리피터 슬라이드 레버 — 누르거나 아래로 당겨 현재 시각 타종');
    leverOverlayEl.title = '미니트 리피터 슬라이드 레버 (클릭 또는 아래로 당기기)';
    containerEl.appendChild(leverOverlayEl);

    // =========================================================================
    // Crown 0/1/2 Stage State & Interaction
    // =========================================================================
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
      parts.crownKnurlsEl.setAttribute('transform', 'translate(0, ' + ((crownVisualShift - 1.5) * 0.72).toFixed(2) + ')');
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

    // =========================================================================
    // 9:30–10:00 Repeater Slide Lever Animation, Hammer Strike & Actuation
    // =========================================================================
    let leverRafId = 0;
    let hammerRafId = 0;
    let lastActuateMs = 0;
    let leverDragActive = false;
    let leverDownX = 0, leverDownY = 0;
    let leverTriggeredDuringDrag = false;

    function setLeverAngle(deg) {
      parts.leverMotionEl.setAttribute('transform', 'rotate(' + deg.toFixed(2) + ' 150 150)');
    }

    function animateSlideLever(fromDeg) {
      if (leverRafId) cancelAnimationFrame(leverRafId);
      const startDeg = typeof fromDeg === 'number' ? fromDeg : 0;
      const peakDeg = -14.5; // Slides counter-clockwise (downward along 9:30–10:00 left rim)
      const pullMs = 190;
      const holdMs = 75;
      const returnMs = 310;
      const totalMs = pullMs + holdMs + returnMs;
      const tStart = performance.now();

      parts.leverWrapEl.classList.add('is-sliding');
      leverOverlayEl.classList.add('is-sliding');

      function step(now) {
        const elapsed = now - tStart;
        if (elapsed >= totalMs) {
          setLeverAngle(0);
          parts.leverWrapEl.classList.remove('is-sliding');
          leverOverlayEl.classList.remove('is-sliding');
          leverRafId = 0;
          return;
        }
        let deg = 0;
        if (elapsed < pullMs) {
          const u = elapsed / pullMs;
          const ease = 1 - Math.pow(1 - u, 3);
          deg = startDeg + (peakDeg - startDeg) * ease;
        } else if (elapsed < pullMs + holdMs) {
          deg = peakDeg;
        } else {
          const u = (elapsed - pullMs - holdMs) / returnMs;
          const ease = 1 - Math.pow(1 - u, 2.4);
          deg = peakDeg * (1 - ease);
        }
        setLeverAngle(deg);
        leverRafId = requestAnimationFrame(step);
      }
      leverRafId = requestAnimationFrame(step);
    }

    function strikeHammer(kind) {
      if (hammerRafId) cancelAnimationFrame(hammerRafId);
      const isHigh = kind === 'high';
      const cockDeg = isHigh ? -5.8 : -7.6;  // Subtle pull back away from gong
      const hitDeg = isHigh ? 2.6 : 3.4;     // Crisp impact onto flat scythe gong
      const recoilDeg = isHigh ? -1.1 : -1.5;
      const tCock = 36;
      const tImpact = 62;
      const tRecoil = 112;
      const tDone = 175;
      const tStart = performance.now();

      function step(now) {
        const el = now - tStart;
        if (el >= tDone) {
          parts.hammerGroupEl.setAttribute('transform', 'rotate(0 ' + HAM_PX + ' ' + HAM_PY + ')');
          parts.gongGlintEl.setAttribute('opacity', '0.35');
          hammerRafId = 0;
          return;
        }
        let deg = 0;
        let glint = 0.35;
        if (el < tCock) {
          const u = el / tCock;
          deg = cockDeg * (1 - Math.pow(1 - u, 2));
        } else if (el < tImpact) {
          const u = (el - tCock) / (tImpact - tCock);
          deg = cockDeg + (hitDeg - cockDeg) * (u * u);
          if (u > 0.72) glint = 0.98;
        } else if (el < tRecoil) {
          const u = (el - tImpact) / (tRecoil - tImpact);
          deg = hitDeg + (recoilDeg - hitDeg) * (1 - Math.pow(1 - u, 2));
          glint = 0.98 - 0.55 * u;
        } else {
          const u = (el - tRecoil) / (tDone - tRecoil);
          deg = recoilDeg * (1 - u);
          glint = 0.43 - 0.08 * u;
        }
        parts.hammerGroupEl.setAttribute('transform', 'rotate(' + deg.toFixed(2) + ' ' + HAM_PX + ' ' + HAM_PY + ')');
        parts.gongGlintEl.setAttribute('opacity', glint.toFixed(2));
        hammerRafId = requestAnimationFrame(step);
      }
      hammerRafId = requestAnimationFrame(step);
    }

    function actuateRepeater(fromDeg) {
      const now = Date.now();
      if (now - lastActuateMs < 320) return;
      lastActuateMs = now;
      animateSlideLever(fromDeg);
      if (typeof cb.onRepeaterActuate === 'function') {
        cb.onRepeaterActuate();
      }
    }

    function triggerRepeater(options) {
      const opts = options || {};
      if (opts.strike) {
        strikeHammer(opts.kind || 'low');
        return;
      }
      if (opts.slide !== false) {
        animateSlideLever(0);
      }
      if (opts.invokeCallback && typeof cb.onRepeaterActuate === 'function') {
        cb.onRepeaterActuate();
      }
    }

    function bindLeverTarget(targetEl) {
      if (!targetEl) return;
      targetEl.addEventListener('mouseenter', function () { parts.leverWrapEl.classList.add('is-hover'); });
      targetEl.addEventListener('mouseleave', function () { parts.leverWrapEl.classList.remove('is-hover'); });

      targetEl.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        e.stopPropagation();
        leverDragActive = true;
        leverTriggeredDuringDrag = false;
        leverDownX = e.clientX;
        leverDownY = e.clientY;
        if (targetEl.setPointerCapture) { try { targetEl.setPointerCapture(e.pointerId); } catch (err) {} }
      });

      targetEl.addEventListener('pointermove', function (e) {
        if (!leverDragActive) return;
        e.preventDefault();
        e.stopPropagation();
        const dy = e.clientY - leverDownY;
        // Downward pull along left case flank visually slides the lever
        const clamped = Math.max(0, Math.min(28, dy));
        const dragDeg = -(clamped / 28) * 14.5;
        if (!leverTriggeredDuringDrag) {
          setLeverAngle(dragDeg);
          if (dy >= 16) {
            leverTriggeredDuringDrag = true;
            actuateRepeater(dragDeg);
          }
        }
      });

      function endLeverPointer(e) {
        if (!leverDragActive) return;
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        const dist = e ? Math.hypot(e.clientX - leverDownX, e.clientY - leverDownY) : 99;
        const wasClick = e && e.type === 'pointerup' && !leverTriggeredDuringDrag && dist < 12;
        leverDragActive = false;
        if (e && targetEl.releasePointerCapture) { try { targetEl.releasePointerCapture(e.pointerId); } catch (err) {} }
        if (wasClick) {
          actuateRepeater(0);
        } else if (!leverTriggeredDuringDrag) {
          setLeverAngle(0);
        }
      }

      targetEl.addEventListener('pointerup', endLeverPointer);
      targetEl.addEventListener('pointercancel', endLeverPointer);
      targetEl.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
      });
      targetEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.code === 'Space' || e.key === 'ArrowDown') {
          e.preventDefault();
          e.stopPropagation();
          actuateRepeater(0);
        }
      });
    }

    bindLeverTarget(leverOverlayEl);
    bindLeverTarget(parts.leverWrapEl);

    // =========================================================================
    // Dial Click / Double Click
    // =========================================================================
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

    // =========================================================================
    // Render Loop: Hands, 7:30 Small Seconds, 3h 56-Hour Power Reserve
    // =========================================================================
    function render(snapshot) {
      if (!snapshot) return;
      const tHours = Number(snapshot.tHours) || 0;
      const hrDeg = (tHours % 12) * 30;
      const minDeg = (tHours - Math.floor(tHours)) * 360;
      const secSweep = Number(snapshot.secondsSweep) || 0;

      parts.hourHandEl.setAttribute('transform', 'rotate(' + hrDeg.toFixed(2) + ' 150 150)');
      parts.minHandEl.setAttribute('transform', 'rotate(' + minDeg.toFixed(2) + ' 150 150)');
      parts.secHandEl.setAttribute('transform', 'rotate(' + (secSweep * 6).toFixed(2) + ' ' + SSX + ' ' + SSY + ')');

      // 3 o'clock 56-hour Power Reserve fan pointer:
      // Scale runs top (0 -> +32.5°) down through middle (28 -> 0°) to bottom (56 -> -32.5°)
      // Note: at 0° rotation the pointer aims straight left (-X) toward '28';
      // positive clockwise rotation tilts the left tip UP toward '0'; negative tilts DOWN toward '56'.
      let prRatio = 0.5;
      if (snapshot.isCountdown) {
        prRatio = Math.max(0, Math.min(1, Number(snapshot.remainingRatio) || 0));
      } else if (snapshot.mode === 'stopwatch') {
        const elapsedMin = (Number(snapshot.rawHours) || 0) * 60;
        prRatio = Math.max(0.08, Math.min(1, 1 - (elapsedMin % 60) / 60));
      } else {
        // Desk clock mode: graceful ~42h -> ~20h reserve indication across the day
        const dayFrac = ((tHours % 24) + 24) % 24 / 24;
        prRatio = 0.78 - dayFrac * 0.36;
      }
      const prDeg = 32.5 - prRatio * 65.0; // prRatio=1 -> -32.5° (56h full), prRatio=0 -> +32.5° (0h empty)
      parts.prHandEl.setAttribute('transform', 'rotate(' + prDeg.toFixed(2) + ' ' + PR_PX + ' ' + PR_PY + ')');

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
      triggerRepeater: triggerRepeater,
      strikeHammer: strikeHammer,
      setCrownPosition: setCrownPosition,
      getCrownPosition: function () { return crownPosition; },
      setCrownPulled: setCrownPulled,
      isCrownPulled: function () { return crownPosition > 0; },
      setFinish: setFinish
    };
  }

  global.HarmonicWatchEngine = {
    mount: mount
  };
})(typeof window !== 'undefined' ? window : globalThis);
