{
const $=i=>document.getElementById(i),KEY='musikkryss1',norm=s=>s.toLowerCase().replace(/ø/g,'o').replace(/æ/g,'a').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’´`]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
// el('b',{className:'x'},'text',barn…): allt innehåll blir text, aldrig kod
const el=(t,p={},...b)=>{const e=document.createElement(t);for(const k in p)k.includes('-')?e.setAttribute(k,p[k]):e[k]=p[k];e.append(...b.filter(x=>x!=null&&x!==false));return e};
const EX=[['Waterloo','ABBA','Medlem i bandet: Agnetha ___','Fältskog'],['The Final Countdown','Europe','Fyll i titeln: ”The Final ___”','Countdown'],['Wake Me Up','Avicii','Vad heter artisten egentligen i efternamn?','Bergling'],['Take On Me','a-ha','Vilket land kommer bandet från?','Norge'],['Everlong','Foo Fighters','I vilket annat band har Dave Grohl varit med?','Nirvana'],['Bohemian Rhapsody','Queen','Medlem som var med och skrev låten: Freddie ___','Mercury'],['Sommartider','Gyllene Tider','I vilken stad bildades bandet?','Halmstad'],['Jolene','Dolly Parton','Vad heter artisten i efternamn?','Parton']],EXEGNA=[['Vad hette {Ns} första husdjur?','Tussan'],['Vilken är {Ns} favoriträtt?','Lasagne'],['Vad är {N} rädd för?','Spindlar']];
// egna: frågor utan låt. m är den färdiga frågan som den bygger på, tom när värden har skrivit den själv.
const tomt=()=>({namn:'',hem:'',tj:'sp',titlar:false,vy:'svar',seed:1,lat:[],los:{},egna:[],till:'fodelsedag',vem:'',vem2:'',alder:'',auto:'',flik:'lat',mall:'',under:'',foto:'',fp:[50,40,0],format:'a4',facit:true,latlista:true,kod:false});
// sidan börjar alltid med något ifyllt, så att man ser hur det fungerar. x märker det som hör till exemplet.
const exempel=()=>({...tomt(),namn:'Anna 50 år',auto:'Anna 50 år',vem:'Anna',alder:'50',hem:'FEMTIO',egna:EXEGNA.map(([m,s])=>({q:Person.text(m,'Anna'),s,m,x:1})),lat:EX.map(([t,a,q,s])=>({t,a,sp:'',yt:'',lank:'',fr:[{q,s,x:1}]}))});
let st=exempel(),R=[],A=[],IX=[],AIX=new Map(),val=null,kr=null,plats=[],akt=null,rikt=0,undo=null,redig=null,fler=0;
const spara=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const lasin=()=>{try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&Array.isArray(x.lat)&&!forstaEx(x))return gammal(x)}catch{}return null},
  // tomt, eller ett tidigare exempel som ingen har ändrat: visa exemplet i stället
  forstaEx=x=>{const F=[...(x.egna||[]),...x.lat.flatMap(l=>l.fr)].map(f=>f.s).join();return!F&&!x.vem&&!x.foto||F==='Sundsvall,Tussan,Glasskiosken,Volvo,Lasagne,Spindlar,Nycklarna,Fältskog,Countdown,Bergling,Halmstad,Parton,Norge'&&x.namn==='Anna 50 år'||F==='Fältskog,Countdown,Bergling,Norge,Nirvana,Mercury,Loreen,Parton,Halmstad,Metallica'&&x.namn==='50-årsfesten'},gammal=x=>({...tomt(),...(x.flik?{}:{flik:'lat'}),...x});
const rut=Motor.rut,allaFr=()=>[...st.egna,...st.lat.flatMap(l=>l.fr)],uniq=()=>new Set(allaFr().map(f=>rut(f.s)));
const duger=(s,gammalt)=>{const r=rut(s);return r.length<2?'Svaret behöver minst två bokstäver.':r.length>18?'Svaret är för långt, högst 18 bokstäver.':r!==gammalt&&uniq().has(r)?`${r} finns redan i krysset. Välj ett annat svar.`:''};
const samma=(l,v)=>norm(l.t)===norm(v.t)&&norm(l.a)===norm(v.a);
let sagTid=0;function sag(t,ang){clearTimeout(sagTid);if(t)sagTid=setTimeout(()=>sag(''),ang?12e3:7e3);$('msg').replaceChildren(t,...(ang?[el('button',{type:'button',className:'t',onclick:()=>{st=JSON.parse(undo);fyll();sag('Tillbaka igen.')}},'Ångra')]:[]))}

/* ---------- biblioteket ---------- */
const rad=i=>{const r=R[i],ai=[r[1]].flat();return{t:r[0],a:A[ai[0]][0],ai:ai[0],med:ai.slice(1).map(x=>A[x][0]),y:r[2]||0,f:r[3]||0,l:r[4]||0,sp:r[5]||'',yt:r[6]||'',alb:r[7]||'',w:r[8]||[],ev:r[9]||''}};
const ixrad=r=>' '+norm(r[0])+' | '+[r[1]].flat().map(x=>norm(A[x][0]+(A[x][4]?' '+A[x][4]:''))).join(' ')+(r[10]?' '+norm(r[10]):''),visaAntal=()=>{$('sok').placeholder=`Sök bland ${R.length.toLocaleString('sv')} låtar`};
const direktlankar=()=>st.lat.forEach(l=>{if(!spLat(l)){const i=hitta(l);if(i>=0){l.sp=R[i][5]||'';l.yt=R[i][6]||''}}});
// den stora listan laddas i bakgrunden: [artist, titel eller [titel, gäst …], Spotify-nummer, hur känd, år, titel …]. År: 1984 = kontrollerat, 1984.5 = årtiondet kontrollerat, 1984.25 = bara från albumet, okontrollerat, -1984 = bara årtiondet är säkert.. Läggs in i omgångar så att sidan inte fryser.
async function merLatar(){let X;try{const r=await fetch('mer2.json');if(!r.ok)return;X=await r.json()}catch{return}
  let u=performance.now();for(const x of X){for(let j=1;j<x.length;j+=4){const[t,...med]=[x[j]].flat(),v=x[j+3],r=[t,med.length?[x[0],...med]:x[0],Math.abs(v)|0,v<0?16:v%1===.5?8:v&&!(v%1)?1:0,x[j+2],x[j+1]];R.push(r);IX.push(ixrad(r))}if(performance.now()-u>12){await new Promise(f=>setTimeout(f));u=performance.now()}}
  forra=null;visaAntal();direktlankar();spara();ritaQr();if($('sok').value)sok()}
async function bibliotek(){
  try{[R,A]=await Promise.all(['latar.json','artister.json'].map(async f=>{const r=await fetch(f);if(!r.ok)throw 0;return r.json()}))}
  catch{$('traff').textContent='Låtbiblioteket gick inte att läsa in. Ladda om sidan.';return}
  A.forEach((a,i)=>{const k=norm(a[0]);if(!AIX.has(k)||A[AIX.get(k)][2]<a[2])AIX.set(k,i)});
  IX=R.map(ixrad);
  direktlankar();visaAntal();spara();ritaHem();ritaQr();if($('sok').value)sok();merLatar()}
// 16 betyder att bara årtiondet är säkert
const arText=v=>!v.y?'':v.f&16?String((v.y/10|0)*10).slice(2)+'-talet':v.y;
const hitta=l=>{const k=' '+norm(l.t)+' | '+norm(l.a);return IX.findIndex(x=>x===k||x.startsWith(k+' '))};
// allt biblioteket vet om en låt i krysset
const posten=l=>{const k=hitta(l);return k>=0?rad(k):{...l,y:0,f:0,alb:'',w:[],ev:'',ai:AIX.get(norm(l.a)),egen:2}};
// skriver man vidare på samma sökning räcker det att leta bland de förra träffarna
let forra=null;
function leta(q){const T=q.split(' ').map(t=>' '+t),ut=[],F=forra&&q.startsWith(forra.q)?forra.B:null,m=F?F.length:IX.length;
  for(let k=0;k<m;k++){const i=F?F[k]:k,x=IX[i];if(T.every(t=>x.includes(t)))ut.push(i)}
  forra={q,B:ut};if(ut.length<3&&q.length>4){const H=q.split(' '),har=new Set(ut),till=f=>IX.forEach((x,i)=>{if(!har.has(i)&&f(x)){har.add(i);ut.push(i)}});forra=null;
    till(x=>{const h=x.replace(/[ |]/g,'');return H.every(t=>h.includes(t))}); // ihopskrivet eller isärskrivet
    if(!ut.length&&H.length>2)till(x=>{let m=0;for(const t of T)if(!x.includes(t)&&++m>1)return false;return true})} // ett ord fel
  return ut}
function basta(B,q,n){const H=[];for(const i of B){const[t,a]=IX[i].split(' | '),r=R[i],A0=A[[r[1]].flat()[0]],p=(r[4]||0)+A0[2]*.12+(A0[3].la==='Sverige'?8:0)+(t.trim()===q?25+Math.min(35,1.5*(r[4]||0)):t.startsWith(' '+q)?25:(' '+q+' ').startsWith(t+' ')?30:0)+(a===q?40:0)+(r[5]||r[6]?6:0);
    if(H.length===n&&p<=H[n-1][0])continue;let k=H.length;while(k&&H[k-1][0]<p)k--;H.splice(k,0,[p,i]);if(H.length>n)H.pop()}
  return H}
function sok(){const o=$('traff'),q=norm($('sok').value);if(!q){o.replaceChildren();return}if(!IX.length){o.textContent='Hämtar låtarna …';return}
  const n=fler||7,B=leta(q),H=basta(B,q,n);
  o.replaceChildren(...H.map(([,i])=>{const v=rad(i);return el('button',{type:'button',onclick:()=>oppna(v)},el('span',{},el('b',{},v.t),el('small',{},[v.a,...v.med].join(', '))),el('small',{style:'text-align:right'},arText(v),!spLat(v)&&!v.yt&&el('span',{style:'display:block'},'Ingen direktlänk')))}),
    ...(B.length>n?[el('button',{type:'button',className:'mer',onclick:()=>{fler=n+20;sok()}},el('b',{},`Visa fler av ${B.length.toLocaleString('sv')} träffar`))]:[]),
    el('button',{type:'button',onclick:()=>oppna({t:$('sok').value.trim(),a:'',y:0,f:0,sp:'',yt:'',alb:'',w:[],ev:'',egen:1})},el('span',{},el('b',{},B.length?'Hittar du inte rätt? Lägg till en egen låt':`Ingen träff. Lägg till ”${$('sok').value.trim()}” som egen låt`))))}

/* ---------- välja fråga ---------- */
function oppna(v){val=v;redig=null;$('traff').replaceChildren();ritaVal();$('valj').scrollIntoView({block:'nearest'})}
function forslag(v){const i=v.ai??AIX.get(norm(v.a)),art=i==null?null:A[i];let fl=[];if(i!=null)fl=R.filter(r=>[r[1]].flat()[0]===i&&norm(r[0])!==norm(v.t)&&(r[4]||0)>0).sort((x,y)=>y[4]-x[4]).slice(0,8).map(r=>r[0]);return Fragor.forslag(v,art,fl)}
const latAv=v=>st.lat.find(l=>samma(l,v));
function vaxla(v,q,s){const l=latAv(v),r=rut(s),i=l?l.fr.findIndex(f=>rut(f.s)===r&&f.q===q):-1;
  if(i>=0){l.fr.splice(i,1);if(!l.fr.length)st.lat=st.lat.filter(x=>x!==l);andrat();return sag('Frågan togs bort.')}
  const fel=duger(s);if(fel)return sag(fel);
  if(l)l.fr.push({q,s});else st.lat.push({t:v.t,a:v.a,sp:v.sp,yt:v.yt,lank:'',fr:[{q,s}]});andrat();sag(`${r} är med i krysset.`);if(innerWidth<=900)$('msg').append(el('button',{type:'button',className:'t',onclick:()=>$('kryss').scrollIntoView()},'Visa krysset'))}
function ritaVal(){const o=$('valj'),v=val;o.hidden=!v;if(!v)return;const stang=el('button',{type:'button',className:'l',onclick:()=>{val=null;ritaVal();$('sok').value='';fler=0;$('sok').focus()}},'Klar');
  if(v.egen===1){const t=el('input',{id:'et',value:v.t,placeholder:'Låtens namn'}),a=el('input',{id:'ea',placeholder:'Artist eller band'});t.setAttribute('aria-label','Låtens namn');a.setAttribute('aria-label','Artist eller band');
    const f=el('form',{className:'egen',onsubmit:e=>{e.preventDefault();if(!t.value.trim()||!a.value.trim())return sag('Fyll i både låt och artist.');const i=AIX.get(norm(a.value));val={...v,t:t.value.trim(),a:i==null?a.value.trim():A[i][0],ai:i,egen:2};ritaVal();sag(i==null?'Artisten finns inte i biblioteket, så skriv gärna en egen fråga.':'Artisten hittades.')}},t,a,el('button',{},'Fortsätt'));
    return o.replaceChildren(el('h3',{},'Egen låt'),f)}
  const l=latAv(v),har=uniq(),G={};forslag(v).forEach(u=>(G[u.kat]=G[u.kat]||[]).push(u));
  const knapp=u=>{const pa=!!l?.fr.some(f=>f.q===u.q&&rut(f.s)===u.r),dub=!pa&&har.has(u.r);return el('button',{type:'button',className:'f','aria-pressed':pa,onclick:()=>{vaxla(v,u.q,u.s);ritaVal()}},el('i',{},pa?'✓':''),el('span',{},u.q,el('b',{},u.s)),el('small',{},dub?'Redan i krysset':u.niv+(u.saker?' ✓':'')))};
  const eq=el('input',{id:'eq',placeholder:'Egen fråga'}),es=el('input',{id:'es',placeholder:'Svar'});eq.setAttribute('aria-label','Egen fråga');es.setAttribute('aria-label','Svar på egen fråga');
  o.replaceChildren(el('div',{className:'rad'},el('h3',{},v.t,el('small',{style:'display:block;font-size:16px;font-weight:400'},[v.a,arText(v)].filter(Boolean).join(', '))),stang),el('p',{style:'font-size:15px;margin-top:8px'},'Kryssa i en eller flera frågor. ✓ till höger betyder kontrollerad uppgift. Dubbelkolla gärna de andra.'),
    ...Object.entries(G).flatMap(([k,U])=>{const F=U.slice(0,4),M=U.slice(4),x=el('div');x.append(...F.map(knapp));if(M.length)x.append(el('button',{type:'button',className:'t',onclick:e=>{e.target.replaceWith(...M.map(knapp))}},`Visa ${M.length} till`));return[el('h4',{},k),x]}),
    el('h4',{},'Eller skriv själv'),el('form',{className:'egen',onsubmit:e=>{e.preventDefault();if(!eq.value.trim()||!es.value.trim())return sag('Fyll i både fråga och svar.');vaxla(v,eq.value.trim(),es.value.trim());ritaVal()}},eq,es,el('button',{},'Lägg till')))}

/* ---------- egna frågor om en person eller ett par ---------- */
const till=()=>Person.TILL.find(t=>t.id===st.till)||Person.TILL[0],vemA=()=>st.vem.trim()||(till().tva?'Namn 1':till().std),vemB=()=>st.vem2.trim()||'Namn 2',fyllI=m=>Person.text(m,vemA(),vemB());
let etik=[],allaEgna=false,tidE=0;
// namnet på krysset och mallen följer med tillfället tills värden själv väljer något annat
function auto(){const t=till(),tom=!st.vem.trim(),a=tom&&t.id!=='jul'||t.tva&&!st.vem2.trim()?'':t.titel(vemA(),vemB(),st.alder,tom);if(!st.namn.trim()||st.namn===st.auto){st.namn=st.auto=a;$('namn').value=a}}
const andraForm=f=>{const q=el('input',{id:'rq',value:f.q}),s=el('input',{id:'rs',value:f.s});q.setAttribute('aria-label','Fråga');s.setAttribute('aria-label','Svar');
  return el('form',{className:'egen',onsubmit:e=>{e.preventDefault();if(!q.value.trim())return sag('Skriv en fråga.');const fel=duger(s.value,rut(f.s));if(fel)return sag(fel);f.q=q.value.trim();f.s=s.value.trim();delete f.x;redig=null;andrat();sag('Ändrat.')}},q,s,el('button',{},'Spara'))};
function sattSvar(m,s){const i=st.egna.findIndex(f=>f.m===m),f=st.egna[i];if(!s){if(f){st.egna.splice(i,1);andrat()}return''}
  const fel=duger(s,f&&rut(f.s));if(fel)return fel;if(f){if(f.s===s)return'';f.s=s;delete f.x}else st.egna.push({q:fyllI(m),s,m});andrat();return''}
function ritaEgna(){const t=till();etik=[];$('till').replaceChildren(...Person.TILL.map(x=>el('button',{type:'button','aria-pressed':x===t,onclick:()=>{st.till=x.id;allaEgna=false;omEgna();auto();ritaEgna();andrat()}},x.namn)));
  $('vemt').textContent=t.vem;$('vem').value=st.vem;$('vem2').value=st.vem2;$('alder').value=st.alder;$('vem').placeholder=t.tva?'Förnamn':'T.ex. Anna';$('vem2').hidden=!t.tva;$('aldt').hidden=!t.alder;
  const alla=t.G.flatMap(g=>g[1]),har=m=>st.egna.find(f=>f.m===m);let n=0,gomda=0;const syns=m=>allaEgna||n++<10||!!har(m)||!++gomda;
  const G=t.G.flatMap(([r,F])=>{const V=F.filter(([m])=>syns(m));if(!V.length)return[];const h=el('h3',{},fyllI(r));etik.push([h,r]);return[h,...V.map(([m,ex,klar])=>{const f=har(m),q=el('span',{},fyllI(m)),fel=el('small',{className:'felt'});q.id='q'+etik.length;etik.push([q,m]);
      if(klar){const kn=el('button',{type:'button',className:f?'':'l',onclick:()=>{const med=har(m),x=sattSvar(m,med?'':ex);fel.textContent=x;const nu=!!har(m);kn.className=nu?'':'l';kn.textContent=nu?'✓ Med':'Ta med';d.classList.toggle('ok',nu)}},f?'✓ Med':'Ta med'),d=el('div',{className:'fr1 klar'+(f?' ok':'')},el('span',{},q,el('b',{},' '+ex)),kn,fel);return d}
      const i=el('input',{value:f?f.s:'',placeholder:'T.ex. '+ex,autocomplete:'off',spellcheck:false,enterKeyHint:'next'}),l=el('label',{className:'fr1'+(f?' ok':'')},q,i,fel);
      i.onchange=()=>{fel.textContent=sattSvar(m,i.value.trim());l.classList.toggle('ok',!!har(m)&&!fel.textContent)};i.onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();const A=[...$('fardiga').querySelectorAll('input')],nx=A[A.indexOf(i)+1];nx?nx.focus():i.blur()};return l})]});$('fardiga').replaceChildren(...G,...(gomda?[el('button',{type:'button',className:'l',id:'flerE',onclick:()=>{allaEgna=true;ritaEgna()}},`Visa ${gomda} ${gomda>1?'frågor':'fråga'} till`)]:[]));ritaFritt()}
// frågor som värden skrivit själv, och ifyllda frågor från ett annat tillfälle
function ritaFritt(){const F=new Set(till().G.flatMap(g=>g[1].map(x=>x[0])));$('fritt').replaceChildren(...st.egna.flatMap((f,i)=>f.m&&F.has(f.m)?[]:[el('li',{},redig==='e'+i?andraForm(f):el('div',{className:'q'},el('span',{},f.q+' ',el('b',{},f.s)),el('span',{},el('button',{type:'button',className:'t',onclick:()=>{redig='e'+i;ritaFritt();$('rs').focus()}},'Ändra'),el('button',{type:'button',className:'x','aria-label':'Ta bort '+f.q,onclick:()=>{undo=JSON.stringify(st);redig=null;st.egna.splice(i,1);andrat();sag('Frågan togs bort.',1)}},'×'))))]))}
function omEgna(){for(const f of st.egna)if(f.m)f.q=fyllI(f.m)}
function ritaFlik(){$('ex').hidden=!allaFr().some(f=>f.x);document.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===st.flik));$('delE').hidden=st.flik!=='egna';$('delL').hidden=st.flik!=='lat';$('nE').textContent=st.egna.length?` (${st.egna.length})`:'';$('nL').textContent=st.lat.length?` (${st.lat.length})`:''}
document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{st.flik=b.dataset.f;sag('');ritaFlik();spara()});
for(const i of['vem','vem2','alder'])$(i).oninput=()=>{st[i]=i==='alder'?$(i).value.replace(/\D/g,'').slice(0,3):$(i).value;omEgna();auto();for(const[e,m]of etik)e.textContent=fyllI(m);clearTimeout(tidE);tidE=setTimeout(()=>andrat(),250)};
$('nyE').onsubmit=e=>{e.preventDefault();const q=$('nq').value.trim(),s=$('ns').value.trim();if(!q||!s)return sag('Fyll i både fråga och svar.');const fel=duger(s);if(fel)return sag(fel);st.egna.push({q,s,m:''});$('nq').value=$('ns').value='';andrat();sag(`${rut(s)} är med i krysset.`);$('nq').focus()};
// tar bort exemplet men behåller det som värden själv har lagt till
$('ex').querySelector('button').onclick=()=>{undo=JSON.stringify(st);st.egna=st.egna.filter(f=>!f.x);for(const l of st.lat)l.fr=l.fr.filter(f=>!f.x);st.lat=st.lat.filter(l=>l.fr.length);if(st.hem==='FEMTIO')st.hem='';if(st.vem==='Anna'&&!st.egna.length)st.vem=st.alder='';if(st.namn==='Anna 50 år'&&!st.vem)st.namn=st.auto='';
  val=null;allaEgna=false;ritaVal();fyll();const e=st.flik==='egna';sag(allaFr().length?'Exemplet är borta. Det du har lagt till är kvar.':e?'Exemplet är borta. Skriv vem krysset ska handla om.':'Exemplet är borta. Sök efter din första låt.',1);$(e?'vem':'sok').focus()};
$('visaK').onclick=()=>$('kryss').scrollIntoView();

/* ---------- låtlistan ---------- */
function ritaLista(){const n=uniq().size;$('lh').textContent=st.lat.length?`Låtarna i krysset (${st.lat.length})`:'Låtarna i krysset';
  $('lista').replaceChildren(...(st.lat.length?st.lat.map((l,i)=>el('li',{},el('span',{className:'nr'},i+1),el('div',{},el('div',{},el('b',{},l.t),el('small',{},' '+l.a)),...l.fr.map((f,j)=>{
    if(redig===i+'.'+j)return andraForm(f);
    return el('div',{className:'q'},el('span',{},f.q+' ',el('b',{},f.s)),el('button',{type:'button',className:'t',onclick:()=>{redig=i+'.'+j;ritaLista();$('rs').focus()}},'Ändra'))}),
    el('button',{type:'button',className:'t',style:'padding:0;font-size:16px',onclick:()=>{oppna(posten(l))}},'Byt eller lägg till fråga')),
    el('button',{type:'button',className:'x','aria-label':'Ta bort '+l.t,onclick:()=>{undo=JSON.stringify(st);st.lat.splice(i,1);andrat();sag(l.t+' togs bort.',1)}},'×'))):[el('li',{style:'display:block'},'Inga låtar än. Sök efter en låt här ovanför.')]))}

/* ---------- krysset ---------- */
// Först ett snabbt kryss, sedan letar programmet vidare i bakgrunden efter ett med fler korsningar.
let letar=null,letTid=0;
function avbryt(){clearTimeout(letTid);letar=null}
function klarNu(){if(!letar)return;const L=letar.bast();avbryt();lagg(L);ritaKryss();ritaHem();spara()}
// st.sig är läggningen: ord, x, y, riktning. Den återanvänds så länge svaren är desamma.
function sparad(ord){const d=(st.sig||'').split(',');if(st.v!==2&&!Object.keys(st.los).length||d.length!==ord.length*4)return null;const L=[];for(let i=0;i<d.length;i+=4)L.push({w:d[i],x:+d[i+1],y:+d[i+2],d:+d[i+3]});return L.every(p=>ord.includes(p.w))?L:null}
function rakna(nytt,behall){avbryt();stangByten();const ord=[...uniq()];kr=null;plats=[];if(!ord.length)return;const L=!nytt&&sparad(ord);
  if(L){lagg(L);const alla=[...ord.join('')],behov=[...rut(st.hem)],racker=b=>alla.filter(x=>x===b).length>=behov.filter(x=>x===b).length;if(behall||!kr.hem.saknas.some(racker))return}
  const s=Motor.sokare(ord,st.seed,st.hem);s.steg(90);lagg(s.bast());if(ord.length<3)return;letar=s;let kvar=ord.length<8?500:ord.length<16?1500:2500;
  const vidare=()=>{if(letar!==s)return;const t=performance.now();s.steg(14);kvar-=Math.max(14,performance.now()-t);if(kvar>0)letTid=setTimeout(vidare,4);else klarNu()};letTid=setTimeout(vidare,30)}
function lagg(L){kr=Motor.fran(L,[...uniq()],st.hem);st.v=2;
  const M=new Map();st.egna.forEach(f=>M.set(rut(f.s),{l:null,i:-1,f}));st.lat.forEach((l,i)=>l.fr.forEach(f=>M.set(rut(f.s),{l,i,f})));plats=kr.L.map(p=>({...p,...M.get(p.w)}));
  const sig=kr.L.map(p=>[p.w,p.x,p.y,p.d]).join();if(st.sig!==sig){st.sig=sig;st.los={}}}
const nycklar=p=>[...p.w].map((_,i)=>(p.x+(p.d?0:i))+','+(p.y+(p.d?i:0)));
const ledtext=p=>{const{l,i,f}=p,n=Motor.langd(f.s);let u=st.titlar||!l?f.q:`Låt ${i+1}. ${f.q}`;if(st.titlar&&l){const v=[rut(l.t).includes(p.w)?'':l.t,rut(l.a).includes(p.w)?'':l.a].filter(Boolean).join(', ');if(v)u+=` (${v})`}return u+(n?` [${n}]`:'')};
function ritaKryss(){const o=$('rutnat'),los=st.vy==='los',svar=st.vy==='svar';document.querySelectorAll('[data-v].x,.flik [data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st.vy));
  $('ratta').hidden=$('rensa').hidden=!los;$('nytt').hidden=los||!kr;$('tips').hidden=los||!st.lat.length;$('titl').hidden=!st.lat.length;if(los)stangByten();$('fragor').dataset.v=st.vy;
  $('varn').textContent=kr?.kvar.length?`Får inte plats: ${kr.kvar.join(', ')}. Tryck på ”Lägg om krysset”, eller byt till ett svar som delar fler bokstäver med de andra.`:'';
  $('matt').textContent=kr?`${kr.L.length} svar, ${kr.antal} rutor och ${kr.kors} korsningar.${letar?' Letar efter fler korsningar …':''}`:'';
  ritaGast();ritaUt();if(!kr){o.style.cssText='';o.replaceChildren(el('p',{style:'padding:24px 0'},'Krysset ritas här när du har fyllt i din första fråga. ',el('button',{type:'button',className:'t',style:'padding:0',onclick:borjaOm},'Visa ett exempel')));$('hrad').replaceChildren();$('fragor').replaceChildren();return}
  const B=[];for(let y=0;y<kr.H;y++)for(let x=0;x<kr.W;x++){const k=x+','+y,q=kr.celler[k];if(!q){B.push(el('span'));continue}const h=kr.hem.ut.indexOf(k),c=el('div',{className:'c'+(h>=0?' h':'')});c.dataset.k=k;
    if(q.nr)c.append(el('span',{className:'n'},q.nr));if(svar)c.append(q.b);if(los){const i=el('input',{maxLength:2,value:st.los[k]||'',autocomplete:'off',spellcheck:false});i.setAttribute('autocapitalize','characters');i.setAttribute('aria-label',`Ruta ${x+1}, rad ${y+1}`);i.dataset.k=k;c.append(i)}if(h>=0)c.append(el('span',{className:'s'},h+1));B.push(c)}
  o.replaceChildren(...B);o.insertAdjacentHTML('beforeend',linjer());storlek();ritaHrad();
  const L=d=>plats.filter(p=>p.d===d).sort((a,b)=>a.nr-b.nr),lista=(t,P)=>el('div',{},el('h3',{},t),el('ol',{},...P.map(p=>{const e=el('li',{},el('b',{},p.nr),el('span',{},ledtext(p),svar&&el('small',{},' '+p.w)));e.dataset.p=plats.indexOf(p);return e})));
  $('fragor').replaceChildren(...[['Vågrätt',L(0)],['Lodrätt',L(1)]].filter(x=>x[1].length).map(x=>lista(...x)))}
function ritaHrad(){let j=0;$('hrad').replaceChildren(...(kr&&kr.hem.ut.length?[...st.hem].flatMap(t=>{const n=rut(t).length;if(!n)return[el('span',{className:'gl'})];return Array.from({length:n},()=>{const k=kr.hem.ut[j++],b=rut(t);return el('span',{className:'c h'},el('span',{className:'n'},j),st.vy==='svar'||!k?b:st.vy==='los'?st.los[k]||'':'')})}):[]))}
const linjer=()=>Kod.linjer(kr.celler,kr.W,kr.H);
// rutornas sida blir ett helt antal skärmpunkter, så att alla rutor blir exakt lika stora
function storlek(){if(!kr)return;const o=$('rutnat'),dpr=window.devicePixelRatio||1,plats=$('yta').clientWidth-6,s=Math.max(st.vy==='los'?24:12,Math.min(42,Math.floor(plats*dpr/kr.W)/dpr));o.style.cssText=`grid-template-columns:repeat(${kr.W},${s}px);grid-auto-rows:${s}px;font-size:${s*.56}px;margin-left:0`;
  let m=Math.max(0,Math.floor((plats-s*kr.W)/2*dpr)/dpr);const v=(o.getBoundingClientRect().left+$('yta').scrollLeft)*dpr;m+=(Math.round(v)-v)/dpr;o.style.marginLeft=m+'px';const p=o.querySelector('path');if(p)p.style.strokeWidth=2*Math.max(1,Math.round(dpr*.7))/dpr+'px'}
function ritaHem(){const o=$('hinfo');o.className='';if(!kr||!kr.hem.saknas.length){o.replaceChildren(kr&&kr.hem.ut.length?'Ordet är gömt i de gula rutorna.':'');return}
  const s=kr.hem.saknas,finns=[...uniq()].join(''),har=uniq();o.className='v';const tips=[];
  if(IX.length)for(const b of s)for(const l of st.lat){if(tips.length>3)break;const v=posten(l),u=forslag(v).find(u=>u.r.includes(b)&&!har.has(u.r)&&!tips.some(t=>t[1].r===u.r));if(u)tips.push([v,u])}
  o.replaceChildren(el('b',{},s.length>1?`Bokstäverna ${s.join(', ')} räcker inte till. `:finns.includes(s[0])?`Det behövs ett ${s[0]} till. `:`Bokstaven ${s[0]} finns inte i något svar. `),tips.length?'Förslag att lägga till:':'Lägg till ett svar som innehåller den.',...tips.map(([v,u])=>el('button',{type:'button',className:'t',onclick:()=>{vaxla(v,u.q,u.s)}},`${u.s} (${v.t})`)),el('span',{style:'display:block'},'Annars står bokstaven redan ifylld i det hemliga ordet.'))}

/* ---------- förslag på byten ---------- */
let bytTid=0,nej=new Set();
function stangByten(){clearTimeout(bytTid);$('byten').hidden=true;$('byten').replaceChildren()}
const antal=(n,en,fl)=>`${n} ${n===1?en:fl}`,TAL=['','ett','två','tre','fyra'];
const siffror=k=>{const r=k.rutor?antal(Math.abs(k.rutor),'ruta','rutor')+(k.rutor<0?' färre':' fler'):'';return k.kors>0?antal(k.kors,'korsning','korsningar')+' till'+(r?', '+r:''):k.kors===0?'Lika många korsningar'+(r?', '+r:''):'Ger mest tillsammans med de andra'};
// kör ett arbete i små bitar så att sidan inte fryser
function arbeta(S,mat,klart){const steg=()=>{const t=performance.now();let mer=true;while(mer&&performance.now()-t<24)mer=S.steg();if(mer){mat.value=S.del();bytTid=setTimeout(steg,0)}else klart()};bytTid=setTimeout(steg,30)}
// sagt: rad överst om vad som nyss hände. kvar: förslag som redan visas och ska räknas om
function foreslaByten(sagt,kvar){if(!kr)return sag('Fyll i minst en fråga först.');klarNu();stangByten();const o=$('byten');o.hidden=false;const rub=sagt?[sagt]:[];
  if(!IX.length)return o.replaceChildren('Låtbiblioteket är inte inläst än. Försök igen om en stund.');
  const ord=[...uniq()],mat=el('progress',{max:1,value:0}),slut=()=>el('div',{className:'rad'},el('button',{type:'button',className:'l',onclick:stangByten},'Stäng'));mat.setAttribute('aria-label','Provar byten');
  const lista=(B,kand)=>{if(!B.length)return o.replaceChildren(...rub,el('p',{},(sagt?'Jag hittar inget mer byte':'Jag hittar inget byte')+' som ger fler korsningar. Lägg till en fråga eller låt om du vill ha fler.'),slut());
    const S=provaByten(B,kr,ord,st.hem,kand);arbeta(S,mat,()=>visa(B,S.svar()))};
  const visa=(B,{var:V,alla})=>{const bra=k=>k&&k.ok&&k.kors>0;if(kvar&&!V.some(bra)&&!bra(alla))return foreslaByten(sagt); // resten hjälper inte längre: leta nya
    if(!bra(alla)&&!V.every(bra)){const h=B.map((_,i)=>i).filter(i=>bra(V[i]));if(!h.length)return lista([]);if(h.length<B.length)return lista(h.map(i=>B[i]),h.map(i=>V[i]))}
    const byt=(N,k)=>{undo=JSON.stringify(st);for(const b of N){const f=st.lat.flatMap(l=>l.fr).find(f=>rut(f.s)===b.w);f.q=b.u.q;f.s=b.u.s}st.sig=k.L.map(p=>[p.w,p.x,p.y,p.d]).join();st.los={};st.v=2;andrat(true);
      foreslaByten(el('p',{style:'font-weight:600'},`Bytt till ${N.map(b=>b.u.r).join(', ')}. Krysset har nu ${antal(kr.kors,'korsning','korsningar')} och ${kr.antal} rutor. `,el('button',{type:'button',className:'t',onclick:()=>{st=JSON.parse(undo);fyll()}},'Ångra')),B.filter(b=>!N.includes(b)))};
    const rader=B.map((b,i)=>{const p=plats.find(p=>p.w===b.w);return el('li',{},el('div',{},el('b',{},`${b.w} → ${b.u.r}`),el('small',{},`Låt ${p.i+1}, ${p.l.t}. ${b.u.q}${b.u.saker?'\u00a0✓':''}`),el('small',{className:'ger'},(bra(alla)?'Bara det här: ':'')+(bra(alla)?siffror(V[i]).replace(/^[LG]/,x=>x.toLowerCase()):siffror(V[i])))),
      el('div',{className:'kn'},V[i].ok&&el('button',{type:'button','aria-label':`Byt till ${b.u.r}`,onclick:()=>byt([b],V[i])},'Byt'),el('button',{type:'button',className:'t','aria-label':`Nej tack till ${b.u.r}`,onclick:()=>{nej.add(b.w+'>'+b.u.r);foreslaByten(null,B.filter(x=>x!==b))}},'Nej tack')))});
    o.replaceChildren(...rub,el('h3',{},'Byten som ger fler korsningar'),el('ul',{},...rader),el('div',{className:'rad'},bra(alla)&&el('button',{type:'button',onclick:()=>byt(B,alla)},`Byt alla ${TAL[B.length]}`),bra(alla)&&el('span',{className:'ger'},`Tillsammans: ${siffror(alla)}`),el('button',{type:'button',className:'l',onclick:stangByten},'Stäng')))};
  o.replaceChildren(...rub,el('p',{},kvar&&kvar.length?'Räknar om …':'Provar andra frågor om samma låtar …'),mat);
  if(kvar&&kvar.length)return lista(kvar);
  const har=uniq(),val=ord.map(w=>{const p=plats.find(p=>p.w===w),U=p?.l?forslag(posten(p.l)):[];
    // egna och ändrade frågor lämnas i fred
    return{w,alt:U.some(u=>u.q===p.f.q&&u.r===w)?U.filter(u=>!har.has(u.r)&&u.r.length<16):[]}}),S=letaByten(val,kr,ord,st.hem,nej);
  arbeta(S,mat,()=>{const P=S.paket(),E=S.en(),B=P&&(!E.length||P.kors>=E[0].kors)?[...P.byten]:[];for(const k of E)if(B.length<3&&!B.some(b=>b.w===k.w||b.u.r===k.u.r))B.push({w:k.w,u:k.u});lista(B,[...B.map(b=>S.enskild(b)),P&&B.length===P.byten.length&&P.byten.every(b=>B.includes(b))?P:null])})}
$('tips').onclick=()=>{nej=new Set();foreslaByten();$('byten').scrollIntoView({block:'nearest'})};

/* ---------- lösa på skärmen ---------- */
const ruta=k=>$('rutnat').querySelector(`input[data-k="${k}"]`);
function marka(p){akt=p;const S=new Set(p?nycklar(p):[]);document.querySelectorAll('#rutnat .c').forEach(c=>c.classList.toggle('m',S.has(c.dataset.k)));document.querySelectorAll('#fragor li').forEach(l=>l.classList.toggle('m',p&&plats[l.dataset.p]===p))}
function valjRuta(k,byt){const P=plats.filter(p=>nycklar(p).includes(k));if(!P.length)return;if(byt&&P.length>1)rikt=1-rikt;const p=P.find(p=>p.d===rikt)||P[0];rikt=p.d;marka(p)}
function steg(k,n){if(!akt)return;const N=nycklar(akt),i=N.indexOf(k)+n;if(N[i])ruta(N[i])?.focus()}
let sist=null;$('rutnat').addEventListener('pointerdown',e=>{const k=e.target.dataset?.k;if(st.vy==='los'&&k){valjRuta(k,sist===k&&document.activeElement===e.target);sist=k}});
$('rutnat').addEventListener('focusin',e=>{const k=e.target.dataset.k;if(!akt||!nycklar(akt).includes(k))valjRuta(k);sist=k;e.target.select?.()});
$('rutnat').addEventListener('input',e=>{if(letar){avbryt();ritaGast()}$('matt').textContent=$('matt').textContent.replace(/ Letar.*/,'');const i=e.target,k=i.dataset.k,b=rut(i.value).slice(-1);i.value=b;if(b)st.los[k]=b;else delete st.los[k];i.parentNode.classList.remove('fel');spara();ritaHrad();if(b)steg(k,1);
  if(Object.keys(kr.celler).every(k=>st.los[k]===kr.celler[k].b))sagKlart('Allt rätt! '+(kr.hem.ut.length&&!kr.hem.saknas.length?`Det hemliga ordet är ${st.hem.toLocaleUpperCase('sv')}.`:''))});
$('rutnat').addEventListener('keydown',e=>{const k=e.target.dataset.k;if(!k)return;const[x,y]=k.split(',').map(Number),D={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
  if(D){e.preventDefault();const t=(x+D[0])+','+(y+D[1]);if(ruta(t)){rikt=D[1]?1:0;akt=null;ruta(t).focus()}}else if(e.key==='Backspace'&&!e.target.value){e.preventDefault();steg(k,-1)}});
const sagKlart=t=>{const o=$('varn');o.textContent=t;o.style.background='#cfeecb'};
$('fragor').onclick=e=>{const l=e.target.closest('li');if(!l||st.vy!=='los')return;const p=plats[l.dataset.p];rikt=p.d;marka(p);const N=nycklar(p);ruta(N.find(k=>!st.los[k])||N[0]).focus()};
$('ratta').onclick=()=>{let f=0,t=0;document.querySelectorAll('#rutnat input').forEach(i=>{const x=st.los[i.dataset.k],fel=!!x&&x!==kr.celler[i.dataset.k].b;i.parentNode.classList.toggle('fel',fel);f+=fel;t+=!x});$('varn').style.background='';$('varn').textContent=f?`${f} ${f>1?'rutor är':'ruta är'} fel.`:t?`Inga fel så här långt. ${t} ${t>1?'rutor':'ruta'} kvar.`:'Allt rätt!'};
$('rensa').onclick=()=>{st.los={};$('varn').textContent='';spara();ritaKryss()};

/* ---------- QR-koder ---------- */
// Varje kod ska helst gå till själva låten. Saknas den i vald tjänst används den andra, och först därefter en sökning.
const spLat=l=>l.sp&&!l.sp.startsWith('a:'),spL=l=>['https://open.spotify.com/track/'+l.sp,'Öppnar låten i Spotify'],ytL=l=>['https://www.youtube.com/watch?v='+l.yt,'Öppnar låten på YouTube'];
const lank=l=>{if(l.lank)return[l.lank,'Öppnar din egen länk'];const s=encodeURIComponent(l.t+' '+l.a);if(st.tj==='yt'?l.yt:!spLat(l)&&l.yt)return ytL(l);if(spLat(l))return spL(l);
  if(st.tj==='yt')return['https://www.youtube.com/results?search_query='+s,'Öppnar en sökning, tryck på rätt låt',1];return l.sp?['https://open.spotify.com/album/'+l.sp.slice(2),'Öppnar singeln, tryck på låten',1]:['https://open.spotify.com/search/'+s,'Öppnar en sökning, tryck på rätt låt',1]};
const qr=u=>{const q=qrcode(0,'M');q.addData(u);q.make();return q.createSvgTag({cellSize:1,margin:2,scalable:true})};
function ritaQr(){document.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===st.tj));const L=st.lat.map(lank),d=L.filter(x=>!x[2]).length;
  $('qdel').hidden=!st.lat.length;$('qinfo').textContent=st.lat.length?(d===st.lat.length?d===1?'Koden går hela vägen till låten.':`Alla ${d} koder går hela vägen till låten.`:`${d} av ${st.lat.length} koder öppnar låten direkt. För de andra: klistra in låtens länk, så går den koden också hela vägen.`):'Här kommer en kod för varje låt i krysset.';
  $('koder').replaceChildren(...st.lat.map((l,i)=>{const[u,t]=L[i],a=el('a',{href:u,target:'_blank',rel:'noopener','aria-label':'Öppna '+l.t});a.innerHTML=qr(u);const n=el('input',{id:'k'+i,value:l.lank,placeholder:'Klistra in egen låtlänk',spellcheck:false});n.setAttribute('aria-label','Egen länk till '+l.t);
    n.onchange=()=>{const v=n.value.trim(),m=v.match(/spotify:track:([A-Za-z0-9]{22})/)||v.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/([A-Za-z0-9]{22})/i);let u='';if(m)u='https://open.spotify.com/track/'+m[1];else if(v)try{const x=new URL(v);if(x.protocol==='https:'&&v.length<300)u=x.href}catch{}if(v&&!u){n.value=l.lank;$('qinfo').textContent='Det där är ingen låtlänk. Den ska börja med https://';return}l.lank=u;spara();ritaQr()};
    return el('li',{},a,el('div',{},el('span',{className:'nr'},'Låt '+(i+1)),el('b',{style:'display:block;margin-top:6px;line-height:1.2'},l.t),el('small',{},l.a),el('small',{},t)),n)}))}

/* ---------- utskriften: mall, foto och PDF ---------- */
let ned;const claudeSida=!!window.claude?.use;if(claudeSida)window.claude.use('downloads').then(x=>{ned=x;if(!x)$('pdf').hidden=$('pdf2').hidden=true}).catch(()=>{$('pdf').hidden=$('pdf2').hidden=true});
const mallNr=()=>{const id=st.mall||(st.egna.length?st.till==='fodelsedag'&&st.alder&&+st.alder<13?'kalas':till().mall:'fest');return Math.max(0,Mall.TEMA.findIndex(t=>t.id===id))};
const autoUnder=()=>{const t=till(),a=st.egna.length?t.under||(st.vem.trim()?`Hur väl känner du ${t.tva&&st.vem2.trim()?vemA()+' och '+vemB():vemA()}?`:'Fyll i svaren.'):'';return a&&st.lat.length?a+' Lyssna på låtarna och fyll i svaren.':a||'Lyssna på låtarna och fyll i svaren.'};
const adress=()=>claudeSida||location.protocol!=='https:'?'':location.host+location.pathname.replace(/(index\.html|\/)$/,'').replace(/\/$/,'');
let sida=0,utTid=0,syns=false,beskuren='';
const fragDel=d=>plats.filter(p=>p.d===d).sort((a,b)=>a.nr-b.nr).map(p=>({nr:p.nr,text:ledtext(p)}));
const utData=mall=>({namn:st.namn,under:st.under.trim()||autoUnder(),foto:beskuren,mall,kr,vagr:fragDel(0),lodr:fragDel(1),hem:st.hem,facit:st.facit,latlista:st.latlista,koder:st.lat.map((l,i)=>{const[u,,s]=lank(l);return{nr:i+1,t:l.t,a:l.a,url:u,sok:s}}),gast:st.kod&&!claudeSida&&gkod?gastlank().split(/(?<=#)/):null,fot:'Gjort med Musikkryss'+(adress()?' på '+adress():'')});
// förhandsvisningen ritas när den syns, och en miniatyr i taget så att sidan inte hackar
function ritaUt(){clearTimeout(utTid);$('under').placeholder=autoUnder();$('latl').hidden=!st.lat.length;$('kodl').hidden=claudeSida;if(!syns||letar)return;utTid=setTimeout(ritaMallar,260)}
async function ritaMallar(){const nr=mallNr(),T=Mall.TEMA;if(!kr){$('blad').replaceChildren(el('p',{},'Här visas utskriften när du har fyllt i din första fråga.'));$('sidor').replaceChildren();$('mallar').hidden=true;return}$('mallar').hidden=false;
  const mitt=utTid,visa=async i=>{try{await Mall.typsnitt(i)}catch{return null}return mitt===utTid&&kr?Mall.sidor(utData(i)):null};
  const S=await visa(nr);if(!S)return;sida=Math.min(sida,S.length-1);$('blad').innerHTML=Mall.svg(S[sida].ops,`${S[sida].n} i mallen ${T[nr].namn}`);
  $('sidor').replaceChildren(...S.map((s,i)=>el('button',{type:'button','aria-pressed':i===sida,onclick:()=>{sida=i;ritaMallar()}},s.n)));
  [...$('mallar').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===nr));
  for(let i=0;i<T.length;i++){await new Promise(f=>setTimeout(f,15));const M=i===nr?S:await visa(i);if(mitt!==utTid)return;if(M)$('mallar').children[i].firstChild.innerHTML=Mall.svg(M[0].ops,T[i].namn)}}
$('mallar').replaceChildren(...Mall.TEMA.map(t=>el('button',{type:'button','aria-pressed':false,onclick:()=>{st.mall=t.id;sida=0;spara();ritaGast();clearTimeout(utTid);utTid=setTimeout(ritaMallar,0)}},el('span',{}),t.namn)));
const synare=new IntersectionObserver(E=>{syns=E.some(e=>e.isIntersecting);if(syns)ritaUt()},{rootMargin:'500px'});synare.observe($('utskrift'));
// fotot förminskas och stannar i webbläsaren. fp: läge i sidled, höjdled och zoom, 0–100
async function beskar(){const b=$('fval');b.hidden=!st.foto;$('fbort').hidden=!st.foto;$('fvalj').textContent=st.foto?'Byt foto':'Lägg till foto';['fx','fy','fz'].forEach((i,j)=>$(i).value=st.fp[j]);if(!st.foto){beskuren='';return ritaUt()}
  try{const i=new Image;i.src=st.foto;await i.decode();const c=el('canvas',{width:640,height:640}),s=Math.min(i.width,i.height)/(1+st.fp[2]/50),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,640,640);x.drawImage(i,(i.width-s)*st.fp[0]/100,(i.height-s)*st.fp[1]/100,s,s,0,0,640,640);beskuren=c.toDataURL('image/jpeg',.86)}catch{st.foto=beskuren='';b.hidden=true}ritaUt()}
$('fvalj').onclick=()=>$('fil').click();
$('fil').onchange=async()=>{const f=$('fil').files[0];$('fil').value='';if(!f)return;try{const i=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,1000/Math.max(i.width,i.height)),c=el('canvas',{width:Math.round(i.width*k),height:Math.round(i.height*k)}),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);st.foto=c.toDataURL('image/jpeg',.84);st.fp=[50,40,0];spara();beskar()}catch{sag('Bilden gick inte att öppna. Prova en annan, helst JPG eller PNG.')}};
$('fbort').onclick=()=>{st.foto='';spara();beskar()};
['fx','fy','fz'].forEach((i,j)=>{$(i).oninput=()=>{st.fp[j]=+$(i).value;clearTimeout(tidE);tidE=setTimeout(()=>{spara();beskar()},60)}});
$('under').oninput=()=>{st.under=$('under').value;spara();ritaUt()};
for(const i of['facit','latlista','kod'])$(i).onchange=()=>{st[i]=$(i).checked;spara();ritaUt()};
document.querySelectorAll('[data-p]').forEach(b=>{if(b.tagName==='BUTTON')b.onclick=()=>{st.format=b.dataset.p;spara();ritaFormat()}});
function ritaFormat(){document.querySelectorAll('button[data-p]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===st.format))}
$('pdf').onclick=$('pdf2').onclick=async()=>{klarNu();if(!kr)return sag('Fyll i minst en fråga först.');const B=[$('pdf'),$('pdf2')];B.forEach(b=>{b.disabled=true;b.textContent='Skapar PDF …'});
  try{await Mall.ladda();const fil=await Mall.pdf(utData(mallNr()),st.format),namn=(st.namn.replace(/&/g,' och ').replace(/[^\p{L}\p{N} -]/gu,'').replace(/ +/g,' ').trim()||'Musikkryss')+'.pdf';
    if(claudeSida){if(!ned)throw{code:'unavailable'};await ned.save({filename:namn,data:fil})}else{const a=el('a',{href:URL.createObjectURL(fil),download:namn});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)}sag('PDF:en är klar.')}
  catch(e){sag(e?.code==='declined'?'Du valde att inte spara.':e?.code==='host_unavailable'?'Appen kan inte spara filer. Öppna sidan i en webbläsare i stället.':'Det gick inte att skapa PDF:en just nu. Försök igen.')}
  B.forEach(b=>{b.disabled=false;b.textContent='Spara som PDF'})};

/* ---------- gästerna löser i sina egna mobiler ---------- */
// Hela krysset ligger i länken (se kod.js), så inget sparas på någon server och svaren följer inte med.
const paClaude=!!window.claude?.use;let gkod='';
function gastkod(){if(!kr)return'';let j=0;const hem=kr.hem.ut.length?[...st.hem].flatMap(t=>{const n=rut(t);return n?[...n].map(b=>{const k=kr.hem.ut[j++];if(!k)return b;const[x,y]=k.split(',').map(Number);return{x,y}}):[null]}):[];
  return Kod.packa({namn:st.namn.trim(),mall:mallNr(),hem,ord:plats.map(p=>({w:p.w,x:p.x,y:p.y,d:p.d,lat:st.titlar||!p.l?0:p.i+1,text:ledtext(p).replace(/^Låt \d+\. /,'')}))})}
const gastlank=()=>new URL('gast.html',location.href.split('#')[0]).href+'#'+gkod;
function gastQr(){const[a,b]=gastlank().split('#'),q=qrcode(0,b.length>400?'L':'M');q.addData(a+'#');q.addData(b,'Alphanumeric');q.make();return q.createSvgTag({cellSize:1,margin:4,scalable:true})}
function ritaGast(){const vantar=!!letar;gkod=vantar?'':gastkod();for(const i of['gstor','gkop'])$(i).hidden=paClaude;$('gprov').disabled=$('gstor').disabled=$('gkop').disabled=!gkod;
  const lj=st.lat.length?', och du spelar låtarna i ordning':'';if(paClaude)$('gtext').textContent='Varje gäst får krysset i sin egen mobil genom att skanna en kod'+lj+'. Koden slås på när Musikkryss ligger på en egen hemsida. Så länge kan du prova hur det blir för gästerna.';
  else{$('gtext').textContent='Visa koden på en skärm eller skicka länken. Varje gäst får krysset i sin egen mobil'+lj+'. Frågorna följer med i länken, men inte svaren eller fotot. Ändrar du krysset blir det en ny kod.';$('gkod').innerHTML=gkod?gastQr():''}$('gmsg').textContent=''}
$('gstor').onclick=()=>{$('snamn').textContent=st.namn||'Musikkryss';$('skod').innerHTML=gastQr();$('stor').showModal()};
$('gkop').onclick=async()=>{try{await navigator.clipboard.writeText(gastlank());$('gmsg').textContent='Länken är kopierad. Klistra in den i ett meddelande till gästerna.'}catch{$('gmsg').textContent=gastlank()}};
$('gprov').onclick=()=>{const f=el('iframe',{title:'Gästernas kryss',src:'gast.html#'+gkod});$('prov').querySelector('iframe').replaceWith(f);$('prov').showModal()};
document.querySelectorAll('dialog').forEach(d=>{d.querySelector(':scope>button').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()}});

/* ---------- övrigt ---------- */
function andrat(behall){rakna(false,behall);ritaFlik();ritaFritt();ritaLista();ritaKryss();ritaHem();ritaQr();spara()}
function fyll(){$('namn').value=st.namn;$('hem').value=st.hem;$('titlar').checked=st.titlar;$('under').value=st.under;for(const i of['facit','latlista','kod'])$(i).checked=st[i];ritaFormat();ritaEgna();andrat();beskar()}
let tid;$('sok').oninput=()=>{clearTimeout(tid);fler=0;tid=setTimeout(sok,90)};
$('namn').oninput=()=>{st.namn=$('namn').value;spara();ritaGast();ritaUt()};
$('hem').oninput=()=>{st.hem=$('hem').value;clearTimeout(tid);tid=setTimeout(()=>{rakna();ritaKryss();ritaHem();spara()},200)};
$('titlar').onchange=()=>{st.titlar=$('titlar').checked;ritaKryss();spara()};
$('nytt').onclick=()=>{st.seed++;rakna(true);ritaKryss();ritaHem();spara()};
const borjaOm=()=>{undo=JSON.stringify(st);st={...exempel(),tj:st.tj,flik:st.flik,format:st.format};val=null;allaEgna=false;ritaVal();fyll();sag('Nu visas exemplet igen.',1)};
$('om').onclick=()=>{borjaOm();$('bygg').scrollIntoView({block:'nearest'})};
document.querySelectorAll('.flik [data-v]').forEach(b=>b.onclick=()=>{klarNu();st.vy=b.dataset.v;akt=null;$('varn').style.background='';ritaKryss();spara()});
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{st.tj=b.dataset.t;ritaQr();spara()});
const ro=new ResizeObserver(storlek);ro.observe($('yta'));
const h=window.claude?.hot;h?.snapshot?.(()=>st);
const start=d=>{const sparat=d&&Array.isArray(d.lat)?gammal(d):lasin();if(sparat)st=sparat;fyll();bibliotek()};
h?.ready?h.ready(start):start(h?.data);
}
