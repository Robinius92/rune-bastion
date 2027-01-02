// Shared UI: lobby, building, the tower panel and the frame loop.
const fmt=n=>Number(n.toFixed(2)).toLocaleString('en-US');
const $=id=>document.getElementById(id);const {Game,govs,elements}=Rune;
let selectedGov=null,g=null,buy=null,selected=null,paused=false,speed=1,last=0,tiles=[],layer,restartWasPaused=false,lastPlacement=null,veteran=false,guildRoot='',panel='shop';
function mode(hard){veteran=hard;$('normalMode').classList.toggle('active',!hard);$('hardMode').classList.toggle('active',hard);$('modeText').textContent=hard?'Tougher enemies, boss pairs from wave 15, two traits per wave from wave 26.':'';}
$('normalMode').onclick=()=>mode(false);$('hardMode').onclick=()=>mode(true);
function art(i,atlas='buildings'){return '<span aria-hidden="true" class="art '+atlas+'" style="background-position:'+((i%4)*100/3)+'% '+(Math.floor(i/4)*100/3)+'%"></span>';}
// The first ten Governors share one sheet with the monsters, the later ones have their own.
const face=i=>i===12?'<span aria-hidden="true" class="art portraits4"></span>':i<10?'<span aria-hidden="true" class="art portraits3" style="background-position:'+i%5*25+'% '+(i>4?100:0)+'%"></span>':'<span aria-hidden="true" class="art portraits2" style="background-position:'+(i-10)*100+'% 0"></span>'
// Text for a tooltip. Everything with data-tip shows one, see hud.js.
const tip62=(head,text)=>' data-tip="'+(head+'\n'+text).replace(/<[^>]*>/g,'').replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'"'
function towerArt(t){
 const shot=typeof engine!=='undefined'&&engine?.thumb?.(t)
 return shot?'<img class="mini43" alt="" src="'+shot+'">':art(t.ultimate?11:Object.keys(elements).indexOf(t.element))
}
$('govs').innerHTML=govs.map((v,i)=>'<button class="gov" data-i="'+i+'" style="--accent:'+elements[v[1]].color+'">'+face(i)+'<span class="identity"><strong>'+v[0]+'</strong><em>'+(Rune.wanders(v)?'Any':v[1])+'</em></span></button>').join('');
$('govs').addEventListener('click',e=>{const b=e.target.closest('.gov');if(!b)return;selectedGov=govs[Number(b.dataset.i)];document.querySelectorAll('.gov').forEach(x=>x.classList.toggle('selected',x===b));$('train').disabled=$('play').disabled=false;});
function leakText(){
 const hits=Object.entries(g.leaks||{}).sort((a,b)=>b[1]-a[1])
 return hits.length?'Got through: '+hits.map(([k,n])=>n+' × '+k).join(', ')+'.':''
}
function note(s){$('notice').textContent=s;}
function newGame(saved){
 if(!selectedGov)return
 $('restartDialog').classList.add('hidden');guildRoot=Rune.wanders(selectedGov)?'':selectedGov[1];lastPlacement=null
 g=saved?.gov?Rune.revive(saved):new Game(selectedGov,veteran);prepare(saved)
 draft={};page70=[];from70=null;triples64=false;g.preview=null;buy=selected=null;paused=false;speed=1;showPanel('shop');deck.start()
 $('speed').textContent='1×';$('choose').classList.add('hidden');$('game').classList.remove('hidden');$('restart').classList.remove('hidden');$('finish').classList.add('hidden')
 $('shop').innerHTML='';$('board').innerHTML='';tiles=[]
 for(let y=0;y<Rune.rows;y++)for(let x=0;x<Rune.cols;x++){const c=document.createElement('button');c.addEventListener('click',()=>onTile(x,y));$('board').append(c);tiles.push(c)}
 layer=document.createElement('div');layer.className='entities';$('board').append(layer);paintRoutes()
 note(g.wave?'Welcome back.':Rune.wanders(g.gov)?'You start with 2 wood. Learn your first elements.':'You start with 1 wood. Spend it well: the next one comes after wave 5.');update();render();window.scrollTo(0,0)
 if(!g.unlocked.length)openWood()
}
$('play').onclick=()=>newGame();
function back(){deck.exit();$('restartDialog').classList.add('hidden');paused=false;g=null;selected=null;buy=null;$('game').classList.add('hidden');$('restart').classList.add('hidden');$('finish').classList.add('hidden');$('choose').classList.remove('hidden');}
$('restart').onclick=()=>{if(!g)return;restartWasPaused=paused;paused=true;$('restartDialog').classList.remove('hidden');$('restartSame').focus();};
$('restartSame').onclick=()=>{if(g?.training)launchTraining(g.wave+(g.active?0:1));else newGame();window.scrollTo(0,0);};
$('restartChoose').onclick=()=>{back();window.scrollTo(0,0);};
$('restartCancel').onclick=()=>{$('restartDialog').classList.add('hidden');paused=restartWasPaused;$('restart').focus();};
$('again').onclick=back;
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('restartDialog').classList.contains('hidden'))return $('restartCancel').click()
 if(!g||g.done||e.repeat||!$('restartDialog').classList.contains('hidden')||e.target?.closest?.('button,input,textarea,select,summary'))return
 if(e.key==='Escape'&&backWood())return
 if(e.key==='Escape'){buy=null;selected=null;navigate('shop');deck.close()}
 if(e.key===' '){e.preventDefault();$(g.active?'pause':'next').click()}
 if(e.key==='f')$('invoke').click()
 if(e.key==='r')$('researchTab').click()
 if(e.key==='u'&&selected&&g.upgrade(selected))update()
})
function undoReady(){const a=lastPlacement;return !!(a&&g&&!g.done&&!g.active&&a.fresh&&g.towers.includes(a))}
$('undoBuild').onclick=()=>{
 if(!undoReady())return
 const t=lastPlacement;g.sell(t);lastPlacement=null;if(selected===t){selected=null;showPanel('shop')}
 note('Build undone. Full refund.');update()
}
$('cancelBuild').onclick=()=>{buy=null;selected=null;showPanel('shop');note('Placement canceled.');update()}
function onTile(x,y){
 g.preview=null;if(g.done)return
 if(typeof depth44!=='undefined'&&depth44.aiming)return depth44.fire(x,y)
 if(deck.tile(x,y))return
 const t=g.towers.find(t=>t.x===x&&t.y===y)
 if(t){selected=t;buy=null;showPanel('detail');update();return}
 if(buy){
  const reason=g.buildError(buy.id,x,y)
  if(reason){note(reason+'. '+buy.name+' stays selected.');return}
  if(g.build(buy.id,x,y)){lastPlacement=g.active?null:g.towers.at(-1);deck.placed();note(g.towers.at(-1).name+' built.');selected=null;update();return}
 }
 const f=g.fieldAt(x,y);if(f)note(Rune.fieldKinds[f.kind].name+': '+g.fieldText(f))
 selected=null;showPanel('shop');update()
}
// Pictures in the shop are taken again once the surfaces have loaded.
function restock(){if(!g)return;$('shop').innerHTML='';$('shop').dataset.mode='';delete $('detail').dataset.content;update()}
function showPanel(id){
 panel=id;deck.open(id)
 for(const s of ['research','detail'])$(s).classList.toggle('hidden',s!==id)
}
function navigate(id){
 if(id==='research')buy=null
 if(id==='shop'){selected=null;g.preview=null}
 showPanel(id);update()
}

/* ---------- shop: finished towers, sorted by school ---------- */
$('guildTabs').onclick=ev=>{const b=ev.target.closest('[data-guild]');if(!b)return
 guildRoot=b.dataset.guild;buy=null;selected=null;g.preview=null;showPanel('shop');update()}
// Wood spent toward the nearest triple: two schools and two halls.
const triSteps=()=>Math.max(0,...g.types.filter(t=>t.triple&&near62(t)).map(t=>t.chain.filter(el=>g.unlocked.includes(el)).length-1+Math.min(2,t.chain.filter(el=>g.halls.includes(el)).length)))
// A triple is still within reach if its schools fit into the four a run allows.
const near62=t=>g.unlocked.length+t.chain.filter(el=>!g.unlocked.includes(el)).length<=4
// Which triples a school leads to: those that are complete with it first.
function syncShop(){
 if(guildRoot!=='Triple'&&!g.unlocked.includes(guildRoot))guildRoot=g.unlocked[0]||''
 const tabs=g.unlocked.map(el=>'<button data-guild="'+el+'" aria-pressed="'+(guildRoot===el)+'" class="'+(guildRoot===el?'active':'')+'" style="--ink:'+elements[el].color+'"'+tip62(el+' towers',Rune.traits[el]+'\n'+Rune.schoolRules[el])+'>'+el+(g.halls.includes(el)?' ★':'')+'</button>').join('')+'<button data-guild="Triple" aria-pressed="'+(guildRoot==='Triple')+'" class="'+(guildRoot==='Triple'?'active':'')+'" style="--ink:#ffd86a"'+tip62('Triples','Know three schools and raise two of their halls. The number shows how many of these four steps you have taken.')+'>Triples '+triSteps()+'/4</button>'
 if($('guildTabs').dataset.tabs!==tabs){$('guildTabs').dataset.tabs=tabs;$('guildTabs').innerHTML=tabs}
 const list=$('shop'),mode=guildRoot+(Rune.wanders(g.gov)?g.unlocked.length:'');if(list.dataset.mode!==mode){list.innerHTML='';list.dataset.mode=mode;list.dataset.gate=''}
 if(!g.unlocked.length){if(!list.children.length){list.innerHTML='<div class="shopRow gate52" style="--ink:'+elements.Wander.color+'"><button class="buy"><b>Choose your first element</b><span class="cost">2 wood to spend</span></button></div>';list.firstChild.firstChild.onclick=()=>openWood()}return}
 // Until its hall stands, a school shows one card for the four towers to choose from.
 const gate=guildRoot==='Triple'||g.halls.includes(guildRoot)?'':guildRoot
 if(list.dataset.gate!==gate){list.dataset.gate=gate;list.innerHTML=''}
 for(const t of g.catalog(guildRoot)){
  let row=[...list.children].find(x=>x.dataset.id===t.id)
  if(!row){
   row=document.createElement('div');row.className='shopRow '+Rune.roleOf(t)+'69'+(t.triple?' ult50 tri53':t.ultimate?' ult50':t.hybrid?' hyb50':t.hall?' hall50':'');row.dataset.id=t.id;row.style.setProperty('--ink',t.color)
   row.innerHTML='<button class="buy" data-id="'+t.id+'"><span class="symbol">'+towerArt(t)+'</span><b>'+t.name+'</b><span class="cost">'+t.cost+' G</span><span class="reach50">'+roleName[Rune.roleOf(t)]+'</span><span class="hits69">'+hitsText(t)+'</span><small>'+card(t)+'<em></em></small><span class="why"></span></button><button class="inspect" aria-label="About '+t.name+'">ⓘ</button>'
   row.lastChild.onclick=()=>{selected=null;buy=null;g.preview=t;showPanel('detail');update()}
   row.firstChild.onclick=()=>{if(g.purchaseError(t)){const id=woodFor(t);if(id)openWood(id,{});else note(t.name+': '+g.purchaseError(t)+'.');return}g.preview=null;buy=t;selected=null;if(deck.pick())return;note(t.name+' selected.');update()}
   list.append(row)
  }
  if(gate&&t.slot===2&&!list.querySelector('.gate52')){const n=document.createElement('div');n.className='shopRow gate52';n.style.setProperty('--ink',t.color);n.innerHTML='<button class="buy"><span class="four52">'+g.hallOffer(gate).map(towerArt).join('')+'</span><b>'+Rune.halls[gate]+'</b><span class="cost">Choose 2 of 4</span></button>';n.firstChild.onclick=()=>openWood('hall:'+gate,{});list.append(n)}
  const b=row.firstChild,reason=g.purchaseError(t),lock=g.lockReason(t),why=b.querySelector('.why')
  b.classList.toggle('off50',!!reason);b.setAttribute('aria-disabled',String(!!reason));b.classList.toggle('lock50',!!lock);b.classList.toggle('active',buy===t);b.classList.toggle('poor43',/^Need /.test(reason))
  if(why.textContent!==lock)why.textContent=lock
  const cost=b.querySelector('.cost'),price=g.priceOf(t)+' G'+(g.surcharge(t)?' ↑':'');if(cost.textContent!==price){cost.textContent=price;b.querySelector('small em').textContent=g.surcharge(t)?'+'+Math.round(g.surcharge(t)*100)+'% price: beyond 12 towers each one makes the next 8% dearer.':''}
 }
}
const numbers=(t,o={})=>{
 if(!t.damage)return ''
 // Spells and mines hit several times or not at all, so damage per second would mislead.
 const p=o.damage??t.damage,rate=o.rate??t.rate,range=o.range??t.range,rare=t.mode==='cast'||t.mode==='mine'
 return '<div class="numbers"><span><b>'+fmt(Math.round(p))+'</b><small'+(t.type?' class="ask70" role="button" tabindex="0" data-word="type"'+armor70(t.type):'')+'>'+(t.type||'')+'</small></span><span><b>'+fmt(rate)+' s</b><small>'+(rare?t.mode==='mine'?'per mine':'per cast':'per attack')+'</small></span>'+(t.mode==='pet'?'':'<span><b>'+(t.global?'All':fmt(range))+'</b><small>range</small></span>')+(rare?'':'<span><b>'+fmt(p/rate)+'</b><small>per second</small></span>')+'</div>'
}
const roleName={damage:'<i class="hurt69">Damage</i>',support:'<i class="help69">Support</i>',both:'<i class="hurt69">Damage</i> <i class="help69">+ Support</i>'}
const hitsText=t=>t.damage||t.hold||t.spell||t.stand||t.mode==='flood'||t.mode==='toll'?t.mode==='flood'?'Ground':({g:'Ground',a:'Air',b:'Ground + air'})[t.hits]:''
const card=t=>(t.damage?'<i>'+t.damage+' '+t.type+' · every '+fmt(t.rate)+' s'+(t.global?' · whole map':t.range?' · range '+fmt(t.range):'')+'</i>':'')+tint(t.text)
// Levels II and III: what a tower has learned stays readable, what is still to come is dimmed.
const with70=(t,n)=>({...t,...(t.adept?.set||{}),...(n>2?t.master?.set||{}:{})})
const roman=['I','II','III','IV']
const up69=(t,n,a,text)=>a?'<p class="up69'+((t.level||1)>=n?'':' next69')+'"><b>'+roman[n-1]+' · '+a.name+'</b> '+tint(text,with70(t,n),'up'+n)+'</p>':''
const text69=t=>{const l=t.level?g.layers(t):{base:t.text};return '<p>'+roleLine(t)+tint(l.base,t,'base')+'</p>'+up69(t,2,t.adept,t.level>1&&l.two.length?l.two:t.adept?.text)+(t.other&&!(t.level>2)?up69(t,3,t.master,t.master.text)+'<p class="or78">or</p>'+up69({...t,master:t.other},3,t.other,t.other.text):up69(t,3,t.master,t.level>2&&l.three.length?l.three:t.master?.text))+up69(t,4,t.crest,t.crest?.text)}
const roleLine=t=>'<span class="role69">'+roleName[Rune.roleOf(t)]+(hitsText(t)?' · '+hitsText(t):'')+'</span>'
// What a triple has gathered so far, and what it has given to this tower.
const state68=t=>{const s=[];if(t.eaten)s.push('Eaten so far: '+t.eaten);if(t.bolts)s.push(t.bolts.n+(t.bolts.n===1?' lightning weapon':' lightning weapons')+' of '+Math.round(t.bolts.d*100)+'%');if(t.boost?.uplift)s.push('Lifted by the Sky Temple');if(g.active){if(t.surplus)s.push('Filled to '+Math.round(100*Math.min(1,(t.loaded||0)/(t.brim||1e9)))+'%');if(t.plasma)s.push('Heat '+(t.loaded||0)+' of '+(t.plasma[0]-5*(t.level-1)));if(t.doom)s.push(t.risen?'The meteor has fallen':'Meteor at '+Math.round(Math.min(t.doom[2]+20*(t.level-1),t.doom[0]+(t.loaded||0)*t.doom[1]))+' times the damage');if(t.weather)s.push('Now: '+['heat','frost','storm'][g.skyNow(t)]);if(t.verge)s.push(g.night(t)?'Now: night':'Now: day');if(t.snow)s.push('Snow at '+Math.round(100*g.deep(t))+'%');if(t.keep8)s.push('Holds '+g.enemies.filter(e=>e.kept===1+t.x+Rune.cols*t.y).length)}return s}
// The title a tower carries, or nothing.
const title61=t=>{const q=Rune.titles[t.title6];return q?'<p class="title61" style="--title:'+q.color+'"><b>'+q.name+'</b> '+q.text+'</p>':''}
const state60=t=>{const s=[];if(g.hue==='bright'&&g.sparks.some(q=>q.at===1+t.x+Rune.cols*t.y&&q.wait<=0))s.push('Holds a spark');if(t.boost?.tint)for(const el of t.boost.tint)s.push((t.ultimate?'':'Touch of ')+el+': '+Rune.tintText[el](g.tintK));if(t.crossing6&&g.hue)s.push('Now: '+Rune.hueNames[g.hue].toLowerCase()+(g.hue==='dark'?', '+(t.loaded||0)+' of '+t.crossing6[0]+' deaths':''));for(const l of g.legendOf(t))s.push('Part of the '+Rune.legends[l.id].name);if(t.bastion>1)s.push('Bastion of '+(t.bastion>3?'4 or more':t.bastion)+(t.bastion>2?', keeps a barricade':', one more touching Stone tower raises a barricade'));if(t.awake!==undefined&&/Awakens after/.test(t.text.join(' ')))s.push(t.ageless?'Fully awake, has stood '+g.age(t):(t.awake>1?'Fully awake':t.awake?'Awake, fully':'Awakens')+' after '+(t.awake?12:5)+' waves, has stood '+g.age(t));if(t.element==='Light'){const k=1+t.x+Rune.cols*t.y,n=(g.beams||[]).filter(b=>b.ka===k||b.kb===k).length;s.push(n?n+(n===1?' beam':' beams')+' across the road':'No beam yet: build another Light tower in the same row, column or diagonal, across the road')}if(t.element==='Shadow'&&g.graves){const c=[0,0,0,0];for(const k in g.graves){const [x,y]=k.split(',').map(Number);if(Math.hypot(x-t.x,y-t.y)<=g.rangeOf(t))c[g.curse(x,y)]++}s.push('Cursed ground in range: '+(c[1]+c[2]+c[3])+(c[1]+c[2]+c[3]===1?' tile':' tiles')+(c[2]+c[3]?', '+(c[2]+c[3])+' with hands':'')+(c[3]?', '+c[3]+' with a ghost':''))}if(Rune.wide[t.element]){const n=g.throng(t.element),w=Rune.wide[t.element],i=g.throngs(t.element);s.push(n+' '+t.element+(n===1?' tower':' towers')+(i?': '+w.text[0]:'')+(i>1?', and '+w.text[1]:'; at '+w.at[i]+(i?' ':': ')+w.text[i]))}if(Rune.tall[t.element]&&Rune.plainTower(t)&&t.damage){const n=g.soles[t.element],full=Math.min(Rune.undivided[t.element][1],Rune.undivided[t.element][0]/n),now=g.share6(t),p=x=>Math.round(x*100)+'%';s.push(n+' '+t.element+(n===1?' tower shares':' towers share')+' the bonus: '+(now?'+'+p(now)+' damage here'+(t.level<4?', +'+p(full)+' at level IV':''):'+'+p(full/2)+' damage at level III, +'+p(full)+' at level IV'))}s.push(...state68(t));return s.length?'<p class="boost50">'+s.join(' · ')+'</p>':''}
// Plus and minus hold for school towers that fight, the school's rule for everything built from that main school.
let rules69=false
const nature56=t=>{const plain=!t.hybrid&&!t.ultimate&&t.damage,line=Rune.traits[t.element].replace(t.element==='Fire'&&t.hits!=='g'?', cannot hit flyers':'\n','');return '<details class="nature56"'+(rules69?' open':'')+'><summary>'+(t.element==='Wander'?'Your rule':t.element+' rules')+'</summary>'+(plain?line+'<br>':'')+(t.element==='Wander'&&g?.hue?g.hueText():Rune.schoolRules[t.element])+'</details>'}
const badge50=t=>'<div class="ribbon50">'+towerArt(t)+'<div><b>'+(t.triple?t.chain.join(' + '):t.hybrid?t.chain.join(' + ')+' hybrid':t.ultimate?'Ultimate':t.hall?t.element+' · '+Rune.halls[t.element]:t.element)+'</b><small>'+(t.level?'Level '+roman[t.level-1]+' · dealt '+Math.round(t.dealt||0).toLocaleString('en-US'):(g&&g.priceOf?g.priceOf(t):t.cost)+' gold'+(g&&g.surcharge&&g.surcharge(t)?' · '+t.cost+' + '+Math.round(g.surcharge(t)*100)+'% because you own '+g.crowd()+' towers':''))+'</small></div></div>'
// Upgrade many towers at once. The button for all towers asks once more, because it can spend all the gold.
let sure58=0
const same58=t=>g.towers.filter(a=>a.id===t.id)
function many58(t){
 const row=(id,name,list,side)=>{const p=g.upgradePlan(list,side),n=p.go.length;if(p.open+p.waits<2)return '';const ask=id==='growAll'&&sure58>Date.now()
  return '<button id="'+id+'" '+(n?'':'disabled')+(ask?' class="sure58"':'')+'><span>'+(ask?'Tap again to upgrade '+n:name+(p.open?' · '+(n&&n<p.open?n+' of '+p.open:p.open):''))+'</span><small>'+(!p.open?'Level III: choose for one tower of each kind first':(n?p.cost:'Need more than '+g.gold).toLocaleString('en-US')+' G'+(p.waits?' · '+p.waits+(p.waits===1?' waits':' wait')+' for your choice at III':''))+'</small></button>'}
 const kin=same58(t),one=kin.some(a=>g.forks(a))?row('growSame','All: '+g.blueprint(t.id).master.name,kin,0)+row('growOther','All: '+t.other.name,kin,1):row('growSame','All '+t.name,kin),all=g.towers.some(a=>a.id!==t.id)?row('growAll','All towers',g.towers):''
 return one||all?'<div class="many58">'+one+all+'</div>':''
}
// Towers that reach the whole map aim at the strongest enemy unless told otherwise.
const aim62=t=>t.priority||(t.global?'strong':t.cull?'weak':'first')
function detail(){
 const box=$('detail'),t=selected
 let html='Tap a tower to see it.'
 if(t){
  const o={damage:g.power(t),rate:g.rateOf(t),range:g.rangeOf(t)},b=t.boost||{},boost=[b.field||'',b.damage?'+'+Math.round(b.damage*100)+'% damage':'',b.rate?'+'+Math.round(b.rate*100)+'% speed':'',b.range?'+'+Math.round(b.range*100)+'% range':'',b.pack?'+'+Math.round(b.pack*100)+'% from Conductors':'',t.feed?'+'+Math.round(t.feed*100)+'% '+(t.koi?'from koi':'from souls'):'',b.uplift?'hits ground and air':'',g.aged(t)!==1&&t.damage?(g.aged(t)>1?'+':'−')+Math.abs(Math.round((g.aged(t)-1)*100))+'% from age':''].filter(Boolean),why=g.upgradeError(t),price=g.upgradeCost(t),help=g.helped(t)
  const next=t.level<Rune.topOf(t)?(t.damage?Rune.tall[t.element]&&Rune.plainTower(t)?'Damage '+Math.round(g.power(t))+' → <b>'+Math.round(g.power({...t,level:t.level+1,damage:g.grown(t).damage}))+'</b>':'Damage '+t.damage+' → <b>'+g.grown(t).damage+'</b>':t.aura?'Every bonus <b>+5 points</b>':t.mode==='mirror'?'Reflects <b>'+Math.round((t.mirror+.1*t.level)*100)+'%</b>':t.mode==='garden'?'<b>+'+Math.round((t.garden[0]+.01*t.level)*100)+'%</b> per wave':t.mode==='flood'?'Wading <b>'+Math.round((t.flood+.08*t.level)*100)+'% slower</b>':t.mode==='toll'?'Toll <b>'+(t.toll+t.level)+' gold</b>':t.weigh?'Takes <b>'+Math.round((t.weigh+.06*t.level)*100)+'%</b>':t.insight?'Strikes with <b>'+Math.round((t.insight+.1*t.level)*100)+'%</b>':t.ward?'Covers <b>'+(t.level+1)+' breaches</b>':t.spell?({hex:'Frog for <b>'+(t.last+t.level)+' s</b>',flare:'Marks <b>'+(t.prey6+t.level)+'</b> enemies',rewind:'Throws back <b>'+fmt(t.last+.5*t.level)+' tiles</b>'})[t.spell]:t.bless?'Blesses <b>'+(t.level+1)+' strikes</b> per wave':t.stand?'Wall lasts '+fmt(t.stand*[1,1.6,2.4][t.level-1])+' → <b>'+fmt(t.stand*[1,1.6,2.4][t.level])+' s</b>':t.gold?'Income '+t.gold+' → <b>'+Math.round(g.blueprint(t.id).gold*Rune.growth[t.level])+'</b> gold':'Stops for <b>'+fmt(t.hold+.4)+' s</b>'):''
  html=badge50(t)+numbers(t,o)+(boost.length?'<p class="boost50">'+boost.join(' · ')+'</p>':'')+title61(t)+state60(t)+text69(t)+(t.aura||t.aloft||t.forge||t.garden||t.mode==='mirror'?'<p class="boost50">'+(t.mode==='mirror'?'Reflects ':'Helps ')+help.length+(help.length===1?' tower':' towers')+' right now.</p>':'')
   +(g.forks(t)?'<p class="pick78">Level III, choose one for '+price+' G:'+(t.damage?' d'+next.slice(1):'')+'</p><div class="fork78"><button class="commit19" id="grow" '+(why?'disabled':'')+'><span>'+t.master.name+'</span></button><button class="commit19" id="growNew" '+(why?'disabled':'')+'><span>'+t.other.name+'</span></button></div>'+(why?'<div class="missing19">'+why+'</div>':''):t.level<Rune.topOf(t)?'<button class="commit19" id="grow" '+(why?'disabled':'')+'><span>Upgrade · '+price+' G</span><small>'+next+(t.level===1&&t.adept?' and <b>'+t.adept.name+'</b>':'')+(t.level===3&&t.crest?' and <b>'+t.crest.name+'</b>':'')+'</small></button>'+(why?'<div class="missing19">'+why+'</div>':''):'')
   +many58(t)+'<div class="tools19">'+(t.mode==='shot'&&t.damage?'<button id="target"'+tip62('Target','Whom the tower aims at first. On '+(t.global?'Strongest':t.cull?'Weakest':'First')+' it also follows its own preferences, such as flyers or bosses first. The other settings ignore them.')+'>Target · '+({first:'First',last:'Last',strong:'Strongest',weak:'Weakest'}[aim62(t)])+' ↻</button>':'')+'<button id="sell"'+tip62('Sell',g.refund(t)>=t.spent?'You get everything back.':'You get '+Math.round(g.refund(t)/t.spent*100)+'% of what you spent. New towers pay everything back until the next wave starts.')+'>Sell · '+g.refund(t)+' G</button></div>'+nature56(t)
 }else if(g.preview||buy){const p=g.preview||buy;html=badge50(p)+numbers(p)+text69(p)+nature56(p)+(woodFor(p)?'<button class="commit19" id="unlock70"><span>'+g.lockReason(p)+' ›</span><small>Open it in the wood menu</small></button>':g.purchaseError(p)?'<div class="missing19">'+g.purchaseError(p)+'</div>':'')}
 if(box.dataset.content===html)return
 box.dataset.content=html;box.innerHTML='<div class="work19" style="--school:'+(t||g.preview||buy||{color:'#c87542'}).color+'">'+html+'</div>'
 const fold=box.querySelector('.nature56');if(fold)fold.ontoggle=()=>{rules69=fold.open}
 if($('unlock70'))$('unlock70').onclick=()=>openWood(woodFor(g.preview||buy),{preview:g.preview||buy})
 if(!t)return
 const on=(id,fn)=>{const b=$(id);if(b)b.onclick=()=>{if(selected===t)fn()}}
 on('grow',()=>{if(g.upgrade(t,g.forks(t)?0:undefined)){note(t.name+' upgraded.');update()}})
 on('growNew',()=>{if(g.upgrade(t,1)){note(t.name+' learned '+t.master.name+'.');update()}})
 const lift=(list,name,side)=>{const n=g.upgradeMany(list,side);sure58=0;note(n+(n===1?' tower':' towers')+' upgraded'+name+'.');update()}
 on('growSame',()=>lift(same58(t),': '+t.name,same58(t).some(a=>g.forks(a))?0:undefined))
 on('growOther',()=>lift(same58(t),': '+t.name,1))
 on('growAll',()=>{if(sure58>Date.now())return lift(g.towers,'');sure58=Date.now()+3000;update();setTimeout(()=>{if(g&&sure58&&sure58<=Date.now()+20){sure58=0;update()}},3050)})
 on('target',()=>{t.priority=({first:'strong',strong:'weak',weak:'last',last:'first'})[aim62(t)];update()})
 on('sell',()=>{if(g.sell(t)){selected=null;showPanel('shop');deck.close();note('Tower sold.');update()}})
}

// One line symbol per school, for the strikes and the wood menu.
const schoolIcon={
 Steel:'M5 3v13m-2-3 2 3 2-3M12 5v14m-2-3 2 3 2-3M19 3v13m-2-3 2 3 2-3',
 Fire:'M21 3l-8 8M15 3l-5 5M21 9l-5 5M8.5 10.5a5 5 0 1 0 5 5 5 5 0 0 0-5-5Z',
 Frost:'M12 2v20M3.5 7l17 10M20.5 7l-17 10M9 4l3 3 3-3M9 20l3-3 3 3',
 Storm:'M13 2 5 13h6l-2 9 9-12h-6Z',
 Venom:'M7 17a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.5a3.8 3.8 0 0 1-1 7.5ZM9 21v0M13 21v0M16 20v0',
 Arcane:'M12 12a2 2 0 1 1 2 2 4.5 4.5 0 1 1-4-6.5 7 7 0 1 1-2 12M4 4l3 1-1 3',
 Stone:'M3 20l3-7 5-1 2 8ZM12 12l4-3 5 5-1 6h-6M8 9l1-5 5 1v3',
 Light:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.7 1.7M17.3 17.3 19 19M19 5l-1.7 1.7M6.7 17.3 5 19',
 Shadow:'M6 22 16 4M16 4C10 1 5 4 3 9c4-3 8-3 11-1',
 Wind:'M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7a3 3 0 1 1-3 3',
 Water:'M2 17c3 0 3-2 6-2s3 2 6 2 3-2 6-2M4 13C5 6 11 3 17 5c3 1 4 4 2 6-2 1-4 0-4-2 0 3-3 5-6 4',
 Jade:'M8 4h8M12 4v3M5 20h14M7 7h10l3 4H4ZM7 11v6m10-6v6M12 13a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z'
}
const sign64=d=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
/* ---------- wood: one per boss, more wishes than wood ---------- */
let draft={},page70=[],from70=null,top70=0,triples64=false,more69=false
const echoIcon='M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6ZM6.5 6.5a8 8 0 0 0 0 11M17.5 6.5a8 8 0 0 1 0 11M3.5 3.5a12 12 0 0 0 0 17M20.5 3.5a12 12 0 0 1 0 17'
const wishIcon={ultimate:'M3 7l5 4 4-8 4 8 5-4-2 11H5Z',champion:'M12 3l8 3v6q0 6-8 9-8-3-8-9V6Z',path:'M5 21c0-6 14-4 14-10S9 8 9 3M6 6l3-3 3 3'}
// The menu is a list of symbols. Each opens a page of its own, page70 holds the way there, from70 the place outside that led here.
const tile64=(id,ink,signs,name,state,cls='')=>'<button class="tile64 '+cls+'" data-open="'+id+'" style="--ink:'+ink+'">'+signs+'<b>'+name+'</b><small>'+state+'</small></button>'
// What one more element would make of the Wanderer.
const turns18=el=>{const now=g.hue,next=Rune.hueOf([...g.unlocked,el]);return !next?'':next===now?'stays '+Rune.hueNames[next].toLowerCase():'turns '+Rune.hueNames[next].toLowerCase()}
const hybridOf=el=>g.types.find(t=>t.hybrid===el&&!t.triple)
function openWood(id,from){page70=id?[id]:[];from70=from||null;top70=0;navigate('research');$('sheet').scrollTop=0}
// One step back. false: nothing left to go back to, the menu may close.
function backWood(){
 if(deck.panel!=='research'||!page70.length)return false
 page70.pop()
 if(!page70.length&&from70){const t=from70.preview;from70=null;if(!t)return false;selected=buy=null;g.preview=t;showPanel('detail');update();return true}
 update();$('sheet').scrollTop=page70.length?0:top70;return true
}
// Where in the wood menu a locked tower is opened up.
function woodFor(t){
 if(!g.lockReason(t)||!/^(Needs|School)/.test(g.lockReason(t)))return ''
 if(t.triple||t.ultimate)return t.id
 const school=[t.element,t.hybrid].find(el=>el&&!g.unlocked.includes(el));if(school)return 'school:'+school
 const hall=t.chain.find(el=>!g.halls.includes(el));return hall?'hall:'+hall:''
}
const woodLeft=()=>{const won=Math.floor((g.wave-(g.active?1:0))/5),left=Math.max(0,Rune.lastWave(g)/5-1-won);return {next:g.endless||left?5*won+5:0,left}}
// A tower with picture, role and text. pick makes it a choice.
const tower70=(t,pick)=>'<div class="tower70'+(pick===undefined?'"':' pick70" role="button" tabindex="0" data-pick="'+t.id+'" aria-pressed="'+pick+'"')+'><span class="peek50">'+towerArt(t)+'</span><div><b>'+t.name+'</b><small>'+roleName[Rune.roleOf(t)]+(hitsText(t)?' · '+hitsText(t):'')+' · '+t.cost+' G</small><p>'+tint(t.text,t,'wood')+'</p></div></div>'
const step70=(done,text,id)=>done?'<li class="yes">✓ '+text+'</li>':id?'<li><button data-open="'+id+'">'+text+'<span>›</span></button></li>':'<li>'+text+'</li>'
function council50(){
 const list=g.wishList(),a=g.gov[1],{next,left}=woodLeft(),room=4-g.unlocked.length,known=g.unlocked
 const wish=id=>list.find(w=>w.id===id),roams=Rune.wanders(g.gov),pair=(x,y)=>g.types.find(t=>t.hybrid&&!t.triple&&t.chain.includes(x)&&t.chain.includes(y)),short=el=>Rune.halls[el]
 const lacks=t=>t.chain.filter(el=>!known.includes(el)).length,tris=g.types.filter(t=>t.triple&&near62(t)).sort((x,y)=>lacks(x)-lacks(y))
 const signOf=w=>sign64(wishIcon[w.kind]||schoolIcon[w.el])
 const buy70=(w,label,wait='')=>{const why=g.wishError(w.id);return '<div class="buy70">'+(w.got?'<em>✓ Yours</em>':why.startsWith('Needs the ')?'<button data-open="hall:'+a+'">First raise the '+short(a)+' ›</button>':'<button data-wish="'+w.id+'" '+(why||wait?'disabled':'')+'>'+(/wood$/.test(why)?why+(next?' · next after wave '+next:''):why||wait||label+' · '+g.woodCost(w.id)+' wood')+'</button>')+'</div>'}
 const head=(ink,sign,kind,text='')=>'<header class="head70" style="--ink:'+ink+'">'+sign+'<div><small>'+kind+'</small>'+text+'</div></header>'
 function page(id){
  if(id==='echo'){
   const e=Rune.echo7,why=g.echoError()
   return ['Great Echo',head(elements[a].color,sign64(echoIcon),'Built with gold','Every hit of your towers strikes a second time, '+(roams?'in the element of the tower and at full damage.':'in '+a+(a==='Jade'?'.':' and at full damage.')))+'<p>'+e.text[a][0].toUpperCase()+e.text[a].slice(1)+'.</p>'
    +'<div class="buy70">'+(g.echo?'<em>✓ Yours</em>':'<button data-echo '+(why?'disabled':'')+'>'+(why||'Build it · '+e.cost+' G')+'</button>')+'</div>']
  }
  const w=wish(id),t=!w&&g.blueprint(id)
  if(t?.triple){
   const halls=t.chain.filter(el=>g.halls.includes(el)),ready=!g.lockReason(t)
   return [t.name,tower70(t)+'<h3>What it takes</h3><ul class="steps70">'
    +t.chain.map(el=>step70(known.includes(el),known.includes(el)?el+' school':wish('school:'+el)?'Learn '+el:el+' school, out of reach in this run',wish('school:'+el)&&'school:'+el)).join('')
    +(halls.length>1?step70(true,'Two halls: '+halls.map(short).join(' and ')):'<li>Two of their halls, '+halls.length+' of 2 raised</li>'+t.chain.map(el=>g.halls.includes(el)?step70(true,short(el)):known.includes(el)?step70(false,'Raise the '+short(el),'hall:'+el):'').join(''))
    +'</ul><p>'+(ready?'Ready. You find it in the shop under Triples.':'The triple itself costs no wood. One of each per run.')+'</p>']
  }
  if(!w)return null
  const ink=elements[w.el].color,own=g.types.filter(t=>t.element===w.el&&!t.hybrid&&!t.ultimate)
  if(w.kind==='school'){
   const h=hybridOf(w.el),s=Rune.strikes[w.el],others=known.filter(el=>el!==w.el),next=w.got?g.hueText():g.hueText([...known,w.el])
   return [w.el,head(ink,signOf(w),'School',Rune.traits[w.el])+(roams&&others.length?'<h3>'+(w.got?'Your rule':'You '+(turns18(w.el).startsWith('stays')?'stay ':'become ')+Rune.hueNames[Rune.hueOf([...known,w.el])].toLowerCase())+'</h3><p>'+next+'</p>':'')+'<h3>Towers you can build at once</h3>'+own.filter(t=>!t.hall).map(t=>tower70(t)).join('')
    +(roams?(others.length?'<h3>Hybrids</h3><p>Each needs the halls of both elements.</p>'+others.map(el=>tower70(pair(el,w.el))).join(''):'<h3>Your rule</h3><p>The second element decides it.</p><p>'+Rune.schoolRules.Wander+'</p>'):'<h3>Hybrid with '+a+'</h3><p>Needs the '+short(a)+' and the '+short(w.el)+' as well.</p>'+tower70(h))
    +'<details class="more69"'+(more69?' open':'')+'><summary>'+w.el+' rules and strike</summary><p>'+Rune.schoolRules[w.el]+'</p><p><b>'+s.name+'.</b> '+s.desc+' '+s.cost+' mana.</p></details>'+buy70(w,'Learn '+w.el)]
  }
  if(w.kind==='hall'){
   if(w.got)return [w.name,head(ink,signOf(w),w.el+' hall','Your two towers. The '+w.el+' strike deals 40% more.')+g.types.filter(t=>g.picks[w.el]?.includes(t.id)).map(t=>tower70(t)).join('')+buy70(w)]
   const mine=draft[w.el]||[],n=mine.length
   return [w.name,head(ink,signOf(w),w.el+' hall','<b>Choose 2 of 4 towers.</b> The other two are gone for this run.')+g.hallOffer(w.el).map(t=>tower70(t,mine.includes(t.id))).join('')
    +'<p>The '+w.el+' strike deals 40% more. '+(roams?(known.length>1?'It opens hybrids with the halls of '+known.filter(el=>el!==w.el).join(', ')+'.':'Two halls open a hybrid.'):w.el===a?'Every hybrid and the ultimate need this hall.':'With the '+short(a)+' it opens the hybrid '+hybridOf(w.el).name+'.')+'</p>'+buy70(w,'Take both',n<2?'Choose '+(2-n)+(n?' more tower':' towers'):'')]
  }
  if(w.kind==='ultimate')return [w.name,tower70(g.blueprint('ultimate'))+'<p>One only. The wood opens it, the gold builds it.</p>'+buy70(w,'Open it')]
  if(w.kind==='champion')return [w.name,head(ink,signOf(w),'Champion','A companion that hunts whoever is closest to the castle, in every wave. Grows with the waves.'+({Frost:' It slows.',Light:' It marks.',Venom:' It poisons.',Stone:' It stuns.'}[w.el]||''))+buy70(w,'Call it')]
  return [w.name,head(ink,signOf(w),'Terrain','Both lanes get two tiles longer for the rest of the run.')+buy70(w,'Take it')]
 }
 const tile=w=>{const why=w.got?'':g.wishError(w.id),n=g.woodCost(w.id);return tile64(w.id,elements[w.el].color,signOf(w),w.name,w.got?'✓ Yours':why.startsWith('Needs the ')?'Needs '+short(a):w.kind==='hall'?w.el+' · '+n+' wood':roams&&w.kind==='school'&&turns18(w.el)?'<span class="'+Rune.hueOf([...known,w.el])+'18">'+turns18(w.el)+'</span><br>'+n+' wood':n+' wood',w.got?'got64':why?'':'can70')}
 const row=(l,more='')=>'<div class="tiles64">'+l.map(tile).join('')+more+'</div>',title=(h,p)=>'<div class="tri53head"><h3>'+h+'</h3><p>'+p+'</p></div>'
 let now=page70.length?page(page70.at(-1)):null;if(page70.length&&!now)page70=[]
 const html=now?'<div class="page70">'+now[1]+'</div>':'<div class="purse50"><b>'+g.wood+'</b><div><strong>'+(g.wood?'wood to spend':'No wood right now')+'</strong><span>'+(next?'Next after wave '+next+(g.endless?'.':', '+left+' more in this run.'):'No more wood in this run.')+'</span></div></div>'
  +(g.hue?'<p class="rule18">'+g.hueText()+'</p>':'')
  +(known.length?title('Halls','Two stronger towers of a school you know. Two halls open a hybrid.')+row(list.filter(w=>w.kind==='hall')):'')
  +title('Schools',room>0?'New towers. You can learn '+room+' more.':'You know all four.')+row(list.filter(w=>w.kind==='school'))
  +title('Once per run','')+row(list.filter(w=>w.kind!=='school'&&w.kind!=='hall'),tile64('echo',elements[a].color,sign64(echoIcon),'Great Echo',g.echo?'✓ Yours':Rune.echo7.cost+' G',g.echo?'got64':g.echoError()?'':'can70'))
  +(tris.length?'<button class="fold64" data-triples aria-expanded="'+triples64+'"><b>Triples</b><span>'+tris.length+' within reach</span></button>':'')
  +(triples64&&tris.length?'<div class="tiles64">'+tris.map(t=>tile64(t.id,'#ffd86a','<span class="chain64">'+t.chain.map(el=>'<i class="'+(known.includes(el)?'':'off64')+'" style="color:'+elements[el].color+'">'+sign64(schoolIcon[el])+'</i>').join('')+'</span>',t.name,t.chain.join(' · '))).join('')+'</div>':'')
 $('sectionName').textContent=now?now[0]:'Wood';$('back70').hidden=!now;$('fold').setAttribute('aria-label',now?'Back':'Close panel')
 if($('wishes').dataset.key===html)return
 $('wishes').dataset.key=html;$('wishes').innerHTML=html
 const fold=$('wishes').querySelector('.more69');if(fold)fold.ontoggle=()=>{more69=fold.open}
}
$('wishes').onclick=e=>{const o=e.target.closest('[data-open]')
 if(e.target.closest('[data-triples]')){triples64=!triples64;update();return}
 if(o){if(!page70.length)top70=$('sheet').scrollTop;page70.push(o.dataset.open);update();$('sheet').scrollTop=0;return}
 const p=e.target.closest('[data-pick]')
 if(p){const el=g.blueprint(p.dataset.pick).element,id=p.dataset.pick,d=draft[el]||[];draft[el]=d.includes(id)?d.filter(x=>x!==id):[...d,id].slice(-2);update();return}
 const echo=e.target.closest('[data-echo]');if(echo){if(!echo.disabled&&g.buyEcho()){note('The Great Echo is yours.');checkpoint();update()}return}
 const b=e.target.closest('[data-wish]');if(!b||b.disabled)return
 const id=b.dataset.wish,w=g.wishList().find(w=>w.id===id)
 if(!g.wish(id,w.kind==='hall'?draft[w.el]:undefined))return
 if(w.kind==='path'||w.kind==='school'&&Rune.wanders(g.gov))paintRoutes();if(w.kind!=='path'&&w.kind!=='champion')guildRoot=w.kind==='ultimate'?Rune.wanders(g.gov)?g.unlocked[0]:g.gov[1]:w.el
 note(w.name+' is yours.');checkpoint();if(!backWood()){showPanel('shop');deck.close()}update()}
$('wishes').onkeydown=e=>{const p=e.target.closest('[data-pick]');if(p&&e.target===p&&(e.key==='Enter'||e.key===' ')){e.preventDefault();p.click()}}

let scarsSeen=0,scarRun=null,rivalNews=''
function update(){
 if(!g)return
 findLegends()
 if(g!==scarRun)rivalNews=g.rival.news||''
 else if((g.rival.news||'')!==rivalNews){rivalNews=g.rival.news;note(rivalNews)}
 if(g!==scarRun||g.scars.length!==scarsSeen){
  const s=g===scarRun&&g.scars.length>scarsSeen&&g.scars.at(-1);scarRun=g;scarsSeen=g.scars.length;paintRoutes()
  if(s)note(Rune.bosses[s.no]+' defeated. '+Rune.scarKinds[s.no].name+': '+g.scarText(s))
 }
 syncControls();render()
 for(const k of ['gold','wood','lives'])$(k).textContent=g[k]
 $('wave').textContent=(g.training?g.wave+(g.active?0:1):g.wave)+(g.endless?' / ∞':' / '+Rune.lastWave(g))
 $('next').disabled=g.active||g.done||g.waiting
 $('next').textContent=g.active?'Wave '+g.wave+' in progress':g.done?'Game over':(g.training?'Play trial · Wave ':'Start wave ')+(g.wave+1)
 if(typeof depth44!=='undefined')depth44.next()
 if(buy&&g.purchaseError(buy)){buy=null;showPanel('shop');deck.close()}
 const wants=g.wood>0&&g.wishList().some(w=>!g.wishError(w.id));$('researchTab').classList.toggle('available',wants);$('researchTab').textContent=wants?'Wood · '+g.wood:'Wood'
 syncShop();$('buildbar').classList.toggle('building',!!buy);$('board').classList.toggle('placing',!!buy);$('undoBuild').classList.toggle('hidden',!undoReady());$('cancelBuild').classList.toggle('hidden',!buy)
 if(deck.panel==='research')council50()
 $('detail').classList.toggle('selectedDetail',!!selected);detail();deck.sync()
 for(let y=0;y<Rune.rows;y++)for(let x=0;x<Rune.cols;x++){const c=tiles[y*Rune.cols+x],t=g.towers.find(t=>t.x===x&&t.y===y);if(g.pathSet.has(x+','+y))continue
  c.classList.toggle('occupied',!!t);c.classList.toggle('sel',!!t&&t===selected);const stamp=t?t.id+t.level+(t.title6||''):'';if(c.dataset.stamp===stamp)continue
  c.dataset.stamp=stamp;c.innerHTML=t?'<span class="tower" style="border-color:'+t.color+'">'+towerArt(t)+'<span class="lvl">'+roman[t.level-1]+'</span>'+(t.title6?'<span class="crown61" style="color:'+Rune.titles[t.title6].color+'">★</span>':'')+'</span>':''}
}
$('next').onclick=()=>{if(g?.active){if(g.rush()){note('Wave '+g.wave+' called early.');update()}return}if(g?.training&&!g.active)livePlan=Rune.copyPlan(g);if(g?.start()){deck.close();note('Wave '+g.wave+' started.');paused=false;update()}}
$('pause').onclick=()=>{if(g){paused=!paused;council()}}
$('speed').onclick=()=>{speed=({1:2,2:3,3:5})[speed]||1;$('speed').textContent=speed+'×'}
$('speed').dataset.tip='Speed\nSwitches between 1×, 2×, 3× and 5×.'
$('pause').dataset.tip='Pause\nYou can build and upgrade while paused.'
$('rehearse').dataset.tip='Test run\nPlays the next wave with your current towers, without strikes or your spell. Costs nothing.'
const px=x=>((x+.5)/Rune.cols*100).toFixed(3)+'%',py=y=>((y+.5)/Rune.rows*100).toFixed(3)+'%';
const crests=[
 ['#976c49','M6 22L2 12 9 5 15 8 22 5 30 12 26 22 22 20 21 28 11 28 10 20Z','M12 16L16 11 20 16 16 22Z'],
 ['#934271','M16 5L22 11 29 6 25 14 31 16 24 19 29 28 20 23 16 29 12 23 3 28 8 19 1 16 7 14 3 6 10 11Z','M10 13L15 15 13 18 10 17ZM22 13L17 15 19 18 22 17Z'],
 ['#399edc','M4 8L10 15 11 4 15 11 17 2 21 13 27 5 25 22 16 30 7 22Z','M9 18H23L16 25Z'],
 ['#6c488f','M4 26L7 12Q16 -5 25 12L29 26 20 24 16 30 12 24Z','M9 15L15 17 13 20ZM23 15L17 17 19 20Z'],
 ['#4f72af','M15 28L2 10 12 14 6 4 16 10 26 4 20 14 30 10Z','M17 5L10 18H15L12 28 23 12H18Z'],
 ['#ae4235','M3 13L10 4 29 17 23 26 17 21 9 31 5 27 13 17Z','M7 11L11 7 14 10 10 14ZM20 18L23 14 27 17 23 21Z'],
 ['#3f829b','M3 7L9 12 13 5 15 25 8 28 3 20ZM17 25L19 5 23 12 29 7 29 20 24 28Z','M6 15L12 18 8 21ZM26 15L20 18 24 21Z'],
 ['#8c4ad5','M16 1L20 9 29 7 25 16 30 24 21 23 16 31 11 23 2 24 7 16 3 7 12 9Z','M6 16Q16 5 26 16Q16 27 6 16ZM14 16L16 20 18 16 16 12Z']
]
function crest(i){
 const [c,p,q]=crests[i]
 return '<svg class="bossSeal" role="img" aria-label="'+Rune.bosses[i+1]+'" viewBox="0 0 32 32"><path fill="'+c+'" stroke="#ffe0a2" stroke-width="1" d="'+p+'"/><path fill-rule="evenodd" fill="#fff9bf" d="'+q+'"/></svg>'
}
const bossArt=crests.map((_,i)=>crest(i))
const icons={normal:10,armor:11,air:12,shadow:13,boss:14};
function render(){if(!g)return;if(typeof sound!=='undefined')sound.fire(g.shots[g.shots.length-1]);if(typeof show3D==='function'&&show3D())return;let html='';if(selected&&selected.range>0)html+='<div class="range" style="left:'+px(selected.x)+';top:'+py(selected.y)+';width:'+(g.rangeOf(selected)*2/Rune.cols*100)+'%;height:'+(g.rangeOf(selected)*2/Rune.rows*100)+'%"></div>';for(const f of g.fires)html+='<div class="flame '+(f.wall?'rockWall':'')+'" style="left:'+px(f.x)+';top:'+py(f.y)+'"></div>';for(const a of g.allies)html+='<span class="spirit" style="left:'+px(a.x)+';top:'+py(a.y)+'">'+'✦'+'</span>'
for(const b of g.blocks||[])html+='<span class="spirit" style="left:'+px(b.x)+';top:'+py(b.y)+'">'+(b.guard?'♟':'▣')+'</span>'
for(const q of g.effects||[])html+='<span class="spirit" style="left:'+px(q.x)+';top:'+py(q.y)+'">'+({cloud:'☁',boulder:'●',hole:'◉',twister:'@',lava:'▲'})[q.kind]+'</span>'
for(const b of g.bombs)html+='<span class="bomb20" style="left:'+px(b.x)+';top:'+py(b.y)+'"></span>'
for(const e of g.enemies){html+='<div class="enemy '+(e.champion?'captain20 ':'')+(e.kind==='boss'?'boss ':'')+(e.morph?'morphed':e.stun?'stunned':e.slow?'chilled':e.poisonTime>0?'toxic':'')+'" style="left:'+px(e.x)+';top:'+py(e.y)+';background:'+(e.slow?'#397ca2':e.poisonTime>0?'#557b35':'')+'"><div class="bar"><i style="width:'+Math.max(0,e.hp/e.max*100)+'%"></i></div>'+(e.ship?'<span class="ship65">⛵</span>':e.kind==='boss'?bossArt[Rune.bossNo(g,e)-1]:art(icons[e.kind],'portraits'))+(e.role?'<small class="ability">'+e.role.slice(0,2)+'</small>':'')+'</div>';}for(const s of g.shots){const p=Math.min(1,s.age/.12);
if(p===1)html+='<span class="impact" style="left:'+px(s.tx)+';top:'+py(s.ty)+';color:'+s.color+';width:'+(s.kind==='splash'?13:5)+'%"></span>';html+='<div class="shot" style="left:'+px(s.x+(s.tx-s.x)*p)+';top:'+py(s.y+(s.ty-s.y)*p)+';background:'+s.color+';color:'+s.color+'"></div>';}layer.dataset.effects=g.shots.length?'yes':'no';if(layer._html!==html){layer.innerHTML=html;layer._html=html;}}
function loop(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;if(typeof animateWorld==='function')animateWorld(now);if(g&&!g.done&&!paused&&(g.active||g.shots.length)){const old=!!g.enemies.length+','+g.gold+','+g.wood+','+g.lives+','+g.wave+','+g.kills+','+g.active;const aimed=typeof depth44!=='undefined'&&depth44.aiming;for(let i=0;i<(aimed?1:speed);i++)g.tick(dt*(aimed?.12:.40));if(g.training&&!g.active&&livePlan){finishTraining();requestAnimationFrame(loop);return}if(g.message){if(typeof checkpoint==='function')checkpoint();note(g.message+' '+leakText());g.message='';}const curr=!!g.enemies.length+','+g.gold+','+g.wood+','+g.lives+','+g.wave+','+g.kills+','+g.active;if(old!==curr)update();if(g.done){finishGame();$('result').textContent=g.result==='won'?'Victory!':'The bastion has fallen';$('resultText').textContent='Wave '+g.wave+(g.endless?' · ':' / '+Rune.lastWave(g)+' · ')+g.kills+' enemies defeated';const best=g.towers.filter(t=>t.dealt).sort((a,b)=>b.dealt-a.dealt)[0];$('after').textContent=[g.pactsWon||g.rushes?(g.pactsWon||0)+' wagers won · '+(g.rushes||0)+' early calls':'',best?'Top direct damage · '+best.name+' ('+Math.round(best.dealt)+')':'',leakText(),g.message].filter(Boolean).join(' — ');$('finish').classList.remove('hidden');}}if(g&&!paused&&(g.active||g.shots.length||layer.dataset.effects==='yes'))render();requestAnimationFrame(loop);}requestAnimationFrame(loop);
