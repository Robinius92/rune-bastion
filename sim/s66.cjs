// Kommen Strahlen und Blitze aus dem Turm, der schießt? node sim/s66.cjs <Ausgabe> <Governor-Nummer> "<Turm>" …   Server muss laufen. SCALE=2 für scharfe Bilder.
const {chromium}=require('playwright'),[,,out,gov,...names]=process.argv
const SET=([map,gov])=>{back?.();document.getElementById('mapPick').selectedIndex=map;document.querySelector('.gov[data-i="'+gov+'"]').click();newGame();keepSharp=1}
const RUN=names=>{paused=true;g.training=true;g.gold=1e6;g.wood=40;g.seed=5;g.wave=17;g.lives=900;for(let k=0;k<3;k++)for(const w of g.wishList())if(w.id!=='path')g.wish(w.id)
 const c=[];for(let y=2;y<10;y++)for(let x=3;x<15;x++)if(!g.pathSet.has(x+','+y)){let k=0;for(const q of g.pathSet){const [a,b]=q.split(',').map(Number);k+=Math.hypot(a-x,b-y)<2}c.push([k-Math.hypot(x-8,y-5)*1.2,x,y])}
 c.sort((a,b)=>b[0]-a[0]);let i=0;for(const [,x,y] of c){if(i>=10)break;const id=g.types.find(t=>t.name===names[i%names.length])?.id;if(id&&g.build(id,x,y)){g.upgrade(g.towers.at(-1));i++}}
 engine.move('home');for(let l=0;l<3;l++)engine.move('in');g.start();for(let k=0;k<220;k++){for(const e of g.enemies)if(e.hp>0)e.hp=e.max;g.tick(.03)}update();return g.towers.map(t=>t.name+' '+t.x+'/'+t.y).join(', ')}
const STEP=()=>{let k=0;do{for(const e of g.enemies)if(e.hp>0)e.hp=e.max;g.tick(.03)}while(k++<200&&g.shots.filter(s=>!s.hop).length<2);paused=false;engine.draw(g,null,null,performance.now(),true);paused=true;return g.shots.length}
;(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),pg=await b.newPage({viewport:{width:1100,height:760},deviceScaleFactor:+(process.env.SCALE||1)}),bad=[]
 pg.on('pageerror',e=>bad.push(e.stack.slice(0,500)));await pg.goto('http://127.0.0.1:8123/index.html');await pg.evaluate(SET,[2,+gov]);await pg.waitForTimeout(5000)
 console.log(await pg.evaluate(RUN,names));await pg.waitForTimeout(600)
 for(let i=0;i<3;i++){await pg.evaluate(STEP);await pg.waitForTimeout(60);await pg.screenshot({path:`out/${out}${i}.png`,timeout:110000})}
 console.log('bad',bad);await b.close()
})()
