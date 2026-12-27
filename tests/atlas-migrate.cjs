// Pass the extracted first 651-stage release as the argument. Only virtual local
// files are served. Both revisions see the same disposable origin and storage.
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:"chrome"});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:"reduce"});
 p.setDefaultTimeout(5000);
 let root=path.resolve(process.argv[2]);
 await p.route("http://127.0.0.1:8770/**",route=>{
   const file=new URL(route.request().url()).pathname.slice(1);
   return route.fulfill({path:path.join(root,file||"index.html")})
 });
 const wait=()=>p.waitForFunction(()=>!busy);
 const snapshot=()=>p.evaluate(()=>[run.serial,run.tips,stars.balance,run.seed,JSON.parse(localStorage.getItem(snap())).moves]);
 await p.goto("http://127.0.0.1:8770/");
 await p.locator(".card").nth(29).tap();await wait();
 await p.locator('[data-sx="1"]').tap();await p.locator('.clue').tap();await wait();
 const old=await snapshot();
 assert.equal(old[2],46);assert.deepEqual(old[4],[1]);
 root=path.resolve(__dirname,"..");await p.reload();
 await p.locator('.depart').tap();await p.locator('.gorge').waitFor();await wait();
 assert.deepEqual(await snapshot(),old);await p.locator('.clue').tap();await wait();
 assert.deepEqual(await snapshot(),old);await p.locator('[data-sx="1"]').tap();
 await p.locator('#actions button').first().tap();await p.locator('.prize').waitFor();
 assert.equal(await p.evaluate(()=>stars.balance),51);
 assert.equal(await p.evaluate(()=>currentStage(29)),1);
 console.log('Earlier release → new bridge, saved plank, paid hint, seed and balance retained. First completion moved to stage 2.');
 }finally{await b.close()}
})()
