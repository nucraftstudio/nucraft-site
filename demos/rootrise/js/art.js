/* Root & Rise — art library.
   Every illustration on the site is drawn here as SVG, in one consistent style:
   soft gradients, a single light from the upper left, real proportions.
   When photography and video arrive, these stay as the fallback layer. */
(function () {
  const R = (window.RR = window.RR || {});

  /* ---------- juice data (the same shape the WordPress widget outputs) ---------- */
  const D = window.RR_DATA || {};
  R.juices = (D.juices && D.juices.length) ? D.juices : [
    {
      id: 'sunrise', no: '01', name: 'Sunrise', headline: 'Wake up naturally.',
      text: 'A vibrant blend of organic fruits and vegetables, freshly pressed to bring a little sunshine into your day.',
      ingredients: ['Orange', 'Carrot', 'Mango', 'Fresh ginger'],
      notes: 'Bright, sweet, a soft warmth of ginger at the end.',
      price: '6.50', top: '#F8E2B4', bot: '#EDB15E', wall: '#F3D7A4', ink: '#3A1F0C', soft: '#7A4A22',
      liq: ['#F9B445', '#E0702A'], band: '#E08A35', acc: '#C77B59'
    },
    {
      id: 'green-ritual', no: '02', name: 'Green Ritual', headline: 'Back to your roots.',
      text: 'A fresh, naturally vibrant combination of garden-inspired ingredients.',
      ingredients: ['Green apple', 'Cucumber', 'Spinach', 'Lime', 'Fresh mint'],
      notes: 'Crisp and green, with lime brightness and a cool mint finish.',
      price: '6.90', top: '#46664F', bot: '#1C3529', wall: '#355442', ink: '#F2F4E8', soft: '#C9D3BC',
      liq: ['#BFD068', '#6F9236'], band: '#8DAA45', acc: '#C9D86B'
    },
    {
      id: 'berry-earth', no: '03', name: 'Berry Earth', headline: 'Goodness in every drop.',
      text: 'An expressive blend of organic berries, full of natural flavour and colour.',
      ingredients: ['Strawberry', 'Raspberry', 'Blueberry', 'Pomegranate'],
      notes: 'Deep and juicy, a little tart, with a long berry finish.',
      price: '7.20', top: '#6B2C42', bot: '#25101B', wall: '#4A1E2E', ink: '#F9EAF0', soft: '#E2B5C4',
      liq: ['#B8294F', '#5A1530'], band: '#B03A5E', acc: '#E0708F'
    },
    {
      id: 'tropical-soul', no: '04', name: 'Tropical Soul', headline: 'Follow the sun.',
      text: 'A naturally bright tropical blend made with carefully selected organic ingredients.',
      ingredients: ['Pineapple', 'Mango', 'Passion fruit', 'Fresh ginger'],
      notes: 'Sunny and round, passion fruit tang, a gentle ginger lift.',
      price: '6.90', top: '#FCE6BD', bot: '#F2A483', wall: '#F8D3B0', ink: '#4A2215', soft: '#8A4A30',
      liq: ['#FAC64A', '#EE8A44'], band: '#E9A23B', acc: '#E9765A'
    }
  ];
  R.juices.forEach(j => { j.style = j.style || j.id; });

  /* ---------- logo ---------- */
  R.mark = (c, w = 64, sw = 2.2) =>
    `<svg viewBox="-30 -20 60 46" width="${w}" height="${w * 46 / 60}" aria-hidden="true" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"><path class="mk-sun" d="M-14 4a14 14 0 0 1 28 0"/><path class="mk-line" d="M-26 4h52"/><path class="mk-root" d="M0 4v18M0 10l-9 11M0 10l9 11"/><path class="mk-ray" d="M0-14v-3M-11-9l-2-2M11-9l2-2" stroke-width="${sw * .75}"/></svg>`;

  /* ---------- the bottle ----------
     Square-shouldered 330 ml bottle. Liquid layers (one per juice) rise from
     the base inside the glass, so the juice swap can be scrubbed both ways. */
  const BODY = 'M42 34h36v10c0 6 22 6 22 22v242c0 8-6 14-14 14H34c-8 0-14-6-14-14V66c0-16 22-16 22-22z';
  R.BODY = BODY;
  let uid = 0;
  R.bottle = (juices, opt = {}) => {
    const u = 'b' + (++uid);
    const list = Array.isArray(juices) ? juices : [juices];
    const liquids = list.map((j, i) => `
      <linearGradient id="${u}l${i}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${j.liq[0]}"/><stop offset="1" stop-color="${j.liq[1]}"/></linearGradient>`).join('');
    const layers = list.map((j, i) => `
      <g class="liq" data-i="${i}" ${i ? 'transform="translate(0 290)"' : ''}>
        <path d="M0 54 q15 -6 30 0 t30 0 t30 0 t30 0 V340 H0z" fill="url(#${u}l${i})"/>
        <path class="wave" d="M0 54 q15 -6 30 0 t30 0 t30 0 t30 0" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/>
      </g>`).join('');
    const labels = list.map((j, i) => `
      <g class="lbl" data-i="${i}" ${i ? 'opacity="0"' : ''}>
        <rect x="20" y="152" width="80" height="3.6" fill="${j.band}"/>
        <text x="60" y="219" text-anchor="middle" font-family="Cormorant,Georgia,serif" font-size="${j.name.length > 10 ? 9.4 : 12.5}" font-weight="600" letter-spacing="1" fill="#203D32">${j.name.toUpperCase()}</text>
        <text x="60" y="231" text-anchor="middle" font-family="Cormorant,Georgia,serif" font-style="italic" font-size="5.6" fill="#5E625A">No. ${j.no} · cold-pressed</text>
      </g>`).join('');
    return `<svg class="bottle-svg" viewBox="0 0 120 340" role="img" aria-label="${opt.label || 'Root & Rise bottle'}">
      <defs>${liquids}
        <clipPath id="${u}c"><path d="${BODY}"/></clipPath>
        <linearGradient id="${u}g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".05"/><stop offset=".14" stop-color="#fff" stop-opacity=".6"/><stop offset=".26" stop-color="#fff" stop-opacity=".06"/><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset=".92" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>
        <linearGradient id="${u}k" x1="0" x2="1"><stop offset="0" stop-color="#151b17"/><stop offset=".3" stop-color="#3b4741"/><stop offset=".55" stop-color="#202925"/><stop offset="1" stop-color="#0e1310"/></linearGradient>
        <linearGradient id="${u}p" x1="0" x2="1"><stop offset="0" stop-color="#E3D9C6"/><stop offset=".28" stop-color="#FBF7EF"/><stop offset=".78" stop-color="#F2EADB"/><stop offset="1" stop-color="#D3C7B2"/></linearGradient>
      </defs>
      <ellipse class="b-shadow" cx="60" cy="333" rx="54" ry="5" fill="#000" opacity=".2"/>
      <path d="${BODY}" fill="#fff" fill-opacity=".14"/>
      <g clip-path="url(#${u}c)">${layers}</g>
      <path d="${BODY}" fill="url(#${u}g)"/>
      <path d="${BODY}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.1"/>
      <rect x="38.5" y="12" width="43" height="24" rx="3.2" fill="url(#${u}k)"/>
      ${[16, 19.5, 23, 26.5, 30].map(y => `<rect x="38.5" y="${y}" width="43" height=".7" fill="#fff" opacity=".1"/>`).join('')}
      <path d="M20 152h80v118c-6 3-10-2-16 1s-10-2-16 1-10-2-16 1-10-2-16 1-10-1-16 1z" fill="url(#${u}p)"/>
      <g transform="translate(60 177)" fill="none" stroke="#203D32" stroke-width="1.2" stroke-linecap="round"><path d="M-8 0a8 8 0 0 1 16 0"/><path d="M-13 0h26"/><path d="M0 0v8M0 3.5l-4.5 5M0 3.5l4.5 5"/></g>
      <text x="60" y="200" text-anchor="middle" font-family="Cormorant,Georgia,serif" font-size="5.8" letter-spacing="1.7" fill="#203D32">ROOT &amp; RISE</text>
      ${labels}
      <text x="60" y="252" text-anchor="middle" font-family="Hanken Grotesk,Arial,sans-serif" font-size="4.2" letter-spacing=".8" fill="#5E625A">ORGANIC · 330 ML</text>
      <g class="beads" fill="#fff">${[[28, 110, 1.6], [90, 102, 1.2], [33, 292, 1.5], [93, 288, 2], [80, 125, 1], [26, 134, 1.1], [86, 140, .9], [30, 76, 1]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" opacity=".6"/>`).join('')}</g>
    </svg>`;
  };

  /* ---------- ingredients ---------- */
  const g = (id, a, b, cx = '35%', cy = '30%') => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="75%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  const slice = (id, rind, pith, flesh, hi, n = 10) => {
    let seg = '';
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2 + 0.05, a1 = ((i + 1) / n) * Math.PI * 2 - 0.05;
      const p = (a, r) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
      seg += `<path d="M${p(a0, 5)} L${p(a0, 36)} A36 36 0 0 1 ${p(a1, 36)} L${p(a1, 5)}z" fill="url(#${id}f)"/>`;
    }
    return `<defs>${g(id + 'f', hi, flesh, '50%', '50%')}</defs><circle r="46" fill="${rind}"/><circle r="41" fill="${pith}"/>${seg}<circle r="3" fill="${pith}"/><ellipse cx="-14" cy="-18" rx="14" ry="6" fill="#fff" opacity=".25" transform="rotate(-35)"/>`;
  };
  const leaf = (c1, c2, id) => `<defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><path d="M-40 18 C-20 -30 25 -40 44 -30 C38 -8 10 34 -40 18z" fill="url(#${id})"/><path d="M-36 15 C-5 0 20 -18 40 -28" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" fill="none"/>${[-20, -5, 10, 24].map(x => `<path d="M${x} ${-x * .45 + 4} l${8} ${12}" stroke="#fff" stroke-opacity=".22" stroke-width="1" fill="none"/>`).join('')}`;
  R.ing = {
    orange: id => `<defs>${g(id, '#FFC266', '#E2681C')}</defs><circle r="46" fill="url(#${id})"/>${Array.from({ length: 26 }, (_, i) => `<circle cx="${(Math.cos(i * 2.4) * (i % 7) * 6).toFixed(1)}" cy="${(Math.sin(i * 2.4) * (i % 7) * 6).toFixed(1)}" r="1" fill="#B94E0E" opacity=".25"/>`).join('')}<path d="M-2 -44 c6 -8 18 -10 24 -4 c-8 6 -16 7 -24 4z" fill="#557A2E"/><ellipse cx="-16" cy="-18" rx="13" ry="7" fill="#fff" opacity=".3" transform="rotate(-35 -16 -18)"/>`,
    orangeSlice: id => slice(id, '#EE8624', '#FCE6B8', '#F4932A', '#FFC56B'),
    limeSlice: id => slice(id, '#4F7F25', '#EAF2C6', '#A8C84A', '#D9EC8B'),
    grapefruit: id => slice(id, '#F08C4A', '#FCE2C8', '#F07A5A', '#FFB39A'),
    carrot: id => `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#F59A3A"/><stop offset=".5" stop-color="#E87420"/><stop offset="1" stop-color="#C85A14"/></linearGradient></defs><path d="M-9 -30 C-10 0 -4 30 0 48 C4 30 10 0 9 -30z" fill="url(#${id})"/>${[-18, -6, 6, 18, 30].map(y => `<path d="M-7 ${y} h5" stroke="#9E4510" stroke-opacity=".45" stroke-width="1.2"/>`).join('')}<path d="M-4 -30 C-14 -46 -18 -52 -22 -56 M0 -30 C0 -46 2 -54 0 -60 M4 -30 C12 -44 18 -50 24 -54" stroke="#5D8A2E" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    mango: id => `<defs>${g(id, '#FFD36A', '#F08A2C')}</defs><path d="M-38 6 C-40 -30 0 -46 30 -30 C50 -16 44 24 18 38 C-6 50 -36 36 -38 6z" fill="url(#${id})"/>${[-20, -6, 8, 22].map(x => `<path d="M${x} -36 L${x + 4} 40" stroke="#C4661E" stroke-opacity=".35" stroke-width="1.4"/>`).join('')}${[-18, -4, 10, 24].map(y => `<path d="M-36 ${y} L40 ${y - 6}" stroke="#C4661E" stroke-opacity=".35" stroke-width="1.4"/>`).join('')}<ellipse cx="-12" cy="-20" rx="14" ry="6" fill="#fff" opacity=".28" transform="rotate(-25 -12 -20)"/>`,
    ginger: id => `<defs>${g(id, '#F1DDB4', '#C9A36A')}</defs><path d="M-40 10 C-42 -6 -28 -10 -20 -6 C-18 -22 -4 -26 2 -14 C8 -30 26 -26 24 -10 C38 -12 44 4 34 14 C30 26 10 22 4 18 C-6 28 -26 28 -28 18 C-36 22 -40 18 -40 10z" fill="url(#${id})"/>${[-20, 0, 18].map(x => `<path d="M${x} -4 q4 4 0 10" stroke="#9A7646" stroke-opacity=".45" fill="none" stroke-width="1.2"/>`).join('')}`,
    apple: id => `<defs>${g(id, '#D3E27A', '#6E9A2C')}</defs><path d="M0 -30 C18 -46 46 -34 44 0 C42 30 22 46 6 42 C2 40 -2 40 -6 42 C-22 46 -42 30 -44 0 C-46 -34 -18 -46 0 -30z" fill="url(#${id})"/><path d="M0 -30 C0 -40 3 -46 6 -50" stroke="#5B4026" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M6 -42 C16 -54 30 -50 32 -46 C22 -38 12 -38 6 -42z" fill="#4F7D2A"/><ellipse cx="-20" cy="-12" rx="10" ry="16" fill="#fff" opacity=".22" transform="rotate(20 -20 -12)"/>`,
    appleWedge: id => `<defs>${g(id, '#FFFBE6', '#EDE3B6', '50%', '60%')}</defs><path d="M-44 10 A46 46 0 0 1 44 10 L0 -2z" fill="#8DB43E" transform="translate(0 -10)"/><path d="M-40 4 A42 42 0 0 1 40 4 L0 -6z" fill="url(#${id})" transform="translate(0 -6)"/><ellipse cx="-6" cy="-16" rx="3" ry="6" fill="#5A3A20" transform="rotate(-20 -6 -16)"/><ellipse cx="8" cy="-16" rx="3" ry="6" fill="#5A3A20" transform="rotate(20 8 -16)"/>`,
    cucumber: id => `<defs>${g(id, '#F2F7D8', '#C9DA92', '50%', '50%')}</defs><circle r="44" fill="#3F6B2A"/><circle r="39" fill="url(#${id})"/>${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<ellipse cx="${(Math.cos(a) * 16).toFixed(1)}" cy="${(Math.sin(a) * 16).toFixed(1)}" rx="3.2" ry="1.8" fill="#F8FBEA" stroke="#B5C97A" stroke-width=".8" transform="rotate(${(a * 57.3).toFixed(0)} ${(Math.cos(a) * 16).toFixed(1)} ${(Math.sin(a) * 16).toFixed(1)})"/>`; }).join('')}`,
    mint: id => leaf('#8CC05A', '#3F7A2E', id),
    spinach: id => leaf('#4E8A3A', '#1F4D22', id),
    strawberry: id => `<defs>${g(id, '#FF6B6B', '#B81E35')}</defs><path d="M0 46 C-30 30 -44 4 -40 -14 C-36 -32 -14 -34 0 -28 C14 -34 36 -32 40 -14 C44 4 30 30 0 46z" fill="url(#${id})"/>${Array.from({ length: 22 }, (_, i) => { const x = ((i * 37) % 60) - 30, y = ((i * 23) % 60) - 20; return Math.abs(x) < 34 - (y + 20) * .25 ? `<ellipse cx="${x}" cy="${y}" rx="1.4" ry="2.2" fill="#FFE38A" opacity=".85"/>` : ''; }).join('')}<path d="M0 -28 L-22 -40 L-10 -30 L-26 -26 L-6 -24 L0 -14 L6 -24 L26 -26 L10 -30 L22 -40z" fill="#4E8A2E"/>`,
    raspberry: id => `<defs>${g(id, '#F2667E', '#A3163A')}</defs>${[[-14, -18], [0, -22], [14, -18], [-20, -4], [-6, -6], [8, -6], [20, -4], [-14, 10], [0, 8], [14, 10], [-6, 22], [8, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="url(#${id})"/><circle cx="${x - 3}" cy="${y - 3}" r="2.4" fill="#fff" opacity=".35"/>`).join('')}`,
    blueberry: id => `<defs>${g(id, '#7C86C8', '#262A5C')}</defs><circle r="40" fill="url(#${id})"/><circle r="40" fill="#C7CBE8" opacity=".18"/><path d="M0 -30 l4 8 l9 -2 l-6 7 l6 7 l-9 -2 l-4 8 l-4 -8 l-9 2 l6 -7 l-6 -7 l9 2z" fill="#1B1D3E" transform="translate(0 6)"/>`,
    pomegranate: id => `<defs>${g(id, '#E0485C', '#7A0E22')}</defs><circle r="46" fill="#9E1F2E"/><circle r="40" fill="#F4D7C2"/>${Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, r = 6 + (i % 6) * 5.4; return `<ellipse cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" rx="5" ry="6.5" fill="url(#${id})" transform="rotate(${(a * 57.3 % 360).toFixed(0)} ${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)})"/>`; }).join('')}`,
    seed: id => `<defs>${g(id, '#FF7A8C', '#9A1028')}</defs><ellipse rx="22" ry="30" fill="url(#${id})"/><ellipse cx="-7" cy="-10" rx="6" ry="9" fill="#fff" opacity=".4"/>`,
    pineapple: id => `<defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FFE48A"/><stop offset="1" stop-color="#F2B437"/></linearGradient></defs><path d="M-44 30 L0 -44 L44 30 Q0 44 -44 30z" fill="url(#${id})"/><path d="M-44 30 Q0 44 44 30 L40 38 Q0 52 -40 38z" fill="#C98A1C"/>${[-24, -12, 0, 12, 24].map(x => `<path d="M${x * .2} -30 L${x} 32" stroke="#E09A22" stroke-opacity=".45" stroke-width="1.3"/>`).join('')}`,
    crown: id => `<defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8DB55A"/><stop offset="1" stop-color="#3E6E2E"/></linearGradient></defs>${[-40, -24, -10, 0, 10, 24, 40].map((a, i) => `<path d="M0 46 C${a * .3} 10 ${a * .8} -20 ${a} ${-46 + Math.abs(a) * .5} C${a * .6} -16 ${a * .1 + 6} 14 8 46z" fill="url(#${id})" opacity="${.85 + (i % 2) * .15}"/>`).join('')}`,
    passion: id => `<defs>${g(id, '#FFD75E', '#E79A1C', '50%', '50%')}</defs><circle r="46" fill="#5E2648"/><circle r="40" fill="#F5E6C6"/><circle r="35" fill="url(#${id})"/>${Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, r = 4 + (i % 5) * 6; return `<ellipse cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" rx="2.6" ry="3.6" fill="#1E1408"/>`; }).join('')}`,
    drop: (id, c = '#F5A23A') => `<defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="${c}" stop-opacity=".85"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><path d="M0 -44 C14 -20 30 0 30 18 A30 30 0 0 1 -30 18 C-30 0 -14 -20 0 -44z" fill="url(#${id})"/><ellipse cx="-10" cy="10" rx="5" ry="10" fill="#fff" opacity=".55"/>`
  };
  let iid = 0;
  R.ingSvg = (name, extra) => {
    const id = 'i' + (++iid);
    return `<svg viewBox="-50 -60 100 110" aria-hidden="true">${R.ing[name](id, extra)}</svg>`;
  };

  /* placement of ingredients per juice: [ingredient, left %, top %, size (vmin), rotation, depth 0-1] */
  R.sets = {
    'sunrise': [['orange', 8, 18, 16, -10, .9], ['orangeSlice', 74, 12, 13, 20, .7], ['carrot', 82, 70, 15, 35, .8], ['mango', 38, 88, 11, -15, .6], ['ginger', 60, 76, 9, 10, .5], ['orangeSlice', 30, 8, 7, -30, .3], ['drop', 66, 34, 4, 10, .4, '#F5A23A'], ['drop', 22, 44, 3, -20, .3, '#F5A23A'], ['orange', 92, 30, 7, 40, .25], ['drop', 80, 80, 3, 0, .3, '#F5A23A']],
    'green-ritual': [['apple', 10, 16, 15, 10, .9], ['cucumber', 76, 14, 12, -20, .7], ['mint', 82, 72, 14, 30, .8], ['limeSlice', 36, 88, 11, 20, .6], ['spinach', 58, 78, 12, -40, .5], ['appleWedge', 32, 6, 8, 15, .3], ['mint', 70, 38, 7, -60, .35], ['drop', 24, 42, 3, 0, .3, '#BFD8E8'], ['cucumber', 92, 30, 6, 0, .25], ['drop', 64, 22, 3.5, 0, .35, '#BFD8E8']],
    'berry-earth': [['strawberry', 9, 18, 14, -15, .9], ['pomegranate', 74, 12, 15, 10, .7], ['raspberry', 82, 74, 10, 25, .8], ['blueberry', 38, 88, 8, 0, .6], ['seed', 62, 80, 4, 20, .5], ['blueberry', 32, 8, 5, 0, .3], ['raspberry', 66, 34, 6, -20, .35], ['seed', 24, 44, 3, -30, .3], ['strawberry', 92, 34, 7, 30, .25], ['seed', 80, 84, 3, 10, .3], ['blueberry', 46, 86, 5, 0, .4]],
    'tropical-soul': [['crown', 8, 14, 17, -10, .9], ['pineapple', 76, 12, 13, 15, .7], ['passion', 82, 72, 13, 0, .8], ['mango', 36, 88, 11, 20, .6], ['ginger', 58, 78, 8, -10, .5], ['passion', 30, 8, 7, 0, .3], ['drop', 66, 34, 4, 0, .4, '#F7B545'], ['pineapple', 22, 42, 6, -30, .3], ['drop', 92, 32, 3, 0, .25, '#F7B545'], ['drop', 46, 88, 3, 0, .3, '#F7B545']]
  };

  /* ---------- world backgrounds (one per juice) ---------- */
  R.world = j => {
    const base = `background:radial-gradient(120% 90% at 28% 18%, ${j.top} 0%, ${j.wall} 45%, ${j.bot} 100%)`;
    const extras = {
      'sunrise': `<div class="w-shadow" style="--a:-28deg;--o:.16"></div><div class="w-sun"></div>`,
      'green-ritual': `<div class="w-dapple"></div><div class="w-shadow" style="--a:-24deg;--o:.22"></div>`,
      'berry-earth': `<div class="w-bokeh"></div><div class="w-vignette"></div>`,
      'tropical-soul': `<div class="w-palm"></div><div class="w-shadow" style="--a:26deg;--o:.12"></div><div class="w-sun" style="left:auto;right:-12vmax"></div>`
    };
    return `<div class="w-base" style="${base}"></div><div class="w-plaster"></div>${extras[j.style] || extras[j.id] || ''}<div class="w-ledge" style="--l:${j.wall}"></div>`;
  };

  /* palm frond and leaf shadows are SVG so they stay crisp */
  R.palmSvg = `<svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice"><g fill="#5a2a14" opacity=".14">${Array.from({ length: 14 }, (_, i) => `<path d="M300 420 Q${300 + (i - 7) * 26} ${200 - Math.abs(i - 7) * 8} ${300 + (i - 7) * 62} ${40 + Math.abs(i - 7) * 18} Q${300 + (i - 7) * 30} ${220} 306 420z"/>`).join('')}</g></svg>`;
  R.dappleSvg = `<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice"><defs><filter id="dbl"><feGaussianBlur stdDeviation="6"/></filter></defs><g filter="url(#dbl)">${Array.from({ length: 26 }, (_, i) => { const x = (i * 137) % 800, y = (i * 89) % 500; return `<ellipse cx="${x}" cy="${y}" rx="${14 + (i % 5) * 9}" ry="${10 + (i % 4) * 7}" fill="${i % 3 ? '#0e2418' : '#F2F7C8'}" opacity="${i % 3 ? .22 : .16}" transform="rotate(${i * 23} ${x} ${y})"/>`; }).join('')}</g></svg>`;
})();
