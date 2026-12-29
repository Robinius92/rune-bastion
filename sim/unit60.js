// Regeln von 6.0: Stufe II, Bastionen, Stoffe, Erwachen. Jede Mechanik muss mindestens einmal auftreten.
require('../game/game.js');const R=Rune,bad=[],seen={}
function setup(gov,ids,wave,seed,age,map=2,lv=3){const g=new R.Game(gov,true);g.seed=seed;R.setupMap(g,map,1);g.training=true;g.gold=1e7;g.wood=99;g.wave=wave;g.lives=9999
 for(const el of gov.slice(2,5))g.wish('school:'+el);for(const el of gov.slice(1,5)){const o=g.hallOffer(el).map(t=>t.id),w=ids.filter(i=>o.includes(i)).slice(0,2);g.wish('hall:'+el,[...w,...o.filter(i=>!w.includes(i))].slice(0,2))}g.wish('ultimate')
 // dicht nebeneinander, dort wo der Weg am nächsten ist
 const near=(x,y,r)=>[...g.pathSet].filter(q=>{const [a,b]=q.split(',');return Math.hypot(a-x,b-y)<r}).length,c=[];for(let y=0;y<11;y++)for(let x=2;x<16;x++)if(!g.pathSet.has(x+','+y))c.push([near(x,y,2),x,y]);c.sort((a,b)=>b[0]-a[0])
 const at=[];for(const id of ids){const q=c.filter(k=>!g.towers.some(t=>t.x===k[1]&&t.y===k[2])).sort((a,b)=>{const d=k=>at.length?Math.min(...at.map(p=>Math.hypot(p[0]-k[1],p[1]-k[2]))):0;return (d(a)>1.5)-(d(b)>1.5)||b[0]-a[0]})[0];if(g.build(id,q[1],q[2])){at.push([q[1],q[2]]);for(let l=1;l<lv;l++)g.upgrade(g.towers.at(-1))}else bad.push('build '+id+' '+g.buildError(id,q[1],q[2]))}
 for(const t of g.towers)t.since=wave-age;return g}
function run(g,label){g.start();let k=0;const hit=n=>seen[n]=(seen[n]||0)+1;while(g.active&&k++<12000){if(k===150)g=R.revive(JSON.parse(JSON.stringify(R.plain(g))));g.tick(.05)
  for(const c of g.casts)if(c.fx6&&c.age<.06)hit(c.fx6);for(const e of g.enemies){if(!(e.p>=0)||!isFinite(e.hp)||!isFinite(e.x)||!isFinite(e.tox||0))return bad.push('NaN '+label);if(e.bait>0)hit('bait');if(e.panicked)hit('panicked');if(e.gilded>0)hit('gilded')}
  if(g.caps.length)hit('toadstool');if(g.fires.some(f=>f.scree))hit('scree');if(g.blocks.some(b=>b.menhir))hit('menhir');if(g.blocks.some(b=>b.rock))hit('rock');if(g.effects.some(q=>q.stay>0&&q.gnaw))hit('hover');if(g.blocks.some(b=>b.clay&&!b.convert))hit('guard');if(!isFinite(g.gold))return bad.push('gold '+label)}
 if(g.active)bad.push('endless '+label)}
for(const [name,el] of [['Bramm','Stone'],['Neressa','Venom'],['Jinhai','Jade']]){const gov=R.govs.find(g=>g[0]===name)
 for(const halls of [[3,4],[5,6]])for(const age of [1,6,13])for(const [w,s] of [[14,1],[21,5],[27,2]]){const g=setup(gov,[0,1,2,...halls,0,0].map(i=>el+i),w,s,age);if(el==='Jade'){const t=g.towers[0];if(g.wakeOf(t)!==(age>4&&age<12?1:age>11?2:0)&&age!==4)bad.push('awake '+age+' '+g.wakeOf(t))}run(g,name+halls+age+w)}
 for(const lv of [1,2])run(setup(gov,[0,1,2,3,4].map(i=>el+i),18,3,8,2,lv),name+' lv'+lv)}
console.log(seen);for(const k of ['bastion','barricade','rock','scree','menhir','collapse','bait','root','cloud','melt','toadstool','awaken','echo','gilded','panicked','hover','guard'])if(!seen[k])bad.push('never '+k)
if(process.argv[2])for(const el of ['Stone','Venom','Jade'])for(const t of new R.Game(R.govs.find(g=>g[1]===el)).types.filter(t=>t.element===el))console.log(t.name,'|',t.text.join(' '),'| II',t.adept?.name,t.adept?.text.join(' '),'| III',t.master?.name,t.master?.text.join(' '))
console.log('bad',[...new Set(bad)])
