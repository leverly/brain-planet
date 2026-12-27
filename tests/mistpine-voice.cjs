const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const {pathToFileURL} = require('node:url')
const script = require('../mistpine/voice/lines.json')

async function test(browser,offline){
 const page = await browser.newPage({offline,reducedMotion:'reduce'})
 page.setDefaultTimeout(9000)
 const errors = []
 page.on('pageerror',e=>errors.push(e.message))
 page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')errors.push(r.failure()?.errorText)})
 await page.goto(offline ? pathToFileURL('产品设计/雾松魔法学院-湖灯夏令营.html').href :
  process.env.MIST_URL || 'http://127.0.0.1:8765/mistpine/')
 await page.waitForSelector('#loading.hide',{state:'attached'})
 const keys = Object.keys(script)
 const lengths = await page.evaluate(async ({keys,script,offline})=>{
  const audio = new AudioContext()
  try {
   const lines=offline?window.campFiles.lines:await (await fetch('voice/lines.json?v=hazel2')).json()
   const results=[]
   for(const k of keys){
    if(lines[k]!==script[k])throw new Error(k+' transcript mismatch')
    const url=offline?window.campFiles[k]:'voice/'+k+'.mp3?v=hazel2'
    const clip=await audio.decodeAudioData(await (await fetch(url)).arrayBuffer())
    const samples=clip.getChannelData(0)
    if(!samples.some(v=>Math.abs(v)>.08))throw new Error(k+' silent recording')
    results.push(clip.duration)
   }
   return results
  } finally {await audio.close()}
 },{keys,script,offline})
 assert.ok(lengths.every(s=>s>1&&s<8))
 const press=k=>page.locator(typeof k==='number'?'[data-star="'+k+'"]':'[data-do="'+k+'"]').filter({visible:true}).last().click()
 const playing=async key=>{
  await page.waitForFunction(key=>{
   const audio=document.getElementById('voice')
   return (window.campFiles?audio.src===window.campFiles[key]:audio.src.includes('/'+key+'.mp3?'))&&
    !audio.paused&&audio.currentTime>0&&audio.readyState>=2
  },key)
 }
 const paused=()=>page.locator('#voice').evaluate(el=>el.paused)
 await press('class');await playing('join')
 await press('gem2');await playing('join')
 await press('enroll');await playing('welcome')
 await press(0);await playing('welcome');await playing('weave')
 await press(1);await playing('weave')
 await press('guide');await playing('weave')
 assert.ok((await page.innerText('#pop')).includes(script.weave))
 await press('listen');await playing('weave')
 await press('close');assert.ok(await paused())
 await press(2);await playing('next')
 await press('next');await playing('weave2')
 await press(0);await press(3);await playing('stuck')
 await press('hint');await playing('backTip')
 await press('undo');await press('hint');await playing('starTip')
 await press('sound');assert.ok(await paused())
 await press('hint');assert.ok(await paused())
 await press('sound');await playing('weave2')
 for(const i of [1,2,0,3])await press(i)
 await playing('cast');await press('cast');await playing('lit')
 await press('lake');assert.ok(await paused())
 await press('class');await playing('mist')
 await press('echo');assert.ok(await paused())
 assert.deepEqual(errors,[])
 console.log(offline?'offline':'local',keys.length,'voice clips decoded, cue transitions passed')
 await page.close()
}

;(async()=>{
 assert.deepEqual(fs.readdirSync('mistpine/voice').filter(s=>s.endsWith('.mp3')).sort(),Object.keys(script).map(k=>k+'.mp3').sort())
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try {
  await test(browser,false)
  await test(browser,true)
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,560));process.exitCode=1})
