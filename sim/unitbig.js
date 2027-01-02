// Große Türme: kein Aufschlag für Hybride, Triples und Ultimates, ein Triple braucht drei Schulen und zwei beliebige Hallen.
require('../game/game.js');const R=Rune,bad=[],ok=(c,l)=>c||bad.push(l)
const spots=g=>{const r=[];for(let y=0;y<11;y++)for(let x=0;x<17;x++)if(!g.pathSet.has(x+','+y))r.push([x,y]);return r}
for(const gov of R.govs.filter(v=>!R.wanders(v)))for(const tri of new R.Game(gov,true).types.filter(t=>t.triple)){
 for(const skip of tri.chain){const g=new R.Game(gov,true),l=gov[0]+' '+tri.name+' ohne Halle '+skip;R.setupMap(g,0);g.gold=1e6;g.wood=4
  const raise=el=>g.wish('hall:'+el,g.hallOffer(el).slice(0,2).map(t=>t.id)),t=g.blueprint(tri.id),two=tri.chain.filter(el=>el!==skip)
  ok(g.lockReason(t)&&!g.build(t.id,...spots(g)[0]),l+': am Anfang offen')
  for(const el of tri.chain)if(!g.unlocked.includes(el)){ok(g.lockReason(t).includes(el+' school'),l+': Schule fehlt im Hinweis');g.wish('school:'+el)}
  ok(g.lockReason(t)==='Needs two halls',l+': '+g.lockReason(t));raise(two[0]);ok(g.lockReason(t)==='Needs one more hall',l+': '+g.lockReason(t));raise(two[1])
  ok(!g.lockReason(t)&&g.wood===0,l+': mit 4 Wood nicht offen')
  for(const el of tri.chain.slice(1)){const h=g.types.find(a=>a.hybrid===el&&!a.triple);ok(!!g.lockReason(h)===[gov[1],el].includes(skip),l+': Hybrid '+h.name)}
  const s=spots(g);for(let i=0;i<20;i++)g.build(gov[1]+'0',...s[i]);ok(g.towers.length===20,l+': Türme')
  ok(g.priceOf(t)===t.cost&&g.priceOf(g.blueprint('ultimate'))===1500&&g.types.filter(a=>a.hybrid).every(a=>g.priceOf(a)===a.cost),l+': Aufschlag auf große Türme')
  const c=g.blueprint(gov[1]+'0');ok(g.priceOf(c)===Math.round(c.cost*(Rune.wide[gov[1]]?1:1.64)),l+': Aufschlag fehlt bei einfachen')
  const gold=g.gold;ok(g.build(t.id,...s[20])&&gold-g.gold===1400&&g.towers.at(-1).spent===1400,l+': Bau');ok(g.lockReason(t)==='Already built',l+': zweites')}
}
console.log('bad',[...new Set(bad)])
