/* Root & Rise — editorial scene illustrations for the story sections.
   Each scene names its moving parts with ids so rr.js can animate them. */
(function () {
  const R = window.RR;
  const F = '#203D32', CR = '#F5F0E7', OAK = '#C9A57A', OAKD = '#A88358', STEEL = '#C4C7C1';

  /* small seeded random so scenes look the same every load */
  let s = 11; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;

  /* ---------- Rooted in nature: layered landscape at dawn ---------- */
  R.landscape = () => {
    const hill = (id, y, amp, c, trees, tc) => {
      let d = `M0 ${y}`;
      for (let x = 0; x <= 1600; x += 200) d += ` Q${x + 100} ${y - amp * (0.5 + rnd())} ${x + 200} ${y + (rnd() - .5) * amp * .6}`;
      d += ' V1400 H0z';
      let t = '';
      for (let i = 0; i < trees; i++) {
        const x = 40 + i * (1520 / trees) + rnd() * 20, yy = y + 20 + rnd() * 30, r = 10 + rnd() * 8;
        t += `<g><rect x="${x - 1.5}" y="${yy}" width="3" height="${r * 1.2}" fill="${tc}" opacity=".7"/><circle cx="${x}" cy="${yy}" r="${r}" fill="${tc}"/><circle cx="${x - r * .3}" cy="${yy - r * .3}" r="${r * .45}" fill="#fff" opacity=".08"/></g>`;
      }
      return `<g id="${id}"><path d="${d}" fill="${c}"/>${t}</g>`;
    };
    s = 11;
    return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
      <defs><linearGradient id="lsky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F3E3C3"/><stop offset=".55" stop-color="#F7EBD3"/><stop offset="1" stop-color="#EDE2CC"/></linearGradient>
      <radialGradient id="lsunG"><stop offset="0" stop-color="#FFF4D6"/><stop offset=".4" stop-color="#F6D78F" stop-opacity=".9"/><stop offset="1" stop-color="#F6D78F" stop-opacity="0"/></radialGradient>
      <linearGradient id="lmist" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F7EEDC" stop-opacity="0"/><stop offset=".5" stop-color="#F7EEDC" stop-opacity=".75"/><stop offset="1" stop-color="#F7EEDC" stop-opacity="0"/></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#lsky)"/>
      <g id="lsun"><circle cx="1080" cy="430" r="300" fill="url(#lsunG)"/><circle cx="1080" cy="430" r="62" fill="#FBE6B0"/></g>
      ${hill('h1', 470, 60, '#C9CDB4', 0, '#B3BA9C')}
      <rect id="mist1" y="430" width="1600" height="120" fill="url(#lmist)"/>
      ${hill('h2', 540, 70, '#AEB89C', 26, '#97A584')}
      ${hill('h3', 620, 80, '#8C9E7E', 20, '#73886A')}
      <rect id="mist2" y="590" width="1600" height="110" fill="url(#lmist)" opacity=".7"/>
      ${hill('h4', 720, 70, '#5E7A5E', 14, '#4A684F')}
      ${hill('h5', 820, 50, '#2E4B3B', 9, '#243D30')}
    </svg>`;
  };

  /* ---------- Freshly pressed: four process illustrations ---------- */
  const board = `<rect x="70" y="218" width="260" height="22" rx="6" fill="${OAK}"/><rect x="70" y="232" width="260" height="8" rx="4" fill="${OAKD}"/><circle cx="312" cy="229" r="4" fill="${OAKD}"/>`;
  const half = (flip) => `<g><path d="M0 0 A44 44 0 0 ${flip ? 0 : 1} 0 88" fill="#EE8624"/><path d="M0 6 A38 38 0 0 ${flip ? 0 : 1} 0 82" fill="#FCE6B8"/>${[0, 1, 2, 3, 4].map(i => { const a = (i + .5) / 5 * Math.PI, sx = flip ? -1 : 1; return `<path d="M0 44 L${(Math.sin(a) * 34 * sx).toFixed(1)} ${(44 - Math.cos(a) * 34).toFixed(1)}" stroke="#F4932A" stroke-width="9" stroke-linecap="round"/>`; }).join('')}</g>`;
  R.stepArt = {
    cut: () => `<svg viewBox="0 0 400 300" role="img" aria-label="Knife cutting an orange on a wooden board">${board}
      <g id="cutL" transform="translate(200 130)"><g transform="translate(0 0)">${half(true)}</g></g>
      <g id="cutR" transform="translate(200 130)">${half(false)}</g>
      <g id="cutWhole"><circle cx="200" cy="174" r="44" fill="#F08A26"/><circle cx="186" cy="160" r="14" fill="#fff" opacity=".22"/><path d="M198 130 c4 -8 14 -10 20 -6 c-6 6 -14 8 -20 6z" fill="#557A2E"/></g>
      <g id="cutDrops" opacity="0">${[[150, 200], [252, 196], [140, 214], [262, 212]].map(([x, y]) => `<path d="M${x} ${y - 8} c4 6 6 9 6 12 a6 6 0 0 1 -12 0 c0 -3 2 -6 6 -12z" fill="#F7A23A"/>`).join('')}</g>
      <g id="knife" transform="translate(0 -150)"><rect x="196" y="20" width="8" height="70" rx="3" fill="${F}"/><path d="M194 90 h12 v118 l-6 10 l-6 -10z" fill="#E3E6E2" stroke="#9EA39D" stroke-width="1"/><path d="M200 92 v120" stroke="#fff" stroke-opacity=".6"/></g>
    </svg>`,
    press: () => `<svg viewBox="0 0 400 300" role="img" aria-label="Cold press squeezing fruit, juice running into a jug">
      <rect x="90" y="30" width="14" height="190" rx="4" fill="${F}"/><rect x="296" y="30" width="14" height="190" rx="4" fill="${F}"/><rect x="84" y="22" width="232" height="18" rx="6" fill="${F}"/>
      <g id="plate"><rect x="194" y="40" width="12" height="40" fill="${STEEL}"/><rect x="120" y="78" width="160" height="16" rx="4" fill="${STEEL}"/><rect x="120" y="90" width="160" height="4" fill="#9EA39D"/></g>
      <g id="pile">${Array.from({ length: 9 }, (_, i) => { const x = 140 + (i % 5) * 30 + (i > 4 ? 15 : 0), y = i > 4 ? 150 : 176; return `<circle cx="${x}" cy="${y}" r="16" fill="${['#F08A26', '#9DBA4A', '#C8304F', '#F4B63A'][i % 4]}"/><circle cx="${x - 5}" cy="${y - 5}" r="5" fill="#fff" opacity=".22"/>`; }).join('')}</g>
      <path d="M116 196 h168 l-10 22 h-148z" fill="#E7E1D4" stroke="${F}" stroke-width="2"/>
      <rect x="196" y="218" width="8" height="10" fill="${STEEL}"/>
      <rect id="stream" x="198" y="228" width="4" height="34" fill="#F2A23A" transform-origin="200 228"/>
      <g><path d="M160 262 h80 l-6 34 h-68z" fill="#fff" fill-opacity=".35" stroke="${F}" stroke-width="2"/><clipPath id="jugC"><path d="M161 263 h78 l-6 32 h-66z"/></clipPath><rect id="jugFill" x="160" y="262" width="80" height="34" fill="#F2A23A" clip-path="url(#jugC)" transform-origin="200 296"/></g>
    </svg>`,
    pour: () => `<svg viewBox="0 0 400 300" role="img" aria-label="Juice poured from a jug into a glass bottle">
      <rect x="60" y="270" width="280" height="10" rx="4" fill="${OAK}"/>
      <g id="jug" transform-origin="150 120"><path d="M90 70 h90 l10 -10 v14 l-6 6 v80 a10 10 0 0 1 -10 10 h-74 a10 10 0 0 1 -10 -10z" fill="#fff" fill-opacity=".35" stroke="${F}" stroke-width="2"/><clipPath id="pjC"><path d="M92 80 h86 v80 a8 8 0 0 1 -8 8 h-70 a8 8 0 0 1 -8 -8z"/></clipPath><rect id="jugLevel" x="90" y="90" width="92" height="80" fill="#C8304F" clip-path="url(#pjC)"/></g>
      <path id="pstream" d="M232 96 C246 120 252 150 254 170" stroke="#C8304F" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="120" stroke-dashoffset="120"/>
      <g transform="translate(224 150) scale(.36)"><clipPath id="pbC"><path d="${R.BODY}"/></clipPath><path d="${R.BODY}" fill="#fff" fill-opacity=".3"/><rect id="bfill" x="0" y="60" width="120" height="280" fill="#B8294F" clip-path="url(#pbC)" transform="translate(0 260)"/><path d="${R.BODY}" fill="none" stroke="${F}" stroke-width="5"/></g>
    </svg>`,
    seal: () => `<svg viewBox="0 0 400 300" role="img" aria-label="Bottle sealed with a black cap and dated label">
      <rect x="60" y="270" width="280" height="10" rx="4" fill="${OAK}"/>
      ${[110, 290].map(x => `<g transform="translate(${x - 22} 150) scale(.36)" opacity=".5"><path d="${R.BODY}" fill="#9DBA4A"/><rect x="38.5" y="12" width="43" height="24" rx="3" fill="#1d2622"/></g>`).join('')}
      <g transform="translate(178 118) scale(.46)"><path d="${R.BODY}" fill="#F4B63A"/><path d="${R.BODY}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>
        <g id="label" transform-origin="60 210"><path d="M20 152h80v118H20z" fill="#F7F1E6"/><rect x="20" y="152" width="80" height="4" fill="#E9A23B"/><g transform="translate(60 182)" fill="none" stroke="${F}" stroke-width="1.6"><path d="M-9 0a9 9 0 0 1 18 0M-14 0h28M0 0v8"/></g></g>
        <g id="stamp" opacity="0"><rect x="36" y="232" width="48" height="20" fill="none" stroke="#C77B59" stroke-width="2"/><text x="60" y="246" text-anchor="middle" font-family="Hanken Grotesk,Arial" font-size="10" fill="#C77B59">PRESSED</text></g>
        <g id="cap" transform="translate(0 -120)"><rect x="38.5" y="12" width="43" height="24" rx="3" fill="#1d2622"/>${[16, 20, 24, 28].map(y => `<rect x="38.5" y="${y}" width="43" height="1" fill="#fff" opacity=".15"/>`).join('')}</g>
      </g>
    </svg>`
  };

  /* ---------- More than a juice: sunlit interior ---------- */
  R.interior = () => {
    s = 5;
    const leaves = Array.from({ length: 46 }, () => { const a = rnd() * Math.PI * 2, r = 30 + rnd() * 110, x = 1330 + Math.cos(a) * r * 1.1, y = 330 + Math.sin(a) * r * .8; return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${14 + rnd() * 6}" ry="${5 + rnd() * 2}" fill="${rnd() > .5 ? '#6F8A5E' : '#8FA37A'}" transform="rotate(${(rnd() * 180).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`; }).join('');
    return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="iw" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#F3E6D0"/><stop offset="1" stop-color="#E2CDAE"/></linearGradient>
      <linearGradient id="ilight" x1="0" x2="1"><stop offset="0" stop-color="#FFF3D2" stop-opacity=".85"/><stop offset="1" stop-color="#FFE7B0" stop-opacity=".5"/></linearGradient>
      <linearGradient id="ioak" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#D2AE80"/><stop offset="1" stop-color="#A9825A"/></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#iw)"/>
      <g id="sunpatch"><path d="M760 100 L1200 100 L1400 600 L960 600z" fill="url(#ilight)"/><path d="M970 100 L990 100 L1190 600 L1170 600z" fill="#E2CDAE" opacity=".8"/><path d="M860 340 L1300 340 L1312 372 L872 372z" fill="#E2CDAE" opacity=".8"/></g>
      <rect y="640" width="1600" height="260" fill="#CDB28F"/>
      <rect x="620" y="600" width="780" height="26" rx="6" fill="url(#ioak)"/><rect x="660" y="626" width="22" height="200" fill="#A9825A"/><rect x="1340" y="626" width="22" height="200" fill="#A9825A"/>
      <g id="iBottles"><g transform="translate(1000 430) scale(.52)">${R.bottle(R.juices[1]).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><g transform="translate(1080 448) scale(.47)">${R.bottle(R.juices[0]).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></g>
      <g><path d="M1200 520 h70 l-6 80 h-58z" fill="#fff" fill-opacity=".35" stroke="#B9A68B"/><rect x="1206" y="548" width="58" height="50" fill="#C8304F" opacity=".85"/></g>
      <g><path d="M820 540 c0 -40 70 -40 70 0 v50 c0 10 -70 10 -70 0z" fill="#EDE6DA"/><path d="M890 552 c24 0 24 30 0 30" stroke="#EDE6DA" stroke-width="8" fill="none"/></g>
      <g id="plant" transform="translate(70 0)"><path d="M1290 640 h90 l-12 120 h-66z" fill="#B76E4E"/><path d="M1335 640 C1330 560 1340 480 1330 400" stroke="#6D5A40" stroke-width="7" fill="none"/><g id="leaves">${leaves}</g></g>
      <rect y="0" width="1600" height="900" fill="#3a2a1a" opacity=".04"/>
    </svg>`;
  };

  R.moment = k => ({
    m1: `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#F3DFB4"/><circle class="m-sun" cx="100" cy="112" r="34" fill="#F2B04A"/><rect x="0" y="118" width="200" height="82" fill="#EDE2CC"/><g transform="translate(78 70) scale(.36)">${R.bottle(R.juices[0]).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`,
    m2: `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#C9D3BC"/><g class="m-l" transform="translate(52 52) scale(.34) rotate(-8 60 170)">${R.bottle(R.juices[1]).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><g class="m-r" transform="translate(106 52) scale(.34) rotate(8 60 170)">${R.bottle(R.juices[2]).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`,
    m3: `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#F6D2BC"/><g class="m-bag"><path d="M58 86 h84 l6 92 h-96z" fill="#D9BC92"/><path d="M58 86 h84 l-4 12 h-76z" fill="#C7A87C"/><g transform="translate(80 40) scale(.3)">${R.bottle(R.juices[3]).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><path d="M58 98 h84 l5 80 h-94z" fill="#D9BC92"/><g transform="translate(100 140)" fill="none" stroke="${F}" stroke-width="2"><path d="M-9 0a9 9 0 0 1 18 0M-15 0h30M0 0v8"/></g></g></svg>`
  })[k];

  /* ---------- Visit: the bar facade ---------- */
  R.facade = () => `<svg viewBox="0 0 800 900" preserveAspectRatio="xMidYMax slice">
    <defs><linearGradient id="fw" x1="0" x2="1"><stop offset="0" stop-color="#F2E5CF"/><stop offset="1" stop-color="#E4D0B2"/></linearGradient>
    <linearGradient id="fglow" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FCE7BC"/><stop offset="1" stop-color="#E7B979"/></linearGradient></defs>
    <rect width="800" height="900" fill="url(#fw)"/>
    <path d="M0 0 L800 0 L800 300 L0 620z" fill="#7a5a3a" opacity=".07"/>
    <g id="sign" transform="translate(400 120)"><g transform="translate(0 -14)">${R.mark(F, 70, 2).replace('<svg', '<svg x="-35" y="-36"')}</g><text y="44" text-anchor="middle" font-family="Cormorant,Georgia,serif" font-size="40" letter-spacing="10" fill="${F}">ROOT &amp; RISE</text></g>
    <path id="awning" d="M110 230 h580 l30 60 h-640z" fill="${F}"/>${Array.from({ length: 10 }, (_, i) => `<path d="M${80 + i * 64} 290 q32 22 64 0" fill="${F}"/>`).join('')}
    <path d="M140 330 h520 v380 h-520z" fill="url(#fglow)"/>
    <g id="inside">${[200, 260, 320, 380, 440].map((x, i) => `<g transform="translate(${x} 520) scale(.26)"><path d="${R.BODY}" fill="${R.juices[i % 4].liq[0]}"/><rect x="38.5" y="12" width="43" height="24" rx="3" fill="#1d2622"/></g>`).join('')}<rect x="170" y="610" width="460" height="14" fill="#A9825A"/></g>
    <path d="M140 330 h520 v380 h-520z" fill="none" stroke="#3a3326" stroke-width="10"/><path d="M400 330 v380 M140 470 h520" stroke="#3a3326" stroke-width="6"/>
    <rect x="80" y="760" width="640" height="18" fill="#B08D63"/><rect x="100" y="778" width="12" height="60" fill="#8E6E4A"/><rect x="688" y="778" width="12" height="60" fill="#8E6E4A"/>
    <g id="olive"><path d="M690 900 h70 l-8 -90 h-54z" fill="#B76E4E"/><path d="M724 810 C720 760 730 700 720 640" stroke="#6D5A40" stroke-width="6" fill="none"/>${Array.from({ length: 30 }, (_, i) => { const a = i * 2.4, r = 20 + (i % 6) * 12, x = 722 + Math.cos(a) * r, y = 620 + Math.sin(a) * r * .7; return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="12" ry="4" fill="${i % 2 ? '#7E8F6A' : '#99A884'}" transform="rotate(${(a * 40 % 180).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`; }).join('')}</g>
    <rect y="860" width="800" height="40" fill="#CDB89A"/>
  </svg>`;
})();
