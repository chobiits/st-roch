/* ===== Roch n'Roll — page Chat (faux réseau social) ===== */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const nowHM = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  /* ---------- animations d'entrée (on observe la section, pas chaque élément) ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    e.target.querySelectorAll('.slide, .pop, .reveal').forEach(el => el.classList.add('in'));
    io.unobserve(e.target);
  }), { threshold: .01 });
  io.observe($('.chat'));

  /* ---------- données d'exemple ---------- */
  const A = {
    entreprise: { name: 'Collectif Quartier Libre', handle: '@quartier_libre', bio: 'On fait vivre Saint-Roch : événements, rencontres et coups de main entre voisin·es. Viens participer!', place: 'Saint-Roch, Québec', followers: '1,2 k', posts: 148, events: 6, tags: ['vie de quartier', 'rencontres', 'Saint-Roch'],
      list: [['10.09', 'Marché de créateurs — 130 boul. Charest Est'], ['22.09', 'Spectacle — 151-A Rue Saint-François Est'], ['02.10', 'Soirée friperie — 247 rue Saint-Vallier Est']],
      photos: ['photo1.jpeg', 'photo2.jpeg', 'photo3.jpeg', 'ville1.png', 'eglise.png', 'ville.png'] },
    cafe: { name: 'Café Le Temps', handle: '@cafe_le_temps', bio: 'Café de quartier, micro ouvert le vendredi et muffins du matin. Laisse ta tasse, prends ton temps.', place: 'rue Saint-Joseph Est', followers: '3,4 k', posts: 312, events: 14, tags: ['café', 'micro ouvert', 'terrasse'],
      list: [['Ven.', 'Micro ouvert dès 18 h'], ['Sam.', 'Brunch musical 10 h']], photos: ['ville1.png', 'photo2.jpeg', 'eglise.png', 'photo3.jpeg', 'ville.png', 'photo1.jpeg'] },
    galerie: { name: 'Galerie Vitrine', handle: '@galerie_vitrine', bio: 'Espace d\'expo indépendant. Photo, zine, installation. Les murs sont à vous.', place: 'boul. Charest Est', followers: '2,1 k', posts: 205, events: 9, tags: ['expositions', 'photo', 'zines'],
      list: [['Jeu.', 'Vernissage « Fenêtres sur Saint-Roch »'], ['15.10', 'Atelier risographie']], photos: ['photo2.jpeg', 'photo1.jpeg', 'ville1.png', 'photo3.jpeg', 'eglise.png', 'ville.png'] },
    studio: { name: 'Studio Roch', handle: '@studio_roch', bio: 'Locaux de pratique, jams du mercredi et prêt d\'équipement. Bouchons d\'oreilles fournis.', place: 'rue du Pont', followers: '980', posts: 87, events: 11, tags: ['musique', 'jam', 'local de pratique'],
      list: [['Mar.', 'Pratique libre 19 h – 23 h'], ['Mer.', 'Jam ouverte 20 h']], photos: ['photo1.jpeg', 'ville.png', 'photo2.jpeg', 'ville1.png', 'photo3.jpeg', 'eglise.png'] },
    marche: { name: 'Marché Saint-Roch', handle: '@marche_st_roch', bio: 'Créateurs·trices locaux chaque samedi. Céramique, bijoux, sérigraphie et bonne humeur.', place: '130 boul. Charest Est', followers: '5,6 k', posts: 421, events: 22, tags: ['marché', 'artisanat', 'local'],
      list: [['10.09', 'Marché de créateurs'], ['17.09', 'Marché + troc de livres']], photos: ['photo2.jpeg', 'photo3.jpeg', 'photo1.jpeg', 'eglise.png', 'ville1.png', 'ville.png'] },
    stella: { name: 'Stella Vintage', handle: '@friperie_stella', bio: 'Friperie vintage depuis toujours. Manteaux, chemises, trouvailles du fond de la boutique.', place: '247 rue Saint-Vallier Est', followers: '2,8 k', posts: 264, events: 5, tags: ['vintage', 'friperie', 'seconde main'],
      list: [['02.10', 'Soirée friperie festive']], photos: ['photo3.jpeg', 'photo2.jpeg', 'ville1.png', 'photo1.jpeg', 'eglise.png', 'ville.png'] },
    velo: { name: 'Atelier Vélo Roch', handle: '@velo_roch', bio: 'Coopérative de réparation. Apporte ton vélo, repars avec un sourire (et des mains propres, peut-être).', place: 'rue Dorchester', followers: '760', posts: 59, events: 8, tags: ['vélo', 'bénévolat', 'coop'],
      list: [['Dim.', 'Clinique de vélo 10 h']], photos: ['ville.png', 'ville1.png', 'photo1.jpeg', 'photo3.jpeg', 'photo2.jpeg', 'eglise.png'] },
    radio: { name: 'Radio Roch', handle: '@radio_roch', bio: 'Radio de quartier, balados, entrevues et capsules d\'histoire locale.', place: 'Saint-Roch, Québec', followers: '4,3 k', posts: 530, events: 17, tags: ['balado', 'histoire', 'radio'],
      list: [['Jeu.', 'Balado spécial sur l\'église Saint-Roch']], photos: ['eglise.png', 'photo3.jpeg', 'photo1.jpeg', 'ville1.png', 'photo2.jpeg', 'ville.png'] },
    zine: { name: 'Librairie Zine', handle: '@librairie_zine', bio: 'Petite librairie indépendante : zines, bandes dessinées et vieux polars.', place: 'rue Saint-Joseph Est', followers: '1,7 k', posts: 143, events: 7, tags: ['livres', 'zines', 'troc'],
      list: [['Dim.', 'Troc de zines 14 h']], photos: ['photo2.jpeg', 'ville1.png', 'photo3.jpeg', 'eglise.png', 'photo1.jpeg', 'ville.png'] },
    moi: { name: 'Toi', handle: '@toi', bio: 'Nouveau·elle dans le quartier. Je cherche des spectacles, des friperies et un bon café.', place: 'Saint-Roch, Québec', followers: '12', posts: 3, events: 2, tags: ['curieux·se', 'musique', 'vintage'],
      list: [['10.09', 'Marché de créateurs — j\'y vais']], photos: ['photo1.jpeg', 'photo3.jpeg', 'ville1.png', 'photo2.jpeg', 'eglise.png', 'ville.png'] }
  };

  const POOL = [
    { a: 'entreprise', t: 'On prépare une soirée festive pour le quartier! Musique locale, petites bouchées et entrée libre. Qui vient vendredi?', img: 'photo3.jpeg', pos: '50% 47%', n: 59, time: '10:03' },
    { a: 'entreprise', t: 'Le Collectif Quartier Libre cherche des bénévoles pour accueillir le public et donner un coup de main pendant les événements. Une heure ou toute la soirée, chaque aide compte!', n: 22, time: '10:03',
      r: [['Camille', '@camille_m', 'Je peux aider vendredi après 18 h!', '10:08'], ['Jules', '@jules_en_ville', 'C’est où la soirée?', '10:11']] },
    { a: 'cafe', t: 'Ce vendredi dès 18 h : micro ouvert au café! Apporte ta guitare, tes textes ou juste tes oreilles. Premier café offert aux 20 premières personnes. #MicroOuvert', n: 34, time: '09:47', r: [['Marie', '@marie_l', 'on y sera!!', '09:52']] },
    { a: 'galerie', t: 'Vernissage de l\'expo « Fenêtres sur Saint-Roch » jeudi soir. Photos, zines et une petite surprise sonore. Entrée libre. #MurDeRoch', img: 'photo2.jpeg', pos: '50% 35%', n: 41, time: '09:30' },
    { a: 'studio', t: 'Local de pratique libre mardi de 19 h à 23 h. Prends ton ampli, on a la batterie. 15 $ la soirée, rabais pour les étudiant·es.', n: 12, time: '09:12', r: [['Sam', '@sam_bass', 'y\'a encore de la place pour 2 personnes?', '09:20'], ['Studio Roch', '@studio_roch', 'oui, écris-nous!', '09:22']] },
    { a: 'marche', t: 'Marché de créateurs samedi au 130 boul. Charest Est! Céramique, bijoux, sérigraphies… Viens tôt, y\'en aura pas pour tout le monde. #MarcheDeRoch', img: 'photo1.jpeg', pos: '50% 62%', n: 87, time: '08:55', r: [['Léa', '@lea_cer', 'j\'ai mon kiosque près de l\'entrée!', '09:01']] },
    { a: 'stella', t: 'Arrivage de manteaux d\'automne ce midi. Les belles pièces partent vite, on garde le meilleur au fond. #FripeTrouvaille', img: 'photo3.jpeg', pos: '50% 62%', n: 23, time: '08:40' },
    { a: 'velo', t: 'On cherche quelques bénévoles pour la clinique de vélo de dimanche. Aucune expérience nécessaire : on vous montre les réparations de base sur place.', n: 18, time: '08:21', r: [['Nora', '@nora_roule', 'Je peux donner un coup de main dimanche!', '08:33']] },
    { a: 'radio', t: 'Balado spécial sur l\'histoire de l\'église Saint-Roch, enregistré en direct jeudi. Pose tes questions en commentaire!', img: 'eglise.png', pos: '50% 20%', n: 45, time: '08:02' },
    { a: 'zine', t: 'Troc de zines dimanche à 14 h. Apportes-en un, repars avec un autre. Café et biscuits sur place. #CoinSecret', n: 29, time: '07:48', r: [['Jo', '@jo_zine', 'je ramène ma pile de 2019 😄', '07:55']] },
    { a: 'cafe', t: 'Nouvelle terrasse chauffée ouverte jusqu\'aux premières neiges. Les couvertures sont fournies, le chocolat chaud aussi. #TasseDeRoch', img: 'ville1.png', pos: '50% 55%', n: 52, time: '07:30' },
    { a: 'studio', t: 'Une place s\'est libérée dans le groupe de jam du mercredi. Intéressé·e par la basse ou les claviers? #JamDeRoch', n: 9, time: '07:11', r: [['Alex', '@alex_keys', 'les claviers, oui!', '07:19']] }
  ];

  /* ---------- texte enrichi : liens + #hashtags cliquables (le texte est d'abord échappé) ---------- */
  const rich = s => esc(s).replace(/(https?:\/\/[^\s<]+)|((?<![&\w])#[\p{L}][\p{L}\p{N}_]*)/gu, (m, url, tag) => {
    if (url) {
      const t = (url.match(/[.,!?)]+$/) || [''])[0], u = t ? url.slice(0, -t.length) : url;
      return `<a class="lnk" href="${u}" target="_blank" rel="noopener noreferrer nofollow">${u}</a>${t}`;
    }
    return `<button type="button" class="hash" data-tag="${tag}">${tag}</button>`;
  });

  /* ---------- pièces jointes de commentaire (image / fichier / lien : tout est SIMULÉ) ---------- */
  const sizeTxt = b => b < 1024 ? b + ' o' : b < 1048576 ? (b / 1024).toFixed(b < 10240 ? 1 : 0).replace('.', ',') + ' Ko' : (b / 1048576).toFixed(1).replace('.', ',') + ' Mo';
  const extOf = n => (n.includes('.') ? n.split('.').pop() : 'fichier').slice(0, 4).toUpperCase();

  function attHTML(a, pending) {
    const rm = pending ? '<button type="button" class="att-x" data-act="rm" aria-label="Retirer la pièce jointe">&times;</button>' : '';
    const bar = pending ? '<i class="att-bar"><b></b></i>' : '';
    if (a.type === 'img') return `<div class="att att-img">${rm}<img src="${esc(a.url)}" alt="${esc(a.name)}">${bar}</div>`;
    if (a.type === 'file') return `<div class="att att-file"${pending ? '' : ' role="button" tabindex="0" data-fake="1"'}><span class="ext">${esc(a.ext)}</span><span class="fn"><b>${esc(a.name)}</b><small>${esc(a.size)}</small></span>${rm}${bar}</div>`;
    const inner = `<span class="fav">${esc((a.host[0] || '?'))}</span><span class="fn"><b>${esc(a.host)}</b><small>${esc(a.path)}</small></span>`;
    return pending
      ? `<div class="att att-link">${inner}${rm}${bar}</div>`
      : `<a class="att att-link" href="${esc(a.href)}" target="_blank" rel="noopener noreferrer nofollow">${inner}</a>`;
  }
  const repHTML = (nm, h, t, tm, a, mine) =>
    `<div class="rep${mine ? ' mine' : ''}"><span class="rn">${esc(nm)}<i>${esc(h)}</i></span><span class="rt">${t ? rich(t) : ''}</span><time>${esc(tm)}</time>${a ? attHTML(a, false) : ''}</div>`;

  /* ---------- construction d'un message ---------- */
  const fireBtn = n => `<button class="fire" aria-pressed="false" aria-label="Réagir avec une flamme (${n})" title="Clique pour réagir · reste appuyé pour charger!" data-n="${n}" data-mine="0"><span class="n">${n}</span></button>`;

  const composer = `<form class="c-form" autocomplete="off">
      <div class="c-box">
        <input class="c-in" type="text" maxlength="200" placeholder="Ajouter un commentaire…" aria-label="Ajouter un commentaire">
        <button type="button" class="c-tool" data-act="img" aria-label="Ajouter une image" title="Image"><svg aria-hidden="true"><use href="#i-img"/></svg></button>
        <button type="button" class="c-tool" data-act="file" aria-label="Ajouter un fichier" title="Fichier"><svg aria-hidden="true"><use href="#i-file"/></svg></button>
        <button type="button" class="c-tool" data-act="link" aria-label="Partager un lien" title="Lien"><svg aria-hidden="true"><use href="#i-link"/></svg></button>
        <button type="submit" class="c-send">Envoyer</button>
      </div>
      <div class="c-linkrow" hidden><input class="c-link" type="text" inputmode="url" placeholder="Colle un lien (https://…)" aria-label="Lien à partager"><button type="button" class="c-ok" data-act="linkok">Ajouter</button></div>
      <div class="c-attach" hidden></div>
      <input class="c-fimg" type="file" accept="image/*" hidden tabindex="-1">
      <input class="c-ffile" type="file" hidden tabindex="-1">
    </form>`;

  function postHTML(p) {
    const a = A[p.a];
    const images = p.images || (p.img ? [{ src: `assets/${p.img}`, name: '' }] : []);
    const deleteButton = p.mine
      ? `<button type="button" class="post-delete" data-delete-post="${esc(p.id)}" aria-label="Supprimer ma publication">Supprimer</button>`
      : '';
    const media = images.length
      ? `<div class="p-media${images.length > 1 ? ' multi' : ''}">${images.map(image => `<img class="m" src="${esc(image.src)}" alt="${esc(image.name || '')}" loading="lazy">`).join('')}${fireBtn(p.n)}</div>`
      : '';
    const eventInfo = p.event ? `<p class="event-meta">${esc(p.event.date)} · ${esc(p.event.place)}</p>` : '';
    const collab = p.collaboration ? `<p class="collab-note">En collaboration avec ${esc(p.collaboration)}</p>` : '';
    const source = p.facebookImported ? '<span class="fb-source">Importé de Facebook</span>' : '';
    const comments = p.commentsDisabled
      ? '<p class="comments-off">Commentaires désactivés</p>'
      : composer;
    return `<article class="msg">
      <div class="p-head">
        <button class="avatar" data-profile="${p.a}" aria-label="Voir le profil de ${esc(a.handle)}"></button>
        <button class="by" data-profile="${p.a}"><b>${esc(a.name)}${source}</b><small>${esc(a.handle)}</small></button>
        ${deleteButton}
        ${images.length ? '' : fireBtn(p.n)}
      </div>
      <p class="p-text">${rich(p.t)}</p>
      ${eventInfo}${media}${collab}
      <p class="p-time">${esc(p.time)}</p>
      <div class="replies">${(p.r || []).map(([nm, h, t, tm]) => repHTML(nm, h, t, tm)).join('')}</div>
      ${comments}
    </article>`;
  }

  /* ---------- tri + scroll infini ---------- */
  const posts = $('#posts'), feed = $('#feed'), sentinel = $('#sentinel');
  const mm = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const fmt = v => { v = ((v % 1440) + 1440) % 1440; return pad(Math.floor(v / 60)) + ':' + pad(v % 60); };
  const MINE = [];                 // mes publications : elles suivent le tri
  let mode = 'recent', first = [], order = [], k = 0, round = 0, busy = false;

  /* ---------- fausse API Facebook : données locales de démonstration ---------- */
  const facebookApi = (() => {
    let connected = false;
    const inboundPosts = [
      { id: 'facebook-demo-1', text: 'On se retrouve samedi au marché des créateurs! Les artisan·es de Saint-Roch vous attendent dès 10 h. #SaintRoch', img: 'photo2.jpeg', time: '11:12', n: 18 },
      { id: 'facebook-demo-2', text: 'Une belle soirée de musique locale se prépare au quartier. Qui sera de la partie vendredi?', img: 'ville1.png', time: '10:48', n: 11 }
    ];
    const sharedIds = new Set();
    const publishedPosts = [];
    return {
      get connected() { return connected; },
      async connect() {
        await new Promise(resolve => setTimeout(resolve, 500));
        connected = true;
      },
      async sync(networkPosts) {
        if (!connected) throw new Error('Facebook n’est pas connecté.');
        await new Promise(resolve => setTimeout(resolve, 500));
        const shared = networkPosts.filter(post => !post.facebookImported && !sharedIds.has(post.id));
        shared.forEach(post => {
          sharedIds.add(post.id);
          publishedPosts.push({
            id: post.id, text: post.t, images: post.images || [], event: post.event || null, time: nowHM()
          });
        });
        return { posts: inboundPosts, shared: shared.length, sharedTotal: publishedPosts.length };
      },
      disconnect() { connected = false; }
    };
  })();

  // récents : heure décroissante · anciens : heure croissante · populaires : flammes décroissantes
  const sorter = m => (a, b) => {
    const t = p => p.mine ? 1e9 : mm(p.time);
    if (m === 'pop') return b.n - a.n;
    return m === 'old' ? t(a) - t(b) : t(b) - t(a);
  };
  function reset() {
    posts.innerHTML = ''; k = 0; round = 0;
    order = [...POOL].sort(sorter(mode));
    first = [...MINE, ...POOL].sort(sorter(mode));
    more(6); feed.scrollTo({ top: 0 });
  }
  function more(count) {
    let html = '';
    for (let i = 0; i < count; i++) {
      const src = round === 0 ? first : order;
      const base = src[k];
      const p = { ...base };
      if (round > 0) {                                  // on recycle les exemples, plus loin dans le tri
        const sh = mode === 'old' ? 1 : -1;
        p.time = fmt(mm(base.time) + sh * (round * 180 + 7));
        p.n = mode === 'pop' ? Math.max(1, Math.round(base.n * Math.pow(.6, round))) : Math.max(1, Math.round(base.n * (0.55 + (((round * 13 + k) * 37) % 70) / 100)));
        if (p.r) p.r = p.r.map(r => [r[0], r[1], r[2], fmt(mm(p.time) + 6)]);
      }
      html += postHTML(p);
      if (++k >= src.length) { k = 0; round++; }
    }
    posts.insertAdjacentHTML('beforeend', html);
  }
  reset();

  new IntersectionObserver(es => {
    if (!es[0].isIntersecting || busy) return;
    busy = true;
    setTimeout(() => { more(4); busy = false; }, 450); // petit délai « chargement »
  }, { root: feed, rootMargin: '0px 0px 300px 0px' }).observe(sentinel);

  $$('.sort').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.sort === mode) return;
    mode = b.dataset.sort;
    $$('.sort').forEach(x => x.setAttribute('aria-pressed', x === b));
    reset();
  }));

  let toastTimer;
  const toastEl = $('#toast');
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }
  const unit = () => Math.max((($('.chat') || {}).clientWidth || 1200) / 100, 9);

  /* ---------- réactions « flamme » : clic = réagir · rester appuyé = charger la flamme ---------- */
  function spawn(btn, burst) {
    if (reduce) return;
    const u = unit(), f = document.createElement('span');
    f.className = 'flame';
    f.innerHTML = '<svg viewBox="0 0 24 32" aria-hidden="true"><use href="#flame"/></svg>';
    const spread = burst ? 4.2 : 1.6;
    f.style.setProperty('--x0', (Math.random() * 2 - 1) * .5 * u + 'px');
    f.style.setProperty('--x1', (Math.random() * 2 - 1) * spread * u + 'px');
    f.style.setProperty('--dy', -(burst ? 4 + Math.random() * 4.5 : 2.6 + Math.random() * 2.2) * u + 'px');
    f.style.setProperty('--r', (Math.random() * 60 - 30) + 'deg');
    f.style.setProperty('--t', (burst ? .8 + Math.random() * .7 : .8 + Math.random() * .5) + 's');
    if (burst) f.style.scale = String(1 + Math.random() * .6);
    btn.appendChild(f);
    f.addEventListener('animationend', () => f.remove());
  }
  const timers = new WeakMap();
  const startFlames = b => { if (timers.has(b)) return; spawn(b); timers.set(b, setInterval(() => spawn(b), 150)); };
  const stopFlames = b => { clearInterval(timers.get(b)); timers.delete(b); };

  document.addEventListener('pointerover', e => { const b = e.target.closest('.fire'); if (b && !b.contains(e.relatedTarget)) startFlames(b); });
  document.addEventListener('pointerout', e => { const b = e.target.closest('.fire'); if (b && !b.contains(e.relatedTarget)) stopFlames(b); });
  document.addEventListener('focusin', e => { const b = e.target.closest('.fire'); if (b) startFlames(b); });
  document.addEventListener('focusout', e => { const b = e.target.closest('.fire'); if (b) stopFlames(b); });
  document.addEventListener('contextmenu', e => { if (e.target.closest('.fire')) e.preventDefault(); });   // pas de menu au toucher long

  const paint = (b, n, mine) => {
    b.dataset.n = n; b.dataset.mine = mine;
    b.classList.toggle('on', mine > 0); b.setAttribute('aria-pressed', mine > 0);
    b.querySelector('.n').textContent = n;
    b.setAttribute('aria-label', `Réagir avec une flamme (${n})`);
  };
  const MAXT = 20;
  let hold = null, justCharged = null;

  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.fire');
    if (!b || (e.pointerType === 'mouse' && e.button !== 0)) return;
    endHold();
    const h = hold = { b, ticks: 0, charged: false };
    h.t = setTimeout(() => {
      h.charged = true; b.classList.add('charging');
      h.iv = setInterval(() => {
        if (h.ticks >= MAXT) return;
        h.ticks++;
        const n = +b.dataset.n, mine = +b.dataset.mine || 0;
        paint(b, n + 1, mine + 1);
        b.style.setProperty('--c', h.ticks);
        let c = b.querySelector('.combo');
        if (!c) { c = document.createElement('b'); c.className = 'combo'; c.setAttribute('aria-hidden', 'true'); b.appendChild(c); }
        c.textContent = '×' + h.ticks + (h.ticks >= MAXT ? ' MAX' : '');
        spawn(b, true);
      }, 90);
    }, 380);
  });
  function endHold() {
    if (!hold) return;
    const { b, charged, t, iv } = hold;
    clearTimeout(t); clearInterval(iv);
    b.classList.remove('charging'); b.style.removeProperty('--c');
    const c = b.querySelector('.combo'); if (c) setTimeout(() => c.remove(), 450);
    if (charged) { justCharged = b; setTimeout(() => { justCharged = null; }, 120); }   // évite le « clic » qui suit le relâchement
    hold = null;
  }
  ['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, endHold));

  document.addEventListener('click', e => {
    const b = e.target.closest('.fire');
    if (!b || justCharged === b) return;
    const n = +b.dataset.n, mine = +b.dataset.mine || 0;
    if (mine > 0) paint(b, n - mine, 0);                                       // re-clic : on retire sa réaction
    else { paint(b, n + 1, 1); for (let i = 0; i < 9; i++) setTimeout(() => spawn(b, true), i * 40); }
    b.classList.remove('bumping'); void b.offsetWidth; b.classList.add('bumping');
  });

  /* ---------- commentaires : texte + image / fichier / lien (simulés) ---------- */
  function setAtt(f, a) {
    if (f._att && f._att.type === 'img' && f._att.url) URL.revokeObjectURL(f._att.url);
    f._att = a || null;
    const box = $('.c-attach', f);
    box.hidden = !a; box.innerHTML = a ? attHTML(a, true) : '';
    $$('.c-tool', f).forEach(t => t.classList.toggle('on', !!a && t.dataset.act === a.type));
  }
  function parseLink(v) {
    v = v.trim(); if (!v) return null;
    if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
    try {
      const u = new URL(v);
      if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) return null;
      const path = (u.pathname + u.search).replace(/^\/$/, '');
      return { type: 'link', href: u.href, host: u.hostname.replace(/^www\./, ''), path: path || 'Ouvrir le lien' };
    } catch (_) { return null; }
  }
  function confirmLink(f) {
    const inp = $('.c-link', f), a = parseLink(inp.value);
    if (!a) { inp.classList.remove('bad'); void inp.offsetWidth; inp.classList.add('bad'); inp.setAttribute('aria-invalid', 'true'); return; }
    inp.classList.remove('bad'); inp.removeAttribute('aria-invalid'); inp.value = '';
    $('.c-linkrow', f).hidden = true; setAtt(f, a);
  }

  function qrMatrix(text) {
    const bytes = new TextEncoder().encode(text);
    if (bytes.length > 106) throw new Error('Le lien est trop long pour ce QR code.');
    // QR version 5-L supports URLs up to 106 UTF-8 bytes.
    const dataCodewords = 108, errorCodewords = 26;

    const bits = [];
    const pushBits = (value, length) => {
      for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1);
    };
    pushBits(4, 4);
    pushBits(bytes.length, 8);
    bytes.forEach(byte => pushBits(byte, 8));
    for (let i = 0; i < Math.min(4, dataCodewords * 8 - bits.length); i++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((value, bit) => (value << 1) | bit, 0));
    for (let padByte = 0xec; data.length < dataCodewords; padByte ^= 0xec ^ 0x11) data.push(padByte);

    const multiply = (x, y) => {
      let product = 0;
      while (y) {
        if (y & 1) product ^= x;
        x <<= 1;
        if (x & 0x100) x ^= 0x11d;
        y >>>= 1;
      }
      return product;
    };
    let generator = [1], root = 1;
    for (let i = 0; i < errorCodewords; i++) {
      const next = Array(generator.length + 1).fill(0);
      generator.forEach((coefficient, index) => {
        next[index] ^= coefficient;
        next[index + 1] ^= multiply(coefficient, root);
      });
      generator = next;
      root = multiply(root, 2);
    }
    const remainder = Array(errorCodewords).fill(0);
    data.forEach(byte => {
      const factor = byte ^ remainder.shift();
      remainder.push(0);
      remainder.forEach((_, index) => { remainder[index] ^= multiply(generator[index + 1], factor); });
    });
    const codewords = [...data, ...remainder];

    const size = 37, matrix = Array.from({ length: size }, () => Array(size).fill(false));
    const reserved = Array.from({ length: size }, () => Array(size).fill(false));
    const setFunction = (row, col, dark) => {
      if (row < 0 || col < 0 || row >= size || col >= size) return;
      matrix[row][col] = dark;
      reserved[row][col] = true;
    };
    const finder = (top, left) => {
      for (let dy = -1; dy <= 7; dy++) for (let dx = -1; dx <= 7; dx++) {
        const dark = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6
          && (dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4));
        setFunction(top + dy, left + dx, dark);
      }
    };
    finder(0, 0);
    finder(0, size - 7);
    finder(size - 7, 0);

    for (let i = 8; i < size - 8; i++) {
      setFunction(6, i, i % 2 === 0);
      setFunction(i, 6, i % 2 === 0);
    }
    const alignment = size - 7;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      setFunction(alignment + dy, alignment + dx, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    for (let i = 0; i <= 5; i++) setFunction(i, 8, false);
    setFunction(7, 8, false); setFunction(8, 8, false); setFunction(8, 7, false);
    for (let i = 9; i < 15; i++) setFunction(8, 14 - i, false);
    for (let i = 0; i < 8; i++) setFunction(8, size - 1 - i, false);
    for (let i = 8; i < 15; i++) setFunction(size - 15 + i, 8, false);
    setFunction(size - 8, 8, true);

    let bitIndex = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right--;
      const upward = ((right + 1) & 2) === 0;
      for (let vert = 0; vert < size; vert++) {
        const row = upward ? size - 1 - vert : vert;
        for (let offset = 0; offset < 2; offset++) {
          const col = right - offset;
          if (reserved[row][col]) continue;
          let dark = bitIndex < codewords.length * 8
            && ((codewords[bitIndex >>> 3] >>> (7 - (bitIndex & 7))) & 1) !== 0;
          bitIndex++;
          if ((row + col) % 2 === 0) dark = !dark;
          matrix[row][col] = dark;
        }
      }
    }

    const formatData = 1 << 3;
    let formatRemainder = formatData;
    for (let i = 0; i < 10; i++) formatRemainder = (formatRemainder << 1) ^ ((formatRemainder >>> 9) * 0x537);
    const format = ((formatData << 10) | formatRemainder) ^ 0x5412;
    const formatBit = i => ((format >>> i) & 1) !== 0;
    for (let i = 0; i <= 5; i++) matrix[i][8] = formatBit(i);
    matrix[7][8] = formatBit(6);
    matrix[8][8] = formatBit(7);
    matrix[8][7] = formatBit(8);
    for (let i = 9; i < 15; i++) matrix[8][14 - i] = formatBit(i);
    for (let i = 0; i < 8; i++) matrix[8][size - 1 - i] = formatBit(i);
    for (let i = 8; i < 15; i++) matrix[size - 15 + i][8] = formatBit(i);
    matrix[size - 8][8] = true;
    return matrix;
  }

  function qrSvg(matrix) {
    const quiet = 4, size = matrix.length + quiet * 2;
    let path = '';
    matrix.forEach((row, y) => row.forEach((dark, x) => {
      if (dark) path += `M${x + quiet} ${y + quiet}h1v1h-1z`;
    }));
    return `<svg viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="QR code de l'événement"><rect width="100%" height="100%" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('.c-tool, .c-ok, .att-x');
    if (!t) return;
    const f = t.closest('.c-form'), act = t.dataset.act;
    if (act === 'img') $('.c-fimg', f).click();
    else if (act === 'file') $('.c-ffile', f).click();
    else if (act === 'link') { const row = $('.c-linkrow', f); row.hidden = !row.hidden; if (!row.hidden) $('.c-link', f).focus(); }
    else if (act === 'linkok') confirmLink(f);
    else if (act === 'rm') setAtt(f, null);
  });
  document.addEventListener('keydown', e => {
    const l = e.target.closest && e.target.closest('.c-link');
    if (l) {
      if (e.key === 'Enter') { e.preventDefault(); confirmLink(l.closest('.c-form')); }
      if (e.key === 'Escape') { e.stopPropagation(); $('.c-linkrow', l.closest('.c-form')).hidden = true; }
    }
    const fk = e.target.closest && e.target.closest('[data-fake]');
    if (fk && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toast('Fichier simulé : rien n\'est vraiment envoyé.'); }
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-fake]')) toast('Fichier simulé : rien n\'est vraiment envoyé.'); });
  document.addEventListener('change', e => {
    const inp = e.target.closest('.c-fimg, .c-ffile'); if (!inp) return;
    const f = inp.closest('.c-form'), file = inp.files && inp.files[0]; if (!file) return;
    if (inp.classList.contains('c-fimg')) {
      if (!file.type.startsWith('image/')) toast('Choisis un fichier image.');
      else setAtt(f, { type: 'img', url: URL.createObjectURL(file), name: file.name });
    } else setAtt(f, { type: 'file', name: file.name, ext: extOf(file.name), size: sizeTxt(file.size) });
    inp.value = '';
  });
  document.addEventListener('submit', e => {
    const f = e.target.closest('.c-form'); if (!f) return;
    e.preventDefault();
    const inp = $('.c-in', f), text = inp.value.trim(), a = f._att;
    if (!text && !a) { const box = $('.c-box', f); box.classList.remove('bad'); void box.offsetWidth; box.classList.add('bad'); return; }
    // le commentaire s'ajoute SOUS les autres, en violet
    $('.replies', f.closest('.msg')).insertAdjacentHTML('beforeend', repHTML('Toi', '@toi', text, nowHM(), a, true));
    inp.value = ''; f._att = null;                                              // (on garde l'URL de l'image : elle est affichée dans le commentaire)
    const box = $('.c-attach', f); box.hidden = true; box.innerHTML = '';
    $$('.c-tool', f).forEach(t => t.classList.remove('on'));
    $('.c-linkrow', f).hidden = true;
    f.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- pop-up profil ---------- */
  const dlg = $('#profile');
  let current = null;
  const followed = new Set();
  function openProfile(id) {
    const a = A[id]; if (!a) return;
    current = id;
    $('#pf-name').textContent = a.name;
    $('.pf-handle').textContent = a.handle;
    $('.pf-bio').textContent = a.bio;
    $('.pf-place').textContent = '📍 ' + a.place;
    $('#pf-followers').textContent = a.followers;
    $('#pf-posts').textContent = a.posts + (id === 'moi' ? MINE.length : 0);
    $('#pf-events').textContent = a.events;
    $('#pf-tags').innerHTML = a.tags.map(t => `<span>${esc(t)}</span>`).join('');
    $('#pf-list').innerHTML = a.list.map(([d, t]) => `<li><time>${esc(d)}</time><span>${esc(t)}</span></li>`).join('');
    $('#pf-grid').innerHTML = a.photos.map(p => `<img src="assets/${p}" alt="" loading="lazy">`).join('');
    const f = $('#pf-follow'); f.hidden = id === 'moi';
    f.classList.toggle('on', followed.has(id)); f.textContent = followed.has(id) ? 'Suivi ✓' : 'Suivre';
    $('#fb-connect-panel').hidden = id !== 'moi';
    updateFacebookControls();
    dlg.showModal();
    dlg.querySelector('.pf-card').scrollTop = 0;
  }
  $('#pf-follow').addEventListener('click', e => {
    const b = e.currentTarget, on = !followed.has(current);
    on ? followed.add(current) : followed.delete(current);
    b.classList.toggle('on', on); b.textContent = on ? 'Suivi ✓' : 'Suivre';
  });
  const fbAction = $('#fb-action'), fbSidebarAction = $('#fb-sidebar-action');
  const fbDisconnect = $('#fb-disconnect'), fbStatus = $('#fb-status'), fbSidebarStatus = $('#fb-sidebar-status');
  let facebookSyncing = false;
  let facebookSharedTotal = 0;
  function updateFacebookControls() {
    const actionLabel = facebookSyncing
      ? 'Synchronisation…'
      : facebookApi.connected ? 'Synchroniser maintenant' : 'Connecter Facebook';
    [fbAction, fbSidebarAction].forEach(button => {
      button.textContent = actionLabel;
      button.disabled = facebookSyncing;
    });
    fbDisconnect.hidden = !facebookApi.connected;
    fbDisconnect.disabled = facebookSyncing;
  }
  function setFacebookStatus(message) {
    fbStatus.textContent = message;
    fbSidebarStatus.textContent = message;
  }
  async function synchronizeFacebook() {
    if (facebookSyncing) return;
    facebookSyncing = true;
    updateFacebookControls();
    setFacebookStatus(facebookApi.connected ? 'Synchronisation des publications…' : 'Connexion à Facebook…');
    try {
      if (!facebookApi.connected) await facebookApi.connect();
      const result = await facebookApi.sync(MINE);
      const imported = result.posts.filter(post => !MINE.some(existing => existing.id === post.id));
      imported.forEach(post => MINE.unshift({
        id: post.id, a: 'moi', t: post.text, img: post.img, time: post.time,
        n: post.n, mine: true, facebookImported: true
      }));
      if (current === 'moi') $('#pf-posts').textContent = A.moi.posts + MINE.length;
      facebookSharedTotal = result.sharedTotal;
      if (imported.length || result.shared) reset();
      setFacebookStatus(`${imported.length} publication${imported.length === 1 ? '' : 's'} importée${imported.length === 1 ? '' : 's'} depuis Facebook · ${facebookSharedTotal} partagée${facebookSharedTotal === 1 ? '' : 's'} vers Facebook.`);
      if (imported.length || result.shared) {
        toast(`Synchronisation terminée : ${imported.length} importée(s), ${result.shared} partagée(s).`);
      } else {
        toast('Facebook est déjà synchronisé.');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Une erreur inconnue est survenue.';
      setFacebookStatus(`La synchronisation a échoué : ${message}`);
      toast('La synchronisation Facebook a échoué.');
    } finally {
      facebookSyncing = false;
      updateFacebookControls();
    }
  }
  fbAction.addEventListener('click', synchronizeFacebook);
  fbSidebarAction.addEventListener('click', synchronizeFacebook);
  fbDisconnect.addEventListener('click', () => {
    facebookApi.disconnect();
    setFacebookStatus('Facebook est déconnecté. Les publications déjà importées restent dans le fil.');
    updateFacebookControls();
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-profile]');
    if (t) { e.preventDefault(); openProfile(t.dataset.profile); }
  });

  /* ---------- création de posts et d'événements ---------- */
  const chooser = $('#create-options'), cp = $('#compose'), cpForm = $('#cp-form'), txt = $('#cp-text');
  const eventDialog = $('#event-compose'), eventForm = $('#event-form'), eventQrDialog = $('#event-qr-popup');
  const count = () => { $('#cp-count').textContent = txt.value.length + ' / 240'; };
  let mineSequence = 0;

  function openCompose(tag) {
    if (tag && !txt.value.toLowerCase().includes(tag.toLowerCase())) txt.value = (txt.value.trim() ? txt.value.trim() + ' ' : '') + tag + ' ';
    count();
    cp.showModal();
    txt.focus();
    txt.setSelectionRange(txt.value.length, txt.value.length);
  }

  function openEventForm() {
    eventDialog.showModal();
  }

  $('#fab').addEventListener('click', () => chooser.showModal());
  chooser.addEventListener('click', e => {
    const choice = e.target.closest('[data-create]');
    if (!choice) return;
    const type = choice.dataset.create;
    chooser.close();
    setTimeout(() => type === 'event' ? openEventForm() : openCompose(), 0);
  });
  txt.addEventListener('input', count);
  document.addEventListener('click', e => {
    const imageButton = e.target.closest('[data-image-for]');
    if (imageButton) $(`#${imageButton.dataset.imageFor}`).click();
    const tag = e.target.closest('[data-tag]');
    if (tag) openCompose(tag.dataset.tag);
  });

  $$('.collab-toggle').forEach(toggle => toggle.addEventListener('change', () => {
    const input = toggle.closest('form').querySelector('.collaborators');
    input.hidden = !toggle.checked;
    if (toggle.checked) input.focus();
  }));

  $$('.create-image').forEach(input => input.addEventListener('change', () => {
    const form = input.closest('form');
    const files = [...(input.files || [])].filter(file => file.type.startsWith('image/'));
    if (files.length !== input.files.length) toast('Choisis uniquement des fichiers image.');
    if (form._images) form._images.forEach(image => URL.revokeObjectURL(image.src));
    form._images = files.map(file => ({ src: URL.createObjectURL(file), name: file.name }));
    const preview = form.querySelector('.creation-preview');
    preview.innerHTML = form._images.map(image => `<img src="${esc(image.src)}" alt="${esc(image.name)}">`).join('');
    preview.hidden = form._images.length === 0;
    input.value = '';
  }));

  function createPost(form, content, options = {}) {
    const post = {
      id: `mine-${++mineSequence}`, a: 'moi', t: content, n: 0, time: nowHM(), mine: true,
      images: form._images || [], commentsDisabled: !!options.commentsDisabled,
      collaboration: options.collaboration || '', event: options.event || null
    };
    MINE.unshift(post);
    form._images = [];
    if (mode !== 'recent') {
      mode = 'recent';
      $$('.sort').forEach(button => button.setAttribute('aria-pressed', button.dataset.sort === 'recent'));
    }
    reset();
    feed.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    if (facebookApi.connected) void synchronizeFacebook();
  }

  posts.addEventListener('click', e => {
    const button = e.target.closest('[data-delete-post]');
    if (!button) return;
    const index = MINE.findIndex(post => post.id === button.dataset.deletePost);
    if (index < 0) {
      toast('Cette publication ne peut pas être supprimée.');
      return;
    }
    const [post] = MINE.splice(index, 1);
    (post.images || []).forEach(image => {
      if (image.src.startsWith('blob:')) URL.revokeObjectURL(image.src);
    });
    reset();
    toast('Ta publication a été supprimée.');
  });

  function acceptedLink(input) {
    if (!input.value.trim()) return '';
    const link = parseLink(input.value);
    if (!link) {
      input.setCustomValidity('Entre un lien valide, par exemple https://exemple.ca');
      input.reportValidity();
      input.setCustomValidity('');
      return null;
    }
    return link.href;
  }

  cpForm.addEventListener('submit', e => {
    e.preventDefault();
    const link = acceptedLink($('#cp-link'));
    if (link === null) return;
    const content = [txt.value.trim(), link].filter(Boolean).join('\n');
    if (!content && !cpForm._images?.length) {
      txt.setCustomValidity('Ajoute du texte, une image ou un lien.');
      txt.reportValidity();
      txt.setCustomValidity('');
      return;
    }
    createPost(cpForm, content, {
      commentsDisabled: $('#cp-comments-off').checked,
      collaboration: cpForm.querySelector('.collab-toggle').checked ? cpForm.querySelector('.collaborators').value.trim() || 'communautaire' : ''
    });
    cp.close();
    cpForm.reset();
    cpForm.querySelector('.collaborators').hidden = true;
    $('#cp-preview').innerHTML = '';
    $('#cp-preview').hidden = true;
    count();
    toast('Ton post est publié.');
  });

  eventForm.addEventListener('submit', e => {
    e.preventDefault();
    const link = acceptedLink($('#event-link'));
    if (link === null) return;
    const eventName = $('#event-name').value.trim();
    const description = $('#event-text').value.trim();
    const content = [`📅 ${eventName}`, description, link].filter(Boolean).join('\n');
    const dateValue = new Date($('#event-date').value);
    const date = new Intl.DateTimeFormat('fr-CA', { dateStyle: 'medium', timeStyle: 'short' }).format(dateValue);
    createPost(eventForm, content, {
      collaboration: eventForm.querySelector('.collab-toggle').checked ? eventForm.querySelector('.collaborators').value.trim() || 'communautaire' : '',
      event: { date, place: $('#event-place').value.trim() }
    });
    eventDialog.close();
    eventForm.reset();
    eventForm.querySelector('.collaborators').hidden = true;
    $('#event-preview').innerHTML = '';
    $('#event-preview').hidden = true;
    toast('Ton événement est publié.');
  });

  $('#generate-event-qr').addEventListener('click', () => eventQrDialog.showModal());

  /* ---------- fermeture des dialogues (bouton, clic sur le fond) ---------- */
  document.querySelectorAll('dialog').forEach(d => {
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  });

})();
