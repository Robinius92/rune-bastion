// Angriffe der Grundtürme im Bild (6.7), je Turm ein Ausschnitt mit mehreren Momenten: node sim/s68.cjs <Ausgabe> <Governor-Nummer> "<Turm>" …   Server muss laufen. SCALE=1 für kleine Bilder, LV=3 für Stufe.
const {chromium}=require('playwright'),[,,out,gov,...names]=process.argv,LV=+(process.env.LV||1)
const SET=([map,gov])=>{back?.();document.getElementById('mapPick').selectedIndex=map;document.querySelector('.gov[data-i="'+gov+'"]').click();newGame();keepSharp=1}
const RUN=([name,lv])=>{paused=true;g.training=true;g.gold=1e6;g.wood=40;g.seed=5;g.wave=7;g.lives=900;for(let k=0;k<4;k++)for(const w of g.wishList())if(w.kind!=='school'&&w.id!=='path')g.wish(w.id)
 const ty=g.types.find(t=>t.name===name);if(ty.hall)(g.picks[ty.element]??=[]).push(ty.id)
 const c=[];for(let y=2;y<10;y++)for(let x=3;x<15;x++)if(!g.buildError(ty.id,x,y)){let k=0;for(const q of g.pathSet){const [a,b]=q.split(',').map(Number);k+=Math.hypot(a-x,b-y)<2}c.push([k-Math.hypot(x-8,y-5)*2,x,y])}
 c.sort((a,b)=>b[0]-a[0]);g.build(ty.id,c[0][1],c[0][2]);for(let k=1;k<lv;k++)g.upgrade(g.towers[0]);engine.move('home');
 g.start();const t=g.towers[0];for(let k=0;k<900&&(k<60||t.n<(t.rate>3?1:3));k++){for(const e of g.enemies)if(e.hp>0)e.hp=e.max;g.tick(.05)}for(let k=0;k<(t.rate>3?70:30);k++)g.tick(.05);update();return name+' '+c[0].slice(1)}
const STEP=n=>{let k=0;const t=g.towers[0];paused=false;for(;k<n;k++){for(const e of g.enemies)if(e.hp>0)e.hp=e.max;g.tick(.05);engine.draw(g,null,null,performance.now()+1e6+k*50,true)}paused=true}
;(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),pg=await b.newPage({viewport:{width:520,height:380},deviceScaleFactor:+(process.env.SCALE||2.5)}),bad=[]
 pg.on('pageerror',e=>bad.push(e.stack.slice(0,500)));await pg.goto(`http://127.0.0.1:${process.env.PORT||8123}/index.html`)
 for(const [j,name] of names.entries()){await pg.evaluate(SET,[2,+gov]);await pg.waitForTimeout(j?1500:4000);console.log(await pg.evaluate(RUN,[name,LV]));await pg.addStyleTag({content:'body *{visibility:hidden!important}canvas{visibility:visible!important}'});await pg.waitForTimeout(400)
  for(let i=0;i<3;i++){await pg.evaluate(STEP,i?3:8);await pg.screenshot({path:`out/${out}-${j}-${i}.png`,clip:{x:105,y:40,width:240,height:170},timeout:110000})}}
 console.log('bad',bad);await b.close()
})()
