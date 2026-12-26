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
 deck.panes.wave.append(stats[4])
 const dock=el('div','dock43'),hero=el('button','hero43','<span class="ring43"><span class="face43"></span></span><span class="cast43"><b></b><small></small></span>'),go=el('div','go43')
 go.append($('next'),$('pause'),$('speed'))
 dock.append(hero,deck.panes.shop,go);field.append(dock)
 $('strip').after(dock)
 hero.onclick=()=>{if(!$('invoke').disabled)$('invoke').click();else note(Rune.spells[g.gov[1]][0]+' · '+Rune.spells[g.gov[1]][1]+' 50 mana, once per wave.')}

 /* ---------- lobby ---------- */
 const stage=el('div','stage43','<div class="big43"></div><div class="lore43"><small></small><h2></h2><p class="trait43"></p><p class="spell43"></p></div>')
 q('.roster').prepend(stage);q('.region').append(q('#choose .confirm'))
 $('rules18').append(q('.resumeRow a[href*=v44]'),q('.resumeRow a[href*=v2]'),q('.resumeRow a[href*=classic]'))
 q('.region .mode').after(q('.resumeRow'))
 function show(){
  if(!selectedGov)return
  const i=govs.indexOf(selectedGov),e=selectedGov[1],s=Rune.spells[e],more=selectedGov.slice(2,5)
  document.documentElement.style.setProperty('--school',elements[e].color)
  q('.big43').innerHTML=q('.face43').innerHTML=face(i)
  q('.lore43 small').textContent=e+' · '+elements[e].desc;q('.lore43 h2').textContent=selectedGov[0]
  q('.trait43').innerHTML='<b>'+Rune.traits[e]+'</b>Can learn '+more.join(', ')+'. Hybrids: '+more.map(k=>Rune.hybrids[[e,k].sort().join(' ')].name).join(', ')+'. Ultimate: '+Rune.ultimateNames[selectedGov[0]]+'. Triples: '+[[0,1],[0,2],[1,2]].map(([a,b])=>Rune.triples[[e,more[a],more[b]].sort().join(' ')].name).join(', ')+'. After wave 10: '+Rune.ways[selectedGov[0]].map(w=>'<i>'+w.name+'</i>').join(' or ')+'.';q('.spell43').innerHTML='<b>'+s[0]+'</b> '+s[1]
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
  const b=Math.round(H-low.top),row=phone()&&innerHeight>=740,v={l:0,r:0,t:Math.round(top.bottom)+(row?56:0),b}
  document.documentElement.style.setProperty('--top',Math.round(top.bottom)+'px');document.documentElement.style.setProperty('--msg',v.t+'px');document.documentElement.style.setProperty('--low',b+'px')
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
  set(q('b',hero),Rune.spells[g.gov[1]][0]);set(q('small',hero),g.casted&&g.active?'Used this wave':ready?'Tap to cast':g.mana<50?Math.floor(g.mana)+' / 50 mana':'Ready in battle')
  set($('next43'),Rune.waveInfo(g.wave+(g.active?0:1),g))
  $('pause').dataset.paused=paused;$('next').classList.toggle('busy43',g.active)
  stats[2].classList.toggle('low43',g.lives<=5)
 }
 requestAnimationFrame(tick)
 // Number keys pick from the dock.
 addEventListener('keydown',e=>{
  if(!g||g.done||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target?.closest?.('input,textarea,select'))return
  const n=Number(e.key);if(n>=1&&n<=9)document.querySelectorAll('#shop .buy')[n-1]?.click()
 })
 return {measure}
})()
