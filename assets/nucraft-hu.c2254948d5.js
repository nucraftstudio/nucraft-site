/*!
 * nucraft.studio — interaction layer (vanilla JS, no dependencies, ~5 KB min)
 *
 * Install: Elementor > Custom Code > Add New
 *   Location: </body> - End   ·   Priority: 10   ·   Conditions: Entire Site
 *   Wrap this file in a script tag when pasting (see the guide, section 1.5).
 *
 * What it does (each part is opt-in by CSS class, see nucraft-elementor-guide.md):
 *   1. Scroll reveals with staggered children          .nc-reveal / .nc-reveal--self
 *   2. Magnetic buttons with inner glow                 .nc-btn
 *   3. Ring cursor with inertia + hover/"View" states   automatic on desktop
 *   4. Gentle card tilt                                 .nc-card
 *   5. Process step scroll highlight                    .nc-step
 *   6. Header hairline on scroll                        .nc-header
 *   7. Reading progress bar (single posts)              .nc-progress
 *   8. Full-screen mobile / tablet menu                 .nc-menu-toggle + .nc-mobile-menu
 *
 * Respects prefers-reduced-motion and touch devices. Does nothing inside the
 * Elementor editor, so you always edit against fully visible content.
 * Safe to call window.ncInit() again after injecting new content (AJAX
 * pagination, Loop Grid "load more"): each element is only wired once.
 */
(function () {
  'use strict';

  var doc = document.documentElement;
  if (document.body && document.body.classList.contains('elementor-editor-active')) return;
  if (window.elementorFrontend && window.elementorFrontend.isEditMode && window.elementorFrontend.isEditMode()) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer  = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var each = function (sel, fn, root) {
    Array.prototype.forEach.call((root || document).querySelectorAll(sel), fn);
  };
  // Runs fn once per element per feature
  var once = function (el, key) {
    var flag = 'nc' + key;
    if (el.dataset[flag]) return false;
    el.dataset[flag] = '1';
    return true;
  };

  doc.classList.add('nc-js');

  /* ------------------------------------------------------------------
     1. SCROLL REVEAL — staggered children, 18px Y offset
     ------------------------------------------------------------------ */
  var revealIO = null;

  function reveal(el) {
    el.classList.add('is-in');
    var count = el.classList.contains('nc-reveal--self') ? 1
      : (el.querySelector(':scope > .e-con-inner') || el).children.length;
    // Hand transitions back to the components once the entrance settles
    setTimeout(function () { el.classList.add('is-done'); },
      reduceMotion ? 0 : 1000 + count * 90);
  }

  function initReveal() {
    if (!revealIO && !reduceMotion && 'IntersectionObserver' in window) {
      revealIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            reveal(entry.target);
            revealIO.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });
    }

    each('.nc-reveal, .nc-reveal--self', function (el) {
      if (!once(el, 'Reveal')) return;
      if (!el.classList.contains('nc-reveal--self')) {
        var inner = el.querySelector(':scope > .e-con-inner') || el;
        Array.prototype.forEach.call(inner.children, function (child, i) {
          child.style.setProperty('--nc-i', i);
        });
      }
      if (!revealIO) { reveal(el); return; }
      // Anything already on screen reveals immediately (no blank first frame)
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
        requestAnimationFrame(function () { reveal(el); });
      } else {
        revealIO.observe(el);
      }
    });
  }

  /* ------------------------------------------------------------------
     2. MAGNETIC BUTTONS — pull toward pointer, glow follows inside
     ------------------------------------------------------------------ */
  function initMagnetic() {
    if (!finePointer || reduceMotion) return;
    var STRENGTH = 0.28;   // share of pointer offset the button follows
    var MAX = 14;          // px cap so it never feels loud

    each('.nc-btn .elementor-button, a.nc-btn, button.nc-btn', function (btn) {
      if (!once(btn, 'Mag')) return;
      var raf = null;
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var mx = Math.max(-MAX, Math.min(MAX, (e.clientX - (r.left + r.width / 2)) * STRENGTH));
        var my = Math.max(-MAX, Math.min(MAX, (e.clientY - (r.top + r.height / 2)) * STRENGTH));
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () {
          btn.style.setProperty('--nc-mx', mx.toFixed(2) + 'px');
          btn.style.setProperty('--nc-my', my.toFixed(2) + 'px');
          btn.style.setProperty('--nc-gx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
          btn.style.setProperty('--nc-gy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
        });
      });
      btn.addEventListener('pointerleave', function () {
        if (raf) cancelAnimationFrame(raf);
        btn.style.setProperty('--nc-mx', '0px');
        btn.style.setProperty('--nc-my', '0px');
      });
    });
  }

  /* ------------------------------------------------------------------
     3. RING CURSOR — inertia ring + exact dot
     data-cursor="view" on any element shows the "View" disc.
     ------------------------------------------------------------------ */
  var cursorReady = false;

  function initCursor() {
    if (!finePointer || reduceMotion) return;
    // Work tiles get the "View" state automatically
    each('.nc-work', function (el) {
      if (!el.hasAttribute('data-cursor')) el.setAttribute('data-cursor', 'view');
    });
    if (cursorReady) return;
    cursorReady = true;

    var ring = document.createElement('div');
    ring.className = 'nc-cursor';
    ring.setAttribute('aria-hidden', 'true');
    ring.innerHTML = '<span class="nc-cursor__label">View</span>';
    var dot = document.createElement('div');
    dot.className = 'nc-cursor-dot';
    dot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ring);
    document.body.appendChild(dot);

    // The native cursor stays visible (safer for accessibility). To hide it,
    // add 'nc-cursor-hide-native' to <html>.

    var label = ring.firstChild;
    var tx = -100, ty = -100, rx = -100, ry = -100, running = false;
    var HOVER = 'a, button, [role="button"], summary, input, textarea, select, label, .nc-card, .nc-post';

    function loop() {
      rx = lerp(rx, tx, 0.16);
      ry = lerp(ry, ty, 0.16);
      ring.style.transform = 'translate3d(' + rx.toFixed(2) + 'px,' + ry.toFixed(2) + 'px,0)';
      if (Math.abs(rx - tx) > 0.1 || Math.abs(ry - ty) > 0.1) {
        requestAnimationFrame(loop);
      } else {
        running = false;
      }
    }

    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)';
      doc.classList.add('nc-cursor-on');
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });

    document.addEventListener('pointerover', function (e) {
      if (!e.target.closest) return;
      var view = e.target.closest('[data-cursor="view"]');
      var hover = !view && e.target.closest(HOVER);
      ring.classList.toggle('is-view', !!view);
      ring.classList.toggle('is-hover', !!hover);
      if (view) label.textContent = view.getAttribute('data-cursor-label') || 'Megnyit';
    });
    document.addEventListener('pointerdown', function () { ring.classList.add('is-down'); });
    document.addEventListener('pointerup',   function () { ring.classList.remove('is-down'); });
    document.addEventListener('mouseleave',  function () { doc.classList.remove('nc-cursor-on'); });
  }

  /* ------------------------------------------------------------------
     4. CARD TILT — max 3°, eased back on leave (desktop only)
     ------------------------------------------------------------------ */
  function initTilt() {
    if (!finePointer || reduceMotion) return;
    var MAX = 3;
    each('.nc-card', function (card) {
      if (!once(card, 'Tilt')) return;
      card.addEventListener('pointermove', function (e) {
        if (window.innerWidth <= 1024) return;
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--nc-ry', (px * MAX * 2).toFixed(2) + 'deg');
        card.style.setProperty('--nc-rx', (-py * MAX * 2).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--nc-rx', '0deg');
        card.style.setProperty('--nc-ry', '0deg');
      });
    });
  }

  /* ------------------------------------------------------------------
     5. PROCESS STEPS — side by side: light up in sequence when the row
        is centred. Stacked (tablet/mobile): each lights as it crosses
        the middle of the screen.
     ------------------------------------------------------------------ */
  function initSteps() {
    each('.nc-steps', function (row) {
      if (!once(row, 'Steps')) return;
      var steps = row.querySelectorAll('.nc-step');
      if (!steps.length) return;
      if (!('IntersectionObserver' in window)) {
        steps.forEach(function (s) { s.classList.add('is-active'); });
        return;
      }
      var stacked = steps.length > 1 && steps[1].getBoundingClientRect().top > steps[0].getBoundingClientRect().top + 10;

      if (stacked) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            entry.target.classList.toggle('is-active', entry.isIntersecting);
          });
        }, { rootMargin: '-35% 0px -35% 0px', threshold: 0 });
        steps.forEach(function (s) { io.observe(s); });
      } else {
        var rowIo = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            steps.forEach(function (s, i) {
              setTimeout(function () { s.classList.add('is-active'); }, reduceMotion ? 0 : i * 260);
            });
            rowIo.disconnect();
          });
        }, { rootMargin: '-30% 0px -30% 0px' });
        rowIo.observe(row);
      }
    });
  }

  /* ------------------------------------------------------------------
     6 + 7. HEADER HAIRLINE + READING PROGRESS (one rAF-throttled listener)
     ------------------------------------------------------------------ */
  var scrollBound = false;

  function initScrollState() {
    if (scrollBound) { window.dispatchEvent(new Event('scroll')); return; }
    scrollBound = true;
    var ticking = false;

    function update() {
      var header = document.querySelector('.nc-header');
      var bar = document.querySelector('.nc-progress');
      var article = document.querySelector('.nc-prose');
      var y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle('is-scrolled', y > 24);
      if (bar) {
        var start = article ? article.getBoundingClientRect().top + y - window.innerHeight * 0.2 : 0;
        var end = article ? start + article.offsetHeight - window.innerHeight * 0.5
                          : document.documentElement.scrollHeight - window.innerHeight;
        var p = Math.min(1, Math.max(0, (y - start) / Math.max(1, end - start)));
        bar.style.setProperty('--nc-progress', p.toFixed(4));
      }
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------
     8. MOBILE / TABLET MENU
     <button class="nc-menu-toggle" aria-expanded="false" aria-controls="nc-mobile-menu">…</button>
     <div class="nc-mobile-menu" id="nc-mobile-menu">…</div>
     ------------------------------------------------------------------ */
  function initMenu() {
    var toggle = document.querySelector('.nc-menu-toggle');
    var menu = document.getElementById((toggle && toggle.getAttribute('aria-controls')) || 'nc-mobile-menu');
    if (!toggle || !menu || !once(toggle, 'Menu')) return;

    // A fixed overlay inside the blurred header would be clipped to it
    if (menu.parentNode !== document.body) document.body.appendChild(menu);
    menu.setAttribute('aria-hidden', 'true');
    if ('inert' in menu) menu.inert = true;

    var label = toggle.querySelector('.nc-menu-toggle__label');
    var lastFocus = null;

    function setOpen(open) {
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      if ('inert' in menu) menu.inert = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Menü bezárása' : 'Menü megnyitása');
      if (label) label.textContent = open ? 'Bezárás' : 'Menü';
      doc.classList.toggle('nc-menu-open', open);
      if (open) {
        lastFocus = document.activeElement;
        var first = menu.querySelector('a, button');
        if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 350);
      } else if (lastFocus && lastFocus.focus) {
        toggle.focus({ preventScroll: true });
      }
    }
    window.ncMenu = setOpen;

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) setOpen(false);
      // Keep Tab inside the open menu (toggle + menu links)
      if (e.key === 'Tab' && menu.classList.contains('is-open')) {
        var items = [toggle].concat(Array.prototype.slice.call(menu.querySelectorAll('a, button')));
        var i = items.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
        else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
      }
    });
    // Rotating to desktop width closes the menu
    window.matchMedia('(min-width: 1025px)').addEventListener('change', function (mq) {
      if (mq.matches) setOpen(false);
    });
  }

  function boot() {
    initMenu();
    initReveal();
    initMagnetic();
    initCursor();
    initTilt();
    initSteps();
    initScrollState();
  }
  window.ncInit = boot;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

;
/*!
 * nucraft.studio — motion layer (Dec 2026 redesign). Vanilla JS, no dependencies.
 * Loads after nucraft-interactions.js. Every effect is skipped under
 * prefers-reduced-motion, where the page shows its finished state.
 *
 *   1. Hero stage: a WebGL "n." sculpture, softly lit, floating over Linen
 *      with a live shadow. Follows the pointer, turns as you scroll, pauses
 *      off screen, lowers its resolution on slow devices.     canvas[data-gl]
 *   2. Full-page curtain transitions between pages + short intro on load.
 *   3. Split-word headline reveals.                           [data-split]
 *   4. Cards that slide in from the side.                     [data-slide="left|right|alt"]
 *   5. Pinned horizontal project rail.                        [data-hscroll]
 *   6. Stacked full-height panels that slide over each other. [data-stack]
 *   7. Scroll-velocity marquee, count-up numbers, parallax, footer wordmark.
 */
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var each = function (sel, fn, root) { Array.prototype.forEach.call((root || document).querySelectorAll(sel), fn); };
  var once = function (el, k) { k = 'ncm' + k; if (el.dataset[k]) return false; el.dataset[k] = '1'; return true; };
  if (!reduce) doc.classList.add('nc-motion');

  /* ------------------------------------------------------------ scroll bus */
  var subs = [], vh = window.innerHeight, sy = window.scrollY, ticking = false;
  function onScroll(fn) { subs.push(fn); }
  function flush() { ticking = false; sy = window.scrollY; for (var i = 0; i < subs.length; i++) subs[i](sy); }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(flush); } }, { passive: true });
  window.addEventListener('resize', function () { vh = window.innerHeight; layoutAll(); flush(); });
  var layouts = [];
  function layoutAll() { layouts = layouts.filter(function (f) { return f() !== false; }); }

  /* ========================================================== 1. HERO GL */
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = [
    'precision highp float;',
    'uniform vec2 uRes;uniform float uTime;uniform vec2 uRot;uniform vec3 uPlace;uniform float uIntro;uniform float uLift;uniform float uDark;',
    'vec3 LIN;',
    'mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}',
    // 2D "n": arch radius .8, stroke .64, legs 1.2 long (logo grid / 100)
    'float n2(vec2 p){if(p.y>=0.)return abs(length(p)-.8)-.32;vec2 q=vec2(abs(abs(p.x)-.8)-.32,-1.2-p.y);return length(max(q,0.))+min(max(q.x,q.y),0.);}',
    'vec3 ob(vec3 p){p.y-=uLift;p.xz=r2(uRot.x)*p.xz;p.yz=r2(uRot.y)*p.yz;return p+vec3(.5,.04,0.);}',
    'float dotY(){return -.84+.06*sin(uTime*1.3-.8);}',
    'float mapN(vec3 p){float r=.08,h=.3;vec2 w=vec2(n2(p.xy)+r,abs(p.z)-h+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}',
    'float mapD(vec3 p){return length(p-vec3(1.76,dotY(),0.))-.36;}',
    'float map(vec3 p){p=ob(p);return min(mapN(p),mapD(p));}',
    'vec3 nor(vec3 p){vec2 e=vec2(.0015,-.0015);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}',
    'float sha(vec3 ro,vec3 rd,float k){float res=1.,t=.04;for(int i=0;i<28;i++){float h=map(ro+rd*t);res=min(res,k*h/t);t+=clamp(h,.04,.35);if(res<.002||t>7.)break;}return clamp(res,0.,1.);}',
    'float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}',
    'void main(){',
    ' LIN=mix(vec3(.973,.969,.957),vec3(.075,.075,.071),uDark);',
    ' vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y;',
    ' vec2 q=(uv-uPlace.xy)/uPlace.z;',
    ' vec3 ro=vec3(0.,1.1,7.2);vec3 ta=vec3(0.,-.15,0.);vec3 ww=normalize(ta-ro),uu=normalize(cross(ww,vec3(0,1,0))),vv=cross(uu,ww);',
    ' vec3 rd=normalize(q.x*uu+q.y*vv+2.9*ww);',
    ' float la=uTime*.16;vec3 L=normalize(vec3(-.55+.35*sin(la),.95,.55+.25*cos(la)));',
    ' vec3 col=LIN;',
    // soft drifting light pools on the backdrop (very low contrast)
    ' vec2 g=uv*.55;float pool=.5+.5*sin(g.x*2.1+uTime*.11+sin(g.y*1.7-uTime*.09)*1.4)*cos(g.y*1.6-uTime*.07);',
    ' col*=1.-.018*pool;',
    // floor shadow catcher at y=-1.95
    ' float fy=-1.95;',
    ' if(rd.y<0.){float tf=(fy-ro.y)/rd.y;vec3 fp=ro+rd*tf;float d0=length(fp.xz);',
    '  if(d0<9.){float s=sha(fp,L,6.);float ao=clamp(map(fp)/1.6,0.,1.);float fall=smoothstep(9.,2.,d0);',
    '   float dk=1.-fall*(.20*(1.-s)+.10*(1.-ao))*uIntro;',
    '   float lt=smoothstep(5.,.5,d0)*(.06*s*ao)*uIntro;',
    '   col=mix(col*dk,col*(.55+.45*dk)+vec3(lt),uDark);}}',
    // bounding sphere around the sculpture
    ' vec3 oc=ro;float b=dot(oc,rd),c=dot(oc,oc)-7.3,hd=b*b-c;',
    ' if(hd>0.){float t=max(-b-sqrt(hd),0.),tm=-b+sqrt(hd);bool hit=false;',
    '  for(int i=0;i<80;i++){float h=map(ro+rd*t);if(h<.0012){hit=true;break;}t+=h;if(t>tm)break;}',
    '  if(hit){vec3 p=ro+rd*t;vec3 n=nor(p);vec3 h=normalize(L-rd);',
    '   float dif=clamp(dot(n,L),0.,1.);float s=dif>0.?sha(p+n*.01,L,10.):0.;',
    '   float amb=.55+.45*n.y;float bou=clamp(-n.y,0.,1.);',
    '   float spe=pow(clamp(dot(n,h),0.,1.),36.)*dif*s;',
    '   float fre=pow(1.-clamp(dot(n,-rd),0.,1.),3.);',
    '   vec3 base=vec3(.085,.085,.082);',
    '   vec3 o=base*(.55*amb+2.4*dif*s)+LIN*bou*.05+vec3(.95,.93,.9)*spe*.42+LIN*fre*.16;',
    '   vec3 pb=vec3(.93,.915,.885);',
    '   vec3 od=pb*(.16*amb+.78*dif*s)+vec3(1.)*spe*.18+vec3(.05)*bou+pb*fre*.05;',
    '   o=mix(o,od,uDark);',
    '   col=mix(col,o,uIntro);}}',
    ' vec2 en=gl_FragCoord.xy/uRes;float m=smoothstep(0.,.15,en.x)*smoothstep(1.,.85,en.x)*smoothstep(0.,.28,en.y)*smoothstep(1.,.9,en.y);',
    ' col+=(hash(gl_FragCoord.xy+fract(uTime*7.1)*91.)-.5)*.022;',
    ' col=mix(LIN,col,m);',
    ' gl_FragColor=vec4(col,1.);}'
  ].join('\n');

  var hero = null;
  function initHero() {
    var canvas = document.querySelector('canvas[data-gl]');
    if (hero && hero.canvas === canvas) return;
    if (hero) { hero.destroy(); hero = null; }
    if (!canvas) return;
    var gl = null;
    try { gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); } catch (e) {}
    if (!gl) { canvas.closest('[data-hero]').classList.add('is-nogl'); return; }
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); } return s; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { canvas.closest('[data-hero]').classList.add('is-nogl'); return; }
    gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uRes', 'uTime', 'uRot', 'uPlace', 'uIntro', 'uLift', 'uDark'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });

    var stage = canvas.closest('[data-hero]');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var QMAX = dpr > 1.2 ? 0.62 : 1, q = QMAX;          // render scale, adapts to frame time
    var w = 0, h = 0, visible = true, raf = 0, t0 = performance.now(), last = t0, slow = 0, fast = 0;
    var mx = 0, my = 0, rx = 0, ry = 0, scrollP = 0, intro = reduce ? 1 : 0, dead = false;

    function size() {
      var r = canvas.getBoundingClientRect();
      var nw = Math.max(2, Math.round(r.width * dpr * q)), nh = Math.max(2, Math.round(r.height * dpr * q));
      if (nw !== w || nh !== h) { w = canvas.width = nw; h = canvas.height = nh; gl.viewport(0, 0, w, h); }
    }
    function place() {
      // Where the sculpture sits, in shader uv units (y spans -1..1)
      var a = w / h;
      if (a > 1.15) return [a - (a > 1.6 ? 0.78 : 0.62), 0.0, a > 1.6 ? 0.74 : 0.6];
      return [a * 0.1, 0.06, 0.78];
    }
    function frame(now) {
      raf = 0;
      if (dead) return;
      var dt = Math.min(64, now - last); last = now;
      // Adaptive resolution: step down on slow frames, never below 0.35
      if (!reduce) {
        if (dt > 26) { slow++; fast = 0; } else if (dt < 14) { fast++; slow = 0; }
        if (slow > 20 && q > 0.36) { q = Math.max(0.35, q * 0.82); slow = 0; size(); }
        if (fast > 240 && q < QMAX) { q = Math.min(QMAX, q * 1.1); fast = 0; size(); }
      }
      var t = (now - t0) / 1000;
      if (!reduce) intro = Math.min(1, intro + dt / 1400);
      var e = 1 - Math.pow(1 - intro, 3);
      rx = lerp(rx, mx, 0.05); ry = lerp(ry, my, 0.05);
      var yaw = -0.42 + 0.22 * Math.sin(t * 0.32) + rx * 0.5 + scrollP * 1.4 - (1 - e) * 1.6;
      var pitch = 0.08 + 0.06 * Math.sin(t * 0.27 + 1.0) + ry * 0.22 - scrollP * 0.3;
      var lift = 0.1 * Math.sin(t * 0.55) - (1 - e) * 1.2 + scrollP * 0.9;
      var pl = place();
      gl.uniform2f(U.uRes, w, h);
      gl.uniform1f(U.uTime, reduce ? 2.0 : t);
      gl.uniform2f(U.uRot, yaw, pitch);
      gl.uniform3f(U.uPlace, pl[0], pl[1] + scrollP * 0.25, pl[2]);
      gl.uniform1f(U.uIntro, e);
      gl.uniform1f(U.uLift, lift);
      gl.uniform1f(U.uDark, doc.getAttribute('data-nc-theme') === 'dark' ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      stage.classList.add('is-gl');
      if (!reduce && visible && !document.hidden) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf && !dead) raf = requestAnimationFrame(frame); }

    var io = new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) kick(); });
    io.observe(stage);
    function onVis() { if (!document.hidden) kick(); }
    document.addEventListener('visibilitychange', onVis);
    function onMove(e) { mx = (e.clientX / window.innerWidth) * 2 - 1; my = (e.clientY / window.innerHeight) * 2 - 1; }
    if (fine && !reduce) window.addEventListener('pointermove', onMove, { passive: true });
    onScroll(function (y) { if (dead) return; scrollP = clamp(y / Math.max(1, stage.offsetHeight), 0, 1); if (reduce) kick(); });
    layouts.push(function () { if (dead) return false; size(); kick(); });
    size(); kick();

    hero = {
      canvas: canvas,
      kick: kick,
      destroy: function () {
        dead = true; io.disconnect();
        document.removeEventListener('visibilitychange', onVis);
        window.removeEventListener('pointermove', onMove);
        if (raf) cancelAnimationFrame(raf);
        var ext = gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext();
      }
    };
  }

  /* ================================================ 2. PAGE TRANSITIONS */
  var curtain = null, busy = false, queued = null;
  function makeCurtain() {
    if (curtain) return curtain;
    curtain = document.createElement('div');
    curtain.className = 'nc-curtain';
    curtain.setAttribute('aria-hidden', 'true');
    curtain.innerHTML = '<div class="nc-curtain__inner"><svg class="nc-curtain__mark" viewBox="0 0 512 512"><path d="M94 372V252A112 112 0 0 1 318 252V372H254V252A48 48 0 0 0 158 252V372Z"/><circle cx="382" cy="336" r="36"/></svg><span class="nc-curtain__label"><span></span></span></div>';
    document.body.appendChild(curtain);
    return curtain;
  }
  var EASE = 'cubic-bezier(0.76, 0, 0.24, 1)';
  function animate(el, kf, opt) {
    return new Promise(function (res) {
      if (!el.animate) { res(); return; }
      var a = el.animate(kf, opt); a.onfinish = res; a.oncancel = res;
    });
  }
  // swap(): renders the next page. ncInit is held back until the curtain lifts,
  // so the new page's entrance plays in view instead of under the curtain.
  window.ncTransition = function (label, swap) {
    if (reduce || !document.body.animate) { swap(); return; }
    if (busy) { queued = [label, swap]; return; }
    busy = true;
    var c = makeCurtain(), lab = c.querySelector('.nc-curtain__label span');
    lab.textContent = label || 'nucraft.studio';
    c.classList.add('is-on');
    Promise.all([
      animate(c, [{ transform: 'translate3d(0,100%,0)', borderRadius: '50% 50% 0 0 / 14vh 14vh 0 0' },
                  { transform: 'translate3d(0,0,0)', borderRadius: '0 0 0 0 / 0 0 0 0' }], { duration: 620, easing: EASE, fill: 'both' }),
      animate(lab, [{ transform: 'translate3d(0,110%,0)' }, { transform: 'translate3d(0,0,0)' }], { duration: 620, delay: 160, easing: 'cubic-bezier(0.25,1,0.5,1)', fill: 'both' })
    ]).then(function () {
      var real = window.ncInit;
      window.ncInit = function () {};
      // swap() may return a promise (static site: the next page is fetched first)
      var r;
      try { r = swap(); } catch (err) { window.ncInit = real; throw err; }
      Promise.resolve(r).then(function () { window.ncInit = real; }, function () { window.ncInit = real; }).then(function () {
      setTimeout(function () {
        animate(lab, [{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(0,-110%,0)' }], { duration: 420, easing: EASE, fill: 'both' });
        animate(c, [{ transform: 'translate3d(0,0,0)', borderRadius: '0 0 0 0 / 0 0 0 0' },
                    { transform: 'translate3d(0,-100%,0)', borderRadius: '0 0 50% 50% / 0 0 14vh 14vh' }], { duration: 760, delay: 160, easing: EASE, fill: 'both' })
          .then(function () {
            c.classList.remove('is-on'); busy = false;
            if (queued) { var nx = queued; queued = null; window.ncTransition(nx[0], nx[1]); }
          });
        setTimeout(function () { if (real) real(); }, 380);
      }, 140);
      });
    });
  };

  function intro() {
    if (reduce || !document.body.animate || sessionStorage.getItem('nc_intro')) return;
    try { sessionStorage.setItem('nc_intro', '1'); } catch (e) {}
    var c = makeCurtain();
    c.classList.add('is-on', 'is-intro');
    c.querySelector('.nc-curtain__label span').textContent = 'nucraft.studio';
    var mark = c.querySelector('.nc-curtain__mark');
    busy = true;
    // Hold the first page's entrance until the curtain lifts
    var real = window.ncInit, pending = false;
    window.ncInit = function () { pending = true; };
    function release() { window.ncInit = real; if (pending && real) real(); }
    animate(mark, [{ transform: 'translateY(30%) scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(0.25,1,0.5,1)', fill: 'both' });
    animate(c.querySelector('.nc-curtain__label span'), [{ transform: 'translate3d(0,110%,0)' }, { transform: 'none' }], { duration: 700, delay: 180, easing: 'cubic-bezier(0.25,1,0.5,1)', fill: 'both' })
      .then(function () {
        setTimeout(release, 520);
        return animate(c, [{ transform: 'translate3d(0,0,0)', borderRadius: '0' },
                           { transform: 'translate3d(0,-100%,0)', borderRadius: '0 0 50% 50% / 0 0 14vh 14vh' }], { duration: 900, delay: 220, easing: EASE, fill: 'both' });
      })
      .then(function () { c.classList.remove('is-on', 'is-intro'); busy = false; });
  }

  /* ============================================= 3. SPLIT-WORD HEADLINES */
  function splitWords(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var o = document.createElement('span'); o.className = 'nc-w';
            var inn = document.createElement('span'); inn.className = 'nc-w__i'; inn.textContent = p;
            inn.style.setProperty('--wi', i++);
            o.appendChild(inn); frag.appendChild(o);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !n.classList.contains('nc-w')) walk(n);
      });
    })(el);
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  }

  var inIO = null;
  function watch(el, cls, margin) {
    if (reduce || !('IntersectionObserver' in window)) { el.classList.add(cls || 'is-in'); return; }
    if (!inIO) inIO = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); inIO.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    inIO.observe(el);
  }

  function initSplit() {
    each('[data-split], .section-head .h2, .nc-page-title, .foot-title, .cta-band .h2', function (el) {
      if (!once(el, 'Split')) return;
      el.setAttribute('data-split', '');
      if (!reduce) splitWords(el);
      watch(el);
    });
  }

  /* ================================================= 4. SLIDE-IN CARDS */
  function initSlide() {
    each('[data-slide]', function (wrap) {
      if (!once(wrap, 'Slide')) return;
      var mode = wrap.getAttribute('data-slide');
      Array.prototype.forEach.call(wrap.children, function (c, i) {
        var dir = mode === 'left' ? -1 : mode === 'alt' ? (i % 2 ? 1 : -1) : 1;
        c.style.setProperty('--sd', dir);
        c.style.setProperty('--si', mode === 'alt' ? 0 : i);
        c.classList.add('nc-slide');
        watch(c);
      });
    });
  }

  /* ============================================ 5. HORIZONTAL PROJECT RAIL */
  function initHScroll() {
    each('[data-hscroll]', function (sec) {
      if (!once(sec, 'H')) return;
      if (reduce) { sec.classList.add('is-static'); return; }
      var sticky = sec.querySelector('.nc-rail__sticky'), track = sec.querySelector('.nc-rail__track');
      var bar = sec.querySelector('.nc-rail__bar i'), count = sec.querySelector('[data-rail-count]');
      var cards = track.children, dist = 0, top = 0, x = 0, tx = 0, run = false;
      function layout() {
        if (!sec.isConnected) return false;
        if (window.innerWidth < 760) { sec.classList.add('is-static'); sec.style.height = ''; track.style.transform = ''; return; }
        sec.classList.remove('is-static');
        dist = Math.max(0, track.scrollWidth - track.clientWidth);
        sec.style.height = (sticky.offsetHeight + dist) + 'px';
        top = sec.getBoundingClientRect().top + window.scrollY;
      }
      function paint() {
        x = lerp(x, tx, 0.12);
        if (Math.abs(x - tx) < 0.3) x = tx;
        track.style.transform = 'translate3d(' + (-x).toFixed(1) + 'px,0,0)';
        var vw = window.innerWidth;
        for (var i = 0; i < cards.length; i++) {
          var r = cards[i].getBoundingClientRect();
          var k = clamp((r.left - vw * 0.55) / vw, -1, 1);
          cards[i].style.setProperty('--k', k.toFixed(3));
        }
        var p = dist ? x / dist : 0;
        if (bar) bar.style.transform = 'scaleX(' + Math.max(0.04, p).toFixed(3) + ')';
        if (count) count.textContent = String(Math.min(cards.length - 1, Math.round(p * (cards.length - 2)) + 1)).padStart(2, '0');
        if (x !== tx) requestAnimationFrame(paint); else run = false;
      }
      onScroll(function (y) {
        if (!sec.isConnected || sec.classList.contains('is-static')) return;
        tx = clamp(y - top, 0, dist);
        if (!run) { run = true; requestAnimationFrame(paint); }
      });
      layouts.push(layout);
      layout();
      // fonts can change widths after first layout
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layout(); flush(); });
    });
  }


  /* ======================================== 5b. TILTED REFERENCE CARDS */
  function initTilt() {
    each('[data-tilt]', function (sec) {
      if (!once(sec, 'Tilt') || reduce) return;
      var cards = sec.querySelectorAll('.nc-tcard');
      onScroll(function () {
        if (!sec.isConnected) return;
        var r0 = sec.getBoundingClientRect();
        if (r0.bottom < -vh || r0.top > vh * 2) return;
        var small = window.innerWidth < 760, vw = window.innerWidth;
        for (var i = 0; i < cards.length; i++) {
          var c = cards[i], r = c.getBoundingClientRect();
          // d: -1 above centre .. 0 centre .. +1 entering from below
          var d = clamp(((r.top + r.height / 2) - vh * 0.5) / (vh * 0.75), -1.2, 1.2);
          var side = c.classList.contains('nc-tcard--r') ? 1 : -1;
          var a = d > 0 ? d : d * 0.7, k = small ? 0.5 : 1;
          var e2 = a * Math.abs(a);
          var tx = side * e2 * vw * 0.10 * k, ty = e2 * 40;
          var rx = a * 24 * k, ry = -side * a * 20 * k, rz = side * e2 * 7 * k;
          var sc = 1 - Math.min(0.12, Math.abs(a) * 0.08);
          c.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) rotateZ(' + rz.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
        }
      });
      flush();
    });
  }

  /* ============================================ 6. STACKED FULL PANELS */
  function initStack() {
    each('[data-stack]', function (wrap) {
      if (!once(wrap, 'Stack')) return;
      if (reduce) return;
      var panels = wrap.querySelectorAll('.nc-panel');
      onScroll(function () {
        if (!wrap.isConnected) return;
        for (var i = 0; i < panels.length; i++) {
          var next = panels[i + 1];
          var p = 0;
          if (next) {
            var a = panels[i].getBoundingClientRect(), b = next.getBoundingClientRect();
            p = clamp(1 - (b.top - a.top) / Math.max(1, a.height), 0, 1);
          }
          panels[i].style.setProperty('--cover', p.toFixed(3));
        }
      });
    });
  }

  /* ========================================= 7. MARQUEE, COUNTERS, MISC */
  var marquee = null;
  function initMarquee() {
    var tr = document.querySelector('.nc-marquee__track');
    if (!tr || reduce) return;
    if (marquee && marquee.el === tr) return;
    var m = marquee = { el: tr };
    tr.classList.add('is-js');
    var x = 0, vel = 0, dir = 1, lastY = window.scrollY, lastT = performance.now(), vis = true;
    var io = new IntersectionObserver(function (en) { vis = en[0].isIntersecting; if (vis) requestAnimationFrame(step); });
    io.observe(tr);
    onScroll(function (y) { var d = y - lastY; lastY = y; if (Math.abs(d) > 0.5) dir = d > 0 ? 1 : -1; vel = clamp(vel + Math.abs(d) * 0.6, 0, 40); });
    function step(now) {
      if (marquee !== m || !tr.isConnected) { io.disconnect(); return; }
      var dt = Math.min(50, now - lastT); lastT = now;
      var half = tr.scrollWidth / 2;
      x += dir * (0.045 + vel * 0.02) * dt;
      vel *= 0.92;
      if (x > half) x -= half; if (x < 0) x += half;
      tr.style.transform = 'translate3d(' + (-x).toFixed(1) + 'px,0,0)';
      tr.style.setProperty('--skew', (-dir * Math.min(vel, 30) * 0.12).toFixed(2) + 'deg');
      if (vis) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function initCounters() {
    each('[data-count-to]', function (el) {
      if (!once(el, 'Count')) return;
      var to = parseFloat(el.getAttribute('data-count-to')), suf = el.getAttribute('data-suffix') || '';
      if (reduce) return;
      el.textContent = '0' + suf;
      var io = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return; io.disconnect();
        var s = performance.now();
        (function tick(n) {
          var p = clamp((n - s) / 1400, 0, 1), e = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(to * e) + suf;
          if (p < 1) requestAnimationFrame(tick);
        })(s);
      });
      io.observe(el);
    });
  }

  function initParallax() {
    if (reduce) return;
    var els = document.querySelectorAll('[data-parallax]');
    if (!els.length) return;
    onScroll(function () {
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (!el.isConnected) continue;
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        var k = parseFloat(el.getAttribute('data-parallax')) || 0.1;
        el.style.setProperty('--py', ((r.top + r.height / 2 - vh / 2) * -k).toFixed(1) + 'px');
      }
    });
  }

  function initFootMark() {
    each('.nc-foot-mark', function (el) {
      if (!once(el, 'Foot')) return;
      if (!reduce) {
        var txt = el.textContent; el.textContent = '';
        txt.split('').forEach(function (ch, i) {
          var s = document.createElement('span'); s.textContent = ch; s.style.setProperty('--li', i); el.appendChild(s);
        });
      }
      watch(el);
      fitFootMark(el);
    });
  }

  // Scale the footer wordmark so the whole word always fits its container width
  function fitFootMark(el) {
    function fit() {
      if (!el.isConnected) return;
      el.style.fontSize = '';
      var cs = getComputedStyle(el);
      var avail = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var rg = document.createRange(); rg.selectNodeContents(el);
      var need = rg.getBoundingClientRect().width;
      if (!avail || !need) return;
      var fs = parseFloat(cs.fontSize);
      el.style.fontSize = (fs * avail / need * 0.985).toFixed(2) + 'px';
    }
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    window.addEventListener('resize', fit);
  }

  // Hovering a project tile on fine pointers: comp follows the pointer a touch
  function initWorkHover() {
    if (!fine || reduce) return;
    each('.nc-work', function (el) {
      if (!once(el, 'WH')) return;
      var m = el.querySelector('.nc-work__media'); if (!m) return;
      el.addEventListener('pointermove', function (e) {
        var r = m.getBoundingClientRect();
        m.style.setProperty('--hx', (((e.clientX - r.left) / r.width - 0.5) * 14).toFixed(1) + 'px');
        m.style.setProperty('--hy', (((e.clientY - r.top) / r.height - 0.5) * 14).toFixed(1) + 'px');
      });
      el.addEventListener('pointerleave', function () { m.style.setProperty('--hx', '0px'); m.style.setProperty('--hy', '0px'); });
    });
  }

  /* ============================================== 8. LIGHT / DARK THEME */
  var themeMQ = window.matchMedia('(prefers-color-scheme: dark)');
  function stored() { try { return localStorage.getItem('nc_theme'); } catch (e) { return null; } }
  function applyTheme(t) {
    doc.setAttribute('data-nc-theme', t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'dark' ? '#131312' : '#F8F7F4');
    each('.nc-theme-toggle', function (b) {
      b.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
      b.setAttribute('aria-label', t === 'dark' ? 'Váltás világos módra' : 'Váltás sötét módra');
    });
    if (hero && hero.kick) hero.kick();
  }
  function switchTheme(t, x, y) {
    try { localStorage.setItem('nc_theme', t); } catch (e) {}
    if (reduce || !document.startViewTransition) { applyTheme(t); return; }
    var r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    var vt = document.startViewTransition(function () { applyTheme(t); });
    vt.ready.then(function () {
      doc.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 900, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(function () {});
  }
  function initTheme() {
    each('.nc-theme-toggle', function (b) {
      if (!once(b, 'Theme')) return;
      b.addEventListener('click', function (e) {
        var r = b.getBoundingClientRect();
        switchTheme(doc.getAttribute('data-nc-theme') === 'dark' ? 'light' : 'dark', e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
      });
    });
    applyTheme(doc.getAttribute('data-nc-theme') || (themeMQ.matches ? 'dark' : 'light'));
  }
  // Follow the device setting until the visitor picks a theme
  if (themeMQ.addEventListener) themeMQ.addEventListener('change', function (e) { if (!stored()) applyTheme(e.matches ? 'dark' : 'light'); });

  function boot() {
    initTheme();
    subs = []; layouts = [];
    if (marquee && !marquee.el.isConnected) marquee = null;
    initHero();
    initSplit();
    initSlide();
    initHScroll();
    initTilt();
    initStack();
    initMarquee();
    initCounters();
    initParallax();
    initFootMark();
    initWorkHover();
    vh = window.innerHeight;
    flush();
  }
  // Run after the interaction layer on every page render
  var prev = window.ncInit;
  window.ncInit = function () { if (prev) prev(); boot(); };
  if (document.body) intro(); else document.addEventListener('DOMContentLoaded', intro);
})();

;

(function () {
  var ROUTES = {"home": ["/hu/", "nucraft.studio"], "work": ["/hu/work/", "Munkáink"], "services": ["/hu/services/", "Szolgáltatások"], "insights": ["/hu/insights/", "Írások"], "demos": ["/hu/demos/", "Demók"], "get-a-quote": ["/hu/get-a-quote/", "Árajánlatot kérek"], "contact": ["/hu/contact/", "Kapcsolat"], "about": ["/hu/about/", "A stúdió"], "privacy-policy": ["/hu/privacy-policy/", "Adatvédelmi tájékoztató"], "cookie-policy": ["/hu/cookie-policy/", "Sütitájékoztató"], "terms": ["/hu/terms/", "Felhasználási feltételek"], "insights-cat-speed": ["/hu/insights/category/speed/", "Gyorsaság"], "insights-cat-positioning": ["/hu/insights/category/positioning/", "Pozicionálás"], "insights-cat-craft": ["/hu/insights/category/craft/", "Mesterség"], "insights-cat-platforms": ["/hu/insights/category/platforms/", "Platformok"], "work-anitatoth": ["/hu/work/anitatoth/", "ANITATOTH"], "work-revomed": ["/hu/work/revomed/", "REVOMED"], "work-dr-ladanyi": ["/hu/work/dr-ladanyi/", "Dr. Ladányi B. Tamás"], "work-nuforged": ["/hu/work/nuforged/", "NuForged"], "work-pszichologia-tanacsadas": ["/hu/work/pszichologia-tanacsadas/", "Dr. Krisztián Ágota"], "work-gabor-hentes": ["/hu/work/gabor-hentes/", "Gábor Hentes"], "work-sportmassage-klagenfurt": ["/hu/work/sportmassage-klagenfurt/", "Sportmassage Klagenfurt"], "work-szigethalmi-turazok": ["/hu/work/szigethalmi-turazok/", "Szigethalmi Túrázók"], "services-website-refresh": ["/hu/services/website-refresh/", "Weboldal-frissítés"], "services-business-website": ["/hu/services/business-website/", "Céges weboldal"], "services-e-commerce-website": ["/hu/services/e-commerce-website/", "Webshop"], "insights-european-accessibility-act-website": ["/hu/insights/european-accessibility-act-website/", "Az európai akadálymentességi irányelv: mit jelent a weboldalára és a webshopjára nézve"], "insights-ai-search-small-business-website": ["/hu/insights/ai-search-small-business-website/", "A mesterséges intelligenciás keresés megváltoztatja, hogyan találnak meg az ügyfelek. Mit tegyen most a weboldala"], "insights-core-web-vitals-2027": ["/hu/insights/core-web-vitals-2027/", "Core Web Vitals 2027-ben: miért bukik el még mindig a mobil weboldalak fele"], "insights-webshop-checkout-abandonment": ["/hu/insights/webshop-checkout-abandonment/", "Miért hagyja ott a vásárlók 70%-a a kosarat: pénztárjavítások kis webshopoknak"], "insights-hotel-direct-booking-website": ["/hu/insights/hotel-direct-booking-website/", "Közvetlen foglalások: hogyan nyeri vissza egy kis szálloda weboldala a jutalékot"], "insights-modern-css-web-design-2027": ["/hu/insights/modern-css-web-design-2027/", "Simán, gyorsan, könnyedén: mire képesek a modern böngészők a weboldalán 2027-ben"], "insights-website-cost": ["/hu/insights/website-cost/", "Mennyibe kerül egy weboldal 2027-ben?"], "insights-html-wordpress-or-woocommerce": ["/hu/insights/html-wordpress-or-woocommerce/", "HTML, WordPress vagy WooCommerce: hogyan válasszon platformot a weboldalához."], "insights-clinic-website-design-checklist": ["/hu/insights/clinic-website-design-checklist/", "Weboldal magánrendelőknek: ellenőrzőlista orvosoknak"], "insights-law-firm-website-design": ["/hu/insights/law-firm-website-design/", "Ügyvédi iroda weboldala: hogyan legyen megbízható, de ne unalmas?"], "insights-website-redesign-signs": ["/hu/insights/website-redesign-signs/", "Újratervezés vagy újraépítés? 7 jel, hogy a weboldala ügyfeleket veszít"], "insights-psychologist-therapist-website": ["/hu/insights/psychologist-therapist-website/", "Weboldal terapeutáknak és pszichológusoknak: nyugodt, diszkrét, foglalható"], "insights-local-seo-small-business": ["/hu/insights/local-seo-small-business/", "Helyi SEO kisvállalkozásoknak: így talál meg a Google Térkép"], "insights-physiotherapy-massage-booking-website": ["/hu/insights/physiotherapy-massage-booking-website/", "Foglalási weboldal gyógytornászoknak és masszázsszalonoknak"], "insights-website-maintenance-after-launch": ["/hu/insights/website-maintenance-after-launch/", "Mi történik az indulás után: a weboldal gondozása"], "insights-web-design-trends-2027": ["/hu/insights/web-design-trends-2027/", "Webdesign trendek 2027-re, amelyek 2030-ban is jól mutatnak majd"], "insights-write-website-copy-template": ["/hu/insights/write-website-copy-template/", "Így írja meg a weboldala szövegét egy délután alatt (sablonnal)"], "insights-bilingual-website-guide": ["/hu/insights/bilingual-website-guide/", "Kétnyelvű weboldal: így működjön az oldala két nyelven"]};   // old #hash keys -> [path, curtain label]
  var BASE = '/hu';
  var hk = location.hash.replace('#', '');
  if (ROUTES[hk] && ROUTES[hk][0] !== location.pathname) { location.replace(ROUTES[hk][0]); return; }
  if (hk === 'cookie-settings' || hk === 'home') history.replaceState(null, '', location.pathname + location.search);
  var LABEL = {};
  Object.keys(ROUTES).forEach(function (k) { LABEL[ROUTES[k][0]] = ROUTES[k][1]; });
  var main = document.getElementById('nc-main');
  var current = null;

  function setNav(key) {
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      if (a.getAttribute('data-nav') === key) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  var cache = {};
  function load(url) {
    if (!cache[url]) cache[url] = fetch(url, { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .catch(function (err) { delete cache[url]; throw err; });
    return cache[url];
  }
  function headSet(sel, attr, val) { var el = document.head.querySelector(sel); if (el && val != null) el.setAttribute(attr, val); }
  function wireAll() { wireArchive(); wireCopy(); wireForm(); }
  function apply(html, url, push) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var m = doc.getElementById('nc-main');
    if (!m) throw new Error('no main');
    main.innerHTML = m.innerHTML;
    main.setAttribute('data-nav', m.getAttribute('data-nav') || '');
    document.title = doc.title;
    ['description'].forEach(function (n) { var x = doc.querySelector('meta[name="' + n + '"]'); if (x) headSet('meta[name="' + n + '"]', 'content', x.getAttribute('content')); });
    var c = doc.querySelector('link[rel="canonical"]'); if (c) headSet('link[rel="canonical"]', 'href', c.getAttribute('href'));
    document.querySelectorAll('[data-lang-link]').forEach(function (a) {
      var alt = doc.querySelector('[data-lang-link][hreflang="' + a.getAttribute('hreflang') + '"]');
      if (alt) a.setAttribute('href', alt.getAttribute('href'));
    });
    if (push) history.pushState({ nc: 1 }, '', url);
    setNav(main.getAttribute('data-nav'));
    window.scrollTo(0, 0);
    wireAll();
    if (window.ncInit) window.ncInit();
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'nc_page_view', page_path: location.pathname, page_title: document.title });
  }
  function go(url, push) {
    var path = url.split('?')[0].split('#')[0];
    var p = load(url);
    var swap = function () {
      return p.then(function (html) { apply(html, url, push); })
        .catch(function () { location.href = url; });
    };
    if (window.ncTransition) window.ncTransition(LABEL[path] || 'nucraft.studio', swap); else swap();
  }
  function own(a) {
    if (!a || a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-lang-link') ||
        a.hasAttribute('data-cookie-settings') || a.hasAttribute('data-scroll')) return null;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || /^(mailto|tel):/.test(href)) return null;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !LABEL[u.pathname]) return null;
    return u;
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var u = own(e.target.closest && e.target.closest('a[href]'));
    if (!u) return;
    e.preventDefault();
    if (document.documentElement.classList.contains('nc-menu-open')) { var t = document.querySelector('.nc-menu-toggle'); if (t) t.click(); }
    if (u.pathname === location.pathname && u.search === location.search) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    go(u.pathname + u.search, true);
  });
  // Load the next page while the pointer is still on its way to the click.
  document.addEventListener('pointerover', function (e) {
    var u = own(e.target.closest && e.target.closest('a[href]'));
    if (u && u.pathname !== location.pathname) load(u.pathname + u.search).catch(function () {});
  });
  window.addEventListener('popstate', function () { go(location.pathname + location.search, false); });
  function setNav(key) {
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      if (a.tagName !== 'A') return;
      if (a.getAttribute('data-nav') === key) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }
  // Legal pages: "On this page" links scroll to their heading instead of re-routing.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-scroll]');
    if (!a) return;
    var t = document.getElementById(a.getAttribute('data-scroll'));
    if (!t) return;
    e.preventDefault();
    window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 110, behavior: 'smooth' });
  });

  // Insights archive: category filter + "More insights" (mirrors Elementor's
  // Taxonomy Filter + Loop Grid "Load on click")
  var pendingQuery = '';

  // Insights archive: category preset (from the blog menu) + search + "More insights"
  // (mirrors Elementor's category archives, Search Form and Loop Grid "Load on click")
  function wireArchive() {
    var search = main.querySelector('[data-search]');
    var grid = main.querySelector('[data-grid]');
    if (search && !grid) {          // on a post: searching jumps to the archive
      search.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { pendingQuery = search.value; go(BASE + '/insights/', true); }
      });
      return;
    }
    if (!grid) return;
    var wrap = main.querySelector('[data-preset]');
    var filter = wrap.getAttribute('data-preset');
    var feature = main.querySelector('[data-feature]');
    var more = main.querySelector('[data-more]');
    var count = main.querySelector('[data-count]');
    var PER = 6, shown = PER, q = pendingQuery.toLowerCase();
    pendingQuery = '';
    if (search) search.value = q;
    var featureCard = feature.firstElementChild;
    var cards = [featureCard].concat(Array.prototype.slice.call(grid.children));

    function ok(c) {
      return (filter === 'All' || c.getAttribute('data-cat') === filter) &&
        (!q || c.textContent.toLowerCase().indexOf(q) !== -1);
    }
    function apply() {
      var featured = filter === 'All' && !q && ok(featureCard);
      feature.hidden = !featured;
      if (featured && featureCard.parentNode !== feature) {
        featureCard.classList.add('nc-post--featured', 'archive-feature');
        feature.appendChild(featureCard);
      }
      var list = cards.filter(function (c) { return c !== featureCard || !featured; }).filter(ok);
      cards.forEach(function (c) { if (c !== featureCard) c.hidden = true; });
      if (!featured && ok(featureCard)) {
        // featured post joins the grid when filtering
        if (featureCard.parentNode !== grid) { featureCard.classList.remove('nc-post--featured', 'archive-feature'); grid.insertBefore(featureCard, grid.firstChild); }
      }
      list.forEach(function (c, i) { c.hidden = i >= shown; });
      more.parentNode.hidden = list.length <= shown;
      var n = list.length + (featured ? 1 : 0);
      count.textContent = n ? n + (n === 1 ? ' article' : ' articles') + (q ? ' matching “' + q + '”' : '') : 'No articles match “' + q + '”';
    }
    if (search) search.addEventListener('input', function () { q = search.value.trim().toLowerCase(); shown = PER; apply(); });
    more.addEventListener('click', function () { shown += PER; apply(); });
    apply();
  }


  // Enquiry form: inline validation, then sends to Formspree on the live site (success / error states).
  function wireForm() {
    var form = main.querySelector('[data-form]');
    if (!form) return;
    function err(name, show) {
      var el = form.querySelector('[data-error-for="' + name + '"]');
      if (el) el.classList.toggle('is-visible', show);
      var field = form.querySelector('[name="' + name + '"]');
      if (field && field.type !== 'checkbox') field.setAttribute('aria-invalid', show ? 'true' : 'false');
      return show;
    }
    function check() {
      var bad = false, first = null;
      var f = form.elements;
      var tests = {
        name: f.name.value.trim().length < 2,
        email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim()),
        phone: f.phone.value.replace(/[^0-9]/g, '').length < 7,
        services: !form.querySelector('[name="services"]:checked'),
        deadline: !f.deadline.value,
        budget: !f.budget.value,
        consent: !f.consent.checked
      };
      Object.keys(tests).forEach(function (k) {
        if (err(k, tests[k])) { bad = true; if (!first) first = form.querySelector('[name="' + k + '"]'); }
      });
      return first;
    }
    form.addEventListener('change', function (e) { if (form.dataset.tried) check(); });
    form.addEventListener('input', function (e) { if (form.dataset.tried) check(); });
    var btnLabel = form.querySelector('[type="submit"] .nc-btn__label');
    var btnText = btnLabel.textContent;
    var fail = form.querySelector('.nc-form__fail');
    function showSuccess() {
      form.querySelector('[data-success-name]').textContent = form.elements.name.value.trim();
      form.querySelector('[data-success-email]').textContent = form.elements.email.value.trim();
      form.querySelector('.nc-form__grid').hidden = true;
      form.querySelector('.nc-form__foot').hidden = true;
      fail.hidden = true;
      var ok = form.querySelector('.nc-form__success');
      ok.hidden = false;
      ok.setAttribute('tabindex', '-1');
      ok.focus();
      ok.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'generate_lead', form_name: form.dataset.formSource || 'form', page_path: location.pathname + location.hash });
    }
    function busy(on) {
      form.classList.toggle('is-sending', on);
      form.querySelector('[type="submit"]').disabled = on;
      btnLabel.textContent = on ? 'Küldés…' : btnText;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.classList.contains('is-sending')) return;
      form.dataset.tried = '1';
      var first = check();
      if (first) { first.focus(); return; }
      var f = form.elements;
      // Live site: the build replaces the token below with the Formspree endpoint.
      // Preview (token left in place): show the success state without sending.
      var endpoint = 'https://formspree.io/f/mnpvpwll';
      var name = f.name.value.trim(), source = form.dataset.formSource || 'Website';
      if (endpoint.indexOf('mailto:') === 0) {
        // Live fallback while no form service is set: open the visitor's email app, pre-filled.
        var lines = ['Name: ' + name, 'Email: ' + f.email.value.trim(), 'Phone: ' + f.phone.value.trim(),
          'Services: ' + [].map.call(form.querySelectorAll('[name="services"]:checked'), function (c) { return c.value; }).join(', '),
          'Website: ' + (f.website ? f.website.value.trim() : ''), 'Deadline: ' + f.deadline.value, 'Budget: ' + f.budget.value, '', f.message.value.trim()];
        location.href = endpoint + '?subject=' + encodeURIComponent(source + ' enquiry from ' + name) + '&body=' + encodeURIComponent(lines.join('\n'));
        return;
      }
      if (endpoint.indexOf('https://') !== 0) { showSuccess(); return; }
      var data = {
        name: name,
        email: f.email.value.trim(),
        phone: f.phone.value.trim(),
        services: [].map.call(form.querySelectorAll('[name="services"]:checked'), function (c) { return c.value; }).join(', '),
        deadline: f.deadline.value,
        budget: f.budget.value,
        website: f.website ? f.website.value.trim() : '',
        message: f.message.value.trim(),
        consent: 'Yes',
        form: source,
        page: location.href,
        _replyto: f.email.value.trim(),
        _subject: (source === 'Quote request' ? 'Quote request' : 'New enquiry') + ' from ' + name + ' (nucraft.studio, magyar oldal)',
        _gotcha: f._gotcha.value
      };
      busy(true);
      fail.hidden = true;
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); busy(false); showSuccess(); })
        .catch(function () { busy(false); fail.hidden = false; });
    });
    form.querySelector('[data-form-again]').addEventListener('click', function () {
      form.reset();
      delete form.dataset.tried;
      form.querySelector('.nc-form__success').hidden = true;
      form.querySelector('.nc-form__grid').hidden = false;
      form.querySelector('.nc-form__foot').hidden = false;
      var f0 = form.querySelector('input[name="name"]'); if (f0) f0.focus();
    });
  }

  function wireCopy() {
    var b = main.querySelector('[data-copy]');
    if (!b) return;
    b.addEventListener('click', function () {
      var done = function () { b.textContent = 'Link másolva'; setTimeout(function () { b.textContent = 'Link másolása'; }, 1800); };
      try { navigator.clipboard.writeText(location.href).then(done, done); } catch (err) { done(); }
    });
  }

  try { pendingQuery = new URLSearchParams(location.search).get('q') || ''; } catch (err) {}
  setNav(main.getAttribute('data-nav'));
  wireAll();
  if (window.ncInit) window.ncInit();
})();
