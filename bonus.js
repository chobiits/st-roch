/* ===== Roch n'Roll — page Bonus : étagère de collection, calendrier, rabais, scan de QR ===== */
(() => {
  'use strict';
  const { ROCKS, REWARDS, PLACEHOLDER } = window.RNR;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const rockById = id => ROCKS.find(r => r.id === id);
  const fmtLong = d => new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  const fmtHM = d => `${pad(d.getHours())} h ${pad(d.getMinutes())}`;
  const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const CAP = '#bdb4a6';

  /* ---------- apparition au défilement ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
  }), { threshold: .08 });
  $$('.hb, .sec').forEach(el => io.observe(el));

  /* ---------- état (localStorage) ---------- */
  const KEY = 'rnr_bonus_v1';
  const load = () => {
    try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.found) return { bonus: 0, spent: 0, coupons: [], ...o }; } catch (e) { }
    return { found: {}, bonus: 0, spent: 0, coupons: [] };
  };
  let S = load();
  const DEFAULT_PROFILE = {
    firstName: 'Alex',
    lastName: 'Exemple',
    address: '123 rue Imaginaire, Saint-Roch',
    phone: '418-555-0137'
  };
  S.profile = { ...DEFAULT_PROFILE, ...(S.profile || {}) };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const PRECOLLECTED = ['qr-rue', 'qr-affiches', 'qr-trottoir', 'qr-poteau', 'qr-jaune'];
  const PRECOLLECTED_VERSION = 1;
  if (S.precollectedVersion !== PRECOLLECTED_VERSION) {
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    PRECOLLECTED.forEach((id, i) => {
      const dayNumber = 1 + Math.floor((today.getDate() - 1) * i / (PRECOLLECTED.length - 1));
      const foundAt = new Date(today.getFullYear(), today.getMonth(), dayNumber, 12);
      S.found[id] = { ts: foundAt.getTime(), day: dayKey(foundAt) };
    });
    S.precollectedVersion = PRECOLLECTED_VERSION;
    save();
  }
  if (S.starterPointsVersion !== 3) {
    if (S.starterPointsVersion === 1) S.bonus = Math.max(0, S.bonus - 50);
    S.bonus += 50;
    S.starterPointsVersion = 3;
    save();
  }
  const foundList = () => Object.entries(S.found)
    .map(([id, f]) => ({ ...rockById(id), ts: f.ts, day: f.day })).filter(r => r.id).sort((a, b) => a.ts - b.ts);
  const points = () => foundList().reduce((n, r) => n + r.pts, 0) + S.bonus - S.spent;
  const streak = () => {
    const days = new Set(Object.values(S.found).map(f => f.day));
    const d = new Date(); d.setHours(12, 0, 0, 0);
    if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
    let n = 0;
    while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  };
  function collect(id) {
    const rock = rockById(id);
    if (!rock) return null;
    if (S.found[id]) return { status: 'dup', rock, f: S.found[id] };
    const now = new Date(), today = dayKey(now);
    const firstToday = !Object.values(S.found).some(f => f.day === today);
    S.found[id] = { ts: now.getTime(), day: today };
    const st = streak();
    const bonus = firstToday && st >= 2 ? Math.min(5 * (st - 1), 25) : 0;
    S.bonus += bonus;
    save();
    return { status: 'new', rock, bonus, streak: st, f: S.found[id] };
  }

  /* ---------- tuile image (placeholder gris, ou vraie image si PLACEHOLDER = false) ---------- */
  const hasImg = r => !PLACEHOLDER && !!r.img;
  const imgVars = r => `--img:url('assets/${r.img}');--fit:${r.fit || 'cover'};--ibg:${r.ibg || '#222'};--pos:${r.pos || '50% 50%'}`;
  const tileHTML = r => `<span class="tile${hasImg(r) ? ' img' : ''}" style="--cap:${CAP};${hasImg(r) ? imgVars(r) : ''}"></span>`;

  /* ---------- toast ---------- */
  let tt;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200);
  }

  /* =====================================================================
     01 · ÉTAGÈRE
     ===================================================================== */
  const shelf = $('#shelf'), track = $('#track');
  let activeId = null, builtSig = '';
  const visible = () => ROCKS;

  function metrics() {                      // largeurs réelles (px) des tranches, lues via les variables CSS
    const p = document.createElement('div');
    p.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;left:0;top:0';
    p.innerHTML = '<i style="display:block;width:var(--sw)"></i><i style="display:block;width:var(--aw)"></i><i style="display:block;width:var(--gap)"></i><i style="display:block;width:var(--shelf-start)"></i>';
    shelf.appendChild(p);
    const [sw, aw, gap, start] = [...p.children].map(e => e.getBoundingClientRect().width);
    p.remove();
    return { sw, aw, gap, start };
  }
  function layoutShelf(instant) {
    const list = visible(), i = Math.max(0, list.findIndex(r => r.id === activeId));
    const m = metrics();
    const x = m.start - i * (m.sw + m.gap);
    if (instant) { track.style.transition = 'none'; }
    track.style.setProperty('--x', x + 'px');
    if (instant) { void track.offsetWidth; track.style.transition = ''; }
    $$('.sp', track).forEach((el, j) => {
      el.style.setProperty('--k', Math.abs(j - i));
      const on = j === i; el.classList.toggle('on', on);
      el.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }
  function spineHTML(r, i) {
    const f = S.found[r.id], hv = (.8 + ((hash(r.id) >> 3) % 21) / 100).toFixed(2);
    const img = f && hasImg(r);
    return `<button type="button" class="sp${f ? '' : ' lock'}" data-sp="${r.id}" style="--n:${i};--hv:${hv};--cap:${CAP}" aria-label="${f ? esc(r.name) : 'Caillou à découvrir'}">
      <i class="ly a"></i><i class="ly b"></i>
      <span class="face${img ? ' img' : ''}"${img ? ` style="${imgVars(r)}"` : ''}><span class="cap"></span>
        <span class="sp-txt">${f ? esc(r.name) : '???'}</span>
        <span class="sp-cov"></span>
      </span></button>`;
  }
  function renderShelf() {
    const list = visible();
    if (!list.some(r => r.id === activeId)) {
      const lastFound = foundList().filter(r => list.some(x => x.id === r.id)).pop();
      const firstPrecollected = list.find(r => PRECOLLECTED.includes(r.id) && S.found[r.id]);
      activeId = (firstPrecollected || lastFound || list[0]).id;
    }
    const sig = list.map(r => r.id + (S.found[r.id] ? '1' : '0')).join(',');
    if (sig !== builtSig) {                       // reconstruit seulement si le contenu a changé
      const first = !builtSig; builtSig = sig;
      track.innerHTML = list.map(spineHTML).map((h, i) => h.replace('data-sp=', `data-sp=`)).join('');
      layoutShelf(true);
      if (first) requestAnimationFrame(() => layoutShelf(true));
    } else layoutShelf(false);
    renderDetail(false);
  }
  function renderDetail(animate) {
    const list = visible(), i = list.findIndex(r => r.id === activeId), r = list[i];
    if (!r) return;
    const f = S.found[r.id];
    $('#dt-name').textContent = f ? r.name : '???';
    $('#dt-place').textContent = f ? r.place : 'Indice : ' + r.place;
    $('#dt-meta').textContent = f ? `Trouvé le ${fmtLong(new Date(f.ts))}` : 'À découvrir';
    if (animate && !reduce) { const d = $('#detail'); d.classList.remove('sw'); void d.offsetWidth; d.classList.add('sw'); }
  }
  function setActive(id) {
    if (id === activeId) return;
    activeId = id; layoutShelf(false); renderDetail(true);
  }
  function step(dir) {
    const list = visible(), i = list.findIndex(r => r.id === activeId);
    setActive(list[(i + dir + list.length) % list.length].id);
  }
  $('#sp-prev').addEventListener('click', () => step(-1));
  $('#sp-next').addEventListener('click', () => step(1));
  shelf.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { step(1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); }
  });
  // balayage au doigt / à la souris
  let drag = null;
  shelf.addEventListener('pointerdown', e => { drag = { x: e.clientX, moved: false }; });
  shelf.addEventListener('pointermove', e => { if (drag && Math.abs(e.clientX - drag.x) > 8) drag.moved = true; });
  const endDrag = e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, moved = drag.moved; drag = null;
    if (Math.abs(dx) > 45) { step(dx < 0 ? 1 : -1); shelf.dataset.sw = '1'; setTimeout(() => delete shelf.dataset.sw, 50); }
    else if (moved) { shelf.dataset.sw = '1'; setTimeout(() => delete shelf.dataset.sw, 50); }
  };
  shelf.addEventListener('pointerup', endDrag);
  shelf.addEventListener('pointercancel', () => { drag = null; });
  shelf.addEventListener('click', e => {
    if (shelf.dataset.sw) return;
    const sp = e.target.closest('.sp'); if (!sp) return;
    const id = sp.dataset.sp;
    if (id === activeId) { const f = S.found[id]; if (f) showRock({ status: 'dup', rock: rockById(id), f }); }
    else setActive(id);
  });
  new ResizeObserver(() => layoutShelf(true)).observe(shelf);

  /* =====================================================================
     02 · CALENDRIER
     ===================================================================== */
  const now0 = new Date();
  let cur = { y: now0.getFullYear(), m: now0.getMonth() };
  function renderCal(dir) {
    const first = new Date(cur.y, cur.m, 1), nDays = new Date(cur.y, cur.m + 1, 0).getDate();
    const mName = new Intl.DateTimeFormat('fr-CA', { month: 'long' }).format(first);
    $('#m-title').innerHTML = `${esc(mName)}<small>${cur.y}</small>`;
    $('#m-next').disabled = cur.y === now0.getFullYear() && cur.m === now0.getMonth();
    const byDay = {};
    foundList().forEach(r => (byDay[r.day] ||= []).push(r));
    const today = dayKey(new Date());
    let h = '', n = 0;
    for (let i = 0; i < first.getDay(); i++) h += '<div class="day blank" aria-hidden="true"></div>';
    for (let d = 1; d <= nDays; d++, n++) {
      const key = `${cur.y}-${pad(cur.m + 1)}-${pad(d)}`, list = byDay[key];
      const isToday = key === today, future = key > today;
      const cls = 'day' + (isToday ? ' today' : '') + (future ? ' future' : '') + (list ? ' has' : '');
      const label = `${d} ${mName}`, st = `--n:${n}`;
      if (list) {
        const r = list[list.length - 1];
        h += `<button type="button" class="${cls}" style="${st}" data-day="${key}" aria-label="${esc(label)} : ${esc(r.name)}${list.length > 1 ? ' et d’autres cailloux' : ''}"><b>${d}</b>${tileHTML(r)}</button>`;
      } else if (isToday) {
        h += `<button type="button" class="${cls}" style="${st}" data-scan aria-label="${esc(label)} : scanner un caillou"><b>${d}</b><span class="plus" aria-hidden="true">+</span></button>`;
      } else h += `<div class="${cls}" style="${st}"><b>${d}</b></div>`;
    }
    const grid = $('#grid');
    grid.innerHTML = h;
    if (dir && !reduce) grid.animate([{ opacity: 0, transform: `translateX(${dir * 36}px)` }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
    $('#cal-hint').textContent = foundList().length
      ? 'Touche un des timbres pour revoir son histoire. Un nouveau timbre = un nouveau lieu à découvrir.'
      : 'Ton calendrier est vide : scanne ton premier QR code pour y poser un caillou.';
  }
  $('#m-prev').addEventListener('click', () => { cur.m--; if (cur.m < 0) { cur.m = 11; cur.y--; } renderCal(-1); });
  $('#m-next').addEventListener('click', () => { cur.m++; if (cur.m > 11) { cur.m = 0; cur.y++; } renderCal(1); });

  /* =====================================================================
     03 · RABAIS & COUPONS
     ===================================================================== */
  const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const newCode = () => 'ROCH-' + Array.from(crypto.getRandomValues(new Uint8Array(4)), b => CODE_CHARS[b % CODE_CHARS.length]).join('');
  const MAXC = Math.max(...REWARDS.map(r => r.cost));
  let sureId = null, sureT, lastCoupon = null;
  function renderRew() {
    const pts = points();
    $('#rew-h').innerHTML = `Ton solde : <em>${pts} cailloux</em>`;
    $('#m-fill').style.width = Math.min(100, (pts / MAXC) * 100) + '%';
    $('#m-marks').innerHTML = REWARDS.slice().sort((a, b) => a.cost - b.cost).map(r =>
      `<li class="${pts >= r.cost ? 'hit' : ''}" style="--p:${(r.cost / MAXC) * 100}%"><i></i><span><b>${r.cost}</b>${esc(r.kind)}</span></li>`).join('');
    $('#rewards').innerHTML = REWARDS.map((r, i) => {
      const can = pts >= r.cost, sure = sureId === r.id;
      const btn = can
        ? `<button type="button" data-buy="${r.id}" class="${sure ? 'sure' : ''}">${sure ? `Confirmer −${r.cost}` : 'Échanger'}</button>`
        : `<button type="button" disabled>Encore ${r.cost - pts}</button>`;
      return `<article class="rw${can ? ' can' : ''}" style="--d:${(i % 3) * 90 + Math.floor(i / 3) * 150}ms"><span class="k">${esc(r.kind)}</span><h4>${esc(r.title)}</h4><p class="p">${esc(r.partner)}</p><p class="d">${esc(r.desc)}</p><div class="row"><span class="c">${r.cost}<small>pts</small></span>${btn}</div></article>`;
    }).join('');
    const cs = S.coupons.slice().reverse();
    $('#coupons-wrap').hidden = !cs.length;
    $('#coupons').innerHTML = cs.map(c => {
      const rw = REWARDS.find(r => r.id === c.rid) || { title: c.rid, partner: '', kind: '' };
      return `<article class="tk ${c.used ? 'used' : ''}${c.code === lastCoupon ? ' new' : ''}"><div class="l"><span class="k">${esc(rw.kind)} · ${esc(rw.partner)}</span><h4>${esc(rw.title)}</h4><span class="code">${esc(c.code)}</span><span class="e">${c.used ? 'Utilisé' : 'Valide jusqu\'au ' + fmtLong(new Date(c.exp))}</span></div><div class="r"><button type="button" data-use="${esc(c.code)}">${c.used ? 'Réactiver' : 'Marquer utilisé'}</button></div></article>`;
    }).join('');
    lastCoupon = null;
  }
  function buy(id) {
    const r = REWARDS.find(x => x.id === id);
    if (!r || points() < r.cost) return;
    if (sureId !== id) {
      sureId = id; renderRew();
      clearTimeout(sureT); sureT = setTimeout(() => { sureId = null; renderRew(); }, 4000);
      return;
    }
    sureId = null; clearTimeout(sureT);
    S.spent += r.cost;
    const exp = new Date(); exp.setDate(exp.getDate() + 30);
    const code = newCode();
    S.coupons.push({ rid: r.id, code, ts: Date.now(), exp: exp.getTime(), used: false });
    lastCoupon = code; save(); renderAll();
    toast(`Coupon « ${r.title} » ajouté. Montre-le au comptoir!`);
    $('#coupons-wrap').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }

  const renderAll = () => {
    renderShelf();
    renderCal();
    renderRew();
    $('#rock-balance').textContent = points();
  };

  /* ---------- fenêtre « caillou trouvé / détail » ---------- */
  const fd = $('#found');
  function showRock(res) {
    const r = res.rock, isNew = res.status === 'new';
    $('#fd-rock').innerHTML = tileHTML(r);
    const tag = $('#fd-tag');
    tag.className = 'fd-tag';
    tag.textContent = `Trouvé le ${fmtLong(new Date(res.f.ts))} · ${fmtHM(new Date(res.f.ts))}`;
    $('#fd-name').textContent = r.name;
    $('#fd-place').textContent = r.place;
    $('#fd-ok').textContent = isNew ? 'Voir dans mon calendrier' : 'Fermer';
    fd.dataset.pulse = isNew ? '1' : '';
    if (!fd.open) fd.showModal();
    if (isNew && !reduce) sparks();
  }
  function sparks() {
    const stage = $('.fd-stage', fd), imgs = ['etoile-jaune', 'etoile-bleu', 'etoile-orange', 'etoile'];
    for (let i = 0; i < 12; i++) {
      const im = document.createElement('img');
      im.src = `assets/${imgs[i % 4]}.png`; im.alt = ''; im.className = 'fd-spark';
      stage.appendChild(im);
      const a = (i / 12) * Math.PI * 2 + Math.random() * .4, d = 110 + Math.random() * 70;
      im.animate([
        { transform: 'translate(-50%,-50%) scale(.2) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) scale(1) rotate(${(Math.random() - .5) * 360}deg)`, opacity: 0 }
      ], { duration: 1100 + Math.random() * 400, delay: 250, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' }).onfinish = () => im.remove();
    }
  }

  function renderProfile() {
    const p = S.profile;
    $('#profile-first-name').textContent = p.firstName;
    $('#profile-last-name').textContent = p.lastName;
    $('#profile-address').textContent = p.address;
    $('#profile-phone').textContent = p.phone;
    $('.profile-heading h2').textContent = `${p.firstName} ${p.lastName}`;
    $('#profile-initials').textContent = `${p.firstName[0] || ''}${p.lastName[0] || ''}`.toUpperCase();
    const avatar = $('#profile-avatar-image');
    avatar.hidden = !p.icon;
    $('#profile-initials').hidden = !!p.icon;
    $('#reset-profile-icon').hidden = !p.icon;
    if (p.icon) avatar.src = p.icon;
  }
  $('#edit-profile').addEventListener('click', () => {
    $('#edit-first-name').value = S.profile.firstName;
    $('#edit-last-name').value = S.profile.lastName;
    $('#edit-address').value = S.profile.address;
    $('#edit-phone').value = S.profile.phone;
    $('#profile-edit').showModal();
  });
  const profileIconInput = $('#profile-icon-input');
  $('#edit-profile-icon').addEventListener('click', () => profileIconInput.click());
  $('#reset-profile-icon').addEventListener('click', () => {
    delete S.profile.icon;
    save();
    renderProfile();
    toast('Icône du profil réinitialisée.');
  });
  profileIconInput.addEventListener('change', async () => {
    const file = profileIconInput.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast('Choisis un fichier image pour l’icône.');
      profileIconInput.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast('L’image doit faire moins de 10 Mo.');
      profileIconInput.value = '';
      return;
    }
    try {
      const image = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Lecture de l’image impossible.'));
        reader.onload = () => {
          const img = new Image();
          img.onerror = () => reject(new Error('Image invalide.'));
          img.onload = () => resolve(img);
          img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
      });
      const scale = Math.min(1, 128 / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Préparation de l’image impossible.');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      S.profile.icon = canvas.toDataURL('image/jpeg', .82);
      save();
      renderProfile();
      toast('Icône du profil mise à jour.');
    } catch (error) {
      toast(error.message || 'Impossible de mettre à jour l’icône.');
    } finally {
      profileIconInput.value = '';
    }
  });
  $('#profile-form').addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    S.profile = {
      ...S.profile,
      firstName: String(data.get('firstName')).trim(),
      lastName: String(data.get('lastName')).trim(),
      address: String(data.get('address')).trim(),
      phone: String(data.get('phone')).trim()
    };
    save();
    renderProfile();
    $('#profile-edit').close();
    toast('Profil fictif mis à jour.');
  });
  fd.addEventListener('close', () => {
    $$('.fd-spark', fd).forEach(e => e.remove());
    if (fd.dataset.pulse) {                       // nouveau caillou : on glisse vers le calendrier, au bon jour
      fd.dataset.pulse = '';
      cur = { y: now0.getFullYear(), m: now0.getMonth() };
      renderCal();
      const cell = $(`.day[data-day="${dayKey(new Date())}"]`);
      $('#calendrier').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      setTimeout(() => cell && cell.classList.add('pulse'), reduce ? 0 : 700);
    }
  });

  /* ---------- scanner de QR ---------- */
  const dlg = $('#scan'), vid = $('#sc-video'), msg = $('#sc-msg');
  const scan = { stream: null, token: 0, det: null, canvas: null, ctx: null, cool: 0 };
  const setMsg = t => { msg.textContent = t; };
  function parseCode(t) {
    t = String(t || '').trim();
    if (!t) return null;
    let id = null;
    try { id = new URL(t).searchParams.get('caillou'); } catch (e) { }
    if (!id) { const m = t.match(/rochnroll:caillou:([\w-]+)/i); if (m) id = m[1]; }
    if (!id) id = t;
    id = id.toLowerCase().trim();
    return rockById(id) ? id : null;
  }
  function loadJsQR() {
    if (window.jsQR) return Promise.resolve();
    const srcs = ['assets/jsQR.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/jsQR/1.4.0/jsQR.min.js', 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js'];
    return srcs.reduce((p, s) => p.then(() => window.jsQR ? null : new Promise(res => {
      const el = document.createElement('script'); el.src = s; el.onload = el.onerror = () => res(); document.head.appendChild(el);
    })), Promise.resolve());
  }
  async function openScan() {
    if (!dlg.open) dlg.showModal();
    const token = ++scan.token;
    setMsg('Ouverture de la caméra…');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMsg(window.isSecureContext ? 'Caméra indisponible sur cet appareil. Entre un code ci-dessous.'
        : 'La caméra demande une connexion sécurisée (https). Entre un code ci-dessous.');
      return;
    }
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    } catch (e) {
      if (token === scan.token) setMsg(e.name === 'NotAllowedError' ? 'Accès à la caméra refusé. Autorise-le dans les réglages du navigateur, ou entre un code.' : 'Impossible d\'ouvrir la caméra. Entre un code ci-dessous.');
      return;
    }
    if (token !== scan.token) { stream.getTracks().forEach(t => t.stop()); return; }
    scan.stream = stream; vid.srcObject = stream;
    try { await vid.play(); } catch (e) { }
    scan.det = null;
    if ('BarcodeDetector' in window) {
      try { if ((await BarcodeDetector.getSupportedFormats()).includes('qr_code')) scan.det = new BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { }
    }
    if (!scan.det) await loadJsQR();
    if (token !== scan.token) return;
    if (!scan.det && !window.jsQR) { setMsg('Lecture de QR impossible ici. Utilise l\'appareil photo du téléphone ou entre un code.'); return; }
    setMsg('Vise le QR code d\'un caillou');
    tick(token);
  }
  function stopScan() {
    scan.token++;
    if (scan.stream) scan.stream.getTracks().forEach(t => t.stop());
    scan.stream = null; vid.srcObject = null;
  }
  async function readFrame() {
    if (vid.readyState < 2 || !vid.videoWidth) return null;
    if (scan.det) { const r = await scan.det.detect(vid); return r[0] ? r[0].rawValue : null; }
    const k = Math.min(1, 640 / vid.videoWidth), w = Math.round(vid.videoWidth * k), h = Math.round(vid.videoHeight * k);
    if (!scan.canvas) { scan.canvas = document.createElement('canvas'); scan.ctx = scan.canvas.getContext('2d', { willReadFrequently: true }); }
    scan.canvas.width = w; scan.canvas.height = h;
    scan.ctx.drawImage(vid, 0, 0, w, h);
    const d = scan.ctx.getImageData(0, 0, w, h);
    const c = window.jsQR(d.data, w, h, { inversionAttempts: 'dontInvert' });
    return c ? c.data : null;
  }
  function tick(token) {
    setTimeout(async () => {
      if (token !== scan.token) return;
      let txt = null;
      try { txt = await readFrame(); } catch (e) { }
      if (token !== scan.token) return;
      if (txt && Date.now() > scan.cool) {
        const id = parseCode(txt);
        if (id) { found(id); return; }
        scan.cool = Date.now() + 2000;
        setMsg('Ce QR code n\'est pas un caillou Roch n\'Roll.');
        setTimeout(() => token === scan.token && setMsg('Vise le QR code d\'un caillou'), 2000);
      }
      tick(token);
    }, 120);
  }
  function found(id) {
    stopScan(); if (dlg.open) dlg.close();
    const res = collect(id);
    if (!res) return;
    if (navigator.vibrate) navigator.vibrate(res.status === 'new' ? [60, 40, 90] : 40);
    activeId = id;                                   // l'étagère se recentre sur le nouveau caillou
    renderAll();
    showRock(res);
  }
  dlg.addEventListener('close', stopScan);
  dlg.addEventListener('cancel', stopScan);
  $('#sc-form').addEventListener('submit', e => {
    e.preventDefault();
    const id = parseCode($('#sc-code').value);
    if (!id) { setMsg('Code inconnu. Essaie : ' + ROCKS.slice(0, 3).map(r => r.id).join(', ') + '…'); return; }
    $('#sc-code').value = ''; found(id);
  });
  $('#sc-demo').addEventListener('click', () => {
    const left = ROCKS.filter(r => !S.found[r.id]), pool = left.length ? left : ROCKS;
    found(pool[Math.floor(Math.random() * pool.length)].id);
  });

  /* ---------- événements ---------- */
  $('#fab-scan').addEventListener('click', openScan);
  document.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-close]')) { const d = t.closest('dialog'); if (d) d.close(); return; }
    if (t.closest('[data-scan]')) { openScan(); return; }
    const day = t.closest('[data-day]');
    if (day) { const l = foundList().filter(r => r.day === day.dataset.day); if (l.length) { const r = l[l.length - 1]; showRock({ status: 'dup', rock: r, f: S.found[r.id] }); } return; }
    const b = t.closest('[data-buy]'); if (b) { buy(b.dataset.buy); return; }
    const u = t.closest('[data-use]');
    if (u) { const c = S.coupons.find(x => x.code === u.dataset.use); if (c) { c.used = !c.used; save(); renderRew(); } return; }
  });
  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d && d.id !== 'scan') d.close(); }));

  /* ---------- démarrage ---------- */
  renderProfile();
  renderAll();
  const q = new URLSearchParams(location.search).get('caillou');
  if (q) {                                           // arrivée via un QR scanné avec l'appareil photo du téléphone
    const id = parseCode(q);
    history.replaceState(null, '', location.pathname + location.hash);
    if (id) setTimeout(() => found(id), 700);
    else toast('Ce QR code n\'est pas un caillou Roch n\'Roll.');
  }
})();
