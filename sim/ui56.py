import asyncio
exec(open('sim/look.py').read().split('import os')[0])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);e=[]
        for nm,vp in(('d',(1300,860)),('m',(390,860))):
            pg=await b.new_page(viewport={'width':vp[0],'height':vp[1]});pg.on('pageerror',lambda x:e.append(x.stack[:300]))
            await pg.goto('http://127.0.0.1:8123/index.html');await pg.wait_for_timeout(500);await pg.evaluate(SET,[2,2]);await pg.wait_for_timeout(3500)
            await pg.evaluate("()=>{g.gold=9000;g.wood=4;g.adventure=true;g.build('Fire0',6,3)||g.build('Fire0',5,3);selected=g.towers[0];g.upgrade(selected);showPanel('detail');update()}");await pg.wait_for_timeout(900);await pg.screenshot(path=f'out/u{nm}0.png',timeout=90000)
            await pg.evaluate("()=>{deck.close();selected=null;g.wave=10;g.lives=20;g.offer=[1];g.meet();update()}");await pg.wait_for_timeout(500)
            await pg.click('[data-loot]');await pg.wait_for_timeout(700);await pg.screenshot(path=f'out/u{nm}1.png',timeout=90000)
            print(await pg.evaluate("[g.waiting,g.cross.length,$('next').textContent]"));await pg.locator('[data-way]').nth(1).click();await pg.wait_for_timeout(600)
            print(await pg.evaluate("[g.way,g.waiting,$('next').textContent,g.towers[0].hits,g.towers[0].text.join(' ')]"))
            await pg.evaluate("()=>{g.wave=20;g.meet();update()}");await pg.wait_for_timeout(700);await pg.screenshot(path=f'out/u{nm}2.png',timeout=90000)
            await pg.locator('[data-way]').nth(0).click();await pg.evaluate("document.getElementById('researchTab').click()");await pg.wait_for_timeout(700);await pg.screenshot(path=f'out/u{nm}3.png',timeout=90000)
            print(await pg.evaluate("()=>{checkpoint();$('next').click();return [g.active,g.deeds.join(),g.wave]}"))
        print(e);await b.close()
asyncio.run(main())
