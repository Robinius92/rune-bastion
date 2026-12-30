// Elemente mit eigener Identität (6.7): jede Schule greift auf ihre Art an. node sim/unit68.js → bad []
const fs=require('fs'),vm=require('vm'),c={console};c.globalThis=c;vm.createContext(c);vm.runInContext(fs.readFileSync((process.env.RB||'game')+'/game.js','utf8'),c)
const R=c.Rune,bad=[],ok=(n,v,i='')=>{console.log(v?'ok ':'BAD',n,i);if(!v)bad.push(n)}
const near=(a,b,q=.02)=>Math.abs(a-b)<=q*Math.max(1,Math.abs(b))
// Ein Turm bei 8/5 und stehende Ziele an festen Stellen, ohne Straße dazwischen
function field(name,at,o={}){
 const el=Object.keys(R.roster).find(el=>R.roster[el].some(t=>t.name===name)),g=new R.Game(R.govs.find(v=>v[1]===el),o.vet??false);R.setupMap(g,o.map??2);g.training=true;g.gold=1e7;g.wood=99;g.seed=7;g.wave=o.wave||12;g.lives=500
 for(let k=0;k<4;k++)for(const w of g.wishList())if(w.kind!=='school'&&w.id!=='path')g.wish(w.id)
 const id=g.types.find(t=>t.name===name).id,spot=[];{const f=g.types.find(t=>t.id===id);if(f.hall)(g.picks[f.element]??=[]).push(id)}for(let y=0;y<11;y++)for(let x=2;x<15;x++)if(!g.buildError(id,x,y))spot.push([Math.hypot(x-8,y-5),x,y]);spot.sort((a,b)=>a[0]-b[0]);if(!spot.length)throw Error(name+': '+g.buildError(id,8,6)+' / '+g.lockReason(g.types.find(t=>t.id===id)))
 g.build(id,spot[0][1],spot[0][2]);const t=g.towers[0];for(let k=1;k<(o.lv||1);k++)g.upgrade(t);g.start();for(let k=0;k<400&&g.enemies.length<at.length;k++)g.tick(.05)
 const es=g.enemies.slice(0,at.length);g.enemies=es;g.layout?.();es.forEach((e,i)=>{Object.assign(e,{kind:'normal',champion:false,mech:false,steady:false,grim:false,x:t.x+at[i][0],y:t.y+at[i][1],p:6+i,max:1e6,hp:1e6,armor:0,shield:0,stun:0,slow:0,grit:0,tox:0,mark:0,immune:0,...(at[i][2]||{})})})
 t.cd=99;g.fires=[];g.shots=[];return {g,t,es,lost:()=>es.map(e=>Math.round(e.max-e.hp))}}
const rows=Object.entries(R.roster).flatMap(([el,l])=>l.map(t=>[el,t.name]))
const bp=name=>field(name,[]).t
{const {g,t,es,lost}=field('Brazier',[[1,0],[1.7,.1],[-1.5,0],[1.2,0,{kind:'air'}]]);g.fire(t);const l=lost();ok('Fire trifft alle in der Linie mit voller Wucht',l[0]>0&&near(l[0],l[1],.12)&&!l[2],l);ok('Fire trifft keine Flieger',!l[3])}
{const {g,t,lost}=field('Flame Vent',[[1.5,.1],[0,-1.5],[1.2,1.2]]);g.fire(t);const l=lost();ok('Flame Vent im Kreuz',l[0]>0&&l[1]>0&&!l[2],l)}
{const {g,t,lost}=field('Ember Mortar',[[1.5,0],[1.4,.7],[-1.5,0]]);g.fire(t);const l=lost();ok('Ember Mortar als Fächer',l[0]>0&&l[1]>0&&!l[2],l)}
{const {g,t,es}=field('Phoenix Roost',[[1,0],[2,0]]);g.fire(t);const b=es[0].hp;for(let k=0;k<40;k++)g.advance?.(.05);ok('Phoenix kehrt um',g.effects.some(q=>q.kind==='firebird')&&b<1e6)}
{let r=[];const {g,t}=field('Spark Coil',[[1,0]]);for(let i=0;i<4000;i++)r.push(g.luck(t));const m=r.reduce((a,b)=>a+b)/r.length;ok('Storm würfelt 0 bis 300 %',Math.min(...r)<.02&&Math.max(...r)>2.9&&Math.max(...r)<=3&&near(m,1,.05),m.toFixed(2))}
{const at=[...Array(12)].map((_,i)=>[1+(i%4)*.4,(i>>2)*.4]);const {g,t}=field('Spark Coil',at);const n=[];for(let i=0;i<300;i++){g.shots=[];g.fire(t);n.push(g.shots.filter(s=>s.hop).length)}ok('Storm springt 2 bis 8 Mal',Math.max(...n)<=8&&Math.max(...n)>=6&&Math.min(...n)<=2,[Math.min(...n),Math.max(...n)])}
for(const [el,name] of rows){const t=R.roster[el].find(t=>t.name===name),b=bp(name);if(!b.damage||b.mode&&!['shot','pet','pulse'].includes(b.mode))continue
 if(el==='Wind')ok('Wind schnell: '+name,b.rate<=.5&&b.airX>=2,b.rate);if(el==='Stone'&&b.rate>1)ok('Stone betäubt immer: '+name,b.stun&&b.stun[0]===1&&b.rate>=2,b.rate);if(el!=='Fire')ok('durchdringt nicht: '+name,!b.pierce&&!b.flame)}
{const {g,t,es}=field('Crossbow Post',[[1,0]]);const a=[];for(let i=0;i<8;i++){const b=es[0].hp;g.fire(t);a.push(b-es[0].hp)}ok('Steel bricht Rüstung weiter auf',a[7]>a[0]*1.15&&near(a[7],a[6]),a.map(Math.round))}
{const {g,t,es}=field('Boulder Thrower',[[1.5,0],[1.9,.3]]);g.fire(t);ok('Stone betäubt alle im Umkreis',es.every(e=>e.stun>0),es.map(e=>e.stun))}
{const {g,t,es}=field('Bog Thorn',[[1,0],[1.4,0],[1,.8]]);for(let i=0;i<6;i++)g.fire(t);ok('Venom wechselt das Ziel',es.every(e=>e.tox>0),es.map(e=>Math.round(e.tox)))
 const a=field('Bog Thorn',[[1,0]]),b=field('Bog Thorn',[[1,0,{mech:true}]]);a.g.fire(a.t);b.g.fire(b.t);ok('Gift wirkt halb gegen Maschinen',near(b.es[0].tox,a.es[0].tox/2,.05),[a.es[0].tox,b.es[0].tox])}
{const {g,t,es}=field('Rune Eye',[[1,0],[1.4,0]]);const a=[];for(let i=0;i<12;i++){const b=es.map(e=>e.hp);g.fire(t);a.push(b.reduce((n,h,i)=>n+h-es[i].hp,0))}ok('Arcane bleibt dran und wird stärker',a[11]>a[0]*3&&es.filter(e=>e.hp<1e6).length===1,a.map(Math.round))}
{const {g,t,es}=field('Lightkeeper',[[1,0]]);const a=[];for(let i=0;i<3;i++){const b=es[0].hp;g.fire(t);a.push(b-es[0].hp)}ok('Light trifft Markierte doppelt',a[1]>=a[0]*1.9,a.map(Math.round))}
{const {g,t,es}=field('Nightspire',[[1,0],[1.4,0,{hp:4e5}],[1.2,.5,{hp:7e4}]]);g.fire(t);ok('Shadow nimmt den Schwächsten und richtet ihn hin',es[2].hp<=0&&es[0].hp===1e6&&es[1].hp===4e5,es.map(e=>e.hp))}
{const {g,t,es}=field('Water Jet',[[1,0]]),p=es[0].p;for(let i=0;i<30;i++)g.fire(t);ok('Water drängt zurück, aber nicht endlos',p-es[0].p>.2&&p-es[0].p<.6&&es[0].wet>0,(p-es[0].p).toFixed(2))
 const a=field('Water Jet',[[.6,0]]),b=field('Water Jet',[[2.6,0]]);a.g.fire(a.t);b.g.fire(b.t);ok('Water am Rand schwächer',b.lost()[0]<a.lost()[0]*.85,[a.lost()[0],b.lost()[0]])}
{const {g,t,es}=field('Jade Idol',[]);const a=[];for(const w of [0,10,20,40]){t.since=g.wave-w;a.push(g.power(t))}ok('Jade beginnt schwach und wächst',near(a[2]/a[0],1.55/.75,.1)&&near(a[3],a[2]),a.map(Math.round))}
{const {g,t,es,lost}=field('Ice Shard',[[1,0],[1.5,0]]);let k=0;while(!g.smashes&&k++<60){g.fire(t);for(const e of es)if(e.cold>=g.coldNeed(e)&&!e.ice)g.freeze(e)}ok('Frost lässt Gefrorene zerspringen',g.smashes>0&&Math.max(...lost())>=1.5e5,[k,...lost()]);const b=field('Ice Shard',[[1,0,{kind:'boss'}]]);b.g.smash(b.t,b.es[0]);ok('Bosse verlieren nur 2 %',near(b.lost()[0],2e4,.2),b.lost())}
for(const [el,name] of rows){const {g,t}=field(name,[[1,0]]);for(const lv of [1,2,3]){t.level=lv;g.shape(t);if(/undefined|NaN/.test(t.text.join()))bad.push('Text '+name+' '+lv)}}
console.log('bad',bad)
