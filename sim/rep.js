const fs=require('fs');let r=[];for(const f of process.argv.slice(2))r=r.concat(JSON.parse(fs.readFileSync(f)));
const p=(a)=>a.length?Math.round(a.filter(x=>x.won).length/a.length*100)+'% ('+a.length+')':'-';console.log('all',p(r))
const G=['Aldren','Selyra','Vaelkor','Ilyne','Torvak','Neressa','Morvane','Aurelia','Bramm','Zephyra'];console.log(G.map((n,i)=>n+' '+p(r.filter(x=>x.gi===i))).join(' | '))
const N={};for(const x of r)for(const h of x.picks)for(const t of h)(N[t]??=[]).push(x);const base=i=>{const a=r.filter(x=>x.gi===i);return a.filter(x=>x.won).length/a.length}
console.log(Object.entries(N).map(([t,a])=>[t,a.length,Math.round(a.reduce((s,x)=>s+x.won-base(x.gi),0)/a.length*100)]).sort((a,b)=>b[2]-a[2]).map(x=>x[0]+' '+(x[2]>0?'+':'')+x[2]+' n'+x[1]).join(', '))
