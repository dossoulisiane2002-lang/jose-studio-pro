/**
 * JOSE - Voix PRO
 * Doubles, harmonies, ad-libs et timing rap plus serre.
 */
const LunariVocal = (() => {
  const ADLIBS = ["yeah", "oh", "ay", "woo", "skrr", "JOSE", "let's go"];

  function midiToFreq(n) {
    return 440 * Math.pow(2, (n - 69) / 12);
  }

  function hash(s) {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i);
    return Math.abs(h);
  }

  function isRapStyle(style) {
    return ["rap_fr", "drill", "trap"].includes(style);
  }

  function cleanLine(line) {
    return line
      .replace(/[^\w\s\u00C0-\u017F'-]/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function extractLines(lyrics, maxLines = 24) {
    const raw = lyrics.split("\n").map((l) => l.trim());
    const hasSections = raw.some((l) => /^\[.+\]$/.test(l));

    if (!hasSections) {
      return raw
        .filter((l) => l.length > 1 && !l.startsWith("(") && !/^\[.+\]$/.test(l))
        .map(cleanLine)
        .filter(Boolean)
        .slice(0, maxLines);
    }

    const lines = [];
    let inHook = false;
    for (const line of raw) {
      if (!line || line.startsWith("(")) continue;
      if (/^\[.+\]$/.test(line)) {
        inHook = /REFRAIN|HOOK|PRE|PR\u00C9|PRÃ‰/i.test(line);
        continue;
      }
      const text = cleanLine(line);
      if (text.length > 1) lines.push({ text, hook: inHook });
    }
    const hooks = lines.filter((l) => l.hook);
    const verses = lines.filter((l) => !l.hook);
    return [...hooks, ...hooks, ...hooks, ...verses].slice(0, maxLines).map((l) => l.text);
  }

  function firstLine(lyrics) {
    return extractLines(lyrics, 1)[0] || "JOSE";
  }

  function estimateBars(lyrics, minBars = 8, maxBars = 10) {
    const words = extractLines(lyrics, 70).join(" ").split(/\s+/).filter(Boolean).length;
    const bars = Math.ceil((words * 0.34 + 12) / 4);
    return Math.min(maxBars, Math.max(minBars, bars));
  }

  function getScale(style) {
    if (["melancolique", "drill", "trap", "rap_fr"].includes(style)) {
      return { intervals: [0, 2, 3, 5, 7, 8, 10, 11], root: 57 };
    }
    return { intervals: [0, 2, 4, 5, 7, 9, 11, 12], root: 60 };
  }

  function scheduleVocoderNote(ctx, dest, t, freq, dur, vol, brightness, vibrato) {
    const o = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const o3 = ctx.createOscillator();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    const f2 = ctx.createBiquadFilter();
    o.type = "sawtooth";
    o2.type = "square";
    o3.type = "triangle";
    o.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 2.01, t);
    o3.frequency.setValueAtTime(freq * 0.995, t);
    if (vibrato) {
      o.frequency.linearRampToValueAtTime(freq * 1.02, t + dur * 0.5);
      o.frequency.linearRampToValueAtTime(freq, t + dur);
    }
    f.type = "bandpass";
    f.frequency.value = 350 + brightness * 1200;
    f.Q.value = 10;
    f2.type = "lowpass";
    f2.frequency.value = 2800 + brightness * 800;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.03);
    g.gain.setValueAtTime(vol * 0.9, t + dur * 0.55);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(f);
    o2.connect(f);
    o3.connect(f);
    f.connect(f2);
    f2.connect(g);
    g.connect(dest);
    [o, o2, o3].forEach((osc) => {
      osc.start(t);
      osc.stop(t + dur + 0.08);
    });
  }

  function scheduleDouble(ctx, dest, t, freq, dur, vol) {
    scheduleVocoderNote(ctx, dest, t, freq * 1.015, dur, vol * 0.4, 0.5, false);
    scheduleVocoderNote(ctx, dest, t + 0.012, freq * 0.985, dur, vol * 0.35, 0.4, false);
  }

  function scheduleHarmony(ctx, dest, t, freq, dur, vol) {
    scheduleVocoderNote(ctx, dest, t, freq * 1.26, dur * 0.95, vol * 0.28, 0.6, true);
    scheduleVocoderNote(ctx, dest, t, freq * 1.5, dur * 0.8, vol * 0.15, 0.8, false);
  }

  function scheduleRapTransient(ctx, dest, t, vol, brightness) {
    const len = Math.floor(ctx.sampleRate * 0.035);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 900 + brightness * 1800;
    f.Q.value = 1.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    src.start(t);
  }

  function scheduleRapTone(ctx, dest, t, freq, dur, vol, brightness) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(freq, t);
    f.type = "bandpass";
    f.frequency.value = 520 + brightness * 950;
    f.Q.value = 7;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(f);
    f.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.04);
  }

  function scheduleRapVocals(ctx, dest, { lyrics, bpm, style, energy, beatMeta, intensity = 85 }) {
    const lines = extractLines(lyrics, 14);
    if (!lines.length) return;
    const { intervals, root } = getScale(style);
    const inten = (intensity || 85) / 100;
    const volMap = { low: 0.42, mid: 0.58, high: 0.72 };
    const vol = (volMap[energy] || 0.58) * (0.85 + inten * 0.2);
    const beatDur = beatMeta?.beatDur || 60 / bpm;
    const step = beatDur / (style === "drill" ? 2.35 : 2.1);
    let t = beatDur * 3;

    lines.forEach((line, li) => {
      const words = line.split(/\s+/).filter(Boolean).slice(0, 10);
      words.forEach((word, wi) => {
        if (wi % 2 === 1 && word.length < 5) {
          t += step * 0.75;
          return;
        }
        const idx = (hash(word) + li + wi) % intervals.length;
        const midi = root + intervals[idx] + [-2, 0, 2, 3][wi % 4];
        const bright = (hash(word + li) % 10) / 10;
        const hitTime = t + (wi % 4 === 2 ? beatDur * 0.04 : 0);
        const dur = Math.min(0.18, 0.065 + word.length * 0.012);
        scheduleRapTone(ctx, dest, hitTime, midiToFreq(midi), dur, vol, bright);
        scheduleRapTransient(ctx, dest, hitTime, vol * 0.12, bright);
        if (wi === words.length - 1 || wi % 5 === 0) {
          scheduleRapTone(ctx, dest, hitTime + 0.018, midiToFreq(midi) * 0.985, dur * 0.85, vol * 0.32, bright);
        }
        t += step;
      });
      t += beatDur * 0.28;
    });

    for (let i = 0; i < 5; i++) {
      const adlib = ADLIBS[i % ADLIBS.length];
      const bright = (hash(adlib) % 10) / 10;
      scheduleRapTone(ctx, dest, beatDur * (6 + i * 3), midiToFreq(root + 12 + intervals[i % intervals.length]), 0.16, vol * 0.38, bright);
    }
  }

  function scheduleVocals(ctx, dest, { lyrics, bpm, style, energy, beatMeta, intensity = 85 }) {
    const rap = isRapStyle(style);
    if (rap) {
      scheduleRapVocals(ctx, dest, { lyrics, bpm, style, energy, beatMeta, intensity });
      return;
    }
    const lines = extractLines(lyrics, rap ? 18 : 24);
    if (!lines.length) return;
    const { intervals, root } = getScale(style);
    const inten = (intensity || 85) / 100;
    const volMap = { low: 0.5, mid: 0.72, high: 0.95 };
    const vol = (volMap[energy] || 0.72) * (0.85 + inten * 0.25);
    const beatDur = beatMeta?.beatDur || 60 / bpm;
    const wordStep = rap ? beatDur / (style === "drill" ? 2.75 : 2.45) : beatDur / (energy === "high" ? 1.6 : 2);
    let t = beatDur * 3;

    lines.forEach((line, li) => {
      const words = line.split(/\s+/).filter(Boolean);
      const isHook = li < 4;
      words.forEach((word, wi) => {
        const idx = (hash(word) + li * 5 + wi * 2) % intervals.length;
        const rapPocket = rap ? [-2, 0, 0, 2, 3][(wi + li) % 5] : 0;
        const midi = root + intervals[idx] + (isHook ? 12 : 0) + rapPocket;
        const freq = midiToFreq(midi);
        const dur = rap ? Math.min(0.28, 0.07 + word.length * 0.018) : Math.min(0.55, 0.1 + word.length * 0.032);
        const bright = (hash(word + wi) % 10) / 10;
        const vib = !rap && energy !== "low" && word.length > 4;
        const swing = rap && wi % 4 === 2 ? beatDur * 0.055 : 0;
        const hitTime = t + swing;
        scheduleVocoderNote(ctx, dest, hitTime, freq, dur, vol * (isHook ? 1.1 : rap ? 0.78 : 0.95), bright, vib);
        if (rap) scheduleRapTransient(ctx, dest, hitTime, vol * 0.11, bright);
        if (energy !== "low" && (!rap || wi % 5 === 0)) scheduleDouble(ctx, dest, hitTime, freq, dur, vol);
        if (!rap && (isHook || li % 2 === 0)) scheduleHarmony(ctx, dest, hitTime, freq, dur, vol);
        if (rap && isHook && wi % 4 === 0) scheduleHarmony(ctx, dest, hitTime, freq, dur * 0.75, vol * 0.55);
        t += wordStep * (rap && /[,;:.!?]$/.test(word) ? 1.45 : 1);
      });
      t += beatDur * (rap ? 0.2 : energy === "high" ? 0.25 : 0.45);
    });

    const adCount = energy === "high" ? 10 : 6;
    for (let i = 0; i < adCount; i++) {
      const freq = midiToFreq(root + 12 + intervals[i % intervals.length]);
      const adlibTime = beatDur * (6 + i * (rap ? 2.75 : 3.5));
      scheduleVocoderNote(ctx, dest, adlibTime, freq * 1.4, 0.2, vol * 0.32, 0.9, true);
      if (rap) scheduleRapTransient(ctx, dest, adlibTime + 0.02, vol * 0.08, 0.8);
    }
  }

  function speakLive(lines, lang, bpm, style, onEnd) {
    if (!window.speechSynthesis) return false;
    window.speechSynthesis.cancel();
    const beatMs = (60 / bpm) * 1000;
    const locale = lang === "en" ? "en-US" : "fr-FR";
    let delay = beatMs * 3;
    lines.slice(0, 12).forEach((line) => {
      setTimeout(() => {
        const u = new SpeechSynthesisUtterance(line);
        u.lang = locale;
        u.rate = isRapStyle(style) ? (style === "drill" ? 1.34 : 1.24) : 1.0;
        u.pitch = style === "drill" ? 0.82 : isRapStyle(style) ? 0.95 : 1.05;
        window.speechSynthesis.speak(u);
      }, delay);
      delay += beatMs * (line.split(/\s+/).length * (isRapStyle(style) ? 0.58 : 1) + 1.5);
    });
    if (onEnd) setTimeout(onEnd, delay + 1500);
    return true;
  }

  return { scheduleVocals, extractLines, speakLive, firstLine, estimateBars };
})();
