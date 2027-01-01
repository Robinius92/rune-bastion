// Rune Bastion graphics core: materials, shapes, instancing, particles, ribbons, bloom.
import * as T from './three.mjs'
import {surface,depthOf,unpack,loadSurfaces,uDetail} from './surface.mjs'
import {meta,blob} from './models.mjs'
export const NOISE=`
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17;}
`


const h2=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)}
export const R=(a=1,b=-a)=>b+Math.random()*(a-b)
export function createGfx(renderer,scene,camera){
 const gpu=!!renderer.isWebGLRenderer
 const root=new T.Group();scene.add(root)
 const col=new T.Color(),tcol=new T.Color(),mtx=new T.Object3D(),dirv=new T.Vector3(),side=new T.Vector3()
 const uTime={value:0}
 const G={clock:0,quiet:false,turned:false,lift:0,eye:new T.Vector3(),root,gpu,camera,uTime,shapes:null}
 /* ---------- materials ---------- */
 const solid=o=>new T.MeshStandardMaterial(o)
 const mats={
  stone:surface(solid({roughness:.9}),null,{rim:.15}),
  metal:surface(solid({roughness:.4,metalness:.8}),null,{rim:.2}),
  ice:surface(solid({roughness:.12}),null,{rim:1.2}),
  hide:surface(solid({roughness:.7,side:T.DoubleSide}),null,{rim:.3}),
  glow:new T.MeshBasicMaterial(),
  pool:decal('float d=length(q);float a=pow(max(0.,1.-d),2.2);'),
  shade:new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 q;varying float c;void main(){q=position.xy*2.;c=instanceColor.r;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;varying float c;void main(){vec2 a=abs(q);float d=length(max(a-.45,0.))/.55;gl_FragColor=vec4(0.,0.,0.,c*pow(max(0.,1.-d),1.6));}'}),
  wave:decal('float d=length(q);float a=smoothstep(.55,.93,d)*smoothstep(1.,.93,d);')
 }
 function decal(body){
  return new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:'varying vec2 q;varying vec3 c;void main(){q=position.xy*2.;c=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 q;varying vec3 c;void main(){'+body+'gl_FragColor=vec4(c*a,1.);}'})
 }

 /* ---------- shapes ---------- */
 function flat(g){const a=g.index?g.toNonIndexed():g;a.computeVertexNormals();return a}
 function chamfer(){
  const s=new T.Shape(),r=.43
  s.moveTo(-r,-r);s.lineTo(r,-r);s.lineTo(r,r);s.lineTo(-r,r)
  const g=new T.ExtrudeGeometry(s,{depth:.86,bevelEnabled:true,bevelThickness:.07,bevelSize:.07,bevelSegments:1});g.translate(0,0,-.43);return g
 }
 // A tapering claw that leans out, then curls back over its base.
 function claw(){
  const rings=12,seg=9,p=[],ix=[]
  for(let i=0;i<=rings;i++){
   const t=i/rings,cx=Math.sin(t*Math.PI*.86)*.34-.08*t,cy=t,r=.15*(1-t)**.75+.004
   for(let j=0;j<seg;j++){const a=j/seg*Math.PI*2;p.push(cx+Math.cos(a)*r,cy,Math.sin(a)*r)}
  }
  for(let i=0;i<rings;i++)for(let j=0;j<seg;j++){const a=i*seg+j,b=i*seg+(j+1)%seg;ix.push(a,a+seg,b,b,a+seg,b+seg)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g
 }
 // One bat wing, spread towards +x.
 function wing(){
  const v=[[0,0],[.34,-.3],[.98,-.26],[.74,.02],[.8,.36],[.48,.2],[.36,.5],[.16,.26],[0,.24]],p=[]
  for(let i=1;i<v.length-1;i++)for(const [x,z] of [v[0],v[i],v[i+1]])p.push(x,Math.sin(x*2.6)*.1,z)
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g
 }
 function rock(seed){
  const g=new T.IcosahedronGeometry(.5,3),a=g.attributes.position
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=.8+.38*Math.abs(Math.sin(x*7.1+seed)*Math.cos(y*6.3+seed*2)+Math.sin(z*8.7+seed))*.7
   a.setXYZ(i,x*k,y*k,z*k)
  }
  return flat(g)
 }
 const pts=a=>a.map(([x,y])=>new T.Vector2(x,y))
 const shapes={
  box:chamfer(),
  tower:flat(new T.CylinderGeometry(.36,.5,1,8)),
  tube:new T.CylinderGeometry(.5,.5,1,20),
  hex:flat(new T.CylinderGeometry(.46,.5,1,6)),
  cone:new T.ConeGeometry(.5,1,16,3),
  spike:new T.ConeGeometry(.5,1,9,2),
  crystal:flat(new T.LatheGeometry(pts([[0,0],[.3,.02],[.5,.62],[0,1]]),6)),
  shard:flat(new T.OctahedronGeometry(.5)),
  bowl:new T.LatheGeometry(pts([[0,0],[.2,.05],[.36,.24],[.47,.6],[.5,1],[.41,1],[.36,.62],[0,.5]]),22),
  orb:new T.IcosahedronGeometry(.5,3),
  ring:new T.TorusGeometry(.5,.055,8,30),
  hair:new T.TorusGeometry(.5,.0045,5,90),
  claw:claw(),wing:wing(),rock:rock(1.3),rock2:rock(4.1),
  quad:new T.PlaneGeometry(1,1)
 }
 const still={},moving={},WOOD=new Set(['#6e4a30','#5a3c28','#3c2a20','#40281c','#4a3a2a','#d8b078','#5a3826','#3c2c20'])
 const LAYERS={box:0,tower:0,tube:0,hex:1,cone:2,spike:1,claw:1,rock:1,rock2:1,orb:5,crystal:1,shard:1,bowl:0,ring:3}
 const layerOf=(mat,shape,c)=>mat==='metal'?4:mat==='ice'?8:mat==='hide'?shape==='box'?10:5:WOOD.has(c)?3:LAYERS[shape]??1
 let pool=still
 function put(mat,shape,x,y,z,w,h,d,c,{ry=0,rx=0,rz=0,k=1,ord='XYZ',tint=null,lay=null}={}){
  if(!(w&&h&&d))return
  if(G.lift&&mat!=='pool'&&mat!=='shade'&&mat!=='wave')y+=G.lift
  if(h<0){h=-h;rx+=Math.PI}
  if(G.turned){x=16-x;z=10-z;ry+=Math.PI;if(rx||rz)ord='YXZ'}
  const key=mat+shape,cap=pool===still?4200:1400
  let m=pool[key]
  if(!m){
   const own=shapes[shape].clone();m=pool[key]=new T.InstancedMesh(own,mats[mat],cap);m.count=0;m.frustumCulled=false
   m.layerAt=new T.InstancedBufferAttribute(new Float32Array(cap),1);m.layerAt.setUsage(T.DynamicDrawUsage);own.setAttribute('aLayer',m.layerAt)
   const solid=['stone','metal','ice','hide'].includes(mat)
   m.castShadow=solid;m.receiveShadow=solid
   if(mat==='pool'||mat==='wave')m.renderOrder=2;if(mat==='shade')m.renderOrder=1
   root.add(m)
  }
  if(m.count>=cap)return
  mtx.position.set(x-8,y,z-5);mtx.rotation.set(rx,ry,rz,ord);mtx.scale.set(w,h,d);mtx.updateMatrix()
  m.layerAt.array[m.count]=lay??layerOf(mat,shape,c);m.setMatrixAt(m.count,mtx.matrix);col.set(c);if(tint)col.lerp(tcol.set(tint),.6);m.setColorAt(m.count++,col.multiplyScalar(k))
 }
 /* ---------- sculpted models ---------- */
 const sculpts={}
 let low=!!globalThis.matchMedia?.('(pointer:coarse)').matches
 function model(name,x,y,z,w,{ry=0,rx=0,rz=0,h=w,d=w,phase=0,swing=0,idle=1,ink='#ffffff',tint=null,by=.5,ord='YXZ'}={}){
  if(!gpu)return
  if(G.lift)y+=G.lift
  if(G.turned){x=16-x;z=10-z;ry+=Math.PI}
  const key='@'+name;let m=pool[key]
  if(!m){
   const q=sculpts[name+low]||=unpack(meta,blob,name,low),cap=pool===still?300:120,geo=q.geo.clone()
   q.mat||=surface(solid({}),q,{rim:.22});q.dep||=depthOf(q)
   m=pool[key]=new T.InstancedMesh(geo,q.mat,cap);m.customDepthMaterial=q.dep;m.count=0;m.frustumCulled=false;m.castShadow=!(low?/^(spruce|leafy|rock|dead|basalt|tuft|plinth)/:/^(tuft|plinth)/).test(name);m.receiveShadow=true
   m.animAt=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);m.tintAt=new T.InstancedBufferAttribute(new Float32Array(cap*4),4)
   for(const a of [m.animAt,m.tintAt])a.setUsage(T.DynamicDrawUsage)
   geo.setAttribute('aAnim',m.animAt);geo.setAttribute('aTint',m.tintAt);root.add(m)
  }
  const i=m.count;if(i>=m.instanceMatrix.count)return
  mtx.position.set(x-8,y,z-5);mtx.rotation.set(rx,ry,rz,ord);mtx.scale.set(w,h,d);mtx.updateMatrix();m.setMatrixAt(i,mtx.matrix);m.setColorAt(i,col.set(ink))
  m.animAt.array.set([phase,swing,G.clock+phase*.1,idle],i*4)
  if(tint){col.set(tint);m.tintAt.array.set([col.r,col.g,col.b,by],i*4)}else m.tintAt.array[i*4+3]=0
  m.count++
 }
 // Weak devices swap to the light meshes once.
 G.lighten=()=>{if(low)return false;low=true;uDetail.value=.8;for(const p of [still,moving])for(const k of Object.keys(p))if(k[0]==='@'){root.remove(p[k]);p[k].geometry.dispose();p[k].dispose();delete p[k]}return true}
 if(gpu)loadSurfaces(renderer,()=>G.ready?.())
 const shade=(x,z,r,k=.6,y=.012)=>put('shade','quad',x,y,z,r*2,r*2,1,'#ffffff',{rx:-Math.PI/2,k})
 const clear=p=>{for(const m of Object.values(p))m.count=0}
 function send(p){for(const m of Object.values(p)){if(!m.count)continue;for(const a of [m.instanceMatrix,m.instanceColor,m.layerAt,m.animAt,m.tintAt]){if(!a)continue;a.clearUpdateRanges();a.addUpdateRange(0,m.count*a.itemSize);a.needsUpdate=true}}}
 const pooled=(x,z,r,c,k,y=.03)=>put('pool','quad',x,y,z,r*2,r*2,1,c,{rx:-Math.PI/2,k:k*.6})

 /* ---------- particles: one ring buffer, animated on the GPU ---------- */
 const N=3600,pp=new Float32Array(N*3),pv=new Float32Array(N*3),pi=new Float32Array(N*4).fill(-99),pc=new Float32Array(N*4),pm=new Float32Array(N*3)
 const pg=new T.BufferGeometry(),attr={}
 for(const [k,a,n] of [['position',pp,3],['vel',pv,3],['info',pi,4],['tint',pc,4],['misc',pm,3]]){attr[k]=new T.BufferAttribute(a,n);attr[k].setUsage(T.DynamicDrawUsage);pg.setAttribute(k,attr[k])}
 const uPix={value:40}
 const dust=new T.Points(pg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{t:uTime,pix:uPix},
  vertexShader:`attribute vec3 vel,misc;attribute vec4 info,tint;uniform float t,pix;varying vec4 c;varying float a,seed;
   void main(){float s=t-info.x;a=s/info.y;c=tint;seed=fract(info.x*7.13+position.x*3.7+position.z);
    vec3 p=position+vel*(1.-exp(-misc.x*s))/misc.x+vec3(0.,.5*misc.y*s*s,0.);
    gl_Position=(a<0.||a>=1.)?vec4(9.,9.,9.,1.):projectionMatrix*viewMatrix*vec4(p,1.);
    gl_PointSize=mix(info.z,info.w,a)*pix/gl_Position.w;}`,
  fragmentShader:NOISE+`varying vec4 c;varying float a,seed;void main(){
    vec2 q=gl_PointCoord*2.-1.;float r=length(q),kind=c.a;
    if(kind<.5){float m=pow(max(0.,1.-r),1.7)*(1.-a);gl_FragColor=vec4(c.rgb*m,0.);}
    else if(kind<1.5){ // flame licks
     float n=fbm(vec3(q*1.6+vec2(seed*9.,a*2.+seed*5.),seed*8.));float m=smoothstep(.95,.2,r+n*.75-.12)*(1.-a*a);
     vec3 f=mix(c.rgb,vec3(c.r*.5,c.g*.12,c.b*.05),smoothstep(.1,.85,a+r*.3));gl_FragColor=vec4(f*m,m*.12);}
    else if(kind<2.5){ // smoke
     float n=fbm(vec3(q*1.3+seed*9.,seed*7.+a));float m=smoothstep(1.,.15,r+n*.6-.15)*smoothstep(0.,.18,a)*(1.-a)*.55;gl_FragColor=vec4(c.rgb*m,m);}
    else{ // splinter
     float w=seed*6.283+a*5.;vec2 e=mat2(cos(w),-sin(w),sin(w),cos(w))*q;float m=smoothstep(1.,.72,abs(e.x)*3.4+abs(e.y));gl_FragColor=vec4(c.rgb*m*(1.-a*a),m*.5*(1.-a));}
   }`}))
 dust.frustumCulled=false;dust.renderOrder=4;root.add(dust)
 let head=0,wrote=false
 function spark(x,y,z,vx,vy,vz,life,s0,s1,c,k,kind=0,drag=1.5,grav=0){
  const i=head;head=(head+1)%N;wrote=true
  pp[i*3]=x-8;pp[i*3+1]=y;pp[i*3+2]=z-5;pv[i*3]=vx;pv[i*3+1]=vy;pv[i*3+2]=vz
  pi[i*4]=G.clock;pi[i*4+1]=life;pi[i*4+2]=s0;pi[i*4+3]=s1
  col.set(c);pc[i*4]=col.r*k;pc[i*4+1]=col.g*k;pc[i*4+2]=col.b*k;pc[i*4+3]=kind
  pm[i*3]=drag;pm[i*3+1]=grav;pm[i*3+2]=0
 }
 
 /* ---------- lightning ribbons ---------- */
 const BV=6000,bp=new Float32Array(BV*3),bu=new Float32Array(BV*4),bc=new Float32Array(BV*3),bg=new T.BufferGeometry(),bix=[]
 for(let i=0;i<BV/4;i++)bix.push(i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3)
 bg.setIndex(bix)
 const ap=new T.BufferAttribute(bp,3),au=new T.BufferAttribute(bu,4),ac=new T.BufferAttribute(bc,3);ac.setUsage(T.DynamicDrawUsage);bg.setAttribute('ink',ac);ap.setUsage(T.DynamicDrawUsage);au.setUsage(T.DynamicDrawUsage)
 bg.setAttribute('position',ap);bg.setAttribute('info',au)
 const web=new T.Mesh(bg,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:'attribute vec4 info;attribute vec3 ink;varying vec4 i;varying vec3 c;void main(){i=info;c=ink;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec4 i;varying vec3 c;void main(){float d=abs(i.x);float core=smoothstep(.34,.08,d),halo=pow(max(0.,1.-d),2.6);gl_FragColor=vec4((c*halo*1.9+(c*.6+.75)*core*2.2)*i.y,1.);}'}))
 web.frustumCulled=false;web.renderOrder=5;root.add(web)
 let bn=0
 function ribbon(a,b,width,power,jag,seed,ink='#9a5cff'){
  col.set(ink);const kr=col.r,kg=col.g,kb=col.b
  const L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=jag===0?1:Math.max(3,Math.min(14,Math.round(L*6)))*1
  let px=0,py=0,pz=0
  dirv.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();side.crossVectors(dirv,G.eye).normalize()
  const pt=[]
  for(let i=0;i<=n;i++){
   const f=i/n,e=Math.sin(f*Math.PI)**.6*jag,q=(h2(seed+i*3.1,seed*1.7)-.5)*2*e,u=(h2(seed*2.3+i,seed+5)-.5)*2*e
   px=a[0]+(b[0]-a[0])*f-8+side.x*q;py=a[1]+(b[1]-a[1])*f+side.y*q+u*.5;pz=a[2]+(b[2]-a[2])*f-5+side.z*q
   pt.push([px,py,pz])
  }
  for(let i=0;i<n;i++){
   if(bn+4>BV)return pt
   for(const [q,s] of [[pt[i],-1],[pt[i],1],[pt[i+1],-1],[pt[i+1],1]]){
    bp[bn*3]=q[0]+side.x*s*width;bp[bn*3+1]=q[1]+side.y*s*width;bp[bn*3+2]=q[2]+side.z*s*width
    bu[bn*4]=s;bu[bn*4+1]=power;bu[bn*4+2]=0;bc[bn*3]=kr;bc[bn*3+1]=kg;bc[bn*3+2]=kb;bn++
   }
  }
  return pt
 }

 /* ---------- bloom, tone curve, vignette ---------- */
 let post=null,vw=0,vh=0
 function targets(w,h){
  if(post&&vw===w&&vh===h)return post
  vw=w;vh=h
  if(!post){
   const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2)),sc=new T.Scene();sc.add(quad);quad.frustumCulled=false
   const pass=(fs,u)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D a;'+fs})
   const o={type:T.HalfFloatType,depthBuffer:false}
   post={cam,quad,sc,main:new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}),mips:[0,1,2,3,4].map(()=>new T.WebGLRenderTarget(4,4,o)),
    pick:pass('void main(){vec3 c=clamp(texture2D(a,v).rgb,0.,9.);float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.05,2.4,m),1.);}',{a:{value:null}}),
    down:pass('uniform vec2 px;void main(){vec3 c=texture2D(a,v).rgb*4.;c+=texture2D(a,v+px).rgb+texture2D(a,v-px).rgb+texture2D(a,v+vec2(px.x,-px.y)).rgb+texture2D(a,v+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(c/8.,1.);}',{a:{value:null},px:{value:new T.Vector2()}}),
    up:pass('uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture2D(a,v+vec2(i,j)*px).rgb*(i==0?2.:1.)*(j==0?2.:1.);gl_FragColor=vec4(c/16.*.85,1.);}',{a:{value:null},px:{value:new T.Vector2()}}),
    mix:pass(`uniform sampler2D b;void main(){vec3 c=max(texture2D(a,v).rgb,0.)+texture2D(b,v).rgb*.3;
     vec2 q=v-.5;c*=1.-dot(q,q)*.6;c*=1.28;
     c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
     float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.04);c=mix(c,c*c*(3.-2.*c),.22);
     gl_FragColor=vec4(mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c)),1.);}`,{a:{value:null},b:{value:null}})}
   post.up.blending=T.AdditiveBlending;post.up.transparent=true
  }
  post.main.setSize(w,h);post.mips.forEach((m,i)=>m.setSize(Math.max(2,w>>(i+1)),Math.max(2,h>>(i+1))))
  return post
 }
 const buf=new T.Vector2()
 function render(){
  if(!gpu){renderer.render(scene,camera);return}
  renderer.getDrawingBufferSize(buf)
  const p=targets(buf.x,buf.y),run=(m,to)=>{p.quad.material=m;renderer.setRenderTarget(to);renderer.render(p.sc,p.cam)}
  uPix.value=buf.y/(2*Math.tan(camera.fov*Math.PI/360))
  renderer.setRenderTarget(p.main);renderer.render(scene,camera)
  const auto=renderer.autoClear
  p.pick.uniforms.a.value=p.main.texture;run(p.pick,p.mips[0])
  for(let i=1;i<5;i++){p.down.uniforms.a.value=p.mips[i-1].texture;p.down.uniforms.px.value.set(1/p.mips[i-1].width,1/p.mips[i-1].height);run(p.down,p.mips[i])}
  renderer.autoClear=false
  for(let i=4;i>0;i--){p.up.uniforms.a.value=p.mips[i].texture;p.up.uniforms.px.value.set(1/p.mips[i].width,1/p.mips[i].height);run(p.up,p.mips[i-1])}
  renderer.autoClear=auto
  p.mix.uniforms.a.value=p.main.texture;p.mix.uniforms.b.value=p.mips[0].texture;run(p.mix,null)
 }


 // Lights that follow the action. The count stays fixed so shaders never recompile.
 const lamps=[0,1,2].map(()=>{const l=new T.PointLight('#ff8a3c',0,4.5,1.6);root.add(l);return l}),glows=[]
 let turnAt=0
 G.flash=(x,y,z,c,power,life)=>{glows[turnAt]={x,y,z,c,power,life,born:G.clock};turnAt=(turnAt+1)%3}
 G.use=v=>{pool=v?moving:still}
 G.wipe=v=>clear(v?moving:still)
 G.begin=dt=>{G.clock+=dt;uTime.value=G.clock;pool=moving;clear(moving);bn=0;camera.getWorldDirection(G.eye)
  lamps.forEach((l,i)=>{const f=glows[i],p=f?(G.clock-f.born)/f.life:1;if(p>=1){l.intensity=0;return}l.position.set(f.x-8,f.y,f.z-5);l.color.set(f.c);l.intensity=f.power*(1-p)**1.6})}
 G.upload=()=>{send(still);send(moving);if(wrote){for(const a of Object.values(attr))a.needsUpdate=true;wrote=false}
  bg.setDrawRange(0,bn/4*6);ap.needsUpdate=au.needsUpdate=ac.needsUpdate=true}
 G.render=render
 // Portrait of a single building on a transparent ground, used by the menus.
 G.portrait=(build,half=.98,high=.62)=>{
  if(!gpu)return ''
  const px=176,rt=new T.WebGLRenderTarget(px,px,{type:T.HalfFloatType,samples:4}),cam=new T.OrthographicCamera(-half,half,half,-half,.1,40)
  cam.position.set(4.6,7.4,9);cam.lookAt(0,high,0)
  const hidden=root.children.filter(m=>m.visible&&!m.isInstancedMesh&&!m.isLight);hidden.forEach(m=>m.visible=false)
  const bgd=scene.background,turned=G.turned;scene.background=null;G.turned=false
  clear(still);clear(moving);pool=still;build();send(still)
  for(const m of root.children)if(m.visible&&m.isInstancedMesh&&m.material.transparent){m.visible=false;hidden.push(m)}
  const cc=renderer.getClearColor(new T.Color()).clone(),ca=renderer.getClearAlpha()
  renderer.setClearColor(0,0);renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam)
  const raw=new Uint16Array(px*px*4);renderer.readRenderTargetPixels(rt,0,0,px,px,raw)
  renderer.setRenderTarget(null);renderer.setClearColor(cc,ca);rt.dispose()
  clear(still);hidden.forEach(m=>m.visible=true);scene.background=bgd;G.turned=turned
  const c=document.createElement('canvas');c.width=c.height=px
  const x=c.getContext('2d'),im=x.createImageData(px,px),f=T.DataUtils.fromHalfFloat
  for(let j=0;j<px;j++)for(let i=0;i<px;i++){
   const a=(j*px+i)*4,b=((px-1-j)*px+i)*4
   for(let k=0;k<3;k++){let v=f(raw[a+k])*1.5;v=Math.min(1,Math.max(0,(v*(2.51*v+.03))/(v*(2.43*v+.59)+.14)));im.data[b+k]=255*(v<.0031308?v*12.92:1.055*v**(1/2.4)-.055)}
   im.data[b+3]=255*Math.min(1,f(raw[a+3]))
  }
  x.putImageData(im,0,0);return c.toDataURL()
 }
 return Object.assign(G,{put,pooled,shade,model,spark,ribbon})
}
