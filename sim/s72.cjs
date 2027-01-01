// Spuren der Bosse und gefärbter Boden im Bild: node sim/s72.cjs <Ausgabe> [Karte] [Governor-Nummer]   Server muss laufen, rund 30 s.
const {chromium}=require('playwright'),[,,out='spuren',map='0',gov='0']=process.argv
const SET=([map,gov])=>{back?.();document.getElementById('mapPick').selectedIndex=map;document.querySelector('.gov[data-i="'+gov+'"]').click();newGame();keepSharp=1}
const RUN=()=>{paused=true;g.gold=1e6;g.wood=40;g.seed=5;g.wave=12;g.lives=900;for(const w of g.wishList())if(w.kind==='school')g.wish(w.id)
 const els=g.unlocked,spots=[[3,3],[8,3],[13,3],[9,7]];els.slice(0,4).forEach((el,i)=>{const [cx,cy]=spots[i];let n=0;for(let y=cy-2;y<=cy+2;y++)for(let x=cx-2;x<=cx+2;x++)if(n<5&&(x+y)%2===0&&!g.buildError(el+(n%3),x,y)){g.build(el+(n%3),x,y);g.upgrade(g.towers.at(-1));g.upgrade(g.towers.at(-1));n++}})
 const r=g.routes[0],L=r.length;g.wave=12;[1,2,3,4,5,6,7].forEach((no,i)=>{g.wave=5*(i+1);const p=Math.round(3+i*(L-8)/7),[x,y]=r[p];g.scar({kind:'boss',no,route:r,p,x,y})});g.wave=12;g.casts=[];engine.move('home');update();return els.join()+' '+g.scars.map(s=>s.no+':'+s.k).join()}
;(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),pg=await b.newPage({viewport:{width:1200,height:800},deviceScaleFactor:+(process.env.SCALE||1)}),bad=[]
 pg.on('pageerror',e=>bad.push(e.stack.slice(0,500)));pg.on('console',m=>{if(/error/i.test(m.text()))bad.push(m.text().slice(0,600))});await pg.goto(`http://127.0.0.1:${process.env.PORT||8123}/index.html`)
 await pg.evaluate(SET,[+map,+gov]);await pg.waitForTimeout(4000);console.log(await pg.evaluate(RUN))
 await pg.evaluate(()=>{for(let k=0;k<5;k++)engine.draw(g,null,null,performance.now()+1e6+k*50,true)});await pg.waitForTimeout(1500);await pg.screenshot({path:`out/${out}.png`,timeout:110000})
 console.log('bad',bad);await b.close()
})()
