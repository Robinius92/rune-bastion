// Rune Bastion 5.7 rules. Towers are finished specialists. Wood is the real choice:
// one per boss wave, and every piece closes other doors.
(function(root){
const elements={
Steel:{icon:'⚔️',color:'#9cabb7',name:'Watchtower',elite:'Ballista',damage:17,rate:0.68,range:2.5,cost:65,kind:'physical',desc:'Rapid single-target attacks'},
Fire:{icon:'🔥',color:'#c87542',name:'Ember Cannon',elite:'Solar Mortar',damage:24,rate:1.12,range:2.4,cost:90,kind:'splash',desc:'Area damage'},
Frost:{icon:'❄️',color:'#63b7de',name:'Frost Needle',elite:'Glacier Core',damage:13,rate:0.9,range:2.7,cost:80,kind:'slow',desc:'Slows enemies'},
Storm:{icon:'⚡',color:'#b8a0ed',name:'Storm Spire',elite:'Thunder Obelisk',damage:20,rate:0.83,range:3.1,cost:95,kind:'chain',desc:'Arcs to other enemies'},
Venom:{icon:'☠️',color:'#77a950',name:'Bog Thorn',elite:'Spore Colossus',damage:12,rate:0.7,range:2.5,cost:85,kind:'poison',desc:'Poison deals damage over time'},
Arcane:{icon:'🔮',color:'#9b69b9',name:'Rune Lens',elite:'Aether Prism',damage:30,rate:1.2,range:2.8,cost:100,kind:'arcane',desc:'Ignores armor'},
Stone:{icon:'🪨',color:'#ae9070',name:'Boulder Thrower',elite:'Mountain Fist',damage:37,rate:1.4,range:2.3,cost:100,kind:'stun',desc:'Briefly stuns enemies'},
Light:{icon:'☀️',color:'#e4c86b',name:'Lightkeeper',elite:'Twilight Crown',damage:20,rate:0.85,range:2.7,cost:90,kind:'light',desc:'Extra damage against Shadows'},
Shadow:{icon:'🌘',color:'#73618b',name:'Nightspire',elite:'Void Gate',damage:33,rate:1.05,range:2.5,cost:105,kind:'shadow',desc:'Strong against bosses'},
Wind:{icon:'🌪️',color:'#7eb9b0',name:'Wind Harp',elite:'Sky Lance',damage:16,rate:0.6,range:3.3,cost:85,kind:'air',desc:'Bonus against flyers'},
Water:{icon:'🌊',color:'#3f9fc4',name:'Water Jet',elite:'Leviathan',damage:20,rate:.9,range:2.8,cost:60,kind:'water',desc:'Soaks enemies: Storm and Frost hit harder'},
Jade:{icon:'🐉',color:'#4fae7c',name:'Jade Idol',elite:'Celestial Dragon',damage:22,rate:.85,range:2.7,cost:65,kind:'jade',desc:'Grows stronger with every wave it stands'}
};
// The Wanderer has no element. This stands in for one: every look-up finds it, no list of the twelve shows it.
Object.defineProperty(elements,'Wander',{value:{icon:'✦',color:'#d9c39a',name:'Crossroads',elite:'Crossroads',damage:20,rate:1,range:3,cost:90,kind:'arcane',desc:'No element at first. Joins any four.'}})
const wanders=gov=>gov[1]==='Wander'
// 6.18: what he has learned decides which rule he follows.
const darkSide=['Shadow','Venom','Arcane','Stone','Fire','Storm']
const hueOf=list=>list.length<2?'':list.every(el=>darkSide.includes(el))?'dark':list.some(el=>darkSide.includes(el))?'colorful':'bright'
const hueNames={dark:'Dark',bright:'Bright',colorful:'Colorful'}
// By number of elements learned: share of health and number of souls, force of the second strike, traits taken on and their strength.
const soulShare=[0,0,.2,.25,.25],soulCount=[0,0,1,2,2],soulReach=3,soulChain=3,soulBoss=6
const sparkForce=[0,0,.5,.65,.8],sparkPer=4
const tintCount=[0,0,1,2,2],tintForce=[0,0,1,1,1.3]
const govs=[
['Aldren','Steel','Frost','Light','Stone','Affordable towers and sturdy defenses.'],
['Selyra','Arcane','Storm','Venom','Light','Pierces armor and controls crowds.'],
['Vaelkor','Fire','Stone','Wind','Shadow','Heavy damage against swarms.'],
['Ilyne','Frost','Venom','Arcane','Wind','Slows and wears down enemies.'],
['Torvak','Storm','Fire','Steel','Arcane','Long range and rapid attacks.'],
['Neressa','Venom','Shadow','Frost','Stone','Damage over time and crowd control.'],
['Morvane','Shadow','Light','Storm','Venom','Strong against dangerous single targets.'],
['Aurelia','Light','Wind','Stone','Steel','Flexible defense against special enemies.'],
['Bramm','Stone','Steel','Venom','Fire','Heavy artillery and affordable basic towers.'],
['Zephyra','Wind','Arcane','Fire','Frost','Speed, anti-air and area damage.'],
['Maris','Water','Storm','Frost','Jade','Floods the road and turns the enemy around.'],
['Jinhai','Jade','Water','Fire','Light','Patience, gold and towers that grow old well.'],
['Vesper','Wander','','','','Any four elements, all of them joined.']];
// Two approaches share the last eleven tiles leading back to the keep.
const COLS=17,ROWS=11,MID=5 // the board; MID is the row of the castle
const LAST=50 // waves in a run, classic runs have 40
const lastWave=g=>g?.classic?40:LAST
const finalWave=(g,w)=>w%lastWave(g)===0
const routes=[1,9].map(y=>trace([[0,y],[15,y],[15,MID],[0,MID]]));
const path=routes[0],pathSet=new Set(routes.flat().map(([x,y])=>x+','+y));
function routeFor(w,i){return w<3?0:w%5===0||w%3===0?i%2:w%2;}
const curve20=[[1,1.14],[4,1.52],[8,2.1],[14,2.78],[20,3.2],[26,3.05],[32,2.36],[39,1.58]]
// Playtests showed waves 11 to 30 almost never cost a life. This swell closes the gap.
const swellPoints=[[8,0],[13,1],[24,1],[33,.45],[40,.2]]
function swell(g,w){
 if(w<=8)return 1
 const i=swellPoints.findIndex(p=>p[0]>=w);let k=.2
 if(i>0){const [a,x]=swellPoints[i-1],[b,y]=swellPoints[i];k=x+(y-x)*(w-a)/(b-a)}
 return 1+(g.veteran?.65:.42)*k
}
// 6.0: less gold late in a run, so the late waves are softer as well.
const relief=w=>1-.5*Math.min(1,Math.max(0,(w-8)/18))
// 6.1: all twelve schools have a rule of their own now. Veteran grows tougher with them, in full from wave 20 on.
// 6.5: runs begun on Veteran since then (stern) meet tougher troops, a harder last stretch, double waves and drawn boss pairs.
const isStern=g=>!!(g?.stern&&g.veteran&&!g.classic)
const STERN=[.33,.35] // more health, growing until wave 26, and again on the way from wave 34 to 50
const HUNT=.46 // in place of STERN[0] in runs with the rival: scars make the road easier
const sternness=(w,hunt)=>(1+(hunt?HUNT:STERN[0])*Math.min(1,w/26))*(1+STERN[1]*Math.min(1,Math.max(0,(w-34)/16)))
// 6.17: the abilities added since 6.5 had made Veteran easy again, mostly past wave 30. Runs begun since then (steep) get steadily tougher troops from wave 16 to 42.
const STEEP=1.2
const steepness=w=>1+STEEP*Math.min(1,Math.max(0,(w-16)/26))
const mettle=(g,w)=>(g.veteran?1+.35*Math.min(1,w/20):1)*(isStern(g)?sternness(w,g.hunt)*(g.steep?steepness(w):1):1)
function pressure20(g,w){return basePressure(g,w)*swell(g,w)*relief(w)*mettle(g,w)}
function basePressure(g,w){
 const i=curve20.findIndex(p=>p[0]>=w)
 if(i<0)return basePressure(g,39)
 if(!i)return curve20[0][1]*(g.veteran?1.09:1)
 const [a,x]=curve20[i-1],[b,y]=curve20[i]
 const curve=x+(y-x)*(w-a)/(b-a)
 const ramp=Math.min(1,Math.max(0,(w-3)/10))
 const zone=(g.land>1?[.75,.78,1.05,1.3,.47,1,.66,.9]:[.75,.78,.72,1.5,.83,1.09,1.09,1.02])[g.map||0]
 const normal=1+(curve-1)*(g.adventure?1:.86)*zone*(1+ramp*Math.max(0,w-16)*.013)
 const late=Math.max(0,w-16)/23
 return normal*(1+ramp*(.19+late*.26)+.10*Math.max(0,1-Math.abs(w-9)/6))*(g.veteran?1.09-.045*ramp+.015*late:1)
}
/* ---------- 4.4: every wave has an idea, a wager and an answer ---------- */
// n troops, hp and speed multipliers, gap between spawns, gold per kill, good = schools that answer it.
const themes={
 raid:{name:'Raiding party',tip:'Mixed troops.',good:[]},
 swarm:{name:'Goblin flood',tip:'Almost twice the troops, each with 40% less health.',n:1.9,hp:.6,gap:.52,gold:.55,kind:'normal',good:['Area','Chain']},
 iron:{name:'Iron column',tip:'Heavy armor, slow march. Pierce does a third.',n:.7,hp:1.5,speed:.86,gap:1.25,gold:1.4,kind:'armor',good:['Siege','Magic']},
 sky:{name:'Sky raid',tip:'Almost only flyers. Ground-only towers cannot touch them.',n:1,hp:1.2,kind:'air',good:['Hits air','Anti-air']},
 night:{name:'Night march',tip:'Shadows halve siege and magic.',n:.95,hp:1.05,kind:'shadow',good:['Chaos','Holy']},
 pincer:{name:'Pincer attack',tip:'Pairs from both gates at once.',n:1.1,hp:1.05,both:true,good:['Area','Long range']},
 blitz:{name:'Forced march',tip:'Very fast, less health.',n:1,hp:.88,speed:1.42,good:['Slow','Stop']},
 drums:{name:'War drums',tip:'Drummers make everyone near them 45% faster.',n:1,hp:1.08,role:'Drummer',every:5,good:['Single target','Long range']},
 trolls:{name:'Troll blood',tip:'Wounds close by themselves. Poison, burning ground and marks stop it.',n:.8,hp:1.2,gap:1.15,gold:1.25,regen:.035,good:['Poison','Single target']},
 caravan:{name:'Treasure caravan',tip:'Carriers haul gold. If they escape, they cost no life, but the gold is gone.',n:.95,hp:1.05,role:'Carrier',good:['Single target','Execute']},
 waves:{name:'Three assaults',tip:'Three tight packs with a pause between them.',n:1.15,hp:1.08,packs:3,gap:.5,good:['Area','Chain']},
 riders:{name:'Thaw riders',tip:'Nothing slows, stuns or pushes them.',n:.9,hp:.95,speed:1.12,steady:true,good:['Single target','Area']},
 hunters:{name:'Witch hunters',tip:'Magic does a third.',n:.95,hp:1.05,warded:true,good:['Pierce','Siege','Poison','Chaos']},
 boss:{name:'Boss',tip:'The boss enters last.',good:['Single target','Boss hunter']}
}
// Classic mode: a fixed list. Order, group sizes, toughness, pace and immunities follow the
// wave table of Burbenog TD v2.33, scaled to this game. Names are our own.
const classicWaves=[
 {name:'Stray Hounds',icon:'raid',tip:'No special trait.',n:1.05,hp:1.06,speed:0.95,kind:'normal',good:['Area','Single target']},
 {name:'Footsoldiers',icon:'raid',tip:'No special trait.',n:1.05,hp:1.06,speed:0.97,kind:'normal',good:['Area','Single target']},
 {name:'Bone Archers',icon:'raid',tip:'No special trait.',n:1.05,hp:1.17,speed:1.03,kind:'normal',good:['Area','Single target']},
 {name:'Ogres',icon:'raid',tip:'Tough.',n:0.8,hp:1.48,speed:0.86,kind:'normal',good:['Single target']},
 {name:'Marsh Runners',icon:'raid',tip:'Fast.',n:1.05,hp:1.01,speed:1.17,kind:'normal',good:['Slow']},
 {name:'Harpies',icon:'sky',tip:'Flyers.',n:0.8,hp:1.32,speed:0.90,kind:'air',good:['Hits air','Anti-air']},
 {name:'Kobolds',icon:'raid',tip:'No special trait.',n:1.05,hp:1.06,speed:1.10,kind:'normal',good:['Area','Single target']},
 {name:'Spirit Boars',icon:'raid',tip:'Fast.',n:1.05,hp:1.17,speed:1.14,kind:'normal',good:['Slow']},
 {name:'Gnoll Brutes',icon:'raid',tip:'No special trait.',n:1.05,hp:1.22,speed:0.90,kind:'normal',good:['Area','Single target']},
 {name:'Mud Golems',icon:'raid',tip:'Immune to spells: magic does a third.',n:1.05,hp:1.06,speed:0.90,kind:'normal',warded:true,good:['Siege','Chaos']},
 {name:'Blue Whelps',icon:'sky',tip:'Flyers.',n:1.05,hp:1.26,speed:1.03,kind:'air',good:['Hits air','Anti-air']},
 {name:'Huntresses',icon:'iron',tip:'Heavy armor. Fast.',n:1.05,hp:0.73,speed:1.17,kind:'armor',good:['Siege','Magic','Slow']},
 {name:'Crypt Crawlers',icon:'raid',tip:'No special trait.',n:0.8,hp:1.22,speed:0.97,kind:'normal',good:['Area','Single target']},
 {name:'Red Whelps',icon:'sky',tip:'Flyers.',n:1.05,hp:1.36,speed:1.03,kind:'air',good:['Hits air','Anti-air']},
 {name:'Iron Shredders',icon:'iron',tip:'Heavy armor. Machines: poison works only half as well.',n:0.8,hp:0.86,speed:0.78,kind:'armor',mech:true,good:['Siege','Magic']},
 {name:'Giant Rats',icon:'iron',tip:'Heavy armor. Fast.',n:1.05,hp:0.80,speed:1.14,kind:'armor',good:['Siege','Magic','Slow']},
 {name:'Ghosts',icon:'night',tip:'Magic armor. Invisible from afar until hit or revealed.',n:1.05,hp:0.80,speed:0.92,kind:'shadow',veiled:true,good:['Chaos','Holy','Reveals']},
 {name:'Gargoyles',icon:'sky',tip:'Flyers.',n:0.8,hp:1.27,speed:0.90,kind:'air',good:['Hits air','Anti-air']},
 {name:'Wolf Riders',icon:'raid',tip:'Fast.',n:0.8,hp:1.01,speed:1.14,kind:'normal',good:['Slow']},
 {name:'Water Spirits',icon:'raid',tip:'Tough.',n:1.05,hp:1.38,speed:0.86,kind:'normal',good:['Single target']},
 {name:'Bronze Whelps',icon:'sky',tip:'Flyers.',n:1.05,hp:1.39,speed:1.03,kind:'air',good:['Hits air','Anti-air']},
 {name:'Frost Revenants',icon:'raid',tip:'Fast.',n:1.05,hp:1.12,speed:1.20,kind:'normal',good:['Slow']},
 {name:'Blood Shamans',icon:'raid',tip:'Very fast.',n:0.8,hp:1.06,speed:1.46,kind:'normal',good:['Slow']},
 {name:'Wyverns',icon:'sky',tip:'Flyers.',n:0.8,hp:1.27,speed:1.05,kind:'air',good:['Hits air','Anti-air']},
 {name:'Shadow Wolves',icon:'night',tip:'Magic armor. Invisible from afar until hit or revealed. Fast.',n:1.05,hp:0.98,speed:1.14,kind:'shadow',veiled:true,good:['Chaos','Holy','Reveals','Slow']},
 {name:'Ice Priests',icon:'iron',tip:'Heavy armor.',n:1.05,hp:0.69,speed:1.05,kind:'armor',good:['Siege','Magic']},
 {name:'Battle Golems',icon:'iron',tip:'Heavy armor. Immune to spells: magic does a third.',n:0.8,hp:0.70,speed:1.00,kind:'armor',warded:true,good:['Siege','Chaos']},
 {name:'Bear Druids',icon:'raid',tip:'Tough.',n:0.8,hp:1.48,speed:0.86,kind:'normal',good:['Single target']},
 {name:'Zeppelins',icon:'sky',tip:'Flyers. Machines: poison works only half as well.',n:0.8,hp:1.40,speed:0.97,kind:'air',mech:true,good:['Hits air','Anti-air']},
 {name:'Night Stalkers',icon:'night',tip:'Magic armor. Invisible from afar until hit or revealed.',n:1.05,hp:1.06,speed:1.09,kind:'shadow',veiled:true,good:['Chaos','Holy','Reveals']},
 {name:'Granite Golems',icon:'iron',tip:'Heavy armor. Immune to spells: magic does a third.',n:0.8,hp:0.61,speed:0.83,kind:'armor',warded:true,good:['Siege','Chaos']},
 {name:'Rogue Mages',icon:'night',tip:'Magic armor.',n:1.05,hp:1.13,speed:1.09,kind:'shadow',good:['Chaos','Holy']},
 {name:'Dragon Hawks',icon:'sky',tip:'Flyers.',n:0.8,hp:1.40,speed:1.00,kind:'air',good:['Hits air','Anti-air']},
 {name:'Chaos Riders',icon:'raid',tip:'Fast.',n:0.8,hp:1.12,speed:1.17,kind:'normal',good:['Slow']},
 {name:'Hellcallers',icon:'night',tip:'Magic armor. Immune to spells: magic does a third. Invisible from afar until hit or revealed. Fast.',n:1.05,hp:0.90,speed:1.22,kind:'shadow',warded:true,veiled:true,good:['Chaos','Holy','Siege','Reveals','Slow']},
 {name:'Frost Wyrms',icon:'sky',tip:'Flyers.',n:0.8,hp:1.35,speed:0.94,kind:'air',good:['Hits air','Anti-air']},
 {name:'Steam Tanks',icon:'iron',tip:'Heavy armor. Machines: poison works only half as well.',n:0.8,hp:0.57,speed:0.80,kind:'armor',mech:true,good:['Siege','Magic']},
 {name:'Doom Guards',icon:'raid',tip:'No special trait.',n:1.05,hp:1.17,speed:1.05,kind:'normal',good:['Area','Single target']},
 {name:'Black Dragons',icon:'sky',tip:'Flyers. Immune to spells: magic does a third.',n:0.8,hp:1.13,speed:0.94,kind:'air',warded:true,good:['Hits air','Anti-air','Siege','Chaos']}
]
classicWaves.splice(9,0,...classicWaves.splice(5,1))
classicWaves.splice(0,40,...classicWaves.map((t,i)=>({...t,hp:+(t.hp*(t.kind==='air'?.9:i<4?1:1.18)).toFixed(2),id:'classic'+(i+1),both:i>1,pure:true})))
// Boss waves: every fifth, in classic only the last one.
const bossWave=(g,w)=>g?.classic?finalWave(g,w):w%5===0
// 6.5: from this wave on a Veteran wave carries a second trait. not = waves it would cancel out or make hopeless with.
const doubleFrom=26
const seconds={
 pincer:{name:'both gates',tip:'They also come through both gates at once.',set:{both:true},good:['Long range'],not:['pincer','waves']},
 blitz:{name:'in a hurry',tip:'They also walk 20% faster.',speed:1.2,good:['Slow','Stop'],not:['blitz','iron','riders']},
 drums:{name:'with drummers',tip:'Drummers also make everyone near them 45% faster.',set:{role:'Drummer',every:6},good:['Single target'],not:['drums','caravan','blitz']},
 trolls:{name:'with troll blood',tip:'Their wounds also close by themselves. Poison, burning ground and marks stop it.',set:{regen:.02},good:['Poison'],not:['trolls']},
 riders:{name:'unstoppable',tip:'Nothing slows, stuns or pushes them either.',set:{steady:true},good:['Single target'],not:['riders','blitz']},
 hunters:{name:'magic-proof',tip:'Magic also does only a third.',set:{warded:true},good:['Pierce','Siege','Poison','Chaos'],not:['hunters','night']},
 waves:{name:'in three packs',tip:'They also come in three tight packs.',set:{packs:3},gap:.6,good:['Area'],not:['waves','pincer']}
}
// Traits that switch off what a Governor's own school is about are not drawn for that Governor.
const spared={hunters:['Arcane'],riders:['Arcane','Frost','Wind']}
function doubled(seed,w,id,own){
 const a=themes[id],pool=Object.keys(seconds).filter(k=>!seconds[k].not.includes(id)&&!spared[k]?.includes(own)),k=pool[Math.floor(roll(seed,9100+w)*pool.length)],b=seconds[k]
 return {id,...a,...b.set,second:k,name:a.name+', '+b.name,tip:a.tip+' '+b.tip,speed:(a.speed||1)*(b.speed||1),gap:(a.gap||1)*(b.gap||1),
  good:[...new Set([...a.good,...b.good])].filter(x=>!(k==='hunters'&&x==='Magic')&&!(k==='riders'&&(x==='Slow'||x==='Stop')))}
}
const draws={}
function roll(seed,n){let x=(seed^Math.imul(n+1,0x9E3779B1))>>>0;x=Math.imul(x^x>>>15,0x85EBCA6B)>>>0;x=Math.imul(x^x>>>13,0xC2B2AE35)>>>0;return ((x^x>>>16)>>>0)/4294967296}
// The plan of a run is fixed by its seed, so scouting, saving and test runs all agree.
function themeFor(g,w){
 if(g.classic){const i=(w-1)%40;return i===39?{id:'boss',...themes.boss}:classicWaves[i]}
 const seed=g.seed>>>0,key=seed+':'+w+(isStern(g)?'s'+g.gov?.[1]:'')
 if(draws[key])return draws[key]
 let id='raid'
 if(w%5===0)id='boss'
 else if(w>3){
  const block=Math.floor((w-1)/5),early=['swarm','pincer','blitz','waves'],all=['swarm','iron','sky','pincer','blitz','night','drums','trolls','caravan','waves','riders','hunters']
  const pool=(block<1?early:block<2?all.filter(k=>k!=='sky'):all).map((id,i)=>[roll(seed,block*31+i),id]).sort((a,b)=>a[0]-b[0]).map(a=>a[1])
  const slot=(w-1)%5
  if(block){const last=themeFor(g,w-(slot?1:2)).id;if(!slot&&pool[0]===last)pool.push(pool.shift())}
  id=pool[slot%pool.length]
 }
 return draws[key]=isStern(g)&&w>=doubleFrom&&w%5?doubled(seed,w,id,g.gov?.[1]):{id,...themes[id]}
}
const strikes={
 Steel:{name:'Arrow volley',cost:25,wait:6,radius:1.6,desc:'Hits the area and cracks armor: all towers deal 25% more for 3 s.'},
 Fire:{name:'Meteor',cost:30,wait:8,radius:1.5,desc:'Lands after half a second. Heavy damage and burning ground.'},
 Frost:{name:'Deep freeze',cost:25,wait:8,radius:1.6,desc:'Freezes for 1.4 s, then slows. Bosses are only slowed.'},
 Storm:{name:'Thunderbolt',cost:30,wait:7,radius:1.7,desc:'Hits the strongest enemy hard, four others with half the force.'},
 Venom:{name:'Blight cloud',cost:25,wait:7,radius:1.7,desc:'Strong poison that also stops healing.'},
 Arcane:{name:'Rift',cost:35,wait:9,radius:1.4,desc:'Throws enemies back 3 tiles. Bosses resist.'},
 Stone:{name:'Rockfall',cost:30,wait:9,radius:1.3,desc:'Holds ground troops for 2 s, then slows them.'},
 Light:{name:'Consecration',cost:25,wait:7,radius:2,desc:'Reveals and marks for 5 s. Frees disabled towers nearby.'},
 Shadow:{name:'Reaping',cost:30,wait:8,radius:1.5,desc:'Kills regular enemies below 40% health. Others lose a tenth, bosses 3%.'},
 Wind:{name:'Downburst',cost:25,wait:7,radius:1.9,desc:'Hits flyers hard and stuns them. Pushes ground troops back a little.'},
 Water:{name:'Spring tide',cost:30,wait:8,radius:1.7,desc:'Washes ground troops back 2 tiles and soaks everyone for 8 s.'},
 Jade:{name:'Midas touch',cost:30,wait:9,radius:1.6,desc:'Turns everyone to jade for 1.6 s, bosses only briefly. Whoever dies within 5 s pays double.'}
}
function formation(w){
 if(w%LAST===0)return 'Final escort'
 if(w%5===0)return 'Royal guard'
 if(w<4)return 'Raider captain'
 return ['Royal guard','Armored vanguard',w<10?'Siege column':'Air assault','Siege column','Shadow guard'][w%5]
}
// No flyers before wave 10, so schools without anti-air have time to find a partner.
function squad(...a){const s=troop(...a);if(a[0]<10&&s.kind==='air')s.kind=s.champion?'armor':'normal';return s}
function troop(w,i,total,th,extra=0,final=w%LAST===0){
 if(th?.pure){const champion=!!extra&&[2,Math.floor(total*.3),Math.floor(total*.7)].includes(i);return {champion,kind:th.kind}}
 const base=th?.kind||(th?['normal','armor','normal','air','shadow'][i%5]:w%4===0?'air':w%3===0?'armor':w%7===0?'shadow':'normal')
 const champion=final?(i===4||i===total-4):w%5!==0&&(i===total-1||w>=6&&i===Math.floor(total*.45)||w>=16&&i===1||extra&&[2,Math.floor(total*.3),Math.floor(total*.7)].includes(i))
 const kind=champion?(w<4?'normal':w%5===2?'air':w%5===4?'shadow':'armor'):
  th?.kind?(w>=8&&i%6===3?(base==='air'?'armor':base==='armor'?'normal':'air'):base):th&&w>3&&w%5?base:w>=3&&i%5===3?(base==='air'?'armor':'air'):w>=8&&i%5===1?(base==='armor'?'shadow':'armor'):base
 return {champion,kind}
}
function waveInfo(w,g){
 if(g&&!bossWave(g,w)){const t=themeFor(g,w);return (t.both?'Both gates':routeFor(w,0)!==routeFor(w,1)?'Both gates':routeFor(w,0)?'South gate':'North gate')+' · '+t.name+(shipsIn(g,w)?' + Longships':'')}
 const lane=routeFor(w,0)!==routeFor(w,1)?'Both gates':routeFor(w,0)?'South gate':'North gate';
 return lane+' · '+(w%4===0&&w>=10?'Flyers':w%3===0?'Armored':w%7===0?'Shadow':'Raiders')+(w%5===0?' + Boss':'');
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const bosses=['','Stone Colossus','Broodmother','Frost King','Soul Eater','Stormbringer','Worldbreaker','Twin Lords','The Nameless']
// Who leads each boss wave. Two numbers come together, one through each gate, and share a shield.
const bossPlan=[[1],[2],[3],[4],[5],[6],[7,7],[3,5],[2,6],[8]]
const bossesAt=(g,w)=>g?.classic?[8]:(isStern(g)?pairsOf(g.seed>>>0):bossPlan)[(w/5-1)%bossPlan.length]
// 6.5: waves 15 to 45 bring two bosses each, drawn per run. Never the same pair twice, never the same boss twice in a row.
const pairDraws={}
function pairsOf(seed){
 if(pairDraws[seed])return pairDraws[seed]
 const all=[[7,7]];for(let a=1;a<7;a++)for(let b=a+1;b<7;b++)all.push([a,b])
 const left=all.map((p,i)=>[roll(seed,9300+i),p]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]),out=[[1],[2]]
 while(out.length<9){const i=left.findIndex(p=>!p.some(n=>out.at(-1).includes(n)));out.push(left.splice(Math.max(0,i),1)[0])}
 return pairDraws[seed]=[...out,[8]]
}
const bossName=(g,w)=>[...new Set(bossesAt(g,w))].map(n=>bosses[n]).join(' & ')
const bossNo=(g,e)=>e.no||bossesAt(g,e.w||g.wave)?.[0]||0
const roles=['Healer','Shield','Cloak','Splitter','Ward','Summoner','Berserker','Elemental','Drummer','Carrier']
const roleFor=w=>w<4?'':roles[(w-4)%8]
const maps=[routes,routes.map(route=>route.map(([x,y])=>[COLS-1-x,y])),[1,9].map(y=>{const edge=y===1?0:ROWS-1;return trace([[0,y],[3,y],[3,edge],[7,edge],[7,y],[15,y],[15,MID],[0,MID]])})]
const regions=[
 ['Twin Gates','Two long lanes merge into a shared final stretch.','#749d55','#d7b17d','#217254'],
 ['Westwatch','Mirrored lanes in golden autumn. The castle lies to the east.','#8c9452','#e1b172','#d27432'],
 ['Serpent Pass','Both lanes wind through tight bends. Ground troops slow down in every bend and bunch up there.','#5d9882','#d5c693','#237569'],
 ['Ember Gorge','The lanes cross, then share a causeway through a lava lake. Out there, only four islands can carry a tower.','#724653','#f19b59','#fe6326'],
 ['Fjordwatch','Two icy lanes that meet only at the castle. In some waves longships sail up the fjord between them. Sink one and its whole crew drowns.','#7aaabd','#e7f7ff','#35759c'],
 ['Thorn Spiral','Both gates merge early. Thorn hedges leave little room to build, but there are five runestones. Enemies move 12% faster here.','#397c67','#e0c782','#84d257'],
 ['Twin Coil','Two streams circle the field in opposite directions. At the end of the ring a portal throws them into the center.','#5b4a78','#d9b8ff','#8a5cff'],
 ['The Labyrinth','The longest march. Armored troops and bosses take every loop. All others take a shorter way and skip the last one.','#7a6a48','#f0d39a','#d8963c']
]
// Difficulty shown when picking a map: simulated Veteran win rate in %, in the order of regions. After new measurements only change these numbers.
const mapWins=[39,46,51,51,37,43,42,45]
const mapLevels=[[46,"Easier"],[40,'Average'],[0,'Harder']] // from this win rate on
const mapLevel=i=>{const n=mapLevels.findIndex(([from])=>mapWins[i]>=from);return {rank:n+1,name:mapLevels[n][1]}}
function trace(points){
 let [x,y]=points[0],r=[[x,y]]
 for(const [a,b] of points.slice(1))while(x!==a||y!==b){if(x!==a)x+=Math.sign(a-x);else y+=Math.sign(b-y);r.push([x,y])}
 return r
}
// 6.5: six maps have a new road. Runs saved before that keep the old one (land 1).
const jumps=(p,q)=>Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])>1
function landscape(i,detour,land=2){
 const lanes=[0,1].map(side=>{
 const entry=[[0,1],...(detour?[[1,1],[1,0],[5,0],[5,1]]:[])]
 if(land>1&&i===6)return [...trace([...entry,[14,1],[14,9],[4,9]]),...trace([[12,3],[6,3],[6,5],[0,5]])].map(([x,y])=>[x,side?ROWS-1-y:y]) // through a portal
 const bends=land>1&&i===3?[[10,1],[10,9],[15,9],[15,5],[0,5]]:i===6?[[14,1],[14,9],[6,9],[6,4],[12,4],[12,6],[3,6],[3,5],[0,5]]:
 i===7?[[4,1],[4,9],[8,9],[8,1],[12,1],[12,9],[16,9],[16,5],[0,5]]:
 i===3?[[8,1],[8,7],[15,7],[15,5],[0,5]]:
 i===4?[[7,1],[7,3],[11,3],[11,0],[16,0],[16,4],[0,4],[0,5]]:
 [[12,1],[12,5]]
 return trace([...entry,...bends]).map(([x,y])=>[x,side?ROWS-1-y:y])
 })
 if(i===5)for(const r of lanes)r.push(...trace([[12,5],[16,5],[16,10],[8,10],[8,6],[3,6],[3,5],[0,5]]).slice(1))
 return lanes
}
const oldMaps=[...maps]
for(let i=3;i<8;i++)oldMaps.push(landscape(i,false,1))
maps[2]=[0,1].map(side=>trace([[0,1],[2,1],[2,3],[4,3],[4,0],[6,0],[6,3],[8,3],[8,0],[10,0],[10,3],[12,3],[12,1],[15,1],[15,5],[0,5]]).map(([x,y])=>[x,side?ROWS-1-y:y]))
for(let i=3;i<8;i++)maps.push(landscape(i,false))
// The Labyrinth has a short way as well: it leaves out the last loop. Armored troops and bosses take the long one.
const shortWay=detour=>[0,1].map(side=>trace([[0,1],...(detour?[[1,1],[1,0],[5,0],[5,1]]:[]),[4,1],[4,9],[8,9],[8,1],[16,1],[16,5],[0,5]]).map(([x,y])=>[x,side?ROWS-1-y:y]))
// Fjordwatch: longships sail up the fjord between the lanes.
const fjord=trace([[16,5],[0,5]])
const shipsIn=(g,w)=>g?.map===4&&g.land>1&&w>=10&&w%3===1&&!bossWave(g,w)
// Serpent Pass: ground troops slow down in every bend.
const bends=new Set(maps[2].flatMap(r=>r.filter((p,i)=>i&&i<r.length-1&&r[i-1][0]!==r[i+1][0]&&r[i-1][1]!==r[i+1][1])).map(p=>p.join()))
// Tiles beside the road where nothing can be built.
const barriers={hedge:'Thorn hedge. Nothing can be built here.',lava:'Lava. Only the islands can carry a tower.',water:'The fjord. Longships sail here.'}
const islands=[[3,4,'rune'],[7,4,'high'],[5,6,'high'],[8,6,'rune']]
const barred=[,,,new Map(),new Map(),new Map()]
for(let x=2;x<10;x++)for(const y of [3,4,6,7])if(!islands.some(p=>p[0]===x&&p[1]===y))barred[3].set(x+','+y,'lava')
for(let x=1;x<COLS;x++)barred[4].set(x+',5','water')
const noGround=new Map(),barredOn=(map,land=2)=>land>1&&barred[map]||noGround
function setupMap(g,i=0,land=2){
 if(!maps[i])i=0
 g.map=i;g.land=land;g.routes=i>=3&&g.detour?landscape(i,true,land):(land>1?maps:oldMaps)[i]
 g.pathSet=new Set(g.routes.flat().map(p=>p.join(',')))
 g.shortcut=i===7&&land>1?shortWay(g.detour):null;g.barred=barredOn(i,land)
}
// Special tiles: the same five places on every run of a map. Two are high ground, two are runestones, one is a spring.
const fieldKinds={
 high:{name:'High ground',text:'Combat towers here see 25% further.',mark:'▲',color:'#e8d2a0'},
 rune:{name:'Runestone',text:'towers here deal 30% more damage.',mark:'✦',color:'#ffd86a'},
 spring:{name:'Mana spring',text:'Combat towers here attack 20% faster.',mark:'≈',color:'#7fe0ff'}}
const fieldPlaces=[[],[],[]]
function fieldsOf(map,land=2){
 if(fieldPlaces[land][map])return fieldPlaces[land][map]
 if(land>1&&map===3)return fieldPlaces[land][map]=[...islands,[12,3,'spring']].map(([x,y,kind])=>({x,y,kind}))
 const lanes=(land>1?maps:oldMaps)[map].flat(),all=map>=3?[...lanes,...landscape(map,true,land).flat()]:lanes,shut=barredOn(map,land),taken=new Set(all.map(p=>p.join())),free=[]
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
  if(taken.has(x+','+y)||shut.has(x+','+y)||(map===1?x>COLS-3:x<2))continue
  const near=lanes.filter(([a,b])=>Math.hypot(a-x,b-y)<=2.6).length,wide=lanes.filter(([a,b])=>Math.hypot(a-x,b-y)<=3.6).length
  if(near>1)free.push({x,y,near,wide,spin:roll(4242+map,y*COLS+x)})
 }
 const out=[],top=Math.max(...free.map(f=>f.near)),far=Math.max(...free.map(f=>f.wide-f.near))
 const take=(kind,score)=>{
  for(const gap of [3.1,2.2,1.5,.5]){
   const best=free.filter(f=>out.every(o=>Math.hypot(o.x-f.x,o.y-f.y)>=gap)).sort((a,b)=>score(b)-score(a))[0]
   if(best){out.push({x:best.x,y:best.y,kind});return}
  }
 }
 // High ground pays off a step back from the road, runes and springs sit at good but not perfect corners.
 const high=f=>(f.wide-f.near)/far+f.spin*.35-Math.abs(f.near/top-.55),good=f=>-Math.abs(f.near/top-.74)*2+f.spin*.5
 take('high',high);take('rune',good);take('spring',good);take('high',high);take('rune',good)
 // Thorn Spiral: little room to build, but every special tile is a runestone.
 if(land>1&&map===5)for(const f of out)f.kind='rune'
 return fieldPlaces[land][map]=out
}
{const spots=new Set(fieldsOf(5).map(f=>f.x+','+f.y)),road=new Set([...maps[5],...landscape(5,true)].flat().map(p=>p.join()))
 for(let x=1;x<COLS;x++)for(let y=0;y<ROWS;y++){const k=x+','+y;if((x*7+y*5+(x*y)%3)%3===0&&!road.has(k)&&!spots.has(k))barred[5].set(k,'hedge')}}
// Extra rules a Governor earns by winning. Each level keeps all the ones before it.
const ascents=[
 ['Hardened','Enemies have 10% more health.'],
 ['Warlords','Bosses have 25% more health.'],
 ['Lean start','You begin with 200 gold.'],
 ['Forced march','Enemies walk 6% faster.'],
 ['Cracked walls','You begin with 15 lives.'],
 ['Guild prices','Upgrades cost 12% more.'],
 ['Endless ranks','Waves are 15% larger.'],
 ['The Nameless wakes','Enemies have 10% more health again, the last boss 50% more.']]
const relics=[
 ['Dragonheart','Burning ground lasts twice as long.'],['Royal Seal','+40 gold after each wave.'],['Bloodstone','+20% damage, immediately lose 4 lives.'],['Silver Branch','Gain 1 wood now.'],['Moon Sickle','+25 mana per wave.'],['Griffin Feather','+35% damage against flyers.'],['Hunting Horn','+25% damage against bosses.'],['Hourglass','Enemies move 8% slower.'],['Iron Crown','+15% damage against armored enemies.'],['Spring Water','Gain 1 life after each wave, up to 25.'],['Comet','+12% Chaos damage.'],['Dawn','+10% damage against all enemies.']
]
const spells={
 Steel:['Arrow Rain','Takes 24% of their full health from all enemies, bosses 6%.'],
 Light:['Solar Judgment','Marks all enemies for 10 s and reveals the invisible.'],
 Arcane:['Time Warp','Throws all enemies back four tiles, bosses one, and slows them for 6 s.'],
 Stone:['Earthsplitter','Stuns ground troops for 4 s, bosses only briefly.'],
 Frost:['Ice Age','Slows all enemies for 10 s, bosses for 5.'],
 Fire:['Inferno','Sets the ground beneath every enemy on fire for 2 s.'],
 Storm:['Storm Verdict','Takes 45% of their full health from the five strongest enemies, bosses 11%.'],
 Venom:['Spore Flood','Poisons all enemies for about 20% of their full health, bosses 5%.'],
 Wind:['Wind Wall','Takes 65% of their full health from flyers and throws everyone else back two tiles.'],
 Shadow:['Soul Reaper','Kills regular enemies below 60% health. Bosses lose 12%.'],
 Water:['The Great Flood','Washes all ground troops back three tiles and soaks everyone for 10 s.'],
 Wander:['Crossroads','Learn elements first: they decide what it does.'],
 Jade:['Mandate of Heaven','Takes 15% of its full health from every enemy, bosses 4%. Whoever dies within 8 s pays double.']
}
const hueSpells={
 '':['Crossroads','Gives every enemy the touch of the element you know.'],
 dark:['All Souls','Takes 25% of their full health from enemies hit by two of your elements, 10% from all others. Bosses lose a quarter of that.'],
 bright:['High Noon','For 4 s every tower strikes as if it held a spark.'],
 colorful:['Crossroads','Gives every enemy the touch of each of your elements, far stronger than from a tower.']
}
/* ---------- roster: three towers per school plus four behind its hall (choose two), ultimates, 21 hybrids ---------- */
// Hall towers with a power of their own:
// drag tiles reeled in  squad/stand/muster soldiers, enemy-seconds they last, s to replace  lava [tiles, s, share per s]
// shatter [radius, share of the dead's health]  cloud [radius, s, targets]  plague [neighbours, radius, share]
// hole [radius, s]  roll tiles  lift [radius, s]  bless free strikes  quick faster per level
// mode shot (default) | pulse (everything in range) | aura | pet | hold | gold.  hits g ground, a air, b both.
// splash [radius, share]  chain [targets, share]  pierce [targets, share]  multi n  ramp [per hit, max]
// tox [share, from hit on]  burn [share per s, s]  slow s  stun [every, s]  back [every, tiles]
const armorTable={Pierce:[1.35,.35,1,.6],Siege:[.9,1.5,.5,.8],Magic:[1,1.25,.5,.8],Chaos:[1,1,1,1],Holy:[.9,.9,1.8,.9]}
const roster={
 Steel:[
  {name:'Crossbow Post',cost:40,damage:23,rate:.8,range:3.1,type:'Pierce',hits:'b'},
  {name:'Barracks Gate',model:'Barracks',cost:70,damage:52,rate:.8,range:1.6,type:'Pierce',hits:'g',notch:[.1,.3,3]},
  {name:'War Banner',model:'Command Post',cost:95,range:1.6,mode:'aura',aura:{rate:.2}},
  {name:'Siege Crossbow',cost:300,damage:195,rate:2,range:4.1,type:'Pierce',hits:'b',drag:1.8},
  {name:'Cannon Battery',model:'Siege Battery',cost:350,damage:290,rate:1.7,range:4.8,near:1.6,type:'Siege',hits:'g'},
  {name:'Sky Harpoon',model:'Harpoon',cost:310,damage:150,rate:1.2,range:4.3,type:'Pierce',hits:'a',stun:[1,.6]},
  {name:'Drill Hall',model:'Drill Hall',cost:320,damage:42,rate:1,range:2,type:'Pierce',hits:'g',mode:'squad',squad:3,stand:11,muster:5}],
 Fire:[
  {name:'Brazier',cost:65,damage:7,rate:.35,range:2.3,type:'Magic',hits:'g'},
  {name:'Flame Vent',model:'Magma Vent',cost:95,damage:16,rate:.4,range:2.1,type:'Magic',hits:'b',mode:'pulse',jets:.55},
  {name:'Ember Mortar',model:'Powder Keg',cost:110,damage:26,rate:1.2,range:2.6,type:'Siege',hits:'g',fan:.62,burn:[.5,3]},
  {name:'Magma Cannon',cost:360,damage:165,rate:5,range:2.6,type:'Siege',hits:'g',mode:'cast',spell:'lava',lava:[6,4,.32]},
  {name:'Phoenix Roost',model:'Dragon Roost',cost:410,damage:84,rate:1.1,range:3,type:'Magic',hits:'b',homing:.5},
  {name:'Hellmouth',model:'Hellmouth',cost:380,damage:290,rate:7,range:2.1,type:'Magic',hits:'b',mode:'cast',spell:'devour',quick:.25},
  {name:'Mine Layer',model:'Mine Layer',cost:330,damage:260,rate:4,range:2.3,type:'Siege',hits:'g',mode:'mine',splash:[.8,.8],mines:5,blaze:2}],
 Frost:[
  {name:'Ice Shard',cost:55,damage:13,rate:.8,range:2.7,type:'Magic',hits:'b',slow:1.7},
  {name:'Winter Bell',model:'Winter Bell',cost:100,damage:10,rate:1.5,range:1.7,type:'Magic',hits:'b',mode:'pulse',slow:1.6},
  {name:'Icebreaker',model:'Icebreaker',cost:95,damage:34,rate:.95,range:2.5,type:'Pierce',hits:'g',vsSlow:2.2},
  {name:'Glacier',cost:340,damage:108,rate:1.1,range:2.8,type:'Magic',hits:'b',splash:[1.1,.5],stun:[4,.9]},
  {name:'Hail Dome',model:'Snowblind',cost:270,damage:108,rate:1.1,range:3.6,type:'Pierce',hits:'a',splash:[1.4,.8],slow:2},
  {name:'Frost Lance',model:'Frost Lance',cost:360,damage:105,rate:1.4,range:3.7,type:'Pierce',hits:'b',slow:2,shatter:[1.5,.2]},
  {name:'Deep Cold',model:'Deep Cold',cost:330,damage:70,rate:8,range:2.8,type:'Magic',hits:'b',mode:'cast',spell:'freeze',last:1.8,slow:4}],
 Storm:[
  {name:'Spark Coil',cost:70,damage:14,rate:.85,range:3,type:'Magic',hits:'b',chain:[2,.65],wild:4},
  {name:'Storm Rod',model:'Lightning Rod',cost:115,damage:50,rate:1.7,range:4.8,type:'Magic',hits:'b',wild:10},
  {name:'Conductor',model:'Relay',cost:90,damage:23,rate:.8,range:2.7,type:'Magic',hits:'b',pack:[.3,3],wild:4},
  {name:'Tempest Spire',cost:360,damage:60,rate:7,range:3.6,type:'Magic',hits:'b',mode:'cast',spell:'cloud',cloud:[1.4,6,3],wild:4},
  {name:'Static Field',model:'Static Field',cost:420,damage:56,rate:.9,range:2,type:'Magic',hits:'b',mode:'pulse',wild:4},
  {name:'Thunderhead',model:'Thunderhead',cost:390,damage:370,rate:4,range:20,type:'Magic',hits:'b',wild:4,global:true},
  {name:'Capacitor',model:'Capacitor',cost:350,damage:165,rate:1.8,range:3.2,type:'Magic',hits:'b',charge:[.12,2],wild:4}],
 Venom:[
  {name:'Bog Thorn',cost:55,damage:5,rate:.75,range:2.6,type:'Pierce',hits:'b',tox:2.4},
  {name:'Spore Bed',model:'Spore Bed',cost:100,damage:3,rate:1.2,range:1.7,type:'Pierce',hits:'b',mode:'pulse',tox:2.8},
  {name:'Catalyst',model:'Catalyst',cost:95,damage:16,rate:.9,range:2.5,type:'Siege',hits:'b',vsTox:2,blight:4},
  {name:'Plague Cauldron',cost:350,damage:18,rate:1.1,range:2.8,type:'Pierce',hits:'b',splash:[1.1,.7],tox:1.9,plague:[2,1.9,.3]},
  {name:'Wyrm Nest',model:'Plague Cart',cost:390,damage:34,rate:.8,range:3.1,type:'Pierce',hits:'b',tox:1.9,slow:1.6,gorge:[1.3,.2]},
  {name:'Serpent Pit',model:'Serpent Pit',cost:380,damage:22,rate:.9,range:0,type:'Pierce',hits:'b',mode:'pet',pet:'a giant snake',tox:2.3},
  {name:'Acid Spitter',model:'Acid Spitter',cost:360,damage:56,rate:1.1,range:3,type:'Siege',hits:'b',splash:[1,.7],crack:[.25,4]}],
 Arcane:[
  {name:'Rune Eye',cost:70,damage:34,rate:.75,range:2.8,type:'Magic',hits:'b',ramp:[.25,2.5]},
  {name:'Mana Well',model:'Mana Well',cost:100,damage:16,rate:1,range:2.5,type:'Magic',hits:'b',mana:5},
  {name:'Hexing Prism',model:'Null Prism',cost:110,rate:7,range:2.8,hits:'b',mode:'cast',spell:'hex',prey6:1,last:4},
  {name:'Void Prism',cost:370,damage:65,rate:8,range:3.2,type:'Chaos',hits:'b',mode:'cast',spell:'hole',hole:[2.2,3]},
  {name:'Time Gate',model:'Chrono Gate',cost:340,rate:8,range:3.2,hits:'b',mode:'cast',spell:'rewind',prey6:4,last:3},
  {name:'Arcane Barrage',model:'Barrage',cost:360,damage:65,rate:.9,range:3,type:'Magic',hits:'b',multi:5},
  {name:'Leyline Obelisk',model:'Leyline',cost:370,damage:162,rate:1,range:3.2,type:'Magic',hits:'b',ley:1}],
 Stone:[
  {name:'Boulder Thrower',cost:60,damage:52,rate:2.2,range:2.5,type:'Siege',hits:'g',splash:[1.1,.6]},
  {name:'Gold Mine',model:'Gold Mine',cost:160,mode:'gold',gold:20,max:2,range:0},
  {name:'Rampart',model:'Rampart',cost:100,range:1.5,mode:'hold',hits:'g',rate:4.5,hold:1.4},
  {name:'Avalanche',cost:360,damage:290,rate:6.5,range:2.7,type:'Siege',hits:'g',mode:'cast',spell:'boulder',roll:8,crack:[.2,3]},
  {name:'Golem Forge',model:'Golem Foundry',cost:400,damage:170,rate:2,range:0,type:'Siege',hits:'g',mode:'pet',stun:[1,.6],stomp:[1,.5]},
  {name:'Trebuchet',model:'Sky Catapult',cost:330,damage:290,rate:4.5,range:6,near:2.4,type:'Siege',hits:'g',splash:[2,.8],stun:[1,.8],crowds:true},
  {name:'Great Wall',model:'Great Wall',cost:340,rate:9,range:2,hits:'g',mode:'wall',stand:16}],
 Light:[
  {name:'Lightkeeper',cost:65,damage:14,rate:.8,range:2.7,type:'Holy',hits:'b',reveal:true},
  {name:'Guardian Shrine',model:'Guardian Shrine',cost:120,range:1.6,mode:'aura',aura:{damage:.15}},
  {name:'Sun Beacon',model:'Beacon',cost:90,rate:3.5,range:3.2,hits:'b',mode:'cast',spell:'flare',prey6:3,last:4},
  {name:'Dawn Lance',cost:360,damage:80,rate:1,range:3.4,type:'Holy',hits:'b',glint:[3,.65]},
  {name:'Sanctum',model:'Sanctum',cost:420,range:0,mode:'bless',bless:1,heal:5,max:1},
  {name:'Judgement Spire',model:'Judgement',cost:360,damage:100,rate:1.2,range:3.3,type:'Holy',hits:'b',opener:[.7,2.2]},
  {name:'Reliquary',model:'Reliquary',cost:380,range:0,mode:'ward',ward:1,max:1}],
 Shadow:[
  {name:'Nightspire',cost:65,damage:21,rate:.9,range:2.6,type:'Chaos',hits:'b'},
  {name:'Graveyard',model:'Graveyard',cost:95,damage:22,rate:1,range:2.3,type:'Chaos',hits:'b',mode:'grave',souls:4},
  {name:'Blood Altar',model:'Blood Altar',cost:105,damage:34,rate:1.1,range:2.5,type:'Chaos',hits:'b',exec:.18},
  {name:'Soul Furnace',cost:370,damage:80,rate:1,range:2.9,type:'Chaos',hits:'b',feast:[.015,.9]},
  {name:'Doom Obelisk',model:'Curse Spire',cost:400,damage:270,rate:2,range:3.4,type:'Chaos',hits:'b',bossX:2},
  {name:'Crypt',model:'Crypt',cost:350,damage:52,rate:.9,range:3.2,type:'Chaos',hits:'b',mode:'thrall',thralls:3,last:9},
  {name:'Death Bell',model:'Death Bell',cost:380,damage:36,rate:1,range:2,type:'Chaos',hits:'b',mode:'pulse',exec:.14}],
 Wind:[
  {name:'Wind Harp',cost:60,damage:10,rate:.25,range:3.1,type:'Pierce',hits:'b',airX:2},
  {name:'Vortex',model:'Vortex',cost:100,damage:12,rate:.5,range:1.8,type:'Pierce',hits:'b',mode:'pulse',back:[10,1]},
  {name:'Sky Net',model:'Sky Net',cost:85,damage:22,rate:.45,range:3.2,type:'Pierce',hits:'a',splash:[1.1,.8],stun:[3,.5]},
  {name:'Cyclone',cost:350,damage:100,rate:7,range:3.4,type:'Pierce',hits:'b',mode:'cast',spell:'twister',lift:[1.4,2.4]},
  {name:'Slipstream',model:'Slipstream',cost:330,range:2.1,mode:'aura',aura:{range:.2,rate:.15}},
  {name:'Gale Cannon',model:'Gale Cannon',cost:340,damage:60,rate:.4,range:2.9,type:'Pierce',hits:'b',splash:[1,.6],back:[11,1]},
  {name:'Eagle Aerie',model:'Eagle Aerie',cost:390,damage:50,rate:.45,range:0,type:'Pierce',hits:'b',mode:'pet',pet:'an eagle',airX:2.1}],
 Water:[
  {name:'Water Jet',cost:60,damage:15,rate:.45,range:2.8,type:'Siege',hits:'b',splash:[.6,.6]},
  {name:'Geyser',model:'Geyser',cost:100,damage:100,rate:5,range:2.6,type:'Siege',hits:'b',mode:'cast',spell:'geyser',geyser:[1,1.1]},
  {name:'Weir',model:'Weir',cost:90,range:1.7,mode:'flood',hits:'g',flood:.3},
  {name:'Breaker',cost:360,damage:150,rate:8,range:3,type:'Siege',hits:'g',mode:'cast',spell:'surf',surf:4},
  {name:'Kraken Basin',model:'Kraken Basin',cost:390,damage:64,rate:.5,range:2.4,type:'Siege',hits:'b',mode:'grasp',arms:3,squeeze:3},
  {name:'Rainmaker',model:'Rainmaker',cost:340,damage:13,rate:13,range:20,global:true,type:'Magic',hits:'b',mode:'cast',spell:'downpour',down:7},
  {name:'Mirror Lake',model:'Mirror Lake',cost:380,range:1.7,mode:'mirror',mirror:.45}],
 Jade:[
  {name:'Jade Idol',cost:65,damage:20,rate:.85,range:2.7,type:'Magic',hits:'b',coin:1},
  {name:'Temple Gong',model:'Temple Gong',cost:105,damage:20,rate:1.4,range:1.8,type:'Magic',hits:'b',mode:'pulse',daze:[4,1]},
  {name:'Bonsai Garden',model:'Bonsai Garden',cost:95,range:1.6,mode:'garden',garden:[.03,.45]},
  {name:'Dragon Shrine',cost:380,damage:100,rate:10,range:3.2,type:'Magic',hits:'b',mode:'cast',spell:'dragon'},
  {name:'Scales of Fate',model:'Scales of Fate',cost:370,rate:5,range:3.3,hits:'b',mode:'cast',spell:'weigh',weigh:.2,prey6:2},
  {name:'Toll Gate',model:'Toll Gate',cost:300,range:1.7,mode:'toll',hits:'b',toll:2,max:1},
  {name:'The Old Master',model:'Old Master',cost:400,rate:7,range:3.6,hits:'b',mode:'cast',spell:'master',insight:.3}]
}
// What a school is good at, all of its towers are good at, and all of them pay for it.
// Hybrids, triples and ultimates are free of both: they are the reward for combining.
// 6.12: what each boss leaves where it falls. els: schools whose ground makes it twice as strong. k is 1 or 2.
const soilReach=2.6,soilGold=600
const scarKinds={
 1:{name:'Rubble hill',el:'Stone',mark:'▲',els:['Stone','Steel'],text:k=>k>1?'The two nearest building tiles are now high ground.':'The nearest building tile is now high ground.'},
 2:{name:'Brood nest',el:'Venom',mark:'☣',els:['Venom','Jade'],text:k=>'Poisons ground troops that walk over it.'},
 3:{name:'Lasting ice',el:'Frost',mark:'❄',els:['Frost','Water'],text:k=>'Ground troops walk '+25*k+'% slower here.'},
 4:{name:'Soul rift',el:'Shadow',mark:'◉',els:['Shadow','Light'],text:k=>'Enemies that die within 2 tiles give '+50*k+'% more gold.'},
 5:{name:'Storm cloud',el:'Storm',mark:'ϟ',els:['Storm','Wind'],text:k=>'Lightning strikes an enemy below it every '+4/k+' s, flyers too.'},
 6:{name:'Crater',el:'Fire',mark:'◍',els:['Fire','Arcane'],text:k=>'Every ground enemy stumbles here once and stops for '+(k>1?'1.4':'0.7')+' s.'},
 7:{name:'Broken banners',el:'Light',mark:'⚑',els:[],text:k=>'Towers within 2 tiles attack '+10*k+'% faster.'}
}
const scarHint=no=>{const s=scarKinds[no];return s?s.name+'. '+s.text(1)+(s.els.length?' Twice as strong on '+s.els.join(' or ')+' ground.':' Twice as strong where the ground of two schools meets.'):''}
// 6.12: the rival. He comes back, each time with a scar that guards him against the school that hurt him most.
const rivalWaves=[12,24,36,48],rivalNames=['Varkas','Morgrun','Skarn','Ulfgar','Drozha','Hakkon'],fleeAt=.35,scarGuard=.35
const rivalSkills=['','Walks faster.','Protects enemies behind him.','Calls reinforcements.']
// What the wave preview says about him.
function rivalText(g,w){
 if(!g.hunt||!rivalWaves.includes(w))return ''
 const s=g.rival.scars,last=w===rivalWaves.at(-1)
 return rivalName(g)+(w===rivalWaves[0]?', your rival':' returns')+'. '+(s.length?'Takes '+Math.round(scarGuard*100)+'% less damage from '+s.join(', ')+'. '+rivalSkills.slice(1,1+s.length).join(' ')+' ':'')+(last?'This time he fights to the death. His hoard: '+rivalGold(w)+' gold.':'Below '+Math.round(fleeAt*100)+'% health he flees and drops '+rivalGold(w)+' gold.')+' If he gets through, he costs 2 lives.'
}
const rivalName=g=>rivalNames[Math.floor(roll(g.seed>>>0,7700)*rivalNames.length)],rivalGold=w=>w===rivalWaves.at(-1)?600:40+3*w
// 6.15: five titles, each given once per run to the first tower that does the deed. A tower carries one at most.
// count: what has to be reached, fits: which towers can earn it, need: the number.
const paced=['shot','pulse','cast','mine','wall','squad','grasp','hold'],lastThird=2/3
const titles={
 slayer:{name:'Giant Slayer',color:'#ff6a3a',count:'bosses',need:2,deed:'Be the first tower to kill 2 bosses.',text:'25% more damage to bosses and champions.',fits:t=>t.damage>0},
 reaper:{name:'Reaper',color:'#c060ff',count:'kills',need:60,deed:'Be the first tower to kill 60 enemies.',text:'Every kill halves the wait for its next attack.',fits:t=>t.damage>0&&paced.includes(t.mode)},
 sky:{name:'Sky Hunter',color:'#7fd0ff',count:'flyers',need:25,deed:'Be the first tower to kill 25 flyers.',text:'Its hits pull flyers to the ground for 2 s, where every tower can hit them.',fits:t=>t.damage>0&&t.hits!=='g'},
 gate:{name:'Gatekeeper',color:'#ffd870',count:'gate',need:10,deed:'Be the first tower to kill 10 enemies on the last third of the road.',text:'Once per wave, when an enemy is 2 tiles from the castle, it holds that enemy and all others within 1.5 tiles for 2 s.',fits:t=>t.damage>0},
 banner:{name:'Standard Bearer',color:'#7dffb0',count:'troop',need:150,deed:'Be the first tower whose aura helps with 150 kills.',text:'Its aura reaches 1 tile further.',fits:t=>!!(t.aura||t.garden)&&!t.global}
}
// 6.12: arrangements that wake something great. The game only gives the hint until one has been found.
const legends={
 circle:{name:'Stone circle',el:'Stone',hint:'Stone and jade like to stand around an empty place.',how:'Four Stone or Jade towers, one on each side of a free building tile.',text:'A menhir rises in the middle. Every 10 s it holds all ground troops within 3.5 tiles for 1.5 s.'},
 arrow:{name:'Star arrow',el:'Steel',hint:'Five hunters of steel or wind, shoulder to shoulder.',how:'Five Steel or Wind towers touching in one straight line, diagonals included.',text:'Every 12 s an arrow crosses the whole map along their line and hits everyone on it, flyers too. Hits harder every wave.'},
 sun:{name:'Black sun',el:'Shadow',hint:'Night, with dawn at the same distance on both sides.',how:'A Shadow tower exactly halfway between two Light towers, up to 4 tiles from each.',text:'Once per wave, when the road is full, an eclipse marks and reveals all enemies for 8 s.'},
 nest:{name:'Dragon nest',el:'Fire',hint:'Three fires keep a runestone warm.',how:'Three Fire towers next to the same runestone, corners included.',text:'A young dragon flies along the road every 15 s and burns everyone below. Hits harder every wave.'}
}
// Cursed ground: deaths on one road tile until it slows, grasps, and sends a ghost.
const curseAt=[12,42,85]
// Fire: the road remembers heat.  Frost: cold adds up on the enemy.  Water: overlapping ranges make a current.
const hotAt=2,burnAt=4,eruptAt=7,coldAt=5,whirlEvery=10,drift=.92
const voltsAt=5,runesAt=10
// Frost: what breaking ice takes from the enemy, from bosses, and what the shards take from neighbors.
const shatterAt=[.15,.02,.05],pc6=x=>Math.round(x*100)+'%'
// 6.11: tall schools raise a few towers to level IV, as dear as everything before it. Wide schools live from numbers:
// their own towers never pay the surcharge and do not count for it, and a crowd of them unlocks rules.
const quickly={name:'Quick return',set:{swift:.6},text:['Casts again 40% sooner.']}
const tall={
 Shadow:t=>t.damage?{name:'Death sentence',set:{doom:2,mourn:2},text:['Finishes regular enemies at twice the health it did before.','Each enemy it finishes that way counts as 2 more deaths for the cursed ground.']}:null,
 Jade:t=>t.damage?{name:'Ageless',set:{ageless:true,patina:[.08,1.6]},text:['Fully awake at once.','Gains 8% damage for every wave it stands, up to 160%.']}:t.mode==='cast'?quickly:null,
 Stone:t=>t.damage?{name:'Aftershock',set:{tremor:[.7,1.3,.5]},text:['The ground shakes again 0.7 s after a blow: everyone within 1.3 tiles takes half of its damage and is stunned once more.']}:null,
 Arcane:t=>t.mode==='cast'?quickly:{name:'Perfect recall',set:{carry:1,deepen:1.5},text:['Keeps its whole bonus when it changes targets, and the bonus grows half as high again.',...(t.name==='Rune Eye'?['With Long memory it also starts every wave with half of its bonus.']:[])]}
}
// From level III on the fighting towers of a tall school share one bonus: [the whole, the most a single tower can take].
// Half of it at level III, all of it at level IV, so a few great towers beat many small ones.
const undivided={Arcane:[10,2],Shadow:[11,2.2],Jade:[11,2.2],Stone:[11,2.2]}
const shared6=el=>' <b>Undivided.</b> '+el+' towers that deal damage share one bonus of '+Math.round(undivided[el][0]*100)+'%, at most '+Math.round(undivided[el][1]*100)+'% each, so the fewer you build, the stronger each one is. At level III a tower gets half its share, at level IV all of it. Hybrids take no share.'
const wide={
 Steel:{at:[6,12],text:['whoever is caught in crossfire is shot at once by every Steel tower that reaches them','a right angle is enough for crossfire']},
 Venom:{at:[6,12],text:['every reaction also poisons with the force of all your Venom towers','poison grows up to triple instead of double']},
 Light:{at:[6,12],text:['beams burn 8% hotter for each Light tower you own','marked enemies take another 1% for each Light tower you own']},
 Wind:{at:[6,12],text:['a fall hits with the force of all your Wind towers, and up to three enemies next to the lifted one fly along','one tower less is needed to lift']}}
// The same sentence for every wide school, under its rule.
const many6=el=>' <b>In numbers.</b> '+wide[el].at[0]+' '+el+' towers: '+wide[el].text[0]+'. '+wide[el].at[1]+': '+wide[el].text[1]+'. Hybrids count. '+el+' towers never get dearer, however many you own.'
const plainTower=t=>!t.hybrid&&!t.ultimate,topOf=t=>t.crest?4:3
const shoots=t=>t.damage>0,natures={
 Steel:{plus:'one aimed shot, long range. Every hit breaks armor further: all towers deal 5% more for each, up to 25%',minus:'only ever one target, 25% less damage to bosses',rule:['Crossfire','An enemy hit by Steel towers from opposite sides takes 18% more from all towers. Hit from three sides around it, it also stops for 0.8 s and takes 30% more.'+many6('Steel')],shape(t){t.damage=Math.round(t.damage*1.02);t.notch??=[.05,.25,3];t.bossX??=.75}},
 Fire:{plus:'a jet of flame that hits everyone in its line with full force',minus:'very short range, cannot hit flyers',rule:['Burning road','Attacks heat the road, and hot road burns. If two different Fire towers have heated it, it erupts, hits everyone around and heats the tiles beside it.'],shape(t){t.hits='g';t.damage=Math.round(t.damage*1.55);t.range=+(t.range*(t.jets?.95:.85)).toFixed(1);t.kindle=Math.min(1,+(t.rate/1.1).toFixed(2));if(!t.mode&&!t.fan)t.flame=true}},
 Frost:{plus:'every hit slows, and each cold one slows further. Frozen enemies shatter',minus:'little damage until something freezes',rule:['Freezing solid','Every hit chills. At '+coldAt+' colds an enemy freezes solid for a moment and chills everyone close by. The next hit by any tower breaks the ice: '+pc6(shatterAt[0])+' of its full health, bosses '+pc6(shatterAt[1])+', and shards hit those next to it. Champions need '+(coldAt+2)+' colds.'],shape(t){t.slow??=1.5;t.damage=Math.round(t.damage*.82)}},
 Storm:{plus:'long range, lightning leaps from enemy to enemy, sometimes up to 8 times',minus:'a gamble: every hit rolls between 0 and 300% of its damage',rule:['Discharge','Every hit leaves a charge. At '+voltsAt+' charges the enemy discharges and hits everyone near it.'],shape(t){t.range=+(t.range*1.1).toFixed(1);t.damage=Math.round(t.damage*.8);if(!t.mode){t.chain??=[1,.6];t.leaps=8}}},
 Venom:{plus:'every hit poisons, always someone else. Poison adds up, ignores armor, stops healing and gets 10% stronger every second, up to double',minus:'takes a few seconds to work, half as strong against machines',rule:['Reactions','Two of these on one enemy react. Poison + spores hold it, spores + acid leave a toxic cloud, acid + poison dissolve its armor for 5 s.'+many6('Venom')],shape(t){t.tox=+((t.tox||1)*.65).toFixed(2);if(!t.mode&&!t.gorge)t.rove=true}},
 Arcane:{plus:'stays on one enemy and hits it harder every time. Every hit switches off abilities for 1 s',minus:'starts from zero on every new target, weak before level III',rule:['Déjà vu','After '+runesAt+' hits an enemy is thrown back a tile. On road it has to walk again it takes 8% more from all towers for each tile it was thrown, up to 32%.'+shared6('Arcane')],shape(t){t.silence??=1;if(!t.mode)t.ramp??=[.12,1.2];t.damage=Math.round(t.damage*.72);t.rate=+(t.rate*1.08).toFixed(2)}},
 Stone:{plus:'heavy blows that hit an area. Every hit stuns',minus:'the slowest attacks, weak before level III, cannot hit flyers',rule:['Bastion','Stone towers that touch, corners included, work together. If one stuns, the others fire at once. Three keep a barricade on the road, four a stronger one.'+shared6('Stone')],shape(t){t.hits='g';t.damage=Math.round(t.damage*.9);t.stun??=[1,.5]}},
 Light:{plus:'every hit reveals and marks: everyone deals 25% more, Light towers twice as much',minus:'weak against enemies that are not marked yet',rule:['Beams','Two Light towers in one row, column or diagonal, up to 4 tiles apart and with road between them, join in a beam that marks and burns. Where beams cross, it burns three times as hot.'+many6('Light')],shape(t){t.reveal=true;t.mark??=1.5;t.vsMark=2;t.damage=Math.round(t.damage*.57)}},
 Shadow:{plus:'ignores armor, finishes the weakest: regular enemies below 10% health die at once. Every death in range adds 0.4% damage, up to 45%',minus:'10% shorter range, weak before level III and without deaths around it',rule:['Cursed ground','Deaths in range curse the road tile for the whole run. '+curseAt[0]+' deaths slow ground troops there, '+curseAt[1]+' make hands hold them, '+curseAt[2]+' raise a ghost in every wave.'+shared6('Shadow')],shape(t){t.feast??=[.004,.45];t.exec??=.1;t.damage=Math.round(t.damage*.72);if(!t.mode&&!t.bossX)t.cull=true;t.range=+(t.range*.9).toFixed(1)}},
 Wind:{plus:'a constant stream of quick hits, double damage against flyers',minus:'little damage per hit, 10% less against ground troops, weak against armor',rule:['Updraft','Three different Wind towers on one enemy within 3 s lift it off the ground. Its fall hurts everyone beside it.'+many6('Wind')],shape(t){t.airX=Math.max(2,t.airX||0);t.groundX=.9;t.damage=Math.round(t.damage*1.35)}},
 Water:{plus:'every hit pushes back a little and soaks for 4 s: 15% slower, 25% more damage from Storm and Frost',minus:'up to 40% weaker at the edge of its range',rule:['Current','Where two Water towers reach the same road, a current slows soaked ground troops further. Where three do, a whirlpool drags them together and back every '+whirlEvery+' s.'],shape(t){t.damage=Math.round(t.damage*1.12);t.wet=4;t.fade=.4;if(!t.mode)t.hose=.1}},
 Jade:{plus:'every wave a tower stands adds 5% damage, up to 80%. Kills pay 1 gold more',minus:'starts 25% weaker, weak before level III',rule:['Awakening','Towers awaken after 5 waves and again after 12. Upgrades do not interrupt that.'+shared6('Jade')],shape(t){t.damage=Math.round(t.damage*.7);t.patina=[.05,.8];t.coin??=1}}
}
for(const el in roster)for(const t of roster[el])if(shoots(t))natures[el].shape(t)
// Ultimates: one large thing per Governor that shapes the whole map. What it does stands in riteText,
// how it does it in reign(), rite() and travel().
const ultimateStats={
 Aldren:{damage:115,rate:.8,range:3.8,type:'Pierce',multi:4,crack:[.25,3],rite:['march',18],column:5},
 Selyra:{damage:115,rate:.25,range:20,global:true,type:'Chaos',focus:[.2,3]},
 Vaelkor:{damage:170,rate:1.1,range:3.4,type:'Siege',splash:[1.6,.6],burn:[.2,3],sun:.26},
 Ilyne:{damage:80,rate:1.1,range:3.3,type:'Magic',mode:'pulse',slow:2.5,glaciate:1.2},
 Torvak:{damage:140,rate:.8,range:4.5,type:'Magic',chain:[5,.6],sky:70},
 Neressa:{damage:20,rate:1,range:3.1,type:'Pierce',mode:'pulse',tox:2.3,vines:2},
 Morvane:{damage:380,rate:1,range:3.4,type:'Chaos',bossX:1.6,moon:8},
 Aurelia:{damage:125,rate:.8,range:3.8,type:'Holy',splash:[1.6,.6],mark:3,reveal:true,dawn:4},
 Bramm:{damage:380,rate:1.4,range:3.2,type:'Siege',splash:[1.6,.6],stun:[3,.6],rite:['chasm',16],chasm:4},
 Zephyra:{damage:95,rate:.7,range:4.3,type:'Pierce',multi:4,airX:2,rite:['hurricane',17],eye:6},
 Maris:{damage:85,rate:1,range:3.4,type:'Siege',mode:'pulse',wet:5,back:[5,1],rite:['leviathan',10],prey:6},
 Jinhai:{damage:115,rate:.8,range:3.8,type:'Holy',multi:3,patina:[.08,1.2],coin:2,circle:1.4},
 Vesper:{damage:130,rate:.8,range:4,type:'Chaos',multi:3,crossing6:[10,5,2.2]}
}
const ultimateNames={Aldren:'Ironwatch',Selyra:'Astral Focus',Vaelkor:'Heart of the Sun',Ilyne:'Eternal Winter',Torvak:'Sky Judge',Neressa:'Sporeheart',Morvane:'Night Moon',Aurelia:'Morning Star',Bramm:'Quakeheart',Zephyra:'Hurricane Throne',Maris:'Leviathan',Jinhai:'Celestial Dragon',Vesper:'The Crossroads'}
// Hybrids do not add up two schools. Each has one power that no other tower has:
// icewall [every, s]  rally [shots, power]  creep [shells, radius]  link [enemies, share, s]  detonate [every, share]  echo share
// erupt [bombs, radius]  roam [radius, s]  pyre [share of health per s, s]  hasten factor  orb [radius, s]  ground s  charged [jumps, power]
// rail growth per victim  fear [below, s]  sink hits  verdict [s, share]  reap [deaths, power]  feathers [s, power]  petrify [every, s]  swap s
const hybrids={
 'Frost Steel':{name:'Rime Ballista',damage:150,rate:1,range:3.8,type:'Pierce',pierce:[3,.7],icewall:[5,4]},
 'Light Steel':{name:'Oath Keep',damage:95,rate:.8,range:3.4,type:'Holy',multi:2,rally:[14,1.6]},
 'Steel Stone':{name:'Siege Works',damage:170,rate:5,range:4.9,near:1.8,type:'Siege',hits:'g',mode:'cast',spell:'creep',creep:[5,1.2]},
 'Arcane Storm':{name:'Ion Prism',damage:150,rate:.9,range:3.5,type:'Magic',link:[5,.3,4]},
 'Arcane Venom':{name:'Hexing Vat',damage:40,rate:1,range:3,type:'Pierce',splash:[1.4,1],tox:3.4,detonate:[3,1.4]},
 'Arcane Light':{name:'Astrolabe',damage:200,rate:1,range:3.7,type:'Chaos',echo:.6},
 'Fire Stone':{name:'Caldera',damage:170,rate:7,range:3.2,type:'Siege',hits:'g',mode:'cast',spell:'erupt',erupt:[6,1.1]},
 'Fire Wind':{name:'Firestorm Caller',damage:62,rate:8,range:3.6,type:'Magic',mode:'cast',spell:'roam',roam:[1.5,5],airX:1.5},
 'Fire Shadow':{name:'Funeral Pyre',damage:190,rate:1.1,range:3,type:'Chaos',splash:[1.3,.5],pyre:[.1,3]},
 'Frost Venom':{name:'Rotfrost Mire',damage:17,rate:1.1,range:2.4,type:'Pierce',mode:'pulse',tox:3.4,slow:1.8,hasten:1.4},
 'Arcane Frost':{name:'Blizzard Orb',damage:50,rate:9,range:3.6,type:'Magic',mode:'cast',spell:'orb',orb:[2.2,7],slow:1.5},
 'Frost Wind':{name:'Blizzard Horn',cost:620,damage:120,rate:.9,range:4.2,type:'Pierce',hits:'a',splash:[1.6,.8],slow:2.2,ground:4},
 'Fire Storm':{name:'Plasma Coil',damage:120,rate:1,range:3.4,type:'Magic',multi:2,charged:[4,.8]},
 'Steel Storm':{name:'Rail Coil',damage:210,rate:1.6,range:5.2,type:'Pierce',rail:.15},
 'Shadow Venom':{name:'Rot Throne',damage:85,rate:1,range:3,type:'Chaos',multi:2,tox:2.2,fear:[.4,2.5]},
 'Stone Venom':{name:'Quagmire',damage:26,rate:1.2,range:2.3,type:'Siege',hits:'g',mode:'pulse',tox:2.4,slow:1.8,sink:6},
 'Light Shadow':{name:'Eclipse',damage:330,rate:1.5,range:3.6,type:'Chaos',bossX:1.6,verdict:[4,.4]},
 'Shadow Storm':{name:'Stormcrypt',damage:150,rate:.95,range:3.4,type:'Chaos',reap:[3,3]},
 'Light Wind':{name:'Dawn Wing',damage:70,rate:.8,range:3.7,type:'Holy',multi:4,airX:1.5,reveal:true,feathers:[6,.6]},
 'Light Stone':{name:'Sun Colossus',damage:210,rate:1.4,range:2.9,type:'Holy',splash:[1.3,.6],reveal:true,petrify:[5,3.5]},
 'Arcane Wind':{name:'Phase Gale',damage:160,rate:.9,range:3.3,type:'Magic',multi:2,swap:7},
 'Storm Water':{name:'Conductor Reef',damage:165,rate:1,range:3.4,type:'Magic',wet:5,surge:.4},
 'Frost Water':{name:'Iceberg Harbor',damage:165,rate:1,range:3.4,type:'Pierce',multi:2,wet:4,flash:1.6},
 'Jade Water':{name:'Koi Palace',damage:150,rate:.85,range:3.4,type:'Holy',multi:2,koi:[.1,1.5]},
 'Fire Jade':{name:'Dragon Kiln',damage:170,rate:1.1,range:3,type:'Chaos',splash:[1.3,.5],clay:[4,9]},
 'Jade Light':{name:'Hall of Lanterns',damage:150,rate:.9,range:3.5,type:'Holy',multi:2,lantern:[.6,8]},
 // 6.2: every pair that a triple needs. The rest of the 66 pairs follows later.
 // tether [share per s, s]  thaw [every, share per second of slow, radius]  swamp [radius, share]  mirrorfire share  torch [s, share per hit, radius]  pressure shots
 // coat share  swords n  ricochet [bounces, gain]  fence [s, power]  cairn [seconds of standing still, power, radius]  aurora radius  shade s
 // lotus [deaths, buds]  sparks share  fortune [chance per miss, power]  leech [soldiers, gold]  light [most]  gargoyles [deaths, share, most]
 // sand [radius, s]  rainbow towers  ravens [at the start, most, share]
 'Fire Steel':{name:'Chainfire Battery',damage:130,rate:1.1,range:3.5,type:'Pierce',tether:[.55,2.2]},
 'Fire Frost':{name:'Frostfire Kiln',damage:110,rate:1,range:3.2,type:'Magic',multi:2,slow:1.5,thaw:[3,.5,1.5]},
 'Fire Venom':{name:'Swampgas Lamp',damage:75,rate:1,range:3.2,type:'Magic',splash:[1.3,.8],tox:2.2,swamp:[1.5,.8]},
 'Arcane Fire':{name:'Flame Mirror',damage:120,rate:1.1,range:3,type:'Magic',splash:[1.1,.5],burn:[.35,3],mirrorfire:.6},
 'Fire Light':{name:'Pyre of Dawn',damage:140,rate:1,range:3.5,type:'Holy',torch:[4,.12,1.8]},
 'Fire Water':{name:'Steam Engine',damage:115,rate:1,range:3.1,type:'Siege',splash:[1.2,.6],wet:4,pressure:20},
 'Steel Venom':{name:'Envenomed Armory',damage:85,rate:.9,range:3.2,type:'Pierce',multi:2,tox:1.4,coat:.25},
 'Arcane Steel':{name:'Swordgate',damage:100,rate:.9,range:3,type:'Magic',swords:4},
 'Steel Wind':{name:'Ricochet Works',damage:95,rate:.9,range:3.7,type:'Pierce',airX:1.5,ricochet:[4,.25]},
 'Frost Storm':{name:'Lightning Fence',damage:130,rate:1,range:3.5,type:'Magic',slow:1.5,rite:['fence',9],fence:[6,1.6]},
 'Frost Stone':{name:'Winter Cairn',damage:150,rate:1.2,range:3.3,type:'Siege',splash:[1.1,.6],slow:1.5,stun:[3,.7],cairn:[7,4,1.7]},
 'Frost Light':{name:'Aurora Spire',damage:85,rate:.9,range:3.5,type:'Holy',multi:2,reveal:true,slow:1.5,rite:['aurora',1],aurora:1.5},
 'Frost Shadow':{name:'Shadowglass',damage:240,rate:1,range:3.5,type:'Chaos',slow:1.5,rite:['shade',7],shade:5},
 'Frost Jade':{name:'Snow Lotus',damage:140,rate:1,range:3.3,type:'Holy',splash:[1.2,.5],slow:1.8,lotus:[4,6]},
 'Storm Venom':{name:'Eel Pit',damage:32,rate:1,range:2.9,type:'Magic',mode:'pulse',tox:2.6,sparks:.6},
 'Light Storm':{name:'Storm Lighthouse',damage:150,rate:4.5,range:20,type:'Holy',mode:'sweep',global:true,reveal:true,mark:2},
 'Jade Storm':{name:'Fortune Drum',damage:125,rate:.95,range:3.5,type:'Magic',chain:[2,.5],fortune:[.03,6]},
 'Light Venom':{name:'Leech Chapel',damage:85,rate:.95,range:3.5,type:'Holy',multi:2,tox:2,leech:[5,12]},
 'Venom Wind':{name:'Featherblight Mill',damage:75,rate:.95,range:3.5,type:'Pierce',splash:[1.2,.7],tox:2,back:[3,.8],light:1.5},
 'Shadow Stone':{name:'Gargoyle Crypt',damage:125,rate:1,range:3.4,type:'Chaos',gargoyles:[10,.5,4]},
 'Stone Wind':{name:'Dune Caller',damage:130,rate:1,range:3.5,type:'Siege',splash:[1.2,.5],rite:['sand',8],sand:[1.6,5]},
 'Light Water':{name:'Prism Fountain',damage:115,rate:.95,range:3.4,type:'Holy',multi:2,wet:4,rainbow:3},
 'Shadow Wind':{name:'Raven Roost',damage:120,rate:1,range:3.5,type:'Chaos',airX:1.4,ravens:[2,12,.24]},
 // 6.4: the last 17 pairs. phantom share  mill [per enemy, most]  armorer  lode [share, reach]  zaps [lift s, share]  brook [tiles, share]  gourd [soldiers, share]
 // slab [share, most]  trade pairs  tides [faster, further, s]  seal [s, power, radius]  dam power  storeys [waves, most]  ship [deaths, most, share]  elders  bubble [every, s, power]  kites [towers, share]
 'Shadow Steel':{name:'Phantom Garrison',damage:195,rate:.95,range:3.4,type:'Chaos',phantom:.45},
 'Steel Water':{name:'Hammer Mill',damage:140,rate:1.1,range:3,type:'Siege',splash:[1.2,.6],wet:4,mill:[.05,.6]},
 'Jade Steel':{name:'Master Armorer',damage:145,rate:.9,range:3.5,type:'Pierce',multi:2,armorer:1},
 'Stone Storm':{name:'Lodestone',damage:120,rate:1,range:3.4,type:'Siege',lode:[.6,2.5]},
 'Storm Wind':{name:'Lightning Kite',damage:110,rate:.95,range:3.6,type:'Magic',airX:1.4,rite:['skyhook',8],zaps:[2.4,.5]},
 'Venom Water':{name:'Tainted Spring',damage:70,rate:.95,range:3.2,type:'Magic',multi:2,tox:2.4,wet:4,brook:[10,.5]},
 'Jade Venom':{name:'Elixir Gourd',damage:80,rate:1,range:3.4,type:'Magic',splash:[1.2,.7],tox:2.2,gourd:[4,1.5]},
 'Arcane Stone':{name:'Memory Slab',damage:165,rate:1.1,range:3.2,type:'Magic',splash:[1.1,.5],slab:[.6,8]},
 'Arcane Shadow':{name:'Soul Exchange',damage:200,rate:1,range:3.5,type:'Chaos',rite:['trade',6],trade:1},
 'Arcane Water':{name:'Tidal Clock',damage:140,rate:.95,range:3.4,type:'Magic',multi:2,wet:4,tides:[.25,.2,8]},
 'Arcane Jade':{name:'Seal Shrine',damage:110,rate:.9,range:3.5,type:'Holy',multi:2,seal:[5,5,1.3]},
 'Stone Water':{name:'Old Dam',damage:135,rate:1.1,range:3.2,type:'Siege',splash:[1.3,.6],wet:4,dam:2.5},
 'Jade Stone':{name:'Rising Pagoda',damage:105,rate:.95,range:3.5,type:'Siege',storeys:[4,4]},
 'Shadow Water':{name:'Ghost Ship',damage:135,rate:1,range:3.4,type:'Chaos',wet:4,ship:[4,6,.7]},
 'Jade Shadow':{name:'Ancestor Shrine',damage:90,rate:1,range:3.4,type:'Chaos',elders:2},
 'Water Wind':{name:'Bubble Fountain',damage:110,rate:.95,range:3.5,type:'Magic',multi:2,wet:4,bubble:[3,3.5,2.5]},
 'Jade Wind':{name:'Kite Terrace',damage:125,rate:.95,range:3.7,type:'Pierce',airX:1.4,multi:2,kites:[3,.8]}
}
/* ---------- level III: every tower of a school learns something instead of just hitting harder ---------- */
const masteries={
 Steel:[['Quick hands',{repeat:3}],['Halberds',{stun:[3,.8]}],['War drum',{cheer:.4}],['Anchor chain',{anchor:1.6}],['Shrapnel',{shrapnel:[3,.4]}],['Shot down',{crash:[1.3,.35]}],['Pikes',{sweep:true}]],
 Fire:[['Burning oil',{burn:[.8,3]}],['Heat haze',{crack:[.2,2]}],['Creeping fire',{trail:3}],['Molten stone',{sticky:true,lava:[6,7,.32]}],['Firebirds',{multi:2,burn:[.2,2]}],['Bone spit',{spit:.4}],['Powder trail',{mines:9,minefire:true}]],
 Frost:[['Icicle',{shrapnel:[2,.6]}],['Deep toll',{stun:[4,.8]}],['Crush',{splash:[1.1,.6]}],['Permafrost',{icefloor:3}],['Whiteout',{hits:'b',groundX:.7,whiteout:true}],['Splinter storm',{shatter:[2.1,.28]}],['Absolute zero',{bite:.1}]],
 Storm:[['Forked spark',{chain2:[5,.6]}],['Skyfall',{critStun:1.5}],['Low threshold',{lowvolt:4}],['Twin fronts',{twin:true}],['Paralysis',{stun:[5,.7]}],['Aftershock',{splash:[1.3,.6]}],['Overload',{overload:true}]],
 Venom:[['Briar',{multi:3}],['Clinging spores',{slow:1.4}],['Boil over',{splash:[1.1,.7]}],['Pandemic',{plague:[5,2.6,.55]}],['Three heads',{multi:3}],['Constrict',{stun:[5,1.4]}],['Acid pools',{burn:[.35,4]}]],
 Arcane:[['Long memory',{carry:.7}],['Overflow',{mana:2}],['Frog pond',{prey6:2}],['Collapse',{collapse:4}],['Frozen clock',{pause:1}],['Star shower',{multi:9}],['Ley surge',{leysurge:.6}]],
 Stone:[['Concussion',{stun:[1,.9]}],['Assayer',{bounty:.08}],['Broad front',{many:3}],['Gathering mass',{mass:.2}],['Quarry heart',{quake:[5,1.2]}],['Earthshaker',{stun:[1,1.3]}],['Murder holes',{thorns:.04}]],
 Light:[['Beacon light',{mark:4}],['Sanctuary',{shelter:true,range:2.4}],['Solar eye',{global:true,range:20}],['Endless ray',{glint:[9,.9]}],['Pilgrims',{heal:3}],['Awe',{awe:[1.5,1.2]}],['Vengeance',{wrath:.12}]],
 Shadow:[['Night hunt',{again:true}],['Mass grave',{cap:5}],['Blood tithe',{tithe:2}],['Harvest of souls',{discharge:[12,2]}],['Long shadow',{mark:3}],['Last breath',{lastBreath:1.5}],['Dread',{back:[5,1]}]],
 Wind:[['Chord',{multi:2}],['Undertow',{back:[5,1]}],['Wide net',{splash:[1.9,.9],stun:[2,.7]}],['Second eye',{twin:true}],['Jet stream',{rush:.2}],['Domino',{rebound:true}],['Nesting pair',{brood:2}]],
 Water:[['High pressure',{hose:.25}],['Hot spring',{geyser:[1.5,1.8]}],['Deep water',{drown:.03}],['Second breaker',{twin:true}],['Eight arms',{arms:6}],['Monsoon',{down:8,ebb6:1}],['Still water',{twice:true}]],
 Jade:[['Blessing of the house',{multi:2,coin:2}],['Long echo',{daze:[3,1.7]}],['Old roots',{garden:[.04,.8]}],['Pair of dragons',{twin:true}],['Heavy pan',{prey6:5}],['Customs',{customs:4}],['Perfect form',{again:true}]]
}
// 6.16: the other direction. At level III a tower of a school either masters what it does (above) or takes on a different job.
const others={
 Steel:[['First bolt',{first9:5}],['Duel',{duel9:3}],['Champion\'s banner',{champ9:.4}],['Big game',{big9:true,bossX:1.5}],['Direct hit',{direct9:3}],['Deck gun',{hits:'b',groundX:.3,deck9:true}],['Captain',{captain9:3}]],
 Fire:[['White heat',{heat9:[.1,1]}],['Ring of fire',{eight9:true}],['Powder keg',{keg9:[1.2,.15]}],['Vent',{vent9:6}],['Sky fire',{hits:'b',airX:3,skyfire9:.2}],['Giant\'s bite',{bite9:.08}],['Great mine',{great9:6}]],
 Frost:[['Deep chill',{cold9:3}],['Midnight',{midnight9:[5,3]}],['Ice pick',{pick9:[.3,.04]}],['Advance',{grow9:[.15,1.5]}],['Hail shaft',{shaft9:[3,.35]}],['Skewer',{pierce:[99,1],skewer9:true}],['Second breath',{second9:.8}]],
 Storm:[['Ball lightning',{ball9:true}],['Call the storm',{call9:2.5}],['Loaded dice',{dice9:true}],['Standing storm',{stand9:5}],['High voltage',{volt9:.15}],['Sure strike',{sure9:1.5}],['Power supply',{supply9:[4,.5,4]}]],
 Venom:[['Concentrate',{tox:3.9,conc9:true}],['Hotbed',{hotbed9:.1}],['Corrosion',{corr9:[.04,.005]}],['Contagion',{touch9:.15}],['Devour',{devour9:.25}],['Brood',{brood9:[10,4]}],['Dissolve',{dissolve9:4}]],
 Arcane:[['Second sight',{multi:2,eyes9:true}],['Full well',{full9:2.5}],['Passing curse',{pass9:true}],['Drifting hole',{drift9:2}],['Borrowed time',{borrow9:[.3,3]}],['Converge',{converge9:true}],['Resonance',{reson9:6}]],
 Stone:[['Full weight',{weight9:2.5}],['Ore for the forge',{smith9:.15}],['Iron gate',{iron9:true}],['Landslide',{slide9:6}],['Sentinel',{sentinel9:3}],['Mountain',{mountain9:4}],['Second wall',{wall9:true}]],
 Light:[['Long beam',{long9:6}],['Holy zeal',{zeal9:.3}],['Burning glass',{glass9:.01}],['Standing ray',{ray9:.4}],['Revelation',{reveal9:4}],['Last judgement',{last9:.3}],['Second chance',{return9:.3}]],
 Shadow:[['Tall prey',{cull:false,prey9:1}],['Bone giant',{giant9:5}],['Blood frenzy',{frenzy9:[.05,.25,5]}],['Soul hoard',{hoard9:10}],['Death date',{date9:[6,.08,.02]}],['Long service',{serve9:3}],['Chime of death',{chime9:.4}]],
 Wind:[['Unison',{unison9:[.12,6]}],['Suction',{suction9:.3}],['Easy prey',{net9:[.4,3]}],['Standing eye',{eye9:5}],['Wind lane',{lane9:true}],['Gust',{gust9:[8,3]}],['Carry off',{carry9:[5,3,6]}]],
 Water:[['Cutting jet',{pierce:[99,.7]}],['Chain geyser',{chain9:2}],['Mill race',{race9:.25}],['Spring tide',{tide9:.15}],['Deep grip',{grip9:true}],['Cloudburst',{burst9:2.5}],['Deep mirror',{deep9:1.5}]],
 Jade:[['Ancestor stone',{elder9:true}],['War gong',{gong9:[4,.25,2]}],['High branches',{branch9:[.02,.25]}],['Old dragon',{old9:5}],['Heavy heart',{heavy9:true}],['Debtors',{debt9:.15}],['Lesson',{lesson9:true}]]
}
/* ---------- 6.0: level II teaches a habit, and schools have a rule of their own ---------- */
// Stone: towers that touch form a bastion.  Venom: two different agents on one enemy react.  Jade: towers awaken with age.
// Steel: crossfire from opposite sides.  Light: beams between towers in line.  Shadow: deaths curse the road.
// Wind: three towers on one enemy lift it.  Arcane: runes throw back, road walked twice hurts more.  Storm: charges build up and discharge.
const adepts={
 Steel:[['Second angle',{flank:true}],['Shield push',{back:[4,.6]}],['Signals',{signal:.5}],['Snagged line',{snag:true}],['Ranging in',{bracket:[.15,.75]}],['On the leash',{leash:2}],['Flankers',{flankers:true}]],
 Light:[['Relay',{beamshot:.4}],['Prism',{prism:2}],['Glare',{glare:3}],['Refraction',{split:[2,.5]}],['Hallowed ground',{hallow:5}],['Final word',{final:.3}],['Web of light',{web:3.2}]],
 Shadow:[['Night sight',{haunter:2.5}],['Open graves',{opengraves:true}],['Offering',{sacrifice6:3}],['Soul stream',{stream:.35}],['Dark authority',{overlord:true}],['Twice dead',{again6:true}],['Wake the dead',{wakeall:5}]],
 Fire:[['Stoker',{stoke:true}],['Updraft',{draw:.15}],['Flying embers',{embers:1}],['Hungry lava',{vein:5}],['Low flight',{flyby:6}],['Burnt offering',{offering:true}],['Fuse',{fuse:1.1}]],
 Frost:[['Cold eye',{brink:true}],['Lingering tone',{linger:.4}],['Ice floe',{floe:[3,.4]}],['Ice tomb',{tomb:4}],['Icing',{icing:2}],['Cold shards',{shardcold:2}],['Deep breath',{breath:.5}]],
 Water:[['Runoff',{spill:[1.4,.5]}],['Puddle',{puddle:5}],['Sluice',{sluice:[18,1.5]}],['Rip current',{ferry:true}],['Haul',{haul:.7}],['Thunder rain',{rainlink:1}],['Dew',{dew:4}]],
 Stone:[['Rolling stone',{tumble:.6}],['Ore carts',{ore:1}],['Challenge',{bait:4}],['Scree',{scree:4}],['Standing stone',{menhir:[10,4]}],['Quick reload',{glut:3}],['Falling masonry',{collapse6:1.6}]],
 Venom:[['Fresh blood',{seek:true}],['Toadstools',{toadstool:5}],['Chain reaction',{twinbrew:true}],['Carriers',{carriers:true}],['Tunnels',{tunnel:true}],['Scent',{seek:true}],['Dripping acid',{drip:.9}]],
 Storm:[['Stray sparks',{conduct:true}],['Lightning rod',{earth:true}],['Conductive air',{conductive:.5}],['Thunder air',{thick:2}],['Static cling',{cling:true}],['Remote fuse',{relay:8}],['Mains current',{gridfeed:.1}]],
 Wind:[['Chime in',{tuning:true}],['Pile-up',{collide:.6}],['Snare',{snare:1}],['Wandering eye',{wander:true}],['Headwind',{headwind:true}],['Long throw',{fling:1}],['Stoop',{swoop:1.6}]],
 Arcane:[['Recognition',{known:.5}],['Interest',{interest:3}],['Leapfrog',{hop:1}],['Event horizon',{horizon:4}],['Once more',{relive:.25}],['Focused fire',{focusfire:.35}],['Aftertone',{aftertone:2}]],
 Jade:[['Lucky omen',{omen:9}],['Panic',{panic:.7}],['Grasping roots',{grab:[6,1.2]}],['Keen eye',{keen:true}],['Tipping point',{pour:.5}],['Empty pockets',{broke:[5,2.2]}],['Student',{learn:1}]]
}
// What two agents do to each other. Every Venom tower carries one of them.
const agentNames={poison:'poison',spore:'spores',acid:'acid'}
const agents={'Bog Thorn':'poison','Spore Bed':'spore','Catalyst':'acid','Plague Cauldron':'spore','Wyrm Nest':'poison','Serpent Pit':'poison','Acid Spitter':'acid','Sporeheart':'spore','Rot Throne':'poison','Rotfrost Mire':'spore','Quagmire':'acid','Hexing Vat':'acid','Deathfrost Maw':'spore','Grave Colossus':'acid','Bog Glacier':'poison','Swampgas Lamp':'spore','Envenomed Armory':'acid','Eel Pit':'poison','Leech Chapel':'poison','Featherblight Mill':'spore','Tainted Spring':'poison','Elixir Gourd':'acid'}
// Jade towers awaken after 5 waves and once more after 12.
const wakeAt=[5,12]
const keyOf=t=>1+t.x+COLS*t.y,sandGrit=.24,bendKeys=['surplus','plasma','weather','angel','tarry','keep8','contact','maw','snow','whisk','doom','souls8','gates','delay8'],pairKeys=['swords','cairn','lotus','sparks','light','ravens','mirrorfire','torch','swamp','gargoyles','leech','shade','mill','zaps','brook','gourd','slab','tides','seal','dam','ship','elders','bubble']
const updraftForce=.35,crowdForce=.008,brewForce=.02,voltForce=.4
const awakenings={
 'Jade Idol':[{herald:1,repeat:6},{repeat:4},'Towers next to it awaken a wave earlier, and every 6th attack strikes twice','every 4th'],
 'Temple Gong':[{resound:1},{resound:2},'Every stroke also rings from your nearest tower within 6 tiles, at half force','from the two nearest'],
 'Bonsai Garden':[{bloom:7},{bloom:5},'Towers in its range strike twice with every 7th attack, whatever their school','every 5th'],
 'Dragon Shrine':[{hover:1},{hover:2},'The dragon circles over the thickest crowd for 1 s','for 2 s'],
 'Scales of Fate':[{hush:4},{hush:7},'Whoever is weighed loses its abilities for 4 s','for 7 s'],
 'Toll Gate':[{hire:8},{hire:5},'Every 8th payer hires a guard who blocks the road for 8 s','every 5th'],
 'The Old Master':[{learn:2},{learn:3},'with Student, he learns from two neighbors','from three']
}
const awakening=t=>awakenings[t.name]||(shoots(t)||t.damage?[{repeat:7},{repeat:5},'Every 7th attack strikes twice','every 5th']:null)
const jadeRule=t=>t.element==='Jade'&&!!awakening(t)
// Three schools, two of them with a hall, open one unique tower. The key lists the schools in alphabetical order.
// Each triple bends one rule of the game. What it does stands in riteText, how it does it in rites or at the place where the rule applies.
// rite [name, s] is cast every s seconds while enemies are in range.
const triples={
 'Frost Light Steel':{name:'Dawnfrost Bastion',damage:120,rate:.9,range:2.8,type:'Holy',hits:'g',mode:'squad',squad:3,crowd:4,stand:18,muster:4,slow:1.5,nova:[1.9,5]},
 'Frost Steel Stone':{name:'Glacier Breaker',damage:165,rate:1.4,range:3.6,type:'Siege',hits:'g',spikes:[2,.6],rite:['glacier',9],slide:8},
 'Light Steel Stone':{name:'Citadel of Oaths',damage:190,rate:1,range:3.4,type:'Holy',cross:[3,.45],returns:3},
 'Arcane Storm Venom':{name:'Nerve Storm',damage:140,rate:.9,range:3.8,type:'Magic',tox:.4,nerves:[5,.5],mad:[2.5,.16]},
 'Arcane Light Storm':{name:'Star Caller',damage:260,rate:2.2,range:20,type:'Chaos',global:true,stars:[5,.19,.8],zodiac:[40,5]},
 'Arcane Light Venom':{name:'Chalice of Truth',damage:125,rate:.9,range:3.6,type:'Chaos',multi:3,triangle:.6,bare:true},
 'Fire Stone Wind':{name:'Meteor Throne',damage:175,rate:1.2,range:4,type:'Siege',splash:[1.2,.6],doom:[6,.05,60]},
 'Fire Shadow Stone':{name:'Hellgate',damage:170,rate:1.2,range:3.4,type:'Chaos',hellchain:[2.5,.3,4],rite:['portal',12],open:4},
 'Fire Shadow Wind':{name:'Phoenix of Ash',damage:175,rate:.75,range:0,type:'Chaos',mode:'pet',pet:'a phoenix',airX:1.5,rebirth:[8,5]},
 'Arcane Frost Venom':{name:'Plague Winter',damage:13,rate:1,range:2.7,type:'Magic',mode:'pulse',tox:2,slow:2,contact:[.9,.5]},
 'Frost Venom Wind':{name:'Toxic Blizzard',damage:52,rate:.9,range:3.8,type:'Magic',multi:3,tox:1.4,snow:[45,.16,.3]},
 'Arcane Frost Wind':{name:'Frozen Time',damage:125,rate:.9,range:3.8,type:'Magic',multi:3,delay8:[1.5,.5],rite:['stasis',14],halt:2.5},
 'Fire Steel Storm':{name:'Thunder Forge',damage:190,rate:1.1,range:4,type:'Pierce',pierce:[4,.8],forge:[2.6,.35,3]},
 'Arcane Fire Storm':{name:'Plasma Heart',damage:105,rate:1,range:3.5,type:'Magic',splash:[1.1,.6],plasma:[30,3,.12]},
 'Arcane Steel Storm':{name:'Rail Oracle',damage:440,rate:1.3,range:20,type:'Chaos',global:true,surplus:[4,1.5]},
 'Frost Shadow Venom':{name:'Deathfrost Maw',damage:27,rate:1,range:2.8,type:'Chaos',mode:'pulse',tox:1.8,slow:2,maw:[.008,2.4,.004]},
 'Shadow Stone Venom':{name:'Grave Colossus',damage:155,rate:1.2,range:3.2,type:'Chaos',gravestone:[4,.5,.9],colossus:16},
 'Frost Stone Venom':{name:'Bog Glacier',damage:25,rate:1,range:2.8,type:'Siege',hits:'g',mode:'pulse',tox:2.6,keep8:2},
 'Light Shadow Storm':{name:'Twilight Judge',damage:185,rate:.95,range:3.8,type:'Chaos',multi:2,dusk:8,verge:.08},
 'Light Shadow Venom':{name:'Bell of Martyrs',damage:40,rate:1,range:2.6,type:'Chaos',mode:'pulse',tox:1.6,knell:[10,.09]},
 'Shadow Storm Venom':{name:'Soul Reactor',damage:108,rate:.9,range:3.4,type:'Chaos',multi:2,tox:.8,souls8:[12,4,.3]},
 'Light Stone Wind':{name:'Sky Temple',damage:250,rate:1.2,range:3.2,type:'Holy',splash:[1.4,.6],reveal:true,aloft:3},
 'Light Steel Wind':{name:'Archangel Battery',damage:62,rate:.95,range:4.4,type:'Holy',multi:5,airX:1.5,angel:[8,7,3]},
 'Steel Stone Venom':{name:'Plague Mortar',damage:115,rate:1.8,range:5.4,near:2,type:'Siege',hits:'g',splash:[1.3,.7],gates:[.08,.15]},
 'Fire Steel Stone':{name:'World Cannon',damage:260,rate:2.6,range:6,near:2.2,type:'Siege',hits:'g',splash:[1.6,.7],skips:[3,.35],arsenal:.4},
 'Fire Stone Venom':{name:'Burning Mire',damage:34,rate:1,range:2.8,type:'Siege',hits:'g',mode:'pulse',tox:1.6,tarry:[8,3,3]},
 'Arcane Fire Wind':{name:'Ember Cyclone',damage:135,rate:.9,range:3.8,type:'Magic',multi:2,burn:[.2,2],whisk:[8,5]},
 'Fire Frost Wind':{name:'Steam Tempest',damage:125,rate:.85,range:3.7,type:'Magic',multi:3,weather:[6,.26,1]},
 'Frost Storm Water':{name:'Throne of Tides',damage:135,rate:.9,range:3.8,type:'Magic',swell:[3,.6],wet:5,rite:['tide',15],ebb:4},
 'Jade Storm Water':{name:'Typhoon Shrine',damage:100,rate:.9,range:3.6,type:'Magic',disc:.9,wet:4,rite:['typhoon',1],typhoon:[1.1,1.2]},
 'Frost Jade Water':{name:'Moon Garden',damage:105,rate:.9,range:3.6,type:'Holy',moonbeam:[4,3,.3],slow:2,evergreen:[.02,.3]},
 'Fire Jade Water':{name:"Alchemist's Furnace",damage:190,rate:1.1,range:3.4,type:'Chaos',splash:[1.4,.6],brews:[1.2,4,5],rite:['transmute',9],transmute:4},
 'Jade Light Water':{name:'Gate of Mercy',damage:125,rate:.9,range:3.6,type:'Holy',halo:.6,mercy:[.22,9]},
 'Fire Jade Light':{name:'Sun Emperor',damage:215,rate:1,range:3.6,type:'Holy',sunray:[3,.7],rite:['decree',14],decree:[5,.6]}
}
const num8=x=>+x.toFixed(1)
const riteText={
 // Attacks of their own (6.8)
 spikes:(t,v)=>'Ice spikes hit and slow ground enemies '+v[0]+' tiles before and behind the victim for '+pc(v[1])+'.',
 cross:(t,v)=>'A cross of light: everyone in the victim\'s row and column within '+v[0]+' tiles takes '+pc(v[1])+'.',
 nerves:(t,v)=>'Also hits '+v[0]+' other poisoned or mad enemies, anywhere, for '+pc(v[1])+'.',
 stars:(t,v)=>'Each attack calls down '+v[0]+' stars. Each hits within '+v[2]+' tiles for '+pc(v[1])+'.',
 triangle:(t,v)=>'Light spans between its three victims: everyone on these lines takes '+pc(v)+'.',
 hellchain:(t,v)=>'Chains its victim for '+v[0]+' s. The chain hits everyone it touches twice a second for '+pc(v[1])+'.',
 delay8:(t,v)=>'Every hit happens again after '+v[0]+' s for '+pc(v[1])+', wherever the victim is by then.',
 gravestone:(t,v)=>'Every throw plants a gravestone for '+v[0]+' s. Whoever comes within '+v[2]+' tiles takes '+pc(v[1])+', once each.',
 skips:(t,v)=>'The shell skips on toward the gate and bursts '+v[0]+' more times for '+pc(v[1])+'.',
 swell:(t,v)=>'Each attack sends a wave '+v[0]+' tiles up the road that hits everyone for '+pc(v[1])+'.',
 disc:(t,v)=>'Throws a disc that hits everyone on its way out, and on its way back for '+pc(v)+'.',
 moonbeam:(t,v)=>'A moonbeam follows the victim for '+v[1]+' s and hits twice a second for '+pc(v[2])+'. Up to '+v[0]+' at once.',
 brews:(t,v)=>'Three brews in turn: one burns the road, one soaks and slows for '+v[1]+' s, one doubles the bounty for '+v[2]+' s.',
 halo:(t,v)=>'Each attack hits everyone in range for '+pc(v)+'.',
 sunray:(t,v)=>'The ray sweeps '+v[0]+' tiles along the road behind its victim: everyone there takes '+pc(v[1])+' and the road burns.',
 // Rules bent by one tower each (6.8)
 surplus:(t,v,L,per)=>'Collects the damage your towers waste on dying enemies. When full, it strikes the toughest enemy for '+pc(v[1]+.5*L)+' of that'+per('+50 points')+'.',
 plasma:(t,v,L,per)=>'After '+(v[0]-5*L)+' attacks'+per('−5')+' by Fire, Storm and Arcane towers a ball of plasma rolls down the whole road: '+pc(v[1])+' damage, '+pc(v[2])+' more with every victim.',
 weather:(t,v,L,per)=>'The weather of the whole map changes every '+v[0]+' s: heat burns for '+pc(v[1]+.04*L)+' damage per second'+per('+4 points')+', frost slows, a storm blows everyone back '+(v[2]+.5*L)+(v[2]+.5*L===1?' tile':' tiles')+per('+0.5')+'.',
 angel:(t,v,L,per)=>'Every '+v[0]+' s an archangel lands before the first ground enemy, hits everyone there for '+pc(v[2])+' and blocks the road for '+(v[1]+3*L)+' s'+per('+3 s')+'.',
 tarry:(t,v,L,per)=>'Covers its victims in tar that slows. Fire from any tower, or its own sparks every '+v[0]+' s, sets them alight: '+pc(v[2])+' damage per second for '+(v[1]+L)+' s'+per('+1 s')+'. They pass the fire on.',
 keep8:(t,v,L,per)=>'Locks the '+(v+L)+' toughest regular ground enemies in its range'+per('+1')+' in ice until the rest of the wave is dead. Not Thaw riders.',
 contact:(t,v,L,per)=>'Slows, marks and '+pc(v[1]+.15*L)+' of the poison'+per('+15 points')+' spread to whoever passes a victim, anywhere on the map.',
 maw:(t,v,L,per)=>'Every ground enemy that dies in its range adds '+num8(v[2]*100)+'% damage for good, up to +'+pc(1+.5*L)+per('+50 points')+', and range, up to +'+v[1]+' tiles.',
 snow:(t,v,L,per)=>'Poisonous snow on the whole road gets deeper for '+v[0]+' s, up to '+pc(v[1]+.04*L)+' poison damage twice a second'+per('+4 points')+' and '+pc(v[2])+' slower ground enemies.',
 whisk:(t,v,L,per)=>'Every '+v[0]+' s a fire tornado drops up to '+(v[1]+2*L)+' regular enemies'+per('+2')+' before your strongest tower for 200% damage. Not Thaw riders.',
 doom:(t,v,L,per)=>'Once per wave a meteor falls on the first enemy to pass 60% of the road: '+pc(v[0])+' damage, '+pc(v[1])+' more for every hit of your towers, up to '+(v[2]+20*L)+'×'+per('+20')+'.',
 souls8:(t,v,L,per)=>'The last '+(v[0]+4*L)+' regular enemies that died'+per('+4')+' leave souls. Lightning between souls up to '+v[1]+' tiles apart hits everyone twice a second for '+pc(v[2])+'.',
 gates:(t,v,L,per)=>'Every enemy enters the map with '+pc(v[0]+.04*L)+' less health'+per('+4 points')+' and poison for '+pc(v[1]+.05*L)+per('+5 points')+' of it. Bosses a quarter of that.',
 aloft:(t,v,L,per)=>'The '+(v+L)+' strongest towers'+per('+1')+' in its range see twice as far and hit ground and air.',
 forge:(t,v,L,per)=>'After every wave a tower within '+v[0]+' tiles gets a lightning weapon for good, up to '+v[2]+' each. Each strikes one more enemy per attack for '+pc(v[1]+.1*L)+per('+10 points')+'.',
 column:(t,v,L,per)=>'Every '+t.rite[1]+' s '+(v+2*L)+' knights'+per('+2')+' march up the road and hold one ground enemy each until they fall.',
 focus:(t,v,L,per)=>'An endless beam that stays on its victim, anywhere on the map. Every kill adds '+pc(v[0])+' damage until the wave ends, up to +'+pc(v[1]+L)+per('+100 points')+'.',
 sun:(t,v,L,per)=>'A second sun burns every enemy on the map for '+pc(v+.1*L)+' damage per second'+per('+10 points')+', up to four times that after 36 s.',
 glaciate:(t,v,L,per)=>'Ice grows from the castle toward the gates, one tile every '+t.glaciate+' s'+per('faster')+'. Ground troops on it are slowed, freeze now and then and take 20% damage per second. Half of it stays for the next wave.',
 sky:(t,v,L,per)=>'After '+(v-15*L)+' hits by Storm towers'+per('−15')+' lightning strikes every enemy on the map for 220% damage.',
 vines:(t,v,L,per)=>'Thorns cover four road tiles and '+(v+L)+' more'+per('+1')+' after every wave. Ground troops in them are poisoned and 25% slower.',
 moon:(t,v,L,per)=>'Every second regular enemy that dies, anywhere, rises and fights for you for 10 s. Up to '+(v+3*L)+' at once'+per('+3')+'.',
 dawn:(t,v,L,per)=>'The first enemy at the castle in a wave costs no life. Instead everyone takes 200% damage, is marked for 6 s, and regular enemies run back for '+(v+L)+' s'+per('+1 s')+'.',
 chasm:(t,v,L,per)=>'Every '+t.rite[1]+' s it tears a chasm into the road that swallows '+(v+2*L)+' regular ground enemies'+per('+2')+'. Champions count twice, bosses are only hit.',
 eye:(t,v,L,per)=>'Every '+t.rite[1]+' s a hurricane carries up to '+(v+2*L)+' regular enemies'+per('+2')+' back to their gate. Bosses and Thaw riders are only hit.',
 prey:(t,v,L,per)=>'Every '+t.rite[1]+' s'+per('sooner')+' the Leviathan devours the toughest enemy on the map. Bosses take '+pc(v)+' damage instead.',
 circle:(t,v,L,per)=>'A dragon circles over the map. Every '+t.circle+' s'+per('faster')+' it breathes fire on the thickest crowd, within 1.4 tiles, and the road burns.',
 nova:(t,v,L,per)=>'A soldier who falls bursts within '+v[0]+' tiles: '+pc(v[1])+' damage and '+(1.5+.5*L)+' s of freeze'+per('+0.5 s')+'.',
 slide:(t,v,L,per)=>'Every '+t.rite[1]+' s a glacier slides '+(v+2*L)+' tiles up the road'+per('+2')+' and pushes ground troops back. Bosses and Thaw riders stand firm.',
 returns:(t,v,L,per)=>'The first '+(v+2*L)+' enemies'+per('+2')+' at the castle in a wave cost no life and start over with 70% health. Not bosses.',
 mad:(t,v,L,per)=>'Its target goes mad for '+(v[0]+.5*L)+' s'+per('+0.5 s')+': it stops and deals '+pc(v[1])+' of its own health per second to the nearest enemy. Not bosses or Thaw riders.',
 zodiac:(t,v,L,per)=>'For every '+(v[0]-8*L)+' mana you spend'+per('−8')+' a star falls on the toughest enemy: '+pc(v[1])+' damage to everyone within 1.7 tiles.',
 bare:(t,v,L,per)=>'Enemies in its range have no armor, wards, invisibility, healing or abilities'+per('+0.5 tiles range')+'. Bosses keep their abilities.',
 open:(t,v,L,per)=>'Every '+t.rite[1]+' s a gate to hell opens for '+(v+L)+' s'+per('+1 s')+'. Whoever walks in loses half of their health and starts over, once each. Not bosses or Thaw riders.',
 rebirth:(t,v,L,per)=>'Also burns everyone within a tile. After '+(v[0]-2*L)+' kills'+per('−2')+' it explodes for '+pc(v[1])+' damage within 2.2 tiles and rises again.',
 halt:(t,v,L,per)=>'Every '+t.rite[1]+' s time stops for all enemies for '+(v+.5*L)+' s'+per('+0.5 s')+', even for Thaw riders. Bosses move at half speed.',
 colossus:(t,v,L,per)=>'After '+(v-3*L)+' deaths anywhere'+per('−3')+' a colossus marches from the castle to the gate and tramples all ground enemies on the way.',
 dusk:(t,v,L,per)=>'Changes day and night every '+v+' s, for all your towers. By day their hits mark for 2 s. By night they kill regular enemies below '+pc(t.verge+.03*L)+' health'+per('+3 points')+'.',
 knell:(t,v,L,per)=>'After every '+v[0]+' deaths on the map every enemy loses '+pc(v[1]+.02*L)+' of their full health'+per('+2 points')+', bosses 1%.',
 arsenal:(t,v,L,per)=>'Every shell adds '+pc(v+.1*L)+' of one attack of every other tower on the map'+per('+10 points')+'.',
 ebb:(t,v,L,per)=>'Every '+t.rite[1]+' s high tide soaks ground troops everywhere and carries them back for '+(v+L)+' s'+per('+1 s')+'. Bosses only slow down, Thaw riders march on.',
 typhoon:(t,v,L,per)=>'A typhoon hunts the thickest crowd: '+pc(v[1]+.4*L)+' damage per second'+per('+40 points')+' within '+v[0]+' tiles, wider with every kill, up to 2.6.',
 evergreen:(t,v,L,per)=>'All your towers gain '+pc(v[0])+' damage for each wave they have stood, up to +'+pc(v[1]+.15*L)+per('+15 points')+'.',
 transmute:(t,v,L,per)=>'Every '+t.rite[1]+' s it turns the toughest regular enemy in range into gold for '+(v+L)+' times its bounty'+per('+1')+'.',
 mercy:(t,v,L,per)=>'Regular ground enemies it brings below '+pc(v[0])+' health change sides and block the road for '+(v[1]+4*L)+' s'+per('+4 s')+', up to four at once.',
 decree:(t,v,L,per)=>'Every '+t.rite[1]+' s all your towers attack '+pc(v[1])+' faster for '+(v[0]+L)+' s'+per('+1 s')+'.'
}
const hybridKey=(a,b)=>[a,b].sort().join(' ')
const halls={Steel:'Workshop',Fire:'Foundry',Frost:'Ice Vault',Storm:'Generator',Venom:'Hothouse',Arcane:'Library',Stone:'Quarry',Light:'Cathedral',Shadow:'Necropolis',Wind:'Aviary',Water:'Tidehouse',Jade:'Monastery'}
const champions={Steel:'Steel Falcon',Arcane:'Astral Spirit',Fire:'Fire Drake',Frost:'Ice Wolf',Storm:'Storm Petrel',Venom:'Spore Beast',Shadow:'Shadow Hunter',Light:'Sun Guardian',Stone:'Rock Golem',Wind:'Griffin',Water:'Sea Serpent',Jade:'Jade Lion'}
// Towers with a mastery gain less damage at level III.
const crowd6=.08
const growth=[1,1.9,3.2],calm=[1,1.9,2.6,5],growthOf=t=>t.master&&!t.gold?calm:growth,raise=[0,1.1,1.9,4]
// Wood has to pay off: towers behind a wood decision give more damage per gold.
const worth={hall:1.7,hybrid:2.6,triple:3.8,ultimate:2.4}
const traits=Object.fromEntries(Object.entries(natures).map(([k,n])=>[k,'<span class="plus56">+ '+n.plus+'.</span> <span class="minus56">− '+n.minus+'.</span>']))
// The rule of a school counts for its hybrids, triples and ultimate as well.
const schoolRules=Object.fromEntries(Object.entries(natures).map(([k,n])=>[k,'<b>'+n.rule[0]+'.</b> '+n.rule[1]]))
traits.Wander='<span class="plus56">+ learns any four elements and may build every hybrid and triple between them, starts with 2 wood.</span> <span class="minus56">− no element at the start, and every hybrid still needs both halls.</span>'
const hueRules={
 dark:(n,k=1)=>'<b>Dark.</b> When an enemy hit by two of your elements dies, its soul leaps to '+(soulCount[n]>1?'the two nearest enemies':'the nearest enemy')+' within '+soulReach+' tiles: '+pc6(soulShare[n]*k)+' of its full health as damage, '+soulBoss+' times that on bosses, and half of its poison goes along. Whoever dies of that sends a soul as well, up to '+soulChain+' in a row.',
 bright:(n,k=1)=>'<b>Bright.</b> Sparks wander between your attack towers, one for every '+sparkPer+'. A tower with a spark strikes a second time'+(sparkForce[n]*k!==1?' for '+pc6(sparkForce[n]*k)+' damage':'')+' and passes it on to a tower of another element. The closer that one stands, the sooner.',
 colorful:n=>'<b>Colorful.</b> Towers take on a touch of the elements next to them, corners included: '+(tintCount[n]>1?'up to two each':'one each')+'. The neighbor that cost the most comes first.'
}
schoolRules.Wander='<b>Dark, bright or colorful.</b> Your elements decide the rule, from the second one on, and more elements make it stronger.<br><i class="dark18">Only '+darkSide.join(', ')+'</i> Dark: souls of the dead leap to the next enemy.<br><i class="bright18">Only '+Object.keys(elements).filter(el=>!darkSide.includes(el)).join(', ')+'</i> Bright: sparks wander from tower to tower and make them strike twice.<br><i class="mixed18">Both sides</i> Colorful: towers take on a touch of their neighbors.'
// What a neighbor of each element lends, as numbers and as text. k is its strength.
const tintText={Steel:k=>'its target takes '+pc6(.06*k)+' more from all towers',Fire:()=>'every third attack sets the road on fire',Frost:k=>'slows for '+k+' s',Storm:k=>'a spark jumps to one more enemy for '+pc6(.2*k)+' damage',Venom:k=>'poisons for '+pc6(.25*k)+' of its damage',Arcane:k=>'switches off abilities for '+(.7*k).toFixed(1)+' s',Stone:k=>'every sixth attack stuns for '+(.4*k).toFixed(1)+' s',Light:k=>'every third attack marks for '+k+' s',Shadow:k=>'finishes regular enemies below '+pc6(.05*k)+' health',Wind:k=>'attacks '+pc6(.08*k)+' faster and hits flyers '+pc6(.3*k)+' harder',Water:k=>'soaks for '+2*k+' s',Jade:()=>'its kills pay 1 gold more'}
const catalogs={}
// 6.2: a Governor may learn any three schools whose hybrid with the own school exists. The three of old come first, so old saves keep their towers.
const mostSchools=4
const schoolsOf=gov=>wanders(gov)?Object.keys(elements):[gov[1],...[...new Set([gov[2],gov[3],gov[4],...Object.keys(elements)])].filter(el=>el!==gov[1]&&hybrids[hybridKey(gov[1],el)])]
function catalogFor(gov){
 if(catalogs[gov[0]])return catalogs[gov[0]]
 const list=[],add=(el,o)=>{const e=elements[el];list.push({hits:'b',mode:'shot',type:'',damage:0,rate:1,wood:0,kind:e.kind,icon:e.icon,color:e.color,element:el,chain:[el],...o,site:!!o.model})}
 const mine=schoolsOf(gov)
 for(const el of mine)roster[el].forEach((t,i)=>add(el,{...t,master:{name:masteries[el][i][0],set:masteries[el][i][1]},other:{name:others[el][i][0],set:others[el][i][1]},...(adepts[el]?{adept:{name:adepts[el][i][0],set:adepts[el][i][1]}}:{}),id:el+i,hall:i>2,slot:i,damage:Math.round((t.damage||0)*(i>2?worth.hall:1))}))
 add(gov[1],{...ultimateStats[gov[0]],damage:Math.round(ultimateStats[gov[0]].damage*worth.ultimate),name:ultimateNames[gov[0]],cost:1500,id:'ultimate',ultimate:true,max:1})
 const grand=(chain,o)=>({...o,damage:Math.round(o.damage*worth.triple),cost:1400,id:'triple-'+chain[1]+'-'+chain[2],triple:true,hybrid:chain[1],big:true,max:1,chain})
 if(wanders(gov)){
  for(const key in hybrids){const chain=key.split(' '),h=hybrids[key];add(chain[0],{...h,damage:Math.round(h.damage*worth.hybrid),cost:h.cost||880,id:'hybrid-'+chain.join('-'),hybrid:chain[1],big:true,chain})}
  for(const key in triples){const chain=key.split(' ');add(chain[0],{...grand(chain,triples[key]),id:'triple-'+chain.join('-')})}
 }else{
 for(const el of mine.slice(1))add(mine[0],{...hybrids[hybridKey(mine[0],el)],damage:Math.round(hybrids[hybridKey(mine[0],el)].damage*worth.hybrid),cost:hybrids[hybridKey(mine[0],el)].cost||880,id:'hybrid-'+el,hybrid:el,big:true,chain:[mine[0],el]})
 for(let a=1;a<mine.length;a++)for(let b=a+1;b<mine.length;b++){const chain=[mine[0],mine[a],mine[b]],o=triples[[...chain].sort().join(' ')];if(o)add(mine[0],grand(chain,o))}
 }
 for(const t of list){if(t.hall&&!t.model)t.big=true;if(t.element==='Venom'&&agents[t.name])t.agent=agents[t.name];t.tags=tagsOf(t);t.text=describe(t);if(tall[t.element]&&plainTower(t)){const c=tall[t.element](t);if(c)t.crest=c}if(t.adept)t.adept.text=learned(t,t.adept.set,2);if(t.master)t.master.text=learned(t,t.master.set,3);if(t.other)t.other.text=learned({...t,master:t.other},t.other.set,3)}
 return catalogs[gov[0]]=list
}
// Traits every tower of a school has. Its own line tells them, so the towers do not repeat them.
const usualOf={Steel:{notch:[.05,.25,3],bossX:.75},Frost:{slow:1.5},Venom:{tox:.65},Arcane:{silence:1,ramp:[.12,1.2]},Stone:{stun:[1,.5]},Light:{mark:1.5,reveal:true},Shadow:{feast:[.004,.45],exec:.1},Wind:{airX:2},Jade:{coin:1}}
const nth=n=>n+({2:'nd',3:'rd'}[n]||'th')
const pc=x=>Math.round(x*100)+'%'
function tagsOf(t){
 const r=[],area=t.splash||t.flame||t.fan||t.blaze||t.glint||t.stomp||t.pierce||t.multi||t.mode==='pulse'||t.rain||t.creep||t.erupt||t.roam||t.orb||t.rail||t.link||t.pyre||t.lava||t.shatter||t.cloud||t.hole||t.roll||t.lift||t.spell==='freeze'||t.nova||t.rebirth||t.steam||t.gas||t.geyser||t.surf||t.arms||t.down||t.spell==='dragon'||t.surge||t.typhoon||t.column||t.sun||t.glaciate||t.sky||t.vines||t.moon||t.chasm||t.eye||t.circle||t.tether||t.thaw||t.torch||t.swords||t.ricochet||t.cairn||t.aurora||t.sand||t.gargoyles||t.mode==='sweep'||t.lode||t.zaps||t.slab||t.seal||t.dam||t.storeys||t.ship||t.spikes||t.cross||t.nerves||t.stars||t.hellchain||t.gravestone||t.swell||t.disc||t.moonbeam||t.halo||t.sunray||t.plasma||t.weather||t.snow||t.doom||t.souls8||t.tarry
 if(t.spell&&!t.damage)return {hex:['Spell','Stop','Single target'],flare:['Spell','Reveals'],rewind:['Spell','Stop'],weigh:['Spell','Single target','Boss hunter'],master:['Spell','Single target','Boss hunter']}[t.spell]
 if(t.spell)r.push('Spell')
 if(!t.damage)return t.mode==='aura'?['Aura']:t.mode==='hold'?['Stop']:t.mode==='gold'?['Income']:t.mode==='ward'?['Shelter']:t.mode==='wall'?['Stop']:t.mode==='bless'?['Free strikes']:t.mode==='flood'?['Slow','Ground only']:t.mode==='mirror'?['Aura']:t.mode==='garden'?['Aura']:t.mode==='toll'?['Income']:[]
 r.push(t.hits==='a'?'Air only':t.hits==='g'?'Ground only':'Hits air')
 if(t.hits==='a')r.push('Hits air')
 if(area)r.push('Area');if(t.chain2)r.push('Chain')
 if(t.spell==='devour')r.push('Single target','Execute')
 if(!area&&!t.spell&&!t.squad&&!t.thralls&&!t.chain2&&!t.tox&&t.damage/t.rate>16*(t.cost>300?4:1))r.push('Single target')
 if(t.type)r.push(t.type)
 if(t.airX>=1.6||t.hits==='a')r.push('Anti-air');if(t.slow)r.push('Slow');if(t.stun||t.back||t.hold||t.drag||t.squad||t.hole||t.lift||t.spell==='freeze'||t.icewall||t.fear||t.petrify||t.swap||t.sink||t.slide||t.mad||t.crater||t.open||t.gust||t.halt||t.corpse||t.bogged||t.scatter||t.returns||t.geyser||t.surf||t.arms||t.daze||t.flash||t.ebb||t.clay||t.mercy||t.column||t.glaciate||t.dawn||t.chasm||t.eye||t.fence||t.lotus||t.zaps||t.dam||t.bubble||t.angel||t.keep8||t.whisk)r.push('Stop')
 if(t.reveal||t.bare)r.push('Reveals');if(t.tox||t.gas)r.push('Poison');if(t.exec||t.sink)r.push('Execute');if(t.bossX>1||t.ramp||t.verdict)r.push('Boss hunter');if(t.range>=3.9)r.push('Long range')
 return [...new Set(r)]
}
// Card text is written from the numbers above, so it can never disagree with the rules. A standing tower
// shows the values of its level, what an upgrade adds follows in brackets until it is fully upgraded.
// "now" holds what the Governor's way changes: slow, how strong slows are, and mark, how much marks add.
// What all towers of a school do (usual) stands in the school's own line and is not repeated here.
function describe(t,now={slow:.45,mark:.25}){
 const s=[],L=(t.level||1)-1,per=x=>L<2?' ('+x+'/level)':'',num=x=>+x.toFixed(1),many=(n,one,more=one+'s')=>num(n)+' '+(num(n)===1?one:more)
 const usual=k=>t.master?.set[k]===undefined&&!t.hybrid&&!t.ultimate&&JSON.stringify(t[k])===JSON.stringify(usualOf[t.element]?.[k]),has=k=>t[k]&&!usual(k),rate=num(t.rate/(t.quick?1+t.quick*L:1))
 const say=(k,text)=>{if(t[k])s.push(text(t[k]))}
 if(t.mode==='aura'){const a=t.aura,p=[];for(const [k,n] of [['damage','damage'],['rate','attack speed'],['range','range']])if(a[k])p.push('+'+pc(a[k]+.05*L)+' '+n);s.push('Towers within '+t.range+' tiles get '+p.join(' and ')+per('+5 points')+'. Does not stack.')}
 if(t.mode==='gold')s.push('Pays '+t.gold+' gold after every wave. Two at most.')
 if(t.mode==='hold')s.push('Every '+rate+' s it stops the first '+(t.many?t.many+' ground enemies':'ground enemy')+' in range for '+num(t.hold)+' s'+per('+0.4 s')+'. Bosses only briefly.')
 if(t.mode==='pet')s.push('Sends out '+(t.pet||'a golem')+' that hunts the first '+(t.hits==='g'?'ground enemy':'enemy')+' anywhere on the map.')
 if(t.mode==='ward')s.push((L?'The first '+(L+1)+' enemies that get':'The first enemy that gets')+' through in a wave cost'+(L?'':'s')+' no life'+per('+1')+'. Not bosses.')
 if(t.mode==='mine')s.push('Lays a mine on the road every '+rate+' s, up to '+t.mines+'. Mines stay between waves.')
 if(t.global&&!t.focus&&t.mode!=='sweep'&&t.spell!=='downpour')s.push(t.spell?'Reaches the whole map.':'Strikes the toughest enemy, anywhere on the map.')
 say('charge',v=>'Charges between shots: +'+pc(v[0])+' damage per second, up to +'+pc(v[1])+'.')
 if(t.ley)s.push('+1% damage for every mana you hold.')
 say('opener',v=>v[1]+'× damage against enemies above '+pc(v[0])+' health.')
 if(t.mode==='grave')s.push('Every '+t.souls+' deaths nearby raise a skeleton for 9 s, the first enemy raises one at once. Up to '+(t.cap||graveCap)+' at once.')
 say('drag',v=>'Hooks its target and drags it back '+many(v+.4*L,'tile')+per('+0.4')+'. Bosses barely move.')
 if(t.mode==='squad')s.push('Posts '+many(t.squad+L,'soldier')+per('+1')+' on the road. Each holds '+({4:'four'}[t.crowd]||'two')+' ground enemies until he falls. Replaced after '+t.muster+' s. Not bosses or Thaw riders.')
 if(t.mode==='wall')s.push('Blocks the road for ground troops. Lasts '+num(t.stand*toughness[L])+' s against one enemy, less against more or bigger ones'+per('longer')+'. Rebuilt after '+rate+' s.')
 if(t.mode==='bless')s.push((L?'The first '+(L+1)+' strikes of every wave are':'The first strike of every wave is')+' free'+per('+1')+', without waiting time and 50% stronger.')
 if(t.mode==='thrall')s.push('Regular enemies that die nearby rise and fight for you for '+t.last+' s, up to '+(t.thralls+L)+' at once'+per('+1')+'.')
 say('lava',v=>'Every '+rate+' s it pours lava '+(v[0]+L)+' tiles up the road'+per('+1')+'. It burns for '+v[1]+' s.')
 if(t.spell==='devour')s.push('Every '+rate+' s it swallows the toughest regular enemy in range'+per('faster')+'. Bosses are only bitten.')
 say('shatter',v=>'Slowed or frozen enemies that die in its range shatter: everyone within '+v[0]+' tiles takes '+pc(v[1]*(1+.25*L))+' of their full health'+per('more')+'.')
 if(t.spell==='freeze')s.push('Every '+rate+' s it freezes everyone in range for '+num(t.last+.4*L)+' s'+per('+0.4 s')+'. Bosses only briefly.')
 say('cloud',v=>'Every '+rate+' s it sends out a thundercloud that follows the enemies for '+v[1]+' s and strikes '+v[2]+' of them twice a second.')
 say('plague',v=>'When a victim dies, '+pc(v[2]*potency)+' of its poison jumps to each of the '+v[0]+' nearest.')
 say('hole',v=>'Every '+rate+' s it opens a black hole on the densest group. For '+v[1]+' s it drags in everyone within '+v[0]+' tiles and hits twice a second.')
 say('roll',v=>'Every '+rate+' s it sends a boulder '+(v+L)+' tiles up the road'+per('+1')+' that hits all ground enemies and knocks them back.')
 say('lift',v=>'Every '+rate+' s a whirlwind lifts the densest group for '+num(v[1]+.4*L)+' s'+per('+0.4 s')+' and hits again when it drops them. Not bosses or Thaw riders.')
 if(t.spell==='hex')s.push('Every '+rate+' s it turns the '+(t.prey6>1?t.prey6+' toughest regular enemies':'toughest regular enemy')+' in range into '+(t.prey6>1?'frogs':'a frog')+' for '+(t.last+L)+' s'+per('+1 s')+': slow, harmless, takes 40% more damage. Not machines.')
 if(t.spell==='flare')s.push('Every '+rate+' s it reveals and marks the '+(t.prey6+L)+' toughest enemies in range'+per('+1')+' for '+t.last+' s: all towers deal '+pc(now.mark)+' more to them.')
 if(t.spell==='rewind')s.push('Every '+rate+' s it throws the first '+t.prey6+' enemies in range back '+many(t.last+.5*L,'tile')+per('+0.5')+'.')
 if(t.rain)s.push('Every '+rate+' s a storm falls on the densest group and hits everything within '+t.rain[0]+' tiles twice a second for '+t.rain[1]+' s.')
 if(t.jets)s.push('Four flames in a cross: burns everyone in its row and column.')
 else if(t.mode==='pulse')s.push('Hits everyone in range.')
 if(t.flame)s.push('Burns everyone in its line.')
 if(t.fan)s.push('Burns everyone in front of it.')
 if(t.blaze)s.push('The blast reaches '+t.blaze+' tiles along the road for '+pc(t.splash[1])+'.')
 say('glint',v=>'The ray leaps on to up to '+v[0]+' more marked enemies for '+pc(v[1])+'.')
 say('spill',v=>'Also hits every soaked enemy within '+v[0]+' tiles of the target for '+pc(v[1])+'.')
 say('stomp',v=>'Its blows also hit and stun ground enemies within '+many(v[0],'tile')+' for '+pc(v[1])+'.')
 if(t.repeat&&t.element!=='Jade')s.push('Every '+nth(t.repeat)+' attack strikes twice.')
 if(has('hose')&&t.hose>.1)s.push('Pushes twice as hard.')
 if(has('notch'))s.push('Every hit breaks armor: all towers deal '+pc(t.notch[0])+' more for each, up to '+pc(t.notch[1])+'.')
 say('splash',v=>t.blaze?'':'Blast within '+many(v[0],'tile')+' for '+pc(v[1])+' damage.')
 say('pierce',v=>v[0]>90?'Goes through everyone in its line'+(v[1]<1?' for '+pc(v[1])+'.':' with full force.'):'Pierces '+v[0]+' more enemies for '+pc(v[1])+'.')
 if(t.leaps)s.push('Leaps on to '+many(t.chain2[0],'more enemy','more enemies')+' for '+pc(t.chain2[1])+', with luck to '+t.leaps+'.')
 else if(has('chain2'))s.push('Jumps to '+many(t.chain2[0],'more enemy','more enemies')+' for '+pc(t.chain2[1])+'.')
 say('multi',v=>t.eyes9?'Watches two enemies at once, with a bonus for each.':t.converge9?'Shoots '+v+' missiles, all at the toughest enemy.':'Shoots '+v+' targets.')
 if(has('ramp'))[t.ramp].forEach(v=>s.push('Each further hit on the same enemy adds '+pc(v[0])+', up to +'+pc(v[1])+'.'))
 say('pack',v=>'+'+pc(v[0])+' damage for each other Conductor right beside it, up to '+v[1]+'.')
 if(t.wild===5)s.push('Never rolls below half of its damage.')
 say('toss',v=>'Every '+nth(v[0])+' attack lifts its target off the ground for '+v[1]+' s.')
 if(t.wild===10)s.push('One attack in ten strikes for 600%, the others for 44%.')
 if(has('tox'))s.push('Poisons for '+pc(t.tox*potency)+' damage.')
 say('burn',v=>(t.element==='Venom'?'Leaves acid on the ground for ':'Sets the ground on fire for ')+v[1]+' s.')
 if(has('slow'))s.push((t.spell==='freeze'?'Then slows':'Slows')+' by '+pc(now.slow)+' for '+t.slow+' s.')
 if(has('stun'))s.push(t.stun[0]===1?'Stuns for '+t.stun[1]+' s.':'Every '+nth(t.stun[0])+' attack stuns for '+t.stun[1]+' s.')
 say('back',v=>'Every '+nth(v[0])+' attack throws enemies back '+many(v[1],'tile')+'.')
 say('vsSlow',v=>v+'× damage against slowed or stunned enemies.')
 say('vsTox',v=>v+'× damage against poisoned enemies.')
 if(has('airX'))s.push(t.airX+'× damage against flyers.')
 if(has('bossX')&&!t.big9)s.push(t.bossX+'× damage against bosses.')
 if(has('exec'))s.push('Kills regular enemies below '+pc(t.exec)+' health.')
 if(has('feast'))s.push('Every death in range adds '+(t.feast[0]*100).toFixed(1)+'% damage for good, up to +'+pc(t.feast[1])+'.')
 if(has('mark'))s.push('Marks for '+t.mark+' s: all towers deal '+pc(now.mark)+' more to it.')
 if(has('crack'))s.push('Cracks armor for '+t.crack[1]+' s: all towers deal '+pc(t.crack[0])+' more.')
 if(has('silence'))s.push('Switches off special abilities for '+t.silence+' s.')
 if(t.blight&&!t.tox)s.push('Stops healing.')
 if(has('reveal'))s.push('Reveals the invisible.')
 say('mana',v=>'Every '+nth(v)+' hit restores 1 mana.')
 say('heal',v=>'Restores one life every '+v+' waves, up to 25.')
 say('near',v=>'Cannot fire closer than '+many(v,'tile')+'.')
 say('icewall',v=>'Every '+nth(v[0])+' bolt raises a wall of ice in front of its target. It lasts '+num(v[1]+1.5*L)+' s against one enemy'+per('+1.5 s')+'.')
 say('rally',v=>'After '+v[0]+' shots by towers within 2.2 tiles it hits everyone in range for '+pc(v[1])+' damage.')
 say('creep',v=>'Every '+rate+' s '+(v[0]+L)+' shells'+per('+1')+' walk up the road tile by tile. Each hits everyone within '+v[1]+' tiles.')
 say('link',v=>'Ties its target to the '+(v[0]-1)+' nearest enemies for '+v[2]+' s: '+pc(v[1]+.05*L)+per('+5 points')+' of all damage to one also hits the others.')
 say('detonate',v=>'Every '+nth(v[0])+' attack sets off all poison in its victims at once for '+pc(v[1])+' of what was left.')
 say('echo',v=>'Repeats every strike you cast after 1.5 s with '+pc(v+.15*L)+' of its force'+per('+15 points')+'.')
 say('erupt',v=>'Every '+rate+' s '+(v[0]+2*L)+' lava bombs'+per('+2')+' fall on the road in range, hit within '+v[1]+' tiles and leave burning ground.')
 say('roam',v=>'Every '+rate+' s it sends a pillar of fire up the road. For '+v[1]+' s it burns everyone within '+v[0]+' tiles twice a second and leaves flames behind.')
 say('pyre',v=>'Enemies that die in its range burn on for '+v[1]+' s: '+pc(v[0]*(1+.25*L))+' of their full health per second to others'+per('more')+'.')
 say('hasten',v=>'All poison in its victims works twice as fast and '+pc(v-1)+' stronger.')
 say('orb',v=>'Every '+rate+' s it rolls a frozen orb up the road. For '+v[1]+' s it hits everyone within '+v[0]+' tiles twice a second.')
 say('ground',v=>'Flyers it hits crash and walk for '+(v+L)+' s'+per('+1 s')+'. Any ground tower can hit them then.')
 say('charged',v=>'If a victim dies within 3 s, it bursts into ball lightning: '+v[0]+' neighbors take '+pc(v[1])+' damage and are charged as well.')
 say('rail',v=>'Hits everyone on its line across the whole map, '+pc(v)+' harder with each victim.')
 say('fear',v=>'Regular enemies below '+pc(v[0])+' health run back toward the gate for '+v[1]+' s.')
 say('crossing6',v=>'Follows your rule. Dark: after every '+v[0]+' deaths its souls strike the '+(v[1]+2*L)+' toughest enemies'+per('+2')+' for '+pc(v[2])+' damage. Bright: every third attack lights a spark in the '+(3+L)+' nearest towers'+per('+1')+'. Colorful: it has the touch of all your elements.')
 say('sink',v=>'Regular enemies sink after '+(v-L)+' hits'+per('−1')+', champions after twice as many.')
 say('verdict',v=>v[0]+' s after its hit the enemy takes '+pc(v[1]+.1*L)+per('+10 points')+' of all damage it suffered since then once more.')
 say('reap',v=>'Every '+nth(v[0])+' enemy that dies in its range becomes a bolt at the toughest enemy on the map for '+pc(v[1])+' damage.')
 say('feathers',v=>'Every hit leaves a feather. Every '+v[0]+' s it calls them all back: '+pc(v[1])+' damage for each.')
 say('petrify',v=>'Every '+nth(v[0])+' attack turns a regular enemy to stone for '+num(v[1]+.5*L)+' s'+per('+0.5 s')+'. Ground enemies behind it cannot get past.')
 say('swap',v=>'Every '+(v-L)+' s'+per('−1 s')+' it sends the front runner in range to the end of the line. Not bosses or Thaw riders.')
 say('cheer',v=>'When an enemy dies in its range, the towers there attack '+pc(v)+' faster for 2 s.')
 say('shrapnel',v=>'Splinters hit '+v[0]+' more enemies within 2.2 tiles for '+pc(v[1])+'.')
 if(t.sweep)s.push('Every blow of a soldier hits all enemies around him.')
 say('trail',v=>'The fire also burns on the next '+(v-1)+' tiles up the road.')
 if(t.sticky)s.push('Its lava slows.')
 say('spit',v=>'Then spits out the bones: everyone in range within 1.6 tiles of the victim takes '+pc(v)+' of the health it had left.')
 if(t.minefire)s.push('Mines leave burning ground behind.')
 say('icefloor',v=>'Its hits leave ice on the road for '+v+' s that slows.')
 say('bite',v=>'Everyone it freezes loses '+pc(v)+' of their full health, bosses 1%.')
 say('critStun',v=>'The big bolt also stuns for '+v+' s.')
 say('brood',v=>'Sends out '+v+' instead of one.')
 say('carry',v=>'Keeps '+pc(v)+' of the bonus when it changes targets.')
 say('collapse',v=>'At the end the hole hits everyone inside for '+pc(v)+' damage.')
 say('pause',v=>'Those thrown back stand still for '+v+' s.')
 say('bounty',v=>'Every kill on the map pays '+pc(v)+' more gold.')
 say('thorns',v=>'Enemies at the wall lose '+pc(v)+' of their health per second, bosses a tenth of that.')
 if(t.shelter)s.push('Towers in its range cannot be disabled.')
 say('wrath',v=>'Each time it saves a life, every enemy on the map loses '+pc(v)+' of their full health, bosses 2%.')
 if(t.again)s.push(t.spell?'After a kill he strikes again at once.':'After a kill it shoots again at once.')
 say('tithe',v=>'Each of its kills gives '+v+' mana.')
 say('lastBreath',v=>'When their time is up, its risen explode for '+pc(v)+' damage within 1.4 tiles.')
 say('vsWet',v=>v+'× damage against soaked enemies.')
 if(t.wet&&(t.hybrid||t.ultimate))s.push('Soaks for '+t.wet+' s.')
 say('geyser',v=>'Every '+rate+' s a geyser hits the thickest crowd within '+many(v[0],'tile')+' and hurls it into the air for '+v[1]+' s. Not bosses or Thaw riders.')
 if(t.mode==='flood')s.push('Ground troops in range are soaked and '+pc(t.flood+.08*L)+' slower'+per('+8 points')+'. Does not stack.')
 say('drown',v=>'Whoever wades there loses '+pc(v)+' of their full health per second, bosses a tenth of that.')
 say('surf',v=>'Every '+rate+' s a breaker rolls '+(v+L)+' tiles up the road'+per('+1')+' and carries ground troops back with it. Bosses only slow down.')
 if(t.mode==='grasp')s.push('Seizes '+(t.arms+L)+' enemies in range'+per('+1')+' and crushes them for '+t.squeeze+' s, each enemy once. Bosses are not held.')
 say('down',v=>'Every '+rate+' s it rains on the whole map for '+v+' s: everyone is soaked and hit twice a second.')
 if(t.mode==='mirror')s.push('Copies the attacks of the '+(t.twice?'two strongest towers':'strongest tower')+' in its range with '+pc(t.mirror+.1*L)+' of the force'+per('+10 points')+'.')
 if(has('coin'))s.push('Each of its kills pays '+t.coin+' gold more.')
 say('daze',v=>'Every '+nth(v[0])+' stroke makes regular enemies walk back for '+v[1]+' s.')
 if(t.mode==='garden')s.push('Towers within '+t.range+' tiles gain '+pc(t.garden[0]+.01*L)+' damage'+per('+1 point')+' for every wave it stands, up to +'+pc(t.garden[1])+'. Does not stack.')
 if(t.spell==='dragon')s.push('Every '+rate+' s a jade dragon flies from the castle to the gate and burns everyone on the way'+(L?', biting '+(L+1)+' times':'')+per('+1 bite')+'.')
 if(t.twin)s.push(t.spell==='boulder'?'Sends a second boulder at the last enemy in range.':t.spell==='cloud'?'Sends a second cloud that hunts the toughest enemy.':t.spell==='surf'?'A second breaker catches the last enemy in range.':t.spell==='dragon'?'A second dragon flies the other road.':'Raises a second whirlwind on another group.')
 say('weigh',v=>'Every '+rate+' s it takes '+pc(v+.06*L)+' of the health they have left'+per('+6 points')+' from the '+t.prey6+' toughest enemies in range. Bosses lose a fifth of that.')
 if(t.mode==='toll')s.push('Every enemy that enters its range pays '+(t.toll+L)+' gold once'+per('+1')+'.')
 say('customs',v=>'Whoever pays is slowed for '+v+' s.')
 say('insight',v=>'Every '+rate+' s he strikes the toughest enemy in range with '+pc(v+.1*L)+' of all damage'+per('+10 points')+' that towers within 2.2 tiles have dealt since his last blow.')
 say('surge',v=>'Every bolt also hits all soaked enemies on the map for '+pc(v)+'.')
 say('flash',v=>'Soaked enemies it hits freeze solid for '+num(v+.5*L)+' s'+per('+0.5 s')+'. That dries them.')
 say('koi',v=>'Every wave without a breach adds '+pc(v[0])+' damage for good, up to +'+pc(v[1])+'. A breach costs '+pc(3*v[0])+'.')
 say('clay',v=>'Every '+nth(v[0])+' enemy that dies in its range becomes a clay warrior who blocks the road for '+(v[1]+4*L)+' s'+per('+4 s')+', up to four at once.')
 say('lantern',v=>'Hangs a lantern on its victims. When one dies, it flies on and hits the next for '+pc(v[0])+', a quarter more each time, up to '+v[1]+' times.')
 if(t.patina&&t.ultimate)s.push('Gains '+pc(t.patina[0])+' damage for every wave it stands, up to +'+pc(t.patina[1])+'.')
 for(const k in riteText)if(t[k]!==undefined&&t[k]!==null)s.push(riteText[k](t,t[k],L,per))

 if(t.crowds)s.push('Aims at the thickest crowd.')
 say('mass',v=>'The boulder gains '+pc(v)+' damage with every enemy it hits.')
 say('quake',v=>'Every '+nth(v[0])+' blow stuns all ground enemies within '+v[1]+' tiles for 0.6 s.')
 say('tumble',v=>'The stone rolls on for a tile up the road and hits for '+pc(v)+' damage.')
 say('ore',v=>'Kills by Stone towers next to it pay '+v+' gold more.')
 say('bait',()=>'All towers aim first at the enemies it is holding.')
 say('scree',v=>'The boulder leaves scree on the road for '+v+' s that slows.')
 say('menhir',v=>'Every '+nth(v[0])+' blow sets a stone on the road that blocks it for '+(v[1]+Math.max(0,L-1))+' s against one enemy.')
 say('glut',v=>'If a shot hits at least '+v+' enemies, the next one is loaded twice as fast.')
 say('collapse6',v=>'When the wall falls, ground enemies within 1.5 tiles are stunned for '+num(v+.4*Math.max(0,L-1))+' s.')
 say('homing',v=>'The firebird hits everyone again on its way back for '+pc(v)+'.')
 if(t.stoke)s.push('Aims first at enemies on hot road.')
 say('draw',v=>'Reaches '+v+' tiles further for every hot road tile around it, up to 0.75.')
 if(t.embers)s.push('Also heats the road tiles before and behind the target.')
 say('vein',v=>'Lava runs a tile further for every hot tile it crosses, up to '+v+'.')
 say('flyby',v=>'Every '+nth(v)+' attack the phoenix flies six tiles up the road, hits everyone below and heats every tile.')
 if(t.offering)s.push('Where it swallows someone, the road erupts at once.')
 if(t.fuse)s.push('An exploding mine sets off the mines next to it.')
 if(t.brink)s.push('Aims first at whoever is closest to freezing solid.')
 say('linger',v=>'Every stroke keeps frozen enemies frozen '+v+' s longer, up to 1.2 s.')
 say('floe',v=>'From frozen ground enemies a block of ice breaks off, slides '+v[0]+' tiles up the road, hits for '+pc(v[1])+' and chills.')
 say('tomb',v=>'Ground enemies that die frozen in its range block the road for '+(v+Math.max(0,L-1))+' s against one enemy. Up to two at once.')
 say('icing',v=>'Flyers that freeze solid in its range fall to the ground for '+num(v+.5*Math.max(0,L-1))+' s.')
 if(t.shardcold)s.push('Its shards also chill.')
 if(t.whiteout)s.push('Also hits ground troops, for '+pc(t.groundX)+'.')
 say('breath',v=>'Loads '+v+' s faster whenever an enemy freezes solid, anywhere.')
 say('puddle',v=>'Leaves a puddle on the road for '+v+' s that soaks.')
 say('sluice',v=>'Every '+v[0]+' s a wave carries ground troops '+many(v[1]+Math.max(0,L-1),'tile')+' back.')
 if(t.ferry)s.push('If a whirlpool is close, it carries its catch there and sets it off.')
 say('haul',v=>'Drags its victims '+many(v+.4*Math.max(0,L-1),'tile')+' back before it lets go. Not bosses.')
 if(t.rainlink)s.push('While it rains, lightning jumps to one more enemy.')
 say('dew',v=>'Copied attacks soak for '+v+' s.')
 say('ebb6',v=>'When the rain ends, soaked ground troops are washed back '+many(v,'tile')+'.')
 say('gorge',v=>'Aims at the most poisoned enemy and spreads '+pc(v[1]*potency*(t.multi>1?.33:1))+' of its poison within '+v[0]+' tiles.')
 if(t.agent)s.push('Leaves '+agentNames[t.agent]+'.')
 if(t.seek&&t.agent)s.push('Goes first for enemies that do not carry its '+agentNames[t.agent]+' yet.')
 say('toadstool',v=>'Enemies that die with spores leave a toadstool on the road. It poisons the next ground enemy and covers it in spores. Up to '+v+' at once.')
 if(t.twinbrew)s.push('Every reaction in its range also happens to the nearest other enemy.')
 if(t.carriers)s.push('Poison, spores and acid for reactions jump along with the plague.')
 if(t.tunnel)s.push('Reaches every enemy that carries spores, anywhere on the map.')
 say('drip',v=>'Its acid also reaches everyone within '+v+' tiles of the target.')
 if(t.conduct)s.push('Jumps to the enemies with the most charges first.')
 if(t.earth)s.push('Its big bolt discharges the target at once.')
 say('conductive',v=>'Discharges in its range reach '+v+' tiles further.')
 say('thick',v=>'Under its cloud every hit by a Storm tower leaves '+v+' charges.')
 if(t.cling)s.push('Charges do not fade in its range. If a charged enemy dies there, they jump to the nearest one.')
 say('relay',v=>'After every '+v+' discharges anywhere it fires at once.')
 say('gridfeed',v=>'Every discharge in its range charges it by '+pc(v)+'.')
 say('lowvolt',v=>'In its range '+v+' charges are enough for a discharge.')
 if(t.overload)s.push('Keeps its charge from shot to shot until it is full. The full shot discharges every charged enemy in range.')
 if(t.tuning)s.push('Goes first for enemies that need only its hit to take off.')
 say('collide',v=>'Whoever it throws back crashes into the next one in line: '+pc(v)+' damage to both.')
 say('snare',v=>'Lifted enemies that land in its range are held for '+v+' s.')
 if(t.wander)s.push('The whirlwind travels up the road and picks up more enemies.')
 if(t.headwind)s.push('In its range it takes one Wind tower less to lift an enemy.')
 say('fling',v=>'Whoever it hits in the air lands '+many(v,'tile')+' further back.')
 say('swoop',v=>'Goes first for lifted enemies and hits them '+v+'× as hard.')
 say('rush',v=>'When a lifted enemy lands in its range, all towers there attack '+pc(v)+' faster for 3 s.')
 if(t.rebound)s.push('When a lifted enemy lands in its range, the impact lifts the nearest other one.')
 say('known',v=>'Against enemies on road they have walked before it starts with '+pc(v)+' of its full bonus.')
 say('interest',v=>'Every '+nth(v)+' enemy thrown back in its range gives 1 mana.')
 say('hop',v=>'When the spell ends, the frog hops '+many(v,'tile')+' back.')
 say('horizon',v=>'Whoever is inside at the end takes 20% more from all towers for '+v+' s.')
 say('relive',v=>'Whoever it throws back takes '+pc(v)+' of the damage of the last 3 s again.')
 say('focusfire',v=>'With fewer targets than missiles, the spare ones hit the same enemies again for '+pc(v)+'.')
 say('aftertone',v=>'After every throw in its range, its next shot hits '+v+'× as hard.')
 say('leysurge',v=>'Each shot also hits every enemy in range that walks its road again, for '+pc(v)+'.')
 say('omen',v=>'Every '+v+' s it gilds a victim for 4 s: if it dies in that time it pays double.')
 say('panic',v=>'Enemies walking back take those they meet along for '+v+' s.')
 say('grab',v=>'Every '+v[0]+' s its roots hold the first ground enemy in range for '+v[1]+' s.')
 if(t.keen)s.push('The dragon picks the road with the most enemies.')
 say('pour',v=>pc(v)+' of the health it takes also strikes the weakest enemy in range.')
 say('broke',v=>'Every '+nth(v[0])+' payer has to wait '+v[1]+' s.')
 if(t.learn)s.push('His blow also carries what his strongest neighbor'+(t.learn>1?'s ('+t.learn+')':'')+' can do: slow, poison, stun, crack, mark, soak or blast.')
 if(jadeRule(t)){const a=awakening(t);s.push('Awakens after '+wakeAt[0]+' waves: '+a[2][0].toLowerCase()+a[2].slice(1)+'. After '+wakeAt[1]+' waves: '+a[3]+'.')}
 if(t.flank)s.push('Aims first at enemies that another Steel tower has just hit from the other side.')
 if(t.signal)s.push('Enemies in its range can be surrounded twice as often.')
 if(t.snag)s.push('Whoever stands in the way of a hooked enemy is dragged along.')
 say('bracket',v=>'Every further shot at the same stretch of road hits '+pc(v[0])+' harder, up to +'+pc(v[1])+'.')
 say('leash',v=>'Flyers it hits hang on the line for '+v+' s and get no further.')
 if(t.flankers)s.push('Each soldier counts as a side of his own in the crossfire.')
 say('anchor',v=>'The hooked enemy stays chained for '+v+' s and blocks ground troops behind it. Not flyers, bosses or Thaw riders.')
 say('crash',v=>'Flyers it kills crash: ground troops within '+v[0]+' tiles lose '+pc(v[1])+' of the flyer\'s full health.')
 say('beamshot',v=>'The tower at the other end of a beam repeats its shot for '+pc(v)+'.')
 if(t.prism)s.push('Beams that pass through its range are twice as wide.')
 say('glare',v=>'Marked enemies cannot use abilities for '+v+' s. Not bosses.')
 say('split',v=>'If the shot meets a beam, it splits and hits '+v[0]+' more enemies nearby for '+pc(v[1])+'.')
 say('hallow',v=>'A free strike leaves light on the road for '+(v+Math.max(0,L-1))+' s that marks and reveals.')
 say('final',v=>'Once an enemy it has hit drops below '+pc(v)+' health, it strikes again at once, at any distance.')
 say('web',v=>'Joins in a beam with every Light tower within '+v+' tiles, at any angle.')
 say('awe',v=>'When it kills, regular enemies within '+v[0]+' tiles flee for '+v[1]+' s.')
 say('haunter',v=>'Reaches enemies on cursed ground '+v+' tiles beyond its range.')
 if(t.opengraves)s.push('Its skeletons climb out of cursed ground in range, close to the enemies.')
 say('sacrifice6',v=>'Whoever it executes counts as '+v+' deaths for the curse.')
 say('stream',v=>'The souls of the fallen fly to it and hit everyone on their way for '+pc(v)+'.')
 if(t.overlord)s.push('In its range the hands hold bosses as long as anyone else.')
 if(t.again6)s.push('When its risen fall apart, they count as a death for the curse once more.')
 say('wakeall',v=>'Every '+nth(v)+' toll hands hold everyone on cursed ground in range.')
 say('discharge',v=>'After every '+v[0]+' deaths in its range everyone on cursed ground, anywhere on the map, takes '+pc(v[1])+' damage.')
 say('tether',v=>'Every shot strings a glowing chain from its target to another enemy within 3 tiles for '+num(v[1]+.4*L)+' s'+per('+0.4 s')+'. Everyone it touches burns for '+pc(v[0])+' damage per second.')
 say('thaw',v=>'Its slow adds up, to 6 s at most. Every '+nth(v[0])+' attack burns all slow off within '+v[2]+' tiles: '+pc(v[1]+.15*L)+' damage'+per('+15 points')+' per second left.')
 say('swamp',v=>'Poisoned enemies that die in its range explode: '+pc(v[1]+.2*L)+' of the poison left'+per('+20 points')+' within '+v[0]+' tiles.')
 say('mirrorfire',v=>'The hottest fire in its range also burns under the thickest crowd on the map, with '+pc(v+.15*L)+' of its heat'+per('+15 points')+'.')
 say('torch',v=>'Sets its target alight for '+v[0]+' s, then it bursts within '+v[2]+' tiles: '+pc(v[1]+.03*L)+' damage'+per('+3 points')+' for every hit it took from any tower, up to 30.')
 say('pressure',v=>'After '+(v-3*L)+' attacks'+per('−3')+' by towers within 2.2 tiles they all attack again at once and it hits everyone in range. At most every 3 s.')
 say('coat',v=>'Towers within 2 tiles poison with every hit, for '+pc((v+.07*L)*potency)+' damage'+per('+'+Math.round(7*potency)+' points')+'. Does not stack.')
 say('swords',v=>(v+L)+' swords'+per('+1')+' hover over the road and strike everyone who passes, 55% damage each. Each kill by them adds a sword until the wave ends, up to 12.')
 say('ricochet',v=>'The shot bounces on from tower to tower, up to '+(v[0]+L)+' times'+per('+1')+'. At each it hits the enemy closest by, '+pc(v[1])+' harder every time.')
 say('fence',v=>'Every '+t.rite[1]+' s a frozen bolt stands across the road for '+(v[0]+L)+' s'+per('+1 s')+'. Whoever passes takes '+pc(v[1])+' damage and is stunned for 1 s.')
 say('cairn',v=>'For every '+(v[0]-L)+' seconds'+per('−1')+' enemies stand still in its range, a boulder falls on the thickest crowd on the map: '+pc(v[1])+' damage within '+v[2]+' tiles.')
 say('aurora',v=>'Northern lights wander along the road: they mark, slow and deal 60% damage per second within '+num(v+.2*L)+' tiles'+per('+0.2')+'.')
 say('shade',v=>'Every '+t.rite[1]+' s it pins down the shadow of the toughest enemy in range for '+(v+L)+' s'+per('+1 s')+'. Towers that reach the shadow hit the enemy, wherever it is.')
 say('lotus',v=>'Every '+nth(v[0])+' slowed or frozen enemy that dies in its range leaves a bud, up to '+(v[1]+2*L)+per('+2')+'. When an enemy nears the castle, one opens: 200% damage and 2 s of freeze within 1.8 tiles.')
 say('sparks',v=>'Poisoned enemies in its range give off sparks: twice a second '+(L>1?'the two nearest enemies take ':'the nearest enemy takes ')+pc(v)+' of the poison'+(L<2?', two at level III':'')+'.')
 if(t.mode==='sweep')s.push('Its beam turns and strikes everyone on the map once per turn.')
 say('fortune',v=>'Chance of a jackpot, '+pc(v[0]+.01*L)+' higher after every miss'+per('+1 point')+': '+pc(v[1])+' damage within 1.8 tiles and '+(8+4*L)+' gold'+per('+4')+'.')
 say('leech',v=>'Once per wave, enough poison damage in its range restores one life, up to 25, or pays '+v[1]+' gold'+per('−20% needed')+'.')
 say('light',v=>'Poisoned enemies are thrown back up to '+pc(v+.5*L)+' further'+per('+50 points')+', by any tower.')
 say('gargoyles',v=>'Every '+v[0]+' deaths in its range wake a gargoyle for good, up to '+(v[2]+L)+per('+1')+'. Each attacks an enemy of its own for '+pc(v[1])+' damage.')
 say('sand',v=>'Every '+t.rite[1]+' s a sandstorm covers the road within '+v[0]+' tiles for '+(v[1]+L)+' s'+per('+1 s')+'. The faster an enemy runs through it, the more it hurts.')
 say('rainbow',v=>'Spans a rainbow over the '+(v+L)+' strongest towers within 2.4 tiles'+per('+1')+': they always hit with the attack type that works best.')
 say('ravens',v=>''+v[0]+' ravens, one more for each death in its range, up to '+(v[1]+3*L)+per('+3')+'. Once a second each hits whoever is closest to the castle for '+pc(v[2])+' damage.')
 say('phantom',v=>'Each tower within 2.2 tiles gets a phantom across the road that shoots with '+pc(v+.07*L)+' of its force'+per('+7 points')+' and counts for crossfire.')
 say('mill',v=>'Towers within 2.2 tiles attack '+pc(v[0]+.01*L)+' faster'+per('+1 point')+' for each ground enemy in its range, up to +'+pc(v[1])+'.')
 say('armorer',v=>'After every wave one more tower within 2.2 tiles gets a blade for good: it hits one more enemy for 70%.'+(L>1?' A second round brings each a second blade.':' At level III a second blade each.'))
 say('lode',v=>'Every hit tears off a plate, up to 5: all towers deal 6% more for each, for good. The plate flies at '+(2+L)+' other enemies'+per('+1')+' within '+v[1]+' tiles for '+pc(v[0])+' damage.')
 say('zaps',v=>'Every '+t.rite[1]+' s it lifts '+(3+L)+' regular enemies'+per('+1')+' for '+v[0]+' s. Lifted enemies and flyers in range rain lightning on the ground: '+pc(v[1])+' damage twice a second.')
 say('brook',v=>'A brook carries '+pc(v[1]+.1*L)+' of the strongest poison in its range'+per('+10 points')+' '+(v[0]+3*L)+' tiles down the road'+per('+3')+' and soaks ground enemies.')
 say('gourd',v=>'Collects the poison left in enemies that die in its range. When full, it hits the toughest enemy there for '+pc(v[1])+per('−15% needed')+'.')
 say('slab',v=>'A slab on the road remembers the hardest hit of the wave there, up to '+v[1]+'× its own damage. Whoever steps on it takes '+pc(v[0]+.1*L)+' of that'+per('+10 points')+'.')
 say('trade',v=>'Every '+t.rite[1]+' s the toughest regular enemy in range trades its share of health with the weakest one there'+(L?', '+(v+L)+' pairs at once':'')+per('+1 pair')+'. Never below 12%.')
 say('tides',v=>'Every '+v[2]+' s in turn, towers within 2.2 tiles attack '+pc(v[0]+.05*L)+' faster or reach '+pc(v[1]+.05*L)+' further'+per('+5 points')+'. Each turn soaks everyone in range.')
 say('seal',v=>'Seals its victims for '+v[0]+' s. Hits by three other schools break the seal: '+pc(v[1]+L)+' damage within '+v[2]+' tiles'+per('+100 points')+'.')
 say('dam',v=>'Breaks once per wave, when a ground enemy nears the castle: '+pc(v+L)+' damage'+per('+100 points')+' on every road, ground troops are washed 2 tiles back. Not bosses.')
 say('storeys',v=>'Grows a storey every '+v[0]+' waves, up to '+(v[1]+L)+per('+1')+'. Each storey attacks an enemy of its own.')
 say('ship',v=>'A ghost ship sails the road with 2 guns, one more after every '+v[0]+' deaths, up to '+(v[1]+L)+per('+1')+'. Each deals '+pc(v[2])+' damage and soaks.')
 say('elders',v=>'The toughest enemy that fell in each wave fights for you from then on, the last '+(v+L)+per('+1')+'. Champions hit twice as hard. Not bosses.')
 say('bubble',v=>'Every '+nth(v[0])+' attack catches a regular enemy in a bubble for '+v[1]+' s, up to '+(3+L)+' at once'+per('+1')+'. It drifts back and bursts: '+pc(v[2])+' damage within 1.2 tiles.')
 say('kites',v=>'Flies kites over the '+(v[0]+L)+' strongest towers within 3 tiles'+per('+1')+'. Every 5th attack of theirs also hits whoever is closest to the castle for '+pc(v[1]+.2*L)+'.')
 say('first9',v=>'Its first bolt at every enemy hits '+v+'× as hard.')
 say('duel9',v=>'Stops every champion that comes into its range once, for '+v+' s.')
 say('champ9',v=>'The strongest tower in its range attacks another '+pc(v)+' faster.')
 if(t.big9)s.push('Drags bosses as far as anyone else and hits them 1.5× as hard.')
 say('direct9',v=>v+'× damage against enemies that are slowed or stand still.')
 if(t.deck9)s.push('Also hits ground troops, for '+pc(t.groundX)+'.')
 say('captain9',v=>'A captain joins them. He holds four enemies, hits twice as hard and stops a boss for '+v+' s.')
 say('heat9',v=>'Its flame gets '+pc(v[0])+' hotter every second it burns without a break, up to +'+pc(v[1])+'.')
 if(t.eight9)s.push('Its flames also burn along the diagonals.')
 say('keg9',v=>'Whoever dies in its fire explodes: everyone within '+v[0]+' tiles takes '+pc(v[1])+' of the dead enemy\'s full health and can explode too.')
 say('vent9',v=>'The lava gathers where it lands and burns '+v+'× as hot there.')
 say('skyfire9',()=>'Also hits flyers. Fire rains on the road below them.')
 say('bite9',v=>'Goes for bosses first and bites off '+pc(v)+' of the health they have left.')
 say('great9',v=>'Also keeps one great mine on the road. It grows with time, up to '+v+'× the damage.')
 say('cold9',v=>'Every hit counts as '+v+' colds.')
 say('midnight9',v=>'Every '+nth(v[0])+' stroke freezes everyone in range who has '+v[1]+' colds or more.')
 say('pick9',v=>'When it breaks the ice, that takes '+pc(v[0])+' of the full health, from bosses '+pc(v[1])+'.')
 say('grow9',v=>'Every enemy that freezes in its range lets it reach '+v[0]+' tiles further until the wave ends, up to '+v[1]+'.')
 say('shaft9',v=>'Hail keeps falling below the flyers it hits: ground troops there take '+pc(v[1])+' damage twice a second for '+v[0]+' s.')
 if(t.skewer9)s.push('Breaks the ice of frozen enemies even if it was broken before.')
 say('second9',()=>'Freezes the same enemies once more after they thaw, almost as long, and deals 200% damage again.')
 if(t.ball9)s.push('All leaps hit the same enemy.')
 say('call9',v=>'When the big bolt strikes, all Storm towers within '+v+' tiles fire at once.')
 if(t.dice9)s.push('Every other attack of the Storm towers right beside it rolls twice, and the better roll counts.')
 say('stand9',v=>'At the end a cloud stays over the thickest crowd for '+v+' s, grows wider and strikes on.')
 say('volt9',v=>'Deals '+pc(v)+' more for every charge on the enemy.')
 say('sure9',v=>'Against bosses and champions it never rolls below '+pc(v)+'.')
 say('supply9',v=>'After every '+nth(v[0])+' shot all Storm towers within 2.5 tiles attack '+pc(v[1])+' faster for '+v[2]+' s.')
 if(t.conc9)s.push('Poison in its target gets stronger twice as fast.')
 say('hotbed9',v=>'Hits '+pc(v)+' harder for every enemy in range, up to twelve.')
 say('corr9',v=>'Every reaction in its range also takes '+pc(v[0])+' of the full health, from bosses '+(v[1]*100).toFixed(1)+'%.')
 say('touch9',v=>'The sick infect the two enemies closest to them: every second '+pc(v)+' of their poison passes on.')
 say('devour9',v=>'Swallows poisoned regular enemies below '+pc(v)+' health and spits their poison at the next one.')
 say('brood9',v=>'After every '+nth(v[0])+' death a small snake joins until the wave ends, up to '+v[1]+'.')
 say('dissolve9',v=>'For '+v+' s its target counts as unarmored for all towers.')
 say('full9',v=>'While your mana is full, it hits '+v+'× as hard.')
 if(t.pass9)s.push('If a frog dies, the nearest regular enemy becomes one.')
 say('drift9',v=>'The hole drifts '+v+' tiles back up the road and takes everyone along.')
 say('borrow9',v=>'After every throw the towers in its range attack '+pc(v[0])+' faster for '+v[1]+' s.')
 say('reson9',v=>'After every strike or spell you cast, its next shot hits '+v+'× as hard.')
 say('weight9',v=>v+'× damage to the enemy it aims at.')
 say('smith9',v=>'Stone towers right beside it deal '+pc(v)+' more damage.')
 if(t.iron9)s.push('Holds bosses as long as anyone else.')
 say('slide9',v=>'At the end the boulder stays on the road and blocks it for '+v+' s against one enemy.')
 say('sentinel9',v=>'The golem stands on the road beside the tower and stops up to '+v+' enemies. When he is overrun, he hunts for 8 s and returns.')
 say('mountain9',v=>'Every '+nth(v)+' stone is twice as wide and hits twice as hard.')
 if(t.wall9)s.push('Keeps a second wall on the road.')
 say('long9',v=>'Its beams reach '+v+' tiles instead of 4.')
 say('zeal9',v=>'Towers in its range deal another '+pc(v)+' to marked enemies.')
 say('glass9',v=>'Those it marks lose '+(v*100).toFixed(1).replace('.0','')+'% of their full health per second while marked, bosses a tenth of that.')
 say('ray9',v=>'On a marked enemy the ray stays and hits again three times a second for '+pc(v)+'.')
 say('reveal9',v=>'Every free strike marks and reveals all enemies on the map for '+v+' s.')
 say('last9',v=>'Hits enemies below '+pc(v)+' health just as hard.')
 say('return9',v=>'Whoever it stops stands at the gate again with '+pc(v)+' health and still pays gold.')
 say('prey9',()=>'Aims at the toughest enemy and hits up to twice as hard, the more health it has left.')
 say('giant9',v=>'Instead of more skeletons one bone giant rises. Every new one makes him stronger, up to '+v+'×. He holds up to three enemies, each for 4 s at most.')
 say('frenzy9',v=>'Each of its kills makes the towers in its range '+pc(v[0])+' faster for '+v[2]+' s, up to '+pc(v[1])+'.')
 say('hoard9',v=>'Saves up the souls of the dead in its range and throws them at the next champion or boss: up to '+v+'× damage.')
 say('date9',v=>v[0]+' s after its hit the enemy loses '+pc(v[1])+' of its full health, bosses '+pc(v[2])+'.')
 say('serve9',v=>'Every kill of a risen one lets him stay '+v+' s longer.')
 say('chime9',()=>'Every death in its range tolls the bell at once, at most twice a second.')
 say('unison9',v=>'Hits '+pc(v[0])+' harder for each other Wind Harp on the same enemy, up to '+v[1]+'.')
 if(t.suction9)s.push('Pulls back whoever has walked past it, up to 2.5 tiles each, so that they bunch up.')
 say('net9',v=>'Enemies in the net take '+pc(v[0])+' more damage from all towers for '+v[1]+' s.')
 say('eye9',v=>'Then the whirlwind stands still for '+v+' s and lifts everyone who walks into it.')
 if(t.lane9)s.push('Also helps every tower in its row and column.')
 say('gust9',v=>'Every '+nth(v[0])+' shot sends a gust '+v[1]+' tiles up the road that hits everyone and throws them back a tile.')
 say('carry9',v=>'Every '+v[0]+' s the eagle carries a regular ground enemy '+v[1]+' tiles back and drops it for '+v[2]+'× damage.')
 say('chain9',v=>'Then '+v+' more geysers break out further up the road, for 70% damage.')
 say('race9',v=>'Towers in its range deal '+pc(v)+' more to soaked enemies.')
 say('tide9',v=>'The wave rolls twice as far and hits '+pc(v)+' harder with every enemy it carries.')
 if(t.grip9)s.push('Holds every boss once for '+t.squeeze+' s. Free arms squeeze the toughest victim.')
 say('burst9',v=>'Over the thickest crowd the rain falls '+v+'× as hard.')
 say('deep9',v=>'Copies the strongest tower with '+pc(v)+' of its force instead.')
 if(t.elder9)s.push('For the Jade towers right beside it every wave counts twice.')
 say('gong9',v=>'After every '+nth(v[0])+' stroke the towers in its range attack '+pc(v[1])+' faster for '+v[2]+' s.')
 say('branch9',v=>'The towers also see '+pc(v[0])+' further for every wave it stands, up to '+pc(v[1])+'.')
 say('old9',v=>'An old dragon comes too. He circles over the toughest enemy and bites '+v+' times.')
 if(t.heavy9)s.push('Takes the full share from every boss once.')
 say('debt9',v=>'Whoever has paid takes '+pc(v)+' more damage from all towers.')
 if(t.lesson9)s.push('After his blow the next attack of every tower within 2.2 tiles strikes twice.')
 if(!s.length)s.push('Shoots one enemy.')
 return s.filter(Boolean).map(x=>x.replace(/( for \d+%)(?! of| damage| \()/g,'$1 damage'))
}
// What level II or III adds. If it only changes a number, the change is told, not the whole ability again.
const changes={
 aura:(o,n)=>n.shelter?'Reaches '+n.range+' tiles.':'',many:(o,n)=>'Stops the first '+n.many+' enemies at once.',lava:(o,n)=>'The lava burns for '+n.lava[1]+' s.',mines:(o,n)=>'Up to '+n.mines+' mines.',
 shatter:(o,n)=>'Shards hit within '+n.shatter[0]+' tiles, for '+pc(n.shatter[1]*1.5)+' of the dead enemy\'s full health.',plague:(o,n)=>'The plague jumps to '+n.plague[0]+' enemies, with '+pc(n.plague[2]*potency)+' of the poison each.',
 prey6:(o,n)=>n.spell==='hex'?'Turns '+n.prey6+' enemies into frogs at once.':'Weighs the '+n.prey6+' toughest enemies at once.',geyser:(o,n)=>'Hits within '+n.geyser[0]+' tiles and lifts for '+n.geyser[1]+' s.',
 arms:(o,n)=>'Seizes '+(n.arms+2)+' enemies.',down:(o,n)=>'Rains for '+n.down+' s.',garden:(o,n)=>'+'+pc(n.garden[0]+.02)+' damage per wave, up to +'+pc(n.garden[1])+'.',twice:()=>'Copies the two strongest towers.',cap:(o,n)=>'Up to '+n.cap+' skeletons at once.'
}
function learned(t,set,level){
 const at={...t,...(level>2&&t.adept?t.adept.set:{}),level},had=describe(at),after={...at,...set},keys=Object.keys(set).filter(k=>changes[k]),short=keys.map(k=>changes[k](at,after)).filter(Boolean)
 if(set.shelter)short.push(changes.aura(at,after))
 for(const k of keys)after[k]=at[k]
 if(set.shelter)after.range=at.range
 return [...short,...describe(after).filter(x=>!had.includes(x))]
}
// Whether a tower deals damage, helps, or does both. Towers that hold enemies up or pay gold help.
const helpsToo=['coat','mill','armorer','forge','tides','pressure','rainbow','aloft','decree','evergreen','kites','dusk']
const roleOf=t=>!t.damage&&!t.weigh&&!t.insight&&t.mode!=='mirror'?'support':helpsToo.some(k=>t[k])?'both':'damage'
// The text of a standing tower in three parts: what it can do, and what level II and III have added.
function layered(t,now){
 const b=t,sets=[t.level>1&&t.adept?t.adept.set:{},t.level>2&&t.master?t.master.set:{}],same=(a,c)=>JSON.stringify(a)===JSON.stringify(c)
 const without=list=>{const o={...b};for(const set of list)for(const k in set)if(!changes[k]&&k!=='range'&&same(b[k],set[k])){if(t.plain[k]===undefined)delete o[k];else o[k]=t.plain[k]}return describe(o,now)}
 const full=describe(b,now),two=without([sets[1]]),one=without(sets),short=set=>[...Object.keys(set).map(k=>changes[k]?.(b,b)),set.shelter?changes.aura(b,b):''].filter(Boolean)
 return {base:full.filter(x=>one.includes(x)),two:[...short(sets[0]),...full.filter(x=>two.includes(x)&&!one.includes(x))],three:[...short(sets[1]),...full.filter(x=>!two.includes(x))]}
}
/* ---------- ways: after wave 10 a Governor takes one of two, after 20 and 30 it deepens (two of three cards) ---------- */
// shape changes towers, rules are numbers that the game asks for with trait().  force multiplies damage.
const own=(el,f)=>t=>{if(t.element===el)f(t)},hit=t=>t.damage>0,plus=(a,i,n)=>a.map((v,k)=>k===i?+(v+n).toFixed(2):v)
const W=(name,text,price,shape,rules,...deeds)=>({name,text,price,shape,rules,deeds:deeds.map(([name,text,shape,rules])=>({name,text,shape,rules}))})
const ways={
 Aldren:[
  W('The Marshal','Barracks Gates post a soldier on the road who holds enemies up. Drill Halls post two more.','Towers that shoot deal 12% less.',t=>{if(t.name==='Barracks Gate')Object.assign(t,{mode:'squad',squad:1,stand:9,muster:5,range:2,pierce:null});else if(t.squad)t.squad+=2;else if(hit(t))t.force*=.88},{},
   ['Veterans','Soldiers last 60% longer.',t=>{if(t.squad)t.stand=Math.round(t.stand*1.6)}],['Reserves','Fallen soldiers are replaced after 2 s.',t=>{if(t.squad)t.muster=2}],['Shield brothers','Each soldier holds four enemies and hits all around him.',t=>{if(t.squad){t.sweep=true;t.crowd=4}}]),
  W('The Besieger','Combat towers for 300 gold or more deal 35% more and see 10% further.','Cheaper combat towers deal 30% less.',t=>{if(hit(t)){if(t.cost>=300){t.force*=1.35;t.range*=1.1}else t.force*=.7}},{},
   ['Wide blast','Combat towers for 300 gold or more blast 0.5 tiles wider. Those without a blast get a small one.',t=>{if(hit(t)&&t.cost>=300&&t.mode==='shot')t.splash=t.splash?plus(t.splash,0,.5):[.8,.4]}],['Long barrels','Combat towers for 300 gold or more see 15% further.',t=>{if(hit(t)&&t.cost>=300)t.range*=1.15}],['Master gunners','Every fifth attack of a combat tower for 300 gold or more stuns for 0.7 s.',t=>{if(hit(t)&&t.cost>=300&&!t.stun)t.stun=[5,.7]}])],
 Selyra:[
  W('The Chronicler','Everything that throws enemies back throws them 40% further.','Arcane towers deal 8% less.',own('Arcane',t=>{t.force*=.92}),{push:.4},
   ['Torn time','Whoever is thrown back loses 3% of their health per tile, bosses a tenth of that.',null,{torn:.03}],['Echo','Every strike repeats itself after 1.5 s with 50% of its force.',null,{echo:.5}],['Borrowed hours','All towers attack 15% faster.',null,{haste:.15}]),
  W('The Hoarder','You can hold 200 mana. Every mana you hold gives all towers +0.25% damage.','Strikes cost 50% more.',null,{manaCap:100,manaPower:.0025,strikeCost:.5},
   ['Condensation','Every kill gives 0.4 mana.',null,{killMana:.4}],['Overcharge','Above 120 mana, all towers attack 15% faster.',null,{overcharge:.15}],['The abyss','Arcane towers deal Chaos damage: no armor and no ward stops it.',own('Arcane',t=>{if(hit(t))t.type='Chaos'})])],
 Vaelkor:[
  W('The Volcano','Burning ground lasts twice as long and burns 60% hotter.','Fire towers hit 5% weaker.',own('Fire',t=>{t.force*=.95}),{fireTime:1,fireHeat:.6},
   ['Wildfire','Whoever dies in the fire sets their tile ablaze.',null,{wildfire:1}],['Tar','Burning ground slows.',null,{fireSlow:1}],['Ember skin','Enemies on burning ground take 25% more from all towers.',null,{fireMark:.25}]),
  W('The Phoenix','All Fire towers hit flyers as well, with 1.5× damage.','Burning ground lasts a quarter less long.',own('Fire',t=>{if(hit(t)){t.hits='b';t.airX=Math.max(1.5,t.airX||0)}}),{fireTime:-.25},
   ['Rebirth','The first two enemies that break through each wave cost no life.',null,{ward:2}],['Thermals','Fire towers see 20% further.',own('Fire',t=>{t.range*=1.2})],['Falling embers','Flyers that die explode: a quarter of their health to everyone within 1.6 tiles.',null,{airBlast:.25}])],
 Ilyne:[
  W('The Glacier','Slowed enemies crawl: 60% slower instead of 45%. Stuns and freezes last 40% longer.','All towers deal 8% less.',t=>{t.force*=.92},{slowDeep:.15,numb:.4},
   ['Frostbite','Slowed enemies lose 1.5% of their health per second, bosses a tenth of that.',null,{frostbite:.015}],['Black ice','Thaw riders lose their protection.',null,{thaw:1}],['Long winter','Strikes cost 40% less.',null,{strikeCost:-.4}]),
  W('The Splinter','Every slowed or frozen enemy shatters when it dies, anywhere: 14% of its health to all within 1.4 tiles.','Slows are weaker: 30% instead of 45%.',null,{shatter:.14,slowDeep:-.15},
   ['Long shards','Enemies that shatter hit 0.7 tiles further around them.',null,{shardReach:.7}],['Cold snap','Enemies that shatter also slow everyone they hit for 2 s.',null,{shardChill:2}],['Brittle','Slowed enemies take 18% more from all towers.',null,{brittle:.18}])],
 Torvak:[
  W('The Tempest','Every Storm tower that shoots jumps to two more enemies.','Storm towers hit 12% weaker.',own('Storm',t=>{if(hit(t)){t.force*=.88;if(t.mode==='shot')t.chain2=t.chain2?plus(t.chain2,0,2):[2,.45]}}),{},
   ['Static','Every sixth Storm attack stuns for 0.6 s.',own('Storm',t=>{if(hit(t)&&!t.stun)t.stun=[6,.6]})],['Conduction','Lightning keeps 20 points more of its force per jump.',own('Storm',t=>{if(t.chain2)t.chain2=plus(t.chain2,1,.2)})],['Supercell','Thunderbolt costs half and has no waiting time.',null,{free:'Storm'}]),
  W('The Thunderclap','Storm towers strike three times as hard.','They attack 2.5 times slower.',own('Storm',t=>{if(hit(t)&&t.mode!=='cast'){t.force*=3;t.rate*=2.5}}),{},
   ['Shock wave','Each strike blasts everyone within 1.1 tiles for half.',own('Storm',t=>{if(t.mode==='shot')t.splash=t.splash?plus(t.splash,0,.5):[1.1,.5]})],['Steady hand','Storm towers never roll below half of their damage.',own('Storm',t=>{if(t.wild===4)t.wild=5})],['Deafening','Each strike stuns for 0.6 s.',own('Storm',t=>{if(hit(t)&&t.mode!=='cast')t.stun=[1,.6]})])],
 Neressa:[
  W('The Plague','When a poisoned enemy dies, 37% of the poison left jumps to each of the two nearest.','Venom towers hit 25% weaker.',own('Venom',t=>{t.force*=.75}),{contagion:2},
   ['Bad air','Poison of dead enemies jumps to four others instead of two.',null,{contagion:2}],['Lethargy','Poisoned enemies are slowed.',null,{lethargy:1}],['Rust','Poison works fully on machines.',null,{rust:1}]),
  W('The Serpent','As soon as an enemy carries more poison than it has health, it bursts: 30% of that poison to all within 1.3 tiles.','Venom towers attack 40% slower.',own('Venom',t=>{t.rate*=1.4}),{burst:.3},
   ['Venom glands','All poison is 20% stronger.',t=>{if(t.tox)t.tox=+(t.tox*1.2).toFixed(1)}],['Open wounds','Poisoned enemies take 15% more from all towers.',null,{wounds:.15}],['Spatter','Enemies that burst from poison hit 0.7 tiles further around them.',null,{burstReach:.7}])],
 Morvane:[
  W('The Dead Host','Every seventh enemy that dies, anywhere, rises and fights for you for 10 s.','All towers deal 8% less.',t=>{t.force*=.92},{host:7},
   ['Restless','All your risen fight twice as long.',null,{restless:1}],['Captains of the dead','Fallen champions always rise.',null,{captains:1}],['Bone and iron','Risen and skeletons deal 60% more.',null,{undead:.6}]),
  W('The Headsman','All Shadow towers kill regular enemies below 20% health.','Shadow towers attack 10% slower.',own('Shadow',t=>{if(hit(t)){t.exec=Math.max(.2,t.exec||0);t.rate*=1.1}}),{},
   ['Bounty','Each executed enemy pays 3 gold more.',null,{execGold:3}],['Death row','Enemies below 40% health are slowed.',null,{terror:1}],['Regicide','All towers deal 25% more to bosses.',null,{regicide:.25}])],
 Aurelia:[
  W('The Shield','The first enemy that breaks through each wave costs no life. Every fourth wave restores one.','All towers deal 8% less.',t=>{t.force*=.92},{ward:1,mend:4},
   ['Second shield','Two more enemies per wave cost no life.',null,{ward:2}],['Last light','Below 12 lives all towers deal 20% more.',null,{lastLight:.2}],['Blessing','The first strike of every wave is free and 50% stronger.',null,{bless:1}]),
  W('The Judgement','Marked enemies take 40% more from everyone instead of 25%.','All towers deal 12% less to unmarked enemies.',null,{markPower:.15,unmarked:.12},
   ['Long memory','Marks last twice as long.',null,{markLong:1}],['Contagious guilt','When a marked enemy dies, the nearest is marked for 4 s.',null,{markJump:1}],['Zeal','Light towers attack 15% faster.',own('Light',t=>{if(t.damage||t.spell)t.rate*=.87})])],
 Bramm:[
  W('The Fortress','Ramparts stop one more enemy and break bones: 6% of its health each time. Walls stand 50% longer.','Stone towers that shoot deal 10% less.',t=>{if(t.mode==='hold')t.many=(t.many||1)+1;else if(t.mode==='wall')t.stand*=1.5;else if(t.element==='Stone'&&hit(t))t.force*=.9},{bones:.06},
   ['Battlements','Combat towers within 1.6 tiles of a Rampart or a wall deal 25% more.',null,{battlements:.25}],['Rubble','A wall that falls and every Rampart hit also strikes all within 1.4 tiles.',null,{rubble:1}],['Iron grip','Ramparts strike 40% faster.',t=>{if(t.mode==='hold')t.rate*=.7}]),
  W('The Mine Lord','Every 50 gold you hold give all towers +1% damage, up to +40%.','Upgrades cost 15% more.',null,{goldPower:.4,dear:.15},
   ['Deep shafts','Gold Mines pay 60% more.',t=>{if(t.gold)t.gold=Math.round(t.gold*1.6)}],['Interest','Each wave pays 6% of your gold, at most 90.',null,{interest:.06}],['Golden shells','The gold you hold gives up to +65% damage instead of +40%.',null,{goldPower:.25}])],
 Zephyra:[
  W('The Hurricane','Every twelfth attack of a Wind tower lifts its target off the ground for 1.4 s. Lifted enemies count as flyers.','All towers deal 2% less to ground enemies.',own('Wind',t=>{if(hit(t)&&t.mode!=='cast')t.toss=[12,1.4]}),{groundless:.02},
   ['Long fall','Enemies lifted off the ground stay up 60% longer.',null,{aloft:.6}],['Eye of the storm','All towers deal 30% more to lifted enemies.',null,{eye:.3}],['Updraft','Wind towers lift their target on every seventh attack instead of every twelfth.',own('Wind',t=>{if(t.toss)t.toss=[7,t.toss[1]]})]),
  W('The Tailwind','During a wave all towers speed up by 2% per second, up to +45%.','They start each wave 10% slower.',null,{tempo:.45},
   ['No limit','Your towers speed up to +75% during a wave instead of +45%.',null,{tempo:.3}],['High wind','All towers see 12% further.',t=>{t.range*=1.12}],['Second wind','Calling a wave early keeps the attack speed your towers have built up.',null,{carryTempo:1}])],
 Maris:[
  W('The Flood','Soaked enemies walk 28% slower instead of 15%, and stay soaked twice as long.','Water towers deal 8% less.',own('Water',t=>{t.force*=.92}),{wetSlow:.13,wetLong:1},
   ['Drowning','Soaked enemies lose 0.9% of their health per second, bosses a tenth of that.',null,{drowning:.009}],['Spring rain','Every wave begins in the rain: enemies are soaked for the first 12 s.',null,{rainStart:12}],['Undertow','Everything that throws enemies back throws them 50% further. Strikes cost 25% less.',null,{push:.5,strikeCost:-.25}]),
  W('The Storm Surge','Water towers lose no force over distance and deal 20% more to soaked enemies.','Enemies dry twice as fast.',own('Water',t=>{t.fade=0;if(hit(t))t.vsWet=1.2}),{wetLong:-.5},
   ['Conductive','Storm and Frost deal 50% more to soaked enemies instead of 25%.',null,{wetPower:.25}],['Open sea','Water towers see 20% further.',own('Water',t=>{if(!t.global)t.range*=1.2})],['Whitewater','Every eighth attack of a Water tower throws enemies back a tile.',own('Water',t=>{if(hit(t)&&!t.back)t.back=[8,1]})])],
 Jinhai:[
  W('The Patient Hand','Every tower of yours gains 2% damage for each wave it stands, up to +30%, on top of all other growth.','Towers sell for half of their price.',null,{ageing:.3,cheapSale:.25},
   ['Ancestors','Towers grow up to +55% damage with the waves they stand instead of +30%.',null,{ageing:.25}],['Heirlooms','Towers that have stood for ten waves see 20% further.',null,{heirloom:.2}],['Craft','Upgrades cost 18% less.',null,{dear:-.18}]),
  W('The Dragon Court','After every twelfth death a small jade dragon flies up the road and burns everyone on the way.','All towers deal 8% less.',t=>{t.force*=.92},{court:12},
   ['Clutch','A small dragon flies after every eighth death instead of every twelfth.',null,{court:-4}],['Hoard','Enemies hit by the small dragon pay double if they die within 5 s.',null,{hoard:5}],['Dragon fire','The small dragon sets the road on fire.',null,{dragonfire:1}])]
}
ways.Vesper=[
 W('The Pilgrim','Your rule, dark, bright or colorful, works 50% stronger.','Hybrids and triples deal 10% less.',t=>{if(t.hybrid&&t.damage)t.force*=.9},{hue:.5},
  ['Steady pace','All towers attack 12% faster.',null,{haste:.12}],['Milestones','All towers see 12% further.',t=>{t.range*=1.12}],['Devotion','Your rule works another 30% stronger.',null,{hue:.3}]),
 W('The Bridge Builder','Hybrids and triples cost 25% less, upgrades included.','Towers of a single element deal 10% less.',t=>{if(!t.hybrid&&!t.ultimate&&t.damage)t.force*=.9},{bridge:.25},
  ['Keystone','Hybrids and triples deal 15% more.',t=>{if(t.hybrid&&t.damage)t.force*=1.15}],['Bridge toll','Every hybrid and triple pays 8 gold after each wave.',null,{bridgeToll:8}],['Long arches','Hybrids and triples see 15% further.',t=>{if(t.hybrid)t.range*=1.15}])]
// "chain" already means the schools of a tower, so lightning jumps live in chain2.
for(const t of [...Object.values(roster).flat(),...Object.values(ultimateStats),...Object.values(hybrids),...Object.values(triples)])if(t.chain){t.chain2=t.chain;delete t.chain}

const pacts={
 hide:['Thick hide','+45% enemy health',(w)=>({gold:45+8*w})],
 haste:['Hot pursuit','Enemies move 35% faster',(w)=>({gold:40+7*w})],
 horde:['Reinforcements','+50% more troops',(w)=>({gold:30+6*w})],
 silence:['Vow of silence','No spell and no strikes this wave',()=>({mana:45})],
 fog:['Thick fog','Towers see 20% less far',()=>({trophy:1})],
 captains:['Honor guard','Three more captains',()=>({trophy:1})],
 glass:['Glass gate','Each breach costs 2 extra lives',()=>({life:2})]
}
// Wagers over four waves are no longer offered. Runs that already took one still finish it.
const vows={haste:['Long pursuit','Enemies move 20% faster'],hide:['Hardened host','+25% enemy health'],horde:['Endless column','+25% more troops']}
const prizeText=p=>[p.gold?'+'+p.gold+' gold':'',p.mana?'+'+p.mana+' mana':'',p.life?'+'+p.life+' lives':'',p.trophy?'+3% damage all run':''].filter(Boolean).join(' · ')

/* ---------- control effects: each one wears off faster on the same enemy ---------- */
const l1=t=>(t.level||1)-1
const grit=e=>1/(1+.35*(e.grit||0))
function stun(e,s){if(e.steady||e.hp<=0)return;const v=s*grit(e)*(1+(e.numb||0))*(e.kind==='boss'?.25:1);if(v<=(e.stun||0))return;e.stun=v;e.grit=(e.grit||0)+1}
function back(e,n){if(e.steady)return;const v=Math.min(e.p,n*(1+(e.push||0)+(e.light||0))*grit(e)*(e.kind==='boss'?.2:1));if(!(e.again>e.p))e.thrown=0;e.again=Math.max(e.again||0,e.p);e.thrown+=v;e.tossed=(e.tossed||0)+v;e.p-=v;e.torn=(e.torn||0)+v;e.grit=(e.grit||0)+1}
function chill(e,s){if(!e.steady)e.slow=Math.max(e.slow,s*(e.kind==='boss'?.5:1))}
const potency=.82 // 6.0: reactions carry part of what poison alone used to do
const poisoned=e=>e.tox>e.max*.003
function infect(e,d,by){e.tox=(e.tox||0)+d*potency*(e.mech?.5:1);if(by)e.toxBy=by}
// Position on a route that lies closest to a spot, searched near p.
function nearest(route,x,y,p){let b=p,d=99;for(let q=Math.max(0,p-3.2);q<=Math.min(route.length-1.01,p+3.2);q+=.2){const i=Math.floor(q),f=q-i,[a,c]=route[i],[u,v]=route[i+1],n=Math.hypot(a+(u-a)*f-x,c+(v-c)*f-y);if(n<d){d=n;b=q}}return b}
const nearest8=(route,x,y,max)=>{let b=0,d=99;for(let i=0;i<=max;i++){const n=Math.hypot(route[i][0]-x,route[i][1]-y);if(n<d){d=n;b=i}}return b}
const spotOn=(route,p)=>{p=Math.max(0,Math.min(route.length-1.001,p));const i=Math.floor(p),f=p-i,[x,y]=route[i],[u,v]=route[i+1];if(jumps(route[i],route[i+1]))return f<.5?{x,y}:{x:u,y:v};return {x:x+(u-x)*f,y:y+(v-y)*f}}
const toughness=[1,1.6,2.4]
function crack(e,[p,s]){e.exposure=Math.max(e.exposure||0,p);e.fracture=Math.max(e.fracture||0,s)}

// The two long maps keep enemies under fire for longer, so they send tougher troops.
// Graveyard and Crypt: skeletons one tower can hold at a time.
var graveCap=3
const marchFactor=[1,1,1,1,1,1,1.4,1.55]
const PACE=globalThis.process?.env?.PACE?+process.env.PACE:.35
const pace=w=>1+PACE*Math.min(1,Math.max(0,w-7)/14)
function soldier(g,w){return finale(w)*pace(w)*(1+(marchFactor[g.map||0]-1)*Math.min(1,w/12))*36*pressure20(g,w)*Math.pow(1.12,w-1)*(1+Math.max(0,w-16)*.015)*ease(w)}
// Balance table of 5.0, set by simulated runs: [wave, share of the old health].
const easePoints=[[1,1],[5,.92],[10,.76],[15,.66],[20,.6],[30,.64],[40,.63]]
// 6.3: a little softer for the wide board, and the ten added waves climb about 11% each.
const finale=w=>(1-.07*Math.min(1,w/12))*Math.pow(.98,Math.max(0,Math.min(LAST,w)-40))
function ease(w){if(w>=40)return easePoints.at(-1)[1];const i=easePoints.findIndex(p=>p[0]>w),[a,x]=easePoints[i-1],[b,y]=easePoints[i];return x+(y-x)*(w-a)/(b-a)}
const strikeRun={
 Steel(g,a,d){g.hurt(a,d*.75);crack(a,[.25,3])},
 Frost(g,a,d,k){g.hurt(a,d*.25);chill(a,4*k);if(a.kind!=='boss')stun(a,1.4*k)},
 Venom(g,a,d){infect(a,d*1.5);a.blight=5},
 Arcane(g,a,d,k){g.hurt(a,d*.2);back(a,3*k)},
 Stone(g,a,d,k){if(a.kind==='air')return;g.hurt(a,d*.4);stun(a,2*k)},
 Light(g,a,d){a.revealed=true;a.mark=Math.max(a.mark||0,5);g.hurt(a,d*(a.kind==='shadow'?1.1:.3))},
 Shadow(g,a,d,k){if(a.kind!=='boss'&&a.hp<a.max*.4*k)g.hurt(a,a.hp*2);else g.hurt(a,a.max*(a.kind==='boss'?.03:.1))},
 Water(g,a,d,k){g.hurt(a,d*.45);g.soak(a,8*k);if(a.kind!=='air')back(a,2*k)},
 Jade(g,a,d,k){g.hurt(a,d*.35);a.gilded=Math.max(a.gilded||0,5);stun(a,1.6*k);if(a.stun>0&&a.kind!=='boss')a.jade=true},
 Wind(g,a,d,k){if(a.kind==='air'){g.hurt(a,d*1.3);stun(a,1.1*k)}else{g.hurt(a,d*.25);back(a,1.2*k)}}
}
function lineDistance(e,a,b){
 const dx=b.x-a.x,dy=b.y-a.y,u=Math.max(0,Math.min(1,((e.x-a.x)*dx+(e.y-a.y)*dy)/(dx*dx+dy*dy||1)))
 return Math.hypot(e.x-a.x-u*dx,e.y-a.y-u*dy)
}
// Where two beams cross, unless they only share a tower.
function crossing(p,q){
 const ax=p.b.x-p.a.x,ay=p.b.y-p.a.y,bx=q.b.x-q.a.x,by=q.b.y-q.a.y,d=ax*by-ay*bx;if(Math.abs(d)<1e-6)return null
 const cx=q.a.x-p.a.x,cy=q.a.y-p.a.y,u=(cx*by-cy*bx)/d,v=(cx*ay-cy*ax)/d
 return u>.02&&u<.98&&v>.02&&v<.98?{x:p.a.x+ax*u,y:p.a.y+ay*u}:null
}
const beamHeat=.03 // share of a soldier's health per second, for every level the two ends have on average
const alive=e=>e.hp>0&&!e.escaped
const reach=(t,e)=>t.hits==='b'||t.boost?.uplift||e.pulled||(e.kind==='air'?t.hits==='a'||e.buoy&&t.hits==='g':t.hits==='g')

function special(g,e,dt){
 const b=e.kind==='boss',w=b?bossNo(g,e)*5:0,r=e.role
 if(!b&&!r)return
 if(e.rival&&e.rival<4)return
 if(b&&w===40)e.phase=e.hp/e.max>.66?1:e.hp/e.max>.33?2:3
 if(r==='Berserker'&&e.hp<e.max*.5&&!e.rage){e.speed*=1.8;e.rage=true}
 if(r==='Drummer')for(const a of g.enemies)if(a!==e&&a.hp>0&&distance(a,e)<2.5)a.drum=.3
 if(e.pulse>0){e.pulse-=dt;return}
 e.pulse=b?3:4
 if(r==='Healer')for(const a of g.enemies)if(a.hp>0&&!(a.blight>0||poisoned(a))&&distance(a,e)<2.5)a.hp=Math.min(a.max,a.hp+(g.veteran?.08:.12)*a.max)
 if(r==='Summoner'||e.rival||(b&&(w===10||e.phase===1)))g.child(e)
 if(b&&(w===15||w===25||e.phase===2)){
  const victims=g.towers.filter(t=>t.damage&&distance(t,e)<(w===25?6:3)).sort((a,b)=>b.damage-a.damage)
  for(const t of victims.slice(0,w===25?1:w===40?2:3))t.blocked=w===25?3.5:w===40?1.1:1.75
 }
 if(b&&w===20&&!(e.blight>0||poisoned(e)))e.hp=Math.min(e.max,e.hp+e.max*.025)
 if(b&&(w===30||e.phase===3))e.armor=(e.armor+1)%4
}

// 6.13: the Great Echo. Every blow strikes again.
const echoCost=5000,echoDelay=.22
const echoKeeps='x y name level range rate type hits mode near damage boost feed force since patina spent airX groundX bossX fade vsWet vsSlow vsTox vsMark'.split(' ')
const echoNature={Stone:{stun:[4,.4]},Light:{mark:2},Water:{wet:3},Shadow:{exec:.08},Venom:{tox:.4}}
const echoText={Steel:'echoes count for Crossfire',Fire:'echoes heat the road',Frost:'echoes chill until enemies freeze',Storm:'echoes charge enemies until they discharge',Wind:'echoes lift enemies',Arcane:'echoes leave runes that throw enemies back',Stone:'every 4th echo stuns, and all attack towers that touch form Bastions',Light:'echoes mark, and Light towers cast their beams to every attack tower',Water:'echoes soak, and all attack towers add to the current',Shadow:'echoes finish regular enemies below 8% health, and deaths near any attack tower curse the ground',Venom:'echoes poison and carry the agents for reactions',Wander:'echoes carry the element of their tower',Jade:'echoes start at 80% and grow 3% with each wave a tower stands, up to 140%'}
const echo7={cost:echoCost,text:echoText}
class Game{
constructor(gov,veteran=false){
 Object.assign(this,{gov,veteran,stern:!!veteran,hunt:true,steep:true,rival:{scars:[],fled:0},vow:null,vowsTaken:0,titles:{},sides:{},seed:Math.floor(Math.random()*4294967296),pact:'',next:'',pactsWon:0,rushes:0,trophies:0,waits:{},casts:[],blocks:[],effects:[],blessing:0,way:'',deeds:[],cross:[],echoes:[],caps:[],wisps:[],later:[],graves:{},halos:[],beams:[],foci:[],embers:{},clock:0,trickle:0,bombs:[],allies:[],mana:50,relics:[],offer:[],scars:[],legends:[],elapsed:0,endless:false,echo:false,
  gold:260,wood:wanders(gov)?2:1,unlocked:wanders(gov)?[]:[gov[1]],hue:'',sparks:[],noon:0,halls:[],picks:{},mines:[],wishes:[],lives:25,cols:COLS,wave:0,kills:0,startKills:0,towers:[],enemies:[],fires:[],shots:[],active:false,done:false,id:0,spawnCount:0,spawnTimer:0,total:0,message:'',leaks:{}})
 this.types=catalogFor(gov);setupMap(this)
}
/* ---------- special tiles and ascension ---------- */
// Which elements the two runestones favour is drawn per run, always from the Governor's own four.
get fields(){
 // The Wanderer's runestones take on the first two elements he learns.
 if(wanders(this.gov)){let n=0;const u=this.unlocked,list=fieldsOf(this.map,this.land).map(f=>f.kind==='rune'?{...f,el:u.length?u[n++%Math.min(2,u.length)]:''}:f);for(const s of this.scars||[])for(const [x,y] of s.hills||[])list.push({x,y,kind:'high'});return list}
 const own=this.gov.slice(1,5),a=Math.floor(roll(this.seed,7001)*4),b=(a+1+Math.floor(roll(this.seed,7002)*3))%4;let n=0
 const list=fieldsOf(this.map,this.land).map(f=>f.kind==='rune'?{...f,el:own[n++%2?b:a]}:f)
 for(const s of this.scars||[])for(const [x,y] of s.hills||[])list.push({x,y,kind:'high'})
 return list
}
fieldAt(x,y){return this.fields.find(f=>f.x===x&&f.y===y)}
fieldText(f){return f.kind==='rune'?(f.el||'Your first elements:')+' '+fieldKinds.rune.text:fieldKinds[f.kind].text}
/* ---------- ways ---------- */
get perks(){const w=ways[this.gov[0]]?.[+this.way];return this.way===''||!w?[]:[w,...this.deeds.map(i=>w.deeds[i])]}
trait(k){let n=0;for(const r of this.rules||(this.rules=this.perks.map(p=>p.rules).filter(Boolean)))if(r[k])n+=r[k];return n}
get cap(){return 100+this.trait('manaCap')}
get waiting(){return this.offer.length>0||this.cross.length>0}
// Which choice is due: the way after wave 10, one card each after 20 and 30. Older runs catch up.
meet(){
 if(this.training||this.cross.length||!ways[this.gov[0]])return
 const had=this.way===''?0:1+this.deeds.length,due=Math.min(3,Math.floor(this.wave/10));if(had>=due)return
 if(!had){this.cross=[0,1];return}
 const left=[0,1,2].filter(i=>!this.deeds.includes(i));if(left.length>2)left.splice(Math.floor(roll(this.seed,8100+this.wave)*3),1)
 this.cross=left
}
crossing(){const w=ways[this.gov[0]];return this.cross.map(i=>({id:i,...(this.way===''?w[i]:w[+this.way].deeds[i])}))}
walk(i){
 if(!this.cross.includes(i)||this.done)return false
 if(this.way==='')this.way=String(i);else this.deeds.push(i)
 this.cross=[];this.rules=null;for(const t of this.towers)this.shape(t)
 this.layout();if(!this.active)for(const t of this.towers)this.deploy(t)
 return true
}
// A tower's abilities: its blueprint, its mastery at level III, then the Governor's way.
// A kill counts for the tower that struck last, and for every tower whose aura reaches it.
deed(t,e){
 const f=t.feats6??={},add=k=>{f[k]=(f[k]||0)+1}
 add('kills');if(e.kind==='boss')add('bosses');if(e.kind==='air'||e.ground==='air')add('flyers');if(e.p>=(e.route.length-1)*lastThird)add('gate')
 if(t.title6==='reaper')t.cd/=2
 if(!this.titles.banner)for(const b of this.towers)if(b!==t&&titles.banner.fits(b)&&!b.title6&&distance(b,t)<=b.range){const q=b.feats6??={};q.troop=(q.troop||0)+1;this.ennoble(b)}
 this.ennoble(t)
}
ennoble(t){
 if(t.title6)return
 for(const id in titles){const q=titles[id];if(this.titles[id]||(t.feats6?.[q.count]||0)<q.need||!q.fits(t))continue
  t.title6=id;this.titles[id]={tower:t.name,wave:this.wave};this.casts.push({fx6:'title',el:t.element,color:q.color,x:t.x,y:t.y,r:1.5,age:0})
  if(id==='banner'){this.shape(t);this.layout()}return}
}
// Who is closest to a title that is still free.
rivals6(id){const q=titles[id];return this.towers.filter(t=>!t.title6&&q.fits(t)&&t.feats6?.[q.count]).sort((a,b)=>b.feats6[q.count]-a.feats6[q.count])[0]||null}
gatekeep(){
 if(this.titles.gate.held===this.wave)return
 const t=this.towers.find(t=>t.title6==='gate');if(!t||t.blocked>0)return
 const left=e=>e.route.length-1-e.p,free=e=>alive(e)&&!e.steady&&!e.grim,e=this.enemies.filter(e=>free(e)&&left(e)<=2).sort((a,b)=>left(a)-left(b))[0];if(!e)return
 this.titles.gate.held=this.wave
 for(const a of this.enemies)if(free(a)&&distance(a,e)<=1.5)a.caught=Math.max(a.caught||0,2)
 this.casts.push({fx6:'gatehold',el:t.element,x:e.x,y:e.y,tx:t.x,ty:t.y,r:1.5,age:0})
}
shape(t){
 const b=this.blueprint(t.id)
 for(const k of Object.keys(t))if(!lasting.has(k)&&!(k in b)&&k!=='boost')delete t[k]
 for(const k in b)if(!lasting.has(k))t[k]=b[k]
 t.base=b.damage;t.force=1;t.damage=Math.round(t.base*growthOf(t)[t.level-1])
 if(b.gold)t.gold=Math.round(b.gold*growth[t.level-1])
 if(b.hold)t.hold=+(b.hold+.4*(t.level-1)).toFixed(1)
 if(t.level>1&&b.adept)Object.assign(t,b.adept.set)
 if(b.other){t.s9??={};if(t.side9)t.master=b.other}
 if(t.level>2&&b.master)Object.assign(t,t.master.set)
 if(t.level>3&&b.crest){const c=b.crest.set;if(c.carry){if(t.carry)t.start9=.5;t.carry=c.carry;t.ramp=[t.ramp[0],+(t.ramp[1]*c.deepen).toFixed(2)]}if(c.swift)t.rate*=c.swift;if(c.doom){t.exec*=c.doom;t.mourn=(t.sacrifice6||1)+c.mourn}if(c.patina){t.patina=c.patina;t.ageless=true}if(c.tremor)t.tremor=c.tremor}
 if(t.title6==='banner')t.range+=1
 t.awake=this.wakeOf(t);if(t.awake){const a=awakening(b),k=t.learn;for(let i=0;i<t.awake;i++)Object.assign(t,a[i]);if('learn' in t&&!k)delete t.learn}
 for(const p of this.perks)p.shape?.(t)
 if(t.bare)t.range+=.5*(t.level-1)
 if(t.glaciate)t.glaciate=[1.2,.9,.65][t.level-1]
 if(t.circle)t.circle=[1.4,1.1,.85][t.level-1]
 if(t.prey)t.rite=['leviathan',[10,8,6.5][t.level-1]]
 for(const k of ['range','rate','stand'])if(t[k])t[k]=+t[k].toFixed(2)
 t.text=describe(t,{slow:.45+this.trait('slowDeep'),mark:.25+this.trait('markPower')});return t
}
layers(t){const was=t.level>3?this.shape({...t,level:3}):t;return layered({...t,start9:undefined,carry:was.carry,ramp:was.ramp,exec:was.exec,plain:this.blueprint(t.id)},{slow:.45+this.trait('slowDeep'),mark:.25+this.trait('markPower')})}
// 0 asleep, 1 awake, 2 fully awake. An awake idol next door helps.
wakeOf(t){
 if(!jadeRule(t))return 0
 if(t.ageless)return 2
 const herald=this.towers.some(b=>b!==t&&b.herald&&distance(b,t)<1.6)?1:0,n=this.age(t)+(this.age(t)>0?herald:0)
 return wakeAt.filter(w=>n>=w).length
}
climb(n){this.ascent=Math.max(0,Math.min(ascents.length,n|0));if(this.ascent>=3)this.gold=200;if(this.ascent>=5&&this.lives>15)this.lives=15}
rule(n){return (this.ascent||0)>=n}

/* ---------- wood: the big decisions ---------- */
wishList(){
 if(wanders(this.gov)){
  const own=this.unlocked,list=Object.keys(elements).filter(el=>own.length<mostSchools||own.includes(el)).map(el=>({id:'school:'+el,kind:'school',el,name:el,got:own.includes(el)}))
  for(const el of own)list.push({id:'hall:'+el,kind:'hall',el,name:halls[el],got:this.halls.includes(el)})
  list.push({id:'ultimate',kind:'ultimate',el:'Wander',name:ultimateNames[this.gov[0]],got:this.wishes.includes('ultimate')})
  if(own.length)list.push({id:'champion',kind:'champion',el:own[0],name:champions[own[0]],got:this.wishes.includes('champion')})
  if(this.map>=3)list.push({id:'path',kind:'path',el:'Wander',name:'Longer paths',got:!!this.detour})
  return list
 }
 const [a,...rest]=schoolsOf(this.gov),own=this.unlocked,list=[],full=own.length>=mostSchools
 for(const el of rest)if(!full||own.includes(el))list.push({id:'school:'+el,kind:'school',el,name:el,got:own.includes(el)})
 for(const el of [a,...rest])if(own.includes(el))list.push({id:'hall:'+el,kind:'hall',el,name:halls[el],got:this.halls.includes(el)})
 list.push({id:'ultimate',kind:'ultimate',el:a,name:ultimateNames[this.gov[0]],got:this.wishes.includes('ultimate')})
 list.push({id:'champion',kind:'champion',el:a,name:champions[a],got:this.wishes.includes('champion')})
 if(this.map>=3)list.push({id:'path',kind:'path',el:a,name:'Longer paths',got:!!this.detour})
 return list
}
woodCost(id){return id==='ultimate'?2:1}
// Every wish of this run, also those that open up later.
wishTotal(){return (this.map>=3?11:10)+(wanders(this.gov)?1:0)-this.wishList().filter(w=>w.got).length}
// Triples a school would lead to: ready with what is known, or with one more school.
triplesWith(el){return this.types.filter(t=>t.triple&&t.chain.includes(el)).map(t=>({t,missing:t.chain.filter(k=>k!==el&&!this.unlocked.includes(k))})).filter(q=>this.unlocked.length+1+q.missing.length<=mostSchools||this.unlocked.includes(el)&&this.unlocked.length+q.missing.length<=mostSchools)}
wishError(id){
 const w=this.wishList().find(w=>w.id===id)
 if(!w)return 'Unavailable'
 if(w.got)return 'Yours'
 if(this.done)return 'Game over'
 if(id==='ultimate'&&wanders(this.gov)){if(this.halls.length<2)return 'Needs two halls'}
 else if(id==='ultimate'&&!this.halls.includes(this.gov[1]))return 'Needs the '+halls[this.gov[1]]
 if(id==='path'){
  if(this.active)return 'Between waves'
  const path=landscape(this.map,true).flat()
  if(this.towers.some(t=>path.some(([x,y])=>t.x===x&&t.y===y)))return 'Clear columns 2–5 on the outer rows'
 }
 return this.wood<this.woodCost(id)?'Needs '+this.woodCost(id)+' wood':''
}
// A hall teaches two of its four towers. The other two are gone for this run.
hallOffer(el){return this.types.filter(t=>t.element===el&&t.hall)}
wish(id,choice){
 if(this.wishError(id))return false
 if(id.startsWith('hall:')){
  const el=id.slice(5),offer=this.hallOffer(el).map(t=>t.id);choice=choice||offer.slice(0,2)
  if(choice.length!==2||choice[0]===choice[1]||choice.some(c=>!offer.includes(c)))return false
  this.picks[el]=[...choice]
 }
 this.wood-=this.woodCost(id)
 const [kind,el]=id.split(':')
 if(kind==='school')this.unlocked.push(el)
 else if(kind==='hall')this.halls.push(el)
 else if(kind==='path'){this.detour=true;setupMap(this,this.map,this.land);this.blocks=[];for(const t of this.towers)this.deploy(t)}
 else this.wishes.push(id)
 if(kind==='champion'&&this.active)this.callChampion()
 if(kind==='school'&&wanders(this.gov)){const was=this.hue;this.layout();if(this.hue&&this.hue!==was)this.casts.push({fx6:'hue18',el:'Wander',hue:this.hue,x:this.routes[0].at(-1)[0],y:MID,r:2,age:0})}
 return true
}
callChampion(){if(this.wishes.includes('champion'))this.allies.push({owner:-1,kind:wanders(this.gov)?this.unlocked[0]:this.gov[1],x:this.routes[0].at(-1)[0],y:MID,cd:0,time:1e6,damage:soldier(this,this.wave)*.3*(1+.03*this.trophies)})}

/* ---------- building ---------- */
catalog(el){
 const near=t=>this.unlocked.length+t.chain.filter(k=>!this.unlocked.includes(k)).length<=mostSchools
 if(el==='Triple')return this.types.filter(t=>t.triple&&(!wanders(this.gov)||near(t)&&t.chain.filter(k=>this.unlocked.includes(k)).length>1))
 const own=this.types.filter(t=>t.element===el&&!t.hybrid&&!t.ultimate&&(!t.hall||this.picks[el]?.includes(t.id)))
 if(wanders(this.gov))return [...own,...this.types.filter(t=>t.ultimate?el===this.unlocked[0]:t.hybrid&&!t.triple&&t.chain.includes(el)&&t.chain.every(k=>this.unlocked.includes(k)))]
 return [...own,...this.types.filter(t=>el===this.gov[1]?t.ultimate:t.hybrid===el&&!t.triple)]
}
blueprint(id){return this.types.find(t=>t.id===id)}
lockReason(t){
 if(t.triple){
  const school=t.chain.filter(el=>!this.unlocked.includes(el)),raised=t.chain.filter(el=>this.halls.includes(el)).length
  const open=[...school.map(el=>el+' school'),...(raised<2?[raised?'one more hall':'two halls']:[])]
  if(open.length)return 'Needs '+open.join(' + ')
 }
 if(!t.ultimate&&!this.unlocked.includes(t.element)||t.hybrid&&!this.unlocked.includes(t.hybrid))return 'School locked'
 if(t.hall&&!this.halls.includes(t.element))return 'Needs '+halls[t.element]
 if(t.hall&&!this.picks[t.element]?.includes(t.id))return 'Not chosen'
 if(t.hybrid&&!t.triple)for(const el of t.chain)if(!this.halls.includes(el))return 'Needs '+halls[el]
 if(t.ultimate&&!this.wishes.includes('ultimate'))return 'Needs 2 wood'
 if(t.max&&this.towers.filter(a=>a.id===t.id).length>=t.max)return t.max===1?'Already built':'Two at most'
 if(this.challenge==='limit'&&t.damage&&this.towers.filter(a=>a.damage).length>=12)return '12 towers max'
 return ''
}
// Ground gets dear: beyond a dozen towers every further one costs more. Upgrades never do,
// nor do hybrids, triples and ultimates: they already cost wood.
crowd(){return this.towers.filter(t=>!(wide[t.element]&&plainTower(t))).length}
crowding(){return this.training?0:crowd6*Math.max(0,this.crowd()-12)}
surcharge(t){return t.hybrid||t.ultimate||wide[t.element]?0:this.crowding()}
// How many towers carry a wide school, hybrids included, and how many of its two rules that unlocks.
throng(el){return this.towers.filter(t=>t.chain.includes(el)).length}
throngs(el){const n=this.throng(el);return wide[el].at.filter(k=>n>=k).length}
priceOf(t){return Math.round(t.cost*(1+this.surcharge(t))*(t.hybrid?1-this.trait('bridge'):1))}
purchaseError(t){const p=this.priceOf(t);return this.lockReason(t)||(this.gold<p?'Need '+(p-this.gold)+' Gold':'')}
buildError(id,x,y){
 const t=this.blueprint(id)
 if(!t)return 'Unknown tower'
 if(this.done)return 'Game over'
 if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=COLS||y<0||y>=ROWS)return 'Outside the map'
 if(this.pathSet.has(x+','+y))return 'Cannot build on the path'
 if(this.barred.has(x+','+y))return barriers[this.barred.get(x+','+y)].split('.')[0]+': no room to build'
 if(this.towers.some(t=>t.x===x&&t.y===y))return 'Tile already occupied'
 return this.purchaseError(t)
}
build(id,x,y){
 if(this.buildError(id,x,y))return false
 const t=this.blueprint(id),price=this.priceOf(t)
 this.gold-=price
 // A tower built in the middle of a wave starts from the same zeros that start() gives all others.
 this.towers.push({...t,lock:0,ramped:0,loaded:0,waveDamage:0,cheer2:0,oath:0,beat:0,hot:0,pulse2:0,alarm:0,tempered:0,base:t.damage,x,y,level:1,spent:price,cd:0,n:0,blocked:0,feed:0,since:this.wave+(this.active?1:0),fresh:!this.active})
 this.shape(this.towers.at(-1))
 this.layout();if(!this.active)this.deploy(this.towers.at(-1));return true
}
upgradeCost(t){return t.level<topOf(t)?Math.round(t.cost*raise[t.level]*(this.rule(6)?1.12:1)*(1+this.trait('dear'))*(t.hybrid?1-this.trait('bridge'):1)):0}
upgradeError(t){return t.level>=topOf(t)?'Fully upgraded':this.gold<this.upgradeCost(t)?'Need '+(this.upgradeCost(t)-this.gold)+' Gold':''}
grown(t){const l=Math.min(topOf(t),t.level+1);return {damage:Math.round(t.base*growthOf(t)[l-1])}}
// Level III asks which of two directions a tower takes: 0 masters what it does, 1 is the other job.
forks(t){return t.level===2&&!!t.other}
upgrade(t,side){
 if(this.done||!this.towers.includes(t)||this.upgradeError(t))return false
 if(this.forks(t)){t.side9=side===1?1:0;if(side!==undefined)this.sides[t.id]=t.side9}
 const price=this.upgradeCost(t)
 this.gold-=price;t.spent+=price;t.level++;t.fresh=false;this.shape(t)
 this.layout();if(!this.active&&t.stand)this.deploy(t);return true
}
// Several upgrades at once: one level per tower, the lowest and cheapest first, as far as the gold goes.
// Never to level IV: that is a choice for one tower.
// A tower at the fork takes the given direction, or the one chosen last for its kind. Without either it waits.
upgradePlan(list,side){
 const able=list.filter(t=>t.level<3),ready=t=>!this.forks(t)||side!==undefined||this.sides[t.id]!==undefined
 const open=able.filter(ready).sort((a,b)=>a.level-b.level||this.upgradeCost(a)-this.upgradeCost(b)),go=[];let cost=0
 for(const t of open){const c=this.upgradeCost(t);if(cost+c>this.gold)continue;cost+=c;go.push(t)}
 return {go,cost,waits:able.length-open.length,open:open.length,total:open.reduce((n,t)=>n+this.upgradeCost(t),0)}
}
upgradeMany(list,side){let n=0;for(const t of this.upgradePlan(list,side).go)if(this.upgrade(t,this.forks(t)?side??this.sides[t.id]:undefined))n++;return n}
refund(t){return this.training||t.fresh&&!this.active?t.spent:Math.floor(t.spent*(.75-this.trait('cheapSale')))}
sell(t){
 if(!this.towers.includes(t)||this.done)return false
 this.gold+=this.refund(t);this.towers=this.towers.filter(x=>x!==t);this.allies=this.allies.filter(a=>a.owner!==t.y*COLS+t.x);this.mines=this.mines.filter(m=>m.from!==t.y*COLS+t.x);this.blocks=this.blocks.filter(m=>m.from!==t.y*COLS+t.x);this.layout();return true
}
auraOf(b,k){return b.aura?.[k]?b.aura[k]+.05*(b.level-1):0}
// Bonuses from neighbours, refreshed whenever the layout changes.
layout(){
 // Towers whose power fills their whole range, moment by moment.
 const heaven=this.towers.find(t=>t.sky);this.heaven=heaven?1+heaven.x+COLS*heaven.y:0
 this.zones=this.towers.filter(t=>t.bare||t.endless||t.bogged||t.flood||t.toll)
 // Bastions: Stone towers that touch, corners included.
 {const stone=this.towers.filter(t=>this.kin(t,'Stone')),seen=new Set();for(const t of this.towers){t.bastion=0;t.keep=0}
  for(const t of stone){if(seen.has(t))continue;const g=[t];seen.add(t);for(const a of g)for(const b of stone)if(!seen.has(b)&&distance(a,b)<1.6){seen.add(b);g.push(b)}
   for(const a of g){a.bastion=g.length>1?Math.min(4,g.length):0;a.keep=1+t.x+COLS*t.y}}
  this.blocks=this.blocks.filter(b=>!b.rock||this.towers.some(t=>t.bastion>2&&t.keep===b.from+1))}
 this.winds=this.throngs('Wind');this.packs={};for(const el in wide)this.packs[el]=this.throngs(el)
 this.soles={};for(const t of this.towers)if(tall[t.element]&&plainTower(t)&&t.damage)this.soles[t.element]=(this.soles[t.element]||0)+1
 this.sided=this.towers.some(t=>t.side9&&t.level>2)
 {const old=this.sided?this.towers.filter(t=>t.elder9):[];for(const t of this.towers)t.elder=t.element==='Jade'&&old.some(b=>b!==t&&distance(b,t)<1.6)}
 this.shine();this.hue=wanders(this.gov)?hueOf(this.unlocked):'';this.kindle18()
 this.legends=this.arranged()
 this.chart()
 this.deja=this.towers.some(t=>this.kin(t,'Arcane')&&t.damage);this.reliving=this.towers.some(t=>t.relive)
 const ever=this.towers.find(t=>t.evergreen);this.evergreen=ever?1+ever.x+COLS*ever.y:0
 for(const m of this.towers)if(m.mode==='mirror'){const l=this.towers.filter(t=>t!==m&&t.damage&&['shot','pulse','cast'].includes(t.mode)&&!t.global&&distance(t,m)<=m.range).sort((a,b)=>b.damage*(b.force||1)/b.rate-a.damage*(a.force||1)/a.rate).slice(0,m.twice?2:1);m.image=l.map(t=>1+t.x+COLS*t.y)}
 for(const t of this.towers){if(t.swords||t.slab||t.brook)t.gate=this.gateOf(t);t.milled=t.reached=0;if(t.storeys)t.floors=this.floorsOf(t)}
 this.slabs=this.towers.filter(t=>t.slab&&t.gate)
 this.feather=this.towers.some(t=>t.light)
 // 6.8: triples whose rule holds for the whole map or for other towers, by tower key
 const rule=k=>{const t=this.towers.find(t=>t[k]);return t?keyOf(t):0}
 this.oracle=rule('surplus');this.heart=rule('plasma');this.judge=rule('dusk');this.doomed=rule('doom');this.bends=this.towers.some(t=>bendKeys.some(k=>t[k]))
 for(const t of this.towers)if(t.maw)t.drawn=this.reachOf(t)
 const raised=new Set();for(const b of this.towers)if(b.aloft)for(const t of this.towers.filter(t=>t!==b&&t.damage&&!t.global&&!t.aloft&&['shot','pulse','cast'].includes(t.mode)&&distance(b,t)<=b.range).sort((a,b)=>b.damage/b.rate-a.damage/a.rate||keyOf(a)-keyOf(b)).slice(0,b.aloft+b.level-1))raised.add(t)
 this.duo=this.towers.some(t=>pairKeys.some(k=>t[k]))
 const bows=new Map();for(const b of this.towers)if(b.rainbow)for(const t of this.towers.filter(t=>t!==b&&t.damage&&t.type&&distance(b,t)<=2.4).sort((a,b)=>b.damage-a.damage||a.x-b.x||a.y-b.y).slice(0,b.rainbow+b.level-1))bows.set(t,keyOf(b))
 const kited=new Map();for(const b of this.towers)if(b.kites)for(const t of this.kiteSpots(b))if(!kited.has(t)||this.towerAt(kited.get(t)).level<b.level)kited.set(t,keyOf(b))
 for(const t of this.towers){
  const near=this.towers.filter(b=>b!==t&&b.aura&&this.covers(b,t)),top=k=>Math.max(0,...near.map(b=>this.auraOf(b,k)))
  t.boost={damage:top('damage'),rate:top('rate'),range:top('range'),pack:t.pack?Math.min(t.pack[1],this.towers.filter(b=>b!==t&&b.id===t.id&&distance(b,t)<1.6).length)*t.pack[0]:0}
  t.boost.safe=near.some(b=>b.shelter)
  if(this.sided)this.sides9(t)
  if(bows.has(t))t.boost.prism=bows.get(t)
  if(kited.has(t))t.boost.kite=kited.get(t)
  if(t.damage&&(t.mode==='shot'||t.mode==='pulse')&&!t.global){const c=this.towers.filter(b=>b!==t&&b.phantom&&distance(b,t)<=2.2).sort((a,b)=>b.level-a.level)[0],at=c&&this.across(t);if(at)t.boost.ghost={by:keyOf(c),...at}}
  if(t.damage)for(const b of this.towers)if(b!==t&&b.coat&&distance(b,t)<=2){const v=b.coat+.07*(b.level-1);if(v>(t.boost.coat||0)){t.boost.coat=v;t.boost.coatBy=keyOf(b)}}
  if(raised.has(t)){t.boost.uplift=true;t.boost.range+=1}
  t.boost.garden=t.damage?Math.max(0,...this.towers.filter(b=>b!==t&&b.garden&&distance(b,t)<=b.range).map(b=>Math.min(b.garden[1],this.age(b)*(b.garden[0]+.01*(b.level-1))))):0
  if(t.damage&&this.trait('heirloom')&&this.age(t)>=10)t.boost.range+=this.trait('heirloom')
  const bloom=this.towers.filter(b=>b!==t&&b.bloom&&distance(b,t)<=b.range).map(b=>b.bloom);if(bloom.length&&t.damage)t.boost.bloom=Math.min(...bloom)
  t.boost.ore=t.element==='Stone'?Math.max(0,...this.towers.filter(b=>b!==t&&b.ore&&distance(b,t)<1.6).map(b=>b.ore)):0
  if(this.hue==='colorful'&&t.damage){const l=this.tintsOf(t);if(l.length){t.boost.tint=l;if(l.includes('Wind'))t.boost.rate+=.08*this.tintK}}
  if(t.damage&&this.trait('battlements')&&this.towers.some(b=>(b.mode==='hold'||b.mode==='wall')&&distance(b,t)<=1.6))t.boost.damage+=this.trait('battlements')
  if(t.damage)for(const s of this.scars)if(s.no===7&&distance(s,t)<=2)t.boost.rate+=.1*s.k
  const f=t.damage?this.fieldAt(t.x,t.y):null
  if(f){
   if(f.kind==='high')t.boost.range+=.25
   else if(f.kind==='spring')t.boost.rate+=.2
   else if(t.element===f.el||t.chain?.includes(f.el))t.boost.damage+=.3
   else continue
   t.boost.field=fieldKinds[f.kind].name
  }
 }
}
// Towers an aura reaches. With Wind lane also its whole row and column.
covers(b,t){return distance(b,t)<=b.range||!!b.lane9&&(b.x===t.x||b.y===t.y)}
// 6.16: what towers with the other direction lend to their neighbors.
sides9(t){
 const near=(k,r)=>this.towers.filter(b=>b!==t&&b[k]&&distance(b,t)<=(r||b.range)),hits=!!t.damage
 if(!hits)return
 if(near('champ9').some(b=>this.towers.filter(a=>a!==b&&a.damage&&distance(a,b)<=b.range).sort((a,b)=>b.damage/b.rate-a.damage/a.rate||keyOf(a)-keyOf(b))[0]===t))t.boost.rate+=Math.max(...near('champ9').map(b=>b.champ9))
 if(t.element==='Storm'&&near('dice9',1.6).length)t.boost.dice9=true
 if(t.element==='Stone')t.boost.damage+=Math.max(0,...near('smith9',1.6).map(b=>b.smith9))
 const top=k=>Math.max(0,...near(k).map(b=>b[k]));t.boost.zeal9=top('zeal9');t.boost.race9=top('race9')
 t.boost.range+=Math.max(0,...near('branch9').map(b=>Math.min(b.branch9[1],this.age(b)*b.branch9[0])))
}
helped(b){return b.phantom?this.towers.filter(t=>t.boost?.ghost?.by===keyOf(b)):b.kites?this.towers.filter(t=>t.boost?.kite===keyOf(b)):b.mill||b.tides||b.armorer?this.towers.filter(t=>t!==b&&t.damage&&distance(b,t)<=2.2):b.coat?this.towers.filter(t=>t!==b&&t.damage&&distance(b,t)<=2):b.rainbow?this.towers.filter(t=>t.boost?.prism===keyOf(b)):b.pressure?this.towers.filter(t=>t!==b&&t.damage&&distance(b,t)<=2.2):b.mode==='mirror'?(b.image||[]).map(k=>this.towerAt(k)).filter(Boolean):b.aloft?this.towers.filter(t=>t.boost?.uplift&&distance(b,t)<=b.range):b.forge?this.towers.filter(t=>this.forges(b,t)):b.garden?this.towers.filter(t=>t!==b&&t.damage&&distance(b,t)<=b.range):b.aura?this.towers.filter(t=>t!==b&&t.damage&&this.covers(b,t)):b.pack?this.towers.filter(t=>t!==b&&t.id===b.id&&distance(b,t)<1.6):[]}
rangeOf(t){return t.damage||t.hold||t.spell||t.stand?(t.range+(t.drawn||0)+(t.s9?.grown||0))*(1+(t.boost?.range||0)+(t.reached||0))*(this.pact==='fog'?.8:1):t.range}
// Waves a tower has stood through.
age(t){return Math.max(0,this.wave-(t.since||0))*(t.elder?2:1)}
soak(e,s){const l=1+this.trait('wetLong');e.wet=Math.max(e.wet||0,s*Math.max(.5,l))}
aged(t){
 let k=1;const n=this.age(t)
 if(t.patina)k*=(t.ultimate?1:.75)+Math.min(t.patina[1],n*t.patina[0])
 if(t.boost?.garden)k*=1+t.boost.garden
 const top=this.trait('ageing');if(top)k*=1+Math.min(top,n*.02)
 if(this.evergreen){const b=this.towerAt(this.evergreen);if(b)k*=1+Math.min(b.evergreen[1]+.15*(b.level-1),n*b.evergreen[0])}
 return k
}
power(t){return t.damage*this.aged(t)*(1+(t.boost?.damage||0)+(t.boost?.pack||0)+(t.feed||0))*(1+.03*this.trophies)*(t.force||1)*this.zeal()*(1+this.share6(t))}
share6(t){return tall[t.element]&&plainTower(t)?[0,0,.5,1][(t.level||1)-1]*Math.min(undivided[t.element][1],undivided[t.element][0]/Math.max(1,this.soles?.[t.element]||0)):0}
// What the way adds to every tower right now.
zeal(){
 if(this.way==='')return 1
 let k=1+this.trait('manaPower')*this.mana
 const gold=this.trait('goldPower');if(gold)k+=Math.min(gold,Math.floor(this.gold/50)*.01)
 if(this.lives<12)k+=this.trait('lastLight')
 return k
}
tempo(){
 if(this.way==='')return 1
 let k=1+this.trait('haste');const top=this.trait('tempo');if(top)k+=Math.min(top,this.clock*.02)-.1
 if(this.mana>120)k+=this.trait('overcharge')
 return k
}
towerAt(key){return key?this.towers.find(t=>1+t.x+COLS*t.y===key)||null:null}
// Seeded dice, so a test run and the real wave roll alike.
die(){this.dice=((this.dice||0)+1)>>>0;return roll(this.seed,9000+this.wave*4096+this.dice)}
luck(t){let x=t.wild?this.die():0;if(t.boost?.dice9&&t.n%2===0){const y=this.die();x=t.wild===10?Math.min(x,y):Math.max(x,y)};return t.wild===4?3*x*x:t.wild===5?Math.max(.5,3*x*x):t.wild===10?(x<.1?6:.44):1}
// Speed that a decree adds.
drive(t){
 let k=1
 if(this.decree>0)k+=this.emperor
 return k
}
rateOf(t){return t.rate/this.drive(t)/(1+(t.boost?.rate||0)+(t.milled||0)+(t.cheer2>0?.4:0)+(t.rushed>0?t.rushBy:0))/(this.active?this.tempo():1)/(t.quick?1+t.quick*((t.level||1)-1):1)}

/* ---------- 6.0: bastions, reactions, awakenings ---------- */
get rocks(){return this.blocks.filter(b=>b.rock||b.menhir)}
// A Stone tower has stunned someone: its neighbors in the bastion fire at once.
salvo(t,e){
 if(!t.bastion||e.hp<=0)return
 let any=false
 for(const a of this.towers)if(a!==t&&a.keep===t.keep&&a.damage&&(a.mode==='shot'||a.mode==='pulse')&&!(a.blocked>0)&&this.elapsed>=(a.salvo||0)&&reach(a,e)&&distance(a,e)<=this.rangeOf(a)&&!(a.near&&distance(a,e)<a.near)){a.salvo=this.elapsed+Math.max(1.6,a.rate*2.5);a.cd=0;a.aim=e.id;any=true}
 if(any)this.casts.push({fx6:'bastion',el:'Stone',x:t.x,y:t.y,r:1,age:0})
}
// Three or more touching Stone towers keep a barricade standing on the closest stretch of road.
raiseRocks(){
 for(const t of this.towers)if(t.bastion>2&&t.keep===1+t.x+COLS*t.y&&this.elapsed>=(t.rampart||0)&&!this.blocks.some(b=>b.rock&&b.from===t.keep-1)){
  const crew=this.towers.filter(a=>a.keep===t.keep);let best=null,top=1e9
  for(const k of this.pathSet){const [x,y]=k.split(',').map(Number);if(this.blocks.some(b=>b.x===x&&b.y===y)||this.routes.some(r=>{const i=r.findIndex(p=>p[0]===x&&p[1]===y);return i>=0&&(i<2||i>r.length-3)}))continue
   const d=crew.reduce((n,a)=>n+Math.hypot(a.x-x,a.y-y),0);if(d<top&&crew.some(a=>Math.hypot(a.x-x,a.y-y)<2.3)){top=d;best=[x,y]}}
  if(!best){t.rampart=this.elapsed+5;continue}
  const hp=(t.bastion>3?16:10)*(1+this.wave*.03);this.blocks.push({from:t.keep-1,ice:true,rock:true,x:best[0],y:best[1],guard:false,hp,max:hp,cd:0,age:0,held:0});this.casts.push({fx6:'barricade',el:'Stone',x:best[0],y:best[1],r:.7,age:0})
 }
}
// Six Steel towers: whoever can reach an enemy in crossfire fires at once.
volley(e){
 for(const a of this.towers)if(a.element==='Steel'&&a.damage&&a.mode==='shot'&&!(a.blocked>0)&&this.elapsed>=(a.salvo||0)&&reach(a,e)&&distance(a,e)<=this.rangeOf(a)&&!(a.near&&distance(a,e)<a.near)){a.salvo=this.elapsed+Math.max(1.6,a.rate*2.5);a.cd=0;a.aim=e.id;this.volleys=(this.volleys||0)+1}
}
// Stone at level IV: the ground answers a moment later.
tremble(dt){
 const due=this.tremors.filter(q=>(q.left-=dt)<=0);this.tremors=this.tremors.filter(q=>q.left>0)
 for(const q of due){const t=this.towerAt(q.by);if(!t)continue;this.source=t;for(const a of this.enemies)if(alive(a)&&a.kind!=='air'&&distance(a,q)<=q.r)this.strike(t,a,q.d,false);this.source=null;this.casts.push({fx6:'stomp',el:'Stone',x:q.x,y:q.y,r:q.r,age:0})}
}
// Steel: remember from where an enemy was hit during the last seconds.
flank(t,e){
 if(e.hp<=0)return
 const at=t.flankers&&this.footing||t,key=at===t?t.x+COLS*t.y:1000+at.x+COLS*at.y,now=this.elapsed
 const list=(e.sides||[]).filter(s=>s.until>now&&s.key!==key);list.push({key,a:Math.atan2(at.y-e.y,at.x-e.x),until:now+2.5});e.sides=list.slice(-6)
 if(list.length<2)return
 const gap=(a,b)=>{const d=Math.abs(a-b)%(2*Math.PI);return d>Math.PI?2*Math.PI-d:d},own=list.at(-1).a
 if(!list.some(s=>gap(s.a,own)>=(this.packs?.Steel>1?1.56:2.09)))return
 if(!(e.crossed>now)){if(this.packs?.Steel>0)this.volley(e);this.crossfires=(this.crossfires||0)+1;this.casts.push({fx6:'crossfire',el:'Steel',x:e.x,y:e.y,r:.5,a:own,age:0})}
 e.crossed=now+2.5;crack(e,[.18,2.5])
 if(list.length<3||e.ringed>now)return
 const a=e.sides.map(s=>s.a).sort((x,y)=>x-y);if(a.some((v,i)=>(i?v-a[i-1]:v+2*Math.PI-a.at(-1))>3.05))return
 e.ringed=now+6*(this.towers.some(b=>b.signal&&distance(b,e)<=b.range)?.5:1);stun(e,.8);crack(e,[.3,3]);this.rings=(this.rings||0)+1
 this.casts.push({fx6:'ring',el:'Steel',x:e.x,y:e.y,r:.8,age:0})
}
// Light: which towers see each other in a row, column or diagonal, with road between them.
shine(){
 const l=this.towers.filter(t=>this.kin(t,'Light')),key=t=>1+t.x+COLS*t.y,road=[...this.pathSet].map(k=>{const [x,y]=k.split(',').map(Number);return {x,y}});this.beams=[];this.foci=[]
 for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){
  const a=l[i],b=l[j],n=distance(a,b),line=a.x===b.x||a.y===b.y||Math.abs(a.x-b.x)===Math.abs(a.y-b.y)
  if(!(line&&n<=Math.max(4.3,(a.long9||0)+.3,(b.long9||0)+.3)&&!l.some(c=>c!==a&&c!==b&&lineDistance(c,a,b)<.1))&&!(a.web&&n<=a.web||b.web&&n<=b.web))continue
  if(a.element!=='Light'&&b.element!=='Light')continue // Great Echo: a beam still needs one Light tower
  if(!road.some(c=>lineDistance(c,a,b)<.45))continue
  const w=.45*Math.max(1,...this.towers.filter(c=>c.prism&&lineDistance(c,a,b)<=c.range).map(c=>c.prism))
  this.beams.push({a:{x:a.x,y:a.y},b:{x:b.x,y:b.y},ka:key(a),kb:key(b),w})
 }
 for(let i=0;i<this.beams.length;i++)for(let j=i+1;j<this.beams.length;j++){const c=crossing(this.beams[i],this.beams[j]);if(c&&road.some(q=>distance(q,c)<.75))this.foci.push(c)}
}
burn6(dt){
 if(this.beams.length&&(this.glow=(this.glow||0)-dt)<=0){
  this.glow=.2;const on=this.beams.map(b=>[b,this.towerAt(b.ka),this.towerAt(b.kb)]).filter(([,a,b])=>a&&b&&!(a.blocked>0)&&!(b.blocked>0)),heat=soldier(this,this.wave)*.2*(this.packs?.Light>0?1+.08*this.throng('Light'):1)
  for(const e of this.enemies)if(alive(e)){
   let n=0,top=0,by=null;for(const [q,a,b] of on)if(lineDistance(e,q.a,q.b)<=q.w){n++;const l=beamHeat*(a.level+b.level)/2;if(l>top){top=l;by=a.damage?a:b}}
   if(!n)continue
   e.revealed=true;e.mark=Math.max(e.mark||0,1.2);e.lit=.3;this.beamed=(this.beamed||0)+1;if(n>1){e.focal=.3;this.focused=(this.focused||0)+1}
   this.source=by;this.hurt(e,heat*top*(n>1?3:1)*armorTable.Holy[e.armor??0]);this.source=null
  }
 }
 if(this.halos.length){for(const h of this.halos){h.left-=dt;for(const e of this.enemies)if(alive(e)&&distance(e,h)<=h.r){e.revealed=true;e.mark=Math.max(e.mark||0,1)}}this.halos=this.halos.filter(h=>h.left>0)}
}
/* ---------- 6.18: the Wanderer, dark, bright or colorful ---------- */
// His rule in words, for a list of elements.
hueText(list=this.unlocked){const h=hueOf(list);const n=Math.min(4,list.length);return h?hueRules[h](n,this.hueK)+(h==='colorful'?'<br>'+list.map(el=>'<b>'+el+'</b> '+tintText[el](+(tintForce[n]*this.hueK).toFixed(2))).join('<br>'):''):''}
get magic(){return wanders(this.gov)?hueSpells[this.hue]:spells[this.gov[1]]}
get hueK(){return 1+this.trait('hue')}
get tintK(){return tintForce[Math.min(4,this.unlocked.length)]*this.hueK}
// Dark: who was hit by which element, and where the soul goes.
souls18(e){
 const n=Math.min(4,this.unlocked.length),hop=e.soulHop||0
 if(e.minion||e.kind==='boss'||hop>=soulChain||(e.haunts?.length||0)<2)return
 const d=e.max*soulShare[n]*this.hueK,had=this.source;this.source=this.towerAt(e.last)||this.guardian
 for(const a of this.enemies.filter(a=>a!==e&&alive(a)&&distance(a,e)<=soulReach).sort((a,b)=>distance(a,e)-distance(b,e)).slice(0,soulCount[n])){
  this.casts.push({fx6:'soul18',el:'Shadow',x:a.x,y:a.y,tx:e.x,ty:e.y,r:.5,age:0})
  a.haunts=[...new Set([...(a.haunts||[]),...e.haunts])]
  if(e.tox>0&&!a.mech)infect(a,Math.min(a.max*.3,e.tox*.5),e.toxBy)
  this.hurt(a,d*(a.kind==='boss'?soulBoss:1));if(a.hp<=0)a.soulHop=hop+1
 }
 this.source=had
}
// Bright: sparks, one for every four attack towers.
sparky(t){return t.damage>0&&['shot','pulse','cast'].includes(t.mode)}
kindle18(){
 if(this.hue!=='bright'){this.sparks=[];return}
 const can=this.towers.filter(t=>this.sparky(t)),most=can.length>1&&new Set(can.map(t=>t.element)).size>1?Math.max(1,Math.floor(can.length/sparkPer)):0
 this.sparks=this.sparks.filter(q=>can.some(t=>keyOf(t)===q.at)).slice(0,most)
 for(const t of can){if(this.sparks.length>=most)break;if(!this.sparks.some(q=>q.at===keyOf(t)))this.sparks.push({at:keyOf(t),was:[],wait:0,time:0})}
}
// The tower has just struck. With a spark it strikes again and hands the spark on.
flare18(t){
 if(this.hue!=='bright'||!this.sparky(t))return
 const key=keyOf(t),q=this.sparks.find(q=>q.at===key&&q.wait<=0);if(!q&&!(this.noon>0)&&!t.lit18)return
 const f=t.force||1;t.force=f*sparkForce[Math.min(4,this.unlocked.length)]*this.hueK;this.fire(t);t.force=f;t.lit18=false
 this.casts.push({fx6:'spark18',el:'Light',x:t.x,y:t.y,r:.5,age:0})
 if(!q)return
 const open=this.towers.filter(b=>b!==t&&this.sparky(b)&&b.element!==t.element&&!(b.blocked>0)&&!this.sparks.some(s=>s.at===keyOf(b)))
 if(!open.length)return
 const fresh=open.filter(b=>!q.was.includes(keyOf(b))),b=(fresh.length?fresh:open).sort((a,b)=>distance(a,t)-distance(b,t)||keyOf(a)-keyOf(b))[0]
 q.was=[...q.was,key].slice(-3);q.from=key;q.at=keyOf(b);q.time=q.wait=.2+.25*distance(b,t)
}
// Colorful: the elements a tower takes on, the dearest neighbor first.
tintsOf(t){
 const own=t.chain||[t.element],out=[];if(t.crossing6)return this.unlocked.slice()
 for(const b of this.towers.filter(b=>b!==t&&distance(b,t)<1.6).sort((a,b)=>b.spent-a.spent||keyOf(a)-keyOf(b)))for(const el of b.chain||[b.element])if(el!=='Wander'&&!own.includes(el)&&!out.includes(el)&&out.length<tintCount[Math.min(4,this.unlocked.length)])out.push(el)
 return out
}
tint18(t,e,d,main){
 const k=this.tintK,key=keyOf(t)
 for(const el of t.boost.tint)switch(el){
 case 'Steel':crack(e,[.06*k,2]);break
 case 'Fire':if(main&&t.n%3===0&&e.kind!=='air'&&!t.echoing)this.fires.push({x:e.x,y:e.y,time:2,dps:d*.25*k,from:key-1});break
 case 'Frost':chill(e,k);break
 case 'Storm':if(main&&!this.jumping){const a=this.enemies.filter(a=>a!==e&&alive(a)&&reach(t,a)&&distance(a,e)<2).sort((a,b)=>distance(a,e)-distance(b,e))[0];if(a){this.jumping=true;this.strike(t,a,d*.2*k,false);this.jumping=false;this.shots.push({x:e.x,y:e.y,tx:a.x,ty:a.y,age:0,color:elements.Storm.color,kind:'chain',hop:true})}}break
 case 'Venom':infect(e,d*.25*k,key);break
 case 'Arcane':if(e.role&&!e.morph){if(e.rage)e.speed/=1.8;e.morph=.7*k}break
 case 'Stone':if(main&&t.n%6===0)stun(e,.4*k);break
 case 'Light':if(main&&t.n%3===0)e.mark=Math.max(e.mark||0,k);break
 case 'Shadow':if(e.kind!=='boss'&&e.hp>0&&e.hp<e.max*.05*k)this.hurt(e,e.hp*2);break
 case 'Water':this.soak(e,2*k);break
 }
}
// His spell: one of three, or the touch of every element.
crossroads(){
 if(this.hue==='bright'){this.noon=4;return}
 const dark=this.hue==='dark'
 for(const e of this.enemies.slice()){
  const boss=e.kind==='boss',hit=n=>this.hurt(e,e.max*n*(boss?.25:1))
  if(dark){hit((e.haunts?.length||0)>1?.25:.1);this.casts.push({fx6:'soul18',el:'Shadow',x:e.x,y:e.y,tx:e.x,ty:e.y,r:.5,age:0});continue}
  for(const el of this.unlocked)switch(el){
  case 'Steel':crack(e,[.2,5]);break
  case 'Fire':this.fires.push({x:e.x,y:e.y,time:2,dps:e.max*(boss?.006:.025)});break
  case 'Frost':chill(e,6);break
  case 'Storm':hit(.1);break
  case 'Venom':infect(e,e.max*(boss?.03:.12));break
  case 'Arcane':back(e,1.5);break
  case 'Stone':if(e.kind!=='air')stun(e,1.5);break
  case 'Light':e.mark=Math.max(e.mark||0,5);e.revealed=true;break
  case 'Shadow':if(!boss&&e.hp<e.max*.25)this.hurt(e,e.hp*2);break
  case 'Wind':if(e.kind==='air')hit(.25);else back(e,.7);break
  case 'Water':this.soak(e,8);break
  case 'Jade':hit(.05);e.gilded=Math.max(e.gilded||0,6);break
  }
 }
}
// The Crossroads. Dark: it gathers souls and looses them on the toughest enemies.
gather18(e){
 for(const t of this.towers)if(t.crossing6&&!(t.blocked>0)&&!e.minion&&(t.loaded=(t.loaded||0)+1)>=t.crossing6[0]){
  t.loaded=0;const had=this.source;this.source=t
  for(const a of this.enemies.filter(a=>a!==e&&alive(a)).sort((a,b)=>b.hp-a.hp).slice(0,t.crossing6[1]+2*(t.level-1))){this.strike(t,a,this.power(t)*t.crossing6[2],false);this.casts.push({fx6:'soul18',el:'Shadow',x:a.x,y:a.y,tx:t.x,ty:t.y,r:.5,age:0})}
  this.source=had}
}
// Bright: every third attack lights towers around it. The sparks go out once used.
light18(t){
 if(!t.crossing6||this.hue!=='bright'||t.n%3)return
 for(const b of this.towers.filter(b=>b!==t&&this.sparky(b)&&!b.lit18).sort((a,b)=>distance(a,t)-distance(b,t)).slice(0,2+t.level)){b.lit18=true;this.casts.push({fx6:'spark18',el:'Light',x:b.x,y:b.y,tx:t.x,ty:t.y,r:.4,age:0})}
}
/* ---------- 6.13: the Great Echo, bought once for gold ---------- */
// Towers that follow the rule of an element: its own, and with the echo every tower that attacks.
kin(t,el){return t.element===el||this.echo&&this.gov[1]===el&&!!t.damage}
echoError(){return this.echo?'Yours':this.done?'Game over':this.gold<echoCost?'Need '+(echoCost-this.gold)+' Gold':''}
buyEcho(){
 if(this.echoError())return false
 this.gold-=echoCost;this.echo=true;this.casts.push({fx6:'legend',el:this.gov[1],x:this.routes[0].at(-1)[0],y:MID,r:2,age:0});this.layout();return true
}
// Every blow is remembered on its victim for a moment. Blows of one tower that land together answer as one.
resound7(t,e,d,main){
 const k=keyOf(t),q=(e.after||(e.after={}))[k];if(q){q.d+=d;q.main=q.main||main}else e.after[k]={d,main,time:echoDelay}
}
answer7(dt){
 const wandering=wanders(this.gov),had=this.source
 for(const e of this.enemies.slice())if(e.after){
  const fallen=!alive(e)
  for(const k in e.after){
   const q=e.after[k];if((q.time-=dt)>0&&!fallen)continue
   delete e.after[k];const t=this.towerAt(+k);if(!t||e.escaped)continue
   // The echo of a blow that killed looks for someone close by.
   let a=e;if(fallen){let top=1.5;a=null;for(const b of this.enemies)if(b!==e&&alive(b)&&reach(t,b)){const n=distance(b,e);if(n<top){top=n;a=b}}if(!a)continue}
   const el=wandering?t.element:this.gov[1];t.tolled=(t.tolled||0)+1;this.source=t
   if(q.main&&t.mode!=='pet')this.shots.push({x:t.x,y:t.y,tx:a.x,ty:a.y,age:0,color:elements[el].color,kind:elements[el].kind,echo:true})
   this.strike(this.voice7(t,el),a,q.d*(el==='Jade'?Math.min(1.4,.8+.03*this.age(t)):1),q.main)
  }
 }
 this.source=had
}
// What strikes the second time: the strength of the tower with the nature of the main element.
voice7(t,el){
 const v={echoing:true,element:el,n:t.tolled};for(const k of echoKeeps)if(t[k]!==undefined)v[k]=t[k]
 if(el==='Fire')v.n+=.5;return Object.assign(v,echoNature[el],el==='Venom'?{agent:['poison','spore','acid'][t.tolled%3]}:null)
}
/* ---------- 6.12: legends, found by arranging towers ---------- */
// Which legends stand right now, at most one of each kind.
arranged(){
 const out=[],of=(...els)=>t=>(t.chain||[t.element]).some(el=>els.includes(el)),at=new Map(this.towers.map(t=>[t.x+','+t.y,t])),get=(x,y,ok)=>{const t=at.get(x+','+y);return t&&ok(t)?t:null}
 const add=(id,x,y,list,more)=>out.push({id,x,y,keys:list.map(keyOf),...more})
 {const ok=of('Stone','Jade');find:for(let y=1;y<ROWS-1;y++)for(let x=1;x<COLS-1;x++){if(at.has(x+','+y)||this.pathSet.has(x+','+y)||this.barred.has(x+','+y))continue;const l=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>get(x+a,y+b,ok));if(l.every(Boolean)){add('circle',x,y,l);break find}}}
 {const ok=of('Steel','Wind');find:for(const t of this.towers)for(const [a,b] of [[1,0],[0,1],[1,1],[1,-1]]){const l=[0,1,2,3,4].map(i=>get(t.x+a*i,t.y+b*i,ok));if(l.every(Boolean)){add('arrow',t.x+2*a,t.y+2*b,l,{a,b});break find}}}
 {const night=of('Shadow'),dawn=of('Light');find:for(const t of this.towers)if(night(t))for(const [a,b] of [[1,0],[0,1],[1,1],[1,-1]])for(let i=1;i<5;i++){const l=[get(t.x+a*i,t.y+b*i,dawn),get(t.x-a*i,t.y-b*i,dawn)];if(l.every(Boolean)){add('sun',t.x,t.y,[t,...l]);break find}}}
 {const ok=of('Fire');for(const f of this.fields)if(f.kind==='rune'){const l=this.towers.filter(t=>ok(t)&&distance(t,f)>0&&distance(t,f)<1.6);if(l.length>2){add('nest',f.x,f.y,l.slice(0,3));break}}}
 return out
}
legendOf(t){return this.legends.filter(l=>l.keys.includes(keyOf(t)))}
legendary(){
 const when=this.legendAt||(this.legendAt={}),foes=this.enemies.filter(alive)
 for(const l of this.legends){
  if(this.clock<(when[l.id]??2)||l.keys.some(k=>this.towerAt(k)?.blocked>0))continue
  const t=this.towerAt(l.keys[0]),shot=soldier(this,this.wave)
  if(l.id==='circle'){
   const near=foes.filter(e=>e.kind!=='air'&&!e.steady&&distance(e,l)<=3.5);if(near.length<2&&!near.some(e=>e.champion||e.kind==='boss'))continue
   for(const e of near)stun(e,1.5);when.circle=this.clock+10;this.casts.push({fx6:'menhir',el:'Stone',x:l.x,y:l.y,r:3.5,age:0})
  }else if(l.id==='arrow'){
   const hit=foes.filter(e=>Math.abs((e.x-l.x)*l.b-(e.y-l.y)*l.a)/Math.hypot(l.a,l.b)<=.7);if(!hit.length)continue
   this.source=t;for(const e of hit)this.hurt(e,shot*.45);this.source=null;when.arrow=this.clock+12;this.casts.push({fx6:'stararrow',el:'Steel',x:l.x,y:l.y,tx:l.a,ty:l.b,r:1,age:0})
  }else if(l.id==='sun'){
   if(foes.length<8&&this.spawnCount<this.total)continue
   for(const e of foes){e.revealed=true;e.mark=Math.max(e.mark||0,8)}when.sun=Infinity;this.casts.push({fx6:'eclipse',el:'Shadow',x:l.x,y:l.y,r:9,age:0})
  }else{
   if(!foes.some(e=>e.kind!=='air'))continue
   when.nest=this.clock+15;this.dragon(foes.find(e=>e.kind!=='air').route,shot*.35,l.keys[0]-1);this.effects.at(-1).young=true
  }
 }
}
/* ---------- 6.12: the map remembers. Fallen bosses leave a scar for the rest of the run ---------- */
// Gold in towers of the scar's schools around a spot.
richness(at,els){return this.towers.reduce((n,t)=>{const c=t.chain||[t.element];return distance(t,at)<=soilReach?n+t.spent*c.filter(el=>els.includes(el)).length/c.length:n},0)}
// What share of a tile's ground belongs to which school, for the picture and for the scars.
soilAt(x,y){
 const own={};for(const t of this.towers){const d=Math.hypot(t.x-x,t.y-y);if(d>soilReach)continue;const c=t.chain||[t.element];for(const el of c)own[el]=(own[el]||0)+t.spent*(1-d/(soilReach+.6))/c.length}
 return own
}
fertile(no,at){const els=scarKinds[no].els;return els.length?this.richness(at,els)>=soilGold:Object.keys(elements).filter(el=>this.richness(at,[el])>=soilGold).length>1}
// One scar per boss wave, left by the last boss to fall. Nothing for a boss that got through.
scar(e){
 const no=bossNo(this,e);if(!scarKinds[no]||this.training||this.wave>=lastWave(this)||this.scars.some(s=>s.w===this.wave)||this.enemies.some(a=>a!==e&&a.kind==='boss'&&alive(a)))return
 const i=Math.max(1,Math.min(e.route.length-2,Math.round(e.p))),[x,y]=e.route[i],near=j=>!jumps(e.route[i],e.route[j])
 const s={no,w:this.wave,x,y,tiles:[i-1,i,i+1].filter(near).map(j=>e.route[j].join()),k:this.fertile(no,{x,y})?2:1,next:0}
 if(no===1){
  const spots=[];for(let b=0;b<ROWS;b++)for(let a=0;a<COLS;a++)if(!this.pathSet.has(a+','+b)&&!this.barred.has(a+','+b)&&!this.fieldAt(a,b))spots.push([Math.hypot(a-x,b-y),a,b])
  s.hills=spots.sort((a,b)=>a[0]-b[0]||a[2]-b[2]||a[1]-b[1]).slice(0,s.k).map(q=>[q[1],q[2]])
 }
 this.scars.push(s);this.casts.push({fx6:'scar',el:scarKinds[no].el,x,y,r:1.4,age:0});this.layout()
}
scarAt(x,y){return this.scars.filter(s=>s.tiles.includes(x+','+y)).at(-1)}
scarText(s){return scarKinds[s.no].text(s.k)+(s.k>1?' Twice as strong, thanks to the ground.':'')}
scarred(dt){
 for(const s of this.scars){
  const {no,k}=s
  if(no===2||no===3||no===6)for(const e of this.enemies){
   if(!alive(e)||e.kind==='air'||!s.tiles.includes(Math.round(e.x)+','+Math.round(e.y)))continue
   if(no===2)infect(e,soldier(this,this.wave)*.05*k*dt)
   else if(e.steady)continue
   else if(no===3){e.wade=Math.max(e.wading>0?e.wade||0:0,.25*k);e.wading=.12}
   else if(!e.tripped?.includes(s.w)&&distance(e,s)<.5){e.tripped=[...(e.tripped||[]),s.w];stun(e,.7*k)}
  }
  else if(no===5&&this.clock>=(s.next||0)){
   const e=this.enemies.filter(a=>alive(a)&&distance(a,s)<=1.5).sort((a,b)=>b.p-a.p)[0];if(!e)continue
   s.next=this.clock+4/k;this.hurt(e,soldier(this,this.wave)*.5);this.casts.push({fx6:'scarbolt',el:'Storm',x:e.x,y:e.y,tx:s.x,ty:s.y,r:.6,age:0})
  }
 }
}
// Shadow: how far a road tile is cursed, 0 to 3.
curse(x,y){const n=this.graves[Math.round(x)+','+Math.round(y)]||0;return n<curseAt[0]?0:n<curseAt[1]?1:n<curseAt[2]?2:3}
bury(x,y,n=1){
 const k=Math.round(x)+','+Math.round(y);if(!this.pathSet.has(k))return
 const had=this.curse(x,y);this.graves[k]=(this.graves[k]||0)+n;const now=this.curse(x,y)
 if(now>had)this.casts.push({fx6:'curse',el:'Shadow',x:Math.round(x),y:Math.round(y),r:.5+.15*now,age:0})
}
grasp6(e,s){const lord=e.kind==='boss'&&this.towers.some(t=>t.overlord&&!(t.blocked>0)&&distance(t,e)<=this.rangeOf(t));if(lord&&!e.steady)e.stun=Math.max(e.stun||0,s);else stun(e,s);this.hands=(this.hands||0)+1;this.casts.push({fx6:'hands',el:'Shadow',x:e.x,y:e.y,r:.6,age:0})}
haunt(){
 const busy=this.grabs||(this.grabs={}),up=this.ghosts||(this.ghosts={})
 for(const e of this.enemies)if(alive(e)&&e.kind!=='air'){
  const c=this.curse(e.x,e.y);if(!c)continue
  if(!e.steady){e.wade=Math.max(e.wading>0?e.wade||0:0,.16);e.wading=.12}const k=Math.round(e.x)+','+Math.round(e.y)
  if(c>1&&!(busy[k]>this.elapsed)&&!e.steady&&!(e.stun>0)){busy[k]=this.elapsed+8;this.grasp6(e,.6)}
  if(c>2&&!up[k]&&this.allies.filter(a=>a.ghost).length<3){up[k]=1;const [x,y]=k.split(',').map(Number);this.allies.push({owner:-1,ghost:true,kind:'Shadow',thrall:'shadow',age:0,seat:this.allies.length%3,x,y,cd:.4,time:9*(1+this.trait('restless')),damage:soldier(this,this.wave)*.08*(1+.03*this.trophies)});this.casts.push({fx6:'ghost',el:'Shadow',x,y,r:.7,age:0})}
 }
}
// Venom: an agent settles on an enemy. If it meets another one, they react and are used up.
brew(t,e,agent=t.agent){
 if(e.mech||e.hp<=0)return
 const had=e.agents||(e.agents={});had[agent]=6
 if(e.brewed>0)return
 const other=Object.keys(had).find(k=>k!==agent&&had[k]>0);if(!other)return
 e.agents={};e.brewed=3.5;const pair=[agent,other].sort().join('+');this.react(t,e,pair)
 const twin=this.towers.find(b=>b.twinbrew&&!(b.blocked>0)&&distance(b,e)<=this.rangeOf(b));if(!twin)return
 const a=this.enemies.filter(a=>a!==e&&alive(a)&&!a.mech&&!(a.brewed>0)).sort((a,b)=>distance(a,e)-distance(b,e))[0];if(a&&distance(a,e)<2.5){a.brewed=3.5;this.react(t,a,pair)}
}
react(t,e,pair){
 this.brews=(this.brews||0)+1
 if(this.sided){const b=this.fieldOf(e,'corr9');if(b){const had=this.source;this.source=b;this.hurt(e,e.max*b.corr9[e.kind==='boss'?1:0]);this.source=had}}
 if(this.packs?.Venom>0){let n=0;for(const b of this.towers)if(b.element==='Venom'&&b.tox&&!(b.blocked>0))n+=this.power(b)*b.tox/Math.max(.25,b.rate);infect(e,n*brewForce*this.throng('Venom'),1+t.x+COLS*t.y)}
 if(pair==='poison+spore'){stun(e,.7);this.casts.push({fx6:'root',el:'Venom',x:e.x,y:e.y,r:.6,age:0})}
 else if(pair==='acid+spore'){if(this.effects.filter(q=>q.brew).length<10)this.effects.push({kind:'gas',brew:true,cap:1.2,x:e.x,y:e.y,size:.7,left:4,age:0,next:.1,d:Math.max(this.power(t),(e.tox||0)*.1),from:t.x+COLS*t.y});this.casts.push({fx6:'cloud',el:'Venom',x:e.x,y:e.y,r:1.2,age:0})}
 else{if(e.kind!=='boss'&&e.armor){e.plate=e.armor;e.armor=0;e.melted=5}else if(!(e.melted>0))crack(e,[.15,3]);this.casts.push({fx6:'melt',el:'Venom',x:e.x,y:e.y,r:.6,age:0})}
}
hire(t,e){
 const mine=t.x+COLS*t.y,c=e.route[Math.round(e.p)+1];if(e.kind==='air'||!c||e.p<1.5||e.p>e.route.length-4||this.blocks.some(b=>b.x===c[0]&&b.y===c[1])||this.blocks.filter(b=>b.from===mine).length>1)return
 const hp=8+2*(t.level-1);this.blocks.push({from:mine,ice:true,clay:true,x:c[0],y:c[1],guard:false,hp,max:hp,cd:0,age:0,held:0});this.casts.push({burst:true,el:'Jade',x:c[0],y:c[1],r:.5,age:0})
}
// Small habits that work beside the attacks: roots, toadstools, panic.
habits(dt){
 this.raiseRocks();this.burn6(dt);this.haunt();if(this.tremors?.length)this.tremble(dt)
 for(const t of this.towers)if(t.grab&&!(t.blocked>0)&&this.elapsed>=(t.beat||0)){
  const e=this.enemies.filter(a=>alive(a)&&a.kind!=='air'&&!a.steady&&distance(t,a)<=t.range).sort((a,b)=>b.p-a.p)[0];if(!e)continue
  t.beat=this.elapsed+t.grab[0];stun(e,t.grab[1]);this.casts.push({fx6:'root',el:'Jade',x:e.x,y:e.y,r:.6,age:0})}
 if(this.caps?.length)this.caps=this.caps.filter(c=>{const t=this.towerAt(c.from);if(!t)return false;const e=this.enemies.find(a=>alive(a)&&a.kind!=='air'&&!a.mech&&a.id!==c.not&&distance(a,c)<.4);if(!e)return true;infect(e,c.d,c.from);this.brew(t,e,'spore');this.casts.push({burst:true,el:'Venom',x:c.x,y:c.y,r:.5,age:0});return false})
 for(const e of this.enemies){
  if(e.melted>0&&(e.melted-=dt)<=0)e.armor=e.plate||0
  if(e.lit>0)e.lit-=dt;if(e.focal>0)e.focal-=dt
  if(e.judged>0&&alive(e)){const t=this.towerAt(e.judged);if(!t?.final)e.judged=0;else if(e.hp<e.max*t.final&&!(t.blocked>0)){e.judged=-1;this.source=t;this.strike(t,e,this.power(t),false);this.source=null;this.verdicts=(this.verdicts||0)+1;this.casts.push({fx6:'verdict',el:'Light',x:e.x,y:e.y,tx:t.x,ty:t.y,r:.7,age:0})}}
  this.traces(e,dt)
  if(e.brewed>0)e.brewed-=dt;if(e.bait>0)e.bait-=dt
  if(e.agents)for(const k in e.agents)if((e.agents[k]-=dt)<=0)delete e.agents[k]
  if(e.panic>0&&e.fear>0)for(const a of this.enemies)if(a!==e&&alive(a)&&a.kind!=='boss'&&!a.steady&&!(a.fear>0)&&!a.panicked&&distance(a,e)<.5){a.panicked=true;a.fear=e.panic*grit(a);a.grit=(a.grit||0)+1}
 }
}
/* ---------- 6.0: updrafts, runes, charges ---------- */
// How many Wind towers it takes to lift an enemy at this spot.
liftAt(e){return 3-(this.winds>1?1:0)-(this.towers.some(b=>b.headwind&&!(b.blocked>0)&&distance(b,e)<=b.range)?1:0)}
nearlyUp(t,e){const g=e.gusts||{};if(e.gustRest>0||e.lift>0)return false;const k=Object.keys(g);return !(1+t.x+COLS*t.y in g)&&k.length===this.liftAt(e)-1}
// Wind: different towers on one enemy add up until it takes off.
gust(t,e){
 if(e.hp<=0||e.gustRest>0||e.lift>0||e.flew>0||t.x===undefined)return
 const g=e.gusts||(e.gusts={});g[1+t.x+COLS*t.y]=3
 if(Object.keys(g).length>=this.liftAt(e))this.updraft(t,e)
}
// The fall is as hard as the towers that caused it.
updraft(t,e){
 // From six Wind towers on, every one of them adds to the blow, wherever it stands.
 let d=0;for(const b of this.winds>0?this.towers.filter(b=>b.element==='Wind'&&b.damage&&!(b.blocked>0)):Object.keys(e.gusts||{}).map(k=>this.towerAt(+k)))if(b)d+=this.power(b)/Math.max(.25,b.rate)
 d=Math.max(d,this.power(t))*(this.winds>0?crowdForce*this.throng('Wind'):updraftForce);e.gusts=null;e.gustRest=6;this.lifts=(this.lifts||0)+1
 this.casts.push({fx6:'updraft',el:'Wind',x:e.x,y:e.y,r:.8,age:0})
 if(this.winds>0){let n=3;for(const a of this.enemies.filter(a=>a!==e&&alive(a)&&a.kind!=='boss'&&a.kind!=='air'&&!a.steady&&!(a.lift>0)&&!(a.flew>0)&&!(a.gustRest>0)&&distance(a,e)<=1).sort((a,b)=>distance(a,e)-distance(b,e))){if(n--<1)break;a.gusts=null;a.gustRest=6;this.raiseUp(a,1.2,d*.5,t.x+COLS*t.y);a.buoy=true}}
 // Bosses, Thaw riders and real flyers stay where they are and take the blow at once.
 if(e.kind==='boss'||e.steady||e.kind==='air'){this.strike(t,e,d);this.landed(t,e,true,d);return}
 this.raiseUp(e,1.2,d,t.x+COLS*t.y);e.buoy=true
}
landed(t,e,rode,d=e.drop){
 if(rode&&t){
  this.casts.push({fx6:'impact',el:'Wind',x:e.x,y:e.y,r:.9,age:0});const had=this.source;this.source=t
  for(const a of this.enemies)if(a!==e&&alive(a)&&distance(a,e)<=.9)this.strike(t,a,d*.6,false);this.source=had
 }
 const stays=e.kind==='boss'||e.steady
 for(const b of this.towers){
  if(b.blocked>0||!(b.snare||b.rush||b.rebound)||distance(b,e)>this.rangeOf(b))continue
  if(b.snare&&e.hp>0&&e.kind!=='air')stun(e,b.snare)
  if(b.rush)for(const a of this.towers)if(a.damage&&distance(a,b)<=b.range){a.rushed=3;a.rushBy=b.rush}
  if(b.rebound){const a=this.enemies.filter(a=>a!==e&&alive(a)&&a.kind!=='boss'&&a.kind!=='air'&&!a.steady&&!(a.gustRest>0)&&!(a.flew>0)&&distance(a,e)<=1.6).sort((a,b)=>distance(a,e)-distance(b,e))[0];if(a)this.updraft(b,a)}
 }
 if(e.flung){if(!stays&&e.hp>0)back(e,e.flung);e.flung=0}
}
pileUp(t,e,d){
 const at=spotOn(e.route,e.p),a=this.enemies.filter(a=>a!==e&&alive(a)&&distance(a,at)<.7).sort((a,b)=>distance(a,at)-distance(b,at))[0];if(!a)return
 this.hurt(e,d*t.collide*this.factor(t,e));this.hurt(a,d*t.collide*this.factor(t,a));this.casts.push({fx6:'crash',el:'Wind',x:at.x,y:at.y,r:.5,age:0})
}
// Arcane: runes add up, the last one throws the enemy back.
rune(t,e){
 if(e.hp<=0||e.runeRest>0)return
 e.runeTime=6;if((e.runes=(e.runes||0)+1)<runesAt)return
 e.runes=0;e.runeRest=6;this.jumps=(this.jumps||0)+1;this.casts.push({fx6:'dejavu',el:'Arcane',x:e.x,y:e.y,r:.8,age:0})
 if(e.kind==='boss'||e.steady)e.deja2=Math.max(e.deja2||0,3);else back(e,1)
}
// Towers that listen for enemies thrown back.
threw(e){
 for(const t of this.towers)if((t.interest||t.aftertone)&&!(t.blocked>0)&&distance(t,e)<=this.rangeOf(t)){
  if(t.interest&&(t.due=(t.due||0)+1)%t.interest===0)this.mana=Math.min(this.cap,this.mana+1)
  if(t.aftertone)t.toned=true}
}
// Storm: every hit charges, full enemies discharge. What the dice took away comes back here.
charge(t,e,main){
 if(e.hp<=0||t.x===undefined)return
 if(t.surged&&main){t.surged=false;for(const a of this.enemies)if(alive(a)&&a!==e&&a.volts>0&&distance(t,a)<=this.rangeOf(t))this.discharge(t,a);return this.discharge(t,e)}
 if(t.earth&&main&&t.lucky)return this.discharge(t,e)
 if(e.voltRest>0)return
 const cloud=this.effects.some(q=>{if(q.kind!=='cloud'&&q.kind!=='still9'||distance(q,e)>(q.size||1.4))return false;return !!this.towerAt(q.from+1)?.thick})
 e.voltTime=4;e.volts=(e.volts||0)+(cloud?2:1)
 if(e.volts>=this.sparkAt(e))this.discharge(t,e)
}
// Towers whose field changes how charges behave at this spot.
fieldOf(e,k){return this.towers.find(b=>b[k]&&!(b.blocked>0)&&distance(b,e)<=this.rangeOf(b))}
sparkAt(e){return this.fieldOf(e,'lowvolt')?.lowvolt||voltsAt}
discharge(t,e){
 const d=this.power(t)/Math.max(.8,Math.min(2,t.rate))*voltForce+(e.voltPool||0),{x,y}=e,had=this.source,was=this.arcing,r=1.3+(this.fieldOf(e,'conductive')?.conductive||0)
 e.volts=0;e.voltPool=0;e.voltRest=3;this.arcs=(this.arcs||0)+1;this.source=t;this.arcing=true
 this.casts.push({fx6:'discharge',el:'Storm',x,y,r,age:0});this.strike(t,e,d,false)
 for(const a of this.enemies)if(a!==e&&alive(a)&&Math.hypot(a.x-x,a.y-y)<=r)this.strike(t,a,d*.6,false)
 this.source=had;this.arcing=was
 for(const b of this.towers){if(b.relay&&(b.due=(b.due||0)+1)%b.relay===0)b.cd=0;if(b.gridfeed&&distance(b,e)<=this.rangeOf(b))b.idle=(b.idle||0)+b.gridfeed/b.charge[0]}
}
// What all of this leaves on an enemy fades.
traces(e,dt){
 if(e.gustRest>0)e.gustRest-=dt
 if(e.gusts)for(const k in e.gusts)if((e.gusts[k]-=dt)<=0)delete e.gusts[k]
 if(e.runeRest>0)e.runeRest-=dt
 if(e.runes&&(e.runeTime-=dt)<=0)e.runes=0
 if(e.deja2>0)e.deja2-=dt
 if(e.recent)e.recent*=Math.exp(-dt/3)
 if(e.tossed>0){if(e.tossed>=.3&&e.hp>0)this.threw(e);e.tossed=0}
 if(e.voltRest>0)e.voltRest-=dt
 if(e.volts&&(e.voltTime-=dt)<=0&&!this.fieldOf(e,'cling')){e.volts=0;e.voltPool=0}
}
// What the Old Master has picked up from the towers around him.
lesson(t,e,blow){
 const list=this.towers.filter(b=>b!==t&&b.damage&&distance(b,t)<=2.2).sort((a,b)=>this.power(b)/b.rate-this.power(a)/a.rate).slice(0,t.learn)
 for(const b of list){if(b.slow)chill(e,b.slow);if(b.tox)infect(e,blow*.3,1+t.x+COLS*t.y);if(b.stun)stun(e,.8);if(b.crack)crack(e,b.crack);if(b.notch)crack(e,[b.notch[1],3]);if(b.mark)e.mark=Math.max(e.mark||0,b.mark+1);if(b.wet)this.soak(e,b.wet);if(b.agent)this.brew(t,e,b.agent);if(b.splash)for(const a of this.enemies)if(a!==e&&alive(a)&&distance(a,e)<=b.splash[0])this.hurt(a,blow*.4)}
}

/* ---------- Fire: hot road.  Frost: cold.  Water: currents ---------- */
heatAt(x,y){return this.embers[Math.round(x)+','+Math.round(y)]?.h||0}
// One attack heats a tile once, however many stand on it.
warm(t,x,y,n=1,free=false){
 const k=Math.round(x)+','+Math.round(y);if(!this.pathSet.has(k))return
 const q=this.embers[k]||(this.embers[k]={h:0,by:{},d:0,wait:0,next:0}),key=1+t.x+COLS*t.y
 if(!free&&q.by[key]?.n===t.n)return
 q.by[key]={n:t.n,at:this.elapsed};q.h=Math.min(eruptAt+2,q.h+n);const d=this.power(t)/(t.kindle?t.rate:Math.max(1,t.rate));if(d>=q.d){q.d=d;q.from=key}
}
erupt(k,t){
 const [x,y]=k.split(',').map(Number),q=this.embers[k],by=t||this.towerAt(q?.from);if(!by)return
 const d=(q?.d||this.power(by)/(by.kindle?by.rate:Math.max(1,by.rate)))*2.4
 if(q){q.h=0;q.by={};q.d=0;q.wait=4}
 const had=this.source;this.source=by;for(const a of this.enemies)if(alive(a)&&a.kind!=='air'&&distance(a,{x,y})<=1.2)this.hurt(a,d*this.factor({type:'Siege',element:'Fire'},a));this.source=had
 this.casts.push({fx6:'erupt',el:'Fire',x,y,r:1.2,age:0})
 for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const z=(x+a)+','+(y+b);if(!this.pathSet.has(z))continue
  const w=this.embers[z]||(this.embers[z]={h:0,by:{},d:0,wait:0,next:0});if(w.wait>0)continue
  w.h=Math.min(eruptAt+2,w.h+3);w.by[1+by.x+COLS*by.y]??={n:-1,at:this.elapsed};if(d/2.4>w.d){w.d=d/2.4*.8;w.from=1+by.x+COLS*by.y}}
}
smoulder(dt){
 for(const k in this.embers){
  const q=this.embers[k];if(q.wait>0){q.wait-=dt;q.h=0;continue}
  q.h-=dt*.22;if(q.h<=0){delete this.embers[k];continue}
  if(q.h>=eruptAt&&Object.values(q.by).filter(b=>this.elapsed-b.at<14).length>1){q.fuse=(q.fuse??.3)-dt;if(q.fuse<=0){q.fuse=undefined;this.erupt(k)}continue}
  if(q.h>=burnAt&&this.elapsed>=q.next){const [x,y]=k.split(',').map(Number);q.next=this.elapsed+1;this.fires.push({x,y,time:1.1,dps:q.d*.22,from:(q.from||1)-1,road:true})}
 }
 for(const t of this.towers)if(t.draw){let n=0;for(const k in this.embers)if(this.embers[k].h>=hotAt){const [x,y]=k.split(',').map(Number);if(Math.hypot(x-t.x,y-t.y)<=2.3)n++}t.drawn=Math.min(.75,n*t.draw)}
}
coldNeed(e){return e.champion?coldAt+2:coldAt}
// The first hit on a frozen enemy breaks the ice around it.
smash(t,e){
 const {x,y}=e,had=this.source;e.glaze=false;e.glazeRest=this.elapsed+5;this.smashes=(this.smashes||0)+1;this.source=t
 this.casts.push({fx6:'icebreak',el:'Frost',x,y,r:1.2,age:0});this.hurt(e,e.max*(t.pick9||shatterAt)[e.kind==='boss'?1:0])
 for(const a of this.enemies)if(a!==e&&alive(a)&&Math.hypot(a.x-x,a.y-y)<=1.2)this.hurt(a,Math.min(e.max,a.max)*(a.kind==='boss'?.005:shatterAt[2]))
 this.source=had
}
// Water: a steady push. It wears off, so no jet can hold anyone in place for good.
shove(e,n){
 if(e.steady||e.grim||e.hp<=0)return
 const left=Math.min(.35,(e.shoveLeft??.35)+(this.elapsed-(e.shoveAt||0))*.2),v=Math.min(left,e.p,n*(1+(e.push||0))*(e.kind==='boss'?.2:1));e.shoveAt=this.elapsed;e.shoveLeft=left-v;e.p-=v
}
// Storm: lightning walks from enemy to enemy. Every leap rolls whether it goes on and how hard it hits.
leap6(t,e,n,x,y){
 const hit=[e],sure=t.chain2[0]+(this.effects.some(q=>q.kind==='downpour'&&this.towerAt(1+q.from)?.rainlink)?1:0),luck=t.wild===10?{wild:4}:t;let at={x,y}
 for(let i=0;i<Math.max(sure,t.leaps);i++){
  if(i>=sure&&this.die()>.6)break
  if(t.ball9){if(!alive(e))break;const w=i*2.4;this.strike(t,e,n*this.luck(luck)*t.chain2[1],false);this.shots.push({x:e.x+Math.cos(w)*.5,y:e.y+Math.sin(w)*.5,tx:e.x,ty:e.y,age:0,color:t.color,kind:t.kind,hop:true});continue}
  let a=null,top=1e9;for(const b of this.enemies)if(!hit.includes(b)&&alive(b)&&this.sees(t,b)){const d=distance(b,at);if(d>=2.4)continue;const v=d-(t.conduct?(b.volts||0)*10:0);if(v<top){top=v;a=b}}
  if(!a)break
  hit.push(a);const to={x:a.x,y:a.y};this.strike(t,a,n*this.luck(luck)*t.chain2[1],false);this.shots.push({x:at.x,y:at.y,tx:to.x,ty:to.y,age:0,color:t.color,kind:t.kind,hop:true});at=to
 }
 t.leapt=hit.length-1
}
frost(e,n){if(e.ice||e.steady||e.hp<=0)return;e.cold=(e.cold||0)+n;e.coldAge=0}
freeze(e){
 e.cold=0;if(!(e.glazeRest>this.elapsed))e.glaze=true
 if(e.kind==='boss'){chill(e,6);return}
 stun(e,.85);if(!(e.stun>0))return
 e.ice=true;e.lingered=0;this.casts.push({fx6:'freeze',el:'Frost',x:e.x,y:e.y,r:.8,age:0})
 for(const a of this.enemies)if(a!==e&&alive(a)&&distance(a,e)<=.8)this.frost(a,2)
 for(const t of this.towers)if(t.grow9&&distance(t,e)<=this.rangeOf(t))t.s9.grown=Math.min(t.grow9[1],(t.s9.grown||0)+t.grow9[0])
 for(const t of this.towers)if(t.breath&&!(t.blocked>0))t.cd=Math.max(0,t.cd-t.breath)
 if(e.kind==='air'&&!(e.lift>0)){const t=this.towers.find(t=>t.icing&&!(t.blocked>0)&&distance(t,e)<=this.rangeOf(t));if(t){e.kind='normal';e.ground='air';e.flew=t.icing+.5*(t.level-2)}}
}
// Where Water towers share a stretch of road. The whirlpool sits where most of them reach.
chart(){
 const list=this.towers.filter(t=>this.kin(t,'Water')&&!t.global&&t.range>0);this.current={};this.whirl=null
 if(list.length<2)return
 let top=2,near=1e9
 for(const k of this.pathSet){
  const [x,y]=k.split(',').map(Number),in6=list.filter(t=>Math.hypot(x-t.x,y-t.y)<=this.rangeOf(t)),n=in6.length;if(n<2)continue
  this.current[k]=n;if(n<3||this.routes.some(r=>{const i=r.findIndex(p=>p[0]===x&&p[1]===y);return i>=0&&(i<3||i>r.length-3)}))continue
  const d=in6.reduce((s,t)=>s+Math.hypot(x-t.x,y-t.y),0)/n;if(n>top||n===top&&d<near){top=n;near=d;this.whirl={x,y,n}}
 }
}
// Where the whirlpool lies on this road, if a wave from p can carry that far.
whirlOn(route,p,far){for(let i=Math.floor(p);i>=0&&p-i<=far;i--)if(route[i][0]===this.whirl.x&&route[i][1]===this.whirl.y)return i;return null}
spin(free=false){
 const w=this.whirl;if(!w||!free&&this.elapsed<(this.whirlAt||0))return
 const list=this.enemies.filter(a=>alive(a)&&a.kind!=='air'&&distance(a,w)<=1.5);if(!list.some(a=>!a.steady))return
 this.whirlAt=this.elapsed+whirlEvery-(w.n>3?1.5:0);this.casts.push({fx6:'whirl',el:'Water',x:w.x,y:w.y,r:1.5,age:0})
 for(const a of list){this.soak(a,4);if(a.steady||a.grim)continue
  const goal=nearest(a.route,w.x,w.y,a.p)-1,n=Math.max(0,a.p-goal);if(!n)continue
  a.drag=Math.max(a.drag||0,n*grit(a)*(1+(a.push||0))*(a.kind==='boss'?.15:1));a.grit=(a.grit||0)+1}
}
elements6(dt){
 this.smoulder(dt);if(this.duo)this.pairs(dt)
 for(const e of this.enemies)if(e.cold>0){if((e.coldAge=(e.coldAge||0)+dt)>2)e.cold=Math.max(0,e.cold-dt*.6);if(e.cold>=this.coldNeed(e)&&alive(e)&&!e.ice)this.freeze(e)}
 if(this.whirl)this.spin()
 for(const t of this.towers)if(t.sluice&&!(t.blocked>0)&&this.elapsed>=(t.beat||0)){
  const e=this.enemies.filter(a=>alive(a)&&a.kind!=='air'&&!a.steady&&distance(t,a)<=t.range).sort((a,b)=>b.p-a.p)[0];if(!e)continue
  t.beat=this.elapsed+t.sluice[0];const p=Math.min(e.route.length-1.01,e.p+.4);this.effects.push({kind:'surf',small:true,route:e.route,p,end:Math.max(0,p-t.sluice[1]-(t.level-2)),left:9,age:0,next:0,hit:[],from:t.x+COLS*t.y,d:0,...spotOn(e.route,p)})}
}

/* ---------- 6.2: hybrids of the new pairs ---------- */
// How fast an enemy moves right now, in tiles per second. Whoever stands still does not move.
runs(e){return e.stun>0||e.caught>0||e.kept||e.crush>0||e.lift>0||e.wall||e.anchor>0?0:e.speed*this.pace(e)*(e.drum>0?1.45:1)*(1-(e.mud||0))}
crowdOn(r,list=this.enemies.filter(alive)){let best=null,n=0;for(const a of list){let k=0;for(const b of list)if(distance(a,b)<=r)k++;if(k>n){n=k;best=a}}return best}
// The road tile for the swords: shared stretches first, then the closest.
gateOf(t){
 let best=null,top=-1e9
 for(const k of this.pathSet){const [x,y]=k.split(',').map(Number),d=Math.hypot(x-t.x,y-t.y);if(d>t.range)continue;const n=this.routes.filter(r=>r.some(p=>p[0]===x&&p[1]===y)).length,v=n*3-d;if(n&&v>top){top=v;best={x,y}}}
 return best
}
tie(t,e,n){
 const from=t.x+COLS*t.y;if(!alive(e)||this.effects.filter(q=>q.kind==='tether'&&q.from===from).length>=3)return
 const a=this.enemies.filter(a=>a!==e&&alive(a)&&reach(t,a)&&distance(a,e)<=3).sort((a,b)=>distance(b,e)-distance(a,e))[0];if(!a)return
 this.effects.push({kind:'tether',a:e.id,b:a.id,x:e.x,y:e.y,tx:a.x,ty:a.y,left:t.tether[1]+.4*(t.level-1),age:0,next:.25,from,d:n})
}
bounce(t,e,n,x,y){
 const used=new Set([t]),hit=new Set([e]);let at={x,y},k=n
 for(let i=t.ricochet[0]+t.level-1;i>0;i--){
  let post=null,far=3.2;for(const b of this.towers)if(!used.has(b)&&distance(b,at)<far){far=distance(b,at);post=b}
  if(!post)return;used.add(post)
  const list=this.enemies.filter(a=>alive(a)&&reach(t,a)&&distance(a,post)<=2.8).sort((a,b)=>hit.has(a)-hit.has(b)||distance(a,post)-distance(b,post));if(!list.length)continue
  const a=list[0];hit.add(a);k+=n*t.ricochet[1]
  this.shots.push({x:at.x,y:at.y,tx:post.x,ty:post.y,age:0,color:t.color,kind:t.kind,hop:true},{x:post.x,y:post.y,tx:a.x,ty:a.y,age:0,color:t.color,kind:t.kind,hop:true});at={x:a.x,y:a.y};this.strike(t,a,k,false)
 }
}
melt(t,e,d){
 if(!e)return
 const share=t.thaw[1]+.15*(t.level-1),{x,y}=e;let any=false
 for(const a of this.enemies)if(alive(a)&&reach(t,a)&&Math.hypot(a.x-x,a.y-y)<=t.thaw[2]&&a.slow>0){const s=Math.min(6,a.slow);this.strike({...t,thaw:null,slow:0},a,d*share*s,false);a.slow=0;any=true}
 if(any)this.casts.push({steam:true,el:'Frost',x,y,r:t.thaw[2],age:0})
}
gamble(t,e,d){
 const l=t.level-1;t.hot=(t.hot||0)+1;if(this.die()>=t.hot*(t.fortune[0]+.01*l))return false
 t.hot=0;this.gold+=8+4*l;const {x,y}=e;for(const a of this.enemies)if(alive(a)&&Math.hypot(a.x-x,a.y-y)<=1.8)this.strike(t,a,d*t.fortune[1],false)
 this.casts.push({fx6:'jackpot',el:'Jade',x,y,r:1.8,age:0});return true
}
perch(t,targets,d,range){
 const list=this.enemies.filter(a=>alive(a)&&reach(t,a)&&this.sees(t,a)&&!targets.includes(a)&&distance(t,a)<=range+1).sort((a,b)=>b.p-a.p),spare=targets.find(alive)
 for(let i=0;i<t.gargs;i++){const a=list[i]||spare;if(!a||!alive(a))continue;const w=i*2.1;this.shots.push({x:t.x+Math.cos(w)*.4,y:t.y+Math.sin(w)*.4,tx:a.x,ty:a.y,age:0,color:t.color,kind:t.kind,hop:true});this.strike(t,a,d*t.gargoyles[1],false)}
}
vent(t){
 t.oath=0;t.beat=this.elapsed+3
 for(const b of this.towers)if(b!==t&&b.damage&&!(b.blocked>0)&&(b.mode==='shot'||b.mode==='pulse')&&distance(b,t)<=2.2)b.cd=0
 this.source=t;const d=this.power(t);for(const a of this.enemies)if(alive(a)&&reach(t,a)&&distance(t,a)<=this.rangeOf(t))this.strike(t,a,d,false)
 this.source=null;this.casts.push({steam:true,el:'Water',x:t.x,y:t.y,r:2.2,age:0})
}
sweep(t,dt){
 const turn=2*Math.PI,had=t.turn||0,step=Math.min(turn,turn*dt/this.rateOf(t)),d=this.power(t);t.turn=(had+step)%turn;t.n=(t.n||0)+(had+step>=turn?1:0);this.source=t
 for(const e of this.enemies)if(alive(e)){const a=((Math.atan2(e.y-t.y,e.x-t.x)-had)%turn+turn)%turn;if(a<step){this.strike(t,e,d);this.casts.push({fx6:'swept',el:'Light',x:e.x,y:e.y,r:.4,age:0})}}
 this.source=null
}
// Poison that a chapel drinks. One life per wave, however many chapels stand.
sip(t,n){
 if(this.leeched||!(n>0))return
 t.loaded=(t.loaded||0)+n;if(t.loaded<soldier(this,this.wave)*t.leech[0]*(1-.2*(t.level-1)))return
 this.leeched=true;t.loaded=0;if(this.lives<25&&this.challenge!=='one')this.lives++;else this.gold+=t.leech[1]
 this.casts.push({fx6:'leech',el:'Light',x:t.x,y:t.y,r:1,age:0})
}
flare62(e){
 const t=this.towerAt(e.torchBy),n=e.fuel;e.torch=e.fuel=0;if(!t||!n)return
 const had=this.source;this.source=t;for(const a of this.enemies)if(a.hp>0&&!a.escaped&&distance(a,e)<=t.torch[2])this.strike(t,a,e.heat62*(t.torch[1]+.03*(t.level-1))*n,false)
 this.source=had;this.casts.push({burst:true,el:'Fire',x:e.x,y:e.y,r:t.torch[2],age:0})
}
// Deaths that these hybrids wait for.
mourn(e){
 if(e.torch>0)this.flare62(e)
 if(e.tox>0){const t=this.towers.filter(t=>t.swamp&&!(t.blocked>0)&&distance(t,e)<=this.rangeOf(t)).sort((a,b)=>b.level-a.level)[0]
  if(t){const had=this.source;this.source=t;for(const a of this.enemies)if(a!==e&&alive(a)&&distance(a,e)<=t.swamp[0])this.hurt(a,Math.min(e.max*.5,e.tox)*(t.swamp[1]+.2*(t.level-1)));this.source=had;this.casts.push({fx6:'swamp',el:'Fire',x:e.x,y:e.y,r:t.swamp[0],age:0})}}
 if(e.minion)return
 if(e.kind!=='boss'&&e.max>(this.hero?.max||0))this.hero={kind:e.ground||e.kind,champ:!!e.champion,max:e.max}
 for(const t of this.towers)if(t.ship)t.loaded=(t.loaded||0)+1;else if(t.gourd&&e.tox>0&&!(t.blocked>0)&&distance(t,e)<=this.rangeOf(t))t.potion=(t.potion||0)+Math.min(e.max*.6,e.tox)
 for(const t of this.towers){
  if(t.blocked>0||!(t.lotus||t.gargoyles||t.ravens)||distance(t,e)>this.rangeOf(t))continue
  const l=t.level-1
  if(t.lotus&&(e.slow>0||e.stun>0)&&(t.buds||0)<t.lotus[1]+2*l&&(t.rime=(t.rime||0)+1)>=t.lotus[0]){t.rime=0;t.buds=(t.buds||0)+1}
  if(t.gargoyles&&(t.gargs||0)<t.gargoyles[2]+l&&(t.gargn=(t.gargn||0)+1)>=t.gargoyles[0]){t.gargn=0;t.gargs=(t.gargs||0)+1;this.casts.push({burst:true,el:'Shadow',x:t.x,y:t.y,r:.8,age:0})}
  if(t.ravens&&(t.loaded||0)<t.ravens[1]+3*l-t.ravens[0])t.loaded=(t.loaded||0)+1
 }
}
pairs(dt){
 for(const t of this.towers)t.milled=t.reached=0
 for(const e of this.enemies){
  if(e.bubble>0&&alive(e)){e.bubble-=dt;if(e.steady||e.grim)e.bubble=0;else{e.caught=Math.max(e.caught||0,.12);e.p=Math.max(0,e.p-.6*dt);if(e.bubble<=0)this.pop(e)}}
  if(e.seal&&e.seal.until<this.elapsed)e.seal=null
  if(e.shade>0)e.shade-=dt
  if(this.feather||e.light)e.light=this.feather&&e.tox>0?Math.min(Math.max(...this.towers.map(t=>t.light?t.light+.5*(t.level-1):0)),e.tox/e.max*5):0
  if(e.torch>0&&alive(e)&&(e.torch-=dt)<=0)this.flare62(e)
 }
 for(const t of this.towers){
  if(t.blocked>0)continue
  const l=t.level-1,range=this.rangeOf(t);this.pairs64(t,l,range)
  if(t.swords&&t.gate){const key=keyOf(t);for(const e of this.enemies)if(alive(e)&&distance(e,t.gate)<.5&&!(e.cuts?.[key]>this.elapsed)){(e.cuts??={})[key]=this.elapsed+4;const n=Math.min(12,t.swords+l+(t.loaded||0));this.source=t;this.strike(t,e,this.power(t)*.55*n,false);this.source=null;if(e.hp<=0)t.loaded=(t.loaded||0)+1;this.casts.push({fx6:'swords',el:'Arcane',x:e.x,y:e.y,r:.5,age:0})}}
  if(t.cairn){
   for(const e of this.enemies)if(alive(e)&&distance(t,e)<=range&&!this.runs(e))t.loaded=(t.loaded||0)+dt
   if(t.loaded>=t.cairn[0]-l){const e=this.crowdOn(t.cairn[2]);if(e){t.loaded-=t.cairn[0]-l;this.effects.push({kind:'boulder62',x:e.x,y:e.y,left:.45,age:0,from:t.x+COLS*t.y,d:this.power(t)})}}
  }
  if(t.lotus&&t.buds>0&&this.elapsed>=(t.beat2||0)){
   const e=this.enemies.filter(a=>alive(a)&&a.route.length-1-a.p<4&&!(a.stun>0)).sort((a,b)=>b.p-a.p)[0]
   if(e){t.buds--;t.beat2=this.elapsed+1.5;this.source=t;const d=this.power(t),{x,y}=e;for(const a of this.enemies)if(alive(a)&&Math.hypot(a.x-x,a.y-y)<=1.8){this.strike(t,a,d*2,false);stun(a,2);if(a.stun>0)a.ice=true}this.source=null;this.casts.push({fx6:'lotus',el:'Frost',x,y,r:1.8,age:0})}
  }
  if((t.sparks||t.ravens||t.mirrorfire)&&this.elapsed>=(t.beat2||0)){
   this.source=t
   if(t.sparks){t.beat2=this.elapsed+.5
    const list=this.enemies.filter(alive);for(const e of list)if(poisoned(e)&&distance(t,e)<=range){const n=e.tox*(1-Math.exp(-.5/2.2))*t.sparks;for(const a of list.filter(a=>a!==e&&a.hp>0&&distance(a,e)<=1.6).sort((a,b)=>distance(a,e)-distance(b,e)).slice(0,l>1?2:1)){this.hurt(a,n);if(this.shots.length<60)this.shots.push({x:e.x,y:e.y,tx:a.x,ty:a.y,age:0,color:'#b8ff60',kind:'chain',hop:true})}}}
   if(t.ravens){t.beat2=this.elapsed+1
    const e=this.enemies.filter(alive).sort((a,b)=>a.route.length-a.p-(b.route.length-b.p))[0];if(e){const n=t.ravens[0]+(t.loaded||0);t.flock={x:e.x,y:e.y};this.strike(t,e,this.power(t)*t.ravens[2]*n,false);this.casts.push({fx6:'ravens',el:'Shadow',x:e.x,y:e.y,tx:t.x,ty:t.y,r:.7,n,age:0})}}
   if(t.mirrorfire){t.beat2=this.elapsed+.5
    const hot=this.fires.filter(f=>f.dps>0&&!f.mirror&&Math.hypot(f.x-t.x,f.y-t.y)<=range).map(f=>f.dps).sort((a,b)=>b-a)[0],e=hot&&this.crowdOn(1)
    if(e)this.fires.push({x:e.x,y:e.y,time:.8,dps:hot*(t.mirrorfire+.15*l),from:1e4+keyOf(t),mirror:keyOf(t)})}
   this.source=null
  }
 }
}

/* ---------- 6.4: the last 17 pairs ---------- */
// The spot straight across the closest stretch of road.
across(t){
 let best=null,far=2.3;for(const k of this.pathSet){const [x,y]=k.split(',').map(Number),d=Math.hypot(x-t.x,y-t.y);if(d<far){far=d;best={x:2*x-t.x,y:2*y-t.y}}}
 return best
}
kiteSpots(b){return this.towers.filter(t=>t!==b&&t.damage&&(t.mode==='shot'||t.mode==='pulse')&&distance(b,t)<=3).sort((x,y)=>y.damage/y.rate-x.damage/x.rate||x.x-y.x||x.y-y.y).slice(0,b.kites[0]+b.level-1)}
floorsOf(t){return Math.min(t.storeys[1]+t.level-1,1+Math.floor(this.age(t)/t.storeys[0]))}
// After every attack of a tower that has a phantom or a kite.
echo64(t){
 const g=t.boost?.ghost,k=t.boost?.kite,had=this.source
 if(g){const c=this.towerAt(g.by);if(c&&!(c.blocked>0)){const r=this.rangeOf(t),e=this.enemies.filter(a=>alive(a)&&reach(t,a)&&this.sees(t,a)&&distance(g,a)<=r).sort((a,b)=>b.p-a.p)[0]
  if(e){this.source=c;this.shots.push({x:g.x,y:g.y,tx:e.x,ty:e.y,age:0,color:c.color,kind:'shadow',hop:true});this.strike({element:'Steel',type:c.type,hits:t.hits,level:c.level,n:0,x:g.x,y:g.y},e,this.power(t)*(c.phantom+.07*(c.level-1)),false)}}}
 if(k&&t.n%5===0){const c=this.towerAt(k),e=c&&!(c.blocked>0)&&this.enemies.filter(a=>alive(a)&&reach(t,a)).sort((a,b)=>a.route.length-a.p-(b.route.length-b.p))[0]
  if(e){this.source=c;this.shots.push({x:t.x,y:t.y,tx:e.x,ty:e.y,age:0,color:c.color,kind:t.kind,hop:true});this.strike(t,e,this.power(t)*(c.kites[1]+.2*(c.level-1)),false);this.casts.push({fx6:'kitehit',el:'Jade',x:e.x,y:e.y,tx:t.x,ty:t.y,r:.5,age:0})}}
 this.source=had
}
tear(t,e,d){
 const {x,y}=e;if(!((e.plates||0)>=5))e.plates=(e.plates||0)+1
 for(const a of this.enemies.filter(a=>a!==e&&alive(a)&&reach(t,a)&&Math.hypot(a.x-x,a.y-y)<=t.lode[1]).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,1+t.level)){
  this.casts.push({fx6:'plate',el:'Storm',x:a.x,y:a.y,tx:x,ty:y,r:.4,age:0});this.strike(t,a,d*t.lode[0],false)}
}
unseal(e){
 const q=e.seal,t=this.towerAt(q.by);e.seal=null;e.sealRest=this.elapsed+2;if(!t)return
 const had=this.source;this.source=t;for(const a of this.enemies)if(alive(a)&&distance(a,e)<=t.seal[2])this.strike(t,a,q.d*(t.seal[1]+t.level-1),false)
 this.source=had;this.casts.push({fx6:'unseal',el:'Arcane',x:e.x,y:e.y,r:t.seal[2],age:0})
}
pop(e){
 const t=this.towerAt(e.bubbleBy);e.bubble=0;if(!t)return
 const had=this.source,d=this.power(t)*t.bubble[2];this.source=t;for(const a of this.enemies)if(alive(a)&&distance(a,e)<=1.2)this.strike(t,a,d,false)
 this.source=had;this.casts.push({fx6:'pop',el:'Water',x:e.x,y:e.y,r:1.2,age:0})
}
pairs64(t,l,range){
 const key=keyOf(t),near=()=>this.towers.filter(b=>b!==t&&b.damage&&distance(b,t)<=2.2)
 if(t.mill){let n=0;for(const e of this.enemies)if(alive(e)&&e.kind!=='air'&&distance(t,e)<=range)n++;t.loaded=n;const v=Math.min(t.mill[1],n*(t.mill[0]+.01*l));for(const b of near())b.milled=Math.max(b.milled,v)}
 if(t.tides){const flood=Math.floor(this.elapsed/t.tides[2])%2;if((t.oath||0)!==flood){t.oath=flood;for(const e of this.enemies)if(alive(e)&&distance(t,e)<=range)this.soak(e,4);this.casts.push({fx6:'tide',el:'Water',x:t.x,y:t.y,r:2.2,age:0})}
  for(const b of near())if(flood)b.reached=Math.max(b.reached,t.tides[1]+.05*l);else b.milled=Math.max(b.milled,t.tides[0]+.05*l)}
 if(t.slab&&t.gate&&t.loaded>0)for(const e of this.enemies)if(alive(e)&&distance(e,t.gate)<.5&&!(e.cuts?.[key]>this.elapsed)){(e.cuts??={})[key]=this.elapsed+4;this.source=t;this.strike(t,e,t.loaded*(t.slab[0]+.1*l),false);this.source=null;this.casts.push({fx6:'memory',el:'Arcane',x:t.gate.x,y:t.gate.y,r:.6,age:0})}
 if(t.dam&&!t.risen&&this.enemies.some(a=>alive(a)&&a.kind!=='air'&&a.route.length-1-a.p<5)){t.risen=true;const hit=[],d=this.power(t)*(t.dam+l);for(const route of this.routes){const p=route.length-1.05;this.effects.push({kind:'deluge',route,p,left:30,age:0,hit,d,from:key-1,...spotOn(route,p)})}}
 if(t.gourd)t.brim=soldier(this,this.wave)*t.gourd[0]*(1-.15*l);if(t.gourd&&(t.potion||0)>=t.brim){const e=this.enemies.filter(a=>alive(a)&&distance(t,a)<=range).sort((a,b)=>b.hp-a.hp)[0];if(e){this.source=t;this.hurt(e,t.potion*t.gourd[1]);this.source=null;t.potion=0;this.casts.push({fx6:'elixir',el:'Venom',x:e.x,y:e.y,tx:t.x,ty:t.y,r:.8,age:0})}}
 if((t.zaps||t.brook)&&this.elapsed>=(t.beat2||0)){
  t.beat2=this.elapsed+.5;this.source=t;const list=this.enemies.filter(alive)
  if(t.zaps){const d=this.power(t)*t.zaps[1];for(const e of list)if(e.kind==='air'&&distance(t,e)<=range+.5)for(const a of list.filter(a=>a.kind!=='air'&&a.hp>0&&distance(a,e)<=1.4).sort((a,b)=>distance(a,e)-distance(b,e)).slice(0,2)){this.strike(t,a,d,false);if(this.casts.length<50)this.casts.push({fx6:'zap',el:'Storm',x:a.x,y:a.y,tx:e.x,ty:e.y,r:.4,age:0})}}
  if(t.brook&&t.gate){let top=0;for(const e of list)if(e.tox>top&&distance(t,e)<=range)top=e.tox
   for(const e of list){if(e.kind==='air')continue;const i=e.route.findIndex(p=>p[0]===t.gate.x&&p[1]===t.gate.y);if(i<0||e.p<i-.5||e.p>i+t.brook[0]+3*l)continue
    this.soak(e,1);const want=Math.min(e.max*.35,top*(t.brook[1]+.1*l));if(!e.mech&&(e.tox||0)<want){e.tox=Math.min(want,(e.tox||0)+want*.25);e.toxBy=key}}}
  this.source=null}
}
/* ---------- walls and soldiers on the road ---------- */
crewOf(t){return t.squad?t.squad+t.level-1+(t.captain9?1:0):t.wall9?2:1}
// The best free road tile in range: shared stretches first, then the closest.
post(t){
 const range=this.rangeOf(t);let best=null,top=-1e9
 for(const k of this.pathSet){
  const [x,y]=k.split(',').map(Number),d=Math.hypot(x-t.x,y-t.y);if(d>range||this.blocks.some(b=>b.x===x&&b.y===y))continue
  let n=0,edge=false;for(const r of this.routes){const i=r.findIndex(p=>p[0]===x&&p[1]===y);if(i<0)continue;n++;if(i<2||i>r.length-3)edge=true}
  if(edge||!n)continue
  const v=n*(t.squad?.5:2)-d;if(v>top){top=v;best={x,y}}
 }
 if(!best)return false
 const max=t.stand*toughness[t.level-1],captain=t.captain9&&!this.blocks.some(b=>b.from===t.x+COLS*t.y&&b.captain)?t.captain9:0
 this.blocks.push({from:t.x+COLS*t.y,x:best.x,y:best.y,guard:!!t.squad,...(captain?{captain}:{}),crowd:captain?4:t.crowd||2,hp:max,max,cd:0,age:0,held:0});return true
}
deploy(t){if(!t?.stand)return;const own=t.x+COLS*t.y;this.blocks=this.blocks.filter(b=>b.from!==own);for(let i=this.crewOf(t);i>0;i--)this.post(t)}
// What stands in the way of an enemy right now.
barrier(e){
 if(e.ship)return null
 const i=Math.floor(e.p),f=e.p-i,n=e.route[i+1];if(!n||f<.42)return null
 return this.blocks.find(b=>b.hp>0&&b.x===n[0]&&b.y===n[1]&&(!b.guard||!e.steady&&b.held<(b.crowd||2)))||this.statues?.find(a=>a!==e&&a.p>e.p&&distance(a,e)<.62)||null
}
holdLine(dt){
 for(const b of this.blocks){
  b.held=0;b.age+=dt;if(!b.guard||b.golem9)continue
  const t=this.towers.find(t=>t.x+COLS*t.y===b.from);if(!t)continue
  if((b.cd-=dt)>0)continue
  let e=null,d=1.15;for(const a of this.enemies)if(alive(a)&&reach(t,a)&&distance(a,b)<d){d=distance(a,b);e=a}
  if(!e){b.look=null;continue}
  b.look=Math.atan2(e.x-b.x,e.y-b.y);b.hit=b.age;b.cd=this.rateOf(t);t.n++;this.source=t;this.footing=b;if(t.sweep){for(const a of this.enemies)if(alive(a)&&reach(t,a)&&distance(a,b)<1.15)this.strike(t,a,this.power(t)*(b.captain?2:1),a===e)}else this.strike(t,e,this.power(t)*(b.captain?2:1));this.source=null;this.footing=null
 }
}
clearRubble(){
 for(const b of this.blocks)if(b.hp<=0){
  const t=b.ice?null:this.towers.find(t=>t.x+COLS*t.y===b.from);if(t)t.cd=t.squad?Math.max(t.cd,t.muster):t.rate
  this.casts.push({burst:true,el:t?.nova?'Frost':b.guard?'Steel':b.crater?'Stone':b.ice?'Frost':'Stone',x:b.x,y:b.y,r:t?.nova?t.nova[0]:b.guard?.5:1.1,age:0})
  if(b.rock){const k=this.towers.find(t=>t.x+COLS*t.y===b.from);if(k)k.rampart=this.elapsed+9}
  if(!b.ice&&!b.guard&&t?.collapse6){for(const a of this.enemies)if(alive(a)&&a.kind!=='air'&&distance(a,b)<=1.5){stun(a,t.collapse6+.4*(t.level-2));this.salvo(t,a)}this.casts.push({fx6:'collapse',el:'Stone',x:b.x,y:b.y,r:1.5,age:0})}
  if(t?.nova&&b.guard){this.source=t;for(const a of this.enemies)if(alive(a)&&distance(a,b)<=t.nova[0]){this.strike(t,a,this.power(t)*t.nova[1],false);stun(a,1.5+.5*(t.level-1));if(a.stun>0)a.ice=true}this.source=null}
  if(!b.guard&&!b.ice&&this.trait('rubble'))for(const a of this.enemies)if(alive(a)&&distance(a,b)<=1.4)this.hurt(a,a.max*(a.kind==='boss'?.01:.12))
 }
 this.blocks=this.blocks.filter(b=>b.hp>0)
}
break(e){const boss=e.kind==='boss';this.hurt(e,e.max*this.trait('bones')*(boss?.1:1));if(this.trait('rubble'))for(const a of this.enemies)if(a!==e&&alive(a)&&distance(a,e)<=1.4)this.hurt(a,a.max*this.trait('bones')*(a.kind==='boss'?.05:.6))}
/* ---------- 6.8: triples ---------- */
// The attack of each triple, once per victim. n is the damage of the hit, x and y where it landed.
blow8(t,e,n,x,y,i,targets,range){
 const from=t.x+COLS*t.y,mine=k=>this.effects.filter(q=>q.kind===k&&q.from===from),ground=a=>alive(a)&&a.kind!=='air'
 const near=nearest(e.route,x,y,e.p),road=(a,lo,hi)=>a!==e&&a.route===e.route&&a.p>=near+lo&&a.p<=near+hi
 if(t.spikes){const r=t.spikes[0];for(const a of this.enemies)if(ground(a)&&road(a,-r,r)){this.strike(t,a,n*t.spikes[1],false);chill(a,2)}chill(e,2)
  for(let k=-r;k<=r;k++){const at=spotOn(e.route,near+k);this.casts.push({fx6:'spikes',el:'Frost',x:at.x,y:at.y,r:.5,age:0,n:Math.abs(k)})}}
 if(t.cross){const r=t.cross[0];for(const a of this.enemies)if(a!==e&&alive(a)&&reach(t,a)&&(Math.abs(a.x-x)<.45&&Math.abs(a.y-y)<=r||Math.abs(a.y-y)<.45&&Math.abs(a.x-x)<=r))this.strike(t,a,n*t.cross[1],false);this.casts.push({fx6:'cross',el:'Light',x,y,r,age:0})}
 if(t.nerves)this.enemies.filter(a=>a!==e&&alive(a)&&(poisoned(a)||a.mad>0)).sort((a,b)=>distance(a,{x,y})-distance(b,{x,y})).slice(0,t.nerves[0]).forEach(a=>{this.strike(t,a,n*t.nerves[1],false);this.casts.push({fx6:'nerve',el:'Venom',x,y,tx:a.x,ty:a.y,r:.4,age:0})})
 if(t.stars)this.effects.push({kind:'stars8',x,y,left:t.stars[0]*.14+.1,next:.1,n:t.stars[0],age:0,d:n,from})
 if(t.triangle&&i===targets.length-1&&targets.length>1){const at=targets.map(a=>({x:a.x,y:a.y})),lines=at.length>2?[[0,1],[1,2],[2,0]]:[[0,1]]
  for(const a of this.enemies)if(!targets.includes(a)&&alive(a)&&lines.some(([b,c])=>lineDistance(a,at[b],at[c])<.5))this.strike(t,a,n*t.triangle,false)
  for(const [b,c] of lines)this.casts.push({fx6:'truth',el:'Light',x:at[b].x,y:at[b].y,tx:at[c].x,ty:at[c].y,r:.4,age:0})}
 if(t.hellchain){const list=mine('chain8'),old=list.find(q=>q.id===e.id);if(old)old.left=t.hellchain[0];else if(e.hp>0){if(list.length>=t.hellchain[2])list[0].left=0;this.effects.push({kind:'chain8',id:e.id,x,y,left:t.hellchain[0],age:0,next:.5,d:n,from})}}
 if(t.delay8&&e.hp>0)(this.later??=[]).push({at:this.elapsed+t.delay8[0],id:e.id,d:n*t.delay8[1],by:from+1})
 if(t.gravestone&&e.kind!=='air'){const list=mine('grave8');if(list.length>5)list[0].left=0;this.effects.push({kind:'grave8',x,y,left:t.gravestone[0],age:0,hit:[e.id],d:n*t.gravestone[1],from})}
 if(t.skips)this.effects.push({kind:'skip8',route:e.route,p:near,n:t.skips[0],left:3,age:0,next:.22,d:n*t.skips[1],from,x,y})
 if(t.swell)this.effects.push({kind:'swell8',route:e.route,p:Math.min(e.route.length-1.01,near+.4),end:Math.max(0,near-t.swell[0]),left:4,age:0,hit:[e.id],d:n*t.swell[1],from,x,y})
 if(t.disc){const l=Math.hypot(x-t.x,y-t.y)||1;this.effects.push({kind:'disc8',x:t.x,y:t.y,u:(x-t.x)/l,v:(y-t.y)/l,go:0,far:range+.5,left:4,age:0,hit:[e.id],d:n*t.disc,from})}
 if(t.moonbeam){const list=mine('moon8'),old=list.find(q=>q.id===e.id);if(old)old.left=t.moonbeam[1];else{if(list.length>=t.moonbeam[0])list[0].left=0;this.effects.push({kind:'moon8',id:e.id,x,y,left:t.moonbeam[1],age:0,next:.5,d:n*t.moonbeam[2],from})}}
 if(t.brews){const k=t.n%3,list=this.enemies.filter(a=>alive(a)&&distance(a,{x,y})<=t.splash[0]);if(!k)this.fires.push({x,y,time:3,dps:n*t.brews[0]*.2,from});for(const a of list)if(k===1){this.soak(a,t.brews[1]);chill(a,t.brews[1])}else if(k===2)a.gilded=Math.max(a.gilded||0,t.brews[2]);this.casts.push({fx6:'brew',el:['Fire','Water','Jade'][k],x,y,r:t.splash[0],age:0,n:k})}
 if(t.halo)this.effects.push({kind:'halo8',x:t.x,y:t.y,r:.2,far:range,left:3,age:0,hit:[e.id],d:n*t.halo,from})
 if(t.sunray){const r=t.sunray[0];for(const a of this.enemies)if(alive(a)&&reach(t,a)&&road(a,-r,.4))this.strike(t,a,n*t.sunray[1],false);for(let k=0;k<=r;k++){const at=spotOn(e.route,Math.max(0,near-k));this.fires.push({x:at.x,y:at.y,time:1.6,dps:n*.12,from})}const end=spotOn(e.route,Math.max(0,near-r));this.casts.push({fx6:'sunray',el:'Fire',x:t.x,y:t.y,tx:x,ty:y,ux:end.x,uy:end.y,route:e.route===this.routes[0]?0:1,p:near,r,age:0})}
 if(t.weather&&e.hp>0){const k=this.skyNow(t);if(k===1)chill(e,3);else if(k===2&&!i)back(e,.3);else if(!k)this.fires.push({x,y,time:1.5,dps:n*.15,from})}
}
// What the attacks leave behind for a while.
travel8(q,t,dt){
 const foes=this.enemies.filter(a=>alive(a)&&reach(t,a)),prey=()=>this.enemies.find(a=>a.id===q.id&&alive(a))
 if(q.kind==='stars8'){while(q.n>0&&q.age>=q.next){q.next+=.14;q.n--;const e=foes.sort((a,b)=>b.hp-a.hp).find(alive);if(!e)break;const {x,y}=e;for(const a of foes)if(alive(a)&&Math.hypot(a.x-x,a.y-y)<=t.stars[2])this.strike(t,a,q.d*t.stars[1],false);this.casts.push({fx6:'star',el:'Arcane',x,y,r:t.stars[2],age:0})}}
 else if(q.kind==='chain8'){const e=prey();if(!e){q.left=0;return}Object.assign(q,{x:e.x,y:e.y});if(q.age>=q.next){q.next+=.5;for(const a of foes)if(alive(a)&&lineDistance(a,t,q)<.45)this.strike(t,a,q.d*t.hellchain[1],false)}}
 else if(q.kind==='grave8'){for(const a of foes)if(a.kind!=='air'&&!q.hit.includes(a.id)&&distance(a,q)<=t.gravestone[2]){q.hit.push(a.id);this.strike(t,a,q.d,false)}}
 else if(q.kind==='skip8'){q.p-=dt*6;Object.assign(q,spotOn(q.route,q.p));if(q.age>=q.next){q.next+=.22;q.n--;for(const a of foes)if(alive(a)&&distance(a,q)<=t.splash[0]*.75)this.strike(t,a,q.d,false);this.casts.push({fx6:'skip',el:'Fire',x:q.x,y:q.y,r:t.splash[0]*.75,age:0});if(q.n<=0||q.p<=0)q.left=0}}
 else if(q.kind==='swell8'){q.p-=dt*5;Object.assign(q,spotOn(q.route,q.p));for(const a of foes)if(!q.hit.includes(a.id)&&distance(a,q)<.65){q.hit.push(a.id);this.strike(t,a,q.d,false)}if(q.p<=q.end)q.left=0}
 else if(q.kind==='disc8'){const out=q.age*7;if(!q.back&&out>=q.far){q.back=true;q.hit=[]}q.go=q.back?2*q.far-out:out;q.x=t.x+q.u*q.go;q.y=t.y+q.v*q.go;for(const a of foes)if(!q.hit.includes(a.id)&&distance(a,q)<.6){q.hit.push(a.id);this.strike(t,a,q.d,false)}if(q.go<=0)q.left=0}
 else if(q.kind==='moon8'){let e=prey();if(!e){e=foes.sort((a,b)=>distance(a,q)-distance(b,q))[0];if(!e||distance(e,q)>3){q.left=0;return}q.id=e.id}Object.assign(q,{x:e.x,y:e.y});if(q.age>=q.next){q.next+=.5;this.strike(t,e,q.d,false)}}
 else if(q.kind==='halo8'){q.r+=dt*6;for(const a of foes)if(!q.hit.includes(a.id)&&distance(t,a)<=q.r){q.hit.push(a.id);this.strike(t,a,q.d,false)}if(q.r>=q.far)q.left=0}
 else if(q.kind==='plasma8'){q.p-=dt*(3+.05*q.size);Object.assign(q,spotOn(q.route,q.p));q.grow=Math.min(1.5,.55+.05*q.size)
  for(const a of this.enemies)if(alive(a)&&!q.hit.includes(a.id)&&distance(a,q)<q.grow){q.hit.push(a.id);q.size++;this.strike(t,a,q.d*(1+t.plasma[2]*q.size),false);this.casts.push({fx6:'plasmahit',el:'Storm',x:a.x,y:a.y,r:.6,age:0})}if(q.p<=0)q.left=0}
 else if(q.kind==='meteor8'){if(q.left<=0){this.landed8(t,q)}}
 else if(q.kind==='whisk8')this.carry8(q,t,dt)
}
skyNow(t){return Math.floor(this.clock/t.weather[0])%3}
// How far the Deathfrost Maw reaches beyond its first bite.
reachOf(t){return Math.min(t.maw[1],(t.eaten||0)*t.maw[0])}
gather(n){const t=this.towerAt(this.oracle);if(!t||t.blocked>0)return
 t.loaded=(t.loaded||0)+n;t.brim=soldier(this,this.wave)*t.surplus[0];if(t.loaded<t.brim)return
 const e=this.enemies.filter(alive).sort((a,b)=>b.hp-a.hp)[0];if(!e)return
 const d=t.loaded*(t.surplus[1]+.5*(t.level-1)),had=this.source;t.loaded=0;this.flushed=true;this.source=t;this.hurt(e,d);this.source=had;this.flushed=false
 this.casts.push({fx6:'surplus',el:'Storm',x:t.x,y:t.y,tx:e.x,ty:e.y,r:.8,age:0})}
stoke8(t){const h=this.towerAt(this.heart);if(!h||h.blocked>0||h!==t&&!['Fire','Storm','Arcane'].includes(t.element)||(h.loaded=(h.loaded||0)+1)<h.plasma[0]-5*(h.level-1))return
 const e=this.enemies.filter(alive).sort((a,b)=>b.p-a.p)[0];if(!e)return
 h.loaded=0;const p=e.route.length-1.1;this.effects.push({kind:'plasma8',route:e.route,p,size:0,grow:.55,left:60,age:0,hit:[],d:this.power(h)*h.plasma[1],from:keyOf(h)-1,...spotOn(e.route,p)});this.casts.push({fx6:'plasmahit',el:'Storm',x:h.x,y:h.y,r:1,age:0})}
// Lightning weapons from the Thunder Forge strike along with their tower.
forges(b,t){return t!==b&&t.damage&&['shot','pulse','cast'].includes(t.mode)&&distance(b,t)<=b.forge[0]}
forge8(t){const b=this.towers.filter(b=>this.forges(t,b)&&(b.bolts?.n||0)<t.forge[2]).sort((a,b)=>(a.bolts?.n||0)-(b.bolts?.n||0)||b.damage/b.rate-a.damage/a.rate)[0];if(!b)return
 b.bolts={n:(b.bolts?.n||0)+1,d:Math.max(b.bolts?.d||0,t.forge[1]+.1*(t.level-1))};this.casts.push({fx6:'forge',el:'Storm',x:b.x,y:b.y,tx:t.x,ty:t.y,r:.6,age:0})}
thunder(t){const range=this.rangeOf(t),list=this.enemies.filter(a=>alive(a)&&this.sees(t,a)&&distance(t,a)<=range).sort((a,b)=>b.hp-a.hp),d=this.power(t)*t.bolts.d
 for(const e of list.slice(0,t.bolts.n)){this.hurt(e,d*this.factor({type:'Magic',element:'Storm'},e));this.casts.push({fx6:'weapon',el:'Storm',x:t.x,y:t.y,tx:e.x,ty:e.y,r:.4,age:0})}}
// What a hit of any tower sets off.
bend(t,e,main){
 if(t.tarry&&!e.tarred&&e.kind!=='air'){e.tarred=keyOf(t)}
 if(e.tarred&&t.element==='Fire'&&!t.tarry)this.ignite(e)
 if(this.doomed&&main){const b=this.towerAt(this.doomed);if(b&&!b.risen&&!(b.blocked>0))b.loaded=(b.loaded||0)+1}
}
ignite(e,time){const t=this.towerAt(e.tarred)||this.towers.find(t=>t.tarry);if(!t||e.flaming>0||e.hp<=0||e.kind==='air')return;const s=time??t.tarry[1]+t.level-1;if(s<.5)return;e.tarred=keyOf(t);e.flaming=s;this.casts.push({fx6:'ignite',el:'Fire',x:e.x,y:e.y,r:.6,age:0})}
shell8(e){
 for(const t of this.towers)if(t.gates&&!(t.blocked>0)){const k=e.kind==='boss'?.25:1,l=t.level-1;this.source=t;this.hurt(e,e.max*(t.gates[0]+.04*l)*k);this.source=null;const n=e.hp*(t.gates[1]+.05*l)*k;infect(e,n/potency,keyOf(t));if(this.spawnCount%3===1)this.casts.push({fx6:'shelled',el:'Venom',x:e.x,y:e.y,tx:t.x,ty:t.y,r:.8,age:0})}
}
dead8(e){
 if(e.minion||e.kind==='boss')return
 for(const t of this.towers){
  if(t.blocked>0)continue
  if(t.maw&&e.kind!=='air'&&distance(t,e)<=this.rangeOf(t)){t.eaten=(t.eaten||0)+1;t.drawn=this.reachOf(t);t.feed=Math.min(1+.5*(t.level-1),t.eaten*t.maw[2]);this.casts.push({fx6:'eaten',el:'Shadow',x:e.x,y:e.y,tx:t.x,ty:t.y,r:.5,age:0})}
  if(t.souls8){(this.wisps??=[]).push({x:e.x,y:e.y});const most=t.souls8[0]+4*(t.level-1);if(this.wisps.length>most)this.wisps.shift()}
 }
}
// Pairs of souls that lightning connects.
wires(t){const w=this.wisps||[],r=[];for(let i=1;i<w.length;i++){let k=-1,d=t.souls8[1];for(let j=0;j<i;j++){const v=distance(w[i],w[j]);if(v<d&&v>.3){d=v;k=j}}if(k>=0)r.push([w[k],w[i]])}return r}
// Lifted by a whirl of fire and set down where the strongest tower waits.
carry8(q,t,dt){
 const list=q.crew.map(id=>this.enemies.find(a=>a.id===id&&alive(a))).filter(Boolean);if(!list.length){q.left=0;return}
 const l=Math.hypot(q.gx-q.x,q.gy-q.y),v=dt*6;if(l>v){q.x+=(q.gx-q.x)/l*v;q.y+=(q.gy-q.y)/l*v;for(const a of list)a.caught=Math.max(a.caught||0,.12);return}
 for(const a of list){const p=Math.min(a.p,nearest8(a.route,q.gx,q.gy,a.p));a.p=Math.max(0,p);a.caught=0;a.torn=(a.torn||0)+1;this.strike(t,a,q.d*2,false)}
 this.casts.push({fx6:'plasmahit',el:'Fire',x:q.gx,y:q.gy,r:1.2,age:0});q.left=0
}
whisk8(t){
 const range=this.rangeOf(t),l=t.level-1,able=a=>alive(a)&&a.kind!=='boss'&&!a.steady&&!a.grim&&!a.kept&&!(a.lift>0)&&!(a.caught>0)&&(a.ferried||0)<2&&a.p>2
 const list=this.enemies.filter(a=>able(a)&&distance(t,a)<=range),e=this.crowdOn(1.6,list);if(!e)return false
 // The strongest tower that has road behind the victims in reach.
 let goal=null;for(const b of this.towers.filter(b=>b!==t&&b.damage&&!b.global&&b.hits!=='a'&&['shot','pulse','cast'].includes(b.mode)&&!(b.blocked>0)).sort((a,b)=>this.power(b)/b.rate-this.power(a)/a.rate).slice(0,4)){
  const r=this.rangeOf(b);let top=null;for(let i=1;i<=e.p-1.5;i++){const [x,y]=e.route[i],d=Math.hypot(x-b.x,y-b.y);if(d<=r*.75&&!(b.near&&d<b.near)&&(!top||d<top.d))top={x,y,d}}
  if(top){goal=top;break}}
 if(!goal)return false
 const crew=list.filter(a=>a.route===e.route&&distance(a,e)<=1.6&&a.p>=e.p-1.4).sort((a,b)=>distance(a,e)-distance(b,e)).slice(0,t.whisk[1]+2*l)
 for(const a of crew){a.ferried=(a.ferried||0)+1;a.caught=.15}
 this.effects.push({kind:'whisk8',x:e.x,y:e.y,gx:goal.x,gy:goal.y,crew:crew.map(a=>a.id),left:6,age:0,d:this.power(t),from:keyOf(t)-1});return true
}
landed8(t,q){
 const e=this.enemies.filter(alive).sort((a,b)=>b.p-a.p)[0];if(e&&distance(e,q)<3){q.x=e.x;q.y=e.y}
 for(const a of this.enemies)if(alive(a)&&distance(a,q)<=q.r)this.strike(t,a,q.d,false)
 this.fires.push({x:q.x,y:q.y,time:4,dps:q.d*.04,from:q.from});this.casts.push({fx6:'impact',el:'Fire',x:q.x,y:q.y,r:q.r,age:0})
}
triples8(dt){
 const beat=this.elapsed>=(this.beat8||0);if(beat)this.beat8=this.elapsed+.5
 for(const e of this.enemies){
  if(e.kept){const t=this.towerAt(e.kept);if(!t?.keep8||t.blocked>0||e.steady||e.grim)e.kept=0;else e.age=Math.max(0,e.age-dt)}
  if(e.tarred&&alive(e)&&e.kind!=='air'){chill(e,.2);if(e.scorched&&!(e.flaming>0)&&!e.burnt8)this.ignite(e)}
  if(e.flaming>0&&alive(e)){e.flaming-=dt;const t=this.towerAt(e.tarred);if(!t){e.flaming=0;continue}e.scorched=true;this.source=t;this.hurt(e,this.power(t)*t.tarry[2]*dt*this.factor(t,e));this.source=null;if(e.flaming<=0){e.burnt8=1;e.tarred=0}
   else if(beat)for(const a of this.enemies)if(a!==e&&alive(a)&&a.kind!=='air'&&!(a.flaming>0)&&distance(a,e)<.75)this.ignite(a,e.flaming-.5)}
 }
 if(this.later?.length)for(const q of this.later)if(q.at<=this.elapsed){const t=this.towerAt(q.by),e=this.enemies.find(a=>a.id===q.id&&alive(a));q.at=0;if(t&&e){this.source=t;this.strike(t,e,q.d,false);this.source=null;this.casts.push({fx6:'again8',el:'Arcane',x:e.x,y:e.y,r:.5,age:0})}}
 if(this.later?.length)this.later=this.later.filter(q=>q.at)
 for(const t of this.towers){
  if(t.blocked>0)continue
  const l=t.level-1,due=()=>this.elapsed>=(t.beat||0)
  this.source=t
  if(t.weather){const k=this.skyNow(t);if(k===2&&t.oath!==2){this.casts.push({fx6:'storm8',el:'Wind',x:8,y:MID,r:9,age:0});for(const e of this.enemies)if(alive(e)&&!e.kept)back(e,t.weather[2]+.5*l)}t.oath=k
   if(beat&&k<2)for(const e of this.enemies)if(alive(e)){if(k)chill(e,1);else{e.scorched=true;this.hurt(e,this.power(t)*(t.weather[1]+.04*l)*.5*this.factor(t,e))}}}
  if(t.angel&&due()){const e=this.enemies.filter(a=>alive(a)&&a.kind!=='air'&&!a.ship&&!a.kept&&a.p>.5&&a.p<a.route.length-3).sort((a,b)=>(b.p-b.route.length)-(a.p-a.route.length))[0],c=e&&e.route[Math.ceil(e.p)+1]
   if(c&&!this.blocks.some(b=>b.x===c[0]&&b.y===c[1])){t.beat=this.elapsed+t.angel[0];const hp=t.angel[1]+3*l;this.blocks.push({from:keyOf(t)-1,ice:true,angel:true,look:Math.atan2(e.x-c[0],e.y-c[1]),x:c[0],y:c[1],guard:false,hp,max:hp,cd:0,age:0,held:0});for(const a of this.enemies)if(alive(a)&&Math.hypot(a.x-c[0],a.y-c[1])<=1.6)this.strike(t,a,this.power(t)*t.angel[2],false);this.casts.push({fx6:'angel',el:'Light',x:c[0],y:c[1],r:1.6,age:0})}}
  if(t.tarry&&due()){t.beat=this.elapsed+t.tarry[0];for(const e of this.enemies)if(alive(e)&&e.tarred&&distance(t,e)<=this.rangeOf(t))this.ignite(e)}
  if(t.keep8)this.keep(t)
  if(t.snow&&beat){const deep=this.deep(t);for(const e of this.enemies)if(alive(e)&&e.kind!=='air'){infect(e,this.power(t)*(t.snow[1]+.04*l)*deep*this.factor(t,e),keyOf(t));if(!e.steady&&!e.grim)e.mud=Math.max(e.mud||0,t.snow[2]*deep*(e.kind==='boss'?.4:1))}}
  if(t.whisk&&due()&&this.whisk8(t))t.beat=this.elapsed+t.whisk[0]
  if(t.contact&&beat)this.spread8(t)
  if(t.doom&&!t.risen){const e=this.enemies.filter(alive).sort((a,b)=>b.p/b.route.length-a.p/a.route.length)[0];if(e&&!e.ship&&e.p/(e.route.length-1)>.6){t.risen=true;const k=Math.min(t.doom[2]+20*l,t.doom[0]+(t.loaded||0)*t.doom[1]),at=spotOn(e.route,e.p+this.runs(e)*.7);this.effects.push({kind:'meteor8',...at,left:.7,age:0,k,r:1.5+Math.min(1.7,k*.045),d:this.power(t)*k,from:keyOf(t)-1})}}
  if(t.souls8&&beat){const w=this.wires(t);if(w.length)for(const e of this.enemies)if(alive(e)&&w.some(([a,b])=>lineDistance(e,a,b)<.5))this.strike(t,e,this.power(t)*t.souls8[2],false)}
 }
 this.source=null
 // Whoever a whirl carries hangs in it, not on the road.
 for(const q of this.effects)if(q.kind==='whisk8')q.crew.forEach((id,i)=>{const a=this.enemies.find(a=>a.id===id);if(a){const w=q.age*5+i*2.1;a.x=q.x+Math.cos(w)*.35;a.y=q.y+Math.sin(w)*.35}})
}
// How deep the poisonous snow lies, 0 to 1.
deep(t){return Math.min(1,this.clock/t.snow[0])}
// The ice holds the toughest until nobody else is left. Then one at a time goes free.
keep(t){
 const key=keyOf(t),held=this.enemies.filter(a=>a.kept===key&&alive(a)),range=this.rangeOf(t),others=this.enemies.some(a=>!a.kept&&!a.minion&&alive(a))||this.spawnCount<this.total
 if(!others){const e=held.sort((a,b)=>a.hp-b.hp)[0];if(e){e.kept=0;e.freed8=true;this.casts.push({fx6:'freeze',el:'Frost',x:e.x,y:e.y,r:.8,age:0})}return}
 if(held.length>=t.keep8+t.level-1||this.spawnCount>=this.total&&!this.enemies.some(a=>!a.kept&&!a.freed8&&alive(a)))return
 const e=this.enemies.filter(a=>alive(a)&&!a.kept&&!a.freed8&&!a.minion&&a.kind!=='boss'&&a.kind!=='air'&&!a.steady&&!a.grim&&!(a.lift>0)&&distance(t,a)<=range*.9&&a.max>=soldier(this,this.wave)*1.2).sort((a,b)=>b.hp-a.hp)[0]
 if(e){e.kept=key;this.casts.push({fx6:'freeze',el:'Frost',x:e.x,y:e.y,r:.9,age:0})}
}
// Poison, slows and marks jump to whoever passes by. Each pair infects each other once every 3 s.
spread8(t){
 const r=t.contact[0],part=t.contact[1]+.15*(t.level-1),sick=this.enemies.filter(e=>alive(e)&&(poisoned(e)||e.slow>.3||e.mark>.3))
 for(const e of sick)for(const a of this.enemies){if(a===e||!alive(a)||distance(a,e)>r||e.met?.[a.id]>this.elapsed)continue
  let any=false;const n=(e.tox||0)*part*(a.mech?.5:1);if(n>(a.tox||0)&&n>a.max*.003){a.tox=n;a.toxBy=e.toxBy||keyOf(t);any=true}
  if(e.slow>(a.slow||0)+.5&&!a.steady){a.slow=Math.min(3,e.slow)*(a.kind==='boss'?.5:1);any=true}if(e.mark>(a.mark||0)+.5){a.mark=Math.min(3,e.mark);any=true}
  if(any){(e.met??={})[a.id]=this.elapsed+3;if((this.told=(this.told||0)+1)%3===0)this.casts.push({fx6:'catch',el:'Venom',x:e.x,y:e.y,tx:a.x,ty:a.y,r:.4,age:0})}}
}
/* ---------- things that travel: lava, boulders, clouds, black holes ---------- */
travel(dt){
 for(const q of this.effects){
  const t=this.towers.find(t=>t.x+COLS*t.y===q.from);if(!t&&!q.court){q.left=0;continue}
  q.left-=dt;q.age+=dt;this.source=t||this.guardian
  if(q.kind==='lava'){
   q.p-=dt*3.2;Object.assign(q,spotOn(q.route,q.p))
   while(q.p<=q.next&&q.next>=q.end){const {x,y}=spotOn(q.route,q.next);this.fires.push({x,y,time:t.lava[1],dps:q.d*t.lava[2],from:q.from,lava:true,wall:!!t.sticky});if(t.vein&&(q.fed||0)<t.vein&&this.heatAt(x,y)>=hotAt&&q.on!==Math.round(x)+','+Math.round(y)){q.on=Math.round(x)+','+Math.round(y);q.fed=(q.fed||0)+1;q.end=Math.max(0,q.end-1)}if(t.element==='Fire')this.warm(t,x,y,2);q.next-=.8}
   if(q.p<=q.end)q.left=0
  }else if(q.kind==='boulder'){
   q.p-=dt*3.6;Object.assign(q,spotOn(q.route,q.p))
   for(const a of this.enemies)if(alive(a)&&reach(t,a)&&!q.hit.includes(a.id)&&distance(a,q)<.6){q.hit.push(a.id);this.strike(t,a,q.d*(1+(t.mass||0)*(q.hit.length-1)));back(a,.7);this.casts.push({burst:true,el:'Stone',x:a.x,y:a.y,r:.5,age:0})}
   if(t.scree)while(q.p<=q.next){const at=spotOn(q.route,q.next);this.fires.push({x:at.x,y:at.y,time:t.scree,dps:0,wall:true,scree:true});this.casts.push({fx6:'rubble',el:'Stone',x:at.x,y:at.y,r:.5,age:0});q.next-=1}
   if(q.p<=q.end){q.left=0;this.casts.push({burst:true,el:'Stone',x:q.x,y:q.y,r:.9,age:0});if(t.slide9){const i=Math.round(q.p),c=q.route[i];if(i>1&&i<q.route.length-2&&!this.blocks.some(b=>b.x===c[0]&&b.y===c[1]))this.blocks.push({from:q.from,ice:true,boulder9:true,x:c[0],y:c[1],guard:false,hp:t.slide9,max:t.slide9,cd:0,age:0,held:0})}}
  }else if(q.kind==='cloud'){
   let e=null,d=99;if(q.second){e=this.enemies.filter(alive).sort((a,b)=>b.hp-a.hp)[0];if(e)d=distance(e,q)}else for(const a of this.enemies)if(alive(a)&&distance(a,q)<d){d=distance(a,q);e=a}
   if(e&&d>.15){const f=Math.min(1,dt*2.8/d);q.x+=(e.x-q.x)*f;q.y+=(e.y-q.y)*f}
   if(q.age>=q.next){q.next+=.5;for(const a of this.enemies.filter(a=>alive(a)&&distance(a,q)<=t.cloud[0]).sort((a,b)=>b.hp-a.hp).slice(0,t.cloud[2])){t.dice6=this.luck(t);this.strike(t,a,q.d*t.dice6);this.casts.push({bolt:true,el:'Storm',x:a.x,y:a.y,r:.5,age:0})}}
  if(t.stand9&&q.left<=0){const a=this.crowdOn(1.4)||q;this.effects.push({kind:'still9',x:a.x,y:a.y,size:1.4,left:t.stand9,age:0,next:.3,from:q.from,d:q.d})}
  }else if(q.kind==='hole'){
   if(q.route&&q.p>0){q.p=Math.max(0,q.p-dt*t.drift9/t.hole[1]);Object.assign(q,spotOn(q.route,q.p))}
   const beat=q.age>=q.next;if(beat)q.next+=.5
   for(const a of this.enemies)if(alive(a)&&distance(a,q)<=t.hole[0]){
    if(beat)this.strike(t,a,q.d)
    if(a.steady||a.lift>0)continue
    if(a.hole!==q.id){a.hole=q.id;a.grip=q.left*grit(a);a.grit=(a.grit||0)+1}
    if((a.grip-=dt)<=0)continue
    const v=nearest(a.route,q.x,q.y,a.p)-a.p,m=dt*(a.kind==='boss'?.25:2.6);a.p+=Math.max(-m,Math.min(m,v));if(a.kind!=='boss')a.caught=.12
   }
   if(t.horizon&&q.left<=0){for(const a of this.enemies)if(alive(a)&&distance(a,q)<=t.hole[0])a.deja2=Math.max(a.deja2||0,t.horizon)}
   if(t.collapse&&q.left<=0){for(const a of this.enemies)if(alive(a)&&distance(a,q)<=t.hole[0])this.strike(t,a,q.d*t.collapse);this.casts.push({burst:true,el:'Arcane',x:q.x,y:q.y,r:2,age:0})}
  }else if(q.kind==='twister'&&q.route){
   const n=t.eye9&&q.left<t.eye9?0:Math.min(q.p,dt*.9);q.p-=n;Object.assign(q,spotOn(q.route,q.p))
   for(const a of this.enemies)if(alive(a)&&distance(a,q)<=t.lift[0]*.8){
    if(a.lift>0&&a.dropBy===q.from){a.p=Math.max(0,a.p-n);continue}
    if(q.hit.includes(a.id)||q.left<.6||a.lift>0)continue
    q.hit.push(a.id);if(a.spun===t.n)continue
    this.strike(t,a,q.d);if(a.hp>0&&a.kind!=='boss'&&!a.steady&&!(a.flew>0))this.raiseUp(a,Math.min(q.left,3.2),q.d,q.from)}
  }else if(q.kind==='creep'){
   while(q.age>=q.next&&q.shells>0){const at=spotOn(q.route,q.p);q.next+=.32;q.shells--;q.p-=1;q.x=at.x;q.y=at.y
    for(const a of this.enemies)if(alive(a)&&reach(t,a)&&distance(a,at)<=t.creep[1])this.strike(t,a,q.d)
    this.casts.push({boom:true,el:'Steel',x:at.x,y:at.y,r:t.creep[1],age:0});if(q.p<0)q.shells=0}
   if(!q.shells)q.left=0
  }else if(q.kind==='orb'||q.kind==='roam'){
   if(q.still){this.source=null;continue}
   const size=(t.orb||t.roam)[0];q.p=Math.max(0,q.p-dt*(q.kind==='orb'?1.1:1.7));Object.assign(q,spotOn(q.route,q.p))
   if(q.age>=q.next){q.next+=.5;for(const a of this.enemies)if(alive(a)&&distance(a,q)<=size)this.strike(t,a,q.d);if(q.kind==='roam')this.fires.push({x:q.x,y:q.y,time:2.5,dps:q.d*.3,from:q.from})}
   if(q.p<=0)q.left=0
  }else if(q.kind==='march'){
   const foes=this.enemies.filter(a=>alive(a)&&a.kind!=='air'&&!a.grim&&distance(a,q)<1.05).slice(0,q.men)
   if(foes.length){for(const a of foes)if(a.kind!=='boss'&&!a.steady)a.caught=.1;q.hp-=dt*foes.reduce((n,a)=>n+(a.kind==='boss'?9:a.champion?2.5:1),0);q.busy=.2}
   else{q.p-=dt*1.25;Object.assign(q,spotOn(q.route,q.p));q.busy=0}
   if(q.age>=q.next){q.next+=.6;for(const a of foes)this.strike(t,a,q.d*.6*Math.min(1,.4+q.hp/q.max),false)}
   if(q.hp<=0||q.p<=1){q.left=0;this.casts.push({burst:true,el:'Steel',x:q.x,y:q.y,r:.9,age:0})}
  }else if(q.kind==='chasm'){
   for(const a of this.enemies)if(alive(a)&&a.kind!=='air'&&distance(a,q)<.5&&!q.hit.includes(a.id)&&q.age>.25){q.hit.push(a.id);if(a.kind==='boss'){this.strike(t,a,q.d*3,false);continue}if(q.room<=0)continue;q.room-=a.champion?2:1;this.casts.push({burst:true,el:'Stone',x:a.x,y:a.y,r:.5,age:0});this.hurt(a,a.hp*3)}
   if(q.room<=0&&q.left>.5)q.left=.5
  }else if(q.kind==='hurricane'){
   q.p-=dt*2.8;Object.assign(q,spotOn(q.route,Math.max(0,q.p)))
   for(const a of this.enemies)if(alive(a)){
    if(q.held.includes(a.id)){a.caught=.12;if(a.kind==='air'&&a.lift>0)a.lift=a.high=Math.max(a.lift,.3);a.p=Math.max(0,Math.min(a.p,nearest(a.route,q.x,q.y,a.p)));continue}
    if(distance(a,q)>1.15||q.hit.includes(a.id))continue
    q.hit.push(a.id);this.strike(t,a,q.d*1.5,false)
    if(a.hp<=0||a.kind==='boss'||a.steady||a.grim||q.held.length>=q.room)continue
    q.held.push(a.id);if(!(a.lift>0)&&!(a.flew>0)&&a.kind!=='air')this.raiseUp(a,1,q.d,t.x+COLS*t.y)
   }
   if(q.p<=.3)q.left=0
  }else if(q.kind==='glacier'){
   q.p-=dt*1.5;Object.assign(q,spotOn(q.route,q.p))
   for(const a of this.enemies)if(alive(a)&&a.kind!=='air'&&distance(a,q)<.8){
    if(!q.hit.includes(a.id)){q.hit.push(a.id);this.strike(t,a,q.d);chill(a,2);a.grip=q.left*grit(a);a.grit=(a.grit||0)+1}
    if(a.steady||a.kind==='boss'||a.grim||(a.grip-=dt)<=0)continue
    a.p=Math.max(0,a.p-dt*1.7);a.caught=.1
   }
   if(q.p<=q.end){q.left=0;this.casts.push({burst:true,el:'Frost',x:q.x,y:q.y,r:1.2,age:0})}
  }else if(q.kind==='portal'){
   for(const a of this.enemies)if(alive(a)&&a.kind!=='boss'&&!a.steady&&!a.sent&&!(a.lift>0)&&distance(a,q)<.55){a.sent=true;this.casts.push({leap:true,el:'Shadow',x:a.route[0][0],y:a.route[0][1],tx:a.x,ty:a.y,r:.6,age:0});this.hurt(a,a.hp*.5);a.p=0;a.drag=0}
  }else if(q.kind==='surf'){
   q.p-=dt*2.6;Object.assign(q,spotOn(q.route,q.p))
   for(const a of this.enemies)if(alive(a)&&a.kind!=='air'&&distance(a,q)<.7){
    if(!q.hit.includes(a.id)){q.hit.push(a.id);this.strike(t,a,q.d*(1+(t.tide9||0)*(q.hit.length-1)));a.grip=(t.tide9?4:2.4)*grit(a);a.grit=(a.grit||0)+1;if(a.kind==='boss')chill(a,3)}
    if(a.steady||a.kind==='boss'||a.grim||(a.grip-=dt)<=0)continue
    a.p=Math.max(0,a.p-dt*2.7);a.caught=.1
   }
   if(q.p<=q.end){q.left=0;this.casts.push({burst:true,el:'Water',x:q.x,y:q.y,r:q.small?.6:1,age:0});if(q.ferry&&this.whirl&&distance(q,this.whirl)<.9)this.spin(true)}
  }else if(q.kind==='dragon'){
   if(t?.hover&&q.stay===undefined){let n=1;q.stay=0;for(const a of this.enemies)if(alive(a)&&a.route===q.route){const k=this.enemies.reduce((k,b)=>k+(alive(b)&&distance(a,b)<=1.1?1:0),0);if(k>n){n=k;q.over=a.id;q.stay=t.hover}}}
   const under=q.stay>0&&this.enemies.find(a=>a.id===q.over&&alive(a)),hang=under&&distance(under,q)<.6
   if(hang){q.stay-=dt;if(q.age>=(q.gnaw||0)){q.gnaw=q.age+.5;q.hit=[]}}else q.p-=dt*4.2
   Object.assign(q,spotOn(q.route,q.p))
   if(q.fire&&q.age>=q.next){q.next+=.18;this.fires.push({x:q.x,y:q.y,time:3,dps:q.d*.25,...(t?{from:q.from}:{})})}
   for(const a of this.enemies)if(alive(a)&&!q.hit.includes(a.id)&&distance(a,q)<.95){q.hit.push(a.id);if(t)for(let i=0;i<q.bites;i++)this.strike(t,a,q.d*(i?.6:1),false);else this.hurt(a,q.d);if(q.hoard)a.gilded=Math.max(a.gilded||0,q.hoard);this.casts.push({burst:true,el:'Jade',x:a.x,y:a.y,r:.4,age:0})}
   if(q.p<=0)q.left=0
  }else if(q.kind==='firebird'){
   const f=Math.min(1,q.age/.5);q.x=q.sx+(t.x-q.sx)*f;q.y=q.sy+(t.y-q.sy)*f
   for(const a of this.enemies)if(alive(a)&&reach(t,a)&&!q.hit.includes(a.id)&&distance(a,q)<.55){q.hit.push(a.id);this.strike(t,a,q.d,false)}
   if(f>=1)q.left=0
  }else if(q.kind==='flyby'){
   q.p-=dt*4.5;Object.assign(q,spotOn(q.route,Math.max(0,q.p)));this.warm(t,q.x,q.y,1.5)
   for(const a of this.enemies)if(alive(a)&&reach(t,a)&&!q.hit.includes(a.id)&&distance(a,q)<.8){q.hit.push(a.id);this.strike(t,a,q.d,false)}
   if(q.p<=q.end)q.left=0
  }else if(q.kind==='floe'){
   q.p-=dt*3;Object.assign(q,spotOn(q.route,Math.max(0,q.p)))
   for(const a of this.enemies)if(alive(a)&&reach(t,a)&&!q.hit.includes(a.id)&&distance(a,q)<.6){q.hit.push(a.id);this.strike(t,a,q.d,false);this.frost(a,1.5)}
   if(q.p<=q.end){q.left=0;this.casts.push({burst:true,el:'Frost',x:q.x,y:q.y,r:.6,age:0})}
  }else if(q.kind==='downpour'){
   if(t.ebb6&&q.left<=0){for(const a of this.enemies)if(alive(a)&&a.wet>0&&a.kind!=='air')back(a,t.ebb6);this.casts.push({flood:true,mild:true,el:'Water',x:8,y:MID,r:12,age:0})}
   if(q.age>=q.next){q.next+=.5;const c=t.burst9?this.crowdOn(1.6):null,at=c&&{x:c.x,y:c.y};if(at){q.cx=at.x;q.cy=at.y}for(const a of this.enemies)if(alive(a))this.strike(t,a,q.d*(at&&distance(a,at)<=1.6?t.burst9:1),false)}
  }else if(q.kind==='typhoon'){
   let e=null,n=0;for(const a of this.enemies)if(alive(a)){const k=this.enemies.reduce((k,b)=>k+(distance(a,b)<=q.size?1:0),0)-distance(a,q)*.3;if(k>n||!e){n=k;e=a}}
   if(e){const m=distance(e,q);if(m>.1){const f=Math.min(1,dt*1.8/m);q.x+=(e.x-q.x)*f;q.y+=(e.y-q.y)*f}}
   if(q.age>=q.next){q.next+=.5;for(const a of this.enemies)if(alive(a)&&distance(a,q)<=q.size)this.strike(t,a,q.d*(t.typhoon[1]+.4*(t.level-1))*.5,false)}
  }else if(q.kind==='front'){
   q.x+=q.dir*dt*3.4;for(const a of this.enemies)if(alive(a)&&!q.hit.includes(a.id)&&Math.abs(a.x-q.x)<.35){q.hit.push(a.id);this.strike(t,a,q.d*2,false);chill(a,2);back(a,t.gust+.5*(t.level-1))}
   if(q.x<-1||q.x>COLS)q.left=0
  }else if(q.kind==='colossus'){
   q.p-=dt*1.6;Object.assign(q,spotOn(q.route,q.p))
   if(q.age>=q.next){q.next+=.45;for(const a of this.enemies)if(alive(a)&&a.kind!=='air'&&distance(a,q)<1.05){this.strike(t,a,q.d*1.5);stun(a,.4)}this.casts.push({boom:true,el:'Stone',x:q.x,y:q.y,r:1,age:0})}
   if(q.p<=0)q.left=0
  }else if(q.kind==='tether'){
   const a=this.enemies.find(e=>e.id===q.a&&alive(e)),b=this.enemies.find(e=>e.id===q.b&&alive(e));if(!a||!b||distance(a,b)>5){q.left=0;this.source=null;continue}
   Object.assign(q,{x:a.x,y:a.y,tx:b.x,ty:b.y});if(q.age>=q.next){q.next+=.5;for(const e of this.enemies)if(alive(e)&&reach(t,e)&&lineDistance(e,a,b)<.5)this.strike(t,e,q.d*t.tether[0]*.5,false)}
  }else if(q.kind==='fence'){
   for(const a of this.enemies)if(alive(a)&&!q.hit.includes(a.id)&&distance(a,q)<.5){q.hit.push(a.id);this.strike(t,a,q.d*t.fence[1],false);stun(a,1);this.casts.push({bolt:true,el:'Storm',x:a.x,y:a.y,r:.5,age:0})}
  }else if(q.kind==='sand'){
   if(q.age>=q.next){q.next+=.5;for(const a of this.enemies)if(alive(a)&&distance(a,q)<=t.sand[0])this.strike(t,a,q.d*sandGrit*Math.max(.5,this.runs(a)),false)}
  }else if(q.kind==='aurora'){
   q.p+=q.dir*dt*1.7;if(q.p<=.2||q.p>=q.route.length-1.05){if(q.dir<0)q.dir=1;else{q.lane=(q.lane+1)%this.routes.length;q.route=this.routes[q.lane];q.dir=-1;q.p=q.route.length-1.1}}
   Object.assign(q,spotOn(q.route,q.p));if(q.age>=q.next){q.next+=.5;for(const a of this.enemies)if(alive(a)&&distance(a,q)<=t.aurora+.2*(t.level-1)){a.revealed=true;a.mark=Math.max(a.mark||0,1.2);chill(a,1);this.strike(t,a,q.d*.3,false)}}
  }else if(q.kind==='deluge'){
   q.p-=dt*6;Object.assign(q,spotOn(q.route,Math.max(0,q.p)))
   for(const a of this.enemies)if(alive(a)&&a.kind!=='air'&&!q.hit.includes(a.id)&&distance(a,q)<.8){q.hit.push(a.id);this.strike(t,a,q.d,false);this.soak(a,5);if(a.kind!=='boss')back(a,2)}
   if(q.p<=0)q.left=0
  }else if(q.kind==='ghostship'){
   q.p+=q.dir*dt*1.1;if(q.p<=.2||q.p>=q.route.length-1.05){if(q.dir<0)q.dir=1;else{q.lane=(q.lane+1)%this.routes.length;q.route=this.routes[q.lane];q.dir=-1;q.p=q.route.length-1.1}}
   Object.assign(q,spotOn(q.route,q.p));q.guns=Math.min(t.ship[1]+t.level-1,2+Math.floor((t.loaded||0)/t.ship[0]))
   if(q.age>=q.next){q.next+=.8;const list=this.enemies.filter(a=>alive(a)&&distance(a,q)<=2.4).sort((a,b)=>distance(a,q)-distance(b,q)),d=this.power(t)*t.ship[2];for(let i=0;list.length&&i<q.guns;i++){const a=list[i%list.length];if(!alive(a))continue;this.shots.push({x:q.x,y:q.y,tx:a.x,ty:a.y,age:0,color:'#7ff0d8',kind:'shadow',hop:true});this.strike(t,a,d,false)}}
  }else if(q.kind==='boulder62'){
   if(q.left<=0){for(const a of this.enemies)if(alive(a)&&distance(a,q)<=t.cairn[2])this.strike(t,a,q.d*t.cairn[1],false);this.casts.push({boom:true,el:'Stone',x:q.x,y:q.y,r:t.cairn[2],age:0})}
  }else if(q.kind==='gas'){
   q.size=Math.min(q.cap||2.3,.7+q.age*.28);if(q.age>=q.next){q.next+=.5;for(const a of this.enemies)if(alive(a)&&reach(t,a)&&distance(a,q)<=q.size){infect(a,q.d*.3,q.from+1);a.blight=Math.max(a.blight||0,.7)}}
  }else if(/9$/.test(q.kind))this.travel9(q,t,dt)
  else this.travel8(q,t,dt)
  this.source=null
 }
 this.effects=this.effects.filter(q=>q.left>0)
}

/* ---------- 6.16: the other direction at level III ---------- */
// How much harder a blow lands because of who stands there.
might9(t,e,main){
 if(t.level<3||t.mute)return 1
 let k=1
 if(t.first9&&main&&!e.met9?.[keyOf(t)]){(e.met9??={})[keyOf(t)]=1;k*=t.first9;this.casts.push({fx6:'first9',el:'Steel',x:e.x,y:e.y,r:.5,age:0})}
 if(t.direct9&&(e.slow>0||this.runs(e)===0))k*=t.direct9
 if(t.volt9)k*=1+t.volt9*Math.min(voltsAt,e.volts||0)
 if(t.weight9&&main)k*=t.weight9
 if(t.prey9)k*=1+t.prey9*Math.max(0,Math.min(1,e.hp/e.max))
 if(t.unison9){const h=e.harps9||(e.harps9={}),me=keyOf(t);let n=0;for(const i in h)if(+i!==me&&h[i]>this.elapsed)n++;h[me]=this.elapsed+.8;k*=1+t.unison9[0]*Math.min(t.unison9[1],n)}
 return k
}
// What a blow leaves on its victim.
touch9(t,e,d,main){
 if(t.keg9)e.keg9=this.elapsed+.3
 if(t.conc9)e.conc9=3
 if(t.dissolve9&&main)e.bare9=t.dissolve9
 if(t.net9){e.net9=t.net9[1];e.netBy9=1+t.net9[0]}
 if(t.skewer9&&e.ice&&!e.glaze&&e.hp>0&&!(e.skew9>this.elapsed)){e.skew9=this.elapsed+2.5;this.smash(t,e)}
 if(t.date9&&main&&!e.date9&&e.hp>0){e.date9={left:t.date9[0],by:keyOf(t)};this.casts.push({fx6:'shade',el:'Shadow',x:e.x,y:e.y,r:.6,age:0})}
 if(t.devour9&&main&&e.kind!=='boss'&&e.hp>0&&e.hp<e.max*t.devour9&&poisoned(e)){
  const a=this.enemies.filter(a=>a!==e&&alive(a)&&distance(a,e)<2.5).sort((a,b)=>distance(a,e)-distance(b,e))[0],tox=e.tox;this.casts.push({maw:true,el:'Venom',x:e.x,y:e.y,tx:t.x,ty:t.y,r:.6,age:0});this.hurt(e,e.hp*2)
  if(a){infect(a,tox/potency,keyOf(t));this.casts.push({leap:true,el:'Venom',x:a.x,y:a.y,tx:e.x,ty:e.y,r:.4,age:0})}}
}
// Just before a tower attacks: how strong this attack is.
ready9(t,list){
 let k=1;const s=t.s9
 if(t.heat9){const gap=this.elapsed-(s.at||-9);s.heat=gap<1.2?Math.min(t.heat9[1],(s.heat||0)+gap*t.heat9[0]):0;s.at=this.elapsed;k*=1+s.heat}
 if(t.hotbed9)k*=1+t.hotbed9*Math.min(12,list.length)
 if(t.full9&&this.mana>=this.cap-1)k*=t.full9
 if(t.reson9&&s.ring){s.ring=false;k*=t.reson9;this.casts.push({fx6:'dejavu',el:'Arcane',x:t.x,y:t.y,r:.8,age:0})}
 if(t.mountain9&&t.n%t.mountain9===0)k*=2
 if(t.call9&&t.lucky){let any=false;for(const a of this.towers)if(a!==t&&a.element==='Storm'&&a.damage&&distance(a,t)<=t.call9&&this.elapsed>=(a.salvo||0)){a.salvo=this.elapsed+1.6;a.cd=0;any=true}if(any)this.casts.push({fx6:'discharge',el:'Storm',x:t.x,y:t.y,r:t.call9,age:0})}
 if(t.supply9&&t.n%t.supply9[0]===0)this.hurry9(t,2.5,t.supply9[1],t.supply9[2],'Storm')
 if(t.gong9&&t.n%t.gong9[0]===0)this.hurry9(t,this.rangeOf(t),t.gong9[1],t.gong9[2])
 if(t.midnight9&&t.n%t.midnight9[0]===0)for(const e of list)if(!e.ice&&!e.steady&&(e.cold||0)>=t.midnight9[1]&&!(e.kind==='boss'&&e.glaze))this.freeze(e)
 if(t.suction9)for(const e of list)if(!e.steady&&!e.grim&&!(e.lift>0)&&(e.suck9||0)<2.5){const v=Math.min(t.suction9*(e.kind==='boss'?.2:1),Math.max(0,e.p-nearest(e.route,t.x,t.y,e.p)));if(v>.02){e.p-=v;e.suck9=(e.suck9||0)+v}}
 return k
}
// Towers around one that attack faster for a moment. Never weakens a stronger push that is still running.
hurry9(t,r,by,time,el){
 let any=false;for(const a of this.towers)if(a!==t&&a.damage&&(!el||a.element===el)&&distance(a,t)<=r){if(!(a.rushed>0&&a.rushBy>by)){a.rushBy=by;a.rushed=time;any=true}}
 if(any)this.casts.push({fx6:'hurry9',el:t.element,x:t.x,y:t.y,r,age:0})
}
// After a shot has landed.
shot9(t,e,n,x,y,i){
 const from=t.x+COLS*t.y
 if(t.skyfire9&&(e.kind==='air'||e.ground==='air'))this.fires.push({x,y,time:2.5,dps:n*t.skyfire9,from})
 if(t.shaft9&&(e.kind==='air'||e.ground==='air')&&this.effects.filter(q=>q.kind==='hail9'&&q.from===from).length<4)this.effects.push({kind:'hail9',x,y,left:t.shaft9[0],age:0,next:.2,from,d:n*t.shaft9[1]})
 if(t.ray9){this.effects=this.effects.filter(q=>!(q.kind==='ray9'&&q.from===from));t.s9.ray=0;if(alive(e)&&e.mark>0){t.s9.ray=e.id;this.effects.push({kind:'ray9',at:e.id,x,y,tx:t.x,ty:t.y,left:this.rateOf(t)+.1,age:0,next:.25,from,d:n*t.ray9})}}
 if(t.gust9&&t.n%t.gust9[0]===0&&!i)this.effects.push({kind:'gust9',route:e.route,p:e.p+.4,end:Math.max(0,e.p-t.gust9[1]),left:4,age:0,hit:[],from,d:n,x,y})
}
travel9(q,t,dt){
 if(q.kind==='hail9'){if(q.age>=q.next){q.next+=.5;for(const a of this.enemies)if(alive(a)&&a.kind!=='air'&&distance(a,q)<=1)this.strike(t,a,q.d,false)}}
 else if(q.kind==='still9'){q.size=Math.min(2.6,1.4+q.age*.25);if(q.age>=q.next){q.next+=.5;for(const a of this.enemies.filter(a=>alive(a)&&distance(a,q)<=q.size).sort((a,b)=>b.hp-a.hp).slice(0,t.cloud?.[2]||3)){t.dice6=this.luck(t);this.strike(t,a,q.d*t.dice6);this.casts.push({bolt:true,el:'Storm',x:a.x,y:a.y,r:.5,age:0})}}}
 else if(q.kind==='ray9'){const e=this.enemies.find(a=>a.id===q.at);if(!e||!alive(e)||!(e.mark>0)||distance(e,t)>this.rangeOf(t)+.4){q.left=0;return}q.x=e.x;q.y=e.y;if(q.age>=q.next){q.next+=.25;this.strike(t,e,q.d,false)}}
 else if(q.kind==='gust9'){q.p-=dt*5;Object.assign(q,spotOn(q.route,Math.max(0,q.p)));for(const a of this.enemies)if(alive(a)&&!q.hit.includes(a.id)&&distance(a,q)<.8){q.hit.push(a.id);this.strike(t,a,q.d,false);back(a,1)}if(q.p<=q.end)q.left=0}
 else if(q.kind==='geyser9'){if(q.left>0||!t.geyser)return;this.casts.push({jet:true,el:'Water',x:q.x,y:q.y,r:t.geyser[0],age:0});for(const e of this.enemies)if(alive(e)&&reach(t,e)&&distance(e,q)<=t.geyser[0]){this.strike(t,e,q.d);if(e.hp>0&&e.kind!=='boss'&&e.kind!=='air'&&!e.steady&&!(e.lift>0)&&!(e.flew>0))this.raiseUp(e,t.geyser[1],0,q.from)}}
 else if(q.kind==='old9'){
  let e=this.enemies.find(a=>a.id===q.at&&alive(a));if(!e){e=this.enemies.filter(alive).sort((a,b)=>b.hp-a.hp)[0];if(!e){q.left=0;return}q.at=e.id}
  const f=Math.min(1,dt*9/Math.max(.1,distance(e,q)));q.x+=(e.x-q.x)*f;q.y+=(e.y-q.y)*f
  if(q.age>=q.next&&distance(e,q)<.6){q.next=q.age+.4;this.strike(t,e,q.d,false);this.casts.push({burst:true,el:'Jade',x:e.x,y:e.y,r:.5,age:0});if(--q.bites<1)q.left=0}}
}
// The player has cast something.
heard9(free){
 for(const t of this.towers)if(t.reson9)t.s9.ring=true
 const t=free&&this.towers.find(t=>t.reveal9);if(t){for(const e of this.enemies)if(alive(e)){e.revealed=true;e.mark=Math.max(e.mark||0,t.reveal9)}this.casts.push({sunrise:true,el:'Light',x:t.x,y:t.y,r:9,age:0})}
}
// Stone: the golem stands on the road until he is overrun.
sentinel9(pet,t,dt){
 if(!t?.sentinel9)return false
 const own=t.x+COLS*t.y;let b=this.blocks.find(b=>b.from===own&&b.golem9)
 if(!b){
  if(pet.standing){pet.standing=false;pet.golem9=this.elapsed+8}
  if(this.elapsed<pet.golem9)return false
  let best=null,top=1e9;for(const k of this.pathSet){const [x,y]=k.split(',').map(Number),d=Math.hypot(x-t.x,y-t.y);if(d>3.2||d>=top||this.blocks.some(b=>b.x===x&&b.y===y)||this.routes.some(r=>{const i=r.findIndex(p=>p[0]===x&&p[1]===y);return i>=0&&(i<2||i>r.length-3)}))continue;top=d;best={x,y}}
  if(!best)return false
  const hp=10*toughness[t.level>2?2:t.level-1]*1.25;b={from:own,ice:true,golem9:true,guard:true,crowd:t.sentinel9,x:best.x,y:best.y,hp,max:hp,cd:0,age:0,held:0};this.blocks.push(b);pet.standing=true
 }
 const n=Math.max(.001,distance(pet,b)),f=Math.min(1,dt*7/n);pet.x+=(b.x-pet.x)*f;pet.y+=(b.y-pet.y)*f
 if(pet.cd>0||n>.6)return true
 const e=this.enemies.filter(a=>alive(a)&&reach(t,a)&&distance(a,b)<1.3).sort((a,c)=>distance(a,b)-distance(c,b))[0];if(!e)return true
 this.source=t;pet.cd=this.rateOf(t);t.n++;this.strike(t,e,this.power(t));if(t.stomp){for(const a of this.enemies)if(a!==e&&alive(a)&&reach(t,a)&&distance(a,e)<=t.stomp[0])this.strike(t,a,this.power(t)*t.stomp[1],false);this.casts.push({fx6:'stomp',el:'Stone',x:e.x,y:e.y,r:t.stomp[0],age:0})}
 this.source=null;return true
}
// Wind: the eagle takes someone along.
carry9(t,e){
 if(this.elapsed<(t.s9.next||0)||e.kind==='boss'||e.kind==='air'||e.steady||e.grim||!alive(e)||e.lift>0||e.p<3)return
 t.s9.next=this.elapsed+t.carry9[0];const v=t.carry9[1]*grit(e);this.raiseUp(e,.8,this.power(t)*t.carry9[2],t.x+COLS*t.y);e.drag=Math.max(e.drag||0,v);e.hook={x:t.x,y:t.y};this.casts.push({fx6:'updraft',el:'Wind',x:e.x,y:e.y,r:.7,age:0})
}
dead9(e){
 const from=this.source,killer=this.towerAt(e.last),near=(r,f)=>this.enemies.filter(a=>a!==e&&alive(a)&&distance(a,e)<=r&&(!f||f(a)))
 if(e.keg9>this.elapsed){const t=this.towers.find(t=>t.keg9);if(t){this.source=t;for(const a of near(t.keg9[0],a=>a.kind!=='air')){a.keg9=this.elapsed+.3;this.hurt(a,Math.min(e.max,a.max*3)*t.keg9[1]*(a.kind==='boss'?.3:1))}this.source=from;this.casts.push({boom:true,el:'Fire',x:e.x,y:e.y,r:t.keg9[0],age:0})}}
 if(e.hexed&&e.morph>0){const t=this.towerAt(e.hexBy),a=t?.pass9&&near(4,a=>a.kind!=='boss'&&!a.mech&&!(a.morph>0)).sort((a,b)=>distance(a,e)-distance(b,e))[0];if(a){if(a.rage)a.speed/=1.8;a.morph=Math.max(3,e.morph);a.hexed=true;a.hexBy=e.hexBy;a.blight=Math.max(a.blight||0,a.morph);this.casts.push({leap:true,el:'Arcane',x:a.x,y:a.y,tx:e.x,ty:e.y,r:.5,age:0})}}
 if(killer?.frenzy9){const f=killer.frenzy9;for(const a of this.towers)if(a!==killer&&a.damage&&distance(a,killer)<=this.rangeOf(killer)){const had=a.rushed>0?a.rushBy:0;if(had<=f[1]){a.rushBy=Math.min(f[1],had+f[0]);a.rushed=f[2]}}this.casts.push({fx6:'hurry9',el:'Shadow',x:killer.x,y:killer.y,r:1,age:0})}
 for(const t of this.towers){
  if(!t.side9||t.level<3||t.blocked>0)continue
  if(t.brood9&&!e.minion&&(t.s9.kids||0)<t.brood9[1]&&(t.s9.dead=(t.s9.dead||0)+1)%t.brood9[0]===0)t.s9.kids=(t.s9.kids||0)+1
  if(t.hoard9&&!e.minion&&distance(t,e)<=this.rangeOf(t))t.s9.souls=Math.min(3*t.hoard9,(t.s9.souls||0)+1)
  if(t.chime9&&distance(t,e)<=this.rangeOf(t)&&this.elapsed>=(t.s9.rest||0)){t.s9.rest=this.elapsed+t.chime9;t.cd=0}
  if(t.serve9&&e.by===t.x+COLS*t.y){const a=this.allies.filter(a=>a.owner===e.by&&a.age!==0).sort((a,b)=>distance(a,e)-distance(b,e))[0];if(a)a.time+=t.serve9}
 }
}
tick9(dt){
 for(const e of this.enemies){
  for(const k of ['net9','bare9','conc9','clasp9'])if(e[k]>0)e[k]-=dt
  if(!alive(e))continue
  if(e.glass9){if(!(e.mark>0))e.glass9=0;else{const t=this.towerAt(e.glass9);if(t?.glass9){this.source=t;this.hurt(e,e.max*t.glass9*dt*(e.kind==='boss'?.1:1)/1.25);this.source=null}}}
  if(e.date9&&(e.date9.left-=dt)<=0){const t=this.towerAt(e.date9.by);e.date9=null;if(t?.date9){this.source=t;this.hurt(e,e.max*t.date9[e.kind==='boss'?2:1]);this.source=null;this.casts.push({fx6:'harvest',el:'Shadow',x:e.x,y:e.y,r:.6,age:0})}}
  if(e.relapse9&&(e.relapse9[0]-=dt)<=0){const [,s,by]=e.relapse9,t=this.towerAt(by);e.relapse9=null;if(t?.second9){this.source=t;this.strike(t,e,this.power(t)*2);this.source=null}stun(e,s);if(e.stun>0){e.ice=true;this.casts.push({fx6:'freeze',el:'Frost',x:e.x,y:e.y,r:.8,age:0})}}
 }
 const beat=(this.beat9=(this.beat9||0)-dt)<=0;if(beat)this.beat9=1
 if(beat&&this.towers.some(t=>t.touch9))for(const e of this.enemies)if(alive(e)&&e.plague&&e.tox>0){const t=this.towerAt(e.plague);if(t?.touch9)for(const a of this.enemies.filter(a=>a!==e&&alive(a)&&!a.mech&&distance(a,e)<=.9).sort((a,b)=>distance(a,e)-distance(b,e)).slice(0,2)){infect(a,e.tox*t.touch9/potency,e.plague);a.plague??=e.plague}}
 for(const t of this.towers){
  if(!t.side9||t.level<3||t.blocked>0)continue
  if(t.duel9)for(const e of this.enemies)if(e.champion&&!e.dueled9&&alive(e)&&e.kind!=='air'&&!e.steady&&!e.grim&&distance(t,e)<=this.rangeOf(t)){e.dueled9=true;e.caught=Math.max(e.caught||0,t.duel9);this.casts.push({fx6:'ring',el:'Steel',x:e.x,y:e.y,r:.8,age:0})}
  if(t.hoard9&&t.s9.souls>=6){const e=this.enemies.filter(e=>alive(e)&&(e.champion||e.kind==='boss')&&this.sees(t,e)&&distance(t,e)<=this.rangeOf(t)).sort((a,b)=>b.hp-a.hp)[0];if(e){const k=t.s9.souls/3;t.s9.souls=0;this.source=t;this.strike(t,e,this.power(t)*k);this.source=null;this.casts.push({fx6:'soul',el:'Shadow',x:e.x,y:e.y,tx:t.x,ty:t.y,r:.3,age:0},{burst:true,el:'Shadow',x:e.x,y:e.y,r:1,age:0})}}
 }
 for(const a of this.allies)if(a.giant){let n=3;for(const e of this.enemies)if(n&&alive(e)&&e.kind!=='air'&&e.kind!=='boss'&&!e.steady&&!e.grim&&(e.gianted9||0)<4&&distance(a,e)<.9){n--;e.gianted9=(e.gianted9||0)+dt;e.caught=Math.max(e.caught||0,.12)}}
}

/* ---------- wagers, strikes, early calls ---------- */
pactOffer(){
 const w=this.wave+1
 if(this.active||this.done||this.vow||w<4||bossWave(this,w)||this.offer.length)return []
 const ids=Object.keys(pacts).filter(k=>k!=='glass'||this.challenge!=='one').map((id,i)=>[roll(this.seed,w*97+i+500),id]).sort((a,b)=>a[0]-b[0]).slice(0,2)
 const list=ids.map(([,id])=>({id,name:pacts[id][0],risk:pacts[id][1],prize:prizeText(pacts[id][2](w))}))
 return list
}
takePact(id){if(id&&!this.pactOffer().some(p=>p.id===id))return false;this.next=id||'';return true}
closePact(){
 const id=this.pact;this.pact=''
 if(this.vow){
  const v=this.vow,name=vows[v.id][0]
  if(Object.keys(this.leaks||{}).length){this.vow=null;return ' Wager lost: '+name+'.'}
  if(--v.left>0)return ' '+name+': '+v.left+(v.left>1?' waves':' wave')+' to go.'
  this.vow=null;this.wood++;this.pactsWon++;return ' Wager won: +1 wood.'
 }
 if(!id)return ''
 if(Object.keys(this.leaks||{}).length)return ' Wager lost: '+pacts[id][0]+'.'
 const p=pacts[id][2](this.wave)
 this.gold+=p.gold||0;this.mana=Math.min(this.cap,this.mana+(p.mana||0));this.trophies+=p.trophy||0
 if(p.life)this.lives=Math.max(this.lives,Math.min(25,this.lives+p.life))
 this.pactsWon++;return ' Wager won: '+prizeText(p)+'.'
}
strikeCost(el){return Math.round(strikes[el].cost*Math.max(.2,1+this.trait('strikeCost'))*(this.perks.some(p=>p.rules?.free===el)?.5:1))}
strikeError(el){
 const s=strikes[el]
 if(!s||!this.unlocked.includes(el))return 'Needs the '+el+' school'
 if(!this.active||this.done)return 'Ready in battle'
 if(this.pact==='silence')return 'Vow of silence'
 if(this.waits[el]>0)return Math.ceil(this.waits[el])+' s'
 const c=this.strikeCost(el);return this.mana<c&&!this.blessing?c+' mana':''
}
castAt(el,x,y){
 if(this.strikeError(el)||!Number.isFinite(x)||!Number.isFinite(y))return false
 const s=strikes[el],free=this.blessing>0,k=(this.halls.includes(el)?1.4:1)*(free?1.5:1),d=soldier(this,this.wave)*k*(1+.03*this.trophies)
 if(this.sided)this.heard9(free);if(free)this.blessing--;else{this.mana-=this.strikeCost(el);this.starlight(this.strikeCost(el));this.waits[el]=this.perks.some(p=>p.rules?.free===el)?0:s.wait}
 this.unleash(el,x,y,d,k);this.casts.push({el,x,y,r:s.radius,age:0,free});if(free){const h=this.towers.find(t=>t.hallow);if(h)this.halos.push({x,y,r:s.radius,left:h.hallow+h.level-2})}
 const all=[this.trait('echo'),...this.towers.filter(t=>t.echo).map(t=>t.echo+.15*(t.level-1))].filter(Boolean)
 all.forEach((n,i)=>this.echoes.push({el,x,y,time:1.5+.5*i,d:d*n,k:k*n}));return true
}
// Mana that is spent feeds the Star Caller.
starlight(n){
 for(const t of this.towers)if(t.zodiac){
  t.loaded=(t.loaded||0)+n;const need=t.zodiac[0]-8*(t.level-1),d=this.power(t)*t.zodiac[1],list=this.enemies.filter(alive).sort((a,b)=>b.hp-a.hp)
  for(let i=0;t.loaded>=need&&list.length;i++){t.loaded-=need;const e=list[i%list.length],{x,y}=spotOn(e.route,e.p+e.speed*.5);this.bombs.push({x,y,time:.5+.2*i,blast:d,radius:1.7,strike:d*.2,star:true,from:1+t.x+COLS*t.y})}
 }
}
unleash(el,x,y,d,k){
 const s=strikes[el]
 const near=this.enemies.filter(a=>alive(a)&&distance(a,{x,y})<=s.radius)
 this.source=this.guardian
 if(el==='Fire')this.bombs.push({x,y,time:.5,blast:d*1.35,radius:s.radius,strike:d})
 else if(el==='Storm')near.sort((a,b)=>b.hp-a.hp).slice(0,5).forEach((a,i)=>this.hurt(a,d*(i?1.1:2.4)))
 else for(const a of near)strikeRun[el](this,a,d,k)
 if(el==='Stone')this.fires.push({x,y,time:3.5,dps:d*.08,wall:true,rock:true})
 if(el==='Light')for(const t of this.towers)if(distance(t,{x,y})<=s.radius+.5)t.blocked=0
 this.source=null
}
cast(){
 if(!this.active||this.done||this.mana<50||this.casted||this.pact==='silence'||!this.enemies.length)return false
 this.mana-=50;this.starlight(50);this.casted=true;if(this.sided)this.heard9();this.source=this.guardian
 if(wanders(this.gov)){this.crossroads();this.source=null;return true}
 const key=this.gov[1],list=this.enemies.slice().sort((a,b)=>b.hp-a.hp)
 for(const [i,e] of list.entries()){
  const boss=e.kind==='boss',hit=n=>this.hurt(e,e.max*n*(boss?.25:1))
  switch(key){
  case 'Steel':hit(.24);break
  case 'Light':e.mark=10;e.revealed=true;break
  case 'Arcane':back(e,boss?5:4);chill(e,6);break
  case 'Stone':if(e.kind!=='air')stun(e,4);break
  case 'Frost':chill(e,10);break
  case 'Fire':this.fires.push({x:e.x,y:e.y,time:2,dps:e.max*(boss?.012:.045)});break
  case 'Storm':if(i<5)hit(.45);break
  case 'Venom':infect(e,e.max*(boss?.06:.24));break
  case 'Water':this.soak(e,10);if(e.kind!=='air')back(e,3);break
  case 'Jade':hit(boss?.16:.15);e.gilded=8;break
  case 'Wind':if(e.kind==='air')hit(.65);else back(e,2);break
  case 'Shadow':if(boss)this.hurt(e,e.max*.12);else if(e.hp<e.max*.6)this.hurt(e,e.hp);break
  }
 }
 this.source=null;return true
}
canRush(){return !!(this.active&&!this.done&&!this.training&&!this.pact&&!this.vow&&!bossWave(this,this.wave)&&this.spawnCount>=this.total&&this.enemies.length&&this.enemies.length<=30)}
rushBonus(){return Math.round(this.enemies.filter(e=>!e.minion&&e.hp>0).length*(2+this.wave*.3))}
rush(){
 if(!this.canRush())return false
 const bonus=this.rushBonus()
 this.settle();if(this.waiting){this.gold+=bonus;this.rushes++;this.active=false;return true}this.rushing=true;this.gold+=bonus;this.rushes++;this.active=false;this.message+=' Early call: +'+bonus+' gold.'
 return this.start()
}

/* ---------- waves ---------- */
pick(id){
 if(!this.offer.includes(id)||this.done||(id===2&&this.lives<=4))return false
 this.relics.push(id);this.offer=[];if(id===2)this.lives-=4;if(id===3)this.wood++
 return true
}
reward(){
 const has=i=>this.relics.includes(i)
 this.mana=Math.min(this.cap,this.mana+12+(has(4)?25:0))
 this.income=(has(1)?40:0)+this.towers.reduce((n,t)=>n+(t.gold&&t.since<this.wave?t.gold:0),0)
 this.gold+=this.income
 if(this.trait('bridgeToll')){const n=this.trait('bridgeToll')*this.towers.filter(t=>t.hybrid&&t.since<this.wave).length;this.income+=n;this.gold+=n}
 if(this.trait('interest'))this.gold+=Math.min(90,Math.round(this.gold*this.trait('interest')))
 if(this.adventure||this.way!=='')this.meet()
 if(has(9)&&this.challenge!=='one')this.lives=Math.max(this.lives,Math.min(25,this.lives+1))
 if(this.adventure&&this.wave%5===0&&(this.wave<lastWave(this)||this.endless)){
  const pool=relics.map((_,i)=>i).filter(i=>!has(i)&&(i!==2||this.lives>4)&&(i!==9||this.challenge!=='one'))
  while(pool.length&&this.offer.length<3)this.offer.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 }
}
start(){
 if(this.waiting||this.active||this.done||(!this.endless&&this.wave>=lastWave(this)))return false
 this.wave++;this.bombs=[];this.startKills=this.kills;this.allies=[];this.guardian={waveDamage:0}
 for(const t of this.towers){t.waveDamage=0;t.fresh=false;t.n=0;t.lock=0;t.ramped=(t.start9||0)*(t.ramp?.[1]||0);if(t.s9)t.s9={};t.blocked=0;t.cd=t.mode==='hold'||t.stand?0:t.cd;t.risen=false;t.full=false;t.cheer2=0;t.oath=0;if(!t.discharge)t.loaded=0;t.beat=0;t.hot=0;t.pulse2=0;if(t.frozen)t.frozen/=2;if(t.vines)t.grown=t.grown?Math.min(99,t.grown+t.vines+t.level-1):4;t.alarm=0;t.tempered=0;this.deploy(t)}
 for(const a of this.allies)if(a.golem9!==undefined){a.golem9=0;a.standing=false}
 this.blocks=this.blocks.filter(b=>!b.ice)
 for(const t of this.towers)if(jadeRule(t)&&this.wakeOf(t)>(t.awake||0)){this.shape(t);this.casts.push({fx6:'awaken',el:'Jade',x:t.x,y:t.y,r:1,age:0})}
 for(const s of this.scars)s.next=0
 this.legendAt={}
 this.caps=[];this.halos=[];this.wisps=[];this.later=[];this.ghosts={};this.grabs={}
 for(const t of this.towers){t.zeroed=0;t.spot=null}
 for(const t of this.towers){t.salvo=0;t.rampart=0;t.gilt=0;t.payers=0;t.rushed=0;t.toned=false;t.due=0;t.beat2=0;t.flock=null}
 this.noon=0;for(const t of this.towers)t.lit18=false;for(const q of this.sparks)q.wait=0
 this.leaks={};this.dawnLeft=this.towers.some(t=>t.dawn)?1:0;this.stasis=0;this.tide=0;this.decree=0;this.returns=this.towers.reduce((n,t)=>n+(t.returns?t.returns+2*(t.level-1):0),0);this.wardLeft=this.trait('ward')+this.towers.reduce((n,t)=>n+(t.ward?t.level:0),0);this.blessing=this.trait('bless')+this.towers.reduce((n,t)=>n+(t.bless?t.level:0),0);this.echoes=[];this.embers={};this.whirlAt=0;this.deaths=0;this.clock=this.rushing&&this.trait('carryTempo')?this.clock:0;this.rushing=false;this.dice=0;this.storms=[];this.effects=[];this.casted=false;this.active=true
 const th=themeFor(this,this.wave);this.pact=bossWave(this,this.wave)?'':this.next;this.next=''
 if(this.pact.startsWith('long:')){this.vow={id:this.pact.slice(5),left:4};this.vowsTaken++;this.pact=''}
 this.rivalDue=this.hunt&&rivalWaves.includes(this.wave)&&!this.classic
 this.total=Math.max(4,Math.round((bossWave(this,this.wave)?8+Math.floor(this.wave/3):10+Math.floor(this.wave*.55))*(th.n||1)*(this.pact==='horde'?1.5:1)*(this.vow?.id==='horde'?1.25:1)*(this.rule(7)?1.15:1)))
 this.spawnCount=0;this.spawnTimer=.1;this.oaths=this.towers.some(t=>t.rally||t.pressure);this.leeched=false;this.layout();this.callChampion();this.hero=null
 for(const t of this.towers){
  if(t.ship){const route=this.routes[0],p=route.length-1.1;this.effects.push({kind:'ghostship',lane:0,dir:-1,route,p,left:1e6,age:0,next:.5,guns:2,from:keyOf(t)-1,...spotOn(route,p)})}
  if(t.elders)for(const [i,h] of (t.ancestors||[]).entries())this.allies.push({owner:keyOf(t)-1,kind:t.element,thrall:h.kind,champ:h.champ,elder:true,age:0,seat:i%3,x:t.x+(i-1)*.3,y:t.y,cd:0,time:1e6})
 }
 return true
}
spawn(){
 const th=themeFor(this,this.wave),pact=this.pact,w=this.wave,i=this.spawnCount,boss=bossWave(this,w)&&i===this.total-1
 const final=finalWave(this,w),group=squad(w,i,this.total,th.pure||w>3&&!bossWave(this,w)?th:null,pact==='captains',final),kind=boss?'boss':group.kind,champion=!boss&&group.champion
 const route=this.routes[th.both?i%2:routeFor(w,i)]
 const lane=this.routes.indexOf(route),way=this.shortcut&&kind!=='armor'&&kind!=='boss'?this.shortcut[lane]:route
 if(this.rivalDue&&i>=Math.floor(this.total/2)){this.rivalDue=false;this.hunter(w,route)}
 if(shipsIn(this,w)&&i%8===4)return this.launch(w,i,th)
 const guard=champion?Math.min(2.5,1.42+.055*w):1
 let hp=Math.round(soldier(this,w)*guard*(boss?(final?11:10):kind==='armor'?1.4:kind==='air'?.8:1)*(th.hp||1)*(pact==='hide'?1.45:1)*(this.vow?.id==='hide'?1.25:1)*(this.rule(1)?1.1:1)*(this.rule(8)?1.1:1)*(boss&&this.rule(2)?1.25:1)*(final&&boss&&this.rule(8)?1.5:1))
 const extra=champion?'':th.role==='Drummer'&&i%th.every===2?'Drummer':th.role==='Carrier'&&i%Math.floor(this.total/4)===2?'Carrier':''
 const role=extra||(boss?'':champion&&final?'Shield':champion&&w>=6?['Shield','Berserker','Ward','Healer','Elemental'][w%5]:!th.pure&&(i%5===2||this.veteran&&w>=18&&i%5===4)?roleFor(w===28&&this.veteran&&i%5===4?29:w):'')
 const speed=((boss?.68:kind==='air'?1.65:1.23)+w*.011)*(this.map===5?1.12:1)*(this.relics.includes(7)?.92:1)*(extra==='Carrier'?.8:th.speed||1)*(pact==='haste'?1.35:1)*(this.vow?.id==='haste'?1.2:1)*(this.rule(4)?1.06:1)
 if(extra==='Carrier')hp=Math.round(hp*2.6)
 this.enemies.push({w,regen:th.regen||0,steady:!!th.steady&&!this.trait('thaw'),push:this.trait('push'),numb:this.trait('numb'),wet:this.clock<this.trait('rainStart')?6:0,warded:!!th.warded,mech:!!th.mech&&!this.trait('rust'),veiled:!!th.veiled,id:++this.id,kind,champion,hp,max:hp,no:boss?bossesAt(this,w)[0]:0,armor:boss?(bossesAt(this,w)[0]===1?1:3):kind==='armor'?1:kind==='shadow'?2:0,role,route:way,age:0,grit:0,x:route[0][0],y:route[0][1],p:0,speed,slow:0,stun:0,tox:0,poisonTime:0,reward:Math.max(1,Math.round(boss?65+w*.6:(8+w*.2)*(th.gold||1)*(extra==='Carrier'?4:1)))})
 this.spawnCount++;if(this.bends)this.shell8(this.enemies.at(-1))
 if(boss&&bossesAt(this,w).length>1){const twin=this.enemies.at(-1);twin.hp=twin.max=Math.round(hp*.62);const r=this.routes.find(r=>r!==route);this.enemies.push({...twin,no:bossesAt(this,w)[1],armor:bossesAt(this,w)[1]===1?1:3,id:++this.id,route:r,x:r[0][0],y:r[0][1]})}
}
hunter(w,route){
 const n=this.rival.scars.length,hp=Math.round(soldier(this,w)*6.5*(this.vow?.id==='hide'?1.25:1)*(this.rule(1)?1.1:1)*(this.rule(8)?1.1:1))
 this.enemies.push({w,id:++this.id,kind:'armor',armor:3,champion:true,rival:1+n,scars:[...this.rival.scars],wounds:{},push:this.trait('push'),numb:this.trait('numb'),wet:0,hp,max:hp,no:0,role:'Rival',route,age:0,grit:0,x:route[0][0],y:route[0][1],p:0,speed:(1+w*.011)*(n?1.25:1)*(this.map===5?1.12:1)*(this.vow?.id==='haste'?1.2:1)*(this.rule(4)?1.06:1),slow:0,stun:0,tox:0,poisonTime:0,reward:rivalGold(w)})
 if(this.bends)this.shell8(this.enemies.at(-1))
}
// Badly hurt, he leaves his gold and gets away, whatever struck him. In his last wave he stays.
escape6(e){
 e.escaped=true;this.gold+=e.reward;this.rival.fled++
 const worst=Object.entries(e.wounds).filter(([el])=>!e.scars.includes(el)).sort((a,b)=>b[1]-a[1])[0];if(worst)this.rival.scars.push(worst[0])
 this.rival.news=rivalName(this)+' flees and drops '+e.reward+' gold.'+(worst?' The scar: 35% less damage from '+worst[0]+'.':'')
 this.casts.push({fx6:'flight',el:worst?.[0]||'Shadow',x:e.x,y:e.y,r:1,age:0})
}
// A longship: slow, sturdy, and the whole crew goes down with it.
launch(w,i,th){
 const crew=3,hp=Math.round(soldier(this,w)*2.6*(this.rule(1)?1.1:1)*(this.rule(8)?1.1:1))
 this.enemies.push({w,id:++this.id,kind:'armor',armor:0,champion:false,ship:true,crew,steady:true,push:0,numb:0,wet:0,hp,max:hp,no:0,role:'Longship',route:fjord,age:0,grit:0,x:fjord[0][0],y:fjord[0][1],p:0,speed:.45*(this.rule(4)?1.06:1),slow:0,stun:0,tox:0,poisonTime:0,reward:Math.round((8+w*.2)*3)})
 this.spawnCount++
}
child(e){
 if(this.enemies.length>=70)return
 const hp=Math.max(1,Math.round(e.max*(e.kind==='boss'?.065:e.rival?.1:.28)))
 this.enemies.push({...e,rival:0,scars:null,wounds:null,ship:false,crew:0,champion:false,id:++this.id,kind:'normal',armor:0,role:'',hp,max:hp,reward:0,minion:true,fracture:0,exposure:0,speed:1.7,lift:0,drag:0,caught:0,plague:0,charge:0,linked:0,quills:0,sunk:0,fear:0,mad:0,bare:0,still:0,mud:0,sent:false,wet:0,wading:0,gilded:0,crush:0,freed:0,haunts:null,soulHop:0,lantern:null,spared:false,onIce:0,jade:false,grim:false,flew:0,pulled:false,verdict:0,stone:false,torn:0,agents:null,cold:0,ice:false,lingered:0,gusts:null,gustRest:0,buoy:false,flung:0,runes:0,runeRest:0,again:0,thrown:0,tossed:0,deja2:0,recent:0,volts:0,voltTime:0,voltPool:0,voltRest:0,brewed:0,melted:0,plate:0,glaze:false,glazeRest:0,ripe:0,licked:null,notched:0,shoveLeft:.35,bait:0,panic:0,sides:null,crossed:0,ringed:0,anchor:0,leash:0,judged:0,offered:0,lit:0,focal:0,panicked:false,last:0,fallen:false,torch:0,fuel:0,cuts:null,seal:null,sealRest:0,bubble:0,pops:0,plates:0,kept:0,tarred:0,flaming:0,ferried:0,met:null,shade:0,light:0,met9:null,dueled9:false,keg9:0,date9:null,relapse9:null,glass9:0,net9:0,bare9:0,conc9:0,harps9:null,suck9:0,gianted9:0,clasp9:0,clasped9:null,weighed9:false,debt9:0,skew9:0,hexBy:0,ground:'',tox:0,poisonTime:0,slow:0,stun:0,mark:0,age:0,grit:0,pulse:0,p:Math.max(0,e.p-.35)})
}
hurt(e,d){
 if(e.veiled)e.seen=1.5
 const before=e.hp;let n=Math.max(0,d)*(e.mark>0?1.25+this.trait('markPower')+(this.packs?.Light>1?.01*this.throng('Light'):0):1)
 if(e.rival&&this.source?.element){const c=(this.source.chain||[this.source.element]).filter(el=>el!=='Wander');if(c.length)n*=1-scarGuard*c.filter(el=>e.scars.includes(el)).length/c.length;for(const el of c)e.wounds[el]=(e.wounds[el]||0)+Math.min(n,Math.max(0,before))/c.length}
 e.hp-=n
 if(this.source?.x!==undefined&&this.source.level&&before>0&&e.hp<=0)e.last=1+this.source.x+COLS*this.source.y
 if(this.oracle&&before>0&&e.hp<0&&!e.minion&&!this.flushed)this.gather(Math.min(-e.hp,e.max*.5))
 if(this.reliving)e.recent=(e.recent||0)+Math.min(n,Math.max(0,before))
 if(e.verdict>0)e.tally+=Math.min(n,Math.max(0,before))
 if(e.linked&&!this.shared&&n>0){this.shared=true;for(const a of this.enemies)if(a!==e&&a.linked===e.linked&&alive(a))this.hurt(a,Math.min(n,before)*(e.share||.3)/(e.mark>0?1.25:1));this.shared=false}
 if(this.source){const n=Math.max(0,before-Math.max(0,e.hp));this.source.dealt=(this.source.dealt||0)+n;this.source.waveDamage=(this.source.waveDamage||0)+n}
}
// Everything that depends on the victim sits here, for main targets and bystanders alike.
factor(t,e){
 let k=armorTable[t.type]?.[e.armor??0]??1,type=t.type;const open=e.bare>0;
 if(this.sided){if(e.bare9>0)k=Math.max(k,armorTable[t.type]?.[0]??1);if(e.net9>0)k*=e.netBy9;if(e.debt9)k*=1+e.debt9;if(t.boost?.zeal9&&e.mark>0)k*=1+t.boost.zeal9;if(t.boost?.race9&&e.wet>0)k*=1+t.boost.race9}
 if(t.boost?.prism)for(const n in armorTable){const v=armorTable[n][e.armor??0]*(n==='Magic'&&!open&&(e.warded||e.role==='Ward')?.33:1);if(v>k*(type==='Magic'&&!open&&(e.warded||e.role==='Ward')?.33:1)){k=v;type=n}}
 if(open)k=Math.max(1,k)
 if(e.fracture>0)k*=1+e.exposure
 if(e.plates)k*=1+.06*e.plates
 if(this.deja)k*=1+this.dejaOf(e)
 if(t.airX&&(e.kind==='air'||e.pulled))k*=t.airX
 if(t.groundX&&e.kind!=='air'&&!e.pulled)k*=t.groundX
 if(t.bossX&&e.kind==='boss')k*=t.bossX
 if(t.title6==='slayer'&&(e.kind==='boss'||e.champion||e.rival))k*=1.25
 if(t.fade&&t.x!==undefined&&(t.mode==='shot'||t.mode==='pulse'))k*=1-t.fade*Math.min(1,Math.max(0,distance(t,e)/(this.rangeOf(t)||1)-.35)/.65)
 if(e.wet>0){if(t.element==='Storm'||t.element==='Frost')k*=1.25+this.trait('wetPower');if(t.vsWet)k*=t.vsWet}
 if(t.vsSlow&&(e.slow>0||e.stun>0))k*=t.vsSlow
 if(t.vsTox&&poisoned(e))k*=t.vsTox
 if(t.vsMark&&e.mark>0)k*=t.vsMark
 if(e.warded&&!open&&type==='Magic')k*=.33
 if(!e.morph&&!open&&e.role==='Ward'&&type==='Magic')k*=.45
 if(!e.morph&&!open&&e.role==='Elemental'&&Object.keys(elements)[(e.w||this.wave)%12]===t.element)k*=.32
 if(e.morph>0)k*=e.hexed?1.4:1.1
 if(!open&&this.shields?.some(a=>a!==e&&a.hp>0&&a.p>e.p&&distance(a,e)<2))k*=.65
 if(e.kind==='boss'&&this.enemies.filter(a=>a.kind==='boss'&&a.hp>0).length>1)k*=.8
 if(this.way!==''){
  if(!(e.mark>0))k*=1-this.trait('unmarked')
  if(e.slow>0||e.stun>0)k*=1+this.trait('brittle')
  if(e.scorched)k*=1+this.trait('fireMark')
  if(e.kind==='boss')k*=1+this.trait('regicide')
  if(e.lift>0)k*=1+this.trait('eye');if(e.kind!=='air')k*=1-this.trait('groundless')
  if(poisoned(e))k*=1+this.trait('wounds')
 }
 const r=this.relics
 if(r.length){if(r.includes(2))k*=1.2;if(r.includes(11))k*=1.1;if(r.includes(5)&&e.kind==='air')k*=1.35;if(r.includes(6)&&e.kind==='boss')k*=1.25;if(r.includes(8)&&e.kind==='armor')k*=1.15;if(r.includes(10)&&t.type==='Chaos')k*=1.12}
 return k
}
dejaOf(e){return this.deja?Math.max(e.again>e.p?Math.min(.32,.08*e.thrown):0,e.deja2>0?.2:0):0}
night(t){return Math.floor(this.clock/t.dusk)%2===1}
strike(t,e,d,main=true){
 if(!alive(e))return
 if(this.echo&&d>0&&t.x!==undefined&&!t.echoing)this.resound7(t,e,d,main)
 if(t.swoop&&e.lift>0)d*=t.swoop
 if(this.hue&&t.x!==undefined&&d>0){
  if(this.hue==='dark'){const h=e.haunts||(e.haunts=[]);for(const el of t.chain||[t.element])if(el!=='Wander'&&!h.includes(el))h.push(el);if(t.crossing6)for(const el of this.unlocked)if(!h.includes(el))h.push(el)}
  else if(t.boost?.tint?.includes('Wind')&&(e.kind==='air'||e.pulled))d*=1+.3*this.tintK
 }
 if(e.glaze&&t.x!==undefined&&d>0&&!t.mute){this.smash(t,e);if(!alive(e))return}
 const n=d*this.factor(t,e)*(t.opener&&(e.hp>e.max*t.opener[0]||t.last9&&e.hp<e.max*t.last9)?t.opener[1]:1)*(t.side9?this.might9(t,e,main):1)
 this.hurt(e,n)
 if(t.side9&&t.level>2)this.touch9(t,e,d,main)
 if(t.detonate&&t.n%t.detonate[0]===0&&e.tox>0){const n=e.tox*t.detonate[1];e.tox=0;this.hurt(e,n);this.casts.push({burst:true,el:'Venom',x:e.x,y:e.y,r:.7,age:0})}
 if(t.tox)infect(e,d*t.tox*(this.relics.includes(11)?1.1:1)*(this.relics.includes(2)?1.2:1),t.x===undefined?0:1+t.x+COLS*t.y)
 if(t.boost?.coat&&d>0)infect(e,d*t.boost.coat,t.boost.coatBy)
 if(e.torch>0&&t.x!==undefined&&e.fuel<30)e.fuel++
 if(this.slabs?.length&&t.x!==undefined&&!t.slab)for(const b of this.slabs)if(d>(b.loaded||0)&&distance(b.gate,e)<.75)b.loaded=Math.min(d,this.power(b)*b.slab[1])
 if(e.seal&&t.x!==undefined&&!t.seal&&!e.seal.els.includes(t.element)&&e.seal.els.push(t.element)>=3)this.unseal(e)
 if(e.bubble>0&&main&&t.x!==undefined&&--e.pops<=0)this.pop(e)
 if(t.thaw){if(!e.steady)e.slow=Math.min(6,(e.slow||0)+t.slow*(e.kind==='boss'?.5:1))}else if(t.slow)chill(e,t.slow)
 if(!t.mute&&t.x!==undefined&&d>0){
  if(t.element==='Fire'&&e.kind!=='air')this.warm(t,e.x,e.y,t.kindle||1)
  if(t.element==='Frost'){
   if(t.linger&&e.ice&&e.stun>0&&(e.lingered||0)<1.2){e.lingered=(e.lingered||0)+t.linger;e.stun+=t.linger}
   if(t.floe&&main&&e.ice&&e.kind!=='air'&&e.p>1&&this.effects.filter(q=>q.kind==='floe').length<4)this.effects.push({kind:'floe',route:e.route,p:e.p,end:Math.max(0,e.p-t.floe[0]),left:4,age:0,hit:[e.id],from:t.x+COLS*t.y,d:d*t.floe[1],x:e.x,y:e.y})
   this.frost(e,(main?1:.5)*(t.cold9||1))}
 }
 if(t.blight)e.blight=t.blight
 if(t.reveal)e.revealed=true
 if(t.mark)e.mark=Math.max(e.mark||0,t.mark)
 if(t.crack)crack(e,t.crack)
 if(t.notch){e.notched=Math.min(t.notch[1],(e.fracture>0?e.notched||0:0)+t.notch[0]);crack(e,[e.notched,t.notch[2]])}
 if(t.hose&&main)this.shove(e,t.hose)
 if(t.tremor&&main&&e.kind!=='air'&&this.elapsed>=(t.shook||0)){t.shook=this.elapsed+.8;(this.tremors??=[]).push({x:e.x,y:e.y,left:t.tremor[0],r:t.tremor[1],d:d*t.tremor[2],by:1+t.x+COLS*t.y})}
 if(t.rove&&main)(e.licked??={})[1+t.x+COLS*t.y]=t.n
 if(t.element==='Steel'&&t.x!==undefined)this.flank(t,e)
 if(t.final&&!e.judged)e.judged=1+t.x+COLS*t.y
 if(t.leash&&main&&e.kind==='air'&&e.hp>0&&!(e.leashed>this.elapsed)){e.leash=t.leash;e.leashP=e.p+.25;e.leashed=this.elapsed+t.leash+4;e.hook={x:t.x,y:t.y}}
 if(t.silence&&e.role&&!e.morph){if(e.rage)e.speed/=1.8;e.morph=t.silence}
 if(t.stun&&t.n%t.stun[0]===0){const had=e.stun||0;stun(e,t.stun[1]);if(e.stun>had&&main&&t.element==='Stone')this.salvo(t,e)}
 if(t.agent){this.brew(t,e);if(t.drip&&main)for(const a of this.enemies)if(a!==e&&alive(a)&&distance(a,e)<=t.drip)this.brew(t,a)}
 if(t.gorge&&main&&e.tox>0)for(const a of this.enemies)if(a!==e&&alive(a)&&distance(a,e)<=t.gorge[0])infect(a,Math.min(e.max*.3,e.tox)*t.gorge[1]*(t.multi>1?.33:1),1+t.x+COLS*t.y)
 if(t.omen&&this.elapsed>=(t.gilt||0)&&e.hp>0&&!e.minion){t.gilt=this.elapsed+t.omen;e.gilded=Math.max(e.gilded||0,4)}
 if(t.quake&&main&&t.n%t.quake[0]===0){for(const a of this.enemies)if(alive(a)&&a.kind!=='air'&&distance(a,e)<=t.quake[1])stun(a,.6);this.casts.push({burst:true,el:'Stone',x:e.x,y:e.y,r:t.quake[1],age:0})}
 if(t.menhir&&main&&t.n%t.menhir[0]===0&&e.kind!=='air'&&e.p>1.5){const c=e.route[Math.ceil(e.p)+1],mine=t.x+COLS*t.y;if(c&&Math.ceil(e.p)+1<e.route.length-2&&!this.blocks.some(b=>b.x===c[0]&&b.y===c[1])&&this.blocks.filter(b=>b.menhir&&b.from===mine).length<2){const hp=t.menhir[1]+t.level-2;this.blocks.push({from:mine,ice:true,menhir:true,x:c[0],y:c[1],guard:false,hp,max:hp,cd:0,age:0,held:0});this.casts.push({fx6:'barricade',el:'Stone',x:c[0],y:c[1],r:.5,age:0})}}
 if(t.plague&&!e.mech)e.plague=1+t.x+COLS*t.y
 if(t.drag&&main&&!e.steady&&e.hp>0){e.drag=(t.drag+.4*(t.level-1))*grit(e)*(e.kind==='boss'&&!t.big9?.15:1);e.grit=(e.grit||0)+1;e.hook={x:t.x,y:t.y};if(t.anchor&&e.kind!=='boss'&&e.kind!=='air')e.anchor=t.anchor;if(t.snag)for(const a of this.enemies)if(a!==e&&alive(a)&&a.route===e.route&&!a.steady&&a.kind!=='boss'&&a.p<e.p&&a.p>e.p-e.drag&&!(a.drag>0)){a.drag=(a.p-e.p+e.drag)*grit(a);a.grit=(a.grit||0)+1;a.snagged=this.elapsed+.6;this.snags=(this.snags||0)+1}}
 if(t.back&&t.n%t.back[0]===0){back(e,t.back[1]);if(t.collide&&e.hp>0)this.pileUp(t,e,d)}
 if(t.exec&&e.kind!=='boss'&&e.hp>0&&e.hp<e.max*t.exec){if(t.sacrifice6||t.mourn)e.offered=t.mourn||t.sacrifice6;this.hurt(e,e.hp*2);this.gold+=this.trait('execGold')}
 if(t.flash&&e.wet>0&&e.hp>0){e.wet=0;stun(e,t.flash+.5*(t.level-1));if(e.stun>0)e.ice=true}
 else if(t.wet)this.soak(e,t.wet)
 if(t.daze&&t.n%t.daze[0]===0&&e.kind!=='boss'&&!e.steady&&e.hp>0&&!(e.fear>0)){e.fear=t.daze[1]*grit(e);e.grit=(e.grit||0)+1;if(t.panic)e.panic=t.panic}
 if(t.lantern&&e.hp>0&&!e.lantern){e.lantern={by:1+t.x+COLS*t.y,n:0,d:d*t.lantern[0]}}
 if(t.mercy&&!e.spared&&!e.minion&&e.kind!=='boss'&&e.kind!=='air'&&e.hp<e.max*t.mercy[0]&&e.p>1.5&&e.p<e.route.length-3){
  const c=e.route[Math.round(e.p)],mine=t.x+COLS*t.y;if(!this.blocks.some(b=>b.x===c[0]&&b.y===c[1])&&this.blocks.filter(b=>b.convert&&b.from===mine).length<4){const hp=t.mercy[1]+4*(t.level-1);this.blocks.push({from:mine,ice:true,convert:e.kind,x:c[0],y:c[1],guard:false,hp,max:hp,cd:0,age:0,held:0});this.hurt(e,e.hp*2);e.spared=true}}
 if(this.judge&&t.x!==undefined&&d>0){const b=this.towerAt(this.judge);if(b&&!(b.blocked>0)){if(!this.night(b))e.mark=Math.max(e.mark||0,2);else if(e.kind!=='boss'&&e.hp>0&&e.hp<e.max*(b.verge+.03*(b.level-1)))this.hurt(e,e.hp*2)}}
 if(this.bends&&t.x!==undefined&&d>0)this.bend(t,e,main)
 if(this.heaven&&t.element==='Storm'&&!this.verdict){const h=this.towerAt(this.heaven);if(h&&(h.loaded=(h.loaded||0)+1)>=h.sky-15*(h.level-1)){h.loaded=0;this.verdict=true;const had=this.source;this.source=h;for(const a of this.enemies)if(alive(a))this.hurt(a,this.power(h)*2.2*this.factor(h,a));this.source=had;this.verdict=false;this.casts.push({judge:true,el:'Storm',x:h.x,y:h.y,r:9,age:0})}}
 if(t.boost?.tint&&t.x!==undefined&&d>0&&!t.mute)this.tint18(t,e,d,main)
 const key=1+t.x+COLS*t.y
 if(t.mad&&main&&e.kind!=='boss'&&!e.steady&&e.hp>0&&!(e.mad>0)){e.mad=(t.mad[0]+.5*(t.level-1))*grit(e);e.madBy=key;e.grit=(e.grit||0)+1}
 if(t.charged&&e.hp>0){e.charge=3;e.chargeBy=key}
 if(t.hasten)e.hasty=1.4
 if(t.feathers){e.quills=(e.quills||0)+1;e.quillBy=key}
 if(t.verdict&&!(e.verdict>0)&&e.hp>0){e.verdict=t.verdict[0];e.tally=0;e.verdictBy=key}
 if(t.fear&&e.kind!=='boss'&&!e.steady&&e.hp>0&&e.hp<e.max*t.fear[0]&&!(e.fear>0)){e.fear=t.fear[1]*grit(e);e.grit=(e.grit||0)+1}
 if(t.petrify&&main&&t.n%t.petrify[0]===0&&e.kind!=='boss'&&e.hp>0){stun(e,t.petrify[1]+.5*(t.level-1));if(e.stun>0)e.stone=true}
 if(t.sink&&e.kind!=='boss'&&e.hp>0){e.sunk=(e.sunk||0)+1;e.sinkAt=(t.sink-(t.level-1))*(e.champion?2:1);if(e.sunk>=e.sinkAt)this.hurt(e,e.hp*2)}
 if(t.title6==='sky'&&d>0&&e.hp>0&&(e.kind==='air'&&!(e.lift>0)||e.flew>0)){if(!e.pulled)this.casts.push({fx6:'skyfall',el:t.element,x:e.x,y:e.y,r:.7,age:0});if(e.kind==='air'){e.kind='normal';e.ground='air'}e.flew=Math.max(e.flew||0,2);e.pulled=true}
 if(t.ground&&e.kind==='air'&&!(e.lift>0)&&e.hp>0){e.kind='normal';e.ground='air';e.flew=t.ground+(t.level-1)}
 if(t.toss&&main&&t.n%t.toss[0]===0&&e.kind!=='boss'&&!e.steady&&!(e.lift>0)&&!(e.flew>0)&&e.hp>0)this.raiseUp(e,t.toss[1],0,key-1)
 if(t.critStun&&t.lucky)stun(e,t.critStun)
 if(t.fling&&main&&e.lift>0)e.flung=t.fling
 if(t.element==='Wind')this.gust(t,e)
 else if(t.element==='Arcane')this.rune(t,e)
 else if(t.element==='Storm')this.charge(t,e,main)
}
// Slow, wading and wet do not multiply: the strongest counts, being soaked comes on top.
pace(e){return (this.map===2&&this.land>1&&e.kind!=='air'&&!e.steady&&bends.has(Math.round(e.x)+','+Math.round(e.y))?.7:1)*Math.min(e.slow?.55-this.trait('slowDeep')-.03*Math.min(5,e.cold||0):1,e.wading>0?1-e.wade:1)*(e.wet>0&&!e.steady?(.85-this.trait('wetSlow'))*(e.kind!=='air'&&this.current?.[Math.round(e.x)+','+Math.round(e.y)]?drift:1):1)}
raiseUp(e,time,d,by){e.ground=e.kind;e.kind='air';e.lift=time*(1+this.trait('aloft'))*grit(e);e.high=e.lift;e.grit=(e.grit||0)+1;e.drop=d;e.dropBy=by;e.buoy=false}
sees(t,e){return e.bare>0||!(e.veiled&&!(e.revealed||e.seen>0)&&!t.reveal&&distance(t,e)>1.7)&&!(e.role==='Cloak'&&!e.revealed&&!e.morph&&e.age<5&&!t.reveal)}
dragon(route,d,from,bites=1){const p=route.length-1.05;this.effects.push({kind:'dragon',route,p,left:60,age:0,next:.2,bites,hit:[],d,from,...spotOn(route,p)})}
sunrise(t,first){
 this.dawnLeft=0;const l=t.level-1,d=this.power(t),had=this.source;this.source=t;this.casts.push({sunrise:true,el:'Light',x:first.x,y:first.y,r:9,age:0})
 first.p=0;first.tox=0
 for(const e of this.enemies)if(alive(e)){this.strike(t,e,d*2,false);e.mark=Math.max(e.mark||0,6);if(e.kind!=='boss'&&!e.steady&&e!==first)e.fear=t.dawn+l}
 this.source=had
}
// Road tiles the thorns have claimed: the closest ones to their tower first.
thorns(t){return [...this.pathSet].map(k=>k.split(',').map(Number)).map(([x,y])=>[x,y,Math.hypot(x-t.x,y-t.y)]).sort((a,b)=>a[2]-b[2]||a[0]-b[0]||a[1]-b[1]).slice(0,t.grown||4)}
icy(t,e){return e.route.length-1-e.p<(t.frozen||0)}
dragonAt(c=this.clock){return {x:8+6.6*Math.cos(c*.5),y:5.4+3.2*Math.sin(c*.5)}}
// What an ultimate does all the time, beside its attacks.
reign(t,dt){
 const l=t.level-1
 if(t.glaciate)t.frozen=Math.min(60,(t.frozen||0)+dt/t.glaciate)
 if(t.sun)t.hot=(t.hot||0)+dt
 if((t.pulse2=(t.pulse2||0)-dt)>0)return
 t.pulse2=t.circle||.5;const d=this.power(t),list=this.enemies.filter(alive);if(!list.length)return
 this.source=t
 if(t.sun){const heat=Math.min(4,1+t.hot/12);for(const e of list){this.strike({...t,burn:null,n:1,mute:true},e,d*(t.sun+.1*l)*heat*.5,false);e.scorched=true}}
 if(t.glaciate)for(const e of list)if(e.kind!=='air'&&this.icy(t,e)){this.strike({...t,n:1,mute:true},e,d*.1,false);if((e.onIce=(e.onIce||0)+.5)>=3){e.onIce=0;stun(e,1.2);if(e.stun>0)e.ice=true}}
 if(t.vines){const on=new Set(this.thorns(t).map(([x,y])=>x+','+y));for(const e of list)if(e.kind!=='air'&&on.has(Math.round(e.x)+','+Math.round(e.y))){infect(e,d*.55,1+t.x+COLS*t.y);if(!e.steady){e.wade=Math.max(e.wading>0?e.wade||0:0,.25);e.wading=.6}}}
 if(t.circle){
  let best=list[0],n=0;for(const a of list){const k=list.reduce((k,b)=>k+(distance(a,b)<=1.4?1:0),0);if(k>n){n=k;best=a}}
  const {x,y}=best,from=this.dragonAt();for(const e of list)if(distance(e,{x,y})<=1.4)this.strike(t,e,d*.75,false)
  this.fires.push({x,y,time:2.5,dps:d*.12,from:t.x+COLS*t.y});this.casts.push({breath:true,el:'Jade',x,y,tx:from.x,ty:from.y,r:1.4,age:0})
 }
 this.source=null
}
// Rites of the triples: true when the rite was cast.
rite(t){
 const range=t.ultimate?99:this.rangeOf(t),l=t.level-1,d=this.power(t),near=this.enemies.filter(a=>alive(a)&&reach(t,a)&&distance(t,a)<=range),lead=near.slice().sort((a,b)=>b.p-a.p)[0]
 if(!lead)return false
 const send=(kind,e,ahead,more)=>{const p=Math.min(e.route.length-1.01,e.p+ahead);this.effects.push({kind,route:e.route,p,age:0,next:.1,hit:[],d,from:t.x+COLS*t.y,...spotOn(e.route,p),...more})}
 switch(t.rite[0]){
 case 'skyhook':{let n=3+l;for(const e of near.filter(e=>e.kind!=='boss'&&e.kind!=='air'&&!e.steady&&!(e.lift>0)&&!(e.flew>0)).sort((a,b)=>distance(a,lead)-distance(b,lead))){if(n--<=0)break;this.raiseUp(e,t.zaps[0],0,t.x+COLS*t.y);this.casts.push({fx6:'updraft',el:'Wind',x:e.x,y:e.y,r:.6,age:0})}if(n===3+l)return false;break}
 case 'trade':{const list=near.filter(e=>e.kind!=='boss'&&!e.minion),share=e=>e.hp/e.max;let any=false
  for(let i=0;i<t.trade+l;i++){const e=list.filter(e=>e.hp>0).sort((a,b)=>b.hp-a.hp)[0],a=list.filter(a=>a!==e&&a.hp>0).sort((a,b)=>share(a)-share(b))[0];if(!e||!a||share(e)-share(a)<.25)break
   const low=Math.max(.12,share(a)),high=share(e);a.hp=Math.min(a.max,a.max*high);this.hurt(e,e.hp-e.max*low);list.splice(list.indexOf(e),1);list.splice(list.indexOf(a),1);any=true;this.casts.push({fx6:'trade',el:'Arcane',x:e.x,y:e.y,tx:a.x,ty:a.y,r:.6,age:0})}
  if(!any)return false;break}
 case 'fence':send('fence',lead,1.3,{left:t.fence[0]+l});break
 case 'sand':send('sand',lead,.8,{left:t.sand[1]+l});break
 case 'aurora':{const from=t.x+COLS*t.y;if(this.effects.some(q=>q.kind==='aurora'&&q.from===from))return false;const route=this.routes[0],p=route.length-1.1;this.effects.push({kind:'aurora',lane:0,dir:-1,route,p,left:1e6,age:0,next:.3,d,from,...spotOn(route,p)});break}
 case 'shade':{const e=near.filter(e=>!(e.shade>0)&&!e.minion).sort((a,b)=>b.hp-a.hp)[0];if(!e)return false;e.shade=t.shade+l;e.sx=e.x;e.sy=e.y;this.casts.push({fx6:'shade',el:'Shadow',x:e.x,y:e.y,r:.6,age:0});break}
 case 'glacier':send('glacier',lead,.8,{left:20,end:Math.max(0,lead.p-t.slide-2*l)});break
 case 'portal':send('portal',lead,1.1,{left:t.open+l});break
 case 'stasis':this.stasis=t.halt+.5*l;this.casts.push({halt:true,el:'Arcane',x:t.x,y:t.y,r:9,age:0});break
 case 'march':{const e=near.filter(a=>a.kind!=='air').sort((a,b)=>b.p-a.p)[0]||lead,p=e.route.length-1.6,hp=[26,40,60][l];this.effects.push({kind:'march',route:e.route,p,men:t.column+2*l,hp,max:hp,left:90,age:0,next:.3,d,from:t.x+COLS*t.y,...spotOn(e.route,p)});break}
 case 'chasm':{const e=near.filter(a=>a.kind!=='air'&&a.p<a.route.length-4).sort((a,b)=>b.p-a.p)[0];if(!e)return false;send('chasm',e,1.4,{left:11,room:t.chasm+2*l});break}
 case 'hurricane':{const p=lead.route.length-1.2;this.effects.push({kind:'hurricane',route:lead.route,p,left:60,age:0,hit:[],held:[],room:t.eye+2*l,d,from:t.x+COLS*t.y,...spotOn(lead.route,p)});break}
 case 'leviathan':{
  const e=near.sort((a,b)=>b.hp-a.hp)[0],side=e.y<MID?-1.6:ROWS+.6;this.casts.push({maw2:true,el:'Water',x:e.x,y:e.y,tx:e.x+(e.x<8?1.2:-1.2),ty:side,r:1.4,age:0});this.effects.push({kind:'serpent',x:e.x,y:e.y,tx:e.x+(e.x<8?1.2:-1.2),ty:side,left:1.5,age:0,from:t.x+COLS*t.y,d})
  if(e.kind==='boss')this.strike(t,e,d*t.prey,false);else this.hurt(e,e.hp*3);break}
 case 'tide':this.tide=t.ebb+l;this.casts.push({flood:true,el:'Water',x:8,y:MID,r:12,age:0});break
 case 'typhoon':if(this.effects.some(q=>q.kind==='typhoon'&&q.from===t.x+COLS*t.y))return false;this.effects.push({kind:'typhoon',x:t.x,y:t.y,size:t.typhoon[0],left:1e6,age:0,next:.3,from:t.x+COLS*t.y,d});break
 case 'decree':this.decree=t.decree[0]+l;this.emperor=t.decree[1];this.casts.push({halt:true,el:'Light',x:t.x,y:t.y,r:9,age:0,gold:true});break
 case 'transmute':{const e=near.filter(e=>e.kind!=='boss'&&!e.minion).sort((a,b)=>b.hp-a.hp)[0];if(!e)return false;e.reward*=t.transmute+l;this.casts.push({gild:true,el:'Jade',x:e.x,y:e.y,tx:t.x,ty:t.y,r:.8,age:0});this.hurt(e,e.hp*3);break}
 }
 return true
}
// Caster towers do not shoot. They cast one spell on the best targets.
spell(t,list,d){
 const level=t.level||1,show=(e,r=.6)=>this.casts.push({soft:true,el:t.element,x:e.x,y:e.y,r,age:0})
 if(t.spell==='hex'){
  const pick=list.filter(e=>e.kind!=='boss'&&!e.mech&&!(e.morph>0)).sort((a,b)=>b.hp-a.hp).slice(0,t.prey6);if(!pick.length)return false
  for(const e of pick){if(e.rage)e.speed/=1.8;e.morph=t.last+level-1;e.hexed=true;e.hexBy=keyOf(t);e.blight=Math.max(e.blight||0,e.morph);show(e)}
 }else if(t.spell==='flare'){
  const pick=list.filter(e=>!(e.mark>1)).sort((a,b)=>b.hp-a.hp).slice(0,t.prey6+level-1);if(!pick.length)return false
  for(const e of pick){e.mark=Math.max(e.mark||0,t.last);e.revealed=true;if(t.glass9)e.glass9=keyOf(t);if(t.glare&&e.role&&!e.morph&&e.kind!=='boss'){if(e.rage)e.speed/=1.8;e.morph=t.glare}show(e)}
 }else if(t.spell==='rewind'){
  const pick=list.filter(e=>!e.steady&&e.p>2).sort((a,b)=>b.p-a.p).slice(0,t.prey6);if(!pick.length)return false
  for(const e of pick){show(e);back(e,t.last+.5*(level-1));if(t.pause)stun(e,t.pause);if(t.relive&&e.recent>0){const n=e.recent*t.relive;e.recent=0;this.hurt(e,n)}}
  if(t.borrow9)this.hurry9(t,this.rangeOf(t),...t.borrow9)
 }else if(t.spell==='devour'){
  const best=(a,b)=>b.hp-a.hp,e=t.bite9&&list.find(e=>e.kind==='boss')||list.filter(e=>e.kind!=='boss').sort(best)[0]||list.sort(best)[0]
  this.casts.push({maw:true,el:t.element,x:e.x,y:e.y,tx:t.x,ty:t.y,r:.6,age:0})
  if(e.kind==='boss'){this.strike(t,e,d);if(t.bite9)this.hurt(e,Math.max(0,e.hp)*t.bite9)}
  else{if(e.champion)t.full=true;const n=e.hp;this.hurt(e,e.hp*2);if(t.spit){for(const a of list)if(a!==e&&alive(a)&&distance(a,e)<=1.6)this.hurt(a,n*t.spit);this.casts.push({burst:true,el:'Shadow',x:e.x,y:e.y,r:1.2,age:0})}}
  if(t.offering&&e.kind!=='air'){const k=Math.round(e.x)+','+Math.round(e.y);if(this.pathSet.has(k))this.erupt(k,t)}
 }else if(t.spell==='geyser'){
  let best=list[0],n=0;for(const a of list){const k=list.reduce((k,b)=>k+(distance(a,b)<=t.geyser[0]?1:0),0);if(k>n){n=k;best=a}}
  this.casts.push({jet:true,el:'Water',x:best.x,y:best.y,r:t.geyser[0],age:0});if(t.puddle)this.fires.push({x:best.x,y:best.y,time:t.puddle,dps:0,puddle:true})
  for(const e of list)if(distance(e,best)<=t.geyser[0]){this.strike(t,e,d);if(e.hp>0&&e.kind!=='boss'&&e.kind!=='air'&&!e.steady&&!(e.lift>0)&&!(e.flew>0))this.raiseUp(e,t.geyser[1],0,t.x+COLS*t.y)}
  for(let i=1;i<=(t.chain9||0);i++)if(best.p-i*1.7>0)this.effects.push({kind:'geyser9',left:.35*i,age:0,from:t.x+COLS*t.y,d:d*.7,...spotOn(best.route,best.p-i*1.7)})
 }else if(t.spell==='surf'){
  const queue=list.sort((a,b)=>b.p-a.p);for(const e of t.twin&&queue.length>1?[queue[0],queue.at(-1)]:[queue[0]]){const p=Math.min(e.route.length-1.01,e.p+.8),w=t.ferry&&this.whirl?this.whirlOn(e.route,p,t.surf+level+2):null;this.effects.push({kind:'surf',route:e.route,p,ferry:w!==null,end:w!==null&&!t.tide9?w:Math.max(0,p-(t.surf+level)*(t.tide9?2:1)),left:9,age:0,next:0,hit:[],from:t.x+COLS*t.y,d,...spotOn(e.route,p)})}
 }else if(t.spell==='downpour'){
  this.effects.push({kind:'downpour',x:8,y:MID,left:t.down,age:0,next:.2,from:t.x+COLS*t.y,d})
 }else if(t.spell==='dragon'){
  let e=list.sort((a,b)=>b.p-a.p)[0];if(t.keen){const on=r=>this.enemies.reduce((n,a)=>n+(alive(a)&&a.route===r?1:0),0);e=this.enemies.filter(alive).sort((a,b)=>on(b.route)-on(a.route)||b.p-a.p)[0]}const other=this.routes.find(r=>r!==e.route)||e.route;this.dragon(e.route,d,t.x+COLS*t.y,level);if(t.twin)this.dragon(other,d,t.x+COLS*t.y,level);if(t.old9){const a=this.enemies.filter(alive).sort((a,b)=>b.hp-a.hp)[0];this.effects.push({kind:'old9',x:t.x,y:t.y,at:a.id,left:9,age:0,next:.5,bites:t.old9,d,from:t.x+COLS*t.y})}
 }else if(t.spell==='weigh'){
  const pick=list.sort((a,b)=>b.hp-a.hp).slice(0,t.prey6);for(const e of pick){this.casts.push({weigh:true,el:'Jade',x:e.x,y:e.y,r:.7,age:0});const took=e.hp*(t.weigh+.06*(level-1))*(e.kind==='boss'&&!(t.heavy9&&!e.weighed9)?.2:1);if(t.heavy9&&e.kind==='boss')e.weighed9=true;this.hurt(e,took);if(t.hush&&e.role&&!e.morph&&e.kind!=='boss'){if(e.rage)e.speed/=1.8;e.morph=t.hush}if(t.pour){const w=this.enemies.filter(a=>a!==e&&alive(a)&&distance(t,a)<=this.rangeOf(t)).sort((a,b)=>a.hp-b.hp)[0];if(w)this.hurt(w,took*t.pour)}}
 }else if(t.spell==='master'){
  const sum=this.towers.reduce((n,b)=>n+(b!==t&&b.damage&&distance(b,t)<=2.2?b.waveDamage||0:0),0),blow=(sum-(t.loaded||0))*(t.insight+.1*(level-1));if(blow<=0)return false
  t.loaded=sum;const e=list.sort((a,b)=>b.hp-a.hp)[0];this.casts.push({fist:true,el:'Jade',x:e.x,y:e.y,tx:t.x,ty:t.y,r:1,age:0});this.hurt(e,blow);if(t.learn&&e.hp>0)this.lesson(t,e,blow);if(t.lesson9)for(const b of this.towers)if(b!==t&&b.damage&&distance(b,t)<=2.2)b.s9={...b.s9,twice:true}
 }else if(t.spell==='freeze'){
  this.casts.push({soft:true,el:t.element,x:t.x,y:t.y,r:this.rangeOf(t),age:0})
  for(const e of list){this.strike(t,e,d);stun(e,t.last+.4*(level-1));if(e.stun>0)e.ice=true;if(t.second9&&!e.steady&&e.kind!=='boss')e.relapse9=[e.stun+.7,(t.last+.4*(level-1))*t.second9,keyOf(t)];if(t.bite)this.hurt(e,e.max*(e.kind==='boss'?.01:t.bite))}
 }else if(t.spell==='twister'){
  for(let turn=t.twin?2:1;turn>0;turn--){
   let best=list[0],n=0;for(const a of list){const k=list.reduce((k,b)=>k+(distance(a,b)>t.lift[0]?0:b.steady||b.lift>0?.2:1),0);if(k>n){n=k;best=a}}
   const time=(t.lift[1]+.4*(level-1))*(1+this.trait('aloft'));this.effects.push({kind:'twister',x:best.x,y:best.y,left:time+(t.eye9||0),age:0,from:t.x+COLS*t.y,...(t.wander?{route:best.route,p:best.p,d,hit:[]}:{})})
   for(const e of list)if(distance(e,best)<=t.lift[0]&&!(e.spun===t.n&&turn===1)){
    e.spun=t.n;if(e.kind!=='boss'&&!e.steady&&!(e.lift>0)&&!(e.flew>0))this.raiseUp(e,t.lift[1]+.4*(level-1),d,t.x+COLS*t.y)
    this.strike(t,e,d)
   }
  }
 }else if(t.spell==='lava'||t.spell==='boulder'){
  const queue=list.sort((a,b)=>b.p-a.p),lava=t.spell==='lava',aim=queue[0],at=spotOn(aim.route,Math.min(aim.route.length-1.01,aim.p+.6))
  if(t.vent9){this.fires=this.fires.filter(f=>!(f.vent9&&f.from===t.x+COLS*t.y));this.fires.unshift({x:at.x,y:at.y,time:t.lava[1],dps:d*t.lava[2]*t.vent9,from:t.x+COLS*t.y,lava:true,vent9:true});this.warm(t,at.x,at.y,4)}
  else
  for(const e of t.twin&&queue.length>1?[queue[0],queue.at(-1)]:[queue[0]]){const p=Math.min(e.route.length-1.01,e.p+.6),q=spotOn(e.route,p)
   this.effects.push({kind:t.spell,route:e.route,p,next:p,end:Math.max(0,p-(lava?t.lava[0]:t.roll)-(level-1)),left:9,age:0,from:t.x+COLS*t.y,d,hit:[],x:q.x,y:q.y})}
  this.shots.push({x:t.x,y:t.y,tx:at.x,ty:at.y,age:0,color:t.color,kind:t.kind})
 }else if(t.spell==='cloud'||t.spell==='hole'){
  const size=t.cloud?.[0]||t.hole[0];let best=list[0],n=0;for(const a of list){const k=list.filter(b=>distance(a,b)<=size).length;if(k>n){n=k;best=a}}
  const cloud=t.spell==='cloud';this.effects.push({kind:t.spell,id:this.dice=((this.dice||0)+1)>>>0,x:cloud?t.x:best.x,y:cloud?t.y:best.y,left:cloud?t.cloud[1]:t.hole[1],age:0,next:.2,from:t.x+COLS*t.y,d,...(t.drift9?{route:best.route,p:best.p}:{})})
  if(cloud&&t.twin)this.effects.push({kind:'cloud',second:true,id:this.dice=((this.dice||0)+1)>>>0,x:t.x+.4,y:t.y,left:t.cloud[1],age:0,next:.4,from:t.x+COLS*t.y,d})
 }else if(t.spell==='creep'||t.spell==='orb'||t.spell==='roam'){
  const e=list.sort((a,b)=>b.p-a.p)[0],p=Math.min(e.route.length-1.01,e.p+.4),at=spotOn(e.route,p)
  this.effects.push({kind:t.spell,route:e.route,p,left:t.spell==='creep'?9:(t.orb||t.roam)[1],age:0,next:t.spell==='creep'?.25:.1,shells:t.creep?t.creep[0]+level-1:0,from:t.x+COLS*t.y,d,x:at.x,y:at.y})
  this.shots.push({x:t.x,y:t.y,tx:at.x,ty:at.y,age:0,color:t.color,kind:t.kind})
 }else if(t.spell==='erupt'){
  const road=[...this.pathSet].map(k=>k.split(',').map(Number)).filter(([x,y])=>Math.hypot(x-t.x,y-t.y)<=this.rangeOf(t)),busy=road.filter(([x,y])=>list.some(e=>Math.hypot(e.x-x,e.y-y)<1.2))
  for(let i=t.erupt[0]+2*(level-1);i>0;i--){const from=busy.length&&i%2?busy:road,[x,y]=from[Math.floor(this.die()*from.length)];this.bombs.push({x,y,time:.45+.16*(i%6),blast:d,radius:t.erupt[1],strike:d,from:1+t.x+COLS*t.y})}
 }else{
  let best=null,n=0;for(const a of list){const k=list.filter(b=>distance(a,b)<=t.rain[0]).length;if(k>n){n=k;best=a}}
  this.storms.push({x:best.x,y:best.y,left:t.rain[1]*2,next:0,d,from:t.x+COLS*t.y})
 }
 return true
}
// 2: hit from the other side a moment ago, 1: hit by someone else.
angle6(t,e){let v=0;const own=Math.atan2(t.y-e.y,t.x-e.x),key=t.x+COLS*t.y;for(const s of e.sides)if(s.until>this.elapsed&&s.key!==key){const d=Math.abs(s.a-own);v=Math.max(v,Math.min(d,2*Math.PI-d)>=2.09?2e8:1e8)}return v}
// Everyone a jet or a fan of flame would hit if it were aimed at e.
swath(t,e,list,range){
 if(t.fan){const own=Math.atan2(e.y-t.y,e.x-t.x);return list.filter(a=>{const d=Math.abs(Math.atan2(a.y-t.y,a.x-t.x)-own);return Math.min(d,2*Math.PI-d)<=t.fan})}
 const l=Math.hypot(e.x-t.x,e.y-t.y)||1,far={x:t.x+(e.x-t.x)/l*(range+.5),y:t.y+(e.y-t.y)/l*(range+.5)}
 return this.enemies.filter(a=>alive(a)&&reach(t,a)&&lineDistance(a,t,far)<.5)
}
fire(t){
 const range=this.rangeOf(t)
 if(t.stand){if(this.blocks.filter(b=>b.from===t.x+COLS*t.y).length<this.crewOf(t)&&this.post(t)){const b=this.blocks.at(-1);t.cd=t.squad?1.5:0}return false}
 if(t.mode==='hold'){
  const held=this.enemies.filter(a=>alive(a)&&reach(t,a)&&!a.steady&&distance(t,a)<=range).sort((a,b)=>b.p-a.p).slice(0,t.many||1)
  for(const e of held){if(t.iron9&&e.kind==='boss'){const v=t.hold*grit(e);if(v>(e.stun||0)){e.stun=v;e.grit=(e.grit||0)+1}}else stun(e,t.hold);if(t.bait)e.bait=t.bait;this.salvo(t,e);if(this.trait('bones'))this.break(e);this.casts.push({soft:true,el:t.element,x:e.x,y:e.y,r:.6,age:0})}
  return held.length>0
 }
 if(t.mode==='grasp'){
  const list=this.enemies.filter(a=>alive(a)&&this.sees(t,a)&&distance(t,a)<=range),held=list.filter(e=>e.arm===1+t.x+COLS*t.y&&e.crush>0),free=t.arms+(t.level||1)-1-held.length
  for(const e of list.filter(e=>!(e.crush>0)&&!(e.freed===1+t.x+COLS*t.y)).sort((a,b)=>b.p-a.p).slice(0,Math.max(0,free))){e.arm=1+t.x+COLS*t.y;e.crush=t.squeeze*(e.kind==='boss'?1:grit(e));if(e.kind!=='boss')e.freed=e.arm;e.grit=(e.grit||0)+1;e.hold={x:t.x,y:t.y};held.push(e)}
  if(!held.length)return false
  t.n++;const d=this.power(t),big=t.grip9?held.slice().sort((a,b)=>b.hp-a.hp)[0]:null,idle=t.arms+(t.level||1)-1-held.length;for(const e of held){if(t.grip9&&e.kind==='boss'&&!e.clasped9?.includes(keyOf(t))){e.clasped9=[...(e.clasped9||[]),keyOf(t)];e.clasp9=t.squeeze}this.strike(t,e,d*(e===big?1+Math.max(0,idle):1))}return true
 }
 if(t.mode==='mine'){
  const from=t.x+COLS*t.y;const great=t.great9&&!this.mines.some(m=>m.from===from&&m.great9);if(!great&&this.mines.filter(m=>m.from===from&&!m.great9).length>=t.mines)return false
  const free=[...this.pathSet].map(k=>k.split(',').map(Number)).filter(([x,y])=>Math.hypot(x-t.x,y-t.y)<=range&&!this.mines.some(m=>m.x===x&&m.y===y))
  if(!free.length)return false
  const [x,y]=free[Math.floor(this.die()*free.length)];this.mines.push({x,y,from,...(great?{great9:this.elapsed+1e-3}:{})});return true
 }
 const list=this.enemies.filter(a=>alive(a)&&reach(t,a)&&(t.tunnel&&a.agents?.spore>0||this.sees(t,a)&&(distance(t,a)<=range+(t.haunter&&this.curse(a.x,a.y)?t.haunter:0)||a.shade>0&&Math.hypot(a.sx-t.x,a.sy-t.y)<=range))&&!(t.near&&distance(t,a)<t.near))
 if(t.jets){const on=list.filter(a=>Math.min(Math.abs(a.x-t.x),Math.abs(a.y-t.y))<t.jets||t.eight9&&Math.abs(Math.abs(a.x-t.x)-Math.abs(a.y-t.y))<t.jets*1.41);list.length=0;list.push(...on)}
 if(!list.length)return false
 t.n++;const luck=t.cloud?1:this.luck(t);t.dice6=luck;t.lucky=luck>2;let d=this.power(t)*luck
 if(t.ley)d*=1+this.mana/100
 if(t.aftertone&&t.toned){d*=t.aftertone;t.toned=false}
 if(t.arsenal)d+=(t.arsenal+.1*(t.level-1))*this.towers.reduce((n,b)=>n+(b!==t&&b.damage?this.power(b):0),0)
 if(t.charge){const n=(t.idle||0)*t.charge[0];d*=1+Math.min(t.charge[1],n);if(!t.overload||n>=t.charge[1]-1e-6){t.idle=0;t.surged=!!t.overload}}
 if(t.side9&&t.level>2)d*=this.ready9(t,list)
 if(t.mode==='cast')return this.spell(t,list,d)
 if(t.mana&&t.n%t.mana===0)this.mana=Math.min(this.cap,this.mana+1)
 if(t.swap&&this.elapsed>=(t.beat||0)){
  const e=list.filter(e=>e.kind!=='boss'&&!e.steady&&!(e.lift>0)).sort((a,b)=>b.p-a.p)[0],z=e&&this.enemies.filter(a=>alive(a)&&a.route===e.route).sort((a,b)=>a.p-b.p)[0]
  if(e&&z!==e&&e.p-z.p>1){this.casts.push({leap:true,el:'Arcane',x:z.x,y:z.y,tx:e.x,ty:e.y,r:.6,age:0});back(e,e.p-z.p);t.beat=this.elapsed+t.swap-(t.level-1)}
 }
 if(t.wakeall&&t.n%t.wakeall===0){let any=false;for(const e of this.enemies)if(alive(e)&&e.kind!=='air'&&!e.steady&&distance(t,e)<=range&&this.curse(e.x,e.y)){any=true;this.grasp6(e,this.curse(e.x,e.y)>1?.9:.6)}if(any)this.casts.push({fx6:'toll',el:'Shadow',x:t.x,y:t.y,r:range,age:0})}
 if(t.mode==='pulse'){for(const e of list)this.strike(t,e,d);this.casts.push({soft:true,el:t.element,x:t.x,y:t.y,r:range,age:0})
  if(t.resound)for(const b of this.towers.filter(b=>b!==t&&distance(b,t)<=6).sort((a,b)=>distance(a,t)-distance(b,t)).slice(0,t.resound)){for(const e of this.enemies)if(alive(e)&&distance(e,b)<=range&&!list.includes(e))this.strike(t,e,d*.5,false);this.casts.push({fx6:'echo',el:'Jade',x:b.x,y:b.y,r:range,age:0})}
  return true}
 const usual=t.global||t.prey9||t.converge9?'strong':t.cull?'weak':'first',q=t.priority||usual,rank=a=>q==='strong'?a.hp:q==='weak'?-a.hp:q==='last'?-a.p:a.p
 const pref=a=>t.aim===a.id?1e12:q!==usual?0:(a.bait>0?1e10:0)+(t.airX&&a.kind==='air'||t.bossX>1&&a.kind==='boss'?1e9:0)+(t.seek&&!(a.agents?.[t.agent]>0)?1e8:0)+(t.stoke&&a.kind!=='air'&&this.heatAt(a.x,a.y)>=hotAt?1e8:0)+(t.brink&&!a.ice?1e8*Math.min(1,(a.cold||0)/this.coldNeed(a)):0)+(t.tuning&&this.nearlyUp(t,a)?1e8:0)+(t.gorge?1e6*Math.min(1,(a.tox||0)/a.max)+(a.tox>0?1e5:0):0)+(t.flank&&a.sides?this.angle6(t,a):0)+(t.bracket&&t.spot&&distance(a,t.spot)<1?1e8:0)+(t.ramp&&(t.lock===a.id||t.locks&&a.id in t.locks)?5e8:0)-(t.rove&&a.licked?.[1+t.x+COLS*t.y]?1e6+a.licked[1+t.x+COLS*t.y]-t.n:0)+(t.flame||t.fan?1e6*this.swath(t,a,list,range).length:0)+(t.vsMark&&a.mark>0?1e5:0)-(a.kept?1e9:0)+(t.deck9&&a.kind==='air'?1e9:0)+(t.ray9&&t.s9.ray===a.id?1e8:0)+(t.crowds?1e8*this.enemies.reduce((n,b)=>n+(alive(b)&&reach(t,b)&&distance(a,b)<=t.splash[0]?1:0),0):0)
 {const score=new Map(list.map(a=>[a,rank(a)+pref(a)]));list.sort((a,b)=>score.get(b)-score.get(a))}t.aim=0;t.hits6=0
 if(t.focus){
  const held=list.find(a=>a.id===t.lock)||(t.eye2?list.slice().sort((a,b)=>distance(a,t.eye2)-distance(b,t.eye2))[0]:list[0])
  list.splice(list.indexOf(held),1);list.unshift(held);t.lock=held.id;t.eye2={x:held.x,y:held.y};d*=1+Math.min(t.focus[1]+l1(t),(t.loaded||0)*t.focus[0])
 }
 if(t.bracket){const e=list[0];if(t.spot&&distance(e,t.spot)<1.05){t.zeroed=Math.min(t.bracket[1],(t.zeroed||0)+t.bracket[0]);d*=1+t.zeroed}else{t.zeroed=0;t.spot={x:e.x,y:e.y}}}
 if(t.fortune&&this.gamble(t,list[0],d)&&!alive(list[0]))return true
 const targets=t.converge9?Array(t.multi).fill(list[0]):list.slice(0,t.storeys?this.floorsOf(t):t.multi||1),own=targets.length;if(t.focusfire)for(let i=own;i<t.multi;i++)targets.push(targets[i%own])
 for(const [i,e] of targets.entries()){
  if(i>=own&&!alive(e))continue
  let n=i<own?d:d*t.focusfire
  if(t.sure9&&t.dice6<t.sure9&&(e.kind==='boss'||e.champion))n=this.power(t)*t.sure9
  if(t.ramp&&t.multi>1){const q=t.locks||{};if(!i)t.fresh6={};const v=e.id in t.fresh6?t.fresh6[e.id]:e.id in q?Math.min(t.ramp[1],q[e.id]+t.ramp[0]):(t.carry||0)*Math.max(0,...Object.values(q));t.fresh6[e.id]=v;n*=1+v;if(i===targets.length-1){t.locks=t.fresh6;delete t.fresh6}}
  else if(t.ramp){t.ramped=t.lock===e.id?Math.min(t.ramp[1],t.ramped+t.ramp[0]):t.ramped*(t.carry||0);if(t.known&&this.dejaOf(e)>0)t.ramped=Math.max(t.ramped,t.known*t.ramp[1]);t.lock=e.id;n*=1+t.ramped}
  const {x,y}=e.shade>0&&distance(t,e)>range?{x:e.sx,y:e.sy}:e
  if(!t.focus)this.shots.push({x:t.x,y:t.y,tx:x,ty:y,age:0,color:t.color,kind:t.kind})
  const lane=t.flame||t.fan?this.swath(t,e,list,range):null
  this.strike(t,e,n)
  if(lane)for(const a of lane)if(a!==e&&alive(a)){t.hits6++;this.strike(t,a,n,false)}
  if(t.torch&&!(e.torch>0)&&e.hp>0){e.torch=t.torch[0];e.torchBy=keyOf(t);e.fuel=1;e.heat62=n}
  if(t.tether)this.tie(t,e,n)
  if(t.lode)this.tear(t,e,n)
  if(t.seal&&!e.seal&&e.hp>0&&!(e.sealRest>this.elapsed))e.seal={by:keyOf(t),els:[],d:n,until:this.elapsed+t.seal[0]}
  if(t.bubble&&i===0&&t.n%t.bubble[0]===0&&e.hp>0&&e.kind!=='boss'&&!e.steady&&!(e.bubble>0)&&!(e.lift>0)&&this.enemies.filter(a=>a.bubble>0&&a.bubbleBy===keyOf(t)).length<2+t.level){e.bubble=t.bubble[1]*grit(e);e.grit=(e.grit||0)+1;e.pops=6;e.bubbleBy=keyOf(t)}
  if(t.ricochet)this.bounce(t,e,n,x,y)
  if(t.surge)for(const a of this.enemies)if(a!==e&&a.wet>0&&alive(a)){this.strike(t,a,n*t.surge,false);this.shots.push({x,y,tx:a.x,ty:a.y,age:0,color:t.color,kind:'chain',hop:true})}
  if(t.embers&&e.kind!=='air')for(const i of [-1,1]){const at=spotOn(e.route,Math.max(0,Math.min(e.route.length-1.01,e.p+i)));this.warm(t,at.x,at.y)}
  if(t.homing){const l=Math.hypot(x-t.x,y-t.y)||1,ex=t.x+(x-t.x)/l*(range+.5),ey=t.y+(y-t.y)/l*(range+.5);this.effects.push({kind:'firebird',sx:ex,sy:ey,x:ex,y:ey,left:1,age:0,hit:[],from:t.x+COLS*t.y,d:n*t.homing})}
  if(t.flyby&&t.n%t.flyby===0&&e===targets[0])this.effects.push({kind:'flyby',route:e.route,p:e.p+.3,end:Math.max(0,e.p-6),left:5,age:0,hit:[],from:t.x+COLS*t.y,d:n*.7,x,y})
  if(t.burn)for(let i=0;i<(t.trail||1);i++){const at=i?spotOn(e.route,e.p-i):{x,y};this.fires.push({x:at.x,y:at.y,time:t.burn[1],dps:n*t.burn[0],from:t.x+COLS*t.y,...(t.element==='Venom'?{acid:true}:{})})}
  if(t.icefloor)this.fires.push({x,y,time:t.icefloor,dps:0,wall:true,frost:true})
  if(t.shrapnel){this.enemies.filter(a=>a!==e&&alive(a)&&reach(t,a)&&distance(a,e)<2.2).slice(0,t.shrapnel[0]).forEach(a=>{this.strike(t,a,n*t.shrapnel[1],false);this.shots.push({x,y,tx:a.x,ty:a.y,age:0,color:t.color,kind:t.kind,hop:true})})}
  if(t.link&&!(e.linkTime>0)){const id=this.dice=((this.dice||0)+1)>>>0;for(const a of [e,...this.enemies.filter(a=>a!==e&&alive(a)&&!(a.linkTime>0)&&distance(a,e)<3).sort((a,b)=>distance(a,e)-distance(b,e)).slice(0,t.link[0]-1)]){a.linked=id;a.linkTime=t.link[2];a.share=t.link[1]+.05*(t.level-1)}}
  if(t.icewall&&t.n%t.icewall[0]===0&&e.kind!=='air'){const c=e.route[Math.floor(e.p)+2],from=t.x+COLS*t.y;if(c&&Math.floor(e.p)+3<e.route.length&&!this.blocks.some(b=>b.x===c[0]&&b.y===c[1])&&this.blocks.filter(b=>b.ice&&b.from===from).length<3){const hp=t.icewall[1]+1.5*(t.level-1);this.blocks.push({from,ice:true,x:c[0],y:c[1],guard:false,hp,max:hp,cd:0,age:0,held:0})}}
  if(t.rail){const dx=x-t.x,dy=y-t.y,len=Math.hypot(dx,dy)||1,far={x:t.x+dx/len*16,y:t.y+dy/len*16};let k=1;this.enemies.filter(a=>a!==e&&alive(a)&&lineDistance(a,t,far)<.5).sort((a,b)=>distance(t,a)-distance(t,b)).forEach(a=>{k+=t.rail;this.strike(t,a,n*k,false)});this.shots.at(-1).tx=far.x;this.shots.at(-1).ty=far.y}
  if(t.triple)this.blow8(t,e,n,x,y,i,targets,range)
  if(t.splash)for(const a of this.enemies)if(a!==e&&alive(a)&&reach(t,a)&&Math.hypot(a.x-x,a.y-y)<=t.splash[0]*(t.mountain9&&t.n%t.mountain9===0?2:1)){t.hits6=(t.hits6||0)+1;this.strike(t,a,n*t.splash[1],false)}
  if(t.side9&&t.level>2)this.shot9(t,e,n,x,y,i)
  if(t.spill)for(const a of this.enemies)if(a!==e&&a.wet>0&&alive(a)&&reach(t,a)&&Math.hypot(a.x-x,a.y-y)<=t.spill[0])this.strike(t,a,n*t.spill[1],false)
  if(t.glint){let at={x,y};const hit=[e];for(let i=0;i<t.glint[0];i++){const a=this.enemies.filter(a=>!hit.includes(a)&&alive(a)&&a.mark>0&&reach(t,a)&&distance(a,at)<2.6).sort((a,b)=>distance(a,at)-distance(b,at))[0];if(!a)break;hit.push(a);const to={x:a.x,y:a.y};this.strike(t,a,n*t.glint[1],false);this.shots.push({x:at.x,y:at.y,tx:to.x,ty:to.y,age:0,color:t.color,kind:t.kind,hop:true});at=to}}
  if(t.beamshot){const key=1+t.x+COLS*t.y,b=this.beams.filter(q=>q.ka===key||q.kb===key).map(q=>this.towerAt(q.ka===key?q.kb:q.ka)).filter(b=>b&&!(b.blocked>0)).map(b=>[b,this.enemies.filter(a=>alive(a)&&this.sees(t,a)&&distance(a,b)<=range).sort((a,b)=>b.p-a.p)[0]]).find(q=>q[1]);if(b){this.strike(t,b[1],n*t.beamshot,false);this.casts.push({fx6:'relay',el:'Light',x:b[0].x,y:b[0].y,tx:t.x,ty:t.y,r:.4,age:0});this.shots.push({x:b[0].x,y:b[0].y,tx:b[1].x,ty:b[1].y,age:0,color:t.color,kind:t.kind,hop:true})}}
  if(t.split){const key=1+t.x+COLS*t.y,c=this.beams.filter(q=>q.ka!==key&&q.kb!==key).map(q=>crossing(q,{a:t,b:{x,y}})).find(Boolean)||(e.lit>0?{x,y}:null);if(c){this.enemies.filter(a=>a!==e&&alive(a)&&reach(t,a)&&distance(a,{x,y})<2.4).sort((a,b)=>distance(a,{x,y})-distance(b,{x,y})).slice(0,t.split[0]).forEach(a=>{this.strike(t,a,n*t.split[1],false);this.shots.push({x:c.x,y:c.y,tx:a.x,ty:a.y,age:0,color:t.color,kind:t.kind,hop:true})});this.casts.push({fx6:'split',el:'Light',x:c.x,y:c.y,r:.5,age:0})}}
  if(t.tumble&&e.kind!=='air'){const at=spotOn(e.route,e.p-1);for(const a of this.enemies)if(a!==e&&alive(a)&&reach(t,a)&&distance(a,at)<=.75)this.strike(t,a,n*t.tumble,false);this.shots.push({x,y,tx:at.x,ty:at.y,age:0,color:t.color,kind:t.kind,hop:true})}
  if(t.leaps&&t.chain2)this.leap6(t,e,t.dice6>1e-6?n/t.dice6:this.power(t),x,y)
  else if(t.chain2)this.enemies.filter(a=>a!==e&&alive(a)&&distance(a,e)<2.4).sort((a,b)=>(t.conduct?(b.volts||0)-(a.volts||0):0)||distance(a,e)-distance(b,e)).slice(0,t.chain2[0]+(this.effects.some(q=>q.kind==='downpour'&&this.towerAt(1+q.from)?.rainlink)?1:0)).forEach(a=>{this.strike(t,a,n*t.chain2[1],false);this.shots.push({x,y,tx:a.x,ty:a.y,age:0,color:t.color,kind:t.kind,hop:true})})
  if(t.leysurge)for(const a of this.enemies)if(a!==e&&alive(a)&&this.dejaOf(a)>0&&distance(a,t)<=range){this.strike(t,a,n*t.leysurge,false);this.shots.push({x,y,tx:a.x,ty:a.y,age:0,color:t.color,kind:t.kind,hop:true})}
  if(t.pierce){const dx=x-t.x,dy=y-t.y,len=Math.hypot(dx,dy)||1,far={x:t.x+dx/len*(range+.6),y:t.y+dy/len*(range+.6)}
   this.enemies.filter(a=>a!==e&&alive(a)&&reach(t,a)&&lineDistance(a,t,far)<.5).sort((a,b)=>distance(t,a)-distance(t,b)).filter((a,i)=>i<t.pierce[0]).forEach(a=>this.strike(t,a,n*t.pierce[1],false))}
 }
 if(t.thaw&&t.n%t.thaw[0]===0)this.melt(t,targets[0],d)
 if(t.gargs)this.perch(t,targets,d,range)
 if(t.honed)for(const a of list.filter(a=>!targets.includes(a)&&alive(a)).slice(0,t.honed)){this.shots.push({x:t.x,y:t.y,tx:a.x,ty:a.y,age:0,color:t.color,kind:t.kind});this.strike(t,a,d*.7,false)}
 return true
}
pets(dt){
 for(const pet of this.allies){
  pet.time-=dt;pet.cd-=dt;const walks=pet.bones||pet.thrall;if(walks)pet.age+=dt
  const t=pet.owner<0?null:this.towers.find(a=>a.x+a.y*COLS===pet.owner)
  if(pet.owner>=0&&!t){pet.time=0;continue}
  if(pet.golem9!==undefined&&this.sentinel9(pet,t,dt))continue
  let e=null;const want=a=>t?.swoop?(a.lift>0?200:0):t?.seek?(a.agents?.[t.agent]>0?0:Object.keys(a.agents||{}).length?200:100):0;for(const a of this.enemies)if(alive(a)&&(!t||reach(t,a))&&(!e||(pet.second?a.hp>e.hp:a.p+want(a)>e.p+want(e))))e=a
  if(walks){let d=9;for(const a of this.enemies)if(alive(a)&&(!t||reach(t,a))&&distance(pet,a)<d){d=distance(pet,a);e=a}}
  if(!e)continue
  // Skeletons surround their victim, everything else flies straight at it.
  const seat=(pet.seat||0)*2.1+pet.owner,goal=walks?{x:e.x+Math.cos(seat)*.5,y:e.y+Math.sin(seat)*.5}:e,n=Math.max(.001,distance(pet,goal)),f=Math.min(1,dt*(walks?4:7)/n)
  pet.x+=(goal.x-pet.x)*f;pet.y+=(goal.y-pet.y)*f;if(walks)pet.look=n<.35?Math.atan2(e.x-pet.x,e.y-pet.y):null
  if(pet.time<=0||pet.cd>0||n>1.3)continue
  const might=walks?1+this.trait('undead'):1
  this.source=t||this.guardian;pet.cd=t?this.rateOf(t):1
  if(t){t.n++;if(walks)e.by=pet.owner;this.strike(t,e,this.power(t)*(t.moon?.17:1)*(pet.champ?2:1)*(pet.small?.4:1)*(pet.giant||1)*might);if(t.carry9)this.carry9(t,e);if(t.stomp){for(const a of this.enemies)if(a!==e&&alive(a)&&reach(t,a)&&distance(a,e)<=t.stomp[0])this.strike(t,a,this.power(t)*t.stomp[1],false);this.casts.push({fx6:'stomp',el:'Stone',x:e.x,y:e.y,r:t.stomp[0],age:0})}if(t.rebirth)for(const a of this.enemies)if(a!==e&&alive(a)&&distance(a,e)<=1)this.strike(t,a,this.power(t)*.6,false)}
  else{if(walks)e.by=-2;this.hurt(e,pet.damage*might*(pet.champ?2:1));if(pet.kind==='Frost')chill(e,1.3);if(pet.kind==='Light')e.mark=2;if(pet.kind==='Venom')infect(e,pet.damage*.5);if(pet.kind==='Stone')stun(e,.3)}
  this.shots.push({x:pet.x,y:pet.y,tx:e.x,ty:e.y,age:0,color:elements[pet.kind].color,kind:'arcane',pet:true});this.source=null
 }
 for(const a of this.allies)if(a.thrall&&a.time<=0&&a.owner>=0){const t=this.towers.find(t=>t.x+t.y*COLS===a.owner);if(t?.again6)this.bury(a.x,a.y);if(t?.lastBreath){this.source=t;for(const e of this.enemies)if(alive(e)&&distance(e,a)<1.4)this.strike(t,e,this.power(t)*t.lastBreath);this.source=null;this.casts.push({burst:true,el:'Shadow',x:a.x,y:a.y,r:1.1,age:0})}}
 this.allies=this.allies.filter(a=>a.time>0)
}
// A new skeleton climbs out. With a full crew, the one that has been up longest stays longer.
raise(t){
 const own=t.x+t.y*COLS,crew=this.allies.filter(a=>a.owner===own)
 if(t.giant9&&crew.length){const g=crew[0];g.giant=Math.min(t.giant9,(g.giant||1)+1);g.time=9*(1+this.trait('restless'));return}
 if(crew.length>=(t.cap||graveCap)){crew.sort((a,b)=>a.time-b.time)[0].time=9*(1+this.trait('restless'));return}
 this.allies.push({owner:own,kind:t.element,bones:true,age:0,seat:t.seat=((t.seat||0)+1)%3,...(t.opengraves&&this.opened(t)||{x:t.x+(crew.length-1)*.22,y:t.y}),cd:0,time:9*(1+this.trait('restless')),...(t.giant9?{giant:1}:{})})
}
// The cursed tile in range with the most enemies close by.
opened(t){let best=null,top=-1;for(const k in this.graves){const [x,y]=k.split(',').map(Number),q={x,y};if(!this.curse(x,y)||distance(q,t)>this.rangeOf(t))continue;const n=this.enemies.reduce((n,a)=>n+(alive(a)&&distance(a,q)<1.5?1:0),0);if(n>top){top=n;best=q}}if(best)this.casts.push({fx6:'hands',el:'Shadow',x:best.x,y:best.y,r:.6,age:0});return best}
// Everything that a death sets off through hybrids, masteries and ways.
wake(e){
 const near=(r,f)=>this.enemies.filter(a=>a!==e&&alive(a)&&distance(a,e)<=r&&(!f||f(a))).sort((a,b)=>distance(a,e)-distance(b,e)),from=this.source,boom=(el,r)=>this.casts.push({burst:true,el,x:e.x,y:e.y,r,age:0})
 const killer=this.towerAt(e.last),regular=e.kind!=='boss'
 if(e.charge>0){const t=this.towerAt(e.chargeBy);if(t){this.source=t;for(const a of near(2.4).slice(0,t.charged[0])){this.strike(t,a,this.power(t)*t.charged[1],false);this.shots.push({x:e.x,y:e.y,tx:a.x,ty:a.y,age:0,color:t.color,kind:t.kind,hop:true})}boom('Storm',.8);this.source=from}}
 if(killer?.crash&&(e.kind==='air'||e.ground==='air')){this.source=killer;for(const a of near(killer.crash[0],a=>a.kind!=='air'))this.hurt(a,e.max*killer.crash[1]);this.source=from;this.casts.push({fx6:'shotdown',el:'Steel',x:e.x,y:e.y,r:killer.crash[0],age:0})}
 if(killer?.awe){let any=false;for(const a of near(killer.awe[0],a=>a.kind!=='boss'&&!a.steady&&!(a.fear>0))){a.fear=killer.awe[1]*grit(a);a.grit=(a.grit||0)+1;any=true}if(any)this.casts.push({fx6:'awe',el:'Light',x:e.x,y:e.y,r:killer.awe[0],age:0})}
 if(!e.minion&&this.towers.some(t=>this.kin(t,'Shadow')&&!(t.blocked>0)&&distance(t,e)<=this.rangeOf(t)))this.bury(e.x,e.y,e.offered||1)
 for(const t of this.towers)if((t.stream||t.discharge)&&!(t.blocked>0)&&!e.minion&&distance(t,e)<=this.rangeOf(t)){
  this.source=t;if(t.stream){for(const a of this.enemies)if(a!==e&&alive(a)&&lineDistance(a,e,t)<.5)this.strike(t,a,this.power(t)*t.stream,false);this.casts.push({fx6:'soul',el:'Shadow',x:t.x,y:t.y,tx:e.x,ty:e.y,r:.3,age:0})}
  if(t.discharge&&(t.loaded=(t.loaded||0)+1)>=t.discharge[0]){t.loaded=0;for(const a of this.enemies)if(a!==e&&alive(a)&&this.curse(a.x,a.y))this.strike(t,a,this.power(t)*t.discharge[1],false);for(const k in this.graves){const [x,y]=k.split(',').map(Number);if(this.curse(x,y))this.casts.push({fx6:'harvest',el:'Shadow',x,y,r:.6,age:0})}}
  this.source=from}
 if(killer?.focus)killer.loaded=(killer.loaded||0)+1
 if(killer){if(killer.again)killer.cd=0;if(killer.tithe)this.mana=Math.min(this.cap,this.mana+killer.tithe)}
 if(e.lantern){const q=e.lantern,t=this.towerAt(q.by);if(t&&q.n<t.lantern[1]){const a=this.enemies.filter(a=>a!==e&&alive(a)&&!a.lantern).sort((a,b)=>distance(a,e)-distance(b,e))[0]||near(99)[0];if(a){a.lantern={by:q.by,n:q.n+1,d:q.d*1.25};this.source=t;this.strike(t,a,q.d*1.25,false);this.source=from;this.casts.push({leap:true,el:'Light',x:a.x,y:a.y,tx:e.x,ty:e.y,r:.4,age:0})}}}
 for(const q of this.effects)if(q.kind==='typhoon'&&distance(q,e)<=q.size)q.size=Math.min(2.6,q.size+.05)
 if(killer?.rebirth&&++killer.loaded>=killer.rebirth[0]-2*(killer.level-1)){
  killer.loaded=0;const pet=this.allies.find(a=>a.owner===killer.x+COLS*killer.y)||e;this.source=killer;for(const a of this.enemies)if(a!==e&&alive(a)&&distance(a,pet)<=2.2)this.strike(killer,a,this.power(killer)*killer.rebirth[1],false);this.source=from
  this.casts.push({burst:true,el:'Fire',x:pet.x,y:pet.y,r:2.2,age:0})}
 for(const t of this.towers){
  if(t.blocked>0)continue
  if(t.clay&&regular&&!e.minion&&distance(t,e)<=this.rangeOf(t)&&(t.loaded=(t.loaded||0)+1)>=t.clay[0]){
   const mine=t.x+COLS*t.y,c=e.route[Math.round(e.p)];if(e.p>1.5&&e.p<e.route.length-3&&!this.blocks.some(b=>b.x===c[0]&&b.y===c[1])&&this.blocks.filter(b=>b.clay&&b.from===mine).length<4){t.loaded=0;const hp=t.clay[1]+4*(t.level-1);this.blocks.push({from:mine,ice:true,clay:true,x:c[0],y:c[1],guard:false,hp,max:hp,cd:0,age:0,held:0});this.casts.push({burst:true,el:'Fire',x:c[0],y:c[1],r:.5,age:0})}}
  if(t.colossus&&!e.minion&&++t.loaded>=t.colossus-3*(t.level-1)){t.loaded=0;const p=e.route.length-1.1;this.effects.push({kind:'colossus',route:e.route,p,left:60,age:0,next:.2,d:this.power(t),from:t.x+COLS*t.y,...spotOn(e.route,p)})}
  if(t.knell&&!e.minion&&++t.loaded>=t.knell[0]){t.loaded=0;this.source=t;for(const a of this.enemies)if(a!==e&&alive(a))this.hurt(a,a.max*(a.kind==='boss'?.01:t.knell[1]+.02*(t.level-1)));this.source=from;this.casts.push({toll:true,el:'Shadow',x:t.x,y:t.y,r:7,age:0})}
  if(t.pyre&&regular&&distance(t,e)<=this.rangeOf(t))this.fires.push({x:e.x,y:e.y,time:t.pyre[1],dps:e.max*t.pyre[0]*(1+.25*(t.level-1)),from:t.x+COLS*t.y})
  if(t.cheer&&distance(t,e)<=t.range)for(const a of this.towers)if(a!==t&&distance(a,t)<=t.range)a.cheer2=2
  if(t.reap&&!e.minion&&distance(t,e)<=this.rangeOf(t)&&++t.loaded>=t.reap[0]){t.loaded=0;const a=this.enemies.filter(alive).sort((a,b)=>b.hp-a.hp)[0];if(a){this.source=t;this.strike(t,a,this.power(t)*t.reap[1],false);this.casts.push({bolt:true,el:'Storm',x:a.x,y:a.y,r:.7,age:0});this.source=from}}
 }
 if(this.way==='')return
 const n=k=>this.trait(k)
 if(n('killMana'))this.mana=Math.min(this.cap,this.mana+n('killMana'))
 if(n('wildfire')&&e.scorched)this.fires.push({x:e.x,y:e.y,time:3,dps:e.max*(regular?.05:.004)})
 if(n('airBlast')&&regular&&(e.kind==='air'||e.ground==='air')){for(const a of near(1.6))this.hurt(a,e.max*n('airBlast'));boom('Fire',1.2)}
 if(n('shatter')&&regular&&(e.slow>0||e.stun>0)){for(const a of near(1.4+n('shardReach'))){this.hurt(a,e.max*n('shatter'));if(n('shardChill'))chill(a,n('shardChill'))}boom('Frost',.9)}
 if(n('contagion')&&e.tox>0&&!e.plague)for(const a of near(1.8,a=>!a.mech).slice(0,n('contagion'))){infect(a,Math.min(e.max*.5,e.tox*.45),e.toxBy);this.casts.push({leap:true,el:'Venom',x:a.x,y:a.y,tx:e.x,ty:e.y,r:.4,age:0})}
 if(n('court')&&!e.minion&&++this.deaths%n('court')===0){this.dragon(e.route,soldier(this,this.wave)*.9*(1+.03*this.trophies),-1,1);Object.assign(this.effects.at(-1),{court:true,hoard:n('hoard'),fire:n('dragonfire')})}
 if(n('markJump')&&e.mark>0)for(const a of near(2.4).slice(0,n('markJump')))a.mark=Math.max(a.mark||0,4)
 if(n('host')&&regular&&!e.minion&&(e.champion&&n('captains')||++this.deaths%n('host')===0))this.allies.push({owner:-1,kind:'Shadow',thrall:e.ground||e.kind,champ:!!e.champion,age:0,seat:this.deaths%3,x:e.x,y:e.y,cd:.4,time:10*(1+n('restless')),damage:soldier(this,this.wave)*.3*(1+.03*this.trophies)})
}
fell(e){
 const regular=e.kind!=='boss',from=this.source
 if(!regular)this.scar(e)
 else for(const s of this.scars)if(s.no===4&&distance(s,e)<=2){if(e.reward)this.gain=(this.gain||0)+e.reward*.5*s.k}
 if(e.plague&&!e.minion){
  const t=this.towers.find(t=>1+t.x+COLS*t.y===e.plague)
  if(t)for(const a of this.enemies.filter(a=>alive(a)&&!a.mech&&distance(a,e)<=t.plague[1]).sort((a,b)=>distance(a,e)-distance(b,e)).slice(0,t.plague[0])){
   infect(a,Math.min(e.max*.5,e.tox*t.plague[2]),e.plague);a.plague=e.plague;if(t.carriers&&e.agents)for(const k in e.agents)this.brew(t,a,k);this.casts.push({leap:true,el:'Venom',x:a.x,y:a.y,tx:e.x,ty:e.y,r:.4,age:0})}
 }
 if(regular&&(e.slow>0||e.stun>0)){
  const t=this.towers.filter(t=>t.shatter&&!(t.blocked>0)&&distance(t,e)<=this.rangeOf(t)).sort((a,b)=>b.level-a.level)[0]
  if(t){this.source=t;this.casts.push({burst:true,el:'Frost',x:e.x,y:e.y,r:t.shatter[0]*.7,age:0})
   for(const a of this.enemies)if(a!==e&&alive(a)&&distance(a,e)<=t.shatter[0]){this.hurt(a,e.max*t.shatter[1]*(1+.25*(t.level-1)));if(t.shardcold)this.frost(a,t.shardcold)}this.source=from}
 }
 if(regular&&e.ice&&e.kind!=='air'&&!e.minion&&e.p>1.5&&e.p<e.route.length-3){
  const c=e.route[Math.round(e.p)],t=this.blocks.some(b=>b.x===c[0]&&b.y===c[1])?null:this.towers.find(t=>t.tomb&&!(t.blocked>0)&&distance(t,e)<=this.rangeOf(t)&&this.blocks.filter(b=>b.tomb&&b.from===t.x+COLS*t.y).length<2)
  if(t){const hp=t.tomb+t.level-2;this.blocks.push({from:t.x+COLS*t.y,ice:true,tomb:true,corpse:e.kind,x:c[0],y:c[1],guard:false,hp,max:hp,cd:0,age:0,held:0})}}
 if(regular&&!e.minion)for(const t of this.towers)if(t.thralls&&!(t.blocked>0)&&(e.by===t.x+COLS*t.y||distance(t,e)<=this.rangeOf(t))){
  const own=t.x+COLS*t.y,crew=this.allies.filter(a=>a.owner===own);if(crew.length>=t.thralls+t.level-1)continue
  this.allies.push({owner:own,kind:t.element,thrall:e.ground||e.kind,champ:!!e.champion,age:0,seat:t.seat=((t.seat||0)+1)%3,x:e.x,y:e.y,cd:.4,time:t.last*(1+this.trait('restless'))});break
 }
 if(regular&&!e.minion)for(const t of this.towers)if(t.moon&&!(t.blocked>0)&&(t.loaded=(t.loaded||0)+1)%2===0){
  const own=t.x+COLS*t.y;if(this.allies.filter(a=>a.owner===own).length<t.moon+3*(t.level-1))this.allies.push({owner:own,kind:t.element,thrall:e.ground||e.kind,champ:!!e.champion,age:0,seat:t.seat=((t.seat||0)+1)%3,x:e.x,y:e.y,cd:.4,time:10*(1+this.trait('restless'))})}
 if(e.agents?.spore>0&&e.kind!=='air'&&!e.minion){const t=this.towers.find(t=>t.toadstool&&!(t.blocked>0)&&this.caps.filter(c=>c.from===1+t.x+COLS*t.y).length<t.toadstool);if(t)(this.caps??=[]).push({x:e.x,y:e.y,from:1+t.x+COLS*t.y,d:this.power(t)*t.tox})}
 if(e.volts>0){const t=this.fieldOf(e,'cling'),a=t&&this.enemies.filter(a=>a!==e&&alive(a)&&!(a.voltRest>0)).sort((a,b)=>distance(a,e)-distance(b,e))[0];if(a){const n=e.volts;a.volts=(a.volts||0)+n;a.voltPool=(a.voltPool||0)+(e.voltPool||0);a.voltTime=4;e.volts=0;this.casts.push({leap:true,el:'Storm',x:a.x,y:a.y,tx:e.x,ty:e.y,r:.4,age:0});if(a.volts>=this.sparkAt(a))this.discharge(t,a)}}
 if(this.sided)this.dead9(e)
 if(this.hue==='dark'){this.souls18(e);this.gather18(e)}
 this.wake(e);if(this.duo)this.mourn(e);if(this.bends)this.dead8(e)
 for(const t of this.towers){
  if(t.blocked>0||!(t.feast||t.souls!==undefined&&t.mode==='grave')||distance(t,e)>this.rangeOf(t)&&!(t.mode==='grave'&&e.by===t.x+t.y*COLS))continue
  if(t.feast)t.feed=Math.min(t.feast[1],(t.feed||0)+t.feast[0])
  else if(!e.minion){t.harvest=(t.harvest||0)+1;if(t.harvest>=this.blueprint(t.id).souls){t.harvest=0;this.raise(t)}}
 }
 if(!e.morph&&e.role==='Splitter'){this.child(e);this.child(e)}
 if(bossWave(this,this.wave)){const boss=this.enemies.find(a=>a.kind==='boss'&&a.hp>0&&bossNo(this,a)===4);if(boss&&!(boss.blight>0||poisoned(boss)))boss.hp=Math.min(boss.max,boss.hp+boss.max*.04)}
}
tick(dt){
 if(this.done)return
 this.shots=this.shots.filter(s=>(s.age+=dt)<.18);this.casts=this.casts.filter(c=>(c.age+=dt)<.6)
 if(!this.active)return
 this.elapsed+=dt;this.clock+=dt
 for(const q of this.echoes)if((q.time-=dt)<=0){this.unleash(q.el,q.x,q.y,q.d,q.k);this.casts.push({el:q.el,x:q.x,y:q.y,r:strikes[q.el].radius,age:0})}
 if(this.echoes.length)this.echoes=this.echoes.filter(q=>q.time>0)
 this.statues=this.enemies.filter(a=>a.hp>0&&(a.stone&&a.stun>0||a.anchor>0&&!(a.drag>0)))
 for(const k in this.waits)if(this.waits[k]>0)this.waits[k]=Math.max(0,this.waits[k]-dt)
 if((this.trickle+=dt*.7)>=1){this.trickle-=1;this.mana=Math.min(this.cap,this.mana+1)}
 const plan=themeFor(this,this.wave)
 for(const b of this.bombs)if((b.time-=dt)<=0){const t=this.towerAt(b.from);this.source=t||this.guardian;for(const a of this.enemies)if(alive(a)&&distance(a,b)<=b.radius&&(!t||reach(t,a)))if(t)this.strike(t,a,b.blast);else this.hurt(a,b.blast);this.source=null;this.fires.push({x:b.x,y:b.y,time:3,dps:b.strike*.12,...(t?{from:b.from-1}:{})})
  if(b.crater){const [x,y]=b.tile;if(!this.blocks.some(a=>a.x===x&&a.y===y))this.blocks.push({from:b.from-1,ice:true,crater:true,x,y,guard:false,hp:b.crater,max:b.crater,cd:0,age:0,held:0})}}
 if(this.bombs.length)this.bombs=this.bombs.filter(b=>b.time>0)
 const wane=dt/Math.max(.3,1+this.trait('fireTime')),heat=1+this.trait('fireHeat'),tar=this.trait('fireSlow')
 this.fires=this.fires.filter(f=>(f.time-=f.rock||f.frost||f.scree||f.puddle||f.road?dt:this.relics.includes(0)?wane*.5:wane)>0)
 this.shields=this.enemies.filter(a=>!a.morph&&(a.role==='Shield'||a.rival>2)&&a.hp>0)
 for(const a of this.enemies){
  if(a.blight>0)a.blight-=dt
  if(a.fracture>0&&(a.fracture-=dt)<=0)a.exposure=0
  if(a.mark>0)a.mark-=this.trait('markLong')?dt/2:dt
  a.scorched=false;const from=new Set()
  for(const f of this.fires)if(distance(a,f)<1.1&&(a.kind!=='air'||a.buoy)){
   if(f.puddle){this.soak(a,2);continue}
   if(f.wall||tar)chill(a,.35)
   if(f.frost||f.scree)continue
   if(f.from!==undefined){if(from.has(f.from))continue;from.add(f.from);this.source=f.mirror?this.towerAt(f.mirror):this.towers.find(t=>t.x+COLS*t.y===f.from)||null}
   a.scorched=true;if(this.sided&&this.source?.keg9)a.keg9=this.elapsed+.3;this.hurt(a,f.dps*heat*dt);this.source=null
  }
 }
 if(this.mines.length)this.mines=this.mines.filter(m=>{
  const t=this.towers.find(t=>t.x+COLS*t.y===m.from);if(!t)return false
  const e=this.enemies.find(a=>alive(a)&&a.kind!=='air'&&distance(a,m)<.45),lit=m.lit!==undefined&&(m.lit-=dt)<=0;if(!e&&!lit)return true
  if(t.fuse)for(const b of this.mines)if(b!==m&&b.lit===undefined&&distance(b,m)<=t.fuse)b.lit=.18
  this.warm(t,m.x,m.y,2,true)
  this.source=t;const grown=m.great9?Math.min(t.great9||1,1+(this.elapsed-m.great9)*.5):1,wide=m.great9?1.6:1,d=this.power(t)*grown;for(const a of this.enemies)if(alive(a)&&reach(t,a)&&distance(a,m)<=t.splash[0]*wide)this.strike(t,a,a===e||!e&&distance(a,m)<.6?d:d*t.splash[1])
  else if(t.blaze&&alive(a)&&a.kind!=='air'){const i=a.route.findIndex(p=>p[0]===m.x&&p[1]===m.y);if(i>=0&&Math.abs(a.p-i)<=t.blaze+.3)this.strike(t,a,d*t.splash[1],false)}
  this.source=null;this.casts.push({boom:true,el:t.element,x:m.x,y:m.y,r:t.splash[0]*wide*(grown>3?1.4:1),age:0});if(t.minefire)this.fires.push({x:m.x,y:m.y,time:4,dps:d*.15,from:m.from});return false
 })
 for(const q of this.storms||[])if((q.next-=dt)<=0){
  q.next=.5;q.left--;const t=this.towers.find(t=>t.x+COLS*t.y===q.from);if(!t){q.left=0;continue}
  this.source=t;for(const a of this.enemies)if(alive(a)&&reach(t,a)&&distance(a,q)<=t.rain[0])this.strike(t,a,q.d)
  this.source=null;this.casts.push({rain:true,el:t.element,also:t.hybrid,x:q.x,y:q.y,r:t.rain[0],age:0})
 }
 if(this.storms?.length)this.storms=this.storms.filter(q=>q.left>0)
 if(this.barred.size&&this.blocks.length)this.blocks=this.blocks.filter(b=>!this.barred.has(b.x+','+b.y))
 if(this.blocks.length)this.holdLine(dt)
 if(this.effects.length)this.travel(dt)
 this.spawnTimer-=dt
 while(this.spawnTimer<=0&&this.spawnCount<this.total){
  if(plan.both&&this.spawnCount%2===0){this.spawn();continue}
  this.spawn();this.spawnTimer+=(this.veteran&&this.wave>=8?.96:1)*Math.max(.32,.68-this.wave*.008)*(plan.gap||1)*(plan.both?1.9:1)*(this.pact==='horde'?.8:1)
  if(plan.packs&&this.spawnCount<this.total&&this.spawnCount%Math.ceil(this.total/plan.packs)===0)this.spawnTimer+=3.6
 }
 if(this.stasis>0)this.stasis-=dt
 if(this.tide>0)this.tide-=dt
 if(this.decree>0)this.decree-=dt
 for(const t of this.zones||[])if(!(t.blocked>0)){const r=this.rangeOf(t);for(const e of this.enemies)if(distance(t,e)<=r){
  if(t.bare){e.bare=.15;e.revealed=true;e.blight=Math.max(e.blight||0,.2)}
  if(t.flood&&e.kind!=='air'){this.soak(e,.6);if(!e.steady){e.wade=Math.max(e.wading>0?e.wade||0:0,t.flood+.08*(t.level-1));e.wading=.12}if(t.drown&&e.hp>0){this.source=t;this.hurt(e,e.max*t.drown*dt*(e.kind==='boss'?.1:1));this.source=null}}
  if(t.toll&&!e.paid&&!e.minion){e.paid=true;if(t.debt9)e.debt9=t.debt9;this.gold+=t.toll+t.level-1;if(t.customs)chill(e,t.customs);t.payers=(t.payers||0)+1;if(t.broke&&t.payers%t.broke[0]===0)stun(e,t.broke[1]);if(t.hire&&t.payers%t.hire===0)this.hire(t,e);this.casts.push({coin:true,el:'Jade',x:e.x,y:e.y,r:.3,age:0})}
 }}
 for(const e of this.enemies){
  if(e.bare>0)e.bare-=dt
  if(e.still>0)e.still-=dt
  if(e.muddy>0)e.muddy-=dt
  if(e.wading>0)e.wading-=dt
  if(e.wet>0)e.wet-=dt
  if(e.gilded>0)e.gilded-=dt
  if(e.crush>0&&(e.crush-=dt)<=0&&e.kind!=='boss'&&!e.steady&&!e.grim&&e.hp>0){const t=this.towerAt(e.arm);if(t?.haul){e.drag=Math.max(e.drag||0,(t.haul+.4*(t.level-2))*grit(e));e.grit=(e.grit||0)+1}}
  if(e.mud>0)e.mud=Math.max(0,e.mud-.05*dt)
  if(e.morph>0){e.morph=Math.max(0,e.morph-dt);if(!e.morph){if(e.hexed&&e.hp>0){const h=Math.max(0,...this.towers.map(t=>t.hop||0));if(h)back(e,h)}e.hexed=false;if(e.rage)e.speed*=1.8}}else if(e.hp>0&&!(e.bare>0&&e.kind!=='boss'))special(this,e,dt)
  if(e.tox>0){const quick=e.hasty>0,part=e.tox*(1-Math.exp(-dt/(quick?1.1:2.2))),n=part*(quick?1.4:1)*(1+.1*(e.ripe||0));e.ripe=Math.min(this.packs?.Venom>1?20:10,(e.ripe||0)+dt*(e.conc9>0?2:1));if(!(e.still>0))e.tox-=part;if(quick)e.hasty-=dt;this.source=e.toxBy?this.towers.find(t=>1+t.x+COLS*t.y===e.toxBy)||null:null;this.hurt(e,Math.min(n,Math.max(0,e.hp)));this.source=null;if(this.duo)for(const t of this.towers)if(t.leech&&!(t.blocked>0)&&distance(t,e)<=this.rangeOf(t))this.sip(t,Math.min(n,Math.max(0,e.hp+n)))}
  e.poisonTime=poisoned(e)?.3:0;if(!e.poisonTime)e.ripe=0
  if(e.verdict>0&&(e.verdict-=dt)<=0&&e.hp>0){const t=this.towerAt(e.verdictBy);if(t){this.source=t;this.hurt(e,e.tally*(t.verdict[1]+.1*(t.level-1)));this.source=null;this.casts.push({burst:true,el:'Light',x:e.x,y:e.y,r:.8,age:0})}}
  if(e.charge>0)e.charge-=dt
  if(e.linkTime>0&&(e.linkTime-=dt)<=0)e.linked=0
  if(this.way!==''&&e.hp>0){
   const slim=e.kind==='boss'?.1:1
   if(e.torn>0){if(this.trait('torn'))this.hurt(e,e.max*this.trait('torn')*e.torn*slim);e.torn=0}
   if(e.wet>0&&this.trait('drowning'))this.hurt(e,e.max*this.trait('drowning')*dt*slim)
   if(e.slow>0&&this.trait('frostbite'))this.hurt(e,e.max*this.trait('frostbite')*dt*slim)
   if(this.trait('lethargy')&&poisoned(e))chill(e,.3)
   if(this.trait('terror')&&e.hp<e.max*.4)chill(e,.3)
   if(this.trait('burst')&&e.kind!=='boss'&&e.tox>=e.hp){const n=e.tox*this.trait('burst'),t=this.towerAt(e.toxBy);this.source=t;for(const a of this.enemies)if(a!==e&&alive(a)&&distance(a,e)<=1.3+this.trait('burstReach')){this.hurt(a,n)}this.hurt(e,e.hp*2);this.source=null;this.casts.push({burst:true,el:'Venom',x:e.x,y:e.y,r:1,age:0})}
  }
  if(e.hp<=0)continue
  if(e.drum>0)e.drum-=dt
  if(e.seen>0)e.seen-=dt
  if(e.regen&&e.hp<e.max&&!(e.poisonTime>0||e.blight>0||e.mark>0||e.scorched))e.hp=Math.min(e.max,e.hp+e.max*e.regen*dt)
  if(!(e.still>0))e.slow=Math.max(0,e.slow-dt);e.stun=Math.max(0,e.stun-dt);e.age+=dt
  if(!e.stun){e.ice=e.stone=e.jade=false;if(e.kind!=='boss')e.glaze=false}
  if(e.flew>0&&(e.flew-=dt)<=0){e.kind='air';e.ground='';e.pulled=false}
  if(e.caught>0)e.caught-=dt
  if(e.lift>0&&(e.lift-=dt)<=0){
   e.kind=e.ground;e.lift=0;const t=this.towers.find(t=>t.x+COLS*t.y===e.dropBy)
   const rode=e.buoy;e.buoy=false
   if(t){this.source=t;this.strike(t,e,e.drop);this.source=null;this.casts.push({soft:true,el:'Wind',x:e.x,y:e.y,r:.6,age:0})}
   this.landed(t,e,rode);if(e.hp<=0)continue
  }
  // Patience runs out: after 75 s on the field nothing holds an enemy any more, so no wave can stall.
  if(e.age>75&&!e.kept&&!e.steady&&e.kind!=='boss'){e.steady=e.grim=true;e.stun=e.fear=e.caught=e.drag=0}
  let halt=e.stun>0||e.lift>0||e.caught>0||e.kept||e.crush>0&&e.kind!=='boss'&&!e.steady&&!e.grim||e.clasp9>0&&!e.steady&&!e.grim
  if(this.tide>0&&e.kind!=='air'){this.soak(e,.6);if(!e.steady&&e.kind!=='boss'&&!e.grim){if(!halt)e.p=Math.max(0,e.p-.5*dt);halt=true}else if(e.kind==='boss')chill(e,.3)}
  if(e.drag>0){const n=Math.min(e.drag,dt*7);e.drag-=n;e.p=Math.max(0,e.p-n);halt=true}
  else if(e.anchor>0){e.anchor-=dt;if(!e.grim)halt=true}
  if(e.mad>0&&!e.grim){e.mad-=dt;halt=true;let a=null,d=2;for(const b of this.enemies)if(b!==e&&alive(b)&&distance(b,e)<d){d=distance(b,e);a=b}const t=this.towerAt(e.madBy);if(a&&t){this.source=t;this.hurt(a,e.max*t.mad[1]*dt);this.source=null}}
  if(this.stasis>0&&e.kind!=='boss')halt=true
  if(e.fear>0){e.fear-=dt;if(!halt)e.p=Math.max(0,e.p-e.speed*.8*dt);halt=true}
  const wall=(this.blocks.length||this.statues.length)&&e.kind!=='air'&&!e.drag&&!e.grim?this.barrier(e):null;e.wall=!!wall
  if(wall){if(wall.max&&wall.route)halt=true;else{wall.held++;const t=wall.guard||wall.ice?null:this.towers.find(t=>t.x+COLS*t.y===wall.from);if(t?.thorns){this.source=t;this.hurt(e,e.max*t.thorns*dt*(e.kind==='boss'?.1:1));this.source=null}}if(!halt)wall.hp-=dt*(e.kind==='boss'?wall.captain?wall.max/wall.captain:14:e.champion?3:e.kind==='armor'?1.6:1);halt=true}
  if(!halt)e.p+=e.speed*this.pace(e)*(e.drum>0?1.45:1)*(e.hexed?.65:1)*(1-(e.mud||0))*(this.stasis>0?.5:1)*dt
  if(e.leash>0){e.leash-=dt;if(!e.grim)e.p=Math.min(e.p,Math.max(e.leashP,0))}
  if(e.p>=e.route.length-1&&this.dawnLeft>0&&e.kind!=='boss'&&e.role!=='Carrier'){const t=this.towers.find(t=>t.dawn);if(t)this.sunrise(t,e)}
  if(e.p>=e.route.length-1&&this.returns>0&&e.kind!=='boss'&&e.role!=='Carrier'){this.returns--;this.casts.push({leap:true,el:'Light',x:e.route[0][0],y:e.route[0][1],tx:e.x,ty:e.y,r:.8,age:0});e.p=0;e.hp*=.7;e.tox=0}
  if(this.sided&&e.p>=e.route.length-1&&this.wardLeft>0&&e.kind!=='boss'&&e.role!=='Carrier'&&!e.ship){const t=this.towers.find(t=>t.return9);if(t){this.wardLeft--;this.casts.push({leap:true,el:'Light',x:e.route[0][0],y:e.route[0][1],tx:e.x,ty:e.y,r:.8,age:0});e.p=0;e.hp=Math.min(e.hp,e.max*t.return9);e.tox=0;e.fallen=false}}
  if(e.p>=e.route.length-1){
   e.escaped=true;if(e.role==='Carrier')continue
   const leak=e.role||({normal:'Raiders',armor:'Armored',air:'Flyers',boss:'Boss',shadow:'Shadow'})[e.kind]
   this.leaks[leak]=(this.leaks[leak]||0)+1;if(e.kind!=='boss'&&this.wardLeft>0){this.wardLeft--;const w=this.towers.find(t=>t.wrath);if(w){this.source=w;for(const a of this.enemies)if(alive(a))this.hurt(a,a.max*(a.kind==='boss'?.02:w.wrath));this.source=null}continue}
   this.lives-=e.kind==='boss'?(finalWave(this,this.wave)&&!this.endless?this.lives:5):(e.crew||(e.rival?2:1))*(this.pact==='glass'?3:1);continue
  }
  const i=Math.floor(e.p),f=e.p-i,[x,y]=e.route[i],[nx,ny]=e.route[i+1];if(jumps(e.route[i],e.route[i+1])){e.x=f<.5?x:nx;e.y=f<.5?y:ny}else{e.x=x+(nx-x)*f;e.y=y+(ny-y)*f}
 }
 if(this.blocks.length)this.clearRubble()
 for(const t of this.towers){
  if(t.cheer2>0)t.cheer2-=dt
  if(t.rushed>0)t.rushed-=dt
  if(t.boost?.safe)t.blocked=0
  if(t.feathers&&this.elapsed>=(t.beat||0)){t.beat=this.elapsed+t.feathers[0];const key=1+t.x+COLS*t.y;this.source=t;for(const e of this.enemies)if(e.quills&&e.quillBy===key&&alive(e)){const n=e.quills;e.quills=0;this.hurt(e,this.power(t)*t.feathers[1]*n*this.factor(t,e));this.shots.push({x:e.x,y:e.y,tx:t.x,ty:t.y,age:0,color:t.color,kind:t.kind,hop:true})}this.source=null}
  if(t.rally&&t.oath>=t.rally[0]){t.oath=0;t.n++;this.source=t;for(const e of this.enemies)if(alive(e)&&distance(t,e)<=this.rangeOf(t)){this.strike(t,e,this.power(t)*t.rally[1],false)}this.source=null;this.casts.push({soft:true,el:'Light',x:t.x,y:t.y,r:this.rangeOf(t),age:0})}
  if(t.pressure&&t.oath>=t.pressure-3*(t.level-1)&&!(t.blocked>0)&&this.elapsed>=(t.beat||0))this.vent(t)
  if(t.blocked>0){t.blocked=Math.max(0,t.blocked-dt);continue}
  if(t.mode==='sweep')this.sweep(t,dt)
  if(t.mode==='pet'&&this.allies.filter(a=>a.owner===t.x+t.y*COLS).length<(t.brood||1)+(t.s9?.kids||0))this.allies.push({owner:t.x+t.y*COLS,kind:t.element,...(t.sentinel9?{golem9:0}:{}),...(t.s9?.kids&&this.allies.some(a=>a.owner===t.x+t.y*COLS)?{small:true}:{}),second:this.allies.some(a=>a.owner===t.x+t.y*COLS),ash:!!t.rebirth,x:t.x,y:t.y,cd:0,time:1e6})
  if(t.mode==='grave'&&!t.risen&&this.enemies.some(a=>alive(a)&&reach(t,a)&&distance(t,a)<=this.rangeOf(t))){t.risen=true;this.raise(t)}
  if(t.ultimate)this.reign(t,dt)
  if(t.rite&&this.elapsed>=(t.beat||0)){this.source=t;if(this.rite(t))t.beat=this.elapsed+t.rite[1];this.source=null}
  if(!['shot','pulse','hold','cast','mine','wall','squad','grasp'].includes(t.mode))continue
  if(t.charge)t.idle=(t.idle||0)+dt
  t.cd=Math.max(0,t.cd-dt);if(t.cd>0)continue
  this.source=t;if(this.fire(t)){if(t.boost?.ghost||t.boost?.kite)this.echo64(t);if(this.hue==='bright'){this.light18(t);this.flare18(t)}if(t.bolts)this.thunder(t);if(this.heart)this.stoke8(t);for(const m of this.towers)if(m.image?.includes(1+t.x+COLS*t.y)&&!(m.blocked>0)){const f=t.force||1,n=t.n,w=t.wet;if(m.dew)t.wet=Math.max(w||0,m.dew);t.force=f*(m.deep9||m.mirror+.1*(m.level-1));this.source=m;const ran=this.fire(t);t.force=f;t.n=n;if(w===undefined)delete t.wet;else t.wet=w;this.source=t;if(ran)this.casts.push({leap:true,el:'Water',x:t.x,y:t.y,tx:m.x,ty:m.y,r:.3,age:0})}
   if(t.s9?.twice){t.s9.twice=false;t.s9.now=true}
   {const rep=Math.min(t.repeat||99,t.boost?.bloom||99);t.cd=t.s9?.now&&t.mode!=='cast'||t.mode!=='cast'&&rep<99&&t.n%rep===0?.12:this.rateOf(t)*(t.full?2:1)*(t.glut&&t.hits6+1>=t.glut?.5:1)}if(t.s9)t.s9.now=false;t.full=false;if(this.oaths)for(const a of this.towers)if((a.rally||a.pressure)&&a!==t&&distance(a,t)<=2.2)a.oath=(a.oath||0)+1}this.source=null
 }
 this.habits(dt);this.elements6(dt);if(this.sided)this.tick9(dt);if(this.scars.length)this.scarred(dt);if(this.legends.length)this.legendary();if(this.titles.gate)this.gatekeep();if(this.bends)this.triples8(dt)
 if(this.allies.length)this.pets(dt)
 if(this.echo)this.answer7(dt)
 if(this.noon>0)this.noon-=dt
 for(const q of this.sparks)if(q.wait>0)q.wait-=dt
 for(const e of this.enemies)if(e.rival&&!e.escaped&&e.hp<=e.max*fleeAt&&this.wave!==rivalWaves.at(-1))this.escape6(e)
 // A death can kill others: keep going until nobody new has fallen.
 for(let more=true;more;){more=false;for(const e of this.enemies.slice())if(!e.escaped&&e.hp<=0&&!e.fallen){e.fallen=true;more=true;this.fell(e)}}
 const rich=this.towers.reduce((n,t)=>n+(t.bounty||0),0)
 this.enemies=this.enemies.filter(e=>{if(e.escaped)return false;if(e.hp<=0){if(e.gilded>0)e.reward*=2;const by=this.towerAt(e.last);if(by?.coin)this.gold+=by.coin;if(by?.boost?.tint?.includes('Jade'))this.gold++;if(by?.boost?.ore)this.gold+=by.boost.ore;this.gold+=e.reward;if(rich)this.gain=(this.gain||0)+e.reward*rich;this.kills++;if(by)this.deed(by,e);return false}return true})
 if(this.gain>=1){this.gold+=Math.floor(this.gain);this.gain%=1}
 if(this.lives<=0){this.lives=0;this.done=true;this.active=false;this.result='lost';return}
 if(this.spawnCount>=this.total&&!this.enemies.length){this.fires=[];this.bombs=[];this.storms=[];this.effects=[];this.echoes=[];this.allies=[];this.active=false;this.settle()}
}
settle(){
 const heal=this.lives<25&&this.challenge!=='one'&&(this.trait('mend')&&this.wave%this.trait('mend')===0||this.towers.some(t=>t.heal&&t.since<this.wave&&this.wave%t.heal===0))
 if(heal)this.lives++
 const boss=this.wave%5===0
 if(boss)this.wood++
 for(const t of this.towers)if(t.koi){const leak=Object.keys(this.leaks||{}).length;t.feed=Math.max(0,Math.min(t.koi[1],(t.feed||0)+(leak?-3*t.koi[0]:t.since<this.wave?t.koi[0]:0)))}

 for(const t of this.towers){
  if(t.forge&&t.since<this.wave)this.forge8(t)
  if(t.armorer&&t.since<this.wave){const b=this.towers.filter(b=>b!==t&&b.damage&&b.mode==='shot'&&!b.focus&&(b.honed||0)<(t.level>2?2:1)&&distance(b,t)<=2.2).sort((a,b)=>(a.honed||0)-(b.honed||0)||b.damage/b.rate-a.damage/a.rate)[0];if(b){b.honed=(b.honed||0)+1;this.casts.push({fx6:'forge',el:'Jade',x:b.x,y:b.y,tx:t.x,ty:t.y,r:.6,age:0})}}
  if(t.elders&&this.hero)t.ancestors=[...(t.ancestors||[]),this.hero].slice(-(t.elders+t.level-1))
 }
 this.reward();const won=this.closePact(),pay=Math.round(45+this.wave*1.5)
 this.gold+=pay
 this.message='Wave '+this.wave+' cleared! +'+(pay+(this.income||0))+' gold.'+(boss?' +1 wood.':'')+(heal?' +1 life.':'')+won
 if(this.wave>5&&this.wave<20&&this.towers.length&&!this.towers.some(t=>t.damage&&t.hits!=='g'))this.message+=this.wave<9?' Flyers come from wave 10, and none of your towers can hit them yet.':' None of your towers can hit flyers!'
 if(this.wave===lastWave(this)&&!this.endless){this.done=true;this.result='won'}
}
}
const plain=g=>({...g,types:null,shields:null,zones:null,slabs:null,source:null,rules:null,statues:null,pathSet:null,routes:null,shortcut:null,barred:null,preview:null,shots:[],casts:[]})
// Rebuilds a run from saved data. Tower numbers always come from the current roster.
// Only what happened to a tower is kept from a save. Its abilities always come from the current roster.
const lasting=new Set('x y level spent cd n blocked feed since fresh dealt waveDamage priority lock ramped harvest idle seat risen full cheer2 oath loaded beat lucky hot alarm tempered frozen grown eye2 pulse2 salvo rampart gilt payers aim spot zeroed rushed rushBy toned due dice6 feats6 title6 surged buds rime gargs gargn turn flock beat2 honed potion ancestors eaten bolts tolled shook side9 s9 lit18'.split(' '))
// Runs saved on the 13×9 board move to the wide one: every old column and row has a place there.
const wideX=[0,1,3,4,5,7,8,9,11,12,13,15,16],wideY=[0,1,3,4,5,6,7,9,10]
function widen(g){
 const old=g.routes.map(r=>r.length-1),taken=new Set()
 for(const t of g.towers){
  let x=wideX[t.x],y=wideY[t.y]
  if(g.pathSet.has(x+','+y)||taken.has(x+','+y)){
   const free=[];for(let b=0;b<ROWS;b++)for(let a=0;a<COLS;a++)if(!g.pathSet.has(a+','+b)&&!taken.has(a+','+b))free.push([Math.hypot(a-x,b-y),a,b])
   ;[,x,y]=free.sort((a,b)=>a[0]-b[0])[0]
  }
  t.x=x;t.y=y;t.spot=null;taken.add(x+','+y)
 }
 g.graves=Object.fromEntries(Object.entries(g.graves||{}).map(([k,n])=>{const [x,y]=k.split(',');return [wideX[x]+','+wideY[y],n]}))
 for(const k of ['wisps','later','blocks','effects','echoes','bombs','fires','mines','storms','caps','halos','beams','foci'])g[k]=[]
 g.embers={};g.allies=g.allies.filter(a=>a.owner<0);for(const a of g.allies)Object.assign(a,{x:g.routes[0].at(-1)[0],y:MID})
 for(const e of g.enemies){const n=e.route[0][1]<4?0:1,part=e.p/(e.route.length-1);e.route=g.routes[n];e.p=part*old[n];const [x,y]=e.route[Math.floor(e.p)]||e.route.at(-1);e.x=x;e.y=y;e.last=e.toxBy=e.plague=0;if(e.kind==='boss')e.no=((e.w||g.wave)/5-1)%8+1}
 g.cols=COLS
}
function revive(data){
 const g=Object.assign(new Game(data.gov,data.veteran),data)
 g.stern=!!data.stern // runs from before 6.5 keep their waves
 if(data.work>=5)g.echo=true;else if(data.work)g.gold+=1000*data.work;delete g.work // an early preview sold the echo in five parts
 g.hunt=!!data.hunt // and those from before 6.12 have no rival
 g.steep=!!data.steep // and those from before 6.17 keep their enemies' health
 g.types=catalogFor(data.gov);setupMap(g,data.map,data.land||1);g.shots=[];g.casts=[];if(data.cols!==COLS)widen(g)
 // Things on the way that triples of before 6.8 had sent.
 g.effects=g.effects.filter(q=>!['front','roam','gas'].includes(q.kind)||g.towers.some(t=>t.x+COLS*t.y===q.from&&(t.roam||t.gas)))
 for(const el of g.halls)g.picks[el]??=[el+3,el+4]
 // Saves from before 6.11 may hold enemies whose health was lost to an invalid hit: they get it back.
 for(const e of g.enemies)if(!Number.isFinite(e.hp))e.hp=e.max
 for(const t of g.towers)for(const k of ['dealt','waveDamage','ramped','loaded'])if(t[k]===null)t[k]=0
 g.rules=null;g.towers=g.towers.filter(t=>g.blueprint(t.id));for(const t of g.towers)g.shape(t)
 // A map may have been redrawn since the save: towers now standing on the road are paid back in full.
 g.towers=g.towers.filter(t=>{const on=g.pathSet.has(t.x+','+t.y)||g.barred.has(t.x+','+t.y);if(on)g.gold+=t.spent;return !on})
 g.layout();return g
}
const copyPlan=game=>revive(JSON.parse(JSON.stringify(plain(game))))
function practice(gov,veteran,map,wave=10){
 const game=new Game(gov,veteran);setupMap(game,map)
 game.training=true;game.gold=20000;game.wood=20;game.mana=100;game.wave=Math.min(LAST,Math.max(1,Math.trunc(wave)||1))-1
 return game
}
function outcome(before,after){
 const actors=after.towers.filter(t=>t.waveDamage>0).sort((a,b)=>b.waveDamage-a.waveDamage),hits=Object.entries(after.leaks||{}).sort((a,b)=>b[1]-a[1])
 return {wave:after.wave,loss:after.result==='lost',leaks:hits.reduce((s,x)=>s+x[1],0),breach:hits.map(([n,c])=>c+' × '+n).join(', '),kills:after.kills-before.kills,elapsed:Math.round((after.elapsed-before.elapsed)*10)/10,
 investment:before.towers.reduce((n,t)=>n+t.spent,0),leader:actors[0]?.name||'–',damage:Math.round(actors.reduce((n,t)=>n+t.waveDamage,after.guardian?.waveDamage||0)),guardian:Math.round(after.guardian?.waveDamage||0)}
}
function simulate(game){
 if(!game||game.active||game.done||game.waiting)return null
 const copy=copyPlan(game);if(!copy.start())return null
 copy.reward=()=>{} // boss rewards must not use up the campaign's random draw
 for(let i=0;copy.active&&i<5000;i++)copy.tick(.05)
 return copy.active?null:outcome(game,copy)
}
root.Rune={wanders,darkSide,hueOf,hueNames,hueRules,hueSpells,tintText,titles,reach,echo7,tall,wide,undivided,topOf,plainTower,legends,rivalWaves,rivalText,rivalName,rivalGold,vows,scarKinds,scarHint,soilGold,limits:{cold:coldAt,volts:voltsAt,volt:voltForce,shatter:shatterAt,potency},roleOf,shortWay,barredOn,barriers,fjord,shipsIn,jumps,curseAt,adepts,agents,natures,ways,masteries,growthOf,fieldsOf,fieldKinds,ascents,triples,others,bossWave,bossesAt,bossName,bossNo,lastWave,cols:COLS,rows:ROWS,last:LAST,classicWaves,traits,schoolRules,themes,themeFor,seconds,sternness,steepness,pacts,strikes,elements,govs,roster,hybrids,halls,champions,ultimateNames,armorTable,growth,maps,regions,mapLevel,bosses,roles,roleFor,routeFor,waveInfo,formation,squad,relics,spells,setupMap,path,pathSet,copyPlan,revive,plain,practice,simulate,outcome,soldier,poisoned,Game}
})(typeof window==='undefined'?globalThis:window)
