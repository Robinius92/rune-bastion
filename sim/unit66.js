// Neue Karten (6.5): Straßen, gesperrte Felder, Portale, kurzer Weg, Langschiffe, alte Partien. node sim/unit66.js → bad []
const fs=require('fs'),vm=require('vm'),c={console};c.globalThis=c;vm.createContext(c);vm.runInContext(fs.readFileSync((process.env.RB||'game')+'/game.js','utf8'),c)
const R=c.Rune,bad=[],ok=(n,v,i='')=>{console.log(v?'ok ':'BAD',n,i);if(!v)bad.push(n)}
const game=(m,gov=0,land)=>{const g=new R.Game(R.govs[gov],true);R.setupMap(g,m,land);g.training=true;g.gold=1e6;g.wood=20;g.seed=7;return g}
for(let m=0;m<8;m++)for(const detour of [false,true]){const g=game(m);if(detour){g.detour=true;R.setupMap(g,m)}
 const lanes=[...g.routes,...(g.shortcut||[])],gx=m===1?16:0
 ok('Straßen '+m+(detour?' lang':''),lanes.every((r,i)=>r[0]+''===[gx,i%2?9:1]+''&&r.at(-1)+''===[gx,5]+''&&r.every(([x,y])=>x>=0&&x<17&&y>=0&&y<11&&g.pathSet.has(x+','+y))&&r.slice(1).filter((p,k)=>R.jumps(r[k],p)).length===(m===6?1:0)))
 ok('Sperren '+m,[...g.barred.keys()].every(k=>!g.pathSet.has(k)))
 ok('Besondere Felder '+m,g.fields.length===5&&g.fields.every(f=>!g.pathSet.has(f.x+','+f.y)&&!g.barred.has(f.x+','+f.y)&&!g.buildError(g.types[0].id,f.x,f.y)))}
ok('fünf Runen',game(5).fields.every(f=>f.kind==='rune'))
{const g=game(3);ok('Lava sperrt',/Lava/.test(g.buildError(g.types[0].id,5,4))&&!g.build(g.types[0].id,5,4))}
{const g=game(6);g.wave=8;g.start();let far=0,n=0;for(let k=0;k<2500&&g.active;k++){const was=new Map(g.enemies.map(e=>[e.id,[e.x,e.y]]));for(const e of g.enemies)e.hp=e.max;g.tick(.05);for(const e of g.enemies){const p=was.get(e.id);if(p){const d=Math.hypot(e.x-p[0],e.y-p[1]);if(d>4)n++;else far=Math.max(far,d)}}}ok('Portal springt, sonst kein Sprung',n>5&&far<1,n+' Sprünge')}
{const g=game(7);let long=0,short=0,wrong=0;for(const w of [8,14,19]){g.wave=w;g.active=false;g.enemies=[];g.start();for(let k=0;k<900&&g.active;k++){for(const e of g.enemies)if(!e.minion&&!e.seen66){e.seen66=1;const s=g.shortcut.includes(e.route),heavy=e.kind==='armor'||e.kind==='boss';s?short++:long++;if(s===heavy)wrong++}g.tick(.05)}}ok('Labyrinth: schwere Gegner lang, andere kurz',long>0&&short>0&&!wrong,long+' / '+short)}
{const g=game(4);let waves=[];for(let w=1;w<=50;w++)if(R.shipsIn(g,w))waves.push(w);ok('Langschiffe',waves.length>8&&waves.every(w=>/Longships/.test(R.waveInfo(w,g))),waves.join())
 g.wave=12;g.lives=500;g.start();let ship;for(let k=0;k<3000&&g.active;k++){for(const e of g.enemies){if(e.ship)ship=e;else e.hp=0}const b=g.lives;g.tick(.05);if(ship?.escaped){ok('Schiff kostet die Mannschaft',b-g.lives>=ship.crew);break}}
 ok('Schiff bleibt im Fjord',ship&&ship.y===5)}
{const a=game(6,0,1),b=R.revive(JSON.parse(JSON.stringify({...R.plain(a),land:undefined})));ok('alte Partie behält ihre Straße',b.land===1&&b.routes[0].length===57&&!b.barred.size)
 const n=R.revive(JSON.parse(JSON.stringify(R.plain(game(5)))));ok('neue Partie überlebt das Speichern',n.land===2&&n.barred.size>10)}
console.log('bad',bad)
