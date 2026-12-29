// Ascension: opening, choosing and keeping a level. Server must run: node sim/climb.mjs → must end with bad []
import {createRequire} from 'node:module'
const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright')
const b=await chromium.launch(),page=await (await b.newContext({viewport:{width:1280,height:900}})).newPage(),errs=[],bad=[]
page.setDefaultTimeout(8000)
page.on('pageerror',e=>errs.push(e.message))
const ok=(name,v,info='')=>{console.log(v?'ok ':'BAD',name,info);if(!v)bad.push(name)}
const open=async()=>{await page.goto((process.env.URL||'http://127.0.0.1:8123')+'/index.html');await page.evaluate(()=>{want=false})}
const state=()=>page.evaluate(()=>({open:climbed(selectedGov[0]),pick:climbPick,shown:document.querySelector('#climb b')?.textContent,run:g?.ascent}))
// Plays the last wave for real, with every enemy falling at once.
const win=async()=>{await page.evaluate(()=>{g.wave=Rune.lastWave(g)-1;g.waiting=null;g.lives=20;checkpoint();if(!g.start())throw Error('no start');g.spawnCount=g.total;g.enemies=[]});await page.waitForSelector('#finish:not(.hidden)',{timeout:20000});return page.textContent('#after')}
const click=s=>page.click(s)
await open();await click('.gov[data-i="0"]');await click('#play');let s=await state();ok('first run at 0',s.run===0,JSON.stringify(s))
for(let n=1;n<=8;n++){
 const text=await win();s=await state();ok('win at '+(n-1)+' opens '+n,s.open===n,text)
 await click('#again');s=await state();ok('next run is set to '+n,s.pick===n&&s.shown==='Ascension '+n,JSON.stringify(s))
 await click('#play');s=await state();ok('run plays at '+n,s.run===n,JSON.stringify(s))
}
await win();s=await state();ok('win at 8 keeps 8',s.open===8&&s.pick===8);await click('#again')
// A lower level can still be chosen, and winning there changes nothing.
await click('[data-climb="-1"]');await click('[data-climb="-1"]');await click('#play');s=await state();ok('lower level chosen',s.run===6);await win();s=await state();ok('win at a lower level keeps the choice',s.open===8&&s.pick===6,JSON.stringify(s));await click('#again')
// A run continued after a reload keeps its level, also when it is restarted.
await page.evaluate(()=>write(climbKey,{[govs[1][0]]:1}));await open();await click('.gov[data-i="1"]');await click('#play');await page.evaluate(()=>{g.wave=5;checkpoint()})
await open();await click('#resume');s=await state();ok('continued run plays at 1',s.run===1&&s.pick===1,JSON.stringify(s))
await page.evaluate(()=>$('restart').click());await click('#restartSame');s=await state();ok('restart after continue stays at 1',s.run===1,JSON.stringify(s))
await page.evaluate(()=>{g.wave=5;checkpoint()});await open();await click('#resume');await win();s=await state();ok('win after continue opens 2',s.open===2&&s.pick===2,JSON.stringify(s))
await b.close();console.log('errors',errs,'bad',bad);process.exit(bad.length||errs.length?1:0)
