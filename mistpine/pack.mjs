// Build a portable single HTML file using only Node. Sources stay in mistpine/.
import {mkdirSync,readFileSync as read,writeFileSync as write} from 'node:fs'
const root=new URL('./',import.meta.url)
const source=n=>read(new URL(n,root),'utf8')
const b64=n=>read(new URL(n,root)).toString('base64')
const files=['vendor/three.core.js','vendor/three.module.js','lessons.mjs','world.mjs','camp.mjs']
const media={lines:JSON.parse(source('voice/lines.json'))}
const places=['lake','tower','grove']
for(const name of [...places,'hazel'])media[name]='data:image/png;base64,'+b64('art/'+name+'.png')
for(const name of Object.keys(media.lines))media[name]='data:audio/mpeg;base64,'+b64('voice/'+name+'.mp3')
let html=source('index.html').replace(/<link rel="preload"[^>]*>/,'')
const css=places.reduce((s,k)=>s.replaceAll('url(art/'+k+'.png)','var(--'+k+')'),source('camp.css'))
html=html.replace('<link rel="stylesheet" href="./camp.css">',()=>'<style>'+css+'</style>')
const modules=files.map(source)
// A separate review copy, with its own example at the dock. The camp has no chapter picker.
const preview=process.argv.includes('--day-two-preview')
if(preview){
 const example={gem:1,records:[{note:'前情 · 一面星帆点亮了第一盏灯。',date:'入营示例',hints:0,backs:0,paths:[[0,1,2],[0,1,2,0,3]]}]}
 modules[4]=modules[4].replace('mistpine.summer.v1','mistpine.day2.preview.v1')
  .replace('let state=fresh()', 'const example='+JSON.stringify(example)+';let state={...fresh(),...example}')
  .replace("state=fresh();travel('lake',false)","state={...fresh(),...example};state.records=state.records.slice(0,1);travel('lake',false)")
  .replace('MISTPINE ACADEMY','DAY 2 · 独立预览')
 html=html.replace('雾松魔法学院 · 湖灯夏令营','第二天 · 林间回声 · 独立预览')
}
modules[4]=modules[4].replace("a.src='art/lake.png'","a.src=globalThis.campFiles.lake")
 .replace(/src="art\/hazel.png"/g,'src="__mentor__"')
const payload=JSON.stringify(modules).replaceAll('<','\\u003c')
const boot=`<script type="module">
globalThis.campFiles=${JSON.stringify(media)}
for(const k of ${JSON.stringify(places)}){
 campFiles[k]=URL.createObjectURL(await (await fetch(campFiles[k])).blob())
 document.documentElement.style.setProperty('--'+k,'url('+campFiles[k]+')')
}
const body=${payload}
const make=s=>URL.createObjectURL(new Blob([s],{type:'text/javascript'}))
const core=make(body[0])
const three=make(body[1].replaceAll('./three.core.js',core))
const lessons=make(body[2])
const world=make(body[3].replaceAll('./lessons.mjs',lessons).replaceAll('./vendor/three.module.js',three))
const mentor=URL.createObjectURL(await (await fetch(campFiles.hazel)).blob())
await import(make(body[4].replaceAll('./lessons.mjs',lessons).replaceAll('./world.mjs',world).replaceAll('__mentor__',mentor)))
</script>`
html=html.replace('<script type="module" src="./camp.mjs"></script>',()=>boot+'\n<!--\n'+source('vendor/three.LICENSE.txt')+'-->')
if(preview)mkdirSync(new URL('../output/',root),{recursive:true})
write(new URL(preview?'../output/雾松魔法学院-林间回声独立预览.html':'../产品设计/雾松魔法学院-湖灯夏令营.html',root),html)
