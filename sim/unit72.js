// 6.12: Spuren der Bosse und gefärbter Boden. Am Ende muss `bad []` stehen.
require('../game/game.js');const R=Rune,bad=[],check=(ok,t)=>{if(!ok)bad.push(t)},gov=n=>R.govs.find(v=>v[1]===n)
const make=(el,map=0,o={})=>{const g=new R.Game(gov(el),true);R.setupMap(g,map);g.seed=7;return Object.assign(g,{gold:1e6,wood:9,lives:900},o)}
const foe=(g,o={})=>{const r=o.route||g.routes[0],e={id:++g.id,w:g.wave,kind:'normal',armor:0,hp:1e5,max:1e5,role:'',route:r,age:0,grit:0,p:10,speed:0,slow:0,stun:0,tox:0,reward:10,...o};[e.x,e.y]=r[Math.round(e.p)];g.enemies.push(e);return e}
const live=(g,w=12)=>{g.wave=w;g.active=true;g.total=99;g.spawnCount=99;g.spawnTimer=1e9;foe(g,{p:1,hp:1e9,max:1e9,steady:true,kind:'air'});return g}
const fell=(g,no,p=10)=>{const e=foe(g,{kind:'boss',no,p,hp:0});g.tick(.01);return e}
for(const no of [1,2,3,4,5,6,7])for(const map of [0,1,2,3,4,5,6,7]){const g=live(make('Steel',map));fell(g,no);const s=g.scars[0];check(g.scars.length===1&&s.no===no&&s.k===1,'Spur '+no+' '+map);check(s.tiles.every(k=>g.pathSet.has(k)),'Feld '+no);if(no===1){const [x,y]=s.hills[0];check(g.fieldAt(x,y)?.kind==='high'&&!g.pathSet.has(x+','+y)&&!g.barred.has(x+','+y),'Hügel')}}
// Paar: nur der letzte zählt, auch wenn beide im selben Moment fallen. Entkommene, letzte Welle und Training hinterlassen nichts
{const g=live(make('Steel'),15);const a=foe(g,{kind:'boss',no:3}),b=foe(g,{kind:'boss',no:5});a.hp=0;g.tick(.01);check(!g.scars.length,'erster');b.hp=0;g.tick(.01);check(g.scars.length===1&&g.scars[0].no===5,'letzter')}
{const g=live(make('Steel'),15);foe(g,{kind:'boss',no:3,hp:0});foe(g,{kind:'boss',no:5,hp:0});g.tick(.01);check(g.scars.length===1,'gleichzeitig')}
{const g=live(make('Steel'),15);foe(g,{kind:'boss',no:3,p:g.routes[0].length-1});g.tick(.01);check(!g.scars.length,'entkommen')}
{const g=live(make('Steel'),50);fell(g,3);check(!g.scars.length,'Welle 50')}
{const g=live(make('Steel'));g.training=true;fell(g,3);check(!g.scars.length,'Training')}
// Passender Boden verdoppelt
const at=(g,no)=>{const [x,y]=g.routes[0][10];return [x,y]}
for(const [el,no,want] of [['Frost',3,2],['Frost',2,1],['Venom',2,2],['Light',4,2],['Wind',5,2],['Fire',6,2],['Stone',1,2],['Frost',7,1]]){const g=make(el),[x,y]=at(g);let n=0;for(let b=0;b<11&&n<6;b++)for(let a=0;a<17&&n<6;a++)if(Math.hypot(a-x,b-y)<2.5&&g.build(el+'0',a,b)){const t=g.towers.at(-1);g.upgrade(t);g.upgrade(t);n++}
 const rich=g.richness({x,y},[el]);live(g);fell(g,no);check(rich>=R.soilGold&&g.scars[0].k===want,'Boden '+el+no+' '+Math.round(rich)+' '+g.scars[0].k);check(no!==1||g.scars[0].hills.length===2,'zwei Hügel')}
// Wirkungen
const run=(g,s)=>{for(let k=0;k<s*20;k++)g.tick(.05)}
{const g=live(make('Steel'));fell(g,2);const a=foe(g),b=foe(g,{kind:'air'});run(g,1);check(a.hp<a.max&&b.hp===b.max,'Gift')}
{const g=live(make('Steel'));fell(g,3);const a=foe(g,{speed:1}),b=foe(g,{speed:1,steady:true});g.tick(.05);g.tick(.05);check(Math.abs(g.pace(a)-.75)<1e-9&&g.pace(b)===1,'Eis '+g.pace(a))}
{const g=live(make('Steel'));fell(g,4);const n=g.gold;foe(g,{hp:0,reward:10});g.tick(.01);check(g.gold===n+15,'Seelen '+(g.gold-n));foe(g,{hp:0,reward:10,p:16});g.tick(.01);check(g.gold===n+25,'Seelen fern')}
{const g=live(make('Steel'));fell(g,5);const a=foe(g,{kind:'air'});run(g,3.9);const one=a.max-a.hp;run(g,4);check(one>0&&Math.abs(a.max-a.hp-2*one)<1e-6,'Blitz')}
{const g=live(make('Steel'));fell(g,6);const a=foe(g),b=foe(g,{kind:'air'});g.tick(.05);check(a.stun>.5&&!b.stun,'Krater');run(g,2);check(!(a.stun>0),'Krater zweimal')}
{const g=make('Steel'),[x,y]=at(g);let t;for(const [a,b] of [[x,y+1],[x,y-1],[x+1,y+1]])if(!t&&g.build('Steel0',a,b))t=g.towers[0];const r=g.rateOf(t);live(g);fell(g,7);check(Math.abs(g.rateOf(t)*1.1-r)<1e-9,'Banner')}
// Speichern
{const g=live(make('Steel'));fell(g,1);const h=R.revive(JSON.parse(JSON.stringify(R.plain(g))));check(JSON.stringify(h.scars)===JSON.stringify(g.scars)&&h.fields.length===g.fields.length,'Speichern');const d=JSON.parse(JSON.stringify(R.plain(g)));delete d.scars;check(R.revive(d).scars.length===0,'alter Stand')}
for(const no in R.scarKinds)for(const k of [1,2])check(R.scarKinds[no].text(k).length>10&&R.scarHint(no),'Text')
console.log('bad',[...new Set(bad)])
