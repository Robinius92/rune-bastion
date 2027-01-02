// The six regions: ground, sea, scenery, castle, gates and light.
import * as T from './three.mjs'
import {NOISE,R} from './gfx.mjs'

// ground / road colours are linear-ish 0-255 bases. sea = [deep, mid, vein, bright vein].
const BIOMES=[
 {name:'meadow',ground:[58,82,46],road:[158,136,104],slab:.22,hot:null,sea:['#030d14','#072a36','#0d3c48','#2a7480'],gain:.34,
  sun:['#ffe2bd',3.1],sky:'#8fb2e0',soil:'#4b5a30',env:1.2,bg:'#04121a',cliff:'#3a342f',rim:['#454c44','#38483a'],roof:'#24406e',tile:'#3f66a0',mote:'#ffe9a0',arrow:'#ffe0a0'},
 {name:'autumn',ground:[78,70,46],road:[150,124,98],slab:.24,hot:null,sea:['#0a1218','#1d333d','#35505a','#6b8488'],gain:.32,
  sun:['#ffc98a',3.2],sky:'#a99ac8',soil:'#6a4a26',env:1.15,bg:'#0a1218',cliff:'#40332c',rim:['#54463a','#4a4038'],roof:'#6e2a22',tile:'#9c4030',mote:'#ff9a3c',arrow:'#ffd08a'},
 {name:'jade',ground:[42,76,64],road:[128,138,118],slab:.7,hot:[70,255,190],sea:['#021410','#06352c','#0c5a48','#2f9c7c'],gain:.4,
  sun:['#e6ffd8',2.8],sky:'#7fc4c0',soil:'#245040',env:1.2,bg:'#021410',cliff:'#2c3a34',rim:['#3c4e46','#32443c'],roof:'#155a4a',tile:'#257a66',mote:'#a8ffd8',arrow:'#b8ffe0'},
 {name:'ember',ground:[66,60,72],road:[146,124,112],slab:1,hot:[255,88,14],sea:['#1c1412','#4a1206','#cc2a05','#ff8a18'],gain:1.8,
  sun:['#ffdcc0',2.9],sky:'#8f9ad6',soil:'#8a3a1c',env:1.25,bg:'#0a0609',cliff:'#30272d',rim:['#4a4044','#564a4c'],roof:'#4a2036',tile:'#80384f',mote:'#ff8436',arrow:'#ff9a55'},
 {name:'fjord',ground:[128,140,154],road:[104,112,130],slab:.45,hot:[60,190,255],sea:['#020a18','#082a4a','#15507c','#5fa8cc'],gain:.36,
  sun:['#dfeaff',2.7],sky:'#a4b8d8',soil:'#4a5668',env:.75,bg:'#020a18',cliff:'#3a4656',rim:['#626c7a','#8a95a2'],roof:'#1f4f7e',tile:'#3a74a4',mote:'#ffffff',arrow:'#bfe6ff'},
 {name:'thorn',ground:[52,58,54],road:[118,112,112],slab:.5,hot:[150,255,60],sea:['#050a06','#16240c','#2c4a10','#9ad030'],gain:.7,
  sun:['#efe4f4',2.6],sky:'#938ca8',soil:'#38501e',env:1.25,bg:'#050a06',cliff:'#2c2a30',rim:['#48454c','#424a42'],roof:'#4a1f56',tile:'#70367f',mote:'#c8ff70',arrow:'#dcb8ff'},
 {name:'thorn',ground:[70,64,86],road:[146,138,152],slab:.85,hot:[176,96,255],sea:['#07031a','#1c0f48','#43209a','#b070ff'],gain:.95,
  sun:['#f0e4fa',2.8],sky:'#9a90c4',soil:'#3a2a62',env:1.25,bg:'#07031a',cliff:'#2e2840',rim:['#454052','#524a62'],roof:'#5a2a8a',tile:'#7a44aa',mote:'#d0a0ff',arrow:'#e6ccff'},
 {name:'ember',ground:[112,94,64],road:[178,156,120],slab:.9,hot:[255,190,70],sea:['#0e0904','#3a260e','#7a5420','#d8a850'],gain:.6,
  sun:['#ffe6b8',3.3],sky:'#b8b0d0',soil:'#6e5228',env:1.2,bg:'#120c06',cliff:'#4a3a28',rim:['#5e4a34','#6e583c'],roof:'#7a3a1c',tile:'#ac562e',mote:'#ffd890',arrow:'#ffe0a0'}
]
const h2=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)}
function n2(x,y){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v)
 return (h2(i,j)*(1-u)+h2(i+1,j)*u)*(1-v)+(h2(i,j+1)*(1-u)+h2(i+1,j+1)*u)*v}
const f2=(x,y)=>n2(x,y)*.55+n2(x*2.1+5,y*2.1)*.28+n2(x*4.3,y*4.3+9)*.17
function cells(x,y){
 const i=Math.floor(x),j=Math.floor(y);let a=9,b=9,id=0
 for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){
  const p=h2(i+u,j+v),dx=i+u+.15+.7*p-x,dy=j+v+.15+.7*h2(i+u+31,j+v+17)-y,d=Math.sqrt(dx*dx+dy*dy)
  if(d<a){b=a;a=d;id=p}else if(d<b)b=d
 }
 return [b-a,id]
}
const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}

// Open water per region: [deep, shallow, sky seen in it, haze in the distance]. Regions without an entry keep their own sea.
const WATER=[['#0b3440','#2f7f80','#9cc4dc','#46687a'],['#0f2b36','#3f6f74','#a8bcc8','#4a5a5e'],['#073a36','#2c9a80','#a6e0d0','#2f6a60'],null,['#0b2438','#3a7690','#b4c8d8','#5a7084'],['#0e170c','#2c3f18','#6f7d5c','#1e281a'],['#120e26','#38306a','#8c84b4','#2a2544'],['#0c3438','#3f8f86','#b4ccc4','#4f7670']]
export function createScene(G,scene,lights){
 const {put,pooled,spark,root,gpu,uTime}=G
 let bio=BIOMES[3],ground,groundKey=''
 function bake(roads,map,shut=new Map()){
  const key=map+[...roads].sort().join('|')+'/'+shut.size;if(key===groundKey)return;groundKey=key
  const D=gpu?72:5,W=17*D,H=11*D,rgb=new Uint8Array(W*H*4),nor=new Uint8Array(W*H*4),emi=new Uint8Array(W*H*4),hgt=new Float32Array(W*H)
  const has=(x,z)=>roads.has(x+','+z),[gr,gg,gb]=bio.ground,[rr,rg,rb]=bio.road,S=bio.slab,soft=1-S
  function roadDist(x,z){
   const cx=Math.round(x),cz=Math.round(z);let d=2
   for(let j=cz-1;j<=cz+1;j++)for(let i=cx-1;i<=cx+1;i++){
    if(!has(i,j))continue
    d=Math.min(d,Math.hypot(x-i,z-j))
    if(has(i+1,j))d=Math.min(d,Math.hypot(x-Math.min(i+1,Math.max(i,x)),z-j))
    if(has(i,j+1))d=Math.min(d,Math.hypot(x-i,z-Math.min(j+1,Math.max(j,z))))
   }
   return d
  }
  // Lava and water: how far a point lies inside, measured to the nearest dry tile. 0 on dry ground.
  const wet=(x,z)=>{const k=shut.get(Math.round(x)+','+Math.round(z));return k==='lava'||k==='water'},lakes=[...shut.values()].some(k=>k!=='hedge')
  function depth(x,z){
   if(!lakes||!wet(x,z))return 0
   const cx=Math.round(x),cz=Math.round(z);let d=1
   for(let v=cz-1;v<=cz+1;v++)for(let u=cx-1;u<=cx+1;u++)if(!wet(u,v)&&u>-1&&u<17&&v>-1&&v<11)d=Math.min(d,Math.hypot(Math.max(0,Math.abs(x-u)-.5),Math.max(0,Math.abs(z-v)-.5)))
   return d
  }
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const x=(i+.5)/D-.5,z=10.5-(j+.5)/D,k=(j*W+i)*4,n=f2(x*1.7,z*1.7),fine=f2(x*9,z*9),blade=soft?n2(x*34,z*21):.5
   const d=roadDist(x,z)+(n-.5)*(.16+soft*.12),road=1-smooth(.4,.47+soft*.05,d)
   const [gap,id]=cells(x*3.6+n*.5,z*3.6),cob=smooth(.03,.2,gap)
   const ex=.5-Math.abs(x-Math.round(x)),ez=.5-Math.abs(z-Math.round(z)),edge=Math.min(ex,ez)+(fine-.5)*.035
   const slab=1-(1-smooth(.012,.075,edge))*(.25+.75*S)
   let hot=0
   if(bio.hot){const [vein]=cells(x*.95+n*.9+20,z*.95+n*.7);hot=(1-smooth(0,.05,vein))*smooth(.5,.66,f2(x*.55+3,z*.55))*(1-road)*smooth(.5,.66,d)}
   const bank=smooth(.36,.46,d)*(1-smooth(.47,.6,d)),tone=h2(Math.round(x)+7,Math.round(z)+3)
   hgt[j*W+i]=road*(cob*.5+fine*.22)+(1-road)*(.75+slab*.55*S+fine*(.38+soft*.3)+blade*soft*.45-hot*.5)
   const patch=f2(x*.8+40,z*.8)
   const g=(.62+fine*.6+blade*soft*.45)*(.55+.45*slab)*(.88+tone*.24*S)*(1-bank*.5)*(1+(patch-.5)*soft*1.1),r=(.55+fine*.6)*(.5+.5*cob)*(.82+id*.36)*(1-smooth(.2,.46,d)*.35)
   rgb[k]=Math.min(255,road*rr*r+(1-road)*gr*g*(1+(patch-.4)*soft*.7)+hot*30)
   rgb[k+1]=Math.min(255,road*rg*r+(1-road)*gg*g)
   rgb[k+2]=Math.min(255,road*rb*r+(1-road)*gb*g);rgb[k+3]=255*(1-road)*(1-smooth(.02,.1,depth(x,z)))
   if(bio.hot){const e=Math.min(1,hot*1.1);emi[k]=bio.hot[0]*e;emi[k+1]=bio.hot[1]*e*e;emi[k+2]=bio.hot[2]*e*e}
   emi[k+3]=255
   const deep=depth(x,z);if(deep>0){
    const m=smooth(.03,.13,deep+(fine-.5)*.09),lava=shut.get(Math.round(x)+','+Math.round(z))==='lava',shore=m*(1-smooth(.1,.3,deep))
    if(lava){
     const [crack,id]=cells(x*1.7+n*1.6,z*1.7+fine*.5),glow=Math.min(1,(1-smooth(.02,.2,crack))*.95+smooth(.55,.8,f2(x*.9+9,z*.9))*.45+shore*.5)*m
     rgb[k]=rgb[k]*(1-m)+m*(38+30*id*fine);rgb[k+1]=rgb[k+1]*(1-m)+m*(20+12*fine);rgb[k+2]=rgb[k+2]*(1-m)+m*(18+10*fine)
     emi[k]=Math.max(emi[k]*(1-m),255*glow);emi[k+1]=Math.max(emi[k+1]*(1-m),120*glow*glow);emi[k+2]=Math.max(emi[k+2]*(1-m),22*glow*glow*glow)
     hgt[j*W+i]=hgt[j*W+i]*(1-m)+m*(crack*.5-.3)
    }else{
     const wave=f2(x*2.6+n*2,z*5.2),foam=smooth(.66,.74,wave)*.35+shore*.5
     rgb[k]=rgb[k]*(1-m)+m*(8+18*wave+120*foam);rgb[k+1]=rgb[k+1]*(1-m)+m*(44+42*wave+120*foam);rgb[k+2]=rgb[k+2]*(1-m)+m*(78+60*wave+110*foam)
     emi[k]*=1-m;emi[k+1]=emi[k+1]*(1-m)+m*10;emi[k+2]=emi[k+2]*(1-m)+m*24
     hgt[j*W+i]=hgt[j*W+i]*(1-m)+m*(wave*.6-.4)
    }
   }
  }
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const at=(u,v)=>hgt[Math.min(H-1,Math.max(0,v))*W+Math.min(W-1,Math.max(0,u))]
   const nx=(at(i-1,j)-at(i+1,j))*1.7,ny=(at(i,j-1)-at(i,j+1))*1.7,q=1/Math.hypot(nx,ny,1),k=(j*W+i)*4
   nor[k]=127+nx*q*127;nor[k+1]=127+ny*q*127;nor[k+2]=127+q*127;nor[k+3]=255
  }
  const tex=(a,srgb)=>{const t=new T.DataTexture(a,W,H,T.RGBAFormat);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t}
  if(!ground){
   ground=new T.Mesh(new T.PlaneGeometry(17,11),new T.MeshStandardMaterial({roughness:.88,emissive:'#ffffff'}))
   // The ground takes on the look of the schools built on it. The map's alpha says where there is meadow, roads stay clean.
   ground.material.onBeforeCompile=sh=>{sh.uniforms.soil={value:soil}
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D soil;').replace('#include <map_fragment>',`#include <map_fragment>
     vec4 sl=texture2D(soil,vMapUv);float meadow=diffuseColor.a,lum=dot(diffuseColor.rgb,vec3(.3,.5,.2));
     float grow=clamp(sl.a*1.5-.35+lum*2.2*sl.a,0.,1.)*meadow;diffuseColor.rgb=mix(diffuseColor.rgb,sl.rgb*(.25+lum*5.),grow*.85);diffuseColor.a=1.;`)}
   ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;root.add(ground)
  }
  const m=ground.material
  for(const t of [m.map,m.normalMap,m.emissiveMap])t?.dispose()
  m.map=tex(rgb,true);m.normalMap=tex(nor);m.emissiveMap=tex(emi,true);m.needsUpdate=true
 }

 // 6.12: color and strength of each school's ground, four samples per tile, smoothed by the texture filter.
 const SW=68,SH=44,soilPx=new Uint8Array(SW*SH*4),soil=new T.DataTexture(soilPx,SW,SH,T.RGBAFormat)
 soil.minFilter=soil.magFilter=T.LinearFilter;soil.colorSpace=T.SRGBColorSpace;soil.needsUpdate=true
 const SOIL={Wander:[126,108,78],Steel:[92,96,104],Fire:[38,20,12],Frost:[190,222,240],Venom:[74,104,18],Storm:[62,56,98],Arcane:[104,46,128],Light:[196,164,84],Shadow:[30,20,42],Stone:[122,104,82],Jade:[20,128,88],Wind:[128,168,150],Water:[22,72,96]}
 let soilKey=''
 function paint(g){
  const key=g.towers.map(t=>[t.id,t.x,t.y,t.spent].join()).join('|');if(key===soilKey)return;soilKey=key
  for(let j=0;j<SH;j++)for(let i=0;i<SW;i++){
   const own=g.soilAt((i+.5)/4-.5,10.5-(j+.5)/4),k=(j*SW+i)*4;let sum=0,r=0,gr=0,b=0
   for(const el in own){const v=own[el]**2,c=SOIL[el];sum+=v;r+=c[0]*v;gr+=c[1]*v;b+=c[2]*v}
   const all=Object.values(own).reduce((a,v)=>a+v,0);if(sum){soilPx[k]=r/sum;soilPx[k+1]=gr/sum;soilPx[k+2]=b/sum}
   soilPx[k+3]=255*Math.min(1,all/Rune.soilGold)**.8
  }
  soil.needsUpdate=true
 }

 const su={wet:{value:0},w0:{value:new T.Color()},w1:{value:new T.Color()},w2:{value:new T.Color()},w3:{value:new T.Color()},sun:{value:new T.Vector3(0,1,0)},ray:{value:new T.Color()},t:uTime,gain:{value:1},c0:{value:new T.Color()},c1:{value:new T.Color()},c2:{value:new T.Color()},c3:{value:new T.Color()}}
 const sea=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShaderMaterial({uniforms:su,
  vertexShader:'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:NOISE+`uniform float t,gain,wet;uniform vec3 c0,c1,c2,c3,w0,w1,w2,w3,sun,ray;varying vec2 p;
   float swell(vec2 q){return vn(vec3(q*.55+vec2(t*.13,t*.05),t*.1))*.6+vn(vec3(q*1.5-vec2(t*.16,-t*.1),t*.16+4.))*.27+vn(vec3(q*3.9+vec2(t*.1,t*.22),t*.3))*.12+vn(vec3(q*9.+t*.3,t*.4))*.045;}
   void main(){
   if(wet>.5){
    float e=.07,h=swell(p);vec3 N=normalize(vec3(h-swell(p+vec2(e,0.)),e*1.15,h-swell(p+vec2(0.,e)))),V=normalize(cameraPosition-vec3(p.x,-1.02,p.y));
    float shore=length(max(abs(p)-vec2(8.8,5.8),0.)),near=1.-smoothstep(.2,4.4,shore+vn(vec3(p*.7,2.))*1.6),fr=.03+.97*pow(1.-max(dot(N,V),0.),5.);
    vec3 col=mix(w0,w1,near*.8+h*.22);col*=.6+.5*h;vec3 R=reflect(-V,N);
    col=mix(col,w2*(.55+.6*smoothstep(0.,1.,R.y)),clamp(fr*2.2+.1,0.,.8));
    float gl=max(dot(N,normalize(V+sun)),0.);col+=ray*(pow(gl,700.)*1.5+pow(gl,70.)*.09);
    float foam=smoothstep(.62,.78,vn(vec3(p*2.6+N.xz*2.,t*.25))*near+h*.28);col=mix(col,w2*.8+.12,foam*.45*near);
    float crest=smoothstep(.71,.8,h)*smoothstep(.45,.7,vn(vec3(p*6.,t*.5)));col=mix(col,w2*.85+.12,crest*.35);
    col=mix(col,w3,smoothstep(9.,26.,length(p))*.85);gl_FragColor=vec4(col,1.);return;}
   vec2 q=p*.42;float s=t*.035;
   vec2 w=vec2(fbm(vec3(q,s)),fbm(vec3(q+5.2,s*1.2)));
   float a=fbm(vec3(q*1.25+w*2.1+vec2(s,-s*.6),s*1.6));
   float vein=1.-smoothstep(0.,.06,abs(a-.5)),heat=smoothstep(.5,.72,fbm(vec3(q*.5-s,3.)));
   float cr=fbm(vec3(p*2.4,1.)),ck=smoothstep(.0,.05,abs(fbm(vec3(p*1.5,9.))-.5));vec3 c=c0*(.35+1.9*cr*cr+.5*vn(vec3(p*11.,2.)))*(.45+.55*ck)+c1*smoothstep(.36,.66,a)*(.25+heat);
   c+=mix(c2,c3*1.25,vein)*vein*vein*(.12+heat*.95)*gain;
   c*=mix(1.,.3,smoothstep(8.,16.,length(p*vec2(.8,1.1))));gl_FragColor=vec4(c,1.);}`}))
 sea.rotation.x=-Math.PI/2;sea.position.y=-1.02;root.add(sea)
 const gates=[1,9].map(z=>{
  const m=new T.Mesh(new T.PlaneGeometry(1.15,1.5),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:uTime,open:{value:1}},
   vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:NOISE+`uniform float t,open;varying vec2 q;void main(){float r=length(q),a=atan(q.y,q.x);
    float n=fbm(vec3(cos(a+r*5.-t*1.7)*1.6,sin(a+r*5.-t*1.7)*1.6,r*3.+t*.5));
    float m=smoothstep(1.,.72,r+n*.18);
    vec3 c=mix(vec3(.45,.03,.16),vec3(2.2,.42,.1),pow(n,2.2)*2.)+vec3(1.9,.4,.1)*smoothstep(.55,.86,r)*m;
    gl_FragColor=vec4(c*m*mix(.16,1.,open),1.);}`}))
  root.add(m);return m
 })
 const hearth=new T.PointLight('#ffa050',9,5,1.7);root.add(hearth)

 function keep(g){
  G.model('castle',-.98,.02,5,.88,{ink:bio.tile})
  // Halls and champion show up beside the castle.
  g.halls?.forEach((el,n)=>{const q=[[-1.25,2.7],[-1.25,7.3],[-2.05,1.85],[-2.05,8.15]][n]||[-2,5];G.model('hall',q[0],.05,q[1],.92,{ink:Rune.elements[el].color,ry:n*.7});G.model('rock'+n%3,q[0],-.62,q[1],1.15,{ink:bio.rim[0],ry:n})})
 }
 // Trees, rocks and whatever else grows there.
 function plant(x,z,back,r){
  const n=bio.name,v=r(),M=(name,s,o={})=>G.model(name,x+(o.dx||0),o.y??-.78,z+(o.dz||0),s,{ry:r()*6.28,h:s*(.9+r()*.25),...o}),ink=bio.rim[v>.5?0:1]
  if(n==='ember'){
   const m=1+Math.floor(r()*2.2)
   for(let k=0;k<m;k++)M('basalt',(.62+r()*.45)*(.6+.4*back),{dx:r()*.8-.4,dz:r()*.8-.4,y:-1.02,ink,h:(.45+r()*.85)*back+.15})
   if(v>.8)M('dead',.75*(.6+.4*back),{ink:'#ffffff'})
   return
  }
  M('rock'+Math.floor(v*2.99),1.45+r()*.5,{y:-.98,ink,h:.9+r()*.6});if(r()>.5)M('rock'+Math.floor(r()*2.99),.5+r()*.5,{y:-.72,dx:.55*r()-.1,dz:.6*r()-.3,ink:bio.rim[0]})
  const s=.55+.45*back
  if(n==='meadow'){if(v>.16){M(v>.55?'spruce0':'spruce1',(.86+r()*.5)*s);if(r()>.55)M('spruce1',(.5+r()*.3)*s,{dx:.42,dz:.3*r()})}else M('leafy0',(.8+r()*.3)*s,{ink:'#4d6b34'})}
  else if(n==='fjord'){if(v>.4)M('spruceS',(.84+r()*.5)*s);else{const h=(.8+r()*1.3)*back;put('ice','crystal',x,-.9,z,.5,h,.5,'#8fc8ea',{rz:(r()-.5)*.4});put('ice','crystal',x+.25,-.9,z+.1,.3,h*.6,.3,'#a8d8f0',{rz:-.3})}}
  else if(n==='autumn'){if(v>.14)M(v>.55?'leafy0':'leafy1',(.82+r()*.5)*s,{ink:['#a8561f','#b88024','#7e3018','#8c6a22'][Math.floor(r()*4)]});else M('dead',.9*s)}
  else if(n==='jade'){
   if(v>.78){const h=(.9+r()*1.1)*back;put('stone','box',x,-.9+h/2,z,.42,h,.42,'#7d8a7c');put('stone','box',x,-.9+h,z,.58,.13,.58,'#66776a',{lay:1});put('glow','box',x,-.9+h*.6,z+.213,.06,.2*back,.012,'#5fffc8',{k:1.4})}
   else if(v>.12)M(v>.45?'leafy1':'leafy0',(.85+r()*.6)*s,{ink:['#2f6a48','#3d7a4a','#24584a'][Math.floor(r()*3)]})
  }else{
   if(v>.68){const s=(.6+r()*.8)*(.6+.4*back);put('stone','tube',x,-.45,z,.17*s,1*s,.17*s,'#a89aa4',{rz:(v-.8)*.6,lay:5});put('hide','bowl',x,.42*s-.35,z,1.1*s,-.42*s,1.1*s,'#6b4a55');for(let j=0;j<5;j++)put('glow','orb',x+Math.cos(j*1.3)*.32*s,.02+.33*s-.1*(j%2),z+Math.sin(j*1.3)*.32*s,.07*s,.04*s,.07*s,'#c8ff60',{k:1.2})}
   else if(v>.1)M('dead',(.75+r()*.6)*s)
  }
 }
 function apply(map){
  bio=BIOMES[map]
  const {hemi,sun}=lights,m=map===1?-1:1
  const wa=WATER[map];su.wet.value=wa?1:0;wa?.forEach((c,i)=>su['w'+i].value.set(c))
  scene.background=new T.Color(wa?wa[3]:bio.bg);scene.fog=new T.Fog(scene.background,34,75)
  hemi.color.set(bio.sky);hemi.groundColor.set(bio.soil);hemi.intensity=bio.env
  sun.color.set(bio.sun[0]);sun.intensity=bio.sun[1];sun.position.set(-8*m,12,5);su.sun.value.copy(sun.position).normalize();su.ray.value.set(bio.sun[0]);G.sky?.(map,bio)
  bio.sea.forEach((c,i)=>su['c'+i].value.set(c));su.gain.value=bio.gain
 }
 function build(g,yaw){
  G.use(0);G.wipe(0);G.turned=false;apply(g.map);bake(g.pathSet||Rune.pathSet,g.map,g.barred)
  G.turned=g.map===1
  put('stone','box',8,-.66,5,17.7,1.24,11.7,bio.cliff,{lay:1})
  let seed=91+g.map*7;const r=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<96;i++){
   const p=i/96*57,a=p<17.4?[p-.7,-.72]:p<28.5?[16.75,p-17.9]:p<45.9?[45.2-p,10.72]:[-.72,56.5-p]
   if(a[0]<0&&a[1]>1.6&&a[1]<8.4)continue
   const w=.5+r()*.55;G.model('rock'+Math.floor(r()*2.99),a[0]+r()*.25,-.4-r()*.2,a[1]+r()*.25,w*1.25,{h:.7+r()*.6,ink:bio.rim[r()>.5?0:1],ry:r()*6})
  }
  for(let x=-3;x<20;x++)for(let z=-4;z<15;z++){
   if(x>-1.5&&x<17.5&&z>-1.5&&z<11.5||x<0&&z>=1&&z<=9||r()<.36)continue
   plant(x+(r()-.5)*.4,z+(r()-.5)*.4,z<0?1:z>10?.42:.7,r)
  }
  if(bio.slab<.5&&bio.name!=='fjord')for(let i=0;i<300;i++){const x=r()*16.6-.3,z=r()*10.6-.3;if((g.pathSet||Rune.pathSet).has((G.turned?16-Math.round(x):Math.round(x))+','+(G.turned?10-Math.round(z):Math.round(z))))continue;r()>.16?G.model('tuft',x,0,z,.55+r()*.45,{ry:r()*6,ink:{autumn:'#a98444',jade:'#4f8a60',thorn:'#6a6a58'}[bio.name]||'#718a44'}):G.model('rock'+i%3,x,.01,z,.08+r()*.1,{ry:r()*6,ink:'#8a857a'})}
  G.turned=false
  const gx=g.map===1?16:0
  gates.forEach((m,k)=>{const z=k?9:1;m.position.set(gx-8,.74,z-5);m.rotation.y=yaw
   const cs=Math.cos(yaw),sn=Math.sin(yaw)
   G.model('gate',gx,.0,z,.86,{ry:yaw})})
  hearth.position.set(gx?7.3:-7.3,1.1,0)
  paint(g);G.turned=false;spots(g);hedges(g);G.turned=g.map===1;keep(g);G.turned=false
  for(const q of g.routes)for(let k=2;k<q.length-1;k+=4){
   const [x,z]=q[k],[u,v]=q[k+1],a=Math.atan2(u-x,v-z);if(Rune.jumps(q[k],q[k+1]))continue
   for(const d of [-1,1])put('glow','box',x+d*.09*Math.cos(a),.02,z-d*.09*Math.sin(a),.045,.02,.24,bio.arrow,{ry:a-d*.78,k:.7})
  }
  if(g.map>=3&&!g.detour)for(const z of [0,10])for(let x=1;x<6;x++)put('glow','box',x,.02,z,.4,.02,.045,bio.arrow,{k:.8})
 }
 // Thorn hedges fill the tiles where nothing can be built.
 function hedges(g){
  for(const [key,kind] of g.barred||[])if(kind==='hedge'){
   const [x,z]=key.split(',').map(Number),s=x*5.3+z*2.9
   G.model('dead',x,-.12,z,.6,{ry:s,h:.62,ink:'#5a6a50'})
   for(let i=0;i<9;i++){const a=s+i*.7,r=.12+.24*h2(x+i,z),u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;put('hide','claw',u,-.03,v,.75+.25*h2(z,i),.55+.4*h2(i,x),.75,['#4a7a34','#5f9440','#3c6430'][i%3],{ord:'YXZ',ry:a*1.7,lay:5})}
   for(let i=0;i<4;i++){const a=s+i*1.6;put('glow','orb',x+Math.cos(a)*.3,.2+.16*h2(i,z+x),z+Math.sin(a)*.3,.075,.075,.075,'#ff5a8a',{k:1.5})}
  }
 }
 // Special tiles stay readable with or without a tower on them.
 function spots(g){
  for(const f of g.fields){
   const {x,y:z}=f,free=!g.towers.some(t=>t.x===x&&t.y===z)
   if(f.kind==='high'){for(let i=0;i<7;i++){const a=i*.9+x,r=.43+.05*(i%2);G.model('rock'+i%3,x+Math.cos(a)*r,.0,z+Math.sin(a)*r,.24+.06*(i%3),{h:.3+.05*(i%3),ry:a,ink:'#a59a86'})}if(free){G.model('rock1',x,-.07,z,.98,{h:.42,ry:x,ink:'#a59a86'});G.model('rock2',x+.05,.09,z,.55,{h:.24,ry:z,ink:'#b8ad98'})}}
   else if(f.kind==='rune'){put('stone','tube',x,.02,z,.98,.07,.98,'#7d7a80',{lay:1});for(let i=0;i<4;i++){const a=i*Math.PI/2+.785;put('stone','box',x+Math.cos(a)*.5,.14,z+Math.sin(a)*.5,.11,.34,.09,'#8b8790',{ry:-a,lay:1,rz:.06})}}
   else for(let i=0;i<9;i++){const a=i*.698;G.model('rock'+i%3,x+Math.cos(a)*.46,.02,z+Math.sin(a)*.46,.2+.05*(i%2),{h:.18,ry:a*3,ink:'#8d9a9c'})}
  }
 }
 function live(g,dt){
  for(const f of g.fields){
   const {x,y:z}=f,b=1+.18*Math.sin(G.clock*2+x)
   if(f.kind==='rune'){const c=Rune.elements[f.el||'Wander'].color;put('glow','ring',x,.062,z,.84,.84,.12,c,{rx:Math.PI/2,k:1.3*b});for(let i=0;i<4;i++){const a=i*Math.PI/2+.785;put('glow','box',x+Math.cos(a)*.445,.16,z+Math.sin(a)*.445,.014,.14,.03,c,{ry:-a,k:1.6*b})}pooled(x,z,.7,c,.4*b)
    if(!g.towers.some(t=>t.x===x&&t.y===z))put('glow','shard',x,.42+.04*Math.sin(G.clock*1.7),z,.16,.36,.16,c,{ry:G.clock,k:1.5})}
   else if(f.kind==='spring'){put('ice','tube',x,.03,z,.82,.03,.82,'#4fa8c0');pooled(x,z,.75,'#58d8ff',.5*b);if(!G.quiet&&Math.random()<dt*3)spark(x+R(.3),.08,z+R(.3),0,R(.4,.2),0,1.1,.07,.02,'#a8f0ff',2.4)}
  }
  // Portals: enemies vanish in one and step out of the other.
  for(const r of g.routes)for(let i=1;i<r.length;i++)if(Rune.jumps(r[i-1],r[i]))for(const [[x,z],c,way] of [[r[i-1],'#8a4cff',1],[r[i],'#e08aff',-1]]){
   pooled(x,z,1.15,c,.9);for(let n=0;n<3;n++){const f=(G.clock*.5*way+n/3)%1,q=(f+1)%1;put('glow','ring',x,.05+.02*n,z,1.05-.8*q,1.05-.8*q,.3,c,{rx:Math.PI/2,k:.5+1.6*q})}
   for(let n=0;n<6;n++){const a=G.clock*1.4*way+n*1.047;put('glow','shard',x+Math.cos(a)*.5,.3+.14*Math.sin(G.clock*2+n),z+Math.sin(a)*.5,.06,.2,.06,c,{ry:a,k:2.2})}
   if(!G.quiet&&Math.random()<dt*6)spark(x+R(.35),.1,z+R(.35),0,R(1.4,.8),0,R(.8,.4),.1,.02,c,3)
  }
  if(!G.quiet)for(const [key,kind] of g.barred||[])if(kind==='lava'&&Math.random()<dt*.35){const [x,z]=key.split(',').map(Number);spark(x+R(.4),.05,z+R(.4),R(.2),R(1.3,.6),R(.2),R(1.4,.6),.09,.02,'#ff8a30',4)}
  hearth.intensity=9+1.2*Math.sin(G.clock*9)+.8*Math.sin(G.clock*23)
  if(ground)ground.material.emissiveIntensity=2.4+.5*Math.sin(G.clock*1.1)
  const w=g.wave+(g.active?0:1),gx=g.map===1?16:0
  gates.forEach((m,k)=>{
   const z=k?9:1,open=g.routes.some((r,i)=>r[0][1]===z&&(Rune.routeFor(w,0)===i||Rune.routeFor(w,1)===i)),u=m.material.uniforms.open
   u.value+=((open?1:0)-u.value)*Math.min(1,dt*3);pooled(gx,z,1.3,'#ff4a2a',.12+.55*u.value)
   if(open&&!G.quiet&&Math.random()<dt*7)spark(gx+R(.4),R(1.3,.2),z+R(.2),R(.5),R(.5),R(.4),R(1,.5),.1,.02,'#ff7a45',4)
  })
  if(G.quiet)return
  const n=bio.name,c=bio.mote
  if(n==='fjord'){for(let i=0;i<2;i++)if(Math.random()<dt*22)spark(R(20,-4),R(6,2.5),R(14,-4),R(.5),R(-.5,-.9),R(.3),R(6,3),.075,.06,c,1.1,0,.05)}
  else if(n==='autumn'){if(Math.random()<dt*9)spark(R(20,-4),R(4,2),R(13,-4),R(.8),R(-.3,-.6),R(.4),R(6,4),.17,.15,Math.random()>.5?c:'#d8501c',.9,3,.06)}
  else{if(Math.random()<dt*14)spark(R(19,-3),n==='ember'?R(.4,-.9):R(1.6,.1),R(13,-3),R(.25),R(.4,.05)+(n==='ember'?.25:0),R(.2),R(5,2.4),.075,.03,c,n==='ember'?3.4:2.2,0,.12,.03)
   if(n==='ember'&&Math.random()<dt*2)spark(R(21,-5),-.9,R(15,-5),R(.1),R(.4,.2),R(.1),R(4,2.5),1.4,3.2,'#241112',.7,2,.4)
   if(n==='thorn'&&Math.random()<dt*2)spark(R(19,-3),.1,R(12,-2),R(.2),.05,R(.1),5,1.4,2.6,'#33422a',.25,2,.3)}
 }
 return {build,live,apply,get bio(){return bio}}
}
