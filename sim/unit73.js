// 6.12: der Rivale. Wetten über vier Wellen gibt es nicht mehr, begonnene laufen zu Ende. Am Ende muss `bad []` stehen.
require('../game/game.js');const R=Rune,bad=[],check=(ok,t)=>{if(!ok)bad.push(t)},gov=n=>R.govs.find(v=>v[1]===n)
const make=(el,wave,o={})=>{const g=new R.Game(gov(el),true);R.setupMap(g,0);g.seed=7;return Object.assign(g,{gold:1e6,wood:9,lives:900,wave:wave-1,way:''},o)}
const until=(g,f,n=8000)=>{for(let k=0;k<n&&g.active&&!f();k++)g.tick(.05);return f()},rival=g=>g.enemies.find(e=>e.rival)
const meet=g=>{g.start();return until(g,()=>rival(g))&&rival(g)}
const steel={element:'Steel',chain:['Steel']},mix={element:'Fire',chain:['Fire','Steel']}
for(let w=1;w<=49;w++){const g=make('Steel',w);g.cross=[];g.start();let seen=0,k=0;while(g.active&&g.spawnCount<g.total&&k++<4000){g.tick(.05);if(rival(g))seen=1}check(!!seen===R.rivalWaves.includes(w),'Welle '+w);check(!!R.rivalText(g,w)===R.rivalWaves.includes(w),'Text '+w)}
{ // Flucht, Narben, nie zweimal dasselbe Element, Gold
 const g=make('Steel',12),e=meet(g);g.source=steel;g.hurt(e,e.max*.4);g.source=mix;g.hurt(e,e.max*.1);g.source=null;check(Math.abs(e.wounds.Steel/e.max-.45)<1e-9,'Wunden');const gold=g.gold,lives=g.lives
 g.hurt(e,e.max*5);g.tick(.01);check(!rival(g)&&g.rival.fled===1&&g.rival.scars.join()==='Steel'&&g.gold>=gold+e.reward&&g.lives===lives&&!g.leaks.Rival,'Flucht')
 g.active=false;g.enemies=[];g.wave=23;g.cross=[];const f=meet(g);check(f.rival===2&&f.speed>1.25,'zweites Mal');let h=f.hp;g.source=steel;g.hurt(f,100);check(Math.abs(h-f.hp-65)<1e-6,'Narbe');h=f.hp;g.source=mix;g.hurt(f,100);check(Math.abs(h-f.hp-82.5)<1e-6,'Mischung');g.source=steel;g.hurt(f,f.max);g.source=null;g.tick(.01);check(g.rival.scars.join()==='Steel,Fire','zweite Narbe '+g.rival.scars)
 g.active=false;g.enemies=[];g.wave=47;g.cross=[];g.rival.scars.push('Wind');const l=meet(g);check(l.rival===4,'letztes');until(g,()=>g.enemies.some(a=>a.minion),400);g.tick(.01);check(g.enemies.filter(a=>a.minion).every(a=>!a.rival&&a.max<l.max*.11)&&g.enemies.some(a=>a.minion),'Verstärkung');check(g.shields.includes(l),'Schild');l.hp=l.max*.2;g.tick(.01);check(rival(g)===l,'flieht nicht mehr');const n=g.gold;l.hp=0;g.tick(.01);check(!rival(g)&&g.gold>=n+600,'Hort')}
{const g=make('Steel',12),e=meet(g),n=g.lives;g.enemies=[e];e.p=e.route.length-1;g.tick(.01);check(g.lives===n-2&&g.leaks.Rival===1&&!g.rival.scars.length,'durchgekommen')}
{const g=make('Steel',12);g.hunt=false;const h=R.revive(JSON.parse(JSON.stringify({...R.plain(g),hunt:undefined,rival:undefined,vow:undefined,vowsTaken:undefined})));check(!h.hunt&&h.rival&&h.vow===null&&!R.rivalText(h,12),'alter Stand');check(!meet(h),'alter Stand ohne Rivale')}
{const g=make('Steel',12),e=meet(g),h=R.revive(JSON.parse(JSON.stringify(R.plain(g))));check(rival(h)?.rival===1&&h.hunt,'Speichern')}
// Lange Wetten
const calm=g=>{g.enemies=[];g.spawnCount=g.total;g.rivalDue=false;g.tick(.01);g.cross=[];g.offer=[]}
for(let w=4;w<50;w++){const g=make('Steel',w),o=g.pactOffer();check(!o.some(o=>o.long||/wood/.test(o.prize))&&o.length===(R.bossWave(g,w)?0:2),'Angebot '+w)}
const old=()=>{let g=make('Steel',6);g.next='long:hide';return R.revive(JSON.parse(JSON.stringify(R.plain(g))))}
{let g=old();const wood=g.wood;g.start();check(g.vow?.left===4&&!g.canRush(),'läuft');calm(g);g=R.revive(JSON.parse(JSON.stringify(R.plain(g))));check(g.vow?.left===3&&!g.pactOffer().length,'eine geschafft');for(let i=0;i<3;i++){g.start();calm(g)}check(!g.vow&&g.wood===wood+1&&g.wave===9,'Holz '+g.wood)}
{const g=old(),wood=g.wood;g.start();g.leaks={Raiders:1};calm(g);check(!g.vow&&g.wood===wood,'verloren')}
for(const id in R.vows){const a=make('Steel',6),b=make('Steel',6);a.next='long:'+id;a.start();b.start();a.tick(.2);b.tick(.2);const x=a.enemies[0],y=b.enemies[0];check(id==='horde'?a.total>b.total:id==='hide'?x.max/y.max>1.2:x.speed/y.speed>1.19,'Wirkung '+id)}
console.log('bad',[...new Set(bad)])
