const fs = require("fs"),
  vm = require("vm"),
  assert = require("assert/strict");
const src = (file) => fs.readFileSync(__dirname + "/../" + file, "utf8");
const code = [
  src("art.js"),
  src("games.js").split("const rules")[0],
  src("cards.js"),
  src("puzzles.js"),
  src("shapes.js"),
  "const names=range(10)",
  src("campaign.js"),
];
if (!process.argv.includes("--write")) code.push(src("seeds.js"));
vm.runInNewContext(
  [
    ...code,
    `
const results=range(10).map(i=>{
 const unique=new Set()
 return routes[i].slice(0,60).map(p=>{
 for(let r=0;r<500;r++){
 const seed=write?((i+1)*4129117+(p.l+1)*35171+r*783107)>>>0:seeds[i][p.l]
 puzzleSeed=seed
 let result
 switch(i){
 case 0:result=shuffle(range(p.n*p.n)).map(x=>p.order[x]);break
 case 1:assert(solve24(p.hand));result=p.hand;break
 case 2:result=stageChess(p);assert.equal(result.filter((_,j)=>meetsGoal(result,p.n,j,p.tier)).length,1);break
 case 3:{const {a,blank,peer,sol}=sudoku(p.tier,p);result=a.slice()
 assert.equal(blank.length,p.count)
 for(let j of blank){
 const used=new Set(a.filter((x,k)=>x&&peer(j,k)));assert.equal(used.size,p.n-1);assert(!used.has(sol[j]));a[j]=sol[j]
 }break}
 case 4:result=courseMath(p).map(q=>{assert.equal(eval(q.q.replace('×','*').replace('÷','/').replace('−','-')),q.v);assert.equal(new Set(q.choices).size,4);return q.q});break
 case 5:{const {a,path,n}=slideBoard(p.tier,p);result=a.slice()
 assert.equal(a.reduce((s,x,i)=>s+(x?distance(i,x-1,n):0),0),p.count);assert.equal(path.length,p.count);break}
 case 6:result=pairLayout(p);break
 case 7:result=[p.n,...starLocations(p).sort((a,b)=>a-b)];break
 case 8:result=oddSet(p);break
 case 9:result=tangramLayout(p).shape;break
 }
 const key=JSON.stringify(result)
 if(!unique.has(key)){unique.add(key);return seed}
 if(!write)throw Error('duplicate '+i+'-'+p.l)
 }
 throw Error('bad seed '+i+'-'+p.l)
 })
})
if(write)fs.writeFileSync('seeds.js','// Reproducible boards selected by tests/courses.cjs --write\\nconst seeds='+JSON.stringify(results)+';\\n')
console.log(results.map(a=>a.length),'distinct playable challenges')
`,
  ].join("\n"),
  { write: process.argv.includes("--write"), fs, assert, console },
);
