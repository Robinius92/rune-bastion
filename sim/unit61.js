// Regeln für Wind, Arcane und Storm: jede Mechanik muss mindestens einmal auftreten.
require('../game/game.js');const R=Rune,bad=[],seen={}
function setup(gov,ids,wave,seed,lv=3,map=2){const g=new R.Game(gov,true);g.seed=seed;R.setupMap(g,map,1);g.training=true;g.gold=1e7;g.wood=99;g.wave=wave;g.lives=9999
 for(const el of gov.slice(2,5))g.wish('school:'+el);for(const el of gov.slice(1,5)){const o=g.hallOffer(el).map(t=>t.id),w=ids.filter(i=>o.includes(i)).slice(0,2);g.wish('hall:'+el,[...w,...o.filter(i=>!w.includes(i))].slice(0,2))}g.wish('ultimate')
 const near=(x,y)=>[...g.pathSet].filter(q=>{const [a,b]=q.split(',');return Math.hypot(a-x,b-y)<2}).length,c=[];for(let y=0;y<11;y++)for(let x=2;x<16;x++)if(!g.pathSet.has(x+','+y))c.push([near(x,y),x,y]);c.sort((a,b)=>b[0]-a[0])
 const at=[];for(const id of ids){const q=c.filter(k=>!g.towers.some(t=>t.x===k[1]&&t.y===k[2])).sort((a,b)=>{const d=k=>at.length?Math.min(...at.map(p=>Math.hypot(p[0]-k[1],p[1]-k[2]))):0;return (d(a)>1.5)-(d(b)>1.5)||b[0]-a[0]})[0];if(g.build(id,q[1],q[2])){at.push([q[1],q[2]]);for(let l=1;l<lv;l++)g.upgrade(g.towers.at(-1))}else bad.push('build '+id+' '+g.buildError(id,q[1],q[2]))}
 return g}
// Jede Fähigkeit wird gezählt, indem ihre Methode umhüllt wird.
const hit=n=>seen[n]=(seen[n]||0)+1,P=R.Game.prototype,wrap=(name,f)=>{const o=P[name];P[name]=function(...a){f.call(this,...a);return o.apply(this,a)}}
wrap('updraft',function(t){hit('updraft');if(t.rebound)hit('rebound')});wrap('landed',function(t,e,rode){if(rode)hit('ride');if(e.flung)hit('fling');for(const b of this.towers)if(Math.hypot(b.x-e.x,b.y-e.y)<=this.rangeOf(b)){if(b.snare&&e.hp>0&&e.kind!=='air')hit('snare');if(b.rush)hit('rush')}})
wrap('pileUp',()=>hit('pileUp'));wrap('threw',function(e){hit('threw');for(const t of this.towers)if(Math.hypot(t.x-e.x,t.y-e.y)<=this.rangeOf(t)){if(t.interest)hit('interest');if(t.aftertone)hit('aftertone')}});wrap('discharge',function(t,e){hit('discharge');if(t.earth&&t.lucky&&!this.arcing)hit('earth');if(e.volts===4)hit('lowvolt');for(const k of ['conductive','cling'])if(this.fieldOf(e,k))hit(k);for(const b of this.towers){if(b.relay)hit('relay');if(b.gridfeed)hit('gridfeed')}})
wrap('charge',function(t,e,main){if(t.surged&&main)hit('overload');if(this.effects.some(q=>q.kind==='cloud'&&this.towerAt(q.from+1)?.thick&&Math.hypot(q.x-e.x,q.y-e.y)<=1.4))hit('thick')})
function run(g,label){g.start();let k=0;while(g.active&&k++<12000){if(k===150)g=R.revive(JSON.parse(JSON.stringify(R.plain(g))));g.tick(.05)
  for(const c of g.casts)if(c.fx6&&c.age<.06)hit(c.fx6);for(const e of g.enemies){for(const n of ['hp','x','p','thrown','again','recent','voltPool'])if(e[n]!==undefined&&!isFinite(e[n]))return bad.push('NaN '+n+' '+label);if(e.p<0)bad.push('p '+label);if(g.dejaOf(e)>0)hit('deja');if(e.deja2>0)hit('deja2')}
  if(g.effects.some(q=>q.kind==='twister'&&q.route&&q.hit.length))hit('wander');if(!isFinite(g.mana))return bad.push('mana '+label)}
 if(g.active)bad.push('endless '+label);return g}
for(const [name,el] of [['Zephyra','Wind'],['Selyra','Arcane'],['Torvak','Storm']]){const gov=R.govs.find(g=>g[0]===name)
 for(const halls of [[3,4],[5,6],[4,5]])for(const [w,s] of [[14,1],[21,5],[27,2]])run(setup(gov,[0,1,2,...halls,0,0].map(i=>el+i),w,s),name+halls+w)
 for(const lv of [1,2])run(setup(gov,[0,1,2,3,4].map(i=>el+i),18,3,lv),name+' lv'+lv)}
console.log(seen);for(const k of ['updraft','impact','ride','rebound','fling','snare','rush','crash','wander','dejavu','deja','deja2','interest','aftertone','discharge','earth','lowvolt','conductive','cling','relay','gridfeed','overload','thick'])if(!seen[k])bad.push('never '+k)
if(process.argv[2])for(const el of ['Wind','Arcane','Storm'])for(const t of new R.Game(R.govs.find(g=>g[1]===el)).types.filter(t=>t.element===el))console.log(t.name,'|',t.text.join(' '),'| II',t.adept?.name,t.adept?.text.join(' '),'| III',t.master?.name,t.master?.text.join(' '))
console.log('bad',[...new Set(bad)])
