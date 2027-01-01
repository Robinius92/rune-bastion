// Zwei Richtungen auf Stufe III im Bild: node sim/s78.cjs <Ausgabe> [Element …]   Server muss laufen. Turmfenster am Computer und Handy, mit Elementen dahinter auch der Kampf der sieben Türme
const {chromium}=require('playwright'),[,,out='wahl',...els]=process.argv
const open=async(b,w,h,el)=>{const pg=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:+(process.env.SCALE||1)});pg.on('pageerror',e=>bad.push(el+': '+e.stack.slice(0,500)));await pg.goto(`http://127.0.0.1:${process.env.PORT||8123}/index.html`);await pg.evaluate(el=>{document.getElementById('mapPick').selectedIndex=0;document.querySelector('.gov[data-i="'+Rune.govs.findIndex(v=>v[1]===el)+'"]').click();newGame();keepSharp=1;paused=true;g.gold=1e6;g.wood=40;g.seed=5},el);await pg.waitForTimeout(2500);return pg}
const bad=[],ok=(c,l)=>c||bad.push(l)
;(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
 if(!els.length||process.env.MENU)for(const [n,w,h] of [['pc',1100,800],['handy',390,664]]){const pg=await open(b,w,h,'Steel')
  const r=await pg.evaluate(async()=>{const at=[];for(let y=3;y<9;y++)for(let x=5;x<14&&at.length<4;x++)if(g.build(['Steel0','Steel0','Steel0','Steel1'][at.length],x,y))at.push(g.towers.at(-1));at.forEach(t=>g.upgrade(t));selected=at[0];if(typeof showPanel==='function')showPanel('detail');update();await new Promise(r=>setTimeout(r,500));return document.getElementById('detail').innerText});console.log(r)
  ok(/Quick hands/.test(r)&&/First bolt/.test(r),n+': beide Richtungen');await pg.screenshot({path:`out/${out}-${n}.png`,timeout:110000})
  await pg.evaluate(()=>document.getElementById('growNew').scrollIntoView({block:'center'}));await pg.screenshot({path:`out/${out}-${n}2.png`,timeout:110000})
  const s=await pg.evaluate(()=>{const o=[];const c=id=>{const b=document.getElementById(id);o.push(id+': '+(b?b.innerText.replace(/\s+/g,' '):'-'));b?.click()};c('growAll');c('growNew');let ok78;o.push(selected.level+selected.master.name);ok78=document.getElementById('growSame').innerText.includes('Quick hands');o.push('Namen '+ok78);c('growOther');c('growAll');c('growAll');o.push(g.towers.map(t=>t.level+t.master.name).join());return o});console.log(s);ok(s[2]==='3First bolt',n+': Wahl');ok(/^3First bolt,3First bolt,3First bolt,2Halberds$/.test(s.at(-1)),n+': Sammelkauf '+s.at(-1))
  await pg.screenshot({path:`out/${out}-${n}3.png`,timeout:110000});await pg.close()}
 for(const el of els){const pg=await open(b,1100,720,el)
  const names=await pg.evaluate(el=>{for(let i=3;i<7;i++)if(g.lockReason(g.types.find(t=>t.id===el+i)))g.wish('hall:'+el,[el+i,el+Math.min(6,i+1)]);if(g.lockReason(g.types.find(t=>t.id===el+5))){g.halls.push(el)}
   const at=[];g.wave=15;const sp=[];for(let y=0;y<11;y++)for(let x=3;x<14;x++)sp.push([x,y]);const way=[...g.pathSet].map(k=>k.split(',').map(Number)),d=([x,y])=>Math.min(...way.map(([a,b])=>Math.hypot(a-x,b-y)))*3+Math.hypot(x-8,y-5);sp.sort((a,b)=>d(a)-d(b))
   for(let i=0;i<7;i++){const id=el+i,c=g.types.find(t=>t.id===id);for(const [x,y] of sp)if(g.build(id,x,y)||g.lockReason(c)&&(()=>{const l=g.lockReason;g.lockReason=()=>'';const r=g.build(id,x,y);delete g.lockReason;return r})()){const t=g.towers.at(-1);g.upgrade(t);g.upgrade(t,1);at.push(t.name+' '+t.level+' '+t.master.name);break}}
   g.start();return at},el);console.log(el,names.join(', '));ok(names.length===7,el+': '+names.length)
  await pg.evaluate(()=>{engine.move('home');for(let i=0;i<4;i++)engine.move('in')})
  for(let s=0;s<+(process.env.SHOTS||2);s++){await pg.evaluate(()=>{for(let k=0;k<160;k++){for(const e of g.enemies)if(!e.fat){e.fat=1;e.hp=e.max*=6}g.tick(.05);if(k>150)engine.draw(g,null,null,performance.now()+1e6+k*50,true)}});await pg.screenshot({path:`out/${out}-${el}${s}.png`,timeout:110000})}
  await pg.close()}
 console.log('bad',bad);await b.close()
})()
