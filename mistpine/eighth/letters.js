
const scope=i=>[[0],[0,1],[0,1,2,3],[]][i]
const fmt=list=>list.length?list.map(i=>day(i)).join('、'):'无'
const paperDays=['9.12 周四','9.18 周三']
const paperNames=['折纸','布展']
const paperDesc=(v=s.paper)=>v.map((x,i)=>paperNames[i]+(['不去','参加','待回复','待回复'][x]||'未答复')).join('，')
const overlap=()=>s.paper[1]===1&&s.final.includes(2)
const endLabels=['9 月 4 日','9 月 11 日','9 月 25 日','本月都不参加']
function statement(){
 return [
 ['我来听戏，散场就走。','我愿意来后台值班。','谢谢你，这个月我不参加。'],
 ['听席和后台都不必帮我留。','有空再联系。','先给我留四次吧。']
 ]
}
function replyText(){
 if(s.vague)return s.goal===3?'以后再说吧。':'可以呀！'
 const what=statement()[0][s.action]||'……'
 return what+(s.selected.length?'只确认 '+fmt(s.selected)+'，共 '+s.selected.length+' 次，'+endLabels[s.end]+' 截止。':(statement()[1][s.tail]||'……'))
}
const revisit=['9 月 5 日 · 第一场后','9 月 12 日 · 再看课表','9 月 19 日 · 看看交接','9 月 26 日 · 月底回顾']
const changeTips=['先说明哪条安排变了。','谁会按这条约定等你？让那个人明确收到。']
function letterView(){
 const n=s.at,G=s.goal,D=s.selected||[],now=s.final||[],job=G===0?'试听':'后台值班'
 if(n===13)return headline('第一封回信　·　给林夏','想来听戏，还是想接下工作？','今天的试做不算报名。后台每周三 16:00 开始，演出后还要留下十分钟，到 16:40 才能走。',
  (s.prefer===3?caption('刚才你想把时间留给自己。改变主意也没关系。'):caption('你想再试试「'+roleNames[s.prefer]+'」。每次值班要和同伴一起完成整套工作。'))+
  grid([['听完就走，今天 16:30 结束','eye'],['今天和下周三，到 9 月 11 日','mic'],['本月每周三，到 9 月 25 日','time'],['保留自己的第八节','moon']].map(([u,v],i)=>card('goal'+i,echoNames[i],u,G===i,v))),go('advance','写我的回信',G==null),'reply',['先想想做什么，再看愿意来多久。四种选择都可以。'])
 if(n===14)return headline('给林夏的信　·　范围','把你愿意来的日子圈出来','你的打算是「'+echoNames[G]+'」。'+['只听今天。','从今天开始，连续两个周三。','本月的四个周三。','不勾日期也能寄信。'][G]+' 选的是院内模拟日期。',slip('回声社　/　'+(G===3?'本月安排':job),cal(D,G===0?'听戏':'值班','select')+caption('圈了 '+D.length+' 次　·　'+fmt(D)))+caption('约定到哪一天为止？')+row(...endLabels.map((t,i)=>btn('end'+i,t,'chip',false,s.end===i))),row(sub('rethink','换个打算'),go('advance','放进信封',s.end==null)),'',['不想参加可以直接选“本月都不参加”。自己检查最后一格和截止日。','今天是 9 月 4 日，下个周三是 9 月 11 日。'])
 if(n===15){
  const refusal=!D.length
  const make=(a,prefix,v)=>grid(a.map((t,i)=>card(prefix+i,t,'',v===i)),'stack')
  const board=s.vague===false?make(statement()[0],'intent',s.action)+(refusal?row(...statement()[1].map((t,i)=>btn('tail'+i,t,'chip',false,s.tail===i))):'')+slip('你的信　/　点句子替换开头',replyText()):
    grid([card('draft0','亲手写清楚','把要做的事和刚圈好的日子放在一起。',false,'mail'),card('draft1',G===3?'以后再说吧。':'可以呀！','只发这一句，看看林夏怎么理解。',s.vague===true,'play')],'stack')
  return headline('给林夏的信　·　试读','哪一句能让同桌照着改表？','你打算「'+echoNames[G]+'」。'+(s.vague===false?'选出你想说的话，信纸会跟着变。':'先选一种说法，试读不改变草案。'),board+(s.question?chat('林夏',s.question):''),row(sub('backdraft','改日期'),go('advance','让林夏读一遍',s.vague==null||(!s.vague&&(s.action==null||refusal&&s.tail==null)))),'check',['把信交给一个没见过你的人，他能知道做什么、哪几天来吗？'])
 }
 if(n===16)return headline('给林夏的信　·　对方的理解','读的是同一份约定吗？','这是林夏照信改的预览。和最初的打算不一致，可以改信，也可以换个打算。',chat('青禾',replyText(),true)+cal(D,G===0?'听席':'后台')+chat('林夏',!D.length?'收到。这四次我都另找人，不占你的时间。':G===0?'我只给你留听席，不把你排进后台。':'这 '+D.length+' 次算你当班，其他时候我另找人。')+caption('你的打算　'+echoNames[G]),row(sub('backdraft','改回信'),sub('rethink','换打算'),go('advance','确认这份安排')),'',['对照你选的次数，再对一遍最后一天。','最后一格和截止日也要对上。即使次数相同，日期也可能不同。'])
 if(n===17){
  const w=G===1||G===2
  return headline('一张临时便条','计划一变，你还想照旧吗？',w?'9 月 11 日临时加演，交接要拖到 17:10。你的末班校车 16:50 发车。其余日期不变。':G===0?'林夏又问，你听完能不能留下十分钟收麦。你可以再决定一次。':'林夏回信说不用值班，也可以留一张今天的听席。',chat('林夏',w?'下周三不能按老时间收工了，你还来得了吗？':G===0?'有人临时请假。散场后能替我收一次麦吗？':'不进后台也可以来听。今天要给你留个座吗？')+
  grid((w?[['找人换班','取消 9.11，其他日子照旧'],['重谈交接','我只到 16:40，请阿岚接手'],['先答应到最后','17:10 把整场做完']]:G===0?[['只听这一场','不接临时工作'],['只帮这一次','今天收麦到 16:40，其他不变']]:[['还是不去','谢谢你，不必留座'],['只听今天','不用安排后台']]).map(([v,t],i)=>card('adjust'+i,v,t,s.adjust===i)),'stack'),go('advance','向搭档确认',s.adjust==null),'change',changeTips)
 }
 if(n===18)return headline('回声社　·　变更回执','听听对方怎么接住这次变化','两个人都确认后，钟楼才会换掉旧安排。没变的日子不需要重写。',chat(s.adjust===1&&[1,2].includes(G)?'阿岚 · 接班人':'林夏',s.ack)+slip('回声社　/　待盖章',cal(s.offer,s.mode)+caption('确认后只保留这些安排。')),row(sub('retryChange','再商量'),go('advance','盖章收下回执')),'',['先查刚刚谈过的那一天，再看其他日期有没有被误改。'])
 if(n===19)return headline('纸翼社　·　第二张邀请','纸鸟捎来两张不同的票','这是另一家社团。打开两张票看看，做一件就要接下另一件吗？',
  grid([['试折邀请','9 月 12 日 · 周四','16:00–16:20','来折一只剧里那样的纸鸟。材料由社团准备。'],['布展邀请','9 月 18 日 · 周三','16:00–16:40','在露台布置纸鸟展。没参加试折也能来帮忙。']].map(([t,d,h,u],i)=>btn('unfold'+i,ico(i?'star':'wing')+'<b>'+t+'</b><span>'+d+'</span><strong>'+(s.tickets.includes(i)?h:'打开纸票')+'</strong>'+(s.tickets.includes(i)?'<small>'+u+'</small>':''),'invite',false,s.tickets.includes(i))))+caption('同学小满留言　“两个活动都挺有意思的！我等你回话。”'),go('advance','分别回应两张票',s.tickets.length!==2),'wings',['逐张点开票面。这里可以作两个不同的决定。'])
 if(n===20&&!s.startedReply)return headline('纸翼社　·　合上第一封信','假如没有选项，你会怎么回？','小满等着你回话。对着两张票先在心里说一句，也可以打在这张草稿上。下一步看看小满会怎么登记。',grid([slip('9.12　周四 · 16:00–16:20','试折一只纸鸟'),slip('9.18　周三 · 16:00–16:40','帮忙布置展台')])+'<label for="note">给小满的草稿</label><textarea maxlength="90" id="note" placeholder="只写角色的安排，不写姓名和联系方式。也可以直接说给自己听。"></textarea>'+caption('不录音。草稿仅在当前页面暂存，刷新或交信后清空。'),go('sealNote','我想好了，去对一遍'),'',['两张票可以有不同的答复。'])
 if(n===20)return headline('纸翼社　·　独立回信','小满照你的话，应该记下什么？','对一对刚才的回信。你可以接受、拒绝，也可以再问问。需要时可以翻看课表。',(rough?'<div class="chat me"><b>我的草稿</b><div id="rough"></div></div>':'')+paperNames.map((v,i)=>'<div class="track"><b>'+paperDays[i]+'　'+v+'　16:00–'+(i?'16:40':'16:20')+'</b>'+row(...['不参加','参加','再问问'].map((t,j)=>btn('paper'+i+j,t,'chip',false,s.paper[i]===j)))+'</div>').join('')+row(sub('flip',s.flip?'合上课表':'翻看我的课表'))+(s.flip?cal(now,s.mode):''),go('advance','先把信交给小满',s.paper.includes(null)),'',['布展日原来有没有约过人？你可以翻看课表。','对齐 9 月 18 日的时间。相同的时段不能同时出现在两处。'])
 if(n===21){
  const i=s.paper.indexOf(2)
  return headline('纸翼社　·　补问','问过以后再答复','你还没决定要不要'+paperNames[i]+'。选一句最想问的，可以先保留待定。',row(...['要待到几点？','会自动排下次吗？','能不能改期？'].map((t,j)=>btn('askPaper'+j,t,'chip',false,s.asked===j)))+(s.asked!=null?chat('小满',[i?'布展要到 16:40，不能提前走。':'试折只到 16:20，材料我们备好。','这两项都只有一次，后续要另外邀请。',i?'今天只有这一场布展。来不了我会另找人。':'这次只有周四，要是没空就下次再约。'][s.asked]):'')+caption('未确认前，社团不会替你占位置。'),s.asked==null?'':row(sub('answer0','这次不去'),sub('answer2','先不确认'),go('answer1','参加这一次')),'',['只问你需要知道的部分，不必说自己的私事。'])
 }
 if(n===22){
  const hit=overlap()
  return headline('纸翼社　·　合上两份日程',hit?'两扇门，同时在等你':'这两张日程能一起执行吗？','把 9 月 18 日这一天单独摊开。不要替另一个社团默认改期。',grid([slip('回声社 · 周三',now.includes(2)?'<b>后台值班　16:00–16:40</b>':'这天没有排班'),slip('纸翼社 · 周三',['已谢绝布展','<b>布展　16:00–16:40</b>','布展待确认，不占时段','布展待确认，不占时段'][s.paper[1]])])+chat('小满','我记下了，'+paperDesc()+'。要照这封信登记吗？')+grid((hit?[['还按两份来','两边我都答应'],['保留回声社','告诉小满不去布展'],['去纸翼社','先找回声社确认换班']]:[['保持回信','让两个社团照现在的安排记'],['再想一下','改掉其中一项再核对']]).map(([t,d],i)=>card('conflict'+i,t,d,s.conflict===i)),'stack'),go('advance','核对两边答复',s.conflict==null),'',['看清两个社团那天的时间，待定不等于已经答应。'])
 }
 if(n===23&&s.late)return headline('砚秋的新消息　·　只变了一个条件','“能来”就能直接排上吗？','砚秋刚查完课表。对照新消息和小满的要求，试着回一句。',chat('砚秋','周三我也能来！不过 16:20 就得走。能帮我把名字写上吗？')+chat('小满','布展得从 16:00 一直帮到 16:40，中途不能离开。')+
  grid(['既然说能来，我先把你写上了。','我帮你把两天都撤了，省得麻烦。','布展要到 16:40。先不排周三，周四还照旧，行吗？'].map((t,i)=>card('limit'+i,t,'',s.limit===i)),'stack'),go('advance','听听砚秋的回复',s.limit==null),'',['把能待到的时间和任务结束的时间放在一起看。'])
 if(n===23)return headline('纸翼社　·　另一位新生','你能替同伴答应到哪一步？','小满说还缺人，想把你的朋友也排进布展名单。翻到朋友的原话，给小满一条建议。',notice()+chat('砚秋 · 昨天','我想学折纸，周四算我一个！周三能不能去帮忙，我得先查查。')+chat('小满','那我把砚秋也写上？周三周四都来？')+grid(['两个活动都确认','只确认周四，周三等本人回信','周三周四都替他拒绝'].map((t,i)=>card('peer'+i,t,'',s.peer===i)),'stack'),go('advance','把原话送回去',s.peer==null),'',['哪句是确定的？哪一句还需要砚秋自己回答？'])
 if(n===24)return headline('社团回执　·　最后检查','有一笔是记录员自己加的','自动抄写员把“收到回信”也当成了报名。点出你没答应过的那一项。',grid([['回声社',summaryEcho()],['纸翼社',paperDesc()],['纸翼社 · 每周五','闭展整理，连续四周']].map(([v,d],i)=>card('odd'+i,v,d,s.odd===i)),'stack')+caption(s.late?'砚秋回信　“好，周三就不排了。周四见！”':'小满已把砚秋的周三标为待回复。'),go('advance','退回多写的一笔',s.odd==null),'',['两张纸票原来各自是什么日期？有长期整理任务吗？'])
 if(n===25)return headline('钟楼　·　我的第八节','现在，哪几天有人会等你？','对着两份回执，把已经确认的日子点亮。不去和还没确认的日子，留着空白也很好。',grid([slip('回声社',summaryEcho()),slip('纸翼社',paperDesc()+'<br>试折 9.12　布展 9.18')])+grid(['9.04','9.11','9.12','9.18','9.25'].map((d,i)=>btn('light'+i,'<small>'+['周三','周三','周四','周三','周三'][i]+'</small><b>'+d+'</b><em>'+(s.lit.includes(i)?'已点亮':'留白')+'</em>','date',false,s.lit.includes(i))),'five'),go('advance',s.lit.length?'核对亮起的日子':'确认全部留白'),'',['只把已经答应的日子点亮。还没确定的先放一旁。','先核对回声社，再看折纸和布展。两个社团都没有约定时可以直接留白。'])
 if(n===26)return headline('钟楼　·　给未来留一格','想在哪天再翻开这张卡？','只在这张卡上留个日期。不会发提醒，也不要求你到时候回来。',grid(revisit.map((t,i)=>card('review'+i,t,'',s.revisit===i,'time')))+caption(s.lit.length?'假如你想改掉一次已经答应的安排，准备怎么做？':'再收到新邀请时，准备怎么回应？')+grid(['告诉受影响的人，等对方确认','只改自己的手账','还没答应的事，先想好再回'].map((t,i)=>card('method'+i,t,'',s.method===i)),'stack'),go('advance','写进试约卡',s.revisit==null||s.method==null),'',changeTips)
 if(n===27)return headline('钟楼　·　回看今天','从四次代填，到你自己的约定',(s.prefer===3?'试做完的那一刻，你暂时不想再做幕后。':'试做时，你还愿意再做的是“'+roleNames[s.prefer]+'”。')+(s.final.length?'真正放进课表的，是你和搭档后来一起确认的安排。':'你后来决定这次不参加回声社。试过，也可以停在这里。')+' 选一句想带走的话。',slip('原先　/　未确认的四次后台','<s>9.04　9.11　9.18　9.25</s><hr><b>现在　'+summaryEcho()+'</b>'+caption('纸翼社　'+paperDesc()))+grid(mantras.map((x,i)=>card('pledge'+i,x,'',s.pledge===i)),'stack'),row(sub('edit','重写约定'),go('advance','封存我的试约卡',s.pledge==null)),'finish',['选你真正想记住的一句，以后也可以换。'])
}
function summaryEcho(){return s.final.length?s.mode+'　'+fmt(s.final)+(s.early&&s.final.includes(1)?'（9.11 到 16:40 交给阿岚）':''):'本月不参加'}
function notice(){return s.change?chat('林夏和小满',s.change):''}
const mantras=['我可以喜欢一件事，再决定要不要接下工作。','我会说清做什么、来几次、到哪天为止。','想改主意时，我会找到等我的人，听到回音再改表。']
function expected(){
 const order=[0,1,3,4],arr=s.final.map(v=>order[v])
 if(s.paper[0]===1)arr.push(2)
 if(s.paper[1]===1)arr.push(3)
 return arr.sort((a,b)=>a-b)
}
function afterPaper(){
 s.asked=null;s.conflict=null
 jump(s.paper.includes(2)?21:22)
}
function revise(){
 s.vague=null;s.end=null;s.question=false;s.selected=[];s.goal=null;s.adjust=null;s.paper=[null,null];s.tickets=[];s.change='';s.asked=null;s.conflict=null;s.late=false;s.limit=null;s.peer=null;s.odd=null;s.lit=[];s.revisit=null;s.method=null;s.pledge=null;s.star=null;s.flip=false;s.checked=false;s.startedReply=false;s.finished=false
 jump(13,'保留第一次选择记录。这次从自己的打算重新写起。')
}
function handleLetters(k){
 const n=s.at,i=+k.at(-1),j=+k.at(-2)
 if(k.startsWith('goal')){s.goal=i;s.end=null;s.selected=[];record('初选参与范围',echoNames[i]);return}
 if(k.startsWith('select')){s.selected=pick(s.selected,i).sort();return}
 if(k.startsWith('end')){s.end=i;return}
 if(k==='rethink'){s.goal=null;s.vague=null;s.question=false;jump(13);return}
 if(k==='backdraft'){s.vague=null;s.question=false;jump(14);return}
 if(k.startsWith('draft')){s.vague=!!i;s.question=false;return}
 if(k.startsWith('intent')){s.action=i;s.question=false;return}
 if(k.startsWith('tail')){s.tail=i;s.question=false;return}
 if(k.startsWith('adjust')){s.adjust=i;return}
 if(k==='retryChange'){s.adjust=null;jump(17);return}
 if(k.startsWith('unfold')){if(!s.tickets.includes(i))s.tickets.push(i);return}
 if(k==='sealNote'){rough=$('note').value.trim();s.startedReply=true;return}
 if(k.startsWith('paper')){s.paper[j]=i;return}
 if(k==='flip'){s.flip=!s.flip;if(s.flip)s.checked=true;if(s.flip)record('查看旧课表','自主翻阅');return}
 if(k.startsWith('askPaper')){s.asked=i;return}
 if(k.startsWith('answer')){s.paper[s.paper.indexOf(2)]=i===2?3:i;afterPaper();return}
 if(k.startsWith('conflict')){s.conflict=i;return}
 if(k.startsWith('limit')){s.limit=i;return}
 if(k.startsWith('peer')){s.peer=i;return}
 if(k.startsWith('odd')){s.odd=i;return}
 if(k.startsWith('light')){s.lit=pick(s.lit,i).sort();return}
 if(k.startsWith('review')){s.revisit=i;return}
 if(k.startsWith('method')){s.method=i;return}
 if(k.startsWith('pledge')){s.pledge=i;return}
 if(k==='edit'){revise();return}
 if(k!=='advance')return
 if(n===14){
  record('首次回信草案',echoNames[s.goal]+' / '+fmt(s.selected)+' / '+endLabels[s.end])
  if((s.end===3)!==(s.selected.length===0)){feedback('日期格和截止栏说了两件不同的事。准备不参加，就不要圈日期。','recheck');return}
  s.vague=null;s.action=null;s.tail=null;s.question=false
 }
 if(n===15){
  record('同桌第一次读到',replyText())
  if(s.vague)s.question=s.goal===3?'那我要不要给你留四个周三？':'是来听戏还是值班？具体哪几次呢？'
  else if(s.selected.length&&s.action===2)s.question='你说不参加，后面又圈了日子，我按哪句来？'
  else if(!s.selected.length&&(s.action!==2||s.tail!==0))s.question='你说了两种意思。我应该留位置，还是可以找别人了？'
  else if(s.action!==[0,1,1,2][s.goal])s.question=s.action===0?'我就只留听席啦。和你原先选的安排一样吗？':'那我就给你写上后台。你原先想来值班吗？'
  if(s.question){feedback('林夏还要再问一次。可以换一种说法，或者回去改日期。','recheck');return}
 }
 if(n===16){
  if(!same(scope(s.goal),s.selected)||s.goal!==s.end){
   feedback('林夏照着回信排了 '+s.selected.length+' 次。你打算「'+echoNames[s.goal]+'」，检查圈出的日子和截止日，或改一下打算。','recheck');return
  }
  record('双方确认',replyText())
 }
 if(n===17){
  const a=s.adjust,g=s.goal;s.early=false;record('临时便条的回应',(g===1||g===2?['找人换班','重谈交接','留下到 17:10']:g===0?['只听','只帮这一次']:['不去','只听今天'])[a])
  if(a===2){feedback('你写的离开时间比校车晚了 20 分钟。哪一部分能重新谈？','recheck');return}
  s.offer=s.selected.slice();s.mode=g===0?'听席':'值班'
  if(g===1||g===2){
   if(!a)s.offer=s.offer.filter(i=>i!==1);else s.early=true
   s.ack=a?'可以，我 16:40 接你那一班。9 月 11 日你照旧能赶上校车。':'9 月 11 日我找到了替班，已经把你那一格撤下。其余照旧。'
  }else if(g===0){s.ack=a?'只帮今天收麦到 16:40，不顺延。':'好，今天听完就走，收麦我再找人。';if(a)s.mode='听戏＋收麦'}
  else{s.offer=a?[0]:[];s.mode='听席';s.ack=a?'只留今天的听席。':'收到，今天不用留座。'}
 }
 if(n===18){s.final=s.offer.slice();record('临时变更后',summaryEcho());fx('seal')}
 if(n===20){rough='';record('第二封邀请首次回信',paperDesc()+(s.checked?'，查看过课表':''));afterPaper();return}
 if(n===22){
  record('两份日程核对',overlap()?['都答应','谢绝布展','先换班'][s.conflict]:s.conflict?'修改':'保留')
  if(overlap()){
   if(s.conflict===0){feedback('两边都要你在 16:00 到场，搭档还不知道你分身乏术。请选一边重新谈。','recheck');return}
   if(s.conflict===1){s.paper[1]=0;s.change='小满确认收到，布展不排你，回声社照旧。'}
   else{s.final=s.final.filter(v=>v!==2);s.change='林夏确认已找到替班。小满只记下一次 9 月 18 日布展。'}
  }else if(s.conflict===1){s.paper=s.paper.map(x=>x===3?2:x);jump(20);return}
  record('两边确认后',summaryEcho()+'。'+paperDesc())
 }
 if(n===23&&s.late){
  record('半场和全场',['先排周三','撤掉两天','核对时间，保留周四'][s.limit])
  if(s.limit!==2){feedback(s.limit?'砚秋已经答应周四，哪条新消息改变了周四？':'收工前的二十分钟还缺人。砚秋答应过这一段吗？','recheck');return}
 }else if(n===23){record('替同伴核对',['都确认','只确认周四','都拒绝'][s.peer])
 if(s.peer!==1){feedback(s.peer?'砚秋已经确认周四想来，谁能替他取消？':'“我得先查查”和“算我一个”一样确定吗？','recheck');return}
 if(!s.help[23]&&!s.corrections?.[23]){s.late=true;hint=false;return}}
 if(n===24)record('抄写员多写了哪笔',['回声社','纸翼社的回信','四周整理'][s.odd])
 if(n===24&&s.odd!==2){feedback('这一行有你自己给出的答复。再找一项两张纸票都没提到的工作。','recheck');return}
 if(n===25){
  const a=expected();record('自己点亮的日子',s.lit.length?s.lit.map(z=>['9.04','9.11','9.12','9.18','9.25'][z]).join('、'):'全部留白')
  if(!same(a,s.lit)){const i=[0,1,2,3,4].find(x=>a.includes(x)!==s.lit.includes(x));feedback(['9 月 4 日','9 月 11 日','9 月 12 日','9 月 18 日','9 月 25 日'][i]+' 这天和回执不同。先查是哪家社团，再决定点不点。','recheck');return}
 }
 if(n===26)record('回看时怎么办',['联系对方','只改自己手账','想好再回复'][s.method])
 if(n===26&&s.method===1){feedback('只写进自己的手账，对方还不知道你的想法。怎么让对方收到消息？','recheck');return}
 if(n===26&&s.method===2&&s.lit.length){feedback('这招能用在下一次新邀请上。对已经点亮的日期，搭档还在等你，该怎么办？','recheck');return}
 if(n===27){s.completed=Math.floor(s.seconds);record('给自己的话',mantras[s.pledge])}
 jump(n+1)
}
