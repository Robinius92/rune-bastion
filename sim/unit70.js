// 6.11: Stufe IV für Arcane (tall), kein Aufschlag und Schwellen für Wind (wide)
require('../game/game.js');const R=Rune,bad=[],ok=(c,l)=>c||bad.push(l)
const gov=el=>R.govs.find(v=>v[1]===el),make=el=>{const g=new R.Game(gov(el),true);R.setupMap(g,0);g.gold=1e7;g.wood=99;return g}
const spots=g=>{const r=[];for(let y=0;y<11;y++)for(let x=0;x<17;x++)if(!g.pathSet.has(x+','+y)&&!g.barred.has(x+','+y))r.push([x,y]);return r}
const put=(g,id,n=1)=>{for(const [x,y] of spots(g)){if(!n)break;if(g.build(id,x,y))n--}return g.towers.at(-1)}
const halls=(g,el,ids)=>g.wish('hall:'+el,ids)
// Stufe IV: alle sieben Arcane-Türme, sonst niemand
for(const ids of [[3,4],[5,6]]){const g=make('Arcane');halls(g,'Arcane',ids.map(i=>'Arcane'+i));for(const b of g.types.filter(t=>t.element==='Arcane'&&R.plainTower(t)&&!g.lockReason(t))){
 const t=put(g,b.id);for(let i=0;i<5;i++)g.upgrade(t);ok(t.level===4&&t.spent>=b.cost*7.9,b.name+': Stufe IV');const l3=g.shape({...t,level:3})
 ok(b.damage?t.damage>l3.damage*1.8:t.rate<l3.rate,b.name+': stärker');ok(t.mode==='cast'?t.rate<l3.rate*.65:t.carry===1&&t.ramp[1]>l3.ramp[1],b.name+': Fähigkeit')
 ok(g.layers(t).three.length,b.name+': Text');const q=R.revive(JSON.parse(JSON.stringify(R.plain(g)))).towers.at(-1);ok(q.level===4&&q.damage===t.damage&&q.rate===t.rate,b.name+': Spielstand')}}
{const g=make('Arcane');put(g,'Arcane0',3);for(let i=0;i<9;i++)g.upgradeMany(g.towers,0);ok(g.towers.every(t=>t.level===3),'Sammel-Upgrade darf nicht auf IV gehen')
 g.upgrade(g.towers[0]);ok(g.towers[0].level===4,"einzeln auf IV")}
for(const el of Object.keys(R.elements))if(!R.tall[el]){const g=make(el),t=put(g,el+'0');for(let i=0;i<5;i++)g.upgrade(t);ok(t.level===3,el+': nur bis III')}
for(const v of R.govs)for(const t of new R.Game(v,true).types)ok(!!t.crest===(!!R.tall[t.element]&&R.plainTower(t)&&(t.damage>0||t.mode==='cast')),v[0]+' '+t.name+': crest')
// Der Bonus bleibt beim Zielwechsel, auch bei mehreren Zielen
for(const [id,pick] of [['Arcane0',null],['Arcane5',['Arcane5','Arcane6']]])for(const lv of [1,4]){const g=make('Arcane');if(pick)halls(g,'Arcane',pick);g.wave=6;const c=spots(g).sort((a,b)=>Math.min(...g.routes[0].slice(-9,-4).map(p=>Math.hypot(p[0]-a[0],p[1]-a[1])))-Math.min(...g.routes[0].slice(-9,-4).map(p=>Math.hypot(p[0]-b[0],p[1]-b[1]))))[0];g.build(id,...c);const t=g.towers[0];for(let i=1;i<lv;i++)g.upgrade(t)
 g.start();let low=0,top=0,lim=pick?.2:.5,ids=new Set();for(let k=0;k<2400&&g.active;k++){for(const e of g.enemies)if(!e.fat){e.fat=1;e.hp=e.max*=800}g.tick(.05);if(t.lock)ids.add(t.lock);const v=t.multi>1?Math.min(...Object.values(t.locks||{x:0})):t.ramped||0;if(top>lim&&v<top*.5)low++;top=Math.max(top,v)}
 ok(lv===4?!low&&top>lim&&(t.multi>1||ids.size>1):!!pick||low>0,id+' Stufe '+lv+': fällt '+low+' mal, höchstens '+top+', Ziele '+ids.size)}
// Wind: kein Aufschlag, zählt nicht mit
{const g=make('Wind');g.wish('school:Arcane');put(g,'Wind0',20);ok(g.priceOf(g.blueprint('Wind0'))===60&&g.priceOf(g.blueprint('Arcane0'))===70,'20 Wind: kein Aufschlag');put(g,'Arcane0',13);ok(g.priceOf(g.blueprint('Arcane0'))===76&&g.priceOf(g.blueprint('Wind0'))===60,'13 Arcane: +8 %')}
// Schwellen
for(const [n,w,need] of [[5,0,3],[6,1,3],[11,1,3],[12,2,2]]){const g=make('Wind');put(g,'Wind0',n);g.layout();ok(g.winds===w&&g.liftAt({x:-9,y:-9})===need,n+' Wind: Schwelle '+g.winds);
 g.wave=5;g.start();for(let k=0;k<1200&&g.enemies.length<4;k++){g.tick(.05);for(const e of g.enemies)e.hp=e.max=1e9}const l=g.enemies.filter(e=>e.kind!=='boss');ok(l.length>1,n+' Wind: zu wenige Gegner');for(const e of l){e.steady=false;e.kind='normal';e.x=l[0].x;e.y=l[0].y;e.hp=e.max=1e9;e.lift=0;e.gustRest=0;e.flew=0;e.gusts=null}
 l[0].gusts={[1+g.towers[0].x+R.cols*g.towers[0].y]:3};g.updraft(g.towers[0],l[0]);const up=l.filter(e=>e.lift>0).length;ok(up===(w?Math.min(4,l.length):1),n+' Wind: '+up+' von '+l.length+' in der Luft')}
// Undivided: alle Arcane-Türme mit Schaden teilen sich einen Bonus, halb auf Stufe III, ganz auf IV
{const g=make('Arcane'),near=(a,b)=>Math.abs(a-b)<1e-9;const t=put(g,'Arcane0');ok(g.share6(t)===0,'Stufe I: kein Anteil');for(let i=0;i<2;i++)g.upgrade(t);ok(near(g.share6(t),1),'ein Turm III: +100 %');g.upgrade(t);ok(near(g.share6(t),2),'ein Turm IV: +200 %')
 put(g,'Arcane0',9);ok(near(g.share6(t),1),'zehn Türme: +100 %');put(g,'Arcane2',3);ok(near(g.share6(t),1),'Hexing Prism zählt nicht');g.sell(g.towers[1]);ok(near(g.share6(t),10/9),'nach Verkauf: 10/9')
 const q=R.revive(JSON.parse(JSON.stringify(R.plain(g))));ok(near(q.power(q.towers[0]),g.power(t)),'Spielstand: gleicher Schaden')
 const w=make('Wind');const a=put(w,'Wind0');ok(w.share6(a)===0,'Wind: kein Anteil')}
console.log('bad',bad)
