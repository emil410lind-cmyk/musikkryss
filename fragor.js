// Frågeförslag för en låt. Frågorna röjer inte artist eller titel, eftersom gästerna ska höra det själva.
const Fragor=(()=>{
const EN=['noll','ett','två','tre','fyra','fem','sex','sju','åtta','nio','tio','elva','tolv','tretton','fjorton','femton','sexton','sjutton','arton','nitton'],TI=['','','tjugo','trettio','fyrtio','femtio','sextio','sjuttio','åttio','nittio'];
const tal=n=>n<10?'noll'+EN[n]:n<20?EN[n]:TI[n/10|0]+(n%10?EN[n%10]:'');
const ARTI=y=>y<2000?TI[(y%100)/10|0]+'talet':y<2010?'tvåtusentalet':y<2020?'tjugotiotalet':'tjugotjugotalet';
const SMA=new Set('the and for you your with are was from that this och att som den det för med var har inte mig dig'.split(' '));
const NIV=['Lätt','Lagom','Klurig'];
// "Agnetha Fältskog" -> två luckor: "Agnetha ___" och "___ Fältskog"
function namnluckor(n){const d=n.trim().split(/\s+/);if(d.length<2)return[[n,'']];const e=d[d.length-1],f=d.slice(0,-1).join(' ');return[[e,f+' ___'],[f,'___ '+e]]}
/* lat: {t titel, a artistnamn, y årtal, f flaggor, alb, w upphovspersoner, ev tävling}; art: [namn, grupp, språk, fakta] eller null; fler: andra låttitlar */
function forslag(lat,art,fler=[]){
  const U=[],grupp=art?art[1]===1:false,oklart=!!art&&art[1]===2,F=art?art[3]:{},vem=grupp?'bandet':'artisten',sakerA=!(lat.f&4);
  const add=(kat,q,s,niv,saker)=>{const r=Motor.rut(s);if(r.length<2||r.length>18||U.some(u=>u.kat===kat&&Motor.rut(u.s)===r))return;U.push({kat,q,s,r,niv:NIV[niv],saker:!!saker})};
  add('Artist',grupp?'Vilket band hör du?':'Vem framför låten?',lat.a,0,sakerA);
  const an=lat.a.split(/\s+/);if(!grupp&&!oklart&&an.length===2&&!/^(the|dj|mc|lil|miss|mr|mrs|dr)\.?$/i.test(an[0])&&!/[&0-9]/.test(lat.a)){add('Artist','Vad heter artisten i efternamn?',an[1],0,sakerA);add('Artist','Vad heter artisten i förnamn?',an[0],0,sakerA)}
  const T=lat.t.replace(/\s*[\(\[].*?[\)\]]\s*/g,' ').trim()||lat.t;add('Låten','Vad heter låten?',T,0,1);
  const ord=T.split(/\s+/);if(ord.length>1)[...ord.entries()].map(([i,w])=>[i,w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'')]).filter(([,w])=>Motor.rut(w).length>2&&!SMA.has(w.toLowerCase())).sort((a,b)=>b[1].length-a[1].length).slice(0,4).forEach(([i,w])=>add('Låten','Fyll i titeln: ”'+ord.map((o,j)=>j===i?o.replace(w,'___'):o).join(' ')+'”',w,0,1));
  if(lat.y>=1930){if(!(lat.f&16))add('Årtal','Vilket år kom låten? Skriv de två sista siffrorna med bokstäver.',tal(lat.y%100),1,lat.f&1);add('Årtal','Vilket årtionde kom låten?',ARTI(lat.y),0,lat.f&25)}
  if(F.la)add('Om '+vem,`Vilket land kommer ${vem} från?`,F.la,0);
  if(F.ci)add('Om '+vem,grupp?'I vilken stad bildades bandet?':'I vilken stad är artisten född?',F.ci,1);
  if(F.en){const d=F.en.split(/\s+/);add('Om '+vem,'Vad heter artisten egentligen i efternamn?',d[d.length-1],2);add('Om '+vem,'Vad heter artisten egentligen i förnamn?',d[0],2)}
  for(const b of F.ib||[])add('Om '+vem,'I vilket band har artisten också varit med?',b,2);
  for(const[t,n]of F.re||[]){const x={syskon:'Artistens kända syskon',pappa:'Artistens kända pappa',mamma:'Artistens kända mamma',barn:'Artistens kända barn',gift:'Har varit eller är gift med artisten'}[t];for(const[s,l]of namnluckor(n))add('Om '+vem,x+(l?': '+l:''),s,2)}
  for(const[n]of F.m||[])for(const[s,l]of namnluckor(n))add('Medlemmar',l?'Medlem i bandet: '+l:'Nämn en medlem i bandet.',s,1);
  for(const[n,b]of F.m||[])if(b)add('Medlemmar',`I vilket annat band har ${n} varit med?`,b,2);
  for(const[n,r]of lat.w||[])for(const[s,l]of namnluckor(n))add('Vem skrev',(r===1?'Medlem som var med och skrev låten':'Känd person som var med och skrev låten')+(l?': '+l:''),s,2);
  if(lat.alb)add('Mer','Vad heter albumet som låten finns på?',lat.alb,2);
  if(lat.ev){const m=lat.ev.match(/^(.*) (\d{4})$/);add('Mer',`Vilket år var låten med i ${m[1]==='Melodifestivalen'?'Melodifestivalen':'Eurovision'}? Skriv de två sista siffrorna med bokstäver.`,tal(+m[2]%100),1)}
  let n=0;for(const t of fler){const d=t.replace(/\s*\(.*?\)/g,'').split(/\s+/);if(d.length<2||d.length>5||n>2)continue;const w=[...d].filter(x=>Motor.rut(x).length>2&&!SMA.has(x.toLowerCase())).sort((a,b)=>b.length-a.length)[0];if(!w)continue;const v=w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'');add('Mer',`En annan låt av samma ${grupp?'band':'artist'}: ”${d.map(o=>o===w?o.replace(v,'___'):o).join(' ')}”`,v,1);n++}
  return U}
return{forslag}})();
if(typeof module!=='undefined'){globalThis.Motor=require('./motor.js');module.exports=Fragor}
