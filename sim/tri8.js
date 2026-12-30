// Vergleicht alle Dreier alt und neu: node sim/tri8.js [Name] (PART=0 bis 3 teilt die Arbeit auf vier Prozesse). alt/ ist die vorherige Fassung von game/. Stufe I und III je 8 Wellen auf Veteran.
const fs=require('fs'),vm=require('vm'),load=p=>{const c={console};c.globalThis=c;vm.createContext(c);vm.runInContext(fs.readFileSync(p+'/game.js','utf8'),c);return c.Rune}
const A=fs.existsSync('alt/game.js')?load('alt'):null,B=load(process.env.RB||'game'),only=process.argv[2],bad=[]
function field(R,gov,name,wave,seed,lv,map){
 const g=new R.Game(gov,true);g.seed=seed;R.setupMap(g,map);g.gold=1e9;g.wood=99;g.wave=wave-1;g.lives=9999;const f=g.types.find(t=>t.name===name)
 g.unlocked=[...f.chain];g.halls=[...f.chain];for(const el of f.chain)g.picks[el]=[el+3,el+4]
 const c=[];for(let y=0;y<11;y++)for(let x=3;x<15;x++){let k=0;for(const q of g.pathSet){const [a,b]=q.split(',');k+=Math.hypot(a-x,b-y)<2.8}c.push([k,x,y])}c.sort((a,b)=>b[0]-a[0]);let n=0
 const put=(id,l)=>{for(;n<c.length;n++)if(g.build(id,c[n][1],c[n][2])){const t=g.towers.at(-1);for(let i=1;i<l;i++)g.upgrade(t);t.since=0;n++;return t}throw Error('kein Platz '+id+' '+g.message)}
 const t=lv?put(f.id,lv):null,others=g.types.filter(t=>t.damage&&!t.hybrid&&!t.ultimate&&!t.triple&&f.chain.includes(t.element)&&(!t.hall||t.id===t.element+3||t.id===t.element+4)&&!t.max)
 for(let i=0;i<Math.min(14,4+wave/2.5);i++)put(others[i%others.length].id,wave>24?3:2);if(t&&t.hits)t.dealt=0;return [g,t]}
const W=[[16,1,0],[19,2,1],[22,3,2],[24,4,3],[28,5,4],[31,6,5],[34,7,6],[38,8,7]]
function run(R,name,lv){let leak=0,d=0,all=0,time=0;const gov=R.govs.find(v=>new R.Game(v).types.some(t=>t.name===name))
 for(const [w,s,m] of W){let [g,t]=field(R,gov,name,w,s,lv,m),k=0;const L=g.lives;if(!g.start())throw Error('start');while(g.active&&k++<8000){g.tick(.05);if(k===200&&R===B){const i=g.towers.indexOf(t);g=R.revive(JSON.parse(JSON.stringify(R.plain(g))));t=g.towers[i]}for(const e of g.enemies)if(!(e.p>=0)||!isFinite(e.hp)||!isFinite(e.x)||!isFinite(e.tox)){bad.push('NaN '+name);break}}
  if(g.active)bad.push('endlos '+name+' '+w);leak+=L-g.lives;time+=k*.05;const sum=g.towers.reduce((n,t)=>n+t.waveDamage,0);all+=t?t.waveDamage/sum:0}
 return [leak,Math.round(all/W.length*100)+'%',Math.round(time)]}
module.exports={field,B,bad}
if(require.main===module){const names=[...new Set(B.govs.flatMap(v=>new B.Game(v).types.filter(t=>t.triple).map(t=>t.name)))].filter((n,i)=>(!only||n.includes(only))&&(!process.env.PART||i%4===+process.env.PART))
 for(const n of names){const f=(R,l)=>R?run(R,n,l).join(' / '):'-';console.log(n.padEnd(20),'ohne',f(B,0).split(' /')[0].padStart(4),'| alt I',f(A,1).padEnd(16),'III',f(A,3).padEnd(16),'| neu I',f(B,1).padEnd(16),'III',f(B,3))}
 console.log('bad',[...new Set(bad)])}
