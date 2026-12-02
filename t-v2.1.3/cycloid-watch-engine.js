/**
 * CASPER™ V2 — NO.3 CYCLOID Caliber Pure SVG Engine (cycloid-watch-engine.js)
 * CASPER Coaxial Double-Retrograde Instrument (Option 7-B):
 *   - Screwless two-step 45° mirror-chamfer + vertical linear-satin 316L steel bezel
 *   - 2:20 (-22°) CASPER straight-fluted cylindrical industrial steel crown (0단 잠금 · 1단 ±1분 · 2단 ±5분)
 *   - Vertical straight-brushed silver dial with coaxial double-retrograde fan gauge:
 *       * Outer fan arc (0..60m, labeled 10·20·30·40·50)
 *       * Inner fan arc (0..12h radially aligned numerals)
 *   - Top center stud splitting curved perimeter engravings ("NO.3 CYCLOID" / "CASPER")
 *   - Semi-circular open small-seconds window with rotating tick disc & exposed golden brass gear train
 *   - Horizontal Pill-shaped chamfered steel aperture displaying live Pomodoro round / calendar day
 *   - Straight-ended chamfered skeleton horizontal bridge with dual milled lightening slots
 *     revealing recessed brass movement gears & central coaxial bearing cap anchoring twin slim needles
 *   - Per-mount unique SVG <defs> & DOM ID isolation (`cyc_<seq>_`) + zero SVG <filter> elements
 */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const XLINK_NS = 'http://www.w3.org/1999/xlink';
  const CX = 150;
  const CY = 150;

  // Coaxial double-retrograde fan geometry (pivot centered in straight skeleton bridge!)
  const PX = 150;
  const PY = 204;
  const FAN_START = -48;
  const FAN_SPAN = 96;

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

  function polar(cx, cy, r, deg) {
    const rad = (deg - 90) * (Math.PI / 180);
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function describeArc(cx, cy, r, startDeg, endDeg, ccw) {
    const s = polar(cx, cy, r, startDeg);
    const e = polar(cx, cy, r, endDeg);
    const span = Math.abs(endDeg - startDeg);
    const largeArc = span > 180 ? 1 : 0;
    const sweep = ccw ? 0 : (endDeg >= startDeg ? 1 : 0);
    return 'M ' + s.x.toFixed(2) + ' ' + s.y.toFixed(2) +
      ' A ' + r.toFixed(2) + ' ' + r.toFixed(2) + ' 0 ' + largeArc + ' ' + sweep + ' ' +
      e.x.toFixed(2) + ' ' + e.y.toFixed(2);
  }

  function annulusPath(cx, cy, rOut, rIn) {
    return [
      'M', (cx - rOut).toFixed(2), cy.toFixed(2),
      'A', rOut.toFixed(2), rOut.toFixed(2), 0, 1, 0, (cx + rOut).toFixed(2), cy.toFixed(2),
      'A', rOut.toFixed(2), rOut.toFixed(2), 0, 1, 0, (cx - rOut).toFixed(2), cy.toFixed(2),
      'Z',
      'M', (cx - rIn).toFixed(2), cy.toFixed(2),
      'A', rIn.toFixed(2), rIn.toFixed(2), 0, 1, 1, (cx + rIn).toFixed(2), cy.toFixed(2),
      'A', rIn.toFixed(2), rIn.toFixed(2), 0, 1, 1, (cx - rIn).toFixed(2), cy.toFixed(2),
      'Z'
    ].join(' ');
  }

  function pillSubpath(x, y, w, h) {
    const r = h * 0.5;
    return [
      'M', (x + r).toFixed(2) + ',' + y.toFixed(2),
      'L', (x + w - r).toFixed(2) + ',' + y.toFixed(2),
      'A', r.toFixed(2) + ',' + r.toFixed(2), '0 0,1', (x + w - r).toFixed(2) + ',' + (y + h).toFixed(2),
      'L', (x + r).toFixed(2) + ',' + (y + h).toFixed(2),
      'A', r.toFixed(2) + ',' + r.toFixed(2), '0 0,1', (x + r).toFixed(2) + ',' + y.toFixed(2),
      'Z'
    ].join(' ');
  }

  function createGearPath(cx, cy, teeth, rOuter, rInner) {
    const parts = [];
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.2;
      const a2 = a0 + step * 0.48;
      const a3 = a0 + step * 0.68;
      const pts = [
        [cx + rInner * Math.cos(a0), cy + rInner * Math.sin(a0)],
        [cx + rOuter * Math.cos(a1), cy + rOuter * Math.sin(a1)],
        [cx + rOuter * Math.cos(a2), cy + rOuter * Math.sin(a2)],
        [cx + rInner * Math.cos(a3), cy + rInner * Math.sin(a3)]
      ];
      for (let j = 0; j < pts.length; j++) {
        parts.push((i === 0 && j === 0 ? 'M' : 'L') + pts[j][0].toFixed(2) + ',' + pts[j][1].toFixed(2));
      }
    }
    parts.push('Z');
    return parts.join(' ');
  }

  function appendSlottedScrew(parent, ctx, cx, cy, r, slotAngleDeg, withCountersink) {
    const g = createSvgEl('g', { transform: 'translate(' + cx.toFixed(2) + ', ' + cy.toFixed(2) + ')' });
    if (withCountersink) {
      g.appendChild(createSvgEl('circle', {
        cx: '0', cy: '0', r: (r + 1.0).toFixed(2),
        fill: '#474F5B', stroke: 'rgba(255,255,255,0.72)', 'stroke-width': '0.5'
      }));
    }
    g.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: r.toFixed(2),
      fill: ctx.ref('screwHead'), stroke: '#4A525E',
      'stroke-width': Math.max(0.55, r * 0.14).toFixed(2)
    }));
    g.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: (r * 0.82).toFixed(2),
      fill: 'none', stroke: 'rgba(255,255,255,0.74)', 'stroke-width': '0.45'
    }));
    const sl = r * 0.84;
    g.appendChild(createSvgEl('line', {
      x1: (-sl).toFixed(2), y1: '0', x2: sl.toFixed(2), y2: '0',
      stroke: '#252B33',
      'stroke-width': Math.max(0.68, r * 0.21).toFixed(2),
      'stroke-linecap': 'butt',
      transform: 'rotate(' + slotAngleDeg + ')',
      class: 'jump-screw-slot'
    }));
    parent.appendChild(g);
  }

  /**
   * Builds the CASPER standard 2:20 (-22°) straight-fluted cylindrical steel crown
   */
  function buildCasperFlutedCrown2H(ctx) {
    const CROWN_D =
      'M 292.8,137.2 L 294.8,135.2 L 306.4,135.2 L 308.6,137.4 L 308.6,162.6 L 306.4,164.8 L 294.8,164.8 L 292.8,162.8 Z';

    const crownEl = createSvgEl('g', {
      id: ctx.id('crownControl'),
      class: 'crown-control',
      transform: 'rotate(-22 150 150)'
    });
    crownEl.appendChild(createSvgEl('rect', {
      class: 'crown-hit', x: '278', y: '116', width: '46', height: '68', rx: '8', fill: 'transparent'
    }));
    // Pull-out winding stem
    crownEl.appendChild(createSvgEl('rect', {
      id: ctx.id('crownStem'),
      x: '283.5', y: '146.2', width: '16.5', height: '7.6',
      fill: ctx.ref('crownNeck'), stroke: '#252A32', 'stroke-width': '0.8'
    }));
    crownEl.appendChild(createSvgEl('line', {
      x1: '284.4', y1: '148.6', x2: '299.0', y2: '148.6',
      stroke: 'rgba(255,255,255,0.65)', 'stroke-width': '0.75'
    }));

    const crownSlideEl = createSvgEl('g', { id: ctx.id('crownSlide'), class: 'crown-slide' });

    // Pure-vector cast shadow
    crownSlideEl.appendChild(createSvgEl('path', {
      d: CROWN_D, transform: 'translate(1.2, 1.9)', fill: 'rgba(14,18,26,0.28)', 'pointer-events': 'none'
    }));

    // Clean straight cylindrical crown tube collar
    crownSlideEl.appendChild(createSvgEl('rect', {
      x: '286.8', y: '142.8', width: '6.4', height: '14.4',
      fill: ctx.ref('crownNeck'), stroke: '#2F343C', 'stroke-width': '0.8'
    }));
    crownSlideEl.appendChild(createSvgEl('line', {
      x1: '287.4', y1: '146.5', x2: '292.6', y2: '146.5',
      stroke: 'rgba(255,255,255,0.74)', 'stroke-width': '0.95', 'stroke-linecap': 'round'
    }));

    // Straight cylindrical steel crown head
    crownSlideEl.appendChild(createSvgEl('path', {
      d: CROWN_D, class: 'crown-body', fill: ctx.ref('crownCyl'), stroke: '#323842', 'stroke-width': '1.05'
    }));

    // Uniform straight machined flutes
    const clipG = createSvgEl('g', { 'clip-path': ctx.ref('crownClip') });
    const crownKnurlsEl = createSvgEl('g', { id: ctx.id('crownKnurls') });
    for (let i = -2; i <= 11; i++) {
      const y = 134.0 + i * 3.0;
      crownKnurlsEl.appendChild(createSvgEl('rect', {
        x: '293.2', y: y.toFixed(1), width: '13.0', height: '1.1', rx: '0.45',
        fill: 'rgba(18, 22, 30, 0.64)'
      }));
      crownKnurlsEl.appendChild(createSvgEl('line', {
        x1: '293.6', y1: (y + 1.5).toFixed(1), x2: '305.8', y2: (y + 1.5).toFixed(1),
        stroke: 'rgba(255, 255, 255, 0.84)', 'stroke-width': '0.72'
      }));
    }
    clipG.appendChild(crownKnurlsEl);
    crownSlideEl.appendChild(clipG);

    // Chamfered flat cap bevels
    crownSlideEl.appendChild(createSvgEl('polygon', {
      points: '306.4,135.2 308.6,137.4 308.6,162.6 306.4,164.8',
      fill: ctx.ref('crownCyl'), opacity: '0.86', 'pointer-events': 'none'
    }));
    crownSlideEl.appendChild(createSvgEl('line', { x1: '294.8', y1: '135.5', x2: '294.8', y2: '164.5', stroke: 'rgba(255,255,255,0.68)', 'stroke-width': '0.75' }));
    crownSlideEl.appendChild(createSvgEl('line', { x1: '306.4', y1: '135.5', x2: '306.4', y2: '164.5', stroke: 'rgba(255,255,255,0.82)', 'stroke-width': '0.8' }));
    crownSlideEl.appendChild(createSvgEl('line', { x1: '308.2', y1: '137.4', x2: '308.2', y2: '162.6', stroke: 'rgba(20,24,32,0.52)', 'stroke-width': '0.68' }));

    crownEl.appendChild(crownSlideEl);
    return { crownEl: crownEl, crownSlideEl: crownSlideEl, crownKnurlsEl: crownKnurlsEl, crownD: CROWN_D };
  }

  function buildCycloidSvg() {
    const uid = 'cyc_' + (++instanceSeq) + '_';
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
      class: 'no5-svg is-cycloid-caliber',
      role: 'img',
      'aria-label': 'NO.3 CYCLOID — CASPER 2단 미러챔퍼 · 직선 스켈레톤 브릿지 더블 레트로그레이드 시계'
    });

    const defs = createSvgEl('defs');
    const crownBuilt = buildCasperFlutedCrown2H(ctx);

    function addLinearGrad(name, attrs, stops) {
      const g = createSvgEl('linearGradient', Object.assign({ id: ctx.id(name) }, attrs));
      stops.forEach(function (s) {
        g.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
      });
      defs.appendChild(g);
    }

    function addRadialGrad(name, attrs, stops) {
      const g = createSvgEl('radialGradient', Object.assign({ id: ctx.id(name) }, attrs));
      stops.forEach(function (s) {
        g.appendChild(createSvgEl('stop', { offset: s[0], 'stop-color': s[1] }));
      });
      defs.appendChild(g);
    }

    // Two-Step 45° Mirror-Chamfer & Linear-Satin 316L Steel Bezel Gradients
    addLinearGrad('bezelMirror', { x1: '10%', y1: '6%', x2: '90%', y2: '94%' }, [
      ['0%', '#FFFFFF'],
      ['18%', '#BAC3CF'],
      ['36%', '#F8FAFD'],
      ['56%', '#7B8492'],
      ['76%', '#EAEFF5'],
      ['100%', '#5E6775']
    ]);

    addLinearGrad('bezelSatin', { x1: '0%', y1: '46%', x2: '100%', y2: '54%' }, [
      ['0%', '#A2ABB8'],
      ['18%', '#E6EBF1'],
      ['36%', '#F7F9FC'],
      ['56%', '#B9C1CD'],
      ['78%', '#DFE4EC'],
      ['100%', '#8992A0']
    ]);

    addLinearGrad('bezelStepInner', { x1: '14%', y1: '8%', x2: '86%', y2: '92%' }, [
      ['0%', '#F6F8FB'],
      ['26%', '#CDD4DE'],
      ['50%', '#FFFFFF'],
      ['74%', '#96A0AE'],
      ['100%', '#DCE1E8']
    ]);

    // Vertical Straight-Brushed Silver Upper Dial Plate
    addLinearGrad('upperDial', { x1: '10%', y1: '8%', x2: '90%', y2: '84%' }, [
      ['0%', '#ECEFF3'],
      ['32%', '#F6F8FA'],
      ['62%', '#DDE2E8'],
      ['100%', '#CBD1DA']
    ]);

    const pVertBrush = createSvgEl('pattern', { id: ctx.id('vertBrush'), width: '2.6', height: '18', patternUnits: 'userSpaceOnUse' });
    pVertBrush.appendChild(createSvgEl('line', { x1: '0.6', y1: '0', x2: '0.6', y2: '18', stroke: 'rgba(255,255,255,0.44)', 'stroke-width': '0.5' }));
    pVertBrush.appendChild(createSvgEl('line', { x1: '1.8', y1: '0', x2: '1.8', y2: '18', stroke: 'rgba(42,48,58,0.12)', 'stroke-width': '0.45' }));
    defs.appendChild(pVertBrush);

    // Horizontal Brushed Steel Straight Skeleton Bridge
    addLinearGrad('bridgeMetal', { x1: '6%', y1: '15%', x2: '94%', y2: '85%' }, [
      ['0%', '#CFD6DF'],
      ['22%', '#8E97A4'],
      ['48%', '#D5DCE5'],
      ['70%', '#F2F5F9'],
      ['88%', '#C5CCD6'],
      ['100%', '#8A93A0']
    ]);

    const pHorizBrush = createSvgEl('pattern', { id: ctx.id('horizBrush'), width: '18', height: '2.4', patternUnits: 'userSpaceOnUse' });
    pHorizBrush.appendChild(createSvgEl('line', { x1: '0', y1: '0.6', x2: '18', y2: '0.6', stroke: 'rgba(255,255,255,0.38)', 'stroke-width': '0.48' }));
    pHorizBrush.appendChild(createSvgEl('line', { x1: '0', y1: '1.7', x2: '18', y2: '1.7', stroke: 'rgba(25,30,38,0.16)', 'stroke-width': '0.45' }));
    defs.appendChild(pHorizBrush);

    addRadialGrad('screwHead', { cx: '35%', cy: '30%', r: '70%' }, [
      ['0%', '#FFFFFF'], ['58%', '#D5DCE4'], ['100%', '#9099A5']
    ]);

    addRadialGrad('pivotCap', { cx: '36%', cy: '30%', r: '72%' }, [
      ['0%', '#FFFFFF'], ['48%', '#D8DFE8'], ['84%', '#9AA3B0'], ['100%', '#626B78']
    ]);

    addLinearGrad('crownNeck', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', '#282D35'], ['35%', '#A0A8B3'], ['70%', '#4D5560'], ['100%', '#20252C']
    ]);

    addLinearGrad('crownCyl', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', '#3A4049'], ['22%', '#D6DCE3'], ['42%', '#FFFFFF'], ['66%', '#A8B0BA'], ['100%', '#2C313A']
    ]);

    addLinearGrad('brass', { x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
      ['0%', '#F5DA8A'], ['50%', '#C9973E'], ['100%', '#825B18']
    ]);

    addLinearGrad('glassShine', { x1: '8%', y1: '4%', x2: '92%', y2: '96%' }, [
      ['0%', 'rgba(255,255,255,0.22)'],
      ['18%', 'rgba(255,255,255,0.06)'],
      ['34%', 'rgba(255,255,255,0)'],
      ['50%', 'rgba(255,255,255,0.05)'],
      ['58%', 'rgba(255,255,255,0)'],
      ['100%', 'rgba(20,24,30,0.08)']
    ]);

    // Clip paths (ZERO SVG <filter> elements for crisp Retina & mobile 60fps!)
    const clipDial = createSvgEl('clipPath', { id: ctx.id('dialClip') });
    clipDial.appendChild(createSvgEl('circle', { cx: CX, cy: CY, r: '114.5' }));
    defs.appendChild(clipDial);

    const clipBezelSatin = createSvgEl('clipPath', { id: ctx.id('bezelSatinClip') });
    clipBezelSatin.appendChild(createSvgEl('path', { d: annulusPath(CX, CY, 136.8, 125.2), 'fill-rule': 'evenodd' }));
    defs.appendChild(clipBezelSatin);

    const clipSecWin = createSvgEl('clipPath', { id: ctx.id('secWinClip') });
    clipSecWin.appendChild(createSvgEl('circle', { cx: '150', cy: '193', r: '21.5' }));
    defs.appendChild(clipSecWin);

    const clipSlotL = createSvgEl('clipPath', { id: ctx.id('slotLeftClip') });
    clipSlotL.appendChild(createSvgEl('rect', { x: '77', y: '201.4', width: '50', height: '8.2', rx: '4.1' }));
    defs.appendChild(clipSlotL);

    const clipSlotR = createSvgEl('clipPath', { id: ctx.id('slotRightClip') });
    clipSlotR.appendChild(createSvgEl('rect', { x: '173', y: '201.4', width: '50', height: '8.2', rx: '4.1' }));
    defs.appendChild(clipSlotR);

    const clipCrown = createSvgEl('clipPath', { id: ctx.id('crownClip') });
    clipCrown.appendChild(createSvgEl('path', { d: crownBuilt.crownD }));
    defs.appendChild(clipCrown);

    // Curved perimeter typography paths (shifted cleanly above straight horizontal bridge)
    defs.appendChild(createSvgEl('path', { id: ctx.id('topLeftTxtPath'), d: describeArc(CX, CY, 100.5, -42, -9, false) }));
    defs.appendChild(createSvgEl('path', { id: ctx.id('topRightTxtPath'), d: describeArc(CX, CY, 100.5, 9, 42, false) }));
    defs.appendChild(createSvgEl('path', { id: ctx.id('sideLeftTxtPath'), d: describeArc(CX, CY, 102.5, -108, -68, false) }));
    defs.appendChild(createSvgEl('path', { id: ctx.id('sideRightTxtPath'), d: describeArc(CX, CY, 102.5, 68, 108, false) }));

    svg.appendChild(defs);

    // Visual alarm breathing ring
    const visualAlarmRingEl = createSvgEl('circle', {
      cx: CX, cy: CY, r: '144.8', fill: 'none', class: 'visual-alarm-ring', 'stroke-width': '4'
    });
    svg.appendChild(visualAlarmRingEl);

    // 2:20 (-22°) CASPER Straight-Fluted Cylindrical Crown
    svg.appendChild(crownBuilt.crownEl);

    const dialClickableEl = createSvgEl('g', { class: 'dial-clickable' });

    // =========================================================================
    // LAYER (1): Screwless Two-Step 45° Mirror-Chamfer + Linear-Satin 316L Bezel (r=140.5 -> 114.5)
    // =========================================================================
    // Tier 1 outer 45° mirror-chamfered rim (r=140.5 -> 136.8)
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '140.5', fill: ctx.ref('bezelMirror'), stroke: '#4A525D', 'stroke-width': '1.35'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '138.8', fill: 'none', stroke: 'rgba(255,255,255,0.78)', 'stroke-width': '0.9', 'pointer-events': 'none'
    }));
    // Tier 1 vertical linear-satin brushed terrace (r=136.8 -> 125.2, ZERO bezel screws!)
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '136.8', fill: ctx.ref('bezelSatin'), stroke: '#5C6573', 'stroke-width': '0.78'
    }));
    dialClickableEl.appendChild(createSvgEl('rect', {
      x: '10', y: '10', width: '280', height: '280',
      fill: ctx.ref('vertBrush'), opacity: '0.88',
      'clip-path': ctx.ref('bezelSatinClip'), 'pointer-events': 'none'
    }));
    // Recessed crisp step shadow between Tier 1 satin terrace & Tier 2 raised chamfer collar
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '126.0', fill: 'none', stroke: 'rgba(18,24,34,0.34)', 'stroke-width': '1.6', 'pointer-events': 'none'
    }));
    // Tier 2 raised 45° mirror-chamfer inner crystal collar (r=125.2 -> 114.5)
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '125.2', fill: ctx.ref('bezelStepInner'), stroke: '#4C5562', 'stroke-width': '0.95'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '123.6', fill: 'none', stroke: 'rgba(255,255,255,0.88)', 'stroke-width': '0.85', 'pointer-events': 'none'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '119.2', fill: '#E4E9EF', stroke: '#58616E', 'stroke-width': '0.88'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '117.4', fill: 'none', stroke: 'rgba(255,255,255,0.90)', 'stroke-width': '0.88', 'pointer-events': 'none'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '114.5', fill: ctx.ref('upperDial'), stroke: '#4E5764', 'stroke-width': '0.95', class: 'cyc-dial-plate'
    }));

    const dialInner = createSvgEl('g', { 'clip-path': ctx.ref('dialClip') });

    // Vertical Straight-Brushed Silver Dial Grain
    dialInner.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '114.5', fill: ctx.ref('vertBrush'), opacity: '0.68', 'pointer-events': 'none'
    }));

    // =========================================================================
    // LAYER (2): Top Center Stud & 4 Curved Instrument Gauge Legends
    // =========================================================================
    appendSlottedScrew(dialInner, ctx, 150, 50.5, 4.0, 90, false);

    function appendCurvedLegend(pathKey, text, cls) {
      const href = '#' + ctx.id(pathKey);
      const t = createSvgEl('text', { class: cls });
      const tp = createSvgEl('textPath', { href: href, startOffset: '50%', 'text-anchor': 'middle' });
      tp.setAttributeNS(XLINK_NS, 'xlink:href', href);
      tp.textContent = text;
      t.appendChild(tp);
      dialInner.appendChild(t);
    }
    appendCurvedLegend('topLeftTxtPath', 'NO.3 CYCLOID', 'n6-arc-legend');
    appendCurvedLegend('topRightTxtPath', 'CASPER', 'n6-arc-legend');
    appendCurvedLegend('sideLeftTxtPath', 'ISOCHRONOUS', 'n6-side-legend');
    appendCurvedLegend('sideRightTxtPath', 'RETROGRADE', 'n6-side-legend');

    // =========================================================================
    // LAYER (3): Coaxial Double-Retrograde Fan Scales (Pivot PX=150, PY=204)
    // =========================================================================
    // Outer Minute Fan Arc (0..60m, r=120.0)
    dialInner.appendChild(createSvgEl('path', {
      d: describeArc(PX, PY, 120.0, FAN_START, FAN_START + FAN_SPAN, false),
      fill: 'none', stroke: '#151920', 'stroke-width': '1.15'
    }));
    for (let m = 0; m <= 60; m++) {
      const deg = FAN_START + (m / 60) * FAN_SPAN;
      const isTen = m % 10 === 0;
      const isFive = m % 5 === 0;
      const rIn = isTen ? 115.6 : (isFive ? 117.6 : 120.0);
      const rOut = isTen ? 125.6 : (isFive ? 124.2 : 122.8);
      const p1 = polar(PX, PY, rIn, deg);
      const p2 = polar(PX, PY, rOut, deg);
      dialInner.appendChild(createSvgEl('line', {
        x1: p1.x.toFixed(1), y1: p1.y.toFixed(1),
        x2: p2.x.toFixed(1), y2: p2.y.toFixed(1),
        stroke: '#12161D',
        'stroke-width': isTen ? '1.25' : (isFive ? '0.95' : '0.68')
      }));
      if (isTen && m > 0 && m < 60) {
        const pt = polar(PX, PY, 132.5, deg);
        const tm = createSvgEl('text', {
          x: pt.x.toFixed(1), y: (pt.y + 3.4).toFixed(1),
          'text-anchor': 'middle', class: 'n6-min-num',
          transform: 'rotate(' + deg.toFixed(1) + ' ' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')'
        });
        tm.textContent = String(m);
        dialInner.appendChild(tm);
      }
    }

    // Inner Hour Fan Arc (0..12h, r=95.5)
    dialInner.appendChild(createSvgEl('path', {
      d: describeArc(PX, PY, 95.5, FAN_START, FAN_START + FAN_SPAN, false),
      fill: 'none', stroke: '#151920', 'stroke-width': '1.05'
    }));

    for (let h = 0; h <= 24; h++) {
      const deg = FAN_START + (h / 24) * FAN_SPAN;
      const isHour = h % 2 === 0;
      const p1 = polar(PX, PY, isHour ? 90.4 : 93.4, deg);
      const p2 = polar(PX, PY, isHour ? 99.0 : 97.4, deg);
      dialInner.appendChild(createSvgEl('line', {
        x1: p1.x.toFixed(1), y1: p1.y.toFixed(1),
        x2: p2.x.toFixed(1), y2: p2.y.toFixed(1),
        stroke: '#14181F',
        'stroke-width': isHour ? '1.1' : '0.62'
      }));
      if (isHour) {
        const hourNum = h / 2;
        const pt = polar(PX, PY, 106.5, deg);
        const th = createSvgEl('text', {
          x: pt.x.toFixed(1), y: (pt.y + 3.4).toFixed(1),
          'text-anchor': 'middle', class: 'n6-hr-num',
          transform: 'rotate(' + deg.toFixed(1) + ' ' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')'
        });
        th.textContent = String(hourNum);
        dialInner.appendChild(th);
      }
    }

    // =========================================================================
    // LAYER (4): Semi-Circular Open Small-Seconds Window + Horizontal Pill Date/Round Aperture
    // =========================================================================
    // Semi-circular open small-seconds window (150, 193, r=21.5) peeking above straight bridge
    dialInner.appendChild(createSvgEl('circle', { cx: '150', cy: '193', r: '22.8', fill: '#3E4550', stroke: 'rgba(255,255,255,0.68)', 'stroke-width': '0.8' }));
    dialInner.appendChild(createSvgEl('circle', { cx: '150', cy: '193', r: '21.5', fill: '#282E38' }));
    const secWinG = createSvgEl('g', { 'clip-path': ctx.ref('secWinClip') });
    const secDiscEl = createSvgEl('g', { id: ctx.id('cycSecHand') });
    secDiscEl.appendChild(createSvgEl('circle', { cx: '150', cy: '193', r: '21.0', fill: '#DDE2E8', stroke: '#7A8390', 'stroke-width': '0.8' }));
    for (let s = 0; s < 60; s += 2) {
      const deg = s * 6;
      const isFive = s % 5 === 0;
      const p1 = polar(150, 193, isFive ? 14.5 : 16.5, deg);
      const p2 = polar(150, 193, 20.6, deg);
      secDiscEl.appendChild(createSvgEl('line', {
        x1: p1.x.toFixed(1), y1: p1.y.toFixed(1),
        x2: p2.x.toFixed(1), y2: p2.y.toFixed(1),
        stroke: '#252B34', 'stroke-width': isFive ? '1.0' : '0.58'
      }));
    }
    secDiscEl.appendChild(createSvgEl('circle', { cx: '150', cy: '193', r: '12.5', fill: '#B8C0CA', stroke: '#6E7784', 'stroke-width': '0.6' }));
    secWinG.appendChild(secDiscEl);
    // Warm golden brass movement bridge peeking behind lower portion of seconds window
    secWinG.appendChild(createSvgEl('path', {
      d: 'M 129,193 Q 150,185 171,193 L 171,216 L 129,216 Z',
      fill: ctx.ref('brass'), opacity: '0.78', stroke: '#6B4E18', 'stroke-width': '0.6'
    }));
    secWinG.appendChild(createSvgEl('line', {
      x1: '150', y1: '171.5', x2: '150', y2: '177.5',
      stroke: '#C83228', 'stroke-width': '1.35', class: 'cyc-accent-stroke'
    }));
    dialInner.appendChild(secWinG);

    // Horizontal Pill-Shaped Chamfered Steel Round / Date Aperture at lower-right (199, 172)
    const pillG = createSvgEl('g', { class: 'cyc-pill-aperture' });
    // Pure-vector drop shadow
    pillG.appendChild(createSvgEl('rect', {
      x: '182.6', y: '164.0', width: '35.0', height: '19.4', rx: '9.7',
      fill: 'rgba(15,20,28,0.22)', 'pointer-events': 'none'
    }));
    // Outer 45° mirror-chamfered pill steel bezel
    pillG.appendChild(createSvgEl('rect', {
      x: '181.5', y: '162.3', width: '35.0', height: '19.4', rx: '9.7',
      fill: ctx.ref('bezelMirror'), stroke: '#4A525E', 'stroke-width': '0.92', class: 'jump-turret-bezel'
    }));
    pillG.appendChild(createSvgEl('rect', {
      x: '183.0', y: '163.8', width: '32.0', height: '16.4', rx: '8.2',
      fill: 'none', stroke: 'rgba(255,255,255,0.88)', 'stroke-width': '0.72'
    }));
    // Dark recessed inner wall + crisp bright white pill window
    pillG.appendChild(createSvgEl('rect', {
      x: '184.8', y: '165.4', width: '28.4', height: '13.2', rx: '6.6',
      fill: '#282E38', stroke: '#555E6B', 'stroke-width': '0.6'
    }));
    pillG.appendChild(createSvgEl('rect', {
      x: '185.8', y: '166.2', width: '26.4', height: '11.6', rx: '5.8',
      fill: '#F7F9FB', stroke: 'rgba(20,25,34,0.22)', 'stroke-width': '0.55'
    }));
    const roundBadgeEl = createSvgEl('text', {
      id: ctx.id('roundNum'), x: '199', y: '176.2', 'text-anchor': 'middle', class: 'n6-date-num'
    });
    roundBadgeEl.textContent = '1';
    pillG.appendChild(roundBadgeEl);
    dialInner.appendChild(pillG);

    // Refined recessed lower architectural plaque beneath the straight horizontal bridge (y=222..256)
    const lowerDeckG = createSvgEl('g', { class: 'cyc-lower-deck', 'pointer-events': 'none' });
    lowerDeckG.appendChild(createSvgEl('path', {
      d: describeArc(CX, CY, 98.0, 142, 218, false),
      fill: 'none', stroke: 'rgba(62,70,82,0.28)', 'stroke-width': '0.8'
    }));
    lowerDeckG.appendChild(createSvgEl('path', {
      d: describeArc(CX, CY, 96.8, 142, 218, false),
      fill: 'none', stroke: 'rgba(255,255,255,0.72)', 'stroke-width': '0.65'
    }));
    const lowerCalLabel = createSvgEl('text', {
      x: '150', y: '238.5', 'text-anchor': 'middle',
      class: 'cyc-brand-eng'
    });
    lowerCalLabel.textContent = 'CAL. C03 · COAXIAL';
    lowerDeckG.appendChild(lowerCalLabel);
    dialInner.appendChild(lowerDeckG);

    // =========================================================================
    // LAYER (5): Straight-Ended Chamfered Skeleton Horizontal Bridge (y=194.5..216.5)
    //            with Dual Milled Lightening Slots revealing Golden Brass Gears
    // =========================================================================
    const bridgeG = createSvgEl('g', { class: 'cyc-straight-skeleton-bridge' });

    // Dark recessed mechanical trough & exposed brass gears visible cleanly through the milled slots
    const leftSlotRecessG = createSvgEl('g', { 'clip-path': ctx.ref('slotLeftClip') });
    leftSlotRecessG.appendChild(createSvgEl('rect', { x: '76', y: '200', width: '52', height: '12', fill: '#2B313C' }));
    const leftBrassGearEl = createSvgEl('g', { id: ctx.id('leftBrassGear'), transform: 'translate(106, 206)' });
    leftBrassGearEl.appendChild(createSvgEl('path', {
      d: createGearPath(0, 0, 18, 13.5, 11.2),
      fill: ctx.ref('brass'), stroke: '#6E4C14', 'stroke-width': '0.62'
    }));
    leftBrassGearEl.appendChild(createSvgEl('circle', { cx: '0', cy: '0', r: '6.8', fill: '#3A414E', stroke: '#7A5416', 'stroke-width': '0.55' }));
    leftBrassGearEl.appendChild(createSvgEl('circle', { cx: '0', cy: '0', r: '2.2', fill: '#B5246E', stroke: '#E8EDF4', 'stroke-width': '0.55' }));
    leftSlotRecessG.appendChild(leftBrassGearEl);
    leftSlotRecessG.appendChild(createSvgEl('rect', {
      x: '77', y: '201.4', width: '50', height: '8.2', rx: '4.1',
      fill: 'none', stroke: 'rgba(10,14,20,0.48)', 'stroke-width': '1.6'
    }));
    bridgeG.appendChild(leftSlotRecessG);

    const rightSlotRecessG = createSvgEl('g', { 'clip-path': ctx.ref('slotRightClip') });
    rightSlotRecessG.appendChild(createSvgEl('rect', { x: '172', y: '200', width: '52', height: '12', fill: '#2B313C' }));
    const rightBrassGearEl = createSvgEl('g', { id: ctx.id('rightBrassGear'), transform: 'translate(194, 206)' });
    rightBrassGearEl.appendChild(createSvgEl('path', {
      d: createGearPath(0, 0, 18, 13.5, 11.2),
      fill: ctx.ref('brass'), stroke: '#6E4C14', 'stroke-width': '0.62'
    }));
    rightBrassGearEl.appendChild(createSvgEl('circle', { cx: '0', cy: '0', r: '6.8', fill: '#3A414E', stroke: '#7A5416', 'stroke-width': '0.55' }));
    rightBrassGearEl.appendChild(createSvgEl('circle', { cx: '0', cy: '0', r: '2.2', fill: '#B5246E', stroke: '#E8EDF4', 'stroke-width': '0.55' }));
    rightSlotRecessG.appendChild(rightBrassGearEl);
    rightSlotRecessG.appendChild(createSvgEl('rect', {
      x: '173', y: '201.4', width: '50', height: '8.2', rx: '4.1',
      fill: 'none', stroke: 'rgba(10,14,20,0.48)', 'stroke-width': '1.6'
    }));
    bridgeG.appendChild(rightSlotRecessG);

    // Straight-ended 45° chamfered horizontal bridge with central pivot boss + dual pierced pill slots!
    const bridgeOuterD = [
      'M 61.0,194.5',
      'L 138.0,194.5 L 141.5,191.5 L 158.5,191.5 L 162.0,194.5',
      'L 239.0,194.5 L 246.0,201.5 L 246.0,209.5 L 239.0,216.5',
      'L 162.0,216.5 L 158.5,219.5 L 141.5,219.5 L 138.0,216.5',
      'L 61.0,216.5 L 54.0,209.5 L 54.0,201.5 Z'
    ].join(' ');
    const bridgeSkeletonD = bridgeOuterD + ' ' +
      pillSubpath(77.0, 201.4, 50.0, 8.2) + ' ' +
      pillSubpath(173.0, 201.4, 50.0, 8.2);

    // Pure-vector elevation cast shadow
    bridgeG.appendChild(createSvgEl('path', {
      d: bridgeSkeletonD, 'fill-rule': 'evenodd',
      transform: 'translate(1.4, 2.6)', fill: 'rgba(14,19,28,0.18)', 'pointer-events': 'none'
    }));
    bridgeG.appendChild(createSvgEl('path', {
      d: bridgeSkeletonD, 'fill-rule': 'evenodd',
      transform: 'translate(0.7, 1.4)', fill: 'rgba(14,19,28,0.24)', 'pointer-events': 'none'
    }));
    // Brushed horizontal steel body
    bridgeG.appendChild(createSvgEl('path', {
      d: bridgeSkeletonD, 'fill-rule': 'evenodd',
      fill: ctx.ref('bridgeMetal'), stroke: '#454D5A', 'stroke-width': '1.0', 'stroke-linejoin': 'miter',
      class: 'cyc-lower-bridge'
    }));
    bridgeG.appendChild(createSvgEl('path', {
      d: bridgeSkeletonD, 'fill-rule': 'evenodd',
      fill: ctx.ref('horizBrush'), opacity: '0.62', 'pointer-events': 'none'
    }));
    // Crisp 45° mirror chamfer along top & bottom edges of straight bridge
    bridgeG.appendChild(createSvgEl('path', {
      d: 'M 55.4,201.8 L 61.6,195.6 L 138.4,195.6 L 141.9,192.6 L 158.1,192.6 L 161.6,195.6 L 238.4,195.6 L 244.6,201.8',
      fill: 'none', stroke: 'rgba(255,255,255,0.92)', 'stroke-width': '1.05', 'stroke-linecap': 'round'
    }));
    bridgeG.appendChild(createSvgEl('path', {
      d: 'M 61.6,215.4 L 138.4,215.4 L 141.9,218.4 L 158.1,218.4 L 161.6,215.4 L 238.4,215.4',
      fill: 'none', stroke: 'rgba(255,255,255,0.52)', 'stroke-width': '0.72', 'stroke-linecap': 'round'
    }));
    // Bright machined mirror chamfers framing both skeleton lightening slots
    bridgeG.appendChild(createSvgEl('rect', {
      x: '76.6', y: '201.0', width: '50.8', height: '9.0', rx: '4.5',
      fill: 'none', stroke: 'rgba(255,255,255,0.86)', 'stroke-width': '0.78'
    }));
    bridgeG.appendChild(createSvgEl('rect', {
      x: '172.6', y: '201.0', width: '50.8', height: '9.0', rx: '4.5',
      fill: 'none', stroke: 'rgba(255,255,255,0.86)', 'stroke-width': '0.78'
    }));
    // Two symmetric countersunk bridge anchor screws seated cleanly near chamfered tips
    appendSlottedScrew(bridgeG, ctx, 65.5, 205.5, 3.45, -34, true);
    appendSlottedScrew(bridgeG, ctx, 234.5, 205.5, 3.45, 28, true);
    // Central coaxial bearing seat ring at (PX=150, PY=204)
    bridgeG.appendChild(createSvgEl('circle', {
      cx: PX, cy: PY, r: '9.2', fill: '#48505D', stroke: 'rgba(255,255,255,0.82)', 'stroke-width': '0.72'
    }));
    bridgeG.appendChild(createSvgEl('circle', {
      cx: PX, cy: PY, r: '7.6', fill: '#262C36', stroke: '#5D6674', 'stroke-width': '0.68'
    }));
    dialInner.appendChild(bridgeG);

    // =========================================================================
    // LAYER (6): Twin Ultra-Slim Mirror-Edged Coaxial Retrograde Needles
    //            Emerging cleanly from the Bridge's Central Coaxial Pivot (150, 204)
    // =========================================================================
    // Shorter Hour Needle (reaches inner 0..12h scale at r=95.5)
    const hourHandEl = createSvgEl('g', { id: ctx.id('cycHourHand'), class: 'cyc-retro-hand' });
    hourHandEl.appendChild(createSvgEl('path', {
      d: 'M 148.1,206 L 149.2,110 L 150,106.5 L 150.8,110 L 151.9,206 Z',
      transform: 'translate(1.2, 2.0)', fill: 'rgba(14,19,28,0.28)', 'pointer-events': 'none'
    }));
    hourHandEl.appendChild(createSvgEl('path', {
      d: 'M 148.1,206 L 149.2,110 L 150,106.5 L 150.8,110 L 151.9,206 Z',
      fill: '#ECEFF4', stroke: '#323842', 'stroke-width': '0.68', class: 'cyc-hr-hand-body'
    }));
    hourHandEl.appendChild(createSvgEl('line', {
      x1: '150', y1: '204', x2: '150', y2: '108',
      stroke: '#FFFFFF', 'stroke-width': '0.6'
    }));
    dialInner.appendChild(hourHandEl);

    // Longer Minute Needle (reaches outer 0..60m scale at r=122)
    const minHandEl = createSvgEl('g', { id: ctx.id('cycMinHand'), class: 'cyc-retro-hand' });
    minHandEl.appendChild(createSvgEl('path', {
      d: 'M 148.3,206 L 149.3,85 L 150,80.5 L 150.7,85 L 151.7,206 Z',
      transform: 'translate(1.4, 2.3)', fill: 'rgba(14,19,28,0.30)', 'pointer-events': 'none'
    }));
    minHandEl.appendChild(createSvgEl('path', {
      d: 'M 148.3,206 L 149.3,85 L 150,80.5 L 150.7,85 L 151.7,206 Z',
      fill: '#F5F7FA', stroke: '#2B313B', 'stroke-width': '0.65'
    }));
    minHandEl.appendChild(createSvgEl('line', {
      x1: '150', y1: '204', x2: '150', y2: '83',
      stroke: '#FFFFFF', 'stroke-width': '0.65'
    }));
    dialInner.appendChild(minHandEl);

    // Central Coaxial Pivot Bearing Cap anchoring both needles onto the straight bridge!
    const pivotCapG = createSvgEl('g', { class: 'cyc-coaxial-cap', 'pointer-events': 'none' });
    pivotCapG.appendChild(createSvgEl('circle', { cx: (PX + 0.7).toFixed(1), cy: (PY + 1.2).toFixed(1), r: '6.2', fill: 'rgba(14,19,28,0.30)' }));
    pivotCapG.appendChild(createSvgEl('circle', { cx: PX, cy: PY, r: '6.0', fill: ctx.ref('pivotCap'), stroke: '#3A414D', 'stroke-width': '0.85' }));
    pivotCapG.appendChild(createSvgEl('circle', { cx: PX, cy: PY, r: '4.6', fill: 'none', stroke: 'rgba(255,255,255,0.88)', 'stroke-width': '0.62' }));
    pivotCapG.appendChild(createSvgEl('circle', { cx: PX, cy: PY, r: '2.1', fill: '#2B323D', stroke: 'rgba(255,255,255,0.65)', 'stroke-width': '0.45' }));
    pivotCapG.appendChild(createSvgEl('circle', { cx: (PX - 0.6).toFixed(1), cy: (PY - 0.6).toFixed(1), r: '0.65', fill: '#FFFFFF' }));
    dialInner.appendChild(pivotCapG);

    // =========================================================================
    // LAYER (7): Box Sapphire Crystal Optical Reflection Overlay
    // =========================================================================
    dialInner.appendChild(createSvgEl('circle', { cx: CX, cy: CY, r: '114.5', fill: ctx.ref('glassShine'), 'pointer-events': 'none' }));
    dialInner.appendChild(createSvgEl('path', { d: 'M 56,82 Q 112,42 184,48 Q 126,66 72,114 Z', fill: 'rgba(255,255,255,0.12)', 'pointer-events': 'none' }));
    dialClickableEl.appendChild(dialInner);

    dialClickableEl.appendChild(createSvgEl('circle', { cx: CX, cy: CY, r: '114.5', fill: 'none', stroke: 'rgba(255,255,255,0.52)', 'stroke-width': '1.35', 'pointer-events': 'none' }));
    svg.appendChild(dialClickableEl);

    return {
      uid: uid,
      svg: svg,
      dialClickableEl: dialClickableEl,
      crownEl: crownBuilt.crownEl,
      crownKnurlsEl: crownBuilt.crownKnurlsEl,
      hourHandEl: hourHandEl,
      minHandEl: minHandEl,
      secDiscEl: secDiscEl,
      leftBrassGearEl: leftBrassGearEl,
      rightBrassGearEl: rightBrassGearEl,
      roundBadgeEl: roundBadgeEl,
      visualAlarmRingEl: visualAlarmRingEl
    };
  }

  function mount(containerEl, callbacks) {
    if (!containerEl) return null;
    const cb = callbacks || {};
    containerEl.innerHTML = '';
    const parts = buildCycloidSvg();
    containerEl.appendChild(parts.svg);

    const crownOverlayEl = document.createElement('div');
    crownOverlayEl.id = parts.uid + 'crownTouchOverlay';
    crownOverlayEl.className = 'crown-touch-overlay is-crown-2h';
    crownOverlayEl.setAttribute('tabindex', '0');
    crownOverlayEl.setAttribute('role', 'slider');
    crownOverlayEl.setAttribute('aria-label', '2시 용두 (0단 잠금) — 1회 클릭 1단(±1분), 2회 클릭 2단(±5분)');
    containerEl.appendChild(crownOverlayEl);

    let crownPosition = 0;
    let crownVisualShift = 0;
    let pointerDragging = false;
    let touchDragging = false;
    let downClientX = 0, downClientY = 0, lastClientX = 0, lastClientY = 0;
    let dragAccum = 0, gestureStepsEmitted = 0, lockedHintEmitted = false;
    let turnTimerId = null;
    const COS_M22 = Math.cos((-22 * Math.PI) / 180);
    const SIN_M22 = Math.sin((-22 * Math.PI) / 180);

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
      dragAccum += (-dy * COS_M22) + (dx * SIN_M22 * 0.65);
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
      const isTimerMode = snapshot.mode === 'pomodoro' || snapshot.mode === 'countdown' || snapshot.mode === 'stopwatch';
      const tHours = Number(snapshot.tHours) || 0;
      const hourScaleVal = isTimerMode && typeof snapshot.rawHours === 'number'
        ? Math.max(0, Math.min(12, snapshot.rawHours))
        : (((tHours % 12) + 12) % 12);
      const wholeH = Math.floor(hourScaleVal + 1e-6);
      const fracMin = isTimerMode && wholeH >= 12
        ? 0
        : Math.max(0, Math.min(60, (hourScaleVal - wholeH) * 60));
      const secSweep = Number(snapshot.secondsSweep) || 0;

      // Retrograde Minute Needle (-48° -> +48° across 0..60m, sweeps backward in countdown)
      const minDeg = FAN_START + (fracMin / 60) * FAN_SPAN;
      parts.minHandEl.setAttribute('transform', 'rotate(' + minDeg.toFixed(2) + ' ' + PX + ' ' + PY + ')');

      // Retrograde Hour Needle (-48° -> +48° across 0..12h, sweeps backward in countdown)
      const hrDeg = FAN_START + (hourScaleVal / 12) * FAN_SPAN;
      parts.hourHandEl.setAttribute('transform', 'rotate(' + hrDeg.toFixed(2) + ' ' + PX + ' ' + PY + ')');

      // Semi-circular rotating small-seconds disc
      parts.secDiscEl.setAttribute('transform', 'rotate(' + (-secSweep * 6).toFixed(2) + ' 150 193)');

      // Subtle mechanical gear rotation visible through the bridge skeleton lightening slots
      const gDeg = Math.round(secSweep * 3);
      parts.leftBrassGearEl.setAttribute('transform', 'translate(106, 206) rotate(' + gDeg + ')');
      parts.rightBrassGearEl.setAttribute('transform', 'translate(194, 206) rotate(' + (-gDeg) + ')');

      // Pill Aperture: today's date in Desk Clock, Pomodoro round in Pomodoro, whole hours in Countdown/Stopwatch
      if (parts.roundBadgeEl) {
        let badgeVal;
        if (snapshot.mode === 'clock') {
          badgeVal = String(new Date().getDate());
        } else if (snapshot.mode === 'pomodoro') {
          badgeVal = String(snapshot.round || 1);
        } else {
          badgeVal = String(wholeH);
        }
        if (parts.roundBadgeEl.textContent !== badgeVal) {
          parts.roundBadgeEl.textContent = badgeVal;
        }
      }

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

  global.CycloidWatchEngine = {
    mount: mount
  };
})(typeof window !== 'undefined' ? window : globalThis);
