// 6.13: das Great Echo. Am Ende muss `bad []` stehen.
require('../game/game.js');const R=Rune,bad=[],check=(ok,t)=>{if(!ok)bad.push(t)},gov=n=>R.govs.find(v=>v[1]===n)
const make=(el,work=0)=>{const g=new R.Game(gov(el),true);R.setupMap(g,0);g.seed=7;return Object.assign(g,{gold:1e6,wood:20,lives:9000,wave:20,work})}
const fill=(g,ids,n)=>{let i=0;for(let y=1;y<10;y++)for(let x=3;x<14&&i<n;x++)if(g.build(ids[i%ids.length],x,y))i++;check(i===n,'Bau');g.upgradeMany(g.towers);return g}
const run=(g,s=40)=>{g.start();for(let k=0;k<s*20&&g.active;k++)g.tick(.05);return g}
// Kauf: fünf Teile zu 1000, nicht mehr, nicht ohne Gold
{const g=make('Fire');g.gold=5500;let n=0;while(g.buildWork())n++;check(n===5&&g.gold===500&&g.workError()==='Yours','Kauf '+n);const h=make('Fire');h.gold=999;check(!h.buildWork()&&h.work===0&&h.workError()==='Need 1 Gold','zu wenig')}
// Ein Schlag kommt mit dem richtigen Anteil zurück, genau einmal
for(let w=0;w<6;w++){const g=make('Steel',w);g.build('Steel0',5,5)||g.build('Steel0',5,4);const t=g.towers[0];Object.assign(g,{active:true,total:9,spawnCount:9,spawnTimer:1e9});t.blocked=1e9
 const e={id:++g.id,w:20,kind:'normal',armor:0,hp:1e6,max:1e6,role:'',route:g.routes[0],age:0,grit:0,p:10,speed:0,slow:0,stun:0,tox:0,reward:1};[e.x,e.y]=e.route[10];g.enemies.push(e);g.source=t;g.strike(t,e,100);g.source=null
 const a=1e6-e.hp;for(let k=0;k<40;k++)g.tick(.05);const b=1e6-e.hp-a;check(Math.abs(b/a-R.echo7.share[w])<.35&&(w?b>0:b===0),'Anteil '+w+' '+(b/a).toFixed(2));check(t.dealt>=a+b-1,'Schaden zählt beim Turm '+w)}
// Jede Klasse: keine Fehler, kein NaN, Speichern mitten in der Welle, die Klassenregel greift mit fremden Türmen
const sign={Fire:g=>Object.keys(g.embers).length,Frost:g=>g.enemies.some(e=>e.cold>0||e.ice||e.glaze),Storm:g=>g.arcs,Wind:g=>g.lifts,Arcane:g=>g.jumps,Steel:g=>g.crossfires,Stone:g=>g.towers.some(t=>t.element!=='Stone'&&t.bastion>2),Light:g=>g.enemies.some(e=>e.mark>0),Water:g=>Object.keys(g.current).length,Shadow:g=>Object.keys(g.graves).length,Venom:g=>g.brews,Jade:()=>true}
for(const v of R.govs){const el=v[1],seen=[0,5].map(w=>{const g=make(el,w),o=g.wishList().find(x=>x.kind==='school'&&!['Fire','Stone'].includes(x.el)).el;g.wish('school:'+o);fill(g,[o+'0',o+'1',o+'2'],14);g.start();let hit=false;for(let k=0;k<1400&&g.active;k++){g.tick(.05);hit=hit||!!sign[el](g);for(const e of g.enemies)if(!(e.hp<=e.max*1.01)||Number.isNaN(e.hp))bad.push('NaN '+el)
   if(k===300){const c=R.revive(JSON.parse(JSON.stringify(R.plain(g))));check(c.work===w,'Speichern '+el);for(let q=0;q<100;q++)c.tick(.05)}}return hit})
 check(seen[1],'Regel '+el);if(el!=='Jade')check(!seen[0],'Regel ohne Echo '+el);check(R.echo7.text[el],'Text '+el)}
// Alte Spielstände ohne Echo
{const g=make('Fire'),p=JSON.parse(JSON.stringify(R.plain(g)));delete p.work;const c=R.revive(p);check(c.work===0,'alt');run(fill(c,['Fire0'],4),10)}
console.log('bad',[...new Set(bad)])
