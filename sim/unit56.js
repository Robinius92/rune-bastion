require('../game/game.js');const R=Rune,bad=[]
function field(gov,ids,wave,seed,way,deeds,map=2){const g=new R.Game(gov);g.seed=seed;R.setupMap(g,map,1);g.training=true;g.gold=1e7;g.wood=99;g.wave=wave;g.lives=9999
 for(const el of gov.slice(2,5))g.wish('school:'+el);for(const el of gov.slice(1,5)){const o=g.hallOffer(el).map(t=>t.id),w=ids.filter(i=>o.includes(i)).slice(0,2);g.wish('hall:'+el,[...w,...o.filter(i=>!w.includes(i))].slice(0,2))}g.wish('ultimate')
 if(way!=null){g.cross=[0,1];g.walk(way);for(const d of deeds){g.cross=[d];g.walk(d)}}
 const c=[];for(let y=0;y<11;y++)for(let x=2;x<16;x++)if(!g.pathSet.has(x+','+y)){let k=0;for(const q of g.pathSet){const [a,b]=q.split(',');k+=Math.hypot(a-x,b-y)<2}c.push([k,x,y])}c.sort((a,b)=>b[0]-a[0])
 let n=0;for(const id of ids){for(;n<c.length;n++)if(g.build(id,c[n][1],c[n][2])){g.upgrade(g.towers.at(-1));g.upgrade(g.towers.at(-1));n++;break}}
 return g}
function run(g,label){const L=g.lives,ev={};g.start();let k=0;while(g.active&&k++<12000){if(k===150){const q=R.revive(JSON.parse(JSON.stringify(R.plain(g))));g=q}
  if(k%60===0){g.mana=g.cap;for(const el of g.unlocked)if(!g.strikeError(el)&&g.enemies[0]){g.castAt(el,g.enemies[0].x,g.enemies[0].y);break}}
  g.tick(.05);for(const q of g.effects)ev[q.kind]=1;for(const e of g.enemies){for(const f of ['charge','linkTime','quills','verdict','fear','sunk','stone','flew','hasty','lift','fallen'])if(e[f]===true||e[f]>0)ev[f]=1;if(!(e.p>=0)||!isFinite(e.hp)||!isFinite(e.x)){bad.push('NaN '+label);return ev}}
  if(g.blocks.some(b=>b.ice))ev.icewall=1;if(g.echoes.length)ev.echo=1;if(g.bombs.some(b=>b.from))ev.erupt=1;if(g.allies.some(a=>a.thrall&&a.owner<0))ev.host=1;if(!isFinite(g.gold)||!isFinite(g.mana))bad.push('gold '+label)}
 if(g.active)bad.push('endless '+label);ev.leak=L-g.lives;ev.time=Math.round(k*.05);ev.dealt=g.towers.map(t=>Math.round(t.dealt||0));return ev}
if(process.argv[2]==='hyb')for(const gov of R.govs)for(const h of new R.Game(gov).types.filter(t=>t.hybrid&&!t.triple)){const g=field(gov,[h.id,gov[1]+'0',gov[1]+'0',gov[1]+'0'],20,7),t=g.towers[0];console.log(h.name,'|',h.text.join(' '),'|',JSON.stringify([15,17,22].map(w=>{const q=field(gov,[h.id,gov[1]+'0',gov[1]+'0'],w,w);q.wave=w;const e=run(q,h.name);delete e.time;delete e.leak;return e})))}
else if(process.argv[2]==='mas'){const seen={};for(const gov of R.govs)for(const el of gov.slice(1,5))R.roster[el].forEach((t,i)=>{if(seen[t.name])return;seen[t.name]=1;const b=new R.Game(gov).blueprint(el+i);const e=run(field(gov,[el+i,el+'0',el+'0'],13+i,i+3),t.name);console.log(el,i,t.name,'→',b.master.name+':',b.master.text.join(' ')||'!!!','|',b.text.join(' ').slice(0,process.argv[3]?400:0))})}
else for(const gov of R.govs)for(const way of [0,1]){const out=[];for(const [w,s] of [[11,1],[16,2],[17,5],[24,3],[31,6]]){const ids=[0,1,2,3,4].map(i=>gov[1]+i).concat(gov[2]+'0',gov[3]+'1',gov[1]+'0',gov[1]+'0','hybrid-'+gov[2],gov[1]+5);const base=run(field(gov,ids,w,s),gov[0]),e=run(field(gov,ids,w,s,way,[0,1,2]),gov[0]+way);out.push(base.leak+'→'+e.leak+(e.host?'h':''))}console.log(gov[0],way,out.join('  '))}
console.log('bad',[...new Set(bad)])
