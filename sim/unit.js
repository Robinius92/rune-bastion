require('../game/game.js')
const names=['Siege Crossbow','Drill Hall','Magma Cannon','Hellmouth','Frost Lance','Deep Cold','Tempest Spire','Plague Cauldron','Void Prism','Avalanche','Great Wall','Sanctum','Crypt','Cyclone']
for(const n of names){const gov=Rune.govs.find(v=>Rune.roster[v[1]].some(t=>t.name===n))
 for(const [pure,wv,seed] of [[0,7,3],[1,7,3],[0,17,5],[0,19,5]]){let g=new Rune.Game(gov);g.seed=seed;Rune.setupMap(g,2,1);g.training=true;g.gold=1e6;g.wood=9;g.wave=wv
 const t=g.types.find(t=>t.name===n);g.wish('hall:'+gov[1],[t.id,g.hallOffer(gov[1]).find(a=>a.id!==t.id).id])
 const c=[];for(let y=0;y<9;y++)for(let x=2;x<11;x++)if(!g.pathSet.has(x+','+y)){let k=0;for(const q of g.pathSet){const [a,b]=q.split(',');k+=Math.hypot(a-x,b-y)<2}c.push([k,x,y])}c.sort((a,b)=>b[0]-a[0])
 if(wv===7&&!pure)console.log('##',n)
 g.build(t.id,c[0][1],c[0][2]);g.upgrade(g.towers[0]);const base=g.types.find(a=>a.element===gov[1]&&a.slot===0);if(!pure)for(let i=1;i<9;i++)g.build(base.id,c[i][1],c[i][2])
 g=Rune.copyPlan(g);const L=g.lives=500;g.start();let k=0,ev={},mx=0,mb=0;while(g.active&&k++<9000){if(k===200)g=Object.assign(Rune.copyPlan(g),{});g.tick(.05);for(const e of g.effects)ev[e.kind]=1;for(const e of g.enemies){for(const f of ['lift','drag','caught','ice','plague','wall'])if(e[f]&&(e[f]===true||e[f]>0))ev[f]=(ev[f]||0)+1;if(!(e.p>=0)||!isFinite(e.hp))throw Error('nan '+n)}mx=Math.max(mx,g.allies.length);mb=Math.max(mb,g.blocks.length)}
 console.log(' ',pure?'alone':'with8',Rune.themeFor(g,g.wave).id,JSON.stringify({time:(k*.05).toFixed(0),leaks:L-g.lives,total:g.total,dealt:Math.round(g.towers[0].dealt||0),allies:mx,blocks:mb,stand:g.blocks.length,active:g.active}),JSON.stringify(ev))}}
