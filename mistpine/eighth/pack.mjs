// node mistpine/eighth/pack.mjs   Standalone HTML, no servers, storage or network dependencies.
import {readFileSync as read,writeFileSync as write,readdirSync,mkdirSync} from 'node:fs'
const here=new URL('./',import.meta.url), file=n=>new URL(n,here), txt=n=>read(file(n),'utf8')
const media=(n,type='image/png')=>'data:'+type+';base64,'+read(file(n)).toString('base64')
const audio=Object.fromEntries(readdirSync(file('voice/')).filter(f=>f.endsWith('.mp3')).map(f=>[f.slice(0,-4),media('voice/'+f,'audio/mpeg')]))
const boot='<script>window.audioBank='+JSON.stringify(audio)+'</script>'
const bundle=['engine.js','workshop.js','letters.js','app.js'].map(txt).join('\n;\n').replaceAll('../art/hazel.png',media('../art/hazel.png'))
const css=txt('scene.css').replace(/url\("([^"]+\.png)"\)/g,(_,n)=>'url("'+media(n)+'")')
const three=['../vendor/three.core.js','../vendor/three.module.js','flight.mjs'].map(txt)
const addon='<script type="module">const modules='+JSON.stringify(three).replaceAll('<','\\u003c')+';const blob=code=>URL.createObjectURL(new Blob([code],{type:"text/javascript"}));const t=blob(modules[1].replaceAll("./three.core.js",blob(modules[0])));import(blob(modules[2].replaceAll("../vendor/three.module.js",t))).catch(()=>{})</script>\n<!-- '+txt('../vendor/three.LICENSE.txt')+' -->'
const html=txt('index.html').replace(/<link rel="stylesheet".*?>/,()=>'<style>'+css+'</style>').replace(/<script src="engine.js"[\s\S]*?<\/body>/,()=>boot+'<script>'+bundle+'</script>'+addon+'</body>')
const dest=file('../../产品设计/雾松魔法学院-初一第一课-那句算我一个.html')
mkdirSync(new URL('./',dest),{recursive:true})
write(dest,html);console.log(dest.pathname,Math.round(Buffer.byteLength(html)/1024)+' KiB')
