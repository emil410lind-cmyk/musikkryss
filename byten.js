// Letar byten som ger fler korsningar. En fråga byts alltid mot en annan fråga om samma låt,
// och krysset läggs om på riktigt med de nya svaren, så siffrorna som visas är de man får.
// val: [{w (svaret nu), alt:[{r (nytt svar), q, s, …}]}] i samma ordning som ord. nej: Set med 'GAMMALT>NYTT'.
function letaByten(val,kr,ord,hem,nej){
  const ok=(w,u)=>!nej.has(w+'>'+u.r),mata=(L,o)=>{const r=Motor.fran(L,o,hem);return{L:r.L,kors:r.kors-kr.kors,rutor:r.antal-kr.antal,ok:!r.kvar.length&&r.hem.saknas.length<=kr.hem.saknas.length}};
  // 1. upp till tre byten samtidigt
  const alt=val.map(v=>v.alt.filter(u=>ok(v.w,u))),P=alt.some(a=>a.length)?Motor.sokare(ord,3,hem,kr.L,alt.map(a=>a.map(u=>u.r)),3):null,PT=ord.length>16?200:150;let paket=null;
  // 2. ett byte i taget: snabb koll av alla, sedan en grundligare av de bästa
  const K=val.flatMap((v,i)=>alt[i].map(u=>({w:v.w,u}))),forsta=ord.length>16?16:9;let i=0,F=[],fas=P?0:3;
  const mat=k=>{Object.assign(k,mata(k.sk.bast(),k.ord));k.varde=k.ok?k.kors-k.rutor*.1+(k.u.saker?.3:0):-99};
  const klart=()=>{const L=P.bast(),B=L.filter(p=>p.w!==ord[p.i]).map(p=>({w:ord[p.i],u:alt[p.i].find(u=>u.r===p.w)}));paket=B.length?{...mata(L,L.map(p=>p.w)),byten:B}:null;if(paket&&!(paket.ok&&L.length===ord.length&&paket.kors>0))paket=null};
  // gör en liten bit arbete, ger false när allt är klart
  const steg=()=>{
    if(fas===0){P.steg(16);if(++i>=PT){klart();fas=1;i=0}return true}
    if(fas===1){const k=K[i++];if(!k){fas=2;i=0;return true}k.ord=ord.map(w=>w===k.w?k.u.r:w);k.sk=Motor.sokare(k.ord,1,hem,kr.L);k.sk.steg(forsta);mat(k);F.push(k);F.sort((a,b)=>b.varde-a.varde);if(F.length>7)F.pop().sk=null;return true}
    if(fas===2){const k=F[i>>3];if(!k){fas=3;return false}k.sk.steg(14);if((++i&7)===0){mat(k);k.sk=null}return true}return false};
  const t0=PT*16,t1=K.length*forsta,t2=K.length?784:0;
  // resultatet för ett enda byte, om det är räknat
  const enskild=b=>K.find(k=>k.w===b.w&&k.u===b.u&&k.L);
  return{steg,enskild,del:()=>fas===3?1:(fas===0?i*16:fas===1?t0+i*forsta:t0+t1+i*14)/(t0+t1+t2),paket:()=>paket,
    // bästa bytet för varje fråga
    en:()=>{const tagna=new Set();return F.concat(K.filter(k=>k.L&&!F.includes(k))).filter(k=>k.ok&&k.kors>0&&ok(k.w,k.u)).sort((a,b)=>b.varde-a.varde).filter(k=>!tagna.has(k.w)&&tagna.add(k.w))}}}
// Räknar ut vad en färdig lista med byten ger: vart och ett för sig, och alla tillsammans
// kand: kryss som redan är hittade för samma byten (sist: alla tillsammans). Det bästa av gammalt och nytt används.
function provaByten(B,kr,ord,hem,kand=[]){
  const lagg=N=>{const o=ord.map(w=>(N.find(b=>b.w===w)||{u:{r:w}}).u.r);return{b:N,o,s:Motor.sokare(o,2,hem,kr.L)}},J=[...B.map(b=>lagg([b])),...(B.length>1?[lagg(B)]:[])];let i=0;const varv=kand.some(Boolean)?8:16;
  return{steg:()=>{const j=J[i/varv|0];if(!j)return false;j.s.steg(j.b.length>1?40:14);i++;return true},del:()=>i/(J.length*varv||1),
    svar:()=>{const V=J.map((j,n)=>{const r=Motor.fran(j.s.bast(),j.o,hem);const ny={L:r.L,kors:r.kors-kr.kors,rutor:r.antal-kr.antal,ok:!r.kvar.length&&r.hem.saknas.length<=kr.hem.saknas.length},f=kand[n],p=k=>k&&k.ok?k.kors-k.rutor*.1:-99;return p(f)>p(ny)?f:ny});return{var:V.slice(0,B.length),alla:B.length>1?V[B.length]:null}}}}
if(typeof module!=='undefined')module.exports=letaByten;
