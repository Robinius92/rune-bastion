// 6.2: freie Elementwahl und die 23 neuen Zweier. Ohne Angabe: prüft Regeln und Spielstände. Mit "mess": Schaden je Gold neben den bisherigen Zweiern.
require('../game/game.js');const R=Rune,bad=[],ok=(c,l)=>c||bad.push(l)
const mess=process.argv[2]==='mess',only=process.argv[3]
const NEW=Object.values(R.hybrids).slice(26).map(h=>h.name),govOf=el=>R.govs.find(g=>g[1]===el)
// Freie Wahl: jede Schule mit Zweier ist lernbar, nach drei ist Schluss, 3er öffnen sich.
for(const gov of R.govs.filter(v=>!R.wanders(v))){
 const g=new R.Game(gov,true);g.wood=99;const l=()=>g.wishList().filter(w=>w.kind==='school'),n=l().length
 ok(n===Object.keys(R.hybrids).filter(k=>k.split(' ').includes(gov[1])).length,gov[0]+' Zahl der Schulen');ok(gov.slice(2,5).every((el,i)=>l()[i].el===el),gov[0]+' Reihenfolge')
 const last=l().slice(-3).map(w=>w.el);for(const el of last)ok(g.wish('school:'+el),gov[0]+' lernt '+el);ok(l().length===3&&l().every(w=>w.got),gov[0]+' mehr als drei');ok(!g.wish('school:'+gov[2])||last.includes(gov[2]),gov[0]+' vierte Schule')
 for(const el of g.unlocked)ok(g.wish('hall:'+el),gov[0]+' Halle '+el);for(const t of g.types.filter(t=>t.hybrid))ok(!g.lockReason(t)===t.chain.every(el=>g.unlocked.includes(el)),gov[0]+' '+t.name+' '+g.lockReason(t))
 ok(g.types.filter(t=>t.triple).length===Object.keys(R.triples).filter(k=>k.split(' ').includes(gov[1])).length,gov[0]+' 3er');ok(new Set(g.types.map(t=>t.id)).size===g.types.length,gov[0]+' doppelte Kennung')
}
function field(name,gov,wave,seed,map,mates=true,lv=3){
 const g=new R.Game(gov,true);g.seed=seed;R.setupMap(g,map,1);g.training=true;g.gold=1e7;g.wood=99;g.wave=wave;g.lives=20
 const t=g.types.find(t=>t.name===name),el=t.hybrid;g.wish('school:'+el);for(const e of [gov[1],el])g.wish('hall:'+e)
 const c=[];for(let y=0;y<11;y++)for(let x=2;x<15;x++)if(!g.pathSet.has(x+','+y)){let k=0;for(const q of g.pathSet){const [a,b]=q.split(',');if(Math.hypot(a-x,b-y)<2.8)k++}c.push([k,x,y])}c.sort((a,b)=>b[0]-a[0]);const [,X,Y]=c[0]
 g.build(t.id,X,Y);if(t.gargoyles)Object.assign(g.towers[0],{gargs:mess?3:0,gargn:6});if(t.storeys)g.towers[0].since=wave-9;if(t.elders)g.towers[0].ancestors=[{kind:'normal',champ:false,max:1},{kind:'armor',champ:true,max:1}]
 const third=t.seal&&g.wishList().find(w=>w.kind==='school'&&!w.got&&!['Stone','Fire'].includes(w.el)).el;if(third)g.wish('school:'+third)
 const near=c.slice(1).sort((a,b)=>Math.hypot(a[1]-X,a[2]-Y)-Math.hypot(b[1]-X,b[2]-Y));let i=0
 if(mates)for(const id of [gov[1]+'0',el+'0',gov[1]+'1',el+'1',gov[1]+'0',el+'0',gov[1]+'2',third?third+'0':el+'2'])for(;i<near.length;)if(g.build(id,near[i][1],near[i++][2]))break
 for(let k=1;k<lv;k++)for(const b of g.towers)g.upgrade(b)
 if(t.armorer&&mess)for(const b of g.towers.slice(1,5))b.honed=1
 return g}
const sign={tether:g=>g.effects.some(q=>q.kind==='tether'),thaw:g=>g.casts.some(c=>c.steam),swamp:g=>g.casts.some(c=>c.fx6==='swamp'),mirrorfire:g=>g.fires.some(f=>f.mirror),torch:g=>g.enemies.some(e=>e.torch>0&&e.fuel>1),pressure:g=>g.casts.some(c=>c.steam&&c.el==='Water'),coat:g=>g.towers.some(t=>t.boost.coat)&&g.enemies.some(e=>e.tox>0),swords:g=>g.casts.some(c=>c.fx6==='swords'),ricochet:g=>g.shots.some(s=>s.hop),fence:g=>g.effects.some(q=>q.kind==='fence'&&q.hit.length),cairn:g=>g.effects.some(q=>q.kind==='boulder62'),aurora:g=>g.effects.some(q=>q.kind==='aurora'),shade:g=>g.enemies.some(e=>e.shade>0),lotus:g=>g.towers[0].buds>0,sparks:g=>g.shots.some(s=>s.kind==='chain'&&s.hop&&s.color==='#b8ff60'),turn:g=>g.casts.some(c=>c.fx6==='swept'),fortune:g=>g.casts.some(c=>c.fx6==='jackpot'),leech:g=>g.casts.some(c=>c.fx6==='leech'),light:g=>g.enemies.some(e=>e.light>0),gargoyles:g=>g.towers[0].gargs>0,sand:g=>g.effects.some(q=>q.kind==='sand'),rainbow:g=>g.towers.some(t=>t.boost.prism),ravens:g=>g.casts.some(c=>c.fx6==='ravens'&&c.n>4),phantom:g=>g.shots.some(s=>s.kind==='shadow'&&s.hop),mill:g=>g.towers.some(t=>t.milled>.1),armorer:g=>g.towers.some(t=>t.honed),lode:g=>g.casts.some(c=>c.fx6==='plate'),zaps:g=>g.casts.some(c=>c.fx6==='zap'),brook:g=>g.towers[0].gate&&g.enemies.some(e=>e.tox>0&&e.toxBy===1+g.towers[0].x+17*g.towers[0].y&&Math.hypot(e.x-g.towers[0].x,e.y-g.towers[0].y)>6),gourd:g=>g.casts.some(c=>c.fx6==='elixir'),slab:g=>g.casts.some(c=>c.fx6==='memory'),trade:g=>g.casts.some(c=>c.fx6==='trade'),tides:g=>g.casts.some(c=>c.fx6==='tide'),seal:g=>g.casts.some(c=>c.fx6==='unseal'),dam:g=>g.effects.some(q=>q.kind==='deluge'),storeys:g=>g.floorsOf(g.towers[0])>1,ship:g=>g.effects.some(q=>q.kind==='ghostship'&&q.guns>2),elders:g=>g.allies.some(a=>a.elder),bubble:g=>g.casts.some(c=>c.fx6==='pop'),kites:g=>g.casts.some(c=>c.fx6==='kitehit')}
function play(g,l,on){let k=0,seen=false;g.start();while(g.active&&k++<9000){
 if(k===140){const q=R.copyPlan(g);ok(q.towers.length===g.towers.length&&q.towers.every((t,i)=>t.damage===g.towers[i].damage&&t.loaded===g.towers[i].loaded&&(t.gargs||0)===(g.towers[i].gargs||0)&&(t.buds||0)===(g.towers[i].buds||0)),l+' Spielstand');g=q}
 g.tick(.05);if(on&&!seen&&on(g))seen=true;for(const e of g.enemies)if(!(e.p>=0)||!isFinite(e.hp)||!isFinite(e.x)){bad.push('NaN '+l);return [g,seen]}}
 if(g.active)bad.push('endlos '+l);if(!isFinite(g.gold))bad.push('Gold '+l);return [g,seen]}
if(!mess)for(const h of Object.keys(R.hybrids).slice(26))for(const el of h.split(' ')){
 const d=R.hybrids[h],key=Object.keys(sign).find(k=>d[k]||k==='turn'&&d.mode==='sweep');let seen=false
 for(const [w,s,m] of [[16,3,2],[21,5,5],[27,8,0]]){const g=field(d.name,govOf(el),w,s,m,true,d.brook?1:3),t=g.blueprint(g.towers[0].id);ok(!t.text.join().match(/undefined|NaN/),d.name+' Text');for(const lv of [1,2,3]){g.towers[0].level=lv;g.shape(g.towers[0]);ok(!g.towers[0].text.join().match(/undefined|NaN/),d.name+' Text '+lv)}g.layout();if(play(g,d.name+' '+el+' '+w,sign[key])[1])seen=true}
 ok(seen,d.name+' ('+el+'): '+key+' wirkt nicht')
}else{
 // Was ein Zweier zum Schaden beiträgt: sein eigener Schaden und wie weit die Welle insgesamt kommt, mit und ohne Nachbarn.
 const rows=[];for(const h of Object.keys(R.hybrids)){const d=R.hybrids[h];if(only&&!d.name.includes(only))continue
  let n=0,own=0,all=0,leak=0,solo=0;for(const el of h.split(' '))for(const [w,s,m] of [[27,3,2],[31,5,5],[33,8,0],[36,4,6]]){const [g]=play(field(d.name,govOf(el),w,s,m),d.name);own+=g.towers[0].dealt||0;all+=g.towers.reduce((a,t)=>a+(t.dealt||0),0)/R.soldier(g,g.wave);leak+=20-g.lives;const [q]=play(field(d.name,govOf(el),w,s,m,false),d.name);solo+=(q.towers[0].dealt||0)/R.soldier(q,q.wave);n++}
  rows.push([d.name,Math.round(solo/n*10)/10,Math.round(all/n*10)/10,Math.round(leak/n*10)/10,NEW.includes(d.name)?'neu':''])}
 console.log('Name | allein (Soldaten) | mit Nachbarn | verlorene Leben');for(const r of rows.sort((a,b)=>b[1]-a[1]))console.log(r.join(' | '))}
console.log('bad',[...new Set(bad)])
