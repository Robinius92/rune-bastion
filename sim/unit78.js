// 6.16: zwei Richtungen auf Stufe III. Wahl, Sammelkauf, Spielstände und jede der 84 neuen Fähigkeiten
require('../game/game.js');const R=Rune,bad=[],ok=(c,l)=>c||bad.push(l),near=(a,b,d=1e-6)=>Math.abs(a-b)<=d*Math.max(1,Math.abs(b))
const gov=el=>R.govs.find(v=>v[1]===el),wishes=[['hall',3,4],['hall',5,6]]
const make=(el,halls)=>{const g=new R.Game(gov(el),true);R.setupMap(g,0);g.gold=1e7;g.wood=99;g.hunt=false;g.seed=+process.env.SEED||77;if(halls)g.wish('hall:'+el,[el+halls[1],el+halls[2]]);return g}
const way=g=>[...g.pathSet].map(k=>k.split(',').map(Number)),gap=(g,x,y)=>Math.min(...way(g).map(([a,b])=>Math.hypot(a-x,b-y)))
// Baut nah an der Mitte der Straße, weitere Türme daneben
const put=(g,id,by)=>{const m=by||{x:8,y:5},r=[];for(let y=0;y<11;y++)for(let x=0;x<17;x++)r.push([x,y]);r.sort((a,b)=>Math.hypot(a[0]-m.x,a[1]-m.y)+gap(g,...a)*(by?0:3)-Math.hypot(b[0]-m.x,b[1]-m.y)-gap(g,...b)*(by?0:3));for(const [x,y] of r)if(g.build(id,x,y))return g.towers.at(-1)}
const up=(g,t,s)=>{while(t.level<3)g.upgrade(t,s);return t},save=g=>R.revive(JSON.parse(JSON.stringify(R.plain(g))))
// Ein Turm der Schule el, Platz i, neue Richtung, in einer laufenden Welle ohne Gegner
const scene=(el,i,s=1,w=6)=>{const halls=i>4?wishes[1]:i>2?wishes[0]:null,g=make(el,halls),t=put(g,el+i);if(!t||t.id!==el+i)throw Error(el+i+' '+g.reason);up(g,t,s);g.wave=w;g.start();for(let k=0;k<300&&!g.enemies.length;k++)g.tick(.05);g.proto=g.enemies[0];g.enemies=[];g.queue&&(g.queue.length=0);return [g,t]}
// Gegner auf der Straße, möglichst nah am Turm (off: Felder weiter vorn)
const spot=(g,t)=>{let b=null,d=99;for(const r of g.routes)r.forEach(([x,y],i)=>{const n=Math.hypot(x-t.x,y-t.y);if(i>3&&i<r.length-4&&n<d){d=n;b=[r,i]}});return b}
const foe=(g,t,o={},off=0)=>{const [route,i]=spot(g,t),p=Math.max(1,i+off),q=route[Math.round(p)],e={...structuredClone(g.proto),id:++g.id,route,p,x:q[0],y:q[1],hp:1e6,max:1e6,armor:0,kind:'normal',age:5,speed:0,stun:0,champion:false,steady:false,grim:false,role:'',rage:false,veiled:false,grit:0,cold:0,ice:false,mark:0,wet:0,tox:0,volts:0,...o};g.enemies.push(e);return e}
const run=(g,s)=>{for(let k=0;k<s/.05;k++){if(!g.enemies.length)foe(g,g.towers[0],{hp:1e9,max:1e9,p:0});g.tick(.05)}},still=g=>g.towers.forEach(t=>t.cd=999)
const die=(g,t,e)=>{g.source=t;g.hurt(e,5);e.fallen=true;g.fell(e);g.source=null;g.enemies=g.enemies.filter(a=>a!==e)}
const N=(el,i)=>R.others[el][i][0]
// 1. Wahl
{const g=make('Steel'),a=put(g,'Steel0'),b=put(g,'Steel0',a),c=put(g,'Steel1',a);g.upgrade(a);ok(g.forks(a)&&!a.side9,'Gabelung');const k=g.upgradeCost(a);const z=g.gold;ok(g.upgrade(a,1)&&a.level===3&&a.side9===1&&z-g.gold===k,'gewählt');ok(a.first9===5&&!a.repeat&&a.master.name==='First bolt','neue Fähigkeit statt alter')
 for(let i=0;i<5;i++)g.upgradeMany(g.towers);ok(b.level===3&&b.side9===1,'zuletzt gewählte Richtung');ok(c.level===2,'ohne Wahl bleibt II');ok(g.upgradePlan(g.towers).waits===1,'wartet');g.upgradeMany([c],0);ok(c.level===3&&!c.side9&&c.master.name==='Halberds','Sammelkauf Richtung 1')
 const q=save(g);ok(q.towers[0].side9===1&&q.towers[0].first9===5&&q.sides.Steel0===1,'Spielstand')
 const d=JSON.parse(JSON.stringify(R.plain(g)));delete d.sides;for(const t of d.towers){delete t.side9;delete t.s9;delete t.other}const o=R.revive(d);ok(o.towers.every(t=>t.level<3||!t.side9)&&o.towers[0].master.name==='Quick hands'&&!o.towers[0].first9,'alter Stand behält Richtung 1');ok(o.upgradePlan(o.towers).go.length===0,'alter Stand')}
// 2. Texte und Werte aller 84, Speichern, Kampf ohne ungültige Werte
for(const el of R.govs.map(v=>v[1]).filter(el=>el!=="Wander"))for(let i=0;i<7;i++){const [g,t]=scene(el,i,1,8),name=t.name+', '+N(el,i);ok(t.master.name===N(el,i)&&[].concat(t.other.text).length,name+': Name');ok(!/NaN|undefined|null/.test(JSON.stringify(g.layers(t))+t.text+t.other.text),name+': Text')
 const before=JSON.stringify(g.layers(t));for(const o of [0,1,2])foe(g,t,{hp:3000,max:3000,speed:.6},o-2);foe(g,t,{hp:5e4,max:5e4,kind:'boss',speed:.3},-1);foe(g,t,{hp:3000,max:3000,kind:'air',speed:.6},-1);foe(g,t,{hp:9000,max:9000,champion:true,speed:.5},-2)
 for(let k=0;k<160;k++){g.tick(.05);if(k===80){const q=save(g);for(let j=0;j<20;j++)q.tick(.05);ok(q.enemies.every(e=>Number.isFinite(e.hp)&&Number.isFinite(e.p)),name+': geladen')}}
 ok(g.enemies.every(e=>Number.isFinite(e.hp)&&Number.isFinite(e.p)),name+': ungültig');ok(Number.isFinite(g.mana)&&Number.isFinite(t.cd),name+': Turm');ok(JSON.stringify(g.layers(t))===before,name+': Text nach dem Kampf')}
// 3. Jede Fähigkeit für sich. hit misst den Schaden eines Treffers
const hit=(g,t,e,d=100,main=true)=>{const h=e.hp;g.source=t;g.strike(t,e,d,main);g.source=null;return h-e.hp}
const T={
Steel:[(g,t)=>{const e=foe(g,t),a=hit(g,t,e),b=hit(g,t,e);return near(a/b,5,.15)||a/b},
 (g,t)=>{const e=foe(g,t,{champion:true});still(g);run(g,.05);const a=e.caught;e.caught=0;run(g,.1);return a>2.8&&!(e.caught>0)||a},
 (g,t)=>{const a=put(g,'Steel0',t),b=put(g,'Steel0',t);up(g,a,0);g.layout();return near(a.boost.rate-b.boost.rate,.4)||a.boost.rate+' '+b.boost.rate},
 (g,t)=>{const e=foe(g,t,{kind:'boss'});hit(g,t,e);const n=e.drag;return n>1||n},
 (g,t)=>{const e=foe(g,t,{speed:1}),a=hit(g,t,e);e.stun=1;e.notch=e.bare=e.grit=0;const f=foe(g,t,{stun:1}),b=hit(g,t,f);return near(b/a,3)||b/a},
 (g,t)=>{const e=foe(g,t);t.cd=0;run(g,2);return e.hp<1e6},
 (g,t)=>{g.deploy(t);const c=g.blocks.filter(b=>b.captain);return c.length===1&&g.crewOf(t)===t.squad+3&&c[0].crowd===4||g.blocks.length}],
Fire:[(g,t)=>{foe(g,t,{hp:1e9,max:1e9});run(g,6);const a=t.s9.heat;run(g,8);return a>.3&&a<.8&&t.s9.heat===1||a+' '+t.s9.heat},
 (g,t)=>{let n=0;for(const [s,x,y] of [[1,t.x+1,t.y+1],[1,t.x-1,t.y+1]]){const e=foe(g,t,{x,y});g.enemies=[e];g.fire(t);n+=e.hp<1e6}return n===2||n},
 (g,t)=>{const e=foe(g,t,{hp:1,max:1000}),f=foe(g,t,{max:1e6});e.keg9=g.elapsed+1;still(g);die(g,t,e);return near(1e6-f.hp,150,.5)||1e6-f.hp},
 (g,t)=>{foe(g,t);t.cd=0;run(g,1.5);const f=g.fires.filter(f=>f.vent9);return f.length===1||g.fires.length},
 (g,t)=>{const e=foe(g,t,{kind:'air'}),f=foe(g,t,{hp:1e6});t.cd=0;run(g,3);return e.hp<1e6&&f.hp<1e6||e.hp+' '+f.hp},
 (g,t)=>{const b=foe(g,t,{kind:'boss'});foe(g,t,{hp:2e6,max:2e6});t.cd=0;run(g,1);return b.hp<1e6*.93||b.hp},
 (g,t)=>{let n=0,m=0;for(let i=0;i<400;i++){run(g,.05);n=Math.max(n,g.mines.length);m=Math.max(m,g.mines.filter(m=>m.great9).length)}return m===1&&n>1||[m,n].join()}],
Frost:[(g,t)=>{const e=foe(g,t);hit(g,t,e,1);return e.cold===3||e.cold},
 (g,t)=>{const e=foe(g,t,{cold:3}),f=foe(g,t,{cold:0});t.n=4;g.fire(t);return e.ice&&!f.ice||e.cold},
 (g,t)=>{const a=foe(g,t,{ice:true,stun:2});g.smash(t,a);return 1e6-a.hp>=2.9e5||1e6-a.hp},
 (g,t)=>{const r=g.rangeOf(t);for(let i=0;i<20;i++)g.freeze(foe(g,t));const s=g.rangeOf(t);return near(s-r,1.5*(s/(t.range+1.5)),.2)||s-r},
 (g,t)=>{foe(g,t,{kind:'air'});const f=foe(g,t);t.cd=0;run(g,3);return f.hp<1e6},
 (g,t)=>{const e=foe(g,t,{ice:true,stun:5,glaze:0});hit(g,t,e,1);return e.skew9>g.elapsed||JSON.stringify([e.skew9,e.glaze,e.ice])},
 (g,t)=>{const e=foe(g,t);t.cd=0;run(g,1);const a=e.relapse9;still(g);let was=e.stun>0,again=false;for(let i=0;i<120;i++){run(g,.05);if(!was&&e.stun>0)again=true;was=e.stun>0}return !!a&&again||JSON.stringify(a)}],
Storm:[(g,t)=>{const e=foe(g,t),f=foe(g,t,{},1);g.enemies=[e,f];const c=g.shots.length;g.fire(t);const x=1e6-e.hp,y=1e6-f.hp;return Math.min(x,y)<Math.max(x,y)*.25||[e.hp,f.hp].join()},
 (g,t)=>{const a=put(g,'Storm0',t);foe(g,t);a.cd=9;a.salvo=0;t.lucky=true;g.ready9(t,[]);return a.cd===0||a.cd},
 (g,t)=>{const a=put(g,'Storm0',t);g.layout();let x=0,y=0;for(let i=0;i<4000;i++){a.n=2*i;x+=g.luck(a);a.n++;y+=g.luck(a)}return x/y>1.3||x/y},
 (g,t)=>{foe(g,t);t.cd=0;let s=false;for(let i=0;i<300;i++){run(g,.05);s||=g.effects.some(q=>q.kind==='still9')}return s},
 (g,t)=>{const a=foe(g,t),b=foe(g,t,{volts:4}),x=g.might9(t,a,true),y=g.might9(t,b,true);return near(y/x,1.6)||y/x},
 (g,t)=>{const e=foe(g,t,{kind:'boss',hp:1e9,max:1e9});let low=1e9;for(let i=0;i<40;i++){const h=e.hp;g.enemies=[e];e.notch=0;e.volts=0;g.fire(t);low=Math.min(low,h-e.hp)}const k=low/g.power(t)/g.factor(t,e);return k>1.45||k},
 (g,t)=>{const a=put(g,'Storm0',t);foe(g,t);a.rushed=0;t.n=4;g.ready9(t,[]);return a.rushed===4&&a.rushBy===.5||a.rushed}],
Venom:[(g,t)=>{const e=foe(g,t,{max:2e4,hp:2e4});hit(g,t,e);const r=e.ripe||0;still(g);run(g,1);return near(e.ripe-r,2,.1)||e.ripe-r},
 (g,t)=>{const a=g.ready9(t,[1]),b=g.ready9(t,Array(30));return near(a,1.1)&&near(b,2.2)||b},
 (g,t)=>{const e=foe(g,t,{max:1e6});still(g);const h=e.hp;g.react?.length;e.tox=100;const n=g.brews||0;g.brew(t,e,'spore');g.brew(t,e,'acid');return g.brews>n&&h-e.hp>=.035e6||[g.brews,h-e.hp].join()},
 (g,t)=>{const e=foe(g,t,{tox:1000,plague:1+t.x+17*t.y}),f=foe(g,t);still(g);run(g,1.2);return f.tox>0&&f.plague===e.plague||f.tox},
 (g,t)=>{const e=foe(g,t,{hp:2e5,tox:5000}),f=foe(g,t);hit(g,t,e,1);return e.hp<=0&&f.tox>0||e.hp},
 (g,t)=>{still(g);run(g,.5);const n=g.allies.length;for(let i=0;i<25;i++){const e=foe(g,t,{hp:1,max:1});die(g,t,e)}run(g,1);return g.allies.length===n+2&&g.allies.filter(a=>a.small).length===2||g.allies.length},
 (g,t)=>{const e=foe(g,t,{armor:2});const a=put(g,'Venom0',t),k=g.factor(a,e);hit(g,t,e,1);return e.bare9===4&&g.factor(a,e)>=k||e.bare9}],
Arcane:[(g,t)=>{const a=foe(g,t),b=foe(g,t);t.cd=0;run(g,3);return a.hp<1e6&&b.hp<1e6||[a.hp,b.hp].join()},
 (g,t)=>{g.mana=g.cap;const a=g.ready9(t,[]);g.mana=1;return a===2.5&&g.ready9(t,[])===1||a},
 (g,t)=>{const a=foe(g,t,{hp:1,max:10,hexed:true,morph:2,hexBy:1+t.x+17*t.y}),b=foe(g,t);still(g);die(g,t,a);return b.morph>=2||b.morph},
 (g,t)=>{foe(g,t);t.cd=0;let p=null,q=0;for(let i=0;i<200;i++){run(g,.05);const h=g.effects.find(q=>q.kind==='hole');if(h){if(h.id!==t.q){t.q=h.id;p=h.p}q=Math.max(q,p-h.p)}}return q>1.3&&q<2.2||q},
 (g,t)=>{const a=put(g,'Arcane0',t);foe(g,t,{speed:.5});a.rushed=0;t.cd=0;run(g,.3);return a.rushed>2&&a.rushBy===.3||a.rushed},
 (g,t)=>{const e=foe(g,t,{hp:2e6,max:2e6}),f=foe(g,t);t.cd=0;t.splash=0;run(g,.1);return e.hp<2e6&&f.hp===1e6||[e.hp,f.hp].join()},
 (g,t)=>{g.heard9(false);const a=g.ready9(t,[]),b=g.ready9(t,[]);return a===6&&b===1||a}],
Stone:[(g,t)=>{const e=foe(g,t),f=foe(g,t),a=hit(g,t,e,10),b=hit(g,t,f,10,false);return near(a/b,2.5)||a/b},
 (g,t)=>{const a=put(g,'Stone0',t),b=put(g,'Stone0',{x:t.x>8?0:16,y:0});g.layout();return near(a.boost.damage-b.boost.damage,.15)||a.boost.damage+' '+b.boost.damage},
 (g,t)=>{const e=foe(g,t,{kind:'boss'});t.cd=0;run(g,.05);return e.stun>t.hold*.9||e.stun},
 (g,t)=>{foe(g,t);t.cd=0;let s=false;for(let i=0;i<400;i++){run(g,.05);s||=g.blocks.some(b=>b.boulder9)}return s},
 (g,t)=>{foe(g,t,{speed:.5},-2);run(g,2);const b=g.blocks.find(b=>b.golem9);return !!b&&b.crowd===3||g.blocks.length},
 (g,t)=>{t.n=4;const a=g.ready9(t,[]);t.n=3;return a===2&&g.ready9(t,[])===1||a},
 (g,t)=>{g.deploy(t);return g.blocks.filter(b=>b.from===t.x+17*t.y).length===2}],
Light:[(g,t)=>{let n=0;for(let x=0;x<17;x++)for(let y=0;y<11;y++)if((x===t.x||y===t.y)&&Math.hypot(x-t.x,y-t.y)>4.4&&Math.hypot(x-t.x,y-t.y)<6.1&&g.build('Light0',x,y)){g.layout();n=Math.max(n,g.beams?.length||0);const had=g.beams?.length||0;t.long9=0;g.shine();n=Math.max(n,had>(g.beams?.length||0)?99:0);t.long9=6;g.sell(g.towers.at(-1))}return n===99||n},
 (g,t)=>{const a=put(g,'Light0',t);g.layout();const e=foe(g,a),k=g.factor(a,e);a.boost.zeal9=0;e.mark=3;const x=g.factor(a,e);a.boost.zeal9=.3;return near(g.factor(a,e)/x,1.3)||k},
 (g,t)=>{const e=foe(g,t);t.cd=0;run(g,.3);still(g);t.cd=99;const h=e.hp;e.mark=9;run(g,1);return near(h-e.hp,1e4,.3)||h-e.hp},
 (g,t)=>{const e=foe(g,t,{mark:9});t.cd=0;run(g,1);return g.effects.some(q=>q.kind==='ray9')},
 (g,t)=>{const e=foe(g,t,{mark:0});still(g);g.heard9(true);return e.mark===4||e.mark},
 (g,t)=>{const a=foe(g,t,{hp:2e5}),b=foe(g,t,{hp:5e5}),x=hit(g,t,a,10),y=hit(g,t,b,10);return near(x/y,t.opener[1],.15)||x/y},
 (g,t)=>{still(g);g.wardLeft=1;const l=g.lives,e=foe(g,t,{});e.p=e.route.length-1;e.hp=9e5;run(g,.05);return g.lives===l&&e.p<1&&e.hp===3e5&&g.wardLeft===0||[g.lives-l,e.p,e.hp].join()}],
Shadow:[(g,t)=>{const a=foe(g,t),b=foe(g,t,{hp:5e5});return near(g.might9(t,a)/g.might9(t,b),2/1.5)||g.might9(t,a)},
 (g,t)=>{still(g);for(let i=0;i<4;i++)g.raise(t);const a=g.allies.filter(a=>a.owner===t.x+17*t.y);return a.length===1&&a[0].giant===4||a.length},
 (g,t)=>{const a=put(g,'Shadow0',t);still(g);for(let i=0;i<7;i++){const e=foe(g,t,{hp:1,max:1});die(g,t,e)}return near(a.rushBy,.25)&&a.rushed===5||a.rushBy},
 (g,t)=>{still(g);for(let i=0;i<40;i++){const e=foe(g,t,{hp:1,max:1});die(g,t,e)}ok(t.s9.souls===30,'Seelen '+t.s9.souls);const e=foe(g,t,{champion:true});run(g,.05);return e.hp<1e6&&t.s9.souls===0||t.s9.souls},
 (g,t)=>{const e=foe(g,t);hit(g,t,e,1);still(g);run(g,5.8);const h=e.hp;run(g,.4);return near(h-e.hp,8e4,.3)||h-e.hp},
 (g,t)=>{const key=t.x+17*t.y;const a={owner:key,kind:'Shadow',x:t.x,y:t.y,cd:9,time:5,age:3};g.allies=[a];const e=foe(g,t,{hp:1,max:1});e.by=key;e.last=1+key;die(g,t,e);return a.time===8||a.time},
 (g,t)=>{t.cd=5;const e=foe(g,t,{hp:1,max:1});die(g,t,e);return t.cd===0||t.cd}],
Wind:[(g,t)=>{const a=up(g,put(g,'Wind0',t),1),e=foe(g,t);g.might9(a,e);return near(g.might9(t,e),1.12)||g.might9(t,e)},
 (g,t)=>{const e=foe(g,t,{}),p=e.p=e.p+.9;t.cd=0;run(g,4);return e.p<p-.4||p-e.p},
 (g,t)=>{const e=foe(g,t,{kind:'air'}),k=g.factor({...t},e);hit(g,t,e,1);return near(g.factor(t,e)/k,1.4,.15)||g.factor(t,e)/k},
 (g,t)=>{foe(g,t);t.cd=0;let l=0;for(let i=0;i<300;i++){run(g,.05);if(g.effects.some(q=>q.kind==='twister'))l+=.05}return l>7||l},
 (g,t)=>{let a=null;for(let x=0;x<17&&!a;x++)if(Math.abs(x-t.x)>t.range+1&&g.build('Wind0',x,t.y))a=g.towers.at(-1);g.layout();const n=a.boost.rate+a.boost.damage+a.boost.range;t.lane9=false;g.layout();return n>a.boost.rate+a.boost.damage+a.boost.range||n},
 (g,t)=>{foe(g,t,{hp:1e7,max:1e7});let s=false;for(let i=0;i<400;i++){run(g,.05);s||=g.effects.some(q=>q.kind==='gust9')}return s},
 (g,t)=>{const e=foe(g,t),p=e.p;run(g,6);return p-e.p>2||p-e.p}],
Water:[(g,t)=>t.pierce[0]===99,
 (g,t)=>{const [r]=spot(g,t);foe(g,t,{},2);t.cd=0;let n=0;for(let i=0;i<120;i++){run(g,.05);n=Math.max(n,g.effects.filter(q=>q.kind==='geyser9').length)}return n===2||n},
 (g,t)=>{const a=put(g,'Water0',t);g.layout();const e=foe(g,a,{wet:3}),x=g.factor(a,e);a.boost.race9=0;return near(x/g.factor(a,e),1.25)||x},
 (g,t)=>{foe(g,t);t.cd=0;run(g,.3);const q=g.effects.find(q=>q.kind==='surf');return !!q&&q.p-q.end>t.surf+3.5||q&&q.p-q.end},
 (g,t)=>{const e=foe(g,t,{kind:'boss',speed:.5}),p=e.p;t.cd=0;run(g,2);return e.clasp9>0&&e.p-p<.15||[e.clasp9,e.p-p].join()},
 (g,t)=>{for(let i=0;i<4;i++)foe(g,t);const f=foe(g,t,{},-9);t.cd=0;run(g,4);const a=1e6-g.enemies[0].hp,b=1e6-f.hp;return a/b>2||a/b},
 (g,t)=>t.deep9===1.5],
Jade:[(g,t)=>{const a=put(g,'Jade0',t);g.layout();a.since=g.wave-3;return g.age(a)===6||g.age(a)},
 (g,t)=>{const a=put(g,'Jade0',t);a.rushed=0;t.n=4;g.ready9(t,[]);return a.rushed===2||a.rushed},
 (g,t)=>{const a=put(g,'Jade0',t);t.since=g.wave-5;g.layout();const r=a.boost.range;t.branch9=null;g.layout();return near(r-a.boost.range,.1)||r-a.boost.range},
 (g,t)=>{const e=foe(g,t,{hp:3e6,max:3e6});t.cd=0;let s=false;for(let i=0;i<200;i++){run(g,.05);s||=g.effects.some(q=>q.kind==='old9'&&q.bites<5)}return s},
 (g,t)=>{const e=foe(g,t,{kind:'boss'}),h=e.hp;t.cd=0;run(g,.1);const a=h-e.hp;t.cd=0;const k=e.hp;run(g,.1);const b=k-e.hp;return e.weighed9&&a>b*3||[a,b].join()},
 (g,t)=>{const e=foe(g,t,{},-1);e.speed=1;run(g,5);return e.debt9===.15||e.debt9},
 (g,t)=>{const a=put(g,'Jade0',t);a.cd=99;foe(g,t);a.waveDamage=5000;t.cd=0;run(g,.1);const was=a.s9.twice;a.cd=0;const n=a.n;run(g,.3);return was&&a.n-n===2||[was,a.n-n].join()}]
}
for(const el in T)T[el].forEach((f,i)=>{let r;const [g,t]=scene(el,i);try{r=f(g,t)}catch(x){r=x.stack.split('\n').slice(0,3).join(' ')}ok(r===true,`${t.name}, ${N(el,i)}: ${r}`)})
console.log('bad',bad)
