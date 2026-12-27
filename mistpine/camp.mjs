import {week,lesson,moves,used,total,solved,help,valid} from './lessons.mjs'
const $=id=>document.getElementById(id),key='mistpine.summer.v1'
const stones=['琥珀金','松石蓝','蔷薇粉'],tints=['#ffbb42','#48f4ea','#ff7c9a']
const glyphs=['✦','☾','◆','✿','✧','⬡','✷'],numbers='一二三四五六七'
const icons={
 sound:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8m3-11q7 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
 book:'M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14',
 home:'M3 11l9-8 9 8M5 10v10h14V10m-9 10v-7h4v7',
 lantern:'M5 9h14l-1 11H6zM4 9l5-4h6l5 4M10 5V3h4v2M9 20v2h6v-2M12 12l2 3-2 2-2-2z',
 undo:'M9 4 3 10l6 6M3 10h12a6 6 0 0 1 0 12',right:'M4 12h15m-6-6 6 6-6 6',close:'M5 5l14 14M19 5 5 19',
 hint:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM9 20h6m-4 2h2',
 wand:'m3 18 11-11 3 3L6 21zm8-8 3 3m4-11v4m-2-2h4m0 9v5m-2-2h4M5 4v4M3 6h4',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0zM16 7l-2 7-7 3 3-7z',
 full:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
 save:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5'
}
const icon=n=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[n]}"/></svg>`
const crest=`<svg class="crest" aria-hidden="true" viewBox="0 0 60 68"><path fill="#0b3d47" stroke="#f9ce73" stroke-width="2" d="M30 2Q44 11 56 10L54 39Q52 53 30 65 8 53 6 39L4 10Q16 11 30 2Z"/><path fill="none" stroke="#d69947" d="M30 7Q43 15 51 14L50 37Q48 50 30 60 12 50 10 37L9 14Q18 15 30 7Z"/><path fill="#ffda78" d="M30 10l2 6 6 2-6 2-2 6-2-6-6-2 6-2zm0 14L20 35h5l-10 9h30l-10-9h5zM14 28l2-5 2 5-2 4zm29 0 2-5 2 5-2 4z"/><path fill="none" stroke="#fff3bf" stroke-width="2" d="M17 47q5 4 13 0t13 0M24 52q4 3 12 0"/></svg>`
const b=(id,html,cl='',label='')=>`<button type="button" data-do="${id}" class="${cl}" ${label?'aria-label="'+label+'"':''}>${html}</button>`
const gold=(a,t)=>b(a,t+icon('right'),'gold'),dark=(a,t)=>b(a,t,'dark')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const today=()=>new Date().toLocaleDateString('sv-SE')
const bellMarks=['✦','☾','✿','◆'],bellNames=['星星','月亮','小花','宝石']
const goodSignal=p=>Array.isArray(p)&&p.length<=3&&p.every(i=>Number.isInteger(i)&&i>=0&&i<4)
const fresh=()=>({version:1,gem:null,sound:true,records:[],practices:0,step:0,path:[],first:[],hints:0,backs:0,rounds:0,heard:false,place:'lake',signal:[],paired:false,usedPairs:false,plays:[0,0]})
let state=fresh(),canSave=true,board=null,scene='lake',world,focus=-1,flash=-1,temp='',show='',busy=false,epoch=0,ctx,lines={},toastID,flashID,spellVoice='',hoverX=0,hoverY=0
const index=()=>state.records.length+state.practices,course=()=>week[index()%7],count=()=>state.records.length
const current=()=>lesson(index(),state.step)
const chosen=()=>state.gem!==null
const name=n=>week[n%7].title
const grove=()=>scene==='tower'&&index()===1
const composing=()=>grove()&&state.step===1&&solved(board,state.path)
const homeSignal=()=>state.records[1]?.signal
let beat=-1,replyEpoch=0
function read(){
 try{
  const x=JSON.parse(localStorage.getItem(key))
  if(!x||x.version!==1||!Array.isArray(x.records)||x.records.length>7||![null,0,1,2].includes(x.gem))return
  state={...fresh(),...x}
  if(!goodSignal(state.signal))state.signal=[]
  if(!goodSignal(homeSignal())&&state.records[1])delete state.records[1].signal
  if(![0,1].includes(state.step)||!valid(current(),state.path)){state.step=0;state.path=[]}
  if(chosen()&&['tower','lit','tour'].includes(x.place))scene=x.place
  if(scene==='lit'&&state.records.at(-1)?.date!==today())scene='lake'
 }catch{canSave=false}
}
function save(){
 state.place=scene
 try{localStorage.setItem(key,JSON.stringify(state));canSave=true}catch{canSave=false;toast('当前浏览器无法保存进度，请保留页面。')}
}
function toast(t){const e=$('toast');clearTimeout(toastID);e.textContent=t;e.className='show';toastID=setTimeout(()=>e.className='',3000)}
function hush(){
 const el=$('voice')
 el.onended=null;el.pause();spellVoice=''
}
function speak(k,repeat=false){
 if(!state.sound||!k)return
 const el=$('voice')
 if(!repeat&&k===spellVoice&&!el.paused)return
 hush();spellVoice=k
 el.src=globalThis.campFiles?.[k]||'voice/'+k+'.mp3?v=hazel2'
 el.onended=()=>{
  el.onended=null;spellVoice=''
  if(k==='welcome'&&scene==='tower'&&state.step===0&&board.type==='weave')speak('weave')
  if(k==='mist'&&grove()&&!state.heard&&!show)speak('bells')
 }
 el.play().catch(()=>{})
}
function sound(kind='click',note=0){
 if(!state.sound)return
 try{
  const a=ctx||(ctx=new AudioContext());if(a.state==='suspended')a.resume()
  const bell=kind==='bell',t=a.currentTime,f=bell?[392,523.25,659.25,880][note]:kind==='stone'?415+note*69:kind==='win'?784:kind==='oops'?190:562
  const length=bell?1.38:kind==='win'?1.9:kind==='stone'?.51:.16
  const partials=bell?[[1,.135],[2.003,.035],[2.71,.013],[4.12,.006]]:[[1,.074],[2.06,.021],[3.77,.009]]
  for(const [m,volume] of partials){
   const s=a.createOscillator(),g=a.createGain()
   s.type='sine';s.frequency.setValueAtTime(f*m,t)
   if(kind==='win')s.frequency.exponentialRampToValueAtTime(f*m*1.44,t+.45)
   if(kind==='oops')s.frequency.exponentialRampToValueAtTime(118*m,t+.15)
   const level=volume*($('voice').paused?1:.45)
   g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(level,t+.018);g.gain.exponentialRampToValueAtTime(.00001,t+length)
   s.connect(g).connect(a.destination);s.start(t);s.stop(t+length+.02)
  }
 }catch{}
}
function burst(){
 if(reduced.matches)return
 $('burst').innerHTML=Array.from({length:30},(_,i)=>`<i style="--x:${Math.cos(i*2.4)*(17+i%6*5)}vw;--y:${Math.sin(i*2.4)*(16+i%8*4)}vh;animation-delay:${(i%7)*.033}s">✦</i>`).join('')
}
function header(){
 $('header').innerHTML=`<div class="brand">${crest}<div>雾松魔法学院<small>MISTPINE ACADEMY</small></div></div>
 <div class="tools">${scene!=='lake'?b('lake',icon('home'),'','回营地'):''}${b('journal',icon('book')+'<span>营员手册</span>','','营员手册')+b('sound',icon(state.sound?'sound':'mute'),'',state.sound?'关闭声音':'打开声音')+ (document.fullscreenEnabled?b('full',icon('full'),'wide','切换全屏'):'')}</div>`
}
function modal(title,body,kicker='松针湖 · 夏令营'){
 const e=$('pop')
 e.innerHTML=b('close',icon('close'),'close','关闭')+`<div class="kicker">${icon('compass')}${kicker}</div><h2 id="popTitle">${title}</h2>${body}`
 if(!e.open)e.showModal()
}
let tentative=0
function join(){
 modal('挑一颗魔杖宝石',`<div class="intro"><img src="art/hazel.png" alt="飞鼠榛果"><p>我是飞鼠榛果！夜航的小船需要七盏引路灯。你愿意和我一起把它们点亮吗？</p></div>
 <div class="stones">${stones.map((n,i)=>b('gem'+i,`<i class="gem" style="--gem:${tints[i]}"></i>${n}`)).join('')}</div>
 <div class="action">${gold('enroll','戴上营徽，去观星塔')}</div>`,'入营仪式 · 新英格兰湖区')
 choose(tentative);speak('join')
}
function choose(i){tentative=i;document.querySelectorAll('.stones button').forEach((el,n)=>el.setAttribute('aria-pressed',String(n===i)))}
function journal(){
 const rec=state.records
 const list=rec.slice().reverse().map((r,j)=>`<li>${b('lamp'+(rec.length-1-j),icon('book'),'readLamp','查看'+name(rec.length-1-j))}<b>${name(rec.length-1-j)} · ${week[rec.length-1-j].school}</b>${r.note}<small>${r.date}　${r.hints?'看过 '+r.hints+' 次提示':'未点提示'}　${r.backs?'调整 '+r.backs+' 次':''}</small></li>`).join('')
 modal('我的营员手册',`<p>${chosen()?stones[state.gem]+'魔杖 · '+(count()===7?'湖灯守护员':count()>=3?'星光领航员':'见习魔法师'):'领取营徽后，第一堂课将在观星塔开始。'}</p>
 <div class="stamps">${week.map((d,i)=>`<i class="${i<rec.length?'earned':''}" title="${d.title}">${i<rec.length?glyphs[i]:i+1}</i>`).join('')}</div>
 <h3>${rec.length} / 7 盏湖灯 · ${new Set(rec.map(r=>r.date)).size} 天足迹</h3>
 ${list?`<ul class="log">${list}</ul>`:`<p>每学会一道咒语，湖边就多一盏灯。先去织出小船的帆吧。</p>`}
 <p class="booknote">${count()===7?'首周已完成。自由练习 '+state.practices+' 次。':'下一课 · '+course().title+'　'+course().school} <br>${canSave?'自动保存在当前浏览器。离开不会丢掉湖灯。':'此浏览器不能保存记录。'}</p>
 <div class="action">${rec.length?dark('download',icon('save')+'留念卡'):''}${scene==='tower'?gold('close','接着上课'):gold('class',count()===7?'自由练习':chosen()?'去上课':'入营')}</div>
 <div class="row">${b('about','营地说明','booknote')+b('reset','清除本机营地记录','booknote')}</div>`,'MISTPINE · CAMP JOURNAL')
}
function imprint(i,r){
 const l=lesson(i,1),p=r.paths[1]
 if(!valid(l,p)||!solved(l,p))return ''
 if(l.type==='sum')return '<div class="imprint">'+p.map(n=>l.values[n]).join(' + ')+' = '+l.goal+'</div>'
 if(i===1&&r.signal)return '<p>船上的四声　'+p.map(n=>bellMarks[n]).join(' · ')+'</p><p class="booknote">'+(r.usedPairs?'你试了分组听。':'四声也可以分成两组记。')+'第一组是小花、星星，第二组是宝石、星星。两组都以星星结尾。</p><div class="imprint">'+score(r.signal,3)+'<br>'+dark('recall','听我的暗号')+'</div>'
 if(l.type==='echo')return '<div class="imprint">'+p.map(n=>glyphs[n]).join(' · ')+'</div>'
 const pos=n=>[l.pts[n][0]*44+152,103-l.pts[n][1]*44]
 return `<div class="imprint"><svg viewBox="0 0 304 206" aria-label="我织出的星图"><polyline points="${p.map(n=>pos(n).join(',')).join(' ')}" fill="none" stroke="#fcd688" stroke-width="4" stroke-linejoin="round" pathLength="1"/>${l.pts.map((_,n)=>`<circle cx="${pos(n)[0]}" cy="${pos(n)[1]}" r="8" fill="${n===0?'#feca63':'#8aeee7'}" stroke="#fff4ab" stroke-width="2"/>`).join('')}</svg></div>`
}
function memory(i){
 const r=state.records[i]
 if(!r)return toast('这盏灯等着你来点亮。')
 stopReply();hush()
 modal('第'+numbers[i]+'盏灯 · '+week[i].title,`${imprint(i,r)}<p>${r.note}</p><p class="booknote">${r.date} · ${week[i].school} · ${r.hints?'使用了提示':'没有点提示'}</p>
 <div class="action">${dark('journal','看手册')+gold('close',scene==='tower'?'回教室':'回到湖边')}</div>`,'湖灯里的记忆')
}
function drawCard(){
 const c=document.createElement('canvas');c.width=1400;c.height=1000;const g=c.getContext('2d')
 const a=new Image()
 a.onload=()=>{
  g.drawImage(a,0,0,1400,788);g.fillStyle='#12223d';g.fillRect(0,615,1400,400)
  g.fillStyle='#e8b754';g.fillRect(0,612,1400,6)
  g.textAlign='center';g.fillStyle='#ffe2a1';g.font='bold 24px Georgia';g.fillText('M I S T P I N E    ·    S U M M E R    C A M P',700,683)
  g.font='bold 54px "Songti SC",serif';g.fillText('雾松魔法学院  ·  我的 '+count()+' 盏湖灯',700,769)
  g.fillStyle='white';g.font='30px sans-serif';g.fillText('我在'+(count()===2&&homeSignal()?'风铃树屋':'观星塔')+'学会了「'+name(count()-1)+'」',700,840)
  g.fillText(state.records.at(-1).note,700,906,1270)
  g.fillStyle=tints[state.gem];g.font='24px Georgia';g.fillText(state.records.at(-1).date,700,966)
  const link=document.createElement('a');link.href=c.toDataURL();link.download='雾松夏令营-'+count()+'盏灯.png';link.click()
 };a.src='art/lake.png'
}
function guide(){
 const k=voiceCue()
 const extra=k==='mist'?lines.bells:k==='pairs'?'点“分组听”，听完前两声会停一下。':''
 modal('榛果说',`<p>${lines[k]||'点星石试试，随时能退回去。'}${extra||''}</p><div class="action">${dark('listen',icon('sound')+'再听一次')+gold('close','知道了')}</div>`,'课堂旁白')
}
function voiceCue(){
 if(grove()){
  if(composing())return state.signal.length===3?'ready':'design'
  if(solved(board,state.path))return 'reply'
  if(state.step)return state.heard?(state.paired?'fogMore':'split'):'pairs'
  return state.heard?'bells':'mist'
 }
 if(scene==='lit'&&count()===2&&homeSignal())return 'harbor'
 if(scene==='lit')return state.practices?'finish':count()===7?'final':'lit'
 if(scene==='tour')return count()?'shore':'welcome'
 if(scene!=='tower')return count()===7?'practice':index()===1?'mist':chosen()?'return':'join'
 if(solved(board,state.path))return state.step?(count()===7?'finish':'cast'):'next'
 return board.type==='weave'&&state.step?'weave2':board.type
}
function outside(){
 const complete=count()===7,started=state.path.length||state.step||state.heard
 const preview=count()>0&&state.records.at(-1).date===today()&&!started
 const cta=!chosen()?'领取入营徽章':started?'继续上课':complete?'自由练习':index()===1?'去风铃树屋':preview?'体验下一课':'上今天的课'
 let content=''
 if(scene==='lit'){
  const last=state.records.at(-1)
  if(count()===2&&homeSignal()){
   return `<div class="message harbor"><img class="portrait" src="art/hazel.png" alt="榛果"><div class="story"><h2>小船回信了！第二盏灯亮了</h2><p>${last.usedPairs?'两组铃声都以星星结尾。':'第二声和第四声都是星星。'}<br>听，这是你编的回港暗号。</p>${score(last.signal,3)}</div><div class="row">${dark('recall','再听回信')+gold('lake','回到营地')}</div></div>`
  }
  content=`<div class="message"><img class="portrait" src="art/hazel.png" alt="榛果"><div class="story"><h2>${complete?'七盏灯都亮了！':'第'+numbers[count()-1]+'盏湖灯亮了！'}</h2><p>${state.practices?'这次练习也完成啦，湖灯还在。':last.note}</p></div><div class="row">${dark('journal','看手册')+gold('lake','回到营地')}</div></div>`
 }else if(scene==='tour'){
  content=`<div class="dockAction"><h1>湖灯栈桥</h1><p>${count()?'点亮着的灯，看看里面的记忆。':'拖动环顾，学会咒语就能把湖灯点亮。'}</p><div class="row">${dark('lake','回营地')+gold('class',cta)}</div></div>`
 }else{
  content=b('class',index()===1?'风铃树屋':'观星塔','location tower')+b('journal','营地木屋','location lodge')+
   `<div class="dockAction"><div class="caps">${chosen()?(complete?'FREE PRACTICE':course().mission):'MISTPINE SUMMER CAMP'}</div>
   <h1>${chosen()?(complete?'湖灯守护员':course().school+' · '+course().title):'松针湖的七夜夏令营'}</h1>
   ${gold('class',icon('wand')+cta)}</div>
   <div class="side">${dark('tour',icon('compass')+'逛栈桥')}</div>`
 }
 return content+`<div class="progress">${icon('lantern')}<em>湖灯 <b>${count()}</b> / 7</em></div>`
}
function instructions(){
 const l=board,p=state.path
 if(solved(l,p))return [state.step?'施法成功！':'第一道咒语完成！',state.step?(count()===7?'自由练习完成啦。':'让星光飞回湖面吧。'):'换一张星图，再试一次。']
 if(l.type==='weave')return [`星线 · ${Math.max(0,p.length-1)} / ${l.edges.length}`,temp||(!p.length?'先点金星，再顺着线点下一颗。':'点亮每条线，同一条线只能走一次。')]
 if(l.type==='echo')return [l.seq.map((n,i)=>i<p.length?glyphs[n]:'○').join(' '),temp||(show?'看，记住它们亮起的顺序。':state.heard?'轮到你了，照刚才的顺序点。':'先听回声，记住星石亮起的顺序。')]
 const n=total(l,p)
 return ['光量 '+n+' / '+l.goal,temp||(n>l.goal?'多了 '+(n-l.goal)+' 束。点亮着的星石把它取下。':p.length?'还差 '+(l.goal-n)+' 束，试着再点一颗。':'点星石，把数字凑到 '+l.goal+'。')]
}
function score(path,length,pair=false){
 const cells=Array.from({length},(_,i)=>{
  const n=path[i]
  return `<i data-beat="${i}" class="${n==null?'blank':'tone'+n}" aria-label="${n==null?'第'+(i+1)+'声':bellNames[n]}">${n==null?i+1:bellMarks[n]}</i>`
 }).join('')
 return `<span class="score${pair?' pairs':''}">${cells}</span>`
}
function groveTask(){
 const write=composing(),p=write?state.signal:state.path,n=write?3:board.seq.length
 const complete=p.length===n,second=!!state.step
 let title,line,buttons
 if(write){
  title=complete?'这是你的回港暗号':'编一个回港暗号'
  line=show?'听听你刚才敲的铃声。':complete?'可以改一改，或送给小船。':'任选三声，可以重复敲同一只铃。'
  buttons=p.length?dark('trim','撤回')+dark('audition',show?'停一下':'试听'):''
  if(complete)buttons+=gold('cast','送给小船')
 }else if(complete){
  title='小船靠近了！';line='再听听，它又发来了四声。'
  buttons=gold('next','下一段')
 }else{
  title=show?(second&&state.paired?'两声一组':'听小船的信号'):state.heard?'轮到你敲了':second?'这次有四声':'雾挡住了第一盏灯'
  line=show?'看哪只铃亮了，记住顺序。':temp||(state.heard?'按刚才的顺序敲回来。':second?'选一种听法，留意重复的铃声。':'小船在问路。听完三声，照着敲回来。')
  buttons=gold('echo',show?'从头听':second?'连着听':state.heard?'再听一遍':'听三声')
  if(second)buttons+=dark('pair','分组听')
  if(state.heard&&!show)buttons+=dark('hint','提示')
 }
 const chapter=write?'我的暗号':second?'雾中再会':'小船来信'
 return `<div class="task treeTitle"><div class="flags"><small>第 2 夜 · 风铃树屋 · ${chapter}</small></div><h1>林间回声</h1>
  ${score(p,n,!write&&second&&state.paired)}</div>
  <div class="magic frame groveBar">${b('guide','<img src="art/hazel.png" alt="">','guide','听榛果讲解')}<div class="words" aria-live="polite"><b>${title}</b><p>${line}</p></div><div class="action">${buttons}</div></div>`
}
function task(){
 if(grove())return groveTask()
 const d=course(),[title,line]=instructions(),done=solved(board,state.path)
 let actions=''
 if(done)actions=state.step?gold('cast',icon('wand')+(count()===7?'完成练习':'点亮湖灯')):gold('next','接着试')
 else{
  if(board.type==='echo')actions=gold('echo',show?'重听':state.heard?'再听一遍':'听回声')
  else actions=b('undo',icon('undo')+'退一步',focus===-2?'gold':'dark')
  actions+=dark('hint',icon('hint')+'提示')
 }
 return `<div class="task"><div class="flags"><small>${count()===7?'自由练习':'第 '+(count()+1)+' 夜'} · ${d.school} · ${state.step+1}/2</small></div><h1>${d.title}</h1></div>
 <div class="magic frame">${b('guide','<img src="art/hazel.png" alt="">','guide','听榛果讲解')}<div class="words" aria-live="polite"><b>${title}</b><p>${line}</p></div><div class="action">${actions}</div></div>`
}

function flatView(){
 const w=innerWidth,h=innerHeight,r=Math.min(h*.305,w*.44)
 const root=$('targets')
 if(grove()){
  root.querySelectorAll('.spellHit').forEach((e,i)=>{
   e.style.transform=`translate(${w*.5+(i-1.5)*Math.min(w*.227,h*.235)}px,${h*(i===0||i===3?.426:.51)}px) translate(-50%,-50%)`
  })
  return
 }
 if(scene==='tower'){
  root.insertAdjacentHTML('afterbegin',`<svg class="flatDisk" viewBox="-3 -3 6 6">${(board.edges||[]).map(([a,b])=>`<line x1="${board.pts[a][0]}" y1="${-board.pts[a][1]}" x2="${board.pts[b][0]}" y2="${-board.pts[b][1]}" stroke="${used(a,b,state.path)?'#ffca4a':'#a1b7ea'}" stroke-width=".08"/>`).join('')}</svg>`)
  root.querySelectorAll('.spellHit').forEach((e,i)=>{const [x,y]=board.pts[i];e.style.transform=`translate(${w*.5+x*r/3}px,${h*.49-y*r/3}px) translate(-50%,-50%)`})
 }else{
  root.querySelectorAll('.lampHit').forEach((e,i)=>{
   e.style.transform=`translate(${w*(.11+i*.13)}px,${h*(scene==='lake'?.705:.59)}px) translate(-50%,-50%)`
   e.innerHTML=icon('lantern');e.classList.toggle('burning',i<count());e.style.color=i<count()?tints[state.gem]:'#ecce95'
  })
 }
}
function targeted(){
 const l=scene==='tower'?board:null
 const p=state.path
 let t=''
 if(l){
  t=l.pts.map((_,i)=>{
   const here=l.type==='weave'&&(p.at(-1)??0)===i
   const on=l.type==='echo'?flash===i:p.includes(i)
   if(grove()){
    const disabled=show||(composing()?state.signal.length===3:solved(l,p))
    return `<button class="spellHit bell tone${i} ${on?'fired':''} ${focus===i?'hint':''}" data-star="${i}" aria-label="${bellNames[i]}铃" ${disabled?'disabled':''}><span>${bellMarks[i]}</span><small>${bellNames[i]}</small></button>`
   }
   const label=l.type==='sum'?l.values[i]:l.type==='echo'?glyphs[i]:here?'★':on?'✧':'✦'
   return `<button class="spellHit ${here?'here':''} ${on?'fired':''} ${focus===i?'hint':''}" data-star="${i}" aria-label="${here?'金星':l.type==='sum'?label+'束光':'星石 '+(i+1)}" ${show||solved(l,p)?'disabled':''}>${label}</button>`
  }).join('')
 }else if(scene!=='lit'||!world){
  t=week.map((_,i)=>b('lamp'+i,'','lampHit','第'+(i+1)+'盏灯')).join('')
 }
 $('targets').innerHTML=t
 if(grove())$('panel').querySelectorAll('[data-beat]').forEach((e,i)=>e.classList.toggle('playing',i===beat))
 if(world)world.sync({view:scene,count:count(),tint:tints[state.gem],lesson:l,path:p,flash,hint:focus,grove:grove(),groveStage:composing()?2:state.step||Number(grove()&&solved(l,p))})
 else flatView()
}
function paint(){
 document.body.dataset.view=scene;document.body.classList.toggle('treehouse',grove());header()
 $('panel').innerHTML=scene==='tower'?task():outside()
 targeted()
}
function refresh(){
 const prev=document.activeElement?.dataset?.star
 $('panel').innerHTML=task();targeted()
 if(prev!==undefined)document.querySelector('[data-star="'+prev+'"]')?.focus({preventScroll:true})
}
function cancel(){
 ++epoch;beat=-1;show='';flash=-1;focus=-1;temp='';clearTimeout(flashID);hush();stopReply()
}
function wait(ms){return new Promise(resolve=>setTimeout(resolve,ms))}
async function travel(to,voice){
 if(busy)return
 busy=true;cancel();$('pop').close()
 if(!reduced.matches){$('shade').classList.add('travel');await wait(410)}
 scene=to;board=scene==='tower'?current():null
 hoverX=hoverY=0;world?.rotate(0,0)
 save();paint()
 const answer=scene==='lit'&&count()===2&&homeSignal()
 if(answer)playReply(true)
 else if(voice!==false)speak(voice||voiceCue())
 if(scene==='lit'){burst();if(!answer)sound('win')}
 busy=false;await wait(510);$('shade').classList.remove('travel')
}
function finishStep(){
 state.rounds++;save();refresh();world?.spark();burst()
 if(count()===7&&state.step)hush()
 else speak(voiceCue())
 if(!grove())sound('win')
}
function ringBell(i){
 world?.cast(i);flash=i;sound('bell',i)
 clearTimeout(flashID)
 flashID=setTimeout(()=>{flash=-1;targeted()},390)
}
function writeNote(i){
 if(state.signal.length===3)return
 if(!state.signal.length)hush()
 state.signal.push(i);ringBell(i);save();refresh()
 if(state.signal.length===3)speak('ready')
}
function playStar(i){
 const p=state.path,l=board
 if(!l||show||busy)return
 if(composing())return writeNote(i)
 if(solved(l,p))return
 // Ordinary taps can follow along while Hazel is explaining the spell.
 focus=-1;temp='';flash=-1
 if(l.type==='weave'){
  if(!moves(l,p).includes(i)){
   temp=!p.length?'先点金色的星星。':moves(l,p).length?'沿没亮的线，点相邻的星石。':'走到尽头了，退一步再试。'
   sound('oops');refresh();return
  }
  p.push(i)
  if(!solved(l,p)&&!moves(l,p).length){temp='还有线没亮，退一步换个方向。';speak('stuck');focus=-2}
 }else if(l.type==='echo'){
  if(!state.heard){replay();return}
  if(l.seq[p.length]!==i){
   temp='刚才点对的还在。听一遍再试？';state.backs++;sound('oops');speak('again');save();refresh();return
  }
  p.push(i)
  if(grove()){
   if(spellVoice==='again'||spellVoice==='starTip')hush()
   ringBell(i)
   if(solved(l,p))finishStep()
   else{save();refresh()}
   return
  }
  flash=i;clearTimeout(flashID)
  flashID=setTimeout(()=>{if(l===board&&!show){flash=-1;targeted()}},360)
 }else{
  if(p.includes(i)){p.splice(p.indexOf(i),1);state.backs++}else p.push(i)
 }
 world?.cast(i)
 if(solved(l,p)){finishStep();return}
 sound('stone',i);save();refresh()
}
function stopReply(){
 ++replyEpoch
 document.querySelectorAll('.score .playing').forEach(e=>e.classList.remove('playing'))
}
async function playReply(arrival=false){
 const notes=homeSignal()
 if(!notes)return
 stopReply();hush()
 const ticket=replyEpoch
 const track=$('pop').open?$('pop'):$('panel')
 if(arrival)await wait(450)
 for(const [j,i] of notes.entries()){
  if(ticket!==replyEpoch)return
  const cell=track.querySelector('[data-beat="'+j+'"]')
  cell?.classList.add('playing');sound('bell',i)
  if(scene==='lit'&&!$('pop').open)world?.answer(i)
  await wait(495)
  cell?.classList.remove('playing')
  await wait(150)
 }
 if(arrival&&ticket===replyEpoch)speak('harbor')
}
async function replay(paired=false){
 if(!board||board.type!=='echo')return
 cancel();const ticket=epoch
 const own=composing(),seq=own?state.signal.slice():board.seq
 if(grove()&&!own){
  state.paired=paired&&state.step===1
  state.usedPairs||=state.paired
  state.plays[state.step]++;save()
 }
 show=own?'preview':'echo';refresh()
 for(const [j,i] of seq.entries()){
  await wait(grove()&&!own&&state.paired&&j===2?1000:235)
  if(ticket!==epoch)return
  flash=i;beat=j;targeted();sound(grove()?'bell':'stone',i)
  await wait(own?490:state.hints?930:640)
  if(ticket!==epoch)return
  flash=beat=-1;targeted()
 }
 if(!own)state.heard=true
 show='';save();refresh()
}
function hint(){
 if(!board||solved(board,state.path))return
 state.hints++;save()
 if(board.type==='echo'&&!state.heard){replay();return}
 if(show)cancel()
 const i=help(board,state.path)
 focus=i<0?-2:i
 temp=i<0?'退一步，换一条路试试。':board.type==='echo'?'圈住的是下一颗。':board.type==='sum'?'试试圈住的数字，还差几束光？':'试试圈起来的星石。'
 speak(i<0?'backTip':board.type==='sum'?'numberTip':'starTip')
 refresh()
}
function claim(){
 if(!board||!solved(board,state.path)||state.step!==1||busy)return
 const l=board,p=state.path.slice()
 if(grove()&&state.signal.length!==3)return
 const note=grove()?'我的回港暗号是'+state.signal.map(i=>bellNames[i]).join('、')+'。':l.type==='weave'?'我把 '+l.edges.length+' 条星线各走了一遍。':l.type==='echo'?'我按顺序点亮了 '+p.length+' 颗星石。':'我用 '+p.map(i=>l.values[i]).join(' + ')+' 凑出了 '+l.goal+' 束光。'
 const song=grove()?{signal:state.signal.slice(),usedPairs:state.usedPairs,plays:state.plays.slice()}:{}
 if(count()<7)state.records.push({note,date:today(),hints:state.hints,backs:state.backs,paths:[state.first,p],...song})
 else state.practices++
 Object.assign(state,{hints:0,step:0,path:[],first:[],backs:0,heard:false,rounds:0,signal:[],paired:false,usedPairs:false,plays:[0,0]})
 travel('lit')
}
function act(a){
 if(busy||!a)return
 if(a==='sound'){
  state.sound=!state.sound
  if(!state.sound){hush();ctx?.suspend()}else{ctx?.resume();if(!show)speak(voiceCue())}
  save();header();return
 }
 if(a==='full'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>toast('请用浏览器的全屏模式。'));return}
 if(a==='close'){stopReply();hush();$('pop').close();return}
 if(a==='recall')return playReply()
 if(a==='listen'){state.sound=true;save();header();speak(voiceCue(),true);return}
 if(a==='download')return drawCard()
 if(a==='guide'){if(show){cancel();refresh()}guide();speak(voiceCue(),true);return}
 sound()
 if(a==='journal'){
  stopReply();if(show){cancel();refresh()}else hush()
  journal();return
 }
 if(a==='about')return modal('在雾松过一个夏天','<p>这是美国东北部一所虚构的湖畔魔法学院。你会在观星塔和风铃树屋学习织星、回声和调光。每完成一课，就为夜航小船添一盏引路灯。</p><p>每天一课，随时可以离开。想接着玩也可以。星线可以退一步，提示不扣灯。你的营员手册只保存在当前浏览器。</p><div class="action">'+gold('journal','回到手册')+'</div>')
 if(a==='reset')return modal('重新入营吗？','<p>这会清除本机的雾松湖灯、记录和进度。其他课程的记录会保留。</p><div class="action">'+dark('journal','保留记录')+gold('erase','确认清除')+'</div>')
 if(a==='erase'){state=fresh();travel('lake',false);return}
 if(a.startsWith('lamp'))return memory(Number(a.slice(4)))
 if(a.startsWith('gem'))return choose(Number(a.slice(3)))
 if(a==='tour')return travel('tour')
 if(a==='lake')return travel('lake',false)
 if(a==='class')return chosen()?travel('tower'):join()
 if(a==='enroll'){
  state.gem=tentative;save();travel('tower','welcome')
  return
 }
 if(scene!=='tower')return
 if(a==='next'&&solved(board,state.path)&&!state.step){
  cancel();state.first=state.path;state.step=1;state.path=[];state.heard=false;board=current();save();paint();speak(voiceCue());return
 }
 if(a==='undo'){
  cancel()
  if(state.path.length){state.path.pop();state.backs++;save()}else temp='还没开始，选一颗星石吧。'
  refresh()
 }
 if((a==='echo'||a==='pair')&&!composing())replay(a==='pair')
 if(a==='trim'&&composing()){cancel();state.signal.pop();save();refresh()}
 if(a==='audition'&&composing()){
  if(show){cancel();refresh()}else replay()
 }
 if(a==='hint'&&!composing())hint()
 if(a==='cast')claim()
}
let drag=null,trace=null
document.addEventListener('pointerdown',e=>{
 if(busy||$('pop').open)return
 const i=e.target.closest('[data-star]')
 if(i&&board?.type==='weave'){
  trace={id:e.pointerId,at:+i.dataset.star}
  if(state.path.at(-1)!==trace.at)playStar(trace.at)
 }else if(e.target===$('world'))drag=[e.clientX,e.clientY,hoverX,hoverY]
})
document.addEventListener('pointermove',e=>{
 if(trace&&trace.id===e.pointerId){
  const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-star]')
  if(t&&+t.dataset.star!==trace.at){trace.at=+t.dataset.star;playStar(trace.at)}
 }else if(drag){
  hoverX=Math.max(-1,Math.min(1,drag[2]-(e.clientX-drag[0])/220))
  hoverY=Math.max(-.5,Math.min(.5,drag[3]+(e.clientY-drag[1])/290))
  world?.rotate(hoverX,hoverY)
 }
})
for(const e of ['pointerup','pointercancel','blur'])window.addEventListener(e,()=>{drag=trace=null})
document.addEventListener('click',e=>{
 const el=e.target.closest('button')
 if(!el||el.disabled)return
 if(el.dataset.star!==undefined){
  if(board.type!=='weave'||e.detail===0)playStar(Number(el.dataset.star))
 }else act(el.dataset.do)
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('pop').open&&scene!=='lake')act('lake')
 if(!$('pop').open&&scene==='tower'&&/^[1-7]$/.test(e.key)&&board.pts[+e.key-1])playStar(+e.key-1)
})
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopReply();hush();if(show){cancel();refresh()}}})
window.addEventListener('resize',()=>{if(!world)targeted()})
$('pop').addEventListener('cancel',()=>{stopReply();hush()})
read()
if(scene==='tower')board=current()
try{world=(await import('./world.mjs')).makeWorld($('world'))}catch(e){
 console.warn('3D 模式不可用，使用平面星图。',e);document.body.classList.add('fallback')
}
paint()
$('loading').classList.add('hide')
if(globalThis.campFiles)lines=globalThis.campFiles.lines
else fetch('voice/lines.json?v=hazel2').then(r=>r.json()).then(text=>lines=text).catch(()=>{})
