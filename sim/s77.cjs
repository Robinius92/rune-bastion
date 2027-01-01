// Titel im Bild: node sim/s77.cjs <Ausgabe>   Server muss laufen, rund 30 s. Alle fünf Embleme, Turmfenster, Übersicht, 2D, Ansage am Handy.
const {chromium}=require('playwright'),[,,out='titel']=process.argv
const RUN=near=>{paused=true;g.gold=1e6;g.wood=40;g.seed=5;g.wave=13;g.way='';g.cross=[];const ids=['Steel0','Steel1','Steel0',g.types.find(t=>t.name==='War Banner').id,'Steel1'],k=g.types.find(t=>t.name==='War Banner');if(g.lockReason(k))g.wish('hall:Steel',[k.id,'Steel'+(k.id==='Steel3'?4:3)])
 const row=[];for(const y of [6,4,5,3,7,2,8]){if(row.length>4)break;row.length=0;for(let x=6;x<14&&row.length<5;x++)if(x!==8&&g.build(ids[row.length],x,y))row.push(g.towers.at(-1));if(row.length<5)for(const t of row)g.sell(t)}
 const need={slayer:['bosses',2],reaper:['kills',60],sky:['flyers',25],gate:['gate',10],banner:['troop',150]},order=['slayer','reaper','sky','banner','gate'];g.start()
 row.forEach((t,i)=>{const [c,n]=need[order[i]];t.feats6={[c]:n};g.ennoble(t)});selected=row[0];update();if(near){g.casts=[];engine.move('home');for(let i=0;i<7;i++)engine.move('in')}return row.map(t=>t.name+' '+t.title6+' '+t.x+'/'+t.y)}
;(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),bad=[]
 for(const [n,w,h] of [['pc',1100,720],['handy',390,664],['nah',1100,720]]){if(process.env.ONLY&&process.env.ONLY!==n)continue
  const pg=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:+(process.env.SCALE||1)});pg.on('pageerror',e=>bad.push(e.stack.slice(0,500)));await pg.goto(`http://127.0.0.1:${process.env.PORT||8123}/index.html`)
  await pg.evaluate(()=>{document.getElementById('mapPick').selectedIndex=0;document.querySelector('.gov[data-i="'+Rune.govs.findIndex(v=>v[1]==='Steel')+'"]').click();newGame();keepSharp=1});await pg.waitForTimeout(3000)
  console.log(n,await pg.evaluate(RUN,n==='nah'));await pg.waitForTimeout(600)
  const named=await pg.evaluate(()=>[document.querySelector('#detail .title61')?.textContent,document.getElementById('spell').textContent.match(/Titles.{0,400}/)?.[0],document.getElementById('banner44').textContent,document.querySelectorAll('.crown61').length]);console.log(named)
  if(!named[0]?.includes('Giant Slayer'))bad.push(n+': Turmfenster');if(!named[1]?.includes('Reaper'))bad.push(n+': Übersicht');if(!/Slayer|Reaper|Hunter|Bearer|Gate/.test(named[2]))bad.push(n+': Ansage');if(named[3]!==5)bad.push(n+': 2D '+named[3])
  await pg.evaluate(()=>{for(let k=0;k<3;k++)engine.draw(g,null,null,performance.now()+1e6+k*50,true)});await pg.screenshot({path:`out/${out}-${n}.png`,timeout:110000});await pg.close()
 }
 console.log('bad',bad);await b.close()
})()
