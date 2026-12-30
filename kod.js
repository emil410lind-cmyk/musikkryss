// Gästlänken: hela krysset packas i länken, så att gästerna kan lösa det utan att något sparas på en server.
// Svaren finns inte med. För varje svar följer bara ett kontrolltal, så att gästsidan kan se om ordet är rätt.
const Kod=(()=>{
// Vanliga fraser och tecken får en byte var. Listan får bara byggas på i slutet, annars slutar gamla länkar att fungera.
const FRAS=['å','ä','ö','Å','Ä','Ö','é','ü','”','’','–','…','×',' ___','___ ','___”','Fyll i titeln: ”','Vilket band hör du?','Vem framför låten?','Vad heter artisten i efternamn?','Vad heter artisten i förnamn?','Vad heter låten?','Vilket år kom låten?',' Skriv de två sista siffrorna med bokstäver.','Vilket årtionde kom låten?','Vilket land kommer bandet från?','Vilket land kommer artisten från?','I vilken stad bildades bandet?','I vilken stad är artisten född?','Vad heter artisten egentligen i efternamn?','Vad heter artisten egentligen i förnamn?','I vilket band har artisten också varit med?','Artistens kända ','syskon','pappa','mamma','barn','Har varit eller är gift med artisten','Medlem i bandet: ','Nämn en medlem i bandet.','I vilket annat band har ',' varit med?','Medlem som var med och skrev låten','Känd person som var med och skrev låten','Vad heter albumet som låten finns på?','Vilket år var låten med i ','Melodifestivalen','Eurovision','En annan låt av samma ','band: ”','artist: ”','festen','Musikkryss','Grattis','Vad heter ','Vilken ','Vilket ','Vem ','I vilken ','I vilket ','artisten','bandet','låten','året','år',' och ',' the ','The ',' med ',' in ',' of ',' av ',' på ',' är ',' är','en ','er ','an ','ing','ar ','et ','de ','Vad ','Var är ','Var ','Vart ','Vad hette ',' första ','Vilket märke var ',' bil?',' husdjur?',' favoriträtt?',' rädd för?',' alltid?',' sitt första jobb?',' mellannamn?',' född?',' jobbar ',' med?',' som barn?',' som liten?',' helst ',' mest ',' bästa ',' heter ',' har ','träffades ','favorit','Vem av dem ','tillsammans','Hur ','ade '];
// färgerna på gästsidan för varje mall, i samma ordning som i mall.js: sidan, hemliga rutor, text och rubrikens typsnitt
const FARG=[['#ffcf33','#ffdb5c','#17130f'],['#2b1230','#fbd277','#2b1230','disco'],['#dfe8d6','#cfdfc3','#22372c','brollop'],['#0a57a4','#ffe07a','#0d2340','student'],['#a3172a','#f3cfd0','#2a1216','jul'],['#a9ddff','#ffe48a','#1c2f5c','kalas'],['#ececec','#dedede','#000000']];
const PLATS=new Map(FRAS.map((f,i)=>[f,128+i])),LANGST=[...FRAS].sort((a,b)=>b.length-a.length),B32='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function text(s){const U=[];s=String(s).normalize('NFC');for(let i=0;i<s.length;){const f=LANGST.find(f=>s.startsWith(f,i));if(f){U.push(PLATS.get(f));i+=f.length;continue}
  const c=s.codePointAt(i);if(c>31&&c<127)U.push(c);else if(c>31)U.push(1,c>>16,c>>8&255,c&255);i+=c>65535?2:1}return[U.length>>8,U.length&255,...U]}
const fnv=(s,h=2166136261)=>{for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0};
const tal24=(w,salt)=>fnv(w+'|'+salt)&0xffffff;
/* Första byten är formatets version: 2 har mallens nummer efter sig, 1 (äldre länkar) saknar mall.
   K: {namn, mall, ord:[{w,x,y,d,lat,text}], hem:[null | {x,y} | 'B']}. null är ett mellanrum, 'B' en bokstav som redan står där. */
function packa(K){const salt=fnv(K.ord.map(p=>[p.w,p.x,p.y,p.d]).join())&0xffff,U=[2,K.mall||0,salt>>8,salt&255,...text(K.namn),K.hem.length];
  for(const h of K.hem)h===null?U.push(255):typeof h==='string'?U.push(254,...text(h)):U.push(h.x,h.y);
  U.push(K.ord.length);for(const p of K.ord){const t=tal24(p.w,salt);U.push(p.x,p.y,p.w.length<<1|p.d,p.lat,/\d/.test(p.w)?1:0,t>>16,t>>8&255,t&255,...text(p.text))}
  const k=fnv(String.fromCharCode(...U))&0xffff;U.push(k>>8,k&255);let s='G',v=0,n=0;for(const b of U){v=v<<8|b;n+=8;while(n>4){s+=B32[v>>n-5&31];n-=5}v&=(1<<n)-1}return n?s+B32[v<<5-n&31]:s}
// ger null om länken är trasig eller avklippt
function lasa(s){s=String(s||'').replace(/^#/,'').trim().toUpperCase();if(!/^G[A-Z2-7]{20,}$/.test(s))return null;const U=[];let v=0,n=0;for(const c of s.slice(1)){v=v<<5|B32.indexOf(c);n+=5;if(n>7){U.push(v>>n-8&255);n-=8}v&=(1<<n)-1}
  const k=U.pop()|U.pop()<<8;if((fnv(String.fromCharCode(...U))&0xffff)!==k||U[0]!==1&&U[0]!==2)return null;let i=1;const b=()=>{if(i>=U.length)throw 0;return U[i++]};
  const str=()=>{const e=(b()<<8|b())+i;let t='';while(i<e){const c=b();t+=c===1?String.fromCodePoint(b()<<16|b()<<8|b()):c>127?FRAS[c-128]||'':String.fromCharCode(c)}return t};
  try{const mall=U[0]>1?b():0,salt=b()<<8|b(),K={salt,mall,namn:str(),hem:[],ord:[]};for(let j=b();j--;){const x=b();K.hem.push(x===255?null:x===254?str():{x,y:b()})}
    for(let j=b();j--;){const x=b(),y=b(),l=b();K.ord.push({x,y,n:l>>1,d:l&1,lat:b(),siffra:b(),tal:b()<<16|b()<<8|b(),text:str()})}return K.ord.length?K:null}catch{return null}}
const ratt=(p,w,salt)=>w.length===p.n&&tal24(w,salt)===p.tal;
// alla linjer i krysset som en enda bild: varje linje ritas en gång, i ett stycke, även när flera rutor delar den
function linjer(c,W,H){const h=(x,y)=>(x+','+y)in c,P=[];for(const lod of[0,1]){const A=lod?W:H,B=lod?H:W;for(let a=0;a<=A;a++)for(let b=0,s=-1;b<=B;b++){const p=b<B&&(lod?h(a,b)||h(a-1,b):h(b,a)||h(b,a-1));if(p&&s<0)s=b;if(!p&&s>=0){P.push(lod?`M${a} ${s}V${b}`:`M${s} ${a}H${b}`);s=-1}}}return`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${P.join('')}"/></svg>`}
return{packa,lasa,ratt,linjer,FRAS,FARG}})();
