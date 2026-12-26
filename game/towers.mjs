// Models for every tower and support building. pulse() holds the moving parts.
import {R} from './gfx.mjs'
const PI=Math.PI,TAU=PI*2
const h2=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)}
const TRIM={power:'#ff8b38',mastery:'#6deaff',special:'#c98bff'}
// foundation, body, glow per element
export const INK={
 Steel:['#3b424c','#6f7a88','#ffcf8a'],Fire:['#3a3338','#5b3a34','#ff5a14'],Frost:['#3c4c5a','#6f8ba0','#7fd4ff'],Storm:['#332f48','#4d4570','#a276ff'],
 Venom:['#33382a','#4c5a34','#a6ff3c'],Arcane:['#3a2e44','#6a4c7c','#e08cff'],Stone:['#453c34','#8a775f','#ffb14a'],Light:['#5a5040','#cfc2a4','#ffe89a'],
 Shadow:['#322840','#4a3860','#c46bff'],Wind:['#2f4644','#5f8f88','#9dfff0'],Water:['#2c4452','#5f7f8e','#5fd8ff'],Jade:['#33443a','#7f8f80','#6dffa8']}
export const size=t=>[.86,1,1.14][(t.level||1)-1]*(t.big?1.16:1)*(t.ultimate?1.3:1)
const HIGH={Steel:1.28,Fire:.98,Frost:1.4,Storm:1.62,Venom:1.02,Arcane:1.34,Stone:1.2,Light:1.66,Shadow:1.2,Wind:1.36,Water:1.2,Jade:1.2}
export const muzzle=t=>!t?1:t.site?.9:t.damage?(HIGH[t.element]||1.1)*size(t):1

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
  G.model('site'+t.model.replace(/ /g,''),x,.0,z,1.02)
  if(l>1)for(const a of [-1,1])put('metal','spike',x+a*.4,.4,z+.4,.08,.36,.08,gold)
  if(l>2)for(const a of [-1,1])put('glow','orb',x+a*.4,.62,z+.4,.08,.1,.08,i[2],{k:2.4})
 }
 function structure(t){
  const {x,y:z}=t
  if(t.site)return site(t)
  gun(t)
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
  const c=t.bare?'#ffe9b0':t.endless?'#8fd8a0':t.bogged?'#5aa8c0':t.uplift?'#fff0b0':t.dynamo?'#b070ff':t.mode==='flood'?'#5fd8ff':t.mode==='garden'?'#8fe07a':t.mode==='mirror'?'#a8ecff':t.mode==='toll'?'#ffd25a':'';if(!c)return
  const r=t.range*(1+(t.boost?.range||0));put('glow','hair',x,.05,z,r*2,r*2,.8,c,{rx:PI/2,k:.55+.12*Math.sin(k*2)})
  if(t.bare||t.uplift)for(let i=0;i<6;i++){const a=i/6*TAU+k*.25;put('glow','shard',x+Math.cos(a)*r,.18,z+Math.sin(a)*r,.07,.24,.07,c,{k:1.8})}
 }
 function pulse(t,dt){
  const {x,y:z,level:l=1}=t,q=G.quiet,k=G.clock,ph=x*1.7+z*2.3,s=size(t)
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
 return {structure,pulse,aimAt}
}
