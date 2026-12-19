const HU = document.documentElement.lang === 'hu';
const T = HU ? {
  play: 'Diavetítés indítása', pause: 'Diavetítés szüneteltetése', shown: n => `${n} projekt látható`,
  invalid: 'Kérjük, add meg a neved, egy érvényes e-mail-címet és az üzenetet.', sending: 'Küldés…',
  sent: 'Köszönjük, üzenetedet elküldtük, hamarosan jelentkezünk.',
  failed: 'Az üzenetet nem sikerült elküldeni. Írj az info@benyei.hu címre, vagy hívj a +36 1 2000 445 számon.',
  subject: 'Ajánlatkérés', mailto: 'Megnyílik a levelezőprogramod a kész üzenettel. Ha nem, írj az info@benyei.hu címre.',
} : {
  play: 'Play slideshow', pause: 'Pause slideshow', shown: n => `${n} project${n === 1 ? '' : 's'} shown`,
  invalid: 'Please fill in your name, a valid email address and a message.', sending: 'Sending…',
  sent: 'Thank you. Your message has been sent, and we will get back to you soon.',
  failed: 'Sorry, the message could not be sent. Please write to info@benyei.hu or call +36 1 2000 445.',
  subject: 'Project enquiry', mailto: 'Your email app should open with the message ready to send. If it doesn’t, write to info@benyei.hu.',
};
/* Bényei / B13 Studio — interactions. No dependencies. */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } },
  };

  /* ---------- header: solid on scroll, hides on the way down ---------- */
  const head = $('[data-head]');
  if (head) {
    let lastY = scrollY, ticking = false;
    const onScroll = () => {
      const y = scrollY;
      head.classList.toggle('is-solid', y > 12);
      const hide = y > 480 && y > lastY && !document.body.classList.contains('menu-locked');
      head.classList.toggle('is-hidden', hide);
      document.body.classList.toggle('head-shown', !hide && y > 12);
      lastY = y; ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
    head.addEventListener('focusin', () => head.classList.remove('is-hidden'));
  }

  /* ---------- mobile menu ---------- */
  const menuBtn = $('[data-menu-btn]'), menu = $('[data-menu]');
  if (menuBtn && menu) {
    const setMenu = open => {
      menu.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
      head.classList.toggle('menu-open-state', open);
      document.body.classList.toggle('menu-locked', open);
      document.body.style.overflow = open ? 'hidden' : '';
      requestAnimationFrame(() => menu.classList.toggle('is-open', open));
      if (open) $('a', menu)?.focus(); else menuBtn.focus();
    };
    menuBtn.addEventListener('click', () => setMenu(menu.hidden));
    addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });
    menu.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const f = [...$$('a', menu), menuBtn];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 2) { e.preventDefault(); menuBtn.focus(); }
    });
    matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches && !menu.hidden) setMenu(false); });
  }

  /* ---------- reveal on scroll ----------
     Plain scroll checks instead of IntersectionObserver (some embedded viewers never fire it),
     plus a timed fallback so content can never stay hidden. */
  let revealEls = $$('.reveal, .reveal-text');
  const showAll = () => { revealEls.forEach(el => el.classList.add('is-in')); revealEls = []; };
  if (reduced) showAll();
  else {
    let pending = false;
    const check = () => {
      pending = false;
      const h = innerHeight || document.documentElement.clientHeight;
      revealEls = revealEls.filter(el => {
        const r = el.getBoundingClientRect();
        if (r.top < h * 0.95 && r.bottom > -h) { el.classList.add('is-in'); return false; }
        return true;
      });
    };
    const req = () => { if (!pending) { pending = true; requestAnimationFrame(check); } };
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    check(); setTimeout(check, 300);
    setTimeout(showAll, 4000);
  }

  /* ---------- home hero: phrases paired with projects ---------- */
  const hero = $('[data-hero]');
  if (hero) {
    const figs = $$('.hero-fig', hero), lines = $$('.rot-line', hero);
    const n = $('[data-hero-n]', hero), bar = $('[data-hero-bar]', hero), pause = $('[data-hero-pause]', hero);
    const DUR = 6000;
    let i = 0, timer = null, paused = reduced;
    const show = k => {
      i = (k + figs.length) % figs.length;
      figs.forEach((f, j) => f.classList.toggle('is-on', j === i));
      lines.forEach((l, j) => l.classList.toggle('is-on', j === i));
      if (n) n.textContent = i + 1;
      // preload the next image so the crossfade never shows an empty frame
      const nx = figs[(i + 1) % figs.length]?.querySelector('img');
      if (nx) nx.loading = 'eager';
      run();
    };
    const run = () => {
      clearTimeout(timer);
      if (!bar) return;
      bar.style.transition = 'none'; bar.style.transform = 'scaleX(0)';
      if (paused) return;
      bar.getBoundingClientRect();
      bar.style.transition = `transform ${DUR}ms linear`; bar.style.transform = 'scaleX(1)';
      timer = setTimeout(() => show(i + 1), DUR);
    };
    pause?.addEventListener('click', () => {
      paused = !paused;
      pause.setAttribute('aria-pressed', String(paused));
      pause.querySelector('.vh').textContent = paused ? T.play : T.pause;
      run();
    });
    if (reduced) pause?.setAttribute('aria-pressed', 'true');
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(timer); else run(); });
    run();
  }

  /* ---------- home approach: highlight the chapter in view ---------- */
  const chaps = $$('[data-chap]');
  if (chaps.length) {
    const links = $$('[data-chap-link]');
    const mark = () => {
      const mid = innerHeight / 2;
      let cur = 0;
      chaps.forEach((c, i) => { if (c.getBoundingClientRect().top < mid) cur = i; });
      links.forEach((l, i) => l.classList.toggle('is-on', i === cur));
    };
    addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true });
    mark();
  }

  /* ---------- projects archive: filters, view, index preview ---------- */
  const archive = $('[data-archive]');
  if (archive) {
    const cards = $$('.card', archive), rows = $$('.row:not(.row-h)', archive);
    const catBtns = $$('[data-f-cat]'), viewBtns = $$('[data-view]');
    const typeSel = $('[data-f-type]'), status = $('[data-f-status]'), empty = $('[data-empty]');
    const state = { cat: '', type: '', view: store.get('b13-view') || 'grid' };
    const fromHash = () => {
      const h = location.hash.slice(1);
      state.cat = h === 'architecture' ? 'Architecture' : h === 'interior' ? 'Interior' : '';
    };
    const apply = (push = false) => {
      let k = 0, shown = 0;
      cards.forEach(c => {
        const ok = (!state.cat || c.dataset.cat === state.cat) && (!state.type || c.dataset.type === state.type);
        c.hidden = !ok;
        c.className = c.className.replace(/\bk\d\b/, '');
        if (ok) { c.classList.add('k' + (k++ % 6)); shown++; }
      });
      rows.forEach(r => { r.hidden = !((!state.cat || r.dataset.cat === state.cat) && (!state.type || r.dataset.type === state.type)); });
      catBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fCat === state.cat)));
      viewBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === state.view)));
      archive.dataset.viewMode = state.view;
      if (typeSel) typeSel.value = state.type;
      empty.hidden = shown > 0;
      if (status) status.textContent = (state.cat || state.type) ? T.shown(shown) : '';
      if (push) {
        const h = state.cat ? '#' + state.cat.toLowerCase() : '';
        history.replaceState(null, '', h || location.pathname + location.search);
      }
    };
    const transition = fn => (document.startViewTransition && !reduced) ? document.startViewTransition(fn) : fn();
    catBtns.forEach(b => b.addEventListener('click', () => transition(() => { state.cat = b.dataset.fCat; apply(true); })));
    viewBtns.forEach(b => b.addEventListener('click', () => transition(() => { state.view = b.dataset.view; store.set('b13-view', state.view); apply(); })));
    typeSel?.addEventListener('change', () => transition(() => { state.type = typeSel.value; apply(); }));
    addEventListener('hashchange', () => { fromHash(); apply(); });
    fromHash(); apply();

    const prev = $('[data-preview-img]', archive);
    if (prev && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      let raf = 0, x = 0, y = 0;
      const move = () => { prev.style.transform = `translate(${x + 24}px, ${y - prev.offsetHeight / 2}px)`; raf = 0; };
      $$('a[data-preview]', archive).forEach(a => {
        a.addEventListener('pointerenter', () => { prev.src = a.dataset.preview; prev.classList.add('is-on'); });
        a.addEventListener('pointerleave', () => prev.classList.remove('is-on'));
      });
      archive.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(move); });
    }
  }

  /* ---------- shared-element page transition: card image -> project hero ---------- */
  let lastCardImg = null;
  document.addEventListener('click', e => {
    const a = e.target.closest('.card-a, .feat a, .pn-a');
    lastCardImg = a ? a.querySelector('img') : null;
  });
  addEventListener('pageswap', e => {
    if (lastCardImg && e.viewTransition) {
      lastCardImg.style.viewTransitionName = 'hero';
      e.viewTransition.finished.finally(() => { if (lastCardImg) lastCardImg.style.viewTransitionName = ''; });
    }
  });

  /* ---------- project gallery lightbox ---------- */
  const dlg = $('[data-lb-dialog]');
  if (dlg) {
    const track = $('[data-lb-track]', dlg), items = $$('.lb-item', dlg), count = $('[data-lb-count]', dlg);
    let opener = null;
    const cur = () => Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
    const upd = () => { count.textContent = `${cur() + 1} / ${items.length}`; };
    const go = k => { k = Math.max(0, Math.min(items.length - 1, k)); items[k].scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); };
    const open = k => {
      items.forEach(li => { const im = li.querySelector('img'); if (!im.src) im.src = im.dataset.src; });
      dlg.showModal();
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => { items[k].scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' }); upd(); });
    };
    $$('[data-lb]').forEach(b => b.addEventListener('click', () => { opener = b; open(+b.dataset.lb || 0); }));
    $('[data-lb-prev]', dlg).addEventListener('click', () => go(cur() - 1));
    $('[data-lb-next]', dlg).addEventListener('click', () => go(cur() + 1));
    $('[data-lb-close]', dlg).addEventListener('click', () => dlg.close());
    dlg.addEventListener('close', () => { document.body.style.overflow = ''; opener?.focus(); });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(cur() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur() - 1); }
    });
    track.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
  }

  /* ---------- contact form ---------- */
  const form = $('[data-contact]');
  if (form) {
    const out = $('[data-c-status]', form);
    form.addEventListener('submit', async e => {
      e.preventDefault();
      let first = null;
      $$('[required]', form).forEach(f => {
        const bad = !f.value.trim() || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value));
        f.setAttribute('aria-invalid', String(bad));
        if (bad && !first) first = f;
      });
      if (first) { out.textContent = T.invalid; first.focus(); return; }
      const d = Object.fromEntries(new FormData(form));
      const endpoint = form.dataset.endpoint;
      if (endpoint) {
        out.textContent = T.sending;
        try {
          const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
          if (!r.ok) throw new Error(r.status);
          out.textContent = T.sent;
          form.reset();
        } catch {
          out.textContent = T.failed;
        }
        return;
      }
      const body = `${d.message}\n\n${d.name}\n${d.email}${d.phone ? '\n' + d.phone : ''}`;
      location.href = `mailto:info@benyei.hu?subject=${encodeURIComponent(`${T.subject} (${d.kind}) – ${d.name}`)}&body=${encodeURIComponent(body)}`;
      out.textContent = T.mailto;
    });
  }
}
