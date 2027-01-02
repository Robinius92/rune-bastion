// Richtung 1 gegen Richtung 2 auf Stufe III, je Turm im gleichen Trupp: PART=0..3 node sim/side8.js [Element]   Zahl: Anteil des Gegnerlebens, das der Trupp nimmt, gegenüber Stufe II (grob). Das Gegnerleben wird so gewählt, dass der Trupp auf Stufe II die Hälfte schafft
require('../game/game.js');const R=Rune,part=+(process.env.PART??-1),only=process.argv[2],runs=+(process.env.RUNS||3),W=(process.env.WAVES||'11,17,24').split(',').map(Number)
const rows=[];let no=0
for(const v of R.govs){const el=v[1];if(only&&el!==only)continue;for(let i=0;i<7;i++){if(process.env.IDS&&!process.env.IDS.split(' ').includes(el+i))continue;if(part>=0&&no++%4!==part)continue
 const team=(side,map,seed,w,f)=>{const g=new R.Game(v,true);R.setupMap(g,map);g.seed=seed;g.gold=1e7;g.wood=99;g.hunt=false;for(const [a,b] of [[3,4],[5,6]])if(i===a||i===b)g.wish('hall:'+el,[el+a,el+b]);if(i<3)g.wish('hall:'+el,[el+4,el+3])
  const way=[...g.pathSet].map(k=>k.split(',').map(Number)),c=R.cols>>1,sp=[];for(let y=0;y<11;y++)for(let x=0;x<17;x++)sp.push([x,y]);const d=([x,y])=>{const n=way.map(([a,b])=>Math.hypot(a-x,b-y));return Math.min(...n)*2+Math.hypot(x-c,y-5)-n.filter(n=>n<2.3).length*.35};sp.sort((a,b)=>d(a)-d(b))
  const put=(id,s)=>{for(const [x,y] of sp)if(g.build(id,x,y)){const t=g.towers.at(-1);while(t.level<(s<0?2:3)&&g.upgrade(t,Math.max(0,s)));return t}}
  const n0=i>2?1:2;for(let k=0;k<n0;k++){put(el+i,side);put(el+'0',0);put(el+'1',0);put(el+'4',0)||put(el+'3',0);if(w>15)put(el+'0',0)}
  for(const t of g.towers)t.since=g.wave-8
  g.wave=w;g.mana=20;g.start();let all=0,got=0;const seen=new Map();let lives=g.lives=1e6
  for(let k=0;k<2600&&g.active;k++){for(const e of g.enemies)if(!seen.has(e.id)){if(!e.minion){e.hp*=f;e.max*=f}seen.set(e.id,e)}g.tick(.05)}
  for(const e of seen.values())if(!e.minion){all+=e.max;got+=e.max-Math.max(0,Math.min(e.max,e.hp))}return got/all}
 const s=[0,0,0];let n=0;for(let r=0;r<runs;r++)for(const w of W){n++;const m=r%2?1:0,z=77+r*991;let f=1,lo=.05,hi=60;for(let k=0;k<8;k++){f=Math.sqrt(lo*hi);team(-1,m,z,w,f)>.5?lo=f:hi=f}f=Math.sqrt(lo*hi);[-1,0,1].forEach((q,j)=>s[j]+=team(q,m,z,w,f))}
 rows.push([el+i,R.roster[el][i].name,...s.map(x=>Math.round(x/n*100))])}}
for(const r of rows)console.log(r[0].padEnd(8),r[1].padEnd(16),'II',r[2],' Heute +'+(r[3]-r[2]),' Neu +'+(r[4]-r[2]),' ',R.masteries[r[0].slice(0,-1)][+r[0].at(-1)][0],'/',R.others[r[0].slice(0,-1)][+r[0].at(-1)][0])
