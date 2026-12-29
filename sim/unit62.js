// Regeln von 6.1: heiße Straße (Fire), Kälte (Frost), Strömung (Water). Jede Mechanik muss mindestens einmal auftreten.
require('../game/game.js');const R=Rune,bad=[],seen={},hit=n=>seen[n]=(seen[n]||0)+1
function setup(name,ids,wave,seed,lv=3,map=2){const gov=R.govs.find(g=>g[0]===name),g=new R.Game(gov,true);g.seed=seed;R.setupMap(g,map,1);g.training=true;g.gold=1e7;g.wood=99;g.wave=wave;g.lives=9999
 for(const el of gov.slice(2,5))g.wish('school:'+el);for(const el of gov.slice(1,5)){const o=g.hallOffer(el).map(t=>t.id),w=ids.filter(i=>o.includes(i)).slice(0,2);g.wish('hall:'+el,[...w,...o.filter(i=>!w.includes(i))].slice(0,2))}g.wish('ultimate')
 const near=(x,y,r)=>[...g.pathSet].filter(q=>{const [a,b]=q.split(',');return Math.hypot(a-x,b-y)<r}).length,c=[];for(let y=0;y<11;y++)for(let x=2;x<16;x++)if(!g.pathSet.has(x+','+y))c.push([near(x,y,2),x,y]);c.sort((a,b)=>b[0]-a[0]);const [,cx,cy]=c[0];c.sort((a,b)=>Math.hypot(a[1]-cx,a[2]-cy)-Math.hypot(b[1]-cx,b[2]-cy))
 ids.forEach((id,i)=>{const [,x,y]=c[i];if(g.build(id,x,y))for(let l=1;l<lv;l++)g.upgrade(g.towers.at(-1));else bad.push('build '+id+' '+g.buildError(id,x,y))});return g}
function run(g,label){g.start();let k=0;const wet=new Set();while(g.active&&k++<12000){if(k===150)g=R.revive(JSON.parse(JSON.stringify(R.plain(g))));g.tick(.05)
  for(const c of g.casts)if(c.fx6&&c.age<.06)hit(c.fx6)
  for(const e of g.enemies){if(!(e.p>=0)||!isFinite(e.hp)||!isFinite(e.x)||!isFinite(e.cold||0))return bad.push('NaN '+label);if(e.ice&&!e.stun)hit('eisOhneStarre');if(e.lingered>0)hit('linger');if(e.flew>0)hit('icing');if(e.wet>0&&g.current[Math.round(e.x)+','+Math.round(e.y)])hit('current')}
  for(const q of g.effects){if(['firebird','flyby','floe'].includes(q.kind))hit(q.kind);if(q.small)hit('sluice');if(q.ferry)hit('ferry')}
  if(g.fires.some(f=>f.road))hit('road');if(g.fires.some(f=>f.puddle))hit('puddle');if(g.blocks.some(b=>b.tomb))hit('tomb');if(g.mines.some(m=>m.lit!==undefined))hit('fuse');if(g.towers.some(t=>t.drawn>0))hit('draw');if(g.effects.some(q=>q.kind==='lava'&&q.fed))hit('vein')
  if(!isFinite(g.gold))return bad.push('gold '+label)}
 if(g.active)bad.push('endless '+label)}
for(const [name,el] of [['Vaelkor','Fire'],['Ilyne','Frost'],['Maris','Water']])for(const halls of [[3,4],[5,6],[3,6]]){for(const [w,s] of [[14,1],[21,5],[27,2],[29,3]])run(setup(name,[0,1,2,...halls,0,1].map(i=>el+i),w,s),name+halls+w);for(const lv of [1,2])run(setup(name,[0,1,2,...halls].map(i=>el+i),18,3,lv),name+' lv'+lv)}
// Ein einzelner Turm darf keinen Ausbruch auslösen, zwei Türme eine Strömung, aber keinen Strudel.
{const g=setup('Vaelkor',['Fire1'],18,4);let n=0;g.start();for(let k=0;g.active&&k<4000;k++){g.tick(.05);n+=g.casts.filter(c=>c.fx6==='erupt').length}if(n)bad.push('Ausbruch mit einem Turm')}
{const g=setup('Maris',['Water0','Water0'],18,4);if(g.whirl||!Object.keys(g.current).length)bad.push('Strömung mit zwei Türmen')}
console.log(seen);for(const k of ['erupt','road','firebird','flyby','fuse','draw','vein','freeze','floe','linger','tomb','icing','current','whirl','puddle','sluice','ferry'])if(!seen[k])bad.push('never '+k)
if(process.argv[2])for(const el of ['Fire','Frost','Water'])for(const t of new R.Game(R.govs.find(g=>g[1]===el)).types.filter(t=>t.element===el&&t.adept))console.log(t.name,'|',t.text.join(' '),'| II',t.adept.name,t.adept.text.join(' '),'| III',t.master?.name,t.master?.text.join(' '))
console.log('bad',[...new Set(bad)])
