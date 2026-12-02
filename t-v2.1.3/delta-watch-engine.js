/**
 * CASPER™ V2 — NO.4 DELTA Pure SVG Engine (delta-watch-engine.js)
 * Logarithmic Slide-Rule Chronograph — Blue Sunburst Reverse-Panda Dial (Cal. C04):
 *   - Lugless 316L polished stainless steel round case (CX=150, CY=150, r=132.0, viewBox="-16 -16 332 332")
 *     for exact 1:1 anchorCasebackToWatch() alignment with the Calibre C04 3D caseback
 *   - Stationary smooth 2-step high-polish steel bezel framing an internal bidirectional rotating
 *     warm silver-white logarithmic slide-rule ring inside the crystal (drag to rotate,
 *     double-tap or resetSlideRule() to snap Δ·60 back to 12 o'clock)
 *   - Exact base-10 logarithmic dual-scale circular slide rule (θ(v) = 360 * log10(v / 60)):
 *       * Internal rotating outer white ring (r=101..121): crimson Δ·60, 65..95, crimson 10▼, 11..25, 30, 35, 40..55
 *       * Fixed inner blue ring (r=85..101): white Δ + framed UNIT box, crimson RATE, ×1000, REF., RATIO, SCALE
 *   - 3 o'clock fluted steel crown (0단 잠금 · 1단 ±1분 · 2단 ±5분)
 *   - 2 o'clock (-30°) Start/Stop & 4 o'clock (+30°) Reset vintage mushroom pump pushers
 *     with physical -2.4px inward press + elastic springback & column-wheel audio/callback wiring
 *   - Metallic royal navy-cobalt sunburst dial (r=85.0) with 1/5s chronograph track,
 *     12 applied 3-facet rhodium baton indices + warm cream Super-LumiNova pips,
 *     12h applied Δ rhodium emblem & CASPER / NO.4 DELTA / CAL. C04 cartouche
 *   - 3·6·9 sunken ivory reverse-panda subdials (r=21.5) with concentric lathe grooves:
 *     9h Small Seconds (60/20/40), 3h 30-Min Totalizer (30/10/20),
 *     6h 12-Hour Totalizer (12/3/9) with integrated upright framed 6 o'clock date aperture
 *   - Faceted rhodium Super-LumiNova hour/minute hands & crimson-red arrowhead 4Hz chronograph seconds hand
 *     with open triangle (Δ) polished steel counterweight & subtle blue-AR sapphire reflection
 *   - Strict per-mount SVG ID isolation (`del_<seq>_`) for simultaneous main dial, Workbench tray & modal
 */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const XLINK_NS = 'http://www.w3.org/1999/xlink';
  const CX = 150;
  const CY = 150;

  // 3·6·9 Sunken Reverse-Panda Subdial Centers & Radius
  const SUB_R = 21.5;
  const SS_X = 104.2;  // 9h Small Seconds
  const SS_Y = 150.0;
  const MIN30_X = 195.8; // 3h 30-Min Chrono Totalizer
  const MIN30_Y = 150.0;
  const HR12_X = 150.0;  // 6h 12-Hour Chrono Totalizer
  const HR12_Y = 195.8;

  const SANS_FONT = "'Helvetica Neue', 'DIN Alternate', 'Avenir Next', 'Pretendard', -apple-system, sans-serif";
  const CRIMSON = '#D93829';
  const CRIMSON_TEXT = '#C62820';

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
  function polar(cx, cy, r, clockDeg) {
    const rad = ((clockDeg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  // Exact Base-10 Logarithmic Slide Rule Angle (60 -> 0° at 12:00, 10 -> 79.87° at 2:40)
  function logAngle(val) {
    const v = val < 10 ? val * 10 : val;
    const raw = 360 * (Math.log(v / 60) / Math.LN10);
    return ((raw % 360) + 360) % 360;
  }

  function pieWedgePath(cx, cy, r, startDeg, endDeg) {
    const p1 = polar(cx, cy, r, startDeg);
    const p2 = polar(cx, cy, r, endDeg);
    const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
    return 'M ' + cx.toFixed(2) + ',' + cy.toFixed(2) +
      ' L ' + p1.x.toFixed(2) + ',' + p1.y.toFixed(2) +
      ' A ' + r.toFixed(2) + ',' + r.toFixed(2) + ' 0 ' + largeArc + ',1 ' +
      p2.x.toFixed(2) + ',' + p2.y.toFixed(2) + ' Z';
  }

  function arcPath(cx, cy, r, startDeg, endDeg, ccw) {
    const p1 = polar(cx, cy, r, startDeg);
    const p2 = polar(cx, cy, r, endDeg);
    const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
    return 'M ' + p1.x.toFixed(2) + ',' + p1.y.toFixed(2) +
      ' A ' + r.toFixed(2) + ',' + r.toFixed(2) + ' 0 ' + largeArc + ',' + (ccw ? 0 : 1) + ' ' +
      p2.x.toFixed(2) + ',' + p2.y.toFixed(2);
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

  /**
   * Builds the 3 o'clock standard straight-fluted chronograph steel crown (0/1/2 stage pull-out).
   */
  function buildFlutedCrown(ctx) {
    const crownEl = createSvgEl('g', {
      id: ctx.id('crownControl'),
      class: 'crown-control delta-crown',
      transform: 'rotate(0 150 150)'
    });

    crownEl.appendChild(createSvgEl('rect', {
      class: 'crown-hit', x: '276', y: '126', width: '36', height: '48', rx: '7', fill: 'transparent'
    }));

    // Pull-out steel stem visible when crown slides to stage 1 / 2
    crownEl.appendChild(createSvgEl('rect', {
      x: '277.5', y: '146.2', width: '16.5', height: '7.6',
      fill: ctx.ref('crownNeck'), stroke: '#28303A', 'stroke-width': '0.72'
    }));
    crownEl.appendChild(createSvgEl('line', {
      x1: '278.5', y1: '148.5', x2: '293.0', y2: '148.5',
      stroke: 'rgba(255,255,255,0.68)', 'stroke-width': '0.7'
    }));

    const crownSlideEl = createSvgEl('g', { id: ctx.id('crownSlide'), class: 'crown-slide' });

    // Slim cylindrical tube neck
    crownSlideEl.appendChild(createSvgEl('rect', {
      x: '279.6', y: '142.2', width: '4.2', height: '15.6', rx: '0.6',
      fill: ctx.ref('crownNeck'), stroke: '#2E3642', 'stroke-width': '0.65'
    }));

    // Bold fluted cylinder crown body
    const crownBodyD =
      'M 283.2,135.8 L 295.0,135.4 Q 298.8,135.8 299.2,140.4 L 299.2,159.6 Q 298.8,164.2 295.0,164.6 L 283.2,164.2 Z';
    crownSlideEl.appendChild(createSvgEl('path', {
      class: 'crown-body',
      d: crownBodyD,
      fill: ctx.ref('crownCyl'),
      stroke: '#2C3440',
      'stroke-width': '0.95',
      'stroke-linejoin': 'round'
    }));

    // Crisp horizontal machined flutes (9 deep grooves & mirror ridges)
    const crownClipG = createSvgEl('g', { 'clip-path': ctx.ref('crownClip') });
    const crownKnurlsEl = createSvgEl('g', { id: ctx.id('crownKnurls') });
    for (let i = -5; i <= 5; i++) {
      const y = 150 + i * 2.85;
      crownKnurlsEl.appendChild(createSvgEl('rect', {
        x: '283.0', y: (y - 0.55).toFixed(2), width: '13.4', height: '1.10', rx: '0.45',
        fill: 'rgba(22,28,38,0.64)'
      }));
      crownKnurlsEl.appendChild(createSvgEl('line', {
        x1: '283.4', y1: (y + 0.92).toFixed(2), x2: '296.0', y2: (y + 0.92).toFixed(2),
        stroke: 'rgba(255,255,255,0.82)', 'stroke-width': '0.72'
      }));
    }
    crownClipG.appendChild(crownKnurlsEl);
    crownSlideEl.appendChild(crownClipG);

    // Polished domed outer cap highlight
    crownSlideEl.appendChild(createSvgEl('path', {
      d: 'M 296.0,136.0 L 296.0,164.0',
      stroke: 'rgba(255,255,255,0.75)', 'stroke-width': '0.72'
    }));
    crownSlideEl.appendChild(createSvgEl('path', {
      d: 'M 297.6,138.6 Q 299.0,150.0 297.6,161.4',
      fill: 'none', stroke: 'rgba(255,255,255,0.62)', 'stroke-width': '0.8'
    }));

    crownEl.appendChild(crownSlideEl);
    return {
      crownEl: crownEl,
      crownSlideEl: crownSlideEl,
      crownKnurlsEl: crownKnurlsEl,
      crownBodyD: crownBodyD
    };
  }

  /**
   * Builds a vintage mushroom pump chronograph pusher at 2 o'clock (-30°) or 4 o'clock (+30°).
   */
  function buildPumpPusher(ctx, angleDeg, kind) {
    const wrapEl = createSvgEl('g', {
      id: ctx.id('pusher_' + kind),
      class: 'delta-pusher is-' + kind,
      transform: 'rotate(' + angleDeg + ' 150 150)',
      style: 'cursor:pointer;'
    });

    // Generous transparent hit rect
    wrapEl.appendChild(createSvgEl('rect', {
      x: '275', y: '132', width: '36', height: '36', rx: '6', fill: 'transparent'
    }));

    // Stationary case-side cylindrical tube collar
    wrapEl.appendChild(createSvgEl('rect', {
      x: '278.5', y: '143.4', width: '8.6', height: '13.2', rx: '1.0',
      fill: ctx.ref('crownNeck'), stroke: '#2A313D', 'stroke-width': '0.80'
    }));
    wrapEl.appendChild(createSvgEl('line', {
      x1: '279.5', y1: '146.5', x2: '286.4', y2: '146.5',
      stroke: 'rgba(255,255,255,0.72)', 'stroke-width': '0.85'
    }));

    // Animated piston + mushroom pump cap group (translates inward -2.3px when pressed!)
    const capEl = createSvgEl('g', {
      id: ctx.id('pusherCap_' + kind),
      class: 'delta-pusher-cap'
    });

    // Inner polished piston shaft
    capEl.appendChild(createSvgEl('rect', {
      x: '286.0', y: '145.6', width: '7.5', height: '8.8',
      fill: ctx.ref('crownCyl'), stroke: '#2D3542', 'stroke-width': '0.72'
    }));
    capEl.appendChild(createSvgEl('line', {
      x1: '286.5', y1: '148.0', x2: '293.0', y2: '148.0',
      stroke: 'rgba(255,255,255,0.82)', 'stroke-width': '0.75'
    }));

    // Wide mirror-polished vintage mushroom pump cap
    capEl.appendChild(createSvgEl('path', {
      d: 'M 292.2,139.2 L 300.0,138.6 Q 302.4,139.0 302.8,142.2 L 302.8,157.8 Q 302.4,161.0 300.0,161.4 L 292.2,160.8 Q 291.2,159.6 291.2,150.0 Q 291.2,140.4 292.2,139.2 Z',
      fill: ctx.ref('pusherCap'),
      stroke: '#28303C',
      'stroke-width': '0.92',
      'stroke-linejoin': 'round'
    }));
    // Sharp upper-face mirror chrome reflection band & beveled end highlight
    capEl.appendChild(createSvgEl('rect', {
      x: '292.4', y: '141.6', width: '8.4', height: '3.2', rx: '1.1',
      fill: 'rgba(255,255,255,0.82)', 'pointer-events': 'none'
    }));
    capEl.appendChild(createSvgEl('line', {
      x1: '300.4', y1: '139.6', x2: '300.4', y2: '160.4',
      stroke: 'rgba(255,255,255,0.72)', 'stroke-width': '0.72', 'pointer-events': 'none'
    }));
    capEl.appendChild(createSvgEl('line', {
      x1: '292.4', y1: '158.6', x2: '300.4', y2: '158.6',
      stroke: 'rgba(18,24,34,0.48)', 'stroke-width': '0.9', 'pointer-events': 'none'
    }));

    wrapEl.appendChild(capEl);
    return { wrapEl: wrapEl, capEl: capEl };
  }

  /**
   * Builds a sunken ivory reverse-panda chronograph subdial with recessed bevel,
   * concentric lathe grooves, crisp black scale ticks, numerals & tapered steel pointer.
   */
  function buildSubdial(parent, ctx, cx, cy, kind) {
    const g = createSvgEl('g', { class: 'delta-subdial is-' + kind });

    // Sunken cast bevel rim on blue dial (dark top-left lip, bright bottom-right lip)
    g.appendChild(createSvgEl('circle', {
      cx: cx.toFixed(2), cy: cy.toFixed(2), r: (SUB_R + 0.85).toFixed(2),
      fill: 'none', stroke: 'rgba(6,16,34,0.68)', 'stroke-width': '1.0'
    }));
    g.appendChild(createSvgEl('path', {
      d: arcPath(cx, cy, SUB_R + 0.55, 45, 225, false),
      fill: 'none', stroke: 'rgba(180,210,248,0.34)', 'stroke-width': '0.72'
    }));

    // Warm silver-ivory reverse-panda subdial face
    g.appendChild(createSvgEl('circle', {
      cx: cx.toFixed(2), cy: cy.toFixed(2), r: SUB_R.toFixed(2),
      fill: ctx.ref('subdialIvory'), stroke: '#102447', 'stroke-width': '0.45'
    }));

    // Fine concentric snailed lathe grooves (azurage)
    for (let rr = SUB_R - 1.6; rr >= 5.2; rr -= 1.75) {
      g.appendChild(createSvgEl('circle', {
        cx: cx.toFixed(2), cy: cy.toFixed(2), r: rr.toFixed(2),
        fill: 'none',
        stroke: (Math.round(rr * 10) % 35 < 18) ? 'rgba(60,64,72,0.10)' : 'rgba(255,255,255,0.44)',
        'stroke-width': '0.42'
      }));
    }

    // Subtle upper-left recessed well shadow inside subdial rim
    g.appendChild(createSvgEl('path', {
      d: arcPath(cx, cy, SUB_R - 0.55, 220, 42, false),
      fill: 'none', stroke: 'rgba(24,30,40,0.22)', 'stroke-width': '1.25'
    }));

    // Ticks & upright technical numerals per subdial type
    if (kind === 'seconds') {
      // 9h Small Seconds: 30 ticks (every 2s), bold every 10s, numerals 60 / 20 / 40
      for (let i = 0; i < 30; i++) {
        const deg = i * 12;
        const isTen = i % 5 === 0;
        const p1 = polar(cx, cy, isTen ? SUB_R - 4.1 : SUB_R - 2.3, deg);
        const p2 = polar(cx, cy, SUB_R - 0.7, deg);
        g.appendChild(createSvgEl('line', {
          x1: p1.x.toFixed(2), y1: p1.y.toFixed(2), x2: p2.x.toFixed(2), y2: p2.y.toFixed(2),
          stroke: '#181C22', 'stroke-width': isTen ? '0.92' : '0.48'
        }));
      }
      [[0, '60'], [120, '20'], [240, '40']].forEach(function (pair) {
        const pt = polar(cx, cy, SUB_R - 7.8, pair[0]);
        const t = createSvgEl('text', {
          x: pt.x.toFixed(2), y: pt.y.toFixed(2),
          'text-anchor': 'middle', 'dominant-baseline': 'central',
          'font-family': SANS_FONT, 'font-size': '6.1', 'font-weight': '600',
          fill: '#181C24', 'letter-spacing': '-0.15'
        });
        t.textContent = pair[1];
        g.appendChild(t);
      });
    } else if (kind === 'min30') {
      // 3h 30-Minute Totalizer: 30 crisp minute ticks, bold 5-min & 3/6/9m reference ticks, numerals 30 / 10 / 20
      for (let i = 0; i < 30; i++) {
        const deg = i * 12;
        const isFive = i % 5 === 0;
        const isCallout = (i === 3 || i === 6 || i === 9);
        const len = isFive ? 4.2 : (isCallout ? 3.5 : 2.2);
        const p1 = polar(cx, cy, SUB_R - len, deg);
        const p2 = polar(cx, cy, SUB_R - 0.7, deg);
        g.appendChild(createSvgEl('line', {
          x1: p1.x.toFixed(2), y1: p1.y.toFixed(2), x2: p2.x.toFixed(2), y2: p2.y.toFixed(2),
          stroke: '#181C22', 'stroke-width': isFive ? '0.95' : (isCallout ? '0.82' : '0.48')
        }));
      }
      [[0, '30'], [120, '10'], [240, '20']].forEach(function (pair) {
        const pt = polar(cx, cy, SUB_R - 7.8, pair[0]);
        const t = createSvgEl('text', {
          x: pt.x.toFixed(2), y: pt.y.toFixed(2),
          'text-anchor': 'middle', 'dominant-baseline': 'central',
          'font-family': SANS_FONT, 'font-size': '6.1', 'font-weight': '600',
          fill: '#181C24', 'letter-spacing': '-0.15'
        });
        t.textContent = pair[1];
        g.appendChild(t);
      });
    } else {
      // 6h 12-Hour Totalizer: 24 half-hour ticks (cleanly cleared at 6h for upright date aperture), numerals 12 / 3 / 9
      for (let i = 0; i < 24; i++) {
        if (i === 11 || i === 12 || i === 13) continue;
        const deg = i * 15;
        const isHr = i % 2 === 0;
        const isQtr = i % 6 === 0;
        const len = isQtr ? 3.8 : (isHr ? 3.1 : 1.9);
        const p1 = polar(cx, cy, SUB_R - len, deg);
        const p2 = polar(cx, cy, SUB_R - 0.7, deg);
        g.appendChild(createSvgEl('line', {
          x1: p1.x.toFixed(2), y1: p1.y.toFixed(2), x2: p2.x.toFixed(2), y2: p2.y.toFixed(2),
          stroke: '#181C22', 'stroke-width': isQtr ? '0.95' : (isHr ? '0.72' : '0.45')
        }));
      }
      [[0, '12'], [90, '3'], [270, '9']].forEach(function (pair) {
        const pt = polar(cx, cy, SUB_R - 7.6, pair[0]);
        const t = createSvgEl('text', {
          x: pt.x.toFixed(2), y: pt.y.toFixed(2),
          'text-anchor': 'middle', 'dominant-baseline': 'central',
          'font-family': SANS_FONT, 'font-size': '6.0', 'font-weight': '600',
          fill: '#181C24'
        });
        t.textContent = pair[1];
        g.appendChild(t);
      });

      // Integrated Upright Framed 6 o'clock Date Aperture (replaces 6 numeral, sits cleanly beneath subdial hand)
      const dateY = cy + 12.6;
      const dateWinG = createSvgEl('g', {
        class: 'delta-date-window',
        transform: 'translate(' + cx.toFixed(2) + ', ' + dateY.toFixed(2) + ')'
      });
      // Outer brushed-steel bevel surround
      dateWinG.appendChild(createSvgEl('rect', {
        x: '-6.8', y: '-4.9', width: '13.6', height: '9.8', rx: '1.1',
        fill: '#2C3442', stroke: 'rgba(130,142,160,0.82)', 'stroke-width': '0.55'
      }));
      // Inner recessed deep cobalt-navy date disc harmonizing with main dial
      dateWinG.appendChild(createSvgEl('rect', {
        x: '-5.8', y: '-4.0', width: '11.6', height: '8.0', rx: '0.6',
        fill: '#112952', stroke: 'rgba(6,14,28,0.65)', 'stroke-width': '0.42'
      }));
      // Fine upper interior aperture shadow
      dateWinG.appendChild(createSvgEl('line', {
        x1: '-5.4', y1: '-3.5', x2: '5.4', y2: '-3.5',
        stroke: 'rgba(4,10,22,0.52)', 'stroke-width': '0.65'
      }));
      const dateTextEl = createSvgEl('text', {
        id: ctx.id('dateText'),
        x: '0', y: '0.25',
        'text-anchor': 'middle', 'dominant-baseline': 'central',
        'font-family': SANS_FONT, 'font-size': '6.9', 'font-weight': '700',
        fill: '#F7F9FD', 'letter-spacing': '-0.1'
      });
      dateTextEl.textContent = String(new Date().getDate());
      dateWinG.appendChild(dateTextEl);
      g.appendChild(dateWinG);
      ctx._hr12DateTextEl = dateTextEl;
    }

    // Polished dark-steel/rhodium stick pointer hand
    const handEl = createSvgEl('g', {
      class: 'delta-sub-hand is-' + kind,
      transform: 'rotate(0 ' + cx.toFixed(2) + ' ' + cy.toFixed(2) + ')'
    });
    // Subtle drop shadow
    handEl.appendChild(createSvgEl('polygon', {
      points:
        (cx - 1.05).toFixed(2) + ',' + (cy + 4.8).toFixed(2) + ' ' +
        (cx - 0.45).toFixed(2) + ',' + (cy - SUB_R + 3.0).toFixed(2) + ' ' +
        cx.toFixed(2) + ',' + (cy - SUB_R + 1.4).toFixed(2) + ' ' +
        (cx + 0.45).toFixed(2) + ',' + (cy - SUB_R + 3.0).toFixed(2) + ' ' +
        (cx + 1.05).toFixed(2) + ',' + (cy + 4.8).toFixed(2),
      fill: 'rgba(10,16,28,0.22)',
      transform: 'translate(0.7, 0.9)'
    }));
    // Tapered metallic dark-rhodium hand
    handEl.appendChild(createSvgEl('polygon', {
      points:
        (cx - 1.0).toFixed(2) + ',' + (cy + 4.8).toFixed(2) + ' ' +
        (cx - 0.42).toFixed(2) + ',' + (cy - SUB_R + 3.0).toFixed(2) + ' ' +
        cx.toFixed(2) + ',' + (cy - SUB_R + 1.4).toFixed(2) + ' ' +
        (cx + 0.42).toFixed(2) + ',' + (cy - SUB_R + 3.0).toFixed(2) + ' ' +
        (cx + 1.0).toFixed(2) + ',' + (cy + 4.8).toFixed(2),
      fill: '#232934', stroke: '#4A5260', 'stroke-width': '0.28'
    }));
    handEl.appendChild(createSvgEl('line', {
      x1: cx.toFixed(2), y1: (cy + 3.0).toFixed(2), x2: cx.toFixed(2), y2: (cy - SUB_R + 3.0).toFixed(2),
      stroke: 'rgba(255,255,255,0.48)', 'stroke-width': '0.35'
    }));
    // Central mirror steel cap boss
    handEl.appendChild(createSvgEl('circle', {
      cx: cx.toFixed(2), cy: cy.toFixed(2), r: '2.75',
      fill: ctx.ref('rhodiumCap'), stroke: '#222832', 'stroke-width': '0.45'
    }));
    handEl.appendChild(createSvgEl('circle', {
      cx: (cx - 0.55).toFixed(2), cy: (cy - 0.55).toFixed(2), r: '0.80',
      fill: 'rgba(255,255,255,0.86)'
    }));

    g.appendChild(handEl);
    parent.appendChild(g);
    return handEl;
  }

  /**
   * Populates the internal rotating outer warm silver-white logarithmic scale ring (r = 101.0 .. 121.0)
   * with pure mathematical Δ·60 reference marker & 10..60..95 base-10 log subdivisions.
   */
  function populateOuterSlideRuleRing(parent) {
    // Logarithmic tick intervals across [10 .. 100)
    // 10..15 step 0.2 (major 1.0, med 0.5), 15..30 step 0.5 (major 1.0), 30..60 step 1.0 (major 5.0), 60..100 step 1.0 (major 5.0)
    const ticks = [];
    for (let v = 100; v < 150; v += 2) {
      const val = v / 10;
      const isMajor = (v % 10 === 0);
      const isMed = !isMajor && (v % 5 === 0);
      ticks.push({ v: val, tier: isMajor ? 2 : (isMed ? 1 : 0) });
    }
    for (let v = 150; v < 300; v += 5) {
      const val = v / 10;
      const isMajor = (v % 10 === 0);
      ticks.push({ v: val, tier: isMajor ? 2 : 0 });
    }
    for (let v = 30; v < 100; v += 1) {
      const isFive = (v % 5 === 0);
      ticks.push({ v: v, tier: isFive ? 2 : 0 });
    }

    for (let i = 0; i < ticks.length; i++) {
      const tk = ticks[i];
      const deg = logAngle(tk.v);
      const rIn = 101.3;
      const rOut = tk.tier === 2 ? 108.4 : (tk.tier === 1 ? 106.4 : 104.8);
      const p1 = polar(CX, CY, rIn, deg);
      const p2 = polar(CX, CY, rOut, deg);
      const isRedTick = (Math.abs(tk.v - 60) < 0.01 || Math.abs(tk.v - 10) < 0.01);
      parent.appendChild(createSvgEl('line', {
        x1: p1.x.toFixed(2), y1: p1.y.toFixed(2),
        x2: p2.x.toFixed(2), y2: p2.y.toFixed(2),
        stroke: isRedTick ? CRIMSON_TEXT : '#1A1F26',
        'stroke-width': tk.tier === 2 ? '0.88' : (tk.tier === 1 ? '0.62' : '0.44')
      }));
    }

    // Outer base-10 logarithmic scale numerals (12h anchor: crimson Δ + 60)
    const outerNums = [
      { v: 60, txt: 'Δ 60', red: true, tri: 'delta12' },
      { v: 65, txt: '65' }, { v: 70, txt: '70' }, { v: 75, txt: '75' },
      { v: 80, txt: '80' }, { v: 85, txt: '85' }, { v: 90, txt: '90' }, { v: 95, txt: '95' },
      { v: 10, txt: '10', red: true, tri: 'in' },
      { v: 11, txt: '11' }, { v: 12, txt: '12' }, { v: 13, txt: '13' }, { v: 14, txt: '14' },
      { v: 15, txt: '15' }, { v: 16, txt: '16' }, { v: 17, txt: '17' }, { v: 18, txt: '18' },
      { v: 19, txt: '19' }, { v: 20, txt: '20' }, { v: 21, txt: '21' }, { v: 22, txt: '22' },
      { v: 23, txt: '23' }, { v: 24, txt: '24' }, { v: 25, txt: '25' },
      { v: 30, txt: '30' },
      { v: 35, txt: '35', tri: 'out' },
      { v: 40, txt: '40' }, { v: 45, txt: '45' }, { v: 50, txt: '50' }, { v: 55, txt: '55' }
    ];

    outerNums.forEach(function (item) {
      const deg = logAngle(item.v);
      const pt = polar(CX, CY, item.tri === 'delta12' ? 114.2 : 113.5, deg);
      const t = createSvgEl('text', {
        x: pt.x.toFixed(2), y: pt.y.toFixed(2),
        'text-anchor': 'middle', 'dominant-baseline': 'central',
        'font-family': SANS_FONT,
        'font-size': item.tri === 'delta12' ? '6.1' : (item.red ? '6.5' : (item.v >= 21 && item.v <= 25 ? '5.4' : '6.0')),
        'font-weight': item.red ? '800' : '600',
        fill: item.red ? CRIMSON_TEXT : '#20252E',
        'letter-spacing': item.tri === 'delta12' ? '0.15' : '-0.2',
        transform: 'rotate(' + deg.toFixed(2) + ' ' + pt.x.toFixed(2) + ' ' + pt.y.toFixed(2) + ')'
      });
      t.textContent = item.txt;
      parent.appendChild(t);

      // Crimson index pointers at 12h (Δ·60), 10, and 35 reference
      if (item.tri === 'delta12') {
        const tip = polar(CX, CY, 102.0, deg);
        const bl = polar(CX, CY, 108.8, deg - 1.35);
        const br = polar(CX, CY, 108.8, deg + 1.35);
        parent.appendChild(createSvgEl('polygon', {
          points: tip.x.toFixed(2) + ',' + tip.y.toFixed(2) + ' ' +
            bl.x.toFixed(2) + ',' + bl.y.toFixed(2) + ' ' +
            br.x.toFixed(2) + ',' + br.y.toFixed(2),
          fill: CRIMSON_TEXT
        }));
      } else if (item.tri === 'in') {
        const tip = polar(CX, CY, 102.0, deg);
        const bl = polar(CX, CY, 108.6, deg - 1.1);
        const br = polar(CX, CY, 108.6, deg + 1.1);
        parent.appendChild(createSvgEl('polygon', {
          points: tip.x.toFixed(2) + ',' + tip.y.toFixed(2) + ' ' +
            bl.x.toFixed(2) + ',' + bl.y.toFixed(2) + ' ' +
            br.x.toFixed(2) + ',' + br.y.toFixed(2),
          fill: CRIMSON_TEXT
        }));
      } else if (item.tri === 'out') {
        const tip = polar(CX, CY, 117.4, deg + 2.4);
        const bl = polar(CX, CY, 119.8, deg + 1.0);
        const br = polar(CX, CY, 119.8, deg + 3.8);
        parent.appendChild(createSvgEl('polygon', {
          points: tip.x.toFixed(2) + ',' + tip.y.toFixed(2) + ' ' +
            bl.x.toFixed(2) + ',' + bl.y.toFixed(2) + ' ' +
            br.x.toFixed(2) + ',' + br.y.toFixed(2),
          fill: CRIMSON_TEXT
        }));
      }
    });
  }

  /**
   * Populates the fixed inner cobalt-blue logarithmic scale ring (r = 85.0 .. 101.0)
   * with mathematical change-rate (Δ) scales: white Δ + framed UNIT box, crimson RATE, ×1000, REF., RATIO & SCALE.
   */
  function populateInnerBlueSlideRuleRing(parent) {
    // Matching white logarithmic subdivisions extending inward from r=100.7
    const ticks = [];
    for (let v = 100; v < 150; v += 2) {
      const val = v / 10;
      const isMajor = (v % 10 === 0);
      const isMed = !isMajor && (v % 5 === 0);
      ticks.push({ v: val, tier: isMajor ? 2 : (isMed ? 1 : 0) });
    }
    for (let v = 150; v < 300; v += 5) {
      const val = v / 10;
      const isMajor = (v % 10 === 0);
      ticks.push({ v: val, tier: isMajor ? 2 : 0 });
    }
    for (let v = 30; v < 100; v += 1) {
      const isFive = (v % 5 === 0);
      ticks.push({ v: v, tier: isFive ? 2 : 0 });
    }

    for (let i = 0; i < ticks.length; i++) {
      const tk = ticks[i];
      const deg = logAngle(tk.v);
      // Leave clean space right at 0° (12:00) for the white Δ + UNIT box
      if (deg < 4.0 || deg > 356.0) continue;
      const rOut = 100.7;
      const rIn = tk.tier === 2 ? 95.8 : (tk.tier === 1 ? 97.1 : 98.1);
      const p1 = polar(CX, CY, rOut, deg);
      const p2 = polar(CX, CY, rIn, deg);
      const isRed = Math.abs(tk.v - 10) < 0.01;
      parent.appendChild(createSvgEl('line', {
        x1: p1.x.toFixed(2), y1: p1.y.toFixed(2),
        x2: p2.x.toFixed(2), y2: p2.y.toFixed(2),
        stroke: isRed ? '#EE493B' : 'rgba(244,247,252,0.92)',
        'stroke-width': tk.tier === 2 ? '0.82' : '0.45'
      }));
    }

    // Inner blue primary log scale numbers (r=92.4)
    const innerNums = [
      { v: 70, txt: '7' }, { v: 80, txt: '8' }, { v: 90, txt: '9' },
      { v: 10, txt: '10', red: true },
      { v: 11, txt: '11' }, { v: 12, txt: '12' }, { v: 13, txt: '13' }, { v: 14, txt: '14' },
      { v: 15, txt: '15' }, { v: 16, txt: '16' }, { v: 17, txt: '17' }, { v: 18, txt: '18' },
      { v: 19, txt: '19' }, { v: 20, txt: '20' }, { v: 21, txt: '21' }, { v: 22, txt: '22' },
      { v: 23, txt: '23' }, { v: 24, txt: '24' }, { v: 25, txt: '25' },
      { v: 30, txt: '30' }, { v: 35, txt: '35' }, { v: 40, txt: '40' },
      { v: 45, txt: '45' }, { v: 50, txt: '50' }, { v: 55, txt: '55' }
    ];

    innerNums.forEach(function (item) {
      const deg = logAngle(item.v);
      const pt = polar(CX, CY, 92.4, deg);
      const t = createSvgEl('text', {
        x: pt.x.toFixed(2), y: pt.y.toFixed(2),
        'text-anchor': 'middle', 'dominant-baseline': 'central',
        'font-family': SANS_FONT,
        'font-size': item.red ? '5.4' : '4.8',
        'font-weight': item.red ? '700' : '600',
        fill: item.red ? '#EE493B' : '#F3F6FB',
        transform: 'rotate(' + deg.toFixed(2) + ' ' + pt.x.toFixed(2) + ' ' + pt.y.toFixed(2) + ')'
      });
      t.textContent = item.txt;
      parent.appendChild(t);
    });

    // Ultra-inner mathematical rate-per-hour conversion micro-scale (r=87.6)
    const microRates = [
      [27.5, '750'], [35.5, '600'], [43.5, '500'], [53.0, '400'], [60.5, '350'],
      [69.5, '300'], [76.5, '270'], [86.0, '240'], [95.0, '220'], [104.0, '200'],
      [115.0, '180'], [126.0, '160'], [138.0, '150'], [151.0, '140'], [165.0, '130'],
      [181.0, '120'], [198.0, '110'], [216.0, '100'], [232.0, '95'], [246.0, '90'],
      [262.0, '85'], [278.0, '80'], [296.0, '75'], [314.0, '70'], [333.0, '65']
    ];
    microRates.forEach(function (m) {
      const pt = polar(CX, CY, 87.6, m[0]);
      const t = createSvgEl('text', {
        x: pt.x.toFixed(2), y: pt.y.toFixed(2),
        'text-anchor': 'middle', 'dominant-baseline': 'central',
        'font-family': SANS_FONT, 'font-size': '3.35', 'font-weight': '600',
        fill: 'rgba(232,240,252,0.88)',
        transform: 'rotate(' + m[0].toFixed(1) + ' ' + pt.x.toFixed(2) + ' ' + pt.y.toFixed(2) + ')'
      });
      t.textContent = m[1];
      parent.appendChild(t);
    });

    // 12:00 Crisp White Open Δ Index Marker + Framed UNIT Box
    parent.appendChild(createSvgEl('path', {
      d: 'M 150.0,49.4 L 153.2,57.4 L 146.8,57.4 Z M 150.0,52.2 L 148.4,56.1 L 151.6,56.1 Z',
      'fill-rule': 'evenodd', fill: '#FFFFFF'
    }));
    parent.appendChild(createSvgEl('rect', {
      x: '143.6', y: '58.0', width: '12.8', height: '5.5', rx: '0.6',
      fill: '#112A52', stroke: '#FFFFFF', 'stroke-width': '0.55'
    }));
    const unitTxt = createSvgEl('text', {
      x: '150.0', y: '60.9', 'text-anchor': 'middle', 'dominant-baseline': 'central',
      'font-family': SANS_FONT, 'font-size': '4.0', 'font-weight': '700', fill: '#FFFFFF', 'letter-spacing': '0.28'
    });
    unitTxt.textContent = 'UNIT';
    parent.appendChild(unitTxt);

    // 12:16 Crimson RATE marker & 12:28 ×1000 scaling factor
    const ratePt = polar(CX, CY, 93.8, 9.2);
    const rateTxt = createSvgEl('text', {
      x: ratePt.x.toFixed(2), y: ratePt.y.toFixed(2),
      'text-anchor': 'middle', 'dominant-baseline': 'central',
      'font-family': SANS_FONT, 'font-size': '4.1', 'font-weight': '700', fill: '#EE493B', 'letter-spacing': '0.15',
      transform: 'rotate(9.2 ' + ratePt.x.toFixed(2) + ' ' + ratePt.y.toFixed(2) + ')'
    });
    rateTxt.textContent = 'RATE';
    parent.appendChild(rateTxt);

    const scaleKPt = polar(CX, CY, 89.2, 16.4);
    const scaleKTxt = createSvgEl('text', {
      x: scaleKPt.x.toFixed(2), y: scaleKPt.y.toFixed(2),
      'text-anchor': 'middle', 'dominant-baseline': 'central',
      'font-family': SANS_FONT, 'font-size': '3.55', 'font-weight': '600', fill: '#F3F6FB',
      transform: 'rotate(16.4 ' + scaleKPt.x.toFixed(2) + ' ' + scaleKPt.y.toFixed(2) + ')'
    });
    scaleKTxt.textContent = '×1000';
    parent.appendChild(scaleKTxt);

    // 11:33 REF. beneath 55
    const refPt = polar(CX, CY, 88.2, 346.4);
    const refTxt = createSvgEl('text', {
      x: refPt.x.toFixed(2), y: refPt.y.toFixed(2),
      'text-anchor': 'middle', 'dominant-baseline': 'central',
      'font-family': SANS_FONT, 'font-size': '3.55', 'font-weight': '600', fill: '#F3F6FB',
      transform: 'rotate(346.4 ' + refPt.x.toFixed(2) + ' ' + refPt.y.toFixed(2) + ')'
    });
    refTxt.textContent = 'REF.';
    parent.appendChild(refTxt);

    // 8:52–9:35 RATIO & SCALE Mathematical Reference Markers
    [['RATIO', 266.0], ['SCALE', 287.5]].forEach(function (pair) {
      const pt = polar(CX, CY, 92.4, pair[1]);
      const t = createSvgEl('text', {
        x: pt.x.toFixed(2), y: pt.y.toFixed(2),
        'text-anchor': 'middle', 'dominant-baseline': 'central',
        'font-family': SANS_FONT, 'font-size': '3.95', 'font-weight': '700', fill: '#F3F6FB',
        'letter-spacing': '0.18',
        transform: 'rotate(' + pair[1] + ' ' + pt.x.toFixed(2) + ' ' + pt.y.toFixed(2) + ')'
      });
      t.textContent = pair[0];
      parent.appendChild(t);
    });
  }

  function buildClockSvg() {
    const uid = 'del_' + (++instanceSeq) + '_';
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
      class: 'delta-svg no5-svg',
      role: 'img',
      'aria-label': 'NO.4 DELTA — CASPER 슬라이드 룰 크로노그래프 시계'
    });

    const defs = createSvgEl('defs');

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

    // 1. Polished 316L Steel Case, Stationary 2-Step High-Polish Bezel, Crown & Pump Pushers
    addLinearGrad('caseSteel', { x1: '10%', y1: '6%', x2: '90%', y2: '94%' }, [
      ['0%', '#FFFFFF'], ['18%', '#DCE2EB'], ['38%', '#8D96A4'],
      ['58%', '#F4F7FB'], ['78%', '#7E8795'], ['92%', '#D6DDE6'], ['100%', '#5B6370']
    ]);
    addLinearGrad('bezelChrome', { x1: '8%', y1: '4%', x2: '92%', y2: '96%' }, [
      ['0%', '#FFFFFF'], ['20%', '#C8D0DC'], ['42%', '#F8FAFD'],
      ['66%', '#7B8493'], ['84%', '#E4EAF2'], ['100%', '#5E6775']
    ]);
    addLinearGrad('bezelFlange', { x1: '15%', y1: '0%', x2: '85%', y2: '100%' }, [
      ['0%', '#F8FAFD'], ['30%', '#B4BDC9'], ['54%', '#FFFFFF'],
      ['76%', '#7C8594'], ['100%', '#DCE2EA']
    ]);
    addLinearGrad('crownNeck', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', '#232830'], ['32%', '#A5AEB9'], ['52%', '#EEF2F7'], ['78%', '#4B5360'], ['100%', '#1E232B']
    ]);
    addLinearGrad('crownCyl', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', '#2E3540'], ['18%', '#D5DDE7'], ['36%', '#FFFFFF'],
      ['58%', '#AEB7C4'], ['82%', '#555E6B'], ['100%', '#222832']
    ]);
    addLinearGrad('pusherCap', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', '#424A56'], ['16%', '#E4EAF2'], ['32%', '#FFFFFF'],
      ['54%', '#BBC4D0'], ['80%', '#5E6775'], ['100%', '#262C36']
    ]);

    // 2. Internal Rotating Outer Warm Silver-White Slide Rule Ring
    addRadialGrad('slideWhite', { cx: '46%', cy: '40%', r: '66%' }, [
      ['0%', '#F7F6F0'], ['55%', '#EFEFE7'], ['86%', '#E4E3D9'], ['100%', '#D6D5CA']
    ]);

    // 3. Deep Metallic Royal Navy-Cobalt Sunburst Blue Dial
    addRadialGrad('blueDialBase', { cx: '48%', cy: '44%', r: '62%' }, [
      ['0%', '#26528C'], ['42%', '#1B3F72'], ['76%', '#132E57'], ['100%', '#0D2142']
    ]);
    addRadialGrad('blueSlideRing', { cx: '50%', cy: '48%', r: '56%' }, [
      ['0%', '#1B3E70'], ['68%', '#14305B'], ['100%', '#0D2143']
    ]);

    // 4. Ivory Reverse-Panda Subdials & Faceted Rhodium Hands/Indices
    addRadialGrad('subdialIvory', { cx: '42%', cy: '36%', r: '68%' }, [
      ['0%', '#F5F4EE'], ['62%', '#ECEBE2'], ['100%', '#DDDCD1']
    ]);
    addLinearGrad('rhodiumFacetL', { x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
      ['0%', '#FFFFFF'], ['55%', '#E6EBF2'], ['100%', '#BDC5D1']
    ]);
    addLinearGrad('rhodiumFacetR', { x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
      ['0%', '#AEB7C4'], ['55%', '#6E7786'], ['100%', '#404856']
    ]);
    addRadialGrad('rhodiumCap', { cx: '35%', cy: '30%', r: '72%' }, [
      ['0%', '#FFFFFF'], ['45%', '#D6DCE5'], ['82%', '#7E8795'], ['100%', '#3B424E']
    ]);
    addLinearGrad('lumeCream', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', '#F5F2DC'], ['55%', '#EAE6C9'], ['100%', '#DCD7B4']
    ]);
    addLinearGrad('crimsonHand', { x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, [
      ['0%', '#F24D3C'], ['48%', '#D93829'], ['100%', '#A32116']
    ]);

    // 5. Blue-AR Domed Sapphire Crystal Reflection
    addLinearGrad('sapphireAR', { x1: '6%', y1: '4%', x2: '94%', y2: '96%' }, [
      ['0%', 'rgba(205,228,255,0.20)'],
      ['16%', 'rgba(195,222,255,0.06)'],
      ['32%', 'rgba(255,255,255,0)'],
      ['52%', 'rgba(180,214,255,0.05)'],
      ['62%', 'rgba(255,255,255,0)'],
      ['88%', 'rgba(8,18,38,0.02)'],
      ['100%', 'rgba(8,18,38,0.12)']
    ]);
    addRadialGrad('dialEdgeAO', { cx: '50%', cy: '50%', r: '50%' }, [
      ['0%', 'rgba(6,14,30,0)'], ['86%', 'rgba(6,14,30,0)'],
      ['95%', 'rgba(6,14,30,0.10)'], ['100%', 'rgba(6,14,30,0.28)']
    ]);

    // ClipPaths
    const crownBuilt = buildFlutedCrown(ctx);
    const clipCrown = createSvgEl('clipPath', { id: ctx.id('crownClip') });
    clipCrown.appendChild(createSvgEl('path', { d: crownBuilt.crownBodyD }));
    defs.appendChild(clipCrown);

    const clipBlueDial = createSvgEl('clipPath', { id: ctx.id('blueDialClip') });
    clipBlueDial.appendChild(createSvgEl('circle', { cx: CX, cy: CY, r: '85.0' }));
    defs.appendChild(clipBlueDial);

    const clipCrystal = createSvgEl('clipPath', { id: ctx.id('crystalClip') });
    clipCrystal.appendChild(createSvgEl('circle', { cx: CX, cy: CY, r: '121.0' }));
    defs.appendChild(clipCrystal);

    svg.appendChild(defs);

    // Visual Alarm Ring (ignored by anchorCasebackToWatch via .visual-alarm-ring)
    const visualRingEl = createSvgEl('circle', {
      id: ctx.id('visualAlarmRing'),
      class: 'visual-alarm-ring',
      cx: CX, cy: CY, r: '139.0', fill: 'none', 'stroke-width': '3.5'
    });
    svg.appendChild(visualRingEl);

    // =========================================================================
    // LAYER 1: 2h Start/Stop Pusher, 4h Reset Pusher & 3h Fluted Crown
    // =========================================================================
    const pusher2h = buildPumpPusher(ctx, -30, 'start');
    const pusher4h = buildPumpPusher(ctx, 30, 'reset');
    svg.appendChild(pusher2h.wrapEl);
    svg.appendChild(pusher4h.wrapEl);
    svg.appendChild(crownBuilt.crownEl);

    // =========================================================================
    // LAYER 2: Pure Round Lugless 316L Steel Case & Stationary Smooth 2-Step
    //          High-Polish Bezel (r = 132.0 -> anchorCasebackToWatch!)
    // =========================================================================
    const caseBaseG = createSvgEl('g', { class: 'delta-case-base' });
    // Subtle outer elevation drop shadow (ellipse so primary centered <circle r="132.0"> stays exact for caseback anchoring)
    caseBaseG.appendChild(createSvgEl('ellipse', {
      cx: (CX + 0.7).toFixed(1), cy: (CY + 1.3).toFixed(1), rx: '132.0', ry: '132.0',
      fill: 'rgba(12,18,28,0.20)', 'pointer-events': 'none'
    }));
    // Main round case body & Tier-1 high-polish inclined outer bezel step (r=132.0 -> 127.0)
    caseBaseG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '132.0',
      fill: ctx.ref('caseSteel'), stroke: '#4A5260', 'stroke-width': '0.90', class: 'case-bezel'
    }));
    caseBaseG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '131.1',
      fill: 'none', stroke: 'rgba(255,255,255,0.82)', 'stroke-width': '0.85', 'pointer-events': 'none'
    }));
    // Smooth mirror-polish outer step chamfer seam (r=127.2)
    caseBaseG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '127.6',
      fill: 'none', stroke: 'rgba(24,30,42,0.44)', 'stroke-width': '0.95', 'pointer-events': 'none'
    }));
    // Tier-2 raised high-polish inner bezel step framing the crystal (r=127.0 -> 121.0)
    caseBaseG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '127.0',
      fill: ctx.ref('bezelFlange'), stroke: '#5E6776', 'stroke-width': '0.68'
    }));
    caseBaseG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '126.1',
      fill: 'none', stroke: 'rgba(255,255,255,0.88)', 'stroke-width': '0.95', 'pointer-events': 'none'
    }));
    // Delicate specular upper-left & lower-right chrome arc flashes on stationary 2-step bezel
    caseBaseG.appendChild(createSvgEl('path', {
      d: arcPath(CX, CY, 129.4, 292, 352, false),
      fill: 'none', stroke: 'rgba(255,255,255,0.58)', 'stroke-width': '1.6', 'stroke-linecap': 'round', 'pointer-events': 'none'
    }));
    caseBaseG.appendChild(createSvgEl('path', {
      d: arcPath(CX, CY, 129.4, 114, 166, false),
      fill: 'none', stroke: 'rgba(255,255,255,0.42)', 'stroke-width': '1.4', 'stroke-linecap': 'round', 'pointer-events': 'none'
    }));
    // Inner sapphire crystal gasket bevel shadow (r=121.8)
    caseBaseG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '121.8',
      fill: 'none', stroke: 'rgba(24,30,42,0.48)', 'stroke-width': '1.05', 'pointer-events': 'none'
    }));
    svg.appendChild(caseBaseG);

    // =========================================================================
    // LAYER 3: Internal Bidirectional Rotating Slide-Rule Ring (`slideRuleRingG`)
    //          Housed inside the crystal — rotates smoothly while outer 2-step steel bezel stays fixed!
    // =========================================================================
    const slideRuleRingG = createSvgEl('g', {
      id: ctx.id('slideRuleRing'),
      class: 'delta-slide-rule-ring',
      transform: 'rotate(0 150 150)'
    });

    // Internal Rotating Warm Silver-White Logarithmic Slide-Rule Ring (r = 101.0 .. 121.0)
    slideRuleRingG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '121.0',
      fill: ctx.ref('slideWhite'), stroke: '#525A68', 'stroke-width': '0.72', class: 'case-rehaut'
    }));
    // Subtle outer crystal flange shading ring on internal white slide rule
    slideRuleRingG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '120.1',
      fill: 'none', stroke: 'rgba(18,24,36,0.22)', 'stroke-width': '1.6', 'pointer-events': 'none'
    }));

    // Populate mathematical base-10 logarithmic ticks & Δ·60 scale on internal rotating white ring
    populateOuterSlideRuleRing(slideRuleRingG);

    // Invisible interactive annular hit ring for smooth bidirectional slide-rule drag (r = 101.0 .. 133.5)
    const bezelHitEl = createSvgEl('path', {
      id: ctx.id('bezelDragHit'),
      class: 'delta-bezel-hit',
      d: annulusPath(CX, CY, 133.5, 101.0),
      'fill-rule': 'evenodd',
      fill: 'transparent',
      style: 'cursor:grab;'
    });
    slideRuleRingG.appendChild(bezelHitEl);
    svg.appendChild(slideRuleRingG);

    // =========================================================================
    // LAYER 4: Fixed Inner Dial (`dialClickableEl`, r <= 101.0)
    // =========================================================================
    const dialClickableEl = createSvgEl('g', { id: ctx.id('dialClickable'), class: 'dial-clickable' });

    // Fixed Inner Cobalt-Blue Slide Rule Ring (r = 85.0 .. 101.0)
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '101.0',
      fill: ctx.ref('blueSlideRing'), stroke: '#071429', 'stroke-width': '0.72', class: 'dial-base'
    }));
    // Crisp 0.65px separation shadow seam where rotating white ring meets fixed blue ring
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '100.85',
      fill: 'none', stroke: 'rgba(4,10,22,0.58)', 'stroke-width': '0.72', 'pointer-events': 'none'
    }));
    populateInnerBlueSlideRuleRing(dialClickableEl);

    // =========================================================================
    // LAYER 5: Metallic Royal Navy-Cobalt Sunburst Main Dial (r = 85.0)
    // =========================================================================
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '85.0',
      fill: ctx.ref('blueDialBase'), stroke: 'rgba(180,210,248,0.28)', 'stroke-width': '0.55'
    }));

    // 6-layer diagonal metallic blue sunburst sheen wedges (clipped to r = 85.0)
    const sunburstG = createSvgEl('g', { 'clip-path': ctx.ref('blueDialClip'), 'pointer-events': 'none' });
    [
      [22, 66, 'rgba(116,174,248,0.20)'],
      [34, 52, 'rgba(176,214,255,0.16)'],
      [202, 246, 'rgba(116,174,248,0.19)'],
      [214, 232, 'rgba(176,214,255,0.14)'],
      [112, 162, 'rgba(4,12,30,0.24)'],
      [292, 342, 'rgba(4,12,30,0.24)']
    ].forEach(function (w) {
      sunburstG.appendChild(createSvgEl('path', {
        d: pieWedgePath(CX, CY, 85.5, w[0], w[1]),
        fill: w[2]
      }));
    });
    // Subtle sunray shimmer hairlines
    for (let sr = 0; sr < 72; sr++) {
      const sp = polar(CX, CY, 84.8, sr * 5);
      sunburstG.appendChild(createSvgEl('line', {
        x1: CX, y1: CY, x2: sp.x.toFixed(1), y2: sp.y.toFixed(1),
        stroke: (sr % 2 === 0) ? 'rgba(200,226,255,0.032)' : 'rgba(4,10,24,0.04)',
        'stroke-width': '0.55'
      }));
    }
    dialClickableEl.appendChild(sunburstG);

    // Outer White 1/5-Second Chronograph Track (r = 81.2 .. 84.7)
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '84.8', fill: 'none', stroke: 'rgba(244,248,255,0.75)', 'stroke-width': '0.45'
    }));
    for (let st = 0; st < 300; st++) {
      const deg = st * 1.2;
      const isSec = (st % 5 === 0);
      const isFive = (st % 25 === 0);
      const rOut = 84.6;
      const rIn = isFive ? 80.5 : (isSec ? 81.3 : 82.5);
      const p1 = polar(CX, CY, rOut, deg);
      const p2 = polar(CX, CY, rIn, deg);
      dialClickableEl.appendChild(createSvgEl('line', {
        x1: p1.x.toFixed(2), y1: p1.y.toFixed(2),
        x2: p2.x.toFixed(2), y2: p2.y.toFixed(2),
        stroke: '#F2F6FC',
        'stroke-width': isFive ? '0.92' : (isSec ? '0.64' : '0.34')
      }));
    }

    // =========================================================================
    // LAYER 6: 12 Applied 3-Facet Rhodium Baton Indices + Warm Cream Lume Pips
    // =========================================================================
    const indicesG = createSvgEl('g', { class: 'delta-indices' });
    for (let h = 0; h < 12; h++) {
      const deg = h * 30;
      if (h === 0) {
        // 12 o'clock Signature Double Parallel Rhodium Batons + Twin Warm Cream Lume Pips
        [-3.0, 3.0].forEach(function (dx) {
          const bg = createSvgEl('g', { transform: 'translate(' + dx.toFixed(1) + ', 0)' });
          // Cast shadow
          bg.appendChild(createSvgEl('rect', {
            x: '148.9', y: '71.4', width: '2.4', height: '14.2', rx: '0.4',
            fill: 'rgba(4,10,24,0.42)', transform: 'translate(0.7, 0.9)'
          }));
          // Left bright mirror facet + right shaded rhodium facet
          bg.appendChild(createSvgEl('rect', {
            x: '148.9', y: '71.2', width: '1.15', height: '14.2',
            fill: ctx.ref('rhodiumFacetL')
          }));
          bg.appendChild(createSvgEl('rect', {
            x: '150.0', y: '71.2', width: '1.15', height: '14.2',
            fill: ctx.ref('rhodiumFacetR')
          }));
          bg.appendChild(createSvgEl('rect', {
            x: '148.9', y: '71.2', width: '2.25', height: '14.2',
            fill: 'none', stroke: 'rgba(255,255,255,0.68)', 'stroke-width': '0.32'
          }));
          // Warm cream Super-LumiNova outer pip
          bg.appendChild(createSvgEl('rect', {
            x: '148.95', y: '67.4', width: '2.15', height: '3.2', rx: '0.5',
            fill: ctx.ref('lumeCream'), stroke: '#8490A4', 'stroke-width': '0.3'
          }));
          indicesG.appendChild(bg);
        });
      } else {
        const isSubHour = (h === 3 || h === 6 || h === 9);
        const yOuter = isSubHour ? 71.0 : 71.4;
        const hLen = isSubHour ? 6.2 : 14.2;
        const wHalf = isSubHour ? 1.15 : 1.32;
        const bg = createSvgEl('g', { transform: 'rotate(' + deg + ' 150 150)' });

        // Cast drop shadow onto blue dial
        bg.appendChild(createSvgEl('rect', {
          x: (150 - wHalf).toFixed(2), y: yOuter.toFixed(2),
          width: (wHalf * 2).toFixed(2), height: hLen.toFixed(2), rx: '0.35',
          fill: 'rgba(4,10,24,0.42)', transform: 'translate(0.75, 0.95)'
        }));
        // Left bright rhodium facet & right cool shadow bevel
        bg.appendChild(createSvgEl('rect', {
          x: (150 - wHalf).toFixed(2), y: yOuter.toFixed(2),
          width: wHalf.toFixed(2), height: hLen.toFixed(2),
          fill: ctx.ref('rhodiumFacetL')
        }));
        bg.appendChild(createSvgEl('rect', {
          x: '150.0', y: yOuter.toFixed(2),
          width: wHalf.toFixed(2), height: hLen.toFixed(2),
          fill: ctx.ref('rhodiumFacetR')
        }));
        bg.appendChild(createSvgEl('rect', {
          x: (150 - wHalf).toFixed(2), y: yOuter.toFixed(2),
          width: (wHalf * 2).toFixed(2), height: hLen.toFixed(2),
          fill: 'none', stroke: 'rgba(255,255,255,0.68)', 'stroke-width': '0.32'
        }));
        // Warm cream Super-LumiNova outer rectangular dot/pip
        bg.appendChild(createSvgEl('rect', {
          x: (150 - 1.15).toFixed(2), y: '67.4', width: '2.30', height: '3.2', rx: '0.55',
          fill: ctx.ref('lumeCream'), stroke: '#8490A4', 'stroke-width': '0.30'
        }));
        indicesG.appendChild(bg);
      }
    }
    dialClickableEl.appendChild(indicesG);

    // =========================================================================
    // LAYER 7: 12h Applied Rhodium Δ Monogram & CASPER / NO.4 DELTA / CAL. C04
    // =========================================================================
    const brandG = createSvgEl('g', { class: 'delta-brand-cartouche' });
    // Minimalist applied polished rhodium Δ crest
    brandG.appendChild(createSvgEl('path', {
      d: 'M 150.0,96.2 L 155.2,106.4 L 144.8,106.4 Z M 150.0,99.6 L 147.2,104.9 L 152.8,104.9 Z',
      'fill-rule': 'evenodd', fill: 'rgba(4,10,24,0.45)', transform: 'translate(0.6, 0.8)'
    }));
    brandG.appendChild(createSvgEl('path', {
      d: 'M 150.0,96.2 L 155.2,106.4 L 144.8,106.4 Z M 150.0,99.6 L 147.2,104.9 L 152.8,104.9 Z',
      'fill-rule': 'evenodd', fill: ctx.ref('bezelChrome'), stroke: '#FFFFFF', 'stroke-width': '0.35'
    }));

    const brandLine1 = createSvgEl('text', {
      x: '150.0', y: '114.5', 'text-anchor': 'middle', 'dominant-baseline': 'central',
      'font-family': SANS_FONT, 'font-size': '7.4', 'font-weight': '800',
      fill: '#F7F9FD', 'letter-spacing': '1.6'
    });
    brandLine1.textContent = 'CASPER';
    brandG.appendChild(brandLine1);

    const brandLine2 = createSvgEl('text', {
      x: '150.0', y: '121.2', 'text-anchor': 'middle', 'dominant-baseline': 'central',
      'font-family': SANS_FONT, 'font-size': '4.8', 'font-weight': '700',
      fill: 'rgba(240,245,254,0.95)', 'letter-spacing': '1.0'
    });
    brandLine2.textContent = 'NO.4 DELTA';
    brandG.appendChild(brandLine2);

    const brandLine3 = createSvgEl('text', {
      x: '150.0', y: '126.9', 'text-anchor': 'middle', 'dominant-baseline': 'central',
      'font-family': SANS_FONT, 'font-size': '4.4', 'font-weight': '600',
      fill: 'rgba(225,235,252,0.90)', 'letter-spacing': '1.05'
    });
    brandLine3.textContent = 'CAL. C04';
    brandG.appendChild(brandLine3);

    // 6 o'clock micro dial signature flanking the 6h baton
    const botSigL = createSvgEl('text', {
      x: '138.6', y: '227.6', 'text-anchor': 'middle', 'dominant-baseline': 'central',
      'font-family': SANS_FONT, 'font-size': '3.5', 'font-weight': '600',
      fill: 'rgba(235,242,252,0.88)', 'letter-spacing': '0.45'
    });
    botSigL.textContent = 'DELTA';
    brandG.appendChild(botSigL);

    const botSigR = createSvgEl('text', {
      x: '161.4', y: '227.6', 'text-anchor': 'middle', 'dominant-baseline': 'central',
      'font-family': SANS_FONT, 'font-size': '3.5', 'font-weight': '600',
      fill: 'rgba(235,242,252,0.88)', 'letter-spacing': '0.45'
    });
    botSigR.textContent = 'C04';
    brandG.appendChild(botSigR);
    dialClickableEl.appendChild(brandG);

    // =========================================================================
    // LAYER 8: 3·6·9 Sunken Ivory Reverse-Panda Subdials (with integrated 6h Date Window)
    // =========================================================================
    const ssHandEl = buildSubdial(dialClickableEl, ctx, SS_X, SS_Y, 'seconds');
    const min30HandEl = buildSubdial(dialClickableEl, ctx, MIN30_X, MIN30_Y, 'min30');
    const hr12HandEl = buildSubdial(dialClickableEl, ctx, HR12_X, HR12_Y, 'hr12');
    const dateTextEl = ctx._hr12DateTextEl;

    // =========================================================================
    // LAYER 9: Central Faceted Rhodium Super-LumiNova Hour/Minute Hands
    //          + Crimson-Red Arrowhead 4Hz Chronograph Seconds Hand (Open Δ Tail)
    // =========================================================================
    // Hour Hand (pointed faceted rhodium baton + warm cream Super-LumiNova strip)
    const hourHandEl = createSvgEl('g', {
      id: ctx.id('hourHand'),
      class: 'delta-hour-hand',
      transform: 'rotate(0 150 150)'
    });
    hourHandEl.appendChild(createSvgEl('path', {
      d: 'M 148.2,160.5 L 147.6,105.5 L 150.0,96.5 L 152.4,105.5 L 151.8,160.5 Z',
      fill: 'rgba(4,10,22,0.34)', transform: 'translate(1.2, 1.8)'
    }));
    hourHandEl.appendChild(createSvgEl('polygon', {
      points: '148.2,160.5 147.6,105.5 150.0,96.5 150.0,160.5',
      fill: ctx.ref('rhodiumFacetL')
    }));
    hourHandEl.appendChild(createSvgEl('polygon', {
      points: '150.0,96.5 152.4,105.5 151.8,160.5 150.0,160.5',
      fill: ctx.ref('rhodiumFacetR')
    }));
    hourHandEl.appendChild(createSvgEl('path', {
      d: 'M 148.2,160.5 L 147.6,105.5 L 150.0,96.5 L 152.4,105.5 L 151.8,160.5 Z',
      fill: 'none', stroke: '#232B38', 'stroke-width': '0.45'
    }));
    hourHandEl.appendChild(createSvgEl('rect', {
      x: '148.65', y: '104.2', width: '2.70', height: '38.0', rx: '0.8',
      fill: ctx.ref('lumeCream'), stroke: '#7B8596', 'stroke-width': '0.28'
    }));
    dialClickableEl.appendChild(hourHandEl);

    // Minute Hand (long pointed faceted rhodium baton + warm cream Super-LumiNova strip)
    const minHandEl = createSvgEl('g', {
      id: ctx.id('minHand'),
      class: 'delta-min-hand',
      transform: 'rotate(0 150 150)'
    });
    minHandEl.appendChild(createSvgEl('path', {
      d: 'M 148.4,162.5 L 148.0,78.5 L 150.0,68.2 L 152.0,78.5 L 151.6,162.5 Z',
      fill: 'rgba(4,10,22,0.34)', transform: 'translate(1.4, 2.0)'
    }));
    minHandEl.appendChild(createSvgEl('polygon', {
      points: '148.4,162.5 148.0,78.5 150.0,68.2 150.0,162.5',
      fill: ctx.ref('rhodiumFacetL')
    }));
    minHandEl.appendChild(createSvgEl('polygon', {
      points: '150.0,68.2 152.0,78.5 151.6,162.5 150.0,162.5',
      fill: ctx.ref('rhodiumFacetR')
    }));
    minHandEl.appendChild(createSvgEl('path', {
      d: 'M 148.4,162.5 L 148.0,78.5 L 150.0,68.2 L 152.0,78.5 L 151.6,162.5 Z',
      fill: 'none', stroke: '#232B38', 'stroke-width': '0.42'
    }));
    minHandEl.appendChild(createSvgEl('rect', {
      x: '148.85', y: '78.2', width: '2.30', height: '64.2', rx: '0.75',
      fill: ctx.ref('lumeCream'), stroke: '#7B8596', 'stroke-width': '0.26'
    }));
    dialClickableEl.appendChild(minHandEl);

    // Signature Crimson-Red Arrowhead Chronograph Seconds Hand + Open Triangle (Δ) Polished Steel Counterweight
    const chronoSecHandEl = createSvgEl('g', {
      id: ctx.id('chronoSecHand'),
      class: 'delta-chrono-sec-hand',
      transform: 'rotate(0 150 150)'
    });
    // Cast drop shadow for crimson needle
    chronoSecHandEl.appendChild(createSvgEl('path', {
      d: 'M 150.0,65.2 L 147.2,76.8 L 149.1,75.8 L 149.3,150.0 L 150.7,150.0 L 150.9,75.8 L 152.8,76.8 Z',
      fill: 'rgba(4,10,22,0.32)', transform: 'translate(1.5, 2.2)'
    }));
    // Rear open triangle (Δ) polished steel counterweight (cast shadow + faceted steel silhouette)
    const deltaTailD =
      'M 149.3,150.0 L 150.7,150.0 L 150.7,162.6 L 155.8,173.4 L 144.2,173.4 L 149.3,162.6 Z ' +
      'M 150.0,165.4 L 147.0,171.7 L 153.0,171.7 Z';
    chronoSecHandEl.appendChild(createSvgEl('path', {
      d: deltaTailD,
      'fill-rule': 'evenodd',
      fill: 'rgba(4,10,22,0.34)',
      transform: 'translate(1.2, 1.8)'
    }));
    chronoSecHandEl.appendChild(createSvgEl('path', {
      d: deltaTailD,
      'fill-rule': 'evenodd',
      fill: ctx.ref('rhodiumFacetL'),
      stroke: '#364050',
      'stroke-width': '0.45',
      'stroke-linejoin': 'round'
    }));
    // Crisp specular edge highlight on open Δ counterweight
    chronoSecHandEl.appendChild(createSvgEl('path', {
      d: 'M 149.8,151.0 L 149.8,162.8 L 145.0,172.9 L 154.8,172.9',
      fill: 'none',
      stroke: 'rgba(255,255,255,0.78)',
      'stroke-width': '0.45',
      'stroke-linejoin': 'round'
    }));

    // Crimson-Red Slender Shaft + Sharp Arrowhead Tip (#D93829)
    chronoSecHandEl.appendChild(createSvgEl('path', {
      d: 'M 150.0,65.0 L 147.1,76.8 L 149.15,75.8 L 149.25,150.0 L 150.75,150.0 L 150.85,75.8 L 152.9,76.8 Z',
      fill: ctx.ref('crimsonHand'), stroke: '#8E1A11', 'stroke-width': '0.28', 'stroke-linejoin': 'round'
    }));
    // Crisp specular edge highlight along arrowhead
    chronoSecHandEl.appendChild(createSvgEl('line', {
      x1: '149.85', y1: '67.6', x2: '149.85', y2: '146.0',
      stroke: 'rgba(255,210,202,0.52)', 'stroke-width': '0.35'
    }));

    // Concentric Polished Steel Center Pinion Cap
    chronoSecHandEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '5.4',
      fill: ctx.ref('rhodiumCap'), stroke: '#232B38', 'stroke-width': '0.65'
    }));
    chronoSecHandEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '3.2',
      fill: '#38404E', stroke: 'rgba(255,255,255,0.75)', 'stroke-width': '0.45'
    }));
    chronoSecHandEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '1.55',
      fill: '#F2F5FA'
    }));
    dialClickableEl.appendChild(chronoSecHandEl);

    // =========================================================================
    // LAYER 10: Domed Blue-AR Sapphire Reflection & Crystal Rim AO
    // =========================================================================
    const glassG = createSvgEl('g', { 'clip-path': ctx.ref('crystalClip'), 'pointer-events': 'none' });
    glassG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '121.0', fill: ctx.ref('dialEdgeAO')
    }));
    glassG.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '121.0', fill: ctx.ref('sapphireAR')
    }));
    // Delicate pale blue-AR curved dome highlight ribbon
    glassG.appendChild(createSvgEl('path', {
      d: 'M 48,86 Q 112,34 198,44 Q 134,64 68,122 Z',
      fill: 'rgba(205,228,255,0.10)'
    }));
    dialClickableEl.appendChild(glassG);

    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '121.0',
      fill: 'none', stroke: 'rgba(225,240,255,0.52)', 'stroke-width': '1.05', 'pointer-events': 'none'
    }));

    svg.appendChild(dialClickableEl);

    return {
      uid: uid,
      svg: svg,
      visualRingEl: visualRingEl,
      dialClickableEl: dialClickableEl,
      slideRuleRingG: slideRuleRingG,
      bezelHitEl: bezelHitEl,
      crownEl: crownBuilt.crownEl,
      crownKnurlsEl: crownBuilt.crownKnurlsEl,
      pusher2h: pusher2h,
      pusher4h: pusher4h,
      hourHandEl: hourHandEl,
      minHandEl: minHandEl,
      chronoSecHandEl: chronoSecHandEl,
      ssHandEl: ssHandEl,
      min30HandEl: min30HandEl,
      hr12HandEl: hr12HandEl,
      dateTextEl: dateTextEl
    };
  }

  function mount(containerEl, handlers) {
    if (!containerEl) return null;
    const cb = handlers || {};
    containerEl.textContent = '';

    const parts = buildClockSvg();
    containerEl.appendChild(parts.svg);

    // Accessible 3 o'clock Crown Touch Overlay
    const crownOverlayEl = document.createElement('div');
    crownOverlayEl.id = parts.uid + 'crownTouchOverlay';
    crownOverlayEl.className = 'crown-touch-overlay is-crown-3h';
    crownOverlayEl.setAttribute('tabindex', '0');
    crownOverlayEl.setAttribute('role', 'slider');
    crownOverlayEl.setAttribute('aria-label', '3시 용두 (0단 잠금) — 1회 클릭 1단(±1분), 2회 클릭 2단(±5분), 3회 클릭 잠금 복귀');
    containerEl.appendChild(crownOverlayEl);

    // Accessible 2h & 4h Vintage Pump Pusher Overlays
    const pusher2hOverlay = document.createElement('button');
    pusher2hOverlay.type = 'button';
    pusher2hOverlay.className = 'delta-pusher-overlay is-pusher-2h';
    pusher2hOverlay.setAttribute('aria-label', '2시 크로노그래프 푸셔 — 시작 / 일시정지');
    pusher2hOverlay.title = '2시 푸셔 (시작 / 일시정지)';
    containerEl.appendChild(pusher2hOverlay);

    const pusher4hOverlay = document.createElement('button');
    pusher4hOverlay.type = 'button';
    pusher4hOverlay.className = 'delta-pusher-overlay is-pusher-4h';
    pusher4hOverlay.setAttribute('aria-label', '4시 크로노그래프 푸셔 — 리셋');
    pusher4hOverlay.title = '4시 푸셔 (리셋)';
    containerEl.appendChild(pusher4hOverlay);

    // =========================================================================
    // 2h & 4h Pump Pusher Press Physics & Callback Wiring
    // =========================================================================
    const pusherAnimIds = { start: null, reset: null };

    function animatePusherPress(capEl, key) {
      if (!capEl) return;
      if (pusherAnimIds[key]) cancelAnimationFrame(pusherAnimIds[key]);
      const t0 = performance.now();
      const pressMs = 55;
      const holdMs = 35;
      const reboundMs = 115;
      const totalMs = pressMs + holdMs + reboundMs;

      function step(now) {
        const el = now - t0;
        let dx = 0;
        if (el < pressMs) {
          const p = el / pressMs;
          dx = -2.4 * (1 - Math.pow(1 - p, 2));
        } else if (el < pressMs + holdMs) {
          dx = -2.4;
        } else if (el < totalMs) {
          const p = (el - pressMs - holdMs) / reboundMs;
          const overshoot = Math.sin(p * Math.PI) * 0.18;
          dx = -2.4 * (1 - p) + overshoot;
        } else {
          capEl.removeAttribute('transform');
          pusherAnimIds[key] = null;
          return;
        }
        capEl.setAttribute('transform', 'translate(' + dx.toFixed(2) + ', 0)');
        pusherAnimIds[key] = requestAnimationFrame(step);
      }
      pusherAnimIds[key] = requestAnimationFrame(step);
    }

    let lastPusherStartMs = 0;
    let lastPusherResetMs = 0;

    function fireStartStopPusher() {
      const now = Date.now();
      if (now - lastPusherStartMs < 140) return;
      lastPusherStartMs = now;
      animatePusherPress(parts.pusher2h.capEl, 'start');
      if (typeof cb.onPusherStartStop === 'function') {
        cb.onPusherStartStop();
      }
    }

    function fireResetPusher() {
      const now = Date.now();
      if (now - lastPusherResetMs < 160) return;
      lastPusherResetMs = now;
      animatePusherPress(parts.pusher4h.capEl, 'reset');
      if (typeof cb.onPusherReset === 'function') {
        cb.onPusherReset();
      }
    }

    function bindPusherTarget(el, fn) {
      if (!el) return;
      el.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
      });
      el.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        fn();
      });
    }

    bindPusherTarget(pusher2hOverlay, fireStartStopPusher);
    bindPusherTarget(parts.pusher2h.wrapEl, fireStartStopPusher);
    bindPusherTarget(pusher4hOverlay, fireResetPusher);
    bindPusherTarget(parts.pusher4h.wrapEl, fireResetPusher);

    // =========================================================================
    // Bidirectional Rotating Slide Rule Bezel Interaction (Drag + Double-Tap Reset)
    // =========================================================================
    let bezelAngle = 0;
    let bezelDragging = false;
    let bezelDragMoved = false;
    let bezelLastPointerAngle = 0;
    let bezelTickAccum = 0;
    let bezelSnapRaf = null;
    let lastBezelTapMs = 0;

    function setBezelAngle(deg) {
      bezelAngle = ((deg % 360) + 360) % 360;
      parts.slideRuleRingG.setAttribute('transform', 'rotate(' + bezelAngle.toFixed(2) + ' 150 150)');
    }

    function resetSlideRule() {
      if (bezelSnapRaf) cancelAnimationFrame(bezelSnapRaf);
      const startDeg = bezelAngle > 180 ? bezelAngle - 360 : bezelAngle;
      if (Math.abs(startDeg) < 0.15) {
        setBezelAngle(0);
        return;
      }
      const t0 = performance.now();
      const durMs = 340;
      function step(now) {
        const p = Math.min(1, Math.max(0, (now - t0) / durMs));
        const ease = 1 - Math.pow(1 - p, 3);
        setBezelAngle(startDeg * (1 - ease));
        if (p < 1) {
          bezelSnapRaf = requestAnimationFrame(step);
        } else {
          setBezelAngle(0);
          bezelSnapRaf = null;
        }
      }
      bezelSnapRaf = requestAnimationFrame(step);
    }

    function pointerAngleDeg(clientX, clientY) {
      const rect = parts.svg.getBoundingClientRect();
      if (!rect || !rect.width || !rect.height) return 0;
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
    }

    parts.bezelHitEl.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      if (bezelSnapRaf) { cancelAnimationFrame(bezelSnapRaf); bezelSnapRaf = null; }
      bezelDragging = true;
      bezelDragMoved = false;
      bezelTickAccum = 0;
      bezelLastPointerAngle = pointerAngleDeg(e.clientX, e.clientY);
      parts.bezelHitEl.style.cursor = 'grabbing';
      if (parts.bezelHitEl.setPointerCapture) {
        try { parts.bezelHitEl.setPointerCapture(e.pointerId); } catch (err) {}
      }
    });

    parts.bezelHitEl.addEventListener('pointermove', function (e) {
      if (!bezelDragging) return;
      e.preventDefault();
      e.stopPropagation();
      const cur = pointerAngleDeg(e.clientX, e.clientY);
      let delta = cur - bezelLastPointerAngle;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      bezelLastPointerAngle = cur;
      if (Math.abs(delta) > 0.05) {
        if (Math.abs(delta) > 0.4) bezelDragMoved = true;
        setBezelAngle(bezelAngle + delta);
        bezelTickAccum += delta;
        if (Math.abs(bezelTickAccum) >= 5.0) {
          bezelTickAccum = bezelTickAccum % 5.0;
          if (typeof cb.onSlideRuleTick === 'function') {
            cb.onSlideRuleTick();
          }
        }
      }
    });

    function endBezelPointer(e) {
      if (!bezelDragging) return;
      if (e) {
        e.preventDefault();
        e.stopPropagation();
        if (parts.bezelHitEl.releasePointerCapture) {
          try { parts.bezelHitEl.releasePointerCapture(e.pointerId); } catch (err) {}
        }
      }
      bezelDragging = false;
      parts.bezelHitEl.style.cursor = 'grab';
      if (!bezelDragMoved && e && e.type === 'pointerup') {
        const now = Date.now();
        if (now - lastBezelTapMs <= 340) {
          lastBezelTapMs = 0;
          resetSlideRule();
        } else {
          lastBezelTapMs = now;
        }
      }
    }
    parts.bezelHitEl.addEventListener('pointerup', endBezelPointer);
    parts.bezelHitEl.addEventListener('pointercancel', endBezelPointer);
    parts.bezelHitEl.addEventListener('dblclick', function (e) {
      e.preventDefault();
      e.stopPropagation();
      resetSlideRule();
    });

    // =========================================================================
    // 3 o'clock Crown Interaction (0단 잠금 · 1단 ±1분 · 2단 ±5분)
    // =========================================================================
    let crownPosition = 0;
    let crownVisualShift = 0;
    let pointerDragging = false;
    let touchDragging = false;
    let downClientX = 0, downClientY = 0;
    let lastClientX = 0, lastClientY = 0;
    let dragAccum = 0;
    let gestureStepsEmitted = 0;
    let lockedHintEmitted = false;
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

      const ariaText = crownPosition === 2
        ? '3시 용두 2단 인출됨 (±5분 설정) — 휠·드래그로 ±5분 조절, 클릭 시 0단 잠금 복귀'
        : (crownPosition === 1
          ? '3시 용두 1단 인출됨 (±1분 설정) — 휠·드래그로 ±1분 조절, 한 번 더 클릭 시 2단(±5분)'
          : '3시 용두 (0단 잠금) — 1회 클릭 1단(±1분), 2회 클릭 2단(±5분)');
      crownOverlayEl.setAttribute('aria-label', ariaText);

      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(crownPosition === 2 ? [10, 14, 10] : (crownPosition === 1 ? [10, 16, 6] : 10));
        } catch (err) {}
      }
      if (!silent && typeof cb.onCrownPullChange === 'function') {
        cb.onCrownPullChange(crownPosition);
      }
    }

    function setCrownPulled(pulled, silent) {
      if (typeof pulled === 'number') setCrownPosition(pulled, silent);
      else setCrownPosition(pulled ? 1 : 0, silent);
    }

    function cycleCrownPosition() {
      setCrownPosition((crownPosition + 1) % 3, false);
    }

    function notifyLockedAttempt() {
      if (typeof cb.onCrownLockedAttempt === 'function') {
        cb.onCrownLockedAttempt();
      }
    }

    function animateCrown(delta) {
      crownVisualShift = ((crownVisualShift + delta) % 4 + 4) % 4;
      parts.crownKnurlsEl.setAttribute('transform', 'translate(0, ' + ((crownVisualShift - 1.5) * 0.65).toFixed(2) + ')');
      parts.crownEl.classList.add('is-turning');
      if (turnTimerId) clearTimeout(turnTimerId);
      turnTimerId = setTimeout(function () {
        parts.crownEl.classList.remove('is-turning');
      }, 150);
    }

    function emitCrownStep(dir) {
      if (crownPosition === 0) {
        notifyLockedAttempt();
        return;
      }
      const stepMinutes = crownPosition === 2 ? 5 : 1;
      animateCrown(dir > 0 ? 1 : -1);
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try { navigator.vibrate(6); } catch (err) {}
      }
      if (typeof cb.onCrownStep === 'function') {
        cb.onCrownStep(dir * stepMinutes, crownPosition);
      }
    }

    function applyCrownDelta(dx, dy, baseThresholdPx) {
      dragAccum += -dy;
      if (crownPosition === 0) {
        if (!lockedHintEmitted && Math.abs(dragAccum) >= 14) {
          lockedHintEmitted = true;
          notifyLockedAttempt();
        }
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
        e.preventDefault();
        e.stopPropagation();
        if (crownPosition === 0) {
          notifyLockedAttempt();
          return;
        }
        emitCrownStep(e.deltaY < 0 ? 1 : -1);
      }, { passive: false });

      targetEl.addEventListener('touchstart', function (e) {
        if (!e.touches || e.touches.length === 0) return;
        e.preventDefault();
        e.stopPropagation();
        touchDragging = true;
        downClientX = e.touches[0].clientX;
        downClientY = e.touches[0].clientY;
        lastClientX = downClientX;
        lastClientY = downClientY;
        dragAccum = 0;
        gestureStepsEmitted = 0;
        lockedHintEmitted = false;
        parts.crownEl.classList.add('is-dragging');
        crownOverlayEl.classList.add('is-dragging');
      }, { passive: false });

      targetEl.addEventListener('touchmove', function (e) {
        if (!touchDragging || !e.touches || e.touches.length === 0) return;
        e.preventDefault();
        e.stopPropagation();
        const cx = e.touches[0].clientX;
        const cy = e.touches[0].clientY;
        const dx = cx - lastClientX;
        const dy = cy - lastClientY;
        lastClientX = cx;
        lastClientY = cy;
        applyCrownDelta(dx, dy, 9);
      }, { passive: false });

      function endTouch(e) {
        if (!touchDragging) return;
        if (e && e.cancelable) e.preventDefault();
        const travel = Math.hypot(lastClientX - downClientX, lastClientY - downClientY);
        const wasTap = e && e.type === 'touchend' && gestureStepsEmitted === 0 && !lockedHintEmitted && travel < 8;
        touchDragging = false;
        parts.crownEl.classList.remove('is-dragging');
        crownOverlayEl.classList.remove('is-dragging');
        if (wasTap) cycleCrownPosition();
      }
      targetEl.addEventListener('touchend', endTouch, { passive: false });
      targetEl.addEventListener('touchcancel', endTouch, { passive: false });

      targetEl.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'touch') return;
        e.preventDefault();
        e.stopPropagation();
        pointerDragging = true;
        downClientX = e.clientX;
        downClientY = e.clientY;
        lastClientX = downClientX;
        lastClientY = downClientY;
        dragAccum = 0;
        gestureStepsEmitted = 0;
        lockedHintEmitted = false;
        parts.crownEl.classList.add('is-dragging');
        crownOverlayEl.classList.add('is-dragging');
        if (targetEl.setPointerCapture) {
          try { targetEl.setPointerCapture(e.pointerId); } catch (err) {}
        }
      });

      targetEl.addEventListener('pointermove', function (e) {
        if (!pointerDragging || e.pointerType === 'touch') return;
        e.preventDefault();
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        lastClientX = e.clientX;
        lastClientY = e.clientY;
        applyCrownDelta(dx, dy, 10);
      });

      function endPointer(e) {
        if (!pointerDragging) return;
        const travel = Math.hypot(lastClientX - downClientX, lastClientY - downClientY);
        const wasClick = e && e.type === 'pointerup' && gestureStepsEmitted === 0 && !lockedHintEmitted && travel < 6;
        pointerDragging = false;
        parts.crownEl.classList.remove('is-dragging');
        crownOverlayEl.classList.remove('is-dragging');
        if (e && targetEl.releasePointerCapture) {
          try { targetEl.releasePointerCapture(e.pointerId); } catch (err) {}
        }
        if (wasClick) cycleCrownPosition();
      }
      targetEl.addEventListener('pointerup', endPointer);
      targetEl.addEventListener('pointercancel', endPointer);

      targetEl.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
          e.preventDefault();
          emitCrownStep(1);
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
          e.preventDefault();
          emitCrownStep(-1);
        } else if (e.key === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          e.stopPropagation();
          cycleCrownPosition();
        }
      });
    }

    bindCrownTarget(crownOverlayEl);
    bindCrownTarget(parts.crownEl);

    // =========================================================================
    // Dial Click / Double Click
    // =========================================================================
    let lastDialClickMs = 0;
    let dialSingleClickTimer = null;
    parts.dialClickableEl.addEventListener('click', function () {
      const now = Date.now();
      if (now - lastDialClickMs <= 300) {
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
      }, 270);
    });

    // =========================================================================
    // Visual Alarm & Render Loop
    // =========================================================================
    let alarmTimerId = null;
    let lastDateDay = new Date().getDate();

    function triggerVisualAlarm() {
      parts.visualRingEl.classList.remove('is-pulsing');
      void parts.visualRingEl.getBoundingClientRect();
      parts.visualRingEl.classList.add('is-pulsing');
      if (alarmTimerId) clearTimeout(alarmTimerId);
      alarmTimerId = setTimeout(function () {
        parts.visualRingEl.classList.remove('is-pulsing');
      }, 4200);
    }

    function render(snapshot) {
      if (!snapshot) return;
      const tHours = Number(snapshot.tHours) || 0;
      const rawHours = typeof snapshot.rawHours === 'number' ? snapshot.rawHours : tHours;
      const secSweep = Number(snapshot.secondsSweep) || 0;

      // Central faceted rhodium hour & minute hands
      const hrDeg = ((tHours % 12) + 12) % 12 * 30;
      const minDeg = ((tHours - Math.floor(tHours)) * 360 + 360) % 360;
      parts.hourHandEl.setAttribute('transform', 'rotate(' + hrDeg.toFixed(2) + ' 150 150)');
      parts.minHandEl.setAttribute('transform', 'rotate(' + minDeg.toFixed(2) + ' 150 150)');

      // 9h Small Seconds Subdial (continuous sweep)
      const ssDeg = ((secSweep * 6) % 360 + 360) % 360;
      parts.ssHandEl.setAttribute('transform', 'rotate(' + ssDeg.toFixed(2) + ' ' + SS_X + ' ' + SS_Y + ')');

      // 3h 30-Minute Totalizer & 6h 12-Hour Totalizer
      const isClock = snapshot.mode === 'clock';
      const totalMins = isClock ? (((tHours - Math.floor(tHours)) * 60 + 60) % 60) : Math.max(0, rawHours * 60);
      const min30Deg = ((totalMins % 30) / 30) * 360;
      const hr12Val = isClock ? (((tHours % 12) + 12) % 12) : Math.max(0, rawHours % 12);
      const hr12Deg = (hr12Val / 12) * 360;
      parts.min30HandEl.setAttribute('transform', 'rotate(' + min30Deg.toFixed(2) + ' ' + MIN30_X + ' ' + MIN30_Y + ')');
      parts.hr12HandEl.setAttribute('transform', 'rotate(' + hr12Deg.toFixed(2) + ' ' + HR12_X + ' ' + HR12_Y + ')');

      // Central Crimson-Red Chronograph Seconds Hand:
      // - In Desk Clock mode (not demo): parked upright at 12:00 (0°) like a real chronograph at rest
      // - In Timer / Pomodoro / Stopwatch / Demo: 4Hz (8 beats/sec) mechanical chronograph sweep!
      let chronoDeg = 0;
      if (!isClock || snapshot.isDemo) {
        const beatSec = Math.round(secSweep * 8) / 8;
        chronoDeg = ((beatSec * 6) % 360 + 360) % 360;
      }
      parts.chronoSecHandEl.setAttribute('transform', 'rotate(' + chronoDeg.toFixed(2) + ' 150 150)');

      // Live day-of-month refresh in integrated 6h upright date window
      const curDay = new Date().getDate();
      if (curDay !== lastDateDay) {
        lastDateDay = curDay;
        parts.dateTextEl.textContent = String(curDay);
      }

      parts.svg.classList.toggle('is-break-phase', snapshot.phase === 'break');
      parts.svg.classList.toggle('is-warning-phase', Boolean(snapshot.isWarning));
      parts.svg.classList.toggle('is-running', Boolean(snapshot.running));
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
      setFinish: setFinish,
      resetSlideRule: resetSlideRule
    };
  }

  global.DeltaWatchEngine = {
    mount: mount
  };
})(typeof window !== 'undefined' ? window : globalThis);
