// The child can revisit a choice without losing their first attempt.
let rough='',current
const chapter=()=>[1,5,12,18,24,28].findIndex(v=>s.at<=v)
const meta=()=>transient?'此浏览器仅支持本次体验，请在本页完成':'进度保存在当前浏览器'
const numerals='一二三四五六'
const posters=[
 ['观星','star','观星塔今晚云太厚。值班的人仍在每隔十分钟记一次云量。','看不到星星的晚上，我还想来吗？'],
 ['配音','mic','海报上写着“主角招募”。打开第一张剧本，你的角色是门缝里吹过的风。','不用台词，怎样让人听出风在变大？'],
 ['折纸','wing','一百只纸鹤挂好后，有两排翅膀碰在一起。现在要重新量间距。','我喜欢折第一只，也愿意调最后一排吗？']
]
function stars(){
 const labels=['9.04','9.11','9.12','9.18','9.25'],i=s.star
 let msg='点一下日期，看看谁在等你。'
 if(i!=null){
  if(!s.lit.includes(i)){
   const pending=i===2&&s.paper[0]===3||i===3&&s.paper[1]===3
   msg=pending?'这天留白。你还没答应小满。':'这天留白。没有已确认的安排。'
  }else if(i===2)msg='小满在纸翼社等你试折，16:20 结束。'
  else if(i===3&&s.paper[1]===1)msg='小满等你到露台一起布展，16:40 结束。'
  else if(i===1&&s.early)msg='16:40 把后台交给阿岚，你可以去赶校车。'
  else msg='林夏记下了「'+s.mode+'」，'+(s.mode==='听席'?'16:30':'16:40')+' 结束。'
 }
 return '<div class="stars">'+grid(labels.map((t,j)=>btn('star'+j,ico('star')+t,'point '+(s.lit.includes(j)?'lit':''),false,i===j)),'five')+caption(msg)+'</div>'
}
function takeaway(){
 if(s.change)return s.change+' 9 月 18 日只留了一处约定。'
 if(s.paper.includes(3))return '纸翼社的待定票还留在信封里。问过情况，也可以先不答应。'
 if(s.early)return '9 月 11 日，你和阿岚谈好了交接时间。你既能值班，也能赶上末班车。'
 if(s.goal===1||s.goal===2)return '你把赶不上校车的 9 月 11 日单独换掉了，其他日期照旧。'
 if(s.goal===0&&s.adjust)return '你把临时帮忙说清楚了。今天收麦一次，后面的周三不用留。'
 if(!s.final.length)return '林夏已经知道要另找人。你把这段时间留给了自己。'
 return '林夏只给你留了一张听席。听完戏，你可以放心离开。'
}
function ending(){
 const p=posters[s.poster]
 return headline('初一　/　第一课完成','我的第八节 · 试约卡',
   (s.lit.length?'钟楼亮起了 '+s.lit.length+' 个日子。':'今晚钟楼留了白。')+' '+takeaway(),
   slip('雾松学院　/　青禾的九月　　✦　01','<h3>'+mantras[s.pledge]+'</h3><hr><b>回声社　</b>'+summaryEcho()+'<br><b>纸翼社　</b>9.12 '+paperDesc().replace('，','，9.18 ')+
     caption('回看日期　'+revisit[s.revisit])+'<div class="stamp">已核对</div>','receipt')+
   row(btn('download',ico('save')+'保存卡片','gold'),sub('log','回看选择'),sub('redo','重写约定'))+
   '<div class="teaser"><b>下一课预告　·　社团海报背面</b>'+caption('任选一张翻开，留一个下次想追的问题。')+
     row(...posters.map(([v,icon],i)=>btn('poster'+i,ico(icon)+v,'chip',false,s.poster===i)))+
     (p?'<p>'+p[2]+'</p><strong>'+p[3]+'</strong>':'')+'</div>',
   sub('home','收好，回到封面'),'tease')
}
function exportCard(){
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=1080;c.height=1350
 const bg=g.createLinearGradient(0,0,0,c.height)
 bg.addColorStop(0,'#0b2539');bg.addColorStop(.85,'#23525b');bg.addColorStop(1,'#0d2f3b')
 g.fillStyle=bg;g.fillRect(0,0,c.width,c.height)
 g.fillStyle='#ebbc70'
 for(let i=1;i<=130;i++){g.beginPath();g.arc((i*473)%1080,(i*i*64)%1350,1+i%4*.52,0,7);g.fill()}
 g.strokeStyle='#e6b675';g.lineWidth=3;g.strokeRect(38,38,1004,1274)
 const put=(txt,y,size,color='#ffebbd',x=106,w=866)=>{
  g.font='bold '+size+'px "Songti SC", serif';g.fillStyle=color
  let str=''
  for(let ch of txt){
   if(g.measureText(str+ch).width>w){g.fillText(str,x,y);y+=size*1.53;str=''}
   str+=ch
  }
  g.fillText(str,x,y)
 }
 put('雾松魔法学院    /    那句“算我一个”                                  01',133,32)
 put('我的第八节 · 试约卡',278,78)
 g.fillStyle='#fff1d6';g.fillRect(93,345,894,713)
 const ink='#153745',red='#854323'
 put('九月的约定     /     青禾',431,37,red,151)
 put('回声社　'+summaryEcho(),528,38,ink,151,790)
 put('纸翼社　'+paperDesc(),686,38,ink,151,790)
 put('试折 9.12　布展 9.18　待回复的日子先留白',762,31,red,151)
 put('回看　'+revisit[s.revisit],889,40,ink,151,790)
 put(s.method===0?'有变化，告诉对方，确认后一起改表。':'再有邀请，想好再回。',983,34,red,151)
 put(mantras[s.pledge],1168,43)
 const a=document.createElement('a')
 a.download='雾松魔法学院-青禾的试约卡.png';a.href=c.toDataURL('image/png');a.click()
 fx('seal')
}
function cover(){
 const title=s.finished?'翻开我的试约卡':s.started?'继续第'+numerals[chapter()]+'幕':'翻开排班簿'
 return '<main class="cover"><div class="hero"><div class="eyebrow"><i></i>初一　·　第一周　/　周一</div>'+
  '<h1 tabindex="-1">那句<br><span>“算我一个”</span></h1>'+
  '<p class="intro">昨天只说想去听一场戏。<br>今天，四个周三的值班表上都有你的名字。</p>'+
  row(btn('start',ico('note')+title+ico('arrow'),'gold launch'))+
  '<p class="metadata">'+ico('time')+'约 18 分钟<span>◆</span>六幕故事<span>◆</span>'+meta()+'</p></div>'+
  '<div class="coverFoot"><span>第一课　/　兴趣与承诺</span><i></i>'+ico('mic')+' 回声社 · 湖畔录音室</div></main>'
}
const mascot=new Image()
mascot.src='../art/hazel.png'
mascot.alt='';mascot.className='hazel'
function guide(p){
 if(!p.v)return ''
 return '<div class="guide"><span id="portrait"></span><div><b>榛果</b><p>'+lines[p.v]+'</p>'+
 btn('replay',ico('sound')+(prefs.mute?'开声音重听':'重听'),'listen').replace('<button','<button id="voiceBtn"')+
 (s.at===0?btn('roster',ico('clue')+'听指引','listen'):'')+'</div></div>'
}
function journey(p){
 const j=chapter(),i=s.at,tip=s.help[i]||0
 const steps=chapters.map((c,k)=>'<div class="'+(k===j?'here':k<j?'past':'')+'" '+(k===j?'aria-current="step"':'')+'><i></i><span>'+c+'</span></div>').join('')
 const help=p.tips.length?'<div class="help">'+row(btn('hint',ico('clue')+(hint?'收起提示':'要个提示'),'listen',false,hint),hint&&tip<p.tips.length?btn('more','再帮一步','listen'):'')+
  (hint?'<div class="tip">'+p.tips.slice(0,tip).join(' ')+'</div>':'')+'</div>':''
 return '<nav aria-label="课程进度">'+steps+'</nav><main class="stage"><section class="story">'+
   '<div class="eyebrow">第'+numerals[j]+'幕　/　'+chapters[j]+'<i></i>约 '+minutes[j]+' 分钟</div><h1 tabindex="-1">'+p.title+'</h1>'+
   '<p class="intro">'+p.desc+'</p>'+(i===28?stars():'')+guide(p)+(i>=3&&i<=18?btn('original',ico('mail')+'重看那两张纸条','listen'):'')+'</section>'+
   '<section class="panel"><div class="titlebar">'+ico(['note','mail','mic','mail','wing','star'][j])+'<span>'+p.tag+'</span><i></i></div>'+
   '<div class="board">'+p.board+'</div>'+(feed?'<div class="feedback">'+ico('star')+'<span>'+feed+'</span></div>':'')+
   '<footer>'+help+'<div class="actions">'+p.actions+'</div></footer></section></main>'
}
function render(){
 const at=home?'home':s.at+(s.at===20&&s.startedReply||s.at===23&&s.late?'b':'')
 const changed=lastPage!==at,active=document.activeElement?.dataset?.a
 const note=$('note')?.value||''
 lastPage=at
 document.body.className=home?'home':'classroom'
 document.body.dataset.motion=prefs.reduced?'off':'on'
 document.body.dataset.place=home||s.at<19?'booth':s.at<25?'terrace':'lake'
 main.dataset.at=at
 current=home?null:s.at<=12?backstage():s.at<28?letterView():ending()
 main.innerHTML=toolsHeader()+(home?cover():journey(current))
 if($('portrait'))$('portrait').append(mascot)
 if($('rough'))$('rough').textContent=rough
 if($('note'))$('note').value=note
 if(changed){
  main.querySelector('h1').focus({preventScroll:true})
  scrollTo(0,0)
  const target=home?'.hero':'.panel'
  if(!prefs.reduced&&!matchMedia('(prefers-reduced-motion:reduce)').matches)main.querySelector(target)?.animate([{opacity:.55},{opacity:1}],{duration:310})
  if(current?.v)voice(current.v)
 }else if(!pop.open&&active)main.querySelector('[data-a="'+active+'"]')?.focus({preventScroll:true})
 if(!changed&&!pop.open){
  if(s.at===21&&s.asked!=null)main.querySelector('.actions')?.scrollIntoView({block:'nearest'})
  const visible=feed?main.querySelector('.feedback'):hint?main.querySelector('.tip'):null
  if(visible)visible.scrollIntoView({block:'nearest'})
 }
 $('announce').textContent=feed||((hint&&current?.tips[s.help[s.at]-1])||'')
}
function modal(which='menu'){
 flush();silence();modalName=which
 let title=home?'课堂设置':'先歇一会儿',copy='',end=''
 const back=sub('menu','返回设置')
 if(which==='original'){
  title='课间的两张纸条'
  copy=chat('昨天 12:06　林夏','明天去听一场吗？')+chat('昨天 12:07　青禾','算我一个！',true)+caption('原话只说了听一场。后台的日期需要你另行确认。')
  end=go('resume','收好原话')
 }else if(which==='log'){
  title='第一次选择和后来的调整';copy=caption('在课堂活动约 '+Math.floor(s.seconds/60)+' 分 '+Math.floor(s.seconds%60)+' 秒，暂停和长时间无操作时停止估算。')+learnerLog();end=row(back,go('resume','回到课堂'))
 }else if(which==='reset'||which==='redo'){
  title=which==='redo'?'要改写这一页吗？':'清除本课进度？'
  copy=which==='redo'?'回到回信前。保留最初的尝试，重新做决定会替换现在的试约卡。':'只会清除第一课的选择、进度和试约卡。保存到设备里的图片会保留。'
  end=row(sub('resume','先保留'),go(which==='redo'?'yesRedo':'yesReset',which==='redo'?'重新回信':'清除本课'))
 }else{
  copy=caption(s.started?(s.finished?'本课已完成':'第'+numerals[chapter()]+'幕 · '+chapters[chapter()])+'　/　'+meta():meta())+
  row(btn('soundPref',ico(prefs.mute?'mute':'sound')+(prefs.mute?'打开声音':'关闭声音'),'chip'),btn('motion',ico('wing')+(prefs.reduced?'恢复动效':'减少动效'),'chip'))+
  caption('随时暂停，按自己的节奏继续。系统已开启减少动态效果时，跟随系统。')+
  (s.started?row(sub('log','第一次选择'),sub('reset','清除本课进度')):'')
  end=row(home?'':sub('home','回到封面'),go('resume',home?'关上设置':'继续课堂'))
 }
 pop.innerHTML='<h2 id="dialogtitle">'+title+'</h2><div class="dialogBody">'+copy+'</div>'+end
 if(!pop.open)pop.showModal()
 pop.querySelector('button[data-a=resume]')?.focus({preventScroll:true})
}
function hidePop(){if(pop.open)pop.close();tick=Date.now();modalName=''}
function route(k){
 flush();lastInput=Date.now()
 if(k==='original'||k==='pause'||k==='menu'||k==='log'||k==='reset'||k==='redo'){modal(k==='pause'?'menu':k);return}
 if(k==='soundPref'||k==='motion'){
  if(k==='motion')prefs.reduced=!prefs.reduced
  else prefs.mute=!prefs.mute
  save();render();modal();return
 }
 if(k==='mute'){prefs.mute=!prefs.mute;silence();unlock();save();render();if(!prefs.mute&&current?.v)voice(current.v);return}
 if(k==='replay'||k==='roster'){prefs.mute=false;unlock();save();if(k==='roster')feed=lines.roster;render();voice(k==='roster'?'roster':current.v);return}
 if(k==='download'){exportCard();return}
 if(k==='resume'){hidePop();render();return}
 unlock()
 if(k==='home'||k==='yesReset'){
  hidePop();silence();home=true;feed='';hint=false;rough=''
  if(k==='yesReset')s=empty()
 }else if(k==='yesRedo'){hidePop();revise()}
 else if(k==='start'){home=false;s.started=true;fx('page')}
 else if(k==='hint'||k==='more'){
  silence();hint=k==='more'||!hint
  if(hint)s.help[s.at]=k==='more'?(s.help[s.at]||0)+1:s.help[s.at]||1
 }else if(k.startsWith('star')){s.star=+k.at(-1);fx(s.lit.includes(s.star)?'done':'tap')}
 else if(k.startsWith('poster')){s.poster=+k.at(-1);fx('page')}
 else{
  feed=''
  if(s.at===9&&k!=='perform')silence()
  if(!['advance','perform'].includes(k)&&!k.startsWith('sound'))fx('tap')
  const result=s.at<=12?handleBack(k):handleLetters(k)
  if(result==='stay')return
 }
 save();render()
 if(k==='draft0'||k==='flip')main.querySelector('.board').scrollIntoView({block:'nearest'})
 if(k.startsWith('poster'))main.querySelector('.teaser').scrollIntoView({block:'nearest'})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]')
 if(!b||b.disabled)return
 route(b.dataset.a)
})
pop.addEventListener('cancel',e=>{e.preventDefault();route('resume')})
document.addEventListener('keydown',e=>{if(!pop.open&&e.key==='Escape'){e.preventDefault();modal()}})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){silence();save();if(!home&&!s.finished&&!pop.open)modal()}
 tick=Date.now()
})
$('dust').innerHTML=Array.from({length:38},(_,i)=>'<i style="left:'+((17*i+2)%99)+'%;top:'+((53*i+13)%97)+'%;animation-delay:-'+(.77*i)+'s"></i>').join('')
save();render()
