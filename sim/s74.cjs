// Rivale und Legenden im Bild: node sim/s74.cjs <Ausgabe> <rival|circle|arrow|sun|nest>   Server muss laufen, rund 20 s.
const {chromium}=require('playwright'),[,,out='legende',what='rival']=process.argv
const GOV={rival:'Steel',circle:'Stone',arrow:'Steel',sun:'Shadow',nest:'Fire'}
const SET=el=>{back?.();document.getElementById('mapPick').selectedIndex=0;document.querySelector('.gov[data-i="'+Rune.govs.findIndex(v=>v[1]===el)+'"]').click();newGame();keepSharp=1}
const RUN=what=>{paused=true;g.gold=1e6;g.wood=40;g.seed=5;g.wave=what==='rival'?35:13;g.lives=900;g.way='';const el=g.gov[1],open=(x,y)=>!g.pathSet.has(x+','+y)&&!g.barred.has(x+','+y),b=(id,x,y)=>g.build(id,x,y)
 const find=l=>{for(let y=2;y<9;y++)for(let x=4;x<13;x++)if(l.every(([a,c])=>open(x+a,y+c)))return [x,y]}
 if(what==='circle'){const l=[[1,0],[-1,0],[0,1],[0,-1]],c=find([[0,0],...l]);l.forEach(([a,d],i)=>b('Stone'+i%3,c[0]+a,c[1]+d))}
 if(what==='arrow'){const l=[0,1,2,3,4].map(i=>[i,0]),c=find(l);l.forEach(([a],i)=>b('Steel'+i%3,c[0]+a,c[1]))}
 if(what==='sun'){g.wish('school:Light');const c=find([[-2,0],[0,0],[2,0]]);b('Shadow0',...c);b('Light0',c[0]-2,c[1]);b('Light0',c[0]+2,c[1])}
 if(what==='nest'){for(let s=1;s<200&&!g.fields.some(f=>f.kind==='rune'&&f.x<14);s++)g.seed=s;const c=g.fields.find(f=>f.kind==='rune');let n=0;for(let a=-1;a<2;a++)for(let d=-1;d<2;d++)if(n<3&&(a||d)&&b('Fire0',c.x+a,c.y+d))n++}
 if(what==='rival')g.rival.scars=['Fire','Frost'];g.cross=[];engine.move('home');g.start();update()
 const on=()=>what==='rival'?g.enemies.some(e=>e.rival&&e.p>9):what==='nest'?g.effects.some(q=>q.young&&q.age>1.6):g.casts.some(q=>['menhir','stararrow','eclipse'].includes(q.fx6))
 for(let k=0;k<3000&&!on();k++){for(const e of g.enemies)if(e.hp>0)e.hp=e.max;g.tick(.05)}update();return g.legends.map(l=>l.id+' '+l.x+' '+l.y).join()+' '+on()}
;(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),pg=await b.newPage({viewport:{width:1000,height:680},deviceScaleFactor:+(process.env.SCALE||1)}),bad=[]
 pg.on('pageerror',e=>bad.push(e.stack.slice(0,500)));await pg.goto(`http://127.0.0.1:${process.env.PORT||8123}/index.html`)
 await pg.evaluate(SET,GOV[what]);await pg.waitForTimeout(3000);console.log(await pg.evaluate(RUN,what))
 await pg.evaluate(()=>{for(let k=0;k<4;k++)engine.draw(g,null,null,performance.now()+1e6+k*50,true)});await pg.screenshot({path:`out/${out}.png`,timeout:110000});console.log('bad',bad);await b.close()
})()
