{
  const d = document, b = d.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // nav: solid after scroll, hide on scroll down
  const nav = d.querySelector('.nav');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('solid', y > 40);
    nav.classList.toggle('hide', y > 400 && y > lastY && !b.classList.contains('menu-open'));
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // mobile menu
  const burger = d.querySelector('.burger');
  burger.addEventListener('click', () => {
    const open = b.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
  });
  d.querySelectorAll('.overlay a').forEach(a => a.addEventListener('click', () => b.classList.remove('menu-open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') b.classList.remove('menu-open'); });

  // reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  d.querySelectorAll('.rv,.rv-img').forEach(el => io.observe(el));

  // hero slideshow
  const hero = d.querySelector('.hero');
  if (hero) {
    const slides = [...hero.querySelectorAll('.slide')];
    const dots = [...hero.querySelectorAll('.dots button')];
    const h1 = hero.querySelector('h1');
    const l1 = h1.querySelector('.l1 span'), l2 = h1.querySelector('.l2 span');
    let i = 0, timer;
    const show = n => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('on', k === i));
      dots.forEach((s, k) => { s.classList.remove('on'); void s.offsetWidth; s.classList.toggle('on', k === i); });
      h1.classList.remove('in');
      setTimeout(() => {
        l1.textContent = slides[i].dataset.a;
        l2.textContent = slides[i].dataset.b;
        requestAnimationFrame(() => h1.classList.add('in'));
      }, reduce ? 0 : 450);
      clearTimeout(timer);
      if (!reduce) timer = setTimeout(() => show(i + 1), 7000);
    };
    dots.forEach((dt, k) => dt.addEventListener('click', () => show(k)));
    show(0);
  }

  // services: floating preview image following cursor
  const fl = d.querySelector('.svc-float');
  if (fl) {
    const img = fl.querySelector('img');
    let x = 0, y = 0, cx = 0, cy = 0, raf;
    const loop = () => { cx += (x - cx) * .14; cy += (y - cy) * .14; fl.style.left = cx + 'px'; fl.style.top = cy + 'px'; raf = requestAnimationFrame(loop); };
    d.querySelectorAll('.svc a').forEach(a => {
      a.addEventListener('mouseenter', e => { img.src = a.dataset.img; x = cx = e.clientX; y = cy = e.clientY; fl.classList.add('on'); cancelAnimationFrame(raf); loop(); });
      a.addEventListener('mousemove', e => { x = e.clientX + 40; y = e.clientY; });
      a.addEventListener('mouseleave', () => { fl.classList.remove('on'); cancelAnimationFrame(raf); });
    });
  }

  // project filters
  const fbtns = d.querySelectorAll('.filters button');
  fbtns.forEach(btn => btn.addEventListener('click', () => {
    const f = btn.dataset.f;
    fbtns.forEach(x => x.setAttribute('aria-pressed', x === btn));
    d.querySelectorAll('.pgrid .pcard').forEach(c => { c.hidden = f !== 'all' && c.dataset.cat !== f; });
  }));

  // lightbox
  const gal = [...d.querySelectorAll('.gal button')];
  if (gal.length) {
    const lb = d.createElement('div');
    lb.className = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-label', 'Képnézegető');
    lb.innerHTML = '<img alt=""><button class="x" aria-label="Bezárás">×</button><button class="pv" aria-label="Előző">‹</button><button class="nx" aria-label="Következő">›</button><div class="cnt"></div>';
    b.append(lb);
    const im = lb.querySelector('img'), cnt = lb.querySelector('.cnt');
    let k = 0;
    const open = n => {
      k = (n + gal.length) % gal.length;
      im.src = gal[k].dataset.full; im.alt = gal[k].querySelector('img').alt;
      cnt.textContent = String(k + 1).padStart(2, '0') + ' / ' + String(gal.length).padStart(2, '0');
      lb.classList.add('on'); b.style.overflow = 'hidden';
    };
    const close = () => { lb.classList.remove('on'); b.style.overflow = ''; gal[k].focus(); };
    gal.forEach((g, n) => g.addEventListener('click', () => open(n)));
    lb.querySelector('.x').addEventListener('click', close);
    lb.querySelector('.pv').addEventListener('click', () => open(k - 1));
    lb.querySelector('.nx').addEventListener('click', () => open(k + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    addEventListener('keydown', e => {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') open(k - 1);
      if (e.key === 'ArrowRight') open(k + 1);
    });
  }

  // quote form: no backend in this build; never claim it was sent
  d.querySelectorAll('form.quote').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const note = f.querySelector('.form-note');
    if (!f.reportValidity()) return;
    note.classList.add('ok');
    note.textContent = 'Köszönjük! Ez a redesign előnézete: az űrlap még nincs bekötve, így az üzenet nem került elküldésre. Kérjük, írj a mola@molastudio.hu címre vagy hívd a +36 70 367 9709 számot.';
  }));

  const yr = d.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();
}
