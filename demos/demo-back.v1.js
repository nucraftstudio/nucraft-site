/* nucraft demos: floating "back to all demos" button.
   Self-contained (Shadow DOM) so demo styles can't clash with it.
   Include on any demo page: <script src="/demos/demo-back.v1.js" defer></script>
   Bump the file name (v2, v3...) when changing it so browsers never serve a stale copy. */
(function () {
  if (window.__ncDemoBack || window.self !== window.top) return;
  window.__ncDemoBack = 1;

  // Remember whether the visitor came from the Hungarian demos page.
  var KEY = 'nc_demo_lang', lang = 'en';
  try {
    var ref = document.referrer ? new URL(document.referrer) : null;
    if (ref && ref.host === location.host) {
      if (/^\/hu\//.test(ref.pathname)) sessionStorage.setItem(KEY, 'hu');
      else if (!/^\/demos\/[^/]+\//.test(ref.pathname)) sessionStorage.setItem(KEY, 'en');
    }
    lang = sessionStorage.getItem(KEY) || (/^hu\b/i.test(navigator.language || '') ? 'hu' : 'en');
  } catch (e) {}

  var hu = lang === 'hu';
  var href = hu ? '/hu/demos/' : '/demos/';
  var label = hu ? 'Összes demó' : 'All demos';
  var aria = hu ? 'Vissza a nucraft demókhoz' : 'Back to nucraft demos';

  function mount() {
    var host = document.createElement('div');
    host.id = 'nc-demo-back';
    host.setAttribute('data-nosnippet', '');
    var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    root.innerHTML =
      '<style>' +
      ':host{all:initial}' +
      'a{position:fixed;left:max(16px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom));z-index:89;' +
      'display:inline-flex;align-items:center;gap:10px;height:44px;padding:0 18px 0 6px;border-radius:999px;' +
      'background:#161616;color:#F8F7F4;text-decoration:none;cursor:pointer;' +
      'font:500 14px/1 "Plus Jakarta Sans",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:.01em;' +
      'box-shadow:0 6px 24px rgba(0,0,0,.28),0 0 0 1px rgba(248,247,244,.14);' +
      'opacity:0;transform:translateY(12px);transition:opacity .5s ease,transform .5s cubic-bezier(.2,.8,.2,1),background .25s ease;' +
      '-webkit-tap-highlight-color:transparent}' +
      'a.on{opacity:1;transform:none}' +
      'a:hover{background:#000}' +
      'a:focus-visible{outline:2px solid #F8F7F4;outline-offset:3px}' +
      '.m{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#F8F7F4;color:#161616;' +
      'font:700 15px/1 "Syne","Plus Jakarta Sans",ui-sans-serif,system-ui,sans-serif;transition:transform .3s cubic-bezier(.2,.8,.2,1)}' +
      'a:hover .m{transform:translateX(-2px)}' +
      'svg{width:14px;height:14px}' +
      '.t b{font-weight:600}' +
      '@media (max-width:560px){a{height:40px;padding:0 14px 0 4px;gap:8px;font-size:13px}.m{width:32px;height:32px}}' +
      '@media (prefers-reduced-motion:reduce){a,.m{transition:none}}' +
      '@media print{a{display:none}}' +
      '</style>' +
      '<a href="' + href + '" aria-label="' + aria + '" title="' + aria + '">' +
      '<span class="m" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3 5 8l5 5"/></svg></span>' +
      '<span class="t">' + label + ' · <b>nucraft</b></span>' +
      '</a>';
    document.body.appendChild(host);
    var a = root.querySelector('a');
    // Stop demo scripts (page curtains, custom cursors) from hijacking the click.
    a.addEventListener('click', function (e) { e.stopPropagation(); });
    // Appear after the demo's intro loader has had its moment.
    setTimeout(function () { a.classList.add('on'); }, 1800);
  }

  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount);
})();
