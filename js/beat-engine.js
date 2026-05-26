/**
 * JOSÉ — Moteur beat PRO (multi-couches, drops, 808)
 */
const LunariBeat = (() => {
  const STEPS = 16;
  const BARS = 8;

  const PATTERNS = {
    drill: {
      kick: [1,0,0,0,0,0,1,0,1,0,0,1,0,0,1,0],
      snare: [0,0,0,0,1,0,0,1,0,0,0,0,1,0,0,1],
      clap: [0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0],
      hat: [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      hatOpen: [0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1],
      bass: [1,0,0,0,0,0,1,0,1,0,0,1,0,1,0,0],
      root: 36,
    },
    trap: {
      kick: [1,0,0,0,0,0,1,0,0,1,0,0,1,0,0,1],
      snare: [0,0,0,0,1,0,0,0,0,0,1,0,1,0,0,1],
      clap: [0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],
      hat: [1,0,1,0,1,0,1,1,1,0,1,1,1,0,1,0],
      hatOpen: [0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1],
      bass: [1,0,0,0,0,0,1,0,1,0,0,1,0,0,1,0],
      root: 38,
    },
    rap_fr: {
      kick: [1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,0],
      snare: [0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],
      clap: [0,0,0,0,1,0,0,0,0,0,1,0,1,0,0,0],
      hat: [1,0,1,0,1,1,0,1,1,0,1,0,1,1,0,1],
      hatOpen: [0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,0],
      bass: [1,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0],
      root: 37,
    },
    afrobeat: {
      kick: [1,0,0,1,0,0,1,0,1,0,0,0,0,1,0,1],
      snare: [0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0],
      clap: [0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],
      hat: [1,0,1,0,1,1,0,1,1,0,1,0,1,0,1,1],
      hatOpen: [0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0],
      bass: [1,0,0,0,0,0,1,0,0,1,0,0,1,0,0,0],
      root: 40,
    },
    amapiano: {
      kick: [1,0,0,0,0,0,1,0,1,0,0,0,0,0,1,0],
      snare: [0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0],
      clap: [0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0],
      hat: [0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1],
      hatOpen: [0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],
      bass: [1,0,0,0,1,0,0,1,0,0,1,0,1,0,0,1],
      root: 42,
    },
    default: {
      kick: [1,0,0,0,0,0,1,0,1,0,0,0,0,0,1,0],
      snare: [0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],
      clap: [0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],
      hat: [1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0],
      hatOpen: [0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1],
      bass: [1,0,0,0,0,0,1,0,0,0,1,0,1,0,0,0],
      root: 36,
    },
  };

  function getPattern(style) {
    if (style === "drill") return PATTERNS.drill;
    if (style === "rap_fr") return PATTERNS.rap_fr;
    if (style === "trap") return PATTERNS.trap;
    if (style === "afrobeat" || style === "afro_love" || style === "dancehall") return PATTERNS.afrobeat;
    if (style === "amapiano") return PATTERNS.amapiano;
    return PATTERNS.default;
  }

  function midiToFreq(n) {
    return 440 * Math.pow(2, (n - 69) / 12);
  }

  function sectionGain(bar, totalBars, energy, intensity) {
    const i = (intensity || 80) / 100;
    const dropStart = Math.floor(totalBars * 0.45);
    let g = energy === "high" ? 1 : energy === "low" ? 0.65 : 0.85;
    if (bar < 2) g *= 0.55;
    else if (bar < dropStart) g *= 0.8 + i * 0.1;
    else g *= 1.05 + i * 0.2;
    if (bar >= totalBars - 2) g *= 0.7;
    return g;
  }

  function scheduleKick(ctx, dest, t, vol) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(180, t);
    o.frequency.exponentialRampToValueAtTime(35, t + 0.1);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + 0.35);
  }

  function schedule808(ctx, dest, t, freq, vol, dur, slideTo) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    o.type = "sine";
    f.type = "lowpass";
    f.frequency.value = 120;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol * 0.55, t + 0.015);
    g.gain.setValueAtTime(vol * 0.45, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(f);
    f.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.1);
  }

  function scheduleSnare(ctx, dest, t, vol) {
    const len = Math.floor(ctx.sampleRate * 0.18);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 1.2;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol * 0.55, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 1800;
    f.Q.value = 0.8;
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    src.start(t);
  }

  function scheduleClap(ctx, dest, t, vol) {
    const len = Math.floor(ctx.sampleRate * 0.06);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol * 0.35, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    src.connect(g);
    g.connect(dest);
    src.start(t);
  }

  function scheduleHat(ctx, dest, t, vol, open) {
    const len = Math.floor(ctx.sampleRate * (open ? 0.12 : 0.025));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol * (open ? 0.35 : 0.22), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len / ctx.sampleRate);
    const f = ctx.createBiquadFilter();
    f.type = "highpass";
    f.frequency.value = open ? 4000 : 7000;
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    src.start(t);
  }

  function scheduleHatRoll(ctx, dest, t, vol, stepDur) {
    for (let i = 0; i < 6; i++) {
      scheduleHat(ctx, dest, t + i * (stepDur / 6), vol * 0.7, false);
    }
  }

  function schedulePad(ctx, dest, t, freq, vol, dur) {
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g = ctx.createGain();
    o1.type = "triangle";
    o2.type = "sine";
    o1.frequency.value = freq;
    o2.frequency.value = freq * 1.498;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol * 0.1, t + 0.4);
    g.gain.linearRampToValueAtTime(vol * 0.07, t + dur * 0.8);
    g.gain.linearRampToValueAtTime(0, t + dur);
    o1.connect(g);
    o2.connect(g);
    g.connect(dest);
    o1.start(t);
    o2.start(t);
    o1.stop(t + dur);
    o2.stop(t + dur);
  }

  function scheduleLead(ctx, dest, t, freq, vol, dur) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    o.type = "sawtooth";
    f.type = "lowpass";
    f.frequency.setValueAtTime(3000, t);
    f.frequency.exponentialRampToValueAtTime(800, t + dur);
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol * 0.12, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(f);
    f.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  function scheduleRiser(ctx, dest, t, dur, vol) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    o.type = "sawtooth";
    f.type = "highpass";
    f.frequency.value = 400;
    o.frequency.setValueAtTime(80, t);
    o.frequency.exponentialRampToValueAtTime(600, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol * 0.08, t + dur * 0.85);
    g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(f);
    f.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.1);
  }

  function scheduleImpact(ctx, dest, t, vol) {
    scheduleKick(ctx, dest, t, vol * 1.3);
    const len = Math.floor(ctx.sampleRate * 0.4);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 0.5;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol * 0.25, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 200;
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    src.start(t);
  }

  function calcDuration(bpm, durationBars = BARS) {
    return (STEPS * durationBars * (60 / bpm)) / 4 + 0.5;
  }

  function scheduleBeat(ctx, dest, { style, bpm, energy, durationBars = BARS, intensity = 85 }) {
    const pat = getPattern(style);
    const volMap = { low: 0.7, mid: 0.9, high: 1.15 };
    const baseVol = volMap[energy] || 0.9;
    const beatDur = 60 / bpm;
    const stepDur = beatDur / 4;
    const totalSteps = STEPS * durationBars;
    const scale = [0, 2, 3, 5, 7, 8, 10, 12];
    const dropBar = Math.floor(durationBars * 0.45);

    for (let step = 0; step < totalSteps; step++) {
      const bar = Math.floor(step / STEPS);
      const t = step * stepDur;
      const i = step % STEPS;
      const vol = baseVol * sectionGain(bar, durationBars, energy, intensity);

      if (pat.kick[i]) scheduleKick(ctx, dest, t, vol);
      if (pat.snare[i]) scheduleSnare(ctx, dest, t, vol);
      if (pat.clap?.[i]) scheduleClap(ctx, dest, t, vol);
      if (pat.hat[i]) scheduleHat(ctx, dest, t, vol, false);
      if (pat.hatOpen?.[i]) scheduleHat(ctx, dest, t, vol * 0.9, true);
      if (energy === "high" && i === 15 && bar >= dropBar) {
        scheduleHatRoll(ctx, dest, t - stepDur * 0.5, vol, stepDur);
      }

      if (pat.bass[i]) {
        const note = pat.root + scale[Math.floor(step / 4) % scale.length];
        const freq = midiToFreq(note);
        const slide = midiToFreq(note - 2);
        schedule808(ctx, dest, t, freq, vol, stepDur * 2.2, bar >= dropBar ? slide : null);
      }

      if (i === 0) {
        schedulePad(ctx, dest, t, midiToFreq(pat.root + [0, 3, 7, 10][bar % 4]), vol, beatDur * 4);
        if (bar === dropBar - 1) scheduleRiser(ctx, dest, t, beatDur * 4, vol);
        if (bar === dropBar) scheduleImpact(ctx, dest, t, vol);
      }

      if (bar >= dropBar && i % 8 === 0) {
        const leadNote = pat.root + 12 + scale[(bar + i) % scale.length];
        scheduleLead(ctx, dest, t, midiToFreq(leadNote), vol, stepDur * 3);
      }
    }

    return { beatDur, stepDur, root: pat.root, duration: calcDuration(bpm, durationBars) };
  }

  function renderBeat(opts) {
    const duration = calcDuration(opts.bpm, opts.durationBars);
    const offline = new OfflineAudioContext(2, Math.ceil(duration * 44100), 44100);
    const master = offline.createGain();
    master.gain.value = 0.9;
    master.connect(offline.destination);
    scheduleBeat(offline, master, opts);
    return offline.startRendering();
  }

  let playback = { ctx: null, sources: [], analyser: null };

  function stopPlayback() {
    playback.sources.forEach((s) => { try { s.stop(); } catch (_) {} });
    playback.sources = [];
    if (playback.ctx) {
      playback.ctx.close();
      playback.ctx = null;
      playback.analyser = null;
    }
  }

  async function playBuffer(audioBuffer, onAnalyser) {
    stopPlayback();
    const ctx = new AudioContext();
    playback.ctx = ctx;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    playback.analyser = analyser;
    const src = ctx.createBufferSource();
    src.buffer = audioBuffer;
    src.connect(analyser);
    analyser.connect(ctx.destination);
    if (onAnalyser) onAnalyser(analyser);
    playback.sources.push(src);
    return new Promise((resolve) => {
      src.onended = () => { stopPlayback(); resolve(); };
      src.start(0);
    });
  }

  return {
    BARS,
    scheduleBeat,
    renderBeat,
    calcDuration,
    getPattern,
    midiToFreq,
    playBuffer,
    stopPlayback,
    getAnalyser: () => playback.analyser,
  };
})();
