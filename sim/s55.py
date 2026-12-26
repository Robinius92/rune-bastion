import asyncio,sys,json
exec(open('sim/look.py').read().split('import os')[0])
# tower, governor, wave before, condition that the picture waits for, extra ticks
SHOTS=[('Siege Crossbow',0,17,"g.enemies.some(e=>e.drag>.3)",1),('Drill Hall',0,7,"g.blocks.some(b=>b.guard&&b.held>0&&b.hit!==undefined)",4),('Magma Cannon',2,7,"g.fires.length>5",3),('Hellmouth',2,7,"g.casts.some(c=>c.maw)",0),('Frost Lance',3,7,"g.casts.some(c=>c.burst&&c.el==='Frost')",0),('Deep Cold',3,17,"g.enemies.filter(e=>e.ice).length>1",3),('Tempest Spire',4,17,"g.effects.some(q=>q.kind==='cloud'&&q.age>1)",0),('Plague Cauldron',5,7,"g.casts.some(c=>c.leap)",0),('Void Prism',1,17,"g.effects.some(q=>q.kind==='hole'&&q.age>1)",0),('Avalanche',8,17,"g.effects.some(q=>q.kind==='boulder'&&q.age>.35)",0),('Great Wall',8,17,"g.blocks.some(b=>b.held>1)",12),('Sanctum',7,17,"g.enemies.length>4",0),('Crypt',6,7,"g.allies.filter(a=>a.thrall&&a.age>.8).length>1",0),('Cyclone',9,17,"g.effects.some(q=>q.kind==='twister'&&q.age>.8)",0)]
async def main():
    only=sys.argv[1:]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':1500,'height':1000});e=[];pg.on('pageerror',lambda x:e.append(x.stack[:400]));pg.on('console',lambda m:e.append(m.text[:300]) if m.type=='error' else None)
        await pg.goto('http://127.0.0.1:8123/index.html');first=True
        for i,(n,gov,w,cond,more) in enumerate(SHOTS):
            if only and str(i) not in only:continue
            await pg.evaluate(SET,[2,gov]);await pg.wait_for_timeout(5000 if first else 1500);first=False
            r=await pg.evaluate("""([n,w,cond,more])=>{paused=true;const ok=new Function('g','return '+cond);g.training=true;g.gold=1e6;g.wood=20;g.seed=5;g.wave=w;g.lives=900;
             const t=g.types.find(t=>t.name===n);g.wish('hall:'+t.element,[t.id,g.hallOffer(t.element).find(a=>a.id!==t.id).id]);
             const c=[];for(let y=1;y<8;y++)for(let x=3;x<10;x++)if(!g.pathSet.has(x+','+y)){let k=0;for(const q of g.pathSet){const [a,b]=q.split(',');k+=Math.hypot(a-x,b-y)<2}c.push([k-Math.hypot(x-6,y-4)*3,x,y])}c.sort((a,b)=>b[0]-a[0]);
             const [,x,y]=c[0];g.build(t.id,x,y);const self=g.towers[0];for(let i=1;i<4;i++)g.build(t.element+'0',c[i][1],c[i][2]);
             engine.move('home');for(let l=0;l<4;l++)engine.move('in');g.start();let k=0;while(!ok(g)&&g.active&&k++<4000)g.tick(.03);window.found=ok(g);
             const q=g.effects[0]||g.casts.find(c=>c.leap||c.maw||c.burst)||g.blocks[0]||g.enemies.find(e=>e.drag>0||e.ice)||self;update();const v=engine.project((q.x*2+x)/3,(q.y*2+y)/3);return [found,k,n,v.x,v.y]}""",[n,w,cond,more])
            await pg.wait_for_timeout(1200)
            # let it move a little so that effects draw themselves
            for _ in range(more+3):
                await pg.evaluate("g.tick(.025);paused=false;engine.draw(g,null,null,performance.now(),true);paused=true");await pg.wait_for_timeout(60)
            await pg.screenshot(path=f'out/h{i}.png',timeout=110000,clip=dict(x=max(0,min(1500-660,r[3]-330)),y=max(0,min(1000-430,r[4]-240)),width=660,height=430));print(r)
        print(e[:5]);await b.close()
asyncio.run(main())
