const fs=require('fs'),vm=require('vm');const load=p=>{const c={console};c.globalThis=c;vm.createContext(c);vm.runInContext(fs.readFileSync(p+'/game.js','utf8'),c);return c.Rune}
const A=load(process.argv[2]||'alt'),B=load('game');let n=0
for(const v of A.govs)for(const mid of [0,1]){const g=new A.Game(v);A.setupMap(g,mid*4);g.gold=1e6;g.wood=20;g.training=true;for(const w of g.wishList())if(w.id.startsWith('hall:'))g.wish(w.id,[v[1]+3,v[1]+6]);let i=0;for(let y=0;y<9;y++)for(let x=2;x<12;x++){const t=g.types.filter(t=>!g.lockReason(t));if(i<14&&g.build(t[i%t.length].id,x,y)){g.upgrade(g.towers.at(-1));i++}}
 g.start();if(mid)for(let k=0;k<200;k++)g.tick(.05);else while(g.active)g.tick(.05)
 const q=B.revive(JSON.parse(JSON.stringify(A.plain(g))));for(const t of q.towers){const b=q.blueprint(t.id);for(const k of ['aura','hold','many','ramp','chain2','pierce','multi','opener'])if(JSON.stringify(t[k])!==JSON.stringify(b[k])&&!(k==='hold'&&b.hold))throw Error(t.name+' '+k)}
 q.offer=[];if(!q.active)q.start();let k=0;while(q.active&&k++<9000)q.tick(.05);if(q.active)throw Error('stall');n++}
console.log('old saves ok',n)
