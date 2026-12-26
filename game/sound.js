const sound=(()=>{
 let ctx,bus={},next=0,tick=0,muted=false,wind,prev,shot=0
 function volume(){for(const k of ['music','fx','ambient'])bus[k].gain.setTargetAtTime(muted?0:Number(document.getElementById(k).value)*.002,ctx.currentTime,.05)}
 function init(){
 if(!window.AudioContext&&!window.webkitAudioContext)return
 if(!ctx){
 ctx=new (window.AudioContext||window.webkitAudioContext)()
 for(const k of ['music','fx','ambient']){bus[k]=ctx.createGain();bus[k].connect(ctx.destination);document.getElementById(k).oninput=volume}
 volume()
 const buf=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate),a=buf.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()-.5
 wind=ctx.createBufferSource();wind.buffer=buf;wind.loop=true
 const filter=ctx.createBiquadFilter();filter.frequency.value=610
 wind.connect(filter).connect(bus.ambient);wind.start()
 setInterval(play,100)
 }
 ctx.resume().catch(()=>{})
 }
 function tone(channel,f,to,len,type='sine',amp=.24,delay=0){
 if(!ctx||muted)return
 const osc=ctx.createOscillator(),v=ctx.createGain(),now=ctx.currentTime+delay
 osc.type=type;osc.frequency.value=f;osc.frequency.exponentialRampToValueAtTime(to,now+len)
 v.gain.setValueAtTime(.0001,now);v.gain.exponentialRampToValueAtTime(amp,now+.017);v.gain.exponentialRampToValueAtTime(.0001,now+len)
 osc.connect(v).connect(bus[channel]);osc.start(now);osc.stop(now+len+.01)
 }
 function play(){
 if(!g||paused||g.done||muted||ctx.currentTime<next)return
 const fight=g.active,boss=fight&&Rune.bossWave(g,g.wave),i=tick++%16
 next=ctx.currentTime+(boss?.24:fight?.35:.56)
 const root=(boss?[49,46.25,41.2,36.71]:[73.42,55,65.41,49])[Math.floor(tick/8)%4]
 if(i%4===0)tone('music',root,root,2.4,'triangle',.38)
 const f=root*[2,3,4,0,4.76,3,2,0,3,4,6,4.76,4,0,3,2][i]
 if(f)tone('music',f,f,1.35,'sine',.26)
 if(fight&&i%2===0)tone('music',145,38,.22,'triangle',.5)
 if(!fight&&i===5)tone('ambient',1250,2200,.32,'sine',.08)
 }
 function sync(game){
 if(!ctx)return
 if(prev&&prev.game===game){
 if(game.lives<prev.life)tone('fx',330,70,.6,'sawtooth')
 else if(game.gold<prev.gold){tone('fx',135,65,.2,'triangle',.65);tone('fx',485,702,.28,'sine',.22,.08)}
 else if(game.gold>prev.gold)tone('fx',850,1240,.14,'sine',.12)
 if(game.wave!==prev.wave)tone('fx',Rune.bossWave(game,game.wave)?95:220,Rune.bossWave(game,game.wave)?42:440,.8,'triangle',.6)
 }
 prev={game,life:game.lives,gold:game.gold,wave:game.wave}
 }
 function fire(s){
 if(!ctx||!s||shot>ctx.currentTime||s.played)return
 s.played=true;shot=ctx.currentTime+.105
 const [from,to,len,type,vol]=({
 physical:[430,100,.07,'triangle',.17],splash:[150,34,.31,'sawtooth',.09],slow:[1450,810,.25,'sine',.09],
 chain:[950,125,.09,'square',.045],poison:[185,410,.14,'sine',.14],arcane:[460,940,.22,'triangle',.13],
 stun:[97,32,.20,'triangle',.32],light:[930,1380,.30,'sine',.085],shadow:[230,65,.37,'sine',.21],air:[680,250,.13,'triangle',.10]
 })[s.kind]||[200,70,.15,'triangle',.1]
 tone('fx',from,to,len,type,vol)
 if(s.kind==='light'||s.kind==='slow')tone('fx',from*1.5,to*1.5,len*.7,'sine',vol*.45,.055)
 }
 return {init,sync,fire}
})()
