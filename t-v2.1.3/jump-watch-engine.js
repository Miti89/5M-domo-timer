/**
 * CASPER™ V2 — NO.2 BINARY Caliber Pure SVG Engine (jump-watch-engine.js)
 * CASPER Tri-Turret Jumping Hour & 6-Bit Binary Instrument (Option 6-A):
 *   1. High-density tri-turret geometry filling the bead-blasted silver dial
 *      (Hour at 84,114 | Massive Concentric-Grooved Minute at 189,117 | Seconds Collar at 129,215)
 *   2. Precision octagonal-chamfered industrial steel turret rings with recessed micro hex-socket bolts
 *   3. Minute lens interior: upper dark mechanical cavity gap above arched white minute wheel,
 *      bold radial ticks, condensed numerals, warm copper-brass roller tab peeking left, and
 *      openworked skeleton triangular steel pointer with CASPER vermilion (#C83228) tip accent
 *   4. Brushed steel small-seconds collar integrating live 6-Bit Binary minute status dots (32..1)
 *      alongside CNC-debossed ("CASPER" / "NO.2 BINARY") relief lettering & eccentric seconds well
 *   5. 4:15 (+39°) CASPER straight-fluted cylindrical industrial steel crown (0단 잠금 · 1단 ±1분 · 2단 ±5분)
 *   6. Per-mount unique SVG <defs> & DOM ID isolation (`bin_<seq>_`) + zero SVG <filter> elements
 */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const XLINK_NS = 'http://www.w3.org/1999/xlink';
  const CX = 150;
  const CY = 150;

  // High-density tri-turret geometry
  const HX = 84, HY = 114;       // Top-Left Jumping Hour Turret
  const MX = 189, MY = 117;      // Top-Right Massive Concentric-Grooved Minute Lens
  const MWY = 171;               // Rotating Minute Wheel Center Y (top edge sits ~7.5px below lens rim)
  const SX = 129, SY = 215;      // Bottom-Center Deep-Well Small Seconds & Engraved Binary Collar
  const SWX = 142, SWY = 201;    // Eccentric Rotating Small-Seconds Disc Center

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
    const sweep = ccw ? 0 : 1;
    return 'M ' + s.x.toFixed(2) + ' ' + s.y.toFixed(2) +
      ' A ' + r.toFixed(2) + ' ' + r.toFixed(2) + ' 0 ' + largeArc + ' ' + sweep + ' ' +
      e.x.toFixed(2) + ' ' + e.y.toFixed(2);
  }

  /**
   * Builds a precision-chamfered octagonal perimeter path with subtle corner bevels.
   * rotDeg = 22.5 places the 8 flat sides cleanly at N, NE, E, SE, S, SW, W, NW.
   */
  function chamferedOctagonPath(cx, cy, rVertex, rotDeg, cornerCut) {
    const pts = [];
    for (let i = 0; i < 8; i++) {
      pts.push(polar(cx, cy, rVertex, rotDeg + i * 45));
    }
    const segs = [];
    const cut = cornerCut || 0;
    for (let i = 0; i < 8; i++) {
      const prev = pts[(i + 7) % 8];
      const curr = pts[i];
      const next = pts[(i + 1) % 8];
      if (cut > 0) {
        const d1 = Math.hypot(curr.x - prev.x, curr.y - prev.y) || 1;
        const d2 = Math.hypot(next.x - curr.x, next.y - curr.y) || 1;
        const f1 = Math.min(0.28, cut / d1);
        const f2 = Math.min(0.28, cut / d2);
        const a = { x: curr.x - (curr.x - prev.x) * f1, y: curr.y - (curr.y - prev.y) * f1 };
        const b = { x: curr.x + (next.x - curr.x) * f2, y: curr.y + (next.y - curr.y) * f2 };
        segs.push((i === 0 ? 'M ' : 'L ') + a.x.toFixed(2) + ',' + a.y.toFixed(2));
        segs.push('Q ' + curr.x.toFixed(2) + ',' + curr.y.toFixed(2) + ' ' + b.x.toFixed(2) + ',' + b.y.toFixed(2));
      } else {
        segs.push((i === 0 ? 'M ' : 'L ') + curr.x.toFixed(2) + ',' + curr.y.toFixed(2));
      }
    }
    segs.push('Z');
    return segs.join(' ');
  }

  /**
   * Appends a recessed industrial countersunk micro hex-socket bolt.
   */
  function appendMicroHexBolt(parent, ctx, cx, cy, r, rotDeg) {
    const g = createSvgEl('g', { transform: 'translate(' + cx.toFixed(2) + ', ' + cy.toFixed(2) + ')' });
    // Recessed countersunk pocket
    g.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: (r + 0.55).toFixed(2),
      fill: '#2E343E', stroke: 'rgba(255,255,255,0.74)', 'stroke-width': '0.38'
    }));
    // Brushed circular bolt flange
    g.appendChild(createSvgEl('circle', {
      cx: '0', cy: '0', r: r.toFixed(2),
      fill: ctx.ref('boltHead'), stroke: '#3C434F', 'stroke-width': '0.45'
    }));
    // Crisp dark hexagonal socket recess
    const hexPts = [];
    const hr = r * 0.56;
    const baseRot = rotDeg || 30;
    for (let i = 0; i < 6; i++) {
      const a = ((baseRot + i * 60) * Math.PI) / 180;
      hexPts.push((hr * Math.cos(a)).toFixed(2) + ',' + (hr * Math.sin(a)).toFixed(2));
    }
    g.appendChild(createSvgEl('polygon', {
      points: hexPts.join(' '),
      fill: '#1D222B', stroke: 'rgba(255,255,255,0.45)', 'stroke-width': '0.26'
    }));
    g.appendChild(createSvgEl('circle', {
      cx: (-r * 0.34).toFixed(2), cy: (-r * 0.34).toFixed(2), r: (r * 0.16).toFixed(2),
      fill: 'rgba(255,255,255,0.88)'
    }));
    parent.appendChild(g);
  }

  /**
   * Builds the CASPER standard 4:15 (+39°) straight-fluted cylindrical industrial steel crown:
   *   - Straight cylindrical case tube collar (no flared trumpet neck)
   *   - Flat 45° chamfered cylindrical grip head with uniform straight machined flutes
   */
  function buildCasperFlutedCrown(ctx) {
    const CROWN_BODY_D =
      'M 295.0,136.5 L 297.0,134.5 L 309.2,134.5 L 311.4,136.7 L 311.4,163.3 L 309.2,165.5 L 297.0,165.5 L 295.0,163.5 Z';

    const crownEl = createSvgEl('g', {
      id: ctx.id('crownControl'),
      class: 'crown-control',
      transform: 'rotate(39 150 150)'
    });

    crownEl.appendChild(createSvgEl('rect', {
      class: 'crown-hit', x: '282', y: '116', width: '48', height: '68', rx: '8', fill: 'transparent'
    }));

    // Fixed inner winding stem shaft (revealed cleanly when pulled to Pos 1 & Pos 2)
    crownEl.appendChild(createSvgEl('rect', {
      id: ctx.id('crownStem'),
      x: '286.0', y: '146.0', width: '16.5', height: '8.0',
      fill: ctx.ref('crownNeck'), stroke: '#232830', 'stroke-width': '0.8'
    }));
    crownEl.appendChild(createSvgEl('line', {
      x1: '286.8', y1: '148.6', x2: '301.5', y2: '148.6',
      stroke: 'rgba(255,255,255,0.65)', 'stroke-width': '0.78'
    }));

    const crownSlideEl = createSvgEl('g', { id: ctx.id('crownSlide'), class: 'crown-slide' });

    // Pure-vector cast drop shadow under sliding crown assembly
    crownSlideEl.appendChild(createSvgEl('path', {
      d: CROWN_BODY_D,
      transform: 'translate(1.4, 2.0)',
      fill: 'rgba(14, 18, 26, 0.28)',
      'pointer-events': 'none'
    }));

    // 1. Clean straight cylindrical steel crown tube neck
    crownSlideEl.appendChild(createSvgEl('rect', {
      x: '289.2', y: '142.2', width: '6.4', height: '15.6',
      fill: ctx.ref('crownNeck'), stroke: '#2A3038', 'stroke-width': '0.85'
    }));
    crownSlideEl.appendChild(createSvgEl('line', {
      x1: '289.8', y1: '146.2', x2: '294.8', y2: '146.2',
      stroke: 'rgba(255,255,255,0.78)', 'stroke-width': '1.05', 'stroke-linecap': 'round'
    }));

    // 2. Straight cylindrical grip body with 45° chamfered corners
    crownSlideEl.appendChild(createSvgEl('path', {
      d: CROWN_BODY_D, class: 'crown-body', fill: ctx.ref('crownCyl'), stroke: '#2F353F', 'stroke-width': '1.05'
    }));

    // 3. Uniform straight horizontal machined flutes clipped cleanly to crown cylinder
    const clipG = createSvgEl('g', { 'clip-path': ctx.ref('crownClip') });
    const crownKnurlsEl = createSvgEl('g', { id: ctx.id('crownKnurls') });
    for (let i = -2; i <= 11; i++) {
      const y = 133.4 + i * 3.1;
      // Machined dark recessed flute valley
      crownKnurlsEl.appendChild(createSvgEl('rect', {
        x: '295.4', y: y.toFixed(1), width: '13.6', height: '1.15', rx: '0.45',
        fill: 'rgba(18, 22, 30, 0.66)'
      }));
      // Bright specular crown ridge top edge
      crownKnurlsEl.appendChild(createSvgEl('line', {
        x1: '295.8', y1: (y + 1.55).toFixed(1), x2: '308.6', y2: (y + 1.55).toFixed(1),
        stroke: 'rgba(255, 255, 255, 0.84)', 'stroke-width': '0.75'
      }));
    }
    clipG.appendChild(crownKnurlsEl);
    crownSlideEl.appendChild(clipG);

    // 4. Flat chamfered inner & outer steel cap lips
    crownSlideEl.appendChild(createSvgEl('polygon', {
      points: '309.2,134.5 311.4,136.7 311.4,163.3 309.2,165.5',
      fill: ctx.ref('crownCyl'), opacity: '0.86', 'pointer-events': 'none'
    }));
    crownSlideEl.appendChild(createSvgEl('line', {
      x1: '297.0', y1: '134.8', x2: '297.0', y2: '165.2',
      stroke: 'rgba(255,255,255,0.68)', 'stroke-width': '0.78'
    }));
    crownSlideEl.appendChild(createSvgEl('line', {
      x1: '309.2', y1: '134.8', x2: '309.2', y2: '165.2',
      stroke: 'rgba(255,255,255,0.84)', 'stroke-width': '0.82'
    }));
    crownSlideEl.appendChild(createSvgEl('line', {
      x1: '311.0', y1: '136.8', x2: '311.0', y2: '163.2',
      stroke: 'rgba(18,22,30,0.52)', 'stroke-width': '0.68'
    }));

    crownEl.appendChild(crownSlideEl);
    return { crownEl: crownEl, crownSlideEl: crownSlideEl, crownKnurlsEl: crownKnurlsEl, crownD: CROWN_BODY_D };
  }

  function buildJumpSvg() {
    const uid = 'bin_' + (++instanceSeq) + '_';
    const ctx = {
      uid: uid,
      id: function (name) { return uid + name; },
      ref: function (name) { return 'url(#' + uid + name + ')'; }
    };

    const svg = createSvgEl('svg', {
      viewBox: '-20 -20 340 340',
      width: '100%',
      height: '100%',
      preserveAspectRatio: 'xMidYMid meet',
      class: 'no5-svg is-jump-caliber is-binary-caliber',
      role: 'img',
      'aria-label': 'NO.2 BINARY — CASPER 팔각 터렛 점핑 아워 · 6비트 바이너리 시계'
    });

    const defs = createSvgEl('defs');
    const crownBuilt = buildCasperFlutedCrown(ctx);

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

    // Wide Radial-Sheen Circular Brushed Steel Bezel
    addLinearGrad('bezelSheen', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', '#3B4149'],
      ['14%', '#7C838E'],
      ['34%', '#DCE1E7'],
      ['50%', '#F7F9FB'],
      ['68%', '#CBD2DB'],
      ['88%', '#646B76'],
      ['100%', '#2D323A']
    ]);

    addLinearGrad('bezelCross', { x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, [
      ['0%', 'rgba(255,255,255,0.32)'],
      ['26%', 'rgba(255,255,255,0.02)'],
      ['50%', 'rgba(14,18,24,0.26)'],
      ['74%', 'rgba(255,255,255,0.04)'],
      ['100%', 'rgba(255,255,255,0.32)']
    ]);

    // Bead-Blasted Frosted Anodized Silver Front Plate
    addLinearGrad('mattePlate', { x1: '18%', y1: '8%', x2: '82%', y2: '92%' }, [
      ['0%', '#E5E8EC'], ['46%', '#D6DADF'], ['78%', '#C8CDD3'], ['100%', '#B7BDC6']
    ]);

    const pBead = createSvgEl('pattern', { id: ctx.id('beadGrain'), width: '3.6', height: '3.6', patternUnits: 'userSpaceOnUse' });
    pBead.appendChild(createSvgEl('circle', { cx: '0.9', cy: '0.9', r: '0.45', fill: 'rgba(255,255,255,0.42)' }));
    pBead.appendChild(createSvgEl('circle', { cx: '2.6', cy: '2.3', r: '0.42', fill: 'rgba(42,48,58,0.09)' }));
    pBead.appendChild(createSvgEl('circle', { cx: '1.8', cy: '3.1', r: '0.35', fill: 'rgba(255,255,255,0.28)' }));
    defs.appendChild(pBead);

    // Sculpted Tri-Lobe Island & Octagonal Turret Brushed Steel Gradients
    addLinearGrad('islandMetal', { x1: '14%', y1: '10%', x2: '86%', y2: '90%' }, [
      ['0%', '#F2F4F7'], ['38%', '#CFD4DC'], ['68%', '#AEB5BF'], ['100%', '#878E99']
    ]);

    addLinearGrad('turretRim', { x1: '12%', y1: '0%', x2: '88%', y2: '100%' }, [
      ['0%', '#4E555F'],
      ['22%', '#C9CFD7'],
      ['46%', '#F7F9FB'],
      ['70%', '#B2B9C3'],
      ['90%', '#5B626D'],
      ['100%', '#353B44']
    ]);

    addLinearGrad('turretBevelTop', { x1: '8%', y1: '4%', x2: '92%', y2: '96%' }, [
      ['0%', '#F4F7FA'], ['38%', '#D5DCE4'], ['72%', '#AEB6C2'], ['100%', '#7D8693']
    ]);

    addRadialGrad('boltHead', { cx: '34%', cy: '30%', r: '70%' }, [
      ['0%', '#FFFFFF'], ['52%', '#D6DCE5'], ['100%', '#8A93A0']
    ]);

    // Brushed flat engraved collar sheen
    addLinearGrad('collarSteel', { x1: '0%', y1: '15%', x2: '100%', y2: '85%' }, [
      ['0%', '#CBD1DA'],
      ['24%', '#E6EAF0'],
      ['52%', '#B5BCC6'],
      ['78%', '#DDE2E9'],
      ['100%', '#98A0AC']
    ]);

    addRadialGrad('whiteDisc', { cx: '45%', cy: '38%', r: '68%' }, [
      ['0%', '#FFFFFF'], ['68%', '#F4F6F8'], ['100%', '#DEE2E8']
    ]);

    // Convex optical lens glint & deep perimeter refraction shadow
    addRadialGrad('lensOptic', { cx: '38%', cy: '30%', r: '70%' }, [
      ['0%', 'rgba(255,255,255,0.28)'],
      ['48%', 'rgba(255,255,255,0.02)'],
      ['80%', 'rgba(18,22,28,0.12)'],
      ['100%', 'rgba(10,14,20,0.48)']
    ]);

    // Crown metallic gradients
    addLinearGrad('crownNeck', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', '#1E232A'], ['28%', '#9CA5B0'], ['48%', '#F8FAFC'], ['72%', '#58606C'], ['100%', '#181C22']
    ]);

    addLinearGrad('crownCyl', { x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      ['0%', '#363C46'], ['22%', '#D6DCE3'], ['42%', '#FFFFFF'], ['66%', '#A8B0BA'], ['100%', '#282E36']
    ]);

    // Clip paths (ZERO SVG <filter> elements for crisp Retina & mobile 60fps!)
    const clipDial = createSvgEl('clipPath', { id: ctx.id('dialClip') });
    clipDial.appendChild(createSvgEl('circle', { cx: CX, cy: CY, r: '123.5' }));
    defs.appendChild(clipDial);

    const clipCrown = createSvgEl('clipPath', { id: ctx.id('crownClip') });
    clipCrown.appendChild(createSvgEl('path', { d: crownBuilt.crownD }));
    defs.appendChild(clipCrown);

    const clipHour = createSvgEl('clipPath', { id: ctx.id('clipHour') });
    clipHour.appendChild(createSvgEl('circle', { cx: HX, cy: HY, r: '25.2' }));
    defs.appendChild(clipHour);

    const clipMin = createSvgEl('clipPath', { id: ctx.id('clipMin') });
    clipMin.appendChild(createSvgEl('circle', { cx: MX, cy: MY, r: '41.5' }));
    defs.appendChild(clipMin);

    const clipSec = createSvgEl('clipPath', { id: ctx.id('clipSec') });
    clipSec.appendChild(createSvgEl('circle', { cx: SX, cy: SY, r: '15.8' }));
    defs.appendChild(clipSec);

    // Balanced CNC engraving arcs along top & right-bottom of brushed collar
    // (leaving the left-bottom arc -168°..-52° dedicated cleanly to the 6-Bit Binary Dots!)
    defs.appendChild(createSvgEl('path', {
      id: ctx.id('collarTopPath'),
      d: describeArc(SX, SY, 36.8, -36, 36, false)
    }));
    defs.appendChild(createSvgEl('path', {
      id: ctx.id('collarRightPath'),
      d: describeArc(SX, SY, 36.8, 52, 174, false)
    }));

    svg.appendChild(defs);

    // Visual alarm breathing ring
    const visualAlarmRingEl = createSvgEl('circle', {
      cx: CX, cy: CY, r: '146.5', fill: 'none', class: 'visual-alarm-ring', 'stroke-width': '4'
    });
    svg.appendChild(visualAlarmRingEl);

    // 4:15 CASPER Straight-Fluted Cylindrical Industrial Steel Crown
    svg.appendChild(crownBuilt.crownEl);

    const dialClickableEl = createSvgEl('g', { class: 'dial-clickable' });

    // =========================================================================
    // LAYER (1): Wide Circular-Brushed 316L Monobloc Steel Bezel (r=142 -> 123.5)
    // =========================================================================
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '142.0', fill: ctx.ref('bezelSheen'), stroke: '#353B44', 'stroke-width': '1.35'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '141.4', fill: ctx.ref('bezelCross'), 'pointer-events': 'none'
    }));
    const bezelLatheG = createSvgEl('g', { opacity: '0.26', 'pointer-events': 'none' });
    for (let r = 125.0; r <= 140.5; r += 1.6) {
      bezelLatheG.appendChild(createSvgEl('circle', {
        cx: CX, cy: CY, r: r.toFixed(1), fill: 'none',
        stroke: r % 3.2 < 1.6 ? 'rgba(255,255,255,0.58)' : 'rgba(18,22,28,0.48)',
        'stroke-width': '0.45'
      }));
    }
    dialClickableEl.appendChild(bezelLatheG);
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '125.0', fill: 'none', stroke: 'rgba(255,255,255,0.64)', 'stroke-width': '0.9'
    }));
    dialClickableEl.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '123.5', fill: ctx.ref('mattePlate'), stroke: '#4A515B', 'stroke-width': '1.05', class: 'jump-front-plate'
    }));

    const dialInner = createSvgEl('g', { 'clip-path': ctx.ref('dialClip') });

    // Frosted Bead-Blasted Anodized Silver Micro-Grain Texture
    dialInner.appendChild(createSvgEl('circle', {
      cx: CX, cy: CY, r: '123.5', fill: ctx.ref('beadGrain'), opacity: '0.88', 'pointer-events': 'none'
    }));

    // =========================================================================
    // LAYER (2): Expanded Organic Tri-Lobe Concave-Fillet Steel Island
    // =========================================================================
    const triLobeD = [
      'M 110.2,80.5',
      'Q 128.5,92.0 148.8,69.1',
      'A 62.5,62.5 0 1,1 197.7,178.9',
      'Q 173.0,184.5 177.4,204.7',
      'A 49.5,49.5 0 1,1 80.6,204.7',
      'Q 88.5,173.5 59.0,148.4',
      'A 42.5,42.5 0 1,1 110.2,80.5',
      'Z'
    ].join(' ');

    const islandG = createSvgEl('g', { class: 'n75-tri-island' });
    // Layered pure-vector elevation shadow
    islandG.appendChild(createSvgEl('path', {
      d: triLobeD, transform: 'translate(1.6, 2.8)', fill: 'rgba(15, 20, 28, 0.16)', 'pointer-events': 'none'
    }));
    islandG.appendChild(createSvgEl('path', {
      d: triLobeD, transform: 'translate(0.9, 1.6)', fill: 'rgba(15, 20, 28, 0.22)', 'pointer-events': 'none'
    }));
    islandG.appendChild(createSvgEl('path', {
      d: triLobeD, fill: ctx.ref('islandMetal'), stroke: 'rgba(255,255,255,0.84)', 'stroke-width': '1.65', class: 'jump-turret-bezel'
    }));
    islandG.appendChild(createSvgEl('path', {
      d: triLobeD, fill: 'none', stroke: 'rgba(50,57,67,0.44)', 'stroke-width': '0.9'
    }));
    dialInner.appendChild(islandG);

    // =========================================================================
    // LAYER (3): TURRET 1 — Octagonal-Chamfered Jumping Hour Porthole (84, 114)
    // =========================================================================
    const hFrame = createSvgEl('g', { class: 'jump-turret-hour' });
    const hOctOuterD = chamferedOctagonPath(HX, HY, 40.4, 22.5, 2.2);
    const hOctBevelD = chamferedOctagonPath(HX, HY, 38.2, 22.5, 1.9);

    // Pure-vector octagonal turret shadow
    hFrame.appendChild(createSvgEl('path', {
      d: hOctOuterD, transform: 'translate(1.8, 3.2)', fill: 'rgba(14, 19, 28, 0.18)', 'pointer-events': 'none'
    }));
    hFrame.appendChild(createSvgEl('path', {
      d: hOctOuterD, transform: 'translate(0.9, 1.8)', fill: 'rgba(14, 19, 28, 0.24)', 'pointer-events': 'none'
    }));
    // Octagonal chamfered industrial steel housing
    hFrame.appendChild(createSvgEl('path', {
      d: hOctOuterD, fill: ctx.ref('turretRim'), stroke: '#353C46', 'stroke-width': '1.05', class: 'jump-turret-bezel'
    }));
    // Brushed top chamfered octagon deck + bright 45° mirror edge
    hFrame.appendChild(createSvgEl('path', {
      d: hOctBevelD, fill: ctx.ref('turretBevelTop'), stroke: 'rgba(255,255,255,0.84)', 'stroke-width': '0.82'
    }));
    // 4 micro recessed hex-socket bolts seated symmetrically at 45° diagonals
    [45, 135, 225, 315].forEach(function (deg, idx) {
      const bp = polar(HX, HY, 33.4, deg);
      appendMicroHexBolt(hFrame, ctx, bp.x, bp.y, 1.72, deg + idx * 15);
    });
    // Circular stepped optical lens well
    hFrame.appendChild(createSvgEl('circle', { cx: HX, cy: HY, r: '30.2', fill: 'none', stroke: 'rgba(255,255,255,0.72)', 'stroke-width': '0.72' }));
    hFrame.appendChild(createSvgEl('circle', { cx: HX, cy: HY, r: '29.2', fill: '#282D35', stroke: '#4A515C', 'stroke-width': '1.05' }));
    hFrame.appendChild(createSvgEl('circle', { cx: HX, cy: HY, r: '26.6', fill: '#12151B', stroke: 'rgba(255,255,255,0.36)', 'stroke-width': '0.68' }));

    const hourClipG = createSvgEl('g', { 'clip-path': ctx.ref('clipHour') });
    const hourDiskEl = createSvgEl('g', { id: ctx.id('jumpHourDisk'), class: 'jump-hour-disk' });
    hourDiskEl.appendChild(createSvgEl('circle', { cx: HX, cy: HY, r: '25.6', fill: ctx.ref('whiteDisc') }));
    const hourNumEl = createSvgEl('text', {
      id: ctx.id('jumpHourNum'),
      x: HX, y: HY + 12.2,
      'text-anchor': 'middle',
      class: 'n75-hour-num'
    });
    hourNumEl.textContent = '10';
    hourDiskEl.appendChild(hourNumEl);
    hourClipG.appendChild(hourDiskEl);
    hFrame.appendChild(hourClipG);

    // Convex magnifying glass dome reflection
    hFrame.appendChild(createSvgEl('circle', { cx: HX, cy: HY, r: '25.2', fill: ctx.ref('lensOptic'), 'pointer-events': 'none' }));
    hFrame.appendChild(createSvgEl('path', {
      d: 'M 65,101 Q 78,89 99,93 Q 83,97 69,111 Z',
      fill: 'rgba(255,255,255,0.26)', 'pointer-events': 'none'
    }));
    dialInner.appendChild(hFrame);

    // =========================================================================
    // LAYER (4): TURRET 2 — Massive Octagonal-Bolted Concentric Minute Lens (189, 117)
    // =========================================================================
    const mFrame = createSvgEl('g', { class: 'jump-turret-min' });
    const mOctOuterD = chamferedOctagonPath(MX, MY, 62.2, 22.5, 3.0);
    const mOctBevelD = chamferedOctagonPath(MX, MY, 59.6, 22.5, 2.5);

    // Pure-vector octagonal turret elevation shadow
    mFrame.appendChild(createSvgEl('path', {
      d: mOctOuterD, transform: 'translate(1.8, 3.4)', fill: 'rgba(14, 19, 28, 0.18)', 'pointer-events': 'none'
    }));
    mFrame.appendChild(createSvgEl('path', {
      d: mOctOuterD, transform: 'translate(1.0, 1.9)', fill: 'rgba(14, 19, 28, 0.24)', 'pointer-events': 'none'
    }));
    // Precision octagonal-chamfered industrial steel outer ring
    mFrame.appendChild(createSvgEl('path', {
      d: mOctOuterD, fill: ctx.ref('turretRim'), stroke: '#353C46', 'stroke-width': '1.1', class: 'jump-turret-bezel'
    }));
    mFrame.appendChild(createSvgEl('path', {
      d: mOctBevelD, fill: ctx.ref('turretBevelTop'), stroke: 'rgba(255,255,255,0.86)', 'stroke-width': '0.85'
    }));
    // 8 micro hex-socket bolts seated in the 8 octagonal corner bosses
    for (let bi = 0; bi < 8; bi++) {
      const bDeg = 22.5 + bi * 45;
      const bp = polar(MX, MY, 56.8, bDeg);
      appendMicroHexBolt(mFrame, ctx, bp.x, bp.y, 1.75, bDeg);
    }
    // Inner stepped concentric machined lathe grooves framing the circular optical window
    mFrame.appendChild(createSvgEl('circle', {
      cx: MX, cy: MY, r: '53.2', fill: ctx.ref('turretRim'), stroke: '#464E5A', 'stroke-width': '0.85'
    }));
    [51.2, 49.0, 46.8, 44.6].forEach(function (rr, idx) {
      mFrame.appendChild(createSvgEl('circle', {
        cx: MX, cy: MY, r: rr.toFixed(1), fill: 'none',
        stroke: idx % 2 === 0 ? 'rgba(26,31,38,0.52)' : 'rgba(255,255,255,0.78)',
        'stroke-width': idx % 2 === 0 ? '1.0' : '0.72'
      }));
    });
    mFrame.appendChild(createSvgEl('circle', { cx: MX, cy: MY, r: '42.4', fill: '#171B22', stroke: '#4A515C', 'stroke-width': '1.15' }));

    const minClipG = createSvgEl('g', { 'clip-path': ctx.ref('clipMin') });
    // Deep shadowed mechanical cavity visible along the upper crescent above the white minute wheel
    minClipG.appendChild(createSvgEl('circle', { cx: MX, cy: MY, r: '41.5', fill: '#1E232B' }));
    minClipG.appendChild(createSvgEl('path', {
      d: 'M 156,82 Q 189,75 224,84 L 220,93 Q 189,86 158,92 Z',
      fill: '#383F4B', opacity: '0.78'
    }));
    minClipG.appendChild(createSvgEl('circle', { cx: MX + 8, cy: MY - 35, r: '3.2', fill: '#5C6470', stroke: '#1B2027', 'stroke-width': '0.6' }));

    // Rotating Arched White Minute Wheel centered below lens at (MX, MWY = 171)
    const minWheelEl = createSvgEl('g', { id: ctx.id('jumpMinWheel') });
    minWheelEl.appendChild(createSvgEl('circle', { cx: MX, cy: MWY, r: '88.0', fill: ctx.ref('whiteDisc'), stroke: '#6E7682', 'stroke-width': '1.05' }));
    minWheelEl.appendChild(createSvgEl('circle', { cx: MX, cy: MWY, r: '45.5', fill: '#E3E6EB', stroke: 'rgba(120,128,140,0.28)', 'stroke-width': '0.7' }));

    for (let m = 0; m < 60; m++) {
      const deg = m * 6;
      const isFive = m % 5 === 0;
      const p1 = polar(MX, MWY, isFive ? 46.5 : 50.0, deg);
      const p2 = polar(MX, MWY, isFive ? 66.2 : 64.2, deg);
      minWheelEl.appendChild(createSvgEl('line', {
        x1: p1.x.toFixed(1), y1: p1.y.toFixed(1),
        x2: p2.x.toFixed(1), y2: p2.y.toFixed(1),
        stroke: '#0F1218',
        'stroke-width': isFive ? '2.25' : '1.38',
        'stroke-linecap': 'butt'
      }));
      if (isFive) {
        const pt = polar(MX, MWY, 76.5, deg);
        const t = createSvgEl('text', {
          x: pt.x.toFixed(1),
          y: (pt.y + 6.0).toFixed(1),
          'text-anchor': 'middle',
          class: 'n75-min-num',
          transform: 'rotate(' + deg.toFixed(1) + ' ' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')'
        });
        t.textContent = String(m).padStart(2, '0');
        minWheelEl.appendChild(t);
      }
    }
    minClipG.appendChild(minWheelEl);

    // Warm copper-gold brass roller/jewel tab peeking from under the left flank of the pointer
    minClipG.appendChild(createSvgEl('ellipse', {
      cx: MX - 9.2, cy: MY + 22.0, rx: '5.5', ry: '3.2',
      fill: '#D2A256', stroke: '#6E4E1E', 'stroke-width': '0.75',
      transform: 'rotate(-26 ' + (MX - 9.2) + ' ' + (MY + 22.0) + ')'
    }));
    minClipG.appendChild(createSvgEl('circle', {
      cx: MX - 11.4, cy: MY + 23.0, r: '1.1', fill: '#3B2B14'
    }));

    // Fixed Openworked Skeleton Triangular Steel Minute Pointer + Vermilion (#C83228) Tip Accent
    // Pierced triangular window lets the active black minute scale ticks shine right through!
    const ptrSkeletonD =
      'M ' + MX + ',' + (MY + 8.4) +
      ' L ' + (MX + 10.2) + ',' + (MY + 42.5) +
      ' L ' + (MX - 10.2) + ',' + (MY + 42.5) + ' Z' +
      ' M ' + MX + ',' + (MY + 17.6) +
      ' L ' + (MX - 4.4) + ',' + (MY + 28.4) +
      ' L ' + (MX + 4.4) + ',' + (MY + 28.4) + ' Z';
    const ptrTipVermilionD =
      'M ' + MX + ',' + (MY + 7.8) +
      ' L ' + (MX + 2.6) + ',' + (MY + 15.8) +
      ' L ' + (MX - 2.6) + ',' + (MY + 15.8) + ' Z';

    const ptrG = createSvgEl('g', { class: 'n75-skeleton-pointer' });
    // Pure vector openworked drop shadows
    ptrG.appendChild(createSvgEl('path', {
      d: ptrSkeletonD, 'fill-rule': 'evenodd',
      transform: 'translate(1.4, 2.3)', fill: 'rgba(18, 22, 30, 0.16)'
    }));
    ptrG.appendChild(createSvgEl('path', {
      d: ptrSkeletonD, 'fill-rule': 'evenodd',
      transform: 'translate(0.8, 1.3)', fill: 'rgba(18, 22, 30, 0.24)'
    }));
    // Brushed steel skeleton triangle frame
    ptrG.appendChild(createSvgEl('path', {
      d: ptrSkeletonD, 'fill-rule': 'evenodd',
      fill: ctx.ref('islandMetal'), stroke: '#323842', 'stroke-width': '0.95', 'stroke-linejoin': 'miter',
      class: 'n75-pointer-body'
    }));
    // Crisp 45° white bevel highlights along left outer blade & inner triangular aperture
    ptrG.appendChild(createSvgEl('line', {
      x1: (MX - 1.2).toFixed(1), y1: (MY + 14.5).toFixed(1),
      x2: (MX - 8.6).toFixed(1), y2: (MY + 40.5).toFixed(1),
      stroke: 'rgba(255,255,255,0.85)', 'stroke-width': '0.82'
    }));
    ptrG.appendChild(createSvgEl('path', {
      d: 'M ' + MX + ',' + (MY + 18.6) + ' L ' + (MX + 3.8) + ',' + (MY + 27.9) + ' L ' + (MX - 3.8) + ',' + (MY + 27.9),
      fill: 'none', stroke: 'rgba(255,255,255,0.78)', 'stroke-width': '0.58'
    }));
    // CASPER Signal Vermilion (#C83228) precision apex tip
    ptrG.appendChild(createSvgEl('path', {
      d: ptrTipVermilionD,
      fill: '#C83228', stroke: '#6E1812', 'stroke-width': '0.55', 'stroke-linejoin': 'miter',
      class: 'jump-accent-pointer'
    }));
    ptrG.appendChild(createSvgEl('line', {
      x1: (MX - 0.3).toFixed(1), y1: (MY + 9.4).toFixed(1),
      x2: (MX - 1.6).toFixed(1), y2: (MY + 14.8).toFixed(1),
      stroke: 'rgba(255,215,210,0.72)', 'stroke-width': '0.52'
    }));
    // Countersunk polished slotted steel screw seated cleanly at pointer base
    ptrG.appendChild(createSvgEl('circle', { cx: MX, cy: MY + 34.4, r: '4.7', fill: '#69717D', stroke: 'rgba(255,255,255,0.68)', 'stroke-width': '0.52' }));
    ptrG.appendChild(createSvgEl('circle', { cx: MX, cy: MY + 34.4, r: '3.9', fill: '#E8ECF1', stroke: '#383F49', 'stroke-width': '0.72' }));
    ptrG.appendChild(createSvgEl('line', {
      x1: (MX - 1.2).toFixed(1), y1: (MY + 30.8).toFixed(1), x2: (MX + 1.2).toFixed(1), y2: (MY + 38.0).toFixed(1),
      stroke: '#21262E', 'stroke-width': '1.15', class: 'jump-screw-slot'
    }));
    minClipG.appendChild(ptrG);

    // Deep upper-wall cylindrical lens shadow + subtle convex glass dome glint
    minClipG.appendChild(createSvgEl('circle', { cx: MX, cy: MY, r: '41.5', fill: ctx.ref('lensOptic'), 'pointer-events': 'none' }));
    minClipG.appendChild(createSvgEl('path', {
      d: 'M 159,97 Q 182,78 214,86 Q 189,91 165,112 Z',
      fill: 'rgba(255,255,255,0.18)', 'pointer-events': 'none'
    }));
    mFrame.appendChild(minClipG);
    dialInner.appendChild(mFrame);

    // =========================================================================
    // LAYER (5): TURRET 3 — Deep-Well Small Seconds, Octagonal Ring & 6-Bit Binary Collar
    // =========================================================================
    const sFrame = createSvgEl('g', { class: 'jump-turret-sec' });
    // Pure-vector collar elevation shadow
    sFrame.appendChild(createSvgEl('circle', {
      cx: (SX + 1.6).toFixed(1), cy: (SY + 3.0).toFixed(1), r: '46.5',
      fill: 'rgba(14, 19, 28, 0.22)', 'pointer-events': 'none'
    }));
    // Wide flat brushed-steel outer instrument collar (r=46.5)
    sFrame.appendChild(createSvgEl('circle', {
      cx: SX, cy: SY, r: '46.5', fill: ctx.ref('collarSteel'), stroke: '#4A515C', 'stroke-width': '1.05', class: 'jump-turret-bezel'
    }));
    sFrame.appendChild(createSvgEl('circle', {
      cx: SX, cy: SY, r: '45.4', fill: 'none', stroke: 'rgba(255,255,255,0.68)', 'stroke-width': '0.72'
    }));

    // CNC-Milled Debossed Steel Collar Engravings ("CASPER" top / "NO.2 BINARY" right-bottom)
    function appendEngravedCollarText(pathKey, label) {
      const href = '#' + ctx.id(pathKey);
      const hi = createSvgEl('text', { class: 'n75-collar-eng-hi', transform: 'translate(0.48, 0.48)' });
      const hiTp = createSvgEl('textPath', { href: href, startOffset: '50%', 'text-anchor': 'middle' });
      hiTp.setAttributeNS(XLINK_NS, 'xlink:href', href);
      hiTp.textContent = label;
      hi.appendChild(hiTp);
      sFrame.appendChild(hi);

      const main = createSvgEl('text', { class: 'n75-collar-eng' });
      const mainTp = createSvgEl('textPath', { href: href, startOffset: '50%', 'text-anchor': 'middle' });
      mainTp.setAttributeNS(XLINK_NS, 'xlink:href', href);
      mainTp.textContent = label;
      main.appendChild(mainTp);
      sFrame.appendChild(main);
    }
    appendEngravedCollarText('collarTopPath', 'CASPER');
    appendEngravedCollarText('collarRightPath', 'NO.2 BINARY');

    // --- 6-Bit Binary Indicator Dots integrated cleanly on Left-Bottom Collar Arc (-162°..-57°) ---
    // Displays live minute (0..59) in 6-bit binary (MSB 32 -> LSB 1) in precision instrument style!
    const binTrackG = createSvgEl('g', { class: 'binary-6bit-array' });
    // Recessed machined instrument arc channel housing the 6 binary apertures
    binTrackG.appendChild(createSvgEl('path', {
      d: describeArc(SX, SY, 39.6, -166, -52, false),
      fill: 'none', stroke: 'rgba(255,255,255,0.62)', 'stroke-width': '6.4', 'stroke-linecap': 'round'
    }));
    binTrackG.appendChild(createSvgEl('path', {
      d: describeArc(SX, SY, 39.6, -166, -52, false),
      fill: 'none', stroke: '#4A525F', 'stroke-width': '5.4', 'stroke-linecap': 'round'
    }));
    binTrackG.appendChild(createSvgEl('path', {
      d: describeArc(SX, SY, 39.6, -166, -52, false),
      fill: 'none', stroke: '#232832', 'stroke-width': '4.0', 'stroke-linecap': 'round'
    }));

    const binaryDotEls = [];
    const bitAngles = [-161, -140, -119, -98, -77, -56]; // Bit 5 (32) -> Bit 0 (1) clockwise
    for (let b = 0; b < 6; b++) {
      const bp = polar(SX, SY, 39.6, bitAngles[b]);
      // Subtle machined divider tick between MSB nibble (32,16,8) and LSB nibble (4,2,1)
      if (b === 3) {
        const m1 = polar(SX, SY, 36.2, -108.5);
        const m2 = polar(SX, SY, 43.0, -108.5);
        binTrackG.appendChild(createSvgEl('line', {
          x1: m1.x.toFixed(1), y1: m1.y.toFixed(1), x2: m2.x.toFixed(1), y2: m2.y.toFixed(1),
          stroke: 'rgba(255,255,255,0.45)', 'stroke-width': '0.65'
        }));
      }
      // Chamfered steel bezel ring for each binary dot
      binTrackG.appendChild(createSvgEl('circle', {
        cx: bp.x.toFixed(2), cy: bp.y.toFixed(2), r: '2.55',
        fill: '#181C24', stroke: 'rgba(216,222,232,0.72)', 'stroke-width': '0.52'
      }));
      const dotCore = createSvgEl('circle', {
        cx: bp.x.toFixed(2), cy: bp.y.toFixed(2), r: '1.82',
        fill: '#2B313C', stroke: '#151921', 'stroke-width': '0.35',
        class: 'binary-bit-dot'
      });
      const dotGlint = createSvgEl('circle', {
        cx: (bp.x - 0.55).toFixed(2), cy: (bp.y - 0.55).toFixed(2), r: '0.52',
        fill: 'rgba(255,255,255,0.22)', 'pointer-events': 'none'
      });
      binTrackG.appendChild(dotCore);
      binTrackG.appendChild(dotGlint);
      binaryDotEls.push({ core: dotCore, glint: dotGlint, bitMask: 1 << (5 - b) });
    }
    sFrame.appendChild(binTrackG);

    // Octagonal-chamfered inner small-seconds steel turret ring with 4 micro hex bolts
    const sOctOuterD = chamferedOctagonPath(SX, SY, 32.8, 22.5, 1.8);
    const sOctBevelD = chamferedOctagonPath(SX, SY, 31.0, 22.5, 1.5);
    sFrame.appendChild(createSvgEl('path', {
      d: sOctOuterD, transform: 'translate(0.8, 1.5)', fill: 'rgba(14,19,28,0.24)', 'pointer-events': 'none'
    }));
    sFrame.appendChild(createSvgEl('path', {
      d: sOctOuterD, fill: ctx.ref('turretRim'), stroke: '#3B414B', 'stroke-width': '0.98'
    }));
    sFrame.appendChild(createSvgEl('path', {
      d: sOctBevelD, fill: ctx.ref('turretBevelTop'), stroke: 'rgba(255,255,255,0.80)', 'stroke-width': '0.72'
    }));
    [45, 135, 225, 315].forEach(function (deg, idx) {
      const bp = polar(SX, SY, 26.2, deg);
      appendMicroHexBolt(sFrame, ctx, bp.x, bp.y, 1.48, deg + idx * 15);
    });
    sFrame.appendChild(createSvgEl('circle', { cx: SX, cy: SY, r: '22.0', fill: '#C8CED6', stroke: '#4A515C', 'stroke-width': '0.92' }));
    sFrame.appendChild(createSvgEl('circle', { cx: SX, cy: SY, r: '16.5', fill: '#1A1E26', stroke: '#323842', 'stroke-width': '1.0' }));

    // Deep optical porthole with eccentric arched silver seconds wheel
    const secClipG = createSvgEl('g', { 'clip-path': ctx.ref('clipSec') });
    secClipG.appendChild(createSvgEl('circle', { cx: SX, cy: SY, r: '15.8', fill: '#2B303A' }));

    const secDiskEl = createSvgEl('g', { id: ctx.id('jumpSecDisk') });
    secDiskEl.appendChild(createSvgEl('circle', { cx: SWX, cy: SWY, r: '26.5', fill: ctx.ref('whiteDisc'), stroke: '#7B838E', 'stroke-width': '0.8' }));
    secDiskEl.appendChild(createSvgEl('circle', { cx: SWX, cy: SWY, r: '16.5', fill: '#CFD4DC', stroke: '#8C94A0', 'stroke-width': '0.65' }));
    for (let s = 0; s < 60; s++) {
      const deg = s * 6;
      const isFive = s % 5 === 0;
      const p1 = polar(SWX, SWY, isFive ? 17.5 : 19.6, deg);
      const p2 = polar(SWX, SWY, 25.8, deg);
      secDiskEl.appendChild(createSvgEl('line', {
        x1: p1.x.toFixed(1), y1: p1.y.toFixed(1),
        x2: p2.x.toFixed(1), y2: p2.y.toFixed(1),
        stroke: isFive ? '#14181F' : 'rgba(20,24,31,0.58)',
        'stroke-width': isFive ? '1.15' : '0.58'
      }));
    }
    secClipG.appendChild(secDiskEl);

    // Subtle brushed-steel lower-left movement rim & dark micro index notch
    secClipG.appendChild(createSvgEl('path', {
      d: 'M ' + (SX - 16) + ',' + (SY + 3) + ' Q ' + (SX - 2) + ',' + (SY + 12) + ' ' + (SX + 16) + ',' + (SY + 14) +
         ' L ' + (SX + 16) + ',' + (SY + 18) + ' L ' + (SX - 16) + ',' + (SY + 18) + ' Z',
      fill: '#D8DDE4', stroke: '#4A515C', 'stroke-width': '0.65', opacity: '0.92'
    }));
    secClipG.appendChild(createSvgEl('polygon', {
      points: (SX + 2.0) + ',' + (SY - 2.0) + ' ' + (SX + 5.8) + ',' + (SY - 5.2) + ' ' + (SX + 3.8) + ',' + (SY - 6.6),
      fill: '#C83228', stroke: 'rgba(255,255,255,0.45)', 'stroke-width': '0.32'
    }));
    secClipG.appendChild(createSvgEl('circle', { cx: SX, cy: SY, r: '15.8', fill: ctx.ref('lensOptic'), 'pointer-events': 'none' }));
    sFrame.appendChild(secClipG);
    dialInner.appendChild(sFrame);

    dialClickableEl.appendChild(dialInner);

    // Subtle overall bezel crystal highlight lip
    dialClickableEl.appendChild(createSvgEl('circle', { cx: CX, cy: CY, r: '123.5', fill: 'none', stroke: 'rgba(255,255,255,0.46)', 'stroke-width': '1.2', 'pointer-events': 'none' }));
    svg.appendChild(dialClickableEl);

    return {
      uid: uid,
      svg: svg,
      dialClickableEl: dialClickableEl,
      crownEl: crownBuilt.crownEl,
      crownSlideEl: crownBuilt.crownSlideEl,
      crownKnurlsEl: crownBuilt.crownKnurlsEl,
      hourNumEl: hourNumEl,
      hourDiskEl: hourDiskEl,
      minWheelEl: minWheelEl,
      secDiskEl: secDiskEl,
      binaryDotEls: binaryDotEls,
      visualAlarmRingEl: visualAlarmRingEl
    };
  }

  function mount(containerEl, callbacks) {
    if (!containerEl) return null;
    const cb = callbacks || {};
    containerEl.innerHTML = '';
    const parts = buildJumpSvg();
    containerEl.appendChild(parts.svg);

    const crownOverlayEl = document.createElement('div');
    crownOverlayEl.id = parts.uid + 'crownTouchOverlay';
    crownOverlayEl.className = 'crown-touch-overlay';
    crownOverlayEl.setAttribute('tabindex', '0');
    crownOverlayEl.setAttribute('role', 'slider');
    crownOverlayEl.setAttribute('aria-label', '4시 용두 (0단 잠금) — 1회 클릭 1단(±1분), 2회 클릭 2단(±5분), 3회 클릭 잠금 복귀');
    containerEl.appendChild(crownOverlayEl);

    let crownPosition = 0;
    let crownVisualShift = 0;
    let pointerDragging = false;
    let touchDragging = false;
    let downClientX = 0, downClientY = 0, lastClientX = 0, lastClientY = 0;
    let dragAccum = 0, gestureStepsEmitted = 0, lockedHintEmitted = false;
    let turnTimerId = null;
    let lastHourShown = null;
    let lastBinState = '';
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
      if (!silent && typeof cb.onCrownPullChange === 'function') cb.onCrownPullChange(crownPosition);
    }

    function setCrownPulled(pulled, silent) {
      if (typeof pulled === 'number') setCrownPosition(pulled, silent);
      else setCrownPosition(pulled ? 1 : 0, silent);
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
      dragAccum += (-dy * COS39) + (-dx * SIN39 * 0.65);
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

    function update(snapshot) {
      if (!snapshot) return;
      const isTimerMode = snapshot.mode === 'pomodoro' || snapshot.mode === 'countdown' || snapshot.mode === 'stopwatch';
      const tHours = Number(snapshot.tHours) || 0;
      let displayHour;
      let fracMin;
      if (isTimerMode) {
        const rawH = typeof snapshot.rawHours === 'number'
          ? Math.max(0, Math.min(12, snapshot.rawHours))
          : Math.max(0, tHours);
        const wholeH = Math.min(12, Math.floor(rawH + 1e-6));
        displayHour = wholeH;
        fracMin = wholeH >= 12 ? 0 : Math.max(0, (rawH - wholeH) * 60);
      } else {
        const rawHour = Math.floor(tHours) % 12;
        displayHour = rawHour === 0 ? 12 : rawHour;
        fracMin = (tHours - Math.floor(tHours)) * 60;
      }
      const secSweep = Number(snapshot.secondsSweep) || 0;

      // Discrete mechanical Jumping Hour (shows 0..12h in timer modes, 1..12 in clock/demo)
      if (displayHour !== lastHourShown) {
        lastHourShown = displayHour;
        parts.hourNumEl.textContent = String(displayHour);
        parts.hourDiskEl.classList.remove('is-jumping');
        void parts.hourDiskEl.offsetWidth;
        parts.hourDiskEl.classList.add('is-jumping');
      }

      // Rotating Arched Minute Wheel — unwinds backward in countdown modes
      parts.minWheelEl.setAttribute('transform', 'rotate(' + (-fracMin * 6).toFixed(2) + ' ' + MX + ' ' + MWY + ')');

      // Eccentric Deep-Well Small Seconds Disc — rotates smoothly around offset center (SWX, SWY)
      parts.secDiskEl.setAttribute('transform', 'rotate(' + (-secSweep * 6).toFixed(2) + ' ' + SWX + ' ' + SWY + ')');

      // Live 6-Bit Binary minute readout (32, 16, 8, 4, 2, 1) on lower-left steel collar
      const binMin = Math.max(0, Math.min(63, Math.floor(fracMin + 1e-4)));
      const isBreak = snapshot.phase === 'break';
      const binStateKey = binMin + ':' + (isBreak ? 'b' : 'f');
      if (binStateKey !== lastBinState) {
        lastBinState = binStateKey;
        const onFill = isBreak ? '#2E8B6E' : '#C83228';
        const onStroke = isBreak ? '#164B3A' : '#6E1812';
        const onGlint = isBreak ? 'rgba(190,255,232,0.85)' : 'rgba(255,200,192,0.88)';
        for (let i = 0; i < parts.binaryDotEls.length; i++) {
          const item = parts.binaryDotEls[i];
          const isOn = (binMin & item.bitMask) !== 0;
          item.core.setAttribute('fill', isOn ? onFill : '#2B313C');
          item.core.setAttribute('stroke', isOn ? onStroke : '#151921');
          item.glint.setAttribute('fill', isOn ? onGlint : 'rgba(255,255,255,0.20)');
        }
      }

      parts.svg.classList.toggle('is-break-phase', isBreak);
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
      svg: parts.svg,
      render: update,
      update: update,
      triggerVisualAlarm: triggerVisualAlarm,
      setCrownPosition: setCrownPosition,
      getCrownPosition: function () { return crownPosition; },
      setCrownPulled: setCrownPulled,
      isCrownPulled: function () { return crownPosition > 0; },
      setFinish: setFinish
    };
  }

  global.JumpWatchEngine = {
    mount: mount
  };
})(typeof window !== 'undefined' ? window : globalThis);
