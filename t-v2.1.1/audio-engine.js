/**
 * NO.1 PRO — Zero-Asset Web Audio Synthesizer (audio-engine.js)
 * Synthesizes Patek 5270P Classic Gong, Crown Ratchet Click,
 * 4Hz Miyota 90S5 Mechanical Escapement ASMR, Rain, and Study Ambience.
 */
(function (global) {
  'use strict';

  let ctx = null;
  let noiseBuffer = null;
  let tickTimer = null;
  let rainNode = null;
  let rainGain = null;
  let cafeNode = null;
  let cafeGain = null;

  const settings = {
    mannerMode: false,      // 독서실 무음 (시각 알림만)
    alarmType: 'gong',      // 'gong' | 'repeater' | 'chime' | 'silent'
    tickVol: 0,             // 0..1 (4Hz mechanical escapement ASMR)
    rainVol: 0,             // 0..1
    cafeVol: 0,             // 0..1
    ambienceActive: true    // v1.7.3: white noise plays only while a timer is running (app gates this)
  };

  // 2.0.1: 화이트 노이즈 원본(3초 분량)은 첫 소리 때 한꺼번에 만들면 버벅이므로,
  // 앱이 켜진 뒤 한가한 틈에 조금씩 미리 만들어 두고 첫 소리 때는 복사만 한다.
  const NOISE_RATE = 48000;
  const NOISE_LEN = NOISE_RATE * 3;
  const NOISE_CHUNK = 12000;
  let noiseData = null;
  let noiseFilled = 0;
  const noiseState = [0, 0, 0, 0, 0, 0, 0];
  function fillNoise(upTo) {
    if (!noiseData) noiseData = new Float32Array(NOISE_LEN);
    const end = Math.min(NOISE_LEN, upTo);
    let b0 = noiseState[0], b1 = noiseState[1], b2 = noiseState[2], b3 = noiseState[3], b4 = noiseState[4], b5 = noiseState[5], b6 = noiseState[6];
    for (let i = noiseFilled; i < end; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      noiseData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }
    noiseState[0] = b0; noiseState[1] = b1; noiseState[2] = b2; noiseState[3] = b3; noiseState[4] = b4; noiseState[5] = b5; noiseState[6] = b6;
    noiseFilled = Math.max(noiseFilled, end);
  }
  function prepareNoiseInIdle() {
    if (noiseFilled >= NOISE_LEN) return;
    const idle = global.requestIdleCallback || function (fn) { return setTimeout(fn, 30); };
    idle(function () {
      fillNoise(noiseFilled + NOISE_CHUNK);
      if (noiseFilled < NOISE_LEN) prepareNoiseInIdle();
    });
  }

  function ensureContext() {
    if (!ctx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (ctx && !noiseBuffer) {
      fillNoise(NOISE_LEN); // 미리 만들어 둔 만큼은 건너뛰고 남은 부분만
      const buf = ctx.createBuffer(1, NOISE_LEN, NOISE_RATE);
      if (typeof buf.copyToChannel === 'function') buf.copyToChannel(noiseData, 0);
      else buf.getChannelData(0).set(noiseData);
      noiseBuffer = buf;
    }
    return ctx;
  }

  /**
   * Single Patek Philippe 5270P style classic gong strike
   */
  function strikeClassicGong(type, delaySec) {
    if (settings.mannerMode) return;
    const ac = ensureContext();
    if (!ac) return;
    const t0 = ac.currentTime + (delaySec || 0);
    const baseFreq = type === 'high' ? 783.99 : 523.25; // G5 / C5
    const partials = [
      [1.000, 0.34, 2.00],
      [2.756, 0.16, 1.15],
      [5.404, 0.07, 0.58],
      [8.933, 0.025, 0.28]
    ];

    const master = ac.createGain();
    master.gain.setValueAtTime(0.75, t0);
    master.connect(ac.destination);

    partials.forEach(([ratio, amp, decay]) => {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * ratio, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(amp, t0 + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
      osc.connect(g);
      g.connect(master);
      osc.start(t0);
      osc.stop(t0 + decay + 0.05);
    });
  }

  function playMinuteRepeaterDemo(dateObj) {
    if (settings.mannerMode) return false;
    const d = dateObj || new Date();
    const h = (d.getHours() % 12) || 12;
    const q = Math.floor(d.getMinutes() / 15);
    const remM = d.getMinutes() % 15;
    // Concise aesthetic cadence (max 4 low + quarters + up to 3 high for pleasant desk use)
    const lowCount = Math.min(h, 4);
    let offset = 0;
    for (let i = 0; i < lowCount; i++) {
      strikeClassicGong('low', offset);
      offset += 0.42;
    }
    offset += 0.25;
    for (let i = 0; i < Math.min(q, 3); i++) {
      strikeClassicGong('low', offset);
      strikeClassicGong('high', offset + 0.18);
      offset += 0.5;
    }
    if (remM > 0) {
      offset += 0.15;
      for (let i = 0; i < Math.min(remM, 3); i++) {
        strikeClassicGong('high', offset);
        offset += 0.34;
      }
    }
    return true;
  }

  function playSessionCompleteAlarm(opts) {
    if (settings.mannerMode || settings.alarmType === 'silent') return false;
    if (settings.alarmType === 'repeater') {
      const o = opts || {};
      return playHarmonicRepeater({
        mode: 'complete',
        leadDelaySec: typeof o.leadDelaySec === 'number' ? o.leadDelaySec : 0.04,
        silentAudio: Boolean(o.silentAudio),
        onStart: o.onStart,
        onStrike: o.onStrike,
        onComplete: o.onComplete
      });
    }
    if (settings.alarmType === 'chime') {
      strikeClassicGong('high', 0);
      strikeClassicGong('high', 0.45);
      return true;
    }
    // Classic 5270P double cadence: low → high → low → high
    strikeClassicGong('low', 0);
    strikeClassicGong('high', 0.24);
    strikeClassicGong('low', 0.95);
    strikeClassicGong('high', 1.19);
    return true;
  }

  function playCrownRatchet() {
    if (settings.mannerMode) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.022);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  function playCrownPull(isPulled) {
    if (settings.mannerMode) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'triangle';
    if (isPulled) {
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(2200, now + 0.026);
    } else {
      osc.frequency.setValueAtTime(1650, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.032);
    }
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  // 4Hz Miyota 90S5 Mechanical Escapement Micro-Tick (8 beats / sec)
  let tickBeatParity = 0;
  function emitEscapementBeat() {
    if (settings.mannerMode || settings.tickVol <= 0.005) return;
    const ac = ensureContext();
    if (!ac || ac.state !== 'running') return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const bp = ac.createBiquadFilter();
    const g = ac.createGain();
    tickBeatParity = 1 - tickBeatParity;
    osc.type = 'square';
    osc.frequency.setValueAtTime(tickBeatParity ? 3400 : 2950, now);
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(tickBeatParity ? 4200 : 3700, now);
    bp.Q.setValueAtTime(3.2, now);
    const amp = settings.tickVol * 0.045;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(amp, now + 0.0015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.011);
    osc.connect(bp);
    bp.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.014);
  }

  function syncEscapementLoop() {
    const shouldRun = !settings.mannerMode && settings.ambienceActive !== false && settings.tickVol > 0.005;
    if (shouldRun && !tickTimer) {
      ensureContext();
      tickTimer = setInterval(emitEscapementBeat, 125); // 8 Hz (4 Hz double-beat)
    } else if (!shouldRun && tickTimer) {
      clearInterval(tickTimer);
      tickTimer = null;
    }
  }

  function syncAmbientChannel(kind, vol) {
    const effective = (settings.mannerMode || settings.ambienceActive === false) ? 0 : vol;
    if (effective <= 0.005) {
      if (kind === 'rain' && rainNode) {
        try { rainNode.stop(); } catch (e) {}
        rainNode = null;
        rainGain = null;
      }
      if (kind === 'cafe' && cafeNode) {
        try { cafeNode.stop(); } catch (e) {}
        cafeNode = null;
        cafeGain = null;
      }
      return;
    }
    const ac = ensureContext();
    if (!ac || !noiseBuffer) return;

    if (kind === 'rain') {
      if (!rainNode) {
        const src = ac.createBufferSource();
        src.buffer = noiseBuffer;
        src.loop = true;
        const lp = ac.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1150;
        const hp = ac.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 160;
        const g = ac.createGain();
        g.gain.value = effective * 0.35;
        src.connect(lp);
        lp.connect(hp);
        hp.connect(g);
        g.connect(ac.destination);
        src.start();
        rainNode = src;
        rainGain = g;
      } else if (rainGain) {
        rainGain.gain.setTargetAtTime(effective * 0.35, ac.currentTime, 0.08);
      }
    } else if (kind === 'cafe') {
      if (!cafeNode) {
        const src = ac.createBufferSource();
        src.buffer = noiseBuffer;
        src.loop = true;
        const bp = ac.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 460;
        bp.Q.value = 0.65;
        const g = ac.createGain();
        g.gain.value = effective * 0.28;
        src.connect(bp);
        bp.connect(g);
        g.connect(ac.destination);
        src.start();
        cafeNode = src;
        cafeGain = g;
      } else if (cafeGain) {
        cafeGain.gain.setTargetAtTime(effective * 0.28, ac.currentTime, 0.08);
      }
    }
  }

  // =========================================================================
  // NO.8 HARMONIC — F.P. Journe Flat Steel Gong & Minute Repeater Synthesizer
  // Zero-Asset physical modeling: 40mm steel case bus + 0.42s procedural IR,
  // 6-partial inharmonic shimmer pairs, Poli Noir hammer transient, choke physics
  // =========================================================================
  let harmonicBus = null;
  let lastHarmonicVoice = { low: null, high: null };
  let activeHarmonicVoices = [];
  let harmonicRepeaterSession = null;

  function buildProceduralCaseImpulse(ac, durationSec) {
    const dur = durationSec || 0.42;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const ir = ac.createBuffer(2, len, ac.sampleRate);
    // Deterministic subtle early reflections (thin steel case + wooden desk)
    const earlyMs = [3.2, 7.8, 13.5, 21.0, 31.4];
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      let lpState = 0;
      for (let i = 0; i < len; i++) {
        const t = i / ac.sampleRate;
        const env = Math.exp(-t * 9.8);
        const white = (Math.random() * 2 - 1);
        // Gentle warm lowpass damping on late desk tail
        const alpha = 0.28 + 0.45 * Math.exp(-t * 14);
        lpState = lpState + alpha * (white - lpState);
        data[i] = lpState * env * 0.28;
      }
      for (let e = 0; e < earlyMs.length; e++) {
        const idx = Math.floor(((earlyMs[e] + ch * 1.1) / 1000) * ac.sampleRate);
        if (idx > 0 && idx < len) {
          data[idx] += (e % 2 === 0 ? 1 : -1) * (0.42 / (e + 1));
        }
      }
    }
    return ir;
  }

  function ensureHarmonicBus(ac) {
    if (!ac) return null;
    if (harmonicBus && harmonicBus.ac === ac) return harmonicBus;

    const input = ac.createGain();
    input.gain.value = 1.0;

    const hp = ac.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 280;
    hp.Q.value = 0.707;

    const hs = ac.createBiquadFilter();
    hs.type = 'highshelf';
    hs.frequency.value = 2800;
    hs.gain.value = 2.5;

    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 12;
    comp.ratio.value = 3;
    comp.attack.value = 0.003;
    comp.release.value = 0.14;

    const dryGain = ac.createGain();
    dryGain.gain.value = 0.85;

    const wetGain = ac.createGain();
    wetGain.gain.value = 0.15;

    const convolver = ac.createConvolver();
    convolver.buffer = buildProceduralCaseImpulse(ac, 0.42);

    input.connect(hp);
    hp.connect(hs);
    hs.connect(comp);
    comp.connect(dryGain);
    comp.connect(convolver);
    convolver.connect(wetGain);
    dryGain.connect(ac.destination);
    wetGain.connect(ac.destination);

    harmonicBus = { ac: ac, input: input };
    return harmonicBus;
  }

  function pruneExpiredHarmonicVoices(now) {
    activeHarmonicVoices = activeHarmonicVoices.filter(function (v) {
      return v.endTime > now;
    });
  }

  /**
   * Single flat steel gong strike (40mm steel case · E6 / A6 perfect fourth)
   */
  function strikeHarmonicGong(pitchKind, delaySec, velocity) {
    if (settings.mannerMode) return;
    const ac = ensureContext();
    if (!ac) return;
    const bus = ensureHarmonicBus(ac);
    if (!bus) return;

    const kind = pitchKind === 'high' ? 'high' : 'low';
    const t0 = ac.currentTime + Math.max(0, Number(delaySec) || 0);
    pruneExpiredHarmonicVoices(ac.currentTime);

    // Perfect 4th high register: Low = E6 (1318.5 Hz), High = A6 (1760.0 Hz)
    const nominalFreq = kind === 'high' ? 1760.0 : 1318.5;
    const baseFreq = nominalFreq + (Math.random() * 2 - 1) * 0.6; // ±0.6 Hz mechanical liveliness
    const baseVel = Math.max(0.15, Math.min(1.25, Number(velocity) || 1.0));
    const vel = baseVel * (0.96 + Math.random() * 0.08); // ±4% velocity variation

    // Physical Hammer Re-Strike Choke Damping on previous ringing same-pitch gong
    const prev = lastHarmonicVoice[kind];
    if (prev && prev.endTime > t0 - 0.02) {
      const tChokeStart = Math.max(ac.currentTime, t0 - 0.015);
      const tChokeEnd = tChokeStart + 0.018;
      try {
        prev.voiceGain.gain.setValueAtTime(prev.baseGain, tChokeStart);
        prev.voiceGain.gain.linearRampToValueAtTime(Math.max(0.0001, prev.baseGain * 0.35), tChokeEnd);
      } catch (e) {}
    }

    const voiceGain = ac.createGain();
    const voiceBaseGain = 0.82 * vel;
    voiceGain.gain.setValueAtTime(voiceBaseGain, t0);
    voiceGain.connect(bus.input);

    const maxDecay = 2.45;
    const voiceRec = {
      kind: kind,
      voiceGain: voiceGain,
      baseGain: voiceBaseGain,
      startTime: t0,
      endTime: t0 + maxDecay + 0.08
    };
    lastHarmonicVoice[kind] = voiceRec;
    activeHarmonicVoices.push(voiceRec);

    // 6-partial non-integer inharmonic steel gong spectrum + detuned shimmer pair
    const partials = [
      [1.0000, 0.340, 2.40],
      [1.0016, 0.110, 2.15],
      [2.0140, 0.150, 1.30],
      [2.9820, 0.095, 0.72],
      [4.3350, 0.045, 0.32],
      [6.1900, 0.020, 0.12]
    ];

    for (let i = 0; i < partials.length; i++) {
      const ratio = partials[i][0];
      const amp = partials[i][1];
      const decay = partials[i][2];
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * ratio, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(amp, t0 + 0.001);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
      osc.connect(g);
      g.connect(voiceGain);
      osc.start(t0);
      osc.stop(t0 + decay + 0.04);
    }

    // Poli Noir Steel Hammer Strike Transient — Layer 1: Bandpass metal contact click (6400 Hz, Q=4.0, 7ms)
    if (noiseBuffer) {
      const clickSrc = ac.createBufferSource();
      clickSrc.buffer = noiseBuffer;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(6400, t0);
      bp.Q.setValueAtTime(4.0, t0);
      const cg = ac.createGain();
      cg.gain.setValueAtTime(0.0001, t0);
      cg.gain.linearRampToValueAtTime(0.16, t0 + 0.0008);
      cg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.007);
      clickSrc.connect(bp);
      bp.connect(cg);
      cg.connect(voiceGain);
      const randOff = Math.random() * Math.max(0.1, noiseBuffer.duration - 0.05);
      clickSrc.start(t0, randOff, 0.015);
    }

    // Poli Noir Steel Hammer Strike Transient — Layer 2: Impact ping (5800 Hz -> 4100 Hz, 9ms)
    const pingOsc = ac.createOscillator();
    const pingGain = ac.createGain();
    pingOsc.type = 'sine';
    pingOsc.frequency.setValueAtTime(5800, t0);
    pingOsc.frequency.exponentialRampToValueAtTime(4100, t0 + 0.009);
    pingGain.gain.setValueAtTime(0.0001, t0);
    pingGain.gain.linearRampToValueAtTime(0.065, t0 + 0.0008);
    pingGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.009);
    pingOsc.connect(pingGain);
    pingGain.connect(voiceGain);
    pingOsc.start(t0);
    pingOsc.stop(t0 + 0.014);
  }

  /**
   * 9:30–10:00 Repeater Slide Lever Winding Clicks (4 ratchet ticks 2500->3300Hz @ 38ms + spring release @ +55ms)
   */
  function playRepeaterSlide() {
    if (settings.mannerMode) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;

    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.038;
      const freq = 2500 + (800 / 3) * i;
      const osc = ac.createOscillator();
      const bp = ac.createBiquadFilter();
      const g = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.52, t + 0.014);
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(freq * 1.15, t);
      bp.Q.setValueAtTime(2.6, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.085, t + 0.0012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.016);
      osc.connect(bp);
      bp.connect(g);
      g.connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.02);
    }

    // Spring release detent click 55ms after the 4th ratchet tick
    const tRel = now + 3 * 0.038 + 0.055;
    const rOsc = ac.createOscillator();
    const rGain = ac.createGain();
    rOsc.type = 'triangle';
    rOsc.frequency.setValueAtTime(3600, tRel);
    rOsc.frequency.exponentialRampToValueAtTime(1150, tRel + 0.02);
    rGain.gain.setValueAtTime(0.0001, tRel);
    rGain.gain.linearRampToValueAtTime(0.11, tRel + 0.001);
    rGain.gain.exponentialRampToValueAtTime(0.0001, tRel + 0.024);
    rOsc.connect(rGain);
    rGain.connect(ac.destination);
    rOsc.start(tRel);
    rOsc.stop(tRel + 0.028);
  }

  function buildHarmonicCadence(mode, dateObj) {
    const events = [];
    const jitter = function () { return (Math.random() * 2 - 1) * 0.005; }; // ±5ms humanizing jitter

    if (mode === 'complete') {
      // Short celebratory session-complete cadence: Low -> High -> 0.42s -> Low -> High
      events.push({ kind: 'low',  timeSec: 0 });
      events.push({ kind: 'high', timeSec: 0.21 + jitter() });
      events.push({ kind: 'low',  timeSec: 0.63 + jitter() });
      events.push({ kind: 'high', timeSec: 0.84 + jitter() });
      return events;
    }

    // Authentic 12-hour Minute Repeater cadence (Hours -> Quarters -> Minutes)
    const d = dateObj instanceof Date ? dateObj : new Date();
    const hours = (d.getHours() % 12) || 12;
    const quarters = Math.floor(d.getMinutes() / 15);
    const remMin = d.getMinutes() % 15;

    let cursor = 0;
    for (let h = 0; h < hours; h++) {
      events.push({ kind: 'low', timeSec: Math.max(0, cursor + (h === 0 ? 0 : jitter())) });
      cursor += 0.48;
    }
    if (quarters > 0) {
      cursor += 0.36;
      for (let q = 0; q < quarters; q++) {
        const qStart = cursor + jitter();
        events.push({ kind: 'low',  timeSec: Math.max(0, qStart) });
        events.push({ kind: 'high', timeSec: Math.max(0, qStart + 0.21 + jitter()) });
        cursor += 0.54;
      }
    }
    if (remMin > 0) {
      cursor += (quarters > 0 ? 0.34 : 0.36);
      for (let m = 0; m < remMin; m++) {
        events.push({ kind: 'high', timeSec: Math.max(0, cursor + jitter()) });
        cursor += 0.37;
      }
    }
    return events;
  }

  function stopHarmonicRepeater() {
    const sess = harmonicRepeaterSession;
    harmonicRepeaterSession = null;

    if (sess && Array.isArray(sess.timers)) {
      for (let i = 0; i < sess.timers.length; i++) {
        clearTimeout(sess.timers[i]);
      }
      sess.timers.length = 0;
    }

    // Smoothly mute any currently ringing harmonic gong voices to prevent clicks/overlap
    if (ctx && activeHarmonicVoices.length > 0) {
      const now = ctx.currentTime;
      for (let i = 0; i < activeHarmonicVoices.length; i++) {
        try {
          const vg = activeHarmonicVoices[i].voiceGain.gain;
          if (typeof vg.cancelScheduledValues === 'function') vg.cancelScheduledValues(now);
          vg.setTargetAtTime(0.0001, now, 0.015);
        } catch (e) {}
      }
    }
    activeHarmonicVoices = [];
    lastHarmonicVoice.low = null;
    lastHarmonicVoice.high = null;

    if (sess && !sess.completed) {
      sess.completed = true;
      if (typeof sess.onComplete === 'function') {
        try { sess.onComplete({ cancelled: true }); } catch (e) {}
      }
    }
    return Boolean(sess);
  }

  function isHarmonicRepeaterPlaying() {
    return Boolean(harmonicRepeaterSession && !harmonicRepeaterSession.completed);
  }

  /**
   * Play F.P. Journe Harmonic Minute Repeater cadence with ms-accurate visual callbacks.
   * When settings.mannerMode is true (or opts.silentAudio is true), audio is suppressed
   * while onStart / onStrike / onComplete still run on the exact mechanical cadence.
   */
  function playHarmonicRepeater(opts) {
    const o = opts || {};
    stopHarmonicRepeater();

    const mode = o.mode === 'complete' ? 'complete' : 'time';
    const leadSec = typeof o.leadDelaySec === 'number' && o.leadDelaySec >= 0 ? o.leadDelaySec : 0;
    const events = buildHarmonicCadence(mode, o.date);
    if (!events.length) return false;

    const silentAudio = Boolean(settings.mannerMode || o.silentAudio || (mode === 'complete' && settings.alarmType === 'silent'));
    if (!silentAudio) {
      ensureContext();
    }

    const sess = {
      mode: mode,
      timers: [],
      completed: false,
      onComplete: typeof o.onComplete === 'function' ? o.onComplete : null
    };
    harmonicRepeaterSession = sess;

    if (typeof o.onStart === 'function') {
      try { o.onStart({ mode: mode, total: events.length, silent: silentAudio }); } catch (e) {}
    }

    const total = events.length;
    for (let i = 0; i < total; i++) {
      const ev = events[i];
      const scheduledSec = leadSec + ev.timeSec;
      const idx = i;
      const tid = setTimeout(function () {
        if (harmonicRepeaterSession !== sess || sess.completed) return;
        if (!silentAudio) {
          strikeHarmonicGong(ev.kind, 0.045, 1.0);
        }
        if (typeof o.onStrike === 'function') {
          try { o.onStrike({ kind: ev.kind, index: idx, total: total }); } catch (e) {}
        }
      }, Math.max(0, Math.round(scheduledSec * 1000)));
      sess.timers.push(tid);
    }

    const lastSec = leadSec + events[total - 1].timeSec;
    const endTid = setTimeout(function () {
      if (harmonicRepeaterSession !== sess || sess.completed) return;
      sess.completed = true;
      harmonicRepeaterSession = null;
      if (typeof sess.onComplete === 'function') {
        try { sess.onComplete({ cancelled: false }); } catch (e) {}
      }
    }, Math.max(120, Math.round((lastSec + 0.52) * 1000)));
    sess.timers.push(endTid);

    return true;
  }

  /**
   * NO.4 DELTA (Calibre CD04) Column-Wheel Chronograph Pusher & Slide-Rule Micro-Tick Audio.
   * @param {'start'|'reset'|'bezel'} kind
   */
  function playChronoPusher(kind) {
    if (settings.mannerMode) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;

    if (kind === 'bezel') {
      // Subtle bidirectional E6B slide-rule brushed-steel micro-tick
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2100, now);
      osc.frequency.exponentialRampToValueAtTime(1420, now + 0.0045);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.030, now + 0.0007);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.005);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.007);
      return;
    }

    if (kind === 'reset') {
      // 4h Reset Pusher: firmer heart-cam reset hammer metallic snap
      const bodyOsc = ac.createOscillator();
      const bodyGain = ac.createGain();
      bodyOsc.type = 'triangle';
      bodyOsc.frequency.setValueAtTime(1250, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(560, now + 0.016);
      bodyGain.gain.setValueAtTime(0.0001, now);
      bodyGain.gain.linearRampToValueAtTime(0.125, now + 0.0012);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
      bodyOsc.connect(bodyGain);
      bodyGain.connect(ac.destination);
      bodyOsc.start(now);
      bodyOsc.stop(now + 0.022);

      const tSnap = now + 0.007;
      const snapOsc = ac.createOscillator();
      const snapGain = ac.createGain();
      snapOsc.type = 'triangle';
      snapOsc.frequency.setValueAtTime(2650, tSnap);
      snapOsc.frequency.exponentialRampToValueAtTime(1280, tSnap + 0.011);
      snapGain.gain.setValueAtTime(0.0001, tSnap);
      snapGain.gain.linearRampToValueAtTime(0.095, tSnap + 0.0009);
      snapGain.gain.exponentialRampToValueAtTime(0.0001, tSnap + 0.013);
      snapOsc.connect(snapGain);
      snapGain.connect(ac.destination);
      snapOsc.start(tSnap);
      snapOsc.stop(tSnap + 0.016);

      if (noiseBuffer) {
        const nSrc = ac.createBufferSource();
        nSrc.buffer = noiseBuffer;
        const bp = ac.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(2600, tSnap);
        bp.Q.setValueAtTime(3.0, tSnap);
        const ng = ac.createGain();
        ng.gain.setValueAtTime(0.0001, tSnap);
        ng.gain.linearRampToValueAtTime(0.14, tSnap + 0.001);
        ng.gain.exponentialRampToValueAtTime(0.0001, tSnap + 0.012);
        nSrc.connect(bp);
        bp.connect(ng);
        ng.connect(ac.destination);
        const randOff = Math.random() * Math.max(0.1, noiseBuffer.duration - 0.05);
        nSrc.start(tSnap, randOff, 0.018);
      }
      return;
    }

    // Default ('start'): 2h Start/Stop Pusher — crisp column-wheel double mechanical click
    const p1Osc = ac.createOscillator();
    const p1Gain = ac.createGain();
    p1Osc.type = 'triangle';
    p1Osc.frequency.setValueAtTime(1850, now);
    p1Osc.frequency.exponentialRampToValueAtTime(920, now + 0.008);
    p1Gain.gain.setValueAtTime(0.0001, now);
    p1Gain.gain.linearRampToValueAtTime(0.095, now + 0.0009);
    p1Gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.010);
    p1Osc.connect(p1Gain);
    p1Gain.connect(ac.destination);
    p1Osc.start(now);
    p1Osc.stop(now + 0.013);

    // Delayed +10ms column-wheel pillar latch engagement click
    const tLatch = now + 0.010;
    const p2Osc = ac.createOscillator();
    const p2Bp = ac.createBiquadFilter();
    const p2Gain = ac.createGain();
    p2Osc.type = 'triangle';
    p2Osc.frequency.setValueAtTime(3250, tLatch);
    p2Osc.frequency.exponentialRampToValueAtTime(1620, tLatch + 0.014);
    p2Bp.type = 'bandpass';
    p2Bp.frequency.setValueAtTime(3100, tLatch);
    p2Bp.Q.setValueAtTime(2.8, tLatch);
    p2Gain.gain.setValueAtTime(0.0001, tLatch);
    p2Gain.gain.linearRampToValueAtTime(0.135, tLatch + 0.001);
    p2Gain.gain.exponentialRampToValueAtTime(0.0001, tLatch + 0.015);
    p2Osc.connect(p2Bp);
    p2Bp.connect(p2Gain);
    p2Gain.connect(ac.destination);
    p2Osc.start(tLatch);
    p2Osc.stop(tLatch + 0.018);

    if (noiseBuffer) {
      const nSrc = ac.createBufferSource();
      nSrc.buffer = noiseBuffer;
      const hp = ac.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(5200, tLatch);
      hp.Q.setValueAtTime(3.4, tLatch);
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.0001, tLatch);
      ng.gain.linearRampToValueAtTime(0.11, tLatch + 0.0007);
      ng.gain.exponentialRampToValueAtTime(0.0001, tLatch + 0.007);
      nSrc.connect(hp);
      hp.connect(ng);
      ng.connect(ac.destination);
      const randOff = Math.random() * Math.max(0.1, noiseBuffer.duration - 0.05);
      nSrc.start(tLatch, randOff, 0.012);
    }
  }

  function updateSettings(partial) {
    Object.assign(settings, partial || {});
    syncEscapementLoop();
    syncAmbientChannel('rain', settings.rainVol);
    syncAmbientChannel('cafe', settings.cafeVol);
  }

  function stopAllAmbience() {
    settings.tickVol = 0;
    settings.rainVol = 0;
    settings.cafeVol = 0;
    syncEscapementLoop();
    syncAmbientChannel('rain', 0);
    syncAmbientChannel('cafe', 0);
  }

  global.ChronoAudio = {
    settings,
    ensureContext,
    prepareNoiseInIdle,
    strikeClassicGong,
    playMinuteRepeaterDemo,
    playSessionCompleteAlarm,
    strikeHarmonicGong,
    playRepeaterSlide,
    playHarmonicRepeater,
    stopHarmonicRepeater,
    isHarmonicRepeaterPlaying,
    playChronoPusher,
    playCrownRatchet,
    playCrownPull,
    updateSettings,
    stopAllAmbience
  };
})(typeof window !== 'undefined' ? window : globalThis);
