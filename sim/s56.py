import asyncio,sys
exec(open('sim/look.py').read().split('import os')[0])
S=[('Rime Ballista',0,"g.blocks.some(b=>b.ice&&b.age>.4)"),('Ion Prism',1,"g.enemies.filter(e=>e.linkTime>0).length>3"),('Siege Works',8,"g.casts.some(c=>c.boom)"),('Caldera',2,"g.bombs.some(b=>b.from)&&g.fires.length>2"),('Firestorm Caller',9,"g.effects.some(q=>q.kind==='roam'&&q.age>.8)"),('Quagmire',8,"g.enemies.some(e=>e.sunk>2)"),('Blizzard Orb',3,"g.effects.some(q=>q.kind==='orb'&&q.age>.8)"),('Sun Colossus',7,"g.enemies.some(e=>e.stone)"),('Eclipse',6,"g.enemies.some(e=>e.verdict>0)"),('Dawn Wing',7,"g.enemies.some(e=>e.quills>2)"),('Rot Throne',5,"g.enemies.some(e=>e.fear>0)"),('Plasma Coil',4,"g.enemies.filter(e=>e.charge>0).length>1")]
async def main():
    only=sys.argv[1:]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':1300,'height':900});e=[];pg.on('pageerror',lambda x:e.append(x.stack[:400]))
        await pg.goto('http://127.0.0.1:8123/index.html');first=True
        for i,(n,gov,cond) in enumerate(S):
            if only and str(i) not in only:continue
            await pg.evaluate(SET,[2,gov]);await pg.wait_for_timeout(4000 if first else 900);first=False
            r=await pg.evaluate("""([n,cond])=>{paused=true;const ok=new Function('g','return '+cond);g.training=true;g.gold=1e6;g.wood=30;g.seed=5;g.wave=12;g.lives=900;for(const el of g.gov.slice(2,5))g.wish('school:'+el);for(const el of g.gov.slice(1,5))g.wish('hall:'+el);
             const t=g.types.find(t=>t.name===n),c=[];for(let y=1;y<8;y++)for(let x=3;x<10;x++)if(!g.pathSet.has(x+','+y)){let k=0;for(const q of g.pathSet){const [a,b]=q.split(',');k+=Math.hypot(a-x,b-y)<2}c.push([k-Math.hypot(x-6,y-4)*3,x,y])}c.sort((a,b)=>b[0]-a[0]);
             const [,x,y]=c[0];g.build(t.id,x,y);engine.move('home');for(let l=0;l<4;l++)engine.move('in');g.start();let k=0;while(!ok(g)&&g.active&&k++<3000){for(const e of g.enemies)if(e.hp>0)e.hp=Math.max(e.hp,e.max*(n==='Rot Throne'?.3:.6));g.tick(.03)}const f=ok(g);
             const q=g.effects[0]||g.blocks[0]||g.enemies.find(e=>e.linkTime>0||e.stone||e.verdict>0||e.quills||e.fear>0||e.sunk||e.charge>0)||g.towers[0];update();const v=engine.project((q.x*2+x)/3,(q.y*2+y)/3);return [f,k,n,v.x,v.y]}""",[n,cond])
            for _ in range(5):
                await pg.evaluate("g.tick(.02);paused=false;engine.draw(g,null,null,performance.now(),true);paused=true");await pg.wait_for_timeout(50)
            await pg.screenshot(path=f'out/h{i}.png',timeout=110000,clip=dict(x=max(0,min(640,r[3]-330)),y=max(0,min(470,r[4]-230)),width=660,height=430));print(r[:3],flush=True)
        print(e[:5]);await b.close()
asyncio.run(main())
