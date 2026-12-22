/* Marrow · From forest to furniture
   Animation architecture
   - Lenis drives smooth scroll on desktop and feeds GSAP ScrollTrigger.
   - Each chapter owns one ScrollTrigger timeline (pinned + scrubbed on desktop).
   - Video: lazy src (desktop or mobile encode), play only while visible/active,
     scrubbed by scroll where it serves the story (origin trunk, reveal surface).
   - Lite mode (touch / narrow): native scroll, no horizontal pins, sticky stacks.
   - Reduced motion: no smooth scroll, no pins, no autoplay; posters only. */
(() => {
  const d = document, html = d.documentElement, W = window;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LITE = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
  const FINE = matchMedia('(pointer: fine)').matches && !LITE && !RM;
  if (RM) html.classList.add('rm');
  if (LITE) html.classList.add('lite');
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];

  gsap.registerPlugin(ScrollTrigger, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* ---------------- video ---------------- */
  const srcFor = v => (LITE ? v.dataset.srcM || v.dataset.src : v.dataset.src);
  function load(v) {
    if (v.dataset.loaded) return;
    v.dataset.loaded = '1';
    // scroll-scrubbed clips are fetched whole into a blob so seeking never waits on the network
    // (and works on hosts without byte-range support)
    if (scrubbed.has(v) && W.fetch && W.URL) {
      v.preload = 'auto';
      fetch(srcFor(v)).then(r => r.blob()).then(b => { v.src = URL.createObjectURL(b); v.load(); })
        .catch(() => { v.src = srcFor(v); v.load(); });
      return;
    }
    v.preload = 'metadata';
    v.src = srcFor(v);
    v.load();
  }
  function play(v) { load(v); const p = v.play(); if (p) p.catch(() => {}); }
  function pause(v) { if (!v.paused) v.pause(); }

  const managed = $$('video[data-src]').filter(v => !v.closest('.tf__layer') && !v.closest('.chapters'));
  const scrubbed = new Set(LITE || RM ? [] : $$('video[data-scrub], .reveal__detail video'));
  if (!RM) {
    const pre = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && load(e.target)), { rootMargin: '120% 0px' });
    const vis = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (scrubbed.has(v)) return;
      e.isIntersecting ? play(v) : pause(v);
    }), { threshold: 0.08 });
    managed.forEach(v => { pre.observe(v); vis.observe(v); if (!scrubbed.has(v)) v.loop = true; });
    $$('.tf__layer video').forEach(v => pre.observe(v));
  }
  const fv = $('.forest video');
  if (RM) { fv.removeAttribute('autoplay'); } else { load(fv); play(fv); }

  // smoothed scroll-scrubbing for a video element
  function scrubber(v) {
    let target = 0, cur = 0, raf = 0;
    const tick = () => {
      raf = 0;
      if (!v.duration || v.readyState < 1) { raf = requestAnimationFrame(tick); return; }
      cur += (target - cur) * 0.22;
      if (Math.abs(target - cur) < 0.002) cur = target;
      const t = Math.min(v.duration - 0.05, Math.max(0, cur * v.duration));
      if (Math.abs(v.currentTime - t) > 0.012) v.currentTime = t;
      if (cur !== target) raf = requestAnimationFrame(tick);
    };
    return p => { load(v); target = p; if (!raf) raf = requestAnimationFrame(tick); };
  }

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (!RM && !LITE && W.Lenis) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------------- helpers ---------------- */
  const splits = new Map();
  function lines(el) {
    if (splits.has(el)) return splits.get(el).lines;
    const s = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-l' });
    splits.set(el, s);
    return s.lines;
  }
  const passport = $('.passport'), pDay = $('.passport__day'), pStage = $('.passport__stage');
  let lastPass = '';
  function setPassport(day, stage) {
    const key = day + stage;
    if (key === lastPass) return;
    lastPass = key;
    if (RM) { pDay.textContent = day; pStage.textContent = stage; return; }
    gsap.to([pDay, pStage], { opacity: 0, y: -6, duration: .2, onComplete() {
      pDay.textContent = day; pStage.textContent = stage;
      gsap.fromTo([pDay, pStage], { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .35, stagger: .05 });
    } });
  }

  /* ---------------- mobile captions for stacked transformation ---------------- */
  if (LITE || RM) {
    const st = $('.tf__stage');
    st.insertBefore($('.tf__intro'), st.firstChild);
    $$('.tf__cap').forEach(cap => {
      const layer = $(`.tf__layer[data-i="${cap.dataset.i}"]`);
      const m = d.createElement('div');
      m.className = 'tf__mcap';
      m.innerHTML = cap.innerHTML;
      layer.appendChild(m);
    });
  }

  /* ---------------- loader + hero ---------------- */
  function intro() {
    const title = $('.forest__title');
    const tl = gsap.timeline();
    if (RM) { $('.loader') && $('.loader').remove(); passport.classList.add('is-on'); return; }
    const count = $('.loader__count'), o = { n: 0 };
    tl.to('.loader__line', { scaleX: 1, duration: 1.5, ease: 'power3.inOut' }, 0)
      .to(o, { n: 186, duration: 1.5, ease: 'power3.inOut', onUpdate: () => { count.textContent = String(Math.round(o.n)).padStart(3, '0'); } }, 0)
      .to('.loader__meta', { opacity: 0, duration: .3 }, 1.55)
      .to('.loader__half--top', { yPercent: -100, duration: 1.4, ease: 'expo.inOut' }, 1.7)
      .to('.loader__half--bot', { yPercent: 100, duration: 1.4, ease: 'expo.inOut' }, 1.7)
      .to('.loader__line', { opacity: 0, duration: .5 }, 1.8)
      .fromTo('.forest__media video', { scale: 1.3 }, { scale: 1.08, duration: 3.2, ease: 'expo.out' }, 1.7)
      .from(lines(title), { yPercent: 112, duration: 1.6, ease: 'expo.out', stagger: .12 }, 2.3)
      .from('.forest__copy .label', { opacity: 0, x: -20, duration: 1 }, 2.4)
      .from('.forest__lede', { opacity: 0, y: 20, duration: 1.2 }, 2.7)
      .from('.scrollcue, .forest__coord', { opacity: 0, duration: 1.2 }, 3)
      .add(() => { $('.loader').remove(); passport.classList.add('is-on'); }, 3.2);
  }

  /* ---------------- chapter scenes ---------------- */
  function desktopScenes() {
    // 01 forest: the camera drifts upward into the canopy as we leave
    gsap.to('.forest__media video', { yPercent: 8, scale: 1.2, ease: 'none',
      scrollTrigger: { trigger: '.forest', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.forest__copy', { y: -140, opacity: 0, ease: 'none',
      scrollTrigger: { trigger: '.forest', start: 'top top', end: '70% top', scrub: true } });

    // 02 origin: approach the trunk (video scrubbed), then the tree is cut: its rings open
    {
      const v = $('.origin video'), scrub = scrubber(v);
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
        trigger: '.origin__stage', start: 'top top', end: '+=260%', pin: true, scrub: 1,
        onUpdate: s => scrub(Math.min(1, s.progress / 0.7))
      } });
      tl.fromTo('.origin__media video', { scale: 1 }, { scale: 1.45, duration: 7 }, 0)
        .from(lines($('.origin__title')), { yPercent: 112, stagger: .25, duration: 1.2, ease: 'power3.out' }, .2)
        .from('.origin__copy .label', { opacity: 0, duration: .8 }, .1)
        .from('.origin__text p', { opacity: 0, y: 30, stagger: .3, duration: 1 }, 1.1)
        .to('.origin__copy', { opacity: 0, y: -60, duration: 1.2 }, 4.4)
        .to('.origin__rings', { clipPath: 'circle(80% at 62% 48%)', duration: 2.4, ease: 'power2.inOut' }, 5)
        .fromTo('.origin__rings img', { scale: 1.35, rotate: -6 }, { scale: 1, rotate: 0, duration: 2.8, ease: 'power2.out' }, 5)
        .from('.origin__ringtag span', { opacity: 0, y: 30, stagger: .2, duration: .8 }, 6.6)
        .to({}, { duration: .8 });
    }

    // 03 transformation: one log, seven stages. Every cut between scenes is a saw kerf.
    {
      const layers = $$('.tf__layer'), caps = $$('.tf__cap'), N = layers.length;
      const kerfA = $$('.kerf i')[0], kerfB = $$('.kerf i')[1];
      const vids = layers.map(l => $('video', l));
      let active = -1;
      const activate = i => {
        if (i === active) return;
        active = i;
        vids.forEach((v, k) => { if (!v) return; (k === i || k === i - 1) ? play(v) : pause(v); });
        setPassport(layers[i].dataset.day, layers[i].dataset.stage);
      };
      const STEP = 1.6, START = 1.2;
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
        trigger: '.tf__stage', start: 'top top', end: () => '+=' + (N * 115 + 60) + '%',
        pin: true, scrub: 1, invalidateOnRefresh: true,
        onUpdate: () => activate(Math.max(0, Math.min(N - 1, Math.round((tl.time() - START) / STEP)))),
        onEnter: () => activate(0)
      } });
      tl.from(lines($('.tf__title')), { yPercent: 112, stagger: .15, duration: .5, ease: 'power3.out' }, 0)
        .from('.tf__intro .label', { opacity: 0, duration: .3 }, 0)
        .fromTo(layers[0].firstElementChild, { scale: 1.18 }, { scale: 1, duration: START + STEP }, 0)
        .to('.tf__intro', { opacity: 0, y: -50, duration: .45 }, .8)
        .to('.tf__ticks', { opacity: 1, duration: .3 }, .9)
        .fromTo(caps[0], { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .35 }, 1)
        .fromTo('.tf__ticks b', { scaleX: 0 }, { scaleX: 1 / N, duration: .3 }, 1);
      for (let i = 1; i < N; i++) {
        const at = START + (i - 1) * STEP + .45;
        tl.to(caps[i - 1], { autoAlpha: 0, y: -24, duration: .3 }, at - .1)
          .fromTo([kerfA, kerfB], { top: '50%', opacity: 1 }, { top: k => (k ? '100%' : '0%'), duration: 1, ease: 'power2.inOut' }, at)
          .to([kerfA, kerfB], { opacity: 0, duration: .2 }, at + .85)
          .fromTo(layers[i], { clipPath: 'inset(50% 0% 50% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power2.inOut' }, at)
          .fromTo(layers[i].firstElementChild, { scale: 1.22 }, { scale: 1, duration: STEP + 1, ease: 'power1.out' }, at)
          .to(layers[i - 1].firstElementChild, { scale: 1.12, duration: 1, ease: 'power2.in' }, at)
          .fromTo(caps[i], { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .35 }, at + .7)
          .to('.tf__ticks b', { scaleX: (i + 1) / N, duration: .5 }, at + .4);
      }
      tl.to({}, { duration: .6 });
    }

    // 04 human element: horizontal workshop sequence
    {
      const hs = $('.hscroll'), track = $('.hscroll__track');
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: {
        trigger: hs, start: () => (hs.offsetHeight < innerHeight ? 'center center' : 'top top'),
        end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1
      } });
      gsap.fromTo('.hscroll__ghost', { xPercent: 0 }, { xPercent: -35, ease: 'none', scrollTrigger: {
        trigger: hs, start: 'top bottom', end: () => '+=' + (dist() + innerHeight * 2), scrub: true, invalidateOnRefresh: true } });
      $$('.craft__media').forEach(m => gsap.fromTo(m.firstElementChild, { scale: 1.15 }, { scale: 1, ease: 'none',
        scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } }));
    }

    // 05 finish: oil wakes the grain, one stroke at a time
    {
      const wet = $('.finish__wet'), sheen = $('.finish__sheen'), coat = $('.finish__coat');
      const p = { m: 100 };
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
        trigger: '.finish__stage', start: 'top top', end: '+=230%', pin: true, scrub: 1 } });
      tl.from(lines($('.finish__title')), { yPercent: 112, stagger: .15, duration: .6, ease: 'power3.out' }, 0)
        .from('.finish__copy .label, .finish__note', { opacity: 0, y: 20, stagger: .1, duration: .5 }, .2)
        .to(p, { m: 0, duration: 3, onUpdate: () => {
          const v = p.m + '% 0%';
          wet.style.webkitMaskPosition = v; wet.style.maskPosition = v;
          sheen.style.backgroundPosition = (p.m * 1.15 - 12) + '% 0%';
          coat.textContent = Math.min(3, Math.floor((100 - p.m) / 33.4) + (p.m < 100 ? 1 : 0));
        } }, .3)
        .fromTo('.finish__grain', { scale: 1.12 }, { scale: 1, duration: 3.6 }, 0)
        .fromTo('.finish__frame--a', { yPercent: 60, clipPath: 'inset(100% 0 0 0)' }, { yPercent: -30, clipPath: 'inset(0% 0 0 0)', duration: 3 }, .6)
        .fromTo('.finish__frame--b', { yPercent: 120, clipPath: 'inset(100% 0 0 0)' }, { yPercent: -60, clipPath: 'inset(0% 0 0 0)', duration: 3 }, 1.1)
        .to('.finish__copy, .finish__frame, .finish__meter', { opacity: 0, duration: .5 }, 3.6)
        .to('.finish__stage', { backgroundColor: '#0f0d0b', duration: .2 }, 3.9);
    }

    // 06 reveal: from the oiled surface, the camera pulls back to the finished table
    {
      const v = $('.reveal__detail video'), scrub = scrubber(v);
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
        trigger: '.reveal__stage', start: 'top top', end: '+=260%', pin: true, scrub: 1,
        onUpdate: s => scrub(Math.min(1, s.progress / .5))
      } });
      tl.fromTo('.reveal__detail', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(12% 8% 12% 8%)', duration: 2 }, 0)
        .fromTo('.reveal__detail video', { scale: 1 }, { scale: 1.15, duration: 2.6 }, 0)
        .to('.reveal__detail', { opacity: 0, duration: 1, ease: 'power1.inOut' }, 2)
        .fromTo('.reveal__img', { scale: 2.6 }, { scale: 1, duration: 4.2, ease: 'power2.inOut' }, 1.6)
        .from('.reveal__copy .label', { opacity: 0, duration: .4 }, 4.6)
        .from(lines($('.reveal__title')), { yPercent: 112, stagger: .25, duration: 1, ease: 'power3.out' }, 4.7)
        .from('.reveal__copy .lede, .reveal__copy .btn', { opacity: 0, y: 24, stagger: .2, duration: .6 }, 5.4)
        .from('.reveal__tag', { opacity: 0, x: 20, duration: .6 }, 5.6)
        .to({}, { duration: 1 });
    }
  }

  function liteScenes() {
    gsap.to('.forest__media video', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.forest', start: 'top top', end: 'bottom top', scrub: true } });
    headline('.origin__title'); headline('.tf__title'); headline('.finish__title'); headline('.reveal__title');
    // origin: plays as a loop on mobile
    const ov = $('.origin video'); ov.loop = true;
    // stacked transformation: play only the panel on top
    $$('.tf__layer').forEach((l, i, all) => {
      const v = $('video', l);
      ScrollTrigger.create({ trigger: l, start: 'top 60%', endTrigger: all[i + 1] || l, end: all[i + 1] ? 'top 40%' : 'bottom top',
        onToggle: s => { if (v) s.isActive ? play(v) : pause(v); if (s.isActive) setPassport(l.dataset.day, l.dataset.stage); } });
      gsap.fromTo(l.querySelector('.fill'), { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: l, start: 'top bottom', end: 'top top', scrub: true } });
      const m = $('.tf__mcap', l);
      gsap.from(m.children, { opacity: 0, y: 24, stagger: .1, duration: .8, scrollTrigger: { trigger: l, start: 'top 40%' } });
    });
    // finish: oil stroke as the panel passes
    const wet = $('.finish__wet'), sheen = $('.finish__sheen'), p = { m: 100 };
    gsap.to(p, { m: 0, ease: 'none', scrollTrigger: { trigger: '.finish__stage', start: 'top 70%', end: 'bottom 30%', scrub: true },
      onUpdate: () => { const v = p.m + '% 0%'; wet.style.webkitMaskPosition = v; wet.style.maskPosition = v; sheen.style.backgroundPosition = (p.m * 1.15 - 12) + '% 0%'; } });
    $('.finish__coat').textContent = '3';
    // reveal: gentle pull-back
    $('.reveal__detail').style.display = 'none';
    gsap.fromTo('.reveal__img', { scale: 1.5 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.reveal__stage', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }

  function headline(sel, trigger) {
    const el = typeof sel === 'string' ? $(sel) : sel;
    if (!el) return;
    gsap.from(lines(el), { yPercent: 112, duration: 1.4, ease: 'expo.out', stagger: .1,
      scrollTrigger: { trigger: trigger || el, start: 'top 82%', once: true } });
  }

  function sharedScenes() {
    headline('.human__title'); headline('.work__title'); headline('.maker__name'); headline('.contact__title');
    $$('.human .lede, .work__sub, .contact__details > div, .form').forEach(el =>
      gsap.from(el, { opacity: 0, y: 30, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));

    // mask reveals + inner parallax for editorial imagery
    $$('.reveal-mask').forEach(el => {
      el.classList.add('pre');
      ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () =>
        gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', onComplete: () => el.classList.remove('pre') }) });
      const img = $('img', el);
      if (img && !LITE) gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('.story').forEach(s => {
      const t = $('.story__text', s);
      gsap.from(t.children, { opacity: 0, y: 40, stagger: .08, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 70%', once: true } });
    });

    // the craftsman's quote, word by word
    const q = $('.maker__quote');
    const qs = SplitText.create(q, { type: 'words' });
    gsap.from(qs.words, { opacity: .12, stagger: .06, ease: 'none', scrollTrigger: { trigger: q, start: 'top 80%', end: 'top 45%', scrub: true } });
    $$('.maker__stats b').forEach(b => {
      const n = +b.dataset.count, o = { v: 0 };
      if (!n) return;
      ScrollTrigger.create({ trigger: b, start: 'top 90%', once: true, onEnter: () =>
        gsap.to(o, { v: n, duration: 1.8, ease: 'power3.out', onUpdate: () => { b.textContent = Math.round(o.v); } }) });
    });
    $$('.maker__principles li').forEach((li, i) => gsap.from(li, { opacity: 0, x: 30, duration: 1, delay: i * .08, scrollTrigger: { trigger: li, start: 'top 90%', once: true } }));
    gsap.from('.foot__brand', { yPercent: 40, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 92%', once: true } });
  }

  /* ---------------- chapters: rail + passport (created after pins so positions include pin spacing) ---------------- */
  function chapterTracking() {
  const railLinks = $$('.rail a');
  $$('[data-chapter]').forEach(sec => {
    ScrollTrigger.create({
      trigger: sec, start: 'top 55%', end: 'bottom 55%',
      onToggle: self => {
        if (!self.isActive) return;
        railLinks.forEach(a => a.classList.toggle('is-active', a.dataset.ch === sec.dataset.chapter));
        if (sec.id !== 'transformation' || LITE || RM) setPassport(sec.dataset.day, sec.dataset.stage);
      }
    });
  });

  // header hides while travelling down, returns on the way up
  const hdr = $('.hdr');
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => {
    if (menuOpen) return;
    hdr.classList.toggle('is-hidden', s.direction === 1 && s.scroll() > 240);
  } });
  }

  /* ---------------- archive drag ---------------- */
  const arch = $('.archive__track');
  if (arch) {
    let down = false, sx = 0, sl = 0, moved = 0;
    arch.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = arch.scrollLeft; arch.classList.add('is-drag'); });
    W.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); arch.scrollLeft = sl - dx; });
    W.addEventListener('pointerup', () => { down = false; arch.classList.remove('is-drag'); });
    arch.addEventListener('click', e => { if (moved > 6) e.preventDefault(); }, true);
    arch.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation(); }, { passive: true });
    arch.setAttribute('data-lenis-prevent-horizontal', '');
  }

  /* ---------------- chapters menu + curtain jumps ---------------- */
  const menuBtn = $('.hdr__menu'), menu = $('#chapters');
  let menuOpen = false;
  function openMenu() {
    menuOpen = true; menu.hidden = false; menuBtn.setAttribute('aria-expanded', 'true');
    lenis && lenis.stop();
    const mv = $('video', menu); if (!RM) play(mv);
    if (RM) gsap.set(menu, { clipPath: 'inset(0 0 0% 0)' });
    else {
      gsap.fromTo(menu, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .9, ease: 'expo.inOut' });
      gsap.from($$('.chapters__list li', menu), { yPercent: 60, opacity: 0, stagger: .04, duration: .9, ease: 'expo.out', delay: .35 });
    }
    setTimeout(() => $('.chapters__list a', menu).focus({ preventScroll: true }), RM ? 0 : 400);
  }
  function closeMenu(instant) {
    if (!menuOpen) return;
    menuOpen = false; menuBtn.setAttribute('aria-expanded', 'false');
    const done = () => { menu.hidden = true; pause($('video', menu)); lenis && lenis.start(); };
    if (instant || RM) done();
    else gsap.to(menu, { clipPath: 'inset(0% 0% 100% 0%)', duration: .8, ease: 'expo.inOut', onComplete: done });
  }
  menuBtn.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) { closeMenu(); menuBtn.focus(); } });

  const curtain = $('.curtain'), cLabel = $('.curtain__label');
  function jump(target, name) {
    const go = () => {
      const y = target.getBoundingClientRect().top + W.scrollY - (target.id === 'contact' ? 0 : 0);
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else W.scrollTo(0, y);
      ScrollTrigger.update();
    };
    if (RM) { closeMenu(true); go(); target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); return; }
    cLabel.textContent = name;
    const tl = gsap.timeline();
    tl.set(curtain, { visibility: 'visible' })
      .to('.curtain__top', { yPercent: 0, duration: .75, ease: 'expo.inOut' }, 0)
      .to('.curtain__bot', { yPercent: 0, duration: .75, ease: 'expo.inOut' }, 0)
      .to(cLabel, { opacity: 1, duration: .3 }, .5)
      .add(() => { closeMenu(true); go(); }, .8)
      .to(cLabel, { opacity: 0, duration: .25 }, 1.15)
      .to('.curtain__top', { yPercent: -100, duration: .9, ease: 'expo.inOut' }, 1.2)
      .to('.curtain__bot', { yPercent: 100, duration: .9, ease: 'expo.inOut' }, 1.2)
      .set(curtain, { visibility: 'hidden' })
      .add(() => { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); });
  }
  gsap.set('.curtain__top', { yPercent: -100 }); gsap.set('.curtain__bot', { yPercent: 100 });
  const names = { forest: 'The forest', origin: 'The origin', transformation: 'The transformation', human: 'The human element', finish: 'The finish', reveal: 'The reveal', work: 'The work', maker: 'The craftsman', contact: 'Contact' };
  $$('[data-jump]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1), t = d.getElementById(id);
    if (!t) return;
    e.preventDefault();
    jump(t, names[id] || '');
  }));

  /* ---------------- cursor ---------------- */
  if (FINE) {
    html.classList.add('has-cursor');
    const c = $('.cursor'), label = $('.cursor__label');
    const rx = gsap.quickTo('.cursor__ring', 'x', { duration: .45, ease: 'power3' }), ry = gsap.quickTo('.cursor__ring', 'y', { duration: .45, ease: 'power3' });
    const dx = gsap.quickTo('.cursor__dot', 'x', { duration: .08 }), dy = gsap.quickTo('.cursor__dot', 'y', { duration: .08 });
    W.addEventListener('pointermove', e => { rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY); }, { passive: true });
    d.addEventListener('pointerover', e => {
      const lab = e.target.closest('[data-cursor]'), link = e.target.closest('a, button, label, input, textarea');
      c.classList.toggle('is-link', !!link && !lab);
      c.classList.toggle('is-label', !!lab && !link);
      if (lab) label.textContent = lab.dataset.cursor;
    });
    d.addEventListener('pointerleave', () => gsap.to(c, { opacity: 0, duration: .2 }));
    d.addEventListener('pointerenter', () => gsap.to(c, { opacity: 1, duration: .2 }));
  }

  /* ---------------- form (demo) ---------------- */
  const form = $('.form'), note = $('.form__note');
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    $$('input[required]', form).forEach(i => { const bad = !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)); i.closest('.field').classList.toggle('is-err', bad); if (bad) ok = false; });
    if (!ok) { note.textContent = 'Please add your name and a valid email.'; return; }
    const piece = (form.querySelector('input[name="piece"]:checked') || {}).value || 'piece';
    note.textContent = `Thank you. In a real project, Elias would reply within two days about your ${piece.toLowerCase()}. (Concept demo: nothing was sent.)`;
    form.reset();
  });

  /* ---------------- boot ---------------- */
  const start = () => {
    if (!RM) {
      LITE ? liteScenes() : desktopScenes();
      sharedScenes();
    }
    chapterTracking();
    intro();
    ScrollTrigger.refresh();
  };
  const fontsReady = d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve();
  const poster = new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = 'media/v/forest.jpg'; setTimeout(r, 2500); });
  Promise.all([fontsReady, poster]).then(start);
  W.addEventListener('load', () => ScrollTrigger.refresh());
})();
