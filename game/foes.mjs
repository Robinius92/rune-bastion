// Enemies, bosses, summoned allies.
import {R} from './gfx.mjs'
import {INK} from './towers.mjs'
const PI=Math.PI
const ROLE={Healer:'#6dff90',Shield:'#8fe4ff',Cloak:'#8a7ab0',Splitter:'#ffb672',Ward:'#c08cff',Summoner:'#d07cff',Berserker:'#ff5038',Elemental:'#ffffff',Drummer:'#ffb03a',Carrier:'#ffd84a'}
export function createFoes(G){
 const {put,pooled,spark}=G,yaws=new WeakMap(),spots=new WeakMap()
 function rig(x,z,yaw,l,h,tint){
  const cs=Math.cos(yaw),sn=Math.sin(yaw)
  return (mat,sh,a,y,b,w,hh,d,c,o={})=>put(mat,sh,x+(a*cs+b*sn)*l,h+y*l,z+(b*cs-a*sn)*l,w*l,hh*l,d*l,c,{ord:'YXZ',tint:mat==='glow'?null:tint,...o,ry:yaw+(o.ry||0)})
 }
 const two=f=>{f(-1);f(1)}
 const eyes=(B,y,b,c,w=.06,g=.075)=>two(d=>B('glow','orb',d*g,y,b,w,w*.7,w*.6,c,{k:3.2}))
 const legs=(B,st,w,h,c,g=.12)=>two(d=>B('stone','box',d*g,h/2,st*d*.12,w,h,w*1.15,c,{rx:-st*d*.5}))
 const KIND={normal:['raider',1.08],armor:['brute',1.02],air:['drake',1],shadow:['wraith',1.06]}
 const BOSS=[null,['colossus',1.12],['spider',1.05],['frostking',1.06],['reaper',1.06],['storm',1.12],['minotaur',1.04],['twinlord',1.04],['nameless',.98]]
 function bar(e,x,y,z,w,ang){
  const f=Math.max(.001,e.hp/e.max);if(f>.995&&e.kind!=='boss')return
  const c=f>.55?'#8fe05a':f>.25?'#ffc23a':'#ff5a3a',dx=w*(1-f)/2
  put('glow','box',x,y,z,w+.05,.09,.05,'#120808',{ry:ang});put('glow','box',x-dx*Math.cos(ang),y+.012,z+dx*Math.sin(ang),w*f,.055,.07,c,{ry:ang,k:1.15})
 }
 // A longship: clinker hull, dragon head, striped sail and its crew behind a row of shields.
 function ship(e,g,dt,ang){
  const x=e.x,z=e.y,k=G.clock,sway=.05*Math.sin(k*1.6+e.id),tint=e.poisonTime>0?'#8fe030':null,B=rig(x,z,-PI/2,1.25,.02+.03*Math.sin(k*2+e.id),tint),w='#6e4a30',d='#40281c'
  for(let i=-3;i<4;i++){const u=i/3,b=.4-.15*u*u;B('stone','box',0,.1+.07*u*u,i*.19,b,.2,.21,w);two(q=>B('stone','box',q*b*.52,.22+.1*u*u,i*.19,.05,.12,.21,d,{rz:-q*.25}))}
  B('stone','claw',0,.2,.66,.6,.75,.45,d,{ry:PI/2});B('stone','claw',0,.2,-.66,.55,.65,.45,d,{ry:-PI/2});eyes(B,.84,.52,'#ffb040',.05,.05)
  for(let i=-2;i<3;i++)two(q=>B('metal','orb',q*.23,.26,i*.2,.05,.17,.17,i%2?'#a83a2a':'#c8b070'))
  B('stone','tube',0,.75,.02,.05,1.15,.05,'#5a3c28');B('stone','box',0,1.22,.05,.95,.04,.04,'#5a3c28')
  for(let i=0;i<5;i++)B('hide','box',(i-2)*.18,.88,.1+.06*Math.cos((i-2)*.8)+.02*Math.sin(k*3+i),.18,.62,.03,i%2?'#e8dcc0':'#a02a24',{lay:5})
  for(let i=0;i<(e.crew||3);i++)G.model('raider',x-(.36-.32*i),.16,z+(i%2?.09:-.09),.5,{ry:-PI/2,phase:k*3+i,swing:.2,idle:1})
  for(let i=-1;i<2;i++)two(q=>B('stone','box',q*.42,.14,i*.24+.05*Math.sin(k*3),.5,.025,.04,'#5a3826',{rz:-q*.35,ry:.25*Math.sin(k*3)}))
  G.shade(x,z,.6,.5);if(!G.quiet&&Math.random()<dt*14)spark(x+R(.2,.5),.06,z+R(.25),R(.4,.2),R(.4,.1),R(.3),R(.7,.3),.14,.4,'#d8f2ff',1,1,1)
  bar(e,x,1.95+sway,z,.9,ang)
 }
 function monster(e,g,dt,ang){
  if(e.ship)return ship(e,g,dt,ang)
  const x=e.x,z=e.y,k=G.clock
  if(g.map===6&&g.land>1){const was=spots.get(e);if(was&&Math.abs(was[0]-x)+Math.abs(was[1]-z)>4&&!G.quiet)for(const [u,v] of [was,[x,z]])for(let i=0;i<7;i++)spark(u+R(.2),R(.8,.2),v+R(.2),R(1.2),R(1.6,.3),R(1.2),R(.5,.3),.13,.02,'#c890ff',4);spots.set(e,[x,z])}
  if(e.morph>0&&e.kind!=='boss'){put('ice','orb',x,.24,z,.46,.36,.42,'#7fc83a');for(const i of [-1,1]){put('glow','orb',x+.12*i,.42,z+.1,.12,.12,.1,'#fffbe0',{k:1});put('stone','orb',x+.12*i,.42,z+.15,.05,.06,.04,'#101010')}return}
  const sort=e.ground||e.kind,boss=sort==='boss',fly=sort==='air',ghost=sort==='shadow',up=e.lift>0?Math.sin(Math.min(1,Math.min(e.lift,Math.max(0,e.high-e.lift))/.45)*PI/2):0
  const j=Math.min(e.route.length-2,Math.max(0,Math.floor(e.p))),[x0,z0]=e.route[j],[x1,z1]=Rune.jumps(e.route[j],e.route[j+1])&&j?[2*x0-e.route[j-1][0],2*z0-e.route[j-1][1]]:e.route[j+1],want=Math.atan2(x1-x0,z1-z0)
  let yaw=yaws.get(e)??want,d=((want-yaw+PI)%(2*PI)+2*PI)%(2*PI)-PI;yaw+=d*Math.min(1,dt*9);yaws.set(e,yaw)
  const l=boss?1.3:e.minion?.68:e.rival?1.85:e.champion?1.42:1.14,st=e.stun>0?0:Math.sin(k*9*Math.min(2,e.speed||1)+e.id),h=(e.sunk>0&&e.sinkAt?-.75*Math.min(1,e.sunk/e.sinkAt):0)+(up?.85*up+.08*Math.sin(k*6+e.id):0)+(fly?(e.flew>0?.12:.62)+.07*Math.sin(k*3+e.id):ghost?.1+.05*Math.sin(k*3+e.id):Math.abs(st)*.03)
  if(up)yaw+=k*7+e.id
  if(e.fear>0)yaw+=PI
  const tint=e.stone?'#b9b2a4':e.jade?'#4fd08a':e.fear>0?'#c68cff':e.ice?'#7fd0ff':e.stun>0?'#ffe070':e.slow>0?'#7fdcff':e.poisonTime>0?'#8fe030':null,B=rig(x,z,yaw,l,h,tint)
  if(e.veiled&&!(e.revealed||e.seen>0)){pooled(x,z,.5,'#a88cff',.5);put('glow','hair',x,h+.4,z,.7,.7,4,'#a88cff',{rx:PI/2+.3*Math.sin(k*2),ry:k,k:.8});return}
  const [name,big]=(boss?BOSS[Rune.bossNo(g,e)]:KIND[sort])||KIND.normal,s=big*l,soar=name==='storm'
  const ink=e.rival?'#a86a5c':name==='twinlord'?e.id%2?'#ff6a48':'#58b8ff':name==='nameless'?['#c46bff','#c46bff','#7ae4ff','#ff5a44'][e.phase||1]:'#ffffff'
  G.model(name,x,h+(soar?.42:0),z,s,{ry:yaw,phase:k*9*Math.min(2,e.speed||1)+e.id,swing:e.stun>0?0:1,idle:e.stun>0?.15:1,ink,tint,by:.3,rx:fly||soar?.08*Math.sin(k*3+e.id):0,rz:fly||ghost||soar?0:st*.035})
  G.shade(x,z,(boss?.85:fly?.42:.4)*Math.sqrt(l),fly||soar?.3:.55)
  if(name==='reaper')for(let i=0;i<4;i++){const a=k*1.5+i*PI/2;B('glow','orb',Math.sin(a)*.68,.7+.14*Math.sin(a*2),Math.cos(a)*.68,.11,.15,.11,'#7affd0',{k:2})}
  if(name==='nameless')for(let i=0;i<8;i++){const a=i*PI/4+k*.5;B('glow','shard',.86*Math.sin(a),1.25+.86*Math.cos(a),-.34,.08,.3,.07,ink,{rz:-a,k:1.8})}
  if(boss){pooled(x,z,1.4,'#ff3a28',.45);if(!G.quiet&&Math.random()<dt*8)spark(x+R(.5),R(1.2,.1),z+R(.5),R(.1),R(.6,.2),R(.1),R(1.2,.6),.12,.02,'#ff6a40',3)}
  if(ghost&&!G.quiet&&Math.random()<dt*5)spark(x+R(.12),.2,z+R(.12),R(.1),R(.15),R(.1),.9,.36,.6,'#5a30a8',.35,0,1)
  if(e.rival){ // a crown of horns, a torn cape, and one glowing scar for every flight
   two(d=>{B('hide','claw',d*.16,.98,0,.16,.34,.14,'#e8dcc0',{rz:-d*.5});B('metal','orb',d*.3,.76,0,.26,.2,.28,'#4a4650')})
   for(let i=0;i<5;i++)B('hide','box',(i-2)*.1,.44,-.24-.05*Math.sin(k*4+i),.11,.62-.08*(i%2),.025,i%2?'#6e1420':'#8a1c28',{rx:.16+.08*Math.sin(k*4+i),lay:5})
   e.scars.forEach((el,i)=>{const c=Rune.elements[el].color;B('glow','box',(i-1)*.13,.62-.05*i,.25,.035,.34,.02,c,{rz:.5-.2*i,k:3});put('glow','ring',x,.07+.02*i,z,1.1+.18*i,1.1+.18*i,.3,c,{rx:PI/2,k:1.8})})
   pooled(x,z,1.3,'#ff4030',.5)
  }
  else if(e.champion&&!boss){put('metal','ring',x,.05,z,.95,.95,.5,'#ffbf45',{rx:PI/2});B('metal','cone',0,fly?.72:1.08,.02,.2,.16,.2,'#ffcf5a');pooled(x,z,.8,'#ffb030',.4)}
  if(e.steady&&!boss)put('metal','ring',x,.06,z,.8,.8,.4,'#e8c070',{rx:PI/2})
  if(e.warded&&!boss)put('glow','hair',x,h+.45,z,.95,.95,4,'#c08cff',{rx:PI/2+.3,ry:k,k:1.2})
  if(e.mech&&!G.quiet&&Math.random()<dt*3)spark(x+R(.1),h+.8,z+R(.1),0,.5,0,1,.25,.6,'#4a4650',.6,2,1)
  if(e.ice){for(let i=0;i<6;i++){const a=i*1.047+e.id,q=.34*l;put('ice','crystal',x+Math.cos(a)*q,.01,z+Math.sin(a)*q,.24*l,(.5+.28*(i%2))*l,.24*l,'#5aa8d8',{ord:'YXZ',ry:PI/2-a,rx:-.28,k:.6})}pooled(x,z,.8*l,'#4ab8ff',.6)}
  if((e.drag>0||e.leash>0)&&e.hook){const a=[e.hook.x,1.05,e.hook.y],b=[x,h+.45*l,z],n=Math.max(8,Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])*9));for(let i=1;i<n;i++){const f=i/n;put('metal','ring',a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f-.18*Math.sin(f*PI)*Math.min(1,Math.max(e.drag||0,e.leash||0)),a[2]+(b[2]-a[2])*f,.1,.17,.7,'#aab4c0',{ord:'YXZ',ry:Math.atan2(b[0]-a[0],b[2]-a[2])+PI/2,rx:i%2?PI/2:0})}put('metal','spike',x,h+.45*l,z,.14,.34,.14,'#dfe6ee',{ord:'YXZ',ry:Math.atan2(b[0]-a[0],b[2]-a[2]),rx:PI/2});if(!G.quiet&&Math.random()<dt*20)spark(x+R(.1),.08,z+R(.1),R(.5),R(.7,.2),R(.5),.4,.18,.3,'#6a5a46',.6,2,2)}
  if(e.stone)pooled(x,z,.7*l,'#d8c8a0',.5)
  if(e.charge>0)for(let i=0;i<3;i++){const a=k*7+i*2.1;put('glow','orb',x+Math.cos(a)*.36*l,h+(.45+.25*Math.sin(a*1.7))*l,z+Math.sin(a)*.36*l,.08,.08,.08,'#ffb0ff',{k:3.4})}
  if(e.verdict>0){const f=e.verdict/4;put('glow','ring',x,h+1.32*l,z,.5*l,.5*l,.4,'#ffd870',{rx:PI/2,k:1.8});put('glow','ring',x,h+1.32*l,z,.5*l*f,.5*l*f,.5,'#7a2cff',{rx:PI/2,k:2.2})}
  if(e.quills>0)for(let i=0;i<Math.min(6,e.quills);i++){const a=i*1.05+e.id;put('glow','spike',x+Math.cos(a)*.2*l,h+(.5+.07*i)*l,z+Math.sin(a)*.2*l,.05,.36,.05,'#fff0b8',{ord:'YXZ',ry:PI/2-a,rx:.9,k:1.8})}
  if(e.sunk>0)put('stone','orb',x,.0,z,.95*l,.09,.95*l,'#39401c')
  if(e.fear>0&&!G.quiet&&Math.random()<dt*12)spark(x+R(.2),h+.9,z+R(.2),R(.2),R(.8,.2),R(.2),.5,.18,.04,'#b070ff',2,0,1)
  if(e.linkTime>0){const i=g.enemies.indexOf(e);let a=null;for(let j=i+1;j<g.enemies.length;j++)if(g.enemies[j].linked===e.linked&&g.enemies[j].hp>0){a=g.enemies[j];break}if(a)G.ribbon([x,h+.5*l,z],[a.x,.55,a.y],.045,1.1,.35,Math.floor(k*12)+e.id,'#c890ff')}
  if(e.plague>0&&!e.mech){for(let i=0;i<3;i++){const a=k*2.6+i*2.1+e.id;put('glow','orb',x+Math.cos(a)*.3*l,h+.95*l+.05*Math.sin(k*5+i),z+Math.sin(a)*.3*l,.07,.07,.07,'#b6ff3a',{k:2.6})}}
  const r=ROLE[e.role]
  if(r){
   const top=h+(fly?.74:1.12)*l+.12
   if(e.role==='Shield')put('glow','hair',x,h+.5,z,1.15,1.15,4,r,{rx:.3*Math.sin(k*2),ry:k,k:1.4})
   else if(e.role==='Ward'){put('glow','hair',x,h+.45,z,1,1,4,r,{rx:PI/2+.3,ry:k*1.3,k:1.4});put('glow','hair',x,h+.45,z,1,1,4,r,{rx:PI/2-.3,ry:-k,k:1.4})}
   else if(e.role==='Healer'){put('glow','box',x,top,z,.24,.07,.07,r,{ry:ang,k:1.7});put('glow','box',x,top,z,.07,.24,.07,r,{ry:ang,k:1.7})}
   else if(e.role==='Summoner'){B('stone','tube',.36,.6,.12,.05,1,.05,'#5a3c28');B('glow','shard',.36,1.18,.12,.16,.28,.16,r,{k:2.4})}
   else if(e.role==='Berserker')two(d=>B('stone','claw',d*.1,.8,0,.5,.4,.3,'#c83a28',{ry:d>0?0:PI}))
   else if(e.role==='Splitter')for(const i of [-1,1])B('ice','crystal',i*.22,.5,-.2,.16,.36,.16,r,{rz:-i*.5})
   else if(e.role==='Elemental')put('glow','shard',x,top,z,.16,.28,.16,INK[Object.keys(Rune.elements)[(e.w||g.wave)%12]][2],{ry:k*2,k:2.2})
   else if(e.role==='Cloak'&&!G.quiet&&Math.random()<dt*4)spark(x+R(.2),.4,z+R(.2),0,.1,0,1,.5,.9,'#3a3050',.6,2,1)
   else if(e.role==='Drummer'){const b=Math.abs(Math.sin(k*7));B('stone','tube',0,.46,.3,.4,.24,.4,'#8a3a24',{rx:.35});B('hide','tube',0,.59,.34,.36,.03,.36,'#f0dcb0',{rx:.35});for(const i of [-1,1])B('stone','tube',i*.16,.78+.12*(i>0?b:1-b),.32,.04,.32,.04,'#d8b078',{rz:i*.5});put('wave','quad',x,.05,z,1.6+2.6*(1-b),1.6+2.6*(1-b),1,r,{rx:-PI/2,k:.9*b})}
   else if(e.role==='Carrier'){B('hide','rock',0,.72,-.26,.56,.56,.5,'#8a6238');B('glow','orb',0,1.02,-.24,.3,.14,.26,'#ffcf40',{k:1.7});if(!G.quiet&&Math.random()<dt*5)spark(x+R(.2),R(1.1,.7),z+R(.2),0,.3,0,.6,.12,.02,'#ffe27a',4)}
   pooled(x,z,.6,r,.28)
  }
  if(e.regen&&e.hp<e.max&&!G.quiet&&!(e.poisonTime>0||e.blight>0||e.mark>0)&&Math.random()<dt*5)spark(x+R(.2),R(.6,.2),z+R(.2),0,.7,0,.7,.14,.03,'#7dff70',2.6)
  if(e.drum>0&&!G.quiet&&Math.random()<dt*6)spark(x,R(.5,.1),z,R(.1),.1,R(.1),.4,.16,.02,'#ffb03a',2.6)
  if(e.mark>0)put('glow','hair',x,h+.02,z,.9,.9,5,'#ffe86a',{rx:PI/2,k:2})
  bar(e,x,h+(boss?1.62:fly?.78:1.06)*l+.12,z,boss||e.rival?1.1:e.champion?.74:.56,ang)
 }
 const paths=new WeakMap()
 function bones(a,dt){
  const w=paths.get(a)||{x:a.x,z:a.y,yaw:0,born:G.clock},dx=a.x-w.x,dz=a.y-w.z,go=Math.hypot(dx,dz)
  if(a.look!=null)w.yaw=a.look;else if(go>.004)w.yaw=Math.atan2(dx,dz);w.x=a.x;w.z=a.y;paths.set(a,w)
  const up=Math.min(1,(a.age??1)/.5),down=Math.min(1,a.time/.5)
  G.model('skeleton',a.x,-.75*(1-Math.min(up,down)),a.y,.98*(a.giant?1.25+.17*a.giant:1),{ry:w.yaw,phase:G.clock*11+w.born*7,swing:1})
  G.shade(a.x,a.y,.36*(a.giant?2:1),.5*down);pooled(a.x,a.y,a.giant?1.3:.55,'#b06bff',.45)
  if(up<1&&!G.quiet&&Math.random()<dt*40)spark(a.x+R(.2),.08,a.y+R(.2),R(.4),R(1.1,.4),R(.4),.6,.12,.05,'#5a4a3c',.7,2,1,-2)
 }
 // The fallen fight on as pale copies of themselves.
 function risen(a,dt){
  const w=paths.get(a)||{x:a.x,z:a.y,yaw:0},dx=a.x-w.x,dz=a.y-w.z;if(a.look!=null)w.yaw=a.look;else if(Math.hypot(dx,dz)>.004)w.yaw=Math.atan2(dx,dz);w.x=a.x;w.z=a.y;paths.set(a,w)
  const [name,big]=KIND[a.thrall]||KIND.normal,fly=a.thrall==='air',k=G.clock,up=Math.min(1,a.age/.5,a.time/.5),l=a.champ?1.4:1.1
  G.model(name,a.x,(fly?.6+.06*Math.sin(k*3+a.seat):0)-.8*(1-up),a.y,big*l,{ry:w.yaw,phase:k*11+a.seat*2,swing:1,tint:'#8a3cff',by:.72})
  G.shade(a.x,a.y,.4,.5*up);pooled(a.x,a.y,.7*l,'#a040ff',.7*up)
  if(!G.quiet&&Math.random()<dt*(a.age<.5?40:7))spark(a.x+R(.2),R(.8,.1),a.y+R(.2),R(.15),R(.9,.3),R(.15),.7,.2,.04,'#b86aff',2.4,0,1)
 }
 // Walls and soldiers standing on the road.
 const ways=new WeakMap()
 function block(b,g,dt,ang){
  let yaw=ways.get(b)
  if(yaw===undefined){const r=g.routes.find(r=>r.some(p=>p[0]===b.x&&p[1]===b.y))||g.routes[0],i=Math.max(1,r.findIndex(p=>p[0]===b.x&&p[1]===b.y));yaw=Math.atan2(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);ways.set(b,yaw)}
  const f=Math.max(0,b.hp/b.max),up=g.active?Math.min(1,b.age/.35):1,x=b.x,z=b.y,k=G.clock,busy=b.held>0&&g.active
  if(!b.guard){
   const j=busy?.018:0
   if(b.crater){for(let i=0;i<9;i++){const t=i*.7;G.model('rock'+i%3,x+Math.cos(t)*(.18+.3*(i%2)),.12*f-.1,z+Math.sin(t)*(.18+.3*(i%2)),(.42+.12*(i%3))*(.5+.5*f),{ry:t*2,ink:'#4a3430'})}pooled(x,z,.8,'#ff5512',.9*f);put('glow','orb',x,.06,z,.6*f,.14,.6*f,'#ff6a1c',{k:1.2});G.shade(x,z,.8,.6);if(!G.quiet&&Math.random()<dt*7)spark(x+R(.3),.2,z+R(.3),R(.1),R(.8,.3),R(.1),.9,.35,.8,'#3a2a28',.8,2,1);if(!G.gpu)put('stone','rock',x,.2,z,.9,.6*f,.9,'#4a3430')}
   else if(b.angel){const s=1.15+.03*Math.sin(k*2),y=4*(1-up)**2;G.model('ownAngel',x,y+.05,z,s,{ry:b.look??yaw+PI});put('glow','hair',x,y+1.62,z,.42,.42,5,'#ffe9a0',{rx:PI/2+.15,k:2.6});pooled(x,z,1.3,'#ffd870',.8);put('glow','hair',x,.06,z,1.2,1.2,3,'#ffe28a',{rx:PI/2,k:1.5});G.shade(x,z,.7,.5);if(!G.gpu)put('metal','tower',x,.6,z,.5,1.2,.4,'#f0dca0');if(!G.quiet&&Math.random()<dt*10)spark(x+R(.6),R(1.6,.4),z+R(.4),0,-.3,0,1,.12,.03,'#fff0b0',2.8)}
   else if(b.clay||b.convert){const [name,big]=b.clay?['soldier',.98]:KIND[b.convert]||KIND.normal;for(const d of b.clay?[-1,0,1]:[0])G.model(name,x+Math.cos(yaw)*d*.32,-.9*(1-up),z-Math.sin(yaw)*d*.32,big*(b.clay?.9:1.15),{ry:yaw+PI,phase:Math.sin(k*(busy?8:1.4)+d),swing:busy?.6:.12,tint:b.clay?'#c06a3a':'#fff2b0',by:b.clay?.85:.55});if(b.convert){put('glow','ring',x,1.3,z,.4,.4,.5,'#ffe28a',{rx:PI/2,k:2.4});pooled(x,z,.8,'#ffe28a',.7)}G.shade(x,z,.6,.6)}
   else if(b.corpse){const [name,big]=KIND[b.corpse]||KIND.normal;G.model(name,x,-.2*(1-f),z,big*1.12,{ry:yaw+PI,phase:x*3+z,swing:.4,tint:'#a8e4ff',by:.8});put('ice','crystal',x,-.05,z,.82,1.25*(.4+.6*f),.7,'#9fdcf8',{ry:yaw,k:.35});for(let i=0;i<4;i++)put('ice','crystal',x+.36*Math.cos(i*1.6),0,z+.36*Math.sin(i*1.6),.2,.5*f,.2,'#d0f2ff',{rz:.3*Math.cos(i*1.6),k:.5});G.shade(x,z,.55,.6)}
   else{
   G.model('rampart',x+R(j),-.5*(1-f)-1*(1-up),z+R(j),.86,{ry:yaw,rz:(1-f)*.05,...(b.ice?{tint:'#8fdcff',by:.85}:{})});if(b.ice)for(let i=-2;i<3;i++)put('ice','crystal',x+Math.cos(yaw)*i*.2,-.5*(1-f),z-Math.sin(yaw)*i*.2,.26,.8+.22*((i+2)%2),.26,'#6fc0ea',{rz:.12*i,k:.5});if(!G.gpu)put('stone','box',x,.35,z,.9,.7*f+.1,.9,b.ice?'#8fdcff':'#8d8577');G.shade(x,z,.7,.5)}
   if(busy&&!G.quiet&&Math.random()<dt*16)spark(x+R(.4),R(.6,.2),z+R(.4),R(1),R(1.6,.6),R(1),.6,.16,.12,'#8a7a64',.9,3,1,-7)
  }else{
   const hit=b.hit!==undefined?b.age-b.hit:9,go=hit<.3?Math.sin(hit/.3*PI)*.16:0,face=b.look??yaw+PI
   if(b.captain){put('glow','ring',x,.06,z,.95,.95,.5,'#ffcf5a',{rx:PI/2,k:1.8});put('metal','tube',x-.26*Math.cos(face),1,z+.26*Math.sin(face),.03,1.5,.03,'#6e4a30');put('hide','box',x-.26*Math.cos(face),1.55,z+.26*Math.sin(face)+.16,.02,.3,.34,'#a8281e',{rx:.15*Math.sin(k*5)})}
   G.model('soldier',x+Math.sin(face)*go,-.9*(1-up),z+Math.cos(face)*go,b.captain?1.4:.96,{ry:face,phase:hit<.3?hit*20:Math.sin(k*1.4+x)*.3,swing:hit<.3?.9:.12});if(!G.gpu)put('metal','box',x,.4,z,.3,.8,.3,'#a7afba');G.shade(x,z,.4,.5)
   if(up<1&&!G.quiet&&Math.random()<dt*30)spark(x+R(.2),.1,z+R(.2),R(.3),R(1,.3),R(.3),.5,.12,.03,'#ffdc9a',3)
  }
  if(f<.985){const w=b.guard?.5:.9,y=b.guard?1.2:1.1,dx=w*(1-f)/2;put('glow','box',x,y,z,w+.05,.08,.05,'#080c12',{ry:ang});put('glow','box',x-dx*Math.cos(ang),y+.012,z+dx*Math.sin(ang),w*f,.05,.07,'#7cc0ff',{ry:ang,k:1.15})}
 }
 // The phoenix: a drake in flames, turned toward where it flies.
 function phoenix(a,dt){
  const w=paths.get(a)||{x:a.x,z:a.y,yaw:0},dx=a.x-w.x,dz=a.y-w.z;if(Math.hypot(dx,dz)>.004)w.yaw+=((Math.atan2(dx,dz)-w.yaw+PI*3)%(PI*2)-PI)*Math.min(1,dt*9);w.x=a.x;w.z=a.y;paths.set(a,w);const k=G.clock
  G.model('drake',a.x,.95+.08*Math.sin(k*4),a.y,1.25,{ry:w.yaw,phase:k*13,swing:1.2,tint:'#ff7a1c',by:.8});pooled(a.x,a.y,1.2,'#ff6a14',.9);G.shade(a.x,a.y,.5,.4)
  for(let i=0;i<(G.quiet?1:3);i++)if(Math.random()<dt*45)spark(a.x+R(.35),R(1.25,.9),a.y+R(.35),R(.2),R(.6,.1),R(.2),R(.7,.35),i?.4:.16,.05,i?'#ff7a22':'#ffd070',i?1.6:4,i?1:0,1,.4)
 }
 function ally(a,dt){
  if(a.ash&&G.gpu)return phoenix(a,dt)
  if(a.thrall&&G.gpu)return risen(a,dt)
  if(a.bones&&G.gpu)return bones(a,dt)
  const x=a.x,z=a.y,k=G.clock,i=INK[a.kind]||INK.Fire,fly=['Wind','Fire','Storm','Light','Arcane','Water'].includes(a.kind),B=rig(x,z,k*.4,a.small?.5:a.golem9!==undefined&&a.standing?1.25:.82,fly?.62+.06*Math.sin(k*3+x):.02,null)
  pooled(x,z,.7,i[2],.5)
  if(fly){B('hide','orb',0,.3,0,.28,.3,.44,i[1]);B('hide','orb',0,.48,.24,.2,.2,.24,i[1]);for(const d of [-1,1]){B('hide','wing',d*.1,.36,0,.95*d,.9,.9,i[1],{rz:d*(.2+.5*Math.sin(k*8))});B('glow','orb',d*.05,.5,.36,.05,.05,.04,i[2],{k:3})}}
  else{const st=Math.sin(k*8);legs(B,st,.15,.24,i[0]);B('metal','rock',0,.46,0,.46,.42,.36,i[1]);B('stone','orb',0,.8,.04,.26,.28,.26,i[1]);eyes(B,.82,.16,i[2],.06);for(const d of [-1,1])B('metal','rock2',d*.3,.52,.08,.2,.34,.2,i[0]);B('glow','shard',.34,.6,.24,.08,.5,.08,i[2],{rx:.6,k:1.8})}
  if(!G.quiet&&Math.random()<dt*5)spark(x+R(.2),R(.8,.2),z+R(.2),0,.3,0,.7,.12,.02,i[2],2.6)
 }
 return {monster,ally,block}
}
