import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    out,qs=sys.argv[1:3];w,h=(int(a) for a in (sys.argv[3] if len(sys.argv)>3 else '1400x860').split('x'))
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':w,'height':h});e=[];pg.on('pageerror',lambda x:e.append(x.stack[:500]));pg.on('console',lambda m:e.append(m.text[:900]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
        await pg.goto('http://127.0.0.1:8123/zoo.html?'+qs)
        try:await pg.wait_for_function('window.ok',timeout=60000)
        except Exception as x:e.append(str(x)[:200])
        await pg.screenshot(path=f'out/{out}.png');print(e[:4]);await b.close()
asyncio.run(main())
