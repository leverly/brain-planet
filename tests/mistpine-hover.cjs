const assert = require('node:assert/strict')
const {chromium} = require('playwright')
const {pathToFileURL} = require('node:url')

const local = process.env.MIST_URL || 'http://127.0.0.1:8765/mistpine/'
const packed = pathToFileURL('产品设计/雾松魔法学院-湖灯夏令营.html').href
const second = pathToFileURL('output/雾松魔法学院-林间回声独立预览.html').href

async function check(browser, url, day, flat) {
  // Freeze idle camera motion but keep real pointer input and hover styles.
  const p = await browser.newPage({viewport: {width: 1280, height: 800}, reducedMotion: 'reduce'})
  await p.addInitScript(({day,flat})=>{
    if(flat){
      const original=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(kind,...opts){
        return kind.startsWith('webgl')?null:original.call(this,kind,...opts)
      }
    }
    const records=Array.from({length:day-1},()=>({paths:[[],[]]}))
    localStorage.setItem('mistpine.summer.v1', JSON.stringify({version:1,gem:1,records,place:'tower',step:0,path:[],sound:false}))
  }, {day,flat})
  await p.goto(url)
  if(url===second)await p.locator('.dockAction [data-do=class]').click()
  await p.waitForSelector('.spellHit')
  await p.waitForTimeout(450)
  assert.equal(await p.locator('.fallback').count(),Number(flat))
  const focus = p.locator('.spellHit').last()
  const bounds = () => focus.evaluate(b=>{
    const el=b.querySelector('span')||b
    const {x,y,width,height}=el.getBoundingClientRect()
    return [x+width/2,y+height/2,width,height]
  })
  await p.mouse.move(1,1)
  const before=await bounds()
  await p.mouse.move(before[0],before[1])
  await p.waitForTimeout(250)
  assert(await focus.evaluate(b=>b.matches(':hover')), 'pointer missed the button')
  const hover=await bounds()
  // Day 1 starts a new path on pointerdown and replaces the board immediately.
  // Keep the button mounted while measuring the native :active style.
  if(day===1)await focus.evaluate(b=>b.addEventListener('pointerdown',e=>e.stopPropagation(),{once:true}))
  await p.mouse.down()
  assert(await focus.evaluate(b=>b.matches(':active')), 'button did not enter pressed state')
  const down=await bounds()
  await p.mouse.move(1,1)
  await p.mouse.up()
  const changes=[hover,down].map(box=>Math.max(...box.map((value,i)=>Math.abs(value-before[i]))))
  console.log(url===local?'local':'offline','day',day,flat?'2D':'3D','hover/press max px',changes)
  await p.close()
  assert(changes.every(v=>v<0.1),'button moved under pointer')
}
;(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  try{
    await check(browser,local,3,false)
    await check(browser,local,1,false)
    await check(browser,second,2,false)
    await check(browser,packed,3,true)
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
