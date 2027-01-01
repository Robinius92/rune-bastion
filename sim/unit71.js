// 6.11: jeder Turm jeder Klasse, mitten in der Welle gebaut und ausgebaut, darf nie ungültige Werte erzeugen. Ordner als Argument.
require((process.argv[2]?require('path').resolve(process.argv[2]):'../game')+'/game.js');const R=Rune,bad=new Set(),done=new Set();let n=0
const fine=x=>x===undefined||x===null||typeof x!=='number'||Number.isFinite(x)
for(const v of R.govs)for(const set of [[0,1],[2,3]])for(const b0 of new R.Game(v,true).types){
 if(b0.hall&&!set.includes(b0.slot-3))continue;if(!b0.hall&&set[0])continue;if(done.has(b0.name))continue;done.add(b0.name)
 const g=new R.Game(v,true);R.setupMap(g,0);g.gold=1e6;g.wood=99;g.wave=11;g.lives=1e6
 g.unlocked=[...new Set([v[1],...b0.chain])];g.halls=[...g.unlocked];g.wishes.push('ultimate');g.picks=g.picks||{};for(const el of g.unlocked)g.picks[el]=[3,4,5,6].map(i=>el+i)
 if(g.lockReason(g.blueprint(b0.id)||b0)){bad.add(b0.name+': '+g.lockReason(b0));continue}
 g.start();for(let k=0;k<60;k++)g.tick(.05)
 const at=g.routes.flatMap(r=>r.slice(3,-3));put:for(const [a,b] of at)for(const [x,y] of [[a,b+1],[a,b-1],[a+1,b],[a-1,b]])if(g.build(b0.id,x,y))break put
 const t=g.towers[0];if(!t){bad.add(b0.name+': nicht gebaut');continue}n++
 for(let k=0;k<700&&g.active;k++){for(const e of g.enemies)if(!e.fat){e.fat=1;e.hp=e.max*=8}g.tick(.05);if(k%200===199)g.upgrade(t)
  for(const e of g.enemies)for(const q of ['hp','p','max','x','speed'])if(!fine(e[q]))bad.add(b0.name+': Gegner '+q)
  for(const q in t)if(typeof t[q]==='number'&&!fine(t[q]))bad.add(b0.name+': Turm '+q);if(!fine(g.gold)||!fine(g.mana))bad.add(b0.name+': Gold oder Mana')}}
console.log(n,'Türme');console.log('bad',[...bad])
// Ein Spielstand, in dem ein solcher Treffer schon passiert ist, läuft wieder
{const g=new R.Game(R.govs[1],true);R.setupMap(g,0);g.gold=1e5;for(const [x,y] of g.routes[0].slice(3,12).flatMap(([a,b])=>[[a,b+1],[a,b-1]]))if(g.towers.length<9)g.build('Arcane0',x,y);g.start();for(let k=0;k<60;k++)g.tick(.05)
 const d=JSON.parse(JSON.stringify(R.plain(g)));for(const e of d.enemies)e.hp=null;d.towers[0].ramped=d.towers[0].dealt=null;const q=R.revive(d);let k=0;for(;k<4000&&q.active;k++)q.tick(.05);console.log('bad',q.active||!Number.isFinite(q.towers[0].dealt)?['Spielstand mit ungültigem Leben hängt']:[])}
