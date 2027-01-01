// Stufe IV und wide im Bild: node sim/s76.cjs <Ausgabe> <Element> …   Server muss laufen, am Ende `bad []`.
const {chromium}=require('playwright'),[,,out='tall',...els]=process.argv
;(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),bad=[]
 for(const el of els){const pg=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});pg.on('pageerror',e=>bad.push(e.stack.slice(0,300)));await pg.goto(`http://127.0.0.1:${process.env.PORT||8123}/index.html`)
  const txt=await pg.evaluate(el=>{document.getElementById('mapPick').selectedIndex=0;document.querySelector('.gov[data-i="'+Rune.govs.findIndex(v=>v[1]===el)+'"]').click();newGame();g.seed=5;g.wave=12;g.gold=1e6;g.cross=[];paused=true;const n=Rune.tall[el]?3:12;let i=0;for(let y=1;y<10;y++)for(let x=2;x<15&&i<n;x++)if([...g.pathSet].some(k=>{const [a,c]=k.split(',');return Math.hypot(a-x,c-y)<1.1})&&g.build(el+(i%2&&g.blueprint(el+'2').damage?'2':'0'),x,y))i++
   if(Rune.tall[el])for(const t of g.towers)for(let k=0;k<3;k++)g.upgrade(t);chosen=g.towers[0];selected=g.towers[0];g.start();for(let k=0;k<200;k++)g.tick(.05);update();return [g.towers.map(t=>t.name+t.level).join(),state60(g.towers[0])+'',JSON.stringify(g.layers(g.towers[0]))]},el).catch(e=>'FEHLER '+e.message.slice(0,200))
  console.log(el,txt);await pg.waitForTimeout(1500)
  if(txt[0]&&!(txt+'').startsWith('FEHLER')){const o=await pg.evaluate(()=>{const t=g.towers[0];for(const f of ['openTower','inspect','pickTower','select'])if(typeof window[f]==='function')return f;return ''});console.log('öffnen über',o)}
  await pg.screenshot({path:`out/${out}-${el}.png`,timeout:60000});await pg.close()}
 console.log('bad',bad);await b.close()})()
