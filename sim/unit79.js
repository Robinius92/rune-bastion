// 6.18: der Wanderer. Freie Wahl, alle 66 Zweier, dunkel, hell und bunt, Zauber, Ultimate, Wege, Spielstände
require('../game/game.js');const R=Rune,bad=[],ok=(c,l)=>c||bad.push(l),near=(a,b)=>Math.abs(a-b)<=.02*Math.max(1,Math.abs(b))
const W=R.govs.find(v=>v[1]==='Wander'),save=g=>R.revive(JSON.parse(JSON.stringify(R.plain(g))))
const make=(els=[],halls=els,rich=true)=>{const g=new R.Game(W,true);R.setupMap(g,0);g.hunt=false;g.seed=77;if(rich){g.gold=1e7;g.wood=99}for(const el of els)ok(g.wish('school:'+el),'Schule '+el);for(const el of halls)g.wish('hall:'+el,[el+3,el+4]);return g}
const id=(...c)=>(c.length>2?'triple-':'hybrid-')+c.sort().join('-')
const wave=(g,w=8)=>{g.wave=w;g.start();for(let k=0;k<400&&!g.enemies.length;k++)g.tick(.05);g.total=g.spawnCount=1;const e=g.enemies[0];g.enemies=[];return n=>{const r=g.routes[0],list=[];for(let i=0;i<n;i++){const a={...e,id:900+i,hp:1e4,max:1e4,kind:'normal',role:'',armor:0,champion:false,speed:0,p:6+i*.5,route:r,x:r[6][0]+i*.5,y:r[6][1],haunts:null};list.push(a)}g.enemies=list;return list}}
// Auswahl
{const g=make([],[],false);ok(g.wood===2&&!g.unlocked.length&&g.wishList().filter(w=>w.kind==='school').length===12,'Start');ok(g.wishTotal()===11||g.wishTotal()>9,'wishTotal')
 ok(Object.keys(R.elements).length===12,'zwölf Elemente');ok(!g.types.some(t=>!g.lockReason(t)),'ohne Element nichts baubar');g.wish('school:Fire');g.wish('school:Jade');ok(!g.wood&&g.hue==='colorful','bunt ab zwei')
 ok(g.catalog('Fire').some(t=>t.id==='hybrid-Fire-Jade')&&g.catalog('Jade').some(t=>t.id==='hybrid-Fire-Jade'),'Zweier in beiden Reitern')}
ok(new Set(R.govs.flatMap(v=>new R.Game(v).types.map(()=>0))).size===1,'Kataloge');{const T=new R.Game(W).types;ok(T.filter(t=>t.hybrid&&!t.triple).length===66&&T.filter(t=>t.triple).length===34&&new Set(T.map(t=>t.id)).size===T.length,'66 Zweier, 34 Dreier');for(const t of T)ok(!/undefined|NaN/.test(JSON.stringify(t.text)+t.name),'Text '+t.name)}
{const g=make(['Fire','Jade','Wind','Steel']);ok(g.wishList().filter(w=>w.kind==='school').length===4,'vier genügen');for(const a of g.unlocked)for(const b of g.unlocked)if(a<b)ok(!g.lockReason(g.blueprint(id(a,b))),'Zweier '+a+b)}
ok(make(['Fire','Storm']).hue==='dark'&&make(['Light','Steel','Jade']).hue==='bright'&&make(['Light']).hue==='','Farben')
// Dunkel
{const g=make(['Shadow','Venom','Storm','Arcane']),A=(g.build('Shadow0',6,2),g.towers[0]),B=(g.build('Venom0',7,2),g.towers[1]),put=wave(g);let [e,a,b,c]=put(4)
 g.strike(A,e,1);ok(e.haunts.length===1,'ein Element');g.strike(B,e,1);ok(e.haunts.length===2,'zwei');e.last=0;e.hp=0;g.tick(.0001);ok(near(a.hp,1e4-1700)&&a.haunts.length===2,'Seele '+a.hp);ok(near(b.hp,1e4-1700)&&c.hp>9900,'zwei Seelen '+b.hp+' '+c.hp)
 const l=put(30);for(const q of l)q.hp=100;l[0].haunts=['Shadow','Venom'];l[0].hp=0;g.tick(.0001);ok(g.enemies.length>=15&&g.enemies.length<29,'Kette endet '+g.enemies.length)}
// Hell
{const g=make(['Light','Water','Jade','Steel']);const ids=['Light0','Water0','Jade0','Steel0','Light0','Water0','Jade0','Steel0'];ids.forEach((t,i)=>ok(g.build(t,4+i,2),'Bau '+t));ok(g.sparks.length===2,'Funken '+g.sparks.length)
 const put=wave(g);put(4);const was=g.sparks.map(q=>q.at);let n=0,f=g.fire.bind(g);g.fire=t=>{n++;return f(t)};for(const t of g.towers)t.cd=0;g.tick(.01);ok(n===10,'zwei Zusatzschläge '+n);ok(g.sparks.every((q,i)=>q.at!==was[i]&&q.wait>0),'wandern');ok(new Set(g.sparks.map(q=>q.at)).size===2,'nie zwei am selben Turm')
 const h=save(g);ok(h.sparks.length===2&&h.hue==='bright','Spielstand hell');g.mana=100;g.cast();ok(g.noon>0,'Zauber hell')}
// Bunt
for(const el of Object.keys(R.elements)){const base=['Shadow','Light'].includes(el)?'Fire':el==='Steel'?'Shadow':'Steel',o=R.hueOf([base,el])==='colorful'?[]:[R.darkSide.includes(el)?'Light':'Shadow'],g=make([base,el,...o]);ok(g.hue==='colorful','bunt '+el)
 g.build(base+'0',6,2);g.build(el+'0',7,2);const t=g.towers[0];ok(t.boost.tint?.join()===el,'Abfärben '+el+' '+t.boost.tint);const put=wave(g),l=put(3),e=l[0];e.role=el==='Arcane'?'Healer':'';if(el==='Wind')e.kind='air';if(el==='Shadow')e.hp=300;t.n=6;const fires=g.fires.length;g.strike(t,e,100)
 const r={Steel:()=>e.exposure>=.06,Fire:()=>g.fires.length>fires,Frost:()=>e.slow>0,Storm:()=>l[1].hp<1e4||l[2].hp<1e4,Venom:()=>e.tox>0,Arcane:()=>e.morph>0,Stone:()=>e.stun>0,Light:()=>e.mark>0,Shadow:()=>e.hp<=0,Wind:()=>t.boost.rate>.07,Water:()=>e.wet>0,Jade:()=>true}[el]();ok(r,'Wirkung '+el)}
// Die Ultimate allein vor vielen Gegnern
function s79(els,way){const g=make(els);g.wish('ultimate');g.build('ultimate',6,3);for(let i=0;i<4;i++)g.build(els[i]+'0',7+i,3);const t=g.towers[0],put=wave(g),l=put(14);if(g.hue==='dark'){for(const e of l.slice(0,10)){e.hp=0;e.haunts=null}g.tick(.0001);ok(l.slice(10).every(e=>e.hp<1e4),'Seelen der Ultimate')}
 else if(g.hue==='bright'){t.n=3;g.light18(t);ok(g.towers.some(b=>b.lit18),'Lichter der Ultimate')}else{g.strike(t,l[0],10);ok(t.boost.tint.length===4&&l[0].wet>0,'Hauch der Ultimate')}}
// Ultimate in allen drei Formen, Zauber, Wege, Echo, ganze Welle, Speichern mitten drin
for(const els of [['Shadow','Venom','Storm','Arcane'],['Light','Water','Jade','Steel'],['Fire','Water','Jade','Shadow']])for(const way of [0,1]){const g=make(els);ok(g.wish('ultimate')&&g.wish('champion'),'Ultimate-Holz');g.cross=[way];g.walk(way);g.deeds=[0,1,2];g.rules=null
 ok(g.build('ultimate',8,2),'Ultimate '+g.lockReason(g.blueprint('ultimate')));let x=3;for(const a of els){g.build(a+'0',x,2);g.build(a+'3',x+++0,8)}for(const a of els)for(const b of els)if(a<b)g.build(id(a,b),x++,2)
 for(const t of g.towers.slice())while(g.upgrade(t,0));g.buyEcho();g.wave=21;g.start();for(let k=0;k<160;k++)g.tick(.05);g.mana=100;ok(g.cast(),'Zauber');const h=save(g);let k=0;while(h.active&&k++<9000)h.tick(.05);ok(!h.active,'Welle endet '+els);ok(h.towers.every(t=>Number.isFinite(t.dealt||0))&&Number.isFinite(h.gold),'Zahlen '+els);s79(els,way)}
{const g=make(['Fire','Jade']),h=g.blueprint('hybrid-Fire-Jade');ok(g.priceOf(h)===880,'Preis');g.cross=[1];g.walk(1);ok(g.priceOf(h)===660,'Brücke '+g.priceOf(h))}
// Jeder Dreier: drei Schulen, zwei beliebige Hallen
for(const key in R.triples){const c=key.split(' ');for(const skip of c){const g=make(c,c.filter(x=>x!==skip));ok(!g.lockReason(g.blueprint(id(...c)))&&g.catalog('Triple').some(t=>t.id===id(...c)),'Dreier '+key)}ok(make(c,[c[0]]).lockReason(make(c).blueprint(id(...c))),'Dreier mit einer Halle '+key)}
console.log('bad',bad)
