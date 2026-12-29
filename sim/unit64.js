// Zielwahl: Auf der Grundeinstellung (First, bei Türmen über die ganze Karte Strongest) gelten die eigenen Vorlieben eines Turms, auch nach dem Zurückstellen.
require('../game/game.js');const R=Rune,bad=[]
// Zwei Gegner in Reichweite: vorn ein Bodengegner, dahinter ein Flieger. Wen trifft der Turm mit dieser Einstellung zuerst?
function first(own,priority){
 const g=new R.Game(R.govs.find(g=>g[0]==='Zephyra'),true);R.setupMap(g,2,1);g.training=true;g.gold=1e6;g.wave=14;g.lives=9999
 const spot=[];for(let y=0;y<11;y++)for(let x=2;x<15;x++)if(!g.pathSet.has(x+','+y))spot.push([x,y])
 for(const [x,y] of spot)if(g.build('Wind0',x,y))break
 const t=g.towers[0];g.start();for(let i=0;i<400&&g.enemies.length<2;i++)g.tick(.05)
 const [a,b]=g.enemies;g.enemies=[a,b];Object.assign(a,{id:1,kind:'normal',hp:5e4,max:5e4,x:t.x+1,y:t.y,p:9,bait:0});Object.assign(b,{id:2,kind:'air',hp:9e3,max:9e3,x:t.x+1,y:t.y,p:5,bait:0})
 Object.assign(t,{airX:2,hits:'b',multi:0,splash:null,pierce:null,range:9,global:false},own);t.priority=priority;t.cd=0
 let hit=0;const strike=g.strike;g.strike=function(tower,e,...r){if(tower===t&&!hit)hit=e.id;return strike.call(this,tower,e,...r)}
 g.fire(t);for(let i=0;i<20&&!hit;i++)g.tick(.05)
 return hit}
for(const [own,priority,want] of [[{},undefined,2],[{},'first',2],[{},'strong',1],[{},'weak',2],[{},'last',2],[{airX:0},'first',1],[{global:true},undefined,2],[{global:true},'strong',2],[{global:true},'first',1]]){
 const got=first(own,priority);if(got!==want)bad.push(JSON.stringify(own)+' '+priority+' '+got)}
console.log('bad',bad)
