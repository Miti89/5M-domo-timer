/**
 * CASPER™ V2 — NO.5 ELLIPSE Pure SVG Engine (satellite-engine.js)
 * CASPER Openworked 3-Spoke Turbine Satellite Hour Caliber (Option 3-A) — v7.1.0:
 *   - Per-mount unique SVG <defs> & DOM ID isolation (`no5_<seq>_`) guaranteeing zero
 *     collisions across main dial, Workbench 10-slot live tray (`wbLiveSvg`) & expanded modal
 *   - Lugless 316L utilitarian stainless steel case (`r=139.0`) with coarse vertical
 *     straight-grain brushing, two-tone mirror-chamfer + vertical-satin stepped bezel, and
 *     4.6mm high-profile box sapphire double optical rim refraction (10h–2h & 4h–7h bright arcs)
 *   - 4:15 (+39°) CASPER straight-fluted cylindrical industrial steel crown with flat 45° chamfered
 *     end-cap & uniform straight machined flutes (0단 잠금 · 1단 ±1분 · 2단 ±5분)
 *   - Luminous frosted bead-blasted silver-grey mainplate with deep carved architectural
 *     gunmetal abyss bays:
 *       * 9:00–10:15 bay: far-left warm gold-brass gear beneath sharp silver steel spur gear
 *       * 1:15–2:30 bay: warm gold-brass spoked wheel + vivid violet-magenta ruby jewel
 *       * 6:30 bay: vivid violet-magenta ruby jewel + auxiliary brass wheel
 *       * Central abyss: rotating 12-tooth Geneva star-wheel & ruby-jeweled indexing jumper arm
 *       * 10:00 & 7:45 sculpted steel retaining bridge tabs with deep countersunk slotted screws
 *       * 8:15 7-ball micro bearing roller on stepped steel lug
 *   - 3 smoothly rounded 4-lobe clover/gear-lobe satellite hour discs (1..12) with floating
 *     multi-layer pure-vector shadows & refined geometric technical vector numerals
 *   - Lightweight openworked truss / skeleton 3-spoke turbine bridge with long pierced spoke
 *     through-windows, bright 45° mirror anglage, central 3-screw polished hub, and concentric
 *     lathe-satin tip bearing caps (zero aerial tension wires)
 *   - Elevated right 120° satin-brushed minute plate (`r=89.5..113.2`) with geometric technical
 *     00..60 numerals, precision CASPER vermilion (#C83228) inverted triangle reference markers
 *     at 00 · 30 · 60, deep-well 5:45 conical sunburst small-seconds with vermilion ▼ pointer,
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

  // Refined CASPER geometric technical vector numerals (box: [-4.3..4.3] x [-6.9..6.9])
  const DIGIT_PATHS = {
    '0': 'M 0,-6.9 C 2.9,-6.9 4.0,-4.5 4.0,0 C 4.0,4.5 2.9,6.9 0,6.9 C -2.9,6.9 -4.0,4.5 -4.0,0 C -4.0,-4.5 -2.9,-6.9 0,-6.9 Z',
    '1': 'M -2.5,-4.4 L 0.5,-6.9 L 0.5,6.9 M -2.4,6.9 L 3.2,6.9',
    '2': 'M -3.8,-3.5 C -3.8,-5.8 -2.1,-6.9 0.2,-6.9 C 2.5,-6.9 4.0,-5.5 4.0,-3.4 C 4.0,-1.5 2.7,-0.1 0.8,1.5 L -4.1,6.9 L 4.3,6.9',
    '3': 'M -3.6,-5.1 C -2.7,-6.4 -1.4,-6.9 0.3,-6.9 C 2.6,-6.9 4.0,-5.5 4.0,-3.5 C 4.0,-1.6 2.6,-0.3 0.6,-0.3 L -1.1,-0.3 M 0.8,-0.3 C 3.0,-0.3 4.3,1.2 4.3,3.3 C 4.3,5.5 2.6,6.9 0.1,6.9 C -1.7,6.9 -3.1,6.2 -4.0,4.9',
    '4': 'M 2.3,6.9 L 2.3,-6.9 L -4.3,2.3 L 4.5,2.3',
    '5': 'M 3.7,-6.9 L -3.3,-6.9 L -3.7,-1.0 C -2.5,-1.8 -1.2,-2.1 0.3,-2.1 C 2.8,-2.1 4.2,-0.3 4.2,2.4 C 4.2,5.2 2.4,6.9 -0.2,6.9 C -2.0,6.9 -3.4,6.1 -4.2,4.8',
    '6': 'M 3.2,-5.6 C 2.3,-6.5 1.2,-6.9 -0.1,-6.9 C -2.8,-6.9 -4.1,-4.2 -4.1,0.5 C -4.1,4.8 -2.4,6.9 0.2,6.9 C 2.7,6.9 4.2,5.1 4.2,2.5 C 4.2,-0.1 2.6,-1.6 0.2,-1.6 C -1.8,-1.6 -3.3,-0.6 -4.0,1.0',
    '7': 'M -4.2,-6.9 L 4.2,-6.9 L -1.4,6.9',
    '8': 'M 0,-6.9 C 2.3,-6.9 3.6,-5.6 3.6,-3.7 C 3.6,-1.8 2.2,-0.5 0,-0.5 C -2.2,-0.5 -3.6,-1.8 -3.6,-3.7 C -3.6,-5.6 -2.3,-6.9 0,-6.9 Z M 0,-0.5 C 2.6,-0.5 4.1,1.0 4.1,3.2 C 4.1,5.5 2.5,6.9 0,6.9 C -2.5,6.9 -4.1,5.5 -4.1,3.2 C -4.1,1.0 -2.6,-0.5 0,-0.5 Z',
    '9': 'M -3.2,5.6 C -2.3,6.5 -1.2,6.9 0.1,6.9 C 2.8,6.9 4.1,4.2 4.1,-0.5 C 4.1,-4.8 2.4,-6.9 -0.2,-6.9 C -2.7,-6.9 -4.2,-5.1 -4.2,-2.5 C -4.2,0.1 -2.6,1.6 -0.2,1.6 C 1.8,1.6 3.3,0.6 4.0,-1.0'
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
   * Builds a concave-flanked horological Geneva star-wheel path (visible beneath the
   * openworked 3-spoke turbine bridge and kissed by the ruby indexing jumper arm).
   */
  function createStarWheelPath(cx, cy, teeth, rTip, rRoot) {
    const segs = [];
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const aMid = a0 + step * 0.5;
      const aNext = (i + 1) * step;
      const pTip = [cx + rTip * Math.cos(a0), cy + rTip * Math.sin(a0)];
      const pRoot = [cx + rRoot * Math.cos(aMid), cy + rRoot * Math.sin(aMid)];
      const pNextTip = [cx + rTip * Math.cos(aNext), cy + rTip * Math.sin(aNext)];
      const c1 = [cx + (rRoot + 1.2) * Math.cos(a0 + step * 0.22), cy + (rRoot + 1.2) * Math.sin(a0 + step * 0.22)];
      const c2 = [cx + (rRoot + 1.2) * Math.cos(a0 + step * 0.78), cy + (rRoot + 1.2) * Math.sin(a0 + step * 0.78)];
      if (i === 0) segs.push('M ' + pTip[0].toFixed(2) + ',' + pTip[1].toFixed(2));
      segs.push('Q ' + c1[0].toFixed(2) + ',' + c1[1].toFixed(2) + ' ' + pRoot[0].toFixed(2) + ',' + pRoot[1].toFixed(2));
      segs.push('Q ' + c2[0].toFixed(2) + ',' + c2[1].toFixed(2) + ' ' + pNextTip[0].toFixed(2) + ',' + pNextTip[1].toFixed(2));
    }
    segs.push('Z');
    return segs.join(' ');
  }

  /**
   * Builds the smoothly rounded 4-lobe clover / organic gear-lobe satellite hour wheel.
   * Softly domed clover crests flow smoothly into deep semicircular indexing valleys
   * cradling the 8h micro ball-bearing roller. Pure 160-vertex smooth polygon
   * (ZERO SVG `A`/`Q` arcs inside rotating paths for silky 60fps rotation!).
   */
  function buildCloverSatelliteWheelPath(rOuter, rMid, rNotch) {
    const steps = 160;
    const pts = [];
    for (let i = 0; i < steps; i++) {
      const deg = (i * 360) / steps;
      const mod90 = ((deg % 90) + 90) % 90;
      const u = mod90 <= 45 ? mod90 : 90 - mod90; // 0° at lobe crest -> 45° at valley bottom
      let r;
      if (u <= 26.0) {
        // Smooth rounded circular-clover dome (no squared-off shoulder corners)
        const t = u / 26.0;
        r = rOuter - (rOuter - rMid) * Math.pow(Math.sin(t * Math.PI * 0.5), 1.85);
      } else if (u <= 36.0) {
        // Organic concave gear-lobe waist curving smoothly into roller valley
        const t = (u - 26.0) / 10.0;
        const s = 0.5 - 0.5 * Math.cos(t * Math.PI);
        r = rMid + ((rNotch + 3.2) - rMid) * s;
      } else {
        // Smooth semicircular indexing cove cradling the 7-ball micro bearing at 45°
        const t = (u - 36.0) / 9.0;
        const s = Math.sin(t * Math.PI * 0.5);
        r = (rNotch + 3.2) - 3.2 * s;
      }
      const p = polar(0, 0, r, deg);
      pts.push((i === 0 ? 'M ' : 'L ') + p[0].toFixed(2) + ',' + p[1].toFixed(2));
    }
    pts.push('Z');
    return pts.join(' ');
  }

  /**
   * Builds the outer silhouette of the lightweight Openworked 3-Spoke Turbine Bridge.
   * Each spoke tapers cleanly from the central 3-screw hub out to a rounded bearing boss.
   */
  function buildTurbineBridgeOuterPath(cx, cy, tipR, hubHalfW, tipHalfW, hubR, crotchR, bossR) {
    const armAngles = [-90, 30, 150];
    const segs = [];
    for (let i = 0; i < 3; i++) {
      const a = (armAngles[i] * Math.PI) / 180;
      const ux = Math.cos(a), uy = Math.sin(a);
      const vx = -uy, vy = ux;

      const lx0 = cx + hubR * ux - hubHalfW * vx;
      const ly0 = cy + hubR * uy - hubHalfW * vy;
      const lx1 = cx + (tipR - 2.0) * ux - tipHalfW * vx;
      const ly1 = cy + (tipR - 2.0) * uy - tipHalfW * vy;
      const lApex = [cx + (tipR + bossR * 0.92) * ux - (tipHalfW * 0.62) * vx, cy + (tipR + bossR * 0.92) * uy - (tipHalfW * 0.62) * vy];
      const cApex = [cx + (tipR + bossR * 1.12) * ux, cy + (tipR + bossR * 1.12) * uy];
      const rApex = [cx + (tipR + bossR * 0.92) * ux + (tipHalfW * 0.62) * vx, cy + (tipR + bossR * 0.92) * uy + (tipHalfW * 0.62) * vy];
      const rx1 = cx + (tipR - 2.0) * ux + tipHalfW * vx;
      const ry1 = cy + (tipR - 2.0) * uy + tipHalfW * vy;
      const rx0 = cx + hubR * ux + hubHalfW * vx;
      const ry0 = cy + hubR * uy + hubHalfW * vy;

      const nextA = (armAngles[(i + 1) % 3] * Math.PI) / 180;
      const nux = Math.cos(nextA), nuy = Math.sin(nextA);
      const nvx = -nuy, nvy = nux;
      const nlx0 = cx + hubR * nux - hubHalfW * nvx;
      const nly0 = cy + hubR * nuy - hubHalfW * nvy;

      const midA = ((armAngles[i] + 60) * Math.PI) / 180;
      const qx = cx + crotchR * Math.cos(midA);
      const qy = cy + crotchR * Math.sin(midA);

      if (i === 0) segs.push('M ' + lx0.toFixed(2) + ',' + ly0.toFixed(2));
      segs.push('L ' + lx1.toFixed(2) + ',' + ly1.toFixed(2));
      segs.push('Q ' + (cx + (tipR + bossR * 0.68) * ux - (tipHalfW * 1.08) * vx).toFixed(2) + ',' +
        (cy + (tipR + bossR * 0.68) * uy - (tipHalfW * 1.08) * vy).toFixed(2) + ' ' + lApex[0].toFixed(2) + ',' + lApex[1].toFixed(2));
      segs.push('Q ' + cApex[0].toFixed(2) + ',' + cApex[1].toFixed(2) + ' ' + rApex[0].toFixed(2) + ',' + rApex[1].toFixed(2));
      segs.push('Q ' + (cx + (tipR + bossR * 0.68) * ux + (tipHalfW * 1.08) * vx).toFixed(2) + ',' +
        (cy + (tipR + bossR * 0.68) * uy + (tipHalfW * 1.08) * vy).toFixed(2) + ' ' + rx1.toFixed(2) + ',' + ry1.toFixed(2));
      segs.push('L ' + rx0.toFixed(2) + ',' + ry0.toFixed(2));
      segs.push('Q ' + qx.toFixed(2) + ',' + qy.toFixed(2) + ' ' + nlx0.toFixed(2) + ',' + nly0.toFixed(2));
    }
    segs.push('Z');
    return segs.join(' ');
  }

  /**
   * Builds the 3 pierced tapered truss through-window subpaths (used with fill-rule="evenodd"
   * to carve open skeleton windows straight through each spoke of the 3-spoke turbine bridge).
   */
  function buildTurbineSpokeCutoutsPath(cx, cy, rInner, rOuter, wInner, wOuter) {
    const armAngles = [-90, 30, 150];
    const subpaths = [];
    for (let i = 0; i < 3; i++) {
      const a = (armAngles[i] * Math.PI) / 180;
      const ux = Math.cos(a), uy = Math.sin(a);
      const vx = -uy, vy = ux;

      const pInL = [cx + (rInner + wInner) * ux - wInner * vx, cy + (rInner + wInner) * uy - wInner * vy];
      const pInTip = [cx + rInner * ux, cy + rInner * uy];
      const pInR = [cx + (rInner + wInner) * ux + wInner * vx, cy + (rInner + wInner) * uy + wInner * vy];

      const pOutR = [cx + (rOuter - wOuter) * ux + wOuter * vx, cy + (rOuter - wOuter) * uy + wOuter * vy];
      const pOutTip = [cx + rOuter * ux, cy + rOuter * uy];
      const pOutL = [cx + (rOuter - wOuter) * ux - wOuter * vx, cy + (rOuter - wOuter) * uy - wOuter * vy];

      subpaths.push([
        'M', pInL[0].toFixed(2) + ',' + pInL[1].toFixed(2),
        'Q', pInTip[0].toFixed(2) + ',' + pInTip[1].toFixed(2), pInR[0].toFixed(2) + ',' + pInR[1].toFixed(2),
        'L', pOutR[0].toFixed(2) + ',' + pOutR[1].toFixed(2),
        'Q', pOutTip[0].toFixed(2) + ',' + pOutTip[1].toFixed(2), pOutL[0].toFixed(2) + ',' + pOutL[1].toFixed(2),
        'Z'
      ].join(' '));
    }
    return subpaths.join(' ');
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
        'stroke-width': '2.10',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        transform: 'translate(0.30, 0.30) scale(1.42)'
      }));
      g.appendChild(createSvgEl('path', {
        d: DIGIT_PATHS[str],
        fill: 'none',
        stroke: '#10141A',
        'stroke-width': '1.86',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        transform: 'scale(1.42)',
        class: 'sat-numeral-stroke'
      }));
    } else {
      const offsets = str === '11' ? [-3.8, 3.6] : [-4.7, 3.8];
      for (let i = 0; i < 2; i++) {
        g.appendChild(createSvgEl('path', {
          d: DIGIT_PATHS[str[i]],
          fill: 'none',
          stroke: 'rgba(255,255,255,0.40)',
          'stroke-width': '2.08',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          transform: 'translate(' + (offsets[i] + 0.28).toFixed(2) + ', 0.28) scale(1.06, 1.36)'
        }));
        g.appendChild(createSvgEl('path', {
          d: DIGIT_PATHS[str[i]],
          fill: 'none',
          stroke: '#10141A',
          'stroke-width': '1.84',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          transform: 'translate(' + offsets[i] + ', 0) scale(1.06, 1.36)',
          class: 'sat-numeral-stroke'
        }));
      }
    }
    parent.appendChild(g);
  }

  /**
   * Renders refined CASPER geometric technical vector numerals on the right
   * 120° minute scale plate (00, 05, 10, ..., 60) — 100% font-independent sharpness!
   */
  function appendVectorMinuteNumeral(parent, label, tx, ty, rotDeg, isTen) {
    const g = createSvgEl('g', {
      transform: 'translate(' + tx.toFixed(2) + ', ' + ty.toFixed(2) + ')' +
        (rotDeg ? ' rotate(' + rotDeg.toFixed(1) + ')' : ''),
      class: isTen ? 'min-label-quarter' : 'min-label'
    });
    const sx = isTen ? 0.60 : 0.39;
    const sy = isTen ? 0.67 : 0.44;
    const sw = isTen ? 1.82 : 1.90;
    const dx = isTen ? 3.20 : 2.12;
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
        cx: '0', cy: '0', r: (r + 1.35).toFixed(2),
        fill: '#4B5360', stroke: 'rgba(255,255,255,0.82)', 'stroke-width': '0.55'
      }));
      g.appendChild(createSvgEl('circle', {
        cx: '0', cy: '0', r: (r + 0.64).toFixed(2),
        fill: '#606978', stroke: 'rgba(18,22,30,0.40)', 'stroke-width': '0.40'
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
      cx: '0', cy: '0', r: (r + 1.25).toFixed(2),
      fill: '#464E5B', stroke: 'rgba(255,255,255,0.86)', 'stroke-width': '0.60'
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
    // Vivid violet-magenta synthetic ruby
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
   * Builds the CASPER standard 4:15 (+39°) straight-fluted cylindrical industrial steel crown
   * emerging from a clean straight machined crown tube (zero flare, zero diamond cross-hatching).
   */
  function buildStraightFlutedCrown(ctx) {
    const CROWN_BODY_D =
      'M 293.6,136.0 L 295.8,133.8 L 309.4,133.8 L 311.8,136.2 L 311.8,163.8 L 309.4,166.2 L 295.8,166.2 L 293.6,164.0 Z';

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

    // Pure-vector cast shadow
    crownSlideEl.appendChild(createSvgEl('path', {
      d: CROWN_BODY_D, transform: 'translate(1.4, 2.0)', fill: 'rgba(12,16,24,0.28)', 'pointer-events': 'none'
    }));

    // Clean straight cylindrical crown tube / neck
    crownSlideEl.appendChild(createSvgEl('rect', {
      x: '287.8', y: '141.8', width: '6.4', height: '16.4',
      fill: ctx.ref('crownNeck'), stroke: '#262C35', 'stroke-width': '0.85'
    }));
    crownSlideEl.appendChild(createSvgEl('line', {
      x1: '288.4', y1: '145.8', x2: '293.6', y2: '145.8',
      stroke: 'rgba(255,255,255,0.74)', 'stroke-width': '0.95'
    }));

    // Main straight cylindrical 316L steel crown body with 45° chamfered corners
    crownSlideEl.appendChild(createSvgEl('path', {
      class: 'crown-body',
      d: CROWN_BODY_D,
      fill: ctx.ref('crownCyl'),
      stroke: '#2C323C',
      'stroke-width': '1.12',
      'stroke-linejoin': 'miter'
    }));

    // Uniform straight machined horizontal flutes (vertical ridges along crown cylinder)
    const clipG = createSvgEl('g', { 'clip-path': ctx.ref('crownClip') });
    const crownKnurlsEl = createSvgEl('g', { id: ctx.id('crownKnurls') });
    for (let i = -2; i <= 12; i++) {
      const y = 132.4 + i * 3.1;
      crownKnurlsEl.appendChild(createSvgEl('rect', {
        x: '294.2', y: y.toFixed(1), width: '15.0', height: '1.18', rx: '0.45',
        fill: 'rgba(18, 22, 30, 0.66)'
      }));
      crownKnurlsEl.appendChild(createSvgEl('line', {
        x1: '294.6', y1: (y + 1.6).toFixed(1), x2: '308.8', y2: (y + 1.6).toFixed(1),
        stroke: 'rgba(255, 255, 255, 0.85)', 'stroke-width': '0.76'
      }));
    }
    clipG.appendChild(crownKnurlsEl);
    crownSlideEl.appendChild(clipG);

    // Flat 45° chamfered inner & outer steel cap bevels
    crownSlideEl.appendChild(createSvgEl('polygon', {
      points: '309.4,133.8 311.8,136.2 311.8,163.8 309.4,166.2',
      fill: ctx.ref('crownCyl'), opacity: '0.86', 'pointer-events': 'none'
    }));
    crownSlideEl.appendChild(createSvgEl('line', {
      x1: '295.8', y1: '134.2', x2: '295.8', y2: '165.8',
      stroke: 'rgba(255,255,255,0.68)', 'stroke-width': '0.76'
    }));
    crownSlideEl.appendChild(createSvgEl('line', {
      x1: '309.4', y1: '134.2', x2: '309.4', y2: '165.8',
      stroke: 'rgba(255,255,255,0.86)', 'stroke-width': '0.82'
    }));
    crownSlideEl.appendChild(createSvgEl('line', {
      x1: '311.3', y1: '136.2', x2: '311.3', y2: '163.8',
      stroke: 'rgba(20,25,34,0.56)', 'stroke-width': '0.72'
    }));

    crownEl.appendChild(crownSlideEl);
    return { crownEl: crownEl, crownSlideEl: crownSlideEl, crownKnurlsEl: crownKnurlsEl, crownClipD: CROWN_BODY_D };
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
      class: 'no5-svg is-ellipse-caliber',
      role: 'img',
      'aria-label': 'NO.5 ELLIPSE — CASPER 스켈레톤 3-스포크 터빈 새틀라이트 아워 시계'
    });

    const defs = createSvgEl('defs');
    const crownBuilt = buildStraightFlutedCrown(ctx);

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

    // Luminous Airy Bead-Blasted Silver-Grey Mainplate
    addRadialGrad('mainplate', { cx: '46%', cy: '36%', r: '72%' }, [
      ['0%', '#EFF2F6'], ['48%', '#DDE2E9'], ['80%', '#C8CFD8'], ['100%', '#B3BCC7']
    ]);

    // Deep Gunmetal Architectural Abyss (inside carved gear bays & core cavity)
    addRadialGrad('abyssWell', { cx: '48%', cy: '44%', r: '68%' }, [
      ['0%', '#565F6B'], ['48%', '#474F5B'], ['82%', '#3D444F'], ['100%', '#333944']
    ]);

    // Elevated Right 120° Minute Plate Luminous Brushed Steel
    addLinearGrad('plaqueSteel', { x1: '10%', y1: '4%', x2: '90%', y2: '96%' }, [
      ['0%', '#F5F7FA'], ['36%', '#E4E8EE'], ['72%', '#D2D8E0'], ['100%', '#BCC4CF']
    ]);

    // CNC Satellite Clover Hour Disc Bright Silky Silver Metal
    addRadialGrad('paddleMetal', { cx: '34%', cy: '28%', r: '78%' }, [
      ['0%', '#FAFCFE'], ['50%', '#E7EBF1'], ['82%', '#CDD4DE'], ['100%', '#B1BAC6']
    ]);

    // Openworked 3-Spoke Turbine Bridge Crisp Satin Steel
    addLinearGrad('bridgeSteel', { x1: '8%', y1: '6%', x2: '92%', y2: '94%' }, [
      ['0%', '#FAFCFE'], ['30%', '#E4E9F0'], ['64%', '#C5CDD7'], ['100%', '#9EA8B5']
    ]);

    // Slotted Steel Screw Head
    addRadialGrad('screwHead', { cx: '34%', cy: '28%', r: '72%' }, [
      ['0%', '#FFFFFF'], ['52%', '#DCE2EA'], ['100%', '#969FAC']
    ]);

    // Concentric Satin Bearing Cap / Center Hub Post
    addRadialGrad('capPost', { cx: '36%', cy: '30%', r: '70%' }, [
      ['0%', '#FFFFFF'], ['42%', '#E6EBF1'], ['80%', '#B4BDC9'], ['100%', '#7F8896']
    ]);

    // 7-Ball Micro Bearing Mirror Outer Race & Micro Steel Ball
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

    // Exposed Steel Spur Gear, Star-Wheel & Warm Gold-Brass Gear
    addLinearGrad('steelGear', { x1: '10%', y1: '10%', x2: '90%', y2: '90%' }, [
      ['0%', '#F6F8FB'], ['38%', '#D4DBE4'], ['76%', '#A5AEBB'], ['100%', '#7D8694']
    ]);
    addLinearGrad('brass', { x1: '8%', y1: '8%', x2: '92%', y2: '92%' }, [
      ['0%', '#FCE69A'], ['38%', '#DFAC40'], ['74%', '#B98724'], ['100%', '#815A14']
    ]);

    // Vivid Violet-Magenta Synthetic Ruby Jewel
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

    // Architectural Cutout Bay Clip Paths (carved cleanly into the bright frosted mainplate)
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

    // Openworked 3-Spoke Turbine Bridge geometry (outer truss + 3 pierced through-windows)
    const turbineOuterD = buildTurbineBridgeOuterPath(150, 150, ORBIT_R, 11.4, 9.6, 17.5, 18.8, 10.2);
    const turbineCutoutsD = buildTurbineSpokeCutoutsPath(150, 150, 17.8, 37.2, 4.1, 3.1);
    const turbineSkeletonD = turbineOuterD + ' ' + turbineCutoutsD;

    const clipTurbineBridge = createSvgEl('clipPath', { id: ctx.id('turbineBridgeClip') });
    clipTurbineBridge.appendChild(createSvgEl('path', { d: turbineSkeletonD, 'clip-rule': 'evenodd' }));
    defs.appendChild(clipTurbineBridge);

    const minPlateD = arcSectorPath(150, 150, 89.5, 113.2, -62.5, 62.5);
    const clipMinPlate = createSvgEl('clipPath', { id: ctx.id('minPlateClip') });
    clipMinPlate.appendChild(createSvgEl('path', { d: minPlateD }));
    defs.appendChild(clipMinPlate);

    // Flush perimeter engraving arcs hugging the r=113 glass rim
    defs.appendChild(createSvgEl('path', { id: ctx.id('topPlaquePath'), d: arcLinePath(150, 150, 102.5, 212, 268, true) }));
    defs.appendChild(createSvgEl('path', { id: ctx.id('botPlaquePath'), d: arcLinePath(150, 150, 104.2, 138, 103, false) }));

    svg.appendChild(defs);

    const visualRingEl = createSvgEl('circle', {
      id: ctx.id('visualAlarmRing'), class: 'visual-alarm-ring',
      cx: '150', cy: '150', r: '146.5', fill: 'none', 'stroke-width': '4'
    });
    svg.appendChild(visualRingEl);

    // LAYER (1): 4:15 (+39°) CASPER Straight-Fluted Cylindrical Industrial Steel Crown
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
    caseG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '119.1',
      fill: 'none', stroke: 'rgba(255,255,255,0.82)', 'stroke-width': '0.88', 'pointer-events': 'none'
    }));

    // 4.6mm High-Profile Box-Sapphire Double Optical Rim Refraction (r=118.8 -> 113.0)
    caseG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '118.8',
      fill: ctx.ref('sapphireWallDark'), stroke: '#3C4350', 'stroke-width': '1.05', class: 'case-rehaut'
    }));
    caseG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '116.3',
      fill: ctx.ref('sapphireRim'), stroke: 'rgba(22,28,38,0.50)', 'stroke-width': '0.78'
    }));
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
    //            Cutout Bays + Multi-Layer Exposed Gears, Rubies & Star-Wheel Indexing Arm
    // =========================================================================
    const mainplateG = createSvgEl('g', { class: 'satclk-mainplate' });

    // Full-dial luminous coarse bead-blasted frosted silver texture
    mainplateG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '113.0', fill: ctx.ref('beadGrain'), opacity: '0.96', 'pointer-events': 'none'
    }));
    mainplateG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '89.4',
      fill: 'none', stroke: 'rgba(62,70,82,0.22)', 'stroke-width': '0.75', 'pointer-events': 'none'
    }));

    // Central recessed core abyss cavity beneath openworked turbine carousel (r=64)
    mainplateG.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '64.0',
      fill: ctx.ref('abyssWell'), stroke: '#5C6573', 'stroke-width': '0.95', class: 'skeleton-recess'
    }));

    // --- BAY 1 (9:00–10:15): Carved Deep Gunmetal Abyss revealing Far-Left Brass + Silver Spur Gear ---
    mainplateG.appendChild(createSvgEl('path', {
      d: leftBayD, fill: ctx.ref('abyssWell'), stroke: '#525A67', 'stroke-width': '1.0'
    }));
    const leftBayInnerG = createSvgEl('g', { 'clip-path': ctx.ref('leftBayClip') });

    // Lower Warm Gold-Brass Gear peeking cleanly along far-left 9:00 rim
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

    // Upper Sharp-Toothed Bright Silver Steel Spur Gear (overlapping brass gear with cast shadow)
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

    leftBayInnerG.appendChild(createSvgEl('path', {
      d: leftBayD, fill: 'none', stroke: 'rgba(12,17,26,0.34)', 'stroke-width': '2.4', 'pointer-events': 'none'
    }));
    mainplateG.appendChild(leftBayInnerG);
    mainplateG.appendChild(createSvgEl('path', {
      d: leftBayD, fill: 'none', stroke: 'rgba(255,255,255,0.68)', 'stroke-width': '0.72', 'pointer-events': 'none'
    }));

    // --- BAY 2 (1:15–3:15): Deep Abyss Pocket revealing Warm Gold Wheel & Violet-Magenta Ruby ---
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

    // 1:45 Violet-Magenta Ruby Jewel sparkling cleanly inside the open golden gear bay
    appendRubyJewel(rightBayInnerG, ctx, 182.5, 124.0, 4.4);

    rightBayInnerG.appendChild(createSvgEl('path', {
      d: rightBayD, fill: 'none', stroke: 'rgba(12,17,26,0.34)', 'stroke-width': '2.4', 'pointer-events': 'none'
    }));
    mainplateG.appendChild(rightBayInnerG);
    mainplateG.appendChild(createSvgEl('path', {
      d: rightBayD, fill: 'none', stroke: 'rgba(255,255,255,0.72)', 'stroke-width': '0.75', 'pointer-events': 'none'
    }));

    // --- BAY 3 (6:30): Recessed Opening revealing Violet-Magenta Ruby & Auxiliary Brass Wheel ---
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

    // --- CENTRAL ABYSS STAR-WHEEL & RUBY-JEWELED INDEXING JUMPER ARM ---
    // Replaces the removed aerial wires with genuine sub-bridge horological density
    // gleaming cleanly through the openworked 3-spoke turbine bridge windows!
    const starWrapG = createSvgEl('g', { transform: 'translate(150, 150)' });
    const starWheelEl = createSvgEl('g', { id: ctx.id('centralStarWheel') });
    starWheelEl.appendChild(createSvgEl('path', {
      d: createStarWheelPath(0, 0, 12, 34.5, 25.5),
      fill: 'rgba(10,15,24,0.34)', transform: 'translate(1.0, 1.8)', 'pointer-events': 'none'
    }));
    starWheelEl.appendChild(createSvgEl('path', {
      d: createStarWheelPath(0, 0, 12, 34.2, 25.2),
      fill: ctx.ref('steelGear'), stroke: '#3C4350', 'stroke-width': '0.78'
    }));
    starWheelEl.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '23.2', fill: 'none', stroke: 'rgba(255,255,255,0.66)', 'stroke-width': '0.6'
    }));
    starWheelEl.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '21.8', fill: ctx.ref('brass'), stroke: '#7A5412', 'stroke-width': '0.68'
    }));
    for (let sh = 0; sh < 6; sh++) {
      const sa = (sh * 60 * Math.PI) / 180;
      starWheelEl.appendChild(createSvgEl('circle', {
        cx: (15.5 * Math.cos(sa)).toFixed(1), cy: (15.5 * Math.sin(sa)).toFixed(1),
        r: '3.2', fill: '#353C48', stroke: '#785212', 'stroke-width': '0.5'
      }));
    }
    starWrapG.appendChild(starWheelEl);
    mainplateG.appendChild(starWrapG);

    // Sculpted polished-steel indexing jumper arm & ruby pallet kissing the star-wheel teeth
    const jumperG = createSvgEl('g', { class: 'satclk-indexing-arm' });
    const jumperArmD = 'M 103,115 Q 116,105 133,108 L 144,119 L 138,125 L 128,116 Q 116,115 108,122 Z';
    jumperG.appendChild(createSvgEl('path', {
      d: jumperArmD, transform: 'translate(1.0, 1.5)', fill: 'rgba(10,15,24,0.34)', 'pointer-events': 'none'
    }));
    jumperG.appendChild(createSvgEl('path', {
      d: jumperArmD, fill: ctx.ref('bridgeSteel'), stroke: '#454D5A', 'stroke-width': '0.76'
    }));
    // Curved steel jumper tension spring recessed cleanly along upper-left abyss wall
    jumperG.appendChild(createSvgEl('path', {
      d: 'M 103,118 Q 92,132 95,152',
      fill: 'none', stroke: '#D8DFE8', 'stroke-width': '1.05', 'stroke-linecap': 'round'
    }));
    appendRubyJewel(jumperG, ctx, 134.5, 114.5, 3.4);
    appendSlottedScrew(jumperG, ctx, 108.5, 116.5, 2.5, 42, false);
    mainplateG.appendChild(jumperG);

    // --- Sculpted Left Steel Bridge Retaining Tabs (10:00 & 7:45) with Deep Countersunk Screws ---
    const upperLeftLugD = 'M 54.0,126.5 Q 52.5,112 63.0,106.5 L 78.5,110.0 Q 74.5,122.0 66.5,131.5 Z';
    mainplateG.appendChild(createSvgEl('path', {
      d: upperLeftLugD, fill: 'rgba(14,20,30,0.28)', transform: 'translate(1.2, 1.8)', 'pointer-events': 'none'
    }));
    mainplateG.appendChild(createSvgEl('path', {
      d: upperLeftLugD, fill: ctx.ref('bridgeSteel'), stroke: '#4C5461', 'stroke-width': '0.88'
    }));
    appendSlottedScrew(mainplateG, ctx, 63.5, 117.0, 4.7, -38, true);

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

    secOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '38.2', fill: 'none', stroke: 'rgba(14,19,28,0.26)', 'stroke-width': '1.5', 'pointer-events': 'none'
    }));

    // Large Conical Radial Sunburst Brushed Silver Central Cap
    secOuterG.appendChild(createSvgEl('circle', {
      cx: '1.0', cy: '1.8', r: '19.6', fill: 'rgba(12,18,28,0.30)', 'pointer-events': 'none'
    }));
    secOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '19.0',
      fill: ctx.ref('bridgeSteel'), stroke: '#505865', 'stroke-width': '0.92', class: 'subdial-cap'
    }));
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
    // Sharp CASPER vermilion inverted triangle (▼) pointer nestled on 6h cap face
    secOuterG.appendChild(createSvgEl('polygon', {
      points: '-3.4,8.6 3.4,8.6 0,15.8',
      class: 'sec-pointer', fill: '#C83228', stroke: '#6E1812', 'stroke-width': '0.45', 'stroke-linejoin': 'round'
    }));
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
    // LAYER (F): 3 Rounded 4-Lobe Clover/Gear-Lobe Satellite Hour Discs (1..12)
    //            + 8h 7-Ball Micro Bearing Roller
    //            + Openworked Skeleton 3-Spoke Turbine Bridge (ZERO Aerial Wires!)
    // =========================================================================
    const satAssemblyG = createSvgEl('g', { id: ctx.id('satelliteAssembly') });
    const satWheelD = buildCloverSatelliteWheelPath(43.2, 34.8, 25.0);
    const satGroups = [];

    for (let k = 0; k < 3; k++) {
      const outer = createSvgEl('g', { id: ctx.id('satDisc' + k), 'data-sat-disc': String(k) });
      const inner = createSvgEl('g');

      // 3-layer pure-vector floating elevation shadow onto frosted mainplate
      inner.appendChild(createSvgEl('path', {
        d: satWheelD, fill: 'none', stroke: 'rgba(12,18,28,0.10)', 'stroke-width': '6.8', 'stroke-linejoin': 'round', 'pointer-events': 'none'
      }));
      inner.appendChild(createSvgEl('path', {
        d: satWheelD, fill: 'none', stroke: 'rgba(12,18,28,0.20)', 'stroke-width': '3.6', 'stroke-linejoin': 'round', 'pointer-events': 'none'
      }));
      inner.appendChild(createSvgEl('path', {
        d: satWheelD, fill: 'none', stroke: 'rgba(12,18,28,0.32)', 'stroke-width': '1.6', 'stroke-linejoin': 'round', 'pointer-events': 'none'
      }));
      // Bright silky satin silver rounded 4-lobe clover hour disc
      inner.appendChild(createSvgEl('path', {
        d: satWheelD, fill: ctx.ref('paddleMetal'), stroke: '#4E5663', 'stroke-width': '0.96', 'stroke-linejoin': 'round', class: 'sat-disc-face'
      }));
      // Crisp bright 45° CNC bevel + inner recessed clover contour
      inner.appendChild(createSvgEl('path', {
        d: satWheelD, fill: 'none', stroke: 'rgba(255,255,255,0.92)', 'stroke-width': '0.82',
        transform: 'scale(0.955)', class: 'sat-chamfer'
      }));
      inner.appendChild(createSvgEl('path', {
        d: satWheelD, fill: 'none', stroke: 'rgba(54,62,74,0.16)', 'stroke-width': '0.50',
        transform: 'scale(0.915)', 'pointer-events': 'none'
      }));
      // Delicate radial machined gear-lobe divider hairlines at 45° valleys
      for (let dv = 0; dv < 4; dv++) {
        const dp1 = polar(0, 0, 12.2, 45 + dv * 90);
        const dp2 = polar(0, 0, 22.8, 45 + dv * 90);
        inner.appendChild(createSvgEl('line', {
          x1: dp1[0].toFixed(1), y1: dp1[1].toFixed(1), x2: dp2[0].toFixed(1), y2: dp2[1].toFixed(1),
          stroke: 'rgba(54,62,74,0.18)', 'stroke-width': '0.55', 'pointer-events': 'none'
        }));
      }

      for (let j = 0; j < 4; j++) {
        const num = DISC_NUMS[k][j];
        const deg = j * 90;
        const rad = (deg * Math.PI) / 180;
        const rTxt = num >= 10 ? 31.2 : 32.0;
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

    // --- 8h 7-Ball Micro Bearing Roller (mounted on 7:45 stepped steel lug) ---
    const rollerOuterG = createSvgEl('g', { id: ctx.id('rollerBearing'), transform: 'translate(76.5, 186.2)' });
    rollerOuterG.appendChild(createSvgEl('circle', {
      cx: '0.8', cy: '1.2', r: '7.4', fill: 'rgba(10,15,24,0.34)', 'pointer-events': 'none'
    }));
    rollerOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '6.7', fill: ctx.ref('bearingRace'), stroke: '#3A414D', 'stroke-width': '0.84'
    }));
    rollerOuterG.appendChild(createSvgEl('path', {
      d: arcLinePath(0, 0, 6.0, 210, 325, true),
      fill: 'none', stroke: 'rgba(255,255,255,0.94)', 'stroke-width': '0.78', 'stroke-linecap': 'round'
    }));
    rollerOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '5.15', fill: '#262C36', stroke: '#4A5260', 'stroke-width': '0.45'
    }));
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
    rollerOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '2.50', fill: ctx.ref('bearingRace'), stroke: '#363D48', 'stroke-width': '0.52'
    }));
    rollerOuterG.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: '1.32', fill: '#525A68', stroke: 'rgba(255,255,255,0.80)', 'stroke-width': '0.42'
    }));
    rollerOuterG.appendChild(createSvgEl('circle', { cx: '-0.3', cy: '-0.3', r: '0.44', fill: '#FFFFFF' }));
    satAssemblyG.appendChild(rollerOuterG);

    // --- Openworked Truss / Skeleton 3-Spoke Turbine Bridge (bridgeEl) ---
    // Pierced through-windows reveal the central 12-tooth star-wheel, ruby indexing arm & clover hour discs!
    const bridgeEl = createSvgEl('g', { id: ctx.id('carouselBridge'), class: 'turbine-skeleton-bridge' });
    const turbineChamferOuterD = buildTurbineBridgeOuterPath(150, 150, ORBIT_R - 0.3, 10.3, 8.6, 17.2, 19.6, 9.4);
    const turbineCutoutBevelD = buildTurbineSpokeCutoutsPath(150, 150, 17.2, 37.8, 4.7, 3.7);

    // Pure-vector multi-layer floating elevation shadow (evenodd lets light shine through spoke windows!)
    bridgeEl.appendChild(createSvgEl('path', {
      d: turbineSkeletonD, 'fill-rule': 'evenodd',
      fill: 'rgba(10,15,24,0.14)', transform: 'translate(1.8, 3.2)', 'pointer-events': 'none'
    }));
    bridgeEl.appendChild(createSvgEl('path', {
      d: turbineSkeletonD, 'fill-rule': 'evenodd',
      fill: 'rgba(10,15,24,0.24)', transform: 'translate(0.9, 1.7)', 'pointer-events': 'none'
    }));
    // Openworked 3-spoke turbine truss steel body
    bridgeEl.appendChild(createSvgEl('path', {
      d: turbineSkeletonD, 'fill-rule': 'evenodd',
      fill: ctx.ref('bridgeSteel'), stroke: '#3E4653', 'stroke-width': '1.05', 'stroke-linejoin': 'round', class: 'bridge-arm'
    }));

    // Per-spoke directional radial hairline brushing strictly clipped to the pierced turbine steel
    const turbineBrushG = createSvgEl('g', { 'clip-path': ctx.ref('turbineBridgeClip'), 'pointer-events': 'none' });
    for (let ba = 0; ba < 3; ba++) {
      const armBrushG = createSvgEl('g', { transform: 'rotate(' + (ba * 120) + ' 150 150)' });
      for (let bx = 139.0; bx <= 161.0; bx += 1.5) {
        const isLight = Math.round(bx * 10) % 30 === 0;
        armBrushG.appendChild(createSvgEl('line', {
          x1: bx.toFixed(1), y1: '92', x2: bx.toFixed(1), y2: '142',
          stroke: isLight ? 'rgba(255,255,255,0.40)' : 'rgba(34,42,54,0.16)',
          'stroke-width': '0.52'
        }));
      }
      turbineBrushG.appendChild(armBrushG);
    }
    bridgeEl.appendChild(turbineBrushG);

    // Bright 45° mirror anglage along outer turbine silhouette AND all 3 pierced window rims!
    bridgeEl.appendChild(createSvgEl('path', {
      d: turbineChamferOuterD, fill: 'none', stroke: 'rgba(255,255,255,0.95)', 'stroke-width': '1.05', class: 'bridge-chamfer', 'pointer-events': 'none'
    }));
    bridgeEl.appendChild(createSvgEl('path', {
      d: turbineCutoutBevelD, fill: 'none', stroke: 'rgba(255,255,255,0.88)', 'stroke-width': '0.85', 'pointer-events': 'none'
    }));
    bridgeEl.appendChild(createSvgEl('path', {
      d: turbineCutoutsD, fill: 'none', stroke: 'rgba(32,38,48,0.68)', 'stroke-width': '0.78', 'pointer-events': 'none'
    }));

    // Concentric lathe-satin steel bearing caps at each of the 3 spoke tips
    for (let arm = 0; arm < 3; arm++) {
      const armG = createSvgEl('g', { transform: 'rotate(' + (arm * 120) + ' 150 150)' });
      appendPolishedCapPost(armG, ctx, 150, 150 - ORBIT_R, 7.8);
      bridgeEl.appendChild(armG);
    }

    // Central 3-Screw Mirror-Polished Turbine Hub
    bridgeEl.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '17.0',
      fill: ctx.ref('bridgeSteel'), stroke: '#4A5260', 'stroke-width': '0.88'
    }));
    bridgeEl.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '15.9',
      fill: 'none', stroke: 'rgba(255,255,255,0.88)', 'stroke-width': '0.72'
    }));
    // 3 symmetric countersunk slotted screws seated in the hub webs between spokes (-30°, +90°, +210°)
    [-30, 90, 210].forEach(function (ang, idx) {
      const sp = polar(150, 150, 12.6, ang);
      appendSlottedScrew(bridgeEl, ctx, sp[0], sp[1], 2.45, ang + 24 + idx * 18, true);
    });
    // Conical radial-sunburst mirror center hub cap
    bridgeEl.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '9.8',
      fill: '#404855', stroke: 'rgba(255,255,255,0.84)', 'stroke-width': '0.68'
    }));
    bridgeEl.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '8.4',
      fill: ctx.ref('capPost'), stroke: '#424A57', 'stroke-width': '0.88'
    }));
    bridgeEl.appendChild(createSvgEl('path', {
      d: pieWedgePath(150, 150, 7.9, -130, -64) + ' ' + pieWedgePath(150, 150, 7.9, 50, 116),
      fill: 'rgba(255,255,255,0.68)'
    }));
    bridgeEl.appendChild(createSvgEl('path', {
      d: pieWedgePath(150, 150, 7.9, 142, 204) + ' ' + pieWedgePath(150, 150, 7.9, -38, 24),
      fill: 'rgba(28,34,44,0.24)'
    }));
    bridgeEl.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '7.1',
      fill: 'none', stroke: 'rgba(255,255,255,0.90)', 'stroke-width': '0.60'
    }));
    bridgeEl.appendChild(createSvgEl('circle', {
      cx: '150', cy: '150', r: '4.2',
      fill: 'none', stroke: 'rgba(54,62,74,0.20)', 'stroke-width': '0.42'
    }));

    satAssemblyG.appendChild(bridgeEl);
    dialInner.appendChild(satAssemblyG);

    // =========================================================================
    // LAYER (G): Elevated Right 120° Stepped Minute Scale Plate (r=89.5..113.2)
    //            with Vermilion (#C83228) Inverted Triangle Reference Markers at 00 · 30 · 60
    // =========================================================================
    const minutePlateG = createSvgEl('g', { id: ctx.id('minutePlate') });

    minutePlateG.appendChild(createSvgEl('path', {
      d: minPlateD, fill: 'rgba(14,19,28,0.28)', transform: 'translate(-1.3, 1.4)', 'pointer-events': 'none'
    }));
    minutePlateG.appendChild(createSvgEl('path', {
      d: arcLinePath(150, 150, 88.5, -62.5, 62.5, true),
      fill: 'none', stroke: 'rgba(14,19,28,0.18)', 'stroke-width': '2.8', 'pointer-events': 'none'
    }));
    minutePlateG.appendChild(createSvgEl('path', {
      d: minPlateD, fill: ctx.ref('plaqueSteel'), stroke: '#555E6B', 'stroke-width': '0.92', class: 'minute-plate-face'
    }));
    minutePlateG.appendChild(createSvgEl('rect', {
      x: '150', y: '35', width: '125', height: '230',
      fill: ctx.ref('verticalGrain'), opacity: '0.36',
      'clip-path': ctx.ref('minPlateClip'), 'pointer-events': 'none'
    }));
    minutePlateG.appendChild(createSvgEl('path', {
      d: arcLinePath(150, 150, 90.35, -62.0, 62.0, true),
      fill: 'none', stroke: 'rgba(255,255,255,0.94)', 'stroke-width': '0.95', 'pointer-events': 'none'
    }));

    for (let m = 0; m <= 60; m++) {
      const deg = -60 + m * 2;
      const rad = (deg * Math.PI) / 180;
      const isTen = m % 10 === 0;
      const isFive = m % 5 === 0;
      const isRefMarker = m === 0 || m === 30 || m === 60;

      if (isRefMarker) {
        // Precision CASPER Vermilion (#C83228) Inverted Triangle Reference Marker pointing inward
        // directly at the active hour lobe at 00 (-60°), 30 (0°), and 60 (+60°)!
        const tip = polar(150, 150, 90.0, deg);
        const bL = polar(150, 150, 96.4, deg - 1.85);
        const bR = polar(150, 150, 96.4, deg + 1.85);
        minutePlateG.appendChild(createSvgEl('polygon', {
          points: tip[0].toFixed(2) + ',' + tip[1].toFixed(2) + ' ' +
                  bL[0].toFixed(2) + ',' + bL[1].toFixed(2) + ' ' +
                  bR[0].toFixed(2) + ',' + bR[1].toFixed(2),
          fill: '#C83228', stroke: '#6E1812', 'stroke-width': '0.52', 'stroke-linejoin': 'round',
          class: 'min-ref-triangle'
        }));
        // Crisp short stem tick leading from triangle base to numeral
        minutePlateG.appendChild(createSvgEl('line', {
          x1: (150 + 96.8 * Math.cos(rad)).toFixed(2), y1: (150 + 96.8 * Math.sin(rad)).toFixed(2),
          x2: (150 + 99.0 * Math.cos(rad)).toFixed(2), y2: (150 + 99.0 * Math.sin(rad)).toFixed(2),
          stroke: '#C83228', 'stroke-width': '1.35', 'stroke-linecap': 'butt'
        }));
      } else {
        const rIn = 90.4;
        const rOut = isTen ? 98.4 : (isFive ? 96.2 : 94.0);
        minutePlateG.appendChild(createSvgEl('line', {
          x1: (150 + rIn * Math.cos(rad)).toFixed(2), y1: (150 + rIn * Math.sin(rad)).toFixed(2),
          x2: (150 + rOut * Math.cos(rad)).toFixed(2), y2: (150 + rOut * Math.sin(rad)).toFixed(2),
          class: isTen ? 'min-tick-quarter' : (isFive ? 'min-tick-major' : 'min-tick-minor'),
          stroke: '#12161D', 'stroke-width': isTen ? '1.52' : (isFive ? '1.02' : '0.62'), 'stroke-linecap': 'butt'
        }));
      }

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
    dialInner.appendChild(createSvgEl('path', {
      d: 'M 54,88 Q 112,42 192,50 Q 130,68 70,120 Z',
      fill: 'rgba(255,255,255,0.12)', 'pointer-events': 'none'
    }));
    dialInner.appendChild(createSvgEl('path', {
      d: 'M 64,76 Q 118,46 176,50 Q 126,60 76,96 Z',
      fill: 'rgba(255,255,255,0.08)', 'pointer-events': 'none'
    }));
    dialClickableEl.appendChild(dialInner);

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
      bridgeEl: bridgeEl,
      starWheelEl: starWheelEl,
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
      // 2.1.2: 0.1° 단위로 매 프레임 다시 그리던 것을 1° 단위로(초당 약 15번)
      parts.balEl.setAttribute('transform', 'rotate(' + Math.round(balRot) + ')');
      parts.starWheelEl.setAttribute('transform', 'rotate(' + (-gearDeg * 0.5).toFixed(2) + ')');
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
