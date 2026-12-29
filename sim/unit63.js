// Regeln für Steel (Kreuzfeuer), Light (Strahlen) und Shadow (verfluchter Boden). Jede Mechanik muss mindestens einmal auftreten.
require('../game/game.js');const R=Rune,bad=[],seen={}
function setup(gov,ids,wave,seed,map=2,lv=3){const g=new R.Game(gov,true);g.seed=seed;R.setupMap(g,map,1);g.training=true;g.gold=1e7;g.wood=99;g.wave=wave;g.lives=9999
 for(const el of gov.slice(2,5))g.wish('school:'+el);for(const el of gov.slice(1,5)){const o=g.hallOffer(el).map(t=>t.id),w=ids.filter(i=>o.includes(i)).slice(0,2);g.wish('hall:'+el,[...w,...o.filter(i=>!w.includes(i))].slice(0,2))}
 const near=(x,y,r)=>[...g.pathSet].filter(q=>{const [a,b]=q.split(',');return Math.hypot(a-x,b-y)<r}).length,c=[];for(let y=0;y<11;y++)for(let x=2;x<16;x++)if(!g.pathSet.has(x+','+y))c.push([near(x,y,2),x,y])
 const cross=k=>g.towers.filter(b=>{const n=Math.hypot(b.x-k[1],b.y-k[2]);if(!((b.x===k[1]||b.y===k[2])&&n<=4&&n>1))return false;const dx=Math.sign(k[1]-b.x),dy=Math.sign(k[2]-b.y);for(let i=1;i<n;i++)if(g.pathSet.has((b.x+dx*i)+','+(b.y+dy*i)))return true;return false}).length
 for(const id of ids){const q=c.filter(k=>!g.towers.some(t=>t.x===k[1]&&t.y===k[2])).sort((a,b)=>cross(b)*6+b[0]-cross(a)*6-a[0])[0];if(g.build(id,q[1],q[2])){for(let l=1;l<lv;l++)g.upgrade(g.towers.at(-1))}else bad.push('build '+id+' '+g.buildError(id,q[1],q[2]))}
 for(const t of g.towers)t.since=wave-3;return g}
function run(g,label){g.start();let k=0;const hit=n=>seen[n]=(seen[n]||0)+1;while(g.active&&k++<12000){if(k===150)g=R.revive(JSON.parse(JSON.stringify(R.plain(g))));if(k%200===60&&g.unlocked.includes('Light')&&g.blessing>0&&g.enemies[0])g.castAt('Light',g.enemies[0].x,g.enemies[0].y);g.tick(.05)
  for(const c of g.casts)if(c.fx6&&c.age<.06)hit(c.fx6)
  for(const e of g.enemies){if(!(e.p>=0)||!isFinite(e.hp)||!isFinite(e.x)||!isFinite(e.tox||0))return bad.push('NaN '+label);if(e.lit>0)hit('lit');if(e.focal>0)hit('focal');if(e.anchor>0)hit('anchor');if(e.leash>0)hit('leash');if(e.snagged>g.elapsed)hit('snag')}
  if(g.halos.length)hit('halo');if(g.allies.some(a=>a.ghost))hit('ghosts');if(g.towers.some(t=>t.zeroed>0))hit('zeroed');if(!isFinite(g.gold))return bad.push('gold '+label)}
 if(g.active)bad.push('endless '+label);return g}
for(const [name,el] of [['Aldren','Steel'],['Aurelia','Light'],['Morvane','Shadow']]){const gov=R.govs.find(g=>g[0]===name)
 for(const halls of [[3,4],[5,6],[3,6]])for(const map of [2,4])for(const [w,s] of [[11,1],[14,1],[21,5],[27,2]]){const g=setup(gov,[0,0,1,2,...halls,0,1].filter((i,n,a)=>!(el==='Light'&&(i===4||i===6)&&a.indexOf(i)<n)).map(i=>el+i),w,s,map);if(el==='Shadow'){for(const k of g.pathSet)g.graves[k]=w<14?9:w<20?38:101;for(const t of g.towers)if(t.discharge)t.loaded=11}run(g,name+halls+map+w)}
 for(const lv of [1,2])run(setup(gov,[0,0,1,2,3].map(i=>el+i),18,3,2,lv),name+' lv'+lv)}
// Der Fluch bleibt über Wellen und Speicherstände erhalten.
{const g=setup(R.govs.find(g=>g[0]==='Morvane'),[0,0,1,2,3].map(i=>'Shadow'+i),12,1),h=run(g,'keep'),n=Object.values(h.graves).reduce((a,b)=>a+b,0);if(!n)bad.push('no graves');const c=R.copyPlan(h);if(JSON.stringify(c.graves)!==JSON.stringify(h.graves))bad.push('graves lost');console.log('graves after one wave',n)}
// Strahlen: nur in Reihe, Spalte oder Diagonale, höchstens vier Felder, nur mit Straße dazwischen
{const g=new R.Game(R.govs.find(g=>g[0]==='Aurelia'),true);R.setupMap(g,0);for(const [x,y,x2,y2,want] of [[3,0,3,2,1],[3,0,4,2,0],[3,0,5,2,1],[3,2,5,2,0],[3,0,3,6,0]]){g.towers=[{element:'Light',x,y,range:1},{element:'Light',x:x2,y:y2,range:1}];g.shine();if(g.beams.length!==want)bad.push('beam '+[x,y,x2,y2])}}
console.log(seen);for(const k of ['crossfire','ring','snag','anchor','leash','shotdown','zeroed','lit','focal','relay','split','halo','awe','verdict','curse','hands','ghost','ghosts','soul','toll','harvest'])if(!seen[k])bad.push('never '+k)
if(process.argv[2])for(const el of ['Steel','Light','Shadow'])for(const t of new R.Game(R.govs.find(g=>g[1]===el)).types.filter(t=>t.element===el))console.log(t.name,'|',t.text.join(' '),'| II',t.adept?.name,t.adept?.text.join(' '),'| III',t.master?.name,t.master?.text.join(' '))
console.log('bad',[...new Set(bad)])
