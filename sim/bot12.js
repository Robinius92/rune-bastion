const fs=require('fs'),vm=require('vm')
const mode=process.argv[2]||'aim',N=+(process.argv[3]||1),vet=process.argv[4]==='vet'
const ctx={console};ctx.globalThis=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync((process.env.RB||'game')+'/game.js','utf8'),ctx);const Rune=ctx.Rune
const smart=!/naive|spam/.test(mode)
// Richtung auf Stufe III: SIDE=0 heutige, SIDE=1 neue, sonst je Partie und Turmsorte ausgelost
const side78=(g,t)=>!g.forks?.(t)?undefined:/^[01]$/.test(process.env.SIDE||'')?+process.env.SIDE:((g.seed>>>3)+[...t.id].reduce((n,c)=>n*31+c.charCodeAt(0)>>>0,7))%7%2
const cov={}
function cover(g,x,y,r,near=0){const k=[g.map,!!g.detour,x,y,r.toFixed(2),near].join();if(k in cov)return cov[k];let s=0;for(const p of g.pathSet){const [a,b]=p.split(',').map(Number),d=Math.hypot(a-x,b-y);if(d<=r&&d>=near)s++}return cov[k]=s}
function spot(g,t){let best=null,bs=-1;for(let x=0;x<17;x++)for(let y=0;y<11;y++){if(g.pathSet.has(x+','+y)||g.barred?.has(x+','+y)||g.towers.some(a=>a.x===x&&a.y===y))continue
 let s;if(t.aura||t.garden||t.mode==='mirror'||t.insight)s=g.towers.filter(a=>a.damage&&Math.hypot(a.x-x,a.y-y)<=(t.insight?2.2:t.range)&&!(t.aura&&g.towers.some(b=>b.id===t.id&&Math.hypot(b.x-a.x,b.y-a.y)<=b.range))).reduce((n,a)=>n+a.spent,0);else if(t.gold||t.ward||t.bless||t.global||t.mode==='pet')s=10-cover(g,x,y,2);else{s=cover(g,x,y,t.range,t.near||0);if(smart)s*=1+.8*g.towers.reduce((n,b)=>n+(b.aura&&Math.hypot(b.x-x,b.y-y)<=b.range?.2:0),0)+(t.pack?.25*g.towers.filter(b=>b.id===t.id&&Math.hypot(b.x-x,b.y-y)<1.6).length:0)}
 if(smart&&Rune.adepts&&t.element==='Stone'){const n=g.towers.filter(b=>b.element==='Stone'&&Math.hypot(b.x-x,b.y-y)<1.6);if(n.length)s=s*(Math.max(...n.map(b=>b.bastion||1))<4?1.3:1.1)+.5;if(process.env.AVOID&&n.length)s*=.3}
 if(smart&&Rune.curseAt&&t.element==='Steel'&&t.damage){let n=0;for(const k of g.pathSet){const [a,b]=k.split(',').map(Number);if(Math.hypot(a-x,b-y)<=(t.range||2)&&g.towers.some(q=>q.element==='Steel'&&q.damage&&Math.hypot(q.x-a,q.y-b)<=q.range&&(x-a)*(q.x-a)+(y-b)*(q.y-b)<=-.5*Math.hypot(x-a,y-b)*Math.hypot(q.x-a,q.y-b)))n++}s*=1+Math.min(.3,n*.05)}
 if(smart&&Rune.curseAt&&t.element==='Light'){let n=0;for(const q of g.towers)if(q.element==='Light'){const d=Math.hypot(q.x-x,q.y-y);if((q.x===x||q.y===y||Math.abs(q.x-x)===Math.abs(q.y-y))&&d>1&&d<=4.3){const u=Math.sign(x-q.x),v=Math.sign(y-q.y),m=Math.max(Math.abs(q.x-x),Math.abs(q.y-y));for(let i=1;i<m;i++)if(g.pathSet.has((q.x+u*i)+','+(q.y+v*i))){n++;break}}}s=s*(1+.2*Math.min(3,n))+n}
 if(smart&&g.hue==='colorful'&&t.damage){const own=t.chain||[t.element],n=new Set(g.towers.filter(b=>Math.hypot(b.x-x,b.y-y)<1.6).flatMap(b=>b.chain).filter(el=>!own.includes(el))).size;s*=1+.12*Math.min(2,n)}
 if(s>bs){bs=s;best=[x,y,s]}}return best}
// expected value of a tower against the coming waves. 6.4: gleiche Auren zählen nicht doppelt, Hallentürme so hoch wie ihr gemessener Schaden je Gold, breiter gemischt
function worth(g,t,lvl=1){
 if(t.ward)return g.wave>4&&!g.towers.some(a=>a.ward)?.6:0
 if(t.toll)return g.wave<24&&g.wave>1&&!g.towers.some(a=>a.toll)?.8:0
 if(t.garden){const p=spot(g,t);return p&&g.wave<28?p[2]*.25/t.cost*.7:0}
 if(t.mode==='mirror'||t.insight){const p=spot(g,t);return p?p[2]*(t.insight?.3:.22)/t.cost*.9/(1+g.towers.filter(a=>a.id===t.id).length):0}
 if(t.flood)return g.towers.some(a=>a.id===t.id)?.1:.4
 if(t.weigh)return g.wave>10?(g.towers.some(a=>a.id===t.id)?.2:.7):.3
 if(t.gold)return g.wave<20&&g.wave>1?1.1:0
 if(t.aura){const p=spot(g,t);return p?p[2]*((t.aura.damage||0)+(t.aura.rate||0)+(t.aura.range||0)*.7)/t.cost*(smart?1:.3)*.9:0}
 if(t.hold||t.mode==='wall')return g.towers.some(a=>a.id===t.id)?.08:.3
 if(t.bless)return g.wave>4&&!g.towers.some(a=>a.bless)?.6:0
 if(t.spell==='devour')return g.towers.filter(a=>a.id===t.id).length<2?.6:.1
 if(t.spell&&!t.damage)return g.towers.some(a=>a.id===t.id)?0:.5
 if(t.rain)return t.damage*8*2.2/t.rate/t.cost
 const fresh=smart&&t.agent&&!g.towers.some(a=>a.agent===t.agent)&&g.towers.some(a=>a.agent)?(process.env.AVOID?.2:1.4):1
 let v=0;for(let w=g.wave+1;w<=g.wave+4;w++){const th=Rune.themeFor(g,w),kinds=th.kind?[th.kind]:['normal','armor','normal','air','shadow'];let k=0
  for(const kd of kinds){const ar=({normal:0,armor:1,air:0,shadow:2})[kd],ok=t.hits==='b'||(kd==='air'?t.hits==='a':t.hits==='g');k+=ok?Rune.armorTable[t.type][ar]*(kd==='air'&&t.airX||1):0}
  k/=kinds.length;if(th.warded&&t.type==='Magic')k*=.33;k+=(t.tox||0)*.8;const dense=th.n>1.5?1.6:1
  if(t.ley)k*=1.5;if(t.charge)k*=1.2;if(t.opener)k*=1.3;if(t.mode==='grave')k*=.5;if(t.spell&&!t.rain)k*=({lava:3.2,freeze:3,cloud:13,hole:16,boulder:4,twister:5,creep:7,erupt:8,roam:16,orb:26,geyser:2.4,surf:4,downpour:60,dragon:9})[t.spell]||1;if(t.squad)k*=2;if(t.arms)k*=3;if(t.surge)k*=2;if(t.patina)k*=1.15;if(t.link||t.rail||t.verdict||t.reap)k*=1.8;if(t.sink||t.hasten||t.pyre)k*=2;if(t.charged||t.rally||t.detonate||t.feathers)k*=1.4;if(t.thralls)k*=1.6;if(t.drag)k*=1.5;if(t.shatter)k*=1.6;if(t.plague)k*=1.5;k*=1+((t.splash?t.splash[1]*2*t.splash[0]:0)+(t.chain2?t.chain2[0]*t.chain2[1]*.7:0)+(t.pierce?t.pierce[0]*t.pierce[1]*.5:0)+(t.multi?(t.multi-1)*.7:0)+(t.jets?1.2:t.mode==='pulse'?2*t.range/1.7:0)+(t.flame?1.3:0)+(t.fan?1.6:0)+(t.leaps?1.2*t.chain2[1]-t.chain2[0]*t.chain2[1]*.1:0)+(t.glint?t.glint[0]*t.glint[1]*.35:0)+(t.spill?.4:0)+(t.stomp?.6:0))*dense
  if(t.slow)k*=1.3;if(t.mark||t.crack||t.notch)k*=1.25;if(t.vsMark)k*=1.6;if(t.vsSlow)k*=1.3;if(t.vsTox)k*=1.3;if(t.ramp)k*=1+t.ramp[1]*.4;if(t.exec)k*=1.15;if(t.feast)k*=1.5;if(w%5===0&&t.bossX)k*=t.bossX;v+=k/(w-g.wave)}
 // Flieger kommen ab Welle 10: ein Drittel des Goldes soll sie treffen können
 if(smart&&g.wave>5&&t.hits!=='g'){const f=g.towers.filter(a=>a.damage),sum=l=>l.reduce((n,a)=>n+a.spent,0);if(sum(f.filter(a=>a.hits!=='g'))<sum(f)*.35)v*=2}
 for(const k in EXTRA)if(t[k])v*=EXTRA[k]
 if(PAIR&&t.name===PAIR)v*=2.5
 // OWN=2: der Bot baut die Türme der eigenen Schule doppelt so gern (wide)
 if(process.env.OWN&&t.element===g.gov[1]&&!t.hybrid&&!t.ultimate)v*=+process.env.OWN
 if(t.triple)v*=1.6;if(t.ultimate)v*=2.6;v*=fresh;return v/2*t.damage/t.rate*Math.min(1.3,(t.global?3.5:t.range||3)/2.7)/t.cost*(t.hall?+(process.env.HALLX||2.5):1)}
// Grob aus node sim/unit65.js mess: was die eigenen Regeln der neuen Zweier zum Schaden beitragen
const EXTRA={tether:1.3,thaw:1.3,swamp:1.3,mirrorfire:1.5,torch:1.6,pressure:1.8,coat:1.6,swords:1.8,ricochet:2,fence:1.3,cairn:1.3,aurora:1.5,shade:1.1,lotus:1.1,sparks:2.4,fortune:1.2,leech:1.2,light:1.2,gargoyles:1.4,sand:1.6,rainbow:1.4,ravens:1.4,phantom:1.7,mill:1.7,armorer:1.5,lode:1.7,zaps:1.9,brook:1.8,gourd:1.7,slab:1.5,trade:1.2,tides:1.6,seal:2,dam:2,storeys:1.5,ship:1.4,elders:1.9,bubble:1.8,kites:1.6,surplus:1.5,plasma:1.5,weather:1.4,angel:1.4,tarry:1.4,keep8:1.4,contact:1.5,maw:1.4,snow:1.6,whisk:1.3,doom:1.4,souls8:1.4,gates:1.5,dusk:1.4,aloft:1.4,forge:1.5}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function plan(g){return g.order}
// FREE=1: drei zufällige Schulen aus allen, davon zwei, die mit der eigenen einen 3er ergeben. Sonst die drei bisherigen.
// PAIR="Old Dam": nur die beiden Klassen dieses Zweiers, der Bot lernt die zweite Schule und baut den Turm gern
const PAIR=process.env.PAIR,pairKey=PAIR&&Object.keys(Rune.hybrids).find(k=>Rune.hybrids[k].name===PAIR).split(' ')
function free(g){const a=g.gov[1],l=shuffle(g.wishList().filter(w=>w.kind==='school').map(w=>w.el)),t=shuffle(Object.keys(Rune.triples).map(k=>k.split(' ')).filter(k=>k.includes(a)))[0].filter(el=>el!==a);if(PAIR){const b=pairKey.find(x=>x!==a);return [b,...shuffle([...new Set([...t,...l])].filter(x=>x!==b)).slice(0,2)]}return [...shuffle(t),l.find(el=>!t.includes(el))]}
// Wanderer: HUE=dark, bright oder colorful, sonst ausgelost. Zwei Elemente und ihre Hallen zuerst, nach Möglichkeit mit einem 3er
const wander18=g=>Rune.wanders?.(g.gov)
function order18(g){const all=Object.keys(Rune.elements),D=Rune.darkSide,hue=process.env.HUE||['dark','bright','colorful'][Math.floor(Math.random()*3)],side=el=>D.includes(el)?'dark':'bright'
 const fit=l=>Rune.hueOf(l)===hue,tri=shuffle(Object.keys(Rune.triples).map(k=>k.split(' ')).filter(k=>hue==='colorful'||fit(k)))[0];let l;do l=[...shuffle(tri),shuffle(all.filter(el=>!tri.includes(el)))[0]];while(!fit(l))
 const s=x=>'school:'+x,h=x=>'hall:'+x,G=k=>k==='Fire'||k==='Stone';if(G(l[0])&&G(l[1]))[l[1],l[2]]=[l[2],l[1]]
 return [s(l[0]),s(l[1]),h(l[0]),h(l[1]),...shuffle([s(l[2]),s(l[3]),h(l[2]),h(l[3]),'ultimate','champion','path'])]}
function makeOrder(g){if(wander18(g))return order18(g);const [n,a]=g.gov,[b,c,d]=process.env.FREE?free(g):g.gov.slice(2,5),first=[a,b,c,d][g.plan%4],s=x=>'school:'+x,h=x=>'hall:'+x
 const rest=shuffle([...[b,c,d].filter(x=>x!==first).map(s),h(b),h(c),h(d),'ultimate','champion','path'])
 // sensible humans get the main hall early
 const G=k=>k==='Fire'||k==='Stone';if(G(a)&&process.env.RB!=='rb551'){const air=shuffle([b,c,d].filter(x=>!G(x)))[0],x=G(first)?air:first;return g.plan%2?[s(x),h(a),...rest.filter(r=>r!==s(x)&&r!==h(a))]:[h(a),s(x),...rest.filter(r=>r!==s(x)&&r!==h(a))]}
 return first===a?[h(a),...rest]:[s(first),h(a),...rest]}
function spend(g,used){
 while(g.cross?.length)g.walk(g.cross[Math.floor(Math.random()*g.cross.length)])
 if(g.offer.length){const i=[3,11,2,1,10,6,7,8,5,4,9,0].find(i=>g.offer.includes(i)&&(i!==2||g.lives>12))??g.offer[0];g.pick(i)}
 if(!mode.includes('nowood'))for(const id of plan(g)){if(g.wood<1)break;if(id==='ultimate'&&g.wood===1&&(wander18(g)?g.halls.length>1:g.halls.includes(g.gov[1]))&&!g.wishes.includes('ultimate'))break;if(g.wishError(id))continue;if(id.startsWith('hall:')){const p=shuffle(g.hallOffer(id.slice(5)).map(t=>t.id)).slice(0,2);g.wish(id,p)}else g.wish(id)}
 for(let k=0;k<80;k++){
  const opts=[]
  for(const t of g.types){if(g.lockReason(t))continue;/* FEW=6: höchstens so viele Grundtürme der eigenen Schule (tall) */if(process.env.FEW&&t.element===g.gov[1]&&!t.hybrid&&!t.ultimate&&g.towers.filter(a=>a.element===t.element&&!a.hybrid&&!a.ultimate).length>=+process.env.FEW)continue;const same=g.towers.filter(a=>a.id===t.id).length;let v=worth(g,t);if(mode.includes('spam'))v=t.id===g.gov[1]+'0'?1:0;else if(!smart)v=t.damage?1/(1+same):0;else v*=1/(1+(+process.env.SAME||.5)*same);const dear=g.priceOf?g.priceOf(t)/t.cost:1;opts.push({t,cost:t.cost*dear,v:v/dear})}
  for(const t of g.towers)if(t.level<(Rune.topOf&&!process.env.NOIV?Rune.topOf(t):3)){const b=g.blueprint(t.id),gain=[.9,1.3,+(process.env.IV||2.6)][t.level-1]/[1.1,1.9,4][t.level-1];let v=(smart?worth(g,b)*+(process.env.UP||1):.7)*gain*(g.towers.filter(a=>a.damage).length>9+g.wave*.35?1.5:.9);if(t.aura)v*=.4;opts.push({up:t,cost:g.upgradeCost(t),v})}
  opts.sort((a,b)=>b.v-a.v);const o=opts[0];if(!o||o.cost>g.gold){const c=opts.find(o=>o.cost<=g.gold);if(!c||(o&&o.cost<g.gold*2.2&&g.wave>3&&c.v<o.v*.6))break;if(c.up){g.upgrade(c.up,side78(g,c.up));used[c.up.name+'↑']=(used[c.up.name+'↑']||0)+1}else{const p=spot(g,c.t);if(!p||!g.build(c.t.id,p[0],p[1]))break;used[c.t.name]=(used[c.t.name]||0)+1}continue}
  if(o.up){g.upgrade(o.up,side78(g,o.up));used[o.up.name+'↑']=(used[o.up.name+'↑']||0)+1}else{const p=spot(g,o.t);if(!p||!g.build(o.t.id,p[0],p[1]))break;used[o.t.name]=(used[o.t.name]||0)+1}
 }}
const best=(g,r)=>{let b=null,n=0;for(const e of g.enemies){if(e.hp<=0)continue;let k=0;for(const a of g.enemies)if(a.hp>0&&Math.hypot(a.x-e.x,a.y-e.y)<=r)k+=a.hp;if(k>n){n=k;b=e}}return b}
const runs=[],waves=[],used={},dmg={}
for(let i=0;i<N;i++)for(let gi=0;gi<Rune.govs.length;gi++)for(let m=+(process.env.M0||0);m<(+process.argv[8]||6);m++){if(process.env.MAPS&&!process.env.MAPS.includes(m))continue;if(process.argv[7]&&!process.argv[7].split(',').includes(String(gi)))continue;if(PAIR&&!pairKey.includes(Rune.govs[gi][1]))continue;
 const g=new Rune.Game(Rune.govs[gi],vet);if(process.env.ASC)g.climb(+process.env.ASC);Rune.setupMap(g,m);g.adventure=true;g.classic=mode.includes('classic');g.plan=(+(process.argv[5]||0)+gi+m+i)%4;g.order=makeOrder(g);let re=0
 let pot=0,last=null;const EC=+(process.env.ECHO||0),SH=+(process.env.SHARE||1)
 while(!g.done){if(EC&&g.buyEcho&&g.wave>=EC&&!g.echo){pot=Math.min(g.gold,pot+(last===null?0:Math.max(0,g.gold-last))*SH);if(pot>=5000&&g.buyEcho()){pot=0;g.bought=g.wave+1}g.gold-=pot;spend(g,used);g.gold+=pot;last=g.gold}else spend(g,used);if(mode.includes('pact')){const o=g.pactOffer();if(o.length)g.takePact(o[g.wave%o.length].id)}
  (g.log??=[]).push([g.wave+1,Math.round(g.gold),g.towers.length,g.towers.reduce((n,t)=>n+t.spent,0),g.towers.filter(t=>t.level>=3).length,new Set(g.towers.map(t=>t.id)).size,g.towers.filter(t=>t.level>3).length,g.towers.filter(t=>t.chain?.includes(g.gov[1])).length]);const b=g.lives,t0=g.elapsed;if(!g.start())throw Error('stuck '+g.wave);const w=g.wave,pact=g.pact
  for(let k=0;g.active&&k<20000;k++){g.tick(.05);re+=.05;if(re>1.5&&g.enemies.length>4){re=0;if(mode.includes('aim')){if(!g.casted&&g.mana>=70)g.cast();for(const el of g.unlocked)if(!g.strikeError(el)){const e=best(g,Rune.strikes[el].radius);if(e){g.castAt(el,e.x,e.y);break}}}}}
  if(g.active)throw Error('endless wave '+w)
  waves.push({w,lost:b-g.lives,th:Rune.themeFor(g,w).id,time:g.elapsed-t0,dead:g.result==='lost',gold:g.gold,pact})}
 for(const t of g.towers)dmg[t.name]=(dmg[t.name]||[0,0]).map((v,i)=>v+(i?t.spent:t.dealt||0))
 runs.push({hue:g.hue,schools:g.unlocked,titles:g.titles,named:g.towers.filter(t=>t.title6).map(t=>[t.title6,t.name,t.level,t.triple?3:t.hybrid?2:t.ultimate?4:1]),all:g.towers.filter(t=>t.damage||t.tox).map(t=>[t.name,Math.round(t.dealt||0),t.spent,t.level]),log:g.log,leaks:g.result==='lost'?g.leaks:null,way:g.gov[0]+g.way,deeds:(g.deeds||[]).map(i=>g.gov[0]+g.way+i),hyb:Object.fromEntries(g.towers.filter(t=>t.hybrid&&!t.triple).map(t=>[t.name,Math.round((t.dealt||0)/t.spent)])),tri:g.towers.filter(t=>t.triple).length,ult:g.towers.some(t=>t.ultimate),triD:g.towers.filter(t=>t.triple).map(t=>[t.name,Math.round(t.dealt/t.spent)]),first:g.gov[1+g.plan%4],picks:Object.values(g.picks).map(p=>p.map(x=>g.blueprint(x).name)),gi,m,w:g.wave,bought:g.bought||0,won:g.result==='won',lives:g.lives,plan:g.plan,n:g.towers.length})}
require('fs').writeFileSync(process.argv[6],JSON.stringify(runs))
