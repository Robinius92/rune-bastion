# Bilder für 6.1 (Fire, Frost, Water): python3 sim/s62.py <Governor-Nummer>  -> out/line<Nr>.png (Türme) und out/act<Nr>-<k>.png (Kampf)
import asyncio,sys
exec(open('sim/look.py').read().split('import os')[0])
G=int(sys.argv[1])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':1440,'height':900});e=[];pg.on('pageerror',lambda x:e.append(x.stack[:400]));pg.on('console',lambda m:e.append(m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
        await pg.goto('http://127.0.0.1:8123/index.html');await pg.evaluate(SET,[2,G]);await pg.wait_for_timeout(7000)
        r=await pg.evaluate("""()=>{paused=true;g.training=true;g.gold=1e7;g.wood=99;g.wave=20;g.lives=900;g.seed=5;const a=g.gov[1];for(const el of g.gov.slice(2,5))g.wish('school:'+el);for(const el of g.gov.slice(1,5))g.wish('hall:'+el);g.wish('ultimate');g.picks[a]=[3,4,5,6].map(i=>a+i)
         const ids=[...g.types.filter(t=>t.ultimate||t.triple||t.hybrid),...g.types.filter(t=>t.element===a&&!t.hybrid&&!t.ultimate)].map(t=>t.id);const c=[];for(let y=1;y<8;y++)for(let x=2;x<11;x++)if(!g.pathSet.has(x+','+y))c.push([Math.hypot((x-6)*.8,y-4),x,y]);c.sort((a,b)=>a[0]-b[0]);let i=0,bad=[];for(const id of ids){const [,x,y]=c[i++];if(!g.build(id,x,y))bad.push(id+g.buildError(id,x,y));else{const t=g.towers.at(-1);g.upgrade(t);g.upgrade(t)}}
         engine.move('home');for(let l=0;l<3;l++)engine.move('in');for(let l=0;l<12;l++)engine.draw(g,null,null,performance.now()+l*30,true);update();return [ids.length,bad]}""")
        print(r);await pg.wait_for_timeout(300);await pg.screenshot(path=f'out/line{G}.png',timeout=110000)
        await pg.evaluate("()=>{while(Rune.themeFor(g,g.wave+1).steady||(g.wave+1)%5===0)g.wave++;g.start();for(const t of g.towers)t.damage*=.06;let k=0;while(k++<260)g.tick(.03)}")
        for k in range(3):
            await pg.evaluate("()=>{for(let i=0;i<8;i++){g.tick(.07);engine.draw(g,null,null,performance.now()+i*70,true)}}");await pg.screenshot(path=f'out/act{G}-{k}.png',timeout=110000)
        print(e[:6]);await b.close()
asyncio.run(main())
