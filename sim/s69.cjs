// Dreier im Kampf (6.8): node sim/s69.cjs <Ausgabe> "<Turm>" …  Server muss laufen. LV Stufe, WAVE Welle, MAP Karte, SEC Sekunden bis zum ersten Bild, NEAR=6 zeigt den Turm groß, SCALE.
const {chromium}=require('playwright'),[,,out,...names]=process.argv,E=process.env,o={lv:+(E.LV||2),wave:+(E.WAVE||18),map:+(E.MAP||0),sec:+(E.SEC||14),near:+(E.NEAR||0),sky:+(E.SKY||0)}
const FIND=n=>{for(let i=0;i<govs.length;i++)if(new Rune.Game(govs[i]).types.some(t=>t.name===n))return i;return -1}
const SET=([map,gov])=>{back?.();document.getElementById('mapPick').selectedIndex=map;document.querySelector('.gov[data-i="'+gov+'"]').click();newGame();keepSharp=1}
const RUN=([name,o])=>{paused=true;g.gold=1e8;g.wood=99;g.seed=5;g.wave=o.wave-1;g.lives=900;g.veteran=true;const f=g.types.find(t=>t.name===name);g.unlocked=[...f.chain];g.halls=[...f.chain];for(const el of f.chain)g.picks[el]=[el+3,el+4]
 const c=[];for(let y=1;y<10;y++)for(let x=3;x<15;x++){let k=0;for(const q of g.pathSet){const [a,b]=q.split(',').map(Number);k+=Math.hypot(a-x,b-y)<2.4}c.push([k-Math.hypot(x-8,y-5)*1.5,x,y])}c.sort((a,b)=>b[0]-a[0]);let n=0
 const put=(id,l)=>{for(;n<c.length;n++)if(g.build(id,c[n][1],c[n][2])){for(let i=1;i<l;i++)g.upgrade(g.towers.at(-1));n++;return}}
 put(f.id,o.lv);for(let r=0;r<3;r++)for(const el of f.chain)put(el+(r%2?1:0),2);const t=g.towers[0];if(t.forge)for(const b of g.towers.slice(1))t.since=0;if(t.forge)for(let i=0;i<6;i++)g.forge8(t);if(t.maw)t.eaten=250
 const si=engine.setInset;si({l:4,r:4,t:4,b:4});engine.setInset=()=>{};engine.move('home');for(let i=0;i<o.near;i++)engine.move('in');g.start();if(t.doom){t.loaded=500;for(let i=1;i<g.towers.length;i++)g.towers[i].damage*=.02}let k=0;for(;k<o.sec*20&&g.active;k++)g.tick(.05);
 const on={plasma:()=>g.effects.some(q=>q.kind==='plasma8'&&q.p>9),weather:()=>g.skyNow(t)===o.sky,angel:()=>g.blocks.some(b=>b.angel),keep8:()=>g.enemies.filter(e=>e.kept&&e.hp>0).length,tarry:()=>g.enemies.filter(e=>e.flaming>0).length>1,souls8:()=>g.wires(t).length>3,whisk:()=>g.effects.some(q=>q.kind==='whisk8'),surplus:()=>(g.casts||[]).some(c=>c.fx6==='surplus')};const need=Object.keys(on).find(q=>t[q]);if(need)for(k=0;k<1600&&!on[need]();k++){if(!g.active)g.start();g.tick(.05)}
 if(t.doom)for(;k<4000&&g.active&&!g.effects.some(q=>q.kind==='meteor8'&&(q.age||0)>.3);k++)g.tick(.05);update();return name+' '+[t.x,t.y]+' '+g.enemies.length+' Gegner, '+need+(need&&!on[need]()?' FEHLT ':' da ')+g.effects.map(q=>q.kind)}
const STEP=n=>{for(let k=0;k<n;k++){g.tick(.05);engine.draw(g,null,null,performance.now()+1e6+(window.kk=(window.kk||0)+1)*50,true)}}
;(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),pg=await b.newPage({viewport:{width:900,height:640},deviceScaleFactor:+(E.SCALE||1)}),bad=[]
 pg.on('pageerror',e=>bad.push(e.stack.slice(0,500)));await pg.goto(`http://127.0.0.1:${E.PORT||8123}/index.html`);await pg.waitForTimeout(2500)
 for(const [j,name] of names.entries()){const gov=await pg.evaluate(FIND,name);await pg.evaluate(SET,[o.map,gov]);await pg.waitForTimeout(j?1200:3500);console.log(j,await pg.evaluate(RUN,[name,o]));await pg.addStyleTag({content:'body *{visibility:hidden!important}canvas{visibility:visible!important}'})
  for(let i=0;i<(E.SHOTS||1);i++){await pg.evaluate(STEP,i?8:+(E.FRAMES||6));await pg.screenshot({path:`out/${out}-${j}-${i}.png`,timeout:110000})}}
 console.log('bad',bad);await b.close()
})()
