// The same controls move between the compact drawer and the wide side panel.
const deck=(()=>{
 const q=s=>document.querySelector(s), game=$('game'),side=q('.sidebar'),field=q('.field'),hud=q('.hud'),tabs=q('.tabs')
 const make=(tag,id,parent,html='')=>{const el=document.createElement(tag);el.id=id;el.innerHTML=html;parent.append(el);return el}
 const icons={
 shop:'M4 20h16M6 20l1-11h10l1 11M5 9V4h3v2h3V4h2v2h3V4h3v5ZM11 20v-4h2v4',
 research:'M3 15l11-11c4 0 7 3 7 7L10 22M3 15a4 4 0 1 0 7 7M3 15a4 4 0 0 1 7 7M12 9l4 4',
 governor:'M3 6l5 5 4-8 4 8 5-5-2 11H5ZM6 21h12',
 overview:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 settings:'M3 6h5m4 0h9M3 12h10m4 0h4M3 18h3m4 0h11M8 4h4v4H8ZM13 10h4v4h-4ZM6 16h4v4H6Z',
 close:'M6 6l12 12M6 18L18 6',wave:'M4 21V4q4-3 8 0t8 0v10q-4 3-8 0t-8 0'}
 const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
 make('div','drawerTitle',side,'<button id="back70" hidden aria-label="Back"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><strong id="sectionName"></strong><button id="fold" aria-label="Close panel">'+svg('close')+'</button>')
 const scroll=make('div','sheet',side),panes={}
 const labels={shop:'Build',research:'Wood',governor:'Governor',overview:'Overview',settings:'Settings',detail:'Tower upgrades',wave:'Coming waves',enemy:'Enemy',loot:'Your reward'}
 const pickName=()=>g.offer.length?'Choose relic':'Choose way'
 for(const k in labels)panes[k]=make('section','pane-'+k,scroll)
 const expand=make('button','expand18',$('drawerTitle'),'Expand')
 $('fold').before(expand)
 expand.onclick=()=>{autoSize=false;const full=game.classList.toggle('expanded18');expand.textContent=full?'Shrink':'Expand';cameraDirty=true}
 const settings=make('button','prefs',hud,svg('settings'))
 settings.setAttribute('aria-label','Settings, save and restart')
 const wave=$('wave').parentElement
 wave.tabIndex=0;wave.setAttribute('role','button');wave.setAttribute('aria-label','Wave preview')
 wave.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();wave.click()}}
 const stage=make('div','arena',field)
 const symbols=[
  '<ellipse cx="12" cy="7" rx="8" ry="3"/><path d="M4 7v10c0 4 16 4 16 0V7M4 12c0 4 16 4 16 0"/>',
  '<path d="M4 12 14 3c4-1 8 3 7 7l-10 10M8 9l2 1m5 1 4-4"/><ellipse cx="8" cy="16" rx="5" ry="5"/><circle cx="8" cy="16" r="1"/>',
  '<path d="M12 21C-6 10 6-1 12 7c7-8 18 3 0 14Z"/>',
  '<path d="'+icons.wave+'"/>',
  '<path d="m3 3 4 1 12 13-2 2L4 7Zm11 16 5-5m-2 3 4 4M4 20l5-5m-4-1 5 5M14 9l5-5 2-1-1 4-4 4"/>'
 ]
 ;[...hud.querySelectorAll('.stat')].forEach((stat,i)=>{
  stat.querySelector('span').insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+symbols[i]+'</svg>')
 })
 stage.append($('world'),$('board'))
 const strip=make('div','strip',field)
 strip.append($('buildbar'),$('notice'))
 const quick=make('div','quick',field,'<button id="peek">'+svg('wave')+'<span></span></button>')
 quick.append($('invoke'))
 const bar=q('.actions')
 field.append(q('.fieldMessages'),stage,$('waveBar'),strip,quick,bar)
 const header=q('header')
 const more=make('details','rules18',q('.region'),'<summary>Rules and challenges</summary>')
 const rules=q('.rules')
 rules.before(more);more.append(rules)
 const equipment=make('div','equipment',panes.settings)
 panes.settings.append(q('.viewTools'))
 const saveInfo=make('p','saved18',panes.settings)
 saveInfo.setAttribute('role','status')
 $('save').addEventListener('click',()=>{saveInfo.textContent=$('notice').textContent})
 const audio=$('audio')
 const restart=$('restart')
 const stats=$('stats').closest('details'),codex=$('codex').closest('details')
 panes.shop.append($('catalog'),$('shop'))
 panes.research.append($('research'))
 panes.detail.append($('detail'))
 panes.overview.append($('lab'),$('spell'),q('.rehearsal'),stats,codex)
 panes.wave.append(q('.fore'),$('scouts'),$('threat'));make('p','formation20',panes.wave)
 panes.loot.append($('loot'))
 tabs.append(make('button','overviewTab',tabs))
 const buttons={research:$('researchTab'),overview:$('overviewTab')}
 for(const [k,b] of Object.entries(buttons)){
  b.dataset.label=labels[k];b.setAttribute('aria-label',labels[k]);b.style.setProperty('--glyph','url("data:image/svg+xml,'+encodeURIComponent(svg(k).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))+'")')
  b.textContent=labels[k];b.onclick=()=>{if(current===k){dismiss();return}
   pending=null;buy=null;selected=null;g.preview=null
   if(k==='research')openWood()
   else {open(k);update()}
  }
 }
 side.append(tabs)
 const media=window.matchMedia?.('(min-width: 851px), (orientation: landscape) and (min-width: 520px)')
 const wide=()=>false // 4.3: panels always float above the map
 media?.addEventListener?.('change',()=>{if(g){if(wide()&&!current)showPanel('shop');cameraDirty=true;update()}})
 let current='',pending=null,enemyId=null,offered=false
 function open(k){
  if(autoSize)fitWorkshop('home')
  if(k!=='shop')pending=null
  if(k!=='shop'&&k!=='detail')buy=null
  cameraDirty=true
  current=k;game.dataset.panel=k==='shop'?'':k
  for(const [id,p] of Object.entries(panes))p.hidden=id!=='shop'&&id!==k
  $('back70').hidden=true;$('fold').setAttribute('aria-label','Close panel')
  $('sectionName').textContent=k==='shop'&&pending?'Build on tile '+(pending.x+1)+' / '+(pending.y+1):labels[k]
  scroll.scrollTop=0
  highlight()
 }
 function highlight(){
  for(const [id,b] of Object.entries(buttons)){
   const active=current===id||current==='detail'&&id==='shop'||current==='enemy'&&id==='overview'
   b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))
  }
 }
 let autoSize=false
 function fitWorkshop(page){
  if(page==='home'&&autoSize){game.classList.remove('expanded18');expand.textContent='Expand';autoSize=false}
  if(page!=='home'&&!wide()&&!game.classList.contains('expanded18')&&scroll.clientHeight<355){
   game.classList.add('expanded18');expand.textContent='Shrink';autoSize=true
  }
  cameraDirty=true
 }
 function close(){
  autoSize=false
  game.classList.remove('expanded18');expand.textContent='Expand';cameraDirty=true
  pending=null
  if(!g)return
  if(g.waiting){$('next').disabled=false;$('next').textContent=pickName()}
  if(wide()){showPanel('shop');return}
  current='';game.dataset.panel='';highlight()
 }
 function dismiss(){
  selected=null;buy=null;g.preview=null;close();update()
 }
 $('fold').onclick=()=>{if(!backWood())dismiss()};$('back70').onclick=$('fold').onclick
 function toggle(k){
  if(current===k)return dismiss()
  open(k);update()
 }
 settings.onclick=()=>toggle('settings')
 wave.onclick=$('peek').onclick=()=>toggle('wave')
  $('cancelBuild').addEventListener('click',()=>close())
 $('undoBuild').addEventListener('click',()=>close())
 $('next').addEventListener('click',()=>{if(g?.waiting)open('loot')})
 $('restartCancel').addEventListener('click',()=>open('settings'))
 function start(){
  document.body.classList.add('playing');saveInfo.textContent=''
  equipment.append(audio,restart)
  pending=null;enemyId=null;offered=false;game.classList.remove('expanded18');expand.textContent='Expand'
  if(g.training)open('overview');else close()
 }
 function exit(){
  header.append(audio,restart);audio.open=false
  document.body.classList.remove('playing')
 }
 function tile(x,y){
  pending=null
  if(buy||g.towers.some(t=>t.x===x&&t.y===y))return false
  selected=null
  const shut=g.barred.get(x+','+y);if(shut){note(Rune.barriers[shut]);update();return true}
  if(g.pathSet.has(x+','+y)){
   const e=g.enemies.filter(a=>a.hp>0&&!a.escaped).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]
   if(e&&Math.hypot(e.x-x,e.y-y)<1.15){enemyId=e.id;open('enemy');enemy()}
   else{const s=g.scarAt(x,y);if(s)note(Rune.scarKinds[s.no].name+': '+g.scarText(s));else open('wave')}
  }else{
   pending={x,y};showPanel('shop');const f=g.fieldAt(x,y);note(f?Rune.fieldKinds[f.kind].name+' · '+g.fieldText(f):'Choose a tower for this tile.')
  }
  update();return true
 }
 function pick(){
  const cell=pending
  close()
  if(cell){onTile(cell.x,cell.y);buy=null;close();update();return true}
  return false
 }
 function placed(){pending=null;if(g.purchaseError(buy))buy=null;close()}
 function enemy(){
  if(current!=='enemy'||!g)return
  const e=g.enemies.find(a=>a.id===enemyId&&a.hp>0&&!a.escaped)
  if(!e){panes.enemy.dataset.value='';panes.enemy.textContent='Unit no longer on the field.';return}
  const name=({normal:'Raiders',armor:'Armored',air:'Flyers',boss:'Boss',shadow:'Shadow'})[e.kind]
  const counters=Object.entries(Rune.armorTable).filter(([,values])=>values[e.armor]>1).map(([k,values])=>k+' +'+Math.round((values[e.armor]-1)*100)+'%')
  const ability=e.rival?(e.scars.length?'Scars: 35% less damage from '+e.scars.join(', '):'No scars yet'):e.kind==='boss'?bossSkills[Rune.bossNo(g,e)]:e.role==='Elemental'?'Takes 68% less from '+Object.keys(elements)[(e.w||g.wave)%12]:skills[Rune.roles.indexOf(e.role)]
  const html='<h3>'+(e.rival?Rune.rivalName(g)+' · Rival':(e.champion?'Captain · ':'')+name+(e.role?' · '+e.role:''))+'</h3><progress max="'+e.max+'" value="'+Math.ceil(e.hp)+'"></progress><p>'+Math.ceil(e.hp)+' / '+e.max+' HP</p><p>'+(e.steady?'Cannot be slowed, stunned or pushed<br>':'')+(e.warded?'Magic does a third<br>':'')+(e.mech?'Poison works half as well<br>':'')+(e.wet>0?'Soaked<br>':'')+(e.veiled?'Invisible from afar<br>':'')+(e.ship?'Carries '+e.crew+' troops. Sink it and they all drown. If it lands, it costs '+e.crew+' lives.':ability||'No special ability')+'</p><b>Effective attacks</b><p>'+(counters.join(' · ')||'No armor advantage')+'</p>'
  if(panes.enemy.dataset.value!==html){panes.enemy.dataset.value=html;panes.enemy.innerHTML=html}
 }
 function sync(){
  const w=g.wave+(g.active?0:1)
  $('peek').querySelector('span').textContent=(g.training?'Training · ':'')+Rune.waveInfo(w,g)
  $('overviewTab').textContent=g.training?'Training':'Overview'
  $('overviewTab').setAttribute('aria-label',$('overviewTab').textContent)
  if(g.waiting&&!offered)open('loot')
  offered=g.waiting
  if(offered&&current!=='loot'){$('next').disabled=false;$('next').textContent=pickName()}
  game.classList.toggle('placing18',!!buy||undoReady())
  game.classList.toggle('hasOffer',offered)
  $('buildStatus').textContent=buy?buy.name+' · Tap a tile':'Built'
  for(const c of tiles)c.classList.remove('chosen18')
  game.classList.toggle('pending43',!!pending)
  if(pending)tiles[pending.y*Rune.cols+pending.x]?.classList.add('chosen18')
  if(current==='shop'&&pending)$('sectionName').textContent='Build on tile '+(pending.x+1)+' / '+(pending.y+1)
  if(!pending&&current==='shop')$('sectionName').textContent=labels.shop
  if(current==='detail')$('sectionName').textContent=selected?.name||g.preview?.name||'Tower'
  if(!current&&wide())open('shop')
  if(current==='enemy')enemy()
  highlight()
 }
 return {start,exit,open,close,fitWorkshop,pick,placed,tile,sync,enemy,get cell(){return pending},get panel(){return current},panes}
})()
