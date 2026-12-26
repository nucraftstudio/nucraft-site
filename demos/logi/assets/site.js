/* Shared layer: in WordPress this is the Elementor Theme Builder header + footer templates
   plus one small "lk-motion.js" enqueued site-wide (reveal, counters, tilt, magnetic buttons, confetti, lightbox). */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const LK=window.LK;
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const IC={
jungle:'<path d="M48 86C20 70 14 40 30 14c10 22 30 30 34 54-2 8-8 14-16 18z" fill="#7CFF9B"/><path d="M48 86 36 30" stroke="#0b3d1d" stroke-width="4"/>',
pirate:'<circle cx="48" cy="42" r="26" fill="#fff"/><circle cx="38" cy="40" r="7" fill="#121212"/><circle cx="58" cy="40" r="7" fill="#121212"/><rect x="38" y="60" width="20" height="12" rx="3" fill="#fff"/><path d="M18 80 78 92M78 80 18 92" stroke="#fff" stroke-width="7" stroke-linecap="round"/>',
wizard:'<path d="M48 8 76 74H20z" fill="#3a1d8f"/><path d="M12 74h72" stroke="#3a1d8f" stroke-width="10" stroke-linecap="round"/><path d="M50 34l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z" fill="#FFE600"/>',
world:'<circle cx="48" cy="48" r="34" fill="#00b7ff"/><path d="M30 26c10 4 6 14 16 16s4 16 14 18M60 20c-4 8 6 10 12 14" stroke="#7CFF9B" stroke-width="8" fill="none" stroke-linecap="round"/>',
pharaoh:'<path d="M48 12 86 82H10z" fill="#fff6c2"/><path d="M48 12 62 82 86 82z" fill="#121212" opacity=".25"/><path d="M26 60h44M34 44h28" stroke="#121212" stroke-width="3" opacity=".5"/><circle cx="48" cy="30" r="4" fill="#E3161B"/>',
sea:'<path d="M8 50q10-12 20 0t20 0 20 0 20 0v34H8z" fill="#00d7dd"/><path d="M8 66q10-12 20 0t20 0 20 0 20 0" stroke="#fff" stroke-width="5" fill="none"/><circle cx="66" cy="24" r="12" fill="#FFE600"/>',
hero:'<path d="M54 6 22 54h22l-8 36 38-52H50z" fill="#FFE600" stroke="#121212" stroke-width="4" stroke-linejoin="round"/>',
animal:'<circle cx="48" cy="60" r="18" fill="#fff"/><circle cx="24" cy="40" r="9" fill="#fff"/><circle cx="40" cy="26" r="9" fill="#fff"/><circle cx="58" cy="26" r="9" fill="#fff"/><circle cx="72" cy="40" r="9" fill="#fff"/>'};
const icon=(k,s=64)=>`<svg viewBox="0 0 96 96" width="${s}" height="${s}" aria-hidden="true">${IC[k]||''}</svg>`;
const arrow='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12h14M13 5l7 7-7 7"/></svg>';
const page=document.body.dataset.page||'';

/* ---------- header (Theme Builder: Header template, Mega Menu widget) ---------- */
const mmThemes=LK.THEMES.map((t,i)=>`<a href="koffer.html#${t.slug}" style="--i:${i}"><img src="img/kk_${t.img}.webp" alt="">${t.name}</a>`).join('');
const mmGames=LK.RENT.map(g=>`<a href="jatek.html#${g.slug}">${g.name}<small>${fmt(g.price)} Ft</small></a>`).join('');
const cur=p=>page===p?' class="cur" aria-current="page"':'';
document.body.insertAdjacentHTML('afterbegin',`<div id="prog"></div><div id="curtain" aria-hidden="true"><svg viewBox="0 0 120 100"><rect x="10" y="30" width="100" height="62" rx="12" fill="#fff"/><rect x="10" y="30" width="100" height="10" fill="#121212" opacity=".2"/><path d="M42 30v-12q0-6 6-6h24q6 0 6 6v12" fill="none" stroke="#fff" stroke-width="7"/><text x="60" y="76" text-anchor="middle" font-family="Russo One" font-size="30" fill="#E3161B">?</text></svg></div>
<div class="demo">Látványterv (2. fázis): minden aloldal. Az űrlapok és a kosár mintaadatokkal működnek.</div>
<header id="hdr"><div class="hd">
<a class="logo" href="index.html" aria-label="LogiKoffer főoldal"><img src="img/logo.webp" alt="LogiKoffer" width="280" height="70"></a>
<button class="burger" id="burger" aria-label="Menü" aria-expanded="false">☰</button>
<nav class="main" id="nav">
 <div class="mmw" id="mmw"><button aria-expanded="false" aria-controls="mm" style="--i:0">Bérelhető Játékok</button>
  <div class="mm" id="mm"><div class="col"><h5>KINCSKERESŐ KOFFEREK · 24.990 FT</h5><div class="mmg">${mmThemes}</div><a class="all" href="kofferek.html">Az összes bérelhető játék →</a></div>
  <div class="col"><h5>PARTY JÁTÉKOK</h5><div class="mml">${mmGames}</div></div></div></div>
 <a href="jatek.html#ugralovar" style="--i:1">Légvár</a>
 <a href="szulinapi-csomag.html"${cur('csomag')} style="--i:2">Szülinapi csomag</a>
 <a href="nyomtathato.html"${cur('nyomtathato')} style="--i:3">Nyomtatható Játékok</a>
 <a href="arak.html"${cur('arak')} style="--i:4">Árak</a>
 <a href="gyik.html"${cur('gyik')} style="--i:5">GYIK</a>
 <a href="elerhetoseg.html"${cur('kapcsolat')} style="--i:6">Elérhetőség</a>
</nav>
<a class="btn red mag" href="index.html#foglalas">Foglalás</a>
</div></header>`);

/* ---------- footer (Theme Builder: Footer template) ---------- */
document.body.insertAdjacentHTML('beforeend',`<section class="band cta" id="ctaband">
<svg class="floaty" style="left:6%;top:20%" viewBox="0 0 60 60"><path d="M30 4l7 17 18 1-14 11 5 18-16-10-16 10 5-18L5 22l18-1z" fill="#E3161B"/></svg>
<svg class="floaty" style="right:8%;top:30%;animation-delay:-2s" viewBox="0 0 60 60"><circle cx="20" cy="20" r="12" fill="none" stroke="#121212" stroke-width="6"/><path d="M28 28l22 22M42 42l-6 6M48 36l-6 6" stroke="#121212" stroke-width="6"/></svg>
<svg class="floaty" style="left:16%;bottom:12%;animation-delay:-4s" viewBox="0 0 60 60"><text x="30" y="46" text-anchor="middle" font-family="Russo One" font-size="48" fill="#121212">?</text></svg>
<div class="wrap" style="position:relative;text-align:center">${["nyomtathato","nyomkereso"].includes(page)?`<p class="hand rv" style="color:var(--ink)">Azonnal letölthető PDF</p><h2 class="rv">Indulhat az otthoni kincsvadászat?</h2>
<div class="ctas rv" style="justify-content:center"><a class="btn red mag" href="index.html#book=p-nyomtathato">Nyomtatható játékot veszek ${arrow}</a>`:`<p class="hand rv" style="color:var(--ink)">Szülinapi bulikra ideális választás</p><h2 class="rv">Készen álltok a kalandra?</h2>
<div class="ctas rv" style="justify-content:center"><a class="btn red mag" href="index.html#foglalas">Időpontot foglalok ${arrow}</a>`}<a class="btn ghost" href="tel:${LK.TEL}">${LK.PHONE}</a></div></div></section>
<footer id="kapcsolat"><div class="fgrid wrap">
<div><span class="fl-logo"><img src="img/logo.webp" alt="LogiKoffer" width="280" height="70"></span><p>Kincskereső játékok és szülinapi programok bérlése. Budapesten a XI. kerületben várunk Benneteket! Átvétel: ${LK.ADDR}</p></div>
<div><h4>Kofferek</h4>${LK.THEMES.map(t=>`<a href="koffer.html#${t.slug}">${t.name}</a>`).join('')}</div>
<div><h4>Játékok</h4>${LK.RENT.map(g=>`<a href="jatek.html#${g.slug}">${g.name}</a>`).join('')}</div>
<div><h4>Infók</h4><a href="index.html#foglalas">Foglalás</a><a href="arak.html">Árak</a><a href="szulinapi-csomag.html">Szülinapi csomagok</a><a href="nyomtathato.html">Nyomtatható játékok</a><a href="meghivok.html">Szülinapi meghívók</a><a href="gyik.html">GYIK</a><a href="elerhetoseg.html">Elérhetőség</a><a href="tel:${LK.TEL}">${LK.PHONE}</a><a href="mailto:${LK.MAIL}">${LK.MAIL}</a></div>
</div><div class="copy wrap"><span>© LogiKoffer · Merk Szabolcs e.v.</span><span>Adatkezelés · ÁSZF · Süti beállítások</span></div></footer>
<div id="lb" role="dialog" aria-label="Kép nagyítva"><img alt=""></div><div id="toast" role="status"></div><canvas id="cf"></canvas>`);

/* ---------- nav behaviour ---------- */
const mmw=$('#mmw'),mmb=$('#mmw>button');
const setMM=o=>{setHH();mmw.classList.toggle('open',o);mmb.setAttribute('aria-expanded',o)};
mmb.onclick=()=>setMM(!mmw.classList.contains('open'));
if(matchMedia('(hover:hover) and (min-width:901px)').matches){let t;mmw.addEventListener('pointerenter',()=>{clearTimeout(t);setMM(true)});mmw.addEventListener('pointerleave',()=>{t=setTimeout(()=>setMM(false),180)})}
addEventListener('keydown',e=>{if(e.key==='Escape'){setMM(false);$('#nav').classList.remove('open');lbClose()}});
$('#burger').onclick=e=>{const o=$('#nav').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o);e.currentTarget.textContent=o?'✕':'☰';document.body.style.overflow=o?'hidden':''};
const setHH=()=>document.documentElement.style.setProperty('--hh',$('#hdr').getBoundingClientRect().bottom+'px');

/* ---------- scroll: progress + shrink header ---------- */
const onS=()=>{const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;$('#prog').style.transform=`scaleX(${h?y/h:0})`;$('#hdr').classList.toggle('sm',y>40);setHH();
 const sb=$('.sbar');if(sb){const ft=$('footer').getBoundingClientRect().top;sb.classList.toggle('on',y>innerHeight*.6&&ft>innerHeight)}};
addEventListener('scroll',onS,{passive:true});addEventListener('resize',setHH);

/* ---------- page transitions ---------- */
const cu=$('#curtain');
const ss={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}},del(k){try{sessionStorage.removeItem(k)}catch(e){}}};
if(!RM&&ss.get('lk-leave')){ss.del('lk-leave');document.documentElement.classList.add('entering');requestAnimationFrame(()=>{cu.classList.add('ready');requestAnimationFrame(()=>document.documentElement.classList.remove('entering'))})}else cu.classList.add('ready');
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||RM||e.metaKey||e.ctrlKey||a.target)return;const u=a.getAttribute('href');if(!/\.html/.test(u)||u.startsWith('#'))return;const here=location.pathname.split('/').pop()||'index.html';if(u.split('#')[0]===here){e.preventDefault();location.hash=u.split('#')[1]||'';return}e.preventDefault();ss.set('lk-leave',1);document.documentElement.classList.add('leaving');setTimeout(()=>location.href=u,520)});
addEventListener('hashchange',()=>{if(['koffer','jatek','nyomkereso'].includes(page)){scrollTo(0,0);location.reload()}});
addEventListener('pageshow',e=>{if(e.persisted)document.documentElement.classList.remove('leaving')});

/* ---------- helpers exported ---------- */
const cv=$('#cf'),cx=cv.getContext('2d');let parts=[],raf=0;
function confetti(el,n=140){if(RM)return;cv.width=innerWidth;cv.height=innerHeight;const r=el.getBoundingClientRect(),C=['#E3161B','#FFE600','#121212','#ffffff','#00ecf2'];
for(let i=0;i<n;i++)parts.push({x:r.left+r.width/2,y:r.top+r.height/3,vx:(Math.random()-.5)*14,vy:-Math.random()*14-4,s:Math.random()*8+4,c:C[i%5],r:Math.random()*6,vr:(Math.random()-.5)*.4,l:0});
if(!raf)raf=requestAnimationFrame(tickC)}
function tickC(){cx.clearRect(0,0,cv.width,cv.height);parts=parts.filter(p=>p.l<160&&p.y<cv.height+20);parts.forEach(p=>{p.l++;p.vy+=.35;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;cx.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);cx.restore()});raf=parts.length?requestAnimationFrame(tickC):0}
let tt;const toast=(m,ic='✓')=>{const t=$('#toast');t.innerHTML=`<i>${ic}</i>${m}`;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)};
const lb=$('#lb');function lbClose(){lb.classList.remove('on')}lb.onclick=lbClose;
document.addEventListener('click',e=>{const b=e.target.closest('[data-lb]');if(!b)return;lb.querySelector('img').src=b.dataset.lb;lb.classList.add('on')});
const shake=el=>el.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:300});
window.S={$,$$,RM,fmt,icon,arrow,confetti,toast,shake,init};

/* ---------- motion init (call again after rendering dynamic content) ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;t.classList.add('in');io.unobserve(t);
 t.querySelectorAll?.('.cnt').forEach(c=>{const to=+c.dataset.to,t0=performance.now(),D=RM?0:1400;const f=x=>{const p=D?Math.min(1,(x-t0)/D):1,v=Math.round(to*(1-Math.pow(1-p,3)));c.textContent=c.dataset.fmt?fmt(v):v;if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}),{threshold:.15});
function init(root=document){
 $$('.title-split:not([data-s])',root).forEach(h=>{h.dataset.s=1;let i=0;const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w))f.append(w);else{const s=document.createElement('span');s.className='w';s.style.setProperty('--i',i++);s.textContent=w;f.append(s)}});c.replaceWith(f)}else walk(c)})};walk(h)});
 $$('.rv:not(.in),.stat,.inc,.title-split,.fact',root).forEach(el=>io.observe(el));
 $$('.inc',root).forEach(u=>[...u.children].forEach((li,i)=>li.style.setProperty('--i',i)));
 if(RM)return;
 $$('.mag:not([data-m])',root).forEach(b=>{b.dataset.m=1;b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.3}px)`});b.addEventListener('pointerleave',()=>b.style.transform='')});
 $$('.tilt:not([data-t])',root).forEach(c=>{c.dataset.t=1;c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.transform=`perspective(900px) rotateY(${(x-.5)*12}deg) rotateX(${(.5-y)*12}deg)`;c.style.setProperty('--gx',x*100+'%');c.style.setProperty('--gy',y*100+'%')});c.addEventListener('pointerleave',()=>c.style.transform='')});
 $$('.phero:not([data-h])',root).forEach(h=>{h.dataset.h=1;h.addEventListener('pointermove',e=>{const r=h.getBoundingClientRect();h.style.setProperty('--mx',(e.clientX-r.left)+'px');h.style.setProperty('--my',(e.clientY-r.top)+'px')})});
}
/* torchlit hero background markup helper */
window.S.heroBg=img=>`<div class="hbg" aria-hidden="true"><img src="img/${img}.webp" alt=""><img class="lit" src="img/${img}.webp" alt=""></div>`;
window.S.wave='<div class="wave" aria-hidden="true"><svg viewBox="0 0 1440 60" preserveAspectRatio="none"><path d="M0 60V30c120-26 240-26 360 0s240 26 360 0 240-26 360 0 240 26 360 0v30z" fill="currentColor"/></svg></div>';
document.addEventListener('DOMContentLoaded',()=>{init();onS()});
if(document.readyState!=='loading'){queueMicrotask(()=>{init();onS()})}
})();
