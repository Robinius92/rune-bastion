let cameraDirty=false,engine,visible=false,want=true,loading=false,clock=0,mutedAudio=false
const maps=Rune.regions.map(r=>r[0])
const bossSkills=['','Heavy armor','Summons hatchlings','Freezes three towers','Heals when enemies die, unless poisoned','Disables the strongest tower','Changes armor','Share a shield','Hatchlings, frost and armor changes · A breach ends the run']
const skills=['Heals nearby units','Protects enemies behind it','Invisible for its first 5 s unless revealed','Splits into two enemies','Takes 55% less magic damage','Summons reinforcements','Speeds up below 50% health','Takes 68% less from one school','Drives nearby troops 45% faster','Carries gold. Costs no life if it escapes']
const key='bastion-v50',medalKey='bastion-v09-medals'
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
const bossSkill=(g,w)=>{const l=[...new Set(Rune.bossesAt(g,w))];return l.map(n=>bossSkills[n]).join(' · ')+(l.length>1?' · '+bossSkills[7]:'')}
function checkpoint(){
 if(!g||g.done||g.training)return false
 const ok=write(key,Rune.plain(g))
 if(ok)$('resume').classList.remove('hidden')
 if(g.wave>=10&&!g.active)award('Ten Waves')
 if(g.unlocked.length===4)award('Four Schools')
 if(g.pactsWon>=10)award('Gambler')
 return ok
}
function award(a){const earned=read(medalKey)||[];if(!earned.includes(a)){earned.push(a);write(medalKey,earned)}$('medals').textContent=earned.map(t=>'✦ '+t).join('   ')}
const legendKey='bastion-v612-legends',foundLegends=()=>read(legendKey)||[]
// A legend that stands for the first time is announced and stays known for every later run.
function findLegends(){
 for(const l of g.legends){
  const known=foundLegends();if(known.includes(l.id)||g.training)continue
  write(legendKey,[...known,l.id]);const q=Rune.legends[l.id];g.casts.push({fx6:'legend',el:q.el,x:l.x,y:l.y,r:2,age:0});note('Legend found: '+q.name+'. '+q.text)
 }
}
const legendBook=()=>{const known=foundLegends();return '<h3>Legends</h3>'+Object.entries(Rune.legends).map(([id,l])=>known.includes(id)?'<p><b>'+l.name+'</b>'+(g.legends.some(a=>a.id===id)?' · awake':'')+' · '+l.how+' '+l.text+'</p>':'<p><b>Not found yet</b> · <i>'+l.hint+'</i></p>').join('')}
const titleBook=()=>'<h3>Titles</h3><p>Each title goes to one tower per run, and a tower carries one. Selling the tower loses it.</p>'+Object.entries(Rune.titles).map(([id,q])=>{
 const had=g.titles[id],t=had&&g.towers.find(t=>t.title6===id),next=!had&&g.rivals6(id)
 return '<p><b style="color:'+q.color+'">'+q.name+'</b> · '+(had?(t?t.name+' ('+(t.x+1)+'/'+(t.y+1)+')':'was the '+had.tower+', now gone')+' · ':q.deed+(next?' Closest: '+next.name+', '+next.feats6[q.count]+' of '+q.need+'.':'')+' ')+q.text+'</p>'}).join('')
const climbKey='bastion-v54-ascent'
const climbed=name=>Math.min(Rune.ascents.length,(read(climbKey)||{})[name]||0)
function unlockAscent(){
 const name=g.gov[0],all=read(climbKey)||{},now=climbed(name)
 if(g.endless||(g.ascent||0)<now||now>=Rune.ascents.length)return
 all[name]=now+1;write(climbKey,all);climbPick=now+1;const a=Rune.ascents[now]
 g.message=name+' reached Ascension '+(now+1)+': '+a[0]+'.';climbView()
}
let climbPick=0
function climbView(jump){
 document.querySelectorAll('.gov').forEach(x=>{const n=climbed(govs[+x.dataset.i][0]);if(n)x.dataset.climb='▲ '+n;else delete x.dataset.climb})
 const top=selectedGov?climbed(selectedGov[0]):0;if(jump)climbPick=top;climbPick=Math.max(0,Math.min(top,climbPick))
 $('climb').innerHTML=!selectedGov?'<p>Every victory with a Governor opens a harder Ascension for that Governor.</p>':'<div class="steps54"><button data-climb="-1" aria-label="Lower Ascension" '+(climbPick?'':'disabled')+'>−</button><b>Ascension '+climbPick+'</b><button data-climb="1" aria-label="Higher Ascension" '+(climbPick<top?'':'disabled')+'>+</button><small>'+(top>=Rune.ascents.length?'All '+top+' open':'Next: win with '+selectedGov[0]+(top?' at '+top:''))+'</small></div>'+(climbPick?'<ul>'+Rune.ascents.slice(0,climbPick).map(a=>'<li><b>'+a[0]+'</b> '+a[1]+'</li>').join('')+'</ul>':'<p>No extra rules. Win to open <b>'+Rune.ascents[top>7?7:top][0]+'</b>: '+Rune.ascents[top>7?7:top][1]+'</p>')
}
$('climb').onclick=e=>{const b=e.target.closest('[data-climb]');if(b){climbPick+=+b.dataset.climb;climbView()}}
$('govs').addEventListener('click',()=>climbView(true))
function finishGame(){if(g.training)return;if(g.result==='won')unlockAscent();if(g.result==='won'){award('Castle Guard');if(g.challenge)award(g.challenge==='one'?'One life':'Twelve Towers');if(g.veteran)award('Veteran');if(g.lives>=(g.ascent>=5?15:25))award('Flawless')}else if(g.endless)award('Endless · Wave '+g.wave)}
$('medals').textContent=(read(medalKey)||[]).map(t=>'✦ '+t).join('   ')
if(read(key))$('resume').classList.remove('hidden')
$('resume').onclick=()=>{const data=read(key);if(!data)return;selectedGov=govs.find(a=>a[0]===data.gov[0]);mode(data.veteran);$('mapPick').selectedIndex=data.map;$('infinite').checked=data.endless;$('trial').value=data.challenge||'';$('adventure').checked=!!data.adventure;atlas();document.querySelectorAll('.gov').forEach(x=>x.classList.toggle('selected',govs[Number(x.dataset.i)]===selectedGov))
 $('train').disabled=$('play').disabled=false
 climbPick=data.ascent||0;climbView();newGame(data);if(g.active){paused=true;council()}note('Save loaded.')}
$('save').onclick=()=>note(checkpoint()?'Saved on this device.':'This browser blocks local saves.')
function motionPreference(){
 return read('bastion-quiet')??(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false)
}
function setMotion(value){
 g.quiet=value;cameraDirty=true
 $('motion').setAttribute('aria-pressed',String(!value))
 $('motion').textContent=value?'Effects −':'Effects +'
 $('game').classList.toggle('quiet',value)
}
$('motion').onclick=()=>{if(g){setMotion(!g.quiet);write('bastion-quiet',g.quiet)}}
function prepare(saved){
 resetAttempts()
 try{sound.init()}catch{}
 setMotion(motionPreference())
 if(!saved?.gov){
  g.challenge=$('trial').value;if(g.challenge==='one')g.lives=1
  g.classic=false;g.adventure=$('adventure').checked;g.endless=$('infinite').checked;Rune.setupMap(g,$('mapPick').selectedIndex)
  if(!g.training){g.climb(climbPick);if(g.challenge==='one')g.lives=1}
 }
 $('mapTitle').textContent=maps[g.map]+(g.classic?' · Classic':'')+(g.veteran?' · Veteran':'')+(g.ascent?' · Ascension '+g.ascent:'')
 if(want)startWorld()
}
function toggleView(v){
 visible=v;$('world').classList.toggle('hidden',!v);$('board').classList.toggle('hidden',v);$('camera').classList.toggle('hidden',!v);$('switchView').textContent=v?'2D':'3D'
 if(g&&layer)render()
}
async function startWorld(){
 if(loading)return
 loading=true
 try{
 const lib=await import('./world.mjs?v=746')
 if(!engine)engine=lib.createWorld($('world'),onTile)
 if(typeof hud43!=='undefined')hud43.measure()
 if(g){$('shop').dataset.mode='';delete $('detail').dataset.content;setTimeout(()=>{if(g)update()},0)}
 if(g&&want){toggleView(true);engine.move('home');engine.draw(g,selected,buy,clock,true)}
 }catch(e){console.error(e);want=false;toggleView(false);note('3D is unavailable. Continuing in 2D.')}
 finally{loading=false}
}
function show3D(){return visible&&!!engine}
function refreshBattle(){
 if(!g)return
 const leaders=g.enemies.filter(e=>e.kind==='boss'&&e.hp>0&&!e.escaped)
 const boss=$('leader')
 boss.classList.toggle('hidden',!leaders.length||!!buy)
 if(leaders.length){
  const n=Rune.bossNo(g,leaders[0]),final=leaders.length===1&&n===8
  const label=[...new Set(leaders.map(e=>Rune.bosses[Rune.bossNo(g,e)]))].join(' & ')+(final?' · Phase '+(leaders[0].phase||1):'')
  const hp=leaders.map(e=>Math.ceil(e.hp/e.max*100))
  const key=label+hp.join(',')
  if(boss.dataset.key!==key){
   boss.dataset.key=key
   boss.innerHTML=bossArt[n-1]+'<strong>'+label+'</strong>'+hp.map(p=>'<span><i style="width:'+p+'%"></i><b>'+p+'%</b></span>').join('')
  }
 }
 if(!g.active||!g.enemies.length||buy){$('dangerLine').classList.add('hidden');return}
 let first=null,remaining=Infinity
 for(const e of g.enemies){
  const left=e.route.length-1-e.p
  if(e.hp>0&&left<remaining){first=e;remaining=left}
 }
 const danger=$('dangerLine')
 danger.classList.toggle('hidden',remaining>4)
 if(remaining<=4){
 const label=(first.kind==='boss'?'Boss':first.role||'Enemy')+' from the castle · '+Math.ceil(remaining)+' tiles'
 if(danger.textContent!==label)danger.textContent=label
 }
}
function report(){
 const towers=g.towers.filter(t=>t.damage).sort((a,b)=>(b.waveDamage||0)-(a.waveDamage||0))
 const helper=g.guardian?.waveDamage||0
 const total=towers.reduce((n,t)=>n+(t.waveDamage||0),helper)
 const detail=helper?'Strikes, spell and champion · '+Math.round(helper).toLocaleString('en-US'):''
 const body='<p>Wave '+g.wave+' · '+Math.round(total).toLocaleString('en-US')+' damage.</p>'+(detail?'<p>'+detail+'</p>':'')+towers.map(t=>{
  const share=Math.round((t.waveDamage||0)*100/(total||1))
  return '<button data-cell="'+(t.x+t.y*Rune.cols)+'"><span>'+t.name+' · '+(t.x+1)+'/'+(t.y+1)+'</span><b>'+share+'%</b><i style="width:'+share+'%"></i><small>Total '+Math.round(t.dealt||0).toLocaleString('en-US')+'</small></button>'
 }).join('')
 if($('stats').dataset.key!==body){$('stats').dataset.key=body;$('stats').innerHTML=body}
}
$('stats').onclick=e=>{const b=e.target.closest('[data-cell]');if(!g||!b)return;const n=Number(b.dataset.cell);onTile(n%Rune.cols,Math.floor(n/Rune.cols))}
$('stats').parentElement.ontoggle=()=>{if(g)report()}

let lastReport=0,lastRatio=-1
function animateWorld(now){
 if(g){
 if(now-lastReport>=150){lastReport=now;refreshBattle();if(typeof deck!=='undefined')deck.enemy();if($('stats').parentElement.open)report()}
 const alive=g.enemies.filter(a=>!a.minion).length
 const ratio=g.active?Math.max(0,Math.min(99,Math.floor(100*(g.spawnCount-alive)/g.total))):g.wave&&g.result!=='lost'?100:0
 if(ratio!==lastRatio){lastRatio=ratio;$('waveFill').style.width=ratio+'%';$('waveBar').setAttribute('aria-valuenow',String(ratio))}
 }
 if(!paused)clock=now
 if(g&&show3D())try{engine.draw(g,selected,buy,clock,paused&&cameraDirty,typeof deck!=='undefined'?deck.cell:null);cameraDirty=false}catch{want=false;toggleView(false);note('Switched to 2D to keep the game running.')}
}
$('switchView').onclick=()=>{want=!visible;if(want)startWorld();else toggleView(false)}
$('world').addEventListener('webglcontextlost',()=>{want=false;toggleView(false);note('3D interrupted. Continue in 2D.')})
$('camera').onclick=e=>{if(e.target.dataset.move){engine?.move(e.target.dataset.move);cameraDirty=true}}
$('mute').onclick=()=>{mutedAudio=!mutedAudio;for(const id of ['music','ambient','fx']){const f=$(id);if(mutedAudio){f.dataset.vol=f.value;f.value=0}else f.value=f.dataset.vol||20;f.disabled=mutedAudio;f.oninput?.()}$('mute').textContent=mutedAudio?'Unmute':'Mute'}
$('codex').innerHTML='<p>Damage by armor type (%)</p><table><tr><th>Type</th><th>Light</th><th>Heavy</th><th>Magic</th><th>Boss</th></tr>'+Object.entries(Rune.armorTable).map(([k,a])=>'<tr><td>'+k+'</td>'+a.map(n=>'<td>'+Math.round(n*100)+'</td>').join('')+'</tr>').join('')+'</table><p>Raiders and flyers wear light armor, armored troops heavy armor, Shadows magic armor. Each stun or throw back works less on the same enemy. Slows do not add up. Soaked enemies walk 15% slower and take 25% more from Storm and Frost. Poison adds up, ignores armor and stops healing.</p>'+skills.map((s,i)=>'<p><b>'+Rune.roles[i]+'</b> · '+s+'</p>').join('')
function syncControls(){
 const wave=g.wave+(g.active?0:1)
 for(const [idx,r] of g.routes.entries()){
 const [x,y]=r[0]
 tiles[y*Rune.cols+x]?.classList.toggle('openGate',Rune.routeFor(wave,0)===idx||Rune.routeFor(wave,1)===idx)
 }

 syncLab()
 council()
 cameraDirty=true;sound.sync(g)
 const w=g.wave+(g.active?0:1),r=g.classic?'':Rune.roleFor(w),boss=Rune.bossWave(g,w)
 scout(w)
 $('threat').textContent=(r?r+' · '+skills[Rune.roles.indexOf(r)]+(r==='Elemental'?': '+Object.keys(elements)[w%12]:''):'')

 refreshBattle();if($('stats').parentElement.open)report()
}

mode(false);climbView()

function atlas(){
 const i=Math.max(0,$('mapPick').selectedIndex??3),[name,desc,grass,road,tree]=Rune.regions[i],level=Rune.mapLevel(i)
 const lanes=Rune.maps[i],points=lanes.flat()
 const tiles=new Set(points.map(p=>p.join())),shut=Rune.barredOn(i)
 const both=new Set(lanes[0].map(p=>p.join()).filter(k=>lanes[1].some(p=>p.join()===k)))
 const convert=([x,y])=>[30+x*21.75,25+y*20]
 // A portal ends one stretch of road and starts the next.
 const stretches=lanes.flatMap(r=>{const out=[[r[0]]];r.slice(1).forEach((p,k)=>Rune.jumps(r[k],p)?out.push([p]):out.at(-1).push(p));return out})
 const paths=stretches.map(r=>r.map(p=>convert(p).join(',')).join(' '))
 const slopes=['#224738','#67472f','#23554f','#453142','#356181','#173e3c','#2c2148','#4a3a20'][i]
 let seed=21+i,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 let fig='<svg viewBox="0 0 408 250" aria-label="Map preview '+name+'" role="img"><defs><linearGradient id="earth" x2="0" y2="1"><stop stop-color="'+grass+'"/><stop offset="1" stop-color="'+slopes+'"/></linearGradient><pattern id="grid" width="21.75" height="20" x="19.125" y="15" patternUnits="userSpaceOnUse"><path d="M21.75 0H0V20" fill="none" stroke="#fff" opacity=".09"/></pattern></defs><rect width="408" height="250" fill="url(#earth)"/><rect width="408" height="250" fill="url(#grid)"/>'
 for(let k=0;k<200;k++)fig+='<circle cx="'+rand()*408+'" cy="'+rand()*250+'" r="'+rand()*14+'" fill="'+(k%2?tree:slopes)+'" opacity=".14"/>'
 const sites=[]
 for(let a=0;a<Rune.cols;a++)for(let b=0;b<Rune.rows;b++){
  if(tiles.has([a,b].join()))continue
  const [x,y]=convert([a,b])
  sites.push({x,y,a,b,score:points.filter(([u,v])=>Math.hypot(a-u,b-v)<=2.7).length})
  const wall=shut.get([a,b].join())
  if(wall==='lava'||wall==='water'){fig+='<rect x="'+(x-10.9)+'" y="'+(y-10.1)+'" width="21.9" height="20.2" fill="'+(wall==='lava'?'#e2480f':'#0f4d7e')+'"/>';if(rand()<.5)fig+='<path d="M'+(x-6)+' '+y+'q3 -3 6 0t6 0" fill="none" stroke="'+(wall==='lava'?'#ffb04a':'#7fc4ea')+'" stroke-width="1.6"/>';continue}
  if(wall){fig+='<g transform="translate('+x+' '+y+')"><circle r="8.5" fill="#14331c"/><path d="M-6 -6L6 6M6 -6L-6 6M0 -8V8M-8 0H8" stroke="#9ee04a" stroke-width="1.6"/></g>';continue}
  if(rand()<.35)continue
  const mountain=i===3||i===4||rand()<.25
  fig+='<g transform="translate('+x+' '+y+') scale('+(.42+rand()*.36)+')"><ellipse cy="7" rx="13" ry="5" fill="#162233" opacity=".32"/>'+(mountain?'<path d="M-15 7L-3 -13 3 -6 7 -10 15 7Z" fill="'+slopes+'"/><path d="M-15 7L-3 -13 -1 0ZM2 0L7 -10 10 -2Z" fill="'+(i===3?'#ee7545':'#e0e9ce')+'" opacity=".8"/>':'<path d="M-11 7L-5 -2H-9L0 -16 9 -2H5L11 7Z" fill="'+slopes+'"/><path d="M-10 5L-4 -3H-7L0 -16 0 5Z" fill="'+tree+'"/>')+'</g>'
 }
 for(const [color,width] of [['#28223288',14],['#e3ac63',10],['#fff1c6',6]])for(const p of paths)fig+='<polyline points="'+p+'" stroke="'+color+'" stroke-width="'+width+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
 for(const r of lanes)for(let k=2;k<r.length-1;k+=4){
 if(Rune.jumps(r[k],r[k+1]))continue
 const [x,y]=convert(r[k]),[u,v]=convert(r[k+1]);fig+='<path d="M-3 -4L2 0 -3 4" transform="translate('+x+' '+y+') rotate('+Math.atan2(v-y,u-x)*180/Math.PI+')" fill="none" stroke="#975d37" stroke-width="2"/>'
 }
 lanes.forEach(r=>r.slice(1).forEach((p,k)=>{if(!Rune.jumps(r[k],p))return
  const [[x,y],[u,v]]=[convert(r[k]),convert(p)];fig+='<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="#e0b0ff" stroke-width="1.6" stroke-dasharray="4 5"/>'+[[x,y],[u,v]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="8.5" fill="#3b1270" stroke="#c78bff" stroke-width="3"/>').join('')}))
 // The Labyrinth: the shorter way of everyone but armored troops and bosses.
 if(i===7)for(const r of Rune.shortWay())fig+='<polyline points="'+r.map(p=>convert(p).join(',')).join(' ')+'" fill="none" stroke="#d8352a" stroke-width="1.8" stroke-dasharray="5 4"/>'
 if(i===4)for(const a of [15,10]){const [x,y]=convert([a,5]);fig+='<g transform="translate('+x+' '+y+')"><path d="M-10 2Q0 12 10 2Z" fill="#7a4a24" stroke="#fff" stroke-width="1.2"/><path d="M0 2V-9L7 -1Z" fill="#f4e7c8"/></g>'}
 for(const r of lanes){const [x,y]=convert(r[0]);fig+='<g transform="translate('+x+' '+y+')"><circle r="12" fill="#5b2024" stroke="#ffb182" stroke-width="2"/><path d="M-5 5V-4L0 -8 5 -4V5Z" fill="#ff8759"/></g>'}
 const [x,y]=convert(lanes[0].at(-1))
 fig+='<g transform="translate('+x+' '+y+')"><circle r="16" fill="#143350" stroke="#d1eeff" stroke-width="2"/><path d="M-9 8V-7H-5V-3H-2V-10H2V-3H5V-7H9V8H3V3Q0 -2 -3 3V8Z" fill="#fff5c9"/></g>'
 for(const f of Rune.fieldsOf(i)){const k=Rune.fieldKinds[f.kind],[u,v]=convert([f.x,f.y]);fig+='<g transform="translate('+u+' '+v+')"><circle r="10" fill="#1d1820" stroke="'+k.color+'" stroke-width="1.6"/><text y="4.6" text-anchor="middle" font-size="13" font-weight="700" fill="'+k.color+'">'+k.mark+'</text></g>'}
 $('atlas').innerHTML='<div class="chartmap">'+fig+'</svg></div><div class="mapinfo"><h3>'+name+'</h3><div class="level61" data-rank="'+level.rank+'"><span aria-hidden="true">'+[1,2,3].map(n=>'<i'+(n<=level.rank?' class="on"':'')+'></i>').join('')+'</span><b>'+level.name+'</b> compared to the other maps</div><p>'+desc+'</p><div class="mapkey">'+Object.values(Rune.fieldKinds).map(k=>'<span style="color:'+k.color+'"'+tip62(k.name,k===Rune.fieldKinds.rune?'Towers of one of your schools deal 30% more damage here. Which school changes with every run.':k.text)+'>'+k.mark+' '+k.name+'</span>').join('')+'<span>'+both.size+' shared tiles</span></div></div>'
}
$('mapPick').onchange=atlas
for(const [id,d] of [['prevMap',-1],['nextMap',1]])$(id).onclick=()=>{$('mapPick').selectedIndex=(($('mapPick').selectedIndex??3)+d+8)%8;atlas()}
atlas()
// What the boss leaves on the road if it falls. With two bosses the last one counts.
const scarLine=(g,w)=>w>=Rune.lastWave(g)||g.training?'':[...new Set(Rune.bossesAt(g,w))].map((n,i,l)=>'<span class="scar72">'+(l.length>1?'If '+Rune.bosses[n]+' falls last: ':'Leaves: ')+Rune.scarHint(n)+'</span>').join('')
function scout(w){
 const list=[]
 for(let i=w;i<w+3&&(i<=Rune.lastWave(g)||g.endless);i++){
 const boss=Rune.bossWave(g,i),role=Rune.roleFor(i),th=Rune.themeFor(g,i),title=boss?Rune.bossName(g,i):th.name
 list.push('<div class="'+(boss?'danger':'')+'"><small>'+(i===w?(g.active?'ACTIVE':'NEXT'):'WAVE')+' '+i+'</small><b>'+title+'</b>'+(boss?'<span>'+bossSkill(g,i)+'</span>'+scarLine(g,i):'<span>'+th.tip+'</span>'+(Rune.rivalText(g,i)?'<span class="scar72">'+Rune.rivalText(g,i)+'</span>':''))+(typeof depth44!=='undefined'?depth44.answers(th):'')+'<small>'+Rune.waveInfo(i,g).split(' · ')[0]+'</small></div>')
 }
 const html=list.join('')
 const waveNote=$('formation20')
 if(waveNote){
  const group=g.classic&&!Rune.bossWave(g,w)?'Both gates at once.':!g.endless&&w===Rune.lastWave(g)||g.endless&&w%Rune.lastWave(g)===0?'Two shield captains escort the Nameless. Phase two disables two towers for 1.1 s.':Rune.bossWave(g,w)?'The boss enters last.':(w<6?'One captain':w<16?'Two captains':'Three captains')+' with a gold ring: tougher troops.'
  waveNote.textContent=group
 }
 if($('scouts').dataset.key!==html){$('scouts').dataset.key=html;$('scouts').innerHTML=html}
}
function council(){
 const [name,desc]=g.magic,ready=g.active&&!paused&&!g.casted&&g.pact!=='silence'&&g.mana>=50&&g.enemies.length
 $('invoke').textContent=name;$('invoke').disabled=!ready
 const about='<h3>'+g.gov[0]+' · '+(Rune.wanders(g.gov)?Rune.hueNames[g.hue]||'Wanderer':g.gov[1])+'</h3>'+(g.hue?'<p>'+g.hueText()+'</p>':'')+'<p><b>'+name+'</b> · '+desc+' 50 mana, once per wave.</p>'+(g.perks.length?'<h3>Your way</h3>'+g.perks.map((p,i)=>'<p><b>'+p.name+'</b> · '+p.text+(p.price?' <span class="minus56">'+p.price+'</span>':'')+'</p>').join(''):'')+(g.echo?'<p><b>Great Echo</b> · every hit strikes twice, '+Rune.echo7.text[g.gov[1]]+'.</p>':'')+(g.relics.length?'<h3>Relics</h3>'+g.relics.map(i=>'<p><b>'+Rune.relics[i][0]+'</b> · '+Rune.relics[i][1]+'</p>').join(''):'')+(g.trophies?'<p><b>Trophies</b> · +'+g.trophies*3+'% damage</p>':'')+titleBook()+legendBook()
 if($('spell').dataset.key!==about){$('spell').dataset.key=about;$('spell').innerHTML=about}
 $('loot').classList.toggle('hidden',!g.waiting)
 const cross=!g.offer.length&&g.cross.length,first=g.way===''
 if(g.waiting)$('loot').querySelector('h3').innerHTML=cross?(first?'Choose your way':Rune.ways[g.gov[0]][+g.way].name+' · go deeper')+'</h3>':'Boss defeated · Choose a relic'
 let lead=$('loot').querySelector('.lead56');if(!lead){lead=document.createElement('p');lead.className='lead56';$('lootChoices').before(lead)}
 lead.textContent=cross?(first?'It lasts for the whole run. After waves 20 and 30 you add to it.':'So far: '+g.perks.map(p=>p.text).join(' ')):'';lead.hidden=!cross
 if(cross)$('lootChoices').innerHTML=g.crossing().map(c=>'<button class="branch way56" data-way="'+c.id+'"><strong>'+c.name+'</strong><small class="plus56">'+c.text+'</small>'+(c.price?'<small class="price56">Price: '+c.price+'</small>':'')+'</button>').join('')
 if(g.offer.length)$('lootChoices').innerHTML=g.offer.map(i=>'<button class="branch" data-loot="'+i+'"><strong>'+Rune.relics[i][0]+'</strong><small>'+Rune.relics[i][1]+'</small></button>').join('')
}
$('lootChoices').onclick=e=>{const w=e.target.closest('[data-way]');if(w){if(g.walk(+w.dataset.way)){checkpoint();update();if(!g.waiting&&typeof deck!=='undefined')deck.close()}return}const b=e.target.closest('[data-loot]');if(b&&g.pick(+b.dataset.loot)){checkpoint();update();if(!g.waiting&&typeof deck!=='undefined')deck.close()}}
$('invoke').onclick=()=>{if(!paused&&g.cast()){note(g.magic[0]+' activated');update()}}
const gateInsignia='<svg class="mapMark" viewBox="0 0 40 40"><path fill="#342036" stroke="#29192c" stroke-width="3" d="M5 38V19Q20 -8 35 19V38Z"/><path fill="#e55433" stroke="#ffb448" stroke-width="3" d="M12 37V20Q20 5 28 20V37Z"/><path d="M3 10H12V38H3ZM28 10H37V38H28Z" fill="#604357" stroke="#342036" stroke-width="2"/><path fill="#ffdb7c" d="M20 2L25 8 20 14 15 8ZM15 25L20 19 25 25 20 33Z"/></svg>'
const keepInsignia='<svg class="mapMark" viewBox="0 0 40 40"><path fill="#efd4a3" stroke="#513f48" stroke-width="2" d="M3 37V17H13V9H27V17H37V37Z"/><path fill="#26579b" stroke="#142d57" d="M1 18L8 7 15 18ZM11 10L20 1 29 10ZM25 18L32 7 39 18Z"/><path fill="#47324a" d="M14 37V28Q20 17 26 28V37ZM7 22H10V28H7ZM30 22H33V28H30ZM18 13H22V19H18Z"/></svg>'
function paintRoutes(){
 $('board').dataset.region=g.map
 $('board').style.setProperty?.('--biome',Rune.regions[g.map][4])

 const [, ,grass,road]=Rune.regions[g.map],dir={}
 for(const r of g.routes)r.slice(1).forEach(([a,b],i)=>{const [x,y]=r[i];if(Rune.jumps(r[i],[a,b])){dir[x+','+y]=dir[a+','+b]='◎';return}if(dir[x+','+y]==='◎')return;dir[x+','+y]=a>x?'→':a<x?'←':b>y?'↓':'↑'})
 tiles.forEach((c,i)=>{
 const x=i%Rune.cols,y=Math.floor(i/Rune.cols),key=x+','+y,on=g.pathSet.has(key)
 const shut=g.barred.get(key);c.className='tile '+(on?'path':shut?'shut '+shut:'buildable');c.style.backgroundColor=on?road:grass
 if(on&&x===(g.map===1?Rune.cols-1:0)&&[1,9].includes(y))c.classList.add('portal')
 if(on&&x===(g.map===1?Rune.cols-1:0)&&y===5)c.classList.add('keep')
 c.setAttribute('aria-label',(on?'Path':shut?{hedge:'Thorn hedge',lava:'Lava',water:'Water'}[shut]:'Build tile')+' '+(x+1)+', '+(y+1))
 delete c.dataset.stamp
 const f=g.fieldAt(x,y);if(f){const k=Rune.fieldKinds[f.kind];c.dataset.field=k.mark;c.style.setProperty('--mark',f.el?Rune.elements[f.el].color:k.color);c.setAttribute('aria-label',k.name+' '+(x+1)+', '+(y+1))}else delete c.dataset.field
 const mark=on&&g.scarAt(x,y);if(mark){const k=Rune.scarKinds[mark.no];c.dataset.field=k.mark;c.style.setProperty('--mark',Rune.elements[k.el].color);c.setAttribute('aria-label',k.name+' '+(x+1)+', '+(y+1))}
 c.innerHTML=on?(x===(g.map===1?Rune.cols-1:0)&&[1,5,9].includes(y)?(y===5?keepInsignia:gateInsignia):dir[key]||''):''
 })
}
let attempts=[],livePlan=null,attemptIndex=0
function resetAttempts(){attempts=[];livePlan=null;attemptIndex=0;$('comparison').innerHTML=''}
function launchTraining(wave=10){
 if(!selectedGov)return
 const plan=Rune.practice(selectedGov,veteran,$('mapPick').selectedIndex,wave)
 newGame(plan);note('Training · 20 wood and plenty of gold. Your save is safe.')
}
$('train').onclick=()=>launchTraining()
$('trialWave').innerHTML=Array.from({length:Rune.last},(_,i)=>'<option>Wave '+(i+1)+' · '+Rune.waveInfo(i+1)+'</option>').join('')
$('trialWave').onchange=()=>{
 if(!g?.training||g.active)return
 g.wave=$('trialWave').selectedIndex;resetAttempts();update()
}
$('clearLab').onclick=()=>{if(g?.training&&!g.active){
 const plan=Rune.practice(g.gov,g.veteran,g.map,g.wave+1)
 plan.seed=g.seed;plan.classic=g.classic;plan.unlocked=[...g.unlocked];plan.halls=[...g.halls];plan.picks={...g.picks};plan.wishes=[...g.wishes];plan.wood=g.wood
 restoreLab(plan);note('Field cleared. Last comparison retained.')
}}
$('returnLab').onclick=()=>{if(g?.training){resetAttempts();back();window.scrollTo(0,0)}}
function syncLab(){
 const lab=!!g.training
 $('lab').classList.toggle('hidden',!lab)
 $('save').classList.toggle('hidden',lab)
 $('trialWave').disabled=$('clearLab').disabled=g.active
 if(lab&&$('trialWave').dataset.seed!==g.seed+'/'+!!g.classic){$('trialWave').dataset.seed=g.seed+'/'+!!g.classic;$('trialWave').innerHTML=Array.from({length:Rune.last},(_,i)=>'<option>Wave '+(i+1)+' · '+Rune.waveInfo(i+1,g)+'</option>').join('')}
 if(lab)$('trialWave').selectedIndex=g.wave-(g.active?1:0)
 $('rehearse').disabled=g.done||g.active||g.waiting
 $('rehearse').textContent=lab?'Quick test':'Test run'
 $('abortLab').classList.toggle('hidden',!lab||!g.active)
 if(!lab&&(g.active||g.done))resetAttempts()
 if(lab)$('restartSame').textContent='Restart training'
 else $('restartSame').textContent='Restart with this Governor'
}
function recordAttempt(result,kind,plan){
 if(!result){note('Test could not finish.');return}
 attempts.unshift({...result,kind,num:++attemptIndex,plan});attempts.length=Math.min(2,attempts.length)
 const [a,b]=attempts
 const delta=b?a.leaks-b.leaks:0
 const text=b?(a.loss!==b.loss?(a.loss?'Castle now lost':'Castle now defended'):a.loss?'Both runs lost':delta===0?'Same number of leaks':Math.abs(delta)+(delta<0?' fewer leaks':' more leaks')):'Change your layout and test again.'
 $('comparison').innerHTML='<div class="trialTop"><strong>Wave '+a.wave+' · '+text+'</strong><button id="closeTest" aria-label="Close comparison">×</button></div><div class="results">'+attempts.map((r,i)=>'<article class="'+(r.loss?'failed':'')+'"><small>'+r.kind+' · '+r.num+'</small><b>'+(r.loss?'Castle fell':r.leaks?r.leaks+' leaked':'Flawless')+'</b><span>'+r.kills+' defeated · '+fmt(r.elapsed)+' s</span><span>'+r.investment+' G spent</span>'+(r.plan?'<span>'+r.plan.unlocked.join(' + ')+'</span>':'')+'<span>'+r.damage.toLocaleString('en-US')+' damage</span>'+(r.guardian?'<span>Companion damage · '+r.guardian+'</span>':'')+'<span>Top tower · '+r.leader+'</span>'+(r.breach?'<span>'+r.breach+'</span>':'')+(r.plan?'<button data-restore="'+i+'">Restore layout</button>':'')+'</article>').join('')+'</div><small>Quick test without intervention or Governor spells. Time is in game seconds.</small>'
 if(typeof deck!=='undefined')deck.open('overview');$('comparison').scrollIntoView?.({block:'nearest'})
}
$('comparison').onclick=e=>{
 if(e.target.id==='closeTest')return resetAttempts()
 const b=e.target.closest('[data-restore]')
 if(!b||!g?.training||g.active)return
 const plan=attempts[Number(b.dataset.restore)]?.plan
 if(plan)restoreLab(plan)
}
function restoreLab(plan){
 const previous=attempts,index=attemptIndex,html=$('comparison').innerHTML
 newGame(Rune.copyPlan(plan));attempts=previous;attemptIndex=index;$('comparison').innerHTML=html
}
$('rehearse').onclick=()=>{
 if(!g||g.active||g.done||g.waiting)return
 recordAttempt(Rune.simulate(g),'Quick test',g.training?Rune.copyPlan(g):null)
}
function finishTraining(){
 const before=livePlan,result=Rune.outcome(before,g)
 restoreLab(before)
 recordAttempt(result,'Live',before)
 note('Training wave complete. Your layout is ready again.')
}
$('abortLab').onclick=()=>{if(g?.training&&g.active&&livePlan)restoreLab(livePlan)}
