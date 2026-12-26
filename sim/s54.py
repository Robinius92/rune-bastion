import asyncio,sys
exec(open('sim/look.py').read().split('import os')[0])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        errs=[]
        async def page(w,h,m=False):
            c=await b.new_context(viewport={'width':w,'height':h},has_touch=m,is_mobile=m);pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(e.stack[:400]));pg.on('console',lambda m:errs.append(m.text[:300]) if m.type=='error' else None)
            await pg.goto('http://127.0.0.1:8123/index.html');return pg
        a=await page(1440,860);await a.evaluate("localStorage.setItem('bastion-v54-ascent',JSON.stringify({Torvak:3,Selyra:8}))");await a.reload();await a.wait_for_timeout(500)
        await a.click('.gov[data-i="4"]');await a.wait_for_timeout(400);await a.screenshot(path='out/u0.png',full_page=True)
        await a.click('#play');await a.wait_for_timeout(5000)
        print(await a.evaluate("[g.gov[0],g.ascent,g.gold,g.lives,$('mapTitle').textContent]"))
        print(await a.evaluate("""()=>{const f=g.fields[0];onTile(f.x,f.y);const n=$('notice').textContent;g.training=true;g.wood=20;const t=g.types.find(t=>t.damage&&!g.lockReason(t));g.gold=1e4;const o=[];for(const f of g.fields){g.build(t.id,f.x,f.y);const w=g.towers.at(-1);o.push([f.kind,f.el,w.boost.field,g.rangeOf(w)/w.range,g.power(w)/w.damage,g.rateOf(w)/w.rate].join(' '))}selected=g.towers[0];showPanel('detail');update();g.training=false;return [n,...o,$('detail').innerText.slice(0,260)]}"""))
        await a.wait_for_timeout(1500);await a.evaluate("paused=true");await a.screenshot(path='out/u1.png',timeout=110000)
        print(await a.evaluate("""()=>{checkpoint();const d=JSON.parse(localStorage.getItem(key));g.wave=40;g.active=true;g.spawnCount=g.total=1;g.enemies=[];g.tick(.05);const r=[g.result,g.message];finishGame();return [r,localStorage.getItem('bastion-v54-ascent'),g.message,d.ascent]}"""))
        await a.evaluate("back()");await a.click('#resume');await a.wait_for_timeout(1500);print(await a.evaluate("[g.ascent,g.towers.length,g.fields.map(f=>f.el||f.kind).join()]"))
        await a.evaluate("want=false;toggleView(false);update();render()");await a.screenshot(path='out/u2.png',timeout=110000)
        for i,(w,h) in enumerate([(390,844),(844,390)]):
            q=await page(w,h,True);await q.evaluate(SET,[3,1]);await q.wait_for_timeout(5000);await q.evaluate(FILL);await q.wait_for_timeout(1500);await q.evaluate("paused=true");await q.screenshot(path=f'out/p{i}.png',timeout=110000)
        print(errs[:5]);await b.close()
asyncio.run(main())
