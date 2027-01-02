// Shots, impacts, deaths, burning ground, Governor spells.
import {R} from './gfx.mjs'
import {INK,muzzle,size} from './towers.mjs'
const i2=p=>Math.floor(p*8)%2
const f0=p=>p[0]*7+p[2]*3
const h3=x=>{const v=Math.sin(x*12.9898)*43758.5453;return v-Math.floor(v)}
const PI=Math.PI,KIND={physical:'Steel',splash:'Fire',slow:'Frost',chain:'Storm',poison:'Venom',arcane:'Arcane',stun:'Stone',light:'Light',shadow:'Shadow',air:'Wind',water:'Water',jade:'Jade'}
const FLY={physical:.1,splash:.2,slow:.13,poison:.22,stun:.24,shadow:.2,air:.16,water:.14,jade:.15}
// Own shots for the towers of a school. arc: height of the throw, life: seconds in the air, look: what flies, hit: what lands.
const SHOT={
 'Boulder Thrower':{arc:1.3,life:.32,look:'stone',hit:'crash'},
 'Trebuchet':{arc:2.6,life:.48,look:'slab',hit:'topple'},
 'World Cannon':{arc:.12,life:.13,look:'ball',hit:'blast',muzzle:1},
 'Plague Mortar':{arc:1.7,life:.4,look:'flask',hit:'plague',muzzle:1},
 'Quakeheart':{arc:0,life:.2,look:'fault',hit:'quake'},
 'Bog Thorn':{arc:.12,life:.16,look:'thorns',hit:'thorns'},
 'Catalyst':{arc:.45,life:.22,look:'vial',hit:'acid'},
 'Plague Cauldron':{arc:1.1,life:.32,look:'glob',hit:'plague'},
 'Wyrm Nest':{arc:.3,life:.24,look:'serpent',hit:'bite'},
 'Acid Spitter':{arc:.3,life:.22,look:'stream',hit:'acid'},
 'Rot Throne':{arc:.35,life:.3,look:'skull',hit:'curse'},
 'Grave Colossus':{arc:1.3,life:.36,look:'grave',hit:'crash'},
 'Jade Idol':{arc:0,life:.16,look:'jade',hit:'jade'},
 'Spark Coil':{bolt:['#a884ff',.085,1],hit:'spark'},
 'Storm Rod':{bolt:['#b8a0ff',.13,2],hit:'spark'},
 'Conductor':{bolt:['#8f62ff',.075,2],hit:'spark'},
 'Capacitor':{bolt:['#e0d4ff',.17,3],hit:'thunder'},
 'Thunderhead':{bolt:['#c8b4ff',.2,3],hit:'thunder',sky:1},
 'Wind Harp':{arc:0,life:.16,look:'chord',hit:'breeze'},
 'Sky Net':{arc:.5,life:.24,look:'net',hit:'net',k:.7},
 'Gale Cannon':{arc:.1,life:.2,look:'gale',hit:'gale',muzzle:0},
 'Rune Eye':{bolt:['#e08cff',.07,1,.12],hit:'glyph'},
 'Mana Well':{arc:.7,life:.24,look:'mote',hit:'glyph'},
 'Arcane Barrage':{arc:1.1,life:.3,look:'missile',hit:'glyph'},
 'Leyline Obelisk':{bolt:['#f0c8ff',.15,2,.25],hit:'ley'},
 'Koi Palace':{arc:.9,life:.34,look:'koi',hit:'splash'},
 'Dragon Kiln':{arc:.2,life:.22,look:'breath',hit:'kiln'},
 'Hall of Lanterns':{arc:.5,life:.36,look:'lantern',hit:'lantern'},
 "Alchemist's Furnace":{arc:1,life:.32,look:'gold',hit:'gold'},
 'Gate of Mercy':{arc:0,life:.3,look:'halo',hit:'mercy'},
 'Sun Emperor':{beam:'sun',hit:'sun'},
 'The Crossroads':{arc:.5,life:.24,look:'mote',hit:'glyph'},
 'Celestial Dragon':{arc:.5,life:.3,look:'spirit',hit:'jade2'},
 'Crossbow Post':{arc:.05,life:.1,look:'bolts',hit:'bolt'},
 'Barracks Gate':{arc:.3,life:.18,look:'spear',hit:'spear'},
 'Siege Crossbow':{arc:.06,life:.14,look:'ram',hit:'pierce'},
 'Cannon Battery':{arc:.35,life:.2,look:'twin',hit:'shell',muzzle:2},
 'Sky Harpoon':{arc:.12,life:.18,look:'harpoon',hit:'harpoon'},
 'Drill Hall':{arc:.3,life:.18,look:'spear',hit:'spear'},
 'Lightkeeper':{beam:'lamp',hit:'lamp'},
 'Dawn Lance':{beam:'dawn',hit:'dawn'},
 'Judgement Spire':{fall:3.2,life:.2,look:'sword',hit:'judge'},
 'Nightspire':{arc:.15,life:.2,look:'gaze',hit:'claw'},
 'Blood Altar':{arc:.6,life:.24,look:'blood',hit:'blood'},
 'Soul Furnace':{arc:.35,life:.3,look:'souls',hit:'souls'},
 'Doom Obelisk':{beam:'doom',hit:'doom'},
 'Chainfire Battery':{arc:.4,life:.2,look:'chain',hit:'shell',muzzle:2},
 'Frostfire Kiln':{arc:.6,life:.24,look:'twain',hit:'twain'},
 'Swampgas Lamp':{arc:.8,life:.3,look:'glob',hit:'plague'},
 'Flame Mirror':{beam:'mirror',hit:'coal'},
 'Pyre of Dawn':{arc:.7,life:.26,look:'magma',hit:'dawn'},
 'Steam Engine':{arc:.15,life:.2,look:'steam',hit:'steam'},
 'Envenomed Armory':{arc:.4,life:.2,look:'spear',hit:'acid'},
 'Swordgate':{arc:.2,life:.16,look:'blade',hit:'glyph'},
 'Ricochet Works':{arc:.12,life:.15,look:'disc',hit:'pierce'},
 'Lightning Fence':{bolt:['#a8d8ff',.11,2],hit:'icebolt'},
 'Winter Cairn':{arc:1.1,life:.32,look:'berg',hit:'shatter'},
 'Aurora Spire':{beam:'aurora',hit:'shard'},
 'Shadowglass':{arc:0,life:.14,look:'lance',hit:'claw'},
 'Snow Lotus':{arc:.7,life:.34,look:'petals',hit:'petals'},
 'Fortune Drum':{bolt:['#6dffb0',.1,2,.6],hit:'chime'},
 'Leech Chapel':{arc:.5,life:.26,look:'blood',hit:'acid'},
 'Featherblight Mill':{arc:.3,life:.22,look:'quills',hit:'quills'},
 'Gargoyle Crypt':{arc:.15,life:.2,look:'gaze',hit:'curse'},
 'Dune Caller':{arc:.5,life:.28,look:'sand',hit:'dune'},
 'Prism Fountain':{beam:'prism',hit:'prism'},
 'Raven Roost':{arc:.4,life:.24,look:'raven',hit:'claw'},
 'Phantom Garrison':{arc:.35,life:.18,look:'ghostspear',hit:'phantom'},
 'Hammer Mill':{arc:.7,life:.26,look:'hammer',hit:'crash'},
 'Master Armorer':{arc:.25,life:.18,look:'jadeblade',hit:'forged'},
 'Lodestone':{arc:.45,life:.24,look:'scrap',hit:'scrap'},
 'Lightning Kite':{bolt:['#b9a0ff',.1,2,.8],hit:'spark'},
 'Tainted Spring':{arc:.6,life:.28,look:'stream',hit:'acid'},
 'Elixir Gourd':{arc:.8,life:.3,look:'flask',hit:'acid'},
 'Memory Slab':{arc:.9,life:.3,look:'runestone',hit:'memory'},
 'Soul Exchange':{arc:.3,life:.24,look:'twinsoul',hit:'souls'},
 'Tidal Clock':{arc:.15,life:.24,look:'clock',hit:'tick'},
 'Seal Shrine':{arc:.3,life:.24,look:'paper',hit:'paper'},
 'Old Dam':{arc:.35,life:.22,look:'jet',hit:'splash2'},
 'Rising Pagoda':{arc:.5,life:.22,look:'jade',hit:'stone'},
 'Ghost Ship':{arc:.5,life:.24,look:'ghostball',hit:'phantom'},
 'Ancestor Shrine':{arc:.35,life:.28,look:'spirit',hit:'phantom'},
 'Bubble Fountain':{arc:.6,life:.34,look:'bubble',hit:'bubble'},
 'Kite Terrace':{arc:.3,life:.2,look:'paperkite',hit:'breeze'},
 'Brazier':{arc:0,life:.42,look:'flame',hit:'scorch',through:1},
 'Ember Mortar':{arc:.9,life:.34,look:'fan',hit:'scorch',through:1,muzzle:1},
 'Magma Cannon':{arc:.7,life:.26,look:'magma',hit:'coal',muzzle:1},
 'Phoenix Roost':{arc:0,life:.7,look:'flyby',hit:'none',through:1},
 'Funeral Pyre':{arc:.5,life:.28,look:'soulfire',hit:'soulfire'},
 'Meteor Throne':{arc:2.2,life:.42,look:'meteor',hit:'blast'},
 'Hellgate':{arc:.2,life:.22,look:'magma',hit:'coal'},
 'Heart of the Sun':{beam:'sun',hit:'sun'},
 'Ice Shard':{arc:.05,life:.13,look:'shard',hit:'shard'},
 'Icebreaker':{arc:.15,life:.17,look:'wedge',hit:'shatter'},
 'Glacier':{arc:.9,life:.32,look:'berg',hit:'shatter'},
 'Hail Dome':{arc:1.2,life:.3,look:'hail',hit:'hail'},
 'Frost Lance':{arc:0,life:.12,look:'lance',hit:'shard'},
 'Blizzard Horn':{arc:.1,life:.2,look:'gust',hit:'hail'},
 'Toxic Blizzard':{arc:.35,life:.24,look:'toxic',hit:'plague'},
 'Frozen Time':{arc:0,life:.26,look:'clock',hit:'clock'},
 'Water Jet':{arc:.3,life:.34,look:'gush',hit:'water'},
 'Conductor Reef':{arc:.1,life:.12,look:'jet',hit:'volt'},
 'Iceberg Harbor':{arc:.7,life:.3,look:'berg',hit:'shatter'},
 'Throne of Tides':{arc:.2,life:.18,look:'jet',hit:'volt'},
 'Typhoon Shrine':{arc:.2,life:.24,look:'gust',hit:'water'},
 'Moon Garden':{arc:.8,life:.36,look:'moon',hit:'moon'},
 'Leviathan':{arc:.4,life:.24,look:'jet',hit:'water'},
 // Triples (6.8)
 'Glacier Breaker':{arc:.9,life:.3,look:'berg',hit:'shatter'},
 'Citadel of Oaths':{fall:3.4,life:.18,look:'sword',hit:'judge'},
 'Nerve Storm':{bolt:['#b8ff60',.13,2],hit:'volt'},
 'Star Caller':{beam:'prism',hit:'prism'},
 'Chalice of Truth':{beam:'dawn',hit:'gold'},
 'Rail Oracle':{beam:'rail',hit:'volt'},
 'Plasma Heart':{arc:.3,life:.2,look:'mote',hit:'twain'},
 'Thunder Forge':{arc:.5,life:.2,look:'hammer',hit:'volt'},
 'Twilight Judge':{beam:'doom',hit:'judge'},
 'Soul Reactor':{arc:.35,life:.24,look:'spirit',hit:'souls'},
 'Sky Temple':{arc:1.5,life:.34,look:'slab',hit:'quake'},
 'Archangel Battery':{arc:.15,life:.16,look:'lance',hit:'judge'},
 'Ember Cyclone':{arc:.2,life:.2,look:'gust',hit:'coal'},
 'Steam Tempest':{arc:.2,life:.2,look:'steam',hit:'steam'}}
// Beams that need no flight: colour outside and inside, width, seconds.
const RAY={sun:['#ff9a20','#fff0b0',.26,.34],lamp:['#ffc84a','#fff4c8',.13,.2],dawn:['#ffb030','#fff8dc',.24,.32],doom:['#7a18d0','#ff5a78',.2,.34],mirror:['#ff6a20','#ffc8ff',.15,.24],aurora:['#4fffb0','#e0c8ff',.12,.26],prism:['#ffffff','#ffffff',.07,.24],rail:['#3f8cff','#f0fbff',.24,.3]}
export function createFx(G,towers){
 const {put,pooled,spark,ribbon,flash}=G
 let seen=new WeakSet(),known=new Map(),flying=[],waves=[],pools=[],beams=[],game=null,cast=false,falls=new Map()
 const wave=(x,z,r,life,c,k)=>waves.push({x,z,r,life,c,k,born:G.clock})
 const stain=(x,z,r,life,c,k)=>{pools.push({x,z,r,life,c,k,born:G.clock});if(pools.length>60)pools.shift()}
 const n=(a,b)=>G.quiet?b:a
 const burst=(x,y,z,m,v,up,life,s0,s1,c,k,kind,drag,grav)=>{for(let i=0;i<m;i++){const a=R(PI),q=R(v,v*.3);spark(x,y,z,Math.cos(a)*q,R(up,up*.2),Math.sin(a)*q,R(life,life*.5),s0,s1,c,k,kind,drag,grav)}}
 // One signature impact per element. Wander: the rule's own colour. k scales with tower tier.
 const HIT={
  Fire(x,z,k){flash(x,.7,z,'#ff7a2a',15*k,.32);wave(x,z,1.15*k,.4,'#ff7a26',2.1);stain(x,z,.75*k,1.5,'#ff4a10',.85);burst(x,.3,z,n(13,5),1.9*k,1.5,.5,.58*k,.2,'#ff9130',1.6,1,3.2,.6);burst(x,.35,z,n(12,4),3.4,3.6,.7,.085,.03,'#ffc060',6,0,1.4,-7);if(!G.quiet)for(let i=0;i<3;i++)spark(x+R(.2),.45,z+R(.2),R(.25),R(.8,.4),R(.25),R(1.2,.8),.45,1.05,'#1d1517',1,2,1)},
  Storm(x,z,k){flash(x,.8,z,'#9a78ff',15*k,.2);wave(x,z,.7*k,.26,'#8f62ff',1.8);burst(x,.42,z,n(12,4),3.2,2.6,.4,.09,.03,'#c5b0ff',7,0,2,-6)},
  Frost(x,z,k){flash(x,.6,z,'#58c4ff',10*k,.24);wave(x,z,.95*k,.42,'#53bdff',1.5);stain(x,z,.6*k,1.1,'#3aa8f0',.5);burst(x,.4,z,n(11,4),2.5,2.3,.6,.24,.14,'#8fdcff',1.5,3,1.7,-6);if(!G.quiet)for(let i=0;i<4;i++)spark(x+R(.2),.25,z+R(.2),R(.6),R(.25,.05),R(.6),R(.9,.5),.4,.9,'#69b9e6',.22,0,2)},
  Wander(x,z,k,c='#d9c39a'){flash(x,.7,z,c,11*k,.24);wave(x,z,.8*k,.38,c,1.6);burst(x,.45,z,n(9,3),1.5,1.8,.6,.11,.02,c,3.6,0,2,.4)},
  Steel(x,z,k){flash(x,.6,z,'#ffd08a',7*k,.12);burst(x,.5,z,n(9,3),3.6,2.4,.26,.075,.02,'#ffdca0',6,0,3,-8);burst(x,.5,z,n(3,1),1.8,2,.5,.16,.1,'#c0ccd8',.8,3,1,-9)},
  Venom(x,z,k){flash(x,.5,z,'#8cff30',8*k,.3);wave(x,z,.85*k,.45,'#8ce020',1.1);stain(x,z,.7*k,2.2,'#6cd010',.6);burst(x,.3,z,n(10,4),1.6,2,.6,.16,.06,'#b0ff40',2.6,0,1.6,-6);if(!G.quiet)for(let i=0;i<5;i++)spark(x+R(.25),.3,z+R(.25),R(.35),R(.45,.1),R(.35),R(1.5,.9),.45,.95,i%2?'#3a5c16':'#243a10',.8,2,1.2)},
  Arcane(x,z,k,c){flash(x,.7,z,c,12*k,.22);wave(x,z,.75*k,.4,c,1.9);wave(x,z,.45*k,.55,c,1.6);burst(x,.45,z,n(9,3),1.5,1.7,.6,.11,.02,c,4.5,0,2.4,.6)},
  Stone(x,z,k){flash(x,.5,z,'#ffb060',9*k,.2);wave(x,z,1.25*k,.45,'#e0a060',1.1);burst(x,.25,z,n(9,3),2.2,3,.7,.26,.2,'#8a7458',.9,3,1,-9);if(!G.quiet)for(let i=0;i<7;i++){const a=R(PI);spark(x,.15,z,Math.cos(a)*1.4,R(.5,.1),Math.sin(a)*1.4,R(1.1,.6),.4,.9,'#5c4c3a',.8,2,2.4)}},
  Light(x,z,k){flash(x,1,z,'#ffe08a',15*k,.3);wave(x,z,.8*k,.4,'#ffe07a',1.7);beams.push({a:[x,4.6,z],b:[x,.05,z],w:.2*k,c:'#ffd870',life:.3,born:G.clock,p:1.1});burst(x,.4,z,n(9,3),1.3,2,.7,.1,.02,'#fff0b0',4.6,0,2,.8)},
  Shadow(x,z,k){flash(x,.6,z,'#a040ff',11*k,.26);wave(x,z,.95*k,.36,'#a040ff',1.6);stain(x,z,.6*k,1.1,'#6a18c8',.7);if(!G.quiet)for(let i=0;i<9;i++){const a=R(PI);spark(x+Math.cos(a)*.7,R(.9,.1),z+Math.sin(a)*.7,-Math.cos(a)*1.9,R(.3),-Math.sin(a)*1.9,.4,.15,.03,'#c878ff',3.6,0,.6)}burst(x,.3,z,n(4,1),.6,.9,1.1,.4,.9,'#120819',1,2,1.4,0)},
  Water(x,z,k){flash(x,.5,z,'#5fd0ff',8*k,.22);wave(x,z,1*k,.4,'#7fe0ff',1.3);wave(x,z,.6*k,.55,'#c8f6ff',.9);stain(x,z,.6*k,1.4,'#2f9fd0',.45);burst(x,.3,z,n(14,5),1.9*k,2.8,.6,.13,.06,'#c0f0ff',1.8,0,1.2,-8);if(!G.quiet)for(let i=0;i<4;i++)spark(x+R(.2),.25,z+R(.2),R(.7),R(.7,.3),R(.7),R(.8,.4),.4,.85,'#a8dcee',.45,2,1.8,-1)},
  Jade(x,z,k){flash(x,.6,z,'#6dffa8',9*k,.22);wave(x,z,.8*k,.4,'#6dffa8',1.5);burst(x,.45,z,n(8,3),1.8,2,.5,.2,.1,'#7fe0a8',1.4,3,1.4,-6);burst(x,.5,z,n(6,2),1,1.8,.7,.09,.02,'#ffe08a',4.4,0,1.6,.2)},
  Wind(x,z,k){wave(x,z,1*k,.34,'#9ffff0',1.1);for(let i=0;i<n(14,5);i++){const a=R(PI),r=R(.4,.15);spark(x+Math.cos(a)*r,R(.9,.1),z+Math.sin(a)*r,-Math.sin(a)*2.6,R(1.2,.3),Math.cos(a)*2.6,R(.5,.25),.13,.03,'#c8fff4',2.6,0,1.8)}}
 }
 // Things that lie or stand for a while: rubble, barricades, roots, clouds.
 let props=[]
 const prop=(kind,x,z,life,o={})=>{props.push({kind,x,z,life,born:G.clock,seed:x*3.7+z*5.3+R(9),...o});if(props.length>70)props.shift()}
 const debris=(x,z,k,c,m=9)=>burst(x,.25,z,n(m,3),2.1*k,3.4,.8,.24*k,.18*k,c,.9,3,1,-9)
 const dust=(x,z,k,c='#5c4c3a',m=7)=>{if(!G.quiet)for(let i=0;i<m;i++){const a=R(PI);spark(x,.15,z,Math.cos(a)*1.5*k,R(.5,.1),Math.sin(a)*1.5*k,R(1.2,.6),.4*k,.95*k,c,.8,2,2.2)}}
 const LAND={
  spark(x,z,k){HIT.Storm(x,z,.9*k)},
  thunder(x,z,k){HIT.Storm(x,z,1.6*k);wave(x,z,1.5*k,.4,'#c8b4ff',1.8);stain(x,z,.8*k,1,'#7a4cff',.7);debris(x,z,.8*k,'#5a5468',7)},
  breeze(x,z,k){HIT.Wind(x,z,.55*k)},
  net(x,z,k){HIT.Wind(x,z,.8*k);prop('net',x,z,.7,{k})},
  gale(x,z,k){HIT.Wind(x,z,1.35*k);dust(x,z,1.2*k,'#6f7d78',9);wave(x,z,1.7*k,.45,'#7fd8cc',1.3)},
  glyph(x,z,k){HIT.Arcane(x,z,.75*k,'#d070ff')},
  ley(x,z,k){HIT.Arcane(x,z,1.3*k,'#e8a8ff');for(let i=0;i<4;i++){const a=i*PI/2+R(.4);beams.push({a:[x,.06,z],b:[x+Math.cos(a)*1.1*k,.06,z+Math.sin(a)*1.1*k],w:.06,c:'#e09aff',life:.5,born:G.clock,p:1.2,jag:.6,seed:R(99)})}},
  stone(x,z,k){flash(x,.5,z,'#ffb060',7*k,.16);wave(x,z,.8*k,.35,'#e0a060',.9);debris(x,z,.8*k,'#8a7458',7);dust(x,z,.7*k)},
  scorch(x,z,k){stain(x,z,.5*k,.9,'#ff5a14',.45);burst(x,.3,z,n(4,1),1.2,1.4,.5,.3*k,.06,'#ff8a30',1.4,1,2.4,.7)},
  topple(x,z,k){LAND.crash(x,z,1.25*k);wave(x,z,2.4*k,.6,'#d8a068',.8);debris(x,z,1.9*k,'#5f5140',9)},
  crash(x,z,k){flash(x,.6,z,'#ffb060',12*k,.22);wave(x,z,1.7*k,.5,'#d8a068',1.1);debris(x,z,1.4*k,'#7a6750',16);dust(x,z,1.5*k,'#54483a',12);prop('chips',x,z,1.6,{k})},
  blast(x,z,k){flash(x,.8,z,'#ffd0a0',34*k,.3);wave(x,z,2*k,.45,'#ff9a40',2.4);wave(x,z,1.2*k,.3,'#fff0d0',2);stain(x,z,1.2*k,1.8,'#ff4a10',.9);burst(x,.35,z,n(22,8),3*k,2.4,.55,.8*k,.2,'#ff8a28',1.7,1,3,.8);debris(x,z,1.5*k,'#4a4040',12);if(!G.quiet)for(let i=0;i<8;i++)spark(x+R(.4),.5,z+R(.4),R(.5),R(1.4,.6),R(.5),R(1.8,1),.7,1.5,'#1a1416',1,2,1)},
  plague(x,z,k){flash(x,.5,z,'#8cff30',11*k,.35);wave(x,z,1.2*k,.5,'#8ce020',1.3);stain(x,z,1.1*k,2.6,'#6cd010',.7);burst(x,.35,z,n(14,5),2.1,2.6,.7,.16,.06,'#b8ff40',2.6,0,1.4,-6);for(let i=0;i<n(10,3);i++){const a=R(PI);spark(x,.25,z,Math.cos(a)*R(1.3,.3),R(.5,.1),Math.sin(a)*R(1.3,.3),R(2,1.2),.5,1.25,i%2?'#4a7018':'#2f4a10',.85,2,1.4)}},
  quake(x,z,k){flash(x,.5,z,'#ff8a2a',20*k,.3);wave(x,z,1.7*k,.5,'#ff9a40',1.8);wave(x,z,1*k,.7,'#ffd090',1.2);debris(x,z,1.3*k,'#6b5642',14);dust(x,z,1.3*k);for(let i=0;i<5;i++){const a=i*1.257+R(.4);beams.push({a:[x,.06,z],b:[x+Math.cos(a)*1.4*k,.06,z+Math.sin(a)*1.4*k],w:.07,c:'#ff7a20',life:.55,born:G.clock,p:1.4,jag:.4,seed:Math.random()*99})}},
  thorns(x,z,k){wave(x,z,.45*k,.25,'#9ad830',.9);burst(x,.5,z,n(7,3),1.8,1.8,.45,.16,.1,'#5c6a34',1,3,1.4,-6);burst(x,.45,z,n(4,1),.8,1.2,.5,.1,.04,'#b8ff40',2.6,0,1.4,-4)},
  acid(x,z,k){flash(x,.5,z,'#e0ff30',8*k,.22);stain(x,z,.8*k,2,'#d0e818',.6);burst(x,.4,z,n(12,4),1.5*k,2.6,.6,.12,.05,'#e8ff50',3,0,1.2,-8);if(!G.quiet)for(let i=0;i<4;i++)spark(x+R(.2),.4,z+R(.2),R(.15),R(1.2,.6),R(.15),R(1,.6),.25,.6,'#c8cc90',.35,2,1)},
  bite(x,z,k){flash(x,.5,z,'#7cff50',8*k,.2);for(const d of [-1,1])beams.push({a:[x+d*.3,1.05,z],b:[x+d*.05,.3,z],w:.075,c:'#e8ffd0',life:.24,born:G.clock,p:1.4});stain(x,z,.6*k,1.6,'#4cc020',.6);burst(x,.45,z,n(9,3),1.3,1.7,.6,.14,.05,'#7cff50',2.6,0,1.6,-6)},
  curse(x,z,k){flash(x,.7,z,'#a040ff',12*k,.3);wave(x,z,.9*k,.4,'#a040ff',1.5);stain(x,z,.7*k,1.6,'#6cd010',.6);if(!G.quiet)for(let i=0;i<9;i++){const a=i*.7;spark(x+Math.cos(a)*.3,.4,z+Math.sin(a)*.3,Math.cos(a)*.3,R(1.6,.8),Math.sin(a)*.3,R(1,.6),.2,.04,i%2?'#c070ff':'#a8ff40',2.8,0,1)}burst(x,.3,z,n(4,1),.7,.9,1.1,.45,.95,'#120819',1,2,1.4,0)},
  jade(x,z,k){HIT.Jade(x,z,.85*k)},
  jade2(x,z,k){HIT.Jade(x,z,1.4*k);for(let i=0;i<2;i++)wave(x,z,(1+.6*i)*k,.45+.15*i,i?'#ffe08a':'#6dffa8',1.7);if(!G.quiet)for(let i=0;i<14;i++){const a=i*.9,h=i*.09;spark(x+Math.cos(a)*.4,.1+h,z+Math.sin(a)*.4,-Math.sin(a)*1.6,.8,Math.cos(a)*1.6,.7,.16,.03,i%3?'#6dffa8':'#ffe08a',3.4,0,1)}},
  splash(x,z,k){HIT.Water(x,z,1.05*k);burst(x,.4,z,n(5,2),1.4,2.4,.6,.12,.06,'#ff9a5a',2,3,1.2,-7)},
  kiln(x,z,k){flash(x,.7,z,'#ff8a2a',13*k,.28);wave(x,z,1*k,.4,'#ff7a26',1.8);stain(x,z,.75*k,1.4,'#ff4a10',.8);burst(x,.35,z,n(12,4),2,1.6,.5,.5*k,.15,'#ff9130',1.6,1,3,.6);burst(x,.35,z,n(7,2),2.2,2.8,.7,.17,.12,'#b0603a',1,3,1,-8);burst(x,.5,z,n(5,2),1,1.8,.7,.1,.02,'#6dffa8',4,0,1.6,.2)},
  lantern(x,z,k){flash(x,.9,z,'#ffb050',11*k,.4);wave(x,z,.75*k,.5,'#ffb050',1.3);burst(x,.7,z,n(12,4),.9,1.5,1.2,.13,.03,'#ffc060',4,0,1.4,.5);burst(x,.6,z,n(4,1),1.1,1.2,.8,.2,.14,'#b03a20',1,3,1.6,-3)},
  gold(x,z,k){flash(x,.7,z,'#ffd050',14*k,.3);wave(x,z,1.15*k,.45,'#ffd25a',1.8);stain(x,z,.8*k,2,'#ffa020',.8);burst(x,.35,z,n(18,6),1.7*k,3.2,.8,.14,.08,'#ffd860',3,3,.9,-8);burst(x,.3,z,n(8,3),1.6,1.4,.4,.4,.1,'#ff9a30',1.4,1,3,.5)},
  mercy(x,z,k){flash(x,.8,z,'#8dffe0',9*k,.35);for(let i=0;i<3;i++)wave(x,z,(.5+.3*i)*k,.4+.15*i,i%2?'#fff4c8':'#8dffe0',1.2);if(!G.quiet)for(let i=0;i<7;i++)spark(x+R(.3),R(1.3,.8),z+R(.3),R(.2),-.4,R(.2),R(1.4,.8),.12,.05,'#e8fff4',2,3,1.2)},
  bolt(x,z,k){burst(x,.5,z,n(6,2),2.8,1.9,.24,.06,.02,'#ffdca0',5.5,0,3,-8);for(let i=0;i<3;i++)prop('stuck',x+R(.14),z+R(.14),R(.8,.5),{s:.7})},
  spear(x,z,k){flash(x,.5,z,'#ffd08a',5*k,.12);burst(x,.45,z,n(8,3),2.4,2,.3,.07,.02,'#ffdca0',5.5,0,2.6,-8);prop('stuck',x+R(.1),z+R(.1),1,{s:1.25});dust(x,z,.4,'#6a5a46',4)},
  pierce(x,z,k){flash(x,.6,z,'#ffd08a',13*k,.16);wave(x,z,.9*k,.28,'#ffcf8a',1.5);burst(x,.5,z,n(16,5),4.4,2.8,.3,.09,.02,'#ffdca0',6,0,2.6,-8);burst(x,.45,z,n(7,2),2.4,2.6,.6,.18,.12,'#aab4c0',.9,3,1,-9);prop('stuck',x,z,1.3,{s:2.1})},
  shell(x,z,k){flash(x,.7,z,'#ffb060',18*k,.22);wave(x,z,1.15*k,.36,'#ff9a40',1.7);stain(x,z,.7*k,1.2,'#ff5a14',.7);burst(x,.35,z,n(10,4),2.2*k,1.7,.45,.5*k,.15,'#ff9130',1.6,1,3,.7);burst(x,.4,z,n(12,4),4,3,.45,.1,.06,'#4a4c54',1.2,3,1.6,-9);if(!G.quiet)for(let i=0;i<4;i++)spark(x+R(.3),.45,z+R(.3),R(.3),R(1,.5),R(.3),R(1.4,.8),.5,1.1,'#2a2424',.9,2,1)},
  harpoon(x,z,k){flash(x,.7,z,'#d8e8f8',9*k,.16);wave(x,z,.6*k,.25,'#d8e8f8',1.2);burst(x,.7,z,n(12,4),2.8,2.4,.4,.08,.02,'#e8f0f8',5,0,2.4,-8);burst(x,.8,z,n(5,2),.8,1,1.2,.16,.12,'#8a8478',.8,3,1.6,-2)},
  lamp(x,z,k){flash(x,.7,z,'#ffe08a',7*k,.2);wave(x,z,.55*k,.3,'#ffe07a',1.2);burst(x,.45,z,n(6,2),1.2,1.5,.6,.09,.02,'#fff0b0',4.6,0,2,.8)},
  dawn(x,z,k){flash(x,.8,z,'#ffc860',11*k,.3);wave(x,z,1.1*k,.4,'#ffc040',1.2);wave(x,z,.6*k,.55,'#ffe8a0',.8);stain(x,z,.8*k,1.2,'#ffa020',.45);for(let i=0;i<6;i++){const a=i*1.047+R(.2);beams.push({a:[x,.45,z],b:[x+Math.cos(a)*1.1*k,.12+.5*(i%2),z+Math.sin(a)*1.1*k],w:.06,c:'#ffe08a',life:.24,born:G.clock,p:1.4})}burst(x,.45,z,n(10,4),2,2.4,.6,.11,.02,'#fff0b0',5,0,2,.4)},
  judge(x,z,k){flash(x,1,z,'#ffd880',10*k,.3);wave(x,z,1.1*k,.4,'#ffc850',1.1);wave(x,z,.5*k,.6,'#fff0c0',.6);stain(x,z,.7*k,1.4,'#ffb030',.4);prop('sword',x,z,.55,{k});burst(x,.2,z,n(12,4),2.2,1.6,.5,.1,.02,'#fff4c8',5,0,2,.2);dust(x,z,.6,'#8a7e66',5)},
  claw(x,z,k){flash(x,.6,z,'#a040ff',8*k,.22);wave(x,z,.6*k,.3,'#a040ff',1.3);for(const d of [-1,0,1])beams.push({a:[x+d*.16-.22,1,z+.1],b:[x+d*.16+.16,.12,z-.05],w:.06,c:'#d080ff',life:.22,born:G.clock,p:1.5});burst(x,.4,z,n(5,2),1.2,1.6,.5,.16,.03,'#b060ff',3,0,1.4,-2)},
  blood(x,z,k){flash(x,.5,z,'#ff2030',9*k,.24);wave(x,z,.7*k,.35,'#e01828',1.3);stain(x,z,.6*k,2,'#b00818',.8);burst(x,.45,z,n(14,5),1.9,2.6,.7,.13,.08,'#e01828',1.5,0,1.1,-9);burst(x,.45,z,n(4,1),.6,1,.8,.4,.7,'#3a0810',.8,2,1.2)},
  souls(x,z,k){flash(x,.7,z,'#b050ff',15*k,.3);wave(x,z,1*k,.4,'#a040ff',1.8);stain(x,z,.7*k,1.4,'#7a20d8',.8);burst(x,.35,z,n(10,4),1.8,1.4,.5,.46*k,.12,'#a040ff',1.7,1,2.6,.8);if(!G.quiet)for(let i=0;i<4;i++){const a=i*1.57+R(.4);spark(x+Math.cos(a)*.2,.5,z+Math.sin(a)*.2,Math.cos(a)*.5,R(2,1.2),Math.sin(a)*.5,R(1.2,.8),.3,.05,'#e0b0ff',2.6,0,1)}},
  doom(x,z,k){flash(x,.8,z,'#c030a0',20*k,.35);wave(x,z,1.2*k,.5,'#a030e0',2);wave(x,z,.7*k,.3,'#ff5a78',1.6);stain(x,z,.9*k,1.8,'#5a10a0',.9);prop('rune',x,z,.9,{k});for(let i=0;i<4;i++){const a=i*1.571+R(.3);beams.push({a:[x+Math.cos(a)*.7,.05,z+Math.sin(a)*.7],b:[x+Math.cos(a)*.2,1.3,z+Math.sin(a)*.2],w:.06,c:'#c050ff',life:.4,born:G.clock,p:1.3,jag:.3,seed:Math.random()*99})}burst(x,.3,z,n(5,2),.8,.9,1.2,.45,1,'#120819',1,2,1.4,0)},
  coal(x,z,k){HIT.Fire(x,z,.8*k);burst(x,.35,z,n(7,2),1.8,2.2,.6,.13,.07,'#2a1a16',1,3,1,-8)},
  embers(x,z,k){flash(x,.6,z,'#ff8a30',13*k,.25);wave(x,z,.9*k,.4,'#ff8a30',1.6);stain(x,z,.9*k,1.6,'#ff4a10',.8);for(let i=0;i<n(10,4);i++){const a=i*.63;spark(x,.3,z,Math.cos(a)*2.6,R(3.4,2),Math.sin(a)*2.6,R(.8,.5),.16,.05,i%2?'#ffb050':'#ff6a20',3.4,0,.8,-8)}},
  bird(x,z,k){flash(x,.7,z,'#ffa030',12*k,.25);wave(x,z,.8*k,.35,'#ffa030',1.7);for(const d of [-1,1])beams.push({a:[x+d*.7,1.2,z],b:[x,.35,z],w:.12*k,c:'#ff8a20',life:.26,born:G.clock,p:1.2});burst(x,.5,z,n(9,3),1.6,2,.7,.2,.04,'#ffc050',2.6,0,1.6,.3)},
  soulfire(x,z,k){HIT.Fire(x,z,.8*k);flash(x,.7,z,'#c050ff',10*k,.3);if(!G.quiet)for(let i=0;i<8;i++){const a=i*.8;spark(x+Math.cos(a)*.3,.3,z+Math.sin(a)*.3,-Math.sin(a)*.6,R(1.7,.8),Math.cos(a)*.6,R(1,.6),.2,.04,i%2?'#c46bff':'#ff8a30',2.6,0,.9)}},
  shard(x,z,k){flash(x,.5,z,'#8fdcff',7*k,.18);wave(x,z,.5*k,.28,'#a8e4ff',1.2);burst(x,.5,z,n(9,3),2.2,2.2,.5,.16,.07,'#d8f4ff',1.8,3,1.3,-7)},
  shatter(x,z,k){flash(x,.5,z,'#8fdcff',11*k,.25);wave(x,z,1*k,.4,'#a8e4ff',1.4);stain(x,z,.8*k,1.8,'#6fc8f0',.5);burst(x,.35,z,n(16,5),2.8*k,3.6,.8,.3*k,.12,'#c8ecff',1.5,3,1.1,-8);if(!G.quiet)for(let i=0;i<5;i++)spark(x+R(.3),.2,z+R(.3),R(1),R(.4,.1),R(1),R(1.2,.7),.5,1.1,'#a9d4ea',.3,2,1.6)},
  hail(x,z,k){wave(x,z,1*k,.35,'#bfeaff',1);for(let i=0;i<n(9,3);i++){const a=R(PI),q=Math.random()*.9*k,u=x+Math.cos(a)*q,v=z+Math.sin(a)*q;beams.push({a:[u-.25,2.6,v],b:[u,.15,v],w:.05,c:'#d8f4ff',life:R(.26,.12),born:G.clock,p:1.2});spark(u,.2,v,R(.8),R(1.8,.8),R(.8),.45,.12,.06,'#e8faff',1.8,3,1,-8)}},
  clock(x,z,k){flash(x,.7,z,'#b8a8ff',9*k,.3);for(let i=0;i<3;i++)wave(x,z,(.4+.28*i)*k,.3+.16*i,i%2?'#ffe08a':'#a8c8ff',1.4);for(let i=0;i<n(12,6);i++){const a=i*.5236;spark(x+Math.cos(a)*.5,.5,z+Math.sin(a)*.5,0,0,0,.6,.1,.03,'#e8e0ff',2.6,0,0)}},
  water(x,z,k){HIT.Water(x,z,.6*k)},
  volt(x,z,k){HIT.Water(x,z,.45*k);HIT.Storm(x,z,.45*k)},
  moon(x,z,k){flash(x,.8,z,'#c8e4ff',10*k,.35);wave(x,z,.9*k,.5,'#c8e4ff',1.4);burst(x,.6,z,n(10,4),1,1.4,1.2,.16,.08,'#f4c8dc',1.4,3,1.8,-1.5);burst(x,.5,z,n(6,2),.7,1.4,1,.09,.02,'#ffe8a0',3.4,0,1.4,.2)},
  sun(x,z,k){flash(x,1,z,'#ffd070',24*k,.35);wave(x,z,1.35*k,.45,'#ffc850',2);stain(x,z,1*k,1.6,'#ff9a20',.8);beams.push({a:[x,5,z],b:[x,.05,z],w:.16*k,c:'#ffc040',life:.3,born:G.clock,p:.8});burst(x,.4,z,n(14,5),1.9,2.4,.7,.13,.03,'#ffe090',5,0,1.8,.6)}
 }
 // What a tower that strikes its whole circle does to the ground around it.
 const CIRCLE={
  'Bell of Martyrs'(x,z,r){for(let i=0;i<3;i++)wave(x,z,r*(.4+.3*i),.4+.18*i,['#ffe07a','#b070ff','#a8ff50'][i],.8);flash(x,.7,z,'#ffd890',10,.35);for(let i=0;i<n(14,5);i++){const a=i*.45;spark(x+Math.cos(a)*r*.35,.3,z+Math.sin(a)*r*.35,Math.cos(a)*1.9,R(.5,.2),Math.sin(a)*1.9,R(.9,.5),.13,.03,i%3?'#ffd870':'#c878ff',2.6,0,1.1)}},
  'Quagmire'(x,z,r){wave(x,z,r,.5,'#7a8a30',0.55);for(let i=0;i<n(12,4);i++){const a=R(PI),q=R(r,.6);spark(x+Math.cos(a)*q,.08,z+Math.sin(a)*q,R(.2),R(1.8,.9),R(.2),R(.7,.4),.24,.16,i%3?'#5a4e2a':'#9fd830',i%3?.9:2.2,i%3?3:0,1,-6)}},
  'Burning Mire'(x,z,r){wave(x,z,r,.5,'#ff6a1c',0.99);for(let i=0;i<n(18,6);i++){const a=i*.35+R(.1);spark(x+Math.cos(a)*r*.75,.1,z+Math.sin(a)*r*.75,Math.cos(a)*.7,R(1.3,.5),Math.sin(a)*.7,R(.7,.4),.55,.12,i%4?'#ff7a20':'#1a1210',i%4?1.5:.9,i%4?1:2,1.4,.4)}},
  'Rotfrost Mire'(x,z,r){wave(x,z,r,.55,'#8fe8d8',0.77);for(let i=0;i<n(14,5);i++){const a=i*.45+R(.2),q=R(r,.7);spark(x+Math.cos(a)*q,.05,z+Math.sin(a)*q,0,R(1.6,.7),0,R(.6,.35),.3,.18,i%3?'#a8e8f0':'#a8ff40',i%3?1.4:2.4,3,1.2,-4)}},
  'Deathfrost Maw'(x,z,r){wave(x,z,r,.45,'#b080ff',0.94);wave(x,z,r*.7,.6,'#a8ecff',0.66);for(let i=0;i<n(12,4);i++){const a=i*.52;beams.push({a:[x+Math.cos(a)*r*.8,.9,z+Math.sin(a)*r*.8],b:[x+Math.cos(a)*r*.62,.05,z+Math.sin(a)*r*.62],w:.06,c:i%2?'#d8f4ff':'#b080ff',life:.28,born:G.clock,p:1.2})}},
  'Bog Glacier'(x,z,r){wave(x,z,r,.8,'#8fd8e8',0.66);for(let i=0;i<n(12,4);i++){const a=R(PI);spark(x,.2,z,Math.cos(a)*r*1.4,R(.1),Math.sin(a)*r*1.4,R(1.5,1),.5,1.1,'#8fc8d4',.3,2,1.2)}},
  'Sporeheart'(x,z,r){wave(x,z,r,.6,'#a8ff30',0.88);wave(x,z,r*.6,.4,'#d8ff80',0.72);for(let i=0;i<n(26,8);i++){const a=R(PI),q=R(1,.3);spark(x+R(.4),1.3,z+R(.4),Math.cos(a)*r*q,R(.6,-.3),Math.sin(a)*r*q,R(1.6,.8),i%3?.1:.5,i%3?.05:1,i%3?'#d0ff60':'#48701a',i%3?3.4:.7,i%3?0:2,1.2,-.5)}},
  'Spore Bed'(x,z,r){wave(x,z,r,.45,'#8ce020',0.5);for(let i=0;i<n(12,4);i++){const a=i*.52+R(.2);spark(x+Math.cos(a)*.25,.7,z+Math.sin(a)*.25,Math.cos(a)*r*.9,R(.5,.1),Math.sin(a)*r*.9,R(1.4,.8),i%2?.35:.09,i%2?.8:.04,i%2?'#55781e':'#c8ff50',i%2?.6:3,i%2?2:0,1.3,-.3)}},
  'Death Bell'(x,z,r){for(let i=0;i<4;i++)wave(x,z,r*(.35+.22*i),.35+.18*i,i%2?'#e0b0ff':'#9040f0',.9);flash(x,.8,z,'#b060ff',14,.4);for(let i=0;i<n(16,5);i++){const a=i*.393;spark(x+Math.cos(a)*r*.5,.15,z+Math.sin(a)*r*.5,Math.cos(a)*1.4,R(.7,.2),Math.sin(a)*1.4,R(.9,.5),i%3?.14:.5,i%3?.03:.95,i%3?'#c878ff':'#1c1028',i%3?3:.9,i%3?0:2,1.2)}},
 'Flame Vent'(x,z,r){flash(x,.6,z,'#ff7a20',12,.2);const m=n(8,3);for(let d=0;d<4;d++){const A=d*PI/2,X=Math.sin(A),Z=Math.cos(A);stain(x+X*r*.6,z+Z*r*.6,.45,.5,'#ff5a14',.5);for(let i=0;i<m;i++)spark(x+X*.3,.35,z+Z*.3,X*r*R(3.4,2.2)+R(.35),R(.5,.1),Z*r*R(3.4,2.2)+R(.35),R(.42,.28),.2,.5,i%4?'#ff8a28':'#ffe08a',1.8,1,1.4,.5)}},
  'Winter Bell'(x,z,r){for(let i=0;i<3;i++)wave(x,z,r*(.5+.25*i),.35+.15*i,i%2?'#e8faff':'#6fc8ff',.9);for(let i=0;i<n(12,4);i++){const a=i*.52;spark(x+Math.cos(a)*r*.8,.1,z+Math.sin(a)*r*.8,0,R(1.1,.4),0,R(.9,.5),.18,.06,'#d8f4ff',1.8,3,1,-1)}},
  'Eternal Winter'(x,z,r){wave(x,z,r,.55,'#8fdcff',1);wave(x,z,r*.65,.4,'#e8faff',.8);for(let i=0;i<n(20,6);i++){const a=i*.314;spark(x,.9,z,Math.cos(a)*r*1.5,R(.3,-.2),Math.sin(a)*r*1.5,R(1,.6),i%2?.14:.6,i%2?.05:1.1,i%2?'#e8faff':'#8fc8e0',i%2?2:.3,i%2?3:2,1.2)}},
  'Plague Winter'(x,z,r){wave(x,z,r,.6,'#a8f0b0',.8);for(let i=0;i<n(16,5);i++){const a=R(PI),q=r*Math.sqrt(Math.random());spark(x+Math.cos(a)*q,R(1.2,.5),z+Math.sin(a)*q,R(.4),-.7,R(.4),R(1.3,.7),.12,.05,i%3?'#e0fbff':'#b8ff50',2,3,.6)}},
  'Leviathan'(x,z,r){for(let i=0;i<3;i++)wave(x,z,r*(.55+.22*i),.4+.16*i,i%2?'#c8f4ff':'#3fb0e0',1.1);for(let i=0;i<n(26,8);i++){const a=i*.242;spark(x+Math.cos(a)*.5,.15,z+Math.sin(a)*.5,Math.cos(a)*r*1.5,R(2.6,1.4),Math.sin(a)*r*1.5,R(.9,.5),i%3?.16:.5,i%3?.06:.9,i%3?'#d8f6ff':'#7fb8d0',i%3?1.8:.5,i%3?0:2,1,-6)}},
  'Vortex'(x,z,r){for(let j=0;j<3;j++)wave(x,z,r*(1-.28*j),.4+.1*j,j?'#5fc8bc':'#c8fff4',.8);for(let i=0;i<n(26,8);i++){const a=i*.42,q=r*(.35+.6*((i*7)%10)/10);spark(x+Math.cos(a)*q,.15,z+Math.sin(a)*q,-Math.sin(a)*3.6,R(1.4,.4),Math.cos(a)*3.6,R(.55,.3),i%4?.12:.5,i%4?.03:.9,i%4?'#d8fff8':'#6f827c',i%4?2.2:.6,i%4?0:2,1.6)}},
  'Static Field'(x,z,r){wave(x,z,r,.35,'#9a7cff',1);const m=n(9,4);for(let i=0;i<m;i++){const a=i*2*PI/m+R(.3);beams.push({a:[x+Math.cos(a)*.4,.65,z+Math.sin(a)*.4],b:[x+Math.cos(a)*r,.06,z+Math.sin(a)*r],w:.06,c:i%2?'#e0d4ff':'#8f62ff',life:R(.3,.16),born:G.clock,p:1.4,jag:1,seed:R(99)})}flash(x,.6,z,'#9a78ff',16,.2)},
  'Temple Gong'(x,z,r){for(let i=0;i<4;i++)wave(x,z,r*(.4+.2*i),.35+.16*i,i%2?'#fff0b0':'#ffc850',0.83);flash(x,.8,z,'#ffd070',12,.35)}
 }
 /* Effects for the class rules, asked for with casts {fx6:name,x,y,r,age:0}. Optional: el, time (seconds it stays), tx/ty. Unknown names do nothing. */
 const BOW=['#ff5a4a','#ffb030','#ffe860','#5fe070','#4fb8ff','#a070ff']
 Object.assign(LAND,{
  twain(x,z,k){flash(x,.6,z,'#ffb080',12*k,.25);wave(x,z,.9*k,.35,'#ff8a40',1.6);wave(x,z,.55*k,.5,'#a8e4ff',1.6);burst(x,.4,z,n(9,3),2,2.2,.6,.18,.07,'#d8f4ff',1.8,3,1.3,-7);burst(x,.35,z,n(9,3),1.7,1.5,.5,.45*k,.14,'#ff9130',1.6,1,3,.6)},
  steam(x,z,k){flash(x,.6,z,'#ffc090',9*k,.2);wave(x,z,1*k,.4,'#e8f6ff',1.2);burst(x,.35,z,n(12,4),1.7,1.5,1,.4,1,'#dfeaf0',.7,2,1.6,.5);burst(x,.4,z,n(7,2),2.4,2.2,.5,.12,.06,'#c0f0ff',1.8,0,1.2,-8)},
  icebolt(x,z,k){HIT.Storm(x,z,.8*k);burst(x,.45,z,n(8,3),2,2.2,.5,.17,.07,'#d8f4ff',1.8,3,1.3,-7)},
  petals(x,z,k){flash(x,.6,z,'#a8fff0',9*k,.3);wave(x,z,.9*k,.45,'#c8f8ff',1.4);burst(x,.5,z,n(12,4),1.3,1.6,1.1,.17,.09,'#eaf8ff',1.6,3,1.6,-1.8);burst(x,.5,z,n(5,2),.8,1.5,.9,.09,.02,'#ffe08a',4,0,1.4,.2)},
  chime(x,z,k){HIT.Storm(x,z,.6*k);wave(x,z,.7*k,.4,'#6dffb0',1.6);burst(x,.5,z,n(4,1),1,2.2,.6,.12,.08,'#ffd25a',3,3,.7,-6)},
  phantom(x,z,k){flash(x,.6,z,'#5fe8c8',8*k,.25);wave(x,z,.7*k,.35,'#7ff0d8',1.4);burst(x,.4,z,n(6,2),1.1,1.7,.7,.18,.03,'#9fffe8',2.4,0,1.2,.3)},
  forged(x,z,k){HIT.Steel(x,z,.8*k);for(const d of [-1,1])beams.push({a:[x-d*.35,.95,z+.05],b:[x+d*.3,.2,z-.05],w:.05,c:'#a8ffd0',life:.2,born:G.clock,p:1.5})},
  scrap(x,z,k){HIT.Storm(x,z,.5*k);burst(x,.45,z,n(8,3),2.4,2.6,.6,.17,.12,'#aab4c0',.9,3,1,-9)},
  memory(x,z,k){HIT.Arcane(x,z,.8*k,'#d070ff');debris(x,z,.7*k,'#6f6878',6)},
  tick(x,z,k){HIT.Water(x,z,.55*k);wave(x,z,.6*k,.5,'#ffe08a',1.2)},
  paper(x,z,k){flash(x,.7,z,'#ff8a9a',6*k,.2);wave(x,z,.6*k,.35,'#d890ff',1.3);burst(x,.6,z,n(6,2),1.1,1.7,.8,.16,.1,'#f8ecc0',1.1,3,1.8,-2)},
  splash2(x,z,k){HIT.Water(x,z,1*k);debris(x,z,.6*k,'#81745e',5)},
  bubble(x,z,k){flash(x,.6,z,'#a8ecff',5*k,.2);wave(x,z,.6*k,.35,'#c8f6ff',1.3);burst(x,.5,z,n(9,3),1.2,1.9,.6,.15,.12,'#c8f4ff',1.4,0,1.4,-3)},
  quills(x,z,k){HIT.Wind(x,z,.6*k);burst(x,.6,z,n(10,3),1.3,1.7,1,.16,.1,'#c8d8a0',1.1,3,1.8,-2);burst(x,.4,z,n(6,2),1.4,1.6,.6,.13,.05,'#b0ff40',2.4,0,1.5,-5)},
  dune(x,z,k){flash(x,.5,z,'#ffd890',7*k,.2);wave(x,z,1*k,.4,'#e0b870',1.2);dust(x,z,1.2*k,'#a08450',10);burst(x,.3,z,n(12,4),2.4,2.2,.6,.1,.05,'#e8c890',1.4,0,1.6,-6)},
  prism(x,z,k){flash(x,.7,z,'#ffffff',8*k,.2);BOW.forEach((c,i)=>{const a=i*1.047+R(.2);burst(x+Math.cos(a)*.1,.5,z+Math.sin(a)*.1,n(2,1),1.4,2,.6,.12,.03,c,3.4,0,1.6,-2)});wave(x,z,.7*k,.35,'#e8f8ff',1.3)}
 })
 CIRCLE['Eel Pit']=(x,z,r)=>{wave(x,z,r,.4,'#a8ff40',.9);wave(x,z,r*.6,.3,'#c8b0ff',.9);const m=n(6,3);for(let i=0;i<m;i++){const a=i*2*PI/m+R(.4);beams.push({a:[x+Math.cos(a)*.3,.55,z+Math.sin(a)*.3],b:[x+Math.cos(a)*r*.95,.1,z+Math.sin(a)*r*.95],w:.05,c:i%2?'#c8ff60':'#b090ff',life:R(.3,.16),born:G.clock,p:1.3,jag:.8,seed:R(99)})}burst(x,.3,z,n(8,3),1.4,2,.6,.13,.05,'#b8ff40',2.4,0,1.2,-6)}
 const ray8=(x,y,z,u,v,w,c,life,k=1.3,jag)=>beams.push({a:[x,y,z],b:[u,v,w],w:jag?.07:.1,c,life,born:G.clock,p:k,...(jag?{jag,seed:R(99)}:{})})
 const FX6={
  // The Wanderer: a soul leaps, a spark strikes, a new rule begins
  soul18(c){const dx=c.x-c.tx,dz=c.y-c.ty,m=n(9,4);beams.push({a:[c.tx,.6,c.ty],b:[c.x,.6,c.y],w:.16,c:'#8a40f0',life:.42,born:G.clock,p:1.2});beams.push({a:[c.tx,.7,c.ty],b:[c.x,.65,c.y],w:.05,c:'#e8d0ff',life:.3,born:G.clock,p:1.4});for(let i=0;i<m;i++){const f=i/m;spark(c.tx+dx*f,.55+.3*Math.sin(f*PI),c.ty+dz*f,dx*.8,R(.5,.2),dz*.8,R(.6,.35),.22,.04,i%2?'#c8a0ff':'#7a30e0',2,1,1.2)}wave(c.x,c.y,.6,.35,'#a060ff',1.7);flash(c.x,.7,c.y,'#9a50ff',11,.25)},
  spark18(c){if(c.tx!==undefined)beams.push({a:[c.tx,1.2,c.ty],b:[c.x,.9,c.y],w:.05,c:'#ffe08a',life:.3,born:G.clock,p:1.3});flash(c.x,1.1,c.y,'#ffe08a',9,.18);burst(c.x,1,c.y,n(7,2),1.4,1.5,.4,.09,.02,'#fff0b0',5,0,2,.4)},
  hue18(c){const ink=c.hue==='dark'?'#a060ff':c.hue==='bright'?'#ffdc7a':'#7fe0c0';wave(8,5,11,1.1,ink,1.8);flash(8,3,5,ink,50,.8);if(c.hue==='colorful')['#ff7a26','#4fb8ff','#a6ff3c','#ffe89a'].forEach((q,i)=>wave(8,5,8-1.5*i,1+.1*i,q,1.4))},
  // 6.16
  hurry9(c){const ink=(Rune.elements[c.el]||{}).color||'#ffe0a0';wave(c.x,c.y,c.r,.45,ink,1.3);for(let i=0;i<n(6,3);i++){const a=R(PI),v=c.r*.7;spark(c.x+Math.cos(a)*v,.3,c.y+Math.sin(a)*v,0,R(2.6,1.4),0,.5,.12,.03,ink,2.4)}},
  first9(c){HIT.Steel(c.x,c.y,1);flash(c.x,.8,c.y,'#fff0c8',16,.25);wave(c.x,c.y,.8,.25,'#ffe6b0',1.6)},
  // Triples (6.8)
  spikes(c){const h=.75-.14*c.n;for(let i=0;i<n(4,2);i++)prop('spike8',c.x+R(.3),c.y+R(.3),.75,{h:h*R(1.1,.7),ry:R(PI)});wave(c.x,c.y,.7,.3,'#c8f0ff',1.2);burst(c.x,.2,c.y,n(5,2),1.6,2.4,.5,.16,.06,'#d8f6ff',1.8,3,1.4,-7)},
  cross(c){for(const [u,v] of [[1,0],[0,1]]){ray8(c.x-u*c.r,.25,c.y-v*c.r,c.x+u*c.r,.25,c.y+v*c.r,'#ffd870',.34,1.7);ray8(c.x-u*c.r,.25,c.y-v*c.r,c.x+u*c.r,.25,c.y+v*c.r,'#ffffff',.2,1)}flash(c.x,1,c.y,'#ffe09a',14,.25)},
  nerve(c){ray8(c.x,.7,c.y,c.tx,.6,c.ty,'#b8ff50',.26,1.4,.8);HIT.Venom(c.tx,c.ty,.4)},
  star(c){beams.push({a:[c.x+1.7,6,c.y-1],b:[c.x,.3,c.y],w:.16,c:'#ffe9a0',life:.24,born:G.clock,p:1.6});HIT.Arcane(c.x,c.y,.7,'#d8a0ff');wave(c.x,c.y,c.r,.3,'#ffe9b0',1.6)},
  truth(c){ray8(c.x,.6,c.y,c.tx,.6,c.ty,'#ffc850',.32,1.7);ray8(c.x,.6,c.y,c.tx,.6,c.ty,'#fffbe8',.2,1)},
  skip(c){HIT.Fire(c.x,c.y,1);dust(c.x,c.y,.8,'#54483a',4);wave(c.x,c.y,c.r,.3,'#ffb060',1.6)},
  brew(c){const q=['#ff8a2a','#5fd0ff','#ffd25a'][c.n];HIT[c.el](c.x,c.y,.9);wave(c.x,c.y,c.r,.4,q,1.8);burst(c.x,.5,c.y,n(12,4),2,2.8,.7,.14,.06,q,2.6,0,1.2,-7)},
  sunray(c){const A=[c.tx,.25,c.ty],B=[c.ux,.25,c.uy];ray8(c.x,1.5,c.y,...A,'#ffb030',.4,1.8);ray8(...A,...B,'#ffc850',.4,1.8);ray8(...A,...B,'#fffbe0',.24,1.2);flash(...A,'#ffc860',18,.35)},
  surplus(c){for(let i=0;i<3;i++)beams.push({a:[c.x,1.6,c.y],b:[c.tx,.5,c.ty],w:.42-.13*i,c:i?'#f4fdff':'#3f8cff',life:.55-.1*i,born:G.clock,p:1.8});ray8(c.x,1.6,c.y,c.tx,.5,c.ty,'#8fd8ff',.5,1.6,1);HIT.Storm(c.tx,c.ty,2);wave(c.tx,c.ty,2.4,.6,'#7fc8ff',2.2);flash(c.tx,1,c.ty,'#8fd0ff',60,.5)},
  plasmahit(c){HIT.Storm(c.x,c.y,c.r);wave(c.x,c.y,c.r*1.2,.35,'#ff70e0',1.7);burst(c.x,.6,c.y,n(8,3),2.4,2.4,.45,.16,.03,'#ff9af0',3.4,0,1.6,-5)},
  weapon(c){ray8(c.x,1.35,c.y,c.tx,.5,c.ty,'#ffb870',.18,1.4,.8);HIT.Storm(c.tx,c.ty,.3)},
  ignite(c){burst(c.x,.3,c.y,n(9,4),.8,2.6,.55,.42,.1,'#ff8a2a',1.8,1,1,.5);wave(c.x,c.y,.8,.3,'#ff7a22',1.4);flash(c.x,.6,c.y,'#ff7a22',8,.25)},
  shelled(c){for(let i=0;i<3;i++){const x=c.x+R(.7),z=c.y+R(.7);beams.push({a:[x+1.2,4.4,z-.4],b:[x,.1,z],w:.09,c:'#b8ff50',life:.2+.08*i,born:G.clock,p:1.2});HIT.Venom(x,z,.7)}dust(c.x,c.y,.9,'#4a5230',5)},
  eaten(c){for(let i=0;i<n(9,4);i++){const f=i/9;spark(c.x+(c.tx-c.x)*f*.4,.6,c.y+(c.ty-c.y)*f*.4,(c.tx-c.x)*1.7,.6,(c.ty-c.y)*1.7,.7,.22,.05,i%2?'#b080ff':'#bfefff',2.4,0,.8)}ray8(c.x,.5,c.y,c.tx,.6,c.ty,'#a070ff',.4,1.2)},
  again8(c){const y=.6;for(let i=0;i<2;i++)wave(c.x,c.y,.5+.3*i,.3+.1*i,i?'#c0a0ff':'#9fe4ff',1.5);LAND.clock?.(c.x,c.y,.5);flash(c.x,y,c.y,'#b0a0ff',7,.2)},
  storm8(c){for(let i=0;i<n(26,9);i++){const x=R(17,-1),z=R(11,0);beams.push({a:[x,R(1.6,.3),z],b:[x+R(3,1.6),R(1.6,.3),z+R(.4)],w:.05,c:'#c8fff4',life:R(.7,.35),born:G.clock,p:.9})}wave(8,5,12,.8,'#a0f0e4',1.1)},
  angel(c){ray8(c.x,7,c.y,c.x,.1,c.y,'#ffd870',.6,1.8);ray8(c.x,7,c.y,c.x,.1,c.y,'#fffbe8',.4,1.4);HIT.Light(c.x,c.y,1.6);wave(c.x,c.y,c.r*1.2,.5,'#ffe9b0',2.2);dust(c.x,c.y,1,'#8a7c64',7);flash(c.x,1.4,c.y,'#ffe09a',40,.5)},
  impact(c){HIT.Fire(c.x,c.y,c.r*1.1);HIT.Stone(c.x,c.y,c.r*.8);for(let i=0;i<3;i++)wave(c.x,c.y,c.r*(.8+.45*i),.5+.2*i,i?'#ff7a22':'#ffe0a0',2.4);debris(c.x,c.y,c.r*.8,'#4a3430',n(12,5));dust(c.x,c.y,c.r*1.2,'#3a2c24',n(12,5));flash(c.x,1.6,c.y,'#ff9a40',90,.7)},
  catch(c){ray8(c.x,.6,c.y,c.tx,.6,c.ty,'#8fe0a0',.3,1.1,.4);burst(c.tx,.7,c.ty,n(4,2),.6,.9,.6,.14,.04,'#9dff9a',2.4,0,1)},
  icebreak(c){const r=c.r||1.2;flash(c.x,.8,c.y,'#c8f0ff',16,.25);wave(c.x,c.y,r,.35,'#d8f6ff',1.5);burst(c.x,.6,c.y,n(16,5),3,3.2,.7,.26,.1,'#c8f0ff',1.8,3,1.4,-8);const m=n(6,3);for(let i=0;i<m;i++){const a=i*2*PI/m+R(.4);beams.push({a:[c.x,.6,c.y],b:[c.x+Math.cos(a)*r,.35,c.y+Math.sin(a)*r],w:.06,c:'#e8fbff',life:.2,born:G.clock,p:1.2})}},
  stomp(c){wave(c.x,c.y,c.r||1,.35,'#d8a068',1);debris(c.x,c.y,.7,'#8a7458',5);dust(c.x,c.y,.9,'#54483a',5)},
  kitehit(c){beams.push({a:[c.tx,2.3,c.ty],b:[c.x,.5,c.y],w:.05,c:'#c8ffe8',life:.28,born:G.clock,p:1.4});HIT.Wind(c.x,c.y,.6);flash(c.x,.7,c.y,'#ffe08a',7,.2)},
  plate(c){beams.push({a:[c.tx,.6,c.ty],b:[c.x,.5,c.y],w:.06,c:'#b9a0ff',life:.22,born:G.clock,p:1.4,jag:.5,seed:R(99)});if(!G.quiet)for(let i=0;i<4;i++){const f=i/4;spark(c.tx+(c.x-c.tx)*f,.6,c.ty+(c.y-c.ty)*f,(c.x-c.tx)*2,R(1,.3),(c.y-c.ty)*2,.35,.16,.12,'#c0ccd8',.9,3,1,-5)}burst(c.x,.5,c.y,n(5,2),2.6,2.2,.35,.09,.03,'#ffdca0',5,0,2.4,-8)},
  unseal(c){const r=c.r||1.3;flash(c.x,.8,c.y,'#ff7a9a',26,.35);wave(c.x,c.y,r*1.1,.45,'#ff6a8a',2.1);wave(c.x,c.y,r*.7,.35,'#e0a0ff',1.9);['#6ee0ff','#d080ff','#8fff9a'].forEach((q,i)=>{const a=i*2.094+R(.3);beams.push({a:[c.x+Math.cos(a)*r,.9,c.y+Math.sin(a)*r],b:[c.x,.5,c.y],w:.1,c:q,life:.32,born:G.clock,p:1.4})});burst(c.x,.8,c.y,n(16,5),2,2.4,.9,.18,.1,'#f8ecc0',1.1,3,1.6,-3)},
  pop(c){const r=c.r||1.2;flash(c.x,.7,c.y,'#b8f0ff',14,.22);wave(c.x,c.y,r*1.1,.32,'#e0faff',2);wave(c.x,c.y,r*.7,.45,'#7fd0ff',1.3);burst(c.x,.6,c.y,n(18,6),2.6,2.6,.55,.14,.05,'#d8f8ff',1.9,0,1.3,-6)},
  tide(c){for(let i=0;i<3;i++)wave(c.x,c.y,c.r*(.5+.28*i),.5+.18*i,i%2?'#e0faff':'#4fb8f0',1.7);flash(c.x,1,c.y,'#7fd8ff',14,.5);burst(c.x,.2,c.y,n(16,5),2.4,2.2,.8,.16,.08,'#c8f4ff',1.6,0,1.2,-6)},
  memory(c){wave(c.x,c.y,.75,.35,'#e0a0ff',1.9);for(let i=0;i<2;i++){const a=R(PI);beams.push({a:[c.x+Math.cos(a)*.3,.06,c.y+Math.sin(a)*.3],b:[c.x+Math.cos(a)*.15,1.2,c.y+Math.sin(a)*.15],w:.07,c:i?'#ffffff':'#c060ff',life:.26,born:G.clock,p:1.3})}flash(c.x,.5,c.y,'#c060ff',9,.2)},
  elixir(c){beams.push({a:[c.tx,1.2,c.ty],b:[c.x,1.4,c.y],w:.14,c:'#a8ff50',life:.4,born:G.clock,p:1.2});for(let i=0;i<n(22,7);i++)spark(c.x+R(.35),R(2.2,1.6),c.y+R(.35),R(.2),-2.6,R(.2),R(.7,.4),.2,.1,i%3?'#a8ff40':'#e8ffb0',2.2,0,.4,-4);LAND.acid(c.x,c.y,1.5);LAND.plague(c.x,c.y,.9)},
  zap(c){beams.push({a:[c.tx,1.35,c.ty],b:[c.x,.4,c.y],w:.075,c:'#c8b4ff',life:.2,born:G.clock,p:1.5,jag:1,seed:R(99)});HIT.Storm(c.x,c.y,.35)},
  trade(c){for(const [A,B,q] of [[[c.x,c.y],[c.tx,c.ty],'#ff5a7a'],[[c.tx,c.ty],[c.x,c.y],'#7ff0d8']]){const o=q==='#ff5a7a'?.12:-.12;beams.push({a:[A[0]+o,.8,A[1]+o],b:[B[0]+o,.6,B[1]+o],w:.1,c:q,life:.5,born:G.clock,p:1.1});flash(B[0],.7,B[1],q,10,.4);wave(B[0],B[1],.8,.45,q,1.7);if(!G.quiet)for(let i=0;i<9;i++){const f=i/9;spark(A[0]+(B[0]-A[0])*f,.7+R(.2),A[1]+(B[1]-A[1])*f,(B[0]-A[0]),R(.4,.1),(B[1]-A[1]),.6,.2,.04,q,2.6,0,1)}}},
  forge(c){beams.push({a:[c.x,.9,c.y],b:[c.tx,.9,c.ty],w:.1,c:'#a8ffd0',life:.7,born:G.clock,p:1.1});FX6.awaken({x:c.tx,y:c.ty});burst(c.tx,.9,c.ty,n(16,5),2.6,2.6,.6,.09,.03,'#ffdca0',5,0,2,-7)},
  shade(c){flash(c.x,.6,c.y,'#9a60ff',14,.4);wave(c.x,c.y,.9,.5,'#a880ff',1.8);beams.push({a:[c.x,3,c.y],b:[c.x,.05,c.y],w:.1,c:'#c0a0ff',life:.4,born:G.clock,p:1.3});burst(c.x,.2,c.y,n(10,3),.9,1.4,.8,.24,.05,'#7a50e0',1.8,0,1.2)},
  jackpot(c){flash(c.x,1,c.y,'#ffe070',34,.5);for(let i=0;i<3;i++)wave(c.x,c.y,c.r*(.6+.3*i),.4+.15*i,i%2?'#6dffb0':'#ffd25a',1.9);burst(c.x,.6,c.y,n(28,9),2,4,1,.16,.1,'#ffd25a',3,3,.8,-7);beams.push({a:[c.x,6,c.y],b:[c.x,.1,c.y],w:.24,c:'#6dffb0',life:.45,born:G.clock,p:1.3,jag:.6,seed:R(99)})},
  leech(c){flash(c.x,1.3,c.y,'#c8ff60',16,.6);beams.push({a:[c.x,5,c.y],b:[c.x,1,c.y],w:.16,c:'#e8ffb0',life:.7,born:G.clock,p:1.1});burst(c.x,1.2,c.y,n(16,5),.7,1.4,1.4,.13,.03,'#ffe9a0',4,0,1.2,.5)},
  swamp(c){const r=c.r||1.5;flash(c.x,.6,c.y,'#d8ff40',24,.35);wave(c.x,c.y,r*1.1,.4,'#c8ff30',2);wave(c.x,c.y,r*.7,.3,'#ffb040',1.8);stain(c.x,c.y,r*.8,1.4,'#8fc020',.8);burst(c.x,.3,c.y,n(15,5),2.4,1.8,.5,.6,.15,'#c8e030',1.6,1,3,.6);burst(c.x,.4,c.y,n(7,2),2,2.6,.6,.12,.04,'#ffb040',3,0,1.3,-6)},
  swept(c){LAND.lamp(c.x,c.y,1.2);beams.push({a:[c.x+R(.3),2.4,c.y+R(.3)],b:[c.x,.4,c.y],w:.07,c:'#c8b0ff',life:.2,born:G.clock,p:1.4,jag:1,seed:R(99)})},
  swords(c){for(let i=0;i<3;i++){const a=i*2.1+R(.5);beams.push({a:[c.x+Math.cos(a)*.55,1,c.y+Math.sin(a)*.55],b:[c.x-Math.cos(a)*.45,.2,c.y-Math.sin(a)*.45],w:.07,c:i?'#f0d8ff':'#c060ff',life:.24,born:G.clock,p:1.6})}HIT.Arcane(c.x,c.y,.6,'#d090ff')},
  lotus(c){const r=c.r||1.8;flash(c.x,.8,c.y,'#a8fff0',26,.5);wave(c.x,c.y,r*1.1,.5,'#d8f8ff',2);stain(c.x,c.y,r*.9,1.8,'#6fc8f0',.7);prop('bloom',c.x,c.y,1.1,{r});burst(c.x,.5,c.y,n(18,6),2,2,1.2,.2,.1,'#eaf8ff',1.7,3,1.5,-2)},
  ravens(c){const m=Math.min(n(6,2),c.n||4);for(let i=0;i<m;i++)if(flying.length<80){const from=[c.tx+R(.5),1.7+R(.3),c.ty+R(.5)],s={tx:c.x+R(.2),ty:c.y+R(.2)};flying.push({s,k:.8,st:SHOT['Raven Roost'],from,land:i?()=>{}:()=>LAND.claw(c.x,c.y,.9),born:G.clock,life:.24+.05*i})}},
  crossfire(c){flash(c.x,.6,c.y,'#ffc060',10,.2);const a=c.a||0,u=Math.cos(a),v=Math.sin(a);for(const d of [-1,1])beams.push({a:[c.x+d*u*1.1,.7,c.y+d*v*1.1],b:[c.x,.5,c.y],w:.08,c:'#ffb040',life:.26,born:G.clock,p:1.6});wave(c.x,c.y,.6,.3,'#ffb040',1.6);burst(c.x,.6,c.y,n(8,3),2,2.4,.6,.2,.14,'#a7afba',1,3,1,-9)},
  ring(c){flash(c.x,.8,c.y,'#ffd070',20,.35);wave(c.x,c.y,1.2,.45,'#ffd070',2.2);prop('cage',c.x,c.y,1);dust(c.x,c.y,.8,'#6a5a46',8);burst(c.x,.6,c.y,n(12,4),2.4,2.8,.7,.2,.14,'#a7afba',1,3,1,-9)},
  shotdown(c){flash(c.x,.6,c.y,'#ffb060',16,.3);wave(c.x,c.y,(c.r||1.3)*1.1,.5,'#d8b088',1.6);debris(c.x,c.y,1.1,'#5a5048',12);dust(c.x,c.y,1.4);prop('chips',c.x,c.y,1.2,{k:1})},
  menhir(c){wave(c.x,c.y,c.r,.6,'#e8c48a',2.2);wave(c.x,c.y,c.r*.6,.45,'#ffe0b0',1.6);flash(c.x,1.4,c.y,'#ffc878',26,.5);debris(c.x,c.y,1.2,'#8b7d68',12)},
  stararrow(c){const m=Math.hypot(c.tx,c.ty),u=c.tx/m,v=c.ty/m;beams.push({a:[c.x-u*17,.8,c.y-v*17],b:[c.x+u*17,.8,c.y+v*17],w:.13,c:'#7fb8e8',life:.45,born:G.clock,p:.9},{a:[c.x-u*17,.8,c.y-v*17],b:[c.x+u*17,.8,c.y+v*17],w:.04,c:'#e8f6ff',life:.6,born:G.clock,p:1.1});for(let i=-8;i<9;i++)burst(c.x+u*i,.7,c.y+v*i,n(3,1),.8,.9,.7,.1,.02,'#dff2ff',4,0,1.5)},
  eclipse(c){for(let i=0;i<5;i++)wave(c.x,c.y,3+3*i,.7+.25*i,i%2?'#ffd870':'#5a2aa0',1.7);flash(8,4,5,'#b090ff',60,1);burst(c.x,2,c.y,n(30,10),2.6,1.4,1.2,.2,.04,'#ffd870',3.4,0,1)},
  legend(c){const q=Rune.elements[c.el].color;for(let i=0;i<5;i++)wave(c.x,c.y,1.2+1.1*i,.6+.25*i,i%2?'#ffe6a8':q,2);flash(c.x,2,c.y,q,50,1.2);beams.push({a:[c.x,7,c.y],b:[c.x,.05,c.y],w:.4,c:q,life:1.1,born:G.clock,p:1.1});burst(c.x,.5,c.y,n(40,14),1.8,3.6,1.4,.16,.03,'#ffe6a8',4,0,1)},
  flight(c){const q=Rune.elements[c.el].color;flash(c.x,1,c.y,q,26,.7);wave(c.x,c.y,1.8,.6,q,2);burst(c.x,.5,c.y,n(26,10),1.3,1.1,1.5,.5,1.3,'#2a2430',.9,2,1.6);burst(c.x,.8,c.y,n(18,8),1.8,3.2,1,.14,.08,'#ffd25a',3,3,.8,-7)},
  title(c){const q=c.color;for(let i=0;i<4;i++)wave(c.x,c.y,.9+.8*i,.5+.2*i,i%2?'#ffe6a8':q,2);flash(c.x,2,c.y,q,40,1);beams.push({a:[c.x,6.5,c.y],b:[c.x,.05,c.y],w:.3,c:q,life:1,born:G.clock,p:1.1});burst(c.x,1.2,c.y,n(34,12),1.6,3.2,1.3,.15,.03,'#ffe6a8',4,0,1)},
  skyfall(c){beams.push({a:[c.x,1.5,c.y],b:[c.x,.05,c.y],w:.07,c:'#9fdcff',life:.3,born:G.clock,p:1});wave(c.x,c.y,c.r,.35,'#9fdcff',1.7);dust(c.x,c.y,.6)},
  gatehold(c){for(let i=0;i<3;i++)wave(c.x,c.y,c.r*(.5+.35*i),.5+.5*i,'#ffd870',2);flash(c.x,.8,c.y,'#ffd870',26,.8);for(let i=0;i<8;i++){const a=i*.785;beams.push({a:[c.x+Math.cos(a)*c.r*.8,1.1,c.y+Math.sin(a)*c.r*.8],b:[c.x+Math.cos(a)*c.r*.8,.05,c.y+Math.sin(a)*c.r*.8],w:.07,c:'#ffe6a0',life:2,born:G.clock,p:.5})}},
  scar(c){const q=Rune.elements[c.el].color;flash(c.x,1,c.y,q,30,.9);for(let i=0;i<3;i++)wave(c.x,c.y,1+.7*i,.6+.25*i,q,2);debris(c.x,c.y,1.6,'#6d6258',20);burst(c.x,.3,c.y,18,1.6,2.2,1.1,.2,.05,q,3,0,1.4,.4)},
  scarbolt(c){beams.push({a:[c.tx,1.5,c.ty],b:[c.x,.3,c.y],w:.16,c:'#b9a4ff',life:.28,born:G.clock,p:1,jag:1});flash(c.x,.6,c.y,'#a890ff',22,.25);wave(c.x,c.y,.7,.3,'#b9a4ff',1.8);burst(c.x,.3,c.y,n(8,3),1.4,1.4,.5,.12,.03,'#d8ccff',3.5,0,2)},
  curse(c){const h=c.r>.9?3:c.r>.7?2:1;flash(c.x,.5,c.y,'#8a20e0',6+4*h,.6);wave(c.x,c.y,.5+.2*h,.6,'#a040ff',1.6);burst(c.x,.1,c.y,n(10,3),.5,1.5,1.2,.2,.04,'#b050ff',2.4,0,1.1,.3);burst(c.x,.1,c.y,n(5,2),.7,.6,1.4,.45,1,'#140a1c',1,2,1.2)},
  hands(c){prop('hands',c.x,c.y,1);wave(c.x,c.y,.5,.35,'#a040ff',1.4);burst(c.x,.08,c.y,n(8,3),1,1.9,.6,.16,.12,'#3a3038',.9,3,1,-7)},
  ghost(c){flash(c.x,.8,c.y,'#a060ff',14,.6);wave(c.x,c.y,.8,.5,'#a060ff',1.6);beams.push({a:[c.x,2.4,c.y],b:[c.x,.05,c.y],w:.2,c:'#8a40f0',life:.6,born:G.clock,p:1});if(!G.quiet)for(let i=0;i<14;i++){const a=i*.9;spark(c.x+Math.cos(a)*.35,.05+i*.05,c.y+Math.sin(a)*.35,-Math.sin(a)*.8,.9,Math.cos(a)*.8,1.1,.15,.03,'#d0a0ff',3,0,1)}},
  toll(c){CIRCLE['Death Bell'](c.x,c.y,c.r||2);wave(c.x,c.y,(c.r||2)*1.15,.9,'#ffffff',.8);flash(c.x,1.4,c.y,'#c080ff',26,.6)},
  harvest(c){beams.push({a:[c.x,2.6,c.y],b:[c.x,.05,c.y],w:.16,c:'#b040ff',life:.5,born:G.clock,p:1.3});HIT.Shadow(c.x,c.y,.6)},
  soul(c){beams.push({a:[c.tx,.5,c.ty],b:[c.x,.6,c.y],w:.09,c:'#b060ff',life:.4,born:G.clock,p:1.2,jag:.3,seed:Math.random()*99});if(!G.quiet)for(let i=0;i<8;i++){const f=i/8;spark(c.tx+(c.x-c.tx)*f+R(.1),.6+R(.15),c.ty+(c.y-c.ty)*f+R(.1),(c.x-c.tx)*.8,R(.5,.2),(c.y-c.ty)*.8,.6,.18,.04,'#e0b0ff',2.8,0,1)}},
  relay(c){for(let i=0;i<2;i++)beams.push({a:[c.x,1,c.y],b:[c.tx,.45,c.ty],w:.16-.07*i,c:i?'#fff8dc':'#ffc040',life:.28,born:G.clock,p:1.5});LAND.lamp(c.tx,c.ty,1)},
  split(c){beams.push({a:[c.x,.6,c.y],b:[c.tx,.45,c.ty],w:.09,c:'#ffe08a',life:.26,born:G.clock,p:1.4});flash(c.x,.6,c.y,'#fff0b0',8,.2);LAND.lamp(c.tx,c.ty,.8)},
  verdict(c){beams.push({a:[c.x,6,c.y],b:[c.x,.05,c.y],w:.17,c:'#ffc040',life:.45,born:G.clock,p:.9});LAND.judge(c.x,c.y,1)},
  awe(c){flash(c.x,1,c.y,'#fff0b0',18,.4);for(let i=0;i<2;i++)wave(c.x,c.y,(c.r||1.5)*(.7+.4*i),.45+.2*i,i?'#ffffff':'#ffe07a',1.6)},
  erupt(c){const r=c.r||1.2;flash(c.x,.8,c.y,'#ff7a20',36,.4);wave(c.x,c.y,r*1.25,.45,'#ff7a20',2.3);wave(c.x,c.y,r*.8,.3,'#ffe0a0',2);stain(c.x,c.y,r,2,'#ff3a08',1);for(let i=0;i<3;i++)beams.push({a:[c.x+R(.12),2.7-.5*i,c.y+R(.12)],b:[c.x,.05,c.y],w:.36-.09*i,c:i?'#ffd070':'#ff5a10',life:.5-.08*i,born:G.clock,p:1});burst(c.x,.3,c.y,n(24,8),1.5,6.2,1,.3,.12,'#ff8a28',2.6,1,.6,-9);burst(c.x,.3,c.y,n(10,3),2.2,4.4,.9,.2,.16,'#3a2620',1,3,.8,-10);prop('scorch',c.x,c.y,3.6);if(!G.quiet)for(let i=0;i<6;i++)spark(c.x+R(.3),.8,c.y+R(.3),R(.5),R(1.7,.8),R(.5),R(1.8,1.1),.6,1.5,'#1f1614',1,2,1)},
  freeze(c){flash(c.x,.7,c.y,'#9fe4ff',15,.35);wave(c.x,c.y,c.r||.8,.45,'#bff0ff',1.9);stain(c.x,c.y,.7,1.6,'#5fc0f0',.7);burst(c.x,.6,c.y,n(12,4),1.5,2.2,.8,.2,.08,'#e4f8ff',2,3,1.4,-5);if(!G.quiet)for(let i=0;i<9;i++){const a=i*.7;spark(c.x,.12,c.y,Math.cos(a)*1.7,R(.3,.05),Math.sin(a)*1.7,R(1,.6),.4,.85,'#a9d8ee',.35,2,1.8)}},
  whirl(c){const r=c.r||1.5;flash(c.x,.6,c.y,'#4fc8ff',11,.4);for(let i=0;i<3;i++)wave(c.x,c.y,r*(1.1-.28*i),.4+.18*i,i%2?'#e0faff':'#3fb0f0',1.8);prop('vortex',c.x,c.y,1.5,{r});burst(c.x,.2,c.y,n(20,7),1.1,5,1,.18,.08,'#d8f6ff',1.8,0,.6,-9)},
  updraft(c){wave(c.x,c.y,1,.5,'#9ffff0',1.8);flash(c.x,.6,c.y,'#8ff0e0',10,.35);dust(c.x,c.y,1,'#7a8a84',8);prop('whirl',c.x,c.y,1.1);for(let i=0;i<n(24,8);i++){const a=i*.7,v=.25+.012*i;spark(c.x+Math.cos(a)*v,.05+i*.03,c.y+Math.sin(a)*v,-Math.sin(a)*2.4,R(3.2,1.8),Math.cos(a)*2.4,R(.8,.45),.13,.03,'#d8fff8',2.6,0,1.2)}},
  impact(c){flash(c.x,.5,c.y,'#c8fff4',14,.25);wave(c.x,c.y,1.1,.35,'#e0fff8',2);wave(c.x,c.y,1.6,.6,'#6fc8bc',1.1);dust(c.x,c.y,1.5,'#7a7466',14);debris(c.x,c.y,1,'#7f7a6c',10);prop('chips',c.x,c.y,1.4,{k:1})},
  crash(c){wave(c.x,c.y,.7,.28,'#e0fff8',1.4);burst(c.x,.5,c.y,n(8,3),2.4,1.8,.4,.11,.03,'#e8fff8',3.4,0,2,-5);dust(c.x,c.y,.7,'#7a8a84',5)},
  dejavu(c){flash(c.x,.8,c.y,'#c060ff',14,.4);prop('echo6',c.x,c.y,1.6);wave(c.x,c.y,.9,.6,'#d080ff',1.8);for(let i=0;i<n(16,5);i++){const a=i*.4;spark(c.x+Math.cos(a)*.8,R(1,.2),c.y+Math.sin(a)*.8,-Math.cos(a)*1.9,.3,-Math.sin(a)*1.9,.45,.14,.03,'#e0a0ff',3.6,0,1)}},
  discharge(c){const m=n(10,5);flash(c.x,.8,c.y,'#b9a0ff',26,.25);wave(c.x,c.y,c.r||1.3,.3,'#d8c8ff',2.2);stain(c.x,c.y,.9,.9,'#7a4cff',.7);for(let i=0;i<m;i++){const a=i*2*PI/m+R(.3),q=(c.r||1.3)*R(1,.75);beams.push({a:[c.x,.75,c.y],b:[c.x+Math.cos(a)*q,R(.7,.1),c.y+Math.sin(a)*q],w:i%2?.045:.09,c:i%2?'#f0e8ff':'#9a6cff',life:R(.34,.2),born:G.clock,p:1.4,jag:1,seed:R(99)})}burst(c.x,.6,c.y,n(14,5),3.6,2.6,.4,.09,.02,'#e0d4ff',6,0,2,-5)},
  barricade(c){wave(c.x,c.y,.9,.4,'#ffb060',1.3);dust(c.x,c.y,1.1);debris(c.x,c.y,.7,'#7a6750',8)},
  root(c){prop('roots',c.x,c.y,c.time||1.2);wave(c.x,c.y,.6,.35,'#9ad830',1.2);burst(c.x,.1,c.y,n(8,3),1,1.8,.6,.16,.12,'#4a3a26',.9,3,1,-7)},
  cloud(c){prop('cloud',c.x,c.y,c.time||3,{r:c.r||1});LAND.plague(c.x,c.y,.6)},
  melt(c){flash(c.x,.7,c.y,'#e8ff40',10,.35);wave(c.x,c.y,.6,.4,'#e8ff40',1.5);burst(c.x,.7,c.y,n(9,4),1.3,1.6,.8,.2,.14,'#8d949c',1,3,1,-7);burst(c.x,.6,c.y,n(9,3),.7,1.2,.7,.13,.05,'#e8ff50',3.2,0,1,-6)},
  awaken(c){flash(c.x,1.2,c.y,'#6dffa8',26,.9);for(let i=0;i<3;i++)wave(c.x,c.y,.9+.5*i,.6+.25*i,i%2?'#ffe08a':'#6dffa8',1.8);beams.push({a:[c.x,6,c.y],b:[c.x,.1,c.y],w:.34,c:'#4fe08a',life:.9,born:G.clock,p:1.2});if(!G.quiet)for(let i=0;i<30;i++){const a=i*.62;spark(c.x+Math.cos(a)*.5,.05+i*.05,c.y+Math.sin(a)*.5,-Math.sin(a)*1.1,1.1,Math.cos(a)*1.1,R(1.5,.9),.14,.03,i%3?'#6dffa8':'#ffe08a',4,0,.8)}},
  bastion(c){flash(c.x,.9,c.y,'#ffb050',14,.3);wave(c.x,c.y,1,.4,'#ffb050',1.9);beams.push({a:[c.x,3,c.y],b:[c.x,.3,c.y],w:.1,c:'#ffb050',life:.3,born:G.clock,p:1.1});if(c.tx!==undefined)beams.push({a:[c.x,1,c.y],b:[c.tx,.5,c.ty],w:.06,c:'#ffb050',life:.35,born:G.clock,p:1.2})},
  rubble(c){prop('chips',c.x,c.y,c.time||3,{k:1.2});dust(c.x,c.y,1);debris(c.x,c.y,.9,'#7a6750')},
  collapse(c){flash(c.x,.6,c.y,'#ffb060',16,.3);wave(c.x,c.y,(c.r||1.2)*1.2,.6,'#d8a068',1.5);debris(c.x,c.y,1.7,'#7d7466',26);dust(c.x,c.y,2,'#6a6256',18);prop('chips',c.x,c.y,2.4,{k:1.8})},
  echo(c){for(let i=0;i<5;i++)wave(c.x,c.y,(c.r||2)*(.3+.2*i),.4+.18*i,i%2?'#6dffa8':'#ffd870',1.7);flash(c.x,.8,c.y,'#ffd870',14,.4);if(c.tx!==undefined)beams.push({a:[c.tx,.8,c.ty],b:[c.x,.8,c.y],w:.12,c:'#ffd870',life:.5,born:G.clock,p:1})}
 }
 function stand(w,dt){
  const p=(G.clock-w.born)/w.life;if(p>=1)return false
  const up=Math.min(1,(G.clock-w.born)/.18),out=Math.min(1,(1-p)*4),{x,z,seed:q}=w
  if(w.kind==='scorch'){put('stone','orb',x,-.01,z,.95,.05,.95,'#140c0a');for(let i=0;i<5;i++){const a=q+i*1.257;ribbon([x,.05,z],[x+Math.cos(a)*.62,.05,z+Math.sin(a)*.62],.05,1.1*(1-p),.12,i+1,'#ff6a1c')}pooled(x,z,.8,'#ff4a10',.7*(1-p))}
  else if(w.kind==='vortex'){const a=up*out;put('glow','orb',x,.0,z,.7*a,.08,.7*a,'#082430',{k:.6});for(let o=0;o<4;o++)for(let i=0;i<16;i++){const f=i/16,g1=(i+1.1)/16,t=o*1.571+f*5+G.clock*8,t2=o*1.571+g1*5+G.clock*8,v=(.12+f*w.r*.75)*a,v2=(.12+g1*w.r*.75)*a,A=[x+Math.cos(t)*v,.06+.3*f*f*a,z+Math.sin(t)*v],B=[x+Math.cos(t2)*v2,.06+.3*g1*g1*a,z+Math.sin(t2)*v2],d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],m=Math.hypot(...d);put('glow','box',(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2,.05,.05+.06*f,m,o%2?'#d8f8ff':'#3f9fd0',{ord:'YXZ',ry:Math.atan2(d[0],d[2]),rx:-Math.asin(d[1]/m),k:.9*a})}pooled(x,z,w.r,'#2f9fe0',.8*a);if(!G.quiet)for(let i=0;i<3;i++)if(Math.random()<dt*60){const t=R(PI),v=w.r*R(.9,.5);spark(x+Math.cos(t)*v,.15,z+Math.sin(t)*v,-Math.sin(t)*3-Math.cos(t)*1.4,R(1.2,.3),Math.cos(t)*3-Math.sin(t)*1.4,.5,.16,.05,'#d8f6ff',1.8,0,1)}}
  else if(w.kind==='spike8')put('ice','crystal',x,-.05,z,.2,w.h*up*out,.2,'#a8e4fc',{ry:w.ry,rz:.22*Math.sin(q),rx:.22*Math.cos(q),k:.6})
  else if(w.kind==='chips')for(let i=0;i<7;i++){const a=q+i*.9,v=(.14+.36*h3(q+i))*w.k**.5,s=(.13+.13*h3(q+i*2))*w.k**.5;G.model('rock'+i%3,x+Math.cos(a)*v,.04-.2*(1-out),z+Math.sin(a)*v,s,{ry:a*3,rx:i,ink:'#6f6250'})}
  else if(w.kind==='roots')for(let i=0;i<7;i++){const a=q+i*.9,v=.34-.05*(i%2);put('hide','claw',x+Math.cos(a)*v,-.04,z+Math.sin(a)*v,.62,(.55+.3*h3(q+i))*up*out,.45,i%2?'#4c5a22':'#4a3626',{ord:'YXZ',ry:-a+PI});if(i%2)put('glow','shard',x+Math.cos(a)*v*1.1,.12*up*out,z+Math.sin(a)*v*1.1,.05,.12,.05,'#b8ff40',{k:2})}
  else if(w.kind==='bloom'){const o=up*out;for(let l=0;l<2;l++)for(let i=0;i<8;i++){const a=i*.785+l*.39+q,v=(.55-.25*l)*w.r*.5*o;put('ice','crystal',x+Math.cos(a)*v,-.02,z+Math.sin(a)*v,.2*o,(.6+.25*l)*o,.09,'#d8f4ff',{ord:'YXZ',ry:PI/2-a,rx:.75-.35*l,k:.8})}put('glow','orb',x,.3*o,z,.22*o,.3*o,.22*o,'#8fffe0',{k:2.4*out});pooled(x,z,w.r*.8,'#6fd8ff',.6*out)}
  else if(w.kind==='stuck'){const a=q*3,l=w.s;put('hide','tube',x,.26*l,z,.02*l**.5,.5*l,.02*l**.5,'#a88a5c',{ord:'YXZ',ry:a,rx:.4});if(l>1)put('metal','ring',x,.12,z,.16*l,.16*l,.6,'#aab4c0',{rx:PI/2});if(out<1)G.shade(x,z,.2,.3*out)}
  else if(w.kind==='sword'){const y=.1-(1-out)*.0,k=1.4*out;put('glow','box',x,y+.62,z,.13,1.1,.03,'#fff0b0',{ry:.5,k:2.4*k});put('glow','box',x,y+1.2,z,.46,.06,.05,'#ffd060',{ry:.5,k:1.6*k});put('glow','box',x,y+1.38,z,.05,.3,.05,'#ffd060',{ry:.5,k:1.6*k})}
  else if(w.kind==='rune'){const v=.5*w.k;put('glow','hair',x,.07,z,v*2.4,v*2.4,3,'#c050ff',{rx:PI/2,k:2*out});for(let i=0;i<5;i++){const a=i*1.257+G.clock*1.5,b=a+2.513;const A=[x+Math.cos(a)*v*1.1,z+Math.sin(a)*v*1.1],B=[x+Math.cos(b)*v*1.1,z+Math.sin(b)*v*1.1];put('glow','box',(A[0]+B[0])/2,.07,(A[1]+B[1])/2,.025,.012,Math.hypot(A[0]-B[0],A[1]-B[1]),'#ff5a78',{ry:Math.atan2(B[0]-A[0],B[1]-A[1]),k:2*out})}}
  else if(w.kind==='cage')for(let i=0;i<8;i++){const a=i*.785+q,v=.5;put('stone','tube',x+Math.cos(a)*v,.38*up,z+Math.sin(a)*v,.028,.95*out,.028,'#7a5638',{ord:'YXZ',ry:PI/2-a,rx:-.42});put('metal','spike',x+Math.cos(a)*(v-.24),.84*up*out,z+Math.sin(a)*(v-.24),.07,.22,.07,'#dfe6ee',{ord:'YXZ',ry:PI/2-a,rx:-.42});if(i%2)put('metal','ring',x+Math.cos(a)*(v+.1),.26*up*out,z+Math.sin(a)*(v+.1),.26,.26,.7,'#ffcf5a',{ry:PI/2-a})}
  else if(w.kind==='hands')for(let i=0;i<4;i++)palm(x,z,q+i*1.571,.3,up*out,.95)
  else if(w.kind==='net'){const s=.9*w.k*out;for(let i=-2;i<3;i++){put('metal','box',x+i*.17*s,.09,z,.018,.018,.8*s,'#e8e0c4');put('metal','box',x,.09,z+i*.17*s,.8*s,.018,.018,'#e8e0c4')}}
  else if(w.kind==='whirl'){for(let o=0;o<3;o++)for(let i=0;i<9;i++){const f=i/9,t=o*2.1+f*5-(G.clock-w.born)*11,v=(.16+.42*f)*up;put('glow','orb',x+Math.cos(t)*v,.06+1.3*f*up,z+Math.sin(t)*v,.09+.07*f,.05,.09+.07*f,o%2?'#6fd8cc':'#d8fff8',{k:1.5*out})}pooled(x,z,.9,'#4fd0c0',.6*out)}
  else if(w.kind==='echo6'){const k=out*(.6+.4*Math.sin(G.clock*18));put('glow','tower',x,.45,z,.3,.9,.2,'#8a3cff',{k:.7*k});put('glow','orb',x,1,z,.24,.26,.24,'#b070ff',{k:.8*k});put('glow','hair',x,.07,z,1*up,1*up,4,'#d080ff',{rx:PI/2,k:1.8*out});for(let i=0;i<12;i++){const a=i*PI/6;put('glow','box',x+Math.cos(a)*.44,.07,z+Math.sin(a)*.44,.09,.012,.03,'#f0c8ff',{ry:-a,k:2*out})}const t=-(G.clock-w.born)*7;put('glow','box',x+Math.cos(t)*.16,.09,z+Math.sin(t)*.16,.32,.014,.03,'#fff0ff',{ry:-t,k:2.4*out})}
  else if(w.kind==='cloud'){pooled(x,z,w.r*1.1,'#8fd020',.5*out);if(Math.random()<dt*(G.quiet?6:26)){const a=R(PI),v=w.r*Math.sqrt(Math.random())*.8;spark(x+Math.cos(a)*v,R(.6,.1),z+Math.sin(a)*v,R(.2),R(.2,.03),R(.2),R(1.5,.9),.6,1.25,Math.random()<.5?'#5f8a1e':'#8fb83a',.8*out,2,.8)}if(!G.quiet&&Math.random()<dt*8)spark(x+R(w.r*.6),.2,z+R(w.r*.6),0,R(.8,.3),0,1,.09,.03,'#d8ff60',3.4)}
  return true
 }
 // Barricades of a bastion: broken stone and stakes, lower the more they have taken.
 function barrier(b,g){
  const f=Math.max(0,Math.min(1,(b.hp??1)/(b.max||1))),{x,y:z}=b,r=(g.routes||[]).find(r=>r.some(p=>p[0]===Math.round(x)&&p[1]===Math.round(z))),i=r?Math.max(1,r.findIndex(p=>p[0]===Math.round(x)&&p[1]===Math.round(z))):0,yaw=r&&r[i]?Math.atan2(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]):0,at=(a,h,d)=>[x+a*Math.cos(yaw)+d*Math.sin(yaw),h,z+d*Math.cos(yaw)-a*Math.sin(yaw)]
  for(let j=0;j<7;j++){const a=(j-3)*.14,h=(.12+.1*(j%2))*f,q=at(a,h,.08*Math.sin(j*2.4));G.model('rock'+j%3,...q,.34+.06*(j%3),{h:(.4+.16*(j%2))*(.4+.6*f),ry:j*1.9+x,ink:'#7a6a54'});if(!G.gpu)put('stone','rock',...q,.3,.3,.3,'#7a6a54')}
  for(let j=0;j<4;j++){const q=at((j-1.5)*.24,.3*f,-.12);put('stone','spike',...q,.09,.75*(.4+.6*f),.09,'#5a3c28',{ord:'YXZ',ry:yaw,rx:-.75,rz:(j-1.5)*.12})}
  const q=at(0,.34*f+.05,.1);put('glow','shard',...q,.07,.16,.07,'#ffb24a',{k:1.2+1.4*f});G.shade(x,z,.55,.6)
 }
 // A hand of bone that reaches out of the ground and closes toward the middle.
 function palm(x,z,a,v,up,l=1){
  const u=x+Math.cos(a)*v,w=z+Math.sin(a)*v,ry=-a+PI,c=i=>i%2?'#b8ac90':'#cfc4a4'
  put('hide','tube',u,.16*up*l,w,.055*l,.34*up*l,.055*l,c(0));for(let i=0;i<4;i++){const d=(i-1.5)*.045*l;put('hide','claw',u-Math.sin(a)*d,.3*up*l,w+Math.cos(a)*d,.2*l,.22*up*l,.05*l,c(i),{ord:'YXZ',ry})}
 }
 // Cursed road: cracks that glow, then reaching hands, then a grave light. It stays for the whole run.
 function cursed(g,dt){
  const k=G.clock
  for(const key in g.graves||{}){
   const [x,z]=key.split(',').map(Number),c=g.curse(x,z);if(!c)continue
   const s=x*3.7+z*5.3,b=1+.2*Math.sin(k*1.7+s);G.shade(x,z,.72,.3+.12*c);pooled(x,z,.7,'#7a20d8',(.1+.13*c)*b)
   for(let i=0;i<1+c;i++){const a=s+i*2.2,l=.3+.14*h3(s+i),u=x+.2*Math.cos(a*1.7),v=z+.2*Math.sin(a*1.7);put('glow','box',u,.03,v,.018+.006*c,.01,l,'#b050ff',{ry:a,k:(.5+.35*c)*b});put('glow','box',u+Math.sin(a)*l*.5+Math.sin(a+.8)*l*.22,.03,v+Math.cos(a)*l*.5+Math.cos(a+.8)*l*.22,.016,.01,l*.45,'#b050ff',{ry:a+.8,k:(.4+.3*c)*b})}
   if(c>1)for(let i=0;i<c-1;i++)palm(x,z,s*2+i*2.6,.3,.7+.14*Math.sin(k*1.3+i*2+s),.85)
   if(c>2){const y=.5+.06*Math.sin(k*2+s);put('glow','orb',x+.12*Math.cos(k+s),y,z+.12*Math.sin(k+s),.1,.16,.1,'#d0a0ff',{k:2});if(!G.quiet&&Math.random()<dt*2.4)spark(x+R(.35),.1,z+R(.35),R(.1),R(.6,.25),R(.1),1.2,.15,.03,'#b060ff',2.2,0,.6)}
   if(!G.quiet&&Math.random()<dt*.5*c)spark(x+R(.4),.1,z+R(.4),R(.1),R(.12),R(.1),R(2,1.2),.4,.8,'#1c1028',.7,2,.8)
  }
 }
 // Legends: a menhir between four towers, a line of stars, a black sun, a nest around its runestone.
 function legendary(g,dt){
  const c=G.clock,R1=()=>Math.random()
  for(const l of g.legends||[]){
   const {x,y:z}=l,b=1+.15*Math.sin(c*1.8),busy=(g.legendAt?.[l.id]??0)>g.clock
   if(l.id==='circle'){
    put('stone','tower',x,.62,z,.42,1.5,.34,'#8b8272',{ry:.4,rz:.05});put('stone','rock',x,.06,z,.7,.3,.66,'#6f675a');G.shade(x,z,.7,.6)
    for(let i=0;i<4;i++){const a=.4+i*PI/2;for(let j=0;j<3;j++)put('glow','box',x+Math.sin(a)*.19,.35+.3*j,z+Math.cos(a)*.19,.07,.07,.02,'#ffc46a',{ry:a,rz:.78,k:(busy?.6:1.8)*b})}
    for(let i=0;i<5;i++){const a=c*.7+i*1.257;G.model('rock'+i%3,x+Math.cos(a)*.5,1.05+.12*Math.sin(c*1.4+i*2),z+Math.sin(a)*.5,.13,{ry:a*2,ink:'#a59a86'})}
    pooled(x,z,1,'#ffb860',.4*b)
   }else if(l.id==='arrow'){
    const m=Math.hypot(l.a,l.b),pts=l.keys.map(k=>[(k-1)%17,Math.floor((k-1)/17)]);ribbon([pts[0][0],1.5,pts[0][1]],[pts[4][0],1.5,pts[4][1]],.06,(busy?.6:1.5)*b,0,0,'#a8d8ff')
    for(const [i,[u,v]] of pts.entries()){const s=.2+.03*Math.sin(c*3+i);put('glow','shard',u,1.5,v,s*.6,s*1.5,s*.6,'#d8f0ff',{ry:c*1.2+i,k:(busy?1:2.6)*b});put('glow','shard',u,1.5,v,s*1.5,s*.5,s*.5,'#d8f0ff',{ry:c*1.2+i,k:(busy?1:2.6)*b})}
    if(!G.quiet&&R1()<dt*6){const f=R(2);spark(x+l.a*f,1.5,z+l.b*f,R(.1),-.2,R(.1),1.2,.08,.02,'#e0f4ff',4)}
   }else if(l.id==='sun'){
    const y=2.25+.06*Math.sin(c*1.2);put('hide','orb',x,y,z,.56,.56,.56,'#050308');for(let i=0;i<12;i++){const a=i*PI/6+c*.25,s=.3+.1*Math.sin(c*3+i*2);put('glow','spike',x+Math.cos(a)*.4,y+Math.sin(a)*.4,z,.07,s,.05,i%2?'#ffd870':'#b070ff',{rz:a-PI/2,k:(busy?1:2.4)})}
    put('glow','ring',x,y,z,.72,.72,.5,'#ffd870',{k:(busy?1:2.6)*b});for(const k of l.keys.slice(1))ribbon([(k-1)%17,1.5,Math.floor((k-1)/17)],[x,y,z],.05,.9*b,.05,1,'#ffd870');pooled(x,z,1.2,'#8a4cff',.5*b)
   }else{
    const free=!g.towers.some(t=>t.x===x&&t.y===z),y=free?.18:.1,r=free?.4:.62
    for(let i=0;i<14;i++){const a=i*.449;put('hide','claw',x+Math.cos(a)*r,y-.08,z+Math.sin(a)*r,.3,.34,.3,i%2?'#3a2418':'#5a3822',{ord:'YXZ',ry:-a+PI/2,rx:.5})}
    for(let i=0;i<(free?3:5);i++){const a=i*(free?2.094:1.257)+.5,q=free?.17:.66,p=1+.05*Math.sin(c*2.4+i*2);put('stone','orb',x+Math.cos(a)*q,y+.1,z+Math.sin(a)*q,.2*p,.29*p,.2*p,['#a83a20','#c8642a','#7a2018'][i%3]);put('glow','orb',x+Math.cos(a)*q,y+.06,z+Math.sin(a)*q,.16,.1,.16,'#ff7a2a',{k:1.6*b})}
    pooled(x,z,1.1,'#ff6a20',.6*b);if(!G.quiet&&R1()<dt*8)spark(x+R(r),y+.1,z+R(r),R(.1),R(.8,.3),R(.1),1.1,.09,.02,'#ffae50',4)
   }
  }
 }
 // The Wanderer: sparks over their towers or on the way, souls around those hit by two elements, touches at the tower's foot.
 function roaming(g,dt){
  if(!g.hue)return
  const c=G.clock
  for(const t of g.towers)if(t.crossing6){t.hue18=g.hue;t.learned18=g.unlocked}
  if(g.hue==='bright'){
   const at=k=>{const t=g.towers.find(t=>1+t.x+17*t.y===k);return t?[t.x,muzzle(t)+.45,t.y]:null}
   const glow=(x,y,z,k=1)=>{const b=1+.15*Math.sin(c*6+x);put('glow','orb',x,y,z,.17*b*k,.17*b*k,.17*b*k,'#fff2c0',{k:3.4});put('glow','hair',x,y,z,.42*k,.42*k,1.5,'#ffd25a',{rx:PI/2+.5*Math.sin(c*1.7),ry:.5*Math.cos(c*1.3),k:1.8});pooled(x,z,.9*k,'#ffd870',.5);if(!G.quiet&&Math.random()<dt*18)spark(x,y,z,R(.25),R(.3),R(.25),.5,.1,.02,'#ffe9a0',3.4)}
   for(const q of g.sparks){const b=at(q.at);if(!b)continue;const a=at(q.from),p=q.wait>0&&a?1-q.wait/q.time:1;p<1?glow(a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p+.7*Math.sin(p*PI),a[2]+(b[2]-a[2])*p):glow(...b)}
   for(const t of g.towers)if(t.lit18||g.noon>0&&g.sparky(t)){const b=at(1+t.x+17*t.y);glow(...b,.6)}
  }else if(g.hue==='dark'){
   let m=0;for(const e of g.enemies)if(e.hp>0&&e.haunts?.length>1&&e.kind!=='boss'&&!e.minion&&m++<40)for(let i=0;i<2;i++){const a=c*2.6+i*PI+e.id;put('glow','orb',e.x+Math.cos(a)*.3,.75+.1*Math.sin(c*3+i),e.y+Math.sin(a)*.3,.07,.1,.07,i?'#c878ff':'#7a30e0',{k:2.2})}
  }else for(const t of g.towers)(t.ultimate?[]:t.boost?.tint||[]).forEach((el,i)=>{const a=c*.7+i*PI+t.x;put('glow','orb',t.x+Math.cos(a)*.5,.16,t.y+Math.sin(a)*.5,.09,.09,.09,INK[el][2],{k:2.4});put('glow','ring',t.x,.06+.01*i,t.y,.98-.12*i,.98-.12*i,.16,INK[el][2],{rx:PI/2,k:.9})})
 }
 // The Great Echo above the castle: five rings around a core.
 function echoed(g){
  if(!g.echo)return
  const c=G.clock,q=Rune.elements[g.gov[1]].color,x=-.98,z=5,y=2.9
  for(let i=0;i<5;i++){const s=.5+.2*i,a=c*(.5+.12*i)*(i%2?-1:1)+i;put('glow','ring',x,y,z,s,s,.5,i%2?'#ffe6a8':q,{rx:PI/2+.5*Math.sin(a),ry:.5*Math.cos(a),k:1.3})}
  {const b=1+.2*Math.sin(c*3);put('glow','orb',x,y,z,.3*b,.3*b,.3*b,q,{k:1.5});pooled(x,z,1.4,q,.6*b)}
 }
 // What fallen bosses left on the road. Twice as strong scars glow brighter.
 // The emblem a named tower carries above its head.
 function titled(g){
  const c=G.clock
  for(const t of g.towers){
   const q=Rune.titles[t.title6];if(!q)continue
   // It faces the viewer and only sways, so that its shape stays readable.
   const S=1.45,lean=.6,cl=Math.cos(lean),sl=Math.sin(lean),m=G.camera.matrixWorld.elements,a=Math.atan2(m[8],m[10])-(G.turned?PI:0)+.3*Math.sin(c*1.1+t.x),u=Math.cos(a),v=Math.sin(a),x=t.x,z=t.y,y=Math.max(1.5,muzzle(t)+.8)+.05*Math.sin(c*2+x)
   const o=(mat,shape,du,dy,w,h,d,ink,rz=0,k=1.6)=>put(mat,shape,x+S*(u*du-v*sl*dy),y+S*dy*cl,z-S*(v*du+u*sl*dy),w*S,h*S,d*S,ink,{ry:a,rx:-lean,rz,k,ord:'YXZ'})
   put('glow','ring',x,y-.5,z,.5,.5,.3,q.color,{rx:PI/2,k:1.5});pooled(x,z,.7,q.color,.35)
   if(t.title6==='slayer'){o('glow','spike',0,-.05,.11,.42,.05,q.color,PI,2);o('metal','box',0,.14,.26,.05,.06,'#d8b078');o('metal','box',0,.23,.05,.14,.05,'#5a3826')}
   else if(t.title6==='reaper'){o('metal','box',-.1,0,.035,.5,.035,'#6e4a30');for(let i=0;i<4;i++)o('glow','box',-.06+.08*i,.24-.03*i*i*.6,.11,.05,.03,q.color,-.25*i,2)}
   else if(t.title6==='sky')for(const s of [-1,1])for(let i=0;i<3;i++)o('glow','shard',s*(.1+.08*i),.06+.05*i,.09,.3-.05*i,.04,q.color,-s*(.5+.3*i),2)
   else if(t.title6==='gate'){o('glow','box',0,.06,.3,.2,.05,q.color,0,1.6);o('glow','spike',0,-.12,.3,.2,.05,q.color,PI,1.6);o('metal','box',0,.04,.05,.3,.07,'#8a5a20')}
   else{o('metal','box',-.14,.02,.035,.56,.035,'#d8b078');for(let i=0;i<4;i++)o('glow','box',-.07+.085*i,.16+.02*Math.sin(c*5-i),.09,.2-.02*i,.03,q.color,0,1.7)}
  }
 }
 // 6.16: a pennant marks towers that took the other direction, and what they set loose stays visible.
 function forked(g,dt){
  const c=G.clock,quiet=G.quiet
  for(const t of g.towers)if(t.side9&&t.level>2){
   const q=Rune.elements[t.element].color,x=t.x+.38,z=t.y-.36,f=.16*Math.sin(c*4+t.x*2)
   put('metal','tube',x,.75,z,.035,1.5,.035,'#8a6a42');put('glow','orb',x,1.53,z,.09,.09,.09,q,{k:2.2})
   for(let i=0;i<3;i++)put('hide','box',x+.09+.13*i,1.34-.02*i,z+f*(i+1)*.35,.14,.24-.06*i,.025,i%2?'#f2e6c8':q,{ry:-f*1.6})
   if(t.s9?.souls>5)for(let i=0;i<Math.min(8,t.s9.souls/4);i++){const a=i*.8+c*1.6,y=muzzle(t)+.1*Math.sin(c*3+i);put('glow','orb',t.x+.5*Math.cos(a),y,t.y+.5*Math.sin(a),.09,.13,.09,'#c48cff',{k:2.4})}
   if(t.s9?.heat>.4)pooled(t.x,t.y,1.2,'#fff0c0',t.s9.heat)
   if(t.s9?.ring)put('glow','ring',t.x,muzzle(t),t.y,.6,.6,.5,'#e0a0ff',{rx:PI/2+.3*Math.sin(c*3),k:2})
  }
  for(const b of g.blocks||[]){
   if(b.boulder9){const f=Math.max(.2,b.hp/b.max);G.model('rock1',b.x,.46,b.y,1.05,{ry:b.x*3,ink:'#a5937a'});if(!G.gpu)put('stone','rock',b.x,.45,b.y,.9,.9,.9,'#8a7458');for(let i=0;i<5;i++)G.model('rock'+i%3,b.x+.5*Math.cos(i*1.257),.06,b.y+.5*Math.sin(i*1.257),.28*f,{ry:i,ink:'#8a7458'});G.shade(b.x,b.y,.65,.7)}
   else if(b.golem9){const f=Math.max(0,b.hp/b.max);put('glow','ring',b.x,.06,b.y,1.1,1.1,.5,'#d8b070',{rx:PI/2,k:.8+.8*f})}}
  for(const e of g.enemies||[]){if(e.hp<=0)continue
   if(e.date9){const r=e.date9.left/6;put('glow','ring',e.x,1.5,e.y,.16+.34*r,.16+.34*r,.5,'#c060ff',{rx:PI/2,k:2})}
   if(e.net9>0)for(let i=-1;i<2;i++){put('metal','box',e.x+.2*i,e.kind==='air'?1.25:.95,e.y,.02,.02,.6,'#e8e0c4');put('metal','box',e.x,e.kind==='air'?1.25:.95,e.y+.2*i,.6,.02,.02,'#e8e0c4')}
   if(e.bare9>0&&e.armor)put('glow','ring',e.x,.08,e.y,.6,.6,.5,'#b8ff40',{rx:PI/2,k:1.2})
   if(e.glass9&&!quiet&&Math.random()<dt*9)spark(e.x+R(.2),R(1,.4),e.y+R(.2),R(.2),R(1.2,.6),R(.2),.5,.14,.03,'#ffd060',2.4)}
 }
 function scarred(g,dt){
  const c=G.clock
  for(const s of g.scars||[]){
   const {x,y:z,no,k}=s,q=x*3.7+z*5.3,b=(.7+.35*k)*(1+.15*Math.sin(c*1.6+q)),road=s.tiles.map(t=>t.split(',').map(Number)),odd=!G.quiet&&Math.random()
   if(no===1){for(let i=0;i<11;i++){const a=q+i*2.4,v=.16+.34*h3(q+i);G.model('rock'+i%3,x+Math.cos(a)*v,-.03,z+Math.sin(a)*v,.1+.13*h3(q+i*3),{ry:a,ink:'#8d7f6a'})}}
   else if(no===2)for(const [u,v] of road){G.shade(u,v,.6,.45);pooled(u,v,.7,'#7fc020',.32*b);for(let i=0;i<4;i++){const a=q+u*2+v+i*1.7,r=.16+.2*h3(a),p=1+.12*Math.sin(c*2.3+a);put('hide','orb',u+Math.cos(a)*r,.05,v+Math.sin(a)*r,.17*p,.2*p,.17*p,'#5d6b2c');put('glow','orb',u+Math.cos(a)*r,.11,v+Math.sin(a)*r,.07*p,.08*p,.07*p,'#b8ff50',{k:1.3*b})}if(odd&&Math.random()<dt*1.5)spark(u+R(.3),.15,v+R(.3),R(.1),R(.3,.1),R(.1),1.6,.3,.5,'#8fb83a',.7,2,.8)}
   else if(no===3)for(const [u,v] of road){put('ice','tube',u,.025,v,.94,.03,.94,'#6fb4d8');for(let i=0;i<5;i++){const a=q+u+v*2+i*1.3,r=.36+.08*h3(a);put('ice','crystal',u+Math.cos(a)*r,-.02,v+Math.sin(a)*r,.11,.2+.16*k*h3(a+1),.11,'#c8ecff',{rz:.3*Math.sin(a*3),rx:.3*Math.cos(a*2),k:.6})}pooled(u,v,.7,'#7fd0ff',.22*b)}
   else if(no===4){G.shade(x,z,.8,.6);pooled(x,z,1.1,'#8a4cff',.4*b);put('glow','hair',x,.05,z,4,4,1,'#8a5cd0',{rx:PI/2,k:.5*b});for(let i=0;i<3;i++){const a=c*.9+i*2.094;put('glow','orb',x+Math.cos(a)*.34,.42+.1*Math.sin(c*2+i),z+Math.sin(a)*.34,.09,.15,.09,'#d0b0ff',{k:1.7*b})}for(let i=0;i<4;i++){const a=q+i*1.6;put('glow','box',x+.18*Math.cos(a),.03,z+.18*Math.sin(a),.035,.012,.5,'#b070ff',{ry:a,k:1.2*b})}}
   else if(no===5){for(let i=0;i<7;i++){const a=q+i*.9+c*.12,r=.16+.42*h3(q+i);put('hide','orb',x+Math.cos(a)*r,1.5+.08*Math.sin(c+i),z+Math.sin(a)*r,.55,.28,.5,i%2?'#16151f':'#24222f')}pooled(x,z,1.2,'#9a84ff',.3*b);if(odd&&Math.random()<dt*2.5*k)ribbon([x+R(.3),1.45,z+R(.3)],[x+R(.4),.9,z+R(.4)],.04,2.4,.2,1,'#c8b8ff')}
   else if(no===6){G.shade(x,z,.95,.75);for(let i=0;i<10;i++){const a=q+i*.628;G.model('rock'+i%3,x+Math.cos(a)*.44,-.03,z+Math.sin(a)*.44,.13+.07*h3(q+i),{ry:a*3,ink:'#5b4a42'})}for(let i=0;i<4;i++){const a=q+i*1.571;put('glow','box',x+.16*Math.cos(a),.03,z+.16*Math.sin(a),.03,.012,.34,'#ff6a24',{ry:PI/2-a,k:1.3*b})}pooled(x,z,.6,'#ff5a1a',.3*b)}
   else if(no===7){for(let i=0;i<2;i++){const d=i?-.3:.3,t=(i?-1:1)*.28;put('metal','tube',x+d,.45,z+.1,.035,.95,.035,'#8a7a58',{rz:t});put('hide','box',x+d-t*.55,.66+.015*Math.sin(c*3+i),z+.1,.3,.36,.025,i?'#8c2f2a':'#b08a34',{rz:t+.1*Math.sin(c*2+i),ry:.3*Math.sin(c*1.3+i)})}put('glow','hair',x,.05,z,4,4,1,'#ffe08a',{rx:PI/2,k:.6*b});pooled(x,z,.8,'#ffd060',.25*b)}
  }
 }
 // Rays between Light towers, the bright knot where two of them cross, and circles of daylight.
 function rays(g,dt){
  const k=G.clock,at=q=>g.towers.find(t=>1+t.x+17*t.y===q)
  for(const q of g.beams||[]){
   const t=at(q.ka),o=at(q.kb);if(!t||!o||t.blocked>0||o.blocked>0)continue
   const {a,b}=q,L=Math.hypot(b.x-a.x,b.y-a.y),ux=(b.x-a.x)/L,uz=(b.y-a.y)/L,ry=Math.atan2(ux,uz),lv=(t.level+o.level)/2,w=q.w/.45,f=1+.08*Math.sin(k*5+a.x+a.y),y=.62
   for(const [m,h] of [[a,t],[b,o]])ribbon([m.x,muzzle(h),m.y],[m.x+(m===a?1:-1)*ux*.45,y,m.y+(m===a?1:-1)*uz*.45],.05*w,.4,0,0,'#ffc040')
   const A=[a.x+ux*.45,y,a.y+uz*.45],B=[b.x-ux*.45,y,b.y-uz*.45];ribbon(A,B,(.12+.04*lv)*w*f,.26+.07*lv,0,0,'#ffb030');put('glow','box',(a.x+b.x)/2,y,(a.y+b.y)/2,.035*w,.035*w,L-.9,'#ffe9a8',{ry,k:1+.25*lv})
   for(let i=.7;i<L-.4;i+=.6)pooled(a.x+ux*i,a.y+uz*i,.5*w,'#ffb840',.2+.05*lv)
   if(!G.quiet&&Math.random()<dt*5*L){const i=R(L-.5,.5);spark(a.x+ux*i+R(.1),y+R(.08),a.y+uz*i+R(.1),ux*R(.6),R(.4,.1),uz*R(.6),R(.9,.5),.08,.02,'#fff0b0',4,0,1)}
  }
  for(const c of g.foci||[]){const b=1+.15*Math.sin(k*6+c.x);put('glow','orb',c.x,.62,c.y,.2*b,.2*b,.2*b,'#ffe9b0',{k:2});for(let i=0;i<4;i++){const a=k*.8+i*1.571;put('glow','spike',c.x+Math.cos(a)*.26,.62,c.y+Math.sin(a)*.26,.07,.42*b,.07,'#ffd060',{ord:'YXZ',ry:PI/2-a,rx:PI/2,k:1.6})}put('glow','hair',c.x,.06,c.y,1.1*b,1.1*b,3,'#ffd870',{rx:PI/2,k:1.1});pooled(c.x,c.y,.9,'#ffa828',.55)
   if(!G.quiet&&Math.random()<dt*22)spark(c.x+R(.1),.62,c.y+R(.1),R(1.2),R(1.4,.3),R(1.2),R(.6,.3),.12,.02,'#ffe9a0',5,0,1.6)}
  for(const h of g.halos||[]){const a=Math.min(1,h.left);put('glow','hair',h.x,.06,h.y,h.r*2,h.r*2,1.4,'#ffe08a',{rx:PI/2,k:1.5*a});pooled(h.x,h.y,h.r*1.15,'#ffc850',.5*a);if(!G.quiet&&Math.random()<dt*10){const t=R(PI),v=h.r*Math.sqrt(Math.random());spark(h.x+Math.cos(t)*v,.1,h.y+Math.sin(t)*v,0,R(.9,.4),0,1.1,.09,.02,'#fff0b0',4,0,.6)}}
 }
 // Small arrows at an enemy's feet point to the sides it has been hit from, a chain shows that it is held.
 function pressed(e,g){
  if(e.sides)for(const s of e.sides)if(s.until>g.elapsed){const l=Math.min(1,s.until-g.elapsed),hot=e.crossed>g.elapsed;put('glow','cone',e.x+Math.cos(s.a)*.44,.09,e.y+Math.sin(s.a)*.44,.11,.2,.04,hot?'#ff9a30':'#ffe0a0',{ord:'YXZ',ry:-PI/2-s.a,rx:PI/2,k:(hot?2.4:1.3)*l})}
  if(e.anchor>0)for(let i=0;i<9;i++){const a=i*.698+e.id;put('metal','ring',e.x+Math.cos(a)*.34,.1,e.y+Math.sin(a)*.34,.15,.2,.7,'#9aa4b0',{ord:'YXZ',ry:-a,rx:i%2?PI/2:0})}
  if(e.focal>0||e.lit>0){pooled(e.x,e.y,.6,'#ffc040',e.focal>0?1:.5);if(!G.quiet&&Math.random()<(e.focal>0?.3:.1))spark(e.x+R(.2),R(.8,.3),e.y+R(.2),R(.2),R(.8,.3),R(.2),.5,.2,.05,'#ffb040',2,1,.8)}
 }
 // Hot road: cracks that glow brighter the more heat a tile holds.
 function embers(g,dt){
  for(const c in g.embers||{}){const q=g.embers[c];if(!(q.h>.4)||q.wait>0)continue
   const [x,z]=c.split(',').map(Number),f=Math.min(1,q.h/8),s=x*5.1+z*3.7,b=.8+.2*Math.sin(G.clock*(3+6*f)+s)
   for(let i=0;i<7;i++){const a=s+i*.898,u=x+Math.max(-.5,Math.min(.5,Math.cos(a)*.62)),v=z+Math.max(-.5,Math.min(.5,Math.sin(a)*.62));ribbon([x+.1*Math.cos(s+i),.05,z+.1*Math.sin(s+i)],[u,.05,v],.03+.03*f,(.16+.34*f)*b,.2,i+1+Math.floor(s),f>.7?'#ffa030':'#ff4a10')}
   pooled(x,z,.85+.2*f,'#ff3a08',(.12+.45*f)*b,.03);if(!G.quiet&&Math.random()<dt*f*12)spark(x+R(.4),.08,z+R(.4),R(.1),R(1.1,.4),R(.1),R(1,.5),.09,.02,'#ffa040',3.6)}
 }
 // Cold that has settled on an enemy: a ring of ice needles that fills up until it freezes.
 function rime(g,e){const need=g.coldNeed(e),n=Math.min(6,Math.ceil(e.cold/need*6)),l=e.kind==='boss'?1.5:1;for(let i=0;i<n;i++){const a=i*1.047+e.id;put('ice','crystal',e.x+Math.cos(a)*.34*l,.0,e.y+Math.sin(a)*.34*l,.1*l,(.16+.2*e.cold/need)*l,.1*l,'#bfeaff',{ord:'YXZ',ry:PI/2-a,rx:-.35,k:.7})}}
 // Currents: streaks on the road that run against the enemy, and the eye of the whirlpool.
 function currents(g,dt){
  if(!g.current)return
  for(const c in g.current){const [x,z]=c.split(',').map(Number),n=g.current[c];let dx=0,dz=0;for(const r of g.routes){const i=r.findIndex(p=>p[0]===x&&p[1]===z);if(i>0){dx=r[i-1][0]-x;dz=r[i-1][1]-z;break}}if(!dx&&!dz)continue
   pooled(x,z,.8,'#1f7fc0',.16+.07*Math.min(4,n),.03);for(let i=0;i<3;i++){const s=x*2.7+z*4.3+i*1.9,f=(G.clock*(.5+.12*n)+s)%1,a=Math.sin(f*PI),o=(i-1)*.27;put('glow','orb',x+dx*(f-.5)+dz*o,.05,z+dz*(f-.5)+dx*o,dx?.36:.05,.02,dx?.05:.36,'#6fd0f0',{k:.7*a})}}
  const w=g.whirl;if(!w)return;const k=G.clock;for(let i=0;i<4;i++)put('glow','hair',w.x,.055+.008*i,w.y,(.95-.2*i),(.95-.2*i),3,i%2?'#d8f8ff':'#3fa8e0',{rx:PI/2+.05*Math.sin(k*3+i),ry:.05*Math.cos(k*3+i),k:1.1});for(let i=0;i<5;i++){const t=-k*2.4+i*1.257;put('glow','orb',w.x+Math.cos(t)*.3,.07,w.y+Math.sin(t)*.3,.1,.03,.1,'#e8fcff',{k:1.2})}pooled(w.x,w.y,.8,'#2f9fe0',.45)
 }
 // Low walls with a lit rune join the towers of a bastion.
 function bonds(g){
  const list=g.towers.filter(t=>t.bastion>1);if(!list.length)return
  for(const t of list){pooled(t.x,t.y,.85,'#ff9a30',.12+.06*t.bastion)
   for(const o of list){const dx=o.x-t.x,dy=o.y-t.y;if(o.keep!==t.keep||!(dx===1&&dy===0||dx===0&&dy===1))continue
    const x=t.x+dx/2,z=t.y+dy/2,ry=dx?0:PI/2,k=1.4+.5*Math.sin(G.clock*2.2+x*3+z)
    put('stone','box',x,.17,z,.34,.34,.3,'#74664f',{ry});for(const d of [-1,1])put('stone','box',x+(dx?0:d*.1),.38,z+(dx?d*.1:0),.3,.1,.08,'#8a7a60',{ry});put('glow','box',x,.345,z,.24,.012,.06,'#ffb24a',{ry,k});put('glow','box',x+(dx?0:.156),.18,z+(dx?.156:0),.06,.14,.012,'#ffb24a',{ry,k})}}
 }
 // Small signs over an enemy show which substances it carries.
 const AGENT={poison:['shard','#7dff3c',.11,.2],spore:['orb','#e070ff',.12,.12],acid:['ring','#f4ff3a',.17,.17]}
 function agents(e){
  const on=Object.keys(AGENT).filter(k=>e.agents[k]>0);if(!on.length)return
  const h=(e.kind==='boss'?2.5:e.kind==='air'?1.9:1.55)+.03*Math.sin(G.clock*4+e.id);on.forEach((k,i)=>{const [sh,c,w,q]=AGENT[k],x=e.x+(i-(on.length-1)/2)*.2;put('stone','orb',x,h,e.y-.03,.2,.2,.04,'#0a0c08');put('glow',sh,x,h,e.y+.02,w,q,.07,c,{k:2.2})})
 }
 // Charges circle an enemy as sparks, runes float above it, gusts tug at its feet, road walked twice glows.
 function marks(e,g,dt){
  const h=e.kind==='boss'?1.9:e.kind==='air'?1.5:1,c=G.clock,lift=e.lift>0?.9:0
  if(e.volts>0)for(let i=0;i<Math.min(e.volts,5);i++){const a=c*5+i*1.257,v=.32*(h>1.6?1.7:1),y=.45*h+.16*Math.sin(c*7+i*2)+lift;put('glow','orb',e.x+Math.cos(a)*v,y,e.y+Math.sin(a)*v,.075,.075,.075,'#d8c8ff',{k:1.8+.6*e.volts});if(e.volts>3&&!G.quiet&&Math.random()<dt*8)beams.push({a:[e.x+Math.cos(a)*v,y,e.y+Math.sin(a)*v],b:[e.x-Math.cos(a)*v,y+R(.3),e.y-Math.sin(a)*v],w:.03,c:'#c8b4ff',life:.09,born:c,p:1.3,jag:1,seed:R(99)})}
  if(e.runes>0)for(let i=0;i<Math.min(8,e.runes);i++){const a=c*.9+i*PI/4;put('glow',i%2?'box':'shard',e.x+Math.cos(a)*.27,h+.42+lift,e.y+Math.sin(a)*.27,.05,i%2?.1:.13,.03,e.runes>5?'#ffb0ff':'#c070ff',{ord:'YXZ',ry:PI/2-a,k:1.6+.2*e.runes})}
  if(e.gusts&&!(e.lift>0)){const m=Object.keys(e.gusts).length;for(let i=0;i<m;i++)put('glow','hair',e.x,.08+.13*i,e.y,.62+.14*i,.62+.14*i,3,'#a8fff0',{rx:PI/2,rz:c*6+i,k:.8+.35*m})}
  if(g.dejaOf&&g.dejaOf(e)>0){pooled(e.x,e.y,.6,'#a040ff',.55);put('glow','hair',e.x,.06,e.y,.75,.75,3,'#d080ff',{rx:PI/2,rz:-c*3,k:1.4})}
 }
 function launch(s,g){
  const t=s.hop||s.pet?null:g.towers.find(t=>t.x===s.x&&t.y===s.y),y=s.hop?.5:muzzle(t);let k=t&&!t.site?.62+.38*size(t):.8,el=KIND[s.kind]||'Arcane'
  if(t)towers.aimAt(t,s.tx,s.ty)
  const st=t&&SHOT[t.name]
  if(st){
   if(st.k)k*=st.k;if(st.through){const d=Math.hypot(s.tx-s.x,s.ty-s.y)||1,far=Math.max(d,t.range+.2)/d;s={...s,tx:s.x+(s.tx-s.x)*far,ty:s.y+(s.ty-s.y)*far}}
   const from=towers.mouth(t),land=()=>LAND[st.hit]?.(s.tx,s.ty,k)
   if(st.bolt){const [c,w,m,jag=1]=st.bolt,top=st.sky?[s.tx+.5,6.5,s.ty-.8]:from;if(st.sky)beams.push({a:from,b:[from[0],7,from[2]],w:w*.7*k,c,life:.22,born:G.clock,p:1.4,jag:.8,seed:R(99)});const hot=t.ramp&&t.ramp[1]?1+1.6*(t.ramped||0)/t.ramp[1]:1;for(let i=0;i<m;i++)beams.push({a:top,b:[s.tx,.42,s.ty],w:w*(i?.5:1)*k*hot,c:i?'#f4eeff':c,life:(t.ramp&&t.element==='Arcane'?.6:.26)-.04*i,born:G.clock,p:1.5,jag,seed:R(99)});land();return}
   if(st.muzzle){const a=Math.atan2(s.tx-s.x,s.ty-s.y),fire=st.muzzle>1||st.look==='ball';flash(...from,fire?'#ffb060':'#a8ff30',fire?26:14,.18);for(let i=0;i<n(12,4);i++)spark(...from,Math.sin(a)*R(3.4,1)+R(.7),R(1.6,.4),Math.cos(a)*R(3.4,1)+R(.7),R(i%2?.9:.35,.2),i%2?.35:.5,i%2?.9:.1,i%2?(fire?'#3a3230':'#3f5a1a'):fire?'#ff9a38':'#a8ff30',i%2?.9:2,i%2?2:1,2.4)}
   if(st.beam){const [c,inner,w,life]=RAY[st.beam];for(let i=0;i<3;i++)beams.push({a:from,b:[s.tx,.45,s.ty],w:w*(1-.33*i)*k,c:i?inner:c,life:life*(1-.18*i),born:G.clock,p:1.5,...(st.beam==='doom'&&i?{jag:.35,seed:Math.random()*99}:{})});if(st.beam==='prism'){const a=Math.atan2(s.tx-from[0],s.ty-from[2]);BOW.forEach((c,i)=>{const d=(i-2.5)*.045;beams.push({a:[from[0]+Math.cos(a)*d,from[1]+d*.6,from[2]-Math.sin(a)*d],b:[s.tx+Math.cos(a)*d,.45+d*.6,s.ty-Math.sin(a)*d],w:.05*k,c,life:.3,born:G.clock,p:1.1})})}land();return}
   if(flying.length<80)flying.push({s,k,st,from,land,born:G.clock,life:st.life});return
  }
  const side=t&&!t.site&&t.hybrid?t.hybrid:null
  const land=()=>{HIT[el](s.tx,s.ty,k,s.color||'#e08cff');if(side)burst(s.tx,.5,s.ty,n(6,2),2.2,2.4,.6,.11,.02,INK[side][2],4.5,0,1.6,-4)}
  if(s.kind==='chain'){
   beams.push({a:[s.x,y,s.y],b:[s.tx,.42,s.ty],w:.085*k,c:'#9a5cff',life:.24,born:G.clock,p:1.5,jag:1,seed:Math.random()*99});land()
  }else if(s.kind==='arcane'||s.kind==='light'||!FLY[s.kind]){
   const c=s.kind==='light'?'#ffd050':t&&!t.site?'#d060ff':s.color||'#d060ff'
   beams.push({a:[s.x,y,s.y],b:[s.tx,.45,s.ty],w:.075*k,c,life:.2,born:G.clock,p:1.6})
   if(s.kind!=='light')beams.push({a:[s.x,y,s.y],b:[s.tx,.45,s.ty],w:.05*k,c,life:.26,born:G.clock,p:.7,jag:.5,seed:Math.random()*99});land()
  }else if(flying.length<80)flying.push({s,y,k,land,born:G.clock,life:FLY[s.kind]})
 }
 const TONE={stone:'#a08c70',slab:'#8a7860',grave:'#74786e'}
 // A burning bird: body, beating wings, tail of flame.
 function phoenix(x,y,z,a,s,k=1){const f=Math.sin(G.clock*17),g2=(A,h,F)=>[x+(A*Math.cos(a)+F*Math.sin(a))*s,y+h*s,z+(F*Math.cos(a)-A*Math.sin(a))*s];put('hide','orb',x,y,z,.16*s,.15*s,.42*s,'#a8341a',{ry:a});put('hide','orb',...g2(0,.07,.23),.12*s,.12*s,.15*s,'#c8501c',{ry:a});put('metal','spike',...g2(0,.06,.28),.04*s,.14*s,.04*s,'#e0b050',{ord:'YXZ',ry:a,rx:PI/2})
  for(const d of [-1,1]){const up=(h,A)=>h+f*.35*A,sh=g2(d*.06,.04,.06),el=g2(d*.34,up(.12,.34),.1),tp=g2(d*.72,up(.08,.72),-.12);ribbon(sh,el,.07*s,.4*k,0,0,'#ff7a20');ribbon(el,tp,.05*s,.4*k,0,0,'#ff7a20');for(let i=0;i<6;i++){const A=.12+.11*i;ribbon(g2(d*A,up(.1,A),.06-.02*i),g2(d*(A+.07),up(.02,A),-.26-.03*(i%2)),.05*s,.32*k,0,0,i%2?'#ffb040':'#ff5a14')}}
  for(let i=0;i<3;i++)ribbon(g2(0,0,-.18),g2((i-1)*.16,.05*Math.sin(G.clock*9+i),-.72),.05*s,.4*k,.05,i+Math.floor(G.clock*12),i===1?'#ffc050':'#ff6a14');pooled(x,z,1*s,'#ff6a14',.4);if(!G.quiet)for(let i=0;i<2;i++)if(Math.random()<.5)spark(...g2(R(.3),0,-.3),R(.3),R(.3),R(.3),R(.7,.35),.18*s,.04,i?'#ff8a28':'#ffc860',1.6,1,1)}
 // One flying thing per look. q: point on the arc for any moment p, so tails follow the same curve.
 function soar(f){
  const {s,k,st,from}=f,p=(G.clock-f.born)/f.life
  if(p>=1){f.land();return false}
  const q=u=>[from[0]+(s.tx-from[0])*u,from[1]+(.42-from[1])*u+Math.sin(u*PI)*st.arc,from[2]+(s.ty-from[2])*u],[x,y,z]=q(p),a=Math.atan2(s.tx-from[0],s.ty-from[2]),b=q(Math.min(1,p+.05)),dive=-Math.atan2(b[1]-y,Math.hypot(b[0]-x,b[2]-z)||.01),quiet=G.quiet,o={ord:'YXZ',ry:a,rx:dive}
  switch(st.look){
  case 'stone':case 'slab':case 'grave':{const w=st.look==='stone'?.34:st.look==='slab'?.56:.5;if(st.look==='grave'){put('stone','box',x,y,z,.34*k,.44*k,.12*k,TONE.grave,{rx:p*11,ry:a});put('stone','tube',x,y+.0,z,.3*k,.12*k,.3*k,TONE.grave,{rx:p*11+1.57,ry:a});put('glow','orb',x,y,z,.16*k,.16*k,.16*k,'#a8ff40',{k:1.6})}else{G.model('rock1',x,y,z,w*k,{rx:p*8,ry:a,ink:TONE[st.look]});if(!G.gpu)put('stone','rock',x,y,z,w*k,w*k,w*k,TONE[st.look])}
   if(!quiet){spark(x,y,z,R(.2),R(.2),R(.2),.6,.2*k,.45*k,st.look==='grave'?'#3a4a24':'#5c4c3a',.6,2,1);if(st.look==='slab')spark(x+R(.1),y,z+R(.1),R(.3),R(.1,-.5),R(.3),.5,.12,.1,'#8a7458',.9,3,1,-6)}break}
  case 'bolts':for(let i=-1;i<2;i++){const d=i*.07,m=q(Math.max(0,p-Math.abs(i)*.12));put('hide','tube',m[0]+Math.cos(a)*d,m[1],m[2]-Math.sin(a)*d,.022,.34*k,.022,'#d8b078',{ord:'YXZ',ry:a,rx:dive+PI/2});put('glow','spike',m[0]+Math.cos(a)*d+Math.sin(a)*.2*k,m[1],m[2]-Math.sin(a)*d+Math.cos(a)*.2*k,.05,.12,.05,'#ffe0a0',{ord:'YXZ',ry:a,rx:dive+PI/2,k:2})}ribbon(q(Math.max(0,p-.4)),[x,y,z],.035,.5,0,0,'#ffd8a0');break
  case 'spear':put('hide','tube',x,y,z,.035,.8*k,.035,'#8a6238',{ord:'YXZ',ry:a,rx:dive+PI/2});put('metal','spike',x+Math.sin(a)*.42*k,y,z+Math.cos(a)*.42*k,.08,.24,.05,'#e4ecf4',{ord:'YXZ',ry:a,rx:dive+PI/2});ribbon(q(Math.max(0,p-.3)),[x,y,z],.04,.5,0,0,'#ffcf8a');break
  case 'ram':put('hide','tube',x,y,z,.07*k,1.1*k,.07*k,'#7a5638',{ord:'YXZ',ry:a,rx:dive+PI/2});put('metal','spike',x+Math.sin(a)*.62*k,y,z+Math.cos(a)*.62*k,.17*k,.42*k,.17*k,'#dfe6ee',{ord:'YXZ',ry:a,rx:dive+PI/2});put('metal','cone',x-Math.sin(a)*.45*k,y,z-Math.cos(a)*.45*k,.24*k,.26*k,.03,'#a03a2c',{ord:'YXZ',ry:a,rx:dive+PI/2});ribbon([...from],[x,y,z],.12*k,.7,0,0,'#ffcf8a');if(!quiet)for(let i=0;i<2;i++)spark(x+R(.05),y,z+R(.05),R(.5),R(.5),R(.5),.3,.08,.02,'#ffdca0',4);break
  case 'twin':for(const d of [-1,1]){const u=x+Math.cos(a)*d*.13*k,v=z-Math.sin(a)*d*.13*k;put('metal','orb',u,y,v,.2*k,.2*k,.2*k,'#2c2d33');put('glow','orb',u-Math.sin(a)*.05,y,v-Math.cos(a)*.05,.17*k,.17*k,.17*k,'#ff8a30',{k:2.6});if(!quiet)for(let i=0;i<2;i++)spark(u,y,v,R(.3),R(.4,.1),R(.3),R(.5,.3),i?.18:.24,i?.05:.55,i?'#ff9a40':'#3a3230',i?2:.8,i?1:2,1)}break
  case 'harpoon':{put('metal','tube',x,y,z,.05*k,.75*k,.05*k,'#8a94a0',{ord:'YXZ',ry:a,rx:dive+PI/2});put('metal','spike',x+Math.sin(a)*.42*k,y,z+Math.cos(a)*.42*k,.14*k,.3*k,.06*k,'#eef4fa',{ord:'YXZ',ry:a,rx:dive+PI/2});for(const d of [-1,1])put('metal','claw',x+Math.sin(a)*.3*k+Math.cos(a)*d*.05,y,z+Math.cos(a)*.3*k-Math.sin(a)*d*.05,.14*k,.05,.05,'#dfe6ee',{ord:'YXZ',ry:a+d*2.4});for(let i=0;i<14;i++){const m=q(p*i/14);put('hide','orb',m[0],m[1]-.1*Math.sin(i/14*PI),m[2],.035,.035,.09,i%2?'#c8b890':'#a89a72',{ry:a})}break}
  case 'sword':{const h=.1+3.6*(1-p)**1.5;put('glow','box',s.tx,h+.62,s.ty,.13,1.1,.03,'#fff0b0',{ry:.5,k:3.2});put('glow','box',s.tx,h+1.2,s.ty,.46,.06,.05,'#ffd060',{ry:.5,k:2.2});put('glow','box',s.tx,h+1.38,s.ty,.05,.3,.05,'#ffd060',{ry:.5,k:2.2});ribbon([s.tx,h+3,s.ty],[s.tx,h+1.2,s.ty],.12,.8*p,0,0,'#ffd870');put('glow','hair',s.tx,.07,s.ty,1.1*(1.4-p),1.1*(1.4-p),3,'#ffe08a',{rx:PI/2,k:1.6*p});break}
  case 'gaze':for(let i=0;i<2;i++)for(let j=0;j<5;j++){const m=q(Math.max(0,p-j*.06)),t=p*16+i*PI-j*.5,v=.12*k,w=(.13-.02*j)*k;put(j?'glow':'stone','orb',m[0]+Math.cos(a)*Math.cos(t)*v,m[1]+Math.sin(t)*v,m[2]-Math.sin(a)*Math.cos(t)*v,w,w,w,j?'#a050ff':'#0a0310',{k:2-.3*j})}put('glow','orb',x,y,z,.1*k,.1*k,.1*k,'#e8c0ff',{k:3});break
  case 'blood':for(let i=0;i<7;i++){const m=q(Math.max(0,p-i*.06)),w=(.17-.02*i)*k,d=.05*Math.sin(p*22+i*2);put('ice','orb',m[0]+Math.cos(a)*d,m[1],m[2]-Math.sin(a)*d,w,w,w*1.5,i%2?'#b00c1c':'#e01828',{ry:a,k:.5})}if(!quiet)for(let i=0;i<2;i++)spark(x,y,z,R(.3),R(.1,-.3),R(.3),.5,.1,.05,'#e01828',1.8,0,1,-6);break
  case 'souls':for(let i=0;i<3;i++){const t=p*9+i*2.094,v=.2*Math.sin(p*PI)*k,m=q(Math.max(0,p-i*.07)),u=m[0]+Math.cos(a)*Math.cos(t)*v,h=m[1]+Math.sin(t)*v,w=m[2]-Math.sin(a)*Math.cos(t)*v,l=.17*k;put('glow','orb',u,h,w,l,l*1.15,l*1.3,'#c080ff',{ry:a,k:1.5});for(const d of [-1,1])put('stone','orb',u+Math.cos(a)*d*.045*k+Math.sin(a)*.08*k,h+.02,w-Math.sin(a)*d*.045*k+Math.cos(a)*.08*k,.05*k,.06*k,.04*k,'#0c0414');if(!quiet)spark(u-Math.sin(a)*.08,h,w-Math.cos(a)*.08,R(.2),R(.5,.1),R(.2),R(.5,.3),.22*k,.04,'#9a40ff',2.2,1,1)}break
  case 'ball':put('metal','orb',x,y,z,.26*k,.26*k,.26*k,'#26262c');put('glow','orb',x-Math.sin(a)*.06,y,z-Math.cos(a)*.06,.24*k,.24*k,.24*k,'#ffb050',{k:3.6});ribbon([from[0],from[1],from[2]],[x,y,z],.13*k,.9,0,0,'#ff9a40');for(let i=0;i<(quiet?1:4);i++)spark(x+R(.06),y+R(.06),z+R(.06),R(.4),R(.6),R(.4),R(.5,.3),.36*k,.7,i%2?'#ff8a28':'#2a2222',i%2?1.8:.9,i%2?1:2,1);break
  case 'flask':case 'glob':put('ice','orb',x,y,z,.28*k,.28*k,.28*k,'#5f8a1c');put('glow','orb',x,y,z,.17*k,.17*k,.17*k,'#c8ff50',{k:2.6});if(st.look==='flask')for(const d of [-1,1])put('metal','ring',x,y,z,.31*k,.31*k,.6,'#b08a48',{ry:a+d*.8,rx:p*7});for(let i=0;i<(quiet?1:2);i++)spark(x,y,z,R(.2),R(.1,-.3),R(.2),R(.9,.5),i?.12:.3,i?.05:.7,i?'#b8ff40':'#4a7018',i?2.6:.8,i?0:2,1,i?-3:0);break
  case 'fault':{const [u,,v]=q(p);ribbon([from[0],.07,from[2]],[u,.07,v],.09*k,1.3,.22,Math.floor(f.born*60),'#ff7a20');for(let i=0;i<(quiet?1:3);i++){spark(u+R(.15),.1,v+R(.15),R(.5),R(3,1.4),R(.5),R(.7,.4),.24,.16,'#6b5642',.95,3,.8,-9);spark(u+R(.1),.1,v+R(.1),R(.3),R(1.8,.6),R(.3),.45,.2,.05,'#ff9a40',2.6,1,1)}stain(u,v,.3,.6,'#ff6a14',.8);break}
  case 'thorns':for(let i=-1;i<2;i++){const d=i*.12*Math.sin(p*PI)+i*.03;put('hide','spike',x+Math.cos(a)*d,y+(i?0:.05),z-Math.sin(a)*d,.055*k,.42*k,.055*k,i?'#7a8038':'#a89a5a',{ord:'YXZ',ry:a,rx:dive+PI/2})}ribbon(q(Math.max(0,p-.25)),[x,y,z],.03,.6,0,0,'#a8ff40');break
  case 'vial':put('ice','orb',x,y,z,.15*k,.2*k,.15*k,'#d8f048',{rx:p*14,ry:a});put('metal','tube',x,y,z,.06,.3*k,.06,'#b08a48',{rx:p*14,ry:a});if(!quiet)spark(x,y,z,R(.15),R(.1,-.2),R(.15),.4,.1,.04,'#e8ff50',3);break
  case 'stream':for(let i=0;i<6;i++){const m=q(Math.max(0,p-i*.07)),w=(.2-.022*i)*k;put('ice','orb',...m,w,w,w*1.4,i%2?'#d8f030':'#a8c818',{ry:a});if(i<2)put('glow','orb',...m,w*.55,w*.55,w*.55,'#f4ff80',{k:2.4})}if(!quiet)for(let i=0;i<2;i++)spark(x,y,z,R(.4),R(.1,-.4),R(.4),.5,.11,.04,'#e8ff50',2.8,0,1,-5);break
  case 'serpent':for(let i=0;i<10;i++){const u=p-i*.045;if(u<0)break;const m=q(u),w=.12*Math.sin(u*16+G.clock*4)*Math.min(1,i/3),z2=(.17-.012*i)*k;put('hide','orb',m[0]+Math.cos(a)*w,m[1],m[2]-Math.sin(a)*w,z2,z2,z2*1.5,i%2?'#4f7a2a':'#6b9a34',{ry:a})}for(const d of [-1,1]){put('glow','orb',x+Math.cos(a)*d*.05+Math.sin(a)*.08,y+.05,z-Math.sin(a)*d*.05+Math.cos(a)*.08,.045,.045,.045,'#ffe84a',{k:3.4});put('hide','spike',x+Math.cos(a)*d*.04+Math.sin(a)*.13,y-.06,z-Math.sin(a)*d*.04+Math.cos(a)*.13,.03,-.12,.03,'#f4f0d8')}break
  case 'skull':{const g2=(A,h,F)=>[x+A*Math.cos(a)+F*Math.sin(a),y+h,z+F*Math.cos(a)-A*Math.sin(a)];put('hide','orb',x,y,z,.24*k,.26*k,.28*k,'#cfc4a0',{ry:a});put('hide','box',...g2(0,-.12*k,.06),.13*k,.1*k,.14*k,'#bfb48e',{ord:'YXZ',ry:a,rx:.3+.3*Math.sin(p*20)});for(const d of [-1,1])put('glow','orb',...g2(d*.055*k,.01,.12*k),.07*k,.07*k,.05,'#b8ff40',{k:3.4});for(let i=0;i<(quiet?1:3);i++)spark(x-Math.sin(a)*.1+R(.06),y+R(.06),z-Math.cos(a)*.1+R(.06),R(.2),R(.4,.05),R(.2),R(.6,.35),.32*k,.06,i%2?'#8a2ce0':'#7ab020',2,1,1);break}
  case 'chord':for(let i=0;i<3;i++){const m=q(Math.max(0,p-i*.12)),w=(.5-.1*i)*k;put('glow','ring',...m,w,w*.32,.5,i?'#6fe0d0':'#e0fff8',{ry:a,ord:'YXZ',k:1.8-.4*i})}break
  case 'net':{const w=(.25+.6*p)*k;for(let i=0;i<3;i++)put('metal','ring',x,y,z,w*(1-.3*i),w*(1-.3*i),.5,'#e8e0c4',{rx:PI/2+.3*Math.sin(p*9),rz:p*6});for(let i=0;i<4;i++){const t=i*PI/2+p*6;put('metal','orb',x+Math.cos(t)*w*.5,y,z+Math.sin(t)*w*.5,.08,.08,.08,'#bcc9cc')}break}
  case 'gale':for(let i=0;i<5;i++){const m=q(Math.max(0,p-i*.07)),w=(.3+.45*p-.05*i)*k;put('glow','ring',...m,w,w,.7,i%2?'#58b8aa':'#d8fff8',{ry:a,rz:p*10+i,ord:'YXZ',k:1.7-.25*i})}if(!quiet)for(let i=0;i<3;i++)spark(x+R(.25),y+R(.25),z+R(.25),R(1),R(.8),R(1),.5,.4,.8,'#7f9a98',.6,2,1.6);break
  case 'mote':put('glow','orb',x,y,z,.17*k,.17*k,.17*k,'#e0a8ff',{k:3.4});put('glow','ring',x,y,z,.34*k,.34*k,.6,'#a050ff',{ry:p*9,k:1.8});if(!quiet)spark(x,y,z,R(.2),R(.2),R(.2),.4,.12,.02,'#c890ff',3);break
  case 'missile':{const d=.32*Math.sin(p*PI)*(((f.born*997|0)%5)-2)*.5,u=x+Math.cos(a)*d,v=z-Math.sin(a)*d;put('glow','crystal',u,y,v,.11*k,.46*k,.11*k,'#eab8ff',{ord:'YXZ',ry:a,rx:dive+PI/2,k:3});if(!quiet)for(let i=0;i<2;i++)spark(u,y,v,R(.2),R(.2),R(.2),R(.4,.25),.2,.03,'#b050ff',2.6);break}
  case 'jade':put('metal','box',x,y,z,.16*k,.16*k,.05*k,'#4fb07c',{ry:a,rz:p*14,ord:'YXZ'});put('glow','ring',x,y,z,.26*k,.26*k,.8,'#8dffb8',{ry:a,rz:p*14,ord:'YXZ',k:2.4});if(!quiet)spark(x,y,z,R(.2),R(.2),R(.2),.4,.12,.02,i2(p)?'#ffe08a':'#7dffb0',3);break
  case 'koi':{for(let i=0;i<5;i++){const m=q(Math.max(0,p-i*.035)),w=[.13,.17,.16,.11,.06][i]*k,d=.05*Math.sin(p*26-i)*i*.4;put('hide','orb',m[0]+Math.cos(a)*d,m[1],m[2]-Math.sin(a)*d,w,w*1.1,w*1.4,i%2?'#f4e8d8':'#f0602a',{ry:a})}const m=q(Math.max(0,p-.19));for(const d of [-1,1])put('hide','cone',m[0],m[1]+d*.06,m[2],.03,.2*k,.12*k,'#ffa070',{ord:'YXZ',ry:a,rx:PI/2+d*.6});if(!quiet)for(let i=0;i<2;i++)spark(x,y,z,R(.4),R(.4,-.1),R(.4),.5,.12,.04,'#c8f4ff',2,0,1,-5);break}
  case 'breath':put('glow','orb',x,y,z,.22*k,.22*k,.22*k,'#ffc060',{k:4});for(let i=0;i<(quiet?2:5);i++)spark(x+R(.08),y+R(.08),z+R(.08),R(.4),R(.4,-.1),R(.4),R(.45,.25),.42*k,.1,i===4?'#5fffa0':'#ff8a28',i===4?2.6:1.7,i===4?0:1,1);for(let i=1;i<5;i++){const m=q(Math.max(0,p-i*.06)),t=p*18+i;put('metal','orb',m[0]+Math.cos(t)*.13,m[1]+Math.sin(t)*.13,m[2],.09,.09,.12,'#4fb07c',{ry:a})}break
  case 'lantern':{const w=.24*k;put('glow','orb',x,y,z,w,w*1.2,w,'#ff8a3a',{k:2.6});for(const d of [-1,1])put('metal','tube',x,y+d*w*.6,z,w*.55,.03,w*.55,'#cf9f45');put('hide','tube',x,y-w*1,z,.02,.16,.02,'#a02a1c');if(!quiet)spark(x,y,z,R(.1),R(.2),R(.1),.7,.1,.02,'#ffc870',4);break}
  case 'gold':{const w=.25*k*(1+.12*Math.sin(p*30));put('metal','orb',x,y,z,w,.25*k*.9,w,'#ffc83a');put('glow','orb',x,y,z,w*.7,w*.7,w*.7,'#ffe08a',{k:3});if(!quiet)for(let i=0;i<3;i++)spark(x,y,z,R(.35),R(.1,-.3),R(.35),.55,.13,.05,'#ffc83a',3,i?3:0,1,-5);break}
  case 'flame':for(let i=0;i<(quiet?7:12);i++){const u=p-i*.06;if(u<0)break;const m=q(u),w=(.16+.62*u)*k,o2=.07*Math.sin(i*2.4+G.clock*30)*(1+u);put('glow','orb',m[0]+Math.cos(a)*o2,m[1]+.12*u,m[2]-Math.sin(a)*o2,w,w*.9,w*1.5,u<.3?'#ffe08a':i%2?'#ff9a30':'#ff5a14',{ry:a,k:1.5-.9*u})}if(!quiet)for(let i=0;i<3;i++)spark(x+R(.12),y,z+R(.12),Math.sin(a)*1.6+R(.5),R(1.2,.3),Math.cos(a)*1.6+R(.5),R(.5,.25),.34*k,i?.05:.6,i?'#ff8a28':'#2a2020',i?1.5:.6,i?1:2,1.4,.8);break
  case 'fan':{const L=Math.hypot(s.tx-from[0],s.ty-from[2]);for(let i=-3;i<4;i++){const A=a+i*.19,u=p*(1-.06*Math.abs(i)),X=from[0]+Math.sin(A)*L*u,Y=from[1]+(.25-from[1])*u+Math.sin(u*PI)*(.55+.1*(i&1)),Z=from[2]+Math.cos(A)*L*u,w=.13*k;put('glow','orb',X,Y,Z,w,w,w,i&1?'#ff7a20':'#ffc060',{k:2.8});if(!quiet||i%3===0)spark(X,Y,Z,R(.2),R(.3),R(.2),R(.5,.25),.2*k,.05,'#ff8a28',1.7,1,1)}break}
  case 'flyby':{const u=Math.sin(p*PI),m=q(u);phoenix(m[0],.75+.35*(1-u),m[2],p<.5?a:a+PI,.62*k,1);if(!quiet)spark(m[0]+R(.15),.2,m[2]+R(.15),R(.3),R(.8,.2),R(.3),.5,.3,.05,'#ff7a20',1.6,1,1,.6);break}
  case 'gush':for(let i=0;i<(quiet?8:14);i++){const u=p-i*.05;if(u<0)break;const m=q(u),w=(.13+.12*u)*k;put(i%3?'glow':'ice','orb',m[0],m[1]+.03*Math.sin(i*2+G.clock*26),m[2],w,w*.85,w*1.8,i%3?'#3f9fc8':'#d8f6ff',{ry:a,k:.7})}if(!quiet)for(let i=0;i<3;i++)spark(x,y,z,Math.sin(a)*1.2+R(.6),R(.8,-.2),Math.cos(a)*1.2+R(.6),.45,.13,.05,'#d8f6ff',1.5,0,1,-7);break
  case 'coal':case 'shell':{const w=(st.look==='shell'?.26:.18)*k;put('stone','rock',x,y,z,w,w,w,'#2a1a16',{rx:p*12,ry:a});put('glow','orb',x,y,z,w*.82,w*.82,w*.82,'#ff7a20',{k:2.6});for(let i=0;i<(quiet?1:2);i++)spark(x,y,z,R(.2),R(.3),R(.2),.5,.24*k,.06,i?'#ff9a30':'#3a2622',i?1.8:.8,i?1:2,1);break}
  case 'magma':for(let i=0;i<5;i++){const m=q(Math.max(0,p-i*.06)),w=(.27-.035*i)*k;put('glow','orb',...m,w,w,w*1.2,i%2?'#ff5a10':'#ffa030',{ry:a,k:2-.2*i})}if(!quiet)for(let i=0;i<2;i++)spark(x,y,z,R(.5),R(.1,-.5),R(.5),.55,.15,.05,'#ff8a28',3,0,1,-6);break
  case 'bird':phoenix(x,y+.1,z,a,.62*k,1);break
  case 'soulfire':{put('hide','orb',x,y,z,.18*k,.2*k,.2*k,'#cfc4a0',{ry:a});for(let i=0;i<(quiet?2:4);i++)spark(x+R(.07),y+R(.07),z+R(.07),R(.3),R(.5),R(.3),R(.6,.3),.34*k,.06,i%2?'#ff7a20':'#b040ff',1.8,1,1);break}
  case 'meteor':{G.model('rock1',x,y-.1,z,.5*k,{rx:p*9,ry:a,ink:'#3a2420'});put('glow','orb',x,y,z,.4*k,.4*k,.4*k,'#ff8a28',{k:2.4});ribbon(q(Math.max(0,p-.22)),[x,y,z],.16*k,1.2,0,0,'#ff9a40');for(let i=0;i<(quiet?1:4);i++)spark(x+R(.12),y+R(.12),z+R(.12),R(.4),R(.7),R(.4),R(.7,.4),.45*k,.8,i%2?'#ff8a28':'#241816',i%2?1.8:.9,i%2?1:2,1);break}
  case 'shard':case 'wedge':case 'lance':{const L=st.look==='lance'?.95:st.look==='wedge'?.42:.5,w=st.look==='wedge'?.17:.07;put('ice','spike',x-Math.sin(a)*L*.4*k,y,z-Math.cos(a)*L*.4*k,w*k,L*k,w*k,'#d0f0ff',{ord:'YXZ',ry:a,rx:dive+PI/2,k:.8});ribbon(q(Math.max(0,p-.35)),[x,y,z],.035*k,.9,0,0,'#7fd4ff');if(!quiet)spark(x,y,z,R(.2),R(.1),R(.2),.5,.14,.04,'#c8f0ff',1.8,3,1);break}
  case 'berg':G.model('rock1',x,y-.12,z,.42*k,{rx:p*7,ry:a,ink:'#a8dcf4'});for(let i=0;i<4;i++)put('ice','crystal',x+R(.04),y,z+R(.04),.12*k,.34*k,.12*k,'#d4f1fb',{rx:i*1.57+p*7,ry:a,k:.6});if(!quiet)for(let i=0;i<2;i++)spark(x,y,z,R(.3),R(.1,-.3),R(.3),.7,i?.12:.35,i?.05:.7,i?'#e4f8ff':'#a9d4ea',i?1.8:.35,i?3:2,1);break
  case 'hail':for(let i=0;i<6;i++){const m=q(Math.max(0,p-.025*i)),t=i*2.4;put('ice','orb',m[0]+Math.cos(t)*.16,m[1]+Math.sin(t*1.7)*.12,m[2]+Math.sin(t)*.16,.09*k,.09*k,.09*k,'#e4f8ff',{k:.6})}if(!quiet)spark(x,y,z,R(.3),R(.1),R(.3),.6,.35,.7,'#a9d4ea',.3,2,1);break
  case 'gust':for(let i=0;i<3;i++){const m=q(Math.max(0,p-i*.12)),w=(.32+.16*i)*k;put('glow','ring',...m,w,w,.5,i%2?'#e8faff':'#7fc8f0',{ry:a,ord:'YXZ',rz:p*9,k:1.3-.3*i})}if(!quiet)for(let i=0;i<3;i++)spark(x+R(.15),y+R(.15),z+R(.15),Math.sin(a)*2,R(.2),Math.cos(a)*2,.5,.3,.6,'#bfe4f4',.4,2,1.4);break
  case 'toxic':put('ice','crystal',x,y-.12,z,.13*k,.34*k,.13*k,'#c8f0d0',{rx:p*13,ry:a,k:.6});put('glow','orb',x,y,z,.13*k,.13*k,.13*k,'#b8ff40',{k:3});if(!quiet)for(let i=0;i<2;i++)spark(x,y,z,R(.2),R(.1),R(.2),.8,i?.1:.3,i?.04:.6,i?'#c8ff50':'#8fc8a0',i?2.6:.4,i?0:2,1);break
  case 'clock':{const w=.34*k;put('metal','ring',x,y,z,w,w,.6,'#e0b050',{ry:a,ord:'YXZ'});put('glow','box',x,y,z,.02,w*.8,.02,'#e8e0ff',{ord:'YXZ',ry:a,rz:p*16,k:3});put('glow','box',x,y,z,.02,w*.55,.02,'#e8e0ff',{ord:'YXZ',ry:a,rz:p*5,k:3});if(!quiet)spark(x,y,z,R(.1),R(.1),R(.1),.6,.12,.03,'#a8c8ff',3);break}
  case 'jet':for(let i=0;i<9;i++){const u=p-i*.055;if(u<0)break;const m=q(u),w=(.2-.014*i)*k;put('glow','orb',m[0],m[1]+.02*Math.sin(i*2+G.clock*20),m[2],w,w*.8,w*1.7,i%3?'#3f9fc8':'#d8f6ff',{ry:a,k:.75})}if(!quiet)for(let i=0;i<3;i++)spark(x,y,z,R(.7),R(.8,-.2),R(.7),.5,.13,.05,'#d8f6ff',1.6,0,1,-7);break
  case 'chain':for(const d of [-1,1]){const w=(.12+.3*p)*d,u=x+Math.cos(a)*w,v=z-Math.sin(a)*w;put('metal','orb',u,y,v,.19*k,.19*k,.19*k,'#2c2d33');put('glow','orb',u,y+.02,v,.16*k,.16*k,.16*k,'#ff8a30',{k:2.6})}for(let i=0;i<5;i++){const w=(i/4*2-1)*(.12+.3*p);put('glow','ring',x+Math.cos(a)*w,y-.05*(1-Math.abs(i-2)/2),z-Math.sin(a)*w,.09,.09,.8,'#ff7a20',{ry:a+i,k:1.8})}break
  case 'twain':for(const d of [0,1]){const t=p*14+d*PI,u=x+Math.cos(a)*Math.cos(t)*.13,h=y+Math.sin(t)*.13,v=z-Math.sin(a)*Math.cos(t)*.13;if(d)put('ice','crystal',u,h-.1,v,.12*k,.3*k,.12*k,'#c8ecff',{rx:t,k:.8});else put('glow','orb',u,h,v,.16*k,.16*k,.16*k,'#ff8a28',{k:3});if(!quiet)spark(u,h,v,R(.2),R(.2),R(.2),.4,.18,.05,d?'#a8e4ff':'#ff9a30',1.8,1,1)}break
  case 'steam':put('glow','orb',x,y,z,.17*k,.17*k,.17*k,'#ffb070',{k:2});for(let i=0;i<(quiet?1:4);i++)spark(x+R(.08),y+R(.08),z+R(.08),R(.5),R(.6,.1),R(.5),R(.7,.4),.25,.7,'#dfeaf0',.7,2,1.4);break
  case 'blade':{const L=.62*k;put('metal','spike',x,y,z,.07*k,L,.03,'#dfe6f4',{ord:'YXZ',ry:a,rx:dive+PI/2});put('glow','box',x,y,z,.18*k,.03,.03,'#c060ff',{ry:a,k:2.6});ribbon(q(Math.max(0,p-.35)),[x,y,z],.05,.8,0,0,'#c060ff');break}
  case 'disc':put('metal','ring',x,y,z,.34*k,.34*k,1.6,'#c8d4dc',{rx:PI/2,rz:p*30});put('metal','orb',x,y,z,.24*k,.05,.24*k,'#8a94a0');put('glow','hair',x,y,z,.42*k,.42*k,3,'#8ff0e8',{rx:PI/2,k:1.6});ribbon(q(Math.max(0,p-.4)),[x,y,z],.05,.7,0,0,'#a8fff0');break
  case 'petals':for(let i=0;i<5;i++){const m=q(Math.max(0,p-i*.05)),t=p*10+i*1.257,v=.15*Math.sin(p*PI);put('ice','orb',m[0]+Math.cos(t)*v,m[1]+Math.sin(t)*v,m[2]+Math.sin(t)*v*.6,.15*k,.04,.09*k,'#eaf8ff',{ry:t,rx:t,k:.9})}put('glow','orb',x,y,z,.1*k,.1*k,.1*k,'#a8fff0',{k:3});break
  case 'quills':for(let i=0;i<4;i++){const d=(i-1.5)*.13*Math.sin(p*PI),m=q(Math.max(0,p-(i%2)*.07));put('hide','spike',m[0]+Math.cos(a)*d,m[1]+.04*(i%2),m[2]-Math.sin(a)*d,.09*k,.42*k,.02,i%2?'#dfe6c8':'#9ab87a',{ord:'YXZ',ry:a,rx:dive+PI/2,rz:p*8})}ribbon(q(Math.max(0,p-.3)),[x,y,z],.03,.5,0,0,'#c8ff70');break
  case 'sand':for(let i=0;i<6;i++){const m=q(Math.max(0,p-i*.06)),t=p*20+i,w=(.2-.02*i)*k;put('stone','orb',m[0]+Math.cos(t)*.06*i,m[1]+Math.sin(t)*.04*i,m[2],w,w*.8,w,i%2?'#c8a468':'#e0c088')}for(let i=0;i<(quiet?1:3);i++)spark(x+R(.1),y+R(.1),z+R(.1),R(.6),R(.4),R(.6),.6,.22,.55,'#b89458',.8,2,1.4);break
  case 'ghostspear':put('glow','tube',x,y,z,.03,.8*k,.03,'#7ff0d8',{ord:'YXZ',ry:a,rx:dive+PI/2,k:1.6});put('glow','spike',x+Math.sin(a)*.42*k,y,z+Math.cos(a)*.42*k,.09,.26,.05,'#d8fff4',{ord:'YXZ',ry:a,rx:dive+PI/2,k:2.6});ribbon(q(Math.max(0,p-.4)),[x,y,z],.05,.7,0,0,'#40c8a8');break
  case 'hammer':{const r=p*15,o={ord:'YXZ',ry:a,rx:r},u=Math.sin(a)*Math.sin(r),v=Math.cos(a)*Math.sin(r);put('hide','tube',x,y,z,.05*k,.5*k,.05*k,'#6e4a30',o);put('metal','box',x+u*.25*k,y+Math.cos(r)*.25*k,z+v*.25*k,.2*k,.2*k,.34*k,'#7a8490',o);if(!quiet)spark(x,y,z,R(.3),R(.1,-.2),R(.3),.4,.13,.05,'#bfeaff',1.6,0,1,-5);break}
  case 'jadeblade':for(const d of [-1,1]){const u=x+Math.cos(a)*d*.09,v=z-Math.sin(a)*d*.09;put('metal','spike',u,y,v,.08*k,.6*k,.03,'#a8e8c8',{ord:'YXZ',ry:a,rx:dive+PI/2});put('metal','box',u-Math.sin(a)*.2*k,y,v-Math.cos(a)*.2*k,.16*k,.03,.04,'#cf9f45',{ry:a})}ribbon(q(Math.max(0,p-.35)),[x,y,z],.05,.8,0,0,'#8fffc0');break
  case 'scrap':for(let i=0;i<5;i++){const m=q(Math.max(0,p-i*.04)),t=p*12+i*1.26,v=.13*k;put('metal',i%2?'box':'rock',m[0]+Math.cos(t)*v,m[1]+Math.sin(t)*v,m[2],.14*k,.1*k,.05*k,i%3?'#8a94a0':'#b08a48',{rx:t*2,ry:t})}ribbon(q(Math.max(0,p-.3)),[x,y,z],.05,1.1,.12,Math.floor(G.clock*20),'#b9a0ff');break
  case 'runestone':put('stone','box',x,y,z,.36*k,.44*k,.12*k,'#5c5664',{rx:p*8,ry:a});put('glow','ring',x,y,z,.24*k,.24*k,1.2,'#d070ff',{rx:p*8,ry:a,k:2.4});if(!quiet)spark(x,y,z,R(.2),R(.2),R(.2),.5,.14,.02,'#d890ff',3);break
  case 'twinsoul':for(const d of [0,1]){const t=p*12+d*PI,c=d?'#ff5a7a':'#7ff0d8';for(let i=0;i<4;i++){const m=q(Math.max(0,p-i*.05)),g=t-i*.5,w=(.16-.03*i)*k;put('glow','orb',m[0]+Math.cos(a)*Math.cos(g)*.15,m[1]+Math.sin(g)*.15,m[2]-Math.sin(a)*Math.cos(g)*.15,w,w,w,c,{k:2.2-.4*i})}}break
  case 'paper':for(let i=0;i<3;i++){const m=q(Math.max(0,p-i*.09)),t=p*9+i*2;put('hide','box',m[0]+Math.cos(a)*(i-1)*.09,m[1]+.05*Math.sin(t),m[2]-Math.sin(a)*(i-1)*.09,.12*k,.01,.26*k,'#f8ecc0',{ord:'YXZ',ry:a,rx:dive,rz:.5*Math.sin(t)});put('glow','box',m[0]+Math.cos(a)*(i-1)*.09,m[1]+.05*Math.sin(t)+.008,m[2]-Math.sin(a)*(i-1)*.09,.05*k,.01,.14*k,'#ff5a6a',{ord:'YXZ',ry:a,rx:dive,rz:.5*Math.sin(t),k:2})}break
  case 'ghostball':put('stone','orb',x,y,z,.2*k,.2*k,.2*k,'#10201e');put('glow','orb',x,y,z,.26*k,.26*k,.26*k,'#4fd8b8',{k:1.1});ribbon(q(Math.max(0,p-.4)),[x,y,z],.09*k,.7,0,0,'#7ff0d8');if(!quiet)spark(x,y,z,R(.2),R(.3),R(.2),.5,.24,.05,'#5fe0c0',1.6,1,1);break
  case 'bubble':for(let i=0;i<3;i++){const m=q(Math.max(0,p-i*.11)),w=(.3-.07*i)*k,d=.05*Math.sin(p*14+i*2);put('glow','orb',m[0]+d,m[1],m[2],w,w,w,'#8fdcff',{k:.6});put('glow','hair',m[0]+d,m[1],m[2],w*1.05,w*1.05,3,'#e0f8ff',{ry:a,k:1.6});put('glow','orb',m[0]+d+w*.2,m[1]+w*.25,m[2]+w*.25,w*.2,w*.2,w*.2,'#ffffff',{k:2.4})}break
  case 'paperkite':{const w=.3*k,c=['#e8483a','#3aa8d8','#f0c040'][Math.floor(f.born*7)%3];put('hide','box',x,y,z,w,.015,w,c,{ord:'YXZ',ry:a+PI/4,rx:0});for(let i=1;i<5;i++){const m=q(Math.max(0,p-i*.05));put('hide','box',m[0]+.04*Math.sin(i*2+p*20),m[1],m[2],.07*k,.015,.05*k,i%2?'#fff0c0':c,{ry:a})}ribbon(q(Math.max(0,p-.3)),[x,y,z],.03,.5,0,0,'#c8ffe8');break}
  case 'raven':{const f=Math.sin(G.clock*24+f0(from)),U=Math.cos(a),V=-Math.sin(a);put('hide','orb',x,y,z,.12*k,.12*k,.34*k,'#23202e',{ord:'YXZ',ry:a,rx:dive});for(const d of [-1,1])put('hide','box',x+U*d*.17*k,y+f*.07,z+V*d*.17*k,.32*k,.015,.17*k,'#3a3550',{ord:'YXZ',ry:a,rz:d*f*.7});put('glow','orb',x+Math.sin(a)*.14*k,y+.03,z+Math.cos(a)*.14*k,.04,.04,.04,'#d080ff',{k:3});ribbon(q(Math.max(0,p-.25)),[x,y,z],.05,.35,0,0,'#7a40c0');break}
  case 'moon':put('glow','orb',x,y,z,.22*k,.22*k,.22*k,'#e0f0ff',{k:1.8});put('stone','orb',x+Math.cos(a)*.05,y+.03,z-Math.sin(a)*.05,.19*k,.19*k,.19*k,'#1a2a3a');for(let i=0;i<(quiet?1:2);i++)spark(x,y,z,R(.2),R(.1),R(.2),.9,.13,.05,i?'#f4c8dc':'#c8e4ff',2,3,1);break
  case 'halo':for(let i=0;i<3;i++){const w=(.24+.1*i+.35*p)*k,m=q(Math.max(0,p-i*.08));put('glow','ring',...m,w,w,.7,i===1?'#fff0b0':'#8dffe0',{ry:a,ord:'YXZ',k:1.9-.45*i})}break
  case 'spirit':for(let i=0;i<12;i++){const u=p-i*.04;if(u<0)break;const m=q(u),t=u*15,v=.13*Math.min(1,i/4),w=(.2-.012*i)*k;put('metal','orb',m[0]+Math.cos(a)*Math.cos(t)*v,m[1]+Math.sin(t)*v,m[2]-Math.sin(a)*Math.cos(t)*v,w,w,w*1.4,i%2?'#46a874':'#5cc88c',{ry:a});if(i%2===0)put('metal','cone',m[0]+Math.cos(a)*Math.cos(t)*v,m[1]+Math.sin(t)*v+w*.6,m[2]-Math.sin(a)*Math.cos(t)*v,.04,.11,.04,'#e0b050')}put('glow','orb',x+Math.sin(a)*.14,y,z+Math.cos(a)*.14,.16*k,.16*k,.16*k,'#c8ffd8',{k:3.6});pooled(x,z,.8,'#3fe08a',.7);if(!quiet)for(let i=0;i<2;i++)spark(x,y,z,R(.4),R(.4),R(.4),.6,.14,.03,i?'#ffe08a':'#6dffa8',3.4)
  }
  return true
 }
 function carry(f){
  if(f.st)return soar(f)
  const {s,k}=f,p=(G.clock-f.born)/f.life
  if(p>=1){f.land();return false}
  const arc={splash:.5,poison:.7,stun:.85}[s.kind]||0,x=s.x+(s.tx-s.x)*p,z=s.y+(s.ty-s.y)*p,y=f.y+(.42-f.y)*p+Math.sin(p*PI)*arc,a=Math.atan2(s.tx-s.x,s.ty-s.y),q=G.quiet
  switch(s.kind){
  case 'physical':put('metal','box',x,y,z,.04,.04,.5*k,'#e4ecf4',{ry:a});put('glow','spike',x+Math.sin(a)*.3,y,z+Math.cos(a)*.3,.1,.2,.1,'#ffd890',{ry:a,rx:PI/2,ord:'YXZ',k:3});ribbon([x-Math.sin(a)*.8,y+.1,z-Math.cos(a)*.8],[x,y,z],.03,.5,0,0,'#ffd8a0');break
  case 'slow':put('glow','crystal',x,y,z,.13*k,.62*k,.13*k,'#a9e8ff',{ry:a,rx:PI/2,ord:'YXZ',k:2.4});if(!q)spark(x,y,z,R(.2),R(.2),R(.2),.35,.24,.05,'#62c6ff',1.3);break
  case 'splash':put('glow','orb',x,y,z,.23*k,.23*k,.23*k,'#ffb04a',{k:4.2});for(let i=0;i<(q?1:3);i++)spark(x+R(.05),y+R(.05),z+R(.05),R(.3),R(.4,-.1),R(.3),R(.36,.2),.34*k,.08,'#ff7f22',1.4,1,1);break
  case 'poison':put('ice','orb',x,y,z,.24*k,.24*k,.24*k,'#8fe030');put('glow','orb',x,y,z,.14*k,.14*k,.14*k,'#c8ff50',{k:2.4});if(!q)spark(x,y,z,R(.2),R(.1,-.4),R(.2),.5,.14,.05,'#a8f030',2.4,0,1,-3);break
  case 'stun':put('stone','rock',x,y,z,.36*k,.34*k,.36*k,'#a8926f',{rx:p*7,ry:a});put('glow','rock',x,y,z,.29*k,.27*k,.29*k,'#ff9a30',{rx:p*7+.5,ry:a,k:1.8});if(!q)spark(x,y,z,R(.2),R(.2),R(.2),.5,.2,.4,'#5c4c3a',.6,2,1);break
  case 'shadow':put('stone','orb',x,y,z,.24*k,.24*k,.24*k,'#08030e');put('glow','ring',x,y,z,.36*k,.36*k,1,'#c04cff',{rx:p*9,ry:a,k:2.6});for(let i=0;i<(q?1:3);i++)spark(x+R(.08),y+R(.08),z+R(.08),R(.3),R(.3),R(.3),.4,.26,.04,'#8a2ce0',1.9,0,1);break
  case 'water':{for(let i=0;i<4;i++){const u=Math.max(0,p-i*.12);put('ice','orb',s.x+(s.tx-s.x)*u,f.y+(.42-f.y)*u+Math.sin(u*PI)*.25,s.y+(s.ty-s.y)*u,(.2-.035*i)*k,(.18-.03*i)*k,(.2-.035*i)*k,'#9fe8ff',{k:.8})}if(!q)for(let i=0;i<2;i++)spark(x,y+Math.sin(p*PI)*.25,z,R(.4),R(.2),R(.4),.4,.11,.04,'#c8f4ff',1.8,0,1,-4);break}
  case 'jade':put('glow','crystal',x,y,z,.12*k,.5*k,.12*k,'#8dffb8',{ry:a,rx:PI/2,rz:p*9,ord:'YXZ',k:2.2});if(!q)spark(x,y,z,R(.2),R(.2),R(.2),.4,.13,.02,i2(p)?'#ffe08a':'#7dffb0',3);break
  case 'air':for(let i=0;i<3;i++)put('glow','ring',x-Math.sin(a)*i*.18,y,z-Math.cos(a)*i*.18,(.42-.09*i)*k,(.42-.09*i)*k,.6,'#a8fff0',{ry:a,rz:p*8,ord:'YXZ',k:1.5-.3*i});if(!q)spark(x+R(.15),y+R(.15),z+R(.15),R(.5),R(.5),R(.5),.35,.13,.02,'#d8fff8',2.4)
  }
  return true
 }
 // A long body that follows pt(i) from the neck back, head first. Colours: belly, back, head, snout, jaw, glow, spark.
 const JADE=['#46a874','#55bd84','#5cc88c','#4fb07c','#3f9468','#3fe08a','#d0ffb0'],SEA=['#2f6f8c','#3f8aa6','#3f8fae','#357e9c','#235a74','#5fd8ff','#d8f8ff']
 const EMBER8=['#6e1c12','#a8341a','#b8401e','#d86a30','#4a120c','#ff6a20','#ffc860']
 function wyrm(pt,yaw,s,long,dt,glow=.8,c=JADE,fire=true){
for(let i=0;i<long;i++){const [u,h,v]=pt(i),f=(i<5?.75+.07*i:1.08-.043*(i-4))*s;put('metal','orb',u,h,v,.33*f,.31*f,.36*f,i%2?c[0]:c[1]);put('metal','cone',u,h+.19*f,v,.07*f,.2*f,.16*f,'#e0b050');if(i&&i%7===5)for(const d of [-1,1])put('metal','claw',u+d*.14*f,h-.16*f,v,.16*f,-.24*f,.16*f,'#e0b050',{})}
   const [hx,hy,hz]=pt(-1.6),B=(mat,sh,a,b,c,ww,hh,dd,col,o={})=>put(mat,sh,hx+(a*Math.cos(yaw)+c*Math.sin(yaw))*s,hy+b*s,hz+(c*Math.cos(yaw)-a*Math.sin(yaw))*s,ww*s,hh*s,dd*s,col,{ord:'YXZ',...o,ry:yaw+(o.ry||0)})
   B('metal','orb',0,.02,0,.34,.3,.4,c[2]);B('metal','orb',0,-.03,.24,.22,.16,.3,c[3]);B('metal','orb',0,-.12,.18,.17,.07,.26,c[4]);for(const d of [-1,1]){B('metal','spike',d*.11,.26,-.12,.06,.36,.06,'#f0d080',{rx:-.7,rz:-d*.35});B('glow','orb',d*.1,.1,.17,.06,.05,.05,'#fff0a0',{k:3.4});B('hide','box',d*.19,0,.32+.05*Math.sin(G.clock*6+d),.012,.012,.42,'#ffe08a',{ry:d*.5});B('leaf','orb',d*.17,0,-.14,.16,.26,.24,'#e0b050')}
   pooled(hx,hz,1.3*s,c[5],glow)
   for(let i=0;i<(G.quiet?1:4);i++)if(fire&&Math.random()<dt*60)spark(hx+Math.sin(yaw)*.4*s,hy-.05,hz+Math.cos(yaw)*.4*s,Math.sin(yaw)*R(3,2)+R(.6),R(-1,-2.2),Math.cos(yaw)*R(3,2)+R(.6),R(.5,.3),.16,.5*s,i%2?c[5]:c[6],1.8,0,1)
 }
 const went=new WeakMap()
 function travel(q,dt){
  const k=G.clock,x=q.x,z=q.y,quiet=G.quiet,w=went.get(q)||{x,z,yaw:0,roll:0},d=Math.hypot(x-w.x,z-w.z);if(d>.002)w.yaw=Math.atan2(x-w.x,z-w.z);w.roll+=d/.42;w.x=x;w.z=z;went.set(q,w)
  if(q.kind==='firebird'){
   phoenix(x,.95+.5*Math.sin(Math.min(1,q.age/.5)*PI),z,w.yaw,.75)
  }else if(q.kind==='flyby'){
   phoenix(x,1.05,z,w.yaw,1.5);G.shade(x,z,.8,.5);for(let i=0;i<(quiet?1:4);i++)if(Math.random()<dt*60)spark(x+R(.3),.8,z+R(.3),R(.3),-2.6,R(.3),.4,.4,.12,'#ff7a20',2,1,.6)
  }else if(q.kind==='floe'){
   const a=Math.min(1,q.left/.2);for(let i=0;i<5;i++)put('ice','crystal',x+.16*Math.cos(i*1.257),-.03,z+.16*Math.sin(i*1.257),.24*a,(.45+.12*(i%2))*a,.24*a,i%2?'#d4f1fb':'#8fcbe6',{rz:.3*Math.cos(i*1.257),rx:-.3*Math.sin(i*1.257),k:.5});pooled(x,z,.7,'#4ab8ff',.6*a);G.shade(x,z,.45,.5);if(Math.random()<dt*50)spark(x+R(.2),.08,z+R(.2),R(.7),R(1,.3),R(.7),.6,.16,.06,'#e4f8ff',1.7,3,1,-6)
  }else if(q.kind==='boulder'){
   G.model('rock1',x,.46+.04*Math.abs(Math.sin(w.roll*2)),z,1.02,{ry:w.yaw,rx:w.roll,ink:'#a5937a'});if(!G.gpu)put('stone','rock',x,.45,z,.9,.9,.9,'#8a7458',{rx:w.roll});G.shade(x,z,.62,.7)
   for(let i=0;i<(quiet?1:3);i++)if(Math.random()<dt*50){spark(x+R(.35),.12,z+R(.35),R(.5),R(.7,.2),R(.5),R(.9,.5),.35,.85,'#6b5a45',.8,2,1.6);spark(x+R(.3),.2,z+R(.3),R(1.2),R(2,.8),R(1.2),.5,.17,.12,'#8a7458',.9,3,1,-8)}
  }else if(q.kind==='lava'){
   pooled(x,z,.9,'#ffb040',1);put('glow','orb',x,.1,z,.7,.3,.7,'#ffb040',{k:2.2});if(!quiet||Math.random()<.3)for(let i=0;i<2;i++)spark(x+R(.25),.2,z+R(.25),R(.7),R(2,.7),R(.7),.5,.16,.05,'#ffc060',4,0,1,-6)
  }else if(q.kind==='cloud'){
   const a=Math.min(1,q.age/.4,q.left/.5),zap=Math.sin(k*23+x)*Math.sin(k*7)>.45
   for(let i=0;i<8;i++){const t=i*2.4,r=i?.18+.06*i:0,s=(.72-.05*i)*a;put('stone','orb',x+Math.cos(t+k*.25)*r,2.1+.08*Math.sin(k*1.5+i)+(i%3)*.05,z+Math.sin(t+k*.25)*r,s,s*.5,s,'#1f1d2e')}
   for(let i=0;i<(quiet?1:3);i++)if(Math.random()<dt*70){const t=R(PI),v=R(.75,0);spark(x+Math.cos(t)*v,2.12+R(.12),z+Math.sin(t)*v,R(.15),R(.1),R(.15),R(.75,.45),.95,1.25,i?'#34324a':'#55527a',1,2,1)}
   if(zap)put('glow','orb',x+R(.3),2,z+R(.3),.45,.3,.45,'#b9a0ff',{k:3.4});G.shade(x,z,1.25,.6*a);put('glow','hair',x,.06,z,2.8,2.8,.6,'#8f62ff',{rx:PI/2,k:.9*a})
   if(!quiet){if(Math.random()<dt*14)spark(x+R(.6),2.05,z+R(.6),R(.3),R(.1),R(.3),R(1.2,.7),.7,1.2,'#2c2a3e',.9,2,1);for(let i=0;i<2;i++)if(Math.random()<dt*40)spark(x+R(.8),1.8,z+R(.8),0,-4,0,.42,.05,.03,'#9ab0ff',1.6,0,.1)}
  }else if(q.kind==='orb'){
   const a=Math.min(1,q.age/.3,q.left/.4),s=.8*a
   put('ice','orb',x,.55,z,s,s,s,'#4f9fd0',{ry:k*2,k:.5});for(let i=0;i<9;i++){const t=i*2.4+k*3,v=Math.acos(1-2*(i+.5)/9);put('ice','crystal',x+Math.sin(v)*Math.cos(t)*.34*a,.55+Math.cos(v)*.34*a,z+Math.sin(v)*Math.sin(t)*.34*a,.15,.42*a,.15,'#bfeaff',{ord:'YXZ',ry:PI/2-t,rx:v,k:.9})}
   pooled(x,z,1.5,'#4ab8ff',.7*a);G.shade(x,z,.6,.6);put('glow','hair',x,.06,z,4.4,4.4,.6,'#7fd4ff',{rx:PI/2,k:.7*a})
   for(let i=0;i<(quiet?1:4);i++)if(Math.random()<dt*50){const t=R(PI);spark(x+Math.cos(t)*.4,.6,z+Math.sin(t)*.4,Math.cos(t)*4.6,R(.8,-.2),Math.sin(t)*4.6,.42,i?.16:.5,.06,i?'#c8f0ff':'#7fc8f0',i?2:.7,i?3:2,.6)}
  }else if(q.kind==='roam'){
   const a=Math.min(1,q.age/.3,q.left/.4)
   const at=(f,o)=>{const t=o-k*8+f*6,v=(.42-.3*f+.1*Math.sin(f*9-k*6))*a;return [x+Math.cos(t)*v,.05+2*f*a,z+Math.sin(t)*v]}
   for(let o=0;o<5;o++)for(let i=0;i<11;i++){const p=at(i/11,o*1.257),q=at((i+1.15)/11,o*1.257),d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],n=Math.hypot(...d),f=1-i/12;put('glow','box',(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,.05*f,.14*f,n,o%2?'#ffb040':'#ff5a12',{ord:'YXZ',ry:Math.atan2(d[0],d[2]),rx:-Math.asin(d[1]/n),k:1.6*a})}
   put('glow','orb',x,.5*a,z,.34*a,1.1*a,.34*a,'#ffcf70',{k:1.5*a})
   pooled(x,z,1.7,'#ff5a14',a);G.shade(x,z,.9,.4)
   for(let i=0;i<(quiet?2:6);i++)if(Math.random()<dt*60){const t=R(PI),v=R(.5,.1);spark(x+Math.cos(t)*v,.15,z+Math.sin(t)*v,-Math.sin(t)*1.8,R(4.2,2.2),Math.cos(t)*1.8,R(.7,.4),i<2?.9:.55,i<2?1:.1,i<2?'#3a2420':i%2?'#ff8a22':'#ffc050',i<2?.7:2,i<2?2:1,1.2)}
  }else if(q.kind==='hole'){
   const a=Math.min(1,q.age/.3,q.left/.3),r=.6*a+.03*Math.sin(k*9)
   const y=1.32
   put('stone','orb',x,y,z,r,r,r,'#000000',{k:0});put('glow','ring',x,y,z,r*1.16,r*1.16,.25,'#ffd0ff',{rx:.9,k:2.4*a});for(let i=0;i<9;i++)put('glow','hair',x,y,z,(.95+.12*i)*a,(.95+.12*i)*a,3,i<3?'#ffc8ff':i<6?'#c860ff':'#7a34e0',{rx:PI/2+.3+.03*Math.sin(k*3+i),ry:.12*Math.cos(k*1.3+i*.4),k:(2.4-.17*i)*a})
   for(let i=0;i<3;i++){const t=k*2.2+i*2.1;ribbon([x+Math.cos(t)*1.7*a,.12,z+Math.sin(t)*1.7*a],[x,y,z],.05,.9*a,.12,Math.floor(k*9)+i,'#a040ff')}
   pooled(x,z,1.6,'#5a10c0',.55*a);put('glow','hair',x,.06,z,4.4,4.4,.6,'#c060ff',{rx:PI/2,k:.9*a});if(Math.random()<dt*4)wave(x,z,2.1,.5,'#7a28e0',.8)
   if(!quiet)for(let i=0;i<3;i++)if(Math.random()<dt*60){const t=R(PI),v=R(2.2,1.2);spark(x+Math.cos(t)*v,R(.9,.1),z+Math.sin(t)*v,-Math.cos(t)*v*2.4-Math.sin(t)*1.6,.2,-Math.sin(t)*v*2.4+Math.cos(t)*1.6,.55,.14,.03,'#e09aff',3.4,0,1.6)}
  }else if(q.kind==='march'){
   const f=Math.max(.05,q.hp/q.max),up=Math.min(1,q.age/.5),left=Math.max(1,Math.ceil(q.men*f)),fx=Math.sin(w.yaw),fz=Math.cos(w.yaw)
   for(let i=0;i<left;i++){const u=(i%2?1:-1)*.21*(i===left-1&&left%2?0:1),v=.42-.34*Math.floor(i/2);G.model('soldier',x+fz*u+fx*v,-.9*(1-up),z-fx*u+fz*v,.88,{ry:w.yaw+(q.busy?.25*Math.sin(k*3+i):0),phase:k*(q.busy?15:10)+i*1.7,swing:q.busy?1:.9});G.shade(x+fz*u+fx*v,z-fx*u+fz*v,.32,.45)}
   put('metal','tube',x-fx*.2,.95,z-fz*.2,.035,1.7,.035,'#6e4a30');put('hide','box',x-fx*.2+fz*.24,1.55,z-fz*.2-fx*.24,.46,.38,.02,'#8a2622',{ord:'YXZ',ry:w.yaw+.25*Math.sin(k*5)});put('glow','shard',x-fx*.2,1.88,z-fz*.2,.1,.2,.1,'#ffd890',{k:2});pooled(x,z,1.2,'#ffcf8a',.35)
   if(q.busy&&!quiet&&Math.random()<dt*26)spark(x+fx*.6+R(.4),R(.9,.4),z+fz*.6+R(.4),R(1.6),R(1.5,.5),R(1.6),.35,.09,.02,'#ffe0a0',5,0,2,-6)
  }else if(q.kind==='chasm'){
   const a=Math.min(1,q.age/.35,q.left/.5),j=q.age<.6?.03:0
   put('stone','orb',x,.0,z,1.02*a,.07,1.02*a,'#020102');put('glow','orb',x,.03,z,.72*a,.06,.72*a,'#3a0c04',{k:.7})
   for(let i=0;i<11;i++){const t=i*.571+x,v=.5+.07*Math.sin(i*2.3);G.model('rock'+i%3,x+Math.cos(t)*v*a+R(j),-.06,z+Math.sin(t)*v*a+R(j),.24+.09*((i*5)%3),{h:.3*a,ry:t*2,ink:'#6b5642'})}
   for(let i=0;i<5;i++){const t=i*1.257+.5;ribbon([x+Math.cos(t)*.5,.05,z+Math.sin(t)*.5],[x+Math.cos(t+.3)*1.15*a,.05,z+Math.sin(t+.3)*1.15*a],.04,.7*a,.15,i+1,'#ff7a2a')}
   pooled(x,z,1.1,'#ff5a1a',.5*a);if(!quiet&&Math.random()<dt*14)spark(x+R(.35),.05,z+R(.35),R(.1),R(1.1,.4),R(.1),R(1,.6),.4,.9,'#4a3a30',.8,2,1);if(!quiet&&Math.random()<dt*10)spark(x+R(.3),.05,z+R(.3),R(.2),R(1.8,.8),R(.2),.7,.08,.02,'#ffa040',4)
  }else if(q.kind==='hurricane'){
   const a=Math.min(1,q.age/.5),n=quiet?12:22
   const at=(f,o)=>{const t=o-k*9+f*7,v=(.2+1.25*f*f+.25*f)*a,c=f*.3*Math.sin(k*1.9);return [x+Math.cos(t)*v+c,.05+3*f*a,z+Math.sin(t)*v]}
   for(let o=0;o<6;o++)for(let i=0;i<n;i++){const p=at(i/n,o*1.047),e=at((i+1.15)/n,o*1.047),d=[e[0]-p[0],e[1]-p[1],e[2]-p[2]],m=Math.hypot(...d);put('glow','box',(p[0]+e[0])/2,(p[1]+e[1])/2,(p[2]+e[2])/2,.02+.03*i/n,.07+.09*i/n,m,['#d8fff8','#58b8aa','#7f9a98'][o%3],{ord:'YXZ',ry:Math.atan2(d[0],d[2]),rx:-Math.asin(d[1]/m),k:.8*a})}
   pooled(x,z,2,'#3fd0c0',.6*a);G.shade(x,z,1.7,.5*a)
   for(let i=0;i<(quiet?2:7);i++)if(Math.random()<dt*60){const t=R(PI),h=R(3,.1),v=.3+h*.45;spark(x+Math.cos(t)*v,h,z+Math.sin(t)*v,-Math.sin(t)*4.4,R(1.2,.2),Math.cos(t)*4.4,R(.6,.3),i<3?.9:.12,i<3?1.4:.04,i<3?'#5c6a68':'#d8fff8',i<3?.6:2.4,i<3?2:0,1.6)}
  }else if(q.kind==='serpent'){
   const g1=Math.min(1,q.age/.35),g2=Math.max(0,(q.age-.55)/.8),r=Math.max(0,g1-g2*1.15),sx=q.tx,sz=q.ty,at=f=>{const u=Math.max(-.15,f);return [sx+(q.x-sx)*u,-.6+3.1*Math.sin(Math.min(1,Math.max(0,u)*.86+.06)*PI)*(.55+.45*u)-.5*u,sz+(q.y-sz)*u]}
   const y1=Math.atan2(q.x-sx,q.y-sz);wyrm(i=>at(r-(i+1.6)*.045),y1,2.1,22,dt,.9*r,SEA,false)
   pooled(sx,sz,2,'#4fc8f0',.8);for(let i=0;i<(quiet?2:7);i++)if(Math.random()<dt*60){const t=R(PI);spark(sx+Math.cos(t)*.6,.05,sz+Math.sin(t)*.6,Math.cos(t)*1.6,R(4,1.5),Math.sin(t)*1.6,R(.9,.5),i<2?.7:.16,i<2?1.2:.06,'#d8f6ff',i<2?.5:1.8,i<2?2:0,1,-7)}
   if(Math.random()<dt*9)wave(sx,sz,2,.7,'#a8ecff',1.2)
  }else if(q.kind==='surf'||q.kind==='deluge'){
   const a=Math.min(1,q.age/.3,q.left/.2)*(q.small?.62:q.d?1.4:1),fx=Math.sin(w.yaw),fz=Math.cos(w.yaw)
   for(let j=0;j<7;j++){const v=-.62+.15*j,hh=.72*a*[.16,.34,.56,.78,.95,1,.8][j],y=j===6?.42*a:0,wd=1.02+.04*Math.sin(k*5+j);put(j===6?'ice':'glow','orb',x+fx*v,y+hh*.36,z+fz*v,wd,hh*(j===6?.55:1),.46,['#3f98bc','#469fc2','#4fa8ca','#5ab2d2','#68bdd9','#7acbe2','#c4ecf4'][j],{ord:'YXZ',ry:w.yaw,rx:j>4?.35:.1,k:.42+.05*j})}
   for(let i=-5;i<6;i++){const u=i*.09,t=.05*Math.sin(k*11+i*2.3);put('glow','orb',x+fz*u+fx*(.36+t),(.68-.012*i*i+t)*a,z-fx*u+fz*(.36+t),.14,.07,.12,'#dff8ff',{k:.7})}
   pooled(x,z,1.2,'#2fa8e0',.7*a);G.shade(x,z,.8,.4)
   for(let i=0;i<(quiet?2:6);i++)if(Math.random()<dt*55){const u=R(.55);spark(x+fz*u+fx*.35,.55*a,z-fx*u+fz*.35,fx*R(2.4,1.2)+R(.4),R(1.6,.4),fz*R(2.4,1.2)+R(.4),R(.6,.3),i?.13:.45,i?.05:.8,i?'#e8fbff':'#bfe4f0',i?1.8:.5,i?0:2,1.2,i?-7:0)}
   if(Math.random()<dt*12)stain(x-fx*.3,z-fz*.3,.7,1.8,'#2f9fd0',.5)
  }else if(q.kind==='dragon'){
   const long=q.court?16:q.young?15:24,s=q.court?.7:q.young?.72:1.05,at=p=>{const m=Math.max(0,Math.min(q.route.length-1.01,p)),i=Math.floor(m),f=m-i,A=q.route[i],B=Rune.jumps(A,q.route[i+1])?A:q.route[i+1];return [A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f]}
   const pt=i=>{const [u,v]=at(q.p+i*.12*s),sw=.16*Math.sin(k*7-i*.33)*Math.min(1,i/5);return [u+Math.cos(w.yaw)*sw,.95+.22*Math.sin(k*5-i*.3),v+Math.sin(w.yaw)*sw]}
   wyrm(pt,w.yaw,s,long,dt,.8,q.young?EMBER8:undefined)
   G.shade(x,z,.5,.35)
  }else if(q.kind==='downpour'){
   const a=Math.min(1,q.age/.5,q.left/.5)
   for(let i=0;i<(quiet?14:46);i++){const s=i*7.31+Math.floor(k*3.2+i*.37)*3.7,u=h3(s)*14-1,v=h3(s+1)*10-1,f=(k*3.2+i*.37)%1;put('glow','box',u-.25*(1-f),3.6*(1-f)+.1,v,.014,.5,.014,'#a8dcf4',{rz:-.07,k:.9*a});if(f>.93)wave(u,v,.22,.3,'#a8e4ff',.6)}
  }else if(q.kind==='typhoon'){
   const r=q.size
   for(let o=0;o<4;o++)for(let i=0;i<30;i++){const f=i/30,t=o*1.571-k*5+f*7,v=(.12+r*.9*f),u=(o*1.571-k*5+(i+1.2)/30*7),vv=.12+r*.9*(i+1.2)/30,A=[x+Math.cos(t)*v,.15+1.5*f*(1-.45*f),z+Math.sin(t)*v],C=[x+Math.cos(u)*vv,.15+1.5*(i+1.2)/30*(1-.45*(i+1.2)/30),z+Math.sin(u)*vv],d=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],m=Math.hypot(...d);put('glow','box',(A[0]+C[0])/2,(A[1]+C[1])/2,(A[2]+C[2])/2,.015+.02*f,.05+.05*f,m,o%2?'#b8e8f8':'#3f8fc0',{ord:'YXZ',ry:Math.atan2(d[0],d[2]),rx:-Math.asin(d[1]/m),k:.6})}
   for(let i=0;i<(quiet?2:5);i++)if(Math.random()<dt*60){const t=R(PI),v=r*Math.sqrt(Math.random());spark(x+Math.cos(t)*v,R(1.9,1.6),z+Math.sin(t)*v,-Math.sin(t)*1.6,R(.1),Math.cos(t)*1.6,R(1,.6),.8,1.3,i%2?'#3f5262':'#6f8798',.8,2,1)}
   pooled(x,z,r*1.1,'#2f8fd0',.6);put('glow','hair',x,.06,z,r*2,r*2,.6,'#8fe0ff',{rx:PI/2,k:.8});G.shade(x,z,r*.8,.35)
   for(let i=0;i<(quiet?1:4);i++)if(Math.random()<dt*60){const t=R(PI),v=r*R(.9,.3);spark(x+Math.cos(t)*v,R(1,.2),z+Math.sin(t)*v,-Math.sin(t)*4,R(.8,.2),Math.cos(t)*4,R(.5,.3),i?.12:.5,i?.04:1,i?'#d8f6ff':'#6f8fa0',i?2:.5,i?0:2,1.6)}
   if(Math.sin(k*19)*Math.sin(k*5.3)>.6)ribbon([x+R(.3),2.3,z+R(.3)],[x+R(r*.7),.1,z+R(r*.7)],.05,1.1,.25,Math.floor(k*12),'#c8a8ff')
  }else if(q.kind==='glacier'){
   const a=Math.min(1,q.age/.4,q.left/.3),fx=Math.sin(w.yaw),fz=Math.cos(w.yaw)
   for(let i=0;i<13;i++){const u=(i%5-2)*.2,v=-.36*Math.floor(i/5)+.1*((i*7)%3),h=(1.05-.24*Math.floor(i/5)+.22*((i*5)%3))*a;put('ice','crystal',x+fz*u+fx*v,-.05,z-fx*u+fz*v,.3,h,.3,i%3?'#8fd0ee':'#d8f3ff',{ord:'YXZ',ry:w.yaw,rx:.5-.1*(i%4),rz:-u*.8,k:.45})}
   put('ice','orb',x-fx*.3,.05,z-fz*.3,1.1*a,.35*a,1.1*a,'#6fb2d8');pooled(x,z,1.1,'#4ab8ff',.6*a);G.shade(x,z,.8,.7)
   for(let i=0;i<(quiet?1:4);i++)if(Math.random()<dt*50){const u=R(.5);spark(x+fz*u+fx*.4,.12,z-fx*u+fz*.4,fx*R(1.4,.6)+R(.4),R(1.3,.3),fz*R(1.4,.6)+R(.4),R(.8,.4),i?.16:.5,i?.08:1,i?'#e6f8ff':'#a9d4ea',i?1.6:.35,i?3:2,1.2,i?-6:0)}
   if(Math.random()<dt*8)stain(x-fx*.4,z-fz*.4,.7,2.2,'#7fd4ff',.5)
  }else if(q.kind==='portal'){
   const a=Math.min(1,q.age/.35,q.left/.3)
   put('glow','orb',x,.02,z,1.05*a,.05,1.05*a,'#12040a',{k:1});for(let i=0;i<6;i++)put('glow','hair',x,.07+.015*i,z,(1.25-.17*i)*a,(1.25-.17*i)*a,4,i<2?'#ff5a14':i<4?'#c81e3c':'#7a1ad0',{rx:PI/2,ry:0,rz:k*(2+i)*(i%2?1:-1),k:(2.2-.2*i)*a})
   for(let i=0;i<7;i++){const t=i/7*PI*2+.3;put('stone','claw',x+Math.cos(t)*.6,0,z+Math.sin(t)*.6,.26,.62*a,.26,'#2a1418',{ord:'YXZ',ry:-t+PI,rz:-.25})}
   pooled(x,z,1.3,'#ff3a10',.9*a);for(let i=0;i<(quiet?1:4);i++)if(Math.random()<dt*50){const t=R(PI),v=R(.45,0);spark(x+Math.cos(t)*v,.1,z+Math.sin(t)*v,-Math.sin(t)*1.2,R(2.6,1),Math.cos(t)*1.2,R(.7,.3),.34,.05,i%2?'#ff6a1c':'#b040ff',1.8,1,1)}
  }else if(q.kind==='front'){
   for(let i=0;i<9;i++){const zz=i-.0,y=.5+.35*Math.sin(i*1.7+k*3);put('glow','box',x,y+.4,zz,.03,1.5,.03,'#b8f0c0',{rz:.5*q.dir,k:.5});if(!quiet||i%3===0){if(Math.random()<dt*46)spark(x+R(.3),R(1.5,.2),zz+R(.5),q.dir*R(4.4,2.4),R(.2,-.7),R(.5),R(.6,.3),R(.95,.5),1.4,i%2?'#7fa85a':'#c4dce4',.55,2,1);if(Math.random()<dt*40)spark(x+R(.4),R(1.9,.3),zz+R(.5),q.dir*5,-1.5,0,.4,.1,.05,'#e4fbff',2.4,3,.2)}if(i%2)pooled(x,zz,1,'#8fe07a',.35)}
  }else if(q.kind==='colossus'){
   G.model('colossus',x,0,z,1.02,{ry:w.yaw,phase:q.age*7,swing:1,tint:'#6fd04a',by:.42});if(!G.gpu)put('stone','box',x,.7,z,.7,1.4,.6,'#5c7a48');G.shade(x,z,.7,.8);pooled(x,z,1.1,'#7fdc3a',.5)
   if(!quiet&&Math.random()<dt*22)spark(x+R(.4),R(1,.2),z+R(.4),R(.2),R(.4,.1),R(.2),1.2,.4,.9,'#3c5c22',.7,2,1)
  }else if(q.kind==='gas'){
   const a=Math.min(1,q.left/1);pooled(x,z,q.size*1.15,'#7fc020',.5*a)
   if(Math.random()<dt*(quiet?4:9+9*q.size)){const t=R(PI),v=q.size*Math.sqrt(Math.random());spark(x+Math.cos(t)*v,R(.4,.1),z+Math.sin(t)*v,R(.2),R(.22,.05),R(.2),R(1.7,1),.6,1.3,Math.random()<.5?'#5f8a1e':'#8fb83a',.75,2,.8)}
  }else if(q.kind==='twister'){
   const a=Math.min(1,q.age/.3,q.left/.35)
   const at=(f,o)=>{const t=o-k*10+f*8,v=(.14+.62*f*f+.16*f)*a,c=f*.16*Math.sin(k*2.3);return [x+Math.cos(t)*v+c,.05+1.95*f*a,z+Math.sin(t)*v]}
   for(let o=0;o<5;o++)for(let i=0;i<13;i++){const p=at(i/13,o*1.257),q=at((i+1.15)/13,o*1.257),d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],n=Math.hypot(...d);put('glow','box',(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,.016+.02*i/13,.05+.05*i/13,n,o%2?'#c8fff4':'#58b8aa',{ord:'YXZ',ry:Math.atan2(d[0],d[2]),rx:-Math.asin(d[1]/n),k:.95*a})}
   if(Math.random()<dt*(quiet?20:75)){const f=Math.random(),p=at(f,R(PI));spark(...p,-(p[2]-z)*4,.5,(p[0]-x)*4,.45,.45,.95,'#7f8c80',.55,2,2)}
   pooled(x,z,1.5,'#3fd0c0',.5*a);G.shade(x,z,1,.4*a)
   if(!quiet)for(let i=0;i<4;i++)if(Math.random()<dt*60){const t=R(PI),h=R(1.9,.1),v=.2+h*.4;spark(x+Math.cos(t)*v,h,z+Math.sin(t)*v,-Math.sin(t)*3.4,R(1.6,.6),Math.cos(t)*3.4,R(.5,.3),i?.12:.4,i?.04:.8,i?'#d8fff8':'#6b6a5c',i?2.4:.6,i?0:2,2)}
  }else if(q.kind==='ghostship'){ // sails the road, one lit port per gun
   const a=Math.min(1,q.age/.8),fx=Math.sin(w.yaw),fz=Math.cos(w.yaw),y=.06+.04*Math.sin(k*2.2);G.model('ownGhostShip',x,y,z,.78*a,{ry:w.yaw,rx:.04*Math.sin(k*1.8),rz:.06*Math.sin(k*1.3)})
   for(let i=0;i<(q.guns||2);i++){const d=i%2?1:-1,u=.3-.17*(i>>1);put('glow','orb',x+fx*u+fz*d*.23,y+.27,z+fz*u-fx*d*.23,.07,.07,.07,'#b8fff0',{k:2.8})}
   pooled(x,z,1.15,'#3fd0b0',.55*a);G.shade(x,z,.7,.4);if(Math.random()<dt*(quiet?5:20))spark(x-fx*.5+R(.25),R(.25,.1),z-fz*.5+R(.25),R(.2),R(.25,.05),R(.2),R(1.4,.8),.45,.95,Math.random()<.4?'#4fb8a4':'#1c3a38',.6,2,1.4)
  }else if(q.kind==='tether'){ // a red-hot chain between two enemies
   const L=Math.hypot(q.tx-x,q.ty-z),m=Math.max(3,Math.min(quiet?14:30,Math.round(L/.14))),ry=Math.atan2(q.tx-x,q.ty-z)
   for(let i=0;i<=m;i++){const f=i/m,y=.55-.22*Math.sin(f*PI)+.03*Math.sin(k*14+i);put(i%2?'glow':'metal','ring',x+(q.tx-x)*f,y,z+(q.ty-z)*f,.11,.17,1.1,i%2?'#ff7a1c':'#8a3a1c',{ord:'YXZ',ry,rx:PI/2,rz:i%2?PI/2:0,k:2})}
   ribbon([x,.5,z],[q.tx,.5,q.ty],.07,.5,.03,Math.floor(k*12),'#ff6a14');for(let i=.4;i<L;i+=.7)pooled(x+(q.tx-x)*i/L,z+(q.ty-z)*i/L,.5,'#ff5a14',.55);if(!quiet&&Math.random()<dt*30){const f=Math.random();spark(x+(q.tx-x)*f,.4,z+(q.ty-z)*f,R(.4),R(1.2,.4),R(.4),.6,.12,.03,'#ffb050',4,0,1,-3)}
  }else if(q.kind==='fence'){ // a frozen bolt across the road
   const a=Math.min(1,q.age/.25,q.left/.4),i0=Math.min(q.route.length-2,Math.floor(q.p)),P0=q.route[i0],P1=q.route[i0+1],fx=P1[0]-P0[0],fz=P1[1]-P0[1],A=[x+fz*.52,0,z-fx*.52],B=[x-fz*.52,0,z+fx*.52]
   for(const p of [A,B]){put('ice','crystal',p[0],-.02,p[2],.16,1.05*a,.16,'#bfeaff',{k:.7});put('glow','orb',p[0],1.02*a,p[2],.12,.12,.12,'#d8c8ff',{k:3})}
   for(let i=0;i<4;i++)ribbon([A[0],(.25+.2*i)*a,A[2]],[B[0],(.25+.2*i)*a,B[2]],.05,1.3*a,.13,Math.floor(k*13)+i*5,i%2?'#a8e4ff':'#a88cff')
   pooled(x,z,.9,'#7f8cff',.6*a);if(!quiet&&Math.random()<dt*16)spark(x+fz*R(.5),R(.8,.2),z-fx*R(.5),R(.6),R(.8),R(.6),.35,.1,.02,'#d8e8ff',4,0,1,-3)
  }else if(q.kind==='sand'){ // a sandstorm rolls along the road
   const a=Math.min(1,q.age/.4,q.left/.5),r=1.5
   for(let i=0;i<(quiet?9:22);i++){const t=i*2.4-k*(3+(i%3)),v=r*(.25+.75*((i*7)%11)/11)*a,h=.12+.55*((i*5)%9)/9;put('stone','orb',x+Math.cos(t)*v,h,z+Math.sin(t)*v,.34*a,.12*a,.2*a,i%2?'#c8a468':'#a8854c',{ry:-t})}
   for(let i=0;i<(quiet?2:6);i++)if(Math.random()<dt*60){const t=R(PI),v=r*Math.sqrt(Math.random());spark(x+Math.cos(t)*v,R(.6,.2),z+Math.sin(t)*v,-Math.sin(t)*2.6,R(.7,.2),Math.cos(t)*2.6,R(.9,.5),.45,1,i%2?'#c09a5c':'#8a6c3e',.9,2,1.2)}
   G.shade(x,z,1.5,.35*a);put('glow','hair',x,.06,z,r*2.1,r*2.1,.6,'#e8c080',{rx:PI/2,k:.7*a})
  }else if(q.kind==='aurora'){ // curtains of northern light
   const a=Math.min(1,q.age/.8),C=['#4fffb0','#5fd8ff','#c070ff']
   for(let j=0;j<3;j++){const N=quiet?7:15;for(let i=0;i<=N;i++){const f=i/N-.5,X=x+f*3.1,Z=z+(j-1)*.4+.26*Math.sin(f*5+k*(.9+.2*j)+j*2),e=(1-(f*2)**2)*(.6+.4*Math.sin(i*1.3+k*2.2+j*2))*a;if(e>.05)ribbon([X,.75,Z],[X+.1,1.2+.8*e,Z],.34,.26*e+.05,0,0,C[(j+(i%5>3?1:0))%3])}}
   pooled(x,z,1.6,'#3fe0a0',.45*a);put('glow','hair',x,.06,z,3,3,.6,'#7fffd0',{rx:PI/2,k:.6*a});if(!quiet&&Math.random()<dt*12)spark(x+R(1.2),R(1.8,1),z+R(.8),0,-.4,0,1.2,.1,.03,'#d8fff0',2.6,3,1)
  }else if(q.kind==='chain8'){ // red-hot links from hell to the victim
   const t=at8(q.from);if(!t)return;const A=[t.x,1,t.y],B=[x,.5,z],L=Math.hypot(B[0]-A[0],B[2]-A[2]),N=Math.max(3,Math.round(L*(quiet?3:5))),ry=Math.atan2(B[0]-A[0],B[2]-A[2]);for(let i=0;i<=N;i++){const f=i/N,y=A[1]+(B[1]-A[1])*f-.28*Math.sin(f*PI)+.03*Math.sin(k*20+i);put('glow','ring',A[0]+(B[0]-A[0])*f,y,A[2]+(B[2]-A[2])*f,.13,.2,.6,i%2?'#ff7a22':'#ff3a10',{ord:'YXZ',ry:ry+(i%2?PI/2:0),rx:PI/2,k:1.6})}
   pooled(x,z,.7,'#ff4a10',.7);if(!quiet&&Math.random()<dt*14){const f=Math.random();spark(A[0]+(B[0]-A[0])*f,.8,A[2]+(B[2]-A[2])*f,R(.3),R(1,.3),R(.3),.5,.18,.04,'#ff9a40',2.4,1,1)}
  }else if(q.kind==='grave8'){
   const u=Math.min(1,q.age/.12),e=Math.min(1,q.left/.4),y=-.75*(1-Math.min(u,e));put('stone','box',x,y+.32,z,.42,.62,.13,'#6a6672',{ry:.25*Math.sin(x*7+z),rx:-.08});put('stone','tube',x,y+.62,z,.42,.13,.42,'#6a6672',{ry:.25*Math.sin(x*7+z),rx:PI/2});put('glow','box',x,y+.45,z+.08,.05,.26,.03,'#b060ff',{k:1.8});put('glow','box',x,y+.5,z+.08,.18,.05,.03,'#b060ff',{k:1.8});pooled(x,z,.95,'#8a30e0',.5*e);G.shade(x,z,.45,.6)
  }else if(q.kind==='skip8'){
   const h=.25+.55*Math.abs(Math.sin(q.age/.22*PI));put('metal','orb',x,h,z,.36,.36,.36,'#3a3430');put('glow','orb',x,h,z,.4,.4,.4,'#ff6a1a',{k:.7});if(!quiet)spark(x,h,z,R(.3),.4,R(.3),.45,.3,.08,'#ff8a30',1.6,1,1)
  }else if(q.kind==='swell8'){
   const r=q.route,i=Math.max(0,Math.min(r.length-2,Math.floor(q.p))),ry=Math.atan2(r[i][0]-r[i+1][0],r[i][1]-r[i+1][1]),a=Math.min(1,q.age/.12);for(let j=0;j<3;j++)put('ice','orb',x-Math.sin(ry)*.16*j,.12,z-Math.cos(ry)*.16*j,1.1-.14*j,(.62-.16*j)*a,.3,j?'#2f86ac':'#8fdcf8',{ry,k:.5});put('glow','box',x,.42*a,z,.9,.05,.08,'#e0faff',{ry,k:1.6});if(!quiet)for(let j=0;j<2;j++)spark(x+R(.4),.4,z+R(.4),Math.sin(ry)*2,R(1.4,.5),Math.cos(ry)*2,.45,.16,.06,'#d8f6ff',1.6,0,1.2,-6)
  }else if(q.kind==='disc8'){
   put('glow','hair',x,.8,z,.95,.95,5,'#a8fff0',{rx:PI/2+.15*Math.sin(k*9),k:2});for(let j=0;j<4;j++){const a=k*22+j*PI/2;put('glow','claw',x+Math.cos(a)*.2,.8,z+Math.sin(a)*.2,.3,.42,.16,j%2?'#8f7bff':'#7fffd0',{ord:'YXZ',ry:-a,rz:-PI/2,k:1.8})}put('metal','orb',x,.8,z,.24,.1,.24,'#3f9c72');pooled(x,z,.9,'#5fd8d0',.6);if(!quiet)spark(x+R(.3),.8,z+R(.3),0,R(.4),0,.35,.14,.03,'#c8fff4',2.6,0,1)
  }else if(q.kind==='moon8'){
   const a=Math.min(1,q.left/.4,q.age/.15);ribbon([x+.5,7,z-.4],[x,.1,z],.34,.34*a,0,0,'#9ab8ff');ribbon([x+.5,7,z-.4],[x,.1,z],.12,.6*a,0,0,'#eef4ff');put('glow','hair',x,.06,z,.95,.95,4,'#c8d8ff',{rx:PI/2,k:1.6*a});pooled(x,z,1,'#8fa8ff',.6*a)
  }else if(q.kind==='halo8'){
   const f=1-q.r/q.far*.6;for(let j=0;j<3;j++)put('glow','hair',x,.35+.12*j,z,2*q.r-.12*j,2*q.r-.12*j,6-j,j?'#fff8d0':'#ffd870',{rx:PI/2,k:1.7*f});put('wave','quad',x,.05,z,2.1*q.r,2.1*q.r,1,'#ffe9a0',{rx:-PI/2,k:1.2*f})
  }else if(q.kind==='plasma8'){ // the ball rolls down the whole road
   const r=q.grow*(1+.05*Math.sin(k*17)),y=r*.72;put('glow','orb',x,y,z,r*1.15,r*1.15,r*1.15,'#ff5ad8',{k:1.1});put('glow','orb',x,y,z,r*.75,r*.75,r*.75,'#ffe0ff',{k:2.6});for(let j=0;j<(quiet?2:5);j++){const a=j*1.257+k*3,b=k*2+j;ribbon([x,y,z],[x+Math.cos(a)*r*.95,y+Math.sin(b)*r*.6,z+Math.sin(a)*r*.95],.05,1.2,.3,Math.floor(k*18)+j*5,j%2?'#8fb0ff':'#ff9af0')}
   put('glow','hair',x,y,z,r*1.5,r*1.5,4,'#a87cff',{rx:k*4,ry:k*2,k:1.5});pooled(x,z,r*1.7,'#ff40d0',1);G.shade(x,z,r*.7,.4);if(!quiet)for(let j=0;j<2;j++)spark(x+R(r*.5),R(r,.1),z+R(r*.5),R(.5),R(1,.2),R(.5),.5,.26*r,.04,j?'#ff8af0':'#8fa0ff',2.6,0,1)
  }else if(q.kind==='meteor8'){ // one great stone, as heavy as the wave made it
   const f=Math.max(0,q.left/.7),h=9*f+.4,u=x+4*f,v=z-3*f,r=.55+.3*q.r;G.model('rock1',u,h,v,r*1.5,{rx:k*5,ry:k*2,ink:'#4a2c24'});put('glow','orb',u,h,v,r*1.35,r*1.35,r*1.35,'#ff7a20',{k:1.2});ribbon([u+2.4,h+5.4,v-1.8],[u,h,v],r*.7,1.1,0,0,'#ff8a30');ribbon([u+1.6,h+3.6,v-1.2],[u,h,v],r*.35,1.4,0,0,'#fff0c0');put('glow','hair',x,.07,z,2*q.r,2*q.r,4,'#ff8a3a',{rx:PI/2,k:2});pooled(x,z,q.r,'#ff5a10',.8*(1-f));G.shade(x,z,q.r*.8,.7*(1-f));for(let i=0;i<n(6,2);i++)spark(u+R(r*.5),h+R(r*.5),v+R(r*.5),R(.6)+1,R(3,1.4),R(.6)-.8,R(.7,.3),r,.1,'#ff7f22',1.7,1,1)
  }else if(q.kind==='whisk8'){ // a tornado of fire with its catch
   for(let j=0;j<(quiet?5:9);j++){const f=j/8,r=.25+.75*f,y=.1+1.9*f,a=k*9-j*.7;put('glow','hair',x+Math.cos(a)*.08*f,y,z+Math.sin(a)*.08*f,r*1.5,r*1.5,6,j%2?'#ff7a20':'#ffc050',{rx:PI/2+.12*Math.sin(a),k:1.5})}pooled(x,z,1.3,'#ff5a14',.9);G.shade(x,z,.8,.5);if(!quiet)for(let j=0;j<4;j++){const a=R(PI),r=R(.7,.2);spark(x+Math.cos(a)*r,R(1.8,.1),z+Math.sin(a)*r,-Math.sin(a)*4,R(1.6,.6),Math.cos(a)*4,.5,.34,.08,j%2?'#ff8a2a':'#ffcf70',1.8,1,1)}
  }else if(q.kind==='ray9'){ // the ray of dawn rests on its victim
   const t=[q.tx,1.7,q.ty];ribbon(t,[x,.5,z],.22,1.1+.3*Math.sin(k*20),0,0,'#ffd060');ribbon(t,[x,.5,z],.09,1.6,0,0,'#fffbe0');pooled(x,z,.8,'#ffe09a',.9);if(Math.random()<dt*30)spark(x+R(.2),.5,z+R(.2),R(1.4),R(1.6,.4),R(1.4),.4,.1,.02,'#ffe9a0',3,0,1,-5)
  }else if(q.kind==='hail9'){
   const a=Math.min(1,q.age/.2,q.left/.3);pooled(x,z,1,'#8fdcff',.5*a);put('glow','hair',x,.06,z,2,2,1,'#a8e4ff',{rx:PI/2,k:a});for(let i=0;i<(quiet?4:10);i++){const s=i*7.3+Math.floor(k*2.6+i*.31)*3.1,f=(k*2.6+i*.31)%1,v=.85*Math.sqrt(h3(s)),u=h3(s+1)*6.28;put('ice','crystal',x+Math.cos(u)*v,2.4*(1-f),z+Math.sin(u)*v,.1,.24,.1,'#d4f2ff',{rx:PI,k:.8})}
  }else if(q.kind==='still9'){
   const a=Math.min(1,q.age/.4,q.left/.5),r=(q.size||1.4)*a;for(let i=0;i<12;i++){const t=i*2.4+k*.2,v=r*.62*Math.sqrt(i/12);put('stone','orb',x+Math.cos(t)*v,2.1+.06*Math.sin(k*1.5+i),z+Math.sin(t)*v,.72*a,.34*a,.72*a,i%2?'#1f1d2e':'#33304a')}
   if(Math.sin(k*19+x)>.5)put('glow','orb',x+R(r*.4),2,z+R(r*.4),.5,.3,.5,'#b9a0ff',{k:3});put('glow','hair',x,.06,z,r*2,r*2,.8,'#8f62ff',{rx:PI/2,k:a});G.shade(x,z,r*.9,.5*a)
  }else if(q.kind==='gust9'){
   for(let i=-3;i<4;i++){const u=i*.14,fx=Math.sin(w.yaw),fz=Math.cos(w.yaw),b=.3-.05*Math.abs(i);ribbon([x+fz*u-fx*.7,.25+.12*Math.abs(i),z-fx*u-fz*.7],[x+fz*u+fx*b,.25+.12*Math.abs(i),z-fx*u+fz*b],.06,1.1,.08,i+4,'#c8fff4')}pooled(x,z,1,'#3fd0c0',.6);if(Math.random()<dt*50)spark(x+R(.5),.15,z+R(.5),R(1),R(1,.3),R(1),.5,.5,.9,'#7f8c80',.6,2,1)
  }else if(q.kind==='geyser9'){
   const f=1-Math.min(1,q.left/.35);put('glow','orb',x,.05,z,.5*f+.2,.12,.5*f+.2,'#8fe0ff',{k:1.2});if(Math.random()<dt*40)spark(x+R(.2),.05,z+R(.2),R(.3),R(1.8,.6),R(.3),.4,.2,.05,'#dff8ff',1.6,0,1,-6)
  }else if(q.kind==='old9'){
   const pt=i=>{const t=k*2.6-i*.13;return [x+1.05*Math.cos(t),1.25+.2*Math.sin(k*3-i*.3),z+1.05*Math.sin(t)]},t=k*2.6;wyrm(pt,-t,1.15,26,dt,.9);G.shade(x,z,.9,.35)
  }else if(q.kind==='boulder62'){ // the cairn's stone falls from above
   const f=Math.max(0,q.left/.45),h=5.5*f*f+.3;G.model('rock1',x+f*.8,h,z,.95,{rx:k*6,ry:k*3,ink:'#a8b8c0'});if(!G.gpu)put('stone','rock',x+f*.8,h,z,.8,.8,.8,'#8a949c');ribbon([x+f*.8+.4*f,h+1.6,z],[x+f*.8,h,z],.2,.5,0,0,'#c8ecff');G.shade(x,z,1.1*(1-f*.6),.7);put('glow','hair',x,.06,z,2.6,2.6,2,'#a8e0ff',{rx:PI/2,k:1.4*(1-f)});if(!quiet)spark(x+f*.8+R(.3),h,z+R(.3),R(.3),.5,R(.3),.6,.3,.7,'#bfe0ee',.5,2,1)
  }
 }
 // What the new fusions do to other towers and to enemies: rainbows, pinned shadows, living torches.
 function pairs62(g,dt){
  const k=G.clock
  for(const b of g.towers){
   if(b.rainbow)for(const t of g.towers)if(t.boost?.prism===1+b.x+17*b.y){const A=[b.x,muzzle(b),b.y],B=[t.x,muzzle(t),t.y],N=G.quiet?6:12;BOW.forEach((c,j)=>{for(let i=0;i<N;i++){const at=f=>[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f+Math.sin(f*PI)*(.55+.045*(5-j)),A[2]+(B[2]-A[2])*f],p=at(i/N),q=at((i+1.05)/N),d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],L=Math.hypot(...d);put('glow','box',(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,.05,.035,L,c,{ord:'YXZ',ry:Math.atan2(d[0],d[2]),rx:-Math.asin(d[1]/L),k:.5})}});pooled(t.x,t.y,.8,'#e8f0ff',.3)}
   if(b.coat)for(const t of g.towers)if(t.boost?.coatBy===1+b.x+17*b.y){pooled(t.x,t.y,.75,'#8fe020',.32);if(!G.quiet&&Math.random()<dt*2.5)DRIP(t)}
   if(b.boost?.ghost){const {x,y:z}=b.boost.ghost,h=g.towers.some(t=>t.x===x&&t.y===z)?1.35:.08,ry=Math.atan2(b.x-x,b.y-z);for(const d of [-1,0,1]){const u=x+Math.cos(ry)*d*.24+Math.sin(ry)*(d?-.08:.12),v=z-Math.sin(ry)*d*.24+Math.cos(ry)*(d?-.08:.12),y=h+.03*Math.sin(k*2.4+d*2);put('glow','tower',u,y+.16,v,.13,.3,.1,'#3fc8a8',{ry,k:.75});put('glow','orb',u,y+.4,v,.12,.14,.12,'#9ffce4',{k:1.1});put('glow','spike',u+Math.cos(ry)*.1,y+.36,v-Math.sin(ry)*.1,.025,.62,.025,'#c8fff0',{k:1.3})}pooled(x,z,.7,'#2fb898',.45)}
   if(b.boost?.kite){const x=b.x+.3*Math.sin(k*.8+b.x),z=b.y+.25*Math.cos(k*.9+b.y),y=muzzle(b)+1.05+.1*Math.sin(k*1.6+b.x*2),c=['#e8483a','#3aa8d8','#f0c040','#d858a0'][(b.x*3+b.y)%4],hot=b.n%5===4;put('hide','box',x,y,z,.32,.32,.02,c,{ord:'YXZ',rx:-.35,ry:.4*Math.sin(k*.7+b.y),rz:PI/4});put('glow','orb',x,y,z+.02,.08,.08,.04,'#fff0b0',{k:hot?3.4:1});for(let i=1;i<4;i++)put('hide','box',x+.05*Math.sin(k*5+i),y-.2-.09*i,z-.02*i,.07,.04,.01,i%2?'#fff0c0':c,{rz:.5*Math.sin(k*4+i)});ribbon([b.x,muzzle(b),b.y],[x,y,z],.012,.35,0,0,'#f4ecd8')}
   if(b.honed)for(let i=0;i<b.honed;i++){const a=.8+i*PI+k*.5,x=b.x+Math.cos(a)*.6,z=b.y+Math.sin(a)*.6,y=.72+.05*Math.sin(k*2+i);put('metal','spike',x,y,z,.08,.5,.03,'#a8e8c8',{ry:-a});put('metal','box',x,y-.2,z,.16,.03,.05,'#cf9f45',{ry:-a});put('glow','box',x,y,z,.02,.34,.034,'#8fffc0',{ry:-a,k:1.8})}
   if(b.brook&&b.gate)for(const r of g.routes){const i0=r.findIndex(p=>p[0]===b.gate.x&&p[1]===b.gate.y);if(i0<0)continue;const end=Math.min(r.length-1,i0+b.brook[0]+3*(b.level-1));for(let i=i0;i<end;i++){const A=r[i],B=r[i+1],ry=Math.atan2(B[0]-A[0],B[1]-A[1]);put('ice','box',(A[0]+B[0])/2,.035,(A[1]+B[1])/2,.24,.02,1.12,'#6fae30',{ry,k:.35});for(let j=0;j<2;j++){const f=(k*.9+j/2+i*.37)%1,s=.07*Math.sin(f*9+i);put('glow','orb',A[0]+(B[0]-A[0])*f+Math.cos(ry)*s,.06,A[1]+(B[1]-A[1])*f-Math.sin(ry)*s,.07,.025,.2,'#c8ff60',{ry,k:1.1})}if((i-i0)%2===0)pooled(A[0],A[1],.6,'#7fd020',.35)}ribbon([b.x,.2,b.y],[b.gate.x,.05,b.gate.y],.1,.6,.03,Math.floor(k*8),'#9fe83a')}
  }
  for(const a of g.allies||[])if(a.elder){put('glow','hair',a.x,.07,a.y,.9,.9,4,a.champ?'#ffe08a':'#7ff0d8',{rx:PI/2,rz:k,k:1.6});put('metal','cone',a.x,1.28,a.y,.4,.14,.4,'#cf9f45');pooled(a.x,a.y,.7,'#3fd0b0',.5)}
  for(const e of g.enemies){if(!(e.hp>0))continue
   const h64=e.kind==='boss'?2:e.kind==='air'?1.65:1.15
   if(e.seal){const m=e.seal.els.length;for(let i=0;i<3;i++){const a=k*1.4+i*2.094,x=e.x+Math.cos(a)*.34,z=e.y+Math.sin(a)*.34;put('hide','box',x,h64*.62,z,.11,.2,.012,'#f8ecc0',{ry:-a+PI/2});put('glow','box',x,h64*.62,z,.05,.11,.018,i<m?'#ffe060':'#ff4a5a',{ry:-a+PI/2,k:i<m?3.4:1.2})}put('glow','hair',e.x,.07,e.y,.8,.8,3,'#ff6a8a',{rx:PI/2,rz:k,k:.8+.5*m})}
   if(e.bubble>0){const w=(e.kind==='air'?1:1.05)+.04*Math.sin(k*6+e.id),y=e.kind==='air'?1.2:.52;for(let i=0;i<3;i++)put('glow','hair',e.x,y,e.y,w,w,i?2:4,i?'#7fc8f0':'#d8f8ff',{ord:'YXZ',ry:i*1.2+k*.6,rx:i?.5:-.6,k:i?1:1.6});pooled(e.x,e.y,.8,'#5fc0f0',.5);put('glow','orb',e.x+.24,y+.3,e.y+.24,.15,.1,.08,'#ffffff',{k:2.4})}
   if(e.plates>0)for(let i=0;i<e.plates;i++){const a=i*1.257+e.id;put('glow','box',e.x+Math.cos(a)*.23,h64*.42+.12*(i%2),e.y+Math.sin(a)*.23,.1,.13,.03,'#a888ff',{ry:PI/2-a,k:1.6+.4*Math.sin(k*5+i)})}
   if(e.shade>0){const b=1+.1*Math.sin(k*5);G.shade(e.sx,e.sy,.55,.8);put('glow','orb',e.sx,.5,e.sy,.2*b,.55*b,.2*b,'#7a50e0',{k:.9});put('glow','orb',e.sx,.9,e.sy,.17,.19,.17,'#c0a0ff',{k:1.4});put('glow','hair',e.sx,.06,e.sy,.9,.9,3,'#a880ff',{rx:PI/2,rz:k*2,k:1.4});ribbon([e.sx,.5,e.sy],[e.x,.5,e.y],.035,.5,.06,Math.floor(k*8),'#8a60ff');pooled(e.sx,e.sy,.8,'#6a30d0',.6)}
   if(e.torch>0){const n=Math.min(30,e.fuel||1)/30,h=(e.kind==='boss'?1.8:e.kind==='air'?1.5:1),w=.2+.35*n;put('glow','orb',e.x,h+.1+.3*n,e.y,w,w*1.7,w,'#ffb030',{k:1.6+1.4*n});pooled(e.x,e.y,.6+.6*n,'#ff9a20',.5+.5*n);if(!G.quiet&&Math.random()<dt*(10+26*n))spark(e.x+R(.2),h,e.y+R(.2),R(.2),R(1.7,.7),R(.2),R(.6,.35),.3+.25*n,.06,'#ffb040',2,1,.8,.4)}
  }
 }
 const at8=from=>game.towers.find(t=>t.x+17*t.y===from)
 // What the triples keep in the world: weather, snow, souls, tar, ice, a growing star.
 function triples68(g,dt){
  const k=G.clock,quiet=G.quiet,most=quiet?.35:1
  for(const t of g.towers){
   if(t.bolts)for(let i=0;i<t.bolts.n;i++){const a=k*.8+i*TAU8/t.bolts.n,x=t.x+Math.cos(a)*.56,z=t.y+Math.sin(a)*.56,y=muzzle(t)+.05*Math.sin(k*3+i*2);put('metal','box',x,y,z,.07,.34,.07,'#5a4a42',{ry:-a,rz:.3});put('glow','box',x,y+.18,z,.2,.11,.11,'#ffb060',{ry:-a,rz:.3,k:1.8});if(Math.sin(k*13+i*4)>.6)ribbon([x,y+.2,z],[t.x,y-.1,t.y],.025,1,.12,Math.floor(k*14)+i,'#c8b0ff')}
   if(t.boost?.uplift){const y=.32;G.shade(t.x,t.y,.62,.75);put('stone','cone',t.x,y,t.y,.82,.42,.82,'#6b6256',{rx:PI});for(let i=0;i<4;i++){const a=i*1.57+k*.5;G.model('rock'+i%3,t.x+Math.cos(a)*.52,.2+.07*Math.sin(k*1.8+i*2),t.y+Math.sin(a)*.52,.14,{ry:a,ink:'#8a7f70'})}put('glow','hair',t.x,.1,t.y,1.1,1.1,3,'#ffe9a0',{rx:PI/2,k:1+.3*Math.sin(k*2)});pooled(t.x,t.y,.8,'#ffe0a0',.35);if(!quiet&&Math.random()<dt*5)spark(t.x+R(.4),.05,t.y+R(.4),0,R(.8,.4),0,.8,.1,.02,'#fff0c0',2.6)}
   if(!g.active||t.blocked>0)continue
   if(t.weather){const w=g.skyNow(t),C=['#ff7a30','#9fdcff','#a8fff0'][w];pooled(8,5,11,C,.35);for(const c of g.pathSet){const [x,z]=c.split(',').map(Number),v=.75+.25*Math.sin(k*(w?1.5:4)+x*1.7+z*2.3);pooled(x,z,.85,C,(w===2?.45:.95)*v);if(w===1)put('ice','box',x,-.02,z,1,.09,1,'#6fb4d0',{k:.3})}if(w===2)for(let i=0;i<7;i++){const f=(k*.55+i*.37)%1,x=-2+20*f,z=.6+i*1.6+.3*Math.sin(k+i),a=Math.sin(f*PI);ribbon([x,.8+.25*(i%3),z],[x+2.6,.9+.25*(i%3),z+.25*Math.sin(k*3+i)],.05*a+.01,.9*a,0,0,'#c8fff4')}if(!quiet||Math.random()<.4)for(let i=0;i<5;i++)if(Math.random()<dt*24){const x=R(17,-1),z=R(11,0);if(!w)spark(x,.05,z,R(.2),R(1.6,.6),R(.2),R(1.1,.6),.42,.08,i%2?'#ff8a30':'#ffcf80',2.2,i%2,.8,.4);else if(w===1)spark(x,3.4,z,R(.4,-.2),-1.6,R(.3),2.1,.22,.16,'#e8faff',2.6,3,.05);else spark(x-1,R(2,.4),z,R(6,4),R(.2),R(.4),.7,.12,.03,'#d0fff6',1.8,0,.3)}}
   if(t.snow){const d=g.deep(t),h=.02+.16*d;for(const c of g.pathSet){const [x,z]=c.split(',').map(Number),s=x*3.7+z*5.3;put('stone','box',x,h*.35,z,1.02,h*.7+.02,1.02,'#9fb094',{lay:7});for(let i=0;i<4;i++){const u=s+i*1.57,q=.3+.12*Math.sin(s*3+i);put('stone','orb',x+Math.cos(u)*q,h*.55,z+Math.sin(u)*q,.42+.1*Math.sin(s+i),h*(.9+.5*Math.sin(s*2+i*2)),.34,i%2?'#b4c4a6':'#a6b89a',{ry:u,lay:7})}if(!quiet&&Math.random()<dt*(.12+.4*d))spark(x+R(.5),.2,z+R(.5),R(.1),R(.4,.1),R(.1),1.3,.3,.7,'#7fae3a',.5,2,1)}if(Math.random()<dt*70*most)spark(R(17,-1),3.6,R(11,-1),R(.3),-1.3,R(.3),2.7,.13,.1,'#e4f8c8',1.8,3,.05)}
   if(t.doom&&!t.risen){const v=Math.min(t.doom[2]+20*(t.level-1),t.doom[0]+(t.loaded||0)*t.doom[1]),r=.25+.022*v,y=2.5+.1*Math.sin(k);G.model('rock1',t.x,y,t.y,r*1.3,{ry:k*.6,rx:k*.3,ink:'#4a2c24'});put('glow','orb',t.x,y,t.y,r*1.16,r*1.16,r*1.16,'#ff6a1a',{k:.8+.2*Math.sin(k*5)});put('glow','hair',t.x,y,t.y,r*1.9,r*1.9,3,'#ffb050',{rx:PI/2+.2*Math.sin(k*.7),k:1.4});G.shade(t.x,t.y,r,.3);if(!quiet&&Math.random()<dt*(8+v*.4))spark(t.x+R(r*.5),y+R(r*.4),t.y+R(r*.5),R(.2),R(.9,.4),R(.2),.6,.3*r+.1,.05,'#ff8a30',1.8,1,1)}
   if(t.souls8){const w=g.wisps||[];for(const [i,q] of w.entries()){const y=.55+.09*Math.sin(k*2.4+i*2);put('glow','orb',q.x,y,q.y,.15,.2,.15,'#c89aff',{k:2.2});put('glow','spike',q.x,y+.17,q.y,.11,.24,.11,'#8a40ff',{k:1.4});pooled(q.x,q.y,.5,'#8a30ff',.5)}for(const [i,[a,b]] of g.wires(t).entries()){ribbon([a.x,.55,a.y],[b.x,.55,b.y],.055,1.1,.22,Math.floor(k*12)+i*7,'#b48cff');if(!quiet)ribbon([a.x,.55,a.y],[b.x,.55,b.y],.03,1.2,.4,Math.floor(k*15)+i*11,'#9dff70')}}
  }
  if(g.active)for(const e of g.enemies){if(!(e.hp>0))continue
   const h=e.kind==='boss'?1.9:e.kind==='air'?1.6:1.05
   if(e.kept){const j=e.champion?1.25:1;put('ice','crystal',e.x,-.05,e.y,.98*j,1.75*j,.98*j,'#8fd8f0',{ry:e.id,k:.5});for(let i=0;i<5;i++){const a=i*1.257+e.id;put('ice','crystal',e.x+Math.cos(a)*.4,0,e.y+Math.sin(a)*.4,.24,.55+.2*(i%2),.24,'#c8f0ff',{rz:-.35*Math.cos(a),rx:.35*Math.sin(a),k:.5})}put('glow','hair',e.x,.07,e.y,1.15*j,1.15*j,3,'#9fe8d8',{rx:PI/2,k:1.2});pooled(e.x,e.y,.9,'#4fc0c0',.5)}
   if(e.tarred&&!(e.flaming>0)){put('stone','orb',e.x,.03,e.y,.72,.07,.72,'#140e0c');for(let i=0;i<3;i++){const a=i*2.1+e.id;put('stone','orb',e.x+Math.cos(a)*.17,h*(.35+.2*i),e.y+Math.sin(a)*.17,.17,.22,.17,'#17100e')}}
   if(e.flaming>0){pooled(e.x,e.y,.95,'#ff5a14',.9);put('glow','orb',e.x,h*.6,e.y,.34,h*.7,.34,'#ff7a20',{k:.7});if(Math.random()<dt*46*most)spark(e.x+R(.22),R(h,.1),e.y+R(.22),R(.2),R(1.7,.7),R(.2),R(.55,.3),.46,.1,'#ff8a2c',1.7,1,.8,.4)}
  }
 }
 const TAU8=Math.PI*2
 const DRIP=t=>spark(t.x+R(.25),muzzle(t)*.9,t.y+R(.25),0,-.1,0,.6,.1,.05,'#b8ff40',2.2,0,.1,-3)
 // What stands over the map as long as an ultimate rules it.
 function reign(t,g,dt){
  const k=G.clock,quiet=G.quiet
  if(t.focus){const e=g.enemies.find(a=>a.id===t.lock&&a.hp>0&&!a.escaped);if(e){const w=.07+.035*Math.min(6,(t.loaded||0)*t.focus[0]),A=[t.x,muzzle(t),t.y],B=[e.x,.5,e.y];ribbon(A,B,w*1.9,.8,0,0,'#c060ff');ribbon(A,B,w*.7,1.6,0,0,'#ffe0ff');for(let i=0;i<2;i++)ribbon(A,B,.035,1,.22+w,Math.floor(k*16)+i*7,'#d060ff');pooled(e.x,e.y,.9+3*w,'#d060ff',.9);if(!quiet)for(let i=0;i<2;i++)spark(e.x+R(.15),.55,e.y+R(.15),R(2.4),R(2.4,.4),R(2.4),.35,.12,.02,'#f0a8ff',4.5,0,2)}}
  if(t.sun){const h=Math.min(4,1+(t.hot||0)/12)/4,r=.9+.9*h,x=9.4,y=1.2,z=-1,c=h>.75?'#fff0c0':h>.5?'#ffc860':'#ff8a30';put('glow','orb',x,y,z,r,r,r,c,{k:1.6+1.6*h});for(let i=0;i<3;i++)put('glow','hair',x,y,z,r*(1.25+.2*i),r*(1.25+.2*i),3,'#ffb050',{rx:.3*i+k*.2,ry:k*(.3+.1*i),k:1.6-.4*i});for(let i=0;i<12;i++){const a=i*.5236+k*.15,v=r*(.62+.12*Math.sin(k*3+i*2));put('glow','spike',x+Math.cos(a)*v,y+Math.sin(a)*v,z,.12*r,.5*r,.06,'#ff9a30',{rz:a-PI/2,k:1.8})}
   if(!quiet)for(const e of g.enemies)if(Math.random()<dt*(1.5+5*h))spark(e.x+R(.2),R(.8,.2),e.y+R(.2),R(.1),R(1,.5),R(.1),.6,.24,.06,'#ff8a30',1.5,1,.7,.4)}
  if(t.moon){const x=9.4,y=1.2,z=-1;put('glow','orb',x,y,z,1.5,1.5,1.5,'#cfc4ff',{k:.8});for(const [a,b,c] of [[.35,.3,.42],[-.4,-.1,.34],[.1,-.45,.28]])put('glow','orb',x+a,y+b,z+.72,c,c,.16,'#9a8cd0',{k:.8});for(let i=0;i<3;i++)put('glow','hair',x,y,z,2.1+.4*i,2.1+.4*i,2,'#8a5cff',{k:1.2-.3*i});if(!quiet&&Math.random()<dt*10)spark(R(13,-1),.2,R(9,-1),R(.3),R(.3,.05),R(.3),2.4,.8,1.5,'#1c1230',.8,2,1)}
  if(t.glaciate){const n=t.frozen||0,done=new Set();for(const r of g.routes)for(let i=Math.max(0,Math.ceil(r.length-1-n));i<r.length;i++){const [x,z]=r[i],q=x+','+z;if(done.has(q))continue;done.add(q);const a=Math.min(1,n-(r.length-1-i)),s=x*3.7+z*5.1;put('ice','box',x,-.02,z,1,.1*a,1,'#4f97bd');for(let j=0;j<3;j++){const t=s+j*2.1,v=.42;put('ice','crystal',x+Math.cos(t)*v,0,z+Math.sin(t)*v,.13,(.2+.16*((j+x)%2))*a,.13,'#8fcbe6',{rz:-.35*Math.cos(t),rx:.35*Math.sin(t),k:.5})}if(!quiet&&Math.random()<dt*.5)spark(x+R(.4),.1,z+R(.4),R(.1),R(.3,.1),R(.1),1.5,.4,.8,'#bfe4f4',.35,2,1)}}
  if(t.circle){const at=c=>g.dragonAt(c),c=g.clock,pt=i=>{const p=at(c-(i+1.6)*.085);return [p.x,2.9+.3*Math.sin(k*1.6-i*.3),p.y]},a=at(c),b=at(c+.05);wyrm(pt,Math.atan2(b.x-a.x,b.y-a.y),2.3,34,dt,.25,JADE,false);for(let i=0;i<34;i+=3){const [x,,z]=pt(i);G.shade(x,z,.75,.28)}}
 }
 // Thorns stay on the road between waves.
 function thorn(t,g){for(const [x,z] of g.thorns(t)){const s=x*2.3+z*4.1;for(let i=0;i<5;i++){const a=s+i*1.257,v=.12+.3*((i*7+x)%3)/2;put('hide','claw',x+Math.cos(a)*v,-.02,z+Math.sin(a)*v,.55,.3+.12*(i%3),.42,i%2?'#4c5a22':'#5f3f5a',{ord:'YXZ',ry:-a+1.2})}put('glow','orb',x+.2*Math.cos(s),.16,z+.2*Math.sin(s),.13,.13,.13,'#b8ff40',{k:1.4+.5*Math.sin(G.clock*3+s)});pooled(x,z,.8,'#7fc020',.35)}}
 function run(g,dt){
  if(game!==g){game=g;seen=new WeakSet();known=new Map();flying=[];props=[];waves=[];pools=[];beams=[];falls=new Map();cast=!!g.casted}
  for(const s of g.shots)if(!seen.has(s)){seen.add(s);launch(s,g)}
  for(const c of g.casts||[])if(!seen.has(c)){ // aimed strikes
   seen.add(c);if(c.fx6!==undefined){if(Object.hasOwn(FX6,c.fx6))FX6[c.fx6](c);continue}
   const ink=INK[c.el][2]
   if(c.boom){HIT.Fire(c.x,c.y,1.5);if(c.el==='Steel')HIT.Stone(c.x,c.y,.7);continue}
   if(c.rain){const el2=c.also||c.el;for(let i=0;i<n(4,2);i++){const a=R(PI),q=c.r*Math.sqrt(Math.random())*.9,x=c.x+Math.cos(a)*q,z=c.y+Math.sin(a)*q,el=c.el==='Arcane'||el2==='Frost'?'Frost':'Fire';beams.push({a:[x-.8,4.6,z-.3],b:[x,.1,z],w:.07,c:INK[el][2],life:R(.3,.16),born:G.clock,p:1.2});HIT[el](x,z,.42,INK[el][2])}continue}
   if(c.burst){HIT[c.el](c.x,c.y,c.r*1.25,ink);if(c.el==='Frost'){burst(c.x,.5,c.y,n(16,6),3.4,3,.7,.3,.12,'#c8f0ff',1.8,3,1.4,-6)}continue}
   if(c.bolt){beams.push({a:[c.x+R(.2),2.05,c.y+R(.2)],b:[c.x,.2,c.y],w:.1,c:'#a77cff',life:.22,born:G.clock,p:1.7,jag:1,seed:Math.random()*99});HIT.Storm(c.x,c.y,.6);continue}
   if(c.halt){for(let i=0;i<4;i++)wave(c.x,c.y,3+3*i,.6+.25*i,c.gold?'#ffd870':i%2?'#c8a0ff':'#9fe4ff',1.5);flash(8,3,5,c.gold?'#ffd870':'#a9c8ff',44,.6);continue}
   if(c.toll){for(let i=0;i<3;i++)wave(c.x,c.y,3+3*i,.7+.25*i,i%2?'#ffe07a':'#a040ff',1.6);flash(c.x,1.4,c.y,'#c080ff',30,.6);for(const e of g.enemies.slice(0,30))burst(e.x,.8,e.y,n(4,1),.6,1.2,.6,.14,.02,'#c878ff',3.2);continue}
   if(c.sunrise){for(let i=0;i<5;i++)wave(c.x,c.y,4+3.4*i,.7+.22*i,i%2?'#ffd890':'#ffb040',.8);flash(c.x,2.4,c.y,'#ffd890',30,1.1);for(let i=0;i<9;i++){const a=i*.7;beams.push({a:[c.x+Math.cos(a)*.4,.3,c.y+Math.sin(a)*.4],b:[c.x+Math.cos(a)*11,3.2,c.y+Math.sin(a)*11],w:.22,c:'#ffc860',life:1,born:G.clock,p:.8})}for(const e of g.enemies.slice(0,30))HIT.Light(e.x,e.y,.8);continue}
   if(c.judge){for(const e of g.enemies.slice(0,40)){beams.push({a:[e.x+R(.6),6,e.y+R(.6)],b:[e.x,.1,e.y],w:.13,c:'#b48cff',life:R(.5,.3),born:G.clock,p:1.7,jag:1,seed:Math.random()*99});HIT.Storm(e.x,e.y,1)}flash(8,4,5,'#c8b0ff',90,.6);wave(8,5,12,.7,'#a077ff',1.8);continue}
   if(c.maw2){HIT.Water(c.x,c.y,2);continue}
   if(c.breath){const n2=n(26,9),dx=c.x-c.tx,dz=c.y-c.ty;for(let i=0;i<n2;i++){const f=Math.random()*.5;spark(c.tx+dx*f+R(.2),2.9-2.6*f+R(.2),c.ty+dz*f+R(.2),dx*1.9,-4,dz*1.9,R(.55,.35),.3,.8,i%3?'#7dffb0':'#e8ffc0',1.5,0,1.4)}beams.push({a:[c.tx,2.9,c.ty],b:[c.x,.2,c.y],w:.3,c:'#4fe08a',life:.35,born:G.clock,p:.9});HIT.Fire(c.x,c.y,1.1);HIT.Jade(c.x,c.y,1.5);continue}
   if(c.jet){HIT.Water(c.x,c.y,1.5*Math.max(1,c.r));for(let i=0;i<3;i++)beams.push({a:[c.x+R(.1),2.4-.4*i,c.y+R(.1)],b:[c.x,.05,c.y],w:.34-.08*i,c:i?'#e8fcff':'#5fc8f0',life:.55-.08*i,born:G.clock,p:.9});burst(c.x,.4,c.y,n(26,9),1.1,6.4,1,.2,.1,'#d0f6ff',1.6,0,.5,-9);burst(c.x,1.6,c.y,n(9,3),1.2,1.4,1,.5,1.1,'#c8e8f2',.5,2,1.2,-2);continue}
   if(c.flood&&c.mild){wave(8,5,12,1.1,'#4fa8d0',.5);continue}
  if(c.flood){wave(8,5,12,1.1,'#7fe0ff',2);flash(8,2,5,'#5fc8ff',40,.7);continue}
   if(c.weigh){wave(c.x,c.y,.9,.5,'#ffe08a',1.8);HIT.Jade(c.x,c.y,1);beams.push({a:[c.x,3.4,c.y],b:[c.x,.1,c.y],w:.16,c:'#6dffa8',life:.4,born:G.clock,p:1.2});continue}
   if(c.fist){HIT.Jade(c.x,c.y,2);HIT.Stone(c.x,c.y,.9);for(let i=0;i<3;i++)beams.push({a:[c.tx,1,c.ty],b:[c.x,.5,c.y],w:.2-.05*i,c:i?'#f4ffe0':'#4fe08a',life:.42-.08*i,born:G.clock,p:1.6});continue}
   if(c.gild){HIT.Light(c.x,c.y,1.2);burst(c.x,.6,c.y,n(26,9),1.6,3.4,1,.14,.08,'#ffd25a',3,3,.8,-7);beams.push({a:[c.tx,1.2,c.ty],b:[c.x,.5,c.y],w:.12,c:'#ffd25a',life:.4,born:G.clock,p:1.3});continue}
   if(c.coin){burst(c.x,.9,c.y,n(4,2),.5,2,.6,.12,.08,'#ffd25a',3,3,.6,-5);continue}
   if(c.steam){HIT.Fire(c.x,c.y,.55);wave(c.x,c.y,c.r,.45,'#e8f6ff',1.4);burst(c.x,.4,c.y,n(12,4),1.9,1.6,.9,.45,1.1,'#dfeaf0',.7,2,1.6,.4);continue}
   if(c.leap){beams.push({a:[c.tx,.55,c.ty],b:[c.x,.5,c.y],w:.09,c:c.el==='Arcane'?'#d070ff':'#9dff2c',life:.34,born:G.clock,p:1.2,jag:.45,seed:Math.random()*99});HIT[c.el](c.x,c.y,.55,ink);continue}
   if(c.maw){ // a tongue of fire takes the victim back into the mouth
    HIT.Fire(c.x,c.y,1.1);flash(c.tx,.8,c.ty,'#ff5a14',26,.5);wave(c.tx,c.ty,1.3,.5,'#ff5a14',2.2)
    for(let i=0;i<3;i++)beams.push({a:[c.x,.45,c.y],b:[c.tx,.6,c.ty],w:.17-.04*i,c:i?'#ffb050':'#ff3c0a',life:.5-.1*i,born:G.clock,p:1.6,jag:.5,seed:Math.random()*99})
    for(let i=0;i<n(26,8);i++){const f=Math.random()*.5;spark(c.x+(c.tx-c.x)*f+R(.2),.5+R(.25),c.y+(c.ty-c.y)*f+R(.2),(c.tx-c.x)*1.7,R(.3),(c.ty-c.y)*1.7,R(.7,.4),.34,.06,'#ff7a22',2,1,.6)}
    continue}
   if(c.free)for(let i=0;i<3;i++)beams.push({a:[c.x+R(.5),5.5,c.y+R(.5)],b:[c.x+R(.5),.05,c.y+R(.5)],w:.12,c:'#ffd870',life:.5,born:G.clock,p:1.1})
   if(c.soft&&c.el==='Frost'&&c.r>2.2){flash(c.x,1,c.y,'#7fd4ff',26,.5);for(let i=0;i<n(9,4);i++){const a=R(PI),q=c.r*Math.sqrt(Math.random());HIT.Frost(c.x+Math.cos(a)*q,c.y+Math.sin(a)*q,.55)}}
   if(c.soft){const t=g.towers.find(t=>t.x===c.x&&t.y===c.y);if(t&&Object.hasOwn(CIRCLE,t.name)&&c.r>1){CIRCLE[t.name](c.x,c.y,c.r);continue}}
   if(c.soft){wave(c.x,c.y,c.r,.42,ink,1.1);stain(c.x,c.y,c.r*.9,.4,ink,.22);continue}
   wave(c.x,c.y,c.r*1.15,.7,ink,2.2);stain(c.x,c.y,c.r,1.4,ink,.6)
   if(c.el==='Fire')continue
   HIT[c.el](c.x,c.y,1.3,ink)
   const m=c.el==='Light'?3:n(6,3);for(let i=0;i<m;i++){const a=i/m*PI*2+R(.3),q=c.r*R(.85,.35),x=c.x+Math.cos(a)*q,z=c.y+Math.sin(a)*q
    if(c.el==='Storm')beams.push({a:[x,5.5,z],b:[x,.05,z],w:.09,c:'#a77cff',life:R(.45,.2),born:G.clock,p:1.4,jag:.6,seed:Math.random()*99})
    else if(c.el==='Steel')beams.push({a:[x-.7,4.5,z-.4],b:[x,.1,z],w:.045,c:'#ffe0a8',life:R(.4,.18),born:G.clock,p:1.3})
    else HIT[c.el](x,z,.5,ink)}
  }
  flying=flying.filter(carry);props=props.filter(w=>stand(w,dt));bonds(g);cursed(g,dt);scarred(g,dt);legendary(g,dt);roaming(g,dt);titled(g);forked(g,dt);echoed(g);rays(g,dt);for(const b of g.rocks||[])barrier(b,g)
  if(g.casted&&!cast){ // Governor spell: the element strikes everywhere
   const roam=g.gov[1]==='Wander',u=roam?g.unlocked:[g.gov[1]],c=roam?{dark:'#a060ff',bright:'#ffdc7a',colorful:'#7fe0c0'}[g.hue]||'#d9c39a':INK[g.gov[1]][2];if(u.length&&g.hue!=='bright')g.enemies.slice(0,24).forEach((e,i)=>{const el=u[i%u.length];HIT[el](e.x,e.y,1.5,INK[el][2])});if(g.hue==='bright')for(const t of g.towers)FX6.spark18({x:t.x,y:t.y});wave(8,5,12,1,c,1.6);flash(8,3,5,c,60,.7)
  }
  cast=!!g.casted
  beams=beams.filter(b=>{const p=(G.clock-b.born)/b.life;if(p>=1)return false
   const w=(1-p)**.7*b.p,L=Math.hypot(b.b[0]-b.a[0],b.b[2]-b.a[2]),sd=(b.seed||0)+Math.floor(p*4)*7.7,q=ribbon(b.a,b.b,b.w*(b.jag?1:1-p*.6),w,b.jag?(.13+.07*L)*b.jag:0,sd,b.c)
   if(b.jag===1)for(let k=0;k<2;k++){const m=q[Math.floor(q.length*(.35+.3*k))];if(m)ribbon([m[0]+8,m[1],m[2]+5],[m[0]+8+R(.65),m[1]-.3,m[2]+5+R(.65)],.04,w*.6,.14,sd+k*3,b.c)}
   return true})
  waves=waves.filter(w=>{const p=(G.clock-w.born)/w.life;if(p>=1)return false;const r=w.r*(.25+.75*(1-(1-p)**2.4))*2;put('wave','quad',w.x,.05,w.z,r,r,1,w.c,{rx:-PI/2,k:w.k*(1-p)});return true})
  pools=pools.filter(w=>{const p=(G.clock-w.born)/w.life;if(p>=1)return false;pooled(w.x,w.z,w.r,w.c,w.k*(1-p)**1.6,.035);return true})
  embers(g,dt);currents(g,dt)
  for(const f of g.fires){
   if(f.puddle){const a=Math.min(1,f.time);put('ice','orb',f.x,-.01,f.y,1.02*a,.06,1.02*a,'#2f86ac');const q=(G.clock*.7+f.x)%1;put('wave','quad',f.x,.06,f.y,.3+.7*q,.3+.7*q,1,'#c8f4ff',{rx:-PI/2,k:.8*(1-q)*a});continue}
   if(f.frost){const s=f.x*7+f.y*3,a=Math.min(1,f.time);put('ice','orb',f.x,-.01,f.y,1.05*a,.05,1.05*a,'#9fdcf8');for(let i=0;i<3;i++)put('ice','crystal',f.x+.3*Math.cos(s+i*2.1),0,f.y+.3*Math.sin(s+i*2.1),.1,.2*a,.1,'#d0f2ff',{rz:.3*(i-1)});continue}
   if(f.acid){const a=Math.min(1,f.time),s=f.x*5+f.y*9;put('ice','orb',f.x,-.01,f.y,1.02*a,.07,1.02*a,'#6fae1c');pooled(f.x,f.y,.9,'#9dff2c',.6*a,.03);if(Math.random()<dt*(G.quiet?2:8))spark(f.x+R(.35),.06,f.y+R(.35),0,R(.6,.2),0,.6,.12,.03,'#c4ff4a',2,0,1);continue}
   if(f.scree){const a=Math.min(1,f.time),s=f.x*5+f.y*3;for(let i=0;i<7;i++){const t=s+i*2.4,q=.12+.05*i;put('stone',i%2?'rock':'rock2',f.x+Math.cos(t)*q,.02,f.y+Math.sin(t)*q,(.2-.015*i)*a,.16*a,.2*a,i%3?'#8a7660':'#6b5c4a',{ry:t})}continue}
   if(f.rock){for(let i=0;i<6;i++){const a=i*1.05,q=.18+.55*(i%2);put('stone',i%2?'rock':'rock2',f.x+Math.cos(a)*q,.2,f.y+Math.sin(a)*q,.5,.62,.5,i%3?'#8a7660':'#6b5c4a',{ry:i*1.7})}continue}
   if(f.tar){const a=Math.min(1,f.time),s=f.x*5+f.y*3;pooled(f.x,f.y,1.1,'#ff4a10',.32*a,.03);put('stone','orb',f.x,.02,f.y,1.02,.07,1.02,'#120c0b');for(let i=0;i<3;i++){const t=s+i*2.1;put('glow','orb',f.x+.26*Math.cos(t),.045,f.y+.26*Math.sin(t),.34,.05,.16,'#ff6a1c',{ry:t,k:(1+.5*Math.sin(G.clock*4+t))*a})}for(let i=0;i<2;i++)if(Math.random()<dt*(G.quiet?5:22))spark(f.x+R(.45),.1,f.y+R(.45),R(.06),R(1.2,.5),R(.06),R(.7,.36),i?.4:.5,i?.08:.9,i?'#ff8a2c':'#1c1512',i?1.6:.8,i?1:2,.7,.4);continue}
   if(f.lava){ // molten rock with a crust that closes as it cools
    const hot=Math.min(1,f.time/1.2),s=f.x*7.3+f.y*3.1
    put('stone','orb',f.x,.0,f.y,1.02,.1,1.02,'#2a1512');put('glow','orb',f.x,.02,f.y,.94,.1,.94,'#ff4a0c',{k:(.9+.25*Math.sin(G.clock*3+s))*hot+.15});put('glow','orb',f.x+.08*Math.sin(s),.04,f.y,.52,.1,.5,'#ffb03a',{k:1.5*hot})
    for(let i=0;i<4;i++){const a=s+i*1.7;put('stone','rock',f.x+Math.cos(a)*(.18+.09*i),.05,f.y+Math.sin(a)*(.18+.09*i),.24-.02*i,.07,.2,'#2c1a17',{ry:a*2})}
    pooled(f.x,f.y,1,'#ff5512',.7*hot,.03);if(Math.random()<dt*(G.quiet?3:9))spark(f.x+R(.3),.12,f.y+R(.3),R(.1),R(.9,.4),R(.1),R(.6,.3),.32,.08,'#ff8a2c',1.4,1,.7,.4);continue
   }
   pooled(f.x,f.y,1.05,'#ff5512',.9+.14*Math.sin(G.clock*13+f.x),.03)
   if(Math.random()<dt*(G.quiet?6:26)){const a=R(PI),r=R(.52,0);spark(f.x+Math.cos(a)*r,.1,f.y+Math.sin(a)*r,R(.06),R(.95,.45),R(.06),R(.6,.32),.44,.1,'#ff8a2c',1.4,1,.7,.4)}
  }
  // Toadstools: small red caps that glow until somebody steps on them.
  for(const c of g.caps||[])for(let i=0;i<3;i++){const t=c.x*7+c.y*3+i*2.1,q=i?.17:0,k=i?.6:1,x=c.x+Math.cos(t)*q,z=c.y+Math.sin(t)*q;put('stone','orb',x,.09*k,z,.07*k,.2*k,.07*k,'#d8cfa8');put('ice','orb',x,.2*k,z,.27*k,.14*k,.27*k,'#8a1f4a');if(!i)pooled(x,z,.45,'#9dff2c',.55+.15*Math.sin(G.clock*3+t),.03)}
  for(const q of g.effects||[])travel(q,dt)
  pairs62(g,dt);triples68(g,dt)
  if(g.active)for(const t of g.towers)if(t.ultimate&&!(t.blocked>0))reign(t,g,dt)
  for(const t of g.towers)if(t.vines)thorn(t,g)
  // High tide and flooded road: a sheet of water over every tile it covers.
  if(!g.active)g.tide=Math.min(0,g.tide||0)
  const weirs=g.towers.filter(t=>t.mode==='flood'),sheet=(x,z,a)=>{const s=x*3.1+z*5.7;put('ice','box',x,-.02+.012*Math.sin(G.clock*1.6+s),z,1,.12*Math.min(1,a),1,'#2a7fa6');const f=(G.clock*.5+s)%1,q=.25+.6*f;put('wave','quad',x+.2*Math.sin(s),.075,z+.2*Math.cos(s*1.3),q,q,1,'#c8f4ff',{rx:-PI/2,k:.7*(1-f)})}
  if(weirs.length||g.tide>0)for(const c of g.pathSet){const [x,z]=c.split(',').map(Number);if(g.tide>0||weirs.some(t=>Math.hypot(t.x-x,t.y-z)<=t.range*(1+(t.boost?.range||0))))sheet(x,z,g.tide>0?Math.min(1.6,1+g.tide):1)}
  for(const m of g.mines||[]){if(m.great9){const s=.52+.07*Math.min(6,1+(g.elapsed-m.great9)*.5);put('metal','tube',m.x,.12,m.y,s,.2,s,'#3a3230');put('metal','ring',m.x,.2,m.y,s,s,.8,'#a87a4a',{rx:PI/2});put('glow','orb',m.x,.26,m.y,.3*s,.22*s,.3*s,'#ff6a2a',{k:2+Math.sin(G.clock*7)});pooled(m.x,m.y,s*1.3,'#ff6a1a',.5);continue}put('metal','tube',m.x,.07,m.y,.4,.09,.4,'#3a3230');put('metal','ring',m.x,.11,m.y,.4,.4,.6,'#8d6a4a',{rx:PI/2});put('glow','orb',m.x,.15,m.y,.12,.09,.12,'#ff6a2a',{k:2+Math.sin(G.clock*5+m.x)})}
  const falling=new Map()
  for(const b of g.bombs)if(b.star){falling.set(b,1);const h=Math.max(0,b.time)*13+.2;beams.push({a:[b.x-h*.35-1.4,h+3.4,b.y-1],b:[b.x-h*.35,h,b.y],w:.09,c:'#ffe9a0',life:.12,born:G.clock,p:1.2});put('glow','shard',b.x-h*.35,h,b.y,.34,.6,.34,'#fff4c8',{ry:G.clock*6,k:4});put('glow','hair',b.x,.07,b.y,b.radius*2,b.radius*2,3,'#c890ff',{rx:PI/2,k:1.8})}
  for(const b of g.bombs)if(b.strike&&!b.star){
   falling.set(b,1);const h=Math.max(0,b.time)*15+.3,x=b.x-h*.28
   put('glow','orb',x,h,b.y,.6,.6,.6,'#ffb04a',{k:4});put('stone','rock',x,h,b.y,.66,.66,.66,'#3a2420',{rx:G.clock*6});put('glow','hair',b.x,.07,b.y,b.radius*2,b.radius*2,3,'#ff8a3a',{rx:PI/2,k:2})
   for(let i=0;i<n(5,2);i++)spark(x+R(.2),h+R(.2),b.y+R(.2),R(.3)-.6,R(2.4,1),R(.3),R(.6,.3),.7,.1,'#ff7f22',1.6,1,1)
  }
  for(const b of falls.keys())if(!falling.has(b)){if(b.star){HIT.Light(b.x,b.y,1.6);HIT.Arcane(b.x,b.y,1.3,'#d8a0ff')}else if(b.big){HIT.Fire(b.x,b.y,2.2);HIT.Stone(b.x,b.y,1.6)}else if(b.from)HIT.Fire(b.x,b.y,1.25);else{HIT.Fire(b.x,b.y,2.3);wave(b.x,b.y,2.2,.6,'#ffb060',2.4)}}
  falls=falling
  for(const b of g.bombs){if(b.strike)continue;put('stone','orb',b.x,.3,b.y,.36,.36,.36,'#2c2226');put('glow','orb',b.x,.5,b.y,.12,.12,.12,'#ffb040',{k:4});put('glow','hair',b.x,.08,b.y,1+3*Math.max(0,b.time),1+3*Math.max(0,b.time),5,'#ff9a30',{rx:PI/2,k:2});if(!G.quiet)spark(b.x,.52,b.y,R(.8),R(1.6,.6),R(.8),.3,.08,.02,'#ffd070',5)}
  const now=new Map()
  for(const e of g.enemies){
   now.set(e.id,e)
   if(g.stasis>0&&e.kind!=='boss')put('glow','hair',e.x,.5,e.y,.9,.9,3,'#9fd8ff',{rx:PI/2+.2,ry:e.id,k:1.6})
   if(e.agents&&e.hp>0)agents(e)
   if(e.hp>0)pressed(e,g)
   if(e.cold>0&&!e.ice&&e.hp>0)rime(g,e)
   if(e.hp>0)marks(e,g,dt)
   if(e.mud>.15)pooled(e.x,e.y,.55,'#4f8fa0',.5)
   if(e.wet>0){put('glow','hair',e.x,.05,e.y,.62+.12*Math.sin(G.clock*5+e.id),.62+.12*Math.sin(G.clock*5+e.id),1.4,'#6fd8ff',{rx:PI/2,k:.9});if(!G.quiet&&Math.random()<dt*4)spark(e.x+R(.2),R(.8,.4),e.y+R(.2),0,-.6,0,.5,.09,.04,'#a8e8ff',1.6,0,.3,-3)}
   if(e.gilded>0&&!G.quiet&&Math.random()<dt*5)spark(e.x+R(.2),R(1,.4),e.y+R(.2),0,.4,0,.6,.1,.02,'#ffd25a',4)
   if(e.lantern){const h=1.45+.06*Math.sin(G.clock*3+e.id),b=.14+.02*e.lantern.n;put('glow','orb',e.x,h,e.y,b,b*1.25,b,'#ff8a3a',{k:2+.25*e.lantern.n});put('metal','cone',e.x,h+b*.8,e.y,b*1.1,b*.4,b*1.1,'#cf9f45')}
   if(e.crush>0&&e.hold){const dx=e.x-e.hold.x,dy=e.y-e.hold.y;for(let i=1;i<24;i++){const f=i/24,b=.15*(1-f*.6);put('hide','orb',e.hold.x+dx*f+.1*Math.sin(G.clock*6+i*.5)*(1-f),.45+.75*Math.sin(f*PI)*.9*(1-f*.3),e.hold.y+dy*f+.1*Math.cos(G.clock*6+i*.5)*(1-f),b*1.5,b*1.5,b*1.5,'#84476f')}for(let i=0;i<8;i++){const a=i*.9+G.clock*2;put('hide','orb',e.x+Math.cos(a)*.27,.3+.07*i,e.y+Math.sin(a)*.27,.14,.13,.14,'#8a4a72')}}
   if(G.quiet)continue
   if(e.mad>0&&Math.random()<dt*14)spark(e.x+R(.2),R(1.1,.7),e.y+R(.2),R(1),R(.9,.2),R(1),.35,.13,.02,Math.random()<.5?'#ff5ad0':'#b8ff50',4)
   if(e.slow>0&&Math.random()<dt*4)spark(e.x+R(.2),R(.7,.2),e.y+R(.2),0,R(0,-.25),0,.6,.12,.02,'#bfeaff',2.4)
   if(e.stun>0&&Math.random()<dt*5)spark(e.x+R(.2),R(.9,.4),e.y+R(.2),R(.5),R(.5),R(.5),.25,.1,.03,'#ffe9a0',5)
   if(e.poisonTime>0&&Math.random()<dt*3.5)spark(e.x+R(.18),R(.8,.3),e.y+R(.18),R(.1),R(.4,.1),R(.1),.8,.1,.04,'#a8ff3c',2.6)
  }
  for(const [id,e] of known)if(!now.has(id)&&!e.escaped&&e.hp<=0){
   const k=e.kind==='boss'?2.4:1,c=e.kind==='shadow'?'#a06bff':'#ff8a3d'
   burst(e.x,.4*k,e.y,n(12,5)*k,.7*k,1.5,.9,.11*k,.02,c,4.2,0,1.2,.4);if(!G.quiet)burst(e.x,.3,e.y,3*k,.3,.6,1,.4*k,.85*k,'#201a22',1,2,1,0)
   if(k>1){flash(e.x,1,e.y,'#ffb060',34,.7);wave(e.x,e.y,3,.8,'#ffb060',2.2)}
  }
  known=now
 }
 return {run}
}
