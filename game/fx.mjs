// Shots, impacts, deaths, burning ground, Governor spells.
import {R} from './gfx.mjs'
import {INK,muzzle,size} from './towers.mjs'
const i2=p=>Math.floor(p*8)%2
const h3=x=>{const v=Math.sin(x*12.9898)*43758.5453;return v-Math.floor(v)}
const PI=Math.PI,KIND={physical:'Steel',splash:'Fire',slow:'Frost',chain:'Storm',poison:'Venom',arcane:'Arcane',stun:'Stone',light:'Light',shadow:'Shadow',air:'Wind',water:'Water',jade:'Jade'}
const FLY={physical:.1,splash:.2,slow:.13,poison:.22,stun:.24,shadow:.2,air:.16,water:.14,jade:.15}
export function createFx(G,towers){
 const {put,pooled,spark,ribbon,flash}=G
 let seen=new WeakSet(),known=new Map(),flying=[],waves=[],pools=[],beams=[],game=null,cast=false,falls=new Map()
 const wave=(x,z,r,life,c,k)=>waves.push({x,z,r,life,c,k,born:G.clock})
 const stain=(x,z,r,life,c,k)=>{pools.push({x,z,r,life,c,k,born:G.clock});if(pools.length>60)pools.shift()}
 const n=(a,b)=>G.quiet?b:a
 const burst=(x,y,z,m,v,up,life,s0,s1,c,k,kind,drag,grav)=>{for(let i=0;i<m;i++){const a=R(PI),q=R(v,v*.3);spark(x,y,z,Math.cos(a)*q,R(up,up*.2),Math.sin(a)*q,R(life,life*.5),s0,s1,c,k,kind,drag,grav)}}
 // One signature impact per element. k scales with tower tier.
 const HIT={
  Fire(x,z,k){flash(x,.7,z,'#ff7a2a',15*k,.32);wave(x,z,1.15*k,.4,'#ff7a26',2.1);stain(x,z,.75*k,1.5,'#ff4a10',.85);burst(x,.3,z,n(13,5),1.9*k,1.5,.5,.58*k,.2,'#ff9130',1.6,1,3.2,.6);burst(x,.35,z,n(12,4),3.4,3.6,.7,.085,.03,'#ffc060',6,0,1.4,-7);if(!G.quiet)for(let i=0;i<3;i++)spark(x+R(.2),.45,z+R(.2),R(.25),R(.8,.4),R(.25),R(1.2,.8),.45,1.05,'#1d1517',1,2,1)},
  Storm(x,z,k){flash(x,.8,z,'#9a78ff',15*k,.2);wave(x,z,.7*k,.26,'#8f62ff',1.8);burst(x,.42,z,n(12,4),3.2,2.6,.4,.09,.03,'#c5b0ff',7,0,2,-6)},
  Frost(x,z,k){flash(x,.6,z,'#58c4ff',10*k,.24);wave(x,z,.95*k,.42,'#53bdff',1.5);stain(x,z,.6*k,1.1,'#3aa8f0',.5);burst(x,.4,z,n(11,4),2.5,2.3,.6,.24,.14,'#8fdcff',1.5,3,1.7,-6);if(!G.quiet)for(let i=0;i<4;i++)spark(x+R(.2),.25,z+R(.2),R(.6),R(.25,.05),R(.6),R(.9,.5),.4,.9,'#69b9e6',.22,0,2)},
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
 function launch(s,g){
  const t=s.hop||s.pet?null:g.towers.find(t=>t.x===s.x&&t.y===s.y),y=s.hop?.5:muzzle(t),k=t&&!t.site?.62+.38*size(t):.8,el=KIND[s.kind]||'Arcane'
  if(t)towers.aimAt(t,s.tx,s.ty)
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
 function carry(f){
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
  if(q.kind==='boulder'){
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
  }else if(q.kind==='surf'){
   const a=Math.min(1,q.age/.3,q.left/.2),fx=Math.sin(w.yaw),fz=Math.cos(w.yaw)
   for(let j=0;j<7;j++){const v=-.62+.15*j,hh=.72*a*[.16,.34,.56,.78,.95,1,.8][j],y=j===6?.42*a:0,wd=1.02+.04*Math.sin(k*5+j);put(j===6?'ice':'glow','orb',x+fx*v,y+hh*.36,z+fz*v,wd,hh*(j===6?.55:1),.46,['#3f98bc','#469fc2','#4fa8ca','#5ab2d2','#68bdd9','#7acbe2','#c4ecf4'][j],{ord:'YXZ',ry:w.yaw,rx:j>4?.35:.1,k:.42+.05*j})}
   for(let i=-5;i<6;i++){const u=i*.09,t=.05*Math.sin(k*11+i*2.3);put('glow','orb',x+fz*u+fx*(.36+t),(.68-.012*i*i+t)*a,z-fx*u+fz*(.36+t),.14,.07,.12,'#dff8ff',{k:.7})}
   pooled(x,z,1.2,'#2fa8e0',.7*a);G.shade(x,z,.8,.4)
   for(let i=0;i<(quiet?2:6);i++)if(Math.random()<dt*55){const u=R(.55);spark(x+fz*u+fx*.35,.55*a,z-fx*u+fz*.35,fx*R(2.4,1.2)+R(.4),R(1.6,.4),fz*R(2.4,1.2)+R(.4),R(.6,.3),i?.13:.45,i?.05:.8,i?'#e8fbff':'#bfe4f0',i?1.8:.5,i?0:2,1.2,i?-7:0)}
   if(Math.random()<dt*12)stain(x-fx*.3,z-fz*.3,.7,1.8,'#2f9fd0',.5)
  }else if(q.kind==='dragon'){
   const long=q.court?16:24,s=q.court?.7:1.05,at=p=>{const m=Math.max(0,Math.min(q.route.length-1.01,p)),i=Math.floor(m),f=m-i,A=q.route[i],B=q.route[i+1];return [A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f]}
   const pt=i=>{const [u,v]=at(q.p+i*.12*s),sw=.16*Math.sin(k*7-i*.33)*Math.min(1,i/5);return [u+Math.cos(w.yaw)*sw,.95+.22*Math.sin(k*5-i*.3),v+Math.sin(w.yaw)*sw]}
   wyrm(pt,w.yaw,s,long,dt,.8)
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
  }
 }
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
  if(game!==g){game=g;seen=new WeakSet();known=new Map();flying=[];waves=[];pools=[];beams=[];falls=new Map();cast=!!g.casted}
  for(const s of g.shots)if(!seen.has(s)){seen.add(s);launch(s,g)}
  for(const c of g.casts||[])if(!seen.has(c)){ // aimed strikes
   seen.add(c);const ink=INK[c.el][2]
   if(c.boom){HIT.Fire(c.x,c.y,1.5);if(c.el==='Steel')HIT.Stone(c.x,c.y,.7);continue}
   if(c.rain){const el2=c.also||c.el;for(let i=0;i<n(4,2);i++){const a=R(PI),q=c.r*Math.sqrt(Math.random())*.9,x=c.x+Math.cos(a)*q,z=c.y+Math.sin(a)*q,el=c.el==='Arcane'||el2==='Frost'?'Frost':'Fire';beams.push({a:[x-.8,4.6,z-.3],b:[x,.1,z],w:.07,c:INK[el][2],life:R(.3,.16),born:G.clock,p:1.2});HIT[el](x,z,.42,INK[el][2])}continue}
   if(c.burst){HIT[c.el](c.x,c.y,c.r*1.25,ink);if(c.el==='Frost'){burst(c.x,.5,c.y,n(16,6),3.4,3,.7,.3,.12,'#c8f0ff',1.8,3,1.4,-6)}continue}
   if(c.bolt){beams.push({a:[c.x+R(.2),2.05,c.y+R(.2)],b:[c.x,.2,c.y],w:.1,c:'#a77cff',life:.22,born:G.clock,p:1.7,jag:1,seed:Math.random()*99});HIT.Storm(c.x,c.y,.6);continue}
   if(c.halt){for(let i=0;i<4;i++)wave(c.x,c.y,3+3*i,.6+.25*i,c.gold?'#ffd870':i%2?'#c8a0ff':'#9fe4ff',1.5);flash(6,3,4,c.gold?'#ffd870':'#a9c8ff',44,.6);continue}
   if(c.toll){for(let i=0;i<3;i++)wave(c.x,c.y,3+3*i,.7+.25*i,i%2?'#ffe07a':'#a040ff',1.6);flash(c.x,1.4,c.y,'#c080ff',30,.6);for(const e of g.enemies.slice(0,30))burst(e.x,.8,e.y,n(4,1),.6,1.2,.6,.14,.02,'#c878ff',3.2);continue}
   if(c.sunrise){for(let i=0;i<5;i++)wave(c.x,c.y,4+3.4*i,.7+.22*i,i%2?'#ffd890':'#ffb040',.8);flash(c.x,2.4,c.y,'#ffd890',30,1.1);for(let i=0;i<9;i++){const a=i*.7;beams.push({a:[c.x+Math.cos(a)*.4,.3,c.y+Math.sin(a)*.4],b:[c.x+Math.cos(a)*11,3.2,c.y+Math.sin(a)*11],w:.22,c:'#ffc860',life:1,born:G.clock,p:.8})}for(const e of g.enemies.slice(0,30))HIT.Light(e.x,e.y,.8);continue}
   if(c.judge){for(const e of g.enemies.slice(0,40)){beams.push({a:[e.x+R(.6),6,e.y+R(.6)],b:[e.x,.1,e.y],w:.13,c:'#b48cff',life:R(.5,.3),born:G.clock,p:1.7,jag:1,seed:Math.random()*99});HIT.Storm(e.x,e.y,1)}flash(6,4,4,'#c8b0ff',90,.6);wave(6,4,9,.7,'#a077ff',1.8);continue}
   if(c.maw2){HIT.Water(c.x,c.y,2);continue}
   if(c.breath){const n2=n(26,9),dx=c.x-c.tx,dz=c.y-c.ty;for(let i=0;i<n2;i++){const f=Math.random()*.5;spark(c.tx+dx*f+R(.2),2.9-2.6*f+R(.2),c.ty+dz*f+R(.2),dx*1.9,-4,dz*1.9,R(.55,.35),.3,.8,i%3?'#7dffb0':'#e8ffc0',1.5,0,1.4)}beams.push({a:[c.tx,2.9,c.ty],b:[c.x,.2,c.y],w:.3,c:'#4fe08a',life:.35,born:G.clock,p:.9});HIT.Fire(c.x,c.y,1.1);HIT.Jade(c.x,c.y,1.5);continue}
   if(c.jet){HIT.Water(c.x,c.y,1.5*Math.max(1,c.r));for(let i=0;i<3;i++)beams.push({a:[c.x+R(.1),2.4-.4*i,c.y+R(.1)],b:[c.x,.05,c.y],w:.34-.08*i,c:i?'#e8fcff':'#5fc8f0',life:.55-.08*i,born:G.clock,p:.9});burst(c.x,.4,c.y,n(26,9),1.1,6.4,1,.2,.1,'#d0f6ff',1.6,0,.5,-9);burst(c.x,1.6,c.y,n(9,3),1.2,1.4,1,.5,1.1,'#c8e8f2',.5,2,1.2,-2);continue}
   if(c.flood){wave(6,4,9,1.1,'#7fe0ff',2);flash(6,2,4,'#5fc8ff',40,.7);continue}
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
   if(c.soft){wave(c.x,c.y,c.r,.42,ink,1.1);stain(c.x,c.y,c.r*.9,.4,ink,.22);continue}
   wave(c.x,c.y,c.r*1.15,.7,ink,2.2);stain(c.x,c.y,c.r,1.4,ink,.6)
   if(c.el==='Fire')continue
   HIT[c.el](c.x,c.y,1.3,ink)
   const m=c.el==='Light'?3:n(6,3);for(let i=0;i<m;i++){const a=i/m*PI*2+R(.3),q=c.r*R(.85,.35),x=c.x+Math.cos(a)*q,z=c.y+Math.sin(a)*q
    if(c.el==='Storm')beams.push({a:[x,5.5,z],b:[x,.05,z],w:.09,c:'#a77cff',life:R(.45,.2),born:G.clock,p:1.4,jag:.6,seed:Math.random()*99})
    else if(c.el==='Steel')beams.push({a:[x-.7,4.5,z-.4],b:[x,.1,z],w:.045,c:'#ffe0a8',life:R(.4,.18),born:G.clock,p:1.3})
    else HIT[c.el](x,z,.5,ink)}
  }
  flying=flying.filter(carry)
  if(g.casted&&!cast){ // Governor spell: the element strikes everywhere
   const el=g.gov[1];for(const e of g.enemies.slice(0,24))HIT[el](e.x,e.y,1.5,INK[el][2]);wave(6,4,9,1,INK[el][2],1.6);flash(6,3,4,INK[el][2],60,.7)
  }
  cast=!!g.casted
  beams=beams.filter(b=>{const p=(G.clock-b.born)/b.life;if(p>=1)return false
   const w=(1-p)**.7*b.p,L=Math.hypot(b.b[0]-b.a[0],b.b[2]-b.a[2]),sd=(b.seed||0)+Math.floor(p*4)*7.7,q=ribbon(b.a,b.b,b.w*(b.jag?1:1-p*.6),w,b.jag?(.13+.07*L)*b.jag:0,sd,b.c)
   if(b.jag===1)for(let k=0;k<2;k++){const m=q[Math.floor(q.length*(.35+.3*k))];if(m)ribbon([m[0]+6,m[1],m[2]+4],[m[0]+6+R(.65),m[1]-.3,m[2]+4+R(.65)],.04,w*.6,.14,sd+k*3,b.c)}
   return true})
  waves=waves.filter(w=>{const p=(G.clock-w.born)/w.life;if(p>=1)return false;const r=w.r*(.25+.75*(1-(1-p)**2.4))*2;put('wave','quad',w.x,.05,w.z,r,r,1,w.c,{rx:-PI/2,k:w.k*(1-p)});return true})
  pools=pools.filter(w=>{const p=(G.clock-w.born)/w.life;if(p>=1)return false;pooled(w.x,w.z,w.r,w.c,w.k*(1-p)**1.6,.035);return true})
  for(const f of g.fires){
   if(f.frost){const s=f.x*7+f.y*3,a=Math.min(1,f.time);put('ice','orb',f.x,-.01,f.y,1.05*a,.05,1.05*a,'#9fdcf8');for(let i=0;i<3;i++)put('ice','crystal',f.x+.3*Math.cos(s+i*2.1),0,f.y+.3*Math.sin(s+i*2.1),.1,.2*a,.1,'#d0f2ff',{rz:.3*(i-1)});continue}
   if(f.acid){const a=Math.min(1,f.time),s=f.x*5+f.y*9;put('ice','orb',f.x,-.01,f.y,1.02*a,.07,1.02*a,'#6fae1c');pooled(f.x,f.y,.9,'#9dff2c',.6*a,.03);if(Math.random()<dt*(G.quiet?2:8))spark(f.x+R(.35),.06,f.y+R(.35),0,R(.6,.2),0,.6,.12,.03,'#c4ff4a',2,0,1);continue}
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
  for(const q of g.effects||[])travel(q,dt)
  if(g.active)for(const t of g.towers)if(t.ultimate&&!(t.blocked>0))reign(t,g,dt)
  for(const t of g.towers)if(t.vines)thorn(t,g)
  // High tide and flooded road: a sheet of water over every tile it covers.
  if(!g.active)g.tide=Math.min(0,g.tide||0)
  const weirs=g.towers.filter(t=>t.mode==='flood'),sheet=(x,z,a)=>{const s=x*3.1+z*5.7;put('ice','box',x,-.02+.012*Math.sin(G.clock*1.6+s),z,1,.12*Math.min(1,a),1,'#2a7fa6');const f=(G.clock*.5+s)%1,q=.25+.6*f;put('wave','quad',x+.2*Math.sin(s),.075,z+.2*Math.cos(s*1.3),q,q,1,'#c8f4ff',{rx:-PI/2,k:.7*(1-f)})}
  if(weirs.length||g.tide>0)for(const c of g.pathSet){const [x,z]=c.split(',').map(Number);if(g.tide>0||weirs.some(t=>Math.hypot(t.x-x,t.y-z)<=t.range*(1+(t.boost?.range||0))))sheet(x,z,g.tide>0?Math.min(1.6,1+g.tide):1)}
  for(const m of g.mines||[]){put('metal','tube',m.x,.07,m.y,.4,.09,.4,'#3a3230');put('metal','ring',m.x,.11,m.y,.4,.4,.6,'#8d6a4a',{rx:PI/2});put('glow','orb',m.x,.15,m.y,.12,.09,.12,'#ff6a2a',{k:2+Math.sin(G.clock*5+m.x)})}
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
