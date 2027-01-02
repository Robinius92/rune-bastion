// 3D battlefield: camera, picking and the draw loop. Looks live in scene/towers/foes/fx.
import * as T from './three.mjs'
import {createGfx} from './gfx.mjs'
import {createScene} from './scene.mjs'
import {createTowers,INK} from './towers.mjs'
import {createFoes} from './foes.mjs'
import {createFx} from './fx.mjs'
const PI=Math.PI
// Slow devices draw fewer pixels instead of stuttering, but never so few that the picture turns blocky.
export const SHARP=[1.6,1.35,1.15]
export function pacer(lighten,set){
 const low=SHARP.length-1
 let beat=0,slow=0,count=0,skip=0,at=0,trial=0,probe=false,calm=0,rest=4,wait=6e4,until=0
 const go=n=>{at=n;calm=0;skip=8;set(SHARP[n])}
 return now=>{
  const gap=now-beat;beat=now
  if(!now||gap<=0||gap>250||globalThis.keepSharp)return
  if(skip){skip--;return}
  slow+=gap;count++
  if(count<70)return
  const mean=slow/count;slow=count=0
  // Fewer pixels only help if the graphics chip is the bottleneck. If not, go back to the sharp picture.
  if(trial){const was=trial;trial=0;if(mean>was*.9){until=now+wait;wait=Math.min(wait*2,48e4);go(0);return}}
  if(mean>27){
   if(probe){probe=false;rest=Math.min(rest*2,64);go(at+1)}
   else if(at<low){if(now>=until&&!lighten()){trial=mean;go(low)}}
   calm=0;return
  }
  probe=false
  // Once things run smoothly again, sharpen step by step.
  if(at&&mean<20){if(++calm>=rest){go(at-1);probe=true}}else calm=0
 }
}
export function createWorld(canvas,click,renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'})){
 let ratio=SHARP[0],fresh=!renderer.isWebGLRenderer;const thumbs={}
 renderer.setPixelRatio(Math.min(ratio,globalThis.devicePixelRatio||1))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),FOV=24,camera=new T.PerspectiveCamera(FOV,1,4,140)
 const hemi=new T.HemisphereLight('#ffffff','#808080',1.2);scene.add(hemi)
 const sun=new T.DirectionalLight('#ffffff',3)
 sun.castShadow=true;sun.shadow.mapSize.set(1792,1792);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14});sun.shadow.normalBias=.035;scene.add(sun)
 const G=createGfx(renderer,scene,camera),land=createScene(G,scene,{hemi,sun}),towers=createTowers(G),foes=createFoes(G),fx=createFx(G,towers)
 const {put}=G;let mood=1
 const tone=new T.Color(),ember=new T.Color('#ff9a40'),night=new T.Color('#8a90ff')
 // Each region lights metal, ice and shade with its own sky.
 const skies={}
 if(G.gpu)G.sky=(map,bio)=>{
  if(!skies[map]){
   const s=new T.Scene(),b=(c,k,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k)}));m.position.set(x,y,z);s.add(m)}
   s.background=new T.Color(bio.sky).multiplyScalar(.85);b(bio.soil,.8,0,-9,0,40,1,40);b(bio.sky,1.5,0,12,0,16,1,16);b(bio.sun[0],9,-7*(map===1?-1:1),9,5,4,4,4);b('#ffffff',1.6,8,5,-3,2,3,7);b(bio.soil,.45,0,-3,-12,30,5,1)
   skies[map]=new T.PMREMGenerator(renderer).fromScene(s,.03).texture
  }
  scene.environment=skies[map];scene.environmentIntensity=.72
 }
 G.ready=()=>{for(const k in thumbs)delete thumbs[k];cache='';dirty=true;fresh=true;if(typeof restock==='function')restock()}

 /* ---------- camera ---------- */
 const ndc=new T.Vector3(),inset={l:0,r:0,t:0,b:0}
 let angle=-.23,zoom=1,tx=0,tz=0,W=0,H=0,unit=.02,lift=0,liftTo=0,cache='',last=0,dirty=true,map=3
 const tall=()=>H-inset.t-inset.b>(W-inset.l-inset.r)*1.05
 // Portrait screens look along the lanes, so the board fills the display.
 const rest=()=>tall()?(map===1?PI/2+.1:-PI/2-.1):-.2
 let away=0 // camera to map: narrow screens stand much further back
 function frame(){
  W=canvas.clientWidth;H=canvas.clientHeight;if(!W||!H)return
  renderer.setSize(W,H,false)
  const fw=Math.max(80,W-inset.l-inset.r),fh=Math.max(80,H-inset.t-inset.b),a=Math.abs(Math.sin(angle)),b=Math.abs(Math.cos(angle))
  unit=Math.max((17.9*b+11.3*a+.4)/fw,((17.2*a+11.1*b)*.8+1.05)/fh)/zoom
  const far=Math.tan(FOV*PI/360)*2,dx=Math.sin(angle)*14,dz=Math.cos(angle)*14,len=Math.hypot(14,19)
  camera.aspect=W/H
  let D=H*unit/far,sx=0,sy=0
  // Perspective makes the near edge larger: pull back and shift until every corner sits inside the free area.
  for(let n=0;n<4;n++){
   camera.setViewOffset(W,H,W/2-inset.l-fw/2-sx,H/2-inset.t-fh/2+lift-sy,W,H)
   camera.position.set(tx+dx/len*D,19/len*D,tz+dz/len*D);camera.lookAt(tx,.35,tz);camera.updateProjectionMatrix();camera.updateMatrixWorld()
   if(zoom!==1||n===3)break
   let l=1e9,r=-1e9,t=1e9,m=-1e9
   for(const [cx,cz,cy] of [[-9.2,-5.7,1.2],[9,-5.7,1.2],[-9.2,5.7,-.3],[9,5.7,-.3],[-9.2,5.7,.9],[9,5.7,.9]]){ndc.set(cx,cy,cz).project(camera);const u=(ndc.x+1)*W/2,v=(1-ndc.y)*H/2+lift;l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);m=Math.max(m,v)}
   const k=Math.max((r-l)/fw,(m-t)/fh);D*=k;sx+=(inset.l+fw/2-(l+r)/2)/k;sy+=(inset.t+fh/2-(t+m)/2)/k;unit=D*far/H
  }
  away=D;dirty=true
 }
 const bound=()=>{if(zoom===1)tx=tz=0;tx=T.MathUtils.clamp(tx,-8,8);tz=T.MathUtils.clamp(tz,-5,5)}
 function setZoom(z){zoom=T.MathUtils.clamp(z,1,3.6);bound();frame()}
 function move(action){
  if(action==='home'){W=canvas.clientWidth;H=canvas.clientHeight;angle=rest();zoom=1;tx=tz=0;cache=''}
  if(action==='left'||action==='right')angle+=(action==='left'?-1:1)*PI/8
  if(action==='in'||action==='out')return setZoom(zoom+(action==='in'?.25:-.25))
  bound();frame()
 }
 function setInset(v){
  if(['l','r','t','b'].every(k=>inset[k]===v[k]))return
  const was=tall();Object.assign(inset,v);W=canvas.clientWidth;H=canvas.clientHeight
  if(tall()!==was||!cache){angle=rest();cache=''}
  frame()
 }
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0)
 function point(e){const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),camera);return ray.ray.intersectPlane(plane,new T.Vector3())}
 function project(x,z,y=.5){ndc.set(x-8,y,z-5).project(camera);return {x:(ndc.x+1)*W/2,y:(1-ndc.y)*H/2}}
 // Raise the view so that a selected tile stays visible above a bottom sheet.
 function reveal(x,z,freeBottom){
  if(x==null){liftTo=0;return}
  const y=project(x,z).y+lift,mid=(inset.t+freeBottom)/2;liftTo=Math.max(0,y-mid)
 }
 let drag,hover,pinch=0
 const fingers=new Map()
 const striking=()=>typeof depth44!=='undefined'&&depth44.aiming
 function aim(e){const p=point(e);hover=p?{x:Math.round(p.x+8),y:Math.round(p.z+5),u:p.x+8,v:p.z+5}:null;dirty=true}
 canvas.onpointerleave=()=>{hover=null;dirty=true}
 // Phones sometimes never report that a finger was lifted. Left in the list, it turns every later touch into half a pinch.
 const release=()=>{fingers.clear();pinch=0;drag=hover=null;dirty=true}
 canvas.onpointerdown=e=>{if(e.isPrimary)release() // a primary finger is the only one on the screen
  fingers.set(e.pointerId,[e.clientX,e.clientY]);aim(e);try{canvas.setPointerCapture(e.pointerId)}catch{}
  if(fingers.size===2){const [a,b]=[...fingers.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])/zoom;if(drag)drag.moved=true;return}
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,p:point(e)}}
 canvas.onpointermove=e=>{
  if(fingers.has(e.pointerId))fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(fingers.size===2&&pinch){const [a,b]=[...fingers.values()];setZoom(Math.hypot(a[0]-b[0],a[1]-b[1])/pinch);return}
  aim(e);if(!drag||drag.id!==e.pointerId)return
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8)drag.moved=true
  if(drag.moved&&zoom>1&&!striking()){const p=point(e);tx+=drag.p.x-p.x;tz+=drag.p.z-p.z;bound();frame()}}
 const drop=e=>{
  const pinched=pinch;fingers.delete(e.pointerId);if(fingers.size<2)pinch=0
  // The finger that stays after a pinch goes on moving the map from where it is.
  if(pinched&&fingers.size===1){const [[id,[x,y]]]=fingers;drag={id,x,y,p:point({clientX:x,clientY:y}),moved:true,pinched:true}}
 }
 canvas.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null;drop(e);hover=null;dirty=true}
 for(const n of ['touchend','touchcancel'])globalThis.addEventListener?.(n,e=>{if(!e.touches.length)release()},{passive:true})
 globalThis.addEventListener?.('blur',release);globalThis.document?.addEventListener?.('visibilitychange',release)
 canvas.addEventListener?.('wheel',e=>{e.preventDefault();setZoom(zoom*(e.deltaY<0?1.12:1/1.12))},{passive:false})
 let picks=[]
 canvas.onpointerup=e=>{
  drop(e);if(e.pointerType!=='mouse')hover=null;dirty=true
  if(!drag||drag.id!==e.pointerId)return
  if(striking()&&fingers.size===0){const spread=drag.pinched,p=point(e);drag=null;if(p&&!spread)depth44.fire(p.x+8,p.z+5);return}
  const tap=!drag.moved;drag=null;if(!tap)return
  const p=point(e),x=Math.round(p.x+8),z=Math.round(p.z+5),r=canvas.getBoundingClientRect(),u=e.clientX-r.left,v=e.clientY-r.top
  const near=picks.map(q=>({q,d:Math.hypot(u-q.u,v-q.v)})).filter(a=>a.d<a.q.r).sort((a,b)=>a.d-b.d)[0]
  if(near)click(near.q.x,near.q.z);else if(x>=0&&x<17&&z>=0&&z<11)click(x,z)
 }

 /* ---------- menus ask for a portrait of what they sell ---------- */
 function thumb(t){
  const key=[t.id,t.name,t.level||1].join()
  if(!fresh)return ''
  if(key in thumbs)return thumbs[key]
  const s={...t,x:8,y:5,level:t.level||1,chain:t.chain||[t.element]},m=map
  land.apply(0);const url=G.portrait(()=>{towers.structure(s);towers.pulse(s,0)},t.ultimate?1.16:!t.site?.98:.9,t.ultimate?.86:!t.site?.7:.62)
  land.apply(m);cache='';dirty=true
  return thumbs[key]=url
 }

 const hoop=(x,z,r,c,k=1.6)=>{put('glow','hair',x,.07,z,r*2,r*2,.6,c,{rx:PI/2,k});put('wave','quad',x,.045,z,r*2,r*2,1,c,{rx:-PI/2,k:.07})}
 const link=(a,b,c)=>{const n=Math.hypot(a.x-b.x,a.y-b.y);put('glow','box',(a.x+b.x)/2,.3,(a.y+b.y)/2,.04,.04,n,c,{ry:Math.atan2(b.x-a.x,b.y-a.y),k:2})}
 function draw(g,selected,buy,time,force=false,hint=null){
  if(!canvas.clientWidth)return
  if(map!==g.map){map=g.map;angle=rest();cache='';W=0}
  if(W!==canvas.clientWidth||H!==canvas.clientHeight){const was=tall(),had=W;W=canvas.clientWidth;H=canvas.clientHeight;if(had&&tall()!==was){angle=rest();cache=''}frame()}
  if(!force&&!dirty&&time-last<(g.quiet&&!g.active&&!g.shots.length?120:15))return
  const held=typeof paused!=='undefined'&&paused,step=held?0:Math.min(.05,Math.max(0,(time-last)/1000)||0)
  last=time;dirty=false;pace(held||g.quiet&&!g.active&&!g.shots.length?0:time)
  if(Math.abs(liftTo-lift)>.5){lift+=(liftTo-lift)*.22;frame()}else if(lift!==liftTo){lift=liftTo;frame()}
  G.quiet=!!g.quiet
  const yaw=T.MathUtils.clamp(angle,-1.15,1.15)*(tall()?1:0)+(tall()?0:.42)
  const key=[g.map,g.gov[1],g.halls.join(''),g.hue||'',!!g.detour,yaw.toFixed(1),g.scars?.length||0].join(':')+'|'+g.towers.map(t=>[t.id,t.x,t.y,t.level,t.boost?.uplift?1:0].join(':')).join('|')
  if(cache!==key){cache=key;land.build(g,yaw);for(const t of g.towers)towers.structure(t)}
  G.begin(step);picks=[];land.live(g,step)
  for(const t of g.towers){
   const v=project(t.x,t.y,.55);picks.push({u:v.x,v:v.y,r:.42/unit,x:t.x,z:t.y})
   towers.pulse(t,step)
  }
  fx.run(g,step)
  if(selected){
   put('glow','ring',selected.x,.06,selected.y,1.12,1.12,.3,'#ffd98a',{rx:PI/2,k:1.8})
   if(selected.range&&!selected.global)hoop(selected.x,selected.y,g.rangeOf(selected),'#ffd98a')
   if(selected.near)hoop(selected.x,selected.y,selected.near,'#ff6a50')
   for(const b of g.helped(selected))link(selected,b,INK[selected.element][2])
   if(!selected.aura)for(const b of g.towers)if(b.aura&&b!==selected&&Math.hypot(b.x-selected.x,b.y-selected.y)<=b.range)link(b,selected,INK[b.element][2])
  }
  if(hint)put('glow','ring',hint.x,.07,hint.y,.96,.96,.4,'#ffe2a0',{rx:PI/2,k:1.6+.6*Math.sin(G.clock*6)})
  if(buy){
   for(let x=0;x<17;x++)for(let z=0;z<11;z++)if(!g.buildError(buy.id,x,z))put('glow','box',x,.02,z,.84,.015,.84,'#7fd8a8',{k:.09+.02*Math.sin(G.clock*4)})
   if(hover&&(!drag||!drag.moved)&&hover.x>=0&&hover.x<17&&hover.y>=0&&hover.y<11){
    const {x,y}=hover,ok=!g.buildError(buy.id,x,y)
    put('glow','ring',x,.07,y,.98,.98,.5,ok?'#8fffc8':'#ff5a48',{rx:PI/2,k:1.8})
    if(ok){towers.structure({...buy,x,y,level:1,ghost:true,chain:buy.chain||[buy.element]});if(buy.range&&!buy.global)hoop(x,y,buy.range,'#ffe08a');if(buy.near)hoop(x,y,buy.near,'#ff6a50')
     if(buy.aura)for(const b of g.towers)if(b.damage&&Math.hypot(b.x-x,b.y-y)<=buy.range)link({x,y},b,INK[buy.element][2])
     if(!buy.aura)for(const b of g.towers)if(b.aura&&Math.hypot(b.x-x,b.y-y)<=b.range)link(b,{x,y},INK[b.element][2])}
   }
  }
  if(striking()){
   const s=Rune.strikes[depth44.aiming],c=INK[depth44.aiming][2]
   if(hover){hoop(hover.u,hover.v,s.radius,c,2.6);put('pool','quad',hover.u,.05,hover.v,s.radius*2,s.radius*2,1,c,{rx:-PI/2,k:.55})
    for(const e of g.enemies)if(e.hp>0&&Math.hypot(e.x-hover.u,e.y-hover.v)<=s.radius)put('glow','ring',e.x,.07,e.y,.8,.8,.4,c,{rx:PI/2,k:2.4})}
  }
  for(const b of g.blocks||[])if(!b.rock&&!b.menhir&&!b.golem9&&!b.boulder9)foes.block(b,g,step,angle)
  for(const a of g.allies)foes.ally(a,step)
  for(const e of g.enemies)foes.monster(e,g,step,angle)
  // The haze starts behind the map at any distance, so it can never swallow the board.
  if(scene.fog){scene.fog.near=Math.max(34,away-2.7);scene.fog.far=scene.fog.near+41}
  // Night Moon and Heart of the Sun change the light of the whole map.
  const rule=g.active&&g.towers.find(t=>t.moon||t.sun),want=rule?.moon?.42:1,warm=rule?.sun?Math.min(1,(rule.hot||0)/36):0;mood+=(want-mood)*.06
  const a=sun.intensity,b=hemi.intensity;sun.intensity=a*mood*(1+.35*warm);hemi.intensity=b*(.45+.55*mood);tone.copy(sun.color);if(warm)sun.color.lerp(ember,warm*.45);if(mood<.95)sun.color.lerp(night,(1-mood)*.8)
  G.upload();G.render();sun.intensity=a;hemi.intensity=b;sun.color.copy(tone)
 }
 const pace=pacer(()=>{const did=G.lighten();if(did){cache='';dirty=true}return did},r=>{ratio=r;renderer.setPixelRatio(Math.min(ratio,globalThis.devicePixelRatio||1));frame()})
 return {draw,move,project,setInset,reveal,thumb,get tall(){return tall()},get cost(){return {...renderer.info.render}},get lens(){return camera.position.toArray()}}
}
