// 4.4: aimed strikes, wagers, early calls and wave announcements.
const depth44=(()=>{
 const q=(s,r=document)=>r.querySelector(s),dock=$('dock43'),keys=['Q','W','E','T']
 const make=(tag,id,parent,html='')=>{const e=document.createElement(tag);e.id=id;e.innerHTML=html;parent.append(e);return e}
 const svg=d=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
 const star61='M12 3l2.6 6 6.4.5-5 4.2 1.6 6.3L12 16.6 6.4 20 8 13.7l-5-4.2 6.4-.5Z'
 const themeIcon={
  riders:'M4 18c2-8 6-11 12-10l4 3-3 2 1 6M8 18l1-5M4 6h5M3 10h4',hunters:'M12 3v18M5 8l14 8M19 8 5 16M12 12m-8 0a8 8 0 1 0 16 0 8 8 0 1 0-16 0',
  raid:'M4 4l12 12M20 4 8 16M4 20l4-4M20 20l-4-4',swarm:'M6 8v0M12 6v0M18 8v0M8 13v0M15 13v0M5 18v0M11 19v0M18 18v0',iron:'M12 3l8 3v6q0 6-8 9-8-3-8-9V6Z',
  sky:'M2 9q5-3 10 5 5-8 10-5-5 1-6 7l-4 3-4-3q-1-6-6-7Z',night:'M19 15A8 8 0 1 1 10 4a7 7 0 0 0 9 11Z',pincer:'M3 5h6l4 7-4 7H3M21 12h-8',blitz:'M4 6l6 6-6 6M12 6l6 6-6 6',
  drums:'M4 9a8 3 0 1 0 16 0 8 3 0 1 0-16 0v7c0 4 16 4 16 0V9M8 5 5 2M16 5l3-3',trolls:'M12 21C-6 10 6-1 12 7c7-8 18 3 0 14ZM12 10v6M9 13h6',caravan:'M9 7 7 3h10l-2 4M9 7c-9 9-6 14 3 14s12-5 3-14ZM12 11v6M10 13h4',
  waves:'M3 7q3-3 6 0t6 0 6 0M3 13q3-3 6 0t6 0 6 0M3 19q3-3 6 0t6 0 6 0',boss:'M3 7l5 4 4-8 4 8 5-4-2 11H5Z'
 }
 /* ---------- strikes ---------- */
 const bar=make('div','spells44',dock);bar.setAttribute('aria-label','Strikes')
 const strip=$('strip'),aimBar=make('div','aim44',strip,'<span></span><button>Cancel</button>')
 let aiming='',shown=''
 function aim(el){
  if(el&&(!g||g.strikeError(el)))el=''
  aiming=el===aiming?'':el
  if(aiming){buy=null;selected=null;g.preview=null;deck.close();const s=Rune.strikes[aiming];q('span',aimBar).innerHTML='<b>'+s.name+'</b> · '+s.desc}
  $('game').classList.toggle('aiming44',!!aiming);cameraDirty=true
  if(aiming)update();sync()
 }
 function fire(x,y){
  const el=aiming;if(!el||x<-1||x>Rune.cols||y<-1||y>Rune.rows)return aim('')
  aiming=''
  if(g.castAt(el,x,y)){try{sound.fire({kind:elements[el].kind})}catch{}}
  $('game').classList.remove('aiming44');cameraDirty=true;update()
 }
 bar.onclick=e=>{const b=e.target.closest('[data-strike]');if(!b)return
  const why=g.strikeError(b.dataset.strike);if(why&&!aiming){note(Rune.strikes[b.dataset.strike].name+' · '+why+' · '+Rune.strikes[b.dataset.strike].desc);return}
  aim(b.dataset.strike)}
 q('button',aimBar).onclick=()=>aim('')
 function build(){
  const list=[...new Set(g.unlocked)],key=list.map(el=>el+g.strikeCost(el)).join()+g.halls.join()+g.way+g.deeds.join()
  if(shown===key)return
  shown=key
  bar.innerHTML=list.map((el,i)=>{const s=Rune.strikes[el],twice=g.halls.includes(el),cost=g.strikeCost(el),wait=g.perks.some(p=>p.rules?.free===el)?'no waiting time':'ready again after '+s.wait+' s'
   return '<button data-strike="'+el+'" style="--ink:'+elements[el].color+'" aria-label="'+s.name+', '+cost+' mana, '+wait+'. '+s.desc+'">'+svg(schoolIcon[el])+'<b>'+cost+'</b><kbd>'+keys[i]+'</kbd><i></i><span><strong>'+s.name+(twice?' +40%':'')+'</strong>'+s.desc+'<em>'+cost+' mana, '+wait+'</em></span></button>'}).join('')
  hud43.measure()
 }
 /* ---------- wagers ---------- */
 const chip=make('button','wager44',dock),box=make('div','pacts44',deck.panes.wave)
 $('scouts').before(box)
 const mana=make('em','mana44',q('.ring43'))
 chip.dataset.tip='Wager\nMake the next wave harder and win a prize if no enemy gets through.'
 chip.onclick=()=>$('peek').click()
 box.onclick=e=>{const b=e.target.closest('[data-pact]');if(!b||!g)return
  const id=b.dataset.pact;g.takePact(g.next===id?'':id);sync()}
 const set=(n,v)=>{if(n.innerHTML!==v&&n._v!==v){n._v=v;n.innerHTML=v}}
 function wager(){
  const offer=g.pactOffer(),vow=g.vow,live=vow||g.active&&g.pact,p=vow?Rune.vows[vow.id]:live?Rune.pacts[g.pact]:null
  chip.hidden=!offer.length&&!live
  if(live){const lost=g.active&&Object.keys(g.leaks||{}).length,left=vow?.left;set(chip,'<small>'+(lost?'Wager lost':vow?'Nothing may pass · '+left+(left>1?' waves':' wave'):'Nothing may pass')+'</small><b>'+p[0]+'</b>');chip.className=lost?'lost44':'live44'}
  else if(offer.length){const c=offer.find(o=>o.id===g.next);set(chip,c?'<small>'+c.name+'</small><b>'+c.prize+'</b>':'<small>Optional</small><b>Take a wager</b>');chip.className=c?'live44':''}
  chip.disabled=!!live
  set(box,offer.length?'<h3>Wager on wave '+(g.wave+1)+'</h3><p>Make the wave harder. You win the prize only if no enemy gets through.</p><div>'+offer.map(o=>'<button data-pact="'+o.id+'" aria-pressed="'+(g.next===o.id)+'"><strong>'+o.name+'</strong><span>'+o.risk+'</span><b>'+o.prize+'</b></button>').join('')+'</div>':'')
 }
 // Which researched or standing towers answer a theme.
 function answers(th){
  if(!th.good.length)return ''
  return '<em class="good44">'+th.good.map(el=>{const n=g.towers.filter(t=>t.tags.includes(el)).length;return '<i class="'+(n?'have44':'')+'">'+el+(n?' × '+n:'')+'</i>'}).join('')+'</em>'
 }
 /* ---------- start button ---------- */
 function next(){
  if(!g)return
  const b=$('next'),rush=g.canRush(),about=rush?'Call the next wave early\nPays gold for every enemy still on the road. Both waves run at once.':g.active?'':'Start the wave\nSpace bar works as well.';if((b.dataset.tip||'')!==about)b.dataset.tip=about
  b.classList.toggle('rush44',rush)
  if(g.active&&!g.done){b.disabled=!rush;const text=rush?'Call wave '+(g.wave+1)+' · +'+g.rushBonus()+' G':'Wave '+g.wave+' in progress';if(b.textContent!==text)b.textContent=text}
 }
 /* ---------- announcement and damage flash ---------- */
 const banner=make('div','banner44',$('game')),hurt=make('div','hurt44',$('game'));banner.setAttribute('role','status')
 let wave=-1,lives=0,game=null,hide=0
 let rivalIn=false,named=0,titleAt=0
 const show=ms=>{banner.classList.remove('on44');void banner.offsetWidth;banner.classList.add('on44');clearTimeout(hide);hide=setTimeout(()=>banner.classList.remove('on44'),matchMedia('(max-width:760px) and (orientation:portrait)').matches?ms:3600)}
 function announce(){
  if(game!==g){game=g;named=Object.keys(g.titles).length;wave=g.active?g.wave:-1;lives=g.lives;aiming='';shown='';$('game').classList.remove('aiming44')}
  if(g.active&&wave!==g.wave){
   wave=g.wave;const th=Rune.themeFor(g,wave),boss=Rune.bossWave(g,wave)
   banner.innerHTML=svg(themeIcon[th.icon||th.id])+'<div><strong>'+(boss?Rune.bossName(g,wave):Rune.rivalText(g,wave)?'Your rival: '+Rune.rivalName(g):th.name)+'</strong><span>'+(boss?bossSkill(g,wave):Rune.rivalText(g,wave)||th.tip)+'</span></div>'
   banner.classList.toggle('rival72',!boss&&!!Rune.rivalText(g,wave));rivalIn=false
   show(boss||!Rune.rivalText(g,wave)?1500:3000)
  }
  // He enters in the middle of the wave, so he is announced once more.
  const foe=g.enemies.find(e=>e.rival);if(foe&&!rivalIn){rivalIn=true;banner.innerHTML=svg(themeIcon.boss)+'<div><strong>'+Rune.rivalName(g)+' is here</strong><span>'+(foe.scars.length?'35% less damage from '+foe.scars.join(', '):g.wave===Rune.rivalWaves.at(-1)?'This time he fights to the death':'Below 35% health he flees and drops gold')+'</span></div>';banner.classList.add('rival72');show(2500)}
  // A tower has earned a title.
  const won=Object.keys(g.titles);if(won.length>named&&performance.now()>titleAt){titleAt=performance.now()+2500;const id=won[named++],q=Rune.titles[id];banner.innerHTML=svg(star61)+'<div><strong>'+g.titles[id].tower+': '+q.name+'</strong><span>'+q.text+'</span></div>';banner.classList.add('rival72');show(2500)}
  if(g.lives<lives){hurt.classList.remove('on44');void hurt.offsetWidth;hurt.classList.add('on44')}
  lives=g.lives
 }
 function sync(){
  if(!g)return
  build();wager();next();set(mana,String(Math.floor(g.mana)))
  for(const b of bar.children){
   const el=b.dataset.strike,s=Rune.strikes[el],why=g.strikeError(el),left=g.waits?.[el]||0
   const price=g.active&&g.blessing>0?'Free':String(g.strikeCost(b.dataset.strike));if(b.children[1].textContent!==price){b.children[1].textContent=price;b.classList.toggle('free55',price==='Free')}
   b.classList.toggle('off44',!!why);b.classList.toggle('aim44',aiming===el);b.setAttribute('aria-pressed',String(aiming===el))
   b.style.setProperty('--wait',left>0?left/s.wait*100+'%':'0%')
   const t=left>0?String(Math.ceil(left)):'';if(b.children[3].textContent!==t)b.children[3].textContent=t
  }
  if(aiming&&(!g.active||g.strikeError(aiming)))aim('')
 }
 let beat=0
 requestAnimationFrame(function tick(now){requestAnimationFrame(tick);if(!g||now-beat<100)return;beat=now;announce();sync()})
 addEventListener('keydown',e=>{
  if(!g||g.done||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target?.closest?.('input,textarea,select'))return
  if(e.key==='Escape'&&aiming)return aim('')
  const i=keys.indexOf(e.key.toUpperCase());if(i>=0)bar.children[i]?.click()
 })
 return {fire,next,answers,sync,get aiming(){return aiming}}
})()
