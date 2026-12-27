const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const url=process.env.MIST_URL||'http://127.0.0.1:8765/mistpine/'
const preview=process.env.MIST_DAY_TWO||pathToFileURL('output/雾松魔法学院-林间回声独立预览.html').href
const camp='mistpine.summer.v1',review='mistpine.day2.preview.v1'
const previous={version:1,sound:true,gem:2,records:[{note:'我的小帆',date:'2026-10-04',paths:[[0,1,2],[0,2,1,0,3]],hints:0,backs:0}],place:'tower',step:0,heard:true,path:[0]}
async function run(b,example){
 const p=await b.newPage({hasTouch:true,viewport:example?{width:1366,height:820}:{width:360,height:640},reducedMotion:example?'no-preference':'reduce'})
 const key=example?review:camp
 const errors=[]
 p.setDefaultTimeout(9500)
 p.on('pageerror',e=>errors.push(e.message))
 const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 const press=k=>p.locator(typeof k==='number'?'[data-star="'+k+'"]':'[data-do="'+k+'"]').filter({visible:true}).last().tap()
 const shot=async n=>{await p.waitForTimeout(810);if(process.env.MIST_SHOTS)await p.screenshot({path:process.env.MIST_SHOTS+'/'+n+'.jpg',quality:92})}
 const ready=()=>p.waitForSelector('[data-star]:not([disabled])')
 await p.addInitScript(([k,s,flat])=>{
  if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(s))
  if(flat){
   const f=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(id,...args){return id.startsWith('webgl')?null:f.call(this,id,...args)}
  }
 },[camp,previous,!example])
 await p.goto(example?preview:url)
 await p.waitForSelector('#loading.hide',{state:'attached'})
 if(example){
  await press('class');await ready()
  await shot('grove-intro')
  await press('echo');await ready()
  await press(0)
 }else{
  assert.deepEqual((await read()).path,[0])
  await press('sound')
 }
 await press(2);assert.deepEqual((await read()).path,[0])
 await press('hint');assert.equal(await p.locator('.bell.hint').getAttribute('data-star'),'1')
 await press(1);await press(3);await press('next')
 await press('pair');await ready()
 await press(2);await press(0)
 await p.reload();await ready()
 assert.deepEqual((await read()).path,[2,0])
 assert.equal((await read()).paired,true)
 if(example)await shot('grove-pair')
 await press(3);await press(0)
 await press(2);await press(0);await press('trim');await press(2)
 await p.reload();await ready()
 assert.deepEqual((await read()).signal,[2,2])
 await press(1);await press('audition')
 await p.waitForSelector('.score .playing')
 await p.waitForSelector('.score .playing',{state:'detached'})
 await p.waitForTimeout(2200)
 if(!example)await shot('grove-phone')
 await press('cast')
 await p.waitForSelector('.harbor')
 await p.waitForSelector('.score .playing')
 if(example)await shot('grove-reply')
 const s=await read()
 assert.equal(s.records.length,2);assert.deepEqual(s.records[1].signal,[2,2,1])
 assert.equal(s.records[1].usedPairs,true)
 assert.equal(s.records[1].hints,1)
 assert.deepEqual(s.records[1].paths,[[0,1,3],[2,0,3,0]])
 if(example)assert.deepEqual(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),camp),previous)
 await press('lake');await press('journal');await press('lamp1')
 await press('recall');await p.waitForSelector('#pop .playing')
 assert.deepEqual(await p.locator('#pop [data-beat]').allTextContents(),['✿','✿','☾'])
 if(example)await shot('grove-book')
 await press('close');await press('class');await ready()
 assert.match(await p.innerText('#panel'),/萤火微光/)
 assert.deepEqual(errors,[])
 console.log(example?'Standalone preview and separate progress OK':'Existing day two save, no WebGL, sound off OK')
 await p.close()
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try {await run(b,true);await run(b,false)}finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,510),e.stack?.split('\n').filter(x=>x.includes('.cjs:')).slice(-2));process.exitCode=1})
