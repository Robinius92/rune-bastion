// 6.5: Doppelwellen, Boss-Paare und zähere Gegner auf Veteran. Normal, Classic und alte Partien bleiben unverändert.
require('../game/game.js');const R=Rune,bad=[],check=(ok,t)=>{if(!ok)bad.push(t)},gov=R.govs[0]
const game=(vet,seed,o={})=>{const g=new R.Game(gov,vet);R.setupMap(g,0);g.seed=seed;return Object.assign(g,o)}
const seen=new Set(),sets=new Set()
for(let seed=1;seed<=400;seed++){
 const v=game(true,seed),n=game(false,seed),c=game(true,seed,{classic:true}),old=R.revive(JSON.parse(JSON.stringify({...R.plain(v),stern:undefined})))
 let last=[],pairs=[]
 for(let w=1;w<=50;w++){
  const t=R.themeFor(v,w),base=R.themeFor(n,w)
  check(!base.second&&!R.themeFor(c,w).second&&!R.themeFor(old,w).second,'Doppelwelle ohne Veteran '+w)
  check(!!t.second===(w>=26&&w%5>0),'Doppelwelle '+w)
  if(t.second){seen.add(t.id+'+'+t.second);check(t.id===base.id,'Grundwelle '+w);check(!R.seconds[t.second].not.includes(t.id),'unerlaubt '+t.id+t.second);check(t.good.length>0,'ohne Antwort '+t.name)}
  if(w%5)continue
  const b=R.bossesAt(v,w);check(R.bossesAt(n,w).join()===R.bossesAt(old,w).join(),'alte Bosse '+w)
  if(w===50){check(b.join()==='8','Welle 50');continue}
  check(b.length===(w>=15?2:1),'Bosszahl '+w);if(w>=15){check(!b.some(x=>last.includes(x)),'Boss doppelt '+seed+' '+w);pairs.push(b.join())}last=b
 }
 check(new Set(pairs).size===pairs.length,'Paar doppelt '+seed);sets.add(pairs.join(' '))
 {const before=R.revive(JSON.parse(JSON.stringify({...R.plain(v),steep:undefined}))),kept=R.revive(JSON.parse(JSON.stringify(R.plain(v))));for(const w of [10,30,50]){check(Math.abs(R.soldier(v,w)/R.soldier(before,w)-R.steepness(w))<1e-9,'Leben vor 6.17 '+w);check(R.soldier(kept,w)===R.soldier(v,w),'Leben geladen '+w)}check(R.steepness(16)===1&&R.steepness(42)>2,'Anstieg')}
 check(R.soldier(n,30)===R.soldier(game(false,seed,{stern:true}),30)&&R.soldier(old,40)===R.soldier(game(true,seed,{stern:false}),40),'Leben alt')
 for(const w of [1,12,34,50])check(Math.abs(R.soldier(v,w)/R.soldier(old,w)-R.sternness(w,v.hunt)*R.steepness(w))<1e-9,'Leben neu '+w)
}
check(sets.size>390,'zu wenig Auslosungen '+sets.size)
// Jede Doppelwelle läuft durch und trägt beide Eigenschaften, zwei verschiedene Bosse kommen durch zwei Tore
for(let seed=1;seed<=12;seed++)for(const w of [15,26,28,33,41,45]){
 const g=game(true,seed,{wave:w-1,lives:1e6,training:true}),t=R.themeFor(g,w);g.start();const all=new Map();let k=0
 for(;g.active&&k<20000;k++){g.tick(.05);for(const e of g.enemies)if(!all.has(e.id))all.set(e.id,{...e})}
 check(!g.active,'Welle endet nicht '+w);const l=[...all.values()]
 if(t.second==='riders')check(l.every(e=>e.steady),'steady');if(t.second==='hunters')check(l.every(e=>e.warded),'warded');if(t.second==='trolls')check(l.every(e=>e.regen),'regen');if(t.second==='drums')check(l.some(e=>e.role==='Drummer'),'Trommler')
 if(w%5===0){const b=l.filter(e=>e.kind==='boss');check(b.length===2&&b.map(e=>e.no).join()===R.bossesAt(g,w).join()&&b[0].route!==b[1].route,'Paar '+w);check(b.every(e=>e.no===6||e.armor===(e.no===1?1:3)),'Rüstung '+w)} // der Worldbreaker wechselt seine Rüstung sofort
}
// Eigenschaften, die die eigene Schule aushebeln, kommen bei diesen Governors nicht als zweite
for(const [el,no] of [['Arcane',['hunters','riders']],['Frost',['riders']],['Wind',['riders']]])for(let seed=1;seed<=100;seed++){const g=new R.Game(R.govs.find(v=>v[1]===el),true);g.seed=seed;for(let w=26;w<50;w++)check(!no.includes(R.themeFor(g,w).second),el+' trifft eigene Schwäche')}
console.log(seen.size,'Kombinationen,',sets.size,'Boss-Abfolgen');console.log('bad',[...new Set(bad)])
