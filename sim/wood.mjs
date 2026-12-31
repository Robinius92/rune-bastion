// Wood menu, locked towers and explained words, phone size. Server must run: node sim/wood.mjs [folder for pictures] → must end with bad []
import {createRequire} from 'node:module'
const {chromium,devices}=createRequire('/opt/node22/lib/node_modules/')('playwright')
const out=process.argv[2],b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
const page=await(await b.newContext({...devices['iPhone 14 Pro'],viewport:{width:393,height:760},deviceScaleFactor:out?2:1})).newPage(),errs=[],bad=[]
page.on('pageerror',e=>errs.push(e.message))
await page.goto((process.env.URL||'http://127.0.0.1:8123')+'/index.html')
await page.evaluate(()=>{const i=govs.findIndex(a=>a[1]==='Fire');document.querySelector('.gov[data-i="'+i+'"]').click();newGame()})
await page.waitForFunction(()=>engine&&visible,null,{timeout:90000});await page.waitForTimeout(800)
await page.evaluate(()=>{engine.draw=()=>{};g.wood=3;g.gold=5000;update()})
const ok=(name,v,info='')=>{console.log(v?'ok ':'BAD',name,info);if(!v)bad.push(name)}
const at=()=>page.evaluate(()=>({panel:deck.panel,title:$('sectionName').textContent,depth:page70.length,top:$('sheet').scrollTop,tip:document.querySelector('#tip62.on62')?.textContent||''}))
const tap=async s=>{const l=page.locator(s).first();await l.scrollIntoViewIfNeeded();await l.tap({force:true,timeout:4000});await page.waitForTimeout(150);return at()}
let pics=0;const shot=async()=>{if(out)await page.screenshot({path:out+'/w'+pics+++'.png'})}
let s=await tap('#researchTab');ok('menu opens on its list',s.panel==='research'&&!s.depth);await shot()
const top=await page.evaluate(()=>$('sheet').scrollTop=60)
s=await tap('[data-open="school:Venom"]');ok('school has a page of its own',s.title==='Venom'&&s.depth===1&&s.top===0);await shot()
s=await tap('#fold');ok('closing goes one step back',s.panel==='research'&&!s.depth&&s.title==='Wood'&&s.top>0,s.top)
s=await tap('#fold');ok('closing the list closes the menu',s.panel==='')
s=await tap('[data-guild="Fire"]');s=await tap('.gate52 .buy');ok('hall card opens its page',s.panel==='research'&&s.depth===1,s.title)
s=await tap('.pick70 .ask70');ok('word in a card explains itself',!!s.tip&&!await page.locator('.pick70[aria-pressed=true]').count(),s.tip);await shot()
for(const i of [0,1])await page.locator('.pick70 b').nth(i).tap()
s=await tap('.buy70 [data-wish]');ok('taking a hall returns to the shop',s.panel===''&&await page.evaluate(()=>g.halls.length===1))
await page.evaluate(()=>{g.unlocked.push('Venom');guildRoot='Venom';update()});s=await tap('#shop .hyb50 .buy');ok('locked hybrid leads to the missing hall',s.panel==='research'&&s.depth===1,s.title)
s=await tap('#back70');ok('back from there closes',s.panel==='')
await page.evaluate(()=>{guildRoot='Triple';update()});s=await tap('#shop .tri53 .buy');ok('locked triple opens its page',s.panel==='research'&&s.depth===1,s.title);await shot()
const from=s.title;s=await tap('.steps70 [data-open]');ok('a missing step opens',s.depth===2,s.title);s=await tap('#fold');ok('and leads back to the triple',s.depth===1&&s.title===from);s=await tap('#fold')
await page.evaluate(()=>{guildRoot='Venom';update()});await tap('#shop .hyb50 .inspect');s=await tap('#unlock70');ok('info of a locked tower leads there too',s.panel==='research',s.title);s=await tap('#fold');ok('and back to the info',s.panel==='detail')
s=await page.evaluate(()=>{g.preview=null;const t=g.types.find(t=>t.name==='Ember Mortar');outer:for(let y=0;y<11;y++)for(let x=0;x<17;x++)if(g.build(t.id,x,y)){selected=g.towers.at(-1);break outer}showPanel('detail');update()})
s=await tap('[data-word^=base]');ok('burning ground tells its damage',/damage per second/.test(s.tip),s.tip);await shot()
await page.evaluate(()=>{selected.dealt=999;update()});await page.waitForTimeout(400);s=await at();ok('explanation survives a redraw',!!s.tip)
s=await tap('[data-word^=base]');ok('second tap closes it',!s.tip)
s=await tap('[data-word=type]');ok('damage type explains itself',/Heavy armor/.test(s.tip),s.tip)
// Every word of every tower: no broken numbers.
const all=await page.evaluate(()=>{const S=new Map();for(const gv of govs){const q=new Rune.Game(gv);for(const t of q.types)for(const [l,x] of [['',t.text],['2',t.adept?.text],['3',t.master?.text]])if(x){const d=document.createElement('div');d.innerHTML=tint(x,l?with70(t,+l):t,l);for(const n of d.querySelectorAll('.ink69')){const k=n.dataset.tip;if(k)S.set(k,t.name+l+' '+n.textContent);else S.set('– '+n.textContent.replace(/\d+/g,'N'),t.name+l+': '+x.join(' '))}}}return [...S]})
const odd=all.filter(([k])=>/NaN|undefined|null|Infinity/.test(k)||/ 0 (damage|poison)/.test(k));ok('all explanations',!odd.length,all.length+' '+JSON.stringify(odd.slice(0,4)))
if(process.env.LIST)for(const [k,v] of all)console.log(v.slice(0,150),'=>',k.replace(/\n/g,' / '))
ok('no errors',!errs.length,errs.join())
console.log('bad',bad);await b.close()
