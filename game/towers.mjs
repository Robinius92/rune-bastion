// Models for every tower and support building. pulse() holds the moving parts.
import {R} from './gfx.mjs'
const PI=Math.PI,TAU=PI*2
const h2=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)}
const TRIM={power:'#ff8b38',mastery:'#6deaff',special:'#c98bff'}
// foundation, body, glow per element
export const INK={
 Steel:['#3b424c','#6f7a88','#ffcf8a'],Fire:['#3a3338','#5b3a34','#ff5a14'],Frost:['#3c4c5a','#6f8ba0','#7fd4ff'],Storm:['#332f48','#4d4570','#a276ff'],
 Venom:['#33382a','#4c5a34','#a6ff3c'],Arcane:['#3a2e44','#6a4c7c','#e08cff'],Stone:['#453c34','#8a775f','#ffb14a'],Light:['#5a5040','#cfc2a4','#ffe89a'],
 Wander:['#3a3444','#5a4e6c','#d9c39a'],
 Shadow:['#322840','#4a3860','#c46bff'],Wind:['#2f4644','#5f8f88','#9dfff0'],Water:['#2c4452','#5f7f8e','#5fd8ff'],Jade:['#33443a','#7f8f80','#6dffa8']}
export const size=t=>[.86,1,1.14,1.24][(t.level||1)-1]*(t.big?1.16:1)*(t.ultimate?1.3:1)
const HIGH={Steel:1.28,Fire:.98,Frost:1.4,Storm:1.62,Venom:1.02,Arcane:1.34,Stone:1.2,Light:1.66,Shadow:1.2,Wind:1.36,Water:1.2,Jade:1.2,Wander:1.4}
/* Towers with a body of their own. y muzzle height, out its reach forward, aim: the body turns to its target,
   kick: how hard a shot shakes it, glow: light on the ground, at: what burns, drips or drifts, [kind, x, y, z, spread, per second],
   dry: a machine without magic, no light gathers before the shot. */
export const OWN={
 // Triples (6.8)
 'Dawnfrost Bastion':{m:'DawnfrostBastion',y:1.1,kick:.3,glow:'#ffe0a0',dry:1,at:[['cold',0,.2,.3,.35,3],['gold',0,1.05,-.08,.15,3]]},
 'Glacier Breaker':{m:'GlacierBreaker',y:.75,out:.5,aim:1,kick:1.6,glow:'#9fdcff',at:[['cold',0,.2,.4,.3,5]]},
 'Citadel of Oaths':{m:'CitadelofOaths',y:1.45,kick:.4,glow:'#ffe08a',at:[['gold',0,1.2,0,.2,4]]},
 'Nerve Storm':{m:'NerveStorm',y:1,kick:.9,glow:'#b8ff50',at:[['zap',0,1,0,.28,9],['spore',0,.6,0,.4,3]],beat:['#d8ff90',.98,.02,.2]},
 'Star Caller':{m:'StarCaller',y:1.25,out:.3,aim:1,kick:.5,glow:'#c8a8ff',at:[['rune',0,1.2,0,.3,4],['gold',0,1.3,-.1,.2,3]]},
 'Chalice of Truth':{m:'ChaliceofTruth',y:1.05,kick:.4,glow:'#ffe08a',at:[['gold',0,1,0,.25,7],['bubble',0,1,0,.22,4]]},
 'Thunder Forge':{m:'ThunderForge',y:1.15,out:.15,kick:1.2,glow:'#ffb060',at:[['ember',-.05,.4,.05,.12,6],['zap',.22,.95,.24,.12,6],['smoke',-.26,1.35,-.26,.05,1.5]]},
 'Plasma Heart':{m:'PlasmaHeart',y:.9,kick:.7,glow:'#ff70e0',at:[['zap',0,.9,0,.3,8]],beat:['#ffb0f0',.86,.02,.34]},
 'Rail Oracle':{m:'RailOracle',y:1,out:.62,aim:1,kick:2,glow:'#7fc8ff',at:[['zap',0,1,.2,.15,6],['rune',0,1.36,-.26,.15,3]]},
 'Twilight Judge':{m:'TwilightJudge',y:1.35,kick:.4,glow:'#e0b0ff',at:[['gold',-.46,.75,.08,.1,4],['wisp',.46,.75,.08,.1,4]]},
 'Bell of Martyrs':{m:'BellofMartyrs',y:.7,kick:.6,glow:'#d8a0ff',at:[['wisp',0,.3,0,.3,5],['gold',0,.25,0,.45,4]]},
 'Soul Reactor':{m:'SoulReactor',y:1.35,kick:.7,glow:'#c070ff',at:[['wisp',0,.8,0,.2,7],['zap',0,1.35,0,.3,5]],beat:['#d8a0ff',.7,0,.26]},
 'Sky Temple':{m:'SkyTemple',y:1,kick:.5,glow:'#ffe8a0',at:[['cloud',0,.2,0,.4,4],['gold',0,.9,0,.25,4]]},
 'Archangel Battery':{m:'ArchangelBattery',y:.75,out:.4,aim:1,kick:.9,glow:'#ffe08a',at:[['gold',0,1.2,-.08,.35,5]]},
 'Ember Cyclone':{m:'EmberCyclone',y:1.2,kick:.5,glow:'#ff9a30',at:[['ember',0,.9,0,.4,10],['fire',0,.4,0,.1,5]]},
 'Steam Tempest':{m:'SteamTempest',y:1.1,kick:.5,glow:'#ffd0a0',at:[['cloud',0,.9,0,.4,5],['ember',0,1,.3,.1,3],['cold',.3,.9,-.1,.1,2]]},
 'Siege Works':{m:'SiegeWorks',y:.72,out:.36,kick:.7,glow:'#ff8a30',at:[['smoke',0,.8,.3,.3,1.4]]},
 'Quagmire':{m:'Quagmire',y:.5,kick:.5,glow:'#7fc020',at:[['bubble',0,.14,0,.36,6],['spore',0,.3,0,.3,1]]},
 'Caldera':{m:'Caldera',y:.75,kick:.6,glow:'#ff4a10',at:[['fire',0,.66,0,.1,9],['ember',0,.7,0,.1,5],['smoke',0,.95,0,.1,2.4]]},
 'Plague Mortar':{m:'PlagueMortar',y:.92,out:.2,aim:1,kick:1.5,glow:'#8fe020',at:[['spore',0,.9,.2,.16,5],['drip',0,.6,.42,.14,3]]},
 'World Cannon':{m:'WorldCannon',y:1.4,out:.36,aim:1,kick:2,glow:'#ff7a20',at:[['ember',0,1.42,.34,.08,4],['smoke',0,1.45,.34,.06,1.6]]},
 'Burning Mire':{m:'BurningMire',y:.7,kick:.4,glow:'#ff5a10',at:[['fire',.12,1.02,.32,.04,5],['fire',-.3,1.08,-.2,.05,5],['fire',.28,.9,-.22,.05,5],['fire',-.32,.92,.1,.05,5],['smoke',0,1.2,0,.25,3],['ember',0,.3,0,.3,3]]},
 'Quakeheart':{m:'Quakeheart',y:.75,kick:1.1,glow:'#ff7a1a',at:[['dust',0,.25,0,.4,5],['ember',0,.7,0,.24,4]]},
 'Avalanche':{m:'Avalanche',y:.6,out:.4,kick:.9,glow:'#e0a060',at:[['dust',0,.2,.3,.3,1.2]]},
 'Rot Throne':{m:'RotThrone',y:.95,out:.12,kick:.4,glow:'#9a40e0',at:[['wisp',0,.2,.1,.4,5],['spore',0,.25,.2,.35,2]]},
 'Rotfrost Mire':{m:'RotfrostMire',y:.8,kick:.4,glow:'#6fe0a0',at:[['cold',0,.2,0,.4,4],['spore',0,.4,0,.35,3]]},
 'Deathfrost Maw':{m:'DeathfrostMaw',y:.55,out:.25,kick:.8,glow:'#a070ff',at:[['cold',0,.5,.2,.25,4],['drip',0,.75,.34,.2,2],['wisp',0,.3,.1,.4,3]]},
 'Grave Colossus':{m:'GraveColossus',y:1.4,out:.1,kick:1,glow:'#8fd030',at:[['wisp',0,.2,.1,.45,3],['spore',0,.6,.2,.2,2]]},
 'Bog Glacier':{m:'BogGlacier',y:.6,kick:.5,glow:'#5fc8d0',at:[['cold',0,.3,.2,.45,5],['drip',0,.5,.35,.08,3]]},
 'Sporeheart':{m:'Sporeheart',y:.75,kick:.6,glow:'#9dff2c',at:[['spore',0,1,0,.5,9],['spore',0,.45,.2,.4,4]],beat:['#b8ff40',.62,.15,.24]},
 'Plague Cauldron':{m:'PlagueCauldron',y:.85,kick:.7,glow:'#8fe020',at:[['bubble',0,.8,0,.2,8],['spore',0,.9,0,.2,3],['fire',0,.14,0,.14,4]]},
 'Spark Coil':{m:'SparkCoil',y:1.17,kick:.4,glow:'#9a7cff',at:[['zap',0,1.05,0,.2,5]]},
 'Storm Rod':{m:'StormRod',y:1.55,kick:.35,glow:'#9a7cff',at:[['zap',0,1.5,0,.16,4]]},
 'Conductor':{m:'Conductor',y:1.2,kick:.4,glow:'#8f62ff',at:[['zap',0,.85,0,.18,7]]},
 'Tempest Spire':{m:'TempestSpire',y:1.4,kick:.4,glow:'#7a5cff',at:[['zap',0,1,0,.36,4],['cloud',0,1.25,0,.35,3]]},
 'Static Field':{m:'StaticField',y:.45,kick:.5,glow:'#8f62ff',at:[['zap',0,.5,0,.42,10]],beat:['#d8c8ff',.42,0,.2]},
 'Thunderhead':{m:'Thunderhead',y:.95,kick:.8,glow:'#9a7cff',at:[['zap',0,.95,0,.3,9]],beat:['#efe8ff',.95,0,.34]},
 'Capacitor':{m:'Capacitor',y:1.0,kick:.6,glow:'#8f62ff',at:[['zap',0,.98,0,.2,5]]},
 'Wind Harp':{m:'WindHarp',y:.85,out:.2,aim:1,kick:.35,glow:'#5fd8c8',at:[['gust',0,.6,0,.3,4]]},
 'Vortex':{m:'Vortex',y:.6,kick:.5,glow:'#5fd8c8',at:[['gust',0,.3,0,.35,12]]},
 'Sky Net':{m:'SkyNet',y:.95,kick:.8,glow:'#7fd0c4',at:[['gust',0,.7,0,.2,3]]},
 'Cyclone':{m:'Cyclone',y:1.15,kick:.5,glow:'#4fd0c0',at:[['gust',0,.8,0,.3,10]]},
 'Slipstream':{m:'Slipstream',y:1,kick:0,glow:'#7fe0d4',at:[['gust',0,.9,0,.45,8]]},
 'Gale Cannon':{m:'GaleCannon',y:.72,out:.46,aim:1,kick:1.5,glow:'#4fd0c0',at:[['gust',0,.75,.4,.14,5]]},
 'Eagle Aerie':{m:'EagleAerie',y:1.1,kick:0,glow:'#7fd0c4',at:[['gust',0,.8,0,.35,2]]},
 'Rune Eye':{m:'RuneEye',y:.98,out:.22,aim:1,kick:.3,glow:'#c060ff',at:[['rune',0,.7,0,.35,2]]},
 'Mana Well':{m:'ManaWell',y:.75,kick:.3,glow:'#a050ff',at:[['rune',0,.35,0,.2,6]]},
 'Hexing Prism':{m:'HexingPrism',y:1,kick:.4,glow:'#c060ff',at:[['rune',0,.7,0,.25,4]]},
 'Void Prism':{m:'VoidPrism',y:.85,kick:.5,glow:'#8a30e0',at:[['wisp',0,.3,0,.4,6]]},
 'Time Gate':{m:'TimeGate',y:.82,kick:.4,glow:'#b050ff',at:[['rune',0,.8,.1,.3,6]]},
 'Arcane Barrage':{m:'ArcaneBarrage',y:.9,out:.2,aim:1,kick:1,glow:'#c060ff',at:[['rune',0,.95,.2,.25,5]]},
 'Leyline Obelisk':{m:'LeylineObelisk',y:1.42,kick:.3,glow:'#c060ff',at:[['rune',0,.25,0,.45,7]],beat:['#f0c8ff',1.38,0,.16]},
 'Koi Palace':{m:'KoiPalace',y:.95,kick:.4,glow:'#4fc8e8',at:[['drop',.05,1.1,.1,.2,6],['ember',0,.5,0,.2,.6]]},
 'Dragon Kiln':{m:'DragonKiln',y:1.18,out:.4,aim:1,kick:.9,glow:'#ff7a20',at:[['smoke',0,1.3,0,.06,3],['ember',0,1.2,0,.07,4],['fire',0,1.13,.46,.03,4]]},
 'Hall of Lanterns':{m:'HallofLanterns',y:1.2,kick:.4,glow:'#ffa040',at:[['ember',0,.9,0,.45,3]]},
 "Alchemist's Furnace":{m:'AlchemistsFurnace',y:1.12,kick:.7,glow:'#ffb030',at:[['fire',0,.12,0,.18,6],['gold',0,1.1,0,.12,5]]},
 'Gate of Mercy':{m:'GateofMercy',y:.55,out:.1,kick:.3,glow:'#7fffd8',at:[['gold',0,.5,.05,.25,2]],beat:['#8dffe0',.52,0,.16]},
 'Sun Emperor':{m:'SunEmperor',y:1,kick:.3,glow:'#ffc040',at:[['gold',0,1,-.15,.4,6]]},
 'The Crossroads':{m:'TheCrossroads',y:1.24,out:.35,aim:1,kick:.4,glow:'#d9c39a',at:[['gold',0,1.06,-.2,.4,3]]},
 'Celestial Dragon':{m:'CelestialDragon',y:1.35,out:.45,aim:1,kick:.6,glow:'#5fffa0',at:[['gold',0,.8,0,.45,4],['cloud',0,.25,0,.4,2]]},
 'Crossbow Post':{m:'CrossbowPost',dry:1,y:.88,out:.5,aim:1,kick:.7,glow:'#ffc070'},
 'Barracks Gate':{m:'BarracksGate',dry:1,y:.8,out:.2,kick:.3,glow:'#ff9a40',at:[['fire',.21,.72,.17,.01,4],['fire',-.21,.72,.17,.01,4]]},
 'War Banner':{m:'WarBanner',y:1.2,kick:.2,glow:'#ffb060',at:[['gold',0,1.2,0,.3,2]]},
 'Siege Crossbow':{m:'SiegeCrossbow',dry:1,y:.86,out:.6,aim:1,kick:1.6,glow:'#ffb060'},
 'Cannon Battery':{m:'CannonBattery',dry:1,y:.62,out:.52,aim:1,kick:1.8,glow:'#ff8a30',at:[['smoke',0,.6,.5,.15,1.4]]},
 'Sky Harpoon':{m:'SkyHarpoon',dry:1,y:1.05,out:.4,aim:1,kick:1.2,glow:'#c8d8e8'},
 'Drill Hall':{m:'DrillHall',dry:1,y:.5,out:.2,kick:.3,glow:'#ffb060',at:[['dust',0,.2,.3,.3,1.6]]},
 'Lightkeeper':{m:'Lightkeeper',y:1.15,kick:.3,glow:'#ffd870',at:[['gold',0,1.15,0,.12,3]],beat:['#fff0b8',1.15,0,.2]},
 'Guardian Shrine':{m:'GuardianShrine',y:1.24,kick:.2,glow:'#ffe08a',at:[['gold',0,.8,0,.35,4]]},
 'Sun Beacon':{m:'SunBeacon',y:1,kick:.6,glow:'#ffc040',at:[['gold',0,1,.05,.2,6]],beat:['#fff0b0',1,.05,.2]},
 'Dawn Lance':{m:'DawnLance',y:.86,out:.58,aim:1,kick:1,glow:'#ffd060',at:[['gold',0,.84,.4,.1,5]]},
 'Sanctum':{m:'Sanctum',y:1.28,kick:.2,glow:'#ffd070',at:[['gold',0,.5,.2,.4,4]]},
 'Judgement Spire':{m:'JudgementSpire',y:1.45,kick:.5,glow:'#ffe090',at:[['gold',0,.4,0,.16,6]]},
 'Reliquary':{m:'Reliquary',y:.55,kick:.2,glow:'#ffe08a',at:[['gold',0,.5,0,.15,5]],beat:['#fff4c8',.55,0,.14]},
 'Nightspire':{m:'Nightspire',y:1.19,kick:.5,glow:'#9a40ff',at:[['wisp',0,.2,0,.4,4]],beat:['#d080ff',1.19,0,.16]},
 'Graveyard':{m:'Graveyard',y:.35,kick:.3,glow:'#7a30c0',at:[['wisp',0,.12,.2,.35,3],['fog',0,.1,0,.45,2]]},
 'Blood Altar':{m:'BloodAltar',y:.6,kick:.4,glow:'#e02030',at:[['blood',.3,.4,.1,.05,2],['red',0,.55,0,.16,5]]},
 'Soul Furnace':{m:'SoulFurnace',y:.5,out:.38,kick:.8,glow:'#a040ff',at:[['soulfire',-.18,1.3,-.2,.03,7],['soulfire',.18,1.16,-.2,.03,7],['wisp',0,.3,.35,.15,3]]},
 'Doom Obelisk':{m:'DoomObelisk',y:1.2,out:.15,kick:.4,glow:'#a030e0',at:[['wisp',0,.2,0,.3,4]],beat:['#ff5a78',1.2,.12,.08]},
 'Crypt':{m:'Crypt',y:.4,out:.3,kick:.3,glow:'#8a3ae0',at:[['fog',0,.12,.3,.3,3],['wisp',0,.2,.3,.15,3]]},
 'Death Bell':{m:'DeathBell',y:.7,kick:1,glow:'#a050ff',at:[['wisp',0,.4,0,.2,4],['fog',0,.1,0,.4,1.5]]},
 'Magma Cannon':{m:'MagmaCannon',y:.85,out:.4,aim:1,kick:1.4,glow:'#ff6a14',at:[['ember',0,.85,.35,.12,4],['smoke',-.2,.9,-.36,.03,2],['smoke',.2,.9,-.36,.03,2]]},
 'Firestorm Caller':{m:'FirestormCaller',y:1.15,kick:.5,glow:'#ff7a1c',at:[['fire',0,1.05,0,.06,9],['ember',0,.6,0,.35,7]]},
 'Funeral Pyre':{m:'FuneralPyre',y:.85,kick:.5,glow:'#d050a0',at:[['fire',0,.6,0,.3,10],['wisp',0,.5,0,.35,4],['smoke',0,1,0,.2,3]]},
 'Meteor Throne':{m:'MeteorThrone',y:1.05,kick:1,glow:'#ff7a1a',at:[['ember',0,1,0,.25,6],['fire',0,1.35,-.16,.06,6],['smoke',0,1.5,-.26,.05,2]]},
 'Hellgate':{m:'Hellgate',y:.6,out:.2,kick:.6,glow:'#ff3a10',at:[['ember',0,.4,.1,.22,8],['smoke',0,.95,.1,.2,2]]},
 'Phoenix of Ash':{m:'PhoenixofAsh',y:1.1,kick:.3,glow:'#ff7a20',at:[['ember',0,.9,0,.5,7],['fire',0,.6,0,.18,5]]},
 'Heart of the Sun':{m:'HeartoftheSun',y:.95,kick:.6,glow:'#ffb030',at:[['ember',0,.9,0,.3,9],['gold',0,.9,0,.35,5]],beat:['#ffd870',.9,0,.4]},
 'Glacier':{m:'Glacier',y:.75,out:.1,kick:.7,glow:'#6fd0ff',at:[['cold',0,.4,.1,.35,5]]},
 'Blizzard Orb':{m:'BlizzardOrb',y:.85,kick:.6,glow:'#7fc8ff',at:[['cold',0,.6,0,.3,5]]},
 'Blizzard Horn':{m:'BlizzardHorn',y:1.1,out:.35,aim:1,kick:1,glow:'#8fdcff',at:[['cold',0,1,.45,.12,5]]},
 'Plague Winter':{m:'PlagueWinter',y:.7,kick:.4,glow:'#8fe8a0',at:[['cold',0,.3,0,.4,4],['spore',0,.9,0,.35,5]]},
 'Toxic Blizzard':{m:'ToxicBlizzard',y:1.08,kick:.4,glow:'#b0f060',at:[['cold',0,.7,0,.35,4],['spore',0,1,0,.15,5]],beat:['#d0ff60',1.06,0,.16]},
 'Frozen Time':{m:'FrozenTime',y:.8,out:.1,kick:.3,glow:'#a8c8ff',at:[['cold',0,.4,0,.4,3],['gold',0,.8,.06,.35,3]]},
 'Eternal Winter':{m:'EternalWinter',y:1.1,kick:.4,glow:'#6fd8ff',at:[['cold',0,.9,0,.4,8],['cold',0,.2,0,.5,4]],beat:['#c8f4ff',1.12,0,.18]},
 'Breaker':{m:'Breaker',y:.6,out:.2,kick:1,glow:'#4fc8f0',at:[['drop',0,.6,.1,.4,8]]},
 'Conductor Reef':{m:'ConductorReef',y:1.2,kick:.4,glow:'#9a8cff',at:[['drop',0,.2,0,.35,4],['wisp',0,1.1,0,.12,4]]},
 'Iceberg Harbor':{m:'IcebergHarbor',y:.8,kick:.5,glow:'#6fd8ff',at:[['cold',0,.4,-.1,.35,4],['drop',.05,.2,.3,.25,2]]},
 'Throne of Tides':{m:'ThroneofTides',y:.75,kick:.4,glow:'#6fc8ff',at:[['drop',-.3,.5,.15,.2,5],['wisp',0,1,-.15,.2,3]],beat:['#a8f0ff',.62,-.03,.14]},
 'Typhoon Shrine':{m:'TyphoonShrine',y:.7,kick:.4,glow:'#7fe0ff',at:[['drop',0,.4,0,.25,9],['cloud',0,.2,0,.4,2]]},
 'Moon Garden':{m:'MoonGarden',y:.65,kick:.2,glow:'#a8d8ff',at:[['gold',0,.5,0,.4,4],['cloud',0,.2,.1,.4,1.5]]},
 'Leviathan':{m:'Leviathan',y:1.45,out:.35,aim:1,kick:.8,glow:'#4fd0f0',at:[['drop',0,.9,0,.4,10],['cloud',0,.2,0,.4,2]]},
 'Chainfire Battery':{m:'ChainfireBattery',y:.72,out:.5,aim:1,kick:1.5,glow:'#ff8a30',at:[['fire',0,.95,-.3,.04,6],['ember',0,.5,.5,.25,3]]},
 'Frostfire Kiln':{m:'FrostfireKiln',y:1.1,kick:.6,glow:'#ff9a50',at:[['fire',.05,1.15,0,.04,6],['cold',-.3,.4,.1,.2,3],['ember',0,.35,.4,.06,2]]},
 'Swampgas Lamp':{m:'SwampgasLamp',y:.78,out:.2,kick:.4,glow:'#a8e020',at:[['spore',.2,.8,.18,.15,3],['bubble',.12,.13,.18,.2,4]],beat:['#d8ff50',.78,.18,.2]},
 'Flame Mirror':{m:'FlameMirror',y:.88,out:.12,aim:1,kick:.4,glow:'#ff7ac0',at:[['ember',0,.9,.08,.25,5],['rune',0,1,0,.35,2]]},
 'Pyre of Dawn':{m:'PyreofDawn',y:1.15,kick:.4,glow:'#ffc040',at:[['fire',0,1.1,0,.08,7],['gold',0,1,0,.3,4]]},
 'Steam Engine':{m:'SteamEngine',y:.45,out:.4,kick:1,glow:'#ffa050',at:[['cloud',-.26,1.15,-.05,.04,7]]},
 'Envenomed Armory':{m:'EnvenomedArmory',y:.95,kick:.6,glow:'#9dff2c',at:[['bubble',0,.5,0,.14,6],['drip',0,.95,0,.3,2]]},
 'Swordgate':{m:'Swordgate',y:.9,kick:.3,glow:'#c060ff',at:[['rune',0,.6,0,.25,6]]},
 'Ricochet Works':{m:'RicochetWorks',y:1.15,out:.35,aim:1,kick:1.5,glow:'#8fe8e0',at:[['gust',0,.75,0,.3,2]]},
 'Lightning Fence':{m:'LightningFence',y:1.1,kick:.3,glow:'#a8c8ff',at:[['zap',0,.85,0,.35,7],['cold',0,.2,0,.4,3]]},
 'Winter Cairn':{m:'WinterCairn',y:1.05,kick:.6,glow:'#9fdcff',at:[['cold',0,.6,0,.3,5]]},
 'Aurora Spire':{m:'AuroraSpire',y:1.5,kick:.2,glow:'#6fffc0',at:[['gold',0,1.1,0,.35,2],['cold',0,.3,0,.4,2]]},
 'Shadowglass':{m:'Shadowglass',y:.85,out:.15,kick:.3,glow:'#9a60ff',at:[['wisp',0,.3,.1,.3,5],['cold',0,.2,0,.4,2]]},
 'Snow Lotus':{m:'SnowLotus',y:.6,kick:.4,glow:'#a8fff0',at:[['gold',0,.6,0,.2,3],['cold',0,.25,0,.4,4]]},
 'Eel Pit':{m:'EelPit',y:.5,kick:.7,glow:'#9ae030',at:[['zap',0,.5,0,.35,7],['bubble',0,.22,0,.3,5]]},
 'Storm Lighthouse':{m:'StormLighthouse',y:1.26,kick:0,glow:'#ffe9a0',at:[['zap',0,1.7,0,.05,3]]},
 'Fortune Drum':{m:'FortuneDrum',y:.64,out:.25,aim:1,kick:1.1,glow:'#6dffb0',at:[['gold',0,.7,0,.4,3],['zap',0,1.28,0,.25,3]]},
 'Leech Chapel':{m:'LeechChapel',y:.66,out:.45,aim:1,kick:.3,glow:'#c8ff60',at:[['drip',0,.6,.3,.25,2],['gold',0,1.42,.36,.1,2]]},
 'Featherblight Mill':{m:'FeatherblightMill',y:.88,out:.3,aim:1,kick:.4,glow:'#b0e060',at:[['spore',0,.8,.25,.4,4],['gust',0,.8,.2,.4,4]]},
 'Gargoyle Crypt':{m:'GargoyleCrypt',y:1.1,out:.15,kick:.3,glow:'#a060ff',at:[['fog',0,.12,.3,.3,3],['wisp',0,.3,.3,.15,3]]},
 'Dune Caller':{m:'DuneCaller',y:.95,kick:.5,glow:'#ffd080',at:[['dust',0,.9,-.1,.3,10],['dust',0,.2,0,.45,4]]},
 'Prism Fountain':{m:'PrismFountain',y:.85,kick:.2,glow:'#c8e8ff',at:[['drop',0,.7,0,.2,9]]},
 'Raven Roost':{m:'RavenRoost',y:1.3,kick:.4,glow:'#a060e0',at:[['fog',0,.1,0,.4,2]]},
 // The last 17 pairs (6.4)
 'Phantom Garrison':{m:'PhantomGarrison',y:.95,kick:.4,glow:'#7ff0d8',at:[['fog',0,.12,.3,.35,3]]},
 'Hammer Mill':{m:'HammerMill',y:.7,kick:1.2,glow:'#5fd8ff',at:[['drop',-.45,.4,0,.2,6],['zap',.36,.3,0,.1,2]]},
 'Master Armorer':{m:'MasterArmorer',y:.75,out:.3,kick:.5,glow:'#8fe0b8',at:[['ember',-.12,.35,.05,.08,4]]},
 'Lodestone':{m:'Lodestone',y:.95,kick:.7,glow:'#b9a0ff',at:[['zap',0,.9,0,.3,5]]},
 'Lightning Kite':{m:'LightningKite',y:1.2,kick:.4,glow:'#b9a0ff',at:[['zap',0,.75,-.15,.4,5]]},
 'Tainted Spring':{m:'TaintedSpring',y:.75,out:.15,kick:.3,glow:'#9dff2c',at:[['bubble',0,.2,.2,.2,5],['spore',0,.6,0,.4,3]]},
 'Elixir Gourd':{m:'ElixirGourd',y:1,out:.35,kick:.5,glow:'#a8ff50',at:[['bubble',0,.35,.3,.12,3]]},
 'Memory Slab':{m:'MemorySlab',y:1.05,out:.1,kick:.5,glow:'#c060ff',at:[['rune',0,.7,.1,.25,5]]},
 'Soul Exchange':{m:'SoulExchange',y:1.25,kick:.3,glow:'#c060ff',at:[['wisp',-.44,.75,0,.08,2],['wisp',.44,.9,0,.08,3]]},
 'Tidal Clock':{m:'TidalClock',y:.95,out:.1,kick:.4,glow:'#5fd8ff',at:[['drop',0,.3,0,.4,4],['rune',0,1.3,0,.15,2]]},
 'Seal Shrine':{m:'SealShrine',y:.65,out:.15,kick:.3,glow:'#d890ff',at:[['rune',0,.6,.12,.2,4]]},
 'Old Dam':{m:'OldDam',y:.45,out:.3,kick:.9,glow:'#5fd8ff',at:[['drop',0,.15,.4,.12,9]]},
 'Rising Pagoda':{m:'RisingPagoda',y:.55,out:.3,kick:.5,glow:'#8fffc0',at:[['dust',0,.15,0,.4,2]]},
 'Ghost Ship':{m:'GhostShip',y:.6,kick:.5,glow:'#7ff0d8',at:[['fog',0,.12,0,.45,5]]},
 'Ancestor Shrine':{m:'AncestorShrine',y:1.15,out:.1,kick:.3,glow:'#7ff0d8',at:[['smoke',0,.42,.36,.03,2],['wisp',0,1,0,.2,3]]},
 'Bubble Fountain':{m:'BubbleFountain',y:1,kick:.4,glow:'#a8ecff',at:[['bubble',0,.75,0,.4,8]]},
 'Kite Terrace':{m:'KiteTerrace',y:1.05,kick:.3,glow:'#8fffc8',at:[['gust',0,.8,0,.4,2]]}}
// Shots of these schools, and of these two sites, move the body.
const LIVELY=new Set(['Stone','Venom','Jade'])
const own=t=>OWN[t.name],scale=t=>[.86,.94,1.02,1.1][(t.level||1)-1]*(t.ultimate?1.14:t.triple?1.05:.97)*(t.maw?1+Math.min(.45,(t.eaten||0)*.0015):1)
export const raised=t=>t?.boost?.uplift?.5:0
export const muzzle=t=>raised(t)+low(t)
const low=t=>!t?1:own(t)?own(t).y*scale(t)+.1:t.site?.9:t.damage?(HIGH[t.element]||1.1)*size(t):1

export function createTowers(G){
 const {put,pooled,spark,ribbon}=G
 const aims=new WeakMap()
 const ringOf=(n,fn,off=0)=>{for(let i=0;i<n;i++)fn(i/n*TAU+off,i)}
 function plinth(x,z,ink,l,trim){
  G.model('plinth',x,.015,z,1,{ink:ink[1]});G.shade(x,z,.78,.62)
  for(let i=0;i<l;i++)put('glow','box',x+(i-(l-1)/2)*.17,.13,z+.474,.09,.035,.02,trim,{k:1.8})
 }
 function gun(t){
  const {x,y:z,level:l=1}=t,s=size(t),big=t.big||t.ultimate,trim=TRIM[t.branch]||'#ffc46b',ink=INK[t.element],top=muzzle(t)
  if(own(t))return
  if(LIVELY.has(t.element))return plinth(x,z,ink,l,trim)
  plinth(x,z,ink,l,trim);G.model(t.element.toLowerCase()+(big||l>2||t.chain?.length>1?'B':'A'),x,.13,z,s*(big||l>2?1:1.04),{ry:t.element==='Light'||t.element==='Wind'?.35:t.element==='Jade'?.3:h2(x,z)>.5?0:PI/2*Math.floor(h2(z,x)*4)*(t.element==='Steel'?0:1)})
  if(t.branch)put('glow','ring',x,.27,z,.98,.98,.24,trim,{rx:PI/2,k:1.4})
  // Fused elements sit as gems on the corners, one pair per element.
  ;(t.chain||[]).slice(1).forEach((el,i)=>{for(const d of [-1,1]){const a=.785+i*PI/2+(d<0?PI:0);put('glow','shard',x+Math.cos(a)*.52,.42,z+Math.sin(a)*.52,.13,.34,.13,INK[el][2],{k:2.2});put('metal','cone',x+Math.cos(a)*.52,.2,z+Math.sin(a)*.52,.15,.2,.15,'#caa05a')}})
  if(t.ultimate)ringOf(4,a=>{put('metal','spike',x+Math.cos(a)*.5,.5,z+Math.sin(a)*.5,.12,.8,.12,'#e8bc5c');put('glow','orb',x+Math.cos(a)*.5,.98,z+Math.sin(a)*.5,.1,.1,.1,ink[2],{k:2.6})},.785)
 }

 /* ---------- support buildings ---------- */
 const gold='#e0b050'
 function site(t){
  const {x,y:z,level:l=1}=t,i=INK[t.element]
  plinth(x,z,i,l,'#ffd27a')
  if(!LIVELY.has(t.element))G.model('site'+t.model.replace(/ /g,''),x,.0,z,1.02)
  if(l>1)for(const a of [-1,1])put('metal','spike',x+a*.4,.4,z+.4,.08,.36,.08,gold)
  if(l>2)for(const a of [-1,1])put('glow','orb',x+a*.4,.62,z+.4,.08,.1,.08,i[2],{k:2.4})
 }
 function structure(t){G.lift=raised(t);stand(t);G.lift=0}
 function stand(t){
  const {x,y:z}=t
  if(own(t))mount(t);else if(t.site)site(t);else gun(t)
  if(t.ghost)body(t,.35,9)
 }
 // Base of a great tower: the level shows as gilded posts with lights.
 function mount(t){
  const {x,y:z,level:l=1}=t,c=OWN[t.name].glow
  plinth(x,z,INK[t.element],l,TRIM[t.branch]||'#ffc46b');G.shade(x,z,.9,.6)
  if(l>1)for(const a of l>2?[.785,2.356,3.927,5.498]:[.785,5.498]){const u=x+Math.sin(a)*.62,v=z+Math.cos(a)*.62;put('metal','tower',u,.16,v,.12,.32,.12,gold);put('glow','shard',u,.42,v,.09,.22,.09,c,{k:2.2})}
 }
 /* ---------- bodies that answer to their own shots ---------- */
 const shots=new WeakMap(),rest=t=>t.element==='Jade'?.3:h2(t.x,t.y)>.5?0:PI/2*Math.floor(h2(t.y,t.x)*4)
 // cd jumps up when a tower acts, so no rule has to tell the graphics.
 function mark(t){let m=shots.get(t);if(!m)shots.set(t,m={cd:t.cd||0,at:-9,span:t.rate||1});const cd=t.cd||0;if(cd>m.cd+.02){m.at=G.clock;m.span=cd}m.cd=cd;return m}
 const local=(t,yaw,a,h,f,s=1)=>[t.x+(a*Math.cos(yaw)+f*Math.sin(yaw))*s,h*s,t.y+(f*Math.cos(yaw)-a*Math.sin(yaw))*s]
 function yawOf(t,dt){let yaw=turning.get(t)??.35;const want=aims.get(t)??.35,d=((want-yaw+PI)%TAU+TAU)%TAU-PI;yaw+=d*Math.min(1,dt*12);turning.set(t,yaw);return yaw}
 function body(t,yaw,since){
  const o=own(t),jolt=since<.7?Math.exp(-since*8)*Math.cos(since*16):0,{x,y:z,level:l=1}=t
  if(o){
   const s=scale(t),k=o.kick*jolt,a=aims.get(t)??0
   G.model('own'+o.m,x-Math.sin(a)*.045*k,.1,z-Math.cos(a)*.045*k,s,{h:s*(1-.05*k),ry:o.aim?yaw:t.element==='Jade'?.25:0,rx:o.aim?-.06*k:0})
   if(!G.gpu)put('stone','tower',x,.6*s,z,.8*s,1.1*s,.8*s,INK[t.element][1]);return
  }
  if(!t.site){const s=size(t),big=t.big||t.ultimate,b=big||t.chain?.length>1;G.model(t.element.toLowerCase()+(b||l>2&&t.element!=='Jade'?'B':'A'),x,.13,z,s*(b||l>2?1:1.04)*(1+.02*jolt),{ry:rest(t),h:s*(1-.05*jolt)});if(l>2&&t.element==='Jade'&&!b)ringOf(4,a=>{put('metal','spike',x+Math.cos(a)*.5,.4,z+Math.sin(a)*.5,.09,.5,.09,gold);put('glow','orb',x+Math.cos(a)*.5,.7,z+Math.sin(a)*.5,.09,.11,.09,'#8dffb8',{k:2.4})},.785);return}
  const throws=t.model==='Sky Catapult',ry=throws?yaw:0,s=1.02
  G.model('site'+t.model.replace(/ /g,''),x-Math.sin(ry)*(throws?.04*jolt:0),0,z-Math.cos(ry)*(throws?.04*jolt:0),s,{ry,h:s*(1-(throws?0:.05*jolt))})
  if(throws){ // the arm whips over, then is winched back down
   const a=since<.1?-.95+1.75*(since/.1):since<1.1?.8-1.75*((since-.1)/1)**.8:-.95,at=len=>local(t,ry,0,.95+Math.cos(a)*len,Math.sin(a)*len),m=at(.22),e=at(.72),q=at(-.3)
   put('stone','tube',m[0],m[1],m[2],.09,1.05,.09,'#6e4a30',{ord:'YXZ',ry,rx:a});put('metal','box',q[0],q[1],q[2],.3,.24,.2,'#4b5058',{ord:'YXZ',ry,rx:a});put('metal','bowl',e[0],e[1]-.05,e[2],.4,.2,.4,'#6b5a48',{ord:'YXZ',ry,rx:a})
   if(since>.75)put('stone','rock',e[0],e[1]+.1,e[2],.32,.3,.32,'#a08c70')
  }
  if(t.model==='Temple Gong'){ // the disc hangs from the beam and swings
   const a=since<2.4?.55*Math.exp(-since*1.7)*Math.sin(since*9):0,at=(d,f=0)=>[x,(.94-d*Math.cos(a)+f*Math.sin(a))*s,z+(d*Math.sin(a)+f*Math.cos(a))*s],c=at(.36),b=at(.36,.03),hot=Math.max(0,1-since*1.6)
   put('metal','orb',...c,.5,.5,.06,'#d2a850',{rx:-a});put('metal','ring',...c,.5,.5,1,'#e0b050',{rx:-a});put('metal','orb',...b,.15,.15,.07,'#e8bc5c',{rx:-a});for(const u of [-.12,.12]){const r=at(.08);put('stone','tube',x+u,r[1],r[2],.015,.16,.015,'#3c2c20',{rx:-a})}
   if(hot>0)put('glow','ring',...c,.54+.5*(1-hot),.54+.5*(1-hot),.6,'#ffd870',{rx:-a,k:2.6*hot})
  }
 }
 const DRIFT={
  fire:p=>spark(...p,R(.06),R(.8,.4),R(.06),R(.6,.35),.24,.05,'#ff7a20',1.3,1,.7,.4),
  ember:p=>spark(...p,R(.25),R(1.2,.5),R(.25),R(1.1,.5),.06,.02,'#ffb457',5),
  smoke:p=>spark(...p,R(.12),R(.5,.25),R(.12),R(1.8,1.1),.28,.75,'#241c1c',.8,2,.6),
  dust:p=>spark(...p,R(.1),R(-.05,-.3),R(.1),R(1,.6),.12,.2,'#8a7458',.6,2,.6),
  bubble:p=>spark(...p,R(.05),R(.25,.05),R(.05),R(.7,.4),.05,.14,'#b8ff50',2),
  spore:p=>spark(...p,R(.2),R(.3,.05),R(.2),R(2.2,1.2),.08,.03,'#b8ff50',2.8,0,.6),
  drip:p=>spark(...p,0,-.1,0,.6,.09,.05,'#a8ff30',2.2,0,.1,-3),
  drop:p=>spark(...p,R(.3),R(.5,.1),R(.3),.6,.08,.04,'#c8f4ff',1.8,0,.4,-4),
  cold:p=>spark(...p,R(.25),R(-.02,-.15),R(.25),R(1.6,.9),.35,.7,'#7fc4dc',.2,0,.8),
  cloud:p=>spark(...p,R(.2),R(.08),R(.2),R(1.8,1.1),.35,.6,'#a8c4b8',.3,2,.8),
  wisp:p=>spark(...p,R(.12),R(.6,.25),R(.12),R(1.2,.7),.16,.04,'#b060ff',2.2,0,.6),
  fog:p=>spark(...p,R(.15),R(.06),R(.15),R(2.2,1.3),.4,.85,'#2a1a3c',.6,2,.7),
  red:p=>spark(...p,R(.08),R(.4,.15),R(.08),R(1.1,.6),.1,.03,'#ff3040',2.6,0,.6),
  blood:p=>spark(...p,0,-.1,0,.6,.08,.05,'#e01828',1.6,0,.1,-3),
  soulfire:p=>spark(...p,R(.06),R(.9,.5),R(.06),R(.6,.35),.2,.04,'#b050ff',1.8,1,.7,.4),
  zap:p=>{spark(...p,R(2.4),R(1.4),R(2.4),R(.16,.08),.07,.02,'#d8c8ff',6);if(Math.random()<.25)spark(...p,R(.1),R(.1),R(.1),.12,.3,.1,'#8f62ff',2.4)},
  gust:p=>{const a=R(PI);spark(...p,-Math.sin(a)*1.2,R(.9,.2),Math.cos(a)*1.2,R(.9,.5),.1,.02,'#c8fff4',1.6,0,.9)},
  rune:p=>spark(...p,R(.1),R(.6,.25),R(.1),R(1.2,.7),.1,.03,'#d890ff',3.4,0,.4),
  gold:p=>spark(...p,R(.1),R(.35,.1),R(.1),R(1.3,.7),.08,.02,'#ffd870',4)}
 // Light gathers at the muzzle over the last third of the wait, then the shot lets it go.
 function charge(t,m,c,at,s){
  const cd=t.cd||0,left=cd/(m.span||1);if(!t.damage||!(cd>0)||left>.4)return
  const p=1-left/.4,w=(.06+.2*p)*s;put('glow','orb',...at,w,w,w,c,{k:1.2+2.4*p})
  if(!G.quiet&&Math.random()<p*.3){const a=R(PI),r=.35*s;spark(at[0]+Math.cos(a)*r,at[1]+R(.2),at[2]+Math.sin(a)*r,-Math.cos(a)*1.4,0,-Math.sin(a)*1.4,.24,.09,.03,c,3)}
 }
 function mouth(t){const o=own(t),yaw=aims.get(t)??.35;if(!o)return t.model==='Sky Catapult'?local(t,yaw,0,1.6,.3):[t.x,muzzle(t),t.y];return local(t,yaw,0,muzzle(t),(o.out||0)*scale(t))}
 function great(t,dt,yaw,since,m){
  const o=own(t),s=scale(t),k=G.clock,ry=o.aim?yaw:t.element==='Jade'?.25:0,b=1+.12*Math.sin(k*2.6+t.x+t.y*2)
  pooled(t.x,t.y,1.05*s,o.glow,.32*b)
  if(!G.quiet)for(const [kind,a,h,f,w,n] of o.at||[])if(Math.random()<dt*n){const p=local(t,ry,a+R(w),h+R(w*.3),f+R(w),s);p[1]+=.1;DRIFT[kind](p)}
  if(o.beat){const [c,h,f,w]=o.beat,q=w*s*(1+.18*Math.max(0,Math.sin(k*3.4))**4),p=local(t,ry,0,h,f,s);put('glow','orb',p[0],p[1]+.1,p[2],q,q*1.15,q*.8,c,{k:1.4})}
  if(t.name==='Quakeheart')ringOf(5,(a,i)=>G.model('rock'+i%3,t.x+Math.cos(a)*.52*s,(.95+.09*Math.sin(k*2+i*2))*s,t.y+Math.sin(a)*.52*s,(.15+.04*(i%2))*s,{ry:a*2,rx:i,ink:'#7a684f'}),k*.7)
  if(t.name==='Sun Emperor')ringOf(3,(a)=>{const p=local(t,ry,Math.cos(a)*.58,1.0+Math.sin(a)*.58,-.2,s);put('glow','orb',p[0],p[1]+.1,p[2],.08,.08,.08,'#fff0a0',{k:3})},k*.6)
  if(t.name==='Hall of Lanterns')put('glow','orb',t.x,1.6*s,t.y,.12*b,.14*b,.12*b,'#fff0c0',{k:2.4})
  if(t.name==='Judgement Spire')put('glow','hair',t.x,.32*s,t.y,.62,.62,4,'#ffe090',{rx:PI/2,k:1.2+.5*Math.sin(k*2)})
  if(t.name==='Sanctum')ringOf(4,a=>{const p=local(t,0,Math.sin(a)*.5,1.0+.05*Math.sin(k*2+a),Math.cos(a)*.5,s);put('glow','shard',...p,.07,.18,.07,'#ffe9a0',{ry:a,k:2})},k*.35)
  if(t.name==='Guardian Shrine')put('glow','hair',t.x,1.4*s,t.y,.44,.44,3,'#ffe08a',{rx:PI/2+.12*Math.sin(k),k:1.6})
  if(t.name==='Doom Obelisk')ringOf(3,(a,i)=>put('glow','box',t.x+Math.cos(a)*.42*s,(.7+.2*i)*s,t.y+Math.sin(a)*.42*s,.03,.13,.08,'#c050ff',{ord:'YXZ',ry:PI/2-a,k:2}),-k*.6)
  if(t.name==='Death Bell'&&since<1){const f=1-since;put('glow','hair',t.x,.62*s,t.y,(.7+1.4*since)*s,(.7+1.4*since)*s,4,'#c070ff',{rx:PI/2,k:2.2*f})}
  if(t.name==='Heart of the Sun')ringOf(6,(a,i)=>put('glow','spike',t.x+Math.cos(a)*.42*s,1.0*s+.05*Math.sin(k*3+i),t.y+Math.sin(a)*.42*s,.05,.2,.05,'#ffc040',{k:2.4}),k*.8)
  if(t.name==='Meteor Throne'||t.name==='Blizzard Orb')ringOf(4,(a,i)=>G.model('rock'+i%3,t.x+Math.cos(a)*.44*s,(.95+.1*Math.sin(k*1.7+i*2))*s,t.y+Math.sin(a)*.44*s,(.1+.03*(i%2))*s,{ry:a*2,rx:i,ink:t.name==='Blizzard Orb'?'#bfe8fa':'#5a463c'}),k*.5)
  if(t.name==='Frozen Time')ringOf(3,(a)=>{const p=local(t,ry,Math.cos(a)*.52,.8+Math.sin(a)*.52,.02,s);put('glow','shard',p[0],p[1]+.1,p[2],.06,.14,.06,'#c8b0ff',{k:2.4})},-k*.25)
  if(t.name==='Conductor Reef'&&!G.quiet&&Math.sin(k*17+t.x)*Math.sin(k*5.3)>.7)ribbon([t.x,1.25*s,t.y],[t.x+R(.45),.2,t.y+R(.45)],.03,1.3,.2,Math.floor(k*14),'#b8a0ff')
  if(EXTRA[t.name])EXTRA[t.name](t,ry,s,k)
  const c=mouth(t);if(!o.dry)charge(t,m,o.glow,c,s)
  if(since<.1){const f=(1-since/.1)*(o.dry?.4:1);put('glow','orb',...c,.45*f*o.kick**.5,.45*f*o.kick**.5,.45*f*o.kick**.5,o.glow,{k:4})}
 }
 // A small raven in flight: body, two beating wings.
 function raven(x,y,z,ry,s,k){const f=Math.sin(k)*.7,u=Math.cos(ry),v=-Math.sin(ry);put('hide','orb',x,y,z,.09*s,.09*s,.24*s,'#23202e',{ry});for(const d of [-1,1])put('hide','box',x+u*d*.12*s,y+Math.abs(f)*.02+f*.05*s,z+v*d*.12*s,.22*s,.015,.12*s,'#34304a',{ord:'YXZ',ry,rz:d*f})}
 // Moving parts that show what a fusion has stored.
 const EXTRA={
  // Vesper: four lights for the road taken, violet, gold, or one for each element learned
  'The Crossroads'(t,ry,s,k){const h=t.hue18||'',u=t.learned18||[],c=i=>h==='dark'?['#8a40f0','#c878ff'][i%2]:h==='bright'?['#ffe9a0','#ffc040'][i%2]:INK[u[i%Math.max(1,u.length)]]?.[2]||'#d9c39a';for(let i=0;i<4;i++){const a=k*.8+i*1.571,x=t.x+Math.cos(a)*.62*s,z=t.y+Math.sin(a)*.62*s,y=(.75+.12*Math.sin(k*2+i*1.6))*s;put('glow','orb',x,y,z,.11,.13,.11,c(i),{k:2.6});ribbon([t.x+Math.cos(a-.5)*.62*s,y,t.y+Math.sin(a-.5)*.62*s],[x,y,z],.035,.7,0,0,c(i))}put('glow','hair',t.x,.1,t.y,1.3,1.3,2,c(0),{rx:PI/2,k:1})},
  // The last 17 pairs
  'Rising Pagoda'(t,ry,s,k){const n=t.floors||1;let y=.5*s+.1,w=s;for(let i=0;i<n;i++){G.model('ownPagodaStorey',t.x,y,t.y,w,{ry});y+=.37*w;w*=.9}},
  'Hammer Mill'(t,ry,s,k){const n=Math.min(12,t.loaded||0);for(let i=0;i<n;i++){const a=k*(1.2+.12*n)+i/n*TAU;put('glow','orb',t.x+Math.cos(a)*.66,.16,t.y+Math.sin(a)*.66,.07,.05,.07,'#8fe4ff',{k:2.2})}if(n)put('glow','hair',t.x,.08,t.y,1.4,1.4,1.5+.2*n,'#5fd8ff',{rx:PI/2,k:.6+.06*n})},
  'Lodestone'(t,ry,s,k){for(let i=0;i<6;i++){const a=k*1.6+i*1.047,y=(.8+.3*Math.sin(k*1.3+i*2))*s;put('metal',i%2?'box':'cone',t.x+Math.cos(a)*.46,y,t.y+Math.sin(a)*.46,.13,.12,.03,i%3?'#aab4c0':'#b08a48',{ry:-a+k,rx:k*2+i})}},
  'Lightning Kite'(t,ry,s,k){const x=t.x+.35*Math.sin(k*.9),y=2.35+.12*Math.sin(k*1.7),z=t.y-.35+.2*Math.cos(k*.7),o={ord:'YXZ',ry:.3*Math.sin(k),rz:PI/4};put('hide','box',x,y,z,.44,.44,.02,'#4a3f8a',o);put('glow','box',x,y,z+.012,.03,.6,.012,'#d8c8ff',{k:2.2});put('glow','box',x,y,z+.012,.6,.03,.012,'#d8c8ff',{k:2.2});for(let i=1;i<5;i++)put('hide','box',x+.06*Math.sin(k*5+i),y-.3-.11*i,z-.03*i,.09,.05,.01,i%2?'#e0c060':'#8a70d0',{rz:.5*Math.sin(k*4+i)});ribbon([t.x,1.18*s,t.y-.3*s],[x,y,z],.022,.6,.02,Math.floor(k*10),'#e8dcff');if(!G.quiet&&h2(Math.floor(k*9),t.x+t.y*3)>.72)ribbon([x+.2,3.4,z-.2],[x,y,z],.06,1.2,.2,Math.floor(k*9),'#b9a0ff')},
  'Elixir Gourd'(t,ry,s,k){const f=Math.min(1,(t.potion||0)/Math.max(1,t.brim||1e9));for(let i=0;i<8;i++){const a=i/8*TAU;put(i/8<f?'glow':'stone','orb',t.x+Math.cos(a)*.64,.18,t.y+Math.sin(a)*.64,.07,.09,.07,i/8<f?'#b8ff50':'#4a5a3a',{k:2.2})}},
  'Memory Slab'(t,ry,s,k){const p=t.gate;if(!p)return;const f=t.loaded>0?1:.35;put('stone','box',p.x,.05,p.y,.82,.07,.82,'#5c5664',{ry:.08});put('glow','hair',p.x,.1,p.y,.66,.66,3,'#c060ff',{rx:PI/2,rz:k*.5,k:1.9*f});put('glow','hair',p.x,.1,p.y,.36,.36,3,'#ecb0ff',{rx:PI/2,k:1.6*f});for(let i=0;i<4;i++){const a=i*PI/2+k*.5;put('glow','box',p.x+Math.cos(a)*.26,.1,p.y+Math.sin(a)*.26,.04,.012,.13,'#d890ff',{ry:-a,k:2*f})}pooled(p.x,p.y,.75,'#a040ff',.5*f)},
  'Tidal Clock'(t,ry,s,k){const flood=t.oath,c=flood?'#5fd8ff':'#ffe08a';put('glow','hair',t.x,.08,t.y,4.4,4.4,.8,c,{rx:PI/2,k:.7+.15*Math.sin(k*2)});for(let i=0;i<8;i++){const a=i/8*TAU+(flood?-1:1)*k*.5,v=flood?.7+.12*Math.sin(k*2+i):.58;put('glow','orb',t.x+Math.cos(a)*v,.12+(flood?.1:0),t.y+Math.sin(a)*v,.12,.05,.12,c,{k:1.5})}},
  'Seal Shrine'(t,ry,s,k){for(let i=0;i<4;i++){const a=k*.6+i*PI/2,x=t.x+Math.cos(a)*.62,z=t.y+Math.sin(a)*.62,y=.75+.07*Math.sin(k*2+i);put('hide','box',x,y,z,.1,.2,.01,'#f4e4b0',{ry:-a+PI/2});put('glow','box',x,y,z,.05,.1,.016,'#ff5a6a',{ry:-a+PI/2,k:1.8})}},
  'Bubble Fountain'(t,ry,s,k){for(let i=0;i<(G.quiet?3:7);i++){const f=(k*.22+i/7)%1,a=i*2.4+k*.4,v=.2+.45*f,w=.1+.09*(i%3)*.6;put('glow','orb',t.x+Math.cos(a)*v,(.6+1.2*f)*s,t.y+Math.sin(a)*v,w,w,w,'#8fdcff',{k:.45*Math.min(1,(1-f)*4)});put('glow','orb',t.x+Math.cos(a)*v+w*.2,(.6+1.2*f)*s+w*.25,t.y+Math.sin(a)*v+w*.3,w*.22,w*.22,w*.22,'#ffffff',{k:2*(1-f)})}},
  'Winter Cairn'(t,ry,s,k){const f=Math.min(1,(t.loaded||0)/Math.max(1,(t.cairn?.[0]||7)-(t.level-1)));if(f>.05)G.model('rock1',t.x,(1.5+.05*Math.sin(k*2))*s,t.y,.34*f*s,{ry:k,rx:k*.6,ink:'#a8c8d8'})},
  'Snow Lotus'(t,ry,s,k){const n=t.buds||0;for(let i=0;i<n;i++){const a=i/n*TAU+k*.3,x=t.x+Math.cos(a)*.62,z=t.y+Math.sin(a)*.62,y=.35+.06*Math.sin(k*2+i);put('ice','crystal',x,y,z,.13,.24,.13,'#d8f4ff',{k:.8});put('glow','orb',x,y+.08,z,.06,.06,.06,'#8fffe0',{k:2.4})}},
  'Gargoyle Crypt'(t,ry,s,k){const n=t.gargs||0;for(let i=0;i<n;i++){const a=i/n*TAU+k*.5,x=t.x+Math.cos(a)*.75,z=t.y+Math.sin(a)*.75,y=1.25+.1*Math.sin(k*2.4+i*2);raven(x,y,z,-a,1.35,k*7+i);for(const d of [-1,1])put('glow','orb',x+Math.sin(-a)*.12+d*.03*Math.cos(a),y+.04,z+Math.cos(-a)*.12+d*.03*Math.sin(a),.035,.035,.035,'#d080ff',{k:3})}},
  'Raven Roost'(t,ry,s,k){const n=Math.min(G.quiet?6:16,(t.ravens?.[0]||4)+(t.loaded||0));for(let i=0;i<n;i++){const a=i*2.4+k*(.9+.05*(i%3)),r=.55+.07*(i%5);raven(t.x+Math.cos(a)*r,1.35+.1*(i%5)+.05*Math.sin(k*2+i),t.y+Math.sin(a)*r,-a,1,k*11+i*2)}},
  'Swordgate'(t,ry,s,k){const p=t.gate;if(!p)return;const n=Math.min(12,(t.swords||4)+(t.level||1)-1+(t.loaded||0));for(let i=0;i<n;i++){const a=i/n*TAU+k*1.4,x=p.x+Math.cos(a)*.42,z=p.y+Math.sin(a)*.42,y=.85+.06*Math.sin(k*3+i);put('metal','spike',x,y,z,.06,.5,.03,'#dfe6f4',{rx:PI,ry:-a});put('glow','box',x,y+.2,z,.14,.02,.03,'#c060ff',{ry:-a,k:2.4})}pooled(p.x,p.y,.7,'#a040ff',.45);put('glow','hair',p.x,.06,p.y,.95,.95,2,'#c060ff',{rx:PI/2,k:1.2})},
  'Leech Chapel'(t,ry,s,k){put('glow','orb',t.x,1.65*s,t.y,.1+.03*Math.sin(k*3),.13,.1,'#c8ff60',{k:1.4})},
  'Steam Engine'(t,ry,s,k){const f=Math.min(1,(t.loaded||0)/(t.pressure||20));for(let i=0;i<8;i++){const a=i/8*TAU;put(i/8<f?'glow':'metal','orb',t.x+Math.cos(a)*.6,.2,t.y+Math.sin(a)*.6,.07,.07,.07,i/8<f?'#ff7a30':'#6b4a34',{k:2.2})}},
  // The lamp turns with the beam: two bright cones, and the light it throws over the ground.
  'Storm Lighthouse'(t,ry,s,k){if(t.turn===undefined||t.blocked>0)return;const a=t.turn,u=Math.cos(a),v=Math.sin(a),y=1.36*s;for(let i=0;i<3;i++)ribbon([t.x+u*.15,y,t.y+v*.15],[t.x+u*16,.35,t.y+v*16],.1-.03*i,.3+.12*i,0,0,i?'#fff4c8':'#ffc850');for(let i=1;i<12;i++)pooled(t.x+u*i*1.1,t.y+v*i*1.1,.55+.03*i,'#ffd870',.42-.02*i);put('glow','orb',t.x+u*.1,y,t.y+v*.1,.26,.26,.26,'#fff8dc',{k:2.6})}
 }
 // Jade that has slept long enough: one ring and drifting light, then a second ring with turning seals.
 function wake(t){
  const n=t.awake|0;if(n<1)return
  const {x,y:z}=t,k=G.clock,c='#6dffa8',h=muzzle(t)
  put('glow','hair',x,.09,z,1.12,1.12,4,c,{rx:PI/2,k:1.3+.3*Math.sin(k*2+x)});pooled(x,z,.95,'#2fd07a',.3+.15*n)
  ringOf(n>1?4:2,(a,i)=>{const u=x+Math.cos(a)*.6,v=z+Math.sin(a)*.6,y=.45+.08*Math.sin(k*2+i*2);put('metal','box',u,y,v,.09,.15,.025,'#4fb07c',{ord:'YXZ',ry:PI/2-a});put('glow','box',u,y,v,.045,.09,.034,c,{ord:'YXZ',ry:PI/2-a,k:2.4})},k*.6)
  if(n>1){put('glow','hair',x,h+.35,z,.62,.62,4,'#ffe08a',{rx:PI/2+.14*Math.sin(k),ry:.14*Math.cos(k),k:1.8});if(!G.quiet&&Math.random()<.06)spark(x+R(.45),.2,z+R(.45),0,R(.8,.4),0,1.2,.1,.02,'#ffe08a',3.6,0,.4)}
 }

 /* ---------- moving parts ---------- */
 function aimAt(t,x,z){aims.set(t,Math.atan2(x-t.x,z-t.y))}
 const turning=new WeakMap()
 const PET={Fire:'#ff8a2a',Storm:'#b08cff'}
 // Triples whose power fills a circle show it on the ground, charged towers crackle.
 function aura(t){
  if(!t.boost)return // a portrait for the shop
  const {x,y:z}=t,k=G.clock
  if(t.tempered){pooled(x,z,1,'#a77cff',.8);if(h2(Math.floor(k*12),x+z)>.4){const a=h2(Math.floor(k*12),3)*6.28;ribbon([x+Math.cos(a)*.6,.2,z+Math.sin(a)*.6],[x-Math.cos(a+.8)*.4,1.4,z-Math.sin(a+.8)*.4],.04,1,.2,k)}}
  const c=t.bare?'#ffe9b0':t.keep8?'#5aa8c0':t.maw?'#a070ff':t.aloft?'#fff0b0':t.forge?'#ffb060':t.mode==='flood'?'#5fd8ff':t.mode==='garden'?'#8fe07a':t.mode==='mirror'?'#a8ecff':t.mode==='toll'?'#ffd25a':'';if(!c)return
  const r=t.forge?t.forge[0]:(t.range+(t.drawn||0))*(1+(t.boost?.range||0));put('glow','hair',x,.05,z,r*2,r*2,.8,c,{rx:PI/2,k:.55+.12*Math.sin(k*2)})
  if(t.bare||t.aloft)for(let i=0;i<6;i++){const a=i/6*TAU+k*.25;put('glow','shard',x+Math.cos(a)*r,.18,z+Math.sin(a)*r,.07,.24,.07,c,{k:1.8})}
 }
 function pulse(t,dt){G.lift=raised(t);live(t,dt);G.lift=0}
 function live(t,dt){
  const {x,y:z,level:l=1}=t,q=G.quiet,k=G.clock,ph=x*1.7+z*2.3,s=size(t)
  // Level IV: a crown of shards circles the head.
  if(l>3&&!(t.blocked>0)){const c=INK[t.element][2],h=muzzle(t)+.42;ringOf(6,a=>put('glow','shard',x+Math.cos(a)*.36,h+.05*Math.sin(k*2+a*2),z+Math.sin(a)*.36,.08,.26,.08,c,{k:2.6}),k*.8+ph);put('glow','ring',x,h-.06,z,.78,.78,.2,'#ffd27a',{rx:PI/2,k:1.6})}
  if(LIVELY.has(t.element)||own(t)){
   const m=mark(t),since=G.clock-m.at,yaw=yawOf(t,dt);body(t,yaw,since)
   if(t.blocked>0){put('ice','crystal',x,.02,z,1.05,1.7,1.05,'#a8dcff',{k:.8});return}
   wake(t)
   if(own(t)){if(t.tempered||t.triple)aura(t);return great(t,dt,yaw,since,m)}
   if(t.damage){const c=INK[t.element][2],at=mouth(t);if(!t.spell)charge(t,m,c,at,.8);if(since<.09&&t.mode!=='pulse'){const f=.34*(1-since/.09);put('glow','orb',...at,f,f,f,c,{k:3.6})}}
  }
  if(t.blocked>0){put('ice','crystal',x,.02,z,1.05,1.7,1.05,'#a8dcff',{k:.8});return}
  if(t.tempered)aura(t)
  if(t.site){
   const c=INK[t.element][2]
   ringOf(l,(a)=>put('glow','shard',x+Math.cos(a)*.46,.95+.06*Math.sin(k*2+a),z+Math.sin(a)*.46,.07,.15,.07,c,{k:2.4}),k*1.4+ph)
   pooled(x,z,.85,c,.16)
   if(t.model==='Beacon'){put('glow','orb',x,1.12,z,.3,.34,.3,'#ffe27a',{k:2.8});if(!q&&Math.random()<dt*9)spark(x+R(.08),1.12,z+R(.08),R(.05),R(.9,.5),R(.05),.6,.34,.1,'#ffd25a',1.6,1,.6,.4)}
   if(t.model==='Magma Vent'&&!q&&Math.random()<dt*7)spark(x+R(.1),.62,z+R(.1),R(.1),R(1,.5),R(.1),.7,.36,.2,'#ff7a22',1.3,1,.7,.4)
   if(!q&&['Spore Bed','Catalyst','Plague Cart'].includes(t.model)&&Math.random()<dt*4)spark(x+R(.3),.6,z+R(.3),R(.1),R(.4,.1),R(.1),R(1.4,.8),.1,.04,'#b8ff50',2.6)
   if(!q&&['Static Field','Relay','Lightning Rod'].includes(t.model)&&h2(Math.floor(k*11),ph)>.7){const a=h2(Math.floor(k*11),2)*6.28;ribbon([x,t.model==='Lightning Rod'?1.7:.86,z],[x+Math.cos(a)*.42,.4,z+Math.sin(a)*.42],.03,.8,.12,k+ph)}
   if(t.model==='Geyser'&&!q&&Math.random()<dt*10)spark(x+R(.05),1,z+R(.05),R(.5),R(1.4,.7),R(.5),R(.8,.5),.14,.06,'#bfefff',1.6,0,.6,-4)
   if(t.model==='Rainmaker'&&!q&&Math.random()<dt*9)spark(x+R(.3),1.1,z+R(.3),0,-2.2,0,.4,.06,.03,'#a0e4ff',2,0,.1)
   if(t.model==='Weir'){aura(t);if(!q&&Math.random()<dt*7)spark(x+R(.25),.3,z+.2,R(.2),R(.5,.2),R(.4,.1),.6,.2,.35,'#d0f4ff',.7,2,1,-1)}
   if(t.model==='Bonsai Garden'){aura(t);if(!q&&Math.random()<dt*2)spark(x+R(.3),.95,z+R(.3),R(.15),-.18,R(.15),2.2,.08,.06,'#ffb8d8',1.3)}
   if(t.model==='Mirror Lake'){aura(t);put('glow','orb',x,.68,z-.09,.5,.5,.02,'#a8ecff',{k:.5+.3*Math.sin(k*2)})}
   if(t.model==='Toll Gate')aura(t)
   if(t.model==='Old Master'&&!q&&Math.random()<dt*4){const a=R(PI);spark(x+Math.cos(a)*.5,.2,z+Math.sin(a)*.5,-Math.sin(a)*.5,R(.5,.2),Math.cos(a)*.5,1.2,.1,.02,'#8dffb8',2.6,0,.6)}
   if(t.model==='Scales of Fate')put('glow','orb',x+.4,.62+.03*Math.sin(k*2),z,.1,.1,.1,'#b8ffd0',{k:2.4})
   if(t.model==='Vortex')for(let i=0;i<3;i++)put('glow','ring',x,.5+i*.2,z,.3+i*.16,.3+i*.16,.3,'#a8fff0',{rx:PI/2+.15*Math.sin(k*3+i),k:.9})
   return
  }
  if(!t.damage)return
  const y=muzzle(t),b=1+.14*Math.sin(k*7+ph)+.06*Math.sin(k*17+ph)
  let yaw=turning.get(t)??.6;const want=aims.get(t)??.6;let d=((want-yaw+PI)%TAU+TAU)%TAU-PI;yaw+=d*Math.min(1,dt*12);turning.set(t,yaw)
  const fx=Math.sin(yaw),fz=Math.cos(yaw),at=(mat,sh,a,h,f,w,hh,dd,c,o={})=>put(mat,sh,x+(a*fz+f*fx)*s,y+h*s,z+(f*fz-a*fx)*s,w*s,hh*s,dd*s,c,{ord:'YXZ',...o,ry:yaw+(o.ry||0)})
  switch(t.element){
  case 'Fire':
   pooled(x,z,1.05*s,'#ff4a10',.26*b)
   if(!q&&Math.random()<dt*(11+4*l))spark(x+R(.13),.9*s,z+R(.13),R(.08),R(1,.6),R(.08),R(.62,.38),.42*s,.1,'#ff7a20',1.05,1,.6,.4)
   if(!q&&Math.random()<dt*2.2)spark(x+R(.12),1*s,z+R(.12),R(.3),R(1.5,.7),R(.3),R(1.2,.6),.07,.03,'#ffb457',5);break
  case 'Storm':{const h=y-.06
   put('glow','orb',x,h,z,.2*s*b,.2*s*b,.2*s*b,'#c9a6ff',{k:3.2});pooled(x,z,.95*s,'#7a4dff',.3*b)
   const st=Math.floor(k*14+ph);if(h2(st,ph)>.52){const a=h2(st,1)*6.28;ribbon([x,h,z],[x+Math.cos(a)*.3*s,h-(.1+h2(st,2)*.55)*s,z+Math.sin(a)*.3*s],.035*s,.75,.12,st+ph)}break}
  case 'Frost':
   ringOf(l+1,(a,i)=>put('ice','shard',x+Math.cos(a)*.4*s,.86*s+.08*Math.sin(k*1.6+i*2+ph),z+Math.sin(a)*.4*s,.11*s,.25*s,.11*s,'#bdefff',{ry:a}),k*.8+ph);pooled(x,z,s,'#2c9cf0',.3)
   if(!q&&Math.random()<dt*3)spark(x+R(.32),.35,z+R(.32),R(.14),R(.2,.03),R(.14),R(1.7,1),.42,.72,'#5aa9d8',.12,0,.8)
   if(!q&&Math.random()<dt*2.6)spark(x+R(.3),R(1.2,.3)*s,z+R(.3),0,R(.12,-.1),0,R(.8,.4),.13,.02,'#d9f6ff',3);break
  case 'Steel':G.model('ballista',x,.13+.99*s*(l>2||t.big||t.ultimate?1:1.04),z,s*(l>2||t.big||t.ultimate?1.12:.98),{ry:yaw});break
  case 'Venom':
   put('glow','orb',x,y-.16*s,z,.2*s*b,.24*s*b,.2*s*b,'#a8ff2c',{k:2});pooled(x,z,s,'#6fd81c',.26*b)
   if(!q&&Math.random()<dt*5)spark(x+R(.18),.7*s,z+R(.18),R(.12),R(.55,.2),R(.12),R(1.3,.7),.12,.05,'#b8ff44',2.8,0,1)
   if(!q&&Math.random()<dt*1.6)spark(x+R(.2),.4,z+R(.2),R(.2),R(.25,.1),R(.2),1.8,.5,1,'#2f4a16',.5,2,1);break
  case 'Arcane':
   put('ice','shard',x,y-.12*s+.04*Math.sin(k*2+ph),z,.3*s,.56*s,.3*s,'#d088ff',{ry:k});put('glow','shard',x,y-.12*s+.04*Math.sin(k*2+ph),z,.15*s,.32*s,.15*s,'#ffd0ff',{ry:k,k:2.6})
   for(let i=0;i<2;i++)put('metal','ring',x,y-.12*s,z,(.6+.14*i)*s,(.6+.14*i)*s,.5*s,i?'#e8bc5c':'#c89aff',{rx:k*(i?.8:-1.1)+ph,ry:k*.6+i*1.5})
   pooled(x,z,s,'#b040ff',.26);if(!q&&Math.random()<dt*4)spark(x+R(.4),y-R(.5,.1),z+R(.4),0,R(.4,.1),0,R(1,.5),.09,.02,'#f0a8ff',4);break
  case 'Stone':{const h=y-.12*s+.05*Math.sin(k*1.8+ph)
   G.model('rock1',x,h,z,.5*s,{ry:k*.4,rx:.2,ink:'#b09a78'});put('glow','orb',x,h-.2*s,z,.16*s,.06*s,.16*s,'#ff9a30',{k:2})
   ringOf(2+l,(a,i)=>G.model('rock'+i%3,x+Math.cos(a)*.42*s,h-.1+.06*Math.sin(k*2+i),z+Math.sin(a)*.42*s,.15*s,{ry:a*2,ink:'#8a775f'}),k*.9+ph);pooled(x,z,.9*s,'#ff9a30',.2);break}
  case 'Light':{const h=.2+1.02*s*1.22
   put('glow','orb',x,h,z,.27*s*b,.27*s*b,.27*s*b,'#fff0b0',{k:3});ringOf(4,a=>put('glow','box',x+Math.sin(a)*.5*s,h+Math.cos(a)*.5*s,z,.025*s,.34*s,.02,'#ffe28a',{rz:-a,k:1.6}),k*.5);pooled(x,z,1.15*s,'#ffcf5a',.34)
   if(!q&&Math.random()<dt*4)spark(x+R(.3),h+R(.3),z+R(.3),R(.1),R(.35,.1),R(.1),1.1,.1,.02,'#ffe9a0',4);break}
  case 'Shadow':{const h=y-.22*s
   put('stone','orb',x,h,z,.34*s*b,.34*s*b,.34*s*b,'#07030c');put('glow','ring',x,h,z,.52*s,.52*s,.6,'#c04cff',{rx:1.2+.3*Math.sin(k),ry:k*.7,k:2.2});pooled(x,z,1.05*s,'#7a20d8',.36)
   if(!q&&Math.random()<dt*8){const a=R(PI);spark(x+Math.cos(a)*.6,h+R(.3),z+Math.sin(a)*.6,-Math.cos(a)*.9,0,-Math.sin(a)*.9,.6,.14,.03,'#c070ff',2.6)}
   if(!q&&Math.random()<dt*2)spark(x+R(.2),.3,z+R(.2),R(.2),.3,R(.2),1.6,.5,1,'#150a1e',1,2,1);break}
  case 'Water':{const h=y-.12*s
   put('glow','orb',x,h+.03*Math.sin(k*2+ph),z,.13*s*b,.15*s*b,.13*s*b,'#c8f8ff',{k:2.4});pooled(x,z,s,'#2fb0e0',.32)
   ringOf(3,(a,i)=>put('ice','orb',x+Math.cos(a)*.3*s,h+.08*Math.sin(k*2+i*2),z+Math.sin(a)*.3*s,.09*s,.09*s,.09*s,'#8fe4ff',{k:.4}),k*1.3+ph)
   if(!q&&Math.random()<dt*8){const a=R(PI);spark(x+Math.cos(a)*.24*s,.85*s,z+Math.sin(a)*.24*s,Math.cos(a)*.3,-.5,Math.sin(a)*.3,.5,.1,.05,'#b8f0ff',1.8,0,.4,-3)}
   if(!q&&Math.random()<dt*2)spark(x+R(.3),.3,z+R(.3),R(.1),.15,R(.1),1.2,.35,.7,'#a8d8e8',.3,2,1);break}
  case 'Jade':{const h=y+.14*s
   put('glow','orb',x,h,z,.09*s*b,.11*s*b,.09*s*b,'#b8ffd0',{k:2.6});pooled(x,z,s,'#2fd07a',.26)
   for(let i=0;i<7;i++){const a=k*1.4+ph-i*.32,f=1-i/9;put(i?'metal':'glow','orb',x+Math.cos(a)*.5*s,(.75+.12*Math.sin(k*2-i*.5))*s,z+Math.sin(a)*.5*s,.12*f*s,.1*f*s,.12*f*s,i?'#4fb07c':'#c8ffd8',i?{}:{k:2})}
   if(!q&&Math.random()<dt*2.5)spark(x+R(.35),R(1,.4)*s,z+R(.35),0,R(.3,.1),0,1.3,.09,.02,'#ffdf8a',3);break}
  case 'Wind':
   for(let i=0;i<2;i++)put('glow','hair',x,.2+(.5+.45*i)*s,z,(.9-.2*i)*s,(.9-.2*i)*s,3,'#a0fff0',{rx:PI/2+.24*Math.sin(k*2.2+i*2),ry:.24*Math.cos(k*2.2+i),k:1.3})
   pooled(x,z,.95*s,'#3fd0c0',.2)
   if(!q&&Math.random()<dt*7){const a=R(PI);spark(x+Math.cos(a)*.45,R(1.2,.3)*s,z+Math.sin(a)*.45,-Math.sin(a)*1.3,.25,Math.cos(a)*1.3,.7,.12,.03,'#c8fff4',2.4,0,1)}
  }
  if(t.triple){aura(t);const h=y+.5;put('metal','ring',x,h,z,.42,.42,.8,'#ffcf5a',{rx:PI/2+.12*Math.sin(k*2)});ringOf(3,(a,i)=>put('glow','shard',x+Math.cos(a)*.3,h+.06,z+Math.sin(a)*.3,.15,.34,.15,INK[t.chain[i]][2],{ry:k,k:2.6}),k*.9);pooled(x,z,1.3,'#ffc850',.26)}
  if(t.ultimate||t.triple)put('glow','hair',x,y*.6,z,1.5,1.5,3,INK[t.element][2],{rx:PI/2+.2,ry:.3*Math.sin(k),k:1.6})
 }
 return {structure,pulse,aimAt,mouth}
}
