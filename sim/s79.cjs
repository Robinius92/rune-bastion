// Der Wanderer im Bild: node sim/s79.cjs <Ausgabe> [dark bright colorful]   Server muss laufen. Auswahl, Holz-Menü und Kampf, am Ende bad []
const {chromium}=require('playwright'),[,,out='wander',...hues]=process.argv,bad=[],ok=(c,l)=>c||bad.push(l)
const open=async(b,w,h)=>{const pg=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:+(process.env.SCALE||1)});pg.on('console',m=>m.type()==='error'&&bad.push(m.text().slice(0,600)));pg.on('pageerror',e=>bad.push(e.stack.slice(0,500)));await pg.goto(`http://127.0.0.1:${process.env.PORT||8123}/index.html`);await pg.evaluate(()=>{document.getElementById('mapPick').selectedIndex=0;document.querySelector('.gov[data-i="'+Rune.govs.findIndex(Rune.wanders)+'"]').click()});return pg}
const S={dark:['Shadow','Venom','Storm','Arcane'],bright:['Light','Water','Jade','Steel'],colorful:['Fire','Frost','Storm','Jade']}
;(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
 const shot=(pg,n)=>pg.screenshot({path:`out/${out}-${n}.png`,timeout:110000})
 if(!hues.length)for(const [n,w,h] of [['pc',1280,860],['handy',390,664]]){const pg=await open(b,w,h);await pg.waitForTimeout(500);await shot(pg,n+'-start')
  await pg.evaluate(()=>{newGame();keepSharp=1;paused=true});await pg.waitForTimeout(700);await shot(pg,n+'-holz')
  const click=async s=>{await pg.evaluate(s=>{const e=document.querySelector(s);if(!e)throw Error('fehlt '+s);e.click()},s);await pg.waitForTimeout(200)}
  const tile=k=>`#wishes [data-open="${k}"]`
  await click(tile('school:Shadow'));await shot(pg,n+'-schule');await click('#wishes [data-wish="school:Shadow"]');const t=await pg.evaluate(()=>{if(deck.panel!=='research')openWood();return document.getElementById('wishes').innerText});ok(/turns dark/i.test(t)&&/turns colorful/i.test(t),n+': Vorschau der Regel');await shot(pg,n+'-holz2')
  await click(tile('school:Light'));await shot(pg,n+'-schule2');await click('#wishes [data-wish="school:Light"]');ok(await pg.evaluate(()=>g.hue)==='colorful','bunt')
  for(const k of ['echo','ultimate','champion','hall:Light','school:Light','school:Fire']){await pg.evaluate(k=>openWood(k),k);const x=await pg.evaluate(()=>document.getElementById('wishes').innerText);ok(!/undefined|Wander\b|NaN/.test(x),k+': '+x.slice(0,200))}
  await pg.evaluate(()=>{deck.close();document.getElementById('overviewTab').click()});await pg.waitForTimeout(200);const x=await pg.evaluate(()=>document.getElementById('sheet').innerText);ok(!/undefined|NaN/.test(x)&&/Colorful/.test(x),'Übersicht')
  await pg.evaluate(()=>{deck.close();showPanel('shop');update()});await pg.waitForTimeout(300);await shot(pg,n+'-laden')
  await pg.evaluate(()=>{const d=Rune.plain(g);document.getElementById('save').click()});await pg.close()}
 for(const h of hues){const pg=await open(b,1280,800)
  await pg.evaluate(els=>{newGame();keepSharp=1;paused=true;g.gold=1e7;g.wood=40;g.seed=5;for(const el of els)g.wish('school:'+el);for(const el of els)g.wish('hall:'+el,[el+3,el+4]);g.wish('ultimate');deck.close()
   const sp=[],way=[...g.pathSet].map(k=>k.split(',').map(Number)),d=([x,y])=>Math.min(...way.map(([a,b])=>Math.hypot(a-x,b-y)))*3+Math.hypot(x-8,y-5);for(let y=1;y<10;y++)for(let x=3;x<14;x++)sp.push([x,y]);sp.sort((a,b)=>d(a)-d(b))
   const key=(a,b)=>'hybrid-'+[a,b].sort().join('-');for(const id of ['ultimate',key(els[0],els[1]),els[2]+'0',els[3]+'0',els[0]+'0',els[1]+'0',els[2]+'1',key(els[2],els[3])])for(const [x,y] of sp)if(g.build(id,x,y))break
   g.wave=12;g.start()},S[h])
  await pg.waitForFunction(()=>typeof engine!=='undefined'&&engine,null,{timeout:60000});  await pg.evaluate(()=>{engine.move('home');for(let i=0;i<4;i++)engine.move('in')})
  for(let s=0;s<+(process.env.SHOTS||2);s++){await pg.evaluate(()=>{for(let k=0;k<160;k++){for(const e of g.enemies)if(!e.fat){e.fat=1;e.hp=e.max*=2}g.tick(.05);if(k>150)engine.draw(g,null,null,performance.now()+1e6+k*50,true)}});await shot(pg,h+s)}
  const r=await pg.evaluate(()=>{const o=[];for(const t of g.towers){selected=t;showPanel('detail');update();o.push(document.getElementById('detail').innerText)}return o});ok(!r.some(x=>/undefined|NaN/.test(x)),h+' Turmfenster');console.log(r[0].slice(0,900));await shot(pg,h+'-fenster')
  await pg.evaluate(()=>{selected=null;g.mana=100;g.casted=false;g.cast();for(let k=0;k<4;k++)engine.draw(g,null,null,performance.now()+2e6+k*50,true)});await shot(pg,h+'-zauber');await pg.close()}
 console.log('bad',bad);await b.close()
})()
