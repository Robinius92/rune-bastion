const fs=require('fs'),vm=require('vm');const load=p=>{const c={console};c.globalThis=c;vm.createContext(c);vm.runInContext(fs.readFileSync(p+'/game.js','utf8'),c);return c.Rune}
const A=load(process.argv[2]||'alt'),B=load('game'),bad=[]
function field(R,gov,id,wave,seed,lv,map){const g=new R.Game(gov);g.seed=seed;R.setupMap(g,map,1);g.training=true;g.gold=1e7;g.wood=99;g.wave=wave;g.lives=9999
 for(const el of gov.slice(2,5))g.wish('school:'+el);if(id==='ultimate'){g.wish('hall:'+gov[1]);g.wish('ultimate')}for(const el of gov.slice(1,5))g.wish('hall:'+el)
 const c=[];for(let y=0;y<9;y++)for(let x=2;x<11;x++)if(!g.pathSet.has(x+','+y)){let k=0;for(const q of g.pathSet){const [a,b]=q.split(',');k+=Math.hypot(a-x,b-y)<2.4}c.push([k,x,y])}c.sort((a,b)=>b[0]-a[0])
 let n=0;const put=(id,l)=>{for(;n<c.length;n++)if(g.build(id,c[n][1],c[n][2])){for(let i=1;i<l;i++)g.upgrade(g.towers.at(-1));n++;return}}
 if(id)put(id,lv);for(const el of gov.slice(1,5)){put(el+'0',3);put(el+'3',2);put(el+'0',2)}return g}
function run(R,g,label){const L=g.lives,ev={};if(!g.start())throw 1;let k=0;while(g.active&&k++<12000){if(k===150)g=R.revive(JSON.parse(JSON.stringify(R.plain(g))))
  if(k%80===0)for(const el of g.unlocked)if(!g.strikeError(el)&&g.enemies[0]){g.castAt(el,g.enemies[0].x,g.enemies[0].y);break}
  g.tick(.05);for(const q of g.effects)ev[q.kind]=1;for(const e of g.enemies){for(const f of ['wet','lantern','freed','spared','mad','bare','still','mud','sent'])if(e[f]>0||e[f]===true||e[f]?.by)ev[f]=1;if(!(e.p>=0)||!isFinite(e.hp)||!isFinite(e.x)){bad.push('NaN '+label);return ev}}
  if(g.tide>0)ev.tide=1;if(g.decree>0)ev.decree=1;if(g.blocks.some(b=>b.clay))ev.clay=1;if(g.blocks.some(b=>b.convert))ev.convert=1;if(g.stasis>0)ev.stasis=1;if(g.blocks.some(b=>b.crater))ev.crater=1;if(g.blocks.some(b=>b.corpse))ev.corpse=1;if(g.bombs.some(b=>b.star))ev.star=1;if(g.casts.some(c=>c.toll))ev.toll=1;if(g.casts.some(c=>c.steam))ev.steam=1;if(g.towers.some(t=>t.tempered))ev.temper=1;if(g.fires.some(f=>f.tar))ev.tar=1
  if(!isFinite(g.gold)||!isFinite(g.mana))bad.push('gold '+label)}
 if(g.active)bad.push('endless '+label);ev.leak=L-g.lives;ev.t=Math.round(k*.05);ev.d=Math.round((g.towers[0].waveDamage||0)/1000);return ev}
const NEW=process.argv[3]==='new';const W=[[23,1,2],[27,2,3],[31,3,0],[33,4,5],[36,5,1],[29,6,4]],seen={}
B.govs.forEach((gov,gi)=>{if(NEW&&gi<10)return;for(const t of new B.Game(gov).types.filter(t=>(t.triple||t.hybrid||t.ultimate)&&(!t.hybrid||t.triple||process.argv[3])&&(!t.ultimate||process.argv[3])&&(process.argv[2]?t.name.includes(process.argv[2]):1))){if(process.argv[3]==='ult'&&!t.ultimate||seen[t.name])continue;seen[t.name]=1
 const f=(R,id,lv)=>{let l=0,d=0,T=0,ev={};for(const [w,s,m] of W){const e=run(R,field(R,R.govs.find(v=>v[0]===gov[0]),id,w,s,lv,m),t.name);l+=e.leak;d+=e.d;T+=e.t;for(const k in e)if(!'leak t d'.includes(k))ev[k]=1}return [l,d,T,Object.keys(ev).join()]}
 if(process.argv[3]==='ult'&&!t.ultimate)continue;const o=A.govs.some(v=>v[0]===gov[0])
 console.log(t.name.padEnd(20),'none',B?f(B,null,1)[0]:'','| old',o?f(A,t.id,1).slice(0,3).join('/'):'-',o?f(A,t.id,3).slice(0,3).join('/'):'','| new',f(B,t.id,1).slice(0,3).join('/'),f(B,t.id,3).join('/'))}})
console.log('bad',[...new Set(bad)])
