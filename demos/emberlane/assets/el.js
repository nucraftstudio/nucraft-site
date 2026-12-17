/* Emberlane – shared site script (nucraft.studio demo) */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const sess={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const EL=window.EL={$,$$,RM,clamp,ss,lerp,esc,store};

/* ---------- data ---------- */
EL.BEANS=[
 {id:'kiambu',name:'Kiambu Ridge',origin:'Kenya',roast:'Light',r:.42,notes:'Blackcurrant, grapefruit, cane sugar',price:16.5,c:'#e0412f',alt:'1,750 m · SL28 & SL34 · washed'},
 {id:'bensa',name:'Bensa Hills',origin:'Ethiopia',roast:'Light',r:.38,notes:'Jasmine, white peach, bergamot',price:17,c:'#c98b4f',alt:'2,150 m · heirloom · natural'},
 {id:'huila',name:'Huila Terraces',origin:'Colombia',roast:'Medium',r:.62,notes:'Red apple, caramel, cocoa nib',price:14.5,c:'#7a8f5a',alt:'1,850 m · caturra · washed'},
 {id:'atitlan',name:'Atitlán Shore',origin:'Guatemala',roast:'Medium',r:.66,notes:'Plum, brown sugar, toasted almond',price:15,c:'#3f5d73',alt:'1,600 m · bourbon · washed'},
 {id:'cerrado',name:'Cerrado Sun',origin:'Brazil',roast:'Medium-dark',r:.8,notes:'Hazelnut, milk chocolate, praline',price:13,c:'#e8c27a',alt:'1,100 m · yellow catuaí · pulped natural'},
 {id:'ember',name:'Ember No. 1',origin:'Colombia',roast:'Dark',r:.93,notes:'Dark chocolate, molasses, a little smoke',price:15.5,c:'#1f1410',alt:'Our espresso roast · 1,850 m · washed'}
];
EL.MENU={
 'Espresso bar':[['Espresso','Today\'s single origin, 18 g in, 36 g out','3.20',['#2a140a','#c98b4f',0]],['Cortado','Espresso cut with an equal part of steamed milk','3.90',['#6b3d1f','#e8d3b9',1]],['Flat white','Double ristretto, thin velvet milk, small cup','4.40',['#7a4a26','#f1e4d2',2]],['Cappuccino','Single shot, deep foam, a dusting of cocoa on request','4.20',['#8a5530','#f4e8d8',1]],['Ember latte','Espresso, oat milk, a whisper of smoked honey','4.90',['#8a5530','#f4e8d8',3],'House']],
 'Slow bar':[['Pour-over','Hand-poured over 3:30, served in a carafe for two','6.50',['#4a220e','#a8612f',0]],['Aeropress','Short immersion, bright and clean, one cup','5.20',['#3a1a0b','#b8743d',0]],['Tasting flight','Three origins, three brew methods, one paddle','11.00',['#3a1a0b','#c98b4f',5],'Popular']],
 'Cold':[['Cold brew','Steeped eighteen hours, poured over one clear ice cube','4.80',['#1e0d06','#5a3018',4]],['Espresso tonic','Double shot over tonic and a twist of orange','5.40',['#4a2512','#f0c48a',4]],['Iced oat latte','Espresso shaken with oat milk and ice','5.10',['#9a6a44','#efe2d0',4]]],
 'Not coffee':[['Cascara tea','Dried coffee cherry skins, tastes of hibiscus and honey','4.20',['#8c2a1c','#e07a5f',0]],['Hot chocolate','70% chocolate, whole milk, a pinch of salt','4.60',['#3b1f12','#7a4a2c',1]],['Sencha','Steamed green tea, second flush','3.80',['#7d8a3e','#c9d18a',0]]],
 'Bakery':[['Cardamom bun','Laminated dough, crushed cardamom, pearl sugar','3.60',['#c8853f','#f1d7a6',6]],['Brown butter cookie','Sea salt, dark chocolate, baked every hour','2.90',['#9a5a28','#e7c08a',6]],['Morning toast','Sourdough, cultured butter, burnt orange marmalade','5.20',['#b9783a','#f0d29a',6]],['Granola bowl','House granola, yoghurt, poached pear, cascara syrup','7.40',['#d9b98a','#f6ecdc',6]]]
};
EL.cup=([d,l,k])=>{
 if(k===6)return `<svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="33" fill="#efe6d8"/><circle cx="36" cy="36" r="22" fill="${l}"/><path d="M22 34c6-10 22-10 28 0c-6 10-22 10-28 0z" fill="${d}" opacity=".7"/></svg>`;
 const art=[`<circle cx="36" cy="36" r="6" fill="${l}" opacity=".55"/>`,`<circle cx="36" cy="36" r="12" fill="${l}"/>`,`<path d="M36 22c10 4 10 24 0 28c-10-4-10-24 0-28z" fill="${l}"/>`,`<path d="M36 50c-12-6-12-18-4-22c4 2 4 0 4-6c0 6 0 8 4 6c8 4 8 16-4 22z" fill="${l}"/>`,`<circle cx="30" cy="32" r="6" fill="#dfe9ee" opacity=".55"/><circle cx="42" cy="40" r="5" fill="#dfe9ee" opacity=".4"/>`,`<circle cx="36" cy="36" r="17" fill="none" stroke="${l}" stroke-width="2" stroke-dasharray="3 5"/>`][k];
 return `<svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="34" fill="#f3efe8"/><circle cx="36" cy="36" r="27" fill="#e3d9cc"/><circle cx="36" cy="36" r="23" fill="${d}"/>${art}</svg>`};
EL.bag=(b,cls='bag')=>{const dk=b.c==='#1f1410'||b.c==='#3f5d73'||b.c==='#e0412f'||b.c==='#7a8f5a';const tc=dk?'#f3efe8':'#1a100b';
 return `<svg class="${cls}" viewBox="0 0 200 260" aria-hidden="true"><defs><linearGradient id="bg-${b.id}" x1="0" x2="1"><stop offset="0" stop-color="#cfc3b2"/><stop offset=".45" stop-color="#efe7da"/><stop offset="1" stop-color="#bfb2a0"/></linearGradient></defs>
 <path d="M30 30 L170 30 L178 248 Q178 256 170 256 L30 256 Q22 256 22 248 Z" fill="url(#bg-${b.id})"/>
 <path d="M30 30 L170 30 L172 46 L28 46 Z" fill="#b5a896"/><path d="M40 30 L50 14 L150 14 L160 30" fill="#d9cfc0"/>
 <rect x="44" y="86" width="112" height="132" rx="4" fill="${b.c}"/>
 <text x="100" y="118" text-anchor="middle" font-family="Instrument Serif,Georgia,serif" font-size="22" fill="${tc}">${esc(b.name.split(' ')[0])}</text>
 <text x="100" y="140" text-anchor="middle" font-family="Instrument Serif,Georgia,serif" font-style="italic" font-size="16" fill="${tc}" opacity=".85">${esc(b.name.split(' ').slice(1).join(' '))}</text>
 <ellipse cx="100" cy="178" rx="13" ry="18" fill="none" stroke="${tc}" stroke-width="1.5"/><path d="M100 160c-6 9 6 15 0 36" fill="none" stroke="${tc}" stroke-width="1.5"/>
 <text x="100" y="210" text-anchor="middle" font-family="Inter,sans-serif" font-size="8" fill="${tc}" opacity=".8">${esc(b.origin.toUpperCase())} · 250 G</text>
 <text x="100" y="72" text-anchor="middle" font-family="Instrument Serif,Georgia,serif" font-size="15" fill="#5c4a3e">Emberlane</text></svg>`};
EL.money=n=>'€'+n.toFixed(2);

/* ---------- loader / curtain ---------- */
const body=document.body,loader=$('#loader'),curtain=$('#curtain');
const ready=()=>body.classList.add('ready');
if(sess.get('el_go')&&curtain){
 sess.set('el_go','');loader&&loader.remove();$$('.lb').forEach(e=>e.remove());
 curtain.classList.add('instant','cover');curtain.offsetHeight;curtain.classList.remove('instant');
 requestAnimationFrame(()=>setTimeout(()=>{curtain.classList.add('up');curtain.classList.remove('cover');ready();setTimeout(()=>{curtain.classList.add('instant');curtain.classList.remove('up')},900)},RM?0:120));
}else if(loader&&!sess.get('el_seen')){
 sess.set('el_seen','1');body.classList.add('lock');let n=0;const ct=$('#ct'),bar=$('#lbar');
 const tick=()=>{n=Math.min(100,n+Math.ceil(Math.random()*7));ct.textContent=String(n).padStart(3,'0');bar.style.width=n+'%';
  if(n<100)setTimeout(tick,RM?0:36);else setTimeout(()=>{loader.classList.add('done');body.classList.remove('lock');ready()},RM?0:300)};tick();
}else{loader&&loader.remove();$$('.lb').forEach(e=>e.remove());requestAnimationFrame(ready)}

document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||a.target||a.hasAttribute('download'))return;
 const u=new URL(a.href,location.href);if(u.origin!==location.origin||!/\.html$|\/$/.test(u.pathname))return;
 if(u.pathname===location.pathname){if(u.hash){closeSheet()}return}
 if(!curtain||RM)return;
 e.preventDefault();closeSheet();sess.set('el_go','1');curtain.classList.add('cover');setTimeout(()=>location.href=u.href,800);
});
addEventListener('pageshow',e=>{if(e.persisted&&curtain){curtain.classList.remove('cover','up')}});

/* ---------- mobile sheet ---------- */
const sheet=$('#sheet'),mb=$('#menubtn');
function closeSheet(){if(!sheet)return;sheet.classList.remove('open');body.classList.remove('lock','sheet-open');mb&&mb.setAttribute('aria-expanded','false');mb&&(mb.firstChild.textContent='Menu')}
mb&&mb.addEventListener('click',()=>{const o=!sheet.classList.contains('open');if(!o)return closeSheet();sheet.classList.add('open');body.classList.add('lock','sheet-open');mb.setAttribute('aria-expanded','true');mb.firstChild.textContent='Close'});
addEventListener('keydown',e=>{if(e.key==='Escape'){closeSheet();closeCart()}});

/* ---------- reveals & counters ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15,rootMargin:'0px 0px -5% 0px'});
EL.reveal=(r=document)=>$$('.rv,.fade,.foot',r).forEach(el=>io.observe(el));EL.reveal();
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cio.unobserve(e.target);const el=e.target,to=+el.dataset.count,dec=+(el.dataset.dec||0);let t0=null;
 const f=t=>{t0??=t;const k=RM?1:clamp((t-t0)/1500);el.textContent=(to*ss(k)).toLocaleString('en',{minimumFractionDigits:dec,maximumFractionDigits:dec});if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}),{threshold:.6});
$$('[data-count]').forEach(el=>cio.observe(el));

/* ---------- toast ---------- */
const toast=document.createElement('div');toast.className='toast';toast.setAttribute('role','status');body.appendChild(toast);let tt;
EL.toast=m=>{toast.textContent=m;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('on'),3200)};

/* ---------- demo forms ---------- */
$$('form[data-demo]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const m=$('.msg',f)||$('#'+f.dataset.out);const t=f.dataset.demo;if(m)m.textContent=t;else EL.toast(t);f.reset()}));

/* ---------- cart ---------- */
let cart=store.get('el_cart',[]);
const drawer=$('#drawer'),scrim=$('#scrim');
const count=()=>cart.reduce((a,i)=>a+i.q,0);
const renderCart=()=>{
 $$('[data-cartcount]').forEach(e=>e.textContent=count());
 if(!drawer)return;const ul=$('.citems',drawer);
 if(!cart.length){ul.innerHTML='<li class="cempty" style="display:block;border:0">Your bag is empty. Our beans are roasted every morning, so there is always something fresh.</li>'}
 else ul.innerHTML=cart.map((it,i)=>{const b=EL.BEANS.find(x=>x.id===it.id);if(!b)return'';return `<li>${EL.bag(b)}<div><h4>${esc(b.name)}</h4><small>${esc(it.g)} · 250 g</small><div class="qty"><button data-q="${i}" data-d="-1" aria-label="One less">−</button><span>${it.q}</span><button data-q="${i}" data-d="1" aria-label="One more">+</button></div></div><span class="pr">${EL.money(b.price*it.q)}</span></li>`}).join('');
 const sum=cart.reduce((a,it)=>{const b=EL.BEANS.find(x=>x.id===it.id);return a+(b?b.price*it.q:0)},0);
 $('#ctot').textContent=EL.money(sum);$('#cship').textContent=sum>=35||!sum?'Free':EL.money(4.5);
 $('#cfree').textContent=sum>=35?'You have free shipping.':`Add ${EL.money(35-sum)} more for free shipping.`;
};
const openCart=()=>{if(!drawer)return;drawer.classList.add('open');scrim.classList.add('open');body.classList.add('lock');setTimeout(()=>$('.x',drawer).focus(),300)};
function closeCart(){if(!drawer||!drawer.classList.contains('open'))return;drawer.classList.remove('open');scrim.classList.remove('open');body.classList.remove('lock')}
EL.add=(id,g='Whole bean',q=1)=>{const f=cart.find(i=>i.id===id&&i.g===g);f?f.q+=q:cart.push({id,g,q});store.set('el_cart',cart);renderCart();const b=EL.BEANS.find(x=>x.id===id);EL.toast(`${b?b.name:'Item'} added to your bag`)};
$$('[data-opencart]').forEach(b=>b.addEventListener('click',openCart));
scrim&&scrim.addEventListener('click',closeCart);
drawer&&drawer.addEventListener('click',e=>{const q=e.target.closest('[data-q]');if(q){const it=cart[+q.dataset.q];it.q+=+q.dataset.d;if(it.q<=0)cart.splice(+q.dataset.q,1);store.set('el_cart',cart);renderCart()}
 if(e.target.closest('.x'))closeCart();
 if(e.target.closest('#checkout')){EL.toast(cart.length?'This is a demo shop, so no order was placed.':'Add a bag of beans first.')}});
renderCart();

/* ---------- cursor ---------- */
const cur=$('#cur');let mx=-99,my=-99,cx=-99,cy=-99;
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;cur&&cur.classList.toggle('big',!!e.target.closest('a,button,.rows li,[data-big]'))});

/* ---------- frame loop ---------- */
const fns=[],prog=$('#prog');let pars=$$('[data-par]');
EL.refreshPar=()=>pars=$$('[data-par]');
EL.onFrame=f=>fns.push(f);
EL.sy=scrollY;let last=performance.now();
const loop=now=>{
 const dt=Math.min(.05,(now-last)/1000);last=now;
 EL.sy=RM?scrollY:lerp(EL.sy,scrollY,1-Math.pow(.0009,dt));
 if(prog)prog.style.transform=`scaleX(${clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))})`;
 if(!RM)for(const p of pars){const r=p.parentElement.getBoundingClientRect();if(r.bottom<-200||r.top>innerHeight+200)continue;const k=(r.top+r.height/2-innerHeight/2);p.style.transform=`translate3d(0,${(-k*+p.dataset.par).toFixed(1)}px,0)`}
 for(const f of fns)f(EL.sy,dt,now);
 if(cur){cx=lerp(cx,mx,.25);cy=lerp(cy,my,.25);cur.style.transform=`translate(${cx}px,${cy}px)`}
 if(!window.__film)requestAnimationFrame(loop)};
window.__loop=loop;
requestAnimationFrame(loop);
}
