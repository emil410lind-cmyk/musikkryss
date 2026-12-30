// Gästsidan: läser krysset ur länken, låter gästen lösa det och sparar bokstäverna i gästens egen webbläsare.
{
const $=i=>document.getElementById(i),el=(t,p={},...b)=>{const e=document.createElement(t);for(const k in p)k.includes('-')?e.setAttribute(k,p[k]):e[k]=p[k];e.append(...b.filter(x=>x!=null&&x!==false));return e};
addEventListener('hashchange',()=>location.reload());
const K=Kod.lasa(location.hash);
if(!K)$('fel').hidden=false;else{
  { // mallens färger och rubrik
    const[bak,ruta,ink,rub]=Kod.FARG[K.mall]||Kod.FARG[0],r=document.documentElement,ljus=[1,3,5].reduce((a,i,j)=>a+parseInt(bak.slice(i,i+2),16)*[.3,.59,.11][j],0)>140;for(const[k,v]of[['--bak',bak],['--gul',ruta],['--ink',ink],['--pa',ljus?ink:'#ffffff']])r.style.setProperty(k,v);if(rub){r.style.setProperty('--rub',`'mk-${rub}'`);r.classList.add('rub')}document.querySelector('meta[name=theme-color]').content=bak}
  $('namn').textContent=K.namn||'Musikkryss';if(K.namn)document.title=K.namn+' – musikkryss';
  const KEY='mkgast:'+location.hash.slice(1,40)+location.hash.slice(-6);let st={b:{},start:0,klar:0};
  try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.b)st=x}catch{}
  const spara=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
  // rutorna, numrerade på samma sätt som i utskriften: uppifrån och ner, från vänster till höger
  for(const p of K.ord)p.text=p.text.replace(/ (?=___)|(?<=___) /g,'\u00a0').replace(/ (?=\[\d)/,'\u00a0'); // luckan hamnar aldrig ensam på en rad
  const C={},nyckel=p=>Array.from({length:p.n},(_,i)=>(p.x+(p.d?0:i))+','+(p.y+(p.d?i:0)));let n=0;
  for(const p of K.ord){p.k=nyckel(p);for(const k of p.k)(C[k]??={o:[]}).o.push(p)}
  for(const p of[...K.ord].sort((a,b)=>a.y-b.y||a.x-b.x)){const c=C[p.x+','+p.y];p.nr=c.nr??=++n}
  const W=Math.max(...K.ord.map(p=>p.x+(p.d?1:p.n))),H=Math.max(...K.ord.map(p=>p.y+(p.d?p.n:1)));
  const ORD=[...K.ord].sort((a,b)=>(a.lat||999)-(b.lat||999)||a.d-b.d||a.nr-b.nr),hem=K.hem.filter(Boolean).map(h=>typeof h==='string'?h:h.x+','+h.y);
  const skrivet=p=>p.k.map(k=>st.b[k]||'').join(''),full=p=>p.k.every(k=>st.b[k]),ratt=p=>full(p)&&Kod.ratt(p,skrivet(p),K.salt),vad=p=>p.nr+(p.d?' lodrätt':' vågrätt');
  let akt=null,ruta=null;

  const R={},B=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=x+','+y,c=C[k];if(!c){B.push(el('span'));continue}const h=hem.indexOf(k);
    R[k]=el('button',{type:'button',className:'c'+(h>=0?' h':''),tabIndex:-1},c.nr&&el('span',{className:'n'},c.nr),el('b'),h>=0&&el('span',{className:'s'},h+1));R[k].dataset.k=k;B.push(R[k])}
  $('rutnat').append(...B);$('rutnat').insertAdjacentHTML('beforeend',Kod.linjer(C,W,H));
  // rutornas sida blir ett helt antal skärmpunkter, så att alla rutor blir exakt lika stora
  const storlek=()=>{const d=devicePixelRatio||1,b=$('yta').clientWidth-6,s=Math.max(22,Math.min(44,Math.floor(b*d/W)/d)),o=$('rutnat');o.style.cssText=`grid-template-columns:repeat(${W},${s}px);grid-auto-rows:${s}px;font-size:${s*.56}px;margin-left:${Math.max(0,Math.floor((b-s*W)/2))}px`;o.querySelector('path').style.strokeWidth=2*Math.max(1,Math.round(d*.7))/d+'px'};
  new ResizeObserver(storlek).observe($('yta'));

  const G=new Map();for(const p of ORD){const r=p.lat?'Låt '+p.lat:p.d?'Lodrätt':'Vågrätt';if(!G.has(r))G.set(r,[]);G.get(r).push(p)}
  $('fragor').append(...[...G].map(([r,P])=>el('section',{},el('h3',{},r),...P.map(p=>p.li=el('button',{type:'button',className:'fr',onclick:()=>valj(p,null,1)},el('small',{},p.lat?vad(p):p.nr),el('span',{},p.text))))));
  if(!ORD.some(p=>p.lat))$('hjalp').textContent='Tryck på en fråga och skriv svaret.';
  if(/\[\d+\+/.test(ORD.map(p=>p.text).join()))$('hjalp').textContent+=' Siffror som [4+2] visar hur långa orden är när svaret är flera ord.';

  function rita(){for(const k in R){const b=st.b[k]||'';R[k].querySelector('b').textContent=b;R[k].classList.toggle('m',!!akt&&akt.k.includes(k));R[k].classList.toggle('akt',k===ruta);R[k].setAttribute('aria-label',C[k].o.map(vad).join(' och ')+(b?', '+b:', tom'))}
    for(const p of ORD){p.li.setAttribute('aria-pressed',p===akt);p.li.classList.toggle('ifylld',full(p))}
    let j=0,t=0;$('hrad').replaceChildren(...K.hem.map(h=>h===null?el('span',{className:'gl'}):el('span',{className:'c h'},el('span',{className:'n'},++j),typeof h==='string'?h:st.b[h.x+','+h.y]||'')));
    $('nu').replaceChildren(...(akt?[el('b',{},(akt.lat?`Låt ${akt.lat}, `:'')+vad(akt)+'. '),akt.text]:['Tryck på en ruta eller en fråga för att börja.']))}
  function synlig(){const e=R[ruta];if(!e)return;const r=e.getBoundingClientRect(),ner=innerHeight-$('tang').offsetHeight-10;if(r.bottom>ner)scrollBy(0,r.bottom-ner);else if(r.top<10)scrollBy(0,r.top-10);const y=$('yta').getBoundingClientRect();if(r.right>y.right)$('yta').scrollLeft+=r.right-y.right+8;else if(r.left<y.left)$('yta').scrollLeft-=y.left-r.left+8}
  function valj(p,k,hoppa){if(st.klar)return;akt=p;ruta=k||p.k.find(k=>!st.b[k])||p.k[0];rita();if(hoppa){const g=$('kryss').getBoundingClientRect();if(g.top<0||g.top>innerHeight/2)scrollBy(0,g.top-10)}synlig()}
  const flytta=d=>{const i=ORD.indexOf(akt);valj(ORD[akt?(i+d+ORD.length)%ORD.length:0])};
  $('fore').onclick=()=>flytta(-1);$('nasta').onclick=()=>flytta(1);
  $('rutnat').onclick=e=>{const k=e.target.closest('.c')?.dataset.k;if(!k)return;const o=C[k].o;valj(k===ruta&&o.length>1?o.find(p=>p!==akt):o.includes(akt)?akt:o.find(p=>p.k[0]===k)||o[0],k)};

  const sag=(t,bra)=>{$('varn').textContent=t;$('varn').classList.toggle('bra',!!bra)};
  const klock=t=>new Date(t).toLocaleTimeString('sv-SE',{hour:'2-digit',minute:'2-digit'}).replace(':','.');
  function klart(){const m=Math.max(1,Math.round((st.klar-st.start)/6e4)),o=K.hem.length?K.hem.map(h=>h===null?' ':typeof h==='string'?h:st.b[h.x+','+h.y]).join(''):'';sag(`Allt rätt!${o?` Det hemliga ordet är ${o}.`:''} Klart kl. ${klock(st.klar)}, efter ${m} ${m===1?'minut':'minuter'}. Visa skärmen för värden!`,1);$('rutnat').classList.add('klar');$('ratta').hidden=$('tang').hidden=true;akt=ruta=null;rita()}
  function kolla(){if(!K.ord.every(full))return;if(K.ord.every(ratt)){if(!st.klar){st.klar=Date.now();spara()}klart();scrollTo({top:0,behavior:'smooth'})}else sag('Alla rutor är ifyllda, men något är fel. Tryck på Rätta.')}
  function skriv(b){if(st.klar)return;if(!akt)return valj(ORD[0]);R[ruta].classList.remove('fel');const i=akt.k.indexOf(ruta);if(b){if(!st.start)st.start=Date.now();st.b[ruta]=b;if(akt.k[i+1])ruta=akt.k[i+1]}else if(st.b[ruta])delete st.b[ruta];else if(i>0){ruta=akt.k[i-1];delete st.b[ruta];R[ruta].classList.remove('fel')}
    if($('varn').textContent)sag('');spara();rita();synlig();if(b)kolla()}
  $('ratta').onclick=()=>{const F=K.ord.filter(p=>full(p)&&!ratt(p)),saker=new Set(K.ord.filter(ratt).flatMap(p=>p.k)),kvar=K.ord.filter(p=>!full(p)).length;for(const k in R)R[k].classList.toggle('fel',!saker.has(k)&&F.some(p=>p.k.includes(k)));
    const sv=n=>n+(n===1?' svar':' svar');sag(F.length?`${sv(F.length)} är fel och har blivit ${F.length===1?'rött':'röda'}.`:kvar===K.ord.length?'Fyll i ett helt svar först, så kan det rättas.':`Inga fel så här långt. ${sv(kvar)} kvar.`,!F.length&&kvar<K.ord.length)};

  const rader=['QWERTYUIOPÅ','ASDFGHJKLÖÄ','ZXCVBNM⌫'];if(K.ord.some(p=>p.siffra))rader.unshift('1234567890');
  $('knappar').append(...rader.map(r=>el('div',{},...[...r].map(b=>{const e=el('button',{type:'button',tabIndex:-1},b);if(b==='⌫'){e.className='sudd';e.setAttribute('aria-label','Sudda')}e.onclick=()=>skriv(b==='⌫'?'':b);return e}))));
  addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const D={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key],b=e.key.toLocaleUpperCase('sv');
    if(D){if(!ruta)return;e.preventDefault();const[x,y]=ruta.split(',').map(Number),k=(x+D[0])+','+(y+D[1]);if(C[k])valj(C[k].o.find(p=>p.d===(D[1]?1:0))||C[k].o[0],k)}
    else if(e.key==='Backspace'){e.preventDefault();skriv('')}else if(/^[A-ZÅÄÖ0-9]$/.test(b)){e.preventDefault();skriv(b)}});

  $('spel').hidden=$('tang').hidden=false;$('ratta').hidden=false;rita();if(st.klar)klart();
  const hojd=()=>document.body.style.paddingBottom=$('tang').offsetHeight+16+'px';new ResizeObserver(hojd).observe($('tang'))}
}
