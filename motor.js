// Motorn: gör om svar till rutor, lägger krysset och väljer rutor till det hemliga ordet.
// Krysset byggs girigt med många slumpade försök, och det bästa försöket vinner.
const Motor=(()=>{
const SPEC={'Æ':'Ä','Ø':'Ö','ß':'SS','Đ':'D','Ł':'L','Þ':'TH','Œ':'OE'};
// "Sven-Ingvars" -> SVENINGVARS, "Beyoncé" -> BEYONCE. Å, Ä och Ö får stå kvar.
function rut(s){let u='';for(let c of String(s).normalize('NFC').replace(/ß/g,'SS').toLocaleUpperCase('sv')){c=SPEC[c]||c;if(/^[A-ZÅÄÖ0-9]+$/.test(c)){u+=c;continue}c=c.normalize('NFD').replace(/[\u0300-\u036f]/g,'');if(/^[A-Z]+$/.test(c))u+=c}return u}
// ordlängder när svaret är flera ord: "Wake Me Up" -> "4+2+2"
function langd(s){const d=String(s).split(/[\s\-–\/&+.,:;!?()"”“]+/).map(x=>rut(x).length).filter(Boolean);return d.length>1?d.join('+'):''}
function rnd(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// Sökaren letar efter krysset med så få rutor som möjligt. Rutor = alla bokstäver minus korsningar,
// så flest korsningar vinner. Bland lika bra kryss vinner det där flest ord korsar minst två andra och som är mest samlat.
// Den lyfter bort några ord i taget, lägger tillbaka dem på bättre platser och behåller det som blir bättre.
// start: ett färdigt kryss att utgå från. alt: andra svar som varje ord får bytas mot, högst mest byten.
function sokare(ord,seed=1,hem='',start=null,alt=null,mest=4){
  const n=ord.length,N=120,R=rnd(seed*7919+n),B=new Uint8Array(N*N),C=new Uint8Array(N*N),kod=new Map(),kd=c=>{if(!kod.has(c))kod.set(c,kod.size+1);return kod.get(c)};
  const Q=ord.map((o,i)=>[o,...(alt?alt[i]:[])].map(q=>Uint8Array.from([...q].map(kd)))),V=new Uint8Array(n),namn=i=>V[i]?alt[i][V[i]-1]:ord[i],w=Q.map(q=>q[0]),len=w.map(o=>o.length),valj=(i,v)=>{V[i]=v;w[i]=Q[i][v];len[i]=w[i].length},lang=Math.max(...len),sum=len.reduce((a,b)=>a+b,0),bred=Math.max(lang,Math.ceil(Math.sqrt(sum*2.6)),9);
  const X=new Int16Array(n),Y=new Int16Array(n),D=new Uint8Array(n),P=new Uint8Array(n),fall=new Uint8Array(n);let max=bred,rutor=0,x0,x1,y0,y1;
  const behov=new Map();for(const b of rut(hem)){const k=kod.get(b);if(k)behov.set(k,(behov.get(k)||0)+1)}const antal=new Int16Array(kod.size+1);
  const satt=(i,x,y,d)=>{const s=d?N:1;let k=y*N+x;for(let a=0;a<len[i];a++,k+=s){if(!C[k]){B[k]=w[i][a];rutor++;antal[B[k]]++}C[k]|=1<<d}X[i]=x;Y[i]=y;D[i]=d;P[i]=1};
  const lyft=i=>{const d=D[i],s=d?N:1;let k=Y[i]*N+X[i];for(let a=0;a<len[i];a++,k+=s){C[k]&=~(1<<d);if(!C[k]){rutor--;antal[B[k]]--;B[k]=0}}P[i]=0};
  const ram=()=>{x0=y0=N;x1=y1=0;for(let i=0;i<n;i++)if(P[i]){const d=D[i],l=len[i]-1;if(X[i]<x0)x0=X[i];if(Y[i]<y0)y0=Y[i];if(X[i]+(d?0:l)>x1)x1=X[i]+(d?0:l);if(Y[i]+(d?l:0)>y1)y1=Y[i]+(d?l:0)}};
  // antal korsningar om ord i läggs här, eller -1 om det inte går
  const kan=(i,x,y,d)=>{const l=len[i],ex=x+(d?0:l-1),ey=y+(d?l-1:0);if(x<2||y<2||ex>N-3||ey>N-3)return -1;if(Math.max(x1,ex)-Math.min(x0,x)>=max||Math.max(y1,ey)-Math.min(y0,y)>=max)return -1;
    const s=d?N:1,t=d?1:N;let k=y*N+x,c=0;if(C[k-s]||C[k+s*l])return -1;for(let a=0;a<l;a++,k+=s){if(C[k]){if(B[k]!==w[i][a]||C[k]&(1<<d))return -1;c++}else if(C[k-t]||C[k+t])return -1}return c};
  const yta=(i,x,y,d)=>{const l=len[i]-1,a=Math.max(x1,x+(d?0:l))-Math.min(x0,x)+1,b=Math.max(y1,y+(d?l:0))-Math.min(y0,y)+1;return a*b*.1+Math.abs(a-b)*.8};
  const basta=(i,brus)=>{let bs=-1e9,bx=-1,by=0,bd=0;const v=w[i];for(let j=0;j<n;j++)if(P[j]){const d=1-D[j],s=D[j]?N:1;let k=Y[j]*N+X[j];for(let b=0;b<len[j];b++,k+=s){if(C[k]===3)continue;const q=B[k];for(let a=0;a<v.length;a++)if(v[a]===q){const x=X[j]+(D[j]?0:b)-(d?0:a),y=Y[j]+(D[j]?b:0)-(d?a:0),c=kan(i,x,y,d);if(c>0){const p=c*10-yta(i,x,y,d)+R()*brus;if(p>bs){bs=p;bx=x;by=y;bd=d}}}}}
    if(bx<0)return false;satt(i,bx,by,bd);ram();return true};
  const poang=()=>{let saknas=0,borta=0,sum=0,byten=0;for(let i=0;i<n;i++){sum+=len[i];if(!P[i])borta+=len[i];if(V[i])byten++}for(const[k,v]of behov)saknas+=Math.max(0,v-antal[k]);let ensam=0;for(let i=0;i<n;i++)if(P[i]){let c=0;const s=D[i]?N:1;for(let a=0,k=Y[i]*N+X[i];a<len[i];a++,k+=s)if(C[k]===3)c++;if(c<2)ensam++}
    const a=x1-x0+1,b=y1-y0+1;return(sum-borta-rutor)*10-a*b*.1-Math.abs(a-b)*.8-ensam*3-saknas*28-borta*60-(alt?rutor*.7+byten*3:0)};
  const lagg=(L,brus)=>{for(let v=0;v<3&&L.length;v++){const kvar=[];for(const i of L)if(!basta(i,brus))kvar.push(i);if(kvar.length===L.length)break;L=kvar}};
  const blanda=L=>{for(let i=L.length-1;i>0;i--){const j=R()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L},alla=[...ord.keys()];
  const girig=()=>{for(const i of alla)if(P[i])lyft(i);const L=[...alla].map(i=>[i,len[i]+R()*6]).sort((a,b)=>b[1]-a[1]).map(q=>q[0]),f=L.shift();satt(f,N/2-(len[f]>>1),N/2,R()<.5?0:1);ram();lagg(L,4)};
  // orden som fortfarande sitter ihop med det första; resten har tappat fästet
  const losa=()=>{const kvar=alla.filter(i=>P[i]);let bast=[];while(kvar.length){const g=[kvar.pop()];for(let a=0;a<g.length;a++){const i=g[a];for(let b=kvar.length-1;b>=0;b--){const j=kvar[b];if(D[i]===D[j])continue;const v=D[i]?j:i,l=D[i]?i:j;if(X[l]>=X[v]&&X[l]<X[v]+len[v]&&Y[v]>=Y[l]&&Y[v]<Y[l]+len[l]){g.push(j);kvar.splice(b,1)}}}if(g.length>bast.length)bast=g}const S=new Set(bast);return alla.filter(i=>P[i]&&!S.has(i))};
  let topp=null,ts=-1e9,nu=-1e9,varv=0,sedan=0;const spar=()=>({X:X.slice(),Y:Y.slice(),D:D.slice(),P:P.slice(),V:V.slice()}),ater=s=>{for(const i of alla)if(P[i])lyft(i);for(const i of alla){if(V[i]!==s.V[i])valj(i,s.V[i]);if(s.P[i])satt(i,s.X[i],s.Y[i],s.D[i])}ram()};
  const notera=()=>{if(nu>ts+1e-6){ts=nu;topp=spar();sedan=0;return true}return false};
  const nystart=()=>{let b=null,bs=-1e9;for(let v=0;v<12;v++){girig();const p=poang();if(p>bs){bs=p;b=spar()}}ater(b);nu=bs;varv=0;notera()};
  // börjar från ett färdigt kryss där något ord är utbytt, i stället för från noll
  const fortsatt=()=>{const mx=Math.min(...start.map(p=>p.x)),my=Math.min(...start.map(p=>p.y));for(const p of start){const i=ord.indexOf(p.w);if(i>=0)satt(i,p.x-mx+45,p.y-my+45,p.d)}for(const i of losa())lyft(i);ram();lagg(alla.filter(i=>!P[i]),0);nu=poang();varv=LANGD*.6|0;notera()};
  const LANGD=Math.max(1200,n*800);
  // arbetar i högst ms millisekunder
  const steg=ms=>{const t=performance.now();if(!topp)start?fortsatt():nystart();if(n<2)return;
    for(let v=0;;v++){if((v&15)===0&&performance.now()-t>ms)return;if(++varv>LANGD){if(start){ater(topp);nu=ts;varv=LANGD*.3|0;continue}if(alla.some(i=>!topp.P[i])&&max<bred+12)max+=2;nystart()}
      const fore=spar(),T=6*(1-varv/LANGD)+.15,k=1+(R()*Math.min(5,n-1)|0),ut=[];sedan++;
      if(R()<.5){for(const i of blanda([...alla]).slice(0,k))ut.push(i)}else{const m=R()*n|0;const av=i=>Math.abs(X[i]-X[m])+Math.abs(Y[i]-Y[m])+R()*4;ut.push(...[...alla].sort((a,b)=>av(a)-av(b)).slice(0,k))}
      for(const i of alla)if(!P[i]&&!ut.includes(i))ut.push(i);for(const i of ut)if(P[i])lyft(i);if(!alla.some(i=>P[i])){ater(fore);continue}
      for(const i of losa()){lyft(i);ut.push(i)}ram();
      if(alt)for(const i of ut)if(R()<.4){const v=R()<.35?0:R()*Q[i].length|0;if(v&&!V[i]&&alla.filter(j=>V[j]).length>=mest)continue;const f=V[i];valj(i,v);if(v!==f&&alla.some(j=>j!==i&&namn(j)===namn(i)))valj(i,f)}
lagg(blanda(ut),R()<.3?14:3);const p=poang();
      if(p>=nu||R()<Math.exp((p-nu)/T)){nu=p;notera()}else ater(fore)}};
  const bast=()=>alla.filter(i=>topp.P[i]).map(i=>({w:topp.V[i]?alt[i][topp.V[i]-1]:ord[i],i,x:topp.X[i],y:topp.Y[i],d:topp.D[i]}));
  return{steg,bast,poang:()=>ts}}
// Väljer rutor till det hemliga ordet: en ruta per bokstav, helst i olika ord och inte i korsningar
function gomma(kr,hem){const c=kr.celler,tagna=new Set(),ordet=new Set(),ut=[],saknas=[];
  for(const b of rut(hem)){let v=null,vs=-1;for(const k in c){const q=c[k];if(q.b!==b||tagna.has(k))continue;const s=(q.o.length<2?2:0)+(q.nr?0:1)+(q.o.some(o=>ordet.has(o))?0:4);if(s>vs){vs=s;v=k}}
    if(v){tagna.add(v);c[v].o.forEach(o=>ordet.add(o));ut.push(v)}else{ut.push(null);if(!saknas.includes(b))saknas.push(b)}}
  return{ut,saknas}}
// Gör ett färdigt kryss av en läggning: rutor, numrering och hemliga rutor
function fran(L,ord,hem=''){const x0=Math.min(...L.map(p=>p.x)),y0=Math.min(...L.map(p=>p.y)),r={L:L.map(p=>({w:p.w,x:p.x-x0,y:p.y-y0,d:p.d}))};
  r.W=Math.max(...r.L.map(p=>p.x+(p.d?1:p.w.length)));r.H=Math.max(...r.L.map(p=>p.y+(p.d?p.w.length:1)));const med=new Set(L.map(p=>p.w));r.kvar=ord.filter(w=>!med.has(w));r.celler=rutor(r);r.antal=Object.keys(r.celler).length;r.kors=r.L.reduce((a,p)=>a+p.w.length,0)-r.antal;r.hem=gomma(r,hem);return r}
const bygg=(ord,seed=1,hem='',ms=120)=>{if(!ord.length)return null;const s=sokare(ord,seed,hem);s.steg(ms);return fran(s.bast(),ord,hem)};
function rutor(r){const c={};r.L.forEach((p,j)=>[...p.w].forEach((b,i)=>{const k=(p.x+(p.d?0:i))+','+(p.y+(p.d?i:0));(c[k]=c[k]||{b,o:[]}).o.push(j)}));
  let n=0;for(const p of[...r.L].sort((a,b)=>a.y-b.y||a.x-b.x)){const q=c[p.x+','+p.y];if(!q.nr)q.nr=++n;p.nr=q.nr}return c}
return{rut,langd,sokare,fran,bygg}})();
if(typeof module!=='undefined')module.exports=Motor;
