/**
 * CASPER™ V2 — NO.5 ELLIPSE Pure SVG Forensic Engine (satellite-engine.js)
 * Photo- & Video-Matched Forensic Tribute to Ōtsuka Lōtec No. 5 Kai (大塚ローテック 5号 改) — v7.0.0:
 *   - Per-mount unique SVG <defs> & DOM ID isolation (`no5_<seq>_`) guaranteeing zero
 *     collisions across main dial, Workbench 10-slot live tray (`wbLiveSvg`) & expanded modal
 *   - Lugless 316L utilitarian stainless steel case (`r=139.0`) with coarse vertical
 *     straight-grain brushing, two-tone mirror-chamfer + vertical-satin stepped bezel, and
 *     4.6mm high-profile box sapphire double optical rim refraction (10h–2h & 4h–7h bright arcs)
 *   - 4:15 (+39°) thick-tube large flared 3D pyramidal diamond-knurled pinion crown
 *     (0단 잠금 · 1단 ±1분 · 2단 ±5분) with prominent serrated rim teeth & bevel end-cap
 *   - Luminous frosted bead-blasted silver-grey mainplate with deep carved architectural
 *     gunmetal abyss bays:
 *       * 9:00–10:15 bay: far-left warm gold-brass gear beneath sharp silver steel spur gear
 *       * 1:15–2:30 bay: warm gold-brass spoked wheel + vivid violet-magenta ruby jewel
 *       * 6:30 bay: vivid violet-magenta ruby jewel + auxiliary brass wheel
 *       * 10:00 & 7:45 sculpted steel retaining bridge tabs with deep countersunk slotted screws
 *       * 8:15 1.5mm world's smallest 7-ball micro bearing roller on stepped steel lug
 *   - 3 chunky squared-off CNC 4-lobe satellite hour discs (1..12) with deep circular U-notches,
 *     floating multi-layer pure-vector shadows & crisp bold Katayama vector numerals
 *   - 3 razor-straight exposed aerial spring-steel tension wires (`triWireEl`) spanning cleanly
 *     across 10h, 1h & 6h open spaces above the discs with floating cast shadow + gleaming core
 *   - 3-tier stepped CNC 3-Arm Y-Bridge: faceted shield terrace with 6 countersunk flank screws,
 *     per-arm linear hairline brushed Y-spine with bright 45° mirror anglage, long straight
 *     milled central channel (raised parallel rails + concave glossy trough), concentric lathe
 *     tip bearing caps, gleaming radial-sunburst center hub cap & 3 root screws
 *   - Elevated right 120° satin-brushed minute plate (`r=89.5..113.2`) with Katayama vector
 *     00..60 numerals, luminous frosted inner arc carrying the vivid crimson (#B81D26) curved
 *     motion arrow, deep-well 5:45 dramatic sunburst small-seconds with crimson ▼ pointer,
 *     and perimeter engravings (`CASPER` / `NO.5 ELLIPSE`)
 *   - ZERO SVG <filter> elements (100% pure layered vectors for Retina sharpness & mobile 60fps)
 */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const XLINK_NS = 'http://www.w3.org/1999/xlink';
  const ORBIT_R = 46.6;
  const ARC_R = 89.2;
  const HOUR_ARC_R = 96.5;
  const DISC_NUMS = [
    [12, 3, 6, 9],
    [1, 4, 7, 10],
    [2, 5, 8, 11]
  ];

  const TECH_FONT = "'Eurostile', 'DIN Alternate', 'Bahnschrift', 'Pretendard', -apple-system, sans-serif";

  // Monotonic per-mount counter guaranteeing 100% SVG <defs> & DOM ID isolation
  let instanceSeq = 0;

  // Authentic Katayama square-rounded technical vector numerals (box: [-4.4..4.4] x [-6.9..6.9])
  const DIGIT_PATHS = {
    '0': 'M -3.9,-4.9 Q -3.9,-6.9 -1.9,-6.9 L 1.9,-6.9 Q 3.9,-6.9 3.9,-4.9 L 3.9,4.9 Q 3.9,6.9 1.9,6.9 L -1.9,6.9 Q -3.9,6.9 -3.9,4.9 Z',
    '1': 'M -2.3,-4.5 L 0.6,-6.9 L 0.6,6.9',
    '2': 'M -4.1,-4.1 Q -4.1,-6.9 -1.4,-6.9 L 1.6,-6.9 Q 4.1,-6.9 4.1,-4.4 L 4.1,-1.8 Q 4.1,0.1 1.7,0.5 L -2.1,1.2 Q -4.1,1.7 -4.1,3.9 L -4.1,6.9 L 4.4,6.9',
    '3': 'M -4.1,-6.9 L 1.9,-6.9 Q 4.1,-6.9 4.1,-4.7 L 4.1,-2.2 Q 4.1,-0.2 1.8,-0.2 L -1.2,-0.2 M 1.8,-0.2 Q 4.3,-0.2 4.3,2.2 L 4.3,4.7 Q 4.3,6.9 1.9,6.9 L -4.1,6.9',
    '4': 'M 2.2,6.9 L 2.2,-6.9 L -4.3,2.1 L 4.6,2.1',
    '5': 'M 4.1,-6.9 L -3.7,-6.9 L -3.9,-0.8 L 1.7,-0.8 Q 4.2,-0.8 4.2,1.6 L 4.2,4.7 Q 4.2,6.9 1.9,6.9 L -4.1,6.9',
    '6': 'M 3.9,-5.2 Q 3.9,-6.9 1.9,-6.9 L -1.9,-6.9 Q -4.1,-6.9 -4.1,-4.5 L -4.1,4.7 Q -4.1,6.9 -1.9,6.9 L 1.9,6.9 Q 4.1,6.9 4.1,4.7 L 4.1,1.6 Q 4.1,-0.7 1.9,-0.7 L -4.1,-0.7',
    '7': 'M -4.3,-5.0 L -4.3,-6.9 L 4.3,-6.9 L 4.3,-4.9 L -1.2,6.9',
    '8': 'M -1.8,-6.9 L 1.8,-6.9 Q 3.9,-6.9 3.9,-4.7 L 3.9,-2.1 Q 3.9,-0.2 1.8,-0.2 L -1.8,-0.2 Q -3.9,-0.2 -3.9,-2.1 L -3.9,-4.7 Q -3.9,-6.9 -1.8,-6.9 Z M -2.0,-0.2 L 2.0,-0.2 Q 4.2,-0.2 4.2,2.1 L 4.2,4.7 Q 4.2,6.9 2.0,6.9 L -2.0,6.9 Q -4.2,6.9 -4.2,4.7 L -4.2,2.1 Q -4.2,-0.2 -2.0,-0.2 Z',
    '9': 'M -3.9,5.2 Q -3.9,6.9 -1.9,6.9 L 1.9,6.9 Q 4.1,6.9 4.1,4.5 L 4.1,-4.7 Q 4.1,-6.9 1.9,-6.9 L -1.9,-6.9 Q -4.1,-6.9 -4.1,-4.7 L -4.1,-1.6 Q -4.1,0.7 -1.9,0.7 L 4.1,0.7'
  };

  function createSvgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      const keys = Object.keys(attrs);
      for (let i = 0; i < keys.length; i++) {
        node.setAttribute(keys[i], String(attrs[keys[i]]));
      }
    }
    return node;
  }

  function polar(cx, cy, r, deg) {
    const rad = (deg * Math.PI) / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  }

  function arcSectorPath(cx, cy, rIn, rOut, startDeg, endDeg) {
    const p1 = polar(cx, cy, rIn, startDeg);
    const p2 = polar(cx, cy, rIn, endDeg);
    const p3 = polar(cx, cy, rOut, endDeg);
    const p4 = polar(cx, cy, rOut, startDeg);
    const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
    return [
      'M', p1[0].toFixed(2), p1[1].toFixed(2),
      'A', rIn, rIn, 0, largeArc, 1, p2[0].toFixed(2), p2[1].toFixed(2),
      'L', p3[0].toFixed(2), p3[1].toFixed(2),
      'A', rOut, rOut, 0, largeArc, 0, p4[0].toFixed(2), p4[1].toFixed(2),
      'Z'
    ].join(' ');
  }

  function arcLinePath(cx, cy, r, startDeg, endDeg, sweep) {
    const p1 = polar(cx, cy, r, startDeg);
    const p2 = polar(cx, cy, r, endDeg);
    const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
    return [
      'M', p1[0].toFixed(2), p1[1].toFixed(2),
      'A', r, r, 0, largeArc, sweep ? 1 : 0, p2[0].toFixed(2), p2[1].toFixed(2)
    ].join(' ');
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

  function describeMinuteArc(radius, startMin, endMin) {
    const clampedStart = Math.max(0, Math.min(60, startMin));
    const clampedEnd = Math.max(0, Math.min(60, endMin));
    if (clampedEnd - clampedStart < 0.08) return '';
    return arcLinePath(150, 150, radius, -60 + clampedStart * 2, -60 + clampedEnd * 2, true);
  }

  // Opposite-side (Left 120°) Hour Gauge Arc: climbs clockwise upward from +120° (7h = 0h) to +240° (11h = 12h)
  function describeHourArc(radius, startHours, endHours) {
    const clampedStart = Math.max(0, Math.min(12, startHours));
    const clampedEnd = Math.max(0, Math.min(12, endHours));
    if (clampedEnd - clampedStart < 0.02) return '';
    return arcLinePath(150, 150, radius, 120 + clampedStart * 10, 120 + clampedEnd * 10, true);
  }

  function createGearPath(cx, cy, teeth, rOuter, rInner) {
    const parts = [];
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.18;
      const a2 = a0 + step * 0.46;
      const a3 = a0 + step * 0.64;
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

  /**
   * Builds the authentic squared-off 4-lobe CNC Maltese satellite wheel matching
   * the macro photo: broad rectangular-arc pads with crisp corner shoulders and
   * deep circular U-shaped indexing notches for the 8h 1.5mm ball-bearing roller.
   * Pure 160-vertex smooth polygon (ZERO SVG `A` arcs / `Q` conics inside rotating paths!).
   */
  function buildBluntSatelliteWheelPath(rOuter, rShoulder, rNotch) {
    const steps = 160;
    const pts = [];
    for (let i = 0; i < steps; i++) {
      const deg = (i * 360) / steps;
      const mod90 = ((deg % 90) + 90) % 90;
      const u = mod90 <= 45 ? mod90 : 90 - mod90; // 0° at lobe center -> 45° at notch bottom
      let r;
      if (u <= 18.0) {
        // Broad flat-topped squared CNC pad with subtle corner flare
        const t = u / 18.0;
        r = rOuter + 0.72 * (t * t) * (1 - 0.32 * t);
      } else if (u <= 25.5) {
        // Sharp chamfered lobe corner step down
        const t = (u - 18.0) / 7.5;
        const s = 0.5 - 0.5 * Math.cos(t * Math.PI);
        r = (rOuter + 0.49) + (rShoulder - (rOuter + 0.49)) * s;
      } else if (u <= 34.5) {
        // Steep concave flank leading into circular roller bay
        const t = (u - 25.5) / 9.0;
        const s = 0.5 - 0.5 * Math.cos(t * Math.PI);
        r = rShoulder + ((rNotch + 3.6) - rShoulder) * s;
      } else {
        // Semicircular U-notch cradling the 1.5mm ball bearing at 45°
        const t = (u - 34.5) / 10.5;
        const s = Math.sin(t * Math.PI * 0.5);
        r = (rNotch + 3.6) - 3.6 * s;
      }
      const p = polar(0, 0, r, deg);
      pts.push((i === 0 ? 'M ' : 'L ') + p[0].toFixed(2) + ',' + p[1].toFixed(2));
    }
    pts.push('Z');
    return pts.join(' ');
  }

  /**
   * Builds Tier 1: crisply faceted CNC shield-terrace carrier plate matching the
   * wide beveled hexagonal shield wings seen in the Ōtsuka Lōtec No. 5 Kai macro photo.
   */
  function buildBluntYBridgeTerracePath(cx, cy) {
    const armAngles = [-90, 30, 150];
    const segs = [];
    for (let i = 0; i < 3; i++) {
      const a = (armAngles[i] * Math.PI) / 180;
      const ux = Math.cos(a), uy = Math.sin(a);
      const vx = -uy, vy = ux;

      const p0 = [cx + 21.6 * ux - 23.8 * vx, cy + 21.6 * uy - 23.8 * vy];
      const p1 = [cx + 43.2 * ux - 26.2 * vx, cy + 43.2 * uy - 26.2 * vy];
      const p2 = [cx + 56.2 * ux - 19.6 * vx, cy + 56.2 * uy - 19.6 * vy];
      const p3 = [cx + 62.6 * ux - 10.6 * vx, cy + 62.6 * uy - 10.6 * vy];
      const p4 = [cx + 62.6 * ux + 10.6 * vx, cy + 62.6 * uy + 10.6 * vy];
      const p5 = [cx + 56.2 * ux + 19.6 * vx, cy + 56.2 * uy + 19.6 * vy];
      const p6 = [cx + 43.2 * ux + 26.2 * vx, cy + 43.2 * uy + 26.2 * vy];
      const p7 = [cx + 21.6 * ux + 23.8 * vx, cy + 21.6 * uy + 23.8 * vy];

      const na = (armAngles[(i + 1) % 3] * Math.PI) / 180;
      const nux = Math.cos(na), nuy = Math.sin(na);
      const nvx = -nuy, nvy = nux;
      const np0 = [cx + 21.6 * nux - 23.8 * nvx, cy + 21.6 * nuy - 23.8 * nvy];
      const ma = ((armAngles[i] + 60) * Math.PI) / 180;
      const q = [cx + 19.4 * Math.cos(ma), cy + 19.4 * Math.sin(ma)];

      if (i === 0) segs.push('M ' + p0[0].toFixed(2) + ',' + p0[1].toFixed(2));
      segs.push('L ' + p1[0].toFixed(2) + ',' + p1[1].toFixed(2));
      segs.push('L ' + p2[0].toFixed(2) + ',' + p2[1].toFixed(2));
      segs.push('L ' + p3[0].toFixed(2) + ',' + p3[1].toFixed(2));
      segs.push('L ' + p4[0].toFixed(2) + ',' + p4[1].toFixed(2));
      segs.push('L ' + p5[0].toFixed(2) + ',' + p5[1].toFixed(2));
      segs.push('L ' + p6[0].toFixed(2) + ',' + p6[1].toFixed(2));
      segs.push('L ' + p7[0].toFixed(2) + ',' + p7[1].toFixed(2));
      segs.push('Q ' + q[0].toFixed(2) + ',' + q[1].toFixed(2) + ' ' + np0[0].toFixed(2) + ',' + np0[1].toFixed(2));
    }
    segs.push('Z');
    return segs.join(' ');
  }

  /**
   * Builds Tier 2: crisp straight-sided CNC raised 3-Arm Y-Bridge spine with
   * flattened machined outer crowns matching the macro photograph.
   */
  function buildBluntYBridgeSpinePath(cx, cy, tipR, halfW, shoulderR, crotchR) {
    const armAngles = [-90, 30, 150];
    const segs = [];
    for (let i = 0; i < 3; i++) {
      const a = (armAngles[i] * Math.PI) / 180;
      const ux = Math.cos(a), uy = Math.sin(a);
      const vx = -uy, vy = ux;

      const lx0 = cx + shoulderR * ux - halfW * vx;
      const ly0 = cy + shoulderR * uy - halfW * vy;
      const lx1 = cx + (tipR + 5.8) * ux - halfW * vx;
      const ly1 = cy + (tipR + 5.8) * uy - halfW * vy;
      const lt = cx + (tipR + 11.4) * ux - (halfW * 0.58) * vx;
      const lty = cy + (tipR + 11.4) * uy - (halfW * 0.58) * vy;
      const rt = cx + (tipR + 11.4) * ux + (halfW * 0.58) * vx;
      const rty = cy + (tipR + 11.4) * uy + (halfW * 0.58) * vy;
      const rx1 = cx + (tipR + 5.8) * ux + halfW * vx;
      const ry1 = cy + (tipR + 5.8) * uy + halfW * vy;
      const rx0 = cx + shoulderR * ux + halfW * vx;
      const ry0 = cy + shoulderR * uy + halfW * vy;

      const nextA = (armAngles[(i + 1) % 3] * Math.PI) / 180;
      const nux = Math.cos(nextA), nuy = Math.sin(nextA);
      const nvx = -nuy, nvy = nux;
      const nlx0 = cx + shoulderR * nux - halfW * nvx;
      const nly0 = cy + shoulderR * nuy - halfW * nvy;

      const midA = ((armAngles[i] + 60) * Math.PI) / 180;
      const qx = cx + crotchR * Math.cos(midA);
      const qy = cy + crotchR * Math.sin(midA);

      if (i === 0) segs.push('M ' + lx0.toFixed(2) + ',' + ly0.toFixed(2));
      segs.push('L ' + lx1.toFixed(2) + ',' + ly1.toFixed(2));
      segs.push('Q ' + (cx + (tipR + 10.6) * ux - halfW * vx).toFixed(2) + ',' + (cy + (tipR + 10.6) * uy - halfW * vy).toFixed(2) + ' ' + lt.toFixed(2) + ',' + lty.toFixed(2));
      segs.push('Q ' + (cx + (tipR + 12.6) * ux).toFixed(2) + ',' + (cy + (tipR + 12.6) * uy).toFixed(2) + ' ' + rt.toFixed(2) + ',' + rty.toFixed(2));
      segs.push('Q ' + (cx + (tipR + 10.6) * ux + halfW * vx).toFixed(2) + ',' + (cy + (tipR + 10.6) * uy + halfW * vy).toFixed(2) + ' ' + rx1.toFixed(2) + ',' + ry1.toFixed(2));
      segs.push('L ' + rx0.toFixed(2) + ',' + ry0.toFixed(2));
      segs.push('Q ' + qx.toFixed(2) + ',' + qy.toFixed(2) + ' ' + nlx0.toFixed(2) + ',' + nly0.toFixed(2));
    }
    segs.push('Z');
    return segs.join(' ');
  }

  function pieWedgePath(cx, cy, r, a1, a2) {
    const p1 = polar(cx, cy, r, a1);
    const p2 = polar(cx, cy, r, a2);
    return 'M ' + cx + ',' + cy + ' L ' + p1[0].toFixed(2) + ',' + p1[1].toFixed(2) +
      ' A ' + r.toFixed(2) + ',' + r.toFixed(2) + ' 0 0,1 ' + p2[0].toFixed(2) + ',' + p2[1].toFixed(2) + ' Z';
  }

  function appendVectorHourNumeral(parent, num, cx, cy, deg) {
    const str = String(num);
    const g = createSvgEl('g', {
      transform: 'translate(' + cx.toFixed(2) + ', ' + cy.toFixed(2) + ') rotate(' + deg + ')'
    });
    if (str.length === 1) {
      g.appendChild(createSvgEl('path', {
        d: DIGIT_PATHS[str],
        fill: 'none',
        stroke: 'rgba(255,255,255,0.45)',
        'stroke-width': '2.18',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        transform: 'translate(0.30, 0.30) scale(1.44)'
      }));
      g.appendChild(createSvgEl('path', {
        d: DIGIT_PATHS[str],
        fill: 'none',
        stroke: '#10141A',
        'stroke-width': '1.92',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        transform: 'scale(1.44)',
        class: 'sat-numeral-stroke'
      }));
    } else {
      const offsets = str === '11' ? [-3.9, 3.6] : [-4.8, 3.9];
      for (let i = 0; i < 2; i++) {
        g.appendChild(createSvgEl('path', {
          d: DIGIT_PATHS[str[i]],
          fill: 'none',
          stroke: 'rgba(255,255,255,0.40)',
          'stroke-width': '2.14',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          transform: 'translate(' + (offsets[i] + 0.28).toFixed(2) + ', 0.28) scale(1.08, 1.38)'
        }));
        g.appendChild(createSvgEl('path', {
          d: DIGIT_PATHS[str[i]],
          fill: 'none',
          stroke: '#10141A',
          'stroke-width': '1.90',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          transform: 'translate(' + offsets[i] + ', 0) scale(1.08, 1.38)',
          class: 'sat-numeral-stroke'
        }));
      }
    }
    parent.appendChild(g);
  }

  /**
   * Renders authentic Katayama square-rounded technical vector numerals on the right
   * 120° minute scale plate (00, 05, 10, ..., 60) — 100% font-independent sharpness!
   */
  function appendVectorMinuteNumeral(parent, label, tx, ty, rotDeg, isTen) {
    const g = createSvgEl('g', {
      transform: 'translate(' + tx.toFixed(2) + ', ' + ty.toFixed(2) + ')' +
        (rotDeg ? ' rotate(' + rotDeg.toFixed(1) + ')' : ''),
      class: isTen ? 'min-label-quarter' : 'min-label'
    });
    const sx = isTen ? 0.62 : 0.40;
    const sy = isTen ? 0.69 : 0.45;
    const sw = isTen ? 1.88 : 1.95;
    const dx = isTen ? 3.25 : 2.15;
    const offsets = label === '11' ? [-dx * 0.85, dx * 0.85] : [-dx, dx];
    for (let i = 0; i < label.length; i++) {
      const ch = label[i];
      if (!DIGIT_PATHS[ch]) continue;
      g.appendChild(createSvgEl('path', {
        d: DIGIT_PATHS[ch],
        fill: 'none',
        stroke: '#12161D',
        'stroke-width': sw.toFixed(2),
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        transform: 'translate(' + offsets[i].toFixed(2) + ', 0) scale(' + sx + ', ' + sy + ')'
      }));
    }
    parent.appendChild(g);
  }

  function appendSlottedScrew(parent, ctx, cx, cy, r, slotAngleDeg, withCountersink) {
    const g = createSvgEl('g', { transform: 'translate(' + cx.toFixed(2) + ', ' + cy.toFixed(2) + ')' });
    if (withCountersink) {
      g.appendChild(createSvgEl('circle', {
        cx: '0', cy: '0', r: (r + 1.45).toFixed(2),
        fill: '#4B5360', stroke: 'rgba(255,255,255,0.82)', 'stroke-width': '0.58'
      }));
      g.appendChild(createSvgEl('circle', {
        cx: '0', cy: '0', r: (r + 0.68).toFixed(2),
        fill: '#606978', stroke: 'rgba(18,22,30,0.40)', 'stroke-width': '0.42'
      }));
    }
    g.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: r.toFixed(2),
      fill: ctx.ref('screwHead'),
      stroke: '#4E5663',
      'stroke-width': Math.max(0.52, r * 0.14).toFixed(2)
    }));
    g.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: (r * 0.80).toFixed(2),
      fill: 'none', stroke: 'rgba(255,255,255,0.80)', 'stroke-width': '0.48'
    }));
    const sl = r * 0.88;
    const sw = Math.max(0.68, r * 0.22);
    g.appendChild(createSvgEl('line', {
      x1: (-sl).toFixed(2), y1: (sw * 0.44).toFixed(2),
      x2: sl.toFixed(2), y2: (sw * 0.44).toFixed(2),
      stroke: 'rgba(255,255,255,0.62)',
      'stroke-width': (sw * 0.42).toFixed(2),
      'stroke-linecap': 'butt',
      transform: 'rotate(' + slotAngleDeg + ')'
    }));
    g.appendChild(createSvgEl('line', {
      x1: (-sl).toFixed(2), y1: '0', x2: sl.toFixed(2), y2: '0',
      stroke: '#252B34',
      'stroke-width': sw.toFixed(2),
      'stroke-linecap': 'butt',
      transform: 'rotate(' + slotAngleDeg + ')'
    }));
    parent.appendChild(g);
  }

  function appendPolishedCapPost(parent, ctx, cx, cy, r) {
    const g = createSvgEl('g', { transform: 'translate(' + cx.toFixed(2) + ', ' + cy.toFixed(2) + ')' });
    // Deep recessed circular shadow gap + bright counterbore chamfer
    g.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: (r + 1.3).toFixed(2),
      fill: '#464E5B', stroke: 'rgba(255,255,255,0.86)', 'stroke-width': '0.62'
    }));
    // Concentric satin lathe bearing cap
    g.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: r.toFixed(2),
      fill: ctx.ref('capPost'), stroke: '#4A525F', 'stroke-width': '0.85'
    }));
    const sr = Math.max(0.5, r - 0.45);
    // Sharp conical sunburst light & pewter shadow quadrants
    g.appendChild(createSvgEl('path', {
      d: pieWedgePath(0, 0, sr, -128, -62) + ' ' + pieWedgePath(0, 0, sr, 52, 118),
      fill: 'rgba(255,255,255,0.56)'
    }));
    g.appendChild(createSvgEl('path', {
      d: pieWedgePath(0, 0, sr, 144, 202) + ' ' + pieWedgePath(0, 0, sr, -36, 22),
      fill: 'rgba(30,36,46,0.22)'
    }));
    // Bright 45° chamfer rim
    g.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: (r * 0.84).toFixed(2),
      fill: 'none', stroke: 'rgba(255,255,255,0.90)', 'stroke-width': '0.66'
    }));
    // Fine concentric lathe turning grooves
    [0.62, 0.42, 0.22].forEach(function (frac, idx) {
      g.appendChild(createSvgEl('circle', {
        cx: '0', cy: '0', r: (r * frac).toFixed(2),
        fill: 'none',
        stroke: idx === 1 ? 'rgba(255,255,255,0.52)' : 'rgba(54,62,74,0.24)',
        'stroke-width': '0.40'
      }));
    });
    parent.appendChild(g);
  }

  function appendRubyJewel(parent, ctx, cx, cy, r) {
    const g = createSvgEl('g', { transform: 'translate(' + cx.toFixed(2) + ', ' + cy.toFixed(2) + ')' });
    // Dark recessed chaton pocket + bright steel setting bezel
    g.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: (r + 2.2).toFixed(2),
      fill: '#383F4B', stroke: 'rgba(255,255,255,0.48)', 'stroke-width': '0.45'
    }));
    g.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: (r + 1.55).toFixed(2),
      fill: ctx.ref('screwHead'), stroke: '#4A5260', 'stroke-width': '0.62'
    }));
    // Vivid violet-magenta synthetic ruby matching macro photo
    g.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: r.toFixed(2),
      fill: ctx.ref('rubyJewel'), stroke: '#520B42', 'stroke-width': '0.58'
    }));
    // Refractive bright magenta internal glow crescent
    g.appendChild(createSvgEl('path', {
      d: arcLinePath(0, 0, r * 0.66, 18, 128, true),
      fill: 'none', stroke: 'rgba(255,165,232,0.68)', 'stroke-width': (r * 0.24).toFixed(2), 'stroke-linecap': 'round'
    }));
    // Central steel pivot pin
    g.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: (r * 0.36).toFixed(2),
      fill: '#E5EAF0', stroke: '#4A103C', 'stroke-width': '0.40'
    }));
    // Crisp white specular glint
    g.appendChild(createSvgEl('circle', {
      cx: (-r * 0.44).toFixed(2), cy: (-r * 0.44).toFixed(2), r: (r * 0.25).toFixed(2),
      fill: 'rgba(255,244,254,0.96)'
    }));
    parent.appendChild(g);
  }

  /**
   * Builds the authentic Ōtsuka Lōtec 4:15 (+39°) large flared 3D pyramidal
   * diamond-knurled pinion crown emerging cleanly from a heavy cylindrical tube.
   */
  function buildDiamondKnurledCrown(ctx) {
    const CROWN_FLARE_D =
      'M 294.6,138.2 L 311.2,130.6 L 314.6,133.6 L 314.6,166.4 L 311.2,169.4 L 294.6,161.8 Z';

    const crownEl = createSvgEl('g', {
      id: ctx.id('crownControl'),
      class: 'crown-control',
      transform: 'rotate(39 150 150)'
    });

    crownEl.appendChild(createSvgEl('rect', {
      class: 'crown-hit', x: '282', y: '115', width: '48', height: '70', rx: '8', fill: 'transparent'
    }));

    // Pull-out steel winding stem (exposed when crown slides to pos 1 / pos 2)
    crownEl.appendChild(createSvgEl('rect', {
      id: ctx.id('crownStem'),
      x: '284.5', y: '145.6', width: '19.5', height: '8.8',
      fill: ctx.ref('crownNeck'), stroke: '#232830', 'stroke-width': '0.82'
    }));
    crownEl.appendChild(createSvgEl('line', {
      x1: '285.4', y1: '148.4', x2: '303.0', y2: '148.4',
      stroke: 'rgba(255,255,255,0.68)', 'stroke-width': '0.85'
    }));

    // Case-side machined crown tube collar
    crownEl.appendChild(createSvgEl('rect', {
      x: '286.6', y: '140.4', width: '3.6', height: '19.2', rx: '0.8',
      fill: ctx.ref('crownNeck'), stroke: '#2A3039', 'stroke-width': '0.75'
    }));

    const crownSlideEl = createSvgEl('g', { id: ctx.id('crownSlide'), class: 'crown-slide' });

    // Heavy cylindrical crown tube / neck
    crownSlideEl.appendChild(createSvgEl('rect', {
      x: '287.8', y: '141.6', width: '8.2', height: '16.8',
      fill: ctx.ref('crownNeck'), stroke: '#262C35', 'stroke-width': '0.85'
    }));
    crownSlideEl.appendChild(createSvgEl('line', {
      x1: '288.4', y1: '145.6', x2: '295.4', y2: '145.6',
      stroke: 'rgba(255,255,255,0.74)', 'stroke-width': '0.95'
    }));
    crownSlideEl.appendChild(createSvgEl('line', {
      x1: '294.4', y1: '141.8', x2: '294.4', y2: '158.2',
      stroke: 'rgba(14,18,26,0.58)', 'stroke-width': '0.9'
    }));

    // Prominent machined pyramidal rim teeth along flared top & bottom silhouettes
    const rimTeeth = [
      { pts: '295.4,137.8 296.8,134.8 299.1,133.7 299.8,135.8', hi: '295.6,137.5 296.9,134.9 298.8,134.0' },
      { pts: '299.5,136.0 301.0,132.8 303.4,131.6 304.1,133.8', hi: '299.7,135.7 301.1,132.9 303.1,131.9' },
      { pts: '303.8,134.0 305.4,130.7 307.9,129.4 308.7,131.7', hi: '304.0,133.7 305.5,130.8 307.6,129.7' },
      { pts: '308.3,131.9 309.8,128.9 311.7,128.4 312.5,131.6', hi: '308.5,131.6 309.9,129.1 311.4,128.7' },
      { pts: '295.4,162.2 296.8,165.2 299.1,166.3 299.8,164.2', hi: null },
      { pts: '299.5,164.0 301.0,167.2 303.4,168.4 304.1,166.2', hi: null },
      { pts: '303.8,166.0 305.4,169.3 307.9,170.6 308.7,168.3', hi: null },
      { pts: '308.3,168.1 309.8,171.1 311.7,171.6 312.5,168.4', hi: null }
    ];
    rimTeeth.forEach(function (t) {
      crownSlideEl.appendChild(createSvgEl('polygon', {
        points: t.pts, fill: ctx.ref('crownCyl'), stroke: '#2A303A', 'stroke-width': '0.72', 'stroke-linejoin': 'round'
      }));
      if (t.hi) {
        crownSlideEl.appendChild(createSvgEl('polyline', {
          points: t.hi, fill: 'none', stroke: 'rgba(255,255,255,0.74)', 'stroke-width': '0.55'
        }));
      }
    });

    // Main flared steel crown body
    crownSlideEl.appendChild(createSvgEl('path', {
      class: 'crown-body',
      d: CROWN_FLARE_D,
      fill: ctx.ref('crownCyl'),
      stroke: '#2C323C',
      'stroke-width': '1.15',
      'stroke-linejoin': 'round'
    }));

    // 3D Pyramidal Diamond-Cut Knurling Grid (crisp light upper vs jet-dark lower facets)
    const clipG = createSvgEl('g', { 'clip-path': ctx.ref('crownClip') });
    const crownKnurlsEl = createSvgEl('g', { id: ctx.id('crownKnurls') });

    const dx = 4.4;
    const dy = 4.4;
    const halfX = dx * 0.5;
    const halfY = dy * 0.5;
    for (let col = -1; col <= 5; col++) {
      for (let row = -5; row <= 6; row++) {
        const cx = 296.4 + col * dx + (row & 1 ? halfX : 0);
        const cy = 150.0 + row * halfY;
        const cylFactor = Math.max(0, Math.min(1, 1 - Math.abs(cy - 143.5) / 22));
        const hiAlpha = (0.30 + 0.56 * cylFactor).toFixed(2);
        const midAlpha = (0.14 + 0.26 * cylFactor).toFixed(2);
        const shAlpha = (0.44 + 0.34 * (1 - cylFactor)).toFixed(2);
        const deepAlpha = (0.60 + 0.28 * (1 - cylFactor)).toFixed(2);

        const top = cx.toFixed(1) + ',' + (cy - halfY).toFixed(1);
        const bot = cx.toFixed(1) + ',' + (cy + halfY).toFixed(1);
        const lft = (cx - halfX).toFixed(1) + ',' + cy.toFixed(1);
        const rgt = (cx + halfX).toFixed(1) + ',' + cy.toFixed(1);
        const apex = (cx - 0.15).toFixed(1) + ',' + (cy - 0.2).toFixed(1);

        crownKnurlsEl.appendChild(createSvgEl('polygon', {
          points: top + ' ' + apex + ' ' + lft,
          fill: 'rgba(255,255,255,' + hiAlpha + ')'
        }));
        crownKnurlsEl.appendChild(createSvgEl('polygon', {
          points: top + ' ' + rgt + ' ' + apex,
          fill: 'rgba(220,228,238,' + midAlpha + ')'
        }));
        crownKnurlsEl.appendChild(createSvgEl('polygon', {
          points: lft + ' ' + apex + ' ' + bot,
          fill: 'rgba(32,38,48,' + shAlpha + ')'
        }));
        crownKnurlsEl.appendChild(createSvgEl('polygon', {
          points: apex + ' ' + rgt + ' ' + bot,
          fill: 'rgba(12,16,24,' + deepAlpha + ')'
        }));
        crownKnurlsEl.appendChild(createSvgEl('polygon', {
          points: top + ' ' + rgt + ' ' + bot + ' ' + lft,
          fill: 'none', stroke: 'rgba(18,22,30,0.54)', 'stroke-width': '0.45'
        }));
        if (cylFactor > 0.42) {
          crownKnurlsEl.appendChild(createSvgEl('circle', {
            cx: (cx - 0.2).toFixed(1), cy: (cy - 0.25).toFixed(1), r: '0.50',
            fill: 'rgba(255,255,255,' + (0.48 + 0.46 * cylFactor).toFixed(2) + ')'
          }));
        }
      }
    }
    clipG.appendChild(crownKnurlsEl);
    crownSlideEl.appendChild(clipG);

    // Rounded-bevel outer end cap
    crownSlideEl.appendChild(createSvgEl('polygon', {
      points: '312.2,131.7 314.6,133.6 314.6,166.4 312.2,168.3',
      fill: ctx.ref('crownCyl'), opacity: '0.84', 'pointer-events': 'none'
    }));
    crownSlideEl.appendChild(createSvgEl('line', {
      x1: '312.2', y1: '131.7', x2: '312.2', y2: '168.3',
      stroke: 'rgba(255,255,255,0.84)', 'stroke-width': '0.78'
    }));
    crownSlideEl.appendChild(createSvgEl('line', {
      x1: '314.2', y1: '133.6', x2: '314.2', y2: '166.4',
      stroke: 'rgba(20,25,34,0.58)', 'stroke-width': '0.75'
    }));

    crownEl.appendChild(crownSlideEl);
    return { crownEl: crownEl, crownSlideEl: crownSlideEl, crownKnurlsEl: crownKnurlsEl, crownClipD: CROWN_FLARE_D };
  }

  function buildClockSvg() {
    const uid = 'no5_' + (++instanceSeq) + '_';
    const ctx = {
      uid: uid,
      id: function (name) { return uid + name; },
      ref: function (name) { return 'url(#' + uid + name + ')'; }
    };

    const svg = createSvgEl('svg', {
      viewBox: '-22 -22 344 344',
      width: '100%',
      height: '100%',
      preserveAspectRatio: 'xMidYMid meet',
      class: 'no5-svg is-no5kai-macro',
      role: 'img',
      'aria-label': 'NO.5 ELLIPSE — CASPER 새틀라이트 아워 시계'
    });

    const defs = createSvgEl('defs');
    const crownBuilt = buildDiamondKnurledCrown(ctx);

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

    // Crown metallic gradients
    addLinearGrad('crownNeck', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', '#232830'], ['28%', '#9AA4B0'], ['52%', '#D6DCE4'], ['76%', '#48505C'], ['100%', '#1E232B']
    ]);
    addLinearGrad('crownCyl', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', '#2A303A'], ['16%', '#CFD7E1'], ['34%', '#FFFFFF'], ['54%', '#B7C0CB'], ['80%', '#505865'], ['100%', '#20252D']
    ]);

    // 316L Utilitarian Steel Case: crisp horizontal left-to-right metallic sheen for vertical straight grain
    addLinearGrad('caseBody', { x1: '0%', y1: '46%', x2: '100%', y2: '54%' }, [
      ['0%', '#8A93A0'],
      ['10%', '#CFD6E0'],
      ['24%', '#F3F6FA'],
      ['38%', '#ADB6C2'],
      ['54%', '#E5E9F0'],
      ['70%', '#959EAB'],
      ['86%', '#D2D9E2'],
      ['100%', '#78818E']
    ]);

    // Mirror-chamfer outer bezel edge (high-contrast diagonal metallic specular)
    addLinearGrad('bezelMirror', { x1: '10%', y1: '6%', x2: '90%', y2: '94%' }, [
      ['0%', '#FFFFFF'],
      ['18%', '#B5BECB'],
      ['36%', '#FAFCFE'],
      ['56%', '#818A98'],
      ['76%', '#EAEFF5'],
      ['100%', '#67707D']
    ]);

    // Vertical satin bezel top face
    addLinearGrad('bezelSatin', { x1: '0%', y1: '48%', x2: '100%', y2: '52%' }, [
      ['0%', '#9FA8B5'],
      ['18%', '#E8ECF2'],
      ['34%', '#F9FBFC'],
      ['56%', '#BAC2CE'],
      ['78%', '#E0E5EC'],
      ['100%', '#8C95A2']
    ]);

    // 4.6mm Box-Sapphire Outer Glass Wall Dark Refraction Ring
    addLinearGrad('sapphireWallDark', { x1: '12%', y1: '8%', x2: '88%', y2: '92%' }, [
      ['0%', '#848E9D'],
      ['22%', '#444C59'],
      ['48%', '#757F8E'],
      ['74%', '#383F4B'],
      ['100%', '#6A7483']
    ]);

    // 4.6mm Box-Sapphire Inner Optical Rim Luminous Refraction Ring
    addLinearGrad('sapphireRim', { x1: '14%', y1: '6%', x2: '86%', y2: '94%' }, [
      ['0%', '#FFFFFF'],
      ['24%', '#D5DCE6'],
      ['50%', '#F7FAFD'],
      ['76%', '#A7B1BF'],
      ['100%', '#F1F5FA']
    ]);

    // Coarse Vertical Straight-Grain Brushing Pattern (316L industrial case & bezel)
    const pVertGrain = createSvgEl('pattern', {
      id: ctx.id('verticalGrain'), width: '8', height: '28', patternUnits: 'userSpaceOnUse'
    });
    [
      [0.6, 0, 28, 'rgba(255,255,255,0.34)', '0.72'],
      [1.7, 2, 26, 'rgba(20,26,36,0.23)', '0.68'],
      [2.8, 0, 22, 'rgba(255,255,255,0.24)', '0.55'],
      [3.9, 4, 28, 'rgba(20,26,36,0.19)', '0.62'],
      [5.1, 0, 28, 'rgba(255,255,255,0.30)', '0.72'],
      [6.2, 1, 25, 'rgba(18,24,34,0.24)', '0.66'],
      [7.3, 3, 27, 'rgba(255,255,255,0.22)', '0.55']
    ].forEach(function (st) {
      pVertGrain.appendChild(createSvgEl('line', {
        x1: st[0], y1: st[1], x2: st[0], y2: st[2], stroke: st[3], 'stroke-width': st[4]
      }));
    });
    defs.appendChild(pVertGrain);

    // Coarse Bead-Blasted (Sandblasted) Frosted Silver Grain Pattern
    const pBead = createSvgEl('pattern', {
      id: ctx.id('beadGrain'), width: '6', height: '6', patternUnits: 'userSpaceOnUse'
    });
    [
      [0.9, 1.0, 0.50, 'rgba(255,255,255,0.42)'],
      [2.6, 0.8, 0.42, 'rgba(34,40,50,0.13)'],
      [4.5, 1.5, 0.48, 'rgba(255,255,255,0.32)'],
      [1.4, 3.1, 0.44, 'rgba(30,36,46,0.15)'],
      [3.3, 2.9, 0.52, 'rgba(255,255,255,0.38)'],
      [5.2, 3.6, 0.42, 'rgba(32,38,48,0.12)'],
      [0.8, 4.9, 0.40, 'rgba(255,255,255,0.30)'],
      [2.8, 5.1, 0.46, 'rgba(28,34,44,0.14)'],
      [4.7, 5.3, 0.46, 'rgba(255,255,255,0.34)']
    ].forEach(function (dot) {
      pBead.appendChild(createSvgEl('circle', { cx: dot[0], cy: dot[1], r: dot[2], fill: dot[3] }));
    });
    defs.appendChild(pBead);

    // Luminous Airy Bead-Blasted Silver-Grey Mainplate (matched directly to macro photo!)
    addRadialGrad('mainplate', { cx: '46%', cy: '36%', r: '72%' }, [
      ['0%', '#EFF2F6'], ['48%', '#DDE2E9'], ['80%', '#C8CFD8'], ['100%', '#B3BCC7']
    ]);

    // Deep Gunmetal Architectural Abyss (ONLY inside carved gear bays & core cavity!)
    addRadialGrad('abyssWell', { cx: '48%', cy: '44%', r: '68%' }, [
      ['0%', '#565F6B'], ['48%', '#474F5B'], ['82%', '#3D444F'], ['100%', '#333944']
    ]);

    // Elevated Right 120° Minute Plate Luminous Brushed Steel
    addLinearGrad('plaqueSteel', { x1: '10%', y1: '4%', x2: '90%', y2: '96%' }, [
      ['0%', '#F5F7FA'], ['36%', '#E4E8EE'], ['72%', '#D2D8E0'], ['100%', '#BCC4CF']
    ]);

    // CNC Satellite Hour Disc Bright Silky Silver Metal
    addRadialGrad('paddleMetal', { cx: '34%', cy: '28%', r: '78%' }, [
      ['0%', '#FAFCFE'], ['50%', '#E7EBF1'], ['82%', '#CDD4DE'], ['100%', '#B1BAC6']
    ]);

    // Upper Y-Bridge Spine Crisp Satin Steel
    addLinearGrad('bridgeSteel', { x1: '8%', y1: '6%', x2: '92%', y2: '94%' }, [
      ['0%', '#FAFCFE'], ['30%', '#E4E9F0'], ['64%', '#C5CDD7'], ['100%', '#A2ABB8']
    ]);

    // Lower Y-Bridge Terrace Carrier Steel
    addLinearGrad('terraceSteel', { x1: '8%', y1: '8%', x2: '92%', y2: '92%' }, [
      ['0%', '#E5E9F0'], ['48%', '#C3CBD5'], ['100%', '#98A1AE']
    ]);

    // Milled Central Arm Channel Concave Trough (matching frame_34s.jpg!)
    addLinearGrad('slotRecess', { x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, [
      ['0%', '#3E4652'], ['22%', '#6D7684'], ['52%', '#E2E7EE'], ['76%', '#F5F8FC'], ['100%', '#8992A0']
    ]);

    // Slotted Steel Screw Head
    addRadialGrad('screwHead', { cx: '34%', cy: '28%', r: '72%' }, [
      ['0%', '#FFFFFF'], ['52%', '#DCE2EA'], ['100%', '#969FAC']
    ]);

    // Concentric Satin Bearing Cap / Center Hub Post
    addRadialGrad('capPost', { cx: '36%', cy: '30%', r: '70%' }, [
      ['0%', '#FFFFFF'], ['42%', '#E6EBF1'], ['80%', '#B4BDC9'], ['100%', '#7F8896']
    ]);

    // 1.5mm Ball Bearing Mirror Outer Race & Micro Steel Ball
    addLinearGrad('bearingRace', { x1: '10%', y1: '10%', x2: '90%', y2: '90%' }, [
      ['0%', '#FFFFFF'], ['32%', '#D5DCE6'], ['66%', '#7E8796'], ['100%', '#EAEFF5']
    ]);
    addRadialGrad('microBall', { cx: '30%', cy: '28%', r: '70%' }, [
      ['0%', '#FFFFFF'], ['44%', '#DAE0E9'], ['82%', '#7B8594'], ['100%', '#444C58']
    ]);

    // Sunburst Small Seconds Silver Disc
    addRadialGrad('sunburstBase', { cx: '45%', cy: '40%', r: '64%' }, [
      ['0%', '#F7F9FC'], ['56%', '#E1E6EC'], ['100%', '#C1C9D3']
    ]);

    // Exposed Steel Spur Gear & Warm Gold-Brass Gear
    addLinearGrad('steelGear', { x1: '10%', y1: '10%', x2: '90%', y2: '90%' }, [
      ['0%', '#F6F8FB'], ['38%', '#D4DBE4'], ['76%', '#A5AEBB'], ['100%', '#7D8694']
    ]);
    addLinearGrad('brass', { x1: '8%', y1: '8%', x2: '92%', y2: '92%' }, [
      ['0%', '#FCE69A'], ['38%', '#DFAC40'], ['74%', '#B98724'], ['100%', '#815A14']
    ]);

    // Vivid Violet-Magenta Synthetic Ruby Jewel (matched to macro photo!)
    addRadialGrad('rubyJewel', { cx: '34%', cy: '30%', r: '70%' }, [
      ['0%', '#F784DC'], ['36%', '#CB2DA2'], ['74%', '#8B146C'], ['100%', '#4E093C']
    ]);

    // Subtle Diagonal Box-Sapphire Glass Sheen
    addLinearGrad('glassShine', { x1: '6%', y1: '4%', x2: '94%', y2: '96%' }, [
      ['0%', 'rgba(255,255,255,0.18)'],
      ['16%', 'rgba(255,255,255,0.05)'],
      ['32%', 'rgba(255,255,255,0)'],
      ['50%', 'rgba(255,255,255,0.04)'],
      ['60%', 'rgba(255,255,255,0)'],
      ['88%', 'rgba(20,24,32,0.02)'],
      ['100%', 'rgba(20,24,32,0.08)']
    ]);

    // ZERO SVG <filter> elements in NO.5 ELLIPSE!
    const clipDial = createSvgEl('clipPath', { id: ctx.id('dialClip') });
    clipDial.appendChild(createSvgEl('circle', { cx: '150', cy: '150', r: '113.0' }));
    defs.appendChild(clipDial);

    const clipBezel = createSvgEl('clipPath', { id: ctx.id('bezelClip') });
    clipBezel.appendChild(createSvgEl('path', { d: annulusPath(150, 150, 124.2, 119.0), 'fill-rule': 'evenodd' }));
    defs.appendChild(clipBezel);

    const clipCrown = createSvgEl('clipPath', { id: ctx.id('crownClip') });
    clipCrown.appendChild(createSvgEl('path', { d: crownBuilt.crownClipD }));
    defs.appendChild(clipCrown);

    // Architectural Cutout Bay Clip Paths (carved cleanly into the bright frosted mainplate!)
    const leftBayD =
      'M 54,132 Q 52,154 60,178 Q 72,194 96,192 Q 124,186 128,150 Q 126,114 96,108 Q 68,108 54,132 Z';
    const clipLeftBay = createSvgEl('clipPath', { id: ctx.id('leftBayClip') });
    clipLeftBay.appendChild(createSvgEl('path', { d: leftBayD }));
    defs.appendChild(clipLeftBay);

    const rightBayD =
      'M 150,80 A 70,70 0 0,1 218,162 Q 204,188 164,192 L 150,150 Z';
    const clipRightBay = createSvgEl('clipPath', { id: ctx.id('rightBayClip') });
    clipRightBay.appendChild(createSvgEl('path', { d: rightBayD }));
    defs.appendChild(clipRightBay);

    const botBayD =
      'M 94,182 Q 118,164 146,172 Q 148,194 126,216 Q 106,222 92,208 Q 86,194 94,182 Z';
    const clipBotBay = createSvgEl('clipPath', { id: ctx.id('botBayClip') });
    clipBotBay.appendChild(createSvgEl('path', { d: botBayD }));
    defs.appendChild(clipBotBay);

    const yOuterD = buildBluntYBridgeSpinePath(150, 150, ORBIT_R, 13.8, 22.0, 19.0);
    const clipYSpine = createSvgEl('clipPath', { id: ctx.id('ySpineClip') });
    clipYSpine.appendChild(createSvgEl('path', { d: yOuterD }));
    defs.appendChild(clipYSpine);

    const minPlateD = arcSectorPath(150, 150, 89.5, 113.2, -62.5, 62.5);
    const clipMinPlate = createSvgEl('clipPath', { id: ctx.id('minPlateClip') });
    clipMinPlate.appendChild(createSvgEl('path', { d: minPlateD }));
    defs.appendChild(clipMinPlate);

    // Flush perimeter engraving arcs hugging the r=113 glass rim (matched to 大塚ローテック 東京 & 5号 改!)
    defs.appendChild(createSvgEl('path', { id: ctx.id('topPlaquePath'), d: arcLinePath(150, 150, 102.5, 212, 268, true) }));
    defs.appendChild(createSvgEl('path', { id: ctx.id('botPlaquePath'), d: arcLinePath(150, 150, 104.2, 138, 103, false) }));

    svg.appendChild(defs);

    const visualRingEl = createSvgEl('circle', {
      id: ctx.id('visualAlarmRing'), class: 'visual-alarm-ring',
      cx: '150', cy: '150', r: '146.5', fill: 'none', 'stroke-width': '4'
    });
    svg.appendChild(visualRingEl);

    // LAYER (1): 4:15 (+39°) Large Flared 3D Diamond-Knurled Pinion Crown
    svg.appendChild(crownBuilt.crownEl);

    const dialClickableEl = createSvgEl('g', { id: ctx.id('dialClickable'), class: 'dial-clickable' });

    // =========================================================================
    // LAYER (2): Vertical Straight-Grain 316L Steel Case (r=139.0),
    //            Two-Tone Stepped Bezel & 4.6mm Box-Sapphire Double Optical Rim
    // =========================================================================
    const caseG = createSvgEl('g', { class: 'no5-case-body' });

    // Lugless circular 316L steel main case cylinder (r=139.0 — anchorCasebackToWatch reference!)
    caseG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '139.0',
      fill: ctx.ref('caseBody'), stroke: '#58606C', 'stroke-width': '1.35'
    }));
    // Crisp coarse vertical straight-grain hairline brushing across 316L steel case
    caseG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '138.8',
      fill: ctx.ref('verticalGrain'), opacity: '0.94', 'pointer-events': 'none'
    }));
    caseG.appendChild(createSvgEl('path', {
      d: arcLinePath(150, 150, 138.1, 195, 325, true),
      fill: 'none', stroke: 'rgba(255,255,255,0.62)', 'stroke-width': '0.95', 'pointer-events': 'none'
    }));
    caseG.appendChild(createSvgEl('path', {
      d: arcLinePath(150, 150, 138.1, 20, 150, true),
      fill: 'none', stroke: 'rgba(24,30,40,0.26)', 'stroke-width': '0.95', 'pointer-events': 'none'
    }));

    // Undercut shadow rising from case shoulder to bezel
    caseG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '127.5',
      fill: 'none', stroke: 'rgba(20,25,34,0.36)', 'stroke-width': '1.8', 'pointer-events': 'none'
    }));

    // Raised Bezel: sharp mirror-polished outer chamfer (r=126.8 -> 124.2)
    caseG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '126.8',
      fill: ctx.ref('bezelMirror'), stroke: '#4E5663', 'stroke-width': '1.22', class: 'case-bezel'
    }));
    caseG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '125.5',
      fill: 'none', stroke: 'rgba(255,255,255,0.84)', 'stroke-width': '0.92', 'pointer-events': 'none'
    }));

    // Bezel top face: cool vertical-satin brushed annulus (r=124.2 -> 119.0)
    caseG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '124.2',
      fill: ctx.ref('bezelSatin'), stroke: '#666F7C', 'stroke-width': '0.70'
    }));
    caseG.appendChild(createSvgEl('rect', {
      x: '20', y: '20', width: '260', height: '260',
      fill: ctx.ref('verticalGrain'), opacity: '0.88',
      'clip-path': ctx.ref('bezelClip'), 'pointer-events': 'none'
    }));
    // Inner mirror-chamfer lip framing box sapphire
    caseG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '119.1',
      fill: 'none', stroke: 'rgba(255,255,255,0.82)', 'stroke-width': '0.88', 'pointer-events': 'none'
    }));

    // 4.6mm High-Profile Box-Sapphire Double Optical Rim Refraction (r=118.8 -> 113.0)
    // (1) Outer dark vertical glass-wall refraction band
    caseG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '118.8',
      fill: ctx.ref('sapphireWallDark'), stroke: '#3C4350', 'stroke-width': '1.05', class: 'case-rehaut'
    }));
    // (2) Inner luminous crystalline internal-reflection ring
    caseG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '116.3',
      fill: ctx.ref('sapphireRim'), stroke: 'rgba(22,28,38,0.50)', 'stroke-width': '0.78'
    }));
    // Crisp white internal glass reflection arcs: 10h–2h & 4h–7h
    caseG.appendChild(createSvgEl('path', {
      d: arcLinePath(150, 150, 115.1, 206, 334, true),
      fill: 'none', stroke: 'rgba(255,255,255,0.96)', 'stroke-width': '1.60', 'stroke-linecap': 'round', 'pointer-events': 'none'
    }));
    caseG.appendChild(createSvgEl('path', {
      d: arcLinePath(150, 150, 117.4, 218, 322, true),
      fill: 'none', stroke: 'rgba(255,255,255,0.44)', 'stroke-width': '0.75', 'stroke-linecap': 'round', 'pointer-events': 'none'
    }));
    caseG.appendChild(createSvgEl('path', {
      d: arcLinePath(150, 150, 115.0, 28, 124, true),
      fill: 'none', stroke: 'rgba(255,255,255,0.88)', 'stroke-width': '1.38', 'stroke-linecap': 'round', 'pointer-events': 'none'
    }));

    // Luminous Frosted Bead-Blasted Mainplate base opening (r=113.0)
    caseG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '113.0',
      fill: ctx.ref('mainplate'), stroke: '#4A525F', 'stroke-width': '0.92', class: 'dial-base'
    }));
    dialClickableEl.appendChild(caseG);

    const dialInner = createSvgEl('g', { 'clip-path': ctx.ref('dialClip') });

    // =========================================================================
    // LAYER (A): Luminous Bead-Blasted Mainplate + Carved Deep Gunmetal Abyss
    //            Cutout Bays + Multi-Layer Exposed Gears, Rubies & Crimson Arrow
    // =========================================================================
    const mainplateG = createSvgEl('g', { class: 'satclk-mainplate' });

    // Full-dial luminous coarse bead-blasted frosted silver texture (matches airy macro photo!)
    mainplateG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '113.0', fill: ctx.ref('beadGrain'), opacity: '0.96', 'pointer-events': 'none'
    }));
    // Subtle recessed architectural step shelf around inner r=75.5..89.5 ring
    mainplateG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '89.4',
      fill: 'none', stroke: 'rgba(62,70,82,0.22)', 'stroke-width': '0.75', 'pointer-events': 'none'
    }));

    // Central recessed core abyss cavity beneath Y-bridge carousel (r=64)
    mainplateG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '64.0',
      fill: ctx.ref('abyssWell'), stroke: '#5C6573', 'stroke-width': '0.95', class: 'skeleton-recess'
    }));

    // --- BAY 1 (9:00–10:15): Carved Deep Gunmetal Abyss revealing Far-Left Brass + Silver Spur Gear! ---
    mainplateG.appendChild(createSvgEl('path', {
      d: leftBayD, fill: ctx.ref('abyssWell'), stroke: '#525A67', 'stroke-width': '1.0'
    }));
    const leftBayInnerG = createSvgEl('g', { 'clip-path': ctx.ref('leftBayClip') });

    // Lower Warm Gold-Brass Gear peeking cleanly along far-left 9:00 rim (exact photo 고증!)
    const brassLowerG = createSvgEl('g', { transform: 'translate(89, 150)' });
    const brassLowerGearEl = createSvgEl('g', { id: ctx.id('brassLowerGear') });
    brassLowerGearEl.appendChild(createSvgEl('path', {
      d: createGearPath(0, 0, 36, 36.8, 33.4),
      fill: ctx.ref('brass'), stroke: '#7A5412', 'stroke-width': '0.68'
    }));
    brassLowerGearEl.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '29.2', fill: '#CC9834', stroke: '#7A5413', 'stroke-width': '0.62'
    }));
    for (let bsp = 0; bsp < 5; bsp++) {
      const ba = (bsp * 72 * Math.PI) / 180;
      brassLowerGearEl.appendChild(createSvgEl('circle', {
        cx: (19.0 * Math.cos(ba)).toFixed(1), cy: (19.0 * Math.sin(ba)).toFixed(1),
        r: '5.8', fill: '#3A414D', stroke: '#7A5412', 'stroke-width': '0.52'
      }));
    }
    brassLowerG.appendChild(brassLowerGearEl);
    leftBayInnerG.appendChild(brassLowerG);

    // Upper Sharp-Toothed Bright Silver Steel Spur Gear (overlapping brass gear with cast shadow!)
    const gearPrimaryG = createSvgEl('g', { transform: 'translate(96, 148)' });
    const subGearEl = createSvgEl('g', { id: ctx.id('subGear') });
    subGearEl.appendChild(createSvgEl('path', {
      d: createGearPath(0, 0, 28, 32.0, 27.8),
      fill: 'rgba(10,15,24,0.38)', transform: 'translate(-1.2, 1.6)', 'pointer-events': 'none'
    }));
    subGearEl.appendChild(createSvgEl('path', {
      d: createGearPath(0, 0, 28, 31.8, 27.6),
      fill: ctx.ref('steelGear'), stroke: '#4A525F', 'stroke-width': '0.78'
    }));
    subGearEl.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '22.8', fill: '#424A56', stroke: '#606978', 'stroke-width': '0.78'
    }));
    subGearEl.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '23.3', fill: 'none', stroke: 'rgba(255,255,255,0.68)', 'stroke-width': '0.55'
    }));
    for (let sp = 0; sp < 3; sp++) {
      subGearEl.appendChild(createSvgEl('path', {
        d: 'M -3.6,-22.8 L 3.6,-22.8 L 2.3,-7.2 L -2.3,-7.2 Z',
        fill: ctx.ref('bridgeSteel'), stroke: '#4E5663', 'stroke-width': '0.62', transform: 'rotate(' + (sp * 120 + 22) + ')'
      }));
    }
    subGearEl.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '8.2', fill: ctx.ref('bridgeSteel'), stroke: '#4D5562', 'stroke-width': '0.78'
    }));
    appendSlottedScrew(subGearEl, ctx, 0, 0, 3.3, 24, false);
    gearPrimaryG.appendChild(subGearEl);
    leftBayInnerG.appendChild(gearPrimaryG);

    // Upper-Left Intermediate Steel Pinion
    const gearSecondaryG = createSvgEl('g', { transform: 'translate(112, 114)' });
    const subGear2El = createSvgEl('g', { id: ctx.id('subGear2') });
    subGear2El.appendChild(createSvgEl('path', {
      d: createGearPath(0, 0, 18, 15.8, 13.2),
      fill: ctx.ref('steelGear'), stroke: '#4C5460', 'stroke-width': '0.70'
    }));
    subGear2El.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '9.4', fill: '#697280', stroke: '#4F5764', 'stroke-width': '0.65'
    }));
    subGear2El.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '3.8', fill: '#E8EDF3', stroke: '#4E5662', 'stroke-width': '0.60'
    }));
    gearSecondaryG.appendChild(subGear2El);
    leftBayInnerG.appendChild(gearSecondaryG);

    // Bay inner rim shadow + machined top chamfer lip
    leftBayInnerG.appendChild(createSvgEl('path', {
      d: leftBayD, fill: 'none', stroke: 'rgba(12,17,26,0.34)', 'stroke-width': '2.4', 'pointer-events': 'none'
    }));
    mainplateG.appendChild(leftBayInnerG);
    mainplateG.appendChild(createSvgEl('path', {
      d: leftBayD, fill: 'none', stroke: 'rgba(255,255,255,0.68)', 'stroke-width': '0.72', 'pointer-events': 'none'
    }));

    // --- BAY 2 (1:15–3:15): Deep Abyss Pocket revealing Warm Gold Wheel & Violet-Magenta Ruby! ---
    // Kept strictly inside r<=74.5 so the luminous frosted silver arc (r=75.5..89.5) stays wide open for the red arrow!
    mainplateG.appendChild(createSvgEl('path', {
      d: rightBayD, fill: ctx.ref('abyssWell'), stroke: '#545C69', 'stroke-width': '0.95'
    }));
    const rightBayInnerG = createSvgEl('g', { 'clip-path': ctx.ref('rightBayClip') });

    const balWrapG = createSvgEl('g', { transform: 'translate(178, 122)' });
    const balEl = createSvgEl('g', { id: ctx.id('balanceWheel') });
    balEl.appendChild(createSvgEl('path', {
      d: createGearPath(0, 0, 28, 25.8, 22.8),
      fill: ctx.ref('brass'), stroke: '#7C5614', 'stroke-width': '0.68'
    }));
    balEl.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '18.8', fill: '#D8A63E', stroke: '#7E5815', 'stroke-width': '0.68'
    }));
    for (let bs = 0; bs < 4; bs++) {
      balEl.appendChild(createSvgEl('circle', {
        cx: (12.0 * Math.cos(bs * Math.PI / 2 + 0.4)).toFixed(1),
        cy: (12.0 * Math.sin(bs * Math.PI / 2 + 0.4)).toFixed(1),
        r: '4.4', fill: '#3B424E', stroke: '#7A5413', 'stroke-width': '0.52'
      }));
    }
    balEl.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '6.2', fill: ctx.ref('brass'), stroke: '#724E11', 'stroke-width': '0.58'
    }));
    balWrapG.appendChild(balEl);
    rightBayInnerG.appendChild(balWrapG);

    // 1:45 Violet-Magenta Ruby Jewel sparkling cleanly inside the open golden gear bay (matched to photo!)
    appendRubyJewel(rightBayInnerG, ctx, 182.5, 124.0, 4.4);

    rightBayInnerG.appendChild(createSvgEl('path', {
      d: rightBayD, fill: 'none', stroke: 'rgba(12,17,26,0.34)', 'stroke-width': '2.4', 'pointer-events': 'none'
    }));
    mainplateG.appendChild(rightBayInnerG);
    mainplateG.appendChild(createSvgEl('path', {
      d: rightBayD, fill: 'none', stroke: 'rgba(255,255,255,0.72)', 'stroke-width': '0.75', 'pointer-events': 'none'
    }));

    // --- BAY 3 (6:30): Recessed Opening revealing Violet-Magenta Ruby & Auxiliary Brass Wheel! ---
    mainplateG.appendChild(createSvgEl('path', {
      d: botBayD, fill: ctx.ref('abyssWell'), stroke: '#545C69', 'stroke-width': '0.9'
    }));
    const botBayInnerG = createSvgEl('g', { 'clip-path': ctx.ref('botBayClip') });

    const aux630WrapG = createSvgEl('g', { transform: 'translate(106, 206)' });
    const aux630GearEl = createSvgEl('g', { id: ctx.id('aux630Gear') });
    aux630GearEl.appendChild(createSvgEl('path', {
      d: createGearPath(0, 0, 22, 17.5, 14.8),
      fill: ctx.ref('brass'), stroke: '#785212', 'stroke-width': '0.62'
    }));
    aux630GearEl.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '11.2', fill: '#454D59', stroke: '#7C5614', 'stroke-width': '0.55'
    }));
    aux630WrapG.appendChild(aux630GearEl);
    botBayInnerG.appendChild(aux630WrapG);

    appendRubyJewel(botBayInnerG, ctx, 136.5, 177.5, 4.2);

    botBayInnerG.appendChild(createSvgEl('path', {
      d: botBayD, fill: 'none', stroke: 'rgba(12,17,26,0.34)', 'stroke-width': '2.2', 'pointer-events': 'none'
    }));
    mainplateG.appendChild(botBayInnerG);
    mainplateG.appendChild(createSvgEl('path', {
      d: botBayD, fill: 'none', stroke: 'rgba(255,255,255,0.68)', 'stroke-width': '0.68', 'pointer-events': 'none'
    }));

    // --- Sculpted Left Steel Bridge Retaining Tabs (10:00 & 7:45) with Deep Countersunk Screws ---
    // Upper 10:00 chamfered retaining lug (matching photo's 10:00 large screw tab!)
    const upperLeftLugD = 'M 54.0,126.5 Q 52.5,112 63.0,106.5 L 78.5,110.0 Q 74.5,122.0 66.5,131.5 Z';
    mainplateG.appendChild(createSvgEl('path', {
      d: upperLeftLugD, fill: 'rgba(14,20,30,0.28)', transform: 'translate(1.2, 1.8)', 'pointer-events': 'none'
    }));
    mainplateG.appendChild(createSvgEl('path', {
      d: upperLeftLugD, fill: ctx.ref('bridgeSteel'), stroke: '#4C5461', 'stroke-width': '0.88'
    }));
    appendSlottedScrew(mainplateG, ctx, 63.5, 117.0, 4.7, -38, true);

    // Lower 7:45 chamfered retaining lug + stepped 8:15 ball-bearing arm (matching frame_28s.jpg!)
    const lowerLeftLugD = 'M 63.5,184.0 Q 67.5,176.0 78.5,178.0 L 87.5,188.0 L 82.0,208.5 Q 72.5,214.5 64.5,207.5 Q 58.5,197.0 63.5,184.0 Z';
    mainplateG.appendChild(createSvgEl('path', {
      d: lowerLeftLugD, fill: 'rgba(14,20,30,0.28)', transform: 'translate(1.2, 1.8)', 'pointer-events': 'none'
    }));
    mainplateG.appendChild(createSvgEl('path', {
      d: lowerLeftLugD, fill: ctx.ref('bridgeSteel'), stroke: '#4C5461', 'stroke-width': '0.88'
    }));
    mainplateG.appendChild(createSvgEl('path', {
      d: lowerLeftLugD, fill: 'none', stroke: 'rgba(255,255,255,0.72)', 'stroke-width': '0.58',
      transform: 'translate(74,194) scale(0.95) translate(-74,-194)', 'pointer-events': 'none'
    }));
    appendSlottedScrew(mainplateG, ctx, 72.0, 203.0, 4.4, 34, true);

    // --- Iconic Vivid Crimson-Red Curved Motion Arrow (#B81D26) on Luminous Frosted 05..25 Arc! ---
    // Positioned cleanly in the middle of the bright bead-blasted arc (r=82.8, -54°..-15°)
    // exactly as in the Ōtsuka Lōtec No. 5 Kai front macro photograph!
    const redArrowG = createSvgEl('g', { class: 'no5-red-motion-arrow' });
    redArrowG.appendChild(createSvgEl('path', {
      d: arcLinePath(150, 150, 82.8, -54.0, -16.5, true),
      fill: 'none', stroke: '#B81D26', 'stroke-width': '1.78', 'stroke-linecap': 'round'
    }));
    const ahTip = polar(150, 150, 82.8, -10.5);
    const ahL = polar(150, 150, 85.4, -18.2);
    const ahR = polar(150, 150, 80.2, -17.8);
    redArrowG.appendChild(createSvgEl('polygon', {
      points: ahTip[0].toFixed(1) + ',' + ahTip[1].toFixed(1) + ' ' +
              ahL[0].toFixed(1) + ',' + ahL[1].toFixed(1) + ' ' +
              ahR[0].toFixed(1) + ',' + ahR[1].toFixed(1),
      fill: '#B81D26'
    }));
    mainplateG.appendChild(redArrowG);

    dialInner.appendChild(mainplateG);

    // =========================================================================
    // LAYER (E): Deep-Well 5:45 Conical Sunburst Small-Seconds Subdial
    // =========================================================================
    const secOuterG = createSvgEl('g', { transform: 'translate(152, 218)' });
    secOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '40.1', fill: 'none', stroke: 'rgba(255,255,255,0.78)', 'stroke-width': '0.9'
    }));
    secOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '39.3', fill: '#525A67', stroke: '#404754', 'stroke-width': '0.92', class: 'subdial-well'
    }));

    const secDiscEl = createSvgEl('g', { id: ctx.id('secondsDisc') });
    secDiscEl.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '38.0', fill: ctx.ref('sunburstBase'), stroke: '#727B88', 'stroke-width': '0.75', class: 'sat-disc-face'
    }));

    // Subtle radial sunburst metallic sheen on rotating seconds disc
    [
      [0, 38, 'rgba(255,255,255,0.52)'],
      [48, 92, 'rgba(34,40,50,0.16)'],
      [112, 150, 'rgba(255,255,255,0.44)'],
      [174, 218, 'rgba(34,40,50,0.18)'],
      [236, 274, 'rgba(255,255,255,0.48)'],
      [298, 338, 'rgba(34,40,50,0.15)']
    ].forEach(function (w) {
      const q1 = polar(0, 0, 37.8, w[0]);
      const q2 = polar(0, 0, 37.8, w[1]);
      secDiscEl.appendChild(createSvgEl('path', {
        d: 'M 0,0 L ' + q1[0].toFixed(2) + ',' + q1[1].toFixed(2) + ' A 37.8,37.8 0 0,1 ' + q2[0].toFixed(2) + ',' + q2[1].toFixed(2) + ' Z',
        fill: w[2]
      }));
    });

    for (let s = 0; s < 60; s++) {
      const deg = s * 6 - 90;
      const rad = (deg * Math.PI) / 180;
      const major = s % 5 === 0;
      const r1 = major ? 23.8 : 27.3;
      const r2 = 31.8;
      secDiscEl.appendChild(createSvgEl('line', {
        x1: (r1 * Math.cos(rad)).toFixed(2), y1: (r1 * Math.sin(rad)).toFixed(2),
        x2: (r2 * Math.cos(rad)).toFixed(2), y2: (r2 * Math.sin(rad)).toFixed(2),
        class: s === 0 ? 'sec-tick-zero' : 'sec-tick',
        stroke: '#141921', 'stroke-width': major ? '1.12' : '0.56', 'stroke-linecap': 'butt'
      }));
      if (major) {
        const rt = 35.1;
        const tx = rt * Math.cos(rad);
        const ty = rt * Math.sin(rad);
        const txt = createSvgEl('text', {
          x: tx.toFixed(1), y: ty.toFixed(1),
          'text-anchor': 'middle', 'dominant-baseline': 'central',
          'font-family': TECH_FONT, 'font-size': '5.5', 'font-weight': '700',
          class: s === 0 ? 'sec-label-zero' : 'sec-label',
          fill: '#141921',
          transform: 'rotate(' + (s * 6 + 180) + ' ' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ')'
        });
        txt.textContent = s === 0 ? '60' : String(s).padStart(2, '0');
        secDiscEl.appendChild(txt);
      }
    }
    secOuterG.appendChild(secDiscEl);

    // Subtle deep-well rim shadow cast onto rotating seconds disc
    secOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '38.2', fill: 'none', stroke: 'rgba(14,19,28,0.26)', 'stroke-width': '1.5', 'pointer-events': 'none'
    }));

    // Large Conical Radial Sunburst Brushed Silver Central Cap (matched to frame_34s.jpg!)
    secOuterG.appendChild(createSvgEl('circle', {
      cx: '1.0', cy: '1.8', r: '19.6', fill: 'rgba(12,18,28,0.30)', 'pointer-events': 'none'
    }));
    secOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '19.0',
      fill: ctx.ref('bridgeSteel'), stroke: '#505865', 'stroke-width': '0.92', class: 'subdial-cap'
    }));
    // Dramatic high-contrast conical sunburst diagonal light & shadow wedges (2 bright + 2 dark)
    secOuterG.appendChild(createSvgEl('path', {
      d: pieWedgePath(0, 0, 18.5, -132, -64) + ' ' + pieWedgePath(0, 0, 18.5, 48, 116),
      fill: 'rgba(255,255,255,0.66)'
    }));
    secOuterG.appendChild(createSvgEl('path', {
      d: pieWedgePath(0, 0, 18.5, -112, -82) + ' ' + pieWedgePath(0, 0, 18.5, 68, 98),
      fill: 'rgba(255,255,255,0.48)'
    }));
    secOuterG.appendChild(createSvgEl('path', {
      d: pieWedgePath(0, 0, 18.5, 140, 204) + ' ' + pieWedgePath(0, 0, 18.5, -40, 24),
      fill: 'rgba(26,32,42,0.28)'
    }));
    secOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '17.9', fill: 'none', stroke: 'rgba(255,255,255,0.90)', 'stroke-width': '0.68'
    }));
    secOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '13.4', fill: 'none', stroke: 'rgba(54,62,74,0.14)', 'stroke-width': '0.42'
    }));
    // Sharp vivid crimson inverted triangle (▼) pointer nestled on 6h cap face (frame_34s.jpg!)
    secOuterG.appendChild(createSvgEl('polygon', {
      points: '-3.4,8.6 3.4,8.6 0,15.8',
      class: 'sec-pointer', fill: '#BF1F27', stroke: '#6E1117', 'stroke-width': '0.45', 'stroke-linejoin': 'round'
    }));
    // Central recessed concentric bearing/lathe pin (frame_34s.jpg!)
    secOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '4.7', fill: ctx.ref('capPost'), stroke: '#464E5B', 'stroke-width': '0.75'
    }));
    secOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '3.2', fill: '#2B313B', stroke: 'rgba(255,255,255,0.78)', 'stroke-width': '0.48'
    }));
    secOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '1.8', fill: ctx.ref('screwHead'), stroke: '#3C4350', 'stroke-width': '0.42'
    }));
    secOuterG.appendChild(createSvgEl('circle', { cx: '-0.3', cy: '-0.3', r: '0.6', fill: '#FFFFFF' }));
    dialInner.appendChild(secOuterG);

    // =========================================================================
    // LAYER (F): 3 Chunky CNC 4-Lobe Satellite Hour Discs (1..12)
    //            + 8h 1.5mm World's Smallest 7-Ball Bearing Roller
    //            + 3-Tier Stepped CNC 3-Arm Y-Bridge
    //            + 3 Razor-Straight Exposed Aerial Spring-Steel Tension Wires
    // =========================================================================
    const satAssemblyG = createSvgEl('g', { id: ctx.id('satelliteAssembly') });
    const satWheelD = buildBluntSatelliteWheelPath(43.2, 37.0, 25.0);
    const satGroups = [];

    for (let k = 0; k < 3; k++) {
      const outer = createSvgEl('g', { id: ctx.id('satDisc' + k), 'data-sat-disc': String(k) });
      const inner = createSvgEl('g');

      // 3-layer pure-vector floating elevation shadow onto bright frosted mainplate
      inner.appendChild(createSvgEl('path', {
        d: satWheelD, fill: 'none', stroke: 'rgba(12,18,28,0.10)', 'stroke-width': '7.0', 'stroke-linejoin': 'round', 'pointer-events': 'none'
      }));
      inner.appendChild(createSvgEl('path', {
        d: satWheelD, fill: 'none', stroke: 'rgba(12,18,28,0.20)', 'stroke-width': '3.8', 'stroke-linejoin': 'round', 'pointer-events': 'none'
      }));
      inner.appendChild(createSvgEl('path', {
        d: satWheelD, fill: 'none', stroke: 'rgba(12,18,28,0.32)', 'stroke-width': '1.7', 'stroke-linejoin': 'round', 'pointer-events': 'none'
      }));
      // Bright silky satin silver CNC satellite wheel face
      inner.appendChild(createSvgEl('path', {
        d: satWheelD, fill: ctx.ref('paddleMetal'), stroke: '#4E5663', 'stroke-width': '0.96', 'stroke-linejoin': 'round', class: 'sat-disc-face'
      }));
      // Crisp bright 45° CNC bevel + faint inner relief step
      inner.appendChild(createSvgEl('path', {
        d: satWheelD, fill: 'none', stroke: 'rgba(255,255,255,0.90)', 'stroke-width': '0.80',
        transform: 'scale(0.955)', class: 'sat-chamfer'
      }));
      inner.appendChild(createSvgEl('path', {
        d: satWheelD, fill: 'none', stroke: 'rgba(54,62,74,0.14)', 'stroke-width': '0.48',
        transform: 'scale(0.922)', 'pointer-events': 'none'
      }));

      for (let j = 0; j < 4; j++) {
        const num = DISC_NUMS[k][j];
        const deg = j * 90;
        const rad = (deg * Math.PI) / 180;
        const rTxt = num >= 10 ? 31.6 : 32.4;
        const tx = rTxt * Math.cos(rad);
        const ty = rTxt * Math.sin(rad);
        appendVectorHourNumeral(inner, num, tx, ty, deg);
      }

      inner.appendChild(createSvgEl('circle', {
        cx: '0', cy: '0', r: '9.2', fill: ctx.ref('plaqueSteel'), stroke: '#555D6A', 'stroke-width': '0.82'
      }));
      appendSlottedScrew(inner, ctx, 0, 0, 4.8, 28 + k * 40, false);

      outer.appendChild(inner);
      satAssemblyG.appendChild(outer);
      satGroups.push({ outer: outer, inner: inner });
    }

    // --- 8h 1.5mm World's Smallest 7-Ball Bearing Roller (mounted on 7:45 stepped steel lug!) ---
    const rollerOuterG = createSvgEl('g', { id: ctx.id('rollerBearing'), transform: 'translate(76.5, 186.2)' });
    rollerOuterG.appendChild(createSvgEl('circle', {
      cx: '0.8', cy: '1.2', r: '7.4', fill: 'rgba(10,15,24,0.34)', 'pointer-events': 'none'
    }));
    // Mirror-polished outer race
    rollerOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '6.7', fill: ctx.ref('bearingRace'), stroke: '#3A414D', 'stroke-width': '0.84'
    }));
    rollerOuterG.appendChild(createSvgEl('path', {
      d: arcLinePath(0, 0, 6.0, 210, 325, true),
      fill: 'none', stroke: 'rgba(255,255,255,0.94)', 'stroke-width': '0.78', 'stroke-linecap': 'round'
    }));
    // Dark recessed cage groove
    rollerOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '5.15', fill: '#262C36', stroke: '#4A5260', 'stroke-width': '0.45'
    }));
    // Rotating 7-ball micro polished steel ball ring + retainer cage
    const rollerBallsEl = createSvgEl('g', { id: ctx.id('rollerBalls') });
    rollerBallsEl.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '3.82', fill: 'none', stroke: '#626B79', 'stroke-width': '0.66', 'stroke-dasharray': '1.2 2.25'
    }));
    for (let bi = 0; bi < 7; bi++) {
      const bDeg = (bi * 360) / 7;
      const bRad = (bDeg * Math.PI) / 180;
      const bx = 3.82 * Math.cos(bRad);
      const by = 3.82 * Math.sin(bRad);
      rollerBallsEl.appendChild(createSvgEl('circle', {
        cx: bx.toFixed(2), cy: by.toFixed(2), r: '1.20',
        fill: ctx.ref('microBall'), stroke: '#343B46', 'stroke-width': '0.32'
      }));
      rollerBallsEl.appendChild(createSvgEl('circle', {
        cx: (bx - 0.34).toFixed(2), cy: (by - 0.34).toFixed(2), r: '0.36',
        fill: '#FFFFFF'
      }));
    }
    rollerOuterG.appendChild(rollerBallsEl);
    // Central mirror inner race & steel pin
    rollerOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '2.50', fill: ctx.ref('bearingRace'), stroke: '#363D48', 'stroke-width': '0.52'
    }));
    rollerOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '1.32', fill: '#525A68', stroke: 'rgba(255,255,255,0.80)', 'stroke-width': '0.42'
    }));
    rollerOuterG.appendChild(createSvgEl('circle', { cx: '-0.3', cy: '-0.3', r: '0.44', fill: '#FFFFFF' }));
    satAssemblyG.appendChild(rollerOuterG);

    // --- 3-Tier Stepped CNC 3-Arm Y-Bridge (bridgeEl) ---
    const bridgeEl = createSvgEl('g', { id: ctx.id('carouselBridge') });
    const yTerraceD = buildBluntYBridgeTerracePath(150, 150);
    const yChamferOuterD = buildBluntYBridgeSpinePath(150, 150, ORBIT_R - 0.2, 12.8, 21.6, 19.6);
    const yChamferD = buildBluntYBridgeSpinePath(150, 150, ORBIT_R - 0.5, 11.9, 21.3, 20.3);

    // TIER 1: Heavy faceted CNC shield-terrace carrier + deep floating shadows + 6 countersunk flank screws
    bridgeEl.appendChild(createSvgEl('path', {
      d: yTerraceD, fill: 'none', stroke: 'rgba(10,15,24,0.12)', 'stroke-width': '8.0', 'stroke-linejoin': 'round', 'pointer-events': 'none'
    }));
    bridgeEl.appendChild(createSvgEl('path', {
      d: yTerraceD, fill: 'none', stroke: 'rgba(10,15,24,0.24)', 'stroke-width': '4.0', 'stroke-linejoin': 'round', 'pointer-events': 'none'
    }));
    bridgeEl.appendChild(createSvgEl('path', {
      d: yTerraceD, fill: 'none', stroke: 'rgba(10,15,24,0.36)', 'stroke-width': '1.8', 'stroke-linejoin': 'round', 'pointer-events': 'none'
    }));
    bridgeEl.appendChild(createSvgEl('path', {
      d: yTerraceD, fill: ctx.ref('terraceSteel'), stroke: '#4A5260', 'stroke-width': '1.05', 'stroke-linejoin': 'round', class: 'bridge-terrace'
    }));
    bridgeEl.appendChild(createSvgEl('path', {
      d: yTerraceD, fill: 'none', stroke: 'rgba(255,255,255,0.82)', 'stroke-width': '0.78',
      transform: 'translate(150,150) scale(0.968) translate(-150,-150)', 'pointer-events': 'none'
    }));

    for (let fa = 0; fa < 3; fa++) {
      const fArmG = createSvgEl('g', { transform: 'rotate(' + (fa * 120) + ' 150 150)' });
      appendSlottedScrew(fArmG, ctx, 132.2, 117.6, 3.10, 18 + fa * 35, true);
      appendSlottedScrew(fArmG, ctx, 167.8, 117.6, 3.10, -34 + fa * 22, true);
      bridgeEl.appendChild(fArmG);
    }

    // TIER 2: Raised crisp straight-sided 3-Arm Y-Spine + Per-Arm Linear Hairline Brushing + 45° Mirror Anglage
    bridgeEl.appendChild(createSvgEl('path', {
      d: yOuterD, fill: 'none', stroke: 'rgba(10,15,24,0.28)', 'stroke-width': '3.4', 'stroke-linejoin': 'round', 'pointer-events': 'none'
    }));
    bridgeEl.appendChild(createSvgEl('path', {
      d: yOuterD, fill: ctx.ref('bridgeSteel'), stroke: '#454D5B', 'stroke-width': '1.12', 'stroke-linejoin': 'round', class: 'bridge-arm'
    }));

    // Per-arm directional straight hairline brushing along each arm's radial axis!
    const yBrushClipG = createSvgEl('g', { 'clip-path': ctx.ref('ySpineClip'), 'pointer-events': 'none' });
    for (let ba = 0; ba < 3; ba++) {
      const armBrushG = createSvgEl('g', { transform: 'rotate(' + (ba * 120) + ' 150 150)' });
      for (let bx = 138.0; bx <= 162.0; bx += 1.5) {
        const isLight = Math.round(bx * 10) % 30 === 0;
        armBrushG.appendChild(createSvgEl('line', {
          x1: bx.toFixed(1), y1: '92', x2: bx.toFixed(1), y2: '140',
          stroke: isLight ? 'rgba(255,255,255,0.36)' : 'rgba(34,42,54,0.16)',
          'stroke-width': '0.52'
        }));
      }
      yBrushClipG.appendChild(armBrushG);
    }
    bridgeEl.appendChild(yBrushClipG);

    // Continuous 45° mirror anglage around the entire Y-spine perimeter
    bridgeEl.appendChild(createSvgEl('path', {
      d: yChamferOuterD, fill: 'none', stroke: 'rgba(46,54,66,0.36)', 'stroke-width': '1.30', 'pointer-events': 'none'
    }));
    bridgeEl.appendChild(createSvgEl('path', {
      d: yChamferD, fill: 'none', stroke: 'rgba(255,255,255,0.96)', 'stroke-width': '1.10', class: 'bridge-chamfer'
    }));

    // Per-arm long straight milled central step channel (raised parallel rails + concave glossy trough)
    // spanning directly from root screw to concentric lathe tip bearing cap (matched to frame_34s.jpg!)
    for (let arm = 0; arm < 3; arm++) {
      const armG = createSvgEl('g', { transform: 'rotate(' + (arm * 120) + ' 150 150)' });

      // Crisp raised parallel machined side rails flanking the central milled groove
      armG.appendChild(createSvgEl('line', {
        x1: '145.3', y1: '111.5', x2: '145.3', y2: '132.8',
        stroke: 'rgba(255,255,255,0.88)', 'stroke-width': '1.20', 'stroke-linecap': 'round'
      }));
      armG.appendChild(createSvgEl('line', {
        x1: '154.7', y1: '111.5', x2: '154.7', y2: '132.8',
        stroke: 'rgba(255,255,255,0.88)', 'stroke-width': '1.20', 'stroke-linecap': 'round'
      }));
      // Recessed glossy concave milled central channel
      armG.appendChild(createSvgEl('rect', {
        x: '146.5', y: '111.2', width: '7.0', height: '21.8', rx: '3.5',
        fill: ctx.ref('slotRecess'), stroke: '#3F4754', 'stroke-width': '0.84'
      }));
      armG.appendChild(createSvgEl('rect', {
        x: '147.4', y: '112.1', width: '5.2', height: '20.0', rx: '2.6',
        fill: 'none', stroke: 'rgba(255,255,255,0.66)', 'stroke-width': '0.50'
      }));
      // Inner longitudinal specular reflection streak inside the concave trough
      armG.appendChild(createSvgEl('line', {
        x1: '151.0', y1: '114.2', x2: '151.0', y2: '130.0',
        stroke: 'rgba(255,255,255,0.78)', 'stroke-width': '0.72', 'stroke-linecap': 'round'
      }));

      // Heavy concentric lathe-satin bearing cap at arm tip (satellite rotation axis)
      appendPolishedCapPost(armG, ctx, 150, 150 - ORBIT_R, 8.2);
      // TIER 3 root slotted screw seated right at the inner end of the milled channel (120° symmetric)
      appendSlottedScrew(armG, ctx, 150, 134.8, 3.15, -28 + arm * 30, true);
      bridgeEl.appendChild(armG);
    }

    // TIER 3: Large Radial-Sunburst Polished Center Hub Cap (exact photo conical bow-tie sheen!)
    bridgeEl.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '11.4',
      fill: '#404855', stroke: 'rgba(255,255,255,0.84)', 'stroke-width': '0.72'
    }));
    bridgeEl.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '9.7',
      fill: ctx.ref('capPost'), stroke: '#424A57', 'stroke-width': '0.92'
    }));
    bridgeEl.appendChild(createSvgEl('path', {
      d: pieWedgePath(150, 150, 9.2, -130, -64) + ' ' + pieWedgePath(150, 150, 9.2, 50, 116),
      fill: 'rgba(255,255,255,0.64)'
    }));
    bridgeEl.appendChild(createSvgEl('path', {
      d: pieWedgePath(150, 150, 9.2, 142, 204) + ' ' + pieWedgePath(150, 150, 9.2, -38, 24),
      fill: 'rgba(28,34,44,0.24)'
    }));
    bridgeEl.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '8.3',
      fill: 'none', stroke: 'rgba(255,255,255,0.88)', 'stroke-width': '0.62'
    }));
    bridgeEl.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '5.2',
      fill: 'none', stroke: 'rgba(54,62,74,0.18)', 'stroke-width': '0.42'
    }));

    satAssemblyG.appendChild(bridgeEl);

    // --- 3 RAZOR-STRAIGHT EXPOSED AERIAL SPRING-STEEL TENSION WIRES (triWireEl!) ---
    // Forensic match to media_1796089439533_b4b44dbc.jpg & frame_34s.jpg:
    // Each slender spring wire exits from a recessed terrace flank pin, bends crisply past
    // the terrace shoulder corner, and shoots DEAD STRAIGHT across the open 10h / 1h / 6h bay
    // above the satellite discs, casting a thin separated floating shadow below!
    const triWireEl = createSvgEl('g', { id: ctx.id('triWireSpring'), class: 'satclk-tri-wire' });
    const wireSegs = [];
    const wireAnchors = [];
    const armAnglesWire = [-90, 30, 150];

    for (let wi = 0; wi < 3; wi++) {
      const aStart = armAnglesWire[wi];
      const aEnd = armAnglesWire[(wi + 1) % 3];
      // Anchor tucked cleanly at outer chamfer corner of terrace arm wi, crisp corner bend,
      // then DEAD-STRAIGHT taut chord spanning across the open bay to arm (wi+1)'s shoulder!
      const pAnchor = polar(150, 150, 58.0, aStart + 18.5);
      const pBend = polar(150, 150, 64.8, aStart + 24.5);
      const pEnd = polar(150, 150, 56.8, aEnd - 27.5);
      wireSegs.push(
        'M ' + pAnchor[0].toFixed(2) + ',' + pAnchor[1].toFixed(2) +
        ' L ' + pBend[0].toFixed(2) + ',' + pBend[1].toFixed(2) +
        ' L ' + pEnd[0].toFixed(2) + ',' + pEnd[1].toFixed(2)
      );
      wireAnchors.push(pAnchor, pEnd);
    }
    const aerialWiresD = wireSegs.join(' ');

    // (1) Crisp rotation-invariant separated floating drop shadow cast onto lower satellite discs
    triWireEl.appendChild(createSvgEl('path', {
      d: aerialWiresD, fill: 'none', stroke: 'rgba(10,15,24,0.16)', 'stroke-width': '2.4',
      'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      transform: 'translate(150,150) scale(0.954) translate(-150,-150)', 'pointer-events': 'none'
    }));
    triWireEl.appendChild(createSvgEl('path', {
      d: aerialWiresD, fill: 'none', stroke: 'rgba(10,15,24,0.38)', 'stroke-width': '1.05',
      'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      transform: 'translate(150,150) scale(0.964) translate(-150,-150)', 'pointer-events': 'none'
    }));
    // (2) Razor-sleek dark spring-steel outer outline
    triWireEl.appendChild(createSvgEl('path', {
      d: aerialWiresD, fill: 'none', stroke: '#2B333E', 'stroke-width': '1.18',
      'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    }));
    // (3) Gleaming white specular steel wire highlight core
    triWireEl.appendChild(createSvgEl('path', {
      d: aerialWiresD, fill: 'none', stroke: '#FFFFFF', 'stroke-width': '0.52',
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'steel-wire'
    }));

    // Sleek micro retention pins seated on terrace flank where each wire anchors
    wireAnchors.forEach(function (pt) {
      triWireEl.appendChild(createSvgEl('circle', {
        cx: pt[0].toFixed(2), cy: pt[1].toFixed(2), r: '1.65',
        fill: '#3A414E', stroke: 'rgba(255,255,255,0.72)', 'stroke-width': '0.35'
      }));
      triWireEl.appendChild(createSvgEl('circle', {
        cx: pt[0].toFixed(2), cy: pt[1].toFixed(2), r: '0.95',
        fill: ctx.ref('screwHead')
      }));
    });

    satAssemblyG.appendChild(triWireEl);
    dialInner.appendChild(satAssemblyG);

    // =========================================================================
    // LAYER (G): Elevated Right 120° Stepped Minute Scale Plate (r=89.5..113.2)
    // =========================================================================
    const minutePlateG = createSvgEl('g', { id: ctx.id('minutePlate') });

    // Multi-layer vertical step shadow cast onto luminous frosted mainplate (inner arc + top/bottom cut edges!)
    minutePlateG.appendChild(createSvgEl('path', {
      d: minPlateD, fill: 'rgba(14,19,28,0.28)', transform: 'translate(-1.3, 1.4)', 'pointer-events': 'none'
    }));
    minutePlateG.appendChild(createSvgEl('path', {
      d: arcLinePath(150, 150, 88.5, -62.5, 62.5, true),
      fill: 'none', stroke: 'rgba(14,19,28,0.18)', 'stroke-width': '2.8', 'pointer-events': 'none'
    }));
    // Elevated brushed steel arc plate
    minutePlateG.appendChild(createSvgEl('path', {
      d: minPlateD, fill: ctx.ref('plaqueSteel'), stroke: '#555E6B', 'stroke-width': '0.92', class: 'minute-plate-face'
    }));
    // Subtle brushed steel grain clipped to minute plate
    minutePlateG.appendChild(createSvgEl('rect', {
      x: '150', y: '35', width: '125', height: '230',
      fill: ctx.ref('verticalGrain'), opacity: '0.36',
      'clip-path': ctx.ref('minPlateClip'), 'pointer-events': 'none'
    }));
    // Crisp bright 45° mirror chamfer along elevated inner rim
    minutePlateG.appendChild(createSvgEl('path', {
      d: arcLinePath(150, 150, 90.35, -62.0, 62.0, true),
      fill: 'none', stroke: 'rgba(255,255,255,0.94)', 'stroke-width': '0.95', 'pointer-events': 'none'
    }));

    for (let m = 0; m <= 60; m++) {
      const deg = -60 + m * 2;
      const rad = (deg * Math.PI) / 180;
      const isTen = m % 10 === 0;
      const isFive = m % 5 === 0;

      const rIn = 90.4;
      const rOut = isTen ? 98.4 : (isFive ? 96.2 : 94.0);
      minutePlateG.appendChild(createSvgEl('line', {
        x1: (150 + rIn * Math.cos(rad)).toFixed(2), y1: (150 + rIn * Math.sin(rad)).toFixed(2),
        x2: (150 + rOut * Math.cos(rad)).toFixed(2), y2: (150 + rOut * Math.sin(rad)).toFixed(2),
        class: isTen ? 'min-tick-quarter' : (isFive ? 'min-tick-major' : 'min-tick-minor'),
        stroke: '#12161D', 'stroke-width': isTen ? '1.52' : (isFive ? '1.02' : '0.62'), 'stroke-linecap': 'butt'
      }));

      if (isFive) {
        const rTxt = isTen ? 105.1 : 103.8;
        const tx = 150 + rTxt * Math.cos(rad);
        const ty = 150 + rTxt * Math.sin(rad);
        const label = m < 10 ? ('0' + m) : String(m);
        let rotDeg = 0;
        if (m === 0) rotDeg = -60;
        else if (m === 60) rotDeg = 60;
        else if (m === 5 || m === 10 || m === 50 || m === 55) rotDeg = deg * 0.56;
        else if (m === 15 || m === 20 || m === 40 || m === 45) rotDeg = deg * 0.34;
        appendVectorMinuteNumeral(minutePlateG, label, tx, ty, rotDeg, isTen);
      }
    }
    dialInner.appendChild(minutePlateG);

    // =========================================================================
    // LAYER (G3): Crisp Dark-Grey Perimeter Engravings (CASPER / NO.5 ELLIPSE)
    // =========================================================================
    const plaquesG = createSvgEl('g', { class: 'homage-plaques' });
    const topHref = '#' + ctx.id('topPlaquePath');
    const botHref = '#' + ctx.id('botPlaquePath');

    const topEngraving = createSvgEl('text', {
      'font-family': TECH_FONT, 'font-size': '7.6', 'font-weight': '800',
      fill: '#232933', 'letter-spacing': '1.05', class: 'plaque-title'
    });
    const topEngravingPath = createSvgEl('textPath', { href: topHref, startOffset: '50%', 'text-anchor': 'middle' });
    topEngravingPath.setAttributeNS(XLINK_NS, 'xlink:href', topHref);
    topEngravingPath.textContent = 'CASPER';
    topEngraving.appendChild(topEngravingPath);
    plaquesG.appendChild(topEngraving);

    const botEngraving = createSvgEl('text', {
      'font-family': TECH_FONT, 'font-size': '6.8', 'font-weight': '800',
      fill: '#232933', 'letter-spacing': '0.72', class: 'plaque-sub'
    });
    const botEngravingPath = createSvgEl('textPath', { href: botHref, startOffset: '50%', 'text-anchor': 'middle' });
    botEngravingPath.setAttributeNS(XLINK_NS, 'xlink:href', botHref);
    botEngravingPath.textContent = 'NO.5 ELLIPSE';
    botEngraving.appendChild(botEngravingPath);
    plaquesG.appendChild(botEngraving);
    dialInner.appendChild(plaquesG);

    // =========================================================================
    // LAYER (H): Box Sapphire Curved Dome Highlight & Inner Optical Rim
    // =========================================================================
    dialInner.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '113.0', fill: ctx.ref('glassShine'), 'pointer-events': 'none'
    }));
    // Soft diagonal upper-left curved box-sapphire dome specular highlight
    dialInner.appendChild(createSvgEl('path', {
      d: 'M 54,88 Q 112,42 192,50 Q 130,68 70,120 Z',
      fill: 'rgba(255,255,255,0.12)', 'pointer-events': 'none'
    }));
    dialInner.appendChild(createSvgEl('path', {
      d: 'M 64,76 Q 118,46 176,50 Q 126,60 76,96 Z',
      fill: 'rgba(255,255,255,0.08)', 'pointer-events': 'none'
    }));
    dialClickableEl.appendChild(dialInner);

    // Crisp box-sapphire inner rim refraction halo & subtle bezel gasket line
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '113.0', fill: 'none', stroke: 'rgba(255,255,255,0.78)', 'stroke-width': '1.45', 'pointer-events': 'none'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '111.2', fill: 'none', stroke: 'rgba(28,34,44,0.18)', 'stroke-width': '0.72', 'pointer-events': 'none'
    }));
    svg.appendChild(dialClickableEl);

    return {
      uid: uid,
      svg: svg,
      satGroups: satGroups,
      triWireEl: triWireEl,
      bridgeEl: bridgeEl,
      secDiscEl: secDiscEl,
      balEl: balEl,
      subGearEl: subGearEl,
      subGear2El: subGear2El,
      brassLowerGearEl: brassLowerGearEl,
      aux630GearEl: aux630GearEl,
      rollerBallsEl: rollerBallsEl,
      visualRingEl: visualRingEl,
      botEngravingPath: botEngravingPath,
      crownEl: crownBuilt.crownEl,
      crownSlideEl: crownBuilt.crownSlideEl,
      crownKnurlsEl: crownBuilt.crownKnurlsEl,
      dialClickableEl: dialClickableEl
    };
  }

  function mount(containerEl, handlers) {
    if (!containerEl) return null;
    const cb = handlers || {};
    containerEl.textContent = '';

    const parts = buildClockSvg();
    containerEl.appendChild(parts.svg);

    const crownOverlayEl = document.createElement('div');
    crownOverlayEl.id = parts.uid + 'crownTouchOverlay';
    crownOverlayEl.className = 'crown-touch-overlay';
    crownOverlayEl.setAttribute('tabindex', '0');
    crownOverlayEl.setAttribute('role', 'slider');
    crownOverlayEl.setAttribute('aria-label', '4시 용두 (0단 잠금) — 1회 클릭 1단(±1분), 2회 클릭 2단(±5분), 3회 클릭 잠금 복귀');
    containerEl.appendChild(crownOverlayEl);

    let crownPosition = 0; // 0 = locked, 1 = ±1 min, 2 = ±5 min
    let crownVisualShift = 0;
    let pointerDragging = false;
    let touchDragging = false;
    let downClientX = 0;
    let downClientY = 0;
    let lastClientX = 0;
    let lastClientY = 0;
    let dragAccum = 0;
    let gestureStepsEmitted = 0;
    let lockedHintEmitted = false;
    let turnTimerId = null;

    const COS39 = Math.cos((39 * Math.PI) / 180);
    const SIN39 = Math.sin((39 * Math.PI) / 180);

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
        ? '4시 용두 2단 인출됨 (±5분 설정) — 휠·드래그로 ±5분 조절, 클릭 시 0단 잠금 복귀'
        : (crownPosition === 1
          ? '4시 용두 1단 인출됨 (±1분 설정) — 휠·드래그로 ±1분 조절, 한 번 더 클릭 시 2단(±5분)'
          : '4시 용두 (0단 잠금) — 1회 클릭 1단(±1분), 2회 클릭 2단(±5분)');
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
      if (typeof pulled === 'number') {
        setCrownPosition(pulled, silent);
      } else {
        setCrownPosition(pulled ? 1 : 0, silent);
      }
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
      parts.crownKnurlsEl.setAttribute('transform', 'translate(0, ' + ((crownVisualShift - 1.5) * 0.72).toFixed(2) + ')');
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
      const proj = (-dy * COS39) + (-dx * SIN39 * 0.65);
      dragAccum += proj;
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
        const dir = e.deltaY < 0 ? 1 : -1;
        emitCrownStep(dir);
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
        if (wasTap) {
          cycleCrownPosition();
        }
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
        if (wasClick) {
          cycleCrownPosition();
        }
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

    let lastDialClickMs = 0;
    let dialSingleClickTimer = null;
    parts.dialClickableEl.addEventListener('click', function () {
      const now = Date.now();
      if (now - lastDialClickMs <= 300) {
        if (dialSingleClickTimer) {
          clearTimeout(dialSingleClickTimer);
          dialSingleClickTimer = null;
        }
        lastDialClickMs = 0;
        if (typeof cb.onDialDoubleClick === 'function') {
          cb.onDialDoubleClick();
        }
        return;
      }
      lastDialClickMs = now;
      if (dialSingleClickTimer) clearTimeout(dialSingleClickTimer);
      dialSingleClickTimer = setTimeout(function () {
        dialSingleClickTimer = null;
        if (typeof cb.onDialClick === 'function') {
          cb.onDialClick();
        }
      }, 270);
    });

    let rollerSpinDeg = 0;
    let alarmTimerId = null;

    function triggerVisualAlarm() {
      parts.visualRingEl.classList.remove('is-pulsing');
      void parts.visualRingEl.getBoundingClientRect();
      parts.visualRingEl.classList.add('is-pulsing');
      if (alarmTimerId) clearTimeout(alarmTimerId);
      alarmTimerId = setTimeout(function () {
        parts.visualRingEl.classList.remove('is-pulsing');
      }, 4200);
    }

    function render(snapshot, nowPerf) {
      if (!snapshot || !snapshot.angles) return;
      const angles = snapshot.angles;

      const carouselRot = 'rotate(' + angles.carouselDeg.toFixed(3) + ' 150 150)';
      parts.bridgeEl.setAttribute('transform', carouselRot);
      parts.triWireEl.setAttribute('transform', carouselRot);

      let anyIndexing = false;
      for (let k = 0; k < 3; k++) {
        const d = angles.discs[k];
        const rad = (d.orbitDeg * Math.PI) / 180;
        const x = 150 + ORBIT_R * Math.cos(rad);
        const y = 150 + ORBIT_R * Math.sin(rad);
        parts.satGroups[k].outer.setAttribute('transform', 'translate(' + x.toFixed(2) + ', ' + y.toFixed(2) + ') rotate(' + d.orbitDeg.toFixed(3) + ')');
        parts.satGroups[k].inner.setAttribute('transform', 'rotate(' + d.localSpinDeg.toFixed(3) + ')');
        if (d.isIndexing) anyIndexing = true;
      }

      if (anyIndexing && snapshot.running) {
        rollerSpinDeg = (rollerSpinDeg + 3.5) % 360;
        parts.rollerBallsEl.setAttribute('transform', 'rotate(' + rollerSpinDeg.toFixed(1) + ')');
      }

      const secRot = 180 + angles.secondsDiscDeg;
      parts.secDiscEl.setAttribute('transform', 'rotate(' + secRot.toFixed(2) + ')');

      const gearDeg = (snapshot.tHours * 360) % 360;
      const dirSign = snapshot.isCountdown ? -1 : 1;
      const balRot = snapshot.running ? (dirSign * (nowPerf || 0) * 0.015) % 360 : (gearDeg * 0.5);
      parts.balEl.setAttribute('transform', 'rotate(' + balRot.toFixed(1) + ')');
      parts.subGearEl.setAttribute('transform', 'rotate(' + gearDeg.toFixed(2) + ')');
      parts.subGear2El.setAttribute('transform', 'rotate(' + (-gearDeg * 1.333).toFixed(2) + ')');
      parts.brassLowerGearEl.setAttribute('transform', 'rotate(' + (-gearDeg * 0.72).toFixed(2) + ')');
      parts.aux630GearEl.setAttribute('transform', 'rotate(' + (gearDeg * 1.15).toFixed(2) + ')');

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

    function setModelLabel(labelText) {
      if (parts.botEngravingPath) {
        parts.botEngravingPath.textContent = String(labelText || 'NO.5 ELLIPSE');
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
      setModelLabel: setModelLabel
    };
  }

  global.SatelliteEngine = {
    mount: mount,
    describeMinuteArc: describeMinuteArc,
    describeHourArc: describeHourArc
  };
})(typeof window !== 'undefined' ? window : globalThis);
