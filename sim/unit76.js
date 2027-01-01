// 6.14: Stufe IV für Shadow, Jade, Stone (tall), Schwellen für Steel, Venom, Light (wide)
require('../game/game.js');const R=Rune,bad=[],ok=(c,l)=>c||bad.push(l)
const gov=el=>R.govs.find(v=>v[1]===el),make=el=>{const g=new R.Game(gov(el),true);R.setupMap(g,0);g.gold=1e7;g.wood=99;return g}
const spots=g=>{const r=[];for(let y=0;y<11;y++)for(let x=0;x<17;x++)if(!g.pathSet.has(x+','+y)&&!g.barred.has(x+','+y))r.push([x,y]);const near=([x,y])=>Math.min(...[...g.pathSet].map(k=>{const [a,b]=k.split(',').map(Number);return Math.hypot(a-x,b-y)}));return r.sort((a,b)=>near(a)-near(b))}
const put=(g,id,n=1)=>{for(const [x,y] of spots(g)){if(!n)break;if(g.build(id,x,y))n--}return g.towers.at(-1)},near=(a,b)=>Math.abs(a-b)<1e-9
// Stufe IV für jeden Turm mit Schaden oder Zauber
for(const el of ['Shadow','Jade','Stone'])for(const ids of [[3,4],[5,6]]){const g=make(el);g.wish('hall:'+el,ids.map(i=>el+i));for(const b of g.types.filter(t=>t.element===el&&R.plainTower(t)&&!g.lockReason(t))){
 const t=put(g,b.id);if(!t||t.id!==b.id)continue;for(let i=0;i<5;i++)g.upgrade(t);ok(t.level===(b.crest?4:3),b.name+': Stufe '+t.level);if(!b.crest)continue
 const l3=g.shape({...t,level:3});ok(b.damage?t.damage>l3.damage*1.8:t.rate<l3.rate*.65,b.name+': stärker')
 if(b.damage&&el==='Shadow')ok(near(t.exec,l3.exec*2)&&t.mourn>=3,b.name+': Todesurteil')
 if(b.damage&&el==='Jade')ok(t.awake===2&&t.patina[1]===1.6,b.name+': Ageless')
 if(b.damage&&el==='Stone')ok(!!t.tremor,b.name+': Aftershock')
 if(b.damage){const p=g.share6(t);ok(p>0&&p<=R.undivided[el][1],b.name+': Anteil '+p)}
 ok(!/NaN|undefined/.test(JSON.stringify(g.layers(t))+t.text),b.name+': Text')
 const q=R.revive(JSON.parse(JSON.stringify(R.plain(g)))).towers.at(-1);ok(q.level===4&&q.damage===t.damage&&q.rate===t.rate&&q.exec===t.exec,b.name+': Spielstand')}}
// Ein Kampf mit Stufe IV: Nachbeben, Gräber, keine ungültigen Werte, Speichern mittendrin
for(const el of ['Shadow','Jade','Stone']){const g=make(el);put(g,el+'0',5);for(const t of g.towers)for(let i=0;i<3;i++)g.upgrade(t);g.wave=9;g.start();let n=0;for(let k=0;k<1600&&g.active;k++){for(const e of g.enemies)if(!e.fat){e.fat=1;e.hp=e.max*=20}g.tick(.05);n=Math.max(n,g.tremors?.length||0);ok(g.enemies.every(e=>Number.isFinite(e.hp)),el+': Leben')
  if(k===300){const q=R.revive(JSON.parse(JSON.stringify(R.plain(g))));for(let j=0;j<60;j++)q.tick(.05);ok(q.enemies.every(e=>Number.isFinite(e.hp)),el+': geladen')}}
 ok(el!=='Stone'||n>0,'kein Nachbeben');ok(el!=='Shadow'||Object.values(g.graves).some(v=>v>=3),'keine Gräber')}
// Wide: kein Aufschlag, Schwellen
for(const el of Object.keys(R.wide))for(const [n,w] of [[5,0],[6,1],[11,1],[12,2]]){const g=make(el);put(g,el+'0',n);ok(g.packs[el]===w,el+' '+n+': '+g.packs[el])}
for(const el of Object.keys(R.wide)){const g=make(el);put(g,el+'0',20);ok(g.surcharge(g.blueprint(el+'0'))===0&&g.crowd()===0,el+': Aufschlag')}
// Steel: Kreuzfeuer löst Salven aus, ab 12 reicht der rechte Winkel
for(const [n,angle,cross,volley] of [[5,Math.PI,1,0],[6,Math.PI,1,1],[6,Math.PI/2,0,0],[12,Math.PI/2,1,1]]){const g=make('Steel');put(g,'Steel0',n);g.wave=5;g.start();for(let k=0;k<400&&!g.enemies.length;k++)g.tick(.05);const e=g.enemies[0],[a,b]=g.towers;e.hp=e.max=1e9;e.x=a.x+1;e.y=a.y;e.sides=[];g.crossfires=g.volleys=0;for(const t of g.towers)t.salvo=0;g.elapsed+=20
 g.flank({...a},e);g.flank({...b,x:e.x-Math.cos(angle),y:e.y+Math.sin(angle)+(angle===Math.PI?0:0),...(angle===Math.PI?{x:e.x+1,y:e.y}:{})},e);ok(!!g.crossfires===!!cross&&!!g.volleys===!!volley,'Steel '+n+' Winkel '+angle.toFixed(1)+': '+g.crossfires+' '+g.volleys)}
// Venom: Reaktion vergiftet, Gift wächst bis zum Dreifachen. Light: heißere Strahlen, stärkere Markierung
for(const n of [5,6,12]){const g=make('Venom');put(g,'Venom0',n);g.wave=5;g.start();for(let k=0;k<400&&!g.enemies.length;k++)g.tick(.05);const e=g.enemies[0];e.hp=e.max=1e9;e.tox=0;g.react(g.towers[0],e,'poison+spore');ok(!!e.tox===(n>5),'Venom '+n+': Gift '+e.tox)
 e.hp=e.max=1e12;e.ripe=0;for(let k=0;k<300;k++){e.tox=3e11;e.hp=1e12;e.p=Math.min(e.p,2);g.tick(.05)}ok(near(e.ripe,n>11?Math.min(20,e.ripe):10)&&(n<12||e.ripe>13),'Venom '+n+': reif '+e.ripe)}
for(const n of [6,12]){const g=make('Light');put(g,'Light0',n);const e={hp:1e6,max:1e6,mark:1,kind:'normal'};g.hurt(e,1000);ok(near(1e6-e.hp,n>11?1370:1250),'Light '+n+': '+(1e6-e.hp))}
console.log('bad',bad)
