'use strict'
const lines={
  "arrival": "咦？你说想去听一场戏，怎么四个星期三，都成了你的值班日？",
  "roster": "点开一格看看。谁把你的名字，写进了回声社的排班簿？",
  "evidence": "同桌记得你说过，算我一个。可前面那句，他还记得吗？",
  "desk": "先别急着回信。借我三分钟，咱们去后台，试一次真正的值班。",
  "cut": "三段录音的顺序全乱了。先听听，再把这出小戏接起来。",
  "l1": " 钟声刚落，湖上飘来一封信。",
  "l2": " 拆开信，里面只有两个字，开窗。",
  "l3": " 我推开窗，一只金色的纸鸟飞了进来！",
  "fx": "戏里还少了点动静。给每一段挑个音效，再从头放一遍。",
  "mic": "戏演完了，值班还没结束。收好话筒，别忘了跟接班的人对一遍。",
  "reply": "现在轮到你回信了。你想再来做哪件事？愿意来几次？",
  "check": "等等，你心里想的，和同桌听懂的，是同一件事吗？",
  "change": "排班簿可以改。要是临时有变化，让搭档知道，哪天还算数。",
  "wings": "还记得刚才那只纸鸟吗？纸翼社来信了。这一封，你自己拆吧。",
  "finish": "瞧，钟楼现在只记着你亲自确认的事。想改主意，也知道该找谁了。",
  "tease": "明天，咱们把招新海报翻过来。猜猜背面藏了什么活儿？"
}

const $=id=>document.getElementById(id),main=$('root'),pop=$('pop')
const icons={
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
 pause:'<path stroke-width="3" d="M8 5v14m8-14v14"/>',
 arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',back:'<path d="M20 12H4m7 7-7-7 7-7"/>',
 play:'<path fill="currentColor" d="M6 4v16l13-8z"/>',
 note:'<path d="M5 3h14v18H5zM8 7h8M8 11h8M8 15h4"/>',
 eye:'<path d="M2 12Q12-3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
 mail:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
 rewind:'<path d="M3 6v6h6m-6 0a9 9 0 1 1 3 7"/>',
 tick:'<path d="m4 12 5 5L20 6"/>',close:'<path d="M6 6l12 12M18 6 6 18"/>',
 moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>',
 save:'<path d="M12 3v13m-6-6 6 6 6-6M4 16v5h16v-5"/>',
 clue:'<path d="M9 18c0-4-4-5-4-9a7 7 0 1 1 14 0c0 4-4 5-4 9zM10 21h4"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5m-5 0h10M9 6h2M9 9h2"/>',
 wing:'<path d="m2 9 20-6-5 17-7-6-4 4 .5-7L22 3 10 14z"/>',
 bell:'<path d="M5 15V9a7 7 0 0 1 14 0v6l2 3H3zM10 21h4"/>',
 box:'<path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4m-9 4v10"/>',
 star:'<path d="m12 1 2.5 8L23 12l-8.5 2.5L12 23l-2.5-8.5L1 12l8.5-3Z"/>'
}
const ico=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>'
const crest='<svg class="crest" viewBox="0 0 64 72" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M32 4 58 14v21Q58 53 32 68 6 53 6 35V14Z"/><path d="M32 9 53 17v18Q53 51 32 62 11 51 11 35V17Z"/><path fill="currentColor" d="M32 15 35 25 44 28 35 31 32 41 29 31 20 28 29 25Z"/><path d="M16 36Q30 39 32 48Q38 39 48 36L46 46Q35 48 32 54Q27 47 18 46Z"/></svg>'
const key='mistpine.7.echo.1',prefKey=key+'.prefs'
let transient=false
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{transient=true;return null}}
const prefs=read(prefKey)||{mute:false,reduced:false}
const empty=()=>({at:0,words:[],rules:[null,null,null],demo:[0,0,0,0],mix:[],fx:[null,null,null],gear:0,asset:[0,0,0],selected:[],tickets:[],paper:[null,null],lit:[],final:[],goal:null,help:{},events:[],marks:{},seconds:0,started:false,seen:{}})
let s=read(key)||empty(),home=true,lastPage='',feed='',hint=false,modalName=''
const chapters=['四个周三','找回原话','幕后试做','回一封信','第二封邀请','钟楼回执']
const minutes=[1,3,3,4,4,3]
const dates=['9 月 4 日','9 月 11 日','9 月 18 日','9 月 25 日']
const day=i=>['9.04','9.11','9.18','9.25'][i]
const echoNames=['只听一场','试做两周','值班四次','这次不去']
const roleNames=['接录音','配音效','收麦交接','暂时都不想']
const btn=(k,label,cls='',disabled=false,sel=null)=>'<button type="button" data-a="'+k+'" class="'+cls+'" '+(disabled?'disabled':'')+(sel===null?'':' aria-pressed="'+!!sel+'"')+'>'+label+'</button>'
const go=(k,t='继续',off=false)=>btn(k,t+ico('arrow'),'gold',off)
const sub=(k,t)=>btn(k,t,'line')
const badge=t=>'<span class="tag">'+t+'</span>'
const caption=t=>'<p class="caption">'+t+'</p>'
const row=(...a)=>'<div class="row">'+a.join('')+'</div>'
const grid=(a,cls='two')=>'<div class="grid '+cls+'">'+a.join('')+'</div>'
const card=(k,title,body='',selected=false,icon='',cls='')=>btn(k,(icon?ico(icon):'')+'<span><strong>'+title+'</strong>'+(body?'<small>'+body+'</small>':'')+'</span>'+(selected?ico('tick'):''),'pick '+cls,false,selected)
const slip=(label,html,cls='')=>'<article class="slip '+cls+'"><b class="kicker">'+label+'</b>'+html+'</article>'
const chat=(who,txt,me=false)=>'<div class="chat '+(me?'me':'')+'"><b>'+who+'</b><div>'+txt+'</div></div>'
const headline=(tag,title,desc,board,actions='',v='',tips=[])=>({tag,title,desc,board,actions,v,tips})
const feedback=(txt,tone='')=>{feed=txt;if(tone){fx(tone);s.corrections??={};s.corrections[s.at]=(s.corrections[s.at]||0)+1}}
const pick=(arr,i)=>arr.includes(i)?arr.filter(x=>x!==i):arr.concat(i)
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i])
const utter=(arr,names)=>arr.length?arr.map(i=>names[i]).join('、'):'没有安排'
function save(){
 try{localStorage.setItem(prefKey,JSON.stringify(prefs));localStorage.setItem(key,JSON.stringify(s));transient=false}
 catch{transient=true}
}
function record(id,v){
 const m={id,at:s.at,v,help:s.help[s.at]||0,sec:s.seconds,retries:s.corrections?.[s.at]||0}
 if(!s.marks[id])s.marks[id]=m
 s.events.push(m)
 if(s.events.length>190)s.events.splice(0,30)
}
let tick=Date.now(),lastInput=tick
function flush(){
 const t=Date.now()
 if(!home&&!s.finished&&!document.hidden&&!pop.open&&t-lastInput<65000)s.seconds+=Math.min(5,(t-tick)/1000)
 tick=t
}
setInterval(()=>{flush();if(!home&&!s.finished&&!document.hidden&&!pop.open)save()},4500)
window.addEventListener('pagehide',()=>{flush();save();silence()})
let ctx,playing=null,timers=[]
function unlock(){
 if(prefs.mute)return
 try{if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume().catch(()=>{})}catch{}
}
// Short mechanical cues and foley. No score or playback requirement.
function fx(type){
 if(!ctx||prefs.mute||ctx.state!=='running')return
 const now=ctx.currentTime
 function tone(f,tail,vol,wave='sine',delay=0,bend=1){
  const o=ctx.createOscillator(),g=ctx.createGain(),a=now+delay
  o.frequency.setValueAtTime(f,a);o.type=wave;o.frequency.exponentialRampToValueAtTime(f*bend,a+tail)
  g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(vol,a+.009);g.gain.exponentialRampToValueAtTime(.0001,a+tail)
  o.connect(g).connect(ctx.destination);o.start(a);o.stop(a+tail+.02)
 }
 function rustle(d,cut,delay=0){
  const buf=ctx.createBuffer(1,Math.round(ctx.sampleRate*d),ctx.sampleRate),ch=buf.getChannelData(0)
  for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/ch.length)*.105
  const b=ctx.createBufferSource(),f=ctx.createBiquadFilter();b.buffer=buf;f.type='bandpass';f.frequency.value=cut;b.connect(f).connect(ctx.destination);b.start(now+delay)
 }
 if(type==='bell'){[441,898,1320,2111].forEach((f,i)=>tone(f,2-i*.25,.075/(i+1)));return}
 if(type==='page'){rustle(.23,2600);rustle(.24,3800,.13);return}
 if(type==='wings'){for(let j=0;j<4;j++)rustle(.17,1350+j*120,.18*j);return}
 if(type==='seal'){tone(220,.25,.18,'triangle',0,.27);rustle(.15,960);tone(1350,.6,.026,'sine',.09);return}
 if(type==='done'){[840,1670,2540].forEach((v,i)=>tone(v,.9,.04/(i+1)));return}
 if(type==='recheck'){tone(230,.21,.063,'triangle',0,.78);return}
 tone(620,.074,.035,'sine',0,.6)
}
function silence(){
 timers.forEach(clearTimeout);timers=[]
 if(playing){playing.pause();playing=null}
 document.querySelectorAll('.speaking').forEach(e=>e.classList.remove('speaking'))
}
function later(fn,delay){timers.push(setTimeout(fn,delay))}
function voice(id,stop=true){
 if(stop)silence()
 if(prefs.mute||!id)return
 try{
  if(playing)playing.pause()
  const a=playing=new Audio(window.audioBank?.[id]||'voice/'+id+'.mp3')
  a.volume=.94
  const b=$('voiceBtn')
  if(b)b.classList.add('speaking')
  const done=()=>{if(playing===a){playing=null;b?.classList.remove('speaking')}}
  a.onended=done;a.onerror=done;a.play().catch(done)
 }catch{}
}
function jump(n,msg=''){
 silence();feed=msg;s.at=n;hint=false
 if(n===28)s.finished=true
 fx(n===28?'seal':'page')
}
function cal(selected=[],label='值班',active='',soft=false){
 return '<div class="calendar">'+dates.map((v,i)=>{
 const yes=selected.includes(i)
 const body='<small>周三</small><b>'+day(i)+'</b><em>'+(yes?label:'留白')+'</em>'
 return active?btn(active+i,body,'date'+(soft?' soft':''),false,yes):'<div class="date '+(yes?'yes':'')+'">'+body+'</div>'
 }).join('')+'</div>'
}
function toolsHeader(){
 return '<header><div class="brand">'+crest+'<div>雾松魔法学院<small>MISTPINE ACADEMY</small></div></div><div class="tools">'+btn('mute',ico(prefs.mute?'mute':'sound')+'<span>'+(prefs.mute?'已静音':'声音开')+'</span>','glass')+btn('pause',ico(home?'note':'pause')+'<span>'+(home?'设置':'暂停')+'</span>','glass')+'</div></header>'
}
function learnerLog(){
 const support=m=>(m.help?'已展开 '+m.help+' 层方法提示':'未开方法提示')+(m.retries?'，已收到过纠正反馈':'')
 const result=Object.entries(s.marks).map(([id,m])=>{
  const last=s.events.findLast(x=>x.id===id)
  const changed=last&&(last.v!==m.v||last.help!==m.help||last.retries!==m.retries)
  return '<li><b>'+id+'</b>　'+m.v+'<small>第一次 · '+support(m)+'</small>'+
   (changed?'<div class="again">后来　'+last.v+'<small>'+support(last)+'</small></div>':'')+'</li>'
 }).join('')
 const gaps=['原话核对','首次回信草案','第二封邀请首次回信','两份日程核对','替同伴核对','自己点亮的日子'].filter(id=>!s.marks[id])
 return (gaps.length?caption('还没观察到　'+gaps.join('、')):'')+'<ol class="log">'+(result||'<li>还没有留下第一次选择。</li>')+'</ol>'+caption('这里只记录这次模拟中的动作。试听、重听、拒绝和改口都不扣分。')
}
