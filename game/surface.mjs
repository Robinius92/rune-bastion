// Surface shading shared by every solid thing: real texture maps, relief, wear, and bones for sculpted models.
import * as T from './three.mjs'
// layer: texture, tiles per unit, tone, relief, roughness, metalness
const LAY=[[0,1.15,1,.034,.86,0],[1,.8,1,.05,.88,0],[2,1.5,1,.035,.78,0],[3,1.35,1,.02,.8,0],[4,1.6,.75,.014,.46,.8],[5,3.1,.7,.008,.64,0],[6,1.4,1.1,.05,.9,0],[7,1.6,.9,.03,.95,0],[1,.6,.45,.018,.1,0],[5,1.6,.35,.006,.6,0],[7,3.4,.7,.01,.9,0],[4,1.8,.5,.01,.38,.85]]
export const uTex={value:null},uDetail={value:1}
export function loadSurfaces(renderer,done){
 const N=512,n=8,blank=new Uint8Array(4*n).fill(128)
 const t=new T.DataArrayTexture(blank,1,1,n);t.needsUpdate=true;uTex.value=t
 const im=new Image();im.onerror=done;im.onload=()=>{try{
  const c=document.createElement('canvas');c.width=N;c.height=N*n;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0)
  const a=new T.DataArrayTexture(new Uint8Array(x.getImageData(0,0,N,N*n).data.buffer),N,N,n)
  a.format=T.RGBAFormat;a.wrapS=a.wrapT=T.RepeatWrapping;a.minFilter=T.LinearMipmapLinearFilter;a.magFilter=T.LinearFilter;a.generateMipmaps=true;a.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());a.needsUpdate=true
  uTex.value.dispose();uTex.value=a}catch{}done()}
 im.src=new URL('./surfaces.webp?v=540',import.meta.url).href
}
export const BONES=`uniform vec4 uB0[11];uniform vec4 uB1[11];
attribute vec4 aAnim;attribute vec4 aRig;
mat3 bone42(out vec3 pivot){int i=int(aRig.z+.5);if(i==0||aRig.w<.02){pivot=vec3(0.);return mat3(1.);}
 vec4 a=uB0[i-1],b=uB1[i-1];pivot=a.xyz;float th=(b.z>0.?sin(aAnim.z*b.z+b.y)*aAnim.w:sin(aAnim.x+b.y)*aAnim.y)*b.x*aRig.w,c=cos(th),s=sin(th);
 return a.w<.5?mat3(1.,0.,0.,0.,c,s,0.,-s,c):a.w<1.5?mat3(c,0.,-s,0.,1.,0.,s,0.,c):mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
`
const TABLE='const vec4 LA[12]=vec4[12]('+LAY.map(l=>`vec4(${l.slice(0,4).map(v=>v.toFixed(3))})`)+');const vec2 LB[12]=vec2[12]('+LAY.map(l=>`vec2(${l.slice(4).map(v=>v.toFixed(3))})`)+');'
const FRAG=`uniform mediump sampler2DArray uTex;uniform float uDetail;varying vec3 vP42,vN42;centroid varying vec4 vC42;flat varying vec4 vM42;centroid varying vec4 vS42;centroid varying float vY42;
${TABLE}
vec3 tone42,bump42;float glow42;
vec3 perturb42(vec3 pos,vec3 N,vec2 dH,float side){vec3 sx=dFdx(pos),sy=dFdy(pos),r1=cross(sy,N),r2=cross(N,sx);float det=dot(sx,r1)*side;vec3 g=sign(det)*(dH.x*r1+dH.y*r2);return normalize(abs(det)*N-g);}
`
// model: sculpted mesh with its own colours, otherwise an instanced basic shape
export function surface(m,model,{rim=0}={}){
 m.onBeforeCompile=s=>{
  s.uniforms.uTex=uTex;s.uniforms.uDetail=uDetail;if(model){s.uniforms.uB0={value:model.b0};s.uniforms.uB1={value:model.b1}}
  s.vertexShader=(model?BONES+'attribute vec4 aCol;attribute vec4 aMat;attribute vec4 aTint;':'attribute float aLayer;')+'varying vec3 vP42,vN42;centroid varying vec4 vC42;flat varying vec4 vM42;centroid varying vec4 vS42;centroid varying float vY42;\n'+s.vertexShader
   .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
    vec3 sc42=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vN42=objectNormal/sc42;vP42=position*sc42+fract(instanceMatrix[3].xyz*vec3(3.17,0.,5.31))*3.;`+(model?`
    vec3 pv42;mat3 bn42=bone42(pv42);objectNormal=bn42*objectNormal;
    vC42=vec4(pow(aCol.rgb,vec3(2.2)),aRig.x);float ly=floor(aMat.x*255.+.5),ti=step(16.,ly);vM42=vec4(ly-16.*ti,ti,0.,0.);vS42=aTint;`:`
    vC42=vec4(1.);vM42=vec4(aLayer,0.,0.,0.);vS42=vec4(0.);`))
   .replace('#include <begin_vertex>',model?`vec3 transformed=bn42*(position-pv42)+pv42;vC42.a=aRig.x;vN42=objectNormal/sc42;vN42=normal/sc42;
    vY42=aMat.y;`:`#include <begin_vertex>
    vY42=1.;`)
   .replace('#include <project_vertex>',`#include <project_vertex>
    vY42*=mix(.62,1.,smoothstep(-.05,.4,(instanceMatrix*vec4(transformed,1.)).y+${model?'.12':'0.'}));`)
   .replace('#include <color_vertex>',model?`vColor=vec4(mix(vec3(1.),instanceColor.rgb,step(16.,floor(aMat.x*255.+.5))),1.).rgb;`:'#include <color_vertex>')
  s.fragmentShader=FRAG+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    // Off the edge of a thin triangle interpolated values run far out of range and bloom blows them up to coloured flashes.
    vec4 c42=clamp(vC42,0.,1.),s42=clamp(vS42,0.,1.);float y42=clamp(vY42,0.,1.);
    int L42=int(vM42.x+.5);vec4 la=LA[L42];vec2 lb=LB[L42];vec3 an=abs(normalize(vN42));vec2 uv,ux,uy;vec3 px=dFdx(vP42),py=dFdy(vP42);
    if(an.y>an.x&&an.y>an.z){uv=vP42.xz;ux=px.xz;uy=py.xz;}else if(an.x>an.z){uv=vP42.zy;ux=px.zy;uy=py.zy;}else{uv=vP42.xy;ux=px.xy;uy=py.xy;}
    uv*=la.y;ux*=la.y;uy*=la.y;uv.y=-uv.y;ux.y=-ux.y;uy.y=-uy.y;
    vec3 tx=textureGrad(uTex,vec3(uv,la.x),ux,uy).rgb;
    float far=1.-smoothstep(.02,.12,length(ux)+length(uy))*.6;
    vec2 dh=vec2(textureGrad(uTex,vec3(uv+ux,la.x),ux,uy).r-tx.r,textureGrad(uTex,vec3(uv+uy,la.x),ux,uy).r-tx.r)*la.w*far*uDetail;
    glow42=c42.a*${model?'1.':'0.'};
    vec3 base42=diffuseColor.rgb*c42.rgb;
    base42*=mix(1.,.34+tx.g*1.32,la.z);
    base42*=mix(1.,.45+y42*.62,.9);
    base42=mix(base42,s42.rgb*(.35+dot(base42,vec3(1.2))),s42.a*(1.-glow42));
    base42=mix(vec3(dot(base42,vec3(.3,.55,.15))),base42,.8)*.86;
    diffuseColor.rgb=mix(base42,vec3(0.),glow42);`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(lb.x+(tx.b-.6)*(lb.y>.5?.7:.3),.06,1.);')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=lb.y*(1.-glow42);')
   .replace('#include <normal_fragment_maps>','normal=perturb42(-vViewPosition,normal,dh,faceDirection);')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=.25+.75*y42;reflectedLight.indirectSpecular*=y42*y42*mix(.35,1.,step(.5,lb.y)+step(lb.x,.2));')
   .replace('#include <opaque_fragment>',`
    float f42=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);
    outgoingLight+=diffuseColor.rgb*f42*(L42==8?2.2:${rim.toFixed(2)});if(L42==8)outgoingLight+=base42*.35;
    outgoingLight+=${model?'c42.rgb*vColor.rgb*glow42*2.6':'vec3(0.)'};
    outgoingLight=clamp(outgoingLight,0.,40.);
    #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>'s42'+(model?'m':'i')+rim
 return m
}
export function depthOf(model){
 const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
 m.onBeforeCompile=s=>{s.uniforms.uB0={value:model.b0};s.uniforms.uB1={value:model.b1};s.vertexShader=BONES+s.vertexShader.replace('#include <begin_vertex>','vec3 pv42;mat3 bn42=bone42(pv42);vec3 transformed=bn42*(position-pv42)+pv42;')}
 m.customProgramCacheKey=()=>'d42';return m
}
/* ---------- unpacking ---------- */
export function unpack(meta,raw,name,low){
 const m=meta[name],[at,n,k]=low?m.low:m.hi,pos=new Float32Array(n*3),nor=new Int8Array(n*3),col=new Uint8Array(n*4),mat=new Uint8Array(n*4),rig=new Float32Array(n*4),e=raw.subarray(at+n*9)
 for(let c=0;c<3;c++){let v=0;for(let i=0;i<n;i++){const j=at+c*n+i;v=v+raw[j]+(raw[j+n*3]<<8)&65535;pos[i*3+c]=m.lo[c]+v/4095*m.s;nor[i*3+c]=raw[at+n*6+c*n+i]<<24>>24}}
 for(let i=0;i<n;i++){for(let c=0;c<3;c++)col[i*4+c]=e[c*n+i];col[i*4+3]=255;mat[i*4]=e[4*n+i];mat[i*4+1]=e[3*n+i];rig[i*4]=e[5*n+i]/255;rig[i*4+2]=e[6*n+i];rig[i*4+3]=e[7*n+i]/255}
 const o=at+n*17,f=k/3,ix=new Uint16Array(k),w=(p,i)=>raw[o+p*f*2+i]+(raw[o+p*f*2+f+i]<<8);let v=0
 for(let i=0;i<f;i++){v=v+w(0,i)&65535;ix[i*3]=v;ix[i*3+1]=v+w(1,i);ix[i*3+2]=v+w(2,i)}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3,true));g.setAttribute('aCol',new T.BufferAttribute(col,4,true));g.setAttribute('aMat',new T.BufferAttribute(mat,4,true));g.setAttribute('aRig',new T.BufferAttribute(rig,4));g.setIndex(new T.BufferAttribute(ix,1))
 const b0=[],b1=[];for(let i=0;i<11;i++){const q=m.bones[i]||[0,0,0,0,0,0,0];b0.push(new T.Vector4(q[0],q[1],q[2],q[3]));b1.push(new T.Vector4(q[4],q[5],q[6],0))}
 return {geo:g,b0,b1}
}
