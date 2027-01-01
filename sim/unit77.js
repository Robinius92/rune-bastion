// 6.15: fünf Titel für Türme (Tat, Eigenschaft, einmal je Partie, Spielstand)
require('../game/game.js');const R=Rune,bad=[],ok=(c,l)=>c||bad.push(l)
const gov=el=>R.govs.find(v=>v[1]===el),make=el=>{const g=new R.Game(gov(el),true);R.setupMap(g,0);g.gold=1e7;g.wood=99;g.hunt=false;return g}
const put=(g,id,n=1)=>{const r=[];for(let y=0;y<11;y++)for(let x=0;x<17;x++)if(g.build(id,x,y)){r.push(g.towers.at(-1));if(r.length===n)break}return r}
const foe=(g,o={})=>{const e={...g.enemies[0],id:++g.id,...o};return e},save=g=>R.revive(JSON.parse(JSON.stringify(R.plain(g))))
const arena=(el,id,n=1)=>{const g=make(el);const t=put(g,id,n);g.wave=6;g.start();for(let i=0;i<200&&!g.enemies.length;i++)g.tick(.05);return [g,...t]}
const kills=(g,t,n,o)=>{for(let i=0;i<n;i++)g.deed(t,foe(g,o))}
// Reaper: erst ab 60, nur einer, halbiert die Wartezeit
{const [g,a,b]=arena('Steel','Steel0',2);kills(g,a,59,{p:1});ok(!a.title6,'Reaper zu früh');kills(g,a,1,{p:1});ok(a.title6==='reaper'&&g.titles.reaper.tower===a.name,'Reaper');kills(g,b,80,{p:1});ok(!b.title6,'zweiter Reaper');ok(g.rivals6('slayer')===null,'Anwärter')
 a.cd=1;kills(g,a,1,{p:1});ok(a.cd===.5,'Wartezeit '+a.cd)
 kills(g,a,2,{kind:'boss',p:1});ok(a.title6==='reaper'&&!g.titles.slayer,'nur ein Titel je Turm')
 // Giant Slayer
 const f=foe(g,{kind:'boss',champion:false}),c=foe(g,{champion:true}),k0=g.factor(b,f),c0=g.factor(b,c),n0=g.factor(b,foe(g,{champion:false,rival:0}));kills(g,b,1,{kind:'boss',p:1});ok(!b.title6,'Slayer zu früh');kills(g,b,1,{kind:'boss',p:1});ok(b.title6==='slayer','Slayer');ok(Math.abs(g.factor(b,f)/k0-1.25)<1e-9&&Math.abs(g.factor(b,c)/c0-1.25)<1e-9&&g.factor(b,foe(g,{champion:false,rival:0}))===n0,'Schaden gegen Große')
 g.upgrade(b);ok(b.title6==='slayer'&&b.feats6.bosses===2,'Titel nach Aufwertung')
 const q=save(g);ok(q.titles.slayer&&q.towers[1].title6==='slayer'&&q.towers[0].feats6.kills===a.feats6.kills,'Spielstand')
 g.sell(b);ok(g.titles.slayer&&!g.towers.some(t=>t.title6==='slayer'),'verkauft bleibt vergeben')}
// Sky Hunter: holt Flieger herunter, alle treffen sie, danach fliegen sie weiter
{const [g,a,b]=arena('Steel','Steel0',2);ok(a.hits!=='g','Steel0 trifft Flieger');kills(g,a,25,{kind:'air',p:1});ok(a.title6==='sky','Sky Hunter')
 const e=foe(g,{kind:'air',ground:'',hp:1e7,max:1e7,p:2,age:0});g.enemies=[e];g.strike(b,e,1);ok(e.kind==='air','fremder Turm');g.strike(a,e,1);ok(e.kind==='normal'&&e.pulled&&e.flew===2,'am Boden');ok(R.reach({hits:'a'},e)&&R.reach({hits:'g'},e),'alle treffen')
 ok(g.factor({...b,airX:2},e)===2*g.factor({...b,airX:0},e),'Bonus gegen Flieger bleibt');g.towers.forEach(t=>t.cd=99);for(let i=0;i<45;i++)g.tick(.05);ok(e.kind==='air'&&!e.pulled,'fliegt wieder');ok(Number.isFinite(e.hp),'Leben')}
// Gatekeeper: zählt nur vor der Burg, hält einmal je Welle
{const [g,a]=arena('Steel','Steel0');const end=g.enemies[0].route.length-1;kills(g,a,20,{p:end*.66});ok(!a.title6,'zu weit weg');kills(g,a,10,{p:end*.67});ok(a.title6==='gate','Gatekeeper')
 const e=foe(g,{hp:1e7,max:1e7,p:end-1.9,age:0,caught:0,steady:false,grim:false});const far=foe(g,{hp:1e7,max:1e7,p:5,age:0,caught:0});g.enemies=[e,far];g.towers.forEach(t=>t.cd=99);g.tick(.05);ok(e.caught>1.9&&!(far.caught>0),'hält '+e.caught);const p=e.p;for(let i=0;i<36;i++)g.tick(.05);ok(e.p===p,'steht');e.hp=1e7;for(let i=0;i<8;i++)g.tick(.05);ok(e.p>p,'läuft wieder');const s=save(g);ok(s.titles.gate.held===g.wave,'einmal je Welle')}
// Standard Bearer: Aura wächst, Nachbarn zählen
for(const [el,name] of [['Steel','War Banner'],['Light','Guardian Shrine'],['Wind','Slipstream'],['Jade','Bonsai Garden']]){const g=make(el);const id=g.types.find(t=>t.name===name);if(g.lockReason(id))for(const i of [3,5])if(g.lockReason(id))g.wish('hall:'+el,[el+i,el+(i+1)]);const [b]=put(g,id.id);if(!b){bad.push(name+' nicht gebaut');continue}
 const [a]=put(g,el+'0');const r=b.range;ok(Math.hypot(a.x-b.x,a.y-b.y)<=r,name+': Nachbar');g.wave=6;g.start();for(let i=0;i<200&&!g.enemies.length;i++)g.tick(.05);a.title6='reaper';g.titles.reaper={tower:a.name,wave:1};kills(g,a,149,{p:1});ok(!b.title6,name+': zu früh');kills(g,a,1,{p:1});ok(b.title6==='banner'&&Math.abs(b.range-r-1)<1e-9,name+': Aura '+r+' '+b.range);g.upgrade(b);const q=save(g);ok(q.towers[0].title6==='banner'&&Math.abs(q.towers[0].range-b.range)<1e-9,name+': Spielstand')}
// Alte Spielstände ohne Titel
{const [g]=arena('Steel','Steel0');const d=JSON.parse(JSON.stringify(R.plain(g)));delete d.titles;const q=R.revive(d);ok(q.titles&&!Object.keys(q.titles).length,'alter Stand');for(let i=0;i<400;i++)q.tick(.05);ok(q.kills===0||q.towers.some(t=>t.feats6),'zählt')}
console.log('bad',bad)
