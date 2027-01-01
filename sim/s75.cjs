// Great Echo im Bild: node sim/s75.cjs <Ausgabe> <Element>   Server muss laufen. Kauft am Handy über die Kachel, zeigt Seite und Kampf. Am Ende `bad []`.
const {chromium}=require('playwright'),[,,out='echo',el='Fire']=process.argv
;(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),bad=[],open=async(o)=>{const pg=await b.newPage(o);pg.on('pageerror',e=>bad.push(e.stack.slice(0,400)));await pg.goto(`http://127.0.0.1:${process.env.PORT||8123}/index.html`)
  await pg.evaluate(el=>{document.getElementById('mapPick').selectedIndex=0;document.querySelector('.gov[data-i="'+Rune.govs.findIndex(v=>v[1]===el)+'"]').click();newGame();g.seed=5;g.wave=30;g.gold=3500;g.cross=[];paused=true;update()},el);await pg.waitForTimeout(2500);return pg}
 let pg=await open({viewport:{width:390,height:664},deviceScaleFactor:2,hasTouch:true,isMobile:true})
 await pg.evaluate(()=>openWood(''));await pg.waitForTimeout(300);const tile=pg.locator('[data-open="echo"]');await tile.scrollIntoViewIfNeeded();await pg.screenshot({path:`out/${out}-menu.png`});await tile.tap()
 await pg.locator('[data-work]').tap();await pg.locator('[data-work]').tap();await pg.waitForTimeout(300);const s=await pg.evaluate(()=>[g.work,g.gold]);if(s+''!=='2,1500')bad.push('Kauf '+s)
 if(await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth))bad.push('zu breit');await pg.screenshot({path:`out/${out}-seite.png`});await pg.evaluate(()=>{g.gold=1e4;update()});for(let i=0;i<3;i++)await pg.locator('[data-work]').tap();if(await pg.locator('[data-work]').count())bad.push('Knopf bleibt')
 await pg.close();pg=await open({viewport:{width:1100,height:720},deviceScaleFactor:1})
 console.log(await pg.evaluate(el=>{g.gold=1e6;g.wood=20;g.lives=900;const o=g.wishList().find(x=>x.kind==='school'&&!['Fire','Stone',el].includes(x.el)).el;g.wish('school:'+o);let i=0;for(let y=2;y<9;y++)for(let x=3;x<14&&i<16;x++)if(g.build([o+'0',o+'1',el+'0'][i%3],x,y))i++;while(g.buildWork());engine.move('home');g.start();for(let k=0;k<280;k++){for(const e of g.enemies)if(e.hp>0)e.hp=e.max;g.tick(.05)}
  for(let k=0;k<60&&g.shots.filter(s=>s.echo).length<3;k++)g.tick(.05);update();return [o,g.shots.length,g.shots.filter(s=>s.echo).length,g.beams.length]},el))
 await pg.evaluate(()=>{for(let k=0;k<4;k++)engine.draw(g,null,null,performance.now()+1e6+k*50,true)});await pg.screenshot({path:`out/${out}-kampf.png`,timeout:110000})
 console.log('bad',bad);await b.close()
})()
