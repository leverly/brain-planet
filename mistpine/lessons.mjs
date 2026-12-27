// One course at a time. Paths describe undirected edges rather than a unique answer.
const weave=(pts,route)=>({type:'weave',pts,edges:route.slice(1).map((b,i)=>[route[i],b])})
const circle=n=>Array.from({length:n},(_,i)=>[1.95*Math.sin(i*2*Math.PI/n),1.95*Math.cos(i*2*Math.PI/n)])
const echo=(n,seq)=>({type:'echo',pts:circle(n),seq})
const sum=(goal,values)=>({type:'sum',pts:circle(values.length),goal,values})
export const week=[
 ['引航小帆','织星术','让小船认出回营地的路。',
  weave([[-1.8,-.85],[0,1.5],[1.8,-.85]],[0,1,2]),
  weave([[0,-.68],[0,1.92],[-1.86,-.68],[1.87,-.68]],[0,1,2,0,3])],
 ['林间回声','回声术','雾挡住了灯。用铃声给小船带路吧！',echo(4,[0,1,3]),echo(4,[2,0,3,0])],
 ['萤火微光','调光术','把萤火合成一束刚好够亮的光。',sum(5,[2,4,3]),sum(8,[2,6,3,5])],
 ['夜行蝶翼','织星术','织出小夜蝶的两只翅膀。',
  weave([[0,0],[-1.8,1],[-1.8,-1],[1.8,1],[1.8,-1]],[0,1,2,0,3,4,0]),
  weave([[0,0],[-1.8,1.15],[-1.8,-1.12],[1.8,1.15],[1.8,-1.12],[0,-2]],[0,1,2,0,3,4,0,5])],
 ['山谷铃声','回声术','让山谷那头的营员听见铃声。',echo(5,[3,1,2,1]),echo(5,[1,4,3,0,4])],
 ['北岸极光','调光术','给北岸的木屋送去一束极光。',sum(11,[4,6,8,1,3]),sum(14,[7,2,4,6,3])],
 ['守灯人的星冠','织星术','点亮最后一盏灯，接小船回家。',
  weave([[0,0],[-1.8,0],[-.94,1.65],[.94,1.65],[1.8,0],[0,-1.85]],[0,1,2,0,3,4,0,5]),
  weave([[-1.42,-1],[0,.1],[-1.95,1],[1.42,-1],[1.95,1],[0,1.99],[0,-1.92]],[0,2,1,4,3,1,0,6,3,5,0])]
].map(([title,school,mission,...steps])=>({title,school,mission,steps}))
export const other=(e,i)=>e.includes(i)?e[0]+e[1]-i:-1
export const used=(a,b,p)=>p.some((n,i)=>i>0&&(p[i-1]===a&&n===b||p[i-1]===b&&n===a))
export function moves(l,p){
 if(!p.length)return [0]
 const i=p.at(-1)
 return l.edges.map(e=>other(e,i)).filter(n=>n>=0&&!used(i,n,p))
}
export function total(l,p){return p.reduce((v,i)=>v+l.values[i],0)}
export function solved(l,p){
 if(l.type==='weave')return p.length===l.edges.length+1
 if(l.type==='echo')return p.length===l.seq.length
 return total(l,p)===l.goal
}
function canFinish(l,p){
 if(solved(l,p))return true
 if(l.type==='weave')return moves(l,p).some(n=>canFinish(l,p.concat(n)))
 if(l.type==='sum')return total(l,p)<l.goal&&l.values.some((_,n)=>!p.includes(n)&&canFinish(l,p.concat(n)))
 return true
}
// Hints can recommend undoing a dead end and they never silently complete it.
export function help(l,p){
 if(l.type==='echo')return l.seq[p.length]
 if(l.type==='weave')return moves(l,p).find(n=>canFinish(l,p.concat(n)))??-1
 return l.values.findIndex((_,n)=>!p.includes(n)&&canFinish(l,p.concat(n)))
}
export function valid(l,p){
 if(!Array.isArray(p)||p.some(i=>!Number.isInteger(i)||!l.pts[i]))return false
 if(l.type==='weave')return p.every((n,i)=>moves(l,p.slice(0,i)).includes(n))
 if(l.type==='echo')return p.every((n,i)=>n===l.seq[i])
 return new Set(p).size===p.length
}
export function lesson(index,step){
 const day=week[index%week.length], base=day.steps[step]
 if(index<week.length)return base
 // Variants for graduates are stable through reloads.
 const turn=Math.floor(index/week.length)
 if(base.type==='echo')return {...base,seq:base.seq.map((n,i)=>(n+turn*(i+1))%base.pts.length)}
 if(base.type==='sum'){const a=turn%base.values.length;return {...base,values:base.values.slice(a).concat(base.values.slice(0,a))}}
 const t=turn*Math.PI/3
 return {...base,pts:base.pts.map(([x,y])=>[x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)])}
}
