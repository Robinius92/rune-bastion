// Schärfe der 3D-Ansicht auf langsamen Geräten: node sim/unit80.mjs   Am Ende muss bad [] stehen
import {pacer,SHARP} from '../game/world.mjs'
const bad=[],ok=(c,l)=>c||bad.push(l)
// cost(r,t): Millisekunden je Bild bei Auflösung r zur Zeit t
function run(cost,ms,light=false){
 let r=SHARP[0],t=1000,least=r,switches=0;const sharp=[0,0],p=pacer(()=>{const d=light;light=false;return d},v=>{r=v;least=Math.min(least,v);switches++})
 while(t<ms){const d=cost(r,t);t+=d;sharp[0]+=d*(r===SHARP[0]);sharp[1]+=d;p(t)}
 return {r,least,switches,full:sharp[0]/sharp[1]}
}
const fine=run(()=>16.7,3e5);ok(fine.switches===0,'flüssig')
const cap=run(()=>33.3,6e5);ok(cap.r===1.6&&cap.full>.95,'auf 30 Bilder begrenzt '+JSON.stringify(cap))
const cpu=run((r,t)=>t<6e4?40:16.7,3e5);ok(cpu.r===1.6&&cpu.full>.95,'Rechenlast '+JSON.stringify(cpu))
const gpu=run(r=>Math.max(16.7,16*r*r),6e5);ok(gpu.r<1.6&&gpu.least===SHARP.at(-1)&&gpu.full<.2,'Grafiklast '+JSON.stringify(gpu))
const burst=run((r,t)=>t<4e4?Math.max(16.7,16*r*r):16.7,3e5);ok(burst.r===1.6&&burst.least<1.6,'Last geht vorbei '+JSON.stringify(burst))
// Schritt zur Bildwiederholung: erst die kleinste Stufe hilft
const step=run(r=>r>1.2?33.3:16.7,6e5);ok(step.full<.2&&step.least===1.15,'Stufen '+JSON.stringify(step))
const pc=run(()=>40,4000,true);ok(pc.switches<=1,'zuerst einfachere Modelle')
console.log({cap,cpu,gpu,burst,step});console.log('bad',bad)
