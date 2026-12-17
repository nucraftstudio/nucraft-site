/* Fiammo – shared site script (nucraft.studio demo) */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const sess={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FM=window.FM={$,$$,RM,clamp,ss,lerp,esc,store};

/* ---------- data ---------- */
FM.TOPS={
 mozz:['Fior di latte',0],basil:['Basil',0],salami:['Spicy salami',2.5],honey:['Chili honey',1.5],mush:['Wild mushrooms',2],olive:['Black olives',1.5],
 anchovy:['Anchovies',2],caper:['Capers',1],potato:['Potato & rosemary',2],burrata:['Burrata',4],rocket:['Rocket',1.5],onion:['Red onion',1],
 pumpkin:['Roast pumpkin',2],sage:['Crispy sage',0.5],walnut:['Walnuts',1],pistachio:['Pistachio pesto',3],garlic:['Garlic',0],chili:['Fresh chili',0.5]};
FM.PIZZAS=[
 {id:'margherita',name:'Margherita',cat:'Rosse',base:'rossa',tops:['mozz','basil'],d:'Tomato, fior di latte, basil, olive oil',price:11,tag:'The benchmark'},
 {id:'marinara',name:'Marinara',cat:'Rosse',base:'rossa',tops:['garlic','basil'],d:'Tomato, garlic, oregano, olive oil. No cheese, no regrets',price:9,tag:'Vegan'},
 {id:'kiln',name:'Kiln Diavola',cat:'Rosse',base:'rossa',tops:['mozz','salami','chili','honey'],d:'Tomato, fior di latte, spicy salami, chili honey',price:14,tag:'House'},
 {id:'harbour',name:'Harbour',cat:'Rosse',base:'rossa',tops:['anchovy','olive','caper','garlic'],d:'Tomato, anchovies, black olives, capers, garlic',price:13},
 {id:'patata',name:'Patata',cat:'Bianche',base:'bianca',tops:['mozz','potato'],d:'Smoked scamorza, thin potato, rosemary, sea salt',price:13},
 {id:'bosco',name:'Bosco',cat:'Bianche',base:'bianca',tops:['mozz','mush','garlic'],d:'Wild mushrooms, fior di latte, thyme, garlic cream',price:14},
 {id:'verde',name:'Verde',cat:'Bianche',base:'bianca',tops:['pistachio','burrata','rocket'],d:'Pistachio pesto, burrata, rocket, lemon zest',price:16,tag:'Popular'},
 {id:'quattro',name:'Quattro',cat:'Bianche',base:'bianca',tops:['mozz','walnut','honey'],d:'Four cheeses, toasted walnut, a thread of honey',price:15},
 {id:'zucca',name:'Zucca',cat:'Seasonal',base:'bianca',tops:['mozz','pumpkin','sage'],d:'Roast pumpkin, fior di latte, crispy sage, brown butter',price:14,tag:'Winter'},
 {id:'rossa',name:'Rossa Nove',cat:'Seasonal',base:'rossa',tops:['mozz','onion','olive','rocket'],d:'Tomato, slow red onion, olives, rocket, aged pecorino',price:13}
];
FM.SIDES={
 'To start':[['Fire bread','Pizza dough baked plain, olive oil and flaky salt','5'],['Garlic knots','Six knots, parsley butter, a little parmesan','6'],['Burrata','Cold burrata, roast tomatoes, basil oil, warm bread','10'],['Leaf salad','Bitter leaves, pear, walnut, mustard dressing','8']],
 'Sweet':[['Olive oil cake','Lemon, rosemary syrup, crème fraîche','7'],['Fior di latte gelato','Two scoops, olive oil and salt on top','6'],['Nutella calzone','Folded dough, hazelnut cream, icing sugar, for two','9']],
 'To drink':[['House lemonade','Lemons, a little basil, sparkling water','4'],['Blood orange soda','Bottled in small batches','4.5'],['Pale lager','Crisp, cold, 33 cl','5'],['Red by the glass','Light, chilled, ask what is open','7']]
};
FM.money=n=>'€'+(+n).toFixed(2);
FM.price=p=>(p.base==='bianca'?10:9)+p.tops.reduce((a,t)=>a+(FM.TOPS[t]?FM.TOPS[t][1]:0),0);

/* pizza SVG, top-down, deterministic */
FM.pie=(p,cls='pie')=>{
 let seed=[...p.base+p.tops.join('')].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);
 const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
 const pts=(n,rmax=58)=>Array.from({length:n},(_,i)=>{const a=i*2.399+rnd()*.6,r=Math.sqrt((i+.5)/n)*rmax;return[100+Math.cos(a)*r,100+Math.sin(a)*r,rnd()*360]});
 let g='';
 g+=`<circle cx="100" cy="102" r="96" fill="#000" opacity=".08"/><circle cx="100" cy="100" r="94" fill="#e9b66e"/><circle cx="100" cy="100" r="94" fill="url(#crust)"/>`;
 for(let i=0;i<14;i++){const a=rnd()*6.28,r=84+rnd()*8;g+=`<ellipse cx="${(100+Math.cos(a)*r).toFixed(1)}" cy="${(100+Math.sin(a)*r).toFixed(1)}" rx="${(2+rnd()*4).toFixed(1)}" ry="${(1.5+rnd()*2.5).toFixed(1)}" fill="#3a2015" opacity=".75"/>`}
 g+=p.base==='bianca'?`<circle cx="100" cy="100" r="76" fill="#f4ead4"/>`:`<circle cx="100" cy="100" r="76" fill="#c7361c"/><circle cx="100" cy="100" r="76" fill="url(#sauce)"/>`;
 const T=new Set(p.tops);
 if(T.has('pistachio'))pts(26,66).forEach(([x,y])=>g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(4+rnd()*5).toFixed(1)}" fill="#7f9a3c" opacity=".85"/>`);
 if(T.has('potato'))pts(11,56).forEach(([x,y])=>g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="#f2d79a" stroke="#c99a4e" stroke-width="1.2"/>`);
 if(T.has('mozz'))pts(9,58).forEach(([x,y,r])=>g+=`<path d="M${x-10} ${y}c0-8 7-12 12-10s9 5 8 11-9 10-13 8-7-3-7-9z" transform="rotate(${r.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#fbf4e2"/><circle cx="${(x+2).toFixed(1)}" cy="${(y-3).toFixed(1)}" r="3" fill="#e9b66e" opacity=".55"/>`);
 if(T.has('pumpkin'))pts(12,58).forEach(([x,y,r])=>g+=`<rect x="${(x-6).toFixed(1)}" y="${(y-6).toFixed(1)}" width="12" height="12" rx="3" transform="rotate(${r.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#e8892e"/>`);
 if(T.has('salami'))pts(8,56).forEach(([x,y])=>g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11" fill="#9e2418"/><circle cx="${(x-3).toFixed(1)}" cy="${(y-2).toFixed(1)}" r="1.6" fill="#f0c9a8"/><circle cx="${(x+4).toFixed(1)}" cy="${(y+3).toFixed(1)}" r="1.3" fill="#f0c9a8"/>`);
 if(T.has('mush'))pts(9,58).forEach(([x,y,r])=>g+=`<path d="M${x-9} ${y}a9 8 0 0 1 18 0z M${x-3} ${y}h6v8h-6z" transform="rotate(${r.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#8a6342"/>`);
 if(T.has('burrata'))g+=`<circle cx="100" cy="100" r="24" fill="#fffaf0"/><path d="M86 96c6-6 22-6 28 2" stroke="#efe3c8" stroke-width="3" fill="none"/>`;
 if(T.has('anchovy'))pts(6,52).forEach(([x,y,r])=>g+=`<path d="M${x-14} ${y}q14-6 28 0q-14 6-28 0z" transform="rotate(${r.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#6d5a4c"/>`);
 if(T.has('onion'))pts(8,58).forEach(([x,y,r])=>g+=`<path d="M${x-10} ${y}a10 10 0 0 1 20 0" transform="rotate(${r.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" stroke="#8a3a6e" stroke-width="2.6" fill="none"/>`);
 if(T.has('olive'))pts(10,60).forEach(([x,y])=>g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.4" fill="none" stroke="#231915" stroke-width="3"/>`);
 if(T.has('walnut'))pts(10,58).forEach(([x,y,r])=>g+=`<path d="M${x-5} ${y}q2-6 5-2q3-4 5 2q-2 5-5 2q-3 3-5-2z" transform="rotate(${r.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#8b5a2b"/>`);
 if(T.has('caper'))pts(14,60).forEach(([x,y])=>g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#5d7334"/>`);
 if(T.has('garlic'))pts(10,60).forEach(([x,y,r])=>g+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.4" ry="2.2" transform="rotate(${r.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#f6eedc"/>`);
 if(T.has('chili'))pts(9,60).forEach(([x,y,r])=>g+=`<path d="M${x-4} ${y}q4-4 8 0" transform="rotate(${r.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" stroke="#e5321c" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
 if(T.has('potato'))pts(10,56).forEach(([x,y,r])=>g+=`<path d="M${x-5} ${y}l10 0M${x-3} ${y-3}l2 3M${x+1} ${y-3}l2 3" transform="rotate(${r.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" stroke="#3f6a2c" stroke-width="1.4"/>`);
 if(T.has('rocket'))pts(9,58).forEach(([x,y,r])=>g+=`<path d="M${x-10} ${y}l4-4 2 3 3-4 2 3 3-3 3 4-3 3-14 1z" transform="rotate(${r.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#4f8a2c"/>`);
 if(T.has('sage'))pts(7,56).forEach(([x,y,r])=>g+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="8" ry="3.6" transform="rotate(${r.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#7b8c5a"/>`);
 if(T.has('basil'))pts(6,54).forEach(([x,y,r])=>g+=`<path d="M${x-9} ${y}q9-9 18 0q-9 9-18 0z" transform="rotate(${r.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#2f6b22"/><path d="M${x-8} ${y}h15" transform="rotate(${r.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" stroke="#5c9a40" stroke-width=".8"/>`);
 if(T.has('honey'))g+=`<path d="M48 78c20 8 30-12 52-4s28 20 50 10M52 122c22-6 34 12 56 4s26-16 44-8" stroke="#f0b53a" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".9"/>`;
 return `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="crust"><stop offset=".78" stop-color="#e9b66e" stop-opacity="0"/><stop offset=".92" stop-color="#c98a45" stop-opacity=".5"/><stop offset="1" stop-color="#7a4a22" stop-opacity=".7"/></radialGradient><radialGradient id="sauce"><stop offset=".6" stop-color="#d84a26" stop-opacity="0"/><stop offset="1" stop-color="#8f2210" stop-opacity=".7"/></radialGradient></defs>${g}</svg>`};

/* ---------- loader / curtain ---------- */
const body=document.body,loader=$('#loader'),curtain=$('#curtain');
const ready=()=>body.classList.add('ready');
if(sess.get('fm_go')&&curtain){
 sess.set('fm_go','');loader&&loader.remove();$$('.lb').forEach(e=>e.remove());
 curtain.classList.add('instant','cover');curtain.offsetHeight;curtain.classList.remove('instant');
 requestAnimationFrame(()=>setTimeout(()=>{curtain.classList.add('up');curtain.classList.remove('cover');ready();setTimeout(()=>{curtain.classList.add('instant');curtain.classList.remove('up')},900)},RM?0:120));
}else if(loader&&!sess.get('fm_seen')){
 sess.set('fm_seen','1');body.classList.add('lock');let n=0;const ct=$('#ct'),bar=$('#lbar');
 const tick=()=>{n=Math.min(100,n+Math.ceil(Math.random()*7));ct.textContent=Math.round(20+465*n/100)+'°C';bar.style.width=n+'%';
  if(n<100)setTimeout(tick,RM?0:36);else setTimeout(()=>{loader.classList.add('done');body.classList.remove('lock');ready()},RM?0:300)};tick();
}else{loader&&loader.remove();$$('.lb').forEach(e=>e.remove());requestAnimationFrame(ready)}

document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||a.target||a.hasAttribute('download'))return;
 const u=new URL(a.href,location.href);if(u.origin!==location.origin||!/\.html$|\/$/.test(u.pathname))return;
 if(u.pathname===location.pathname){if(u.hash){closeSheet()}return}
 if(!curtain||RM)return;
 e.preventDefault();closeSheet();sess.set('fm_go','1');curtain.classList.add('cover');setTimeout(()=>location.href=u.href,800);
});
addEventListener('pageshow',e=>{if(e.persisted&&curtain){curtain.classList.remove('cover','up')}});

/* ---------- mobile sheet ---------- */
const sheet=$('#sheet'),mb=$('#menubtn');
function closeSheet(){if(!sheet)return;sheet.classList.remove('open');body.classList.remove('lock','sheet-open');mb&&mb.setAttribute('aria-expanded','false');mb&&(mb.firstChild.textContent='Menu')}
mb&&mb.addEventListener('click',()=>{const o=!sheet.classList.contains('open');if(!o)return closeSheet();sheet.classList.add('open');body.classList.add('lock','sheet-open');mb.setAttribute('aria-expanded','true');mb.firstChild.textContent='Close'});
addEventListener('keydown',e=>{if(e.key==='Escape'){closeSheet();closeCart()}});

/* ---------- reveals & counters ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15,rootMargin:'0px 0px -5% 0px'});
FM.reveal=(r=document)=>$$('.rv,.fade,.foot',r).forEach(el=>io.observe(el));FM.reveal();
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cio.unobserve(e.target);const el=e.target,to=+el.dataset.count,dec=+(el.dataset.dec||0);let t0=null;
 const f=t=>{t0??=t;const k=RM?1:clamp((t-t0)/1500);el.textContent=(to*ss(k)).toLocaleString('en',{minimumFractionDigits:dec,maximumFractionDigits:dec});if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}),{threshold:.6});
$$('[data-count]').forEach(el=>cio.observe(el));

/* ---------- toast ---------- */
const toast=document.createElement('div');toast.className='toast';toast.setAttribute('role','status');body.appendChild(toast);let tt;
FM.toast=m=>{toast.textContent=m;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('on'),3200)};

/* ---------- demo forms ---------- */
$$('form[data-demo]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const m=$('.msg',f)||$('#'+f.dataset.out);const t=f.dataset.demo;if(m)m.textContent=t;else FM.toast(t);f.reset()}));

/* ---------- cart (bag) ---------- */
let cart=store.get('fm_cart',[]);
const drawer=$('#drawer'),scrim=$('#scrim');
const count=()=>cart.reduce((a,i)=>a+i.q,0);
const renderCart=()=>{
 $$('[data-cartcount]').forEach(e=>e.textContent=count());
 if(!drawer)return;const ul=$('.citems',drawer);
 if(!cart.length){ul.innerHTML='<li class="cempty" style="display:block;border:0">Your bag is empty. The oven is hot, so that is easy to fix.</li>'}
 else ul.innerHTML=cart.map((it,i)=>`<li>${FM.pie(it.spec,'bag')}<div><h4>${esc(it.name)}</h4><small>${esc(it.d)}</small><div class="qty"><button data-q="${i}" data-d="-1" aria-label="One less">−</button><span>${it.q}</span><button data-q="${i}" data-d="1" aria-label="One more">+</button></div></div><span class="pr">${FM.money(it.price*it.q)}</span></li>`).join('');
 const sum=cart.reduce((a,it)=>a+it.price*it.q,0);
 $('#ctot').textContent=FM.money(sum);$('#cship').textContent=sum>=30||!sum?'Free':FM.money(3.5);
 $('#cfree').textContent=sum>=30?'Free delivery within 3 km.':`Add ${FM.money(30-sum)} more for free delivery.`;
};
const openCart=()=>{if(!drawer)return;drawer.classList.add('open');scrim.classList.add('open');body.classList.add('lock');setTimeout(()=>$('.x',drawer).focus(),300)};
function closeCart(){if(!drawer||!drawer.classList.contains('open'))return;drawer.classList.remove('open');scrim.classList.remove('open');body.classList.remove('lock')}
FM.openCart=openCart;
FM.add=(item,q=1)=>{const f=cart.find(i=>i.key===item.key);f?f.q+=q:cart.push({...item,q});store.set('fm_cart',cart);renderCart();FM.toast(`${item.name} added to your bag`);$$('[data-cartcount]').forEach(e=>{e.parentElement.classList.remove('bump');void e.offsetWidth;e.parentElement.classList.add('bump')})};
FM.addPizza=id=>{const p=FM.PIZZAS.find(x=>x.id===id);if(p)FM.add({key:p.id,name:p.name,d:p.d,price:p.price,spec:{base:p.base,tops:p.tops}})};
$$('[data-opencart]').forEach(b=>b.addEventListener('click',openCart));
scrim&&scrim.addEventListener('click',closeCart);
drawer&&drawer.addEventListener('click',e=>{const q=e.target.closest('[data-q]');if(q){const it=cart[+q.dataset.q];it.q+=+q.dataset.d;if(it.q<=0)cart.splice(+q.dataset.q,1);store.set('fm_cart',cart);renderCart()}
 if(e.target.closest('.x'))closeCart();
 if(e.target.closest('#checkout')){FM.toast(cart.length?'This is a demo pizzeria, so no order was placed.':'Add a pizza first.')}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b){e.preventDefault();FM.addPizza(b.dataset.add)}});
renderCart();

/* ---------- cursor ---------- */
const cur=$('#cur');let mx=-99,my=-99,cx=-99,cy=-99;
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;cur&&cur.classList.toggle('big',!!e.target.closest('a,button,.rows li,[data-big]'))});

/* ---------- frame loop ---------- */
const fns=[],prog=$('#prog');let pars=$$('[data-par]');
FM.refreshPar=()=>pars=$$('[data-par]');
FM.onFrame=f=>fns.push(f);
FM.sy=scrollY;let last=performance.now();
const loop=now=>{
 const dt=Math.min(.05,(now-last)/1000);last=now;
 FM.sy=RM?scrollY:lerp(FM.sy,scrollY,1-Math.pow(.0009,dt));
 if(prog)prog.style.transform=`scaleX(${clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))})`;
 if(!RM)for(const p of pars){const r=p.parentElement.getBoundingClientRect();if(r.bottom<-200||r.top>innerHeight+200)continue;const k=(r.top+r.height/2-innerHeight/2);p.style.transform=`translate3d(0,${(-k*+p.dataset.par).toFixed(1)}px,0)`}
 for(const f of fns)f(FM.sy,dt,now);
 if(cur){cx=lerp(cx,mx,.25);cy=lerp(cy,my,.25);cur.style.transform=`translate(${cx}px,${cy}px)`}
 if(!window.__film)requestAnimationFrame(loop)};
window.__loop=loop;
requestAnimationFrame(loop);
}
