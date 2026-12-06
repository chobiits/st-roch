/* =====================================================================
   live.js : fake "live updates" for the map demo
   Yoga au parc is the first live novelty; invented murals appear after it.
   Other events are loaded as regular map pins from data.js.

   USAGE: just load this file with a <script> tag, AFTER leaflet.js.
   It finds your map by itself and starts after ~2.5 s. Open the browser
   console: you should see "[MapLive] started". Best placement is right
   after leaflet.js and BEFORE the script that creates the map.

   Optional manual control (set window.MAPLIVE_MANUAL = true before loading):
     MapLive.start(map, {
       onSelect: (poi) => openCard(poi),   // your function that fills the card
       interval: [5000, 9000],             // delay between two arrivals (ms)
     });
     MapLive.stop();   // removes the live pins and stops the timer

   Live places use the SAME tuple format as POIS in data.js:
   [lat, lng, name, kind, key, minPrice, maxPrice, description, hours, accessible]
   kind 1 = "À découvrir" (orange pin), key = "event" or "mural".
   All live data below is invented.
   ===================================================================== */
(() => {
  /* ---------- invented data ---------- */
  const FIRST_NOVELTY = [
    46.8181,
    -71.2262,
    "Yoga au parc",
    1,
    "event",
    0,
    0,
    "Séance douce en plein air. Apporte ton tapis.",
    "Demain 8h - 9h",
    1,
  ];
  const FAKE = [
    // Murals stay on the map once added.
    [
      46.8156,
      -71.2255,
      "Mural Les Marées",
      1,
      "mural",
      0,
      0,
      "Fresque de 18 m qui mêle vagues et lignes de bus, peinte en trois jours.",
      "Visible en tout temps",
      1,
      null,
    ],
    [
      46.8139,
      -71.2216,
      "Mural Renard de ruelle",
      1,
      "mural",
      0,
      0,
      "Un grand renard orange qui surveille la ruelle. Oeuvre collective.",
      "Visible en tout temps",
      1,
      null,
    ],
    [
      46.8169,
      -71.2237,
      "Mural Lanternes en fleurs",
      1,
      "mural",
      0,
      0,
      "Des lanternes géantes qui s'ouvrent comme des pivoines.",
      "Visible en tout temps",
      1,
      null,
    ],
    [
      46.8178,
      -71.2294,
      "Mural Le Passeur",
      1,
      "mural",
      0,
      0,
      "Portrait stylisé d'un passeur de la rivière, en teintes bleues.",
      "Visible en tout temps",
      1,
      null,
    ],
  ];

  const PIN_SVG =
    '<svg viewBox="0 0 20 28" width="20" height="28" fill="#ff9255" stroke="#f7efe0" stroke-width="1.5" aria-hidden="true"><path fill-rule="evenodd" d="M10 0C4.500 0 0 4.300 0 9.700 0 17 10 28 10 28s10-11 10-18.300C20 4.300 15.500 0 10 0zm0 13.500a3.800 3.800 0 110-7.600 3.800 3.800 0 010 7.600z"/></svg>';

  /* ---------- state ---------- */
  let timer = null;
  let toastTimer = null;
  let live = []; // { marker, poi, key }
  let queue = [];

  const rand = (a, b) => a + Math.random() * (b - a);
  const shuffle = (arr) =>
    arr
      .map((v) => [Math.random(), v])
      .sort((x, y) => x[0] - y[0])
      .map((x) => x[1]);

  /* Is this kind of place currently allowed by the sidebar filters?
     We look for the checkbox whose label mentions "événement" or "mural". */
  function allowed(key) {
    const re = key === "mural" ? /mural/i : /[ée]v[ée]nement/i;
    const label = [...document.querySelectorAll(".m-cat label")].find((l) =>
      re.test(l.textContent),
    );
    const box = label && label.querySelector("input");
    return !box || box.checked; // no checkbox found: always show
  }

  /* ---------- toast (small "new" notification) ---------- */
  function toast(poi, onClick) {
    let el = document.querySelector(".m-toast");
    if (!el) {
      el = document.createElement("button");
      el.type = "button";
      el.className = "m-toast";
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    const kind = poi[4] === "mural" ? "Nouveau mural" : "Nouvel événement";
    el.innerHTML =
      '<i class="m-toast-dot"></i><span><small></small><b></b></span>';
    el.querySelector("small").textContent = kind;
    el.querySelector("b").textContent = poi[2];
    el.onclick = onClick;
    el.classList.remove("show");
    void el.offsetWidth; // restart the transition
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 4500);
  }

  /* ---------- add / remove one fake place ---------- */
  function add(map, poi, opts) {
    const [lat, lng, , , key] = poi;
    if (!isInsideSaintRoch(lat, lng)) return;
    const marker = L.marker([lat, lng], {
      icon: L.divIcon({
        className: "m-pin k1 m-live" + (allowed(key) ? "" : " off"),
        html: PIN_SVG + '<span class="m-ring"></span>',
        iconSize: [20, 28],
        iconAnchor: [10, 28], // the tip of the pin sits on the coordinate
      }),
      keyboard: true,
      title: poi[2],
    }).addTo(map);
    marker.bindTooltip(poi[2], { sticky: true });

    const open = () => {
      map.flyTo([lat, lng], Math.max(map.getZoom(), 17), { duration: 0.8 });
      opts.onSelect && opts.onSelect(poi.slice(0, 10), marker);
      // also announce it, so other code can react without a callback
      document.dispatchEvent(
        new CustomEvent("poi:select", { detail: poi.slice(0, 10) }),
      );
    };
    marker.on("click", open);

    const entry = { marker, poi, key };
    live.push(entry);
    toast(poi, open);

    // events end after their ttl: shrink away, then remove
    const ttl = poi[10];
    if (ttl) {
      setTimeout(() => {
        const el = marker.getElement();
        el && el.classList.add("off");
        setTimeout(() => {
          marker.remove();
          live = live.filter((e) => e !== entry);
        }, 600);
      }, ttl);
    }
  }

  /* ---------- scheduler ---------- */
  function start(map, opts = {}) {
    stop();
    const [min, max] = opts.interval || [5000, 9000];
    const nextMural = () => shuffle(FAKE);
    let firstNovelty = true;
    const tick = () => {
      if (!queue.length) queue = nextMural();
      const next = firstNovelty ? FIRST_NOVELTY : queue.pop();
      firstNovelty = false;
      // skip a place that is already on the map
      if (!live.some((e) => e.poi === next)) add(map, next, opts);
      timer = setTimeout(tick, rand(min, max));
    };
    timer = setTimeout(tick, opts.firstDelay ?? 2500);

    // keep live pins in sync with the sidebar checkboxes
    document.addEventListener("change", sync);
  }
  function sync() {
    live.forEach(({ marker, key }) => {
      const el = marker.getElement();
      el && el.classList.toggle("off", !allowed(key));
    });
  }
  function stop() {
    clearTimeout(timer);
    document.removeEventListener("change", sync);
    live.forEach((e) => e.marker.remove());
    live = [];
    queue = [];
  }

  /* ---------- styles (injected, so main.css is not required) ---------- */
  const CSS = `

/* The pin pops in with an overshoot instead of the normal drop */
.m-live svg {
  animation: m-live-pop 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) backwards;
}
@keyframes m-live-pop {
  from {
    scale: 0;
    translate: 0 -30px;
  }
}

/* Expanding ring under the pin, repeated 3 times then gone.
   It sits at the pin tip (bottom centre of the 20x28 icon). */
.m-ring {
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 14px;
  height: 14px;
  margin: 0 0 -7px -7px;
  border: 3px solid var(--orange);
  border-radius: 50%;
  opacity: 0;
  pointer-events: none;
  animation: m-ring 1.4s ease-out 0.3s 3;
}
@keyframes m-ring {
  from {
    opacity: 0.9;
    scale: 0.3;
  }
  to {
    opacity: 0;
    scale: 4.5;
  }
}
.m-live.off .m-ring {
  display: none;
}

/* Toast: small card at the top of the map saying what just arrived */
.m-toast {
  position: fixed;
  top: 16px;
  right: 20px;
  z-index: 1200;
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: min(320px, calc(100vw - var(--sw, 250px) - 80px));
  padding: 10px 16px 10px 12px;
  border: 3px solid var(--ink);
  border-radius: 16px;
  background: var(--cream);
  color: var(--ink);
  font-family: var(--body);
  text-align: left;
  box-shadow: 4px 4px 0 var(--ink);
  cursor: pointer;
  /* hidden state: above the screen */
  translate: 0 -140%;
  opacity: 0;
  transition: translate 0.5s var(--ease), opacity 0.3s;
}
.m-toast.show {
  translate: 0 0;
  opacity: 1;
}
.m-toast small {
  display: block;
  font: 13px/1 var(--head);
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: #c4551a; /* darker orange: --orange is too pale on cream for small text */
}
.m-toast b {
  display: block;
  margin-top: 3px;
  font-size: 14px;
  line-height: 1.25;
}
/* Blinking dot = "live" */
.m-toast-dot {
  flex: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--orange);
  box-shadow: 0 0 0 3px rgba(255, 146, 85, 0.35);
  animation: m-blink 1.2s ease-in-out infinite;
}
@keyframes m-blink {
  50% {
    opacity: 0.35;
  }
}

@media (prefers-reduced-motion: reduce) {
  .m-live svg,
  .m-ring,
  .m-toast-dot {
    animation: none;
  }
  .m-ring {
    display: none;
  }
  .m-toast {
    transition: none;
  }
}
`;
  if (!document.getElementById("m-live-css")) {
    const st = document.createElement("style");
    st.id = "m-live-css";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------- fallback: fill the place card ourselves ----------
     Used only when you pass no onSelect and no known function exists.
     It expects the .m-card markup from main.css; missing parts are skipped. */
  function fillCard(poi) {
    const card = document.querySelector(".m-card");
    if (!card) return;
    const set = (sel, txt) => {
      const n = card.querySelector(sel);
      if (n) n.textContent = txt;
    };
    set(".m-title h2", poi[2]);
    set(".m-title h3", poi[4] === "mural" ? "Murals" : "Événements");
    set(".m-title p", poi[7]);
    const li = card.querySelectorAll(".m-info li");
    const price = poi[6] ? "Environ " + poi[5] + "-" + poi[6] + "$" : "Gratuit";
    const rows = [poi[8], price, poi[9] ? "Accessible" : "Accès limité"];
    li.forEach((n, i) => {
      if (!rows[i]) return;
      const svg = n.querySelector("svg");
      n.textContent = rows[i];
      if (svg) n.prepend(svg);
    });
    const img = card.querySelector(".m-photo img");
    const ph = card.querySelector(".m-ph");
    if (img) img.hidden = true;
    if (ph) ph.hidden = false;
    card.dataset.k = "1";
    card.classList.add("open");
  }
  // use an existing card function if the page has one under a common name
  function guessOpen() {
    for (const n of [
      "openLiveCard",
      "openCard",
      "showCard",
      "openPlace",
      "showPlace",
      "selectPoi",
      "showPoi",
    ]) {
      if (typeof window[n] === "function") return window[n];
    }
    return fillCard;
  }

  /* ---------- find the map and start by itself ---------- */
  function findMap() {
    for (const k in window) {
      try {
        if (window[k] instanceof L.Map) return window[k];
      } catch (e) {}
    }
  }
  function auto() {
    let started = false;
    const go = (m) => {
      if (started) return;
      started = true;
      m.whenReady(() => {
        start(m, { onSelect: guessOpen() });
        console.info("[MapLive] started");
      });
    };
    const m = findMap();
    if (m) return go(m);
    // map not created yet: catch it the moment Leaflet builds it
    L.Map.addInitHook(function () {
      go(this);
    });
    setTimeout(() => {
      if (!started) {
        const f = findMap();
        f
          ? go(f)
          : console.warn(
              "[MapLive] no Leaflet map found. Load live.js before your map script, or call MapLive.start(map).",
            );
      }
    }, 5000);
  }

  window.MapLive = { start, stop, data: FAKE };
  if (!window.MAPLIVE_MANUAL) {
    if (typeof L === "undefined")
      console.warn(
        "[MapLive] Leaflet (L) not found: load live.js after leaflet.js",
      );
    else auto();
  }
})();
