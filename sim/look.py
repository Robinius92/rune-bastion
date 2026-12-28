import asyncio,sys
from playwright.async_api import async_playwright
SET="""([map,gov])=>{back?.();document.getElementById('mapPick').selectedIndex=map;document.querySelector('.gov[data-i="'+gov+'"]').click();newGame();keepSharp=1}"""
FILL="""()=>{g.training=true;g.gold=1e6;g.wood=30;g.seed=77;for(let k=0;k<3;k++)for(const w of g.wishList())if(w.id!=='path')g.wish(w.id);
 const ids=g.types.filter(t=>!t.triple||t.id==='triple-'+g.gov[2]+'-'+g.gov[3]).filter(t=>!g.lockReason(t)).map(t=>t.id);const c=[];for(let y=0;y<11;y++)for(let x=0;x<17;x++)if(!g.pathSet.has(x+','+y)){let n=0;for(const k of g.pathSet){const [a,b]=k.split(',');n+=Math.hypot(a-x,b-y)<1.6}c.push([n,x,y])}
 c.sort((a,b)=>b[0]-a[0]);let i=0;for(const [,x,y] of c){if(i>=26)break;if(g.build(ids[i%ids.length],x,y)){const t=g.towers.at(-1);for(let k=0;k<i%3;k++)g.upgrade(t);i++}}
 g.wave=19;for(const t of g.towers)t.base*=.12,t.damage*=.12;g.start();for(let i=0;i<330;i++)g.tick(.03);update()}"""
import os
ZOOM=os.environ.get('ZOOM')
async def main():
    out=sys.argv[1]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':1440,'height':860});errs=[];pg.on('pageerror',lambda e:errs.append(e.stack[:500]));pg.on('console',lambda m:errs.append(m.text[:400]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
        await pg.goto('http://127.0.0.1:8123/index.html')
        for i,(m,g) in enumerate([tuple(map(int,a.split(','))) for a in sys.argv[2:]]):
            await pg.evaluate(SET,[m,g]);await pg.wait_for_timeout(5000 if i==0 else 2500);await pg.evaluate(FILL);await pg.wait_for_timeout(2500)
            await pg.evaluate("paused=true")
            await pg.screenshot(path=f'out/{out}{i}.png',timeout=110000)
            if ZOOM:
                await pg.evaluate("for(let i=0;i<5;i++)engine.move('in')");await pg.wait_for_timeout(1500);await pg.screenshot(path=f'out/{out}{i}z.png',timeout=110000)
            await pg.evaluate("paused=false")
        print(errs[:6]);await b.close()
asyncio.run(main())
