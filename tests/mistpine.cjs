const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {MIST_SHOTS:out}=process.env
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1366,height:820}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e);console.log(e.stack)})
 p.on('console',c=>{if(c.type()==='warning'||c.type()==='error')console.log(c.text().slice(0,280))})
 p.setDefaultTimeout(8500)
 await p.goto(process.env.MIST_URL||'http://127.0.0.1:8765/mistpine/')
 const click=async k=>p.locator((typeof k==='number'?'[data-star="'+k+'"]':'[data-do="'+k+'"]')).filter({visible:true}).last().click()
 const shot=async n=>{await p.waitForTimeout(750);if(out)await p.screenshot({path:out+'/'+n+'.jpg',quality:87})}
 await p.waitForSelector('#loading.hide',{state:'attached'})
 await shot('home');assert.equal(await p.locator('.fallback').count(),0)
 await click('class');await shot('join');await click('gem1');await click('enroll')
 await p.waitForSelector('[data-star]');await shot('weave')
 for(const n of [0,1,2])await click(n)
 await click('next');await shot('sail')
 await click(0);await click(3);await shot('stuck');await click('undo')
 for(const n of [1,2,0,3])await click(n)
 await click('cast');await p.waitForSelector('.message');await shot('glow')
 await click('lake');await p.waitForSelector('.dockAction');await click('tour');await shot('tour')
 await click('lamp0');await click('close');await click('class');await p.waitForSelector('[data-do=echo]');await shot('echo')
 await p.setViewportSize({width:375,height:667});await shot('phone-echo');await click('lake')
 await p.waitForSelector('.dockAction');await shot('phone-home')
 await click('journal');await shot('phone-book')
 assert.equal(errors.length,0)
 console.log('Smoke passed')
 await click('close')
 const {lesson,help,solved}=await import('../mistpine/lessons.mjs')
 await p.emulateMedia({reducedMotion:'reduce'})
 const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistpine.summer.v1')))
 const hit=async id=>{
  await p.waitForTimeout(110)
  const el=p.locator('[data-star="'+id+'"]')
  const r=await el.boundingBox()
  assert(r&&r.x>0&&r.y>0,'missing star '+id)
  await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
 }
 for(let d=1;d<=7;d++){
  await click('class')
  await p.waitForSelector('[data-star]')
  for(let stage=0;stage<2;stage++){
   const l=lesson(d,stage),path=[]
   await p.waitForTimeout(220)
   if(l.type==='echo'){
    await click('echo')
    await p.waitForSelector('[data-star]:not([disabled])')
    if(d===1&&stage===0){await hit(2);await click('hint')}
   }
   if(l.type==='sum'&&stage===0){
    await hit(1);await click('undo');await shot('sum')
   }
   while(!solved(l,path)){
    const n=help(l,path)
    assert(n>=0);await hit(n);path.push(n)
    if(d===3&&stage===1&&path.length===2){await p.reload();await p.waitForSelector('[data-star]')}
    assert.deepEqual((await save()).path,path)
   }
   if(d===6&&stage===1)await shot('crown')
   if(stage===0)await click('next')
  }
  if(d===1){
   await shot('grove-write')
   for(const n of [1,1,3])await hit(n)
   await shot('grove-send')
  }
  await click('cast');await p.waitForSelector('.message')
  if(d===1){
   assert.deepEqual((await save()).records[1].signal,[1,1,3])
   await shot('grove-arrival')
  }
  assert.equal((await save()).records.length,Math.min(7,d+1))
  if(d===6){
   await shot('all-seven')
   await click('journal');await shot('graduate')
   const wait=p.waitForEvent('download');await click('download');const card=await wait
   if(out)await card.saveAs(out+'/card.png')
   await click('close')
  }
  await click('lake');await p.waitForSelector('.dockAction')
  if(d===2)await p.setViewportSize({width:1024,height:768})
  console.log('Day '+(d+1)+' OK')
 }
 assert.equal((await save()).practices,1)
 assert.equal((await save()).records[0].hints,0)
 assert((await save()).records[1].hints>0)
 assert.deepEqual(errors,[])
 console.log('All seven courses, save/reload and free play passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
