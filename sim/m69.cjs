// Porträts aller Dreier als eine Tafel (6.8): node sim/m69.cjs <Ausgabe>. Server muss laufen.
const {chromium}=require('playwright')
;(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),pg=await b.newPage({viewport:{width:1260,height:1150}}),bad=[]
 pg.on('pageerror',e=>bad.push(e.stack.slice(0,400)));await pg.goto('http://127.0.0.1:8123/index.html');await pg.waitForTimeout(2500)
 await pg.evaluate(()=>{document.querySelector('.gov[data-i="0"]').click();newGame()});await pg.waitForTimeout(4000)
 await pg.evaluate(()=>{engine.draw(g,null,null,1,true)});await pg.waitForTimeout(1500);console.log(await pg.evaluate(()=>{const keys=Object.keys(engine),seen={},box=document.createElement('div');box.id='tafel';box.style.cssText='position:fixed;inset:0;z-index:99999;background:#20242c;display:grid;grid-template-columns:repeat(7,1fr);color:#fff;font:12px sans-serif;text-align:center;overflow:hidden'
  for(const v of govs)for(const t of new Rune.Game(v).types)if(t.triple&&!seen[t.name]){seen[t.name]=1;const u=engine.thumb(t);box.innerHTML+='<div><img src="'+u+'" style="width:176px;height:176px"><br>'+t.name+'</div>'}document.body.append(box);return keys.join()+' '+Object.keys(seen).length}))
 await pg.waitForTimeout(1500);await pg.screenshot({path:'out/'+process.argv[2]+'.png',timeout:110000});console.log('bad',bad);await b.close()})()
