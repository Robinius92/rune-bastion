// 6.13: das Great Echo. Am Ende muss `bad []` stehen.
require('../game/game.js');const R=Rune,bad=[],check=(ok,t)=>{if(!ok)bad.push(t)},gov=n=>R.govs.find(v=>v[1]===n)
const make=(el,echo=false)=>{const g=new R.Game(gov(el),true);R.setupMap(g,0);g.seed=7;return Object.assign(g,{gold:1e6,wood:20,lives:9000,wave:20,echo})}
const fill=(g,ids,n)=>{let i=0;for(let y=1;y<10;y++)for(let x=3;x<14&&i<n;x++)if(g.build(ids[i%ids.length],x,y))i++;check(i===n,'Bau');g.upgradeMany(g.towers);return g}
const run=(g,s=40)=>{g.start();for(let k=0;k<s*20&&g.active;k++)g.tick(.05);return g}
// Kauf: einmal für 5000, nicht ohne Gold
{const g=make('Fire');g.gold=10500;check(g.buyEcho()&&!g.buyEcho()&&g.gold===5500&&g.echoError()==='Yours','Kauf');const h=make('Fire');h.gold=4999;check(!h.buyEcho()&&!h.echo&&h.echoError()==='Need 1 Gold','zu wenig')}
// Ein Schlag kommt voll zurück, genau einmal
for(const w of [false,true]){const g=make('Steel',w);g.build('Steel0',5,5)||g.build('Steel0',5,4);const t=g.towers[0];Object.assign(g,{active:true,total:9,spawnCount:9,spawnTimer:1e9});t.blocked=1e9
 const e={id:++g.id,w:20,kind:'normal',armor:0,hp:1e6,max:1e6,role:'',route:g.routes[0],age:0,grit:0,p:10,speed:0,slow:0,stun:0,tox:0,reward:1};[e.x,e.y]=e.route[10];g.enemies.push(e);g.source=t;g.strike(t,e,100);g.source=null
 const a=1e6-e.hp;for(let k=0;k<40;k++)g.tick(.05);const b=1e6-e.hp-a;check(w?Math.abs(b/a-1)<.35:b===0,'Anteil '+w+' '+(b/a).toFixed(2));check(t.dealt>=a+b-1,'Schaden zählt beim Turm '+w)}
// Jede Klasse: keine Fehler, kein NaN, Speichern mitten in der Welle, die Klassenregel greift mit fremden Türmen
const sign={Fire:g=>Object.keys(g.embers).length,Frost:g=>g.enemies.some(e=>e.cold>0||e.ice||e.glaze),Storm:g=>g.arcs,Wind:g=>g.lifts,Arcane:g=>g.jumps,Steel:g=>g.crossfires,Stone:g=>g.towers.some(t=>t.element!=='Stone'&&t.bastion>2),Light:g=>g.enemies.some(e=>e.mark>0),Water:g=>Object.keys(g.current).length,Shadow:g=>Object.keys(g.graves).length,Venom:g=>g.brews,Jade:()=>true}
for(const v of R.govs.filter(v=>!R.wanders(v))){const el=v[1],seen=[false,true].map(w=>{const g=make(el,w),o=g.wishList().find(x=>x.kind==='school'&&!['Fire','Stone'].includes(x.el)).el;g.wish('school:'+o);fill(g,[o+'0',o+'1',o+'2'],14);g.start();let hit=false;for(let k=0;k<1400&&g.active;k++){g.tick(.05);hit=hit||!!sign[el](g);for(const e of g.enemies)if(!(e.hp<=e.max*1.01)||Number.isNaN(e.hp))bad.push('NaN '+el)
   if(k===300){const c=R.revive(JSON.parse(JSON.stringify(R.plain(g))));check(c.echo===w,'Speichern '+el);for(let q=0;q<100;q++)c.tick(.05)}}return hit})
 check(seen[1],'Regel '+el);if(el!=='Jade')check(!seen[0],'Regel ohne Echo '+el);check(R.echo7.text[el],'Text '+el)}
// Alte Spielstände ohne Echo, und aus der ersten Vorschau mit fünf Teilen: unfertige kommen als Gold zurück
for(const [work,echo,gold] of [[undefined,false,0],[0,false,0],[3,false,3000],[5,true,0]]){const g=make('Fire'),p=JSON.parse(JSON.stringify(R.plain(g)));delete p.echo;p.work=work;const c=R.revive(p);check(c.echo===echo&&c.gold===1e6+gold&&!('work' in c),'alt '+work);run(fill(c,['Fire0'],4),10)}
console.log('bad',[...new Set(bad)])
