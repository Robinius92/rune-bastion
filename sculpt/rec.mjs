import fs from 'fs'
let s=fs.readFileSync('game/towers.mjs','utf8');const a=s.indexOf(' const wood='),b=s.indexOf(' function site(t){')
const ink=eval('('+s.slice(s.indexOf('INK={')+4,s.indexOf('export const size')).trim()+')')
const roster=fs.readFileSync('game/game.js','utf8')
const body=s.slice(a,b),out={}
let ops;const put=(m,sh,x,y,z,w,h,d,c,o={})=>ops.push([m,sh,x,y,z,w,h,d,c,o]),G={model:(n,x,y,z,w,o)=>ops.push(['stone','rock',x,y,z,w,o.h||w,o.d||w,o.ink,{ry:o.ry||0}])}
const PI=Math.PI,TAU=PI*2,ringOf=(n,fn,off=0)=>{for(let i=0;i<n;i++)fn(i/n*TAU+off,i)}
const SITE=new Function('put','G','PI','ringOf',body+';return SITE')(put,G,PI,ringOf)
const el={'Barracks':'Steel','Command Post':'Steel','Drill Hall':'Steel'}
for(const k in SITE){ops=[];SITE[k](0,0,1,ink[el[k]||'Steel'],1);out[k]=ops}
fs.writeFileSync('sites.json',JSON.stringify(out));console.log(Object.keys(out).length)
