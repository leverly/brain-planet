
const reelText=[lines.l1,lines.l2,lines.l3]
const reelCodes=['C','A','B'],foley=['钟声','拆信','振翅'],soundKeys=['bell','page','wings']
const jobNames=['试听','试做','值班','谢绝']
function waveform(i){
 return '<span class="wave">'+Array.from({length:24},(_,j)=>'<i style="height:'+(16+Math.round(63*Math.abs(Math.sin(j*9.8+i)*Math.sin(j*.29+i*.3))))+'%"></i>').join('')+'</span>'
}
const deck=(id=0)=>'<div class="machine" id="machine"><div class="spools"><span></span><span></span></div><div class="tapeLabel"><small>回声社　/　短剧录音带</small><b>《窗外来信》</b>'+waveform(id)+'</div><aside id="counter">03</aside></div>'
function trackSlots(arr,action,names){
 return '<div class="slots">'+[0,1,2].map(j=>btn(action+j,'<small>第 '+(j+1)+' 幕</small><strong>'+(arr[j]!=null?names[arr[j]]:'＋')+'</strong>',arr[j]==null?'slot':'slot filled',arr[j]==null)).join('')+'</div>'
}
function backstage(){
 const n=s.at
 if(n===0)return headline('钟楼廊下　·　开学第一周','课表上多了四个周三','故事里的今天是 9 月 4 日，周三。查查你答应了什么，最后把自己的安排写回课表。',
 slip('第八节　 / 　回声社 · 值班草案','<div class="folioTitle"><b>青禾 · 后台组</b>'+badge('尚未确认')+'</div>'+cal([0,1,2,3],'待核对','open',true)+caption('点开任意一格，查查这笔是谁写的。'),'book'),'', 'arrival',['点写有日期的方格。四格都是同一份草案。'])
 if(n===1)return headline('回声社的排班簿','你记得自己答应了什么？','你在学院的代号是青禾。这条留言来自同桌林夏。',chat('林夏 · 代填人','你昨天说“算我一个”，我就替你把四次后台都写上了。多一个人，我们就不用找替补啦。')+slip('你翻开的那一页', '<b>'+dates[s.firstDate]+'　16:00–16:40</b>'+caption('接录音、配音效、收麦交接。共四个周三。'))+grid(['只去听一场','来后台试一次','答应值四次班','现在说不准'].map((a,i)=>card('guess'+i,a,'',s.guess===i))),go('advance','翻昨天的纸条',s.guess==null),'',['先按你现在的想法选。等会儿可以改变判断。'])
 if(n===2)return headline('昨天　·　混在一起的纸条','“算我一个”接的是哪句话？','纸条夹混了。按照落款时间和对话内容，找出你当时在回答的那一句。',grid([['入学手册领到了吗？','林夏 · 12:01'],['明天去听一场吗？','林夏 · 12:06'],['顺便问问，月底还缺后台，你有空吗？','林夏 · 17:30']].map(([v,t],i)=>card('quote'+i,v,t,s.quote===i)),'stack')+chat('你 · 昨天 12:07','算我一个！',true),go('advance','把两句贴在一起',s.quote==null),'evidence',['先看你的回复时间，排除还没发来的纸条。','回信只隔了一分钟。找到问你去做什么的那一句。'])
 if(n===3){
  const tokens=['明天','去听','一场','吗？']
  return headline('排班簿的夹页','圈出这次约定的边界','先找“做什么”，再找“哪天”和“几次”。点原话上的词，贴到下面三个位置。',slip('林夏　/　9 月 3 日','<div class="phrase">'+tokens.map((v,i)=>btn('word'+i,v,'word',false,s.words.includes(i))).join('')+'</div>'+caption('青禾回信　“算我一个！”'))+grid(['做什么','哪天','几次'].map((v,i)=>btn('erase'+i,'<small>'+v+'</small><strong>'+(tokens[s.words[i]]||'＋')+'</strong>','slot '+(s.words[i]!=null?'filled':''),s.words[i]==null)),'three'),row(sub('clearWords','重新圈'),go('advance','核对原话',s.words.length<3)),'',['比如“周五去看一场球”，先找描述动作的词。','把“去听”贴在第一格，剩下两格分开看时间和次数。'])
 }
 if(n===4){
  const rows=['林夏可以代留一张听席票','需要本人确认日期与次数','临时有变化，得和搭档重新确认']
  return headline('回声社　·　入社说明','同桌能替你办到哪一步？','翻开社规，再把三个动作分别放到“试听”或“后台值班”下面。',
   grid([slip('听席票','听一场。可以由朋友代留，演出后离开。'),slip('后台牌','本人确认哪几天来。演后交器材，变更要联系搭档。')])+
   rows.map((t,i)=>'<div class="assign"><b>'+t+'</b>'+row(...['试听','值班'].map((v,j)=>btn('rule'+i+j,v,'chip',false,s.rules[i]===j)))+'</div>').join(''),
   go('advance','试着改一次草案',s.rules.includes(null)),'',['看哪张票需要本人确认。','一个人能帮你占座，并不代表他也能占用你后面几周的时间。'])
 }
 if(n===5)return headline('模拟回信　·　不会发给同桌','如果只听今天这一场呢？','这轮先练改表。保留今天的听席，把多出来的后台草案撤掉。点每一格可以换状态。',slip('沙盘　/　只试听 9 月 4 日', '<div class="calendar">'+s.demo.map((val,i)=>btn('demo'+i,'<small>周三</small><b>'+day(i)+'</b><em>'+['值班','听席','留白'][val]+'</em>','date '+['draft','yes',''][val])).join('')+'</div>'+caption('值班 → 听席 → 留白 → 值班'))+chat('榛果','只改这一张练习纸。真正的回信，等你摸过后台的家伙再决定。'),go('advance','交给模拟同桌核对'),'',['第一张改为听席。其他日期没有答应任何事。'])
 if(n===6)return headline('回声社　·　试做台','今天，换你来做一回幕后','小戏《窗外来信》只差一个人接好录音。这一轮是练习，不会把你排进值班表。',deck()+grid([card('job0','剪接','找出故事顺序',s.job===0,'play'),card('job1','拟音','给画面配声音',s.job===1,'bell'),card('job2','交接','把器材还对人',s.job===2,'mic')],'three')+caption('先猜一猜，哪个环节会最费心？等试完再回来看。'),go('advance','打开录音带',s.job==null),'desk',['按现在的印象选就可以。三项都会短暂试做。'])
 if(n===7)return headline('剪接台　·　对白','哪一句应该先响起？','点录音试听并排入下方。再点已放的片段能取回。静音时直接读台词。',
  '<div class="tapes">'+[1,2,0].map(i=>btn('reel'+i,'<b>'+reelCodes[i]+'</b>'+waveform(i)+'<span>'+reelText[i]+'</span>'+ico('play'),'tape',false,s.mix.includes(i))).join('')+'</div>'+trackSlots(s.mix,'rm',reelCodes),row(sub('emptyMix','清空音轨'),go('advance','检查剪接',s.mix.length!==3)),'cut',['想想每个动作需要先拿到什么。','推窗以前要知道信里写的是什么。哪句讲信是怎么来的？'])
 if(n===8)return headline('拟音台　·　选声','闭上眼，能听见故事吗？','每一幕选一个最贴近动作的音效。点音效可以试听，选错了随时重配。',reelText.map((t,i)=>'<div class="track"><b>'+(i+1)+'　'+t+'</b>'+row(...[2,0,1].map(j=>btn('sound'+i+j,ico(['bell','mail','wing'][j])+foley[j],'chip',false,s.fx[i]===j)))+'</div>').join(''),go('advance','合成短剧',s.fx.includes(null)),'fx',['先配你最有把握的一幕。每种音效各用一次。','最后飞进窗户的是纸鸟。'])
 if(n===9)return headline('试播厅　·　你的剪辑','《窗外来信》','这是你接好的三个片段。试播时，留意最后一幕飞进来的那只纸鸟。',deck(1)+'<div id="screen" class="mini">'+reelText.map((t,i)=>'<p id="cue'+i+'">'+badge(foley[s.fx[i]])+' '+t+'</p>').join('')+'</div>'+caption('放映结束后还有一次交接。静音或不便等待时可以看分镜。'),row(sub('remix','重新配音效'),btn('perform',ico('play')+(s.played?'再听一遍':'播放短剧'),'gold'),sub('frames','看完分镜，去交接')),'',['分镜与声音对应相同的三个片段。可以随时看文字。'])
 if(n===10){
  let actions=['关闭收音开关','拔下连接线','话筒放回软盒','扣好盒盖']
  return headline('收工　·　器材间','收好这支麦，还能按时走吗？','社团约定先关收音，再拆线，麦克风装进软盒才扣盖。自己动手走一次。',slip('回声社器材　/　黄铜麦 07','<div class="gear">'+ico(s.gear<3?'mic':'box')+'<div><strong>'+['收音中','收音已关','线已拆下','话筒已装盒','已扣好 · 待交接'][s.gear]+'</strong>'+caption('结束后约 10 分钟交器材')+'</div></div>')+grid([2,0,3,1].map(i=>btn('gear'+i,(i<s.gear?ico('tick'):'')+actions[i],'chip large',i<s.gear))),go('advance','找接班人',s.gear!==4),'mic',['先看器材现在是什么状态。','下一步可以做“'+(actions[s.gear]||'找接班人')+'”。'])
 }
 if(n===11)return headline('交接　·　器材回条','明早，谁能找到这支麦？','器材员阿岚收下了黄铜麦 07，放进二号柜。检查自动写好的回条，点不对的项改正，再请她确认。',slip('第八节　/　暂存回条',grid(['器材编号','存放位置','接收人'].map((t,i)=>btn('asset'+i,'<small>'+t+'</small><strong>'+[['黄铜麦 01','黄铜麦 07'],['二号柜','一号柜'],['林夏','阿岚']][i][s.asset[i]]+'</strong>','slot filled')),'three')+caption('点格子切换内容。'))+chat('阿岚','记得写上柜号。明天早上我得在第一节课前把它找出来。'),go('advance','请阿岚核对'),'',['逐一对照接班人的名字、柜号和话筒编号。'])
 if(n===12)return headline('试做结束','哪一步，你还愿意再做？','阿岚确认收到 07 号麦。试做结束了。你之前猜最费心的是'+['剪接','拟音','交接'][s.job]+'，现在有什么想法？',grid(roleNames.map((t,i)=>card('prefer'+i,t,['把散句接成故事','替纸鸟找声音','管好最后十分钟','听戏也挺好'][i],s.prefer===i)))+caption('选什么都不会自动报名。下一步再单独决定愿意来几次。'),go('advance','回到排班簿',s.prefer==null),'',['可以喜欢某一项，也可以单纯喜欢当观众。'])
}
function handleBack(k){
 const n=s.at,i=+k.at(-1),j=+k.at(-2)
 if(k.startsWith('open')){s.firstDate=i;jump(1);return}
 if(k.startsWith('guess')){s.guess=i;record('看到草案时',['只听一场','试一次','四次','说不准'][i]);return}
 if(k.startsWith('quote')){s.quote=i;record('原话核对',['手册','听戏','月底后台'][i]);return}
 if(k.startsWith('word')){if(s.words.includes(i))s.words=s.words.filter(v=>v!==i);else if(s.words.length<3)s.words.push(i);else feedback('三格都放满了，先点下方要取回的词。');return}
 if(k.startsWith('erase')){s.words.splice(i,1);return}
 if(k==='clearWords'){s.words=[];return}
 if(k.startsWith('rule')){s.rules[j]=i;return}
 if(k.startsWith('demo')){s.demo[i]=(s.demo[i]+1)%3;return}
 if(k.startsWith('job')){s.job=i;return}
 if(k.startsWith('reel')){if(!s.mix.includes(i))s.mix.push(i);voice('l'+(i+1));return}
 if(k.startsWith('rm')){s.mix.splice(i,1);return}
 if(k==='emptyMix'){s.mix=[];return}
 if(k.startsWith('sound')){silence();s.fx[j]=i;fx(soundKeys[i]);return}
 if(k==='remix'){jump(8);return}
 if(k==='perform'){perform();return 'stay'}
 if(k==='frames'){record('试播方式',s.played?'试播后看分镜':'看分镜');jump(10);return}
 if(k.startsWith('gear')){if(s.gear===i){s.gear++;fx('seal')}else feedback(['麦还开着，先关掉收音。','线还连着，话筒放不进去。','盒里还是空的，先收好麦。'][s.gear],'recheck');return}
 if(k.startsWith('asset')){s.asset[i]=1-s.asset[i];return}
 if(k.startsWith('prefer')){s.prefer=i;return}
 if(k!=='advance')return
 if(n===2&&s.quote!==1){feedback(s.quote===2?'这句是傍晚才写的，你中午就回了信。':'领到手册可以回答“领到了”。还有哪一句在邀请你？','recheck');return}
 if(n===3)record('圈出原话',s.words.map(i=>['明天','去听','一场','吗？'][i]).join('、'))
 if(n===3&&!same(s.words,[1,0,2])){feedback('再看三格的标题。要做的事情、时间和次数，各要一个词。','recheck');return}
 if(n===4)record('试听和后台的区别',s.rules.map(i=>i?'值班':'试听').join('、'))
 if(n===4&&!same(s.rules,[0,1,1])){feedback(['试听票可以代留，谁能替你报名值班？','只有后台牌写着需要本人确认。','哪一项有同你一起当班的搭档？'][s.rules.findIndex((v,i)=>v!==[0,1,1][i])],'recheck');return}
 if(n===5){record('只听一场的练习',s.demo.map(v=>['值班','听席','留白'][v]).join('、'))
 if(!same(s.demo,[1,2,2,2])){feedback(s.demo[0]!==1?'这轮还想在 9 月 4 日听戏，先给这天留张听席。':'林夏还看到后面有安排。只听今天一场，其他几天怎么写？','recheck');return}}
 if(n===7&&!same(s.mix,[0,1,2])){feedback(s.mix[0]!==0?'还没收到信，后面的动作就发生了。把要换的片段取回再放。':'纸鸟先飞了进来，可窗还没开。调换后两段再试。','recheck');return}
 if(n===8&&!same(s.fx,[0,1,2])){feedback('第 '+(1+s.fx.findIndex((x,i)=>x!==i))+' 幕的声音没跟上动作，另外的选择给你留着。','recheck');return}
 if(n===11&&!same(s.asset,[1,0,1])){feedback('阿岚退回了单子。“'+['我收到的麦是 07 号。','我刚放进二号柜。','收下设备的是我，林夏已经走了。'][s.asset.findIndex((x,i)=>x!==[1,0,1][i])]+'”','recheck');return}
 if(n===12)record('试做后还想做',roleNames[s.prefer])
 jump(n+1)
}
function perform(){
 silence()
 s.played=true;save()
 $('machine').classList.add('rolling')
 const durations=[4800,4600,4900]
 let t=0
 for(let i=0;i<3;i++){
  later(()=>{
   document.querySelectorAll('.onair').forEach(el=>el.classList.remove('onair'))
   $('cue'+i).classList.add('onair');$('counter').textContent='0'+(i+1)
   fx(soundKeys[s.fx[i]])
   voice('l'+(i+1),false)
  },t)
  t+=durations[i]
 }
 later(()=>{$('machine').classList.remove('rolling');$('counter').textContent='完';$('cue2').classList.remove('onair')
  const b=main.querySelector('[data-a=frames]');b.textContent='去器材间交接';b.classList.add('gold');fx('done')},t+400)
}
