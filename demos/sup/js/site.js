/* Bovec SUP — interactions. Vanilla JS, no libraries. Everything degrades to static content. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const page = document.body.dataset.page;
const D = window.BS;
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const waIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.5c.3 1.8 2.2 3.8 4.5 4.5l1.2-1.2 2 1-.4 1.6c-3.6.4-8-4-7.6-7.6L10.3 7l1 2z"/></svg>';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- shared chrome ---------- */
const navLinks = [['index.html#tours', 'Tours'], ['index.html#valley', 'Soča Valley'], ['index.html#team', 'Our team'], ['index.html#faq', 'FAQ'], ['book.html', 'Contact']];
$('#hdr').innerHTML = `
<div class="wrap hdr-in">
  <a class="logo" href="index.html" aria-label="Bovec SUP home"><img src="img/logo_white.png" alt="Bovec SUP"></a>
  <nav class="main" id="nav" aria-label="Main">${navLinks.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
  <div class="lang" role="group" aria-label="Language"><i></i>${['EN', 'HU', 'DE', 'SL'].map((l, i) => `<a href="#" lang="${l.toLowerCase()}" ${i ? '' : 'aria-current="true"'}>${l}</a>`).join('')}</div>
  <a class="btn btn-em btn-sm mag" href="book.html" data-cursor="book">Book now</a>
  <button class="burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="nav"><i></i><i></i><i></i></button>
</div>`;
$('#ft').innerHTML = `
<div class="wrap">
  <div class="ft-top">
    <div><img src="img/logo_white.png" alt="Bovec SUP" style="height:64px"><p style="margin-top:22px;max-width:300px">The right place for your SUP adventure in the Soča Valley.</p></div>
    <div><h4 class="lbl">Experiences</h4><ul>${D.tours.map(t => `<li><a href="${t.url}">${esc(t.name)}</a></li>`).join('')}</ul></div>
    <div><h4 class="lbl">Explore</h4><ul><li><a href="index.html#team">Our team</a></li><li><a href="#">Nova whitewater board</a></li><li><a href="#">Journal</a></li><li><a href="index.html#faq">FAQ</a></li><li><a href="book.html">Book</a></li></ul></div>
    <div><h4 class="lbl">Contact</h4><ul><li><a href="mailto:info@bovec-sup.com">info@bovec-sup.com</a></li><li><a href="tel:+38670414020">+386 70 414 020</a></li><li><a href="https://wa.me/38670414020">WhatsApp</a></li><li>Trg golobarskih žrtev 40<br>5230 Bovec, Slovenia</li><li style="display:flex;gap:16px;margin-top:8px"><a href="#">Instagram</a><a href="#">Facebook</a><a href="#">YouTube</a></li></ul></div>
  </div>
  <div class="ft-big" aria-hidden="true">Find your flow</div>
  <div class="ft-bot"><span>© 2026 Bovec SUP · <a href="#">Privacy policy</a></span><span>English · Magyar · Deutsch · Slovenščina</span></div>
</div>`;
document.body.insertAdjacentHTML('beforeend', `
<div id="progress" aria-hidden="true"><i></i></div>
<div id="cursor" aria-hidden="true"><span></span></div>
<canvas id="ripples" aria-hidden="true"></canvas>
${page !== 'home' ? '' : `<a class="btn btn-em fab mag" href="book.html" data-cursor="book">Book now ${arrow}</a>`}
<div class="mbar" id="mbar">${page === 'tour' ? '<div class="pr"><b>€73</b><small>per person · 4.5 h</small></div>' : ''}<a class="btn btn-em" href="book.html">${page === 'tour' ? 'Book this tour' : 'Book now'}</a><a class="wa-sq" href="https://wa.me/38670414020" aria-label="WhatsApp us">${waIcon}</a></div>`);

/* language pill slides (WPML switches the real language) */
const langPill = $('.lang i');
$$('.lang a').forEach((a, i) => a.addEventListener('click', e => {
  e.preventDefault(); $$('.lang a').forEach(x => x.removeAttribute('aria-current')); a.setAttribute('aria-current', 'true');
  langPill.style.transform = `translateX(${a.offsetLeft - 3}px)`;
}));

/* burger */
$('#burger').addEventListener('click', () => {
  const o = $('#nav').classList.toggle('open'); $('#burger').setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : '';
});
$$('#nav a').forEach(a => a.addEventListener('click', () => { $('#nav').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }));

/* ---------- split text ---------- */
$$('.split').forEach(el => {
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.append(' '); return; }
          const wd = document.createElement('span'); wd.className = 'wd';
          [...w].forEach(c => { const ch = document.createElement('span'); ch.className = 'ch'; ch.textContent = c; wd.append(ch); });
          frag.append(wd);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
  };
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  walk(el);
  $$('.ch', el).forEach((c, i) => { c.style.transitionDelay = (i * .028) + 's'; c.setAttribute('aria-hidden', 'true'); });
});

/* ---------- scrub paragraph ---------- */
const scrub = $('#scrub');
if (scrub) scrub.innerHTML = scrub.textContent.trim().split(/\s+/).map(w => `<span class="w">${esc(w)}</span>`).join(' ');

/* ---------- home builders ---------- */
if (page === 'home') {
  /* marquee */
  const words = ['Emerald Soča', 'Lake Predil', 'Whitewater', 'SUP Yoga', 'Family', 'Multi-day', 'Teambuilding'];
  const one = words.map(w => `<span>${w}</span><span><em>&</em></span>`).join('');
  $('#mq').innerHTML = one + one;
  /* tour cards */
  $('#hstrack').insertAdjacentHTML('afterbegin', D.tours.map((t, i) => `
    <a class="tc tilt" href="${t.url}" data-cursor="open">
      <img src="img/${t.img}.webp" alt="" loading="lazy"><i class="glare"></i>
      <span class="tc-n">${String(i + 1).padStart(2, '0')}</span><span class="tc-k lbl">${t.kind}</span>
      <div class="tc-b"><h3>${esc(t.name)}</h3>
        <ul class="chips"><li>${t.dur}</li><li>${t.lvl}</li><li>${t.loc}</li><li>${t.age}</li></ul>
        <div class="tc-f"><div class="tc-p">${t.price}<small>${t.unit}</small></div><span class="tc-go">${arrow}</span></div>
      </div></a>`).join(''));
  /* reviews */
  const rc = r => `<article class="rcard"><span class="st" aria-label="5 stars">★★★★★</span><q>${esc(r.q)}</q><footer><span><b>${esc(r.who)}</b><br>${esc(r.t)}</span><span>Tripadvisor</span></footer></article>`;
  const a = D.reviews.slice(0, 5).map(rc).join(''), b = D.reviews.slice(5).map(rc).join('');
  $('#rv1').innerHTML = a + a; $('#rv2').innerHTML = b + b;
  $$('#rv1 .rcard, #rv2 .rcard').forEach((c, i) => { if (i % 10 >= 5) c.setAttribute('aria-hidden', 'true'); });
  /* rotating word */
  const rot = $('#rotw'), rw = ['Emerald Soča gorges', 'Lake Predil', 'Whitewater on the Soča', 'SUP Yoga at sunrise'];
  let ri = 0;
  if (rot && !reduce) setInterval(() => {
    rot.classList.add('out');
    setTimeout(() => { ri = (ri + 1) % rw.length; rot.textContent = rw[ri]; rot.classList.remove('out'); rot.classList.add('pre'); rot.offsetHeight; rot.classList.remove('pre'); }, 600);
  }, 2800);

  /* calm or wild */
  const range = $('#wild'), path = $('#wpath'), val = $('#wval');
  const pickT = v => D.tours.filter(t => t.kind !== 'Private').reduce((a, t) => Math.abs(t.wild - v) < Math.abs(a.wild - v) ? t : a);
  let cur = null, phase = 0;
  const drawWave = () => {
    const v = +range.value, amp = 4 + v * .5, freq = 1.5 + v / 22, pts = [];
    for (let x = 0; x <= 600; x += 6) pts.push(`${x},${75 + Math.sin(x / 600 * Math.PI * 2 * freq + phase) * amp * Math.sin(x / 600 * Math.PI)}`);
    path.setAttribute('d', 'M' + pts.join(' L'));
  };
  const setCard = () => {
    const v = +range.value; val.innerHTML = `${v}<small>%</small>`; range.setAttribute('aria-valuetext', `${v} percent wild`);
    const t = pickT(v); if (cur === t.id) return; cur = t.id;
    const img = $('#cwimg'); img.classList.add('swap');
    setTimeout(() => { img.src = `img/${t.img}.webp`; img.alt = t.name; img.classList.remove('swap'); }, 250);
    $('#cwkind').textContent = `${t.kind} · ${t.lvl}`; $('#cwname').textContent = t.name; $('#cwline').textContent = t.line;
    $('#cwchips').innerHTML = `<li>${t.dur}</li><li>${t.loc}</li><li>${t.age}</li>`;
    $('#cwprice').innerHTML = `${t.price}<small>${t.unit}</small>`; $('#cwgo').href = t.url;
  };
  range.addEventListener('input', () => { setCard(); drawWave(); });
  setCard(); drawWave();
  if (!reduce) (function loop() { phase += .02 + range.value / 2500; drawWave(); requestAnimationFrame(loop); })();

  /* gallery */
  const gt = $('#gtrack');
  ['g1', 'g3', 'g2', 'g6', 'g4', 'g8', 'g5', 'g10', 'g7', 'g9', 'emerald_g4', 'emerald_g5'].forEach(g => gt.insertAdjacentHTML('beforeend', `<figure><img src="img/${g}.webp" alt="Bovec SUP guests paddling in the Soča Valley" loading="lazy"></figure>`));
  let down = false, sx = 0, sl = 0, v = 0, lx = 0;
  gt.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = lx = e.clientX; sl = gt.scrollLeft; gt.classList.add('drag'); });
  addEventListener('pointermove', e => { if (!down) return; gt.scrollLeft = sl - (e.clientX - sx); v = e.clientX - lx; lx = e.clientX; });
  addEventListener('pointerup', () => {
    if (!down) return; down = false; gt.classList.remove('drag');
    (function glide() { if (Math.abs(v) < .5 || reduce) return; gt.scrollLeft -= v; v *= .94; requestAnimationFrame(glide); })();
  });
  $('#gprev').onclick = () => gt.scrollBy({ left: -480, behavior: reduce ? 'auto' : 'smooth' });
  $('#gnext').onclick = () => gt.scrollBy({ left: 480, behavior: reduce ? 'auto' : 'smooth' });
}

/* ---------- FAQ with animated height ---------- */
$$('.acc details').forEach(d => {
  const s = $('summary', d), a = $('.ans', d);
  if (d.open) a.style.height = 'auto';
  s.addEventListener('click', e => {
    e.preventDefault();
    if (d.open) { a.style.height = a.scrollHeight + 'px'; requestAnimationFrame(() => { a.style.height = '0px'; }); setTimeout(() => d.open = false, reduce ? 0 : 500); }
    else { d.open = true; a.style.height = '0px'; requestAnimationFrame(() => { a.style.height = a.scrollHeight + 'px'; }); setTimeout(() => a.style.height = 'auto', reduce ? 0 : 500); }
  });
});

/* ---------- reveal + counters ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18, rootMargin: '0px 0px -40px 0px' });
const startReveal = () => $$('.rv,.split,.clip').forEach(el => io.observe(el));
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; cio.unobserve(e.target);
  const el = e.target, to = +el.dataset.to, suf = el.dataset.suf || '', t0 = performance.now();
  if (reduce) { el.textContent = to + suf; return; }
  const tick = n => { const p = Math.min(1, (n - t0) / 1800); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))) + suf; if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}), { threshold: .6 });
$$('.cnt').forEach(el => cio.observe(el));

/* ---------- scroll effects ---------- */
const hdr = $('#hdr'), prog = $('#progress i'), fab = $('.fab'), mbar = $('#mbar');
const hs = $('.hs'), hst = $('#hstrack'), hsb = $('.hs-bar i'), hsc = $('#hscount');
const val = $('.valley'), plan = $('.plan');
let lastY = scrollY, ticking = false;
const sizeHS = () => { if (!hs || innerWidth < 768 || reduce) return; hs.style.setProperty('--hs-h', (hst.scrollWidth - innerWidth + innerHeight + 200) + 'px'); };
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  hdr.classList.toggle('solid', y > 40);
  hdr.classList.toggle('hide', y > lastY && y > 500 && !$('#nav').classList.contains('open'));
  if (fab) fab.classList.toggle('show', y > innerHeight * .9 && y < h - 900);
  if (mbar) mbar.classList.toggle('show', y > innerHeight * .6);
  document.body.classList.toggle('hdr-shown', !hdr.classList.contains('hide'));
  const sn = $('#subnav');
  if (sn) {
    let act = null; $$('a[href^="#"]', sn).forEach(a => { const t = $(a.getAttribute('href')); if (t && t.getBoundingClientRect().top < innerHeight * .35) act = a; });
    $$('a', sn).forEach(a => a.classList.toggle('on', a === act));
    const ink = $('.sn-ink', sn);
    if (act) { ink.style.width = act.offsetWidth + 'px'; ink.style.transform = `translateX(${act.offsetLeft}px)`; ink.style.opacity = 1; } else ink.style.opacity = 0;
  }
  lastY = y;
  if (reduce) return;
  /* parallax */
  $$('[data-speed]').forEach(el => {
    const r = el.parentElement.getBoundingClientRect(); if (r.bottom < -300 || r.top > innerHeight + 300) return;
    el.style.transform = `translate3d(0,${-(r.top + r.height / 2 - innerHeight / 2) * +el.dataset.speed}px,0)`;
  });
  const hm = $('.hero-media'); if (hm && y < innerHeight) hm.style.transform = `translate3d(0,${y * .3}px,0)`;
  /* scrub */
  if (scrub) {
    const r = scrub.getBoundingClientRect(), ws = $$('.w', scrub);
    const p = Math.max(0, Math.min(1, (innerHeight * .8 - r.top) / (r.height + innerHeight * .3)));
    const n = Math.round(p * ws.length); ws.forEach((w, i) => w.classList.toggle('on', i < n));
  }
  /* horizontal tours */
  if (hs && innerWidth >= 768) {
    const r = hs.getBoundingClientRect(), max = hst.scrollWidth - innerWidth + 80;
    const p = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
    hst.style.transform = `translate3d(${-p * max}px,0,0)`; hsb.style.transform = `scaleX(${p})`;
    hsc.innerHTML = `${String(Math.min(9, 1 + Math.floor(p * 9))).padStart(2, '0')}<small> / 09</small>`;
  }
  /* valley reveal */
  if (val) {
    const r = val.getBoundingClientRect(), p = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
    const e = 1 - Math.pow(1 - Math.min(1, p * 1.5), 3);
    val.style.setProperty('--r', (12 + e * 88) + '%'); val.style.setProperty('--s', 1.25 - e * .25);
    val.style.setProperty('--sh', .1 + e * .45); val.style.setProperty('--po', Math.max(0, Math.min(1, (p - .45) / .3)));
  }
  /* tour plan progress */
  if (plan) {
    const r = plan.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * .6 - r.top) / r.height));
    plan.style.setProperty('--p', p);
    $$('li', plan).forEach(li => li.classList.toggle('on', li.getBoundingClientRect().top < innerHeight * .6));
  }
  const cb = $('.cta-bg'); if (cb) { const r = cb.parentElement.getBoundingClientRect(); cb.style.transform = `translate3d(0,${(r.top) * -.15}px,0)`; }
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); } }, { passive: true });
addEventListener('resize', () => { sizeHS(); onScroll(); });

/* ---------- cursor, magnet, tilt, water ripples ---------- */
if (fine && !reduce) {
  const cur = $('#cursor'), lab = $('span', cur), labels = { open: 'Open', book: 'Book', drag: 'Drag', play: 'Slide' };
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
  (function loop() { cx += (mx - cx) * .2; cy += (my - cy) * .2; cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(loop); })();
  document.addEventListener('pointerover', e => {
    const c = e.target.closest('[data-cursor]'), l = e.target.closest('a,button,input,select,summary,label');
    cur.classList.toggle('big', !!c); cur.classList.toggle('link', !c && !!l);
    if (c) lab.textContent = labels[c.dataset.cursor] || '';
  });
  document.addEventListener('pointermove', e => {
    const m = e.target.closest('.mag');
    $$('.mag.pull').forEach(x => { if (x !== m) { x.classList.remove('pull'); x.style.transform = ''; } });
    if (m) { const r = m.getBoundingClientRect(); m.classList.add('pull'); m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; }
    const c = e.target.closest('.tilt');
    $$('.tilt.tl').forEach(x => { if (x !== c) { x.classList.remove('tl'); x.style.transform = ''; } });
    if (c) {
      const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.classList.add('tl'); c.style.transform = `perspective(1000px) rotateY(${(px - .5) * 9}deg) rotateX(${(.5 - py) * 7}deg) translateY(-6px)`;
      c.style.setProperty('--gx', px * 100 + '%'); c.style.setProperty('--gy', py * 100 + '%');
    }
  });
  /* water rings: the pointer leaves ripples on dark photo bands, like a paddle on still water */
  const cv = $('#ripples'), ctx = cv.getContext('2d'); let R = [], last = 0;
  const rs = () => { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; }; rs(); addEventListener('resize', rs);
  addEventListener('pointermove', e => { const n = performance.now(); if (n - last > 90 && e.target.closest('.hero,.p-hero,.cta,.v-pin')) { last = n; R.push({ x: e.clientX, y: e.clientY, r: 2, a: .45, g: .9 }); } });
  addEventListener('pointerdown', e => { for (let i = 0; i < 3; i++) R.push({ x: e.clientX, y: e.clientY, r: 2 + i * 10, a: .7 - i * .15, g: 2.2 }); });
  (function draw() {
    const d = devicePixelRatio; ctx.clearRect(0, 0, cv.width, cv.height); R = R.filter(p => p.a > .01);
    for (const p of R) { p.r += p.g; p.a *= .955; ctx.beginPath(); ctx.strokeStyle = `rgba(159,216,203,${p.a})`; ctx.lineWidth = 1.3 * d; ctx.ellipse(p.x * d, p.y * d, p.r * d, p.r * .42 * d, 0, 0, 7); ctx.stroke(); }
    requestAnimationFrame(draw);
  })();
}
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('.btn,.circ'); if (!b || reduce) return;
  const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height), i = document.createElement('span');
  i.className = 'ripple'; i.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  b.appendChild(i); setTimeout(() => i.remove(), 700);
});

/* ---------- book page ---------- */
if (page === 'book') {
  const grid = $('#picks'), pre = new URLSearchParams(location.search).get('tour') || 'emerald';
  grid.innerHTML = D.tours.map(t => `<button type="button" class="pick" data-id="${t.id}" aria-pressed="${t.id === pre}"><b>${esc(t.name)}</b><span>${t.price} · ${t.dur}</span></button>`).join('');
  $$('.pick', grid).forEach(p => p.addEventListener('click', () => { $$('.pick', grid).forEach(x => x.setAttribute('aria-pressed', 'false')); p.setAttribute('aria-pressed', 'true'); $('#act').value = p.dataset.id; }));
  $('#act').value = pre;
  let n = 2; const o = $('#ppl'), hid = $('#pplv');
  $('#minus').onclick = () => { n = Math.max(1, n - 1); o.textContent = n; hid.value = n; };
  $('#plus').onclick = () => { n = Math.min(30, n + 1); o.textContent = n; hid.value = n; };
  $('#bform').addEventListener('submit', e => {
    e.preventDefault(); if (!e.target.reportValidity()) return;
    $('#bform').classList.add('off'); $('#sent').classList.add('on'); $('#sent').focus(); scrollTo({ top: $('.book-main').offsetTop - 40, behavior: reduce ? 'auto' : 'smooth' });
  });
  $('#again').onclick = () => { $('#bform').classList.remove('off'); $('#sent').classList.remove('on'); };
}

/* ---------- loader + boot ---------- */
const boot = () => {
  document.body.classList.remove('loading'); sizeHS(); onScroll(); startReveal();
  $$('.hero .split, .p-hero .split').forEach(s => setTimeout(() => s.classList.add('in'), 150));
};
const ld = $('#loader');
if (ld && !reduce && !sessionStorage.getItem('bs-seen')) {
  sessionStorage.setItem('bs-seen', '1');
  const num = $('.ld-num', ld), t0 = performance.now();
  (function tick(n) { const p = Math.min(1, (n - t0) / 1500); num.textContent = Math.round(p * 100); if (p < 1) requestAnimationFrame(tick); else { ld.classList.add('done'); setTimeout(() => ld.remove(), 1100); boot(); } })(t0);
} else { if (ld) ld.remove(); boot(); }
})();
