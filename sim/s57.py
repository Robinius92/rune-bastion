import asyncio,sys,json
exec(open('sim/look.py').read().split('import os')[0])
S=json.load(open(sys.argv[1]));only=sys.argv[2].split(',') if len(sys.argv)>2 else None
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':1300,'height':900});e=[];pg.on('pageerror',lambda x:e.append(x.stack[:400]));pg.on('console',lambda m:e.append(m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
        await pg.goto('http://127.0.0.1:8123/index.html');first=True
        for i,(n,gov,cond) in enumerate(S):
            if only and str(i) not in only:continue
            gov=await pg.evaluate('n=>govs.findIndex(v=>new Rune.Game(v).types.some(t=>t.name===n))',n)
            await pg.evaluate(SET,[2,gov]);await pg.wait_for_timeout(6000 if first else 700);first=False
            r=await pg.evaluate("""([n,cond])=>{paused=true;const ok=new Function('g','return '+cond);g.training=true;g.gold=1e6;g.wood=30;g.seed=5;g.wave=12;g.lives=900;for(const el of g.gov.slice(2,5))g.wish('school:'+el);const t=g.types.find(t=>t.name===n);for(const el of g.gov.slice(1,5)){const o=g.hallOffer(el).map(t=>t.id);g.wish('hall:'+el,o.includes(t.id)?[t.id,...o.filter(i=>i!==t.id)].slice(0,2):undefined)}
             const c=[];for(let y=1;y<8;y++)for(let x=3;x<10;x++)if(!g.pathSet.has(x+','+y)){let k=0;for(const q of g.pathSet){const [a,b]=q.split(',');k+=Math.hypot(a-x,b-y)<2}c.push([k-Math.hypot(x-6,y-4)*3,x,y])}c.sort((a,b)=>b[0]-a[0]);
             const [,x,y]=c[0];g.build(t.id,x,y);g.build(g.gov[1]+'0',c[1][1],c[1][2]);g.build(g.gov[1]+'0',c[2][1],c[2][2]);engine.move('home');for(let l=0;l<5;l++)engine.move('in');g.start();let k=0;while(!ok(g)&&g.active&&k++<4000){for(const e of g.enemies)if(e.hp>0)e.hp=Math.max(e.hp,e.max*.5);if(k>300&&/deaths/.test(n+cond))for(const e of g.enemies.slice(0,2))e.hp=1;g.tick(.03)}const f=ok(g);
             const q=g.effects[0]||g.blocks[0]||g.bombs[0]||g.allies[0]||g.enemies.find(e=>e.mad>0||e.wet>0)||g.towers[0];update();const v=engine.project((q.x*2+x)/3,(q.y*2+y)/3);return [f,k,n,v.x,v.y]}""",[n,cond])
            for _ in range(7):
                await pg.evaluate("g.tick(.02);paused=false;engine.draw(g,null,null,performance.now(),true);paused=true");await pg.wait_for_timeout(50)
            await pg.screenshot(path=f'out/h{i}.png',timeout=110000,clip=dict(x=max(0,min(640,r[3]-330)),y=max(0,min(470,r[4]-230)),width=660,height=430));print(i,r[:3],flush=True)
        print(e[:5]);await b.close()
asyncio.run(main())
