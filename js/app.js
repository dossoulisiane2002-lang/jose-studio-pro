/**
 * JOSE - Studio PRO mobile
 */
(() => {
  const $ = (id) => document.getElementById(id);

  const STYLES = [
    { id: "afrobeat", label: "Afrobeat", mark: "AF" },
    { id: "amapiano", label: "Amapiano", mark: "AP" },
    { id: "drill", label: "Drill", mark: "DR" },
    { id: "trap", label: "Trap", mark: "TR" },
    { id: "rap_fr", label: "Rap FR", mark: "FR" },
    { id: "rnb", label: "RnB", mark: "RB" },
    { id: "pop", label: "Pop", mark: "PO" },
    { id: "afro_love", label: "Afro-Love", mark: "AL" },
    { id: "melancolique", label: "Sad", mark: "SD" },
    { id: "dancehall", label: "Dancehall", mark: "DH" },
  ];

  let selectedStyle = "rap_fr";
  let voiceMode = "rap";
  let lyricsSource = "auto";
  let lastBuffer = null;
  let lastBlob = null;
  let lastHook = "";
  let lastLyrics = "";
  let audioCtxUnlocked = false;
  let vizAnim = null;

  const themeEl = $("theme");
  const customLyricsEl = $("customLyrics");
  const blockCustom = $("blockCustom");
  const blockAuto = $("blockAuto");
  const langEl = $("lang");
  const bpmEl = $("bpm");
  const bpmVal = $("bpmVal");
  const intensityEl = $("intensity");
  const intensityVal = $("intensityVal");
  const energyEl = $("energy");
  const lyricsOut = $("lyricsOut");
  const producerOut = $("producerOut");
  const tiktokOut = $("tiktokOut");
  const statusEl = $("status");
  const trackTitle = $("trackTitle");
  const trackMeta = $("trackMeta");
  const btnGenerate = $("btnGenerate");
  const btnPlay = $("btnPlay");
  const btnStop = $("btnStop");
  const btnDownload = $("btnDownload");
  const btnShare = $("btnShare");
  const btnCopy = $("btnCopy");
  const disc = $("disc");
  const viz = $("viz");
  const settingsDialog = $("settingsDialog");

  function loadSettings() {
    return {
      apiUrl: localStorage.getItem("lunari_api_url") || "",
      apiKey: localStorage.getItem("lunari_api_key") || "",
    };
  }

  function saveSettings(url, key) {
    localStorage.setItem("lunari_api_url", url);
    localStorage.setItem("lunari_api_key", key);
  }

  function unlockAudio() {
    if (audioCtxUnlocked) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const c = new Ctx();
    c.resume().then(() => c.close());
    audioCtxUnlocked = true;
  }

  function setScreen(name) {
    document.querySelectorAll(".nav-item").forEach((n) => n.classList.remove("active"));
    document.querySelector(`[data-screen="${name}"]`)?.classList.add("active");
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $("screen" + name)?.classList.add("active");
  }

  function withTimeout(promise, ms, message) {
    return Promise.race([
      promise,
      new Promise((_, reject) => {
        setTimeout(() => reject(new Error(message)), ms);
      }),
    ]);
  }

  function buildStyleChips() {
    const wrap = $("styleChips");
    STYLES.forEach((s) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip-style" + (s.id === selectedStyle ? " active" : "");
      b.dataset.style = s.id;
      b.innerHTML = `<span>${s.mark}</span>${s.label}`;
      b.addEventListener("click", () => {
        selectedStyle = s.id;
        document.querySelectorAll(".chip-style").forEach((c) => c.classList.remove("active"));
        b.classList.add("active");
        const bpm = LunariLyrics.suggestedBpm(s.id);
        bpmEl.value = bpm;
        bpmVal.textContent = bpm;
      });
      wrap.appendChild(b);
    });
  }

  document.querySelectorAll(".chip-source").forEach((btn) => {
    btn.addEventListener("click", () => {
      lyricsSource = btn.dataset.source;
      document.querySelectorAll(".chip-source").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const isCustom = lyricsSource === "custom";
      blockCustom.hidden = !isCustom;
      blockAuto.hidden = isCustom;
    });
  });

  document.querySelectorAll(".chip-voice").forEach((btn) => {
    btn.addEventListener("click", () => {
      voiceMode = btn.dataset.voice;
      document.querySelectorAll(".chip-voice").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  bpmEl.addEventListener("input", () => { bpmVal.textContent = bpmEl.value; });
  intensityEl.addEventListener("input", () => { intensityVal.textContent = intensityEl.value; });

  document.querySelectorAll(".nav-item").forEach((nav) => {
    nav.addEventListener("click", () => {
      unlockAudio();
      setScreen(nav.dataset.screen);
    });
  });

  const tabMap = { lyrics: "tabLyrics", producer: "tabProducer", tiktok: "tabTiktok" };
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      $(tabMap[tab.dataset.tab])?.classList.add("active");
    });
  });

  $("btnSettings").addEventListener("click", () => {
    const s = loadSettings();
    $("apiUrl").value = s.apiUrl;
    $("apiKey").value = s.apiKey;
    settingsDialog.showModal();
  });

  settingsDialog.addEventListener("close", () => {
    saveSettings($("apiUrl").value.trim(), $("apiKey").value.trim());
  });

  $("btnClearKey").addEventListener("click", () => {
    $("apiUrl").value = "";
    $("apiKey").value = "";
    saveSettings("", "");
  });

  let deferredInstall;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstall = e;
    $("btnInstall").hidden = false;
  });

  $("btnInstall")?.addEventListener("click", async () => {
    if (!deferredInstall) return;
    deferredInstall.prompt();
    await deferredInstall.userChoice;
    $("btnInstall").hidden = true;
  });

  btnCopy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(lyricsOut.textContent);
      statusEl.textContent = "Paroles copiees";
    } catch (_) {
      statusEl.textContent = "Copie impossible sur ce navigateur";
    }
  });

  function startViz(analyser) {
    const ctx = viz.getContext("2d");
    const buf = new Uint8Array(analyser.frequencyBinCount);
    disc.classList.add("spinning");

    function draw() {
      vizAnim = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(buf);
      const w = viz.width = window.innerWidth;
      const h = viz.height = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      const bars = 48;
      const step = Math.max(1, Math.floor(buf.length / bars));
      for (let i = 0; i < bars; i++) {
        const v = buf[i * step] / 255;
        const bh = v * h * 0.25;
        const x = (i / bars) * w;
        const grad = ctx.createLinearGradient(0, h, 0, h - bh);
        grad.addColorStop(0, "rgba(220,38,38,0)");
        grad.addColorStop(1, `rgba(251,191,36,${0.2 + v * 0.5})`);
        ctx.fillStyle = grad;
        ctx.fillRect(x, h - bh, w / bars - 2, bh);
      }
    }
    draw();
  }

  function stopViz() {
    if (vizAnim) cancelAnimationFrame(vizAnim);
    vizAnim = null;
    disc.classList.remove("spinning");
    viz.getContext("2d").clearRect(0, 0, viz.width, viz.height);
  }

  btnStop.addEventListener("click", () => {
    LunariBeat.stopPlayback();
    window.speechSynthesis?.cancel();
    stopViz();
    statusEl.textContent = "Arrete";
  });

  btnPlay.addEventListener("click", async () => {
    if (!lastBuffer) return;
    unlockAudio();
    statusEl.textContent = "Lecture...";
    btnPlay.disabled = true;

    if (voiceMode === "rap" && lastLyrics) {
      const lines = LunariVocal.extractLines(lastLyrics);
      LunariVocal.speakLive(lines, langEl.value, +bpmEl.value, selectedStyle);
    }

    await LunariBeat.playBuffer(lastBuffer, startViz);
    stopViz();
    statusEl.textContent = "Termine";
    btnPlay.disabled = false;
  });

  btnDownload.addEventListener("click", async () => {
    if (!lastBlob) return;
    await LunariMix.shareOrDownload(lastBlob, `jose-${selectedStyle}-${Date.now()}.wav`);
    statusEl.textContent = "Fichier enregistre";
  });

  btnShare.addEventListener("click", async () => {
    if (!lastBlob) return;
    const r = await LunariMix.shareOrDownload(lastBlob, "jose-hit.wav");
    statusEl.textContent = r === "shared" ? "Partage" : "Telecharge";
  });

  async function generateLyrics(style, theme, lang, energy) {
    const settings = loadSettings();
    if (settings.apiKey && settings.apiUrl) {
      try {
        statusEl.textContent = "Paroles IA...";
        return await LunariLyrics.generateWithAPI(style, theme, lang, settings.apiUrl, settings.apiKey);
      } catch (e) {
        console.warn(e);
      }
    }
    return LunariLyrics.buildSong(style, theme, lang, energy);
  }

  btnGenerate.addEventListener("click", async () => {
    unlockAudio();
    const style = selectedStyle;
    const theme = themeEl?.value?.trim() || "nuit et reves";
    const lang = langEl.value;
    const bpm = +bpmEl.value;
    const energy = energyEl.value;
    const isRap = LunariLyrics.isRapStyle?.(style);
    const withVocals = voiceMode === "song" && !isRap;
    const useCustom = lyricsSource === "custom";

    if (useCustom && voiceMode !== "beat") {
      const text = customLyricsEl.value.trim();
      if (!text) {
        statusEl.textContent = "Ecris ou colle ton texte d'abord";
        customLyricsEl.focus();
        return;
      }
    }

    btnGenerate.disabled = true;
    const intensity = +intensityEl.value;
    btnGenerate.textContent = "PRODUCTION...";
    statusEl.textContent = "JOSE produit ton son...";

    try {
      let song = { lyrics: "", hook: "", meta: LunariLyrics.STYLE_META[style] };
      let durationBars = LunariBeat.BARS;

      if (voiceMode !== "beat") {
        if (useCustom) {
          lastLyrics = customLyricsEl.value.trim();
          lastHook = LunariVocal.firstLine(lastLyrics);
          song.meta = LunariLyrics.STYLE_META[style] || LunariLyrics.STYLE_META.pop;
          lyricsOut.textContent = lastLyrics;
        } else {
          song = await generateLyrics(style, theme, lang, energy);
          lastLyrics = song.lyrics;
          lastHook = song.hook;
          lyricsOut.textContent = song.lyrics;
        }
        producerOut.textContent = LunariLyrics.producerSheet(style, theme, bpm, energy, song.meta);
        tiktokOut.textContent = LunariLyrics.tiktokHook(lastHook, lang);
        durationBars = LunariVocal.estimateBars(lastLyrics);
      } else {
        lastLyrics = "";
        lastHook = "";
        lyricsOut.textContent = "(Instrumental - pas de paroles)";
        producerOut.textContent = LunariLyrics.producerSheet(style, theme, bpm, energy, song.meta);
        tiktokOut.textContent = "-";
      }

      durationBars = Math.min(durationBars, isRap ? 6 : 8);
      statusEl.textContent = withVocals ? "Mix PRO · drops · voix..." : "Beat rap rapide...";
      try {
        lastBuffer = await withTimeout(LunariMix.renderFullTrack({
          style,
          bpm,
          energy,
          intensity,
          lyrics: lastLyrics,
          withVocals: withVocals && !!lastLyrics,
          durationBars,
        }), 14000, "Rendu audio trop long");
      } catch (renderErr) {
        console.warn(renderErr);
        statusEl.textContent = "Rendu long, creation d'un beat court...";
        lastBuffer = await withTimeout(LunariMix.renderFullTrack({
          style,
          bpm,
          energy,
          intensity: Math.min(intensity, 80),
          lyrics: "",
          withVocals: false,
          durationBars: 4,
        }), 9000, "Rendu audio indisponible");
      }

      lastBlob = LunariMix.bufferToWav(lastBuffer);
      const styleLabel = STYLES.find((s) => s.id === style)?.label || style;
      trackTitle.textContent = lastHook || "JOSE Track";
      trackMeta.textContent = `${styleLabel} · ${bpm} BPM · ${intensity}% · ${Math.round(lastBuffer.duration)}s`;
      statusEl.textContent = isRap ? "RAP IA PRET · appuie sur lecture" : withVocals ? "BANGER PRET · JOSE" : "Beat PRO pret";

      btnPlay.disabled = false;
      btnStop.disabled = false;
      btnDownload.disabled = false;
      btnShare.disabled = false;
      setScreen("Track");
    } catch (err) {
      statusEl.textContent = "Erreur : " + err.message;
      console.error(err);
    } finally {
      btnGenerate.disabled = false;
      btnGenerate.innerHTML = '<span class="btn-shine"></span>PRODUIRE LE SON';
    }
  });

  buildStyleChips();
  const bpm = LunariLyrics.suggestedBpm(selectedStyle);
  bpmEl.value = bpm;
  bpmVal.textContent = bpm;

  document.body.addEventListener("touchstart", unlockAudio, { once: true });
  document.body.addEventListener("click", unlockAudio, { once: true });
})();
