const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
const url=pathToFileURL(path.resolve('产品设计/雾松魔法学院-初一第一课-那句算我一个.html')).href
const dir=process.env.SHOTS
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await browser.newPage({viewport:{width:1366,height:820},offline:true,acceptDownloads:true})
 p.setDefaultTimeout(5500)
 const errors=[]
 p.on('pageerror',err=>{console.log(err.message);errors.push(err.message)})
 p.on('request',req=>{if(req.url().startsWith('http'))errors.push(req.url().slice(0,92))})
 const step=async keys=>p.evaluate(keys=>{
  for(const k of keys.split(' ')){
   const b=document.querySelector((pop.open?'#pop ':'#root ')+'[data-a="'+k+'"]')
   if(!b||b.disabled)throw Error(k+' blocked, '+s.at+' '+feed+' '+document.body.innerText.slice(-90))
   b.click()
  }
  return s.at
 },keys)
 const shot=async name=>{if(!dir)return;await p.waitForTimeout(400);await p.screenshot({path:path.join(dir,name+'.jpg'),quality:81,fullPage:true})}
 await p.goto(url)
 async function reach(keys,n){
   const got=await step(keys)
   assert.equal(got,n,keys+' → '+await p.evaluate(()=>feed))
 }
 const state=()=>p.evaluate(()=>s)
 const click=k=>p.locator('#root [data-a="'+k+'"]').click()
 const widthCheck=async()=>{
  const found=await p.evaluate(()=>{
   const err=[]
   if(document.documentElement.scrollWidth>innerWidth)err.push('document')
   for(let e of document.querySelectorAll('main button,header button,main .board,main .panel,main h1,main article')){
    const r=e.getBoundingClientRect()
    if(r.left<-.5||r.right>innerWidth+.5||e.scrollWidth>e.clientWidth+2)err.push([e.dataset.a||e.className,r.left,r.right,e.scrollWidth,e.clientWidth])
   }
   return err
  })
  assert.deepEqual(found,[],JSON.stringify([p.viewportSize(),(await state()).at,found]))
 }
 await shot('cover')
 await p.locator('[data-a="start"]').focus()
 await p.keyboard.press('Enter')
 await p.keyboard.press('Escape')
 assert.ok(await p.locator('dialog').isVisible())
 await p.keyboard.press('Escape')
 await reach('pause home',0)
 await click('start')
 await p.waitForFunction(()=>playing&&playing.currentTime>.03)
 assert.equal(await p.evaluate(()=>Object.keys(window.audioBank).length),16)
 const clips=await p.evaluate(async()=>Promise.all(Object.values(window.audioBank).map(src=>new Promise(resolve=>{
   const a=new Audio(src);a.onloadedmetadata=()=>resolve(a.duration);a.onerror=()=>resolve(0)
 }))))
 assert.ok(clips.every(n=>n>3&&n<9))
 console.log('16 audio files loaded, total seconds',clips.reduce((a,b)=>a+b,0).toFixed(2))
 await click('roster');await click('open0');await click('guess3')
 await reach('advance quote2 advance hint more',2)
 await shot('evidence')
 await reach('quote1 advance original resume word2 word0 word1 advance clearWords word1 word0 word2 advance',4)
 await reach('rule01 rule11 rule21 advance',4)
 await reach('rule00 advance demo0 advance',5)
 await reach('demo1 demo1 demo2 pause motion resume',5)
 await p.reload()
 await reach('start',5)
 assert.deepEqual((await state()).demo,[1,2,1,0])
 assert.equal(await p.evaluate(()=>document.body.dataset.motion),'off')
 await reach('demo2 demo3 demo3 advance job1 advance reel2 reel1 reel0 advance',7)
 await reach('emptyMix reel0 reel1 reel2 advance sound00 sound10 sound22 advance',8)
 await reach('sound11 advance perform pause resume',9)
 await click('perform')
 await shot('broadcast')
 await p.waitForFunction(()=>document.getElementById('counter').textContent==='完',null,{timeout:23000})
 await reach('frames gear1 gear0 gear1 gear2 gear3 advance asset0 advance',11)
 await reach('asset2 advance prefer1 advance goal2 advance select0 end2 advance draft1 advance',15)
 await reach('draft0 intent0 advance',15)
 await reach('intent1 advance advance',16)
 await reach('backdraft select1 select2 select3 end2 advance draft0 intent1 advance advance adjust2 advance',17)
 await reach('adjust0 advance retryChange adjust1 advance advance',19)
 await shot('terrace')
 await reach('unfold0 unfold1 advance',20)
 const scratch='我想试折，不确认布展。<b>请问</b>'
 await p.locator('#note').fill(scratch)
 await reach('hint pause resume sealNote',20)
 assert.equal(await p.locator('#rough').textContent(),scratch)
 assert.equal(await p.locator('#rough b').count(),0)
 assert.ok(!JSON.stringify(await state()).includes('我想试折'))
 await reach('flip paper01 paper11 advance conflict0 advance',22)
 await shot('conflict')
 await reach('conflict2 advance peer1 advance',23)
 await reach('limit0 advance limit2 advance odd1 advance',24)
 await reach('odd2 advance light0 advance',25)
 await reach('light1 light2 light3 light4 advance review1 method1 advance method2 advance',26)
 await reach('method0 advance pledge1 advance poster1',28)
 let result=await state()
 assert.deepEqual(result.final,[0,1,3]);assert.deepEqual(result.paper,[1,1])
 assert.equal(result.marks['原话核对'].v,'月底后台')
 assert.equal(result.marks['原话核对'].help,0)
 assert.equal(result.marks['第二封邀请首次回信'].help,1)
 assert.equal(result.marks['同桌第一次读到'].v,'可以呀！')
 await reach('star3',28)
 assert.match(await p.locator('.stars').innerText(),/布展/)
 await shot('finished')
 const [d]=await Promise.all([p.waitForEvent('download'),click('download')])
 assert.match(d.suggestedFilename(),/试约卡\.png$/)
 if(dir)await d.saveAs(path.join(dir,'card.png'))
 await p.reload()
 await reach('start log resume',28)
 await reach('redo yesRedo goal3 advance end3 advance draft0 intent2 tail2 advance',15)
 await reach('tail0 advance advance adjust0 advance advance unfold1 unfold0 advance sealNote paper02 paper12 advance',21)
 await reach('askPaper0 answer2 askPaper2 answer2 conflict0 advance peer0 advance peer1 advance',24)
 await reach('odd2 advance advance review3 method2 advance pledge0 advance',28)
 result=await state()
 assert.equal(result.marks['初选参与范围'].v,'值班四次')
 assert.deepEqual(result.lit,[]);assert.deepEqual(result.paper,[3,3])
 assert.ok(result.finished)
 await reach('pause reset yesReset mute',0)
 await p.emulateMedia({reducedMotion:'reduce'})
 console.log('audio, corrections, notes, pause, reload, first attempts, schedule collision, export, rewrite and pending dates OK')
 const cases=[
  [320,568,3,0,'paper00 paper10','conflict0',[]],
  [375,667,0,0,'paper00 paper11','conflict0',[0,3]],
  [390,844,1,0,'paper01 paper10','conflict0',[0,2]],
  [430,932,0,1,'paper02 paper12','askPaper1 answer1 askPaper2 answer2 conflict0',[0,2]],
  [768,1024,2,1,'paper01 paper11','conflict1',[0,1,2,3,4]],
  [1366,820,2,0,'paper00 paper11','conflict2',[0,3,4]],
  [1024,768,3,1,'paper01 paper10','conflict1 advance paper00 advance conflict0',[0]]
 ]
 for(const [width,height,g,a,paper,fix,lit] of cases){
  await p.setViewportSize({width,height})
  await widthCheck()
  if(width===390)await shot('mobile')
  await click('start')
  assert.equal(await p.evaluate(()=>prefs.mute&&!playing),true)
  const pathKeys=['hint','open2','guess1 advance','quote1 advance','word1 word0 word2 advance','rule00 rule11 rule21 advance','demo0 demo1 demo1 demo2 demo2 demo3 demo3 advance','job2 advance','reel0 reel1 reel2 advance','sound00 sound11 sound22 advance','frames','gear0 gear1 gear2 gear3 advance','asset0 asset2 advance','prefer3 advance','goal'+g+' advance', ['select0','select0 select1','select0 select1 select2 select3',''][g]+(g===3?'':' ')+'end'+g+' advance draft0','intent'+[0,1,1,2][g]+(g===3?' tail0':'')+' advance','advance','adjust'+a+' advance','advance','unfold0 unfold1 advance','sealNote flip',paper+' advance',fix,'advance','peer1 advance','limit2 advance','odd2 advance',lit.map(i=>'light'+i+' ').join('')+'advance','review0 method0 advance','pledge2 advance']
  for(let k of pathKeys){
   await step(k);await widthCheck()
   if(width===320&&['hint','quote1 advance','sealNote flip','rule00 rule11 rule21 advance','advance','pledge2 advance'].includes(k))await shot('small'+(await state()).at)
  }
  assert.equal((await state()).finished,true)
  assert.deepEqual((await state()).lit,lit)
  console.log(width,height,'route OK',g,a,lit)
  await click('home');await reach('pause reset yesReset',0)
 }
 const plan=path.resolve('产品设计/雾松魔法学院-初一年度课程.html')
 if(require('node:fs').existsSync(plan)){
  await p.goto(pathToFileURL(plan).href+'#prototype')
  await p.locator('#prototype a[href*="初一第一课"]').click()
  await p.waitForSelector('[data-a="start"]')
  assert.equal(p.url(),url)
  console.log('annual plan link checked')
 }
 assert.deepEqual(errors,[])
 console.log('offline requests and page errors checked')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
