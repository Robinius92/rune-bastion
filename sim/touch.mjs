// Touch on the 3D map, phone size. Server must run: node sim/touch.mjs → must end with bad []
import {createRequire} from 'node:module'
const {chromium,devices}=createRequire('/opt/node22/lib/node_modules/')('playwright')
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
const page=await (await b.newContext({...devices['Pixel 7'],deviceScaleFactor:1})).newPage(),errs=[],bad=[]
page.on('pageerror',e=>errs.push(e.message))
await page.goto((process.env.URL||'http://127.0.0.1:8123')+'/index.html')
await page.evaluate(()=>{document.querySelector('.gov[data-i="0"]').click();newGame()})
await page.waitForFunction(()=>engine&&visible,null,{timeout:90000});await page.waitForTimeout(1000)
// Input is tested, not the picture: without a graphics card drawing would take almost all the time.
await page.evaluate(()=>{engine.draw=()=>{}})
const cdp=await page.context().newCDPSession(page)
const touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y,id])=>({x,y,id}))})
const ok=(name,v,info='')=>{console.log(v?'ok ':'BAD',name,info);if(!v)bad.push(name)}
// Distance on screen between two far tiles shows the zoom, the place of one tile shows a pan.
const view=()=>page.evaluate(()=>{const a=engine.project(6,5),c=engine.project(10,5);return {span:Math.hypot(a.x-c.x,a.y-c.y),x:a.x,y:a.y}})
const free=()=>page.evaluate(()=>{for(let y=3;y<8;y++)for(let x=6;x<11;x++)if(!g.pathSet.has(x+','+y)&&!g.barred.has(x+','+y)){const p=engine.project(x,y,0);if(document.elementFromPoint(p.x,p.y)?.id==='world')return [p.x,p.y,x,y]}})
const reset=async()=>{await page.evaluate(()=>{deck.close();selected=buy=null;engine.move('home');update()});await page.waitForTimeout(200)}
async function tap(){const [x,y,c,r]=await free();await touch('touchStart',[x,y,0]);await touch('touchEnd');await page.waitForTimeout(150);return page.evaluate(([c,r])=>deck.cell?.x===c&&deck.cell?.y===r,[c,r])}
async function pinch(){const a=await view();await touch('touchStart',[180,400,0]);await touch('touchStart',[180,400,0],[230,400,1]);for(let i=1;i<=6;i++)await touch('touchMove',[180-i*8,400,0],[230+i*8,400,1]);await touch('touchEnd');return (await view()).span/a.span}
async function pan(){const a=await view();await touch('touchStart',[200,400,0]);for(let i=1;i<=6;i++)await touch('touchMove',[200,400+i*8,0]);await touch('touchEnd');const c=await view();return Math.hypot(a.x-c.x,a.y-c.y)}
async function all(name){await reset();ok(name+': tap',await tap());await reset();const z=await pinch();ok(name+': pinch',z>1.5,z.toFixed(2));const d=await pan();ok(name+': pan',d>25,d.toFixed(0))}
// A finger whose end the browser never reports.
const ghost=(id,x,y)=>page.evaluate(([id,x,y])=>{const c=$('world'),s=c.setPointerCapture;c.setPointerCapture=()=>{};c.dispatchEvent(new PointerEvent('pointerdown',{pointerId:id,clientX:x,clientY:y,pointerType:'touch',isPrimary:false,bubbles:true}));c.setPointerCapture=s},[id,x,y])
await all('normal')
await ghost(901,40,300);await all('one lost finger')
await ghost(902,40,300);await ghost(903,300,500);await all('two lost fingers')
// After a pinch the first finger lifts, the second one goes on moving the map.
await reset();await touch('touchStart',[150,400,0]);await touch('touchStart',[150,400,0],[230,400,1]);for(let i=1;i<=6;i++)await touch('touchMove',[150-i*8,400,0],[230+i*8,400,1])
await touch('touchEnd',[102,400,0]);{const a=await view();for(let i=1;i<=6;i++)await touch('touchMove',[278,400+i*8,1]);const c=await view(),d=Math.hypot(a.x-c.x,a.y-c.y);ok('second finger pans after pinch',d>25&&d<75,d.toFixed(0));await touch('touchEnd')}
// Zooming while a strike is being aimed must not fire it, a plain tap must.
await reset();await page.evaluate(()=>{g.unlocked=['Steel'];g.training=true;g.gold=1e6;g.mana=100;g.start();for(let i=0;i<60;i++)g.tick(.05);g.mana=100;g.waits={};paused=true;update();document.querySelector('[data-strike]').click()})
const aimed=()=>page.evaluate(()=>depth44.aiming)
ok('aiming',!!await aimed());await pinch();ok('pinch keeps the strike',!!await aimed());await touch('touchStart',[200,400,0]);await touch('touchEnd');ok('tap fires the strike',!await aimed())
// Pinching on the bars must not enlarge the whole page: the map could not shrink it again.
await reset()
for(const sel of ['#purse43','#dock43']){
 const [x,y]=await page.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},sel)
 await touch('touchStart',[x-20,y,0],[x+20,y,1]);for(let i=1;i<8;i++){await touch('touchMove',[x-20-i*8,y,0],[x+20+i*8,y,1]);await page.waitForTimeout(20)}await touch('touchEnd');await page.waitForTimeout(300)
 const s=await page.evaluate(()=>visualViewport.scale);ok('page keeps its size, pinch on '+sel,s===1,s);if(s!==1)break
}
ok('no errors',!errs.length,errs.join())
console.log('bad',bad);await b.close()
