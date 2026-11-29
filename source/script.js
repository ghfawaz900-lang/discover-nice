/* =========================================================
   DISCOVER NICE — script.js
   Pure vanilla JavaScript · no libraries · works offline
   ========================================================= */
(() => {
  "use strict";

  /* ---------- Helpers ---------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // Wikimedia Commons image URL (resized by the server)
  const wiki = (file, width = 900) =>
    "https://commons.wikimedia.org/wiki/Special:FilePath/" +
    encodeURIComponent(file.replace(/ /g, "_")) + "?width=" + width;

  const store = {
    get(key, fallback) { try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ } }
  };

  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  /* Offline illustration: a Riviera-style SVG used behind every photo.
     If a photo cannot load (no internet), this illustration stays visible. */
  const PALETTES = {
    sea:     ["#5fb3f0", "#1f6fd1", "#0b2545"],
    old:     ["#f4b942", "#e07a3f", "#13315c"],
    art:     ["#8ecae6", "#5b5fc7", "#0b2545"],
    hill:    ["#9be3c5", "#22a06b", "#0b2545"],
    food:    ["#ffd28a", "#e63946", "#7a1f2b"],
    green:   ["#c9e7a7", "#5c9b4a", "#20402a"],
    sweet:   ["#ffe8c2", "#f4b942", "#9c5b17"],
    carnival:["#ff9ad5", "#e63946", "#3d1a6e"],
    night:   ["#5f6fd6", "#13315c", "#050d1c"]
  };
  function illustration(theme = "sea", icon = "🌊") {
    const [c1, c2, c3] = PALETTES[theme] || PALETTES.sea;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400' preserveAspectRatio='xMidYMid slice'>
      <defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${c1}'/><stop offset='.62' stop-color='${c2}'/><stop offset='1' stop-color='${c3}'/></linearGradient></defs>
      <rect width='400' height='400' fill='url(#g)'/>
      <circle cx='300' cy='95' r='46' fill='#fff' opacity='.28'/><circle cx='300' cy='95' r='28' fill='#fff' opacity='.45'/>
      <path d='M0 280 Q50 262 100 280 T200 280 T300 280 T400 280 V400 H0Z' fill='#fff' opacity='.13'/>
      <path d='M0 318 Q50 300 100 318 T200 318 T300 318 T400 318 V400 H0Z' fill='#fff' opacity='.13'/>
      <path d='M0 356 Q50 338 100 356 T200 356 T300 356 T400 356 V400 H0Z' fill='#fff' opacity='.13'/>
      <text x='200' y='225' font-size='120' text-anchor='middle'>${icon}</text></svg>`;
    const data = encodeURIComponent(svg.replace(/\s+/g, " ")).replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29");
    return `url("data:image/svg+xml;charset=utf-8,${data}")`;
  }

  // Builds a .media element: illustration background + real photo on top
  function mediaHTML(img, alt, theme, icon, extra = "") {
    return `<div class="media" style='background-image:${illustration(theme, icon)}'>
      <img loading="lazy" src="${img}" alt="${alt}" onerror="this.classList.add('img-failed')" />${extra}</div>`;
  }

  /* =========================================================
     DATA
     ========================================================= */
  const PLACES = [
    {
      id: "promenade", fr: "Promenade des Anglais", en: "The Walkway of the English", icon: "🌴", theme: "sea",
      badge: "🌊 Seafront",
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/Promenade_des_Anglais_in_Nice.jpg/1280px-Promenade_des_Anglais_in_Nice.jpg",
      short: "A 7 km seaside boulevard along the Baie des Anges, lined with palm trees and the famous blue chairs.",
      long: "The most famous street of Nice follows the curve of the Baie des Anges (Bay of Angels). In the 19th century, wealthy English visitors spent the winter in Nice and helped finance this coastal path — hence its name. Today, locals and tourists walk, run, cycle and relax here, facing the turquoise Mediterranean.",
      facts: ["📏 About 7 km long", "🪑 Iconic blue chairs — “les chaises bleues”", "🏨 Home of the legendary Hôtel Negresco (1913)", "🎭 Route of the Carnival parades"]
    },
    {
      id: "vieux", fr: "Vieux Nice", en: "The Old Town", icon: "🏘️", theme: "old",
      badge: "🏛️ Historic",
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Cathedrale_Sainte-Reparate_Nice.jpg/1280px-Cathedrale_Sainte-Reparate_Nice.jpg",
      short: "A maze of narrow streets, ochre and pink façades, baroque churches and lively markets.",
      long: "Vieux Nice is the historic heart of the city. Its narrow alleys hide baroque churches, small squares, artisans and street-food stalls selling hot socca. Every morning, the Cours Saleya hosts a colourful flower and food market — a true symbol of Niçois life.",
      facts: ["💐 Cours Saleya flower & food market", "⛪ Cathédrale Sainte-Réparate (17th century)", "🎨 Italian-style colourful façades", "🥙 The best place to taste socca"]
    },
    {
      id: "matisse", fr: "Musée Matisse", en: "The Matisse Museum", icon: "🖼️", theme: "art",
      badge: "🎨 Art",
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Mus%C3%A9e_Matisse_Nice_Front.jpg/1280px-Mus%C3%A9e_Matisse_Nice_Front.jpg",
      short: "A red Genoese villa in the olive groves of Cimiez, dedicated to the painter Henri Matisse.",
      long: "Henri Matisse lived in Nice from 1917 until his death in 1954, fascinated by its light. Opened in 1963 in the 17th-century Villa des Arènes in Cimiez, the museum holds one of the world's largest collections of his works — from early paintings to his famous colourful paper cut-outs.",
      facts: ["🏡 Located in the 17th-century Villa des Arènes", "🖌️ Almost 600 works by Matisse", "🫒 Surrounded by an olive grove and Roman ruins", "📅 Opened in 1963"]
    },
    {
      id: "chateau", fr: "Colline du Château", en: "Castle Hill", icon: "⛰️", theme: "hill",
      badge: "🌄 Viewpoint",
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Hafen_von_Nizza.jpg/1280px-Hafen_von_Nizza.jpg",
      short: "A green hilltop park with a waterfall and the most breathtaking panorama over Nice.",
      long: "This hill was once the site of Nice's medieval castle, destroyed in 1706 under King Louis XIV. Today it is a shady park with an artificial waterfall, ruins and viewpoints. From the top you can see the Baie des Anges on one side and the port of Nice on the other.",
      facts: ["📐 About 92 metres high", "💦 Famous artificial waterfall", "🛗 Reachable by stairs or a lift", "📸 Best panoramic photo spot of the city"]
    }
  ];

  const FOODS = [
    {
      fr: "Salade Niçoise", type: "Entrée · Salad", icon: "🥗", theme: "green", level: "⏱️ 15 min",
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Salade_nicoise.jpg/1280px-Salade_nicoise.jpg",
      desc: "The famous salad of Nice: a colourful mix of fresh tomatoes, hard-boiled eggs, black Niçoise olives and anchovies or tuna, dressed with olive oil.",
      tags: ["🍅 Tomatoes", "🥚 Eggs", "🫒 Olives", "🐟 Tuna / anchovies"]
    },
    {
      fr: "Socca", type: "Street food", icon: "🥞", theme: "sweet", level: "⏱️ 10 min",
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Socca_a_Nice.jpg/1280px-Socca_a_Nice.jpg",
      desc: "A thin, crispy pancake made from chickpea flour, water and olive oil, baked in a very hot oven and eaten with black pepper — the iconic snack of Vieux Nice.",
      tags: ["🌾 Chickpea flour", "🫒 Olive oil", "🧂 Black pepper", "🔥 Wood oven"]
    },
    {
      fr: "Ratatouille", type: "Plat · Main dish", icon: "🍆", theme: "food", level: "⏱️ 1 h",
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Ratatouille.jpg/1280px-Ratatouille.jpg",
      desc: "Born in Nice, this slow-cooked Provençal stew of summer vegetables is full of sunshine — tomatoes, courgettes, aubergines and peppers with garlic and herbs.",
      tags: ["🍅 Tomatoes", "🥒 Courgettes", "🍆 Aubergines", "🫑 Peppers"]
    },
    {
      fr: "Tarte Tropézienne", type: "Dessert", icon: "🍰", theme: "sweet", level: "⏱️ 2 h",
      img: "https://upload.wikimedia.org/wikipedia/commons/1/18/Tarte_Tropezienne.jpg",
      desc: "The star dessert of the French Riviera, created in Saint-Tropez in 1955: a soft brioche topped with pearl sugar and filled with a light vanilla cream.",
      tags: ["🍞 Brioche", "🍦 Vanilla cream", "✨ Pearl sugar", "🌸 Orange blossom"]
    }
  ];

  const CULTURE = [
    {
      id: "carnaval", tab: "Carnaval de Nice", icon: "🎭", theme: "carnival", sub: "Every February",
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Carnaval_de_Nice_1914_char_de_Sa_Majest%C3%A9_Carnaval_XLII.jpg/1280px-Carnaval_de_Nice_1914_char_de_Sa_Majest%C3%A9_Carnaval_XLII.jpg",
      title: "Le Carnaval de Nice",
      text: "One of the biggest carnivals in the world! For two weeks every winter, giant colourful floats parade through the city, each year around a different theme. The King of Carnival rules the festivities before being symbolically burned at the end.",
      highlights: [
        ["🌸", "La Bataille de Fleurs", "Performers on flower-covered floats throw thousands of flowers to the crowd."],
        ["👑", "Sa Majesté Carnaval", "A giant King figure leads the parade — a tradition centuries old."],
        ["🎉", "A long history", "The Carnival of Nice is mentioned as early as 1294."]
      ]
    },
    {
      id: "traditions", tab: "Local traditions", icon: "🏺", theme: "old", sub: "La vie niçoise",
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/La_place_Mass%C3%A9na_au_cr%C3%A9puscule_%28Nice%29_%285957148887%29.jpg/1280px-La_place_Mass%C3%A9na_au_cr%C3%A9puscule_%28Nice%29_%285957148887%29.jpg",
      title: "Local traditions",
      text: "The Niçois are proud of their identity, shaped by centuries of Italian and Provençal history. Life here is lived outdoors: in markets, on terraces and on sunny squares like the elegant Place Masséna with its red façades.",
      highlights: [
        ["🗣️", "Le Niçard", "Nice has its own traditional language, Niçard, still seen on street signs in Vieux Nice."],
        ["⚪", "La pétanque", "A friendly game of throwing metal balls, played in parks and squares."],
        ["🎶", "Nice Jazz Festival", "Created in 1948 — one of the very first jazz festivals in the world."]
      ]
    },
    {
      id: "art", tab: "Art & museums", icon: "🎨", theme: "art", sub: "City of artists",
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Mus%C3%A9e_Matisse_Nice_Front.jpg/1280px-Mus%C3%A9e_Matisse_Nice_Front.jpg",
      title: "Art & museums",
      text: "The light and colours of Nice have inspired great artists. The city counts many museums — from Matisse and Chagall to modern and contemporary art — making it one of the most artistic cities in France.",
      highlights: [
        ["🖼️", "Musée Matisse", "A huge collection of works by Henri Matisse in Cimiez."],
        ["✨", "Musée Marc Chagall", "The national museum dedicated to Chagall's biblical paintings."],
        ["🔷", "MAMAC & École de Nice", "Modern art by Yves Klein, Arman and other artists of the “School of Nice”."]
      ]
    }
  ];

  const QUIZ = [
    { q: "Where is Nice located?", a: "On the French Riviera, in south-east France", o: ["On the Atlantic coast of Brittany", "In Normandy, on the English Channel", "Near Paris, on the Seine"], e: "Nice is on the Côte d'Azur (French Riviera), close to Monaco and Italy." },
    { q: "What is the famous seaside promenade of Nice called?", a: "La Promenade des Anglais", o: ["La Croisette", "Les Champs-Élysées", "Le Quai d'Orsay"], e: "The 7 km Promenade des Anglais runs along the Baie des Anges. La Croisette is in Cannes!" },
    { q: "What is Socca made from?", a: "Chickpea flour", o: ["Wheat flour and butter", "Mashed potatoes", "Rice flour and milk"], e: "Socca is a thin pancake of chickpea flour, water and olive oil, baked in a hot oven." },
    { q: "Which museum is famous in Nice?", a: "Le Musée Matisse", o: ["Le Musée du Louvre", "Le Musée d'Orsay", "Le Centre Pompidou"], e: "The Musée Matisse in Cimiez honours Henri Matisse, who lived in Nice for almost 40 years." },
    { q: "What is the Carnaval de Nice?", a: "A huge winter festival with giant floats and flower battles", o: ["An international film festival", "A famous cycling race", "A summer fireworks competition"], e: "Every February, the Carnival fills Nice with giant floats, music and the Bataille de Fleurs." },
    { q: "Which sea borders the city of Nice?", a: "The Mediterranean Sea", o: ["The North Sea", "The Baltic Sea", "The Red Sea"], e: "Nice faces the beautiful blue Mediterranean Sea." },
    { q: "What is the name of the bay of Nice?", a: "La Baie des Anges", o: ["La Baie de Somme", "La Baie du Mont-Saint-Michel", "La Baie de Naples"], e: "The Baie des Anges means “Bay of Angels”." },
    { q: "In which year did Nice become part of France?", a: "1860", o: ["1789", "1914", "1945"], e: "Nice was attached to France in 1860 by the Treaty of Turin." },
    { q: "Which hill offers the best panoramic view of Nice?", a: "La Colline du Château", o: ["La Butte Montmartre", "Le Mont Blanc", "La Dune du Pilat"], e: "The Colline du Château has a park, a waterfall and a stunning view over the bay and the port." },
    { q: "What does a traditional Salade Niçoise contain?", a: "Tomatoes, eggs, olives and anchovies or tuna", o: ["Pasta, cheese and ham", "Rice, chicken and corn", "Potatoes, bacon and cream"], e: "The classic version is made of fresh tomatoes, hard-boiled eggs, Niçoise olives and fish, with olive oil." }
  ];


  const VIDEOS = [
    { title: "Nice city tour", tag: "🎥 Panoramic tour", dur: "4:50",
      desc: "A panoramic HD tour of the city: the seafront, the old town, the squares and the port.",
      src: "https://upload.wikimedia.org/wikipedia/commons/transcoded/6/6a/Tour_de_ville_Nice_-_Nice_city_tour_%2C_France_-_HD_Panoramic_view.webm/Tour_de_ville_Nice_-_Nice_city_tour_%2C_France_-_HD_Panoramic_view.webm.480p.vp9.webm",
      alt: "https://upload.wikimedia.org/wikipedia/commons/transcoded/6/6a/Tour_de_ville_Nice_-_Nice_city_tour_%2C_France_-_HD_Panoramic_view.webm/Tour_de_ville_Nice_-_Nice_city_tour_%2C_France_-_HD_Panoramic_view.webm.360p.mpeg4.mov",
      poster: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/Tour_de_ville_Nice_-_Nice_city_tour_%2C_France_-_HD_Panoramic_view.webm/1280px-Tour_de_ville_Nice_-_Nice_city_tour_%2C_France_-_HD_Panoramic_view.webm.jpg" },
    { title: "Nice, French Riviera", tag: "🌴 Côte d'Azur", dur: "3:15",
      desc: "The beaches, the Promenade des Anglais and the turquoise water of the Baie des Anges.",
      src: "https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a3/Nice%2C_Riviera_Francesa_-_Fran%C3%A7a.webm/Nice%2C_Riviera_Francesa_-_Fran%C3%A7a.webm.480p.vp9.webm",
      alt: "https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a3/Nice%2C_Riviera_Francesa_-_Fran%C3%A7a.webm/Nice%2C_Riviera_Francesa_-_Fran%C3%A7a.webm.360p.mpeg4.mov",
      poster: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Nice%2C_Riviera_Francesa_-_Fran%C3%A7a.webm/1280px-Nice%2C_Riviera_Francesa_-_Fran%C3%A7a.webm.jpg" },
    { title: "Port Lympia from Castle Hill", tag: "⛰️ Colline du Château", dur: "0:15",
      desc: "The colourful harbour of Nice, filmed from the top of the Colline du Château.",
      src: "https://upload.wikimedia.org/wikipedia/commons/transcoded/d/d6/Nice_-_Port_Lympia.webm/Nice_-_Port_Lympia.webm.480p.vp9.webm",
      alt: "https://upload.wikimedia.org/wikipedia/commons/transcoded/d/d6/Nice_-_Port_Lympia.webm/Nice_-_Port_Lympia.webm.360p.mpeg4.mov",
      poster: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Nice_-_Port_Lympia.webm/1280px-Nice_-_Port_Lympia.webm.jpg" },
    { title: "The Port of Nice", tag: "⚓ Le Port", dur: "0:17",
      desc: "Boats and ochre façades around the old port, a short walk from Vieux Nice.",
      src: "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c1/Nice_Port.webmhd.webm/Nice_Port.webmhd.webm.480p.vp9.webm",
      alt: "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c1/Nice_Port.webmhd.webm/Nice_Port.webmhd.webm.360p.mpeg4.mov",
      poster: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c1/Nice_Port.webmhd.webm/1280px-Nice_Port.webmhd.webm.jpg" }
  ];

  const VOCAB = [
    { fr: "Bonjour", pron: "bon-ZHOOR", en: "Hello / Good morning", ar: "مرحباً / صباح الخير", icon: "👋" },
    { fr: "Merci", pron: "mair-SEE", en: "Thank you", ar: "شكراً", icon: "🙏" },
    { fr: "La plage", pron: "la PLAZH", en: "The beach", ar: "الشاطئ", icon: "🏖️" },
    { fr: "La mer", pron: "la MAIR", en: "The sea", ar: "البحر", icon: "🌊" },
    { fr: "Le soleil", pron: "luh so-LAY", en: "The sun", ar: "الشمس", icon: "☀️" },
    { fr: "La nourriture", pron: "la noo-ree-TOOR", en: "The food", ar: "الطعام", icon: "🍽️" },
    { fr: "La ville", pron: "la VEEL", en: "The city", ar: "المدينة", icon: "🏙️" },
    { fr: "Bienvenue", pron: "byan-vuh-NOO", en: "Welcome", ar: "أهلاً وسهلاً", icon: "🤗" },
    { fr: "S'il vous plaît", pron: "seel voo PLAY", en: "Please", ar: "من فضلك", icon: "🫶" },
    { fr: "Au revoir", pron: "oh ruh-VWAR", en: "Goodbye", ar: "مع السلامة", icon: "👋🏼" },
    { fr: "Délicieux", pron: "day-lee-SYUH", en: "Delicious", ar: "لذيذ", icon: "😋" },
    { fr: "Le musée", pron: "luh mew-ZAY", en: "The museum", ar: "المتحف", icon: "🏛️" }
  ];

  /* =========================================================
     RENDER SECTIONS
     ========================================================= */
  const arrowSVG = `<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
  const heartSVG = `<svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>`;

  function renderPlaces() {
    $("#placesGrid").innerHTML = PLACES.map((p, i) => `
      <button class="place-card reveal" data-place="${p.id}" style="transition-delay:${i * 0.08}s" aria-label="Discover ${p.fr}">
        ${mediaHTML(p.img, p.fr, p.theme, p.icon, `<span class="shade"></span><span class="card-badge">${p.badge}</span><span class="card-num">0${i + 1}</span>`)}
        <div class="card-body">
          <h3>${p.fr}</h3>
          <div class="card-en">${p.en}</div>
          <p>${p.short}</p>
          <span class="card-more">Découvrir ${arrowSVG}</span>
        </div>
      </button>`).join("");
  }

  function renderFood() {
    const liked = store.get("dn-likes", {});
    $("#foodGrid").innerHTML = FOODS.map((f, i) => `
      <article class="food-card reveal" style="transition-delay:${(i % 2) * 0.1}s">
        ${mediaHTML(f.img, f.fr, f.theme, f.icon)}
        <div class="food-body">
          <span class="food-type">${f.type}</span>
          <h3>${f.icon} ${f.fr}</h3>
          <p>${f.desc}</p>
          <div class="ingredients">${f.tags.map(t => `<span>${t}</span>`).join("")}</div>
          <div class="food-foot">
            <span class="difficulty">${f.level}</span>
            <button class="like-btn ${liked[f.fr] ? "liked" : ""}" data-like="${f.fr}" aria-pressed="${!!liked[f.fr]}">
              ${heartSVG} <span>${liked[f.fr] ? "J'adore !" : "J'aime"}</span>
            </button>
          </div>
        </div>
      </article>`).join("");
  }

  function renderCultureTabs() {
    $("#cultureTabs").innerHTML = CULTURE.map((c, i) => `
      <button class="culture-tab ${i === 0 ? "active" : ""}" role="tab" aria-selected="${i === 0}" data-culture="${c.id}">
        <span class="t-ico">${c.icon}</span>${c.tab}
      </button>`).join("");
    showCulture(CULTURE[0].id);
  }

  function showCulture(id) {
    const c = CULTURE.find(x => x.id === id);
    if (!c) return;
    $$(".culture-tab").forEach(t => {
      const on = t.dataset.culture === id;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", on);
    });
    $("#culturePanel").innerHTML = `
      ${mediaHTML(c.img, c.title, c.theme, c.icon)}
      <div class="culture-content">
        <div class="c-sub">${c.icon} ${c.sub}</div>
        <h3>${c.title}</h3>
        <p>${c.text}</p>
        <ul class="c-highlights">
          ${c.highlights.map(([ico, t, d]) => `<li><span class="h-ico">${ico}</span><div><b>${t}</b><small>${d}</small></div></li>`).join("")}
        </ul>
      </div>`;
  }

  function renderVocab(list = VOCAB) {
    $("#vocabGrid").innerHTML = list.map((v, i) => `
      <div class="vocab-card reveal visible" tabindex="0" role="button" aria-label="${v.fr} — flip card" style="animation:optIn .5s ${i * 0.04}s both">
        <div class="vocab-inner">
          <div class="vocab-face vocab-front">
            <button class="speak-btn" data-speak="${v.fr}" aria-label="Listen to ${v.fr}" title="Listen">
              <svg viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>
            </button>
            <div class="v-emoji">${v.icon}</div>
            <div class="v-fr">${v.fr}</div>
            <div class="v-meaning">${v.en}</div>
            <div class="v-pron">/ ${v.pron} /</div>
            <div class="v-hint">Flip for Arabic ↻</div>
          </div>
          <div class="vocab-face vocab-back">
            <span class="v-label">English</span>
            <div class="v-en">${v.en}</div>
            <div class="v-divider"></div>
            <span class="v-label">العربية</span>
            <div class="v-ar" lang="ar">${v.ar}</div>
          </div>
        </div>
      </div>`).join("");
  }


  /* Backup method: if the browser refuses to stream a video directly
     (e.g. page opened from a file), download it with fetch() and play it from memory. */
  const blobCache = {};
  async function playViaBlob(video, url, autoplay) {
    if (!blobCache[url]) {
      const res = await fetch(url, { mode: "cors", referrerPolicy: "no-referrer" });
      if (!res.ok && res.status !== 206) throw new Error("HTTP " + res.status);
      blobCache[url] = URL.createObjectURL(await res.blob());
    }
    video.removeAttribute("crossorigin");
    video.innerHTML = "";
    video.src = blobCache[url];
    if (autoplay) video.play().catch(() => {});
  }

  function renderVideos() {
    $("#videoList").innerHTML = VIDEOS.map((v, i) => `
      <button class="video-item" data-video="${i}" aria-label="Play: ${v.title}">
        <span class="video-thumb" style='background-image:${illustration("sea", "🎬")}'>
          <img loading="lazy" src="${v.poster}" alt="" onerror="this.classList.add('img-failed')" />
        </span>
        <span><b>${v.title}</b><small>${v.tag} · ${v.dur}</small></span>
      </button>`).join("");
    selectVideo(0, false);
  }

  function selectVideo(i, autoplay = true) {
    const v = VIDEOS[i];
    if (!v) return;
    const player = $("#mainVideo");
    $("#videoOffline").classList.remove("show");
    player.poster = v.poster;
    player.dataset.current = i;
    player.removeAttribute("src");
    player.crossOrigin = "anonymous";
    player.innerHTML = `<source src="${v.src}" type="video/webm" /><source src="${v.alt}" type="video/mp4" />`;
    player.load();
    $("#videoTag").textContent = v.tag;
    $("#videoTitle").textContent = v.title;
    $("#videoDesc").textContent = v.desc;
    $$(".video-item").forEach((b, idx) => b.classList.toggle("active", idx === i));
    if (autoplay) player.play().catch(() => {});
  }

  /* =========================================================
     MODAL (place details)
     ========================================================= */
  const modal = $("#modal");
  let lastFocus = null;
  function openPlace(id) {
    const p = PLACES.find(x => x.id === id);
    if (!p) return;
    lastFocus = document.activeElement;
    const media = $("#modalMedia");
    media.style.backgroundImage = illustration(p.theme, p.icon);
    media.innerHTML = `<img src="${p.img}" alt="${p.fr}" onerror="this.classList.add('img-failed')" />`;
    $("#modalTag").textContent = p.badge;
    $("#modalTitle").textContent = p.fr;
    $("#modalEn").textContent = p.en;
    $("#modalText").textContent = p.long;
    $("#modalFacts").innerHTML = p.facts.map(f => `<li>${f}</li>`).join("");
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    $(".modal-close", modal).focus();
  }
  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  /* =========================================================
     QUIZ
     ========================================================= */
  const Quiz = {
    index: 0, score: 0, correct: 0, streak: 0, bestStreak: 0, answered: false, results: [], questions: [],

    show(screen) {
      $$(".quiz-screen").forEach(s => s.classList.remove("active"));
      $(screen).classList.add("active");
    },

    start() {
      this.index = 0; this.score = 0; this.correct = 0; this.streak = 0; this.bestStreak = 0; this.results = [];
      this.questions = QUIZ.map(item => ({ ...item, options: shuffle([item.a, ...item.o]) }));
      this.show("#quizPlay");
      this.render();
      $("#quizCard").scrollIntoView({ behavior: "smooth", block: "start" });
    },

    render() {
      const item = this.questions[this.index];
      this.answered = false;
      $("#qCount").textContent = `Question ${this.index + 1} / ${this.questions.length}`;
      $("#qProgress").style.width = `${(this.index / this.questions.length) * 100}%`;
      $("#qText").textContent = item.q;
      this.updateBadges();
      const fb = $("#qFeedback");
      fb.className = "q-feedback"; fb.innerHTML = "";
      const next = $("#quizNextBtn");
      next.disabled = true;
      next.firstChild.textContent = this.index === this.questions.length - 1 ? "See my score " : "Next ";
      $("#qOptions").innerHTML = item.options.map((opt, i) => `
        <button class="q-option" data-answer="${i}">
          <span class="q-letter">${"ABCD"[i]}</span><span>${opt}</span>
        </button>`).join("");
    },

    updateBadges() {
      $("#qScore").textContent = `⭐ ${this.score} pts`;
      const st = $("#qStreak");
      st.textContent = `🔥 ${this.streak}`;
      st.classList.toggle("hot", this.streak >= 2);
    },

    answer(i) {
      if (this.answered) return;
      this.answered = true;
      const item = this.questions[this.index];
      const chosen = item.options[i];
      const isRight = chosen === item.a;
      const buttons = $$(".q-option");
      buttons.forEach((b, idx) => {
        b.disabled = true;
        const val = item.options[idx];
        if (val === item.a) b.classList.add("correct");
        else if (idx === i) b.classList.add("wrong");
        else b.classList.add("dim");
      });

      const fb = $("#qFeedback");
      if (isRight) {
        this.correct++; this.streak++;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        const bonus = this.streak >= 3 ? 5 : 0;
        this.score += 10 + bonus;
        const cheers = ["Bravo !", "Excellent !", "Magnifique !", "Très bien !", "Parfait !", "Super !"];
        fb.className = "q-feedback show good";
        fb.innerHTML = `<b>✅ ${cheers[Math.floor(Math.random() * cheers.length)]} +10 points${bonus ? ` · 🔥 streak bonus +${bonus}` : ""}</b><span>${item.e}</span>`;
        $("#qScore").classList.remove("bump"); void $("#qScore").offsetWidth; $("#qScore").classList.add("bump");
        miniBurst(buttons[i]);
      } else {
        this.streak = 0;
        fb.className = "q-feedback show bad";
        fb.innerHTML = `<b>❌ Oh non ! The correct answer is: ${item.a}</b><span>${item.e}</span>`;
      }
      this.results.push(isRight);
      this.updateBadges();
      $("#qProgress").style.width = `${((this.index + 1) / this.questions.length) * 100}%`;
      const next = $("#quizNextBtn");
      next.disabled = false;
      next.focus({ preventScroll: true });
    },

    next() {
      if (!this.answered) return;
      if (this.index < this.questions.length - 1) { this.index++; this.render(); }
      else this.finish();
    },

    finish() {
      const total = this.questions.length;
      const high = Math.max(store.get("dn-highscore", 0), this.score);
      store.set("dn-highscore", high);

      this.show("#quizResult");
      $("#resultCorrect").textContent = this.correct;
      $("#resultPoints").textContent = this.score;
      $("#resultBest").textContent = this.bestStreak;
      $("#resultHigh").textContent = high;

      let title, msg, color;
      if (this.correct === total) { title = "Parfait ! 🏆"; msg = "A perfect score! You are a true expert of Nice — un vrai Niçois !"; color = "#22a06b"; }
      else if (this.correct >= 8) { title = "Excellent ! 🌟"; msg = "Impressive! You know the jewel of the Côte d'Azur very well."; color = "#22a06b"; }
      else if (this.correct >= 5) { title = "Très bien ! 👏"; msg = "Good job! A little more exploring and you'll be a Riviera expert."; color = "#1f6fd1"; }
      else { title = "Courage ! 💪"; msg = "Nice still has many secrets for you. Explore the website and try again!"; color = "#e63946"; }
      $("#resultTitle").textContent = title;
      $("#resultMsg").textContent = msg;

      const ring = $("#resultRing");
      const circ = 2 * Math.PI * 52;
      ring.style.stroke = color;
      ring.style.strokeDashoffset = circ;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        ring.style.strokeDashoffset = circ * (1 - this.correct / total);
      }));

      $("#resultReview").innerHTML = this.results
        .map((ok, i) => `<span class="${ok ? "ok" : "ko"}" style="animation-delay:${i * 0.06}s" title="Question ${i + 1}">${i + 1}</span>`).join("");

      if (this.correct >= 7) confetti(this.correct === total ? 260 : 150);
    },

    reset() { this.show("#quizStart"); }
  };

  /* =========================================================
     CONFETTI (lightweight canvas)
     ========================================================= */
  const canvas = $("#confetti");
  const ctx = canvas.getContext("2d");
  let particles = [], confettiRunning = false;
  function resizeCanvas() { canvas.width = innerWidth; canvas.height = innerHeight; }
  function confetti(count = 150, originX = innerWidth / 2, originY = innerHeight / 3, spread = 1) {
    const colors = ["#0055a4", "#ffffff", "#ef4135", "#5fb3f0", "#f4b942"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (Math.random() * 9 + 4) * spread;
      particles.push({
        x: originX, y: originY, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 6 * spread,
        size: Math.random() * 7 + 4, color: colors[i % colors.length], rot: Math.random() * 360, vr: Math.random() * 12 - 6, life: 1
      });
    }
    if (!confettiRunning) { confettiRunning = true; requestAnimationFrame(tick); }
  }
  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.vy += 0.28; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 0.008;
      ctx.save(); ctx.globalAlpha = Math.max(p.life, 0); ctx.translate(p.x, p.y); ctx.rotate(p.rot * Math.PI / 180);
      ctx.fillStyle = p.color; ctx.strokeStyle = "rgba(0,0,0,0.08)";
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); ctx.strokeRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    });
    particles = particles.filter(p => p.life > 0 && p.y < canvas.height + 40);
    if (particles.length) requestAnimationFrame(tick);
    else { confettiRunning = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
  }
  function miniBurst(el) {
    const r = el.getBoundingClientRect();
    confetti(28, r.left + r.width / 2, r.top + r.height / 2, 0.45);
  }

  /* =========================================================
     UI: theme, nav, scroll, toast, speech
     ========================================================= */
  function setTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    store.set("dn-theme", t);
  }

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
  }

  function speak(text, btn) {
    if (!("speechSynthesis" in window)) { toast("🔇 Speech is not supported in this browser"); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "fr-FR"; u.rate = 0.85;
    const voice = speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith("fr"));
    if (voice) u.voice = voice;
    $$(".speak-btn.speaking").forEach(b => b.classList.remove("speaking"));
    btn.classList.add("speaking");
    u.onend = u.onerror = () => btn.classList.remove("speaking");
    speechSynthesis.speak(u);
  }

  function animateCounters() {
    $$(".stat-num").forEach(el => {
      const target = +el.dataset.count;
      const start = target > 1000 ? target - 120 : 0;
      const dur = 1800; const t0 = performance.now();
      const step = (now) => {
        const k = Math.min((now - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(start + (target - start) * eased);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  function closeMenu() {
    $("#navLinks").classList.remove("open");
    $("#burger").classList.remove("open");
    $("#burger").setAttribute("aria-expanded", "false");
  }

  function scrollToId(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", "#" + id);
  }

  /* =========================================================
     EVENTS
     ========================================================= */
  function bindEvents() {
    // Theme toggle
    $("#themeToggle").addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      setTheme(next);
      toast(next === "dark" ? "🌙 Mode nuit activé" : "☀️ Mode jour activé");
    });

    // Burger menu
    $("#burger").addEventListener("click", () => {
      const open = $("#navLinks").classList.toggle("open");
      $("#burger").classList.toggle("open", open);
      $("#burger").setAttribute("aria-expanded", String(open));
    });

    // In-page navigation (all links with data-nav)
    document.addEventListener("click", (e) => {
      const link = e.target.closest("a[data-nav]");
      if (!link) return;
      const id = link.getAttribute("href").slice(1);
      e.preventDefault();
      closeMenu();
      scrollToId(id);
    });

    // Place cards -> modal
    $("#placesGrid").addEventListener("click", (e) => {
      const card = e.target.closest("[data-place]");
      if (card) openPlace(card.dataset.place);
    });
    modal.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeModal(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { closeModal(); closeMenu(); }
    });

    // 3D tilt on place cards
    $("#placesGrid").addEventListener("pointermove", (e) => {
      const card = e.target.closest(".place-card");
      if (!card || e.pointerType !== "mouse") return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-8px)`;
    });
    $("#placesGrid").addEventListener("pointerout", (e) => {
      const card = e.target.closest(".place-card");
      if (card && !card.contains(e.relatedTarget)) card.style.transform = "";
    });

    // Food likes
    $("#foodGrid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-like]");
      if (!btn) return;
      const likes = store.get("dn-likes", {});
      const name = btn.dataset.like;
      likes[name] = !likes[name];
      store.set("dn-likes", likes);
      btn.classList.toggle("liked", likes[name]);
      btn.setAttribute("aria-pressed", String(likes[name]));
      btn.querySelector("span").textContent = likes[name] ? "J'adore !" : "J'aime";
      btn.classList.remove("pop"); void btn.offsetWidth; btn.classList.add("pop");
      if (likes[name]) toast(`❤️ ${name} — miam miam !`);
    });

    // Culture tabs
    $("#cultureTabs").addEventListener("click", (e) => {
      const tab = e.target.closest("[data-culture]");
      if (tab) showCulture(tab.dataset.culture);
    });

    // Quiz
    $("#quizStartBtn").addEventListener("click", () => Quiz.start());
    $("#qOptions").addEventListener("click", (e) => {
      const opt = e.target.closest("[data-answer]");
      if (opt) Quiz.answer(+opt.dataset.answer);
    });
    $("#quizNextBtn").addEventListener("click", () => Quiz.next());
    $("#quizAgainBtn").addEventListener("click", () => Quiz.start());
    $("#quizQuitBtn").addEventListener("click", () => { Quiz.reset(); toast("Quiz stopped — à bientôt !"); });
    document.addEventListener("keydown", (e) => {
      if (!$("#quizPlay").classList.contains("active")) return;
      if (e.target.closest("input, textarea")) return;
      const k = e.key.toUpperCase();
      const idx = "ABCD".indexOf(k) >= 0 ? "ABCD".indexOf(k) : "1234".indexOf(e.key);
      if (idx >= 0 && !Quiz.answered) { const b = $$(".q-option")[idx]; if (b) b.click(); }
      else if (e.key === "Enter" && Quiz.answered && document.activeElement === document.body) Quiz.next();
    });

    // Vocabulary
    $("#vocabGrid").addEventListener("click", (e) => {
      const sp = e.target.closest("[data-speak]");
      if (sp) { e.stopPropagation(); speak(sp.dataset.speak, sp); return; }
      const card = e.target.closest(".vocab-card");
      if (card) card.classList.toggle("flipped");
    });
    $("#vocabGrid").addEventListener("keydown", (e) => {
      const card = e.target.closest(".vocab-card");
      if (card && e.target === card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); card.classList.toggle("flipped"); }
    });
    $$("[data-vmode]").forEach(btn => btn.addEventListener("click", () => {
      $$("[data-vmode]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const mode = btn.dataset.vmode;
      if (mode === "all") { renderVocab(VOCAB); }
      else if (mode === "flip") {
        const cards = $$(".vocab-card");
        const allFlipped = cards.every(c => c.classList.contains("flipped"));
        cards.forEach((c, i) => setTimeout(() => c.classList.toggle("flipped", !allFlipped), i * 60));
      } else if (mode === "shuffle") { renderVocab(shuffle(VOCAB)); toast("🔀 Cards shuffled!"); }
    }));

    // Videos
    $("#videoList").addEventListener("click", (e) => {
      const item = e.target.closest("[data-video]");
      if (item) selectVideo(+item.dataset.video);
    });
    const mainVideo = $("#mainVideo");
    let rescuing = false;
    mainVideo.addEventListener("error", () => setTimeout(async () => {
      if (mainVideo.networkState !== 3 || rescuing || mainVideo.src.startsWith("blob:")) return;
      rescuing = true;
      const v = VIDEOS[+mainVideo.dataset.current || 0];
      $("#videoDesc").textContent = "⏳ Loading video…";
      try { await playViaBlob(mainVideo, v.src, true); $("#videoDesc").textContent = v.desc; }
      catch { $("#videoOffline").classList.add("show"); $("#videoDesc").textContent = v.desc; }
      rescuing = false;
    }, 50), true);
    const hv = $("#heroVideo");
    if (hv) {
      const showHero = () => hv.classList.add("ready");
      hv.addEventListener("playing", showHero);
      if (!hv.paused && hv.readyState > 2) showHero();
      hv.play().catch(() => {});
      hv.addEventListener("error", () => setTimeout(() => {
        if (hv.networkState === 3 && !hv.src.startsWith("blob:"))
          playViaBlob(hv, "https://upload.wikimedia.org/wikipedia/commons/transcoded/d/d6/Nice_-_Port_Lympia.webm/Nice_-_Port_Lympia.webm.480p.vp9.webm", true).catch(() => {});
      }, 50), true);
    }

    // Restart
    $("#restartBtn").addEventListener("click", () => {
      Quiz.reset();
      renderVocab(VOCAB);
      $$("[data-vmode]").forEach(b => b.classList.toggle("active", b.dataset.vmode === "all"));
      showCulture(CULTURE[0].id);
      closeModal();
      $("#mainVideo").pause();
      window.scrollTo({ top: 0, behavior: "smooth" });
      history.replaceState(null, "", "#home");
      confetti(120, innerWidth / 2, innerHeight * 0.6);
      toast("🇫🇷 Bon voyage ! Let's discover Nice again");
    });

    // To top
    $("#toTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    // Scroll-dependent UI
    const onScroll = () => {
      const y = scrollY;
      $("#navbar").classList.toggle("scrolled", y > 40);
      $("#toTop").classList.toggle("show", y > 700);
      const max = document.documentElement.scrollHeight - innerHeight;
      $("#scrollProgress").style.width = `${max > 0 ? (y / max) * 100 : 0}%`;
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    addEventListener("resize", resizeCanvas);
  }

  /* ---------- Observers: reveal + active nav ---------- */
  function observe() {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("visible"); revealObs.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    $$(".reveal").forEach(el => revealObs.observe(el));

    const links = $$(".nav-links a");
    const map = { intro: "home", final: "vocab" };
    const sectionObs = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const id = map[en.target.id] || en.target.id;
        links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main > section").forEach(s => sectionObs.observe(s));
  }

  /* =========================================================
     INIT
     ========================================================= */
  function init() {
    const saved = store.get("dn-theme", null);
    const prefersDark = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(saved || (prefersDark ? "dark" : "light"));

    // Offline illustration behind static images written in index.html
    $$("[data-theme-art]").forEach(el => { el.style.backgroundImage = illustration(el.dataset.themeArt, "🌴"); });
    $$("img").forEach(img => { if (!img.getAttribute("onerror")) img.addEventListener("error", () => img.classList.add("img-failed")); });

    renderPlaces();
    renderFood();
    renderCultureTabs();
    renderVocab();
    renderVideos();
    resizeCanvas();
    bindEvents();
    observe();

    // Some browsers load voices asynchronously
    if ("speechSynthesis" in window) speechSynthesis.getVoices();

    const hideLoader = () => {
      $("#loader").classList.add("hide");
      $$(".hero .reveal").forEach(el => el.classList.add("visible"));
      setTimeout(animateCounters, 400);
    };
    // Never wait more than 1.2s for images: the site must feel instant at the exhibition
    let done = false;
    const once = () => { if (!done) { done = true; hideLoader(); } };
    addEventListener("load", () => setTimeout(once, 300));
    setTimeout(once, 1200);
  }

  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();

  // Expose for debugging / testing in the console
  window.DiscoverNice = { Quiz, QUIZ, PLACES, FOODS, VOCAB };
})();
