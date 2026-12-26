const fs=require('fs');require(require('path').resolve(process.env.RB||'game','game.js'));let r=[];for(const f of process.argv.slice(2))r=r.concat(JSON.parse(fs.readFileSync(f)))
const w=a=>a.filter(x=>x.won).length/a.length,p=a=>a.length?Math.round(w(a)*100)+'%('+a.length+')':'-'
console.log('all',p(r),'| maps',[0,1,2,3,4,5,6,7].map(m=>p(r.filter(x=>x.m===m))).join(' '))
Rune.govs.forEach((v,i)=>{const a=r.filter(x=>x.gi===i),l=a.filter(x=>!x.won).map(x=>x.w).sort((x,y)=>x-y);const h={};for(const x of a)for(const k in x.hyb)(h[k]??=[]).push(x.hyb[k])
 console.log(v[0],p(a),'med loss',l[l.length>>1],'<10:',l.filter(x=>x<=10).length,'|',[0,1].map(k=>Rune.ways[v[0]][k].name+' '+p(a.filter(x=>x.way===v[0]+k))+' ['+Rune.ways[v[0]][k].deeds.map((d,j)=>p(a.filter(x=>x.deeds.includes(v[0]+k+j)&&x.deeds.length>1))).join(' ')+']').join(' | '),'|',Object.entries(h).map(([k,q])=>k+' '+Math.round(q.reduce((a,b)=>a+b)/q.length)+'/n'+q.length).join(', '))})
