// 6.12: die vier legendären Anordnungen. Am Ende muss `bad []` stehen.
require('../game/game.js');const R=Rune,bad=[],check=(ok,t)=>{if(!ok)bad.push(t)},gov=n=>R.govs.find(v=>v[1]===n)
const make=(a,b)=>{const g=new R.Game(gov(a),true);R.setupMap(g,0);g.seed=7;Object.assign(g,{gold:1e6,wood:20,lives:900,wave:13});if(b)g.wish('school:'+b);return g}
const put=(g,id,x,y)=>{const ok=g.build(id,x,y);check(ok,'Bau '+id+' '+x+' '+y+' '+g.buildError(id,x,y));return g.towers.at(-1)},ids=g=>g.legends.map(l=>l.id).join()
const open=(g,x,y)=>!g.pathSet.has(x+','+y)&&!g.barred.has(x+','+y),each=f=>{for(let y=0;y<R.rows;y++)for(let x=0;x<R.cols;x++)if(f(x,y))return [x,y]}
const run=(g,s,f)=>{for(let k=0;k<s*20&&g.active;k++){g.tick(.05);f?.()}}
{const g=make('Stone'),c=each((x,y)=>open(g,x,y)&&[[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>open(g,x+a,y+b)&&x+a>=0&&y+b>=0&&x+a<17&&y+b<11));const l=[[1,0],[-1,0],[0,1],[0,-1]];l.forEach(([a,b],i)=>{check(!g.legends.length,'zu früh');put(g,'Stone0',c[0]+a,c[1]+b)})
 check(ids(g)==='circle','Steinkreis');g.start();let n=0;run(g,40,()=>{n+=g.casts.filter(q=>q.fx6==='menhir'&&q.age===0).length});check(n>0&&n<5,'Menhir '+n);check(R.revive(JSON.parse(JSON.stringify(R.plain(g)))).legends.length===1,'Speichern')
 g.active=false;g.enemies=[];put(g,'Stone0',...c);check(!ids(g),'Mitte verbaut')}
for(const el of ['Steel','Wind']){const g=make(el),c=each((x,y)=>x<12&&[0,1,2,3,4].every(i=>open(g,x+i,y)));for(let i=0;i<5;i++){check(!ids(g),'zu früh');put(g,el+'0',c[0]+i,c[1])}check(ids(g)==='arrow','Pfeil '+el);g.start();let n=0;run(g,60,()=>{n+=g.casts.filter(q=>q.fx6==='stararrow'&&q.age===0).length});const road=[...g.pathSet].some(k=>+k.split(',')[1]===c[1]);check(road===n>0,'Pfeil fliegt '+n);g.active=false;g.sell(g.towers[2]);check(!ids(g),'verkauft')}
{const g=make('Shadow','Light'),c=each((x,y)=>x>1&&x<15&&[-2,0,2].every(i=>open(g,x+i,y)));put(g,'Shadow0',...c);put(g,'Light0',c[0]-2,c[1]);check(!ids(g),'zu früh');const t=put(g,'Light0',c[0]+2,c[1]);check(ids(g)==='sun','Sonne');g.start();let n=0,m=0;run(g,90,()=>{const k=g.casts.filter(q=>q.fx6==='eclipse'&&q.age===0).length;if(k)m=g.enemies.every(e=>e.mark>=7.9||e.hp<=0);n+=k});check(n===1&&m,'Finsternis '+n);check(g.legendOf(t).length===1,'Turm')}
{const g=make('Fire');let c;for(let s=1;s<200&&!c;s++){g.seed=s;c=g.fields.find(f=>f.kind==='rune')}let n=0;for(let a=-1;a<2&&n<3;a++)for(let b=-1;b<2&&n<3;b++)if((a||b)&&!g.buildError('Fire0',c.x+a,c.y+b)){put(g,'Fire0',c.x+a,c.y+b);n++}check(n===3&&ids(g)==='nest','Nest '+n);g.start();let d=0;run(g,40,()=>{d=Math.max(d,g.effects.filter(q=>q.young).length)});check(d===1,'Drache '+d)}
for(const l of Object.values(R.legends))check(l.hint&&l.how&&l.text,'Text')
console.log('bad',[...new Set(bad)])
