/**
 * CASPER™ V2 — NO.1 ALGEBRA Caliber Pure SVG Engine (algebra-watch-engine.js)
 * CASPER Golden-Ratio Off-Centre Moon Phase & Twin-Disc Big Date (Option 5-B):
 *   - Golden Ratio (1 : 1.618) & Exact Non-Overlapping Isosceles Triangle Architecture:
 *       * Main Time Subdial center M(103.5, 150.0), rOuter=63.5, rInner=39.25 (63.5 / 39.25 = 1.618)
 *       * Outsize Big Date center D(189.5, 100.5), frame 45.3 x 28.0 (45.3 / 28.0 = 1.618)
 *       * Moon Phase & Small Seconds center S(189.5, 199.5), r=34.0
 *       * Exact Isosceles Triangle: |MD| = |MS| = 99.23px, |DS| = 99.00px, zero overlap
 *   - Modernized Indices: slim 3D faceted polished steel baton markers + restrained upright
 *     geometric sans-serif 12 · 3 · 6 · 9 cardinal numerals
 *   - Softly Rounded Stepped Brushed-Steel Big Date Frame with fine central hairline divider
 *     preserving the 0.15mm dual-disc tens/units depth step
 *   - Smooth Graduated Arc Power Reserve sector (PX=185.0, PY=150.0) with slim CASPER vermilion
 *     (#C83228) low-reserve terminal zone & crisp FULL / LOW legends
 *   - Pure round lugless double-stepped mirror platinum case (r=136.5 -> dial r=119.5) with
 *     clean 3 o'clock finely fluted crown only (zero 10 o'clock case pusher)
 *   - Per-mount unique SVG <defs> & DOM ID isolation (`alg_<seq>_`) + zero SVG <filter> elements
 */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const XLINK_NS = 'http://www.w3.org/1999/xlink';
  const CX = 150;
  const CY = 150;

  // Exact Golden-Ratio (φ ≈ 1.618) & Isosceles Triangle Coordinates:
  //   M(103.5, 150.0), D(189.5, 100.5), S(189.5, 199.5) -> |MD| = |MS| = 99.228px, |DS| = 99.000px
  const MX = 103.5;
  const MY = 150.0;
  const R_MAIN = 63.5;
  const R_INNER = 39.25; // R_MAIN / R_INNER = 1.6178 ≈ φ

  // Big Date centered at D(189.5, 100.5) with exact Golden-Ratio aspect (45.3 / 28.0 = 1.6179 ≈ φ)
  const BD_W = 45.3;
  const BD_H = 28.0;
  const BD_X = 189.5 - BD_W / 2; // 166.85
  const BD_Y = 100.5 - BD_H / 2; // 86.50

  // Right-side FULL / LOW Power Reserve pivot on exact horizontal midline
  const PX = 185.0;
  const PY = 150.0;

  // Lower-right Celestial Moon Phase & Small Seconds centered at S(189.5, 199.5)
  const SX = 189.5;
  const SY = 199.5;
  const R_SEC = 34.0;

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

  // Clock angle polar helper: 0° = 12 o'clock (up), +90° = 3 o'clock (right)
  function polar(cx, cy, r, clockDeg) {
    const rad = (clockDeg - 90) * (Math.PI / 180);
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

  function starPoints(cx, cy, rOuter, rInner, rotDeg) {
    const pts = [];
    const base = (rotDeg || 0) - 90;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? rOuter : rInner;
      const rad = ((base + i * 36) * Math.PI) / 180;
      pts.push((cx + r * Math.cos(rad)).toFixed(2) + ',' + (cy + r * Math.sin(rad)).toFixed(2));
    }
    return pts.join(' ');
  }

  /**
   * Builds a rectangle path with selectively rounded left or right corners
   * (used for the dual tens/units apertures inside the rounded stepped Big Date frame).
   */
  function halfRoundedRectPath(x, y, w, h, rLeft, rRight) {
    const rl = Math.max(0, rLeft || 0);
    const rr = Math.max(0, rRight || 0);
    return [
      'M', (x + rl).toFixed(2) + ',' + y.toFixed(2),
      'L', (x + w - rr).toFixed(2) + ',' + y.toFixed(2),
      rr > 0 ? ('Q ' + (x + w).toFixed(2) + ',' + y.toFixed(2) + ' ' + (x + w).toFixed(2) + ',' + (y + rr).toFixed(2)) : '',
      'L', (x + w).toFixed(2) + ',' + (y + h - rr).toFixed(2),
      rr > 0 ? ('Q ' + (x + w).toFixed(2) + ',' + (y + h).toFixed(2) + ' ' + (x + w - rr).toFixed(2) + ',' + (y + h).toFixed(2)) : '',
      'L', (x + rl).toFixed(2) + ',' + (y + h).toFixed(2),
      rl > 0 ? ('Q ' + x.toFixed(2) + ',' + (y + h).toFixed(2) + ' ' + x.toFixed(2) + ',' + (y + h - rl).toFixed(2)) : '',
      'L', x.toFixed(2) + ',' + (y + rl).toFixed(2),
      rl > 0 ? ('Q ' + x.toFixed(2) + ',' + y.toFixed(2) + ' ' + (x + rl).toFixed(2) + ',' + y.toFixed(2)) : '',
      'Z'
    ].filter(Boolean).join(' ');
  }

  /**
   * Appends an applied upright geometric sans-serif cardinal numeral (12, 3, 6, 9)
   * with crisp metallic relief & cast shadow on the golden-ratio main subdial.
   */
  function appendAppliedCardinalNumeral(parent, ctx, numeral, deg) {
    const pt = polar(MX, MY, 48.2, deg);
    const g = createSvgEl('g', {
      transform: 'translate(' + pt.x.toFixed(2) + ', ' + pt.y.toFixed(2) + ')',
      class: 'alg-cardinal-group'
    });

    const sh = createSvgEl('text', {
      x: '0.50', y: '0.80',
      'text-anchor': 'middle', 'dominant-baseline': 'central',
      class: 'alg-num-shadow'
    });
    sh.textContent = numeral;
    g.appendChild(sh);

    const face = createSvgEl('text', {
      x: '0', y: '0',
      'text-anchor': 'middle', 'dominant-baseline': 'central',
      fill: ctx.ref('facetDark'),
      stroke: '#2C3440',
      'stroke-width': '0.32',
      class: 'alg-num-face'
    });
    face.textContent = numeral;
    g.appendChild(face);

    const hi = createSvgEl('text', {
      x: '-0.25', y: '-0.25',
      'text-anchor': 'middle', 'dominant-baseline': 'central',
      class: 'alg-num-hi'
    });
    hi.textContent = numeral;
    g.appendChild(hi);

    parent.appendChild(g);
  }

  /**
   * Appends a slim 3D split-facet polished steel baton hour index
   * at positions 1, 2, 4, 5, 7, 8, 10, 11 o'clock on the main subdial.
   */
  function appendPolishedBatonIndex(parent, ctx, deg) {
    const pt = polar(MX, MY, 48.4, deg);
    const g = createSvgEl('g', {
      transform: 'translate(' + pt.x.toFixed(2) + ', ' + pt.y.toFixed(2) + ') rotate(' + deg + ')',
      class: 'alg-baton-group'
    });

    // Subtle cast drop shadow onto matte silver chapter ring
    g.appendChild(createSvgEl('rect', {
      x: '-1.05', y: '-5.4', width: '2.10', height: '10.8', rx: '0.45',
      fill: 'rgba(16,22,32,0.24)', transform: 'translate(0.65, 0.90)'
    }));
    // Left bright mirror-polished facet
    g.appendChild(createSvgEl('polygon', {
      points: '-0.95,-5.3 0,-5.3 0,5.3 -0.95,5.3',
      fill: ctx.ref('facetLight'), stroke: '#545E6C', 'stroke-width': '0.28', class: 'alg-marker-light'
    }));
    // Right shaded rhodium facet
    g.appendChild(createSvgEl('polygon', {
      points: '0,-5.3 0.95,-5.3 0.95,5.3 0,5.3',
      fill: ctx.ref('facetDark'), stroke: '#3C4552', 'stroke-width': '0.28', class: 'alg-marker-dark'
    }));
    // Crisp specular center keel ridge & chamfered ends
    g.appendChild(createSvgEl('line', {
      x1: '0', y1: '-4.8', x2: '0', y2: '4.8',
      stroke: 'rgba(255,255,255,0.92)', 'stroke-width': '0.42'
    }));
    g.appendChild(createSvgEl('rect', {
      x: '-0.95', y: '-5.3', width: '1.90', height: '10.6', rx: '0.35',
      fill: 'none', stroke: 'rgba(255,255,255,0.58)', 'stroke-width': '0.25'
    }));

    parent.appendChild(g);
  }

  /**
   * Builds the 3 o'clock finely fluted cylindrical platinum crown (0/1/2 stages).
   */
  function buildAlgebraCrown(ctx) {
    const crownEl = createSvgEl('g', {
      id: ctx.id('crownControl'),
      class: 'crown-control',
      transform: 'rotate(0 150 150)'
    });

    crownEl.appendChild(createSvgEl('rect', {
      class: 'crown-hit', x: '278', y: '116', width: '46', height: '68', rx: '8', fill: 'transparent'
    }));

    crownEl.appendChild(createSvgEl('rect', {
      id: ctx.id('crownStem'),
      x: '281.0', y: '146.2', width: '18.0', height: '7.6',
      fill: ctx.ref('crownNeck'), stroke: '#2A3039', 'stroke-width': '0.75'
    }));

    const crownSlideEl = createSvgEl('g', { id: ctx.id('crownSlide'), class: 'crown-slide' });

    crownSlideEl.appendChild(createSvgEl('rect', {
      x: '288.4', y: '136.4', width: '14.2', height: '29.6', rx: '2.6',
      fill: 'rgba(18,24,34,0.20)', 'pointer-events': 'none'
    }));

    crownSlideEl.appendChild(createSvgEl('rect', {
      x: '285.2', y: '141.6', width: '3.6', height: '16.8',
      fill: ctx.ref('crownNeck'), stroke: '#343C48', 'stroke-width': '0.7'
    }));

    crownSlideEl.appendChild(createSvgEl('rect', {
      x: '288.0', y: '135.2', width: '14.2', height: '29.6', rx: '2.5',
      class: 'crown-body', fill: ctx.ref('crownCyl'), stroke: '#2F3642', 'stroke-width': '1.0'
    }));

    const crownKnurlsEl = createSvgEl('g', { id: ctx.id('crownKnurls'), 'clip-path': ctx.ref('crownClip') });
    for (let y = 136.6; y <= 163.6; y += 2.35) {
      crownKnurlsEl.appendChild(createSvgEl('line', {
        x1: '288.6', y1: y.toFixed(2), x2: '300.6', y2: y.toFixed(2),
        stroke: 'rgba(18, 23, 31, 0.62)', 'stroke-width': '1.0'
      }));
      crownKnurlsEl.appendChild(createSvgEl('line', {
        x1: '288.6', y1: (y + 0.95).toFixed(2), x2: '300.6', y2: (y + 0.95).toFixed(2),
        stroke: 'rgba(255, 255, 255, 0.86)', 'stroke-width': '0.68'
      }));
    }
    crownSlideEl.appendChild(crownKnurlsEl);

    crownSlideEl.appendChild(createSvgEl('line', {
      x1: '300.6', y1: '136.6', x2: '300.6', y2: '163.4',
      stroke: 'rgba(255,255,255,0.88)', 'stroke-width': '0.9'
    }));

    crownEl.appendChild(crownSlideEl);
    return { crownEl: crownEl, crownSlideEl: crownSlideEl, crownKnurlsEl: crownKnurlsEl };
  }

  function buildAlgebraSvg() {
    const uid = 'alg_' + (++instanceSeq) + '_';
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
      class: 'no5-svg is-algebra-caliber',
      role: 'img',
      'aria-label': 'NO.1 ALGEBRA — CASPER 황금비 오프센터 문페이즈 시계'
    });

    const defs = createSvgEl('defs');
    const crownBuilt = buildAlgebraCrown(ctx);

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

    // Mirror-polished platinum convex bezel sheen
    addLinearGrad('platCase', { x1: '14%', y1: '2%', x2: '86%', y2: '98%' }, [
      ['0%', '#FFFFFF'],
      ['14%', '#E6EBF2'],
      ['28%', '#6D7684'],
      ['44%', '#FFFFFF'],
      ['60%', '#CFD6E0'],
      ['76%', '#565F6D'],
      ['90%', '#EDF1F6'],
      ['100%', '#98A2B0']
    ]);

    addLinearGrad('bezelStep', { x1: '86%', y1: '8%', x2: '14%', y2: '92%' }, [
      ['0%', '#434B57'],
      ['20%', '#F5F7FA'],
      ['42%', '#8C95A3'],
      ['64%', '#FFFFFF'],
      ['84%', '#5C6573'],
      ['100%', '#E2E7EE']
    ]);

    addLinearGrad('crownCyl', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', '#363E4A'], ['18%', '#DDE3EC'], ['38%', '#FFFFFF'], ['64%', '#B0B9C7'], ['86%', '#606976'], ['100%', '#282E38']
    ]);

    addLinearGrad('crownNeck', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', '#282E36'], ['34%', '#8B94A0'], ['68%', '#4E5662'], ['100%', '#20252D']
    ]);

    // Solid-Silver Matte Argenté Dial Plate
    addRadialGrad('argenteDial', { cx: '45%', cy: '36%', r: '72%' }, [
      ['0%', '#F1F3F6'], ['52%', '#E4E7EC'], ['84%', '#D4D9E0'], ['100%', '#C3C8D1']
    ]);

    const pGrain = createSvgEl('pattern', { id: ctx.id('silverGrain'), width: '4', height: '4', patternUnits: 'userSpaceOnUse' });
    pGrain.appendChild(createSvgEl('circle', { cx: '1.0', cy: '1.1', r: '0.42', fill: 'rgba(110,118,130,0.085)' }));
    pGrain.appendChild(createSvgEl('circle', { cx: '3.0', cy: '2.9', r: '0.38', fill: 'rgba(255,255,255,0.34)' }));
    defs.appendChild(pGrain);

    addRadialGrad('dialAO', { cx: '50%', cy: '50%', r: '50%' }, [
      ['0%', 'rgba(15,23,42,0)'], ['89%', 'rgba(15,23,42,0)'], ['95.5%', 'rgba(15,23,42,0.07)'], ['100%', 'rgba(15,23,42,0.24)']
    ]);

    // Main Time Subdial Outer Chapter Ring & Golden-Ratio Recessed Inner Disc
    addRadialGrad('subChapter', { cx: '42%', cy: '38%', r: '66%' }, [
      ['0%', '#EEF1F5'], ['65%', '#E1E5EB'], ['100%', '#D1D6DF']
    ]);

    addRadialGrad('subInner', { cx: '56%', cy: '58%', r: '65%' }, [
      ['0%', '#E4E8ED'], ['70%', '#D8DCE4'], ['100%', '#C7CCD6']
    ]);

    // Softly Rounded Stepped Brushed-Steel Big Date Frame Gradients & Horizontal Satin Grain
    addLinearGrad('dateFrame', { x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
      ['0%', '#F8FAFD'], ['26%', '#D2D8E1'], ['52%', '#ECEFF4'], ['78%', '#97A0AE'], ['100%', '#626B79']
    ]);

    addLinearGrad('dateStepInner', { x1: '0%', y1: '10%', x2: '100%', y2: '90%' }, [
      ['0%', '#E5E9F0'], ['45%', '#C8CFD9'], ['100%', '#A2ABB8']
    ]);

    const pDateBrush = createSvgEl('pattern', { id: ctx.id('dateBrush'), width: '16', height: '2.0', patternUnits: 'userSpaceOnUse' });
    pDateBrush.appendChild(createSvgEl('line', { x1: '0', y1: '0.5', x2: '16', y2: '0.5', stroke: 'rgba(255,255,255,0.42)', 'stroke-width': '0.45' }));
    pDateBrush.appendChild(createSvgEl('line', { x1: '0', y1: '1.4', x2: '16', y2: '1.4', stroke: 'rgba(30,36,46,0.12)', 'stroke-width': '0.42' }));
    defs.appendChild(pDateBrush);

    // Left Tens Disc (upper plane, 0.15mm closer to sapphire crystal)
    addLinearGrad('dateTensWell', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', '#FFFFFF'], ['70%', '#FAFBFD'], ['100%', '#F1F4F8']
    ]);

    // Right Units Disc (0.15mm recessed lower plane)
    addLinearGrad('dateUnitsWell', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', '#EFF2F7'], ['30%', '#F6F8FB'], ['100%', '#E9EDF3']
    ]);

    addLinearGrad('dateLipShallow', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', 'rgba(15,20,28,0.22)'], ['26%', 'rgba(15,20,28,0.04)'], ['100%', 'rgba(15,20,28,0)']
    ]);

    addLinearGrad('dateLipDeep', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', 'rgba(15,20,28,0.34)'], ['32%', 'rgba(15,20,28,0.09)'], ['100%', 'rgba(15,20,28,0)']
    ]);

    addLinearGrad('dateStepSide', { x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, [
      ['0%', 'rgba(15,20,28,0.24)'], ['45%', 'rgba(15,20,28,0.06)'], ['100%', 'rgba(15,20,28,0)']
    ]);

    // 3D Split-Facet Rhodium/Polished-Steel Hands & Baton Indices
    addLinearGrad('facetLight', { x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
      ['0%', '#FFFFFF'], ['45%', '#F1F4F8'], ['100%', '#C4CCD8']
    ]);

    addLinearGrad('facetDark', { x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
      ['0%', '#B0B9C6'], ['45%', '#747E8D'], ['100%', '#424A57']
    ]);

    addRadialGrad('hubCap', { cx: '36%', cy: '30%', r: '70%' }, [
      ['0%', '#FFFFFF'], ['45%', '#DCE2EB'], ['82%', '#858E9D'], ['100%', '#444C59']
    ]);

    // Deep Royal Celestial Blue Enamel Sky & Solid-Silver Moon Disc
    addRadialGrad('moonSky', { cx: '50%', cy: '36%', r: '66%' }, [
      ['0%', '#2860C7'], ['46%', '#194497'], ['84%', '#102D6B'], ['100%', '#0A1C46']
    ]);

    addRadialGrad('moonOrb', { cx: '36%', cy: '30%', r: '68%' }, [
      ['0%', '#FFFFFF'], ['44%', '#EEF2F7'], ['76%', '#C4CCD8'], ['100%', '#909AA8']
    ]);

    addRadialGrad('moonInnerShadow', { cx: '50%', cy: '52%', r: '52%' }, [
      ['0%', 'rgba(5,12,30,0)'], ['74%', 'rgba(5,12,30,0)'], ['92%', 'rgba(5,12,30,0.20)'], ['100%', 'rgba(5,12,30,0.48)']
    ]);

    addRadialGrad('secDish', { cx: '52%', cy: '58%', r: '64%' }, [
      ['0%', '#EAECEF'], ['70%', '#DCE0E6'], ['100%', '#C7CCD5']
    ]);

    addLinearGrad('glassAR', { x1: '8%', y1: '4%', x2: '92%', y2: '96%' }, [
      ['0%', 'rgba(255,255,255,0.20)'],
      ['16%', 'rgba(210,228,255,0.06)'],
      ['32%', 'rgba(255,255,255,0)'],
      ['50%', 'rgba(255,255,255,0.04)'],
      ['60%', 'rgba(255,255,255,0)'],
      ['100%', 'rgba(15,23,42,0.06)']
    ]);

    // Clip paths (strictly isolated with alg_<seq>_)
    const clipDial = createSvgEl('clipPath', { id: ctx.id('dialClip') });
    clipDial.appendChild(createSvgEl('circle', { cx: CX, cy: CY, r: '119.5' }));
    defs.appendChild(clipDial);

    const clipCrown = createSvgEl('clipPath', { id: ctx.id('crownClip') });
    clipCrown.appendChild(createSvgEl('rect', { x: '288.0', y: '135.2', width: '14.2', height: '29.6', rx: '2.5' }));
    defs.appendChild(clipCrown);

    // Arched Moon Phase aperture: upper dome (r=26.8) over sculpted double-hump silver cloud bridge
    const moonApertureD = [
      'M ' + (SX - 26.8).toFixed(2) + ',' + (SY + 0.8).toFixed(2),
      'A 26.8,26.8 0 0,1 ' + (SX + 26.8).toFixed(2) + ',' + (SY + 0.8).toFixed(2),
      'A 14.3,14.3 0 0,0 ' + SX.toFixed(2) + ',' + (SY + 3.6).toFixed(2),
      'A 14.3,14.3 0 0,0 ' + (SX - 26.8).toFixed(2) + ',' + (SY + 0.8).toFixed(2),
      'Z'
    ].join(' ');

    const clipMoon = createSvgEl('clipPath', { id: ctx.id('moonApertureClip') });
    clipMoon.appendChild(createSvgEl('path', { d: moonApertureD }));
    defs.appendChild(clipMoon);

    // Curved perimeter typography paths
    defs.appendChild(createSvgEl('path', {
      id: ctx.id('topBrandPath'),
      d: describeArc(CX, CY, 102.8, -44, 40, false)
    }));
    defs.appendChild(createSvgEl('path', {
      id: ctx.id('botBarrelPath'),
      d: describeArc(CX, CY, 107.6, 224, 174, true)
    }));
    defs.appendChild(createSvgEl('path', {
      id: ctx.id('subStudioPath'),
      d: describeArc(MX, MY, 69.2, 206, 154, true)
    }));
    defs.appendChild(createSvgEl('path', {
      id: ctx.id('prFullPath'),
      d: describeArc(CX, CY, 103.8, 41, 55, false)
    }));
    defs.appendChild(createSvgEl('path', {
      id: ctx.id('prLowPath'),
      d: describeArc(CX, CY, 103.8, 109, 123, false)
    }));

    svg.appendChild(defs);

    const visualAlarmRingEl = createSvgEl('circle', {
      cx: CX, cy: CY, r: '143.5', fill: 'none', class: 'visual-alarm-ring', 'stroke-width': '4'
    });
    svg.appendChild(visualAlarmRingEl);

    // LAYER (1): Pure Round Case with 3 o'clock Finely Fluted Platinum Crown Only (no 10h pusher!)
    svg.appendChild(crownBuilt.crownEl);

    const dialClickableEl = createSvgEl('g', { class: 'dial-clickable' });

    // =========================================================================
    // LAYER (2): Pure Round Lugless Double-Stepped Mirror-Polished Platinum Case
    // =========================================================================
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '136.5',
      fill: ctx.ref('platCase'), stroke: '#323945', 'stroke-width': '1.35', class: 'alg-case-outer'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '134.8',
      fill: 'none', stroke: 'rgba(255,255,255,0.78)', 'stroke-width': '0.9'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '130.6',
      fill: ctx.ref('bezelStep'), stroke: 'rgba(30,36,46,0.52)', 'stroke-width': '0.95'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '128.4',
      fill: 'none', stroke: 'rgba(255,255,255,0.88)', 'stroke-width': '1.0'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '123.0',
      fill: ctx.ref('platCase'), stroke: 'rgba(34,40,50,0.44)', 'stroke-width': '0.85'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '121.0',
      fill: 'none', stroke: 'rgba(255,255,255,0.76)', 'stroke-width': '0.75'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '119.5',
      fill: ctx.ref('argenteDial'), stroke: '#4A5362', 'stroke-width': '0.9', class: 'alg-dial-face'
    }));

    const dialInner = createSvgEl('g', { 'clip-path': ctx.ref('dialClip') });
    dialInner.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '119.5', fill: ctx.ref('silverGrain'), opacity: '0.76', 'pointer-events': 'none'
    }));
    dialInner.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '119.5', fill: ctx.ref('dialAO'), 'pointer-events': 'none'
    }));

    // =========================================================================
    // LAYER (3): CASPER Architectural Perimeter & Sub-Signature Typography
    // =========================================================================
    function appendArcText(pathKey, text, cls) {
      const href = '#' + ctx.id(pathKey);
      const t = createSvgEl('text', { class: cls });
      const tp = createSvgEl('textPath', { href: href, startOffset: '50%', 'text-anchor': 'middle' });
      tp.setAttributeNS(XLINK_NS, 'xlink:href', href);
      tp.textContent = text;
      t.appendChild(tp);
      dialInner.appendChild(t);
    }
    appendArcText('topBrandPath', 'CASPER  ·  ALGEBRA', 'alg-brand-arc');

    const subBrandEl = createSvgEl('text', {
      x: '148.0', y: '68.6', 'text-anchor': 'middle', class: 'alg-sub-txt'
    });
    subBrandEl.textContent = 'CAL. C01';
    dialInner.appendChild(subBrandEl);

    appendArcText('botBarrelPath', 'TWIN BARREL', 'alg-barrel-arc');
    appendArcText('subStudioPath', 'CASPER ATELIER', 'alg-studio-txt');

    // =========================================================================
    // LAYER (4): Golden-Ratio Off-Center Main Time Subdial
    //            M(103.5, 150.0), rOuter = 63.5, rInner = 39.25 (1 : 1.618)
    // =========================================================================
    const mainSubG = createSvgEl('g', { class: 'alg-main-subdial' });

    mainSubG.appendChild(createSvgEl('circle', {
      cx: MX, cy: MY, r: R_MAIN.toFixed(2),
      fill: ctx.ref('subChapter'), stroke: 'rgba(42,50,62,0.38)', 'stroke-width': '1.0', class: 'alg-sub-plate'
    }));
    mainSubG.appendChild(createSvgEl('path', {
      d: describeArc(MX, MY, R_MAIN - 0.65, 130, 310, true),
      fill: 'none', stroke: 'rgba(255,255,255,0.78)', 'stroke-width': '0.9'
    }));

    // Subtle concentric satin azurage sheen inside chapter ring
    for (let ar = 42.5; ar <= 54.5; ar += 3.0) {
      mainSubG.appendChild(createSvgEl('circle', {
        cx: MX, cy: MY, r: ar.toFixed(1), fill: 'none',
        stroke: ar % 6 < 3 ? 'rgba(255,255,255,0.22)' : 'rgba(54,64,78,0.06)',
        'stroke-width': '0.6', 'pointer-events': 'none'
      }));
    }

    // Precision 60-minute perimeter track + 12 crisp applied luminous box pips
    for (let m = 0; m < 60; m++) {
      const deg = m * 6;
      if (m % 5 === 0) {
        const pBox = polar(MX, MY, 59.1, deg);
        const boxG = createSvgEl('g', {
          transform: 'translate(' + pBox.x.toFixed(2) + ', ' + pBox.y.toFixed(2) + ') rotate(' + deg + ')'
        });
        boxG.appendChild(createSvgEl('rect', {
          x: '-1.30', y: '-2.0', width: '2.6', height: '4.0', rx: '0.45',
          fill: '#F5F7FB', stroke: '#363F4D', 'stroke-width': '0.70', class: 'alg-pip-box'
        }));
        mainSubG.appendChild(boxG);
      } else {
        const p1 = polar(MX, MY, 57.5, deg);
        const p2 = polar(MX, MY, 60.9, deg);
        mainSubG.appendChild(createSvgEl('line', {
          x1: p1.x.toFixed(2), y1: p1.y.toFixed(2),
          x2: p2.x.toFixed(2), y2: p2.y.toFixed(2),
          stroke: '#191E26', 'stroke-width': '0.72', 'stroke-linecap': 'butt', class: 'alg-min-tick'
        }));
      }
    }

    // Golden-Ratio Recessed Matte Inner Circle (r = 39.25)
    mainSubG.appendChild(createSvgEl('circle', {
      cx: MX, cy: MY, r: R_INNER.toFixed(2),
      fill: ctx.ref('subInner'), stroke: 'rgba(38,46,58,0.38)', 'stroke-width': '0.85', class: 'alg-sub-inner'
    }));
    mainSubG.appendChild(createSvgEl('path', {
      d: describeArc(MX, MY, R_INNER - 0.6, 125, 305, true),
      fill: 'none', stroke: 'rgba(255,255,255,0.68)', 'stroke-width': '0.78'
    }));

    // 4 Applied Restrained Geometric Sans-Serif Cardinal Numerals (12, 3, 6, 9)
    appendAppliedCardinalNumeral(mainSubG, ctx, '12', 0);
    appendAppliedCardinalNumeral(mainSubG, ctx, '3', 90);
    appendAppliedCardinalNumeral(mainSubG, ctx, '6', 180);
    appendAppliedCardinalNumeral(mainSubG, ctx, '9', 270);

    // 8 Slim Applied 3D Polished Steel Baton Indices (1, 2, 4, 5, 7, 8, 10, 11)
    [30, 60, 120, 150, 210, 240, 300, 330].forEach(function (deg) {
      appendPolishedBatonIndex(mainSubG, ctx, deg);
    });

    dialInner.appendChild(mainSubG);

    // =========================================================================
    // LAYER (5): Rounded Stepped Brushed-Steel Big Date Frame (45.3 x 28.0 = 1.618)
    //            Centered on Isosceles Apex D(189.5, 100.5) with 0.15mm Dual-Disc Step
    // =========================================================================
    const bigDateG = createSvgEl('g', { class: 'alg-big-date' });

    // Soft cast shadow beneath rounded stepped steel frame
    bigDateG.appendChild(createSvgEl('rect', {
      x: (BD_X + 0.9).toFixed(2), y: (BD_Y + 1.55).toFixed(2),
      width: BD_W.toFixed(2), height: BD_H.toFixed(2), rx: '5.2',
      fill: 'rgba(16,22,32,0.22)', 'pointer-events': 'none'
    }));
    // Outer softly rounded brushed steel frame
    bigDateG.appendChild(createSvgEl('rect', {
      x: BD_X.toFixed(2), y: BD_Y.toFixed(2),
      width: BD_W.toFixed(2), height: BD_H.toFixed(2), rx: '5.0',
      fill: ctx.ref('dateFrame'), stroke: '#4A5362', 'stroke-width': '0.88', class: 'alg-date-frame'
    }));
    // Horizontal satin-brushed grain on stepped frame terrace
    bigDateG.appendChild(createSvgEl('rect', {
      x: (BD_X + 0.4).toFixed(2), y: (BD_Y + 0.4).toFixed(2),
      width: (BD_W - 0.8).toFixed(2), height: (BD_H - 0.8).toFixed(2), rx: '4.6',
      fill: ctx.ref('dateBrush'), opacity: '0.72', 'pointer-events': 'none'
    }));
    // Inner stepped metallic shoulder + crisp bright chamfer rim (ZERO miter diagonal lines!)
    bigDateG.appendChild(createSvgEl('rect', {
      x: (BD_X + 1.35).toFixed(2), y: (BD_Y + 1.35).toFixed(2),
      width: (BD_W - 2.7).toFixed(2), height: (BD_H - 2.7).toFixed(2), rx: '3.9',
      fill: ctx.ref('dateStepInner'), stroke: 'rgba(255,255,255,0.88)', 'stroke-width': '0.72'
    }));

    const winY = BD_Y + 2.85;
    const winH = BD_H - 5.7;
    const leftWinX = BD_X + 2.85;
    const divW = 1.05; // Fine subtle central hairline divider
    const winW = (BD_W - 5.7 - divW) / 2; // 19.275px each
    const rightWinX = leftWinX + winW + divW;

    const leftWinD = halfRoundedRectPath(leftWinX, winY, winW, winH, 2.7, 0);
    const rightWinD = halfRoundedRectPath(rightWinX, winY, winW, winH, 0, 2.7);

    const clipDateLeft = createSvgEl('clipPath', { id: ctx.id('clipDateLeft') });
    clipDateLeft.appendChild(createSvgEl('path', { d: leftWinD }));
    defs.appendChild(clipDateLeft);

    const clipDateRight = createSvgEl('clipPath', { id: ctx.id('clipDateRight') });
    clipDateRight.appendChild(createSvgEl('path', { d: rightWinD }));
    defs.appendChild(clipDateRight);

    // Left Tens Window (upper plane: 0.15mm higher -> brighter porcelain white, shallower lip shadow)
    bigDateG.appendChild(createSvgEl('path', {
      d: leftWinD, fill: ctx.ref('dateTensWell'), stroke: '#4A5260', 'stroke-width': '0.62', class: 'alg-date-well'
    }));
    // Right Units Window (0.15mm lower stepped plane -> subtly cooler tone & deeper shadow)
    bigDateG.appendChild(createSvgEl('path', {
      d: rightWinD, fill: ctx.ref('dateUnitsWell'), stroke: '#3F4755', 'stroke-width': '0.68', class: 'alg-date-well'
    }));

    const bigDateTensEl = createSvgEl('text', {
      id: ctx.id('bigDateTens'),
      x: (leftWinX + winW / 2 + 0.2).toFixed(2),
      y: (winY + winH / 2 + 0.3).toFixed(2),
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
      'clip-path': ctx.ref('clipDateLeft'),
      class: 'alg-date-num'
    });
    bigDateTensEl.textContent = '2';
    bigDateG.appendChild(bigDateTensEl);

    const bigDateUnitsEl = createSvgEl('text', {
      id: ctx.id('bigDateUnits'),
      x: (rightWinX + winW / 2 - 0.2).toFixed(2),
      y: (winY + winH / 2 + 0.5).toFixed(2),
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
      'clip-path': ctx.ref('clipDateRight'),
      class: 'alg-date-num'
    });
    bigDateUnitsEl.textContent = '5';
    bigDateG.appendChild(bigDateUnitsEl);

    // Dual-plane physical step shadows clipped cleanly inside each half-rounded window
    const leftShG = createSvgEl('g', { 'clip-path': ctx.ref('clipDateLeft'), 'pointer-events': 'none' });
    leftShG.appendChild(createSvgEl('rect', {
      x: leftWinX.toFixed(2), y: winY.toFixed(2), width: winW.toFixed(2), height: '4.8',
      fill: ctx.ref('dateLipShallow')
    }));
    bigDateG.appendChild(leftShG);

    const rightShG = createSvgEl('g', { 'clip-path': ctx.ref('clipDateRight'), 'pointer-events': 'none' });
    rightShG.appendChild(createSvgEl('rect', {
      x: rightWinX.toFixed(2), y: winY.toFixed(2), width: winW.toFixed(2), height: '6.8',
      fill: ctx.ref('dateLipDeep')
    }));
    rightShG.appendChild(createSvgEl('rect', {
      x: rightWinX.toFixed(2), y: winY.toFixed(2), width: '2.4', height: winH.toFixed(2),
      fill: ctx.ref('dateStepSide')
    }));
    bigDateG.appendChild(rightShG);

    // Fine brushed central hairline divider separating Tens & Units discs
    const divX = leftWinX + winW;
    bigDateG.appendChild(createSvgEl('rect', {
      x: divX.toFixed(2), y: (winY - 0.3).toFixed(2),
      width: divW.toFixed(2), height: (winH + 0.6).toFixed(2),
      fill: ctx.ref('dateFrame'), stroke: '#555E6C', 'stroke-width': '0.32'
    }));
    bigDateG.appendChild(createSvgEl('line', {
      x1: (divX + divW * 0.45).toFixed(2), y1: winY.toFixed(2),
      x2: (divX + divW * 0.45).toFixed(2), y2: (winY + winH).toFixed(2),
      stroke: 'rgba(255,255,255,0.86)', 'stroke-width': '0.38'
    }));

    dialInner.appendChild(bigDateG);

    // =========================================================================
    // LAYER (6): Smooth Graduated Arc Power Reserve Sector (PX=185.0, PY=150.0)
    //            Precision Scale Arc + Slim Vermilion (#C83228) Low-Reserve Zone + FULL / LOW
    // =========================================================================
    const prG = createSvgEl('g', { class: 'alg-power-reserve' });

    const prFullHref = '#' + ctx.id('prFullPath');
    const fullTxt = createSvgEl('text', { class: 'alg-aufab-txt' });
    const fullTp = createSvgEl('textPath', { href: prFullHref, startOffset: '50%', 'text-anchor': 'middle' });
    fullTp.setAttributeNS(XLINK_NS, 'xlink:href', prFullHref);
    fullTp.textContent = 'FULL';
    fullTxt.appendChild(fullTp);
    prG.appendChild(fullTxt);

    const prLowHref = '#' + ctx.id('prLowPath');
    const lowTxt = createSvgEl('text', { class: 'alg-aufab-txt' });
    const lowTp = createSvgEl('textPath', { href: prLowHref, startOffset: '50%', 'text-anchor': 'middle' });
    lowTp.setAttributeNS(XLINK_NS, 'xlink:href', prLowHref);
    lowTp.textContent = 'LOW';
    lowTxt.appendChild(lowTp);
    prG.appendChild(lowTxt);

    // Clean graduated arc track (58° FULL -> 107° LOW along r = 102.6, ZERO hollow triangles!)
    prG.appendChild(createSvgEl('path', {
      d: describeArc(CX, CY, 104.2, 58, 107, false),
      fill: 'none', stroke: 'rgba(255,255,255,0.72)', 'stroke-width': '0.68', 'stroke-linecap': 'round'
    }));
    prG.appendChild(createSvgEl('path', {
      d: describeArc(CX, CY, 102.6, 58, 95.5, false),
      fill: 'none', stroke: '#3B4452', 'stroke-width': '1.05', 'stroke-linecap': 'round', class: 'alg-pr-arc'
    }));
    // Slim CASPER Vermilion (#C83228) terminal low-reserve warning zone (96°..107°)
    prG.appendChild(createSvgEl('path', {
      d: describeArc(CX, CY, 102.6, 96.0, 107.0, false),
      fill: 'none', stroke: '#C83228', 'stroke-width': '2.15', 'stroke-linecap': 'round', class: 'alg-pr-low-zone'
    }));

    // 17 precision graduated scale ticks along the arc (every 3.06°, bold quarters)
    for (let ti = 0; ti <= 16; ti++) {
      const deg = 58.0 + (ti / 16) * 49.0;
      const isMajor = ti % 4 === 0;
      const isLow = deg >= 95.8;
      const rIn = isMajor ? 98.2 : 99.8;
      const rOut = 102.6;
      const p1 = polar(CX, CY, rIn, deg);
      const p2 = polar(CX, CY, rOut, deg);
      prG.appendChild(createSvgEl('line', {
        x1: p1.x.toFixed(2), y1: p1.y.toFixed(2),
        x2: p2.x.toFixed(2), y2: p2.y.toFixed(2),
        stroke: isLow ? '#C83228' : '#1E2530',
        'stroke-width': isMajor ? '1.10' : '0.62',
        'stroke-linecap': 'butt',
        class: 'alg-pr-tick'
      }));
    }

    // Slim 3D Faceted Rhodium Power Reserve Lancet Needle (pivoted at PX=185.0, PY=150.0)
    const prHandEl = createSvgEl('g', { id: ctx.id('powerHand'), transform: 'rotate(-17 ' + PX + ' ' + PY + ')' });
    prHandEl.appendChild(createSvgEl('polygon', {
      points: (PX - 4.2) + ',' + PY + ' ' + (PX + 9.5) + ',' + (PY - 2.35) + ' ' + (PX + 55.5) + ',' + PY + ' ' + (PX + 9.5) + ',' + (PY + 2.35),
      fill: 'rgba(16,22,32,0.22)', transform: 'translate(0.95, 1.65)'
    }));
    prHandEl.appendChild(createSvgEl('polygon', {
      points: (PX - 3.6) + ',' + PY + ' ' + (PX + 9.0) + ',' + (PY - 2.25) + ' ' + (PX + 55.2) + ',' + PY,
      fill: ctx.ref('facetLight'), stroke: '#454E5C', 'stroke-width': '0.35', class: 'alg-hand-light'
    }));
    prHandEl.appendChild(createSvgEl('polygon', {
      points: (PX - 3.6) + ',' + PY + ' ' + (PX + 55.2) + ',' + PY + ' ' + (PX + 9.0) + ',' + (PY + 2.25),
      fill: ctx.ref('facetDark'), stroke: '#363E4B', 'stroke-width': '0.35', class: 'alg-hand-dark'
    }));
    prG.appendChild(prHandEl);

    // Polished circular pivot boss for Power Reserve needle
    prG.appendChild(createSvgEl('circle', {
      cx: PX + 0.4, cy: PY + 0.7, r: '3.9', fill: 'rgba(16,22,32,0.18)', 'pointer-events': 'none'
    }));
    prG.appendChild(createSvgEl('circle', {
      cx: PX, cy: PY, r: '3.8', fill: ctx.ref('hubCap'), stroke: '#454E5B', 'stroke-width': '0.78'
    }));
    prG.appendChild(createSvgEl('circle', {
      cx: PX, cy: PY, r: '1.5', fill: '#454E5B', stroke: 'rgba(255,255,255,0.68)', 'stroke-width': '0.35'
    }));

    dialInner.appendChild(prG);

    // =========================================================================
    // LAYER (7): Lower-Right Moon Phase & Small Seconds Subdial
    //            Centered on Isosceles Apex S(189.5, 199.5), r = 34.0
    // =========================================================================
    const secSubG = createSvgEl('g', { class: 'alg-sec-subdial' });

    secSubG.appendChild(createSvgEl('circle', {
      cx: SX, cy: SY, r: R_SEC.toFixed(1),
      fill: ctx.ref('secDish'), stroke: 'rgba(40,48,60,0.42)', 'stroke-width': '0.92', class: 'alg-sec-dish'
    }));
    secSubG.appendChild(createSvgEl('path', {
      d: describeArc(SX, SY, R_SEC - 0.55, 130, 310, true),
      fill: 'none', stroke: 'rgba(255,255,255,0.72)', 'stroke-width': '0.75'
    }));

    for (let r = 8.0; r <= 24.5; r += 3.0) {
      secSubG.appendChild(createSvgEl('circle', {
        cx: SX, cy: SY, r: r.toFixed(1), fill: 'none',
        stroke: 'rgba(66,76,90,0.12)', 'stroke-width': '0.45'
      }));
    }

    // 60-Second Precision Perimeter Track (r=28.4..32.7)
    for (let s = 0; s < 60; s++) {
      const deg = s * 6;
      const isTen = s % 10 === 0;
      const isFive = s % 5 === 0;
      const rIn = isTen ? 27.6 : (isFive ? 28.5 : 29.5);
      const rOut = 32.7;
      const p1 = polar(SX, SY, rIn, deg);
      const p2 = polar(SX, SY, rOut, deg);
      secSubG.appendChild(createSvgEl('line', {
        x1: p1.x.toFixed(2), y1: p1.y.toFixed(2),
        x2: p2.x.toFixed(2), y2: p2.y.toFixed(2),
        stroke: '#181E27',
        'stroke-width': isTen ? '1.14' : (isFive ? '0.90' : '0.58'),
        class: 'alg-sec-tick'
      }));
    }

    // Lower-arc Small Seconds Numerals: 20, 30, 40
    [
      { val: '20', deg: 120, rot: -60 },
      { val: '30', deg: 180, rot: 0 },
      { val: '40', deg: 240, rot: 60 }
    ].forEach(function (item) {
      const pt = polar(SX, SY, 22.8, item.deg);
      const t = createSvgEl('text', {
        x: pt.x.toFixed(1),
        y: pt.y.toFixed(1),
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        transform: 'rotate(' + item.rot + ' ' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')',
        class: 'alg-sec-num'
      });
      t.textContent = item.val;
      secSubG.appendChild(t);
    });

    // Celestial Moon Phase Disc clipped cleanly inside upper arched cloud aperture
    const moonClipG = createSvgEl('g', { 'clip-path': ctx.ref('moonApertureClip') });
    const moonPivotY = SY + 9.0;
    const moonDiscEl = createSvgEl('g', { id: ctx.id('moonDisc'), transform: 'rotate(0 ' + SX + ' ' + moonPivotY + ')' });

    moonDiscEl.appendChild(createSvgEl('circle', {
      cx: SX, cy: moonPivotY, r: '37.0', fill: ctx.ref('moonSky'), class: 'alg-moon-sky'
    }));

    const bigStars = [
      { dx: -15.2, dy: -21.8, r: 2.1, rot: 12 },
      { dx: -4.0,  dy: -25.4, r: 2.35, rot: -8 },
      { dx: 7.5,   dy: -23.8, r: 2.25, rot: 18 },
      { dx: 16.5,  dy: -17.5, r: 2.0, rot: -15 },
      { dx: 1.5,   dy: -16.0, r: 2.45, rot: 5 },
      { dx: 11.4,  dy: -11.4, r: 1.9, rot: 22 },
      { dx: -12.0, dy: 16.0, r: 2.1, rot: 10 },
      { dx: 2.0,   dy: 22.0, r: 2.3, rot: -12 },
      { dx: 14.5,  dy: 14.5, r: 2.0, rot: 20 }
    ];
    bigStars.forEach(function (st) {
      moonDiscEl.appendChild(createSvgEl('polygon', {
        points: starPoints(SX + st.dx, moonPivotY + st.dy, st.r, st.r * 0.42, st.rot),
        fill: '#F5F8FE', class: 'alg-moon-star'
      }));
    });
    const microStars = [
      [-10.2, -18.0], [-0.8, -20.6], [13.2, -21.0], [19.8, -11.8],
      [-19.5, -13.5], [5.8, -10.5], [-7.5, -28.0], [10.0, -28.2],
      [-6.0, 21.0], [8.5, 19.5]
    ];
    microStars.forEach(function (ms) {
      moonDiscEl.appendChild(createSvgEl('circle', {
        cx: (SX + ms[0]).toFixed(1), cy: (moonPivotY + ms[1]).toFixed(1), r: '0.72',
        fill: 'rgba(244, 248, 255, 0.88)', class: 'alg-moon-star'
      }));
    });

    const moonOrbs = [
      { dx: -12.4, dy: -14.4 },
      { dx: 12.4,  dy: 14.4 }
    ];
    moonOrbs.forEach(function (orb) {
      moonDiscEl.appendChild(createSvgEl('circle', {
        cx: (SX + orb.dx).toFixed(1), cy: (moonPivotY + orb.dy).toFixed(1), r: '9.8',
        fill: ctx.ref('moonOrb'), stroke: 'rgba(255,255,255,0.90)', 'stroke-width': '0.60', class: 'alg-moon-orb'
      }));
      moonDiscEl.appendChild(createSvgEl('circle', {
        cx: (SX + orb.dx - 1.6).toFixed(1), cy: (moonPivotY + orb.dy - 1.8).toFixed(1), r: '6.8',
        fill: 'rgba(255,255,255,0.24)'
      }));
    });

    moonClipG.appendChild(moonDiscEl);
    moonClipG.appendChild(createSvgEl('circle', {
      cx: SX, cy: SY + 0.5, r: '27.0', fill: ctx.ref('moonInnerShadow'), 'pointer-events': 'none'
    }));
    secSubG.appendChild(moonClipG);

    secSubG.appendChild(createSvgEl('path', {
      d: moonApertureD,
      fill: 'none', stroke: '#424C5C', 'stroke-width': '1.05', class: 'alg-moon-rim'
    }));
    secSubG.appendChild(createSvgEl('path', {
      d: 'M ' + (SX - 26.4).toFixed(2) + ',' + (SY + 1.3).toFixed(2) +
         ' A 14.3,14.3 0 0,1 ' + SX.toFixed(2) + ',' + (SY + 4.05).toFixed(2) +
         ' A 14.3,14.3 0 0,1 ' + (SX + 26.4).toFixed(2) + ',' + (SY + 1.3).toFixed(2),
      fill: 'none', stroke: 'rgba(255,255,255,0.88)', 'stroke-width': '0.82'
    }));

    // Slim Tapered Faceted Rhodium Small-Seconds Needle (pivoted at SX, SY)
    const secHandEl = createSvgEl('g', { id: ctx.id('secHand'), transform: 'rotate(202 ' + SX + ' ' + SY + ')' });
    secHandEl.appendChild(createSvgEl('polygon', {
      points: (SX - 0.85) + ',' + (SY + 7.5) + ' ' + (SX + 0.85) + ',' + (SY + 7.5) + ' ' + (SX + 0.35) + ',' + (SY - 29.4) + ' ' + (SX - 0.35) + ',' + (SY - 29.4),
      fill: 'rgba(15,20,30,0.24)', transform: 'translate(0.7, 1.3)'
    }));
    secHandEl.appendChild(createSvgEl('polygon', {
      points: (SX - 1.05) + ',' + (SY + 7.4) + ' ' + SX + ',' + (SY + 7.4) + ' ' + SX + ',' + (SY - 29.6) + ' ' + (SX - 0.45) + ',' + (SY - 29.6),
      fill: ctx.ref('facetLight'), stroke: '#4A5362', 'stroke-width': '0.26', class: 'alg-hand-light'
    }));
    secHandEl.appendChild(createSvgEl('polygon', {
      points: SX + ',' + (SY + 7.4) + ' ' + (SX + 1.05) + ',' + (SY + 7.4) + ' ' + (SX + 0.45) + ',' + (SY - 29.6) + ' ' + SX + ',' + (SY - 29.6),
      fill: ctx.ref('facetDark'), stroke: '#38404D', 'stroke-width': '0.26', class: 'alg-hand-dark'
    }));
    secSubG.appendChild(secHandEl);

    secSubG.appendChild(createSvgEl('circle', {
      cx: SX, cy: SY, r: '2.85', fill: ctx.ref('hubCap'), stroke: '#464F5D', 'stroke-width': '0.65'
    }));
    secSubG.appendChild(createSvgEl('circle', {
      cx: SX, cy: SY, r: '1.08', fill: '#47505E'
    }));

    dialInner.appendChild(secSubG);

    // =========================================================================
    // LAYER (8): Sculpted 3D Faceted Rhodium Alpha/Lancet Hour & Minute Hands
    //            (Pivoted at Off-Center Main Subdial M(103.5, 150.0))
    // =========================================================================
    const hourHandEl = createSvgEl('g', { id: ctx.id('hourHand'), transform: 'rotate(52 ' + MX + ' ' + MY + ')' });
    const hPathAll = [
      'M ' + (MX - 1.55) + ',' + (MY + 7.6),
      'L ' + (MX - 4.1) + ',' + (MY - 10.6),
      'L ' + MX + ',' + (MY - 38.6),
      'L ' + (MX + 4.1) + ',' + (MY - 10.6),
      'L ' + (MX + 1.55) + ',' + (MY + 7.6),
      'Z'
    ].join(' ');
    hourHandEl.appendChild(createSvgEl('path', {
      d: hPathAll, fill: 'rgba(15,21,32,0.24)', transform: 'translate(1.25, 2.05)'
    }));
    hourHandEl.appendChild(createSvgEl('path', {
      d: 'M ' + (MX - 1.55) + ',' + (MY + 7.6) + ' L ' + (MX - 4.1) + ',' + (MY - 10.6) + ' L ' + MX + ',' + (MY - 38.6) + ' L ' + MX + ',' + (MY + 7.6) + ' Z',
      fill: ctx.ref('facetLight'), stroke: '#464F5E', 'stroke-width': '0.44', 'stroke-linejoin': 'miter', class: 'alg-hand-light'
    }));
    hourHandEl.appendChild(createSvgEl('path', {
      d: 'M ' + MX + ',' + (MY + 7.6) + ' L ' + MX + ',' + (MY - 38.6) + ' L ' + (MX + 4.1) + ',' + (MY - 10.6) + ' L ' + (MX + 1.55) + ',' + (MY + 7.6) + ' Z',
      fill: ctx.ref('facetDark'), stroke: '#363E4B', 'stroke-width': '0.44', 'stroke-linejoin': 'miter', class: 'alg-hand-dark'
    }));
    hourHandEl.appendChild(createSvgEl('polygon', {
      points: (MX - 1.45) + ',' + (MY - 11.2) + ' ' + MX + ',' + (MY - 30.4) + ' ' + (MX + 1.45) + ',' + (MY - 11.2) + ' ' + MX + ',' + (MY - 8.0),
      fill: '#FAFBF7', stroke: 'rgba(58,68,84,0.38)', 'stroke-width': '0.30', class: 'alg-hand-lume'
    }));
    dialInner.appendChild(hourHandEl);

    const minHandEl = createSvgEl('g', { id: ctx.id('minHand'), transform: 'rotate(312 ' + MX + ' ' + MY + ')' });
    const mPathAll = [
      'M ' + (MX - 1.35) + ',' + (MY + 9.2),
      'L ' + (MX - 3.35) + ',' + (MY - 13.2),
      'L ' + MX + ',' + (MY - 58.2),
      'L ' + (MX + 3.35) + ',' + (MY - 13.2),
      'L ' + (MX + 1.35) + ',' + (MY + 9.2),
      'Z'
    ].join(' ');
    minHandEl.appendChild(createSvgEl('path', {
      d: mPathAll, fill: 'rgba(15,21,32,0.24)', transform: 'translate(1.35, 2.25)'
    }));
    minHandEl.appendChild(createSvgEl('path', {
      d: 'M ' + (MX - 1.35) + ',' + (MY + 9.2) + ' L ' + (MX - 3.35) + ',' + (MY - 13.2) + ' L ' + MX + ',' + (MY - 58.2) + ' L ' + MX + ',' + (MY + 9.2) + ' Z',
      fill: ctx.ref('facetLight'), stroke: '#464F5E', 'stroke-width': '0.42', 'stroke-linejoin': 'miter', class: 'alg-hand-light'
    }));
    minHandEl.appendChild(createSvgEl('path', {
      d: 'M ' + MX + ',' + (MY + 9.2) + ' L ' + MX + ',' + (MY - 58.2) + ' L ' + (MX + 3.35) + ',' + (MY - 13.2) + ' L ' + (MX + 1.35) + ',' + (MY + 9.2) + ' Z',
      fill: ctx.ref('facetDark'), stroke: '#363E4B', 'stroke-width': '0.42', 'stroke-linejoin': 'miter', class: 'alg-hand-dark'
    }));
    minHandEl.appendChild(createSvgEl('polygon', {
      points: (MX - 1.1) + ',' + (MY - 14.0) + ' ' + MX + ',' + (MY - 45.2) + ' ' + (MX + 1.1) + ',' + (MY - 14.0) + ' ' + MX + ',' + (MY - 10.6),
      fill: '#FAFBF7', stroke: 'rgba(58,68,84,0.38)', 'stroke-width': '0.28', class: 'alg-hand-lume'
    }));
    dialInner.appendChild(minHandEl);

    // Sculpted multi-tier domed rhodium center hub cap
    dialInner.appendChild(createSvgEl('circle', {
      cx: MX + 0.65, cy: MY + 1.05, r: '5.55', fill: 'rgba(16,22,32,0.24)', 'pointer-events': 'none'
    }));
    dialInner.appendChild(createSvgEl('circle', {
      cx: MX, cy: MY, r: '5.45', fill: ctx.ref('hubCap'), stroke: '#434C59', 'stroke-width': '0.88'
    }));
    dialInner.appendChild(createSvgEl('circle', {
      cx: MX, cy: MY, r: '3.05', fill: '#D7DEE7', stroke: '#525B68', 'stroke-width': '0.58'
    }));
    dialInner.appendChild(createSvgEl('circle', {
      cx: MX, cy: MY, r: '1.25', fill: '#4E5765'
    }));

    // =========================================================================
    // LAYER (9): AR-Coated Domed Sapphire Crystal Specular Glint
    // =========================================================================
    dialInner.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '119.5', fill: ctx.ref('glassAR'), 'pointer-events': 'none'
    }));
    dialInner.appendChild(createSvgEl('path', {
      d: 'M 60,82 Q 114,44 190,50 Q 130,68 74,114 Z',
      fill: 'rgba(255,255,255,0.11)', 'pointer-events': 'none'
    }));
    dialClickableEl.appendChild(dialInner);

    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '119.5', fill: 'none', stroke: 'rgba(255,255,255,0.68)', 'stroke-width': '1.25', 'pointer-events': 'none'
    }));
    svg.appendChild(dialClickableEl);

    return {
      uid: uid,
      svg: svg,
      crownEl: crownBuilt.crownEl,
      crownSlideEl: crownBuilt.crownSlideEl,
      crownKnurlsEl: crownBuilt.crownKnurlsEl,
      dialClickableEl: dialClickableEl,
      visualAlarmRingEl: visualAlarmRingEl,
      hourHandEl: hourHandEl,
      minHandEl: minHandEl,
      secHandEl: secHandEl,
      prHandEl: prHandEl,
      moonDiscEl: moonDiscEl,
      moonPivotY: moonPivotY,
      bigDateTensEl: bigDateTensEl,
      bigDateUnitsEl: bigDateUnitsEl
    };
  }

  function mount(containerEl, handlers) {
    if (!containerEl) return null;
    const cb = handlers || {};
    containerEl.textContent = '';

    const parts = buildAlgebraSvg();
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
    let lastBigDateStr = '';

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

      parts.hourHandEl.setAttribute('transform', 'rotate(' + hrDeg.toFixed(2) + ' ' + MX + ' ' + MY + ')');
      parts.minHandEl.setAttribute('transform', 'rotate(' + minDeg.toFixed(2) + ' ' + MX + ' ' + MY + ')');
      parts.secHandEl.setAttribute('transform', 'rotate(' + (secSweep * 6).toFixed(2) + ' ' + SX + ' ' + SY + ')');

      // Right-side FULL / LOW Power Reserve needle (-24° at FULL -> +23° at LOW)
      let prRatio = 0.84;
      if (snapshot.isCountdown) {
        prRatio = Math.max(0, Math.min(1, Number(snapshot.remainingRatio) || 0));
      } else if (snapshot.mode === 'stopwatch') {
        prRatio = Math.max(0, Math.min(1, ((Number(snapshot.elapsedMs) || 0) / 3600000)));
      }
      const prDeg = 23 - prRatio * 47;
      parts.prHandEl.setAttribute('transform', 'rotate(' + prDeg.toFixed(2) + ' ' + PX + ' ' + PY + ')');

      let dateNum;
      if (snapshot.isCountdown) {
        dateNum = Math.min(99, Math.max(0, Math.ceil((Number(snapshot.remainingMs) || 0) / 60000)));
      } else if (snapshot.mode === 'stopwatch') {
        dateNum = Math.min(99, Math.max(0, Math.floor((Number(snapshot.elapsedMs) || 0) / 60000)));
      } else {
        dateNum = new Date().getDate();
      }
      const dateStr = String(dateNum).padStart(2, '0');
      if (dateStr !== lastBigDateStr) {
        lastBigDateStr = dateStr;
        parts.bigDateTensEl.textContent = (!snapshot.isCountdown && snapshot.mode !== 'stopwatch' && dateNum < 10)
          ? ''
          : dateStr[0];
        parts.bigDateUnitsEl.textContent = dateStr[1];
      }

      let moonDeg = 0;
      if (snapshot.isCountdown) {
        moonDeg = (1 - prRatio) * 32;
      } else if (snapshot.mode === 'demo') {
        moonDeg = (tHours * 15) % 360;
      } else {
        const nowH = new Date().getHours() + new Date().getMinutes() / 60;
        moonDeg = ((nowH - 12) / 24) * 36;
      }
      parts.moonDiscEl.setAttribute('transform', 'rotate(' + moonDeg.toFixed(2) + ' ' + SX + ' ' + parts.moonPivotY + ')');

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

  global.AlgebraWatchEngine = {
    mount: mount
  };
})(typeof window !== 'undefined' ? window : globalThis);
