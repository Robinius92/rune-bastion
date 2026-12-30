// Speichern mitten in der Welle mit jedem Dreier: node sim/save8.js → bad []. Danach Rechenzeit je Schritt mit 12 Dreiern.
const {field:_,B:R}=require('./tri8.js'),bad=[];const names=[...new Set(R.govs.flatMap(v=>new R.Game(v).types.filter(t=>t.triple).map(t=>t.name)))]
const make=(name,more=0)=>{const gov=R.govs.find(v=>new R.Game(v).types.some(t=>t.name===name)),g=new R.Game(gov,true);R.setupMap(g,0);g.gold=1e8;g.wood=99;g.seed=7;g.wave=25;g.lives=900;const f=g.types.find(t=>t.name===name);g.unlocked=[...f.chain];g.halls=[...f.chain];for(const el of f.chain)g.picks[el]=[el+3,el+4]
 let n=0;for(let y=3;y<8;y++)for(let x=5;x<12;x++)if(n<=more&&!g.buildError(f.id,x,y)){g.build(f.id,x,y);g.upgrade(g.towers.at(-1));n++}for(const el of f.chain)for(let y=2;y<9;y++)for(let x=4;x<13;x++)if(!g.buildError(el,x,y)&&(x+y*2+el)%5===0)g.build(el,x,y);g.start();return g}
let most=['',0];for(const n of names){const g=make(n);for(let k=0;k<340;k++)g.tick(.05);let h;try{h=R.revive(JSON.parse(JSON.stringify(R.plain(g))));for(let k=0;k<500;k++)h.tick(.05)}catch(e){bad.push(n+': '+e.stack.slice(0,200));continue}
 if(h.enemies.some(e=>!Number.isFinite(e.hp+e.x+e.y+e.p))||!Number.isFinite(h.gold))bad.push(n+' NaN')
 const b=make(n,11),t0=process.hrtime.bigint();for(let k=0;k<400;k++)b.tick(.05);const ms=Number(process.hrtime.bigint()-t0)/4e8;if(ms>most[1])most=[n,ms];if(ms>.6)console.log(n,ms.toFixed(2)+' ms je Schritt')}
console.log(names.length,'Dreier, am teuersten',most[0],most[1].toFixed(2)+' ms je Schritt (12 Stück)');console.log('bad',bad);process.exit(0)
