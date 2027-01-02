// 4.3 interface: full-screen battlefield, floating dock, tower panel beside the tower.
const hud43=(()=>{
 const q=(s,r=document)=>r.querySelector(s),game=$('game'),field=q('.field'),bar=q('#game .hud'),side=q('.sidebar'),tabs=q('.tabs')
 const el=(tag,id,html='',cls='')=>{const e=document.createElement(tag);if(id)e.id=id;if(cls)e.className=cls;e.innerHTML=html;return e}

 /* ---------- battle HUD ---------- */
 const stats=[...bar.querySelectorAll('.stat')],purse=el('div','purse43'),nav=el('nav','nav43')
 purse.append(stats[0],stats[1],stats[2])
 const wave=stats[3];wave.append(el('small','next43'),$('waveBar'))
 nav.append($('researchTab'),$('overviewTab'),$('prefs'))
 bar.append(purse,wave,nav);nav.setAttribute('aria-label','Game menu')
 tabs.hidden=true
 const dock=el('div','dock43'),hero=el('button','hero43','<span class="ring43"><span class="face43"></span></span><span class="cast43"><b></b><small></small></span>'),go=el('div','go43')
 go.append($('next'),$('pause'),$('speed'))
 dock.append(hero,deck.panes.shop,go);field.append(dock)
 $('strip').after(dock)
 hero.onclick=()=>{if(!$('invoke').disabled)$('invoke').click();else note(g.magic[0]+' · '+g.magic[1]+' 50 mana, once per wave.')}

 /* ---------- lobby ---------- */
 const stage=el('div','stage43','<div class="big43"></div><div class="lore43"><small></small><h2></h2><p class="trait43"></p><p class="spell43"></p></div>')
 q('.roster').prepend(stage);q('.region').append(q('#choose .confirm'))
 q('.region .mode').after(q('.resumeRow'))
 function show(){
  if(!selectedGov)return
  const i=govs.indexOf(selectedGov),e=selectedGov[1],s=Rune.spells[e],more=new Rune.Game(selectedGov).wishList().filter(w=>w.kind==='school').map(w=>w.el)
  const types=new Rune.Game(selectedGov).types,word=(name,text)=>'<i tabindex="0"'+tip62(name,text)+'>'+name+'</i>',list=f=>types.filter(f).map(t=>word(t.name,(t.ultimate?'':t.chain.join(' + ')+'\n')+t.text.join(' '))).join(', ')
  document.documentElement.style.setProperty('--school',elements[e].color)
  q('.big43').innerHTML=q('.face43').innerHTML=face(i)
  q('.lore43 small').textContent=(Rune.wanders(selectedGov)?'Wanderer':e)+' · '+elements[e].desc;q('.lore43 h2').textContent=selectedGov[0]
  q('.trait43').innerHTML=Rune.traits[e]+'<details class="fuse62"><summary>Rule, schools and towers</summary><span>'+Rune.schoolRules[e]+'</span><span>Learns any '+(Rune.wanders(selectedGov)?'four':'three')+' of '+more.map(k=>word(k,Rune.traits[k]+'\n'+Rune.schoolRules[k])).join(', ')+'. Ultimate: '+list(t=>t.ultimate)+'. After wave 10: '+Rune.ways[selectedGov[0]].map(w=>word(w.name,w.text+'\n− '+w.price)).join(' or ')+'.</span>'+(Rune.wanders(selectedGov)?'<span><b>Hybrids and triples:</b> all 66 hybrids and all 34 triples, as far as the four elements allow.</span>':'<span><b>Hybrids:</b> '+list(t=>t.hybrid&&!t.triple)+'.</span><span><b>Triples:</b> '+list(t=>t.triple)+'.</span>')+'</details>';q('.spell43').innerHTML='<b>'+s[0]+'</b> '+s[1]
 }
 $('govs').addEventListener('click',show)
 $('resume').addEventListener('click',show)
 ;(document.querySelectorAll('.gov')[2]||q('.gov')).click()

 /* ---------- layout ---------- */
 const phone=()=>innerWidth<=760&&innerHeight>innerWidth
 function measure(){
  if(!g||typeof engine==='undefined'||!engine?.setInset)return
  const top=bar.getBoundingClientRect(),low=dock.getBoundingClientRect(),H=innerHeight
  if(!low.height)return
  // Low portrait screens keep the three buttons in a column on the right: the map stays left of it.
  const b=Math.round(H-low.top),row=phone()&&innerHeight>=640,v={l:0,r:phone()&&!row?60:0,t:Math.round(top.bottom)+(row?56:0),b}
  document.documentElement.style.setProperty('--top',Math.round(top.bottom)+'px');document.documentElement.style.setProperty('--msg',v.t+'px');document.documentElement.style.setProperty('--low',b+'px')
  document.documentElement.style.setProperty('--side',v.r+'px')
  engine.setInset(v);cameraDirty=true
 }
 new ResizeObserver(measure).observe(dock);addEventListener('resize',()=>{place();measure()})
 // The tower panel opens next to its tower. On phones it is a sheet and the map slides up.
 let anchored=''
 function place(){
  const p=deck.panel,sheet=side.getBoundingClientRect()
  if(!g||!selected||p!=='detail'){if(anchored){side.style.left=side.style.top='';anchored='';engine?.reveal?.()}return}
  if(phone()||!show3D()){
   if(show3D())engine.reveal(selected.x,selected.y,sheet.top||innerHeight*.45)
   side.style.left=side.style.top='';anchored='sheet';return
  }
  const a=engine.project(selected.x,selected.y,.6),w=side.offsetWidth,h=side.offsetHeight,top=bar.getBoundingClientRect().bottom+8,low=dock.getBoundingClientRect().top-8
  const right=a.x+64+w<innerWidth-10,x=right?a.x+64:Math.max(10,a.x-64-w),y=Math.max(top,Math.min(low-h,a.y-h*.42))
  side.style.left=Math.round(x)+'px';side.style.top=Math.round(y)+'px';side.dataset.side=right?'right':'left';anchored='float'
 }

 /* ---------- live details ---------- */
 const notice=$('notice');let toast=0
 new MutationObserver(()=>{if(!notice.textContent)return;notice.classList.add('show43');clearTimeout(toast);toast=setTimeout(()=>notice.classList.remove('show43'),4200)}).observe(notice,{childList:true,characterData:true,subtree:true})
 const set=(n,v)=>{if(n.textContent!==v)n.textContent=v}
 const about=(n,v)=>{if(n.dataset.tip!==v)n.dataset.tip=v}
 let beat=0,shown=null
 function tick(now){
  requestAnimationFrame(tick)
  if(!g)return
  place()
  if(now-beat<120)return
  beat=now
  if(shown!==g){shown=g;show();measure()}
  hero.style.setProperty('--mana',Math.min(100,g.mana)+'%')
  const ready=!!(g.active&&!paused&&!g.casted&&g.pact!=='silence'&&g.mana>=50&&g.enemies.length)
  $('invoke').disabled=!ready
  hero.classList.toggle('ready43',ready)
  set(q('b',hero),g.magic[0]);set(q('small',hero),g.casted&&g.active?'Used this wave':ready?'Tap to cast':g.mana<50?Math.floor(g.mana)+' / 50 mana':'Ready in battle')
  about(hero,g.magic[0]+'\n'+g.magic[1]+'\n50 mana, once per wave')
  set($('next43'),Rune.waveInfo(g.wave+(g.active?0:1),g))
  $('pause').dataset.paused=paused;$('next').classList.toggle('busy43',g.active)
  stats[2].classList.toggle('low43',g.lives<=5)
 }
 requestAnimationFrame(tick)

 /* ---------- tooltips: anything with data-tip, first line is the heading ---------- */
 for(const [n,text] of [
  [stats[0],'Gold\nBuilds and upgrades towers. Comes from kills and cleared waves.'],[stats[1],'Wood\nOpens schools, halls, the ultimate and more. One after every fifth wave.'],
  [stats[2],'Lives\nEvery enemy that gets through costs one, a boss five. The last boss ends the run.'],[wave,'Wave\nTap to see what is coming.'],
  [$('researchTab'),'Wood\nSpend it on schools, halls, your ultimate or a champion.'],[$('overviewTab'),'Overview\nYour way and relics, armor table, enemies and battle report.'],[$('prefs'),'Settings\nSound, view, save and restart.'],
  [$('hardMode'),'Veteran\nEnemies have twice the health of Normal at wave 16, 3.5 times at wave 26 and over 6 times at wave 50. Bosses come in drawn pairs from wave 15, and every wave from 26 on carries a second trait.'],[$('train'),'Training\nTry towers with 20 wood and plenty of gold. Your save stays untouched.'],
  [$('trial').parentElement,'Challenge\nAn extra limit for this run: 12 combat towers at most, or a single life.'],[$('adventure').parentElement,'Boss relics\nAfter every boss you choose one of three relics. Enemies are a little tougher.'],[$('infinite').parentElement,'Endless\nThe run goes on after wave '+Rune.last+'.']
 ])n.dataset.tip=text
 const bubble=el('div','tip62','<b></b><span></span>');bubble.setAttribute('role','tooltip');document.body.append(bubble)
 let owner=null,said='',wait=0
 function hush(){clearTimeout(wait);owner=null;said='';bubble.classList.remove('on62')}
 function speak(){
  if(owner&&!owner.isConnected&&owner.dataset.word)owner=[...document.querySelectorAll('#sheet [data-word]')].find(n=>n.dataset.word===owner.dataset.word&&n.offsetParent)
  const text=owner?.isConnected?owner.dataset.tip:'';if(!text)return hush()
  if(said!==text){said=text;const [head,...rest]=text.split('\n');bubble.firstChild.textContent=head;bubble.lastChild.textContent=rest.join('\n')}
  const a=owner.getBoundingClientRect(),w=bubble.offsetWidth,h=bubble.offsetHeight,above=a.top-h-10
  bubble.style.left=Math.round(Math.max(8,Math.min(innerWidth-w-8,a.left+a.width/2-w/2)))+'px';bubble.style.top=Math.round(above>8?above:Math.min(innerHeight-h-8,a.bottom+10))+'px'
  bubble.classList.add('on62')
 }
 const listen=(e,ms)=>{const n=e.target.closest?.('[data-tip]');if(n===owner)return;hush();if(n?.dataset.tip){owner=n;wait=setTimeout(speak,ms)}}
 document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')listen(e,250)})
 document.addEventListener('focusin',e=>{if(e.target.matches?.(':focus-visible'))listen(e,0)})
 document.addEventListener('focusout',()=>{if(!owner?.dataset.word)hush()})
 // Touch: a tap on a word opens its explanation, the next tap closes it. The tap itself must not press the card around the word.
 let tapped=null
 document.addEventListener('pointerdown',e=>{tapped={x:e.clientX,y:e.clientY,was:said?owner?.dataset.word:''};hush()})
 document.addEventListener('pointerup',e=>{const n=e.target.closest?.('.ask70');if(!n||!tapped||Math.hypot(e.clientX-tapped.x,e.clientY-tapped.y)>10||e.pointerType!=='mouse'&&tapped.was===n.dataset.word)return;owner=n;speak()})
 document.addEventListener('click',e=>{if(e.target.closest?.('.ask70')){e.preventDefault();e.stopPropagation()}},true);document.addEventListener('scroll',hush,true)
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hush()})
 document.documentElement.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')hush()})
 setInterval(()=>{if(said)speak()},300)
 // Number keys pick from the dock.
 addEventListener('keydown',e=>{
  if(!g||g.done||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target?.closest?.('input,textarea,select'))return
  const n=Number(e.key);if(n>=1&&n<=9)document.querySelectorAll('#shop .buy')[n-1]?.click()
 })
 return {measure}
})()
