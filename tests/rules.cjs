const fs = require("node:fs"),
  assert = require("node:assert/strict"),
  vm = require("node:vm");
const source = (p) => fs.readFileSync(__dirname + "/../" + p, "utf8");
const ctx = { assert, console };
vm.runInNewContext(
  [
    source("cards.js"),
    source("puzzles.js"),
    source("games.js").split("const rules =")[0],
    `
for (let [tier,bank] of packs24.entries()){
 for(const p of bank){
  const route=solve24(p)
  assert.equal(route.length,3)
  if(tier===0)assert.equal(p.reduce((x,y)=>x+y),24)
  if(tier===1)assert(solve24(p,'chain'))
  if(tier===2){assert(!solve24(p,'chain'));assert(solve24(p,'int'))}
  if(tier===3)assert(!solve24(p,'int'))
 }
}
console.log('24 point hands',packs24.map(a=>a.length))
for(let l=0;l<4;l++){
 const places=new Set()
 for(let seed=0;seed<256;seed++){
  puzzleSeed=seed*17239
  const chess=chessPuzzle(l),answers=range(81).filter(i=>meetsGoal(chess,9,i,l))
  assert.equal(answers.length,1)
  places.add(answers[0])
  const {a,sol,blank,n,peer}=sudoku(l)
  assert.equal(blank.length,[4,8,12,19][l])
  for(const i of blank){
   const used=new Set(a.filter((x,k)=>x&&peer(i,k)))
   assert.equal(used.size,n-1)
   assert(!used.has(sol[i]))
   a[i]=sol[i]
  }
  assert.deepEqual(a,sol)
  const board=slideBoard(l),tiles=board.a,w=board.n
  assert.equal(tiles.reduce((s,x,i)=>s+(x?distance(i,x-1,w):0),0),[3,8,14,18][l])
  while(board.path.length){
   const j=nextSlide(tiles,w,board.path),b=tiles.indexOf(0)
   assert.equal(j,board.path.pop())
   assert(adjacent(b,w).includes(j))
   tiles[b]=tiles[j];tiles[j]=0
  }
  assert.deepEqual(tiles,targetBoard(w))
  // Perturb the board, then follow only the offered hints. Every choice
  // must be legal and shorten the stored route, even if the search times out.
  const {a:loose,path:route,n:side}=slideBoard(l)
  let space=loose.indexOf(0)
  function move(j){
    if(j===route.at(-1))route.pop();else route.push(space)
    loose[space]=loose[j];loose[j]=0;space=j
  }
  for(let turn=0;turn<20;turn++){
   const options=adjacent(space,side)
   move(options[rand(options.length)])
  }
  while(loose.join()!==targetBoard(side).join()){
   const old=route.length,j=nextSlide(loose,side,route)
   assert(adjacent(space,side).includes(j));move(j);assert(route.length<old)
  }
  const tasks=arithmetic(l)
  assert.equal(new Set(tasks.map(t=>t.q)).size,5)
  for(const t of tasks){
   assert.equal(new Set(t.choices).size,4)
   assert(t.choices.includes(t.v))
   assert.equal(t.v,eval(t.q.replace('×','*').replace('÷','/').replace('−','-')))
  }
 }
 assert(places.size>4)
 console.log('tier',l+1,'256 seeds passed, distinct winning points',places.size)
}
`,
  ].join("\n"),
  ctx,
);
