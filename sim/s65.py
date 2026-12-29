# Bilder zu den Zweiern aus 6.2 im Kampf: python3 sim/s65.py <Ausgabe> "<Turmname>" ...   Server muss laufen. SCALE=2 für scharfe Bilder. TOUGH=8 macht Gegner zäher, damit genug davon im Bild sind.
import asyncio,sys,os
exec(open('sim/look.py').read().split('import os')[0])
S=float(os.environ.get('SCALE','1'))
# Worauf gewartet wird, sonst auf einen Schuss des Turms.
WANT={'Chainfire Battery':"g.effects.some(q=>q.kind==='tether')",'Swampgas Lamp':"g.casts.some(c=>c.fx6==='swamp')",'Pyre of Dawn':"g.enemies.some(e=>e.torch>0&&e.fuel>8)",'Swordgate':"g.casts.some(c=>c.fx6==='swords')",'Lightning Fence':"g.effects.some(q=>q.kind==='fence')",
 'Winter Cairn':"g.effects.some(q=>q.kind==='boulder62'&&q.left<.3)",'Aurora Spire':"g.effects.some(q=>q.kind==='aurora'&&Math.hypot(q.x-7,q.y-4)<2.5)",'Shadowglass':"g.enemies.some(e=>e.shade>0&&Math.hypot(e.x-e.sx,e.y-e.sy)>1)",'Snow Lotus':"g.casts.some(c=>c.fx6==='lotus')",'Fortune Drum':"g.casts.some(c=>c.fx6==='jackpot')",
 'Dune Caller':"g.effects.some(q=>q.kind==='sand'&&q.age>.6)",'Raven Roost':"g.casts.some(c=>c.fx6==='ravens')",'Eel Pit':"g.casts.some(c=>c.soft&&c.x===t.x&&c.y===t.y)",'Gargoyle Crypt':"g.shots.some(s=>Math.hypot(s.x-t.x,s.y-t.y)<.5)",'Storm Lighthouse':"g.casts.some(c=>c.fx6==='swept')",'Leech Chapel':"g.casts.some(c=>c.fx6==='leech')",
 'Ancestor Shrine':"g.allies.some(a=>a.elder&&a.age>9)",'Phantom Garrison':"g.shots.some(s=>s.hop&&s.kind==='shadow')",'Hammer Mill':"t.loaded>2",'Lodestone':"g.casts.some(c=>c.fx6==='plate')&&g.enemies.some(e=>e.plates>2)",'Lightning Kite':"g.casts.some(c=>c.fx6==='zap')",'Tainted Spring':"g.enemies.filter(e=>e.tox>0).length>3",'Elixir Gourd':"g.casts.some(c=>c.fx6==='elixir')",
 'Memory Slab':"g.casts.some(c=>c.fx6==='memory')",'Soul Exchange':"g.casts.some(c=>c.fx6==='trade')",'Tidal Clock':"g.casts.some(c=>c.fx6==='tide')&&g.enemies.length>4",'Seal Shrine':"g.enemies.filter(e=>e.seal&&e.seal.els.length).length>1",'Old Dam':"g.effects.some(q=>q.kind==='deluge'&&q.hit.length>1)",'Ghost Ship':"g.effects.some(q=>q.kind==='ghostship'&&Math.hypot(q.x-7,q.y-4)<3.5)",
 'Bubble Fountain':"g.enemies.filter(e=>e.bubble>0).length>1",'Kite Terrace':"g.casts.some(c=>c.fx6==='kitehit')"}
TOUGH=os.environ.get("TOUGH","1")
RUN="""([name,want])=>{paused=true;const key=Object.keys(Rune.hybrids).find(k=>Rune.hybrids[k].name===name),el=g.gov[1],o=key.split(' ').find(e=>e!==el);g.training=true;g.gold=1e6;g.wood=40;g.seed=5;g.wave=17;g.lives=900;g.wish('school:'+o);g.wish('hall:'+el);g.wish('hall:'+o);
 const id=g.types.find(t=>t.name===name).id,c=[];for(let y=0;y<11;y++)for(let x=3;x<15;x++)if(!g.pathSet.has(x+','+y)){let k=0;for(const q of g.pathSet){const [a,b]=q.split(',').map(Number);k+=Math.hypot(a-x,b-y)<2}c.push([k-Math.hypot(x-7,y-3)*2.2,x,y])}
 c.sort((a,b)=>b[0]-a[0]);const near=c.slice(0,9);let i=0;for(const [,x,y] of near){const other=g.types.filter(t=>[el,o].includes(t.element)&&!t.hybrid&&!t.site&&t.damage&&!g.lockReason(t));if(g.build(i<1?id:i===4?id:other[i%other.length].id,x,y)){if(i<3){const q=g.towers.at(-1);g.upgrade(q);g.upgrade(q)}i++}}
 const t=g.towers[0];Object.assign(t,{loaded:t.cairn?5:t.pressure?14:0,gargs:t.gargoyles?4:0,buds:t.lotus?6:0});if(t.elders)t.ancestors=[{kind:'normal',champ:false},{kind:'brute',champ:true}];if(t.armorer)g.towers.slice(1,4).forEach(b=>b.honed=1);if(t.storeys)for(const b of g.towers)b.built=0;if(t.gourd)t.potion=1e5;g.layout();engine.move('home');for(let l=0;l<4;l++)engine.move('in');g.start();let k=0;const hit=new Function('g','t','return '+(want||'g.shots.some(s=>s.x===t.x&&s.y===t.y)'));
 while(g.active&&k++<4000){for(const e of g.enemies)if(!e.tough){e.tough=1;e.max*=TOUGH;e.hp*=TOUGH}for(const e of g.enemies)if(e.hp>0&&(k%60||!/Swamp|Raven|Shadow/.test(name)))e.hp=Math.max(e.hp,e.max*.3);g.tick(.03);if(k>90&&hit(g,t))break}update();return [k,t.name,t.x,t.y,g.enemies.length]}""".replace("TOUGH",TOUGH)
async def main():
    out,names=sys.argv[1],sys.argv[2:]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':900,'height':640},device_scale_factor=S);e=[];pg.on('pageerror',lambda x:e.append(x.stack[:500]));pg.on('console',lambda m:e.append(m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
        await pg.goto('http://127.0.0.1:8123/index.html')
        for i,n in enumerate(names):
            gi=await pg.evaluate("n=>{const k=Object.keys(Rune.hybrids).find(k=>Rune.hybrids[k].name===n);return govs.findIndex(v=>v[1]===k.split(' ')[0])}",n)
            await pg.evaluate(SET,[2,gi]);await pg.wait_for_timeout(5000 if i==0 else 1200);r=await pg.evaluate(RUN,[n,WANT.get(n)]);await pg.wait_for_timeout(600)
            for _ in range(4):
                await pg.evaluate("g.tick(.025);paused=false;engine.draw(g,null,null,performance.now(),true);paused=true");await pg.wait_for_timeout(30)
            await pg.screenshot(clip=dict(x=130,y=60,width=640,height=380),path=f"out/{out}-{n.replace(' ','')}.png",timeout=110000);print(r)
        print(e[:5]);await b.close()
asyncio.run(main())
