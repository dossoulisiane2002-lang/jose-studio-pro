/**
 * LUNARI AI - Moteur de paroles
 * Generation locale amelioree + API optionnelle.
 */
const LunariLyrics = (() => {
  const STYLE_META = {
    afrobeat: { bpm: 100, vibe: "chaleureux, dansant, percussions africaines", ref: "Burna Boy, Wizkid" },
    amapiano: { bpm: 112, vibe: "log drum, piano melodique, groove sud-africain", ref: "Kabza De Small" },
    drill: { bpm: 142, vibe: "sombre, glacial, 808 lourde, flows saccades", ref: "Central Cee, Pop Smoke" },
    trap: { bpm: 140, vibe: "dark, hi-hats rapides, melodies hypnotiques", ref: "Future, Metro Boomin" },
    rap_fr: { bpm: 92, vibe: "flow technique, multisyllabiques, punchlines, rue francaise", ref: "Ninho, Damso" },
    rnb: { bpm: 78, vibe: "sensuel, harmonies, groove lent", ref: "SZA, Chris Brown" },
    pop: { bpm: 118, vibe: "commercial, hook memorable, radio-ready", ref: "Dua Lipa, The Weeknd" },
    afro_love: { bpm: 95, vibe: "romantique afro, doux et dansant", ref: "Rema, Ayra Starr" },
    melancolique: { bpm: 72, vibe: "pluie, solitude, piano lo-fi", ref: "Bon Iver, Luidji" },
    dancehall: { bpm: 98, vibe: "energique, riddim, ete", ref: "Vybz Kartel, Shenseea" },
    gospel: { bpm: 88, vibe: "spirituel, choeurs, elevation", ref: "Kirk Franklin" },
    lofi: { bpm: 82, vibe: "chill, vinyl crackle, etude", ref: "Nujabes" },
  };

  const HOOKS_FR = [
    "J'arrive de loin, j'ai la lune dans le viseur",
    "On veut la paix mais le monde veut nos nerfs",
    "J'ai mis mes peines dans le coffre du moteur",
    "Sous les neons, j'avance sans demander l'heure",
    "Ils parlaient fort, maintenant j'entends le silence",
    "La nuit me connait, elle protege mes distances",
  ];

  const HOOKS_EN = [
    "Came from the dark with the moon in sight",
    "I want peace but the world wants smoke",
    "Put my pain in the trunk and drove",
    "Under the lights, I don't ask for time",
    "They talked loud, now I only hear silence",
    "The night knows me, it guards my distance",
  ];

  const RAP_IMAGES_FR = {
    ambition: ["contrats", "vitrine", "sommet", "vision", "terrain", "mission"],
    rue: ["hall", "sirene", "bitume", "bloc", "neons", "grille"],
    love: ["absence", "message", "parfum", "promesse", "silence", "vertige"],
    nuit: ["lune", "phares", "ombre", "pluie", "minuit", "etoiles"],
    default: ["memoire", "rage", "doute", "trace", "avenir", "courage"],
  };

  const RAP_IMAGES_EN = {
    ambition: ["contracts", "vision", "summit", "mission", "pressure", "profit"],
    street: ["sirens", "concrete", "block", "neons", "corner", "shadows"],
    love: ["absence", "message", "perfume", "promise", "silence", "distance"],
    night: ["moon", "headlights", "rain", "midnight", "stars", "echoes"],
    default: ["memory", "hunger", "doubt", "future", "pressure", "courage"],
  };

  const RHYME_BANK_FR = [
    ["viseur", "lueur", "rancoeur", "hauteur"],
    ["mission", "pression", "vision", "collision"],
    ["silence", "distance", "avance", "puissance"],
    ["beton", "saison", "raison", "horizon"],
    ["memoire", "victoire", "miroir", "territoire"],
  ];

  const RHYME_BANK_EN = [
    ["sight", "night", "fight", "light"],
    ["mission", "vision", "collision", "decision"],
    ["silence", "guidance", "violence", "distance"],
    ["road", "code", "mode", "load"],
    ["pressure", "measure", "treasure", "forever"],
  ];

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function sample(arr, n) {
    const copy = [...arr];
    const out = [];
    while (copy.length && out.length < n) {
      out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
    }
    return out;
  }

  function normalizeTheme(theme) {
    return (theme || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function themePool(theme, lang) {
    const t = normalizeTheme(theme);
    const bank = lang === "en" ? RAP_IMAGES_EN : RAP_IMAGES_FR;
    if (/ambition|boss|money|succes|success|million|cash|sommet/.test(t)) return bank.ambition;
    if (/rue|street|bloc|quartier|hood|drill|bitume/.test(t)) return bank.rue || bank.street;
    if (/love|coeur|toxic|amour|baby|elle|lui/.test(t)) return bank.love;
    if (/nuit|night|lune|moon|pluie|minuit/.test(t)) return bank.nuit || bank.night;
    return bank.default;
  }

  function isRapStyle(style) {
    return ["rap_fr", "drill", "trap"].includes(style);
  }

  function buildRapVerse(theme, lang, style, lines = 8) {
    const images = themePool(theme, lang);
    const rhymes = sample(lang === "en" ? RHYME_BANK_EN : RHYME_BANK_FR, Math.ceil(lines / 2));
    const drill = style === "drill";
    const trap = style === "trap";
    const out = [];

    for (let i = 0; i < lines; i++) {
      const rhyme = rhymes[Math.floor(i / 2)]?.[i % 4] || pick(rhymes.flat());
      const a = pick(images);
      const b = pick(images);
      if (lang === "en") {
        const templates = [
          `I turn ${a} into pressure, every bar got ${rhyme}`,
          `No sleep in the city, I been married to the ${rhyme}`,
          `They count my scars, I count routes, still I move with ${rhyme}`,
          `${drill ? "Mask low" : "Head high"}, cold flow, I make silence feel like ${rhyme}`,
          `Lost a few friends but I never lost the ${rhyme}`,
          `${trap ? "808 shake" : "Pen game sharp"}, I put ${b} in the ${rhyme}`,
        ];
        out.push(pick(templates));
      } else {
        const templates = [
          `J'change la ${a} en medaille, chaque mesure a son ${rhyme}`,
          `Pas dormi dans la ville, j'ai negocie avec la ${rhyme}`,
          `Ils comptent mes fautes, moi mes routes, j'avance en ${rhyme}`,
          `${drill ? "Capuche basse" : "Tete haute"}, flow froid, le silence devient ${rhyme}`,
          `Perdu des proches, jamais perdu la ${rhyme}`,
          `${trap ? "La 808 tremble" : "Stylo precis"}, je mets ${b} dans mon ${rhyme}`,
        ];
        out.push(pick(templates));
      }
    }
    return out;
  }

  function buildMelodicVerse(theme, lang, n = 4) {
    const t = theme.toLowerCase();
    const fr = [
      `Dans la ${t}, j'marche seul sous les neons`,
      "Les messages lus, plus de reponses au telephone",
      "J'compte les heures, le temps passe en slow motion",
      "Tout ce qu'on a bati retombe en emotion",
      "La ville respire, moi j'etouffe dans le silence",
      "Tes souvenirs collent comme une addiction",
      "J'voulais le ciel, on a fini en tempete",
      "Meme les etoiles mentent quand la nuit est complete",
    ];
    const en = [
      `In the ${t}, I'm walking alone`,
      "Read receipts, you never pick up the phone",
      "Counting hours, time moving slow",
      "Everything we built starting to go",
      "City breathing, I'm drowning in quiet",
      "Memories stick like I can't deny it",
      "Wanted the sky, ended up in the storm",
      "Even the stars lie when the night gets warm",
    ];
    return sample(lang === "en" ? en : fr, n);
  }

  function buildSong(style, theme, lang, energy) {
    const meta = STYLE_META[style] || STYLE_META.pop;
    const hook = lang === "en" ? pick(HOOKS_EN) : pick(HOOKS_FR);
    const rap = isRapStyle(style);
    const verseSize = rap ? 8 : 4;
    const v1 = rap ? buildRapVerse(theme, lang, style, verseSize) : buildMelodicVerse(theme, lang, verseSize);
    const v2 = rap ? buildRapVerse(theme, lang, style, verseSize) : buildMelodicVerse(theme, lang, verseSize);
    const pre =
      lang === "en"
        ? ["I keep the pain tucked low", "New scars, same code", "Tonight I take what's mine"]
        : ["J'garde la peine sous le manteau", "Nouvelles cicatrices, meme code", "Ce soir je prends ce qui est a moi"];
    const bridge =
      lang === "en"
        ? ["If the lights go out", "I still know my route", "No fear in my mouth", "Only truth coming out"]
        : ["Si les lumieres s'eteignent", "Je connais encore ma route", "Plus de peur dans la bouche", "Que du vrai qui ressort"];
    const outro =
      lang === "en" ? ["Fade out...", "JOSE on the track"] : ["Fade out...", "JOSE sur le beat"];

    const sections = [];
    sections.push(`[INTRO - ${meta.vibe}]\n(${lang === "en" ? "tight ad-libs, cold intro" : "ad-libs courts, intro froide"})\n`);
    sections.push(`[COUPLET 1${rap ? " - 8 mesures, flow technique" : ""}]\n${v1.join("\n")}\n`);
    sections.push(`[PRE-REFRAIN]\n${pre.join("\n")}\n`);
    sections.push(`[REFRAIN - HOOK]\n${hook}\n${hook}\n(${lang === "en" ? "repeat x2" : "repete x2"})\n`);
    sections.push(`[COUPLET 2${rap ? " - variations, punchlines" : ""}]\n${v2.join("\n")}\n`);
    sections.push(`[REFRAIN]\n${hook}\n`);
    sections.push(`[PONT]\n${bridge.join("\n")}\n`);
    sections.push(`[OUTRO]\n${outro.join("\n")}`);

    return {
      lyrics: sections.join("\n"),
      hook,
      meta,
      energy,
    };
  }

  function producerSheet(style, theme, bpm, energy, meta) {
    const drums =
      style === "drill"
        ? "Kick lourd, snare decalage drill, hats en rolls 1/32, silences strategiques"
        : style === "rap_fr"
          ? "Kick sec, clap centre, hats propres, variations toutes les 4 mesures"
          : style === "amapiano"
            ? "Log drum dominant, shakers legers, kick soft"
            : style === "afrobeat" || style === "afro_love"
              ? "Percussions congas/shaker, kick punchy, clap large"
              : "808 sub, trap hats, snare sec";

    const rapTips = isRapStyle(style)
      ? "\nRap performance :\n- 2 a 4 syllabes d'attaque avant le temps fort\n- Doubles legeres sur fins de phrases\n- Ad-libs courts entre les mesures, pas sur chaque ligne\n- Hook plus simple que les couplets pour rester memorable\n"
      : "";

    return `BPM : ${bpm}
Ambiance : ${meta.vibe}
Energie : ${energy}
Theme : ${theme}

Instruments :
- Basse / 808 selon style
- Synth pad atmospherique
- Lead melodique (${meta.ref})
- ${style === "amapiano" ? "Piano log drum + keys" : "Piano ou pluck selon vibe"}

Batterie : ${drums}

Structure beat :
Intro 4 mesures -> Couplet 16 -> Hook 8 -> Drop -> Pont 8 -> Outro
${rapTips}
Mix :
- Voix upfront, compression legere
- Sidechain sur kick
- Reverb courte sur ad-libs
- Master -8 LUFS cible streaming

References : ${meta.ref}`;
  }

  function tiktokHook(hook, lang) {
    const ideas =
      lang === "en"
        ? [
            `POV: ${hook} (15 sec)`,
            `Duet this bar: "${hook}"`,
            "Cut on the 808 drop, then repeat the last word",
          ]
        : [
            `POV : ${hook} (15 sec)`,
            `Duo sur la phase : "${hook}"`,
            "Cut au drop 808, puis repete le dernier mot",
          ];
    return ideas.join("\n\n");
  }

  function systemPrompt(style, lang) {
    const rap = isRapStyle(style);
    return `Tu es JOSE, directeur artistique rap/pop urbain et topliner professionnel. Tu ecris en ${lang === "en" ? "anglais" : lang === "franglais" ? "franglais moderne naturel" : "francais moderne"}.
Objectif: paroles originales, memorables, performables en studio.
${rap ? "Priorite rap: rimes internes, multisyllabiques, assonances, punchlines claires, flow respirable, aucune phrase generique." : "Priorite chanson: refrain simple, images fortes, emotion nette, lignes chantables."}
Evite les cliches vides, evite de copier un artiste existant, garde une structure propre avec tags [SECTION].`;
  }

  async function generateWithAPI(style, theme, lang, apiUrl, apiKey) {
    const prompt = `${systemPrompt(style, lang)}

Style: ${style}
Theme: ${theme}
Structure obligatoire:
[INTRO]
[COUPLET 1] ${isRapStyle(style) ? "16 lignes, schemas de rimes AABB puis ABAB, variations de flow" : "8 lignes"}
[PRE-REFRAIN]
[REFRAIN] 4 lignes simples, repetables, tres accrocheuses
[COUPLET 2] ${isRapStyle(style) ? "16 lignes, plus personnel, 4 punchlines fortes" : "8 lignes"}
[PONT]
[OUTRO]

Ajoute quelques indications courtes entre parentheses pour ad-libs, doubles ou pauses.`;

    const res = await fetch(`${apiUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt(style, lang) },
          { role: "user", content: prompt },
        ],
        temperature: isRapStyle(style) ? 0.86 : 0.78,
        presence_penalty: 0.35,
        frequency_penalty: 0.25,
      }),
    });

    if (!res.ok) throw new Error(`API ${res.status}`);
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content || "";
    const hookMatch = text.match(/\[REFRAIN[^\]]*\]\s*([\s\S]*?)(?=\n\[|\n\n\[|$)/i);
    const hook = hookMatch ? hookMatch[1].split("\n").find((l) => l.trim() && !l.trim().startsWith("("))?.trim() : "";
    return { lyrics: text, hook: hook || pick(lang === "en" ? HOOKS_EN : HOOKS_FR), meta: STYLE_META[style] || STYLE_META.pop };
  }

  return {
    STYLE_META,
    buildSong,
    producerSheet,
    tiktokHook,
    generateWithAPI,
    suggestedBpm(style) {
      return (STYLE_META[style] || STYLE_META.pop).bpm;
    },
    isRapStyle,
  };
})();
