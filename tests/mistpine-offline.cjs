const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
const url=pathToFileURL('产品设计/雾松魔法学院-湖灯夏令营.html').href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 for(const flat of [false,true]){
 const errors=[]
 const p=await b.newPage({viewport:{width:375,height:667},hasTouch:true,isMobile:true,reducedMotion:'reduce',offline:true})
 p.setDefaultTimeout(6500)
 if(flat)await p.addInitScript(()=>{const ctx=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(name,...args){return name.startsWith('webgl')?null:ctx.call(this,name,...args)}})
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())})
 const snap=async name=>{await p.waitForTimeout(480);if(process.env.MIST_SHOTS)await p.screenshot({path:process.env.MIST_SHOTS+'/touch-'+Number(flat)+'-'+name+'.jpg'})}
 const tap=async a=>{
   const button=p.locator(typeof a==='number'?'[data-star="'+a+'"]':'[data-do="'+a+'"]').filter({visible:true}).last()
   await p.waitForTimeout(90);await button.tap()
 }
 await p.goto(url)
 await p.waitForSelector('#loading.hide',{state:'attached'})
 await snap('home')
 assert.equal(!!await p.locator('.fallback').count(),flat)
 assert.match(await p.locator('#scene').evaluate(e=>getComputedStyle(e).backgroundImage),/blob:/)
 await tap('class');await tap('gem2');await tap('enroll')
 await snap('weave')
 await tap('guide');assert.match(await p.innerText('#pop'),/细线/);await tap('close')
 for(const n of [0,1,2])await tap(n)
 await tap('next');await snap('sail')
 await tap(0)
 await p.reload();await p.waitForSelector('[data-star]');await p.waitForTimeout(500)
 for(const n of [2,1,0,3])await tap(n)
 await tap('cast');await snap('lit')
 await tap('lake');await tap('tour');await snap('tour');await tap('lamp0');await snap('memory')
 await tap('journal');await tap('download')
 await tap('reset');await tap('journal');assert.match(await p.innerText('#pop'),/1 \/ 7/)
 await tap('close');await tap('class');await snap('echo')
 await tap('sound');await tap('echo');await p.waitForSelector('[data-star]:not([disabled])')
 await tap(0);await tap(1);await tap(3);await p.waitForSelector('[data-do="next"]')
 assert.deepEqual(errors,[]);console.log(flat?'Offline flat OK':'Offline WebGL OK')
 await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
