# Bilder zu Wind, Arcane und Storm: python3 sim/s61.py <Governor> <Halle 0|1> <Name des Effekts fx6> <Ausgabe>. Server muss laufen.
import asyncio,sys
exec(open('sim/look.py').read().split('import os')[0])
async def main():
    gov,pick,want,out=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':1400,'height':860},device_scale_factor=2);e=[];pg.on('pageerror',lambda x:e.append(x.stack[:500]));pg.on('console',lambda m:e.append(m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
        await pg.goto('http://127.0.0.1:8123/index.html');gi=await pg.evaluate('n=>govs.findIndex(v=>v[0]===n)',gov)
        await pg.evaluate(SET,[2,gi]);await pg.wait_for_timeout(5000)
        r=await pg.evaluate("""([pick,want])=>{paused=true;const el=g.gov[1];g.training=true;g.gold=1e6;g.wood=30;g.seed=5;g.wave=17;g.lives=900;const o=g.hallOffer(el).map(t=>t.id);g.wish('hall:'+el,pick?o.slice(2):o.slice(0,2));
         const ids=g.types.filter(t=>t.element===el&&!t.hybrid&&!t.ultimate&&!g.lockReason(t)).map(t=>t.id),c=[];for(let y=0;y<9;y++)for(let x=3;x<11;x++)if(!g.pathSet.has(x+','+y)){let k=0;for(const q of g.pathSet){const [a,b]=q.split(',');k+=Math.hypot(a-x,b-y)<2}c.push([k-Math.hypot(x-7,y-3)*2.2,x,y])}
         c.sort((a,b)=>b[0]-a[0]);let i=0;for(const [,x,y] of c){if(i>8)break;if(g.build(ids[i%ids.length],x,y)){const t=g.towers.at(-1);for(let l=0;l<(i<5?2:1);l++)g.upgrade(t);i++}}
         engine.move('home');for(let l=0;l<3;l++)engine.move('in');g.start();let k=0;const seen=()=>g.casts.some(c=>c.fx6===want&&Math.abs(c.x-7)<3&&Math.abs(c.y-3)<3);while(!(seen()&&k>200)&&g.active&&k++<5000){for(const e of g.enemies)if(e.hp>0)e.hp=Math.max(e.hp,e.max*.6);g.tick(.03);if(k%4===0)g.casts=g.casts.filter(c=>c.fx6===want)}update();return [k,g.towers.map(t=>t.name+t.level),g.enemies.length]}""",[pick,want])
        for _ in range(6):
            await pg.evaluate("g.tick(.02);paused=false;engine.draw(g,null,null,performance.now(),true);paused=true");await pg.wait_for_timeout(40)
        await pg.screenshot(path=f'out/{out}.png',timeout=110000);print(r,e[:5]);await b.close()
asyncio.run(main())
