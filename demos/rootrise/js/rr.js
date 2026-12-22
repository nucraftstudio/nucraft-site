/* Root & Rise — motion and interaction.
   GSAP + ScrollTrigger drive everything; Lenis adds a gentle scroll inertia on desktop.
   Juice data comes from RR.juices (art.js); in WordPress the same array is printed
   by the Juice Journey widget, so this file does not change between the two. */
(function () {
  const R = window.RR, J = R.juices;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const EDIT = document.body.classList.contains('elementor-editor-active') || /elementor-preview/.test(location.search);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches || EDIT;
  const MOB = matchMedia('(max-width: 820px)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (RM) root.classList.add('rm');
  const hasG = !!window.gsap;
  let lenis = null, stageST = null, floats = [];
  const nav = $('#nav');
  const dark = { pressed: false, visit: false, foot: false };
  if (hasG) gsap.registerPlugin(ScrollTrigger);

  /* ---------------- render ---------------- */
  const fill = (sel, html) => { const el = $(sel); if (el) el.innerHTML = html; return el; };
  fill('#loaderMark', R.mark('#203D32', 84, 2.2));
  fill('#brandMark', R.mark('currentColor', 38, 2.4));
  fill('#footMark', R.mark('#E8BD62', 56, 2.2));
  if (!$('#stage')) { document.body.classList.remove('is-loading'); const l = $('.loader'); l && l.remove(); }

  const HAS_J = !!$('#stage');
  const worlds = $('#worlds') || document.createElement('div');
  worlds.innerHTML = J.map((j, i) => `<div class="world" data-i="${i}">${R.world(j)}</div>`).join('');
  $$('.world').forEach((w, i) => {
    const id = J[i].style;
    if (id === 'green-ritual') $('.w-dapple', w).innerHTML = R.dappleSvg;
    if (id === 'tropical-soul') $('.w-palm', w).innerHTML = R.palmSvg;
    /* real footage hook: set RR.media[id] = {video:'…mp4', poster:'…webp'} and it plays here */
    const m = (R.media || {})[J[i].id] || (J[i].video ? { video: J[i].video, poster: J[i].poster } : null);
    if (m && m.video) w.insertAdjacentHTML('afterbegin', `<video class="w-video" muted loop playsinline preload="none" poster="${m.poster || ''}" src="${m.video}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></video>`);
  });

  const ingWrap = $('#ings') || document.createElement('div');
  ingWrap.innerHTML = J.map((j, k) => `<div class="iset" data-k="${k}">${(R.sets[j.style] || R.sets.sunrise)
    .filter(x => !MOB || x[5] >= .5)
    .map(([n, l, t, sz, rot, d, c]) => (MOB && t < 50 ? [n, l, 50 + t * .6, sz, rot, d, c] : [n, l, t, sz, rot, d, c])).map(([n, l, t, sz, rot, d, c]) => `<div class="ing" data-d="${d}" style="left:${l}%;top:${t}%;width:${sz * (MOB ? 1.5 : 1)}vmin;height:${sz * (MOB ? 1.5 : 1)}vmin;margin:${-sz * (MOB ? .75 : .5)}vmin 0 0 ${-sz * (MOB ? .75 : .5)}vmin;z-index:${Math.round(d * 10)};opacity:${k ? 0 : 1}"><div style="transform:rotate(${rot}deg) scale(${.7 + d * .5})">${R.ingSvg(n, c)}</div></div>`).join('')}</div>`).join('');

  const jb = $('#jBottle') || document.createElement('div');
  jb.innerHTML = R.bottle(J, { label: 'Root and Rise bottle' });

  const jCopy = $('#jCopy') || document.createElement('div');
  jCopy.innerHTML = J.map((j, i) => `<div class="jc" data-i="${i}" style="color:${j.ink}" role="group" aria-label="${j.name}">
      <p class="no anim">No. ${j.no} &nbsp;·&nbsp; Cold-pressed</p>
      <h2 class="anim">${j.name}</h2>
      <p class="hl anim">${j.headline}</p>
      <p class="anim">${j.text}</p>
      <div class="chips anim">${j.ingredients.map(x => `<span>${x}</span>`).join('')}</div>
      <div class="acts anim"><button type="button" class="btn btn-line magnetic open-drawer" data-i="${i}" style="color:${j.ink}"><span>See ingredients</span></button><span class="price">€${j.price}</span></div>
    </div>`).join('');

  const rail = $('#rail') || document.createElement('div');
  rail.innerHTML = J.map((j, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-i="${i}"><span>${j.name}</span><i></i></button>`).join('');

  fill('#land', R.landscape());
  fill('#artCut', R.stepArt.cut());
  fill('#artPress', R.stepArt.press());
  fill('#artPour', R.stepArt.pour());
  fill('#artSeal', R.stepArt.seal());
  if (fill('#lifeScene', R.interior()) && MOB) $('#lifeScene svg').setAttribute('viewBox', '850 0 700 900');
  ['m1', 'm2', 'm3'].forEach(k => fill('#' + k, R.moment(k)));
  fill('#visitArt', R.facade());
  const mqEl = $('#marquee');
  const words = (mqEl && mqEl.dataset.words && JSON.parse(mqEl.dataset.words)) || ['Fresh every morning', 'Organic', 'Cold-pressed', 'Seasonal', 'Made by hand', 'Glass, not plastic'];
  fill('#marquee', [...words, ...words, ...words].map(w => `<span>${w}</span><i>·</i>`).join(''));

  /* split headings into masked words */
  $$('.split').forEach(h => {
    h.innerHTML = h.innerHTML.split(/<br\s*\/?>/i).map(line =>
      line.trim().split(/\s+/).map(w => `<span class="w"><span>${w}</span></span>`).join(' ')).join('<br>');
  });

  /* ---------------- opening hours + status ---------------- */
  const HOURS = window.RR_HOURS || [['Monday', 7, 18], ['Tuesday', 7, 18], ['Wednesday', 7, 18], ['Thursday', 7, 18], ['Friday', 7, 18], ['Saturday', 8, 17], ['Sunday', 9, 15]];
  const now = new Date(), di = (now.getDay() + 6) % 7, h = now.getHours() + now.getMinutes() / 60;
  if ($('#hours')) {
  $('#hours tbody').innerHTML = HOURS.map(([d, o, c], i) => `<tr class="${i === di ? 'today' : ''}"><td>${d}</td><td>${o}:00 – ${c}:00</td></tr>`).join('');
  const [, o, c] = HOURS[di], st = $('#status');
  if (h >= o && h < c) st.innerHTML = `<i></i>Open now · until ${c}:00 today`;
  else {
    const nx = h < o ? ['today', o] : ['tomorrow', HOURS[(di + 1) % 7][1]];
    st.classList.add('closed'); st.innerHTML = `<i></i>Closed now · opens ${nx[0]} at ${nx[1]}:00`;
  }
  }

  /* ---------------- newsletter (demo) ---------------- */
  $('#news') && $('#news').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.currentTarget, v = $('#email').value.trim(), msg = $('#newsMsg');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { msg.textContent = 'Please check your email address.'; $('#email').focus(); return; }
    f.classList.add('done'); msg.textContent = 'Thank you. The next seasonal juice lands in your inbox. (Concept demo: nothing is sent.)';
    if (hasG && !RM) gsap.from(msg, { y: 10, opacity: 0, duration: .6, ease: 'power3.out' });
  });

  /* ---------------- drawer ---------------- */
  const drawer = $('#drawer'), scrim = $('#scrim');
  let lastFocus = null;
  const AMOUNTS = { 'sunrise': ['45%', '25%', '20%', '10%'], 'green-ritual': ['40%', '25%', '15%', '10%', '10%'], 'berry-earth': ['35%', '25%', '20%', '20%'], 'tropical-soul': ['40%', '30%', '20%', '10%'] };
  function openDrawer(i) {
    const j = J[i];
    $('#drawerIn').innerHTML = `<div class="dh" style="background:linear-gradient(160deg,${j.top},${j.bot});color:${j.ink}"><div><p style="font:600 12px var(--sans);letter-spacing:.14em;text-transform:uppercase;font-style:normal;margin:0 0 10px">No. ${j.no}</p><h3 id="drawerTitle">${j.name}</h3><p>${j.headline}</p></div><div>${R.bottle(j)}</div></div>
      <div class="db"><h4 style="font:600 13px var(--sans);letter-spacing:.14em;text-transform:uppercase;margin:28px 0 12px;color:var(--terra)">What's inside</h4>
      <ul>${j.ingredients.map((x, k) => `<li><span>Organic ${x.toLowerCase()}</span><span>${(j.amounts || AMOUNTS[j.id] || [])[k] || ''}</span></li>`).join('')}</ul>
      <p>${j.notes}</p><p class="note">330 ml · pressed daily · keep refrigerated, best within three days · €${j.price}</p><p class="note" style="font-size:13px;opacity:.7">Example recipe proportions for this concept.</p></div>`;
    lastFocus = document.activeElement;
    drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-modal', 'true');
    scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add('on'));
    lenis && lenis.stop();
    $('.drawer-close').focus();
  }
  function closeDrawer() {
    drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true');
    scrim.classList.remove('on'); setTimeout(() => (scrim.hidden = true), 500);
    lenis && lenis.start();
    lastFocus && lastFocus.focus();
  }
  document.addEventListener('click', e => { const b = e.target.closest('.open-drawer'); if (b) openDrawer(+b.dataset.i); });
  if (drawer) { $('.drawer-close').addEventListener('click', closeDrawer); scrim.addEventListener('click', closeDrawer); }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('open')) closeDrawer(); });

  /* ---------------- menu ---------------- */
  const menuBtn = $('.menu-btn'), menu = $('#menu');
  menuBtn && menuBtn.addEventListener('click', () => {
    const open = menuBtn.getAttribute('aria-expanded') !== 'true';
    menuBtn.setAttribute('aria-expanded', open); menu.hidden = !open;
    $('#nav').classList.toggle('light', open);
    if (open && hasG && !RM) gsap.from($$('#menu li'), { y: 40, opacity: 0, stagger: .06, duration: .7, ease: 'power3.out' });
    open ? lenis && lenis.stop() : lenis && lenis.start();
  });
  $$('#menu a').forEach(a => a.addEventListener('click', () => menuBtn.click()));

  /* ---------------- reduced motion: static scenes ---------------- */
  if (RM || !hasG) {
    $('#jCopy') && $('#jCopy').remove();
    const host = $('#top');
    host && host.insertAdjacentHTML('beforeend', J.map((j, i) => `<div class="rm-scene" id="j-${j.id}"><div class="world">${R.world(j)}</div>
      <div class="jc" style="color:${j.ink}"><p class="no">No. ${j.no} · Cold-pressed</p><h2>${j.name}</h2><p class="hl">${j.headline}</p><p>${j.text}</p><div class="chips">${j.ingredients.map(x => `<span>${x}</span>`).join('')}</div><div class="acts"><button type="button" class="btn btn-line open-drawer" data-i="${i}" style="color:${j.ink}"><span>See ingredients</span></button><span class="price">€${j.price}</span></div></div>
      <div class="rb">${R.bottle(j)}</div></div>`).join(''));
    $$('a[href="#juices"]').forEach(a => a.setAttribute('href', '#j-sunrise'));
    document.body.classList.remove('is-loading'); $('.loader').remove();
    return;
  }

  /* ---------------- smooth scroll ---------------- */
  if (window.Lenis && !MOB) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = y => lenis ? lenis.scrollTo(y, { duration: 1.6, easing: t => 1 - Math.pow(1 - t, 4) }) : window.scrollTo({ top: y, behavior: 'smooth' });

  /* ---------------- the journey timeline ---------------- */
  const sets = $$('.iset'), copies = $$('.jc'), liqs = $$('#jBottle .liq'), lbls = $$('#jBottle .lbl');
  const wEls = $$('.world');
  const cx = MOB ? 50 : 62, cy = MOB ? 74 : 62;
  wEls.forEach((w, i) => i && gsap.set(w, { clipPath: `circle(0% at ${cx}% ${cy}%)` }));
  liqs.forEach((l, i) => gsap.set(l, { y: i ? 290 : 0 }));
  copies.forEach((c, i) => gsap.set(c, { autoAlpha: 0 }));

  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  /* 0 → 1: hero hands over to Sunrise */
  tl.addLabel('hero', 0)
    .to($$('#heroCopy .w > span'), { yPercent: -110, stagger: .02, duration: .4, ease: 'power2.in' }, .05)
    .to($$('#heroCopy .kicker, #heroCopy .hero-sub, #heroCopy .hero-ctas'), { y: -40, autoAlpha: 0, stagger: .04, duration: .35, ease: 'power2.in' }, 0)
    .to('.scroll-cue', { autoAlpha: 0, duration: .2 }, 0)
    .to('#heroCopy', { autoAlpha: 0, duration: .05 }, .5)
    .to(jb, { scale: MOB ? 1.06 : 1.1, duration: 1, ease: 'power1.inOut' }, 0)
    .to(ingWrap, { scale: 1.08, duration: 1, ease: 'power1.inOut' }, 0)
    .set(copies[0], { autoAlpha: 1 }, .5)
    .from($$('.anim', copies[0]), { y: 60, autoAlpha: 0, stagger: .05, duration: .45, ease: 'power3.out' }, .5)
    .addLabel('j0', 1.15);

  for (let k = 0; k < J.length - 1; k++) {
    const t0 = 2 + k * 2, a = J[k], b = J[k + 1];
    const out = $$('.ing', sets[k]), inn = $$('.ing', sets[k + 1]);
    tl.to($$('.anim', copies[k]), { y: -50, autoAlpha: 0, stagger: .03, duration: .4, ease: 'power2.in' }, t0)
      .set(copies[k], { autoAlpha: 0 }, t0 + .45)
      .to(out, { yPercent: i => -260 - +out[i].dataset.d * 220, xPercent: i => (parseFloat(out[i].style.left) < 50 ? -1 : 1) * (60 + +out[i].dataset.d * 80), rotation: i => (i % 2 ? 50 : -50), autoAlpha: 0, duration: .6, stagger: .015, ease: 'power2.in' }, t0)
      .to(wEls[k + 1], { clipPath: `circle(150% at ${cx}% ${cy}%)`, duration: .75, ease: 'power2.inOut' }, t0 + .15)
      .to(jb, { y: '-4vh', rotation: -4, duration: .4, ease: 'power2.out' }, t0 + .05)
      .to(liqs[k + 1], { y: 0, duration: .6, ease: 'power2.inOut' }, t0 + .25)
      .to(lbls[k], { opacity: 0, duration: .1 }, t0 + .5)
      .to(lbls[k + 1], { opacity: 1, duration: .1 }, t0 + .52)
      .to(jb, { y: 0, rotation: 0, duration: .5, ease: 'power2.inOut' }, t0 + .5)
      .to('#stage', { color: b.ink, duration: .2 }, t0 + .5)
      .fromTo(inn, { yPercent: i => 240 + +inn[i].dataset.d * 200, rotation: i => (i % 2 ? -40 : 40), autoAlpha: 0 }, { yPercent: 0, rotation: 0, autoAlpha: 1, duration: .6, stagger: .02, ease: 'power3.out' }, t0 + .35)
      .set(copies[k + 1], { autoAlpha: 1 }, t0 + .5)
      .fromTo($$('.anim', copies[k + 1]), { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: .05, duration: .45, ease: 'power3.out' }, t0 + .55)
      .addLabel('j' + (k + 1), t0 + 1.15);
  }
  tl.to({}, { duration: .9 }); // hold on the last juice
  const TOTAL = tl.duration();
  const labelP = i => tl.labels['j' + i] / TOTAL;

  /* idle float on every ingredient (inner element, so scroll transforms stay separate) */
  floats = $$('.ing > div').map((el, i) => gsap.to(el, { y: (i % 2 ? 1 : -1) * (8 + (i % 5) * 3), rotation: '+=' + ((i % 3) - 1) * 6, duration: 3 + (i % 4), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: (i % 7) * .3 }));
  let active = 0;
  const setActive = i => {
    if (i === active) return;
    active = i;
    $$('#rail button').forEach((b, k) => b.setAttribute('aria-selected', k === i));
    $('#jNow').textContent = J[i].no;
    root.style.setProperty('--accent', J[i].acc);
    $$('.w-video').forEach(v => (v.closest('.world').dataset.i == i ? v.play().catch(() => {}) : v.pause()));
    navTheme();
  };
  stageST = ScrollTrigger.create({
    trigger: '#top', start: 'top top', end: () => '+=' + innerHeight * (MOB ? 5.2 : 6.4),
    pin: '#stage', scrub: MOB ? .6 : 1, animation: tl, anticipatePin: 1,
    onUpdate: s => {
      const t = s.progress * TOTAL;
      setActive(t < 2.5 ? 0 : t < 4.5 ? 1 : t < 6.5 ? 2 : 3);
    },
    onToggle: s => { floats.forEach(f => (s.isActive || s.progress < .01 ? f.play() : f.pause())); navTheme(); }
  });
  const jumpTo = i => scrollTo(stageST.start + (stageST.end - stageST.start) * labelP(i) + 2);
  $$('#rail button').forEach(b => b.addEventListener('click', () => jumpTo(+b.dataset.i)));
  rail.addEventListener('keydown', e => {
    if (!/Arrow(Up|Down|Left|Right)/.test(e.key)) return;
    e.preventDefault();
    const n = Math.max(0, Math.min(3, active + (/Down|Right/.test(e.key) ? 1 : -1)));
    jumpTo(n); $$('#rail button')[n].focus();
  });

  gsap.to('#jBottle .wave', { attr: { d: 'M0 54 q15 6 30 0 t30 0 t30 0 t30 0' }, duration: 2.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });

  /* pointer parallax: the camera breathes with the mouse */
  if (FINE) {
    const qs = [[worlds, -10], [ingWrap, -26], [jb, 10]].map(([el, k]) => [gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }), gsap.quickTo(el, 'yPercent', { duration: 1.2, ease: 'power3' }), k, el]);
    $('#stage').addEventListener('pointermove', e => {
      const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
      qs.forEach(([qx, qy, k, el]) => { qx(nx * k); if (el !== jb) qy(ny * k * .08); });
    });
  }

  /* ---------------- loader + intro ---------------- */
  const intro = () => {
    const t = gsap.timeline();
    t.to('.loader', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, .2)
      .set('.loader', { display: 'none' })
      .call(() => document.body.classList.remove('is-loading'))
      .from(worlds, { scale: 1.12, duration: 2, ease: 'expo.out' }, .6)
      .from($$('#heroCopy .w > span'), { yPercent: 110, duration: 1.2, stagger: .06, ease: 'expo.out' }, .8)
      .from($$('#heroCopy .kicker, #heroCopy .hero-sub, #heroCopy .hero-ctas, .scroll-cue'), { y: 30, autoAlpha: 0, duration: 1, stagger: .1, ease: 'expo.out' }, 1.05)
      .from(jb, { yPercent: 40, autoAlpha: 0, duration: 1.6, ease: 'expo.out' }, .85)
      .from($$('.ing', sets[0]), { scale: 0, rotation: -40, duration: 1.4, stagger: .05, ease: 'back.out(1.6)' }, 1);
  };
  Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 2200))]).then(() => { ScrollTrigger.refresh(); intro(); });

  /* ---------------- nav behaviour ---------------- */
  function navTheme() {
    if (!stageST) return;
    const inStage = stageST.isActive || scrollY < stageST.end - 10;
    const lightStage = inStage && (active === 1 || active === 2);
    const light = lightStage || (!inStage && (dark.pressed || dark.visit || dark.foot)) || menuBtn.getAttribute('aria-expanded') === 'true';
    nav.classList.toggle('light', light);
    nav.classList.toggle('solid', !inStage && scrollY > 40);
  }
  [['pressed', '.pressed'], ['visit', '.visit'], ['foot', '.foot']].filter(x => $(x[1])).forEach(([k, sel]) => ScrollTrigger.create({ trigger: sel, start: 'top 40px', end: 'bottom 40px', onToggle: s => { dark[k] = s.isActive; navTheme(); } }));
  let lastY = 0;
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => { const y = s.scroll(); nav.classList.toggle('hide', y > lastY && y > 300 && !stageST.isActive); lastY = y; navTheme(); } });
  [['.pressed', '#E8BD62'], ['.visit', '#E8BD62'], ['.foot', '#E8BD62'], ['.nature', '#C77B59'], ['.life', '#C77B59']].filter(x => $(x[0])).forEach(([sel, c]) => ScrollTrigger.create({ trigger: sel, start: 'top 50%', end: 'bottom 50%', onToggle: s => s.isActive && root.style.setProperty('--accent', c) }));
  ScrollTrigger.create({ trigger: '#top', start: 'top 50%', end: () => stageST.end, onToggle: s => s.isActive && root.style.setProperty('--accent', J[active].acc) });

  /* anchors */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    e.preventDefault();
    if (id === '#juices') return jumpTo(0);
    if (id === '#top') return scrollTo(0);
    const el = $(id); if (!el) return;
    scrollTo(el.getBoundingClientRect().top + scrollY - (id === '#visit' ? 0 : 0));
  }));

  /* ---------------- cursor + magnetic buttons ---------------- */
  if (FINE) {
    const cur = $('.cursor'), qx = gsap.quickTo(cur, 'x', { duration: .25, ease: 'power3' }), qy = gsap.quickTo(cur, 'y', { duration: .25, ease: 'power3' });
    addEventListener('pointermove', e => { qx(e.clientX); qy(e.clientY); });
    document.addEventListener('pointerover', e => cur.classList.toggle('big', !!e.target.closest('a,button,input,.moment')));
    $$('.magnetic').forEach(b => {
      const bx = gsap.quickTo(b, 'x', { duration: .6, ease: 'power3' }), by = gsap.quickTo(b, 'y', { duration: .6, ease: 'power3' });
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); bx((e.clientX - r.left - r.width / 2) * .25); by((e.clientY - r.top - r.height / 2) * .35); });
      b.addEventListener('pointerleave', () => { bx(0); by(0); });
    });
  }

  /* ---------------- generic reveals ---------------- */
  $$('.split').forEach(h => {
    if (h.closest('#heroCopy')) return;
    gsap.from($$('.w > span', h), { yPercent: 110, duration: 1.1, stagger: .05, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  });
  $$('.reveal-up').forEach(el => gsap.from(el, { y: 40, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  $$('.kicker').forEach(el => { if (!el.closest('#heroCopy')) gsap.from(el, { x: -20, autoAlpha: 0, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }); });

  if ($('.nature')) {
  /* ---------------- rooted in nature: the sun rises as you scroll ---------------- */
  const landT = gsap.timeline({ scrollTrigger: { trigger: '.nature', start: 'top bottom', end: 'bottom top', scrub: 1 } });
  landT.fromTo('#lsun', { y: 260 }, { y: -140 }, 0)
    .fromTo('#h1', { y: 30 }, { y: -10 }, 0).fromTo('#h2', { y: 70 }, { y: -20 }, 0).fromTo('#h3', { y: 120 }, { y: -30 }, 0)
    .fromTo('#h4', { y: 170 }, { y: -40 }, 0).fromTo('#h5', { y: 230 }, { y: -60 }, 0)
    .fromTo('#mist1', { x: -80 }, { x: 80 }, 0).fromTo('#mist2', { x: 100 }, { x: -100 }, 0);
  gsap.from('.pillar', { y: 60, autoAlpha: 0, stagger: .12, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.pillars', start: 'top 85%' } });

  }
  if ($('.pressed')) {
  /* ---------------- freshly pressed: horizontal track with scrubbed steps ---------------- */
  const steps = {
    cut: tl2 => tl2.to('#knife', { y: 0, duration: .45, ease: 'power2.in' }).set('#cutWhole', { autoAlpha: 0 }).fromTo(['#cutL', '#cutR'], { autoAlpha: 0 }, { autoAlpha: 1, duration: .01 })
      .to('#cutL', { x: -34, rotation: -8, svgOrigin: '200 218', duration: .35, ease: 'power2.out' }).to('#cutR', { x: 34, rotation: 8, svgOrigin: '200 218', duration: .35, ease: 'power2.out' }, '<')
      .to('#knife', { y: -150, duration: .35, ease: 'power2.inOut' }, '<').to('#cutDrops', { opacity: 1, y: 8, duration: .2 }, '<.1'),
    press: tl2 => tl2.to('#plate', { y: 64, duration: .45, ease: 'power2.in' }).to('#pile', { scaleY: .55, svgOrigin: '200 196', duration: .4 }, '<.15')
      .fromTo('#stream', { scaleY: 0 }, { scaleY: 1, duration: .15 }).fromTo('#jugFill', { scaleY: 0 }, { scaleY: .85, duration: .45 }),
    pour: tl2 => tl2.to('#jug', { rotation: 38, svgOrigin: '150 120', duration: .35, ease: 'power2.inOut' }).to('#pstream', { strokeDashoffset: 0, duration: .15 })
      .to('#jugLevel', { y: 60, duration: .5 }).to('#bfill', { y: 40, duration: .5 }, '<'),
    seal: tl2 => tl2.set('#label', { scaleX: 0, svgOrigin: '60 210' }, 0).to('#cap', { y: 0, duration: .4, ease: 'bounce.out' }).to('#label', { scaleX: 1, duration: .35, ease: 'power3.out' }).to('#stamp', { opacity: 1, duration: .15 })
  };
  const track = $('#track');
  if (!MOB) {
    const dist = () => track.scrollWidth - innerWidth;
    const horiz = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.pressed-pin', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true } });
    $$('.step').forEach(stp => { const t2 = gsap.timeline({ scrollTrigger: { trigger: stp, containerAnimation: horiz, start: 'left 85%', end: 'center 45%', scrub: true } }); steps[stp.dataset.step](t2); });
  } else {
    $$('.step').forEach(stp => { const t2 = gsap.timeline({ scrollTrigger: { trigger: stp, start: 'top 80%', end: 'center 40%', scrub: true } }); steps[stp.dataset.step](t2); });
  }

  }
  if ($('.life')) {
  /* ---------------- more than a juice ---------------- */
  gsap.fromTo('#lifeScene svg', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.life', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('#sunpatch', { x: -160, skewX: -6 }, { x: 160, skewX: 6, ease: 'none', scrollTrigger: { trigger: '.life', start: 'top bottom', end: 'bottom top', scrub: 1 } });
  gsap.to('#leaves', { rotation: 2.5, svgOrigin: '1335 640', duration: 3.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to('#iBottles', { y: -6, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  /* marquee speed follows scroll velocity */
  const mq = $('#marquee'), mqT = gsap.to(mq, { xPercent: -33.333, duration: 28, ease: 'none', repeat: -1 });
  ScrollTrigger.create({ trigger: '.marquee', start: 'top bottom', end: 'bottom top', onUpdate: s => { const v = Math.min(4, 1 + Math.abs(s.getVelocity()) / 500); gsap.to(mqT, { timeScale: s.direction * v, duration: .4, overwrite: true }); gsap.to(mqT, { timeScale: s.direction, duration: 1.2, delay: .4 }); } });
  gsap.from('.moment-art', { scale: .6, rotation: -20, autoAlpha: 0, stagger: .12, duration: 1.2, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.moments', start: 'top 85%' } });
  gsap.to('.m-sun', { y: -10, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });

  }
  if ($('.visit')) {
  /* ---------------- visit ---------------- */
  gsap.fromTo('#visitArt svg', { yPercent: 4, scale: 1.08 }, { yPercent: -4, scale: 1, ease: 'none', scrollTrigger: { trigger: '.visit', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.to('#olive', { rotation: 1.5, svgOrigin: '724 810', duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.from('.hours tr', { x: 20, autoAlpha: 0, stagger: .05, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: '.hours', start: 'top 88%' } });

  }
  addEventListener('load', () => ScrollTrigger.refresh());
  /* expose for testing and for the WordPress wrapper */
  R.api = { tl, stageST, jumpTo, lenis };
})();
