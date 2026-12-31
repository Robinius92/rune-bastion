// Words in tower texts: their color, and what they mean for this tower in numbers. A tap or the mouse opens the explanation (hud.js).
// Color for the word that names an effect and for its number, in the color of its school. All other text stays plain.
const ink69={Venom:'#93d65f',Fire:'#ff9a55',Frost:'#7fd0ff',Storm:'#c3a9ff',Stone:'#d9b48c',Light:'#ffe07a',Shadow:'#b79ae0',Water:'#5fc3ea',Gold:'#f2bd6a'}
const words69=[
 ['Venom',/\d+% poison damage|[Pp]oison(?:s|ed|ous)? for \d+% damage|\d+% of (?:its|the) (?:strongest )?poison|acid on the ground|[Pp]oison(?:s|ed|ous)?|[Ss]pores?|[Aa]cid/],
 ['Frost',/[Ss]low(?:s|ed)? by \d+%|\d+% slower|[Ss]low(?:s|ed)?|[Ff]r(?:ee|o)ze(?:s|n)?|[Cc]hills?/],
 ['Fire',/ground on fire|burning ground|[Bb]urn(?:s|ing)?|on fire|[Ll]ava|[Ff]lames?|alight/],
 ['Storm',/[Ll]ightning|[Dd]ischarges?/],
 ['Stone',/[Ss]tun(?:s|ned)?(?: for [\d.]+ s)?/],
 ['Light',/[Mm]ark(?:s|ed)?|[Rr]eveals?/],
 ['Shadow',/[Cc]ursed?/],
 ['Water',/[Ss]oak(?:s|ed)?/],
 ['Gold',/\d+ gold/]
]
const every69=new RegExp(words69.map(([,r])=>'(?<!\\w)('+r.source+')(?!\\w)').join('|'),'g')
const pct70=x=>Math.round(x*100)+'%',hit70=t=>t.damage?t.level?g.power(t):t.damage:0
// Fire that stays on the ground: share of a hit per second, seconds. The way and the relic of this run count as well.
function ground70(t,share,secs,name){
 const hot=share*(1+g.trait('fireHeat')),time=secs*Math.max(.3,1+g.trait('fireTime'))*(g.relics.includes(0)?2:1),n=hit70(t)*hot
 return [name,'Stays for '+fmt(+time.toFixed(1))+' s. Every ground enemy on it takes about '+fmt(Math.round(n))+' damage per second, '+pct70(hot)+' of a hit. Armor does not help.\nFires of one tower do not add up, those of different towers do.']
}
function explain70(t,el,word,text,at){
 const L=Rune.limits,w=word.toLowerCase(),before=text.slice(Math.max(0,at-7),at),after=text.slice(at+word.length)
 if(el==='Fire'){
  if(/^ everyone/.test(after)||/^flame|^alight|^on fire/.test(w))return null
  if(w==='burning ground'&&t.minefire&&/^Mines/.test(text))return ground70(t,.15,4,'Burning ground')
  if(t.lava&&(w==='lava'||/lava/i.test(text)))return ground70(t,t.lava[2],t.lava[1],'Lava')
  if(t.burn&&w==='ground on fire')return ground70(t,t.burn[0],t.burn[1],'Burning ground')
  return w==='burning ground'?['Burning ground','Hurts every ground enemy on it, every second. Armor does not help.']:null
 }
 if(el==='Venom'){
  if(w==='acid on the ground'&&t.burn)return ground70(t,t.burn[0],t.burn[1],'Acid on the ground')
  if(/spore|acid/.test(w)||before==='Leaves ')return ['Poison, spores, acid','Each stays on an enemy for 6 s. Two different ones react:\nPoison + spores hold it for 0.7 s.\nSpores + acid leave a toxic cloud for 4 s.\nAcid + poison dissolve its armor for 5 s.\nThen 3.5 s without a reaction. Machines are immune.']
  const n=t.tox&&hit70(t)*t.tox*L.potency
  return ['Poison',(n?'Each hit adds about '+fmt(Math.round(n))+' poison damage. ':'')+'Half of the poison works within 1.5 s, almost all within 5 s.\nIt adds up, ignores armor, stops healing and gets 10% stronger every second, up to double. Machines take half.']
 }
 if(el==='Frost'){
  if(/^fr/.test(w))return ['Frozen','A frozen enemy stands still. '+L.cold+' hits by Frost towers freeze it, champions need '+(L.cold+2)+'. The next hit breaks the ice for '+pct70(L.shatter[0])+' of its full health, bosses '+pct70(L.shatter[1])+'.\nBosses are only slowed.']
  const slow=pct70(.45+g.trait('slowDeep'))
  if(/^chill/.test(w))return ['Chill','Counts as cold. Every cold makes a slowed enemy 3 points slower, at '+L.cold+' it freezes solid.']
  return ['Slow',(/\d/.test(w)?'':'Enemies walk '+slow+' slower. ')+'Slows do not add up, the strongest one counts. On bosses they last half as long.'+(t.element==='Frost'?'\nEvery Frost hit also adds 3 points, up to 15, and at '+L.cold+' hits the enemy freezes.':'')]
 }
 if(el==='Storm'){
  if(!/^disch/.test(w))return null
  const n=hit70(t)/Math.max(.8,Math.min(2,t.rate))*L.volt
  return ['Discharge','Every Storm hit leaves a charge. At '+L.volts+' charges the enemy takes '+(t.element==='Storm'&&n?'at least '+fmt(Math.round(n))+' damage':'extra damage')+', everyone within 1.3 tiles 60% of it.\nThen it cannot be charged for 3 s.']
 }
 if(el==='Stone')return ['Stun','The enemy stands still. Every further stun on the same enemy is shorter. On bosses it lasts a quarter as long, Thaw riders cannot be stunned.']
 if(el==='Light')return /^rev/.test(w)?['Reveal','Some enemies are invisible from afar. Once revealed, every tower can aim at them.']:['Mark','All towers deal '+pct70(.25+g.trait('markPower'))+' more damage to a marked enemy. Light school towers also hit it twice as hard.']
 if(el==='Shadow')return ['Cursed ground','Enemies that die in range of a Shadow tower curse their road tile for the whole run.\n'+Rune.curseAt[0]+' deaths: ground troops walk slower there.\n'+Rune.curseAt[1]+' deaths: hands hold them.\n'+Rune.curseAt[2]+' deaths: a ghost rises in every wave.']
 if(el==='Water')return ['Soaked','The enemy walks 15% slower and takes 25% more damage from Storm and Frost towers.']
 return null
}
// With a tower the words can be tapped. scope tells the texts of one panel apart, so an open explanation survives a redraw.
const tint=(list,t,scope='')=>{const text=Array.isArray(list)?list.join(' '):list
 return text.replace(every69,(m,...a)=>{
  const el=words69[a.findIndex((v,i)=>i<words69.length&&v)][0],at=a[words69.length],from=text.lastIndexOf('. ',at),said=t&&g?explain70(t,el,m,text.slice(from<0?0:from+2),from<0?at:at-from-2):null
  return '<i class="ink69'+(said?' ask70" role="button" tabindex="0" data-word="'+scope+t.id+at+'"'+tip62(said[0],said[1]):'"')+' style="color:'+ink69[el]+'">'+m+'</i>'})}
const armor70=type=>{const a=Rune.armorTable[type];return a?tip62(type+' damage',['Light armor','Heavy armor','Magic armor','Bosses'].map((n,i)=>n+' '+pct70(a[i])).join('\n')):''}
