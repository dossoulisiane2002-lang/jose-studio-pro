/**
 * JOSÉ — Mix master PRO
 */
const LunariMix = (() => {
  function bufferToWav(buffer) {
    const n = buffer.numberOfChannels;
    const sr = buffer.sampleRate;
    const len = buffer.length;
    const interleaved = new Float32Array(len * n);
    for (let ch = 0; ch < n; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < len; i++) interleaved[i * n + ch] = data[i];
    }
    const pcm = new Int16Array(len * n);
    for (let i = 0; i < interleaved.length; i++) {
      const s = Math.max(-1, Math.min(1, interleaved[i]));
      pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    const blockAlign = n * 2;
    const byteRate = sr * blockAlign;
    const dataSize = pcm.length * 2;
    const buf = new ArrayBuffer(44 + dataSize);
    const v = new DataView(buf);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, "RIFF");
    v.setUint32(4, 36 + dataSize, true);
    w(8, "WAVE");
    w(12, "fmt ");
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, n, true);
    v.setUint32(24, sr, true);
    v.setUint32(28, byteRate, true);
    v.setUint16(32, blockAlign, true);
    v.setUint16(34, 16, true);
    w(36, "data");
    v.setUint32(40, dataSize, true);
    let off = 44;
    for (let i = 0; i < pcm.length; i++, off += 2) v.setInt16(off, pcm[i], true);
    return new Blob([buf], { type: "audio/wav" });
  }

  async function renderFullTrack({ style, bpm, energy, lyrics, withVocals, durationBars, intensity = 85 }) {
    const safeBars = Math.max(2, Math.min(durationBars || LunariBeat.BARS, 8));
    const duration = LunariBeat.calcDuration(bpm, safeBars);
    const offline = new OfflineAudioContext(2, Math.ceil(duration * 44100), 44100);

    const master = offline.createGain();
    const comp = offline.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 12;
    comp.ratio.value = 4;
    comp.attack.value = 0.003;
    comp.release.value = 0.2;
    master.gain.value = 0.88 + (intensity / 100) * 0.12;
    comp.connect(master);
    master.connect(offline.destination);

    const beatBus = offline.createGain();
    const vocalBus = offline.createGain();
    beatBus.gain.value = withVocals ? 0.78 : 0.92;
    vocalBus.gain.value = withVocals ? 1.05 : 0;
    beatBus.connect(comp);
    vocalBus.connect(comp);

    const beatMeta = LunariBeat.scheduleBeat(offline, beatBus, {
      style, bpm, energy, durationBars: safeBars, intensity,
    });

    if (withVocals && lyrics) {
      LunariVocal.scheduleVocals(offline, vocalBus, {
        lyrics, bpm, style, energy, beatMeta, intensity,
      });
    }

    return offline.startRendering();
  }

  async function shareOrDownload(blob, filename) {
    const file = new File([blob], filename, { type: "audio/wav" });
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ title: "JOSÉ", files: [file] });
        return "shared";
      } catch (_) {}
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return "download";
  }

  return { renderFullTrack, bufferToWav, shareOrDownload };
})();
