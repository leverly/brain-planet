import * as T from './vendor/three.module.js'
import {used} from './lessons.mjs'
const pi=Math.PI, tau=pi*2
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const basic=(color,opts)=>new T.MeshBasicMaterial({color,...opts})
const lit=(color,opts)=>new T.MeshPhongMaterial({color,specular:0x68432a,shininess:24,...opts})
const gold=lit(0xde9a42,{specular:0xffeb9a,shininess:52}),edge=lit(0xffe2a0),copper=lit(0x9a4f29),ink=lit(0x12434f),dark=lit(0x28162b)
function texture(size,paint){
 const c=document.createElement('canvas');c.width=c.height=size
 paint(c.getContext('2d'),size)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
const halo=texture(128,(c,n)=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 ;[[0,1],[.13,.75],[.35,.3],[.7,.07],[1,0]].forEach(([r,a])=>g.addColorStop(r,'rgba(255,255,255,'+a+')'))
 c.fillStyle=g;c.fillRect(0,0,n,n)
})
const grain=texture(256,(c,n)=>{
 c.fillStyle='#d0a675';c.fillRect(0,0,n,n)
 for(let i=0;i<570;i++){
  let y=Math.random()*256
  c.strokeStyle=i%2?'rgba(90,35,21,.11)':'rgba(255,204,100,.20)'
  c.lineWidth=1+Math.random()*2;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(90,y+14,120,y-12,256,y);c.stroke()
 }
})
const wood=lit(0xaf6948,{map:grain}),cedar=lit(0x7d3b32,{map:grain})
const face=texture(1024,(c,n)=>{
 c.translate(512,512)
 const g=c.createRadialGradient(0,15,0,0,0,510)
 ;[[0,'#244679'],[.5,'#173361'],[.82,'#10234b'],[1,'#071330']].forEach(([r,col])=>g.addColorStop(r,col))
 c.fillStyle=g;c.fillRect(-512,-512,n,n)
 for(let i=0;i<3000;i++){
  const a=Math.random()*tau,r=Math.sqrt(Math.random())*512
  c.fillStyle='rgba(223,245,255,'+Math.random()*.75+')';const w=i%8===0?2.6:1
  c.fillRect(Math.cos(a)*r,Math.sin(a)*r,w,w)
 }
 function arc(r,color,w){c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 for(let r of [130,265,396,449,472,480,501])arc(r,r<400?'#7390b834':'#d29747ac',r===472?4:1.6)
 for(let i=0;i<120;i++){
  c.rotate(tau/120)
  c.fillStyle='#ffd17f';c.fillRect(-1,474,2,i%5?10:19)
  if(i%10===0){c.fillStyle='#ffcc71';c.font='30px Georgia';c.fillText('✦',-12,443)}
 }
 for(let i=0;i<16;i++){
  c.rotate(pi/8);c.strokeStyle='#65b4ff22';c.beginPath();c.moveTo(0,0);c.lineTo(0,447);c.stroke()
 }
})
function group(parent,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function mesh(p,geo,m,x=0,y=0,z=0){
 const b=new T.Mesh(geo,m);p.add(b);b.position.set(x,y,z);return b
}
const boxGeo=new T.BoxGeometry(),unit=new T.SphereGeometry(1,20,12)
function box(p,m,x,y,z,a,b,c){const b1=mesh(p,boxGeo,m,x,y,z);b1.scale.set(a,b,c);return b1}
function ball(p,m,x,y,z,r){const s=mesh(p,unit,m,x,y,z);s.scale.setScalar(r);return s}
const cyl=(p,m,x,y,z,rt,rb,h,n=24)=>mesh(p,new T.CylinderGeometry(rt,rb,h,n),m,x,y,z)
const ring=(p,m,x,y,z,r,w,seg=72)=>mesh(p,new T.TorusGeometry(r,w,8,seg),m,x,y,z)
function link(p,m,a,b,r){
 const d=b.clone().sub(a),t=cyl(p,m,...a.clone().lerp(b,.5).toArray(),r,r,d.length(),10)
 t.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());return t
}
function glow(p,col,x,y,z,s,opacity=.65){
 const a=new T.Sprite(new T.SpriteMaterial({map:halo,color:col,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity}))
 a.position.set(x,y,z);a.scale.setScalar(s);p.add(a);return a
}
function star(p,m,x,y,z,r,n=5){
 const path=new T.Shape()
 for(let j=0;j<n*2;j++){
  const a=j*pi/n,t=r*(j%2?.48:1)
  path[j?'lineTo':'moveTo'](Math.sin(a)*t,Math.cos(a)*t)
 }
 path.closePath()
 return mesh(p,new T.ExtrudeGeometry(path,{depth:r*.16,bevelSize:r*.05,bevelThickness:r*.04,bevelSegments:2}),m,x,y,z)
}
function dust(scene,inside){
 const a=new Float32Array(180*3)
 for(let i=0;i<a.length;i+=3){
  a[i]=Math.random()*26-13;a[i+1]=Math.random()*11-5.5;a[i+2]=Math.random()*5-3
  if(inside&&Math.abs(a[i])<3)a[i]*=4
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(a,3))
 const points=new T.Points(g,new T.PointsMaterial({size:.34,map:halo,color:0xffdb70,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending}))
 scene.add(points);return points
}
function lighting(scene,inside){
 scene.add(new T.HemisphereLight(inside?0xc1d8ff:0xfff1df,0x805081,inside?1.32:1.6))
 const sun=new T.DirectionalLight(0xffdda1,2.15);sun.position.set(-4,8,5);scene.add(sun)
 const moon=new T.DirectionalLight(0x7abafb,1.75);moon.position.set(4,5,-3);scene.add(moon)
}
function lantern(p){
 const g=group(p)
 cyl(g,ink,0,.1,0,.26,.29,.2,8);cyl(g,gold,0,.23,0,.32,.33,.065,8)
 const glass=lit(0x497987,{emissive:0x160d0c})
 cyl(g,glass,0,.61,0,.32,.26,.72,8)
 cyl(g,gold,0,.97,0,.36,.35,.055,8);cyl(g,ink,0,1.13,0,.095,.43,.3,8)
 cyl(g,gold,0,1.3,0,.09,.12,.09);ball(g,edge,0,1.42,0,.083)
 for(let i=0;i<6;i++){
  const x=Math.cos(tau*i/6),z=Math.sin(tau*i/6)
  link(g,copper,v(.27*x,.23,.27*z),v(.34*x,.98,.34*z),.025)
 }
 const shine=glow(g,0xffb344,0,.68,.38,2.55)
 const mark=star(g,edge,0,.61,.32,.145)
 return {g,glass,shine,mark}
}
function shadow(parent,x,y,z,sx,sz){
 const material=basic(0x170e26,{map:halo,depthWrite:false,transparent:true,opacity:.84})
 const m=mesh(parent,new T.PlaneGeometry(sx,sz),material,x,y,z);m.rotation.x=-pi/2
}
function dock(scene){
 const bridge=group(scene,0,-3.95,0),lamps=[],boat=group(scene,-5,-2,-7)
 for(let i=0;i<13;i++)box(bridge,i%3?wood:cedar,0,-.15,-1+i*.52,4.35,.3,.5)
 for(let k=0;k<4;k++)box(bridge,k%2?wood:cedar,0,-.15,-1.6-k*.5,20,.3,.48)
 for(let i=0;i<7;i++){
  const b=lantern(bridge);b.g.position.set((i-3)*2.3,.35,-2.45)
  shadow(bridge,b.g.position.x,.008,-2.45,2.2,1.45)
  cyl(b.g,wood,0,-.21,0,.29,.34,.48,12)
  cyl(b.g,gold,0,-.03,0,.31,.32,.06)
  lamps.push(b)
 }
 for(const side of [-1,1]){
  for(let i=0;i<4;i++){
   const z=-1.16+i*2.2
   cyl(bridge,cedar,2.1*side,.17,z,.165,.18,1.96,10)
   cyl(bridge,gold,2.1*side,1.07,z,.19,.19,.105)
   cyl(bridge,ink,2.1*side,1.17,z,.1,.175,.14,10)
   if(i<3){
    const path=new T.QuadraticBezierCurve3(v(2.1*side,.83,z),v(2.1*side,.1,z+1.1),v(2.1*side,.83,z+2.2))
    mesh(bridge,new T.TubeGeometry(path,12,.036,8),lit(0xd49a58))
   }
  }
 }
 const hull=new T.Shape();hull.moveTo(-1.65,.33);hull.quadraticCurveTo(0,-.02,1.65,.33);hull.quadraticCurveTo(1.4,-.16,.94,-.2);hull.lineTo(-1,-.2);hull.quadraticCurveTo(-1.48,-.14,-1.65,.33)
 mesh(boat,new T.ExtrudeGeometry(hull,{depth:.43,bevelThickness:.02,bevelSize:.02,bevelSegments:2}),lit(0xb13625))
 const rail=new T.QuadraticBezierCurve3(v(-1.65,.33,.46),v(0,-.04,.46),v(1.65,.33,.46))
 mesh(boat,new T.TubeGeometry(rail,20,.043,8),edge)
 link(boat,cedar,v(-1,.83,.53),v(.6,-.37,.65),.034)
 box(boat,gold,.47,-.26,.65,.51,.14,.07).rotation.z=-.65
 const light=lantern(boat);light.g.position.set(.86,.23,.2);light.g.scale.setScalar(.5);light.glass.emissive.set(0xffb032)
 const ripples=[]
 for(let i=0;i<62;i++){
  const f=mesh(scene,new T.PlaneGeometry(.08+Math.random()*.66,.025),basic(i%2?0xffdd8e:0x95c9ff,{transparent:true,opacity:.5}))
  f.position.set((Math.random()-.5)*23,-1.8-Math.random()*3,-8+5*Math.random())
  ripples.push(f)
 }
 return {lamps,bridge,boat,ripples}
}
function desk(scene){
 const table=group(scene,0,-3.32,0)
 cyl(table,cedar,0,-.5,0,8.9,8.8,.92,64)
 cyl(table,gold,0,-.15,0,8.94,8.94,.05,64)
 cyl(table,wood,0,-.03,0,8.84,8.84,.09,64)
 cyl(table,ink,0,.035,0,4.42,4.5,.065,64)
 for(let i=0;i<4;i++)ring(table,gold,0,.08,0,3+.4*i,.022).rotation.x=pi/2
 const orrery=group(table,-4.85,1.76,-.52)
 shadow(table,-4.7,.075,-.52,4,2.8);shadow(table,5,.08,.4,5.5,3.8)
 for(let i=0;i<4;i++){
  const r=ring(orrery,i%2?copper:gold,0,0,0,1.33-.17*i,.041)
  r.rotation.set(.45*i,i*.61,i*.8)
  ball(r,edge,1.33-.17*i,0,0,.09)
 }
 ball(orrery,lit(0xf99535,{emissive:0x803419}),0,0,0,.4)
 glow(orrery,0xffc440,0,0,.3,2.6)
 cyl(table,gold,-4.85,.31,-.52,.17,.66,.55)
 const covers=[0x244c55,0x812e32,0x423373,0x643022].map(x=>lit(x))
 for(let i=0;i<4;i++){
  const b=group(table,4.95,i*.355+.23,.4);b.rotation.y=i*.36-.45
  box(b,lit(0xeace99),0,0,0,2.19,.23,1.45)
  for(const y of [-.145,.145])box(b,covers[i],0,y,0,2.31,.068,1.56)
  box(b,covers[i],0,0,.73,2.32,.33,.17)
  for(const x of [-.97,-.85,.85,.97])box(b,gold,x,0,.83,.04,.31,.03)
  box(b,gold,0,0,.83,.81,.13,.025)
 }
 const candles=[]
 for(const [x,z,h,base] of [[-3.78,1.5,1.12,0],[-4.4,1.6,1.6,0],[-4.72,2,.7,0],[4.38,.48,1.05,1.45],[5,.54,.68,1.45],[3.5,2,1.4,0],[4.2,2,.86,0]]){
  const b=group(table,x,base,z)
  shadow(b,0,.09,0,1.2,1)
  cyl(b,gold,0,.12,0,.28,.3,.15)
  cyl(b,lit(0xffdda7),0,h/2+.14,0,.16,.175,h)
  const fire=group(b,0,h+.36,0)
  ball(fire,basic(0xffee95),0,0,0,.081).scale.y=.19
  glow(fire,0xff901a,0,0,.025,1.1,.93)
  candles.push(fire)
 }
 const disk=group(scene)
 const mask=cyl(disk,dark,0,0,-.125,3,3,.25,96);mask.rotation.x=pi/2
 mesh(disk,new T.CircleGeometry(3,96),basic(0xffffff,{map:face}),0,0,.01)
 ring(disk,gold,0,0,.03,3,.083,112)
 ring(disk,edge,0,0,.055,2.82,.017)
 ring(disk,copper,0,0,-.035,3.13,.028)
 for(let i=0;i<12;i++){
  const f=i*pi/6
  star(disk,i%3?gold:edge,Math.sin(f)*3,Math.cos(f)*3,.12,i%3?.074:.165,4)
 }
 const left=new T.PointLight(0xf88e28,8,6);left.position.set(-4,-1.3,2);scene.add(left)
 const right=left.clone();right.position.x=4;scene.add(right)
 return {disk,orrery,candles,table}
}
// A tapered wooden wand with brass binding, a faceted stone and a traveling spell.
function wand(disk,outdoors=false){
 const rod=group(disk),jewel=lit(0xffce74,{shininess:66})
 cyl(rod,cedar,0,-1.85,0,.066,.145,3.15,12)
 for(const [y,r,h] of [[-.29,.115,.14],[-.46,.094,.05],[-1.73,.145,.065],[-1.9,.155,.1],[-2.1,.155,.03],[-2.8,.17,.05],[-3.1,.175,.16]]){
  cyl(rod,gold,0,y,0,r,r,h,16)
 }
 cyl(rod,ink,0,-2.42,0,.14,.151,.82,12)
 const wrap=[]
 for(let i=0;i<=70;i++)wrap.push(v(Math.cos(i*.36)*.147,-2.03-i*.011,Math.sin(i*.36)*.147))
 mesh(rod,new T.TubeGeometry(new T.CatmullRomCurve3(wrap),70,.014,5),edge)
 const crown=mesh(rod,new T.OctahedronGeometry(.205),jewel)
 crown.scale.y=1.55
 const loop=ring(rod,gold,0,0,0,.25,.022,36);loop.scale.y=1.42
 const fire=glow(rod,0xffda81,0,0,.1,1.22)
 for(const d of [-1,1])ball(rod,edge,.25*d,0,0,.052)
 const trail=Array.from({length:13},()=>glow(disk,0xffc260,0,0,0,.35,0))
 const dest=v(),start=v()
 let phase=1
 return {
  tint(color){
   jewel.color.set(color);jewel.emissive.set(color).multiplyScalar(.7);fire.material.color.set(color)
   for(const f of trail)f.material.color.set(color)
  },
  cast(pt){if(!pt||reduced.matches)return;phase=0;dest.set(pt[0],pt[1],.42);start.copy(rod.position)},
  step(dt,t,compact){
   phase=Math.min(1,phase+dt*1.65)
   const f=Math.sin(phase*pi),float=.038*Math.sin(t*1.8)
   rod.position.set((compact?2.48:3.05)-f*.26,(compact?-1.32:-.78)+float+.27*f,1.03+f*.18)
   if(outdoors)rod.position.set((compact?2.4:3.57)-f*.36,-1.52+float+.45*f,1.15)
   rod.rotation.set(-.73,.12,.52+.24*f+.05*Math.sin(t*.8))
   crown.rotation.y=t
   fire.material.opacity=.66+.25*f
   for(const [i,spot] of trail.entries()){
    const k=clamp(phase*1.6-i*.045,0,1)
    spot.position.lerpVectors(start,dest,k);spot.position.y+=Math.sin(k*pi)*.74
    spot.material.opacity=k===0||k===1?0:1-i*.05
   }
  }
 }
}


// The four handbells share a frame, but their crowns swing independently.
function treehouse(scene,boat){
 const frame=group(scene),staff=wand(frame,true),motes=dust(scene,false)
 scene.add(boat)
 const mist=Array.from({length:10},(_,i)=>{
  const cloud=glow(scene,0xaedbff,(i%5-2)*8,-2.6-i%3*.7,-11-i*.2,1,.22)
  cloud.scale.set(24,4,1)
  return cloud
 })
 const enamel=[0x02c6c7,0xff921d,0xff5780,0x9574ff]
 const bells=enamel.map((tint,i)=>{
  const x=(i-1.5)*2.22,y=i===1||i===2?-.24:.36
  const crown=group(frame,x,y+1.06,0)
  const pivot=group(crown,0,-1.06,0)
  const silk=lit(tint,{specular:0xffedcc,shininess:23})
  cyl(crown,cedar,0,6.0,0,.036,.036,12.15)
  cyl(crown,gold,0,.21,0,.082,.076,.5)
  for(let j=0;j<4;j++){
   const bead=ball(crown,j%2?gold:silk,0,.62+j*.22,0,j===1?.123:.081)
   bead.scale.y*=1.32
  }
  ring(pivot,gold,0,.89,0,.155,.047,24)
  cyl(pivot,ink,0,.61,0,.18,.47,.36)
  cyl(pivot,gold,0,.79,0,.213,.215,.085)
  const lathe=[[.1,.67],[.38,.6],[.52,.49],[.58,.36],[.64,-.2],[.72,-.39],[.86,-.51],[.86,-.6],[.78,-.65],[.12,-.62]]
  mesh(pivot,new T.LatheGeometry(lathe.map(([r,h])=>new T.Vector2(r,h)),40),silk)
  for(const [h,r,w] of [[.58,.4,.032],[.46,.555,.058],[-.43,.77,.045],[-.59,.86,.058]]){
   ring(pivot,gold,0,h,0,r,w,44).rotation.x=pi/2
  }
  for(let j=0;j<12;j++){
   const a=j*pi/6
   link(pivot,gold,v(.542*Math.sin(a),.47,.542*Math.cos(a)),v(.645*Math.sin(a),-.31,.645*Math.cos(a)),.021)
   ball(pivot,edge,.702*Math.sin(a),-.35,.702*Math.cos(a),.044)
  }
  const seal=lit(0x142540)
  const badge=group(pivot,0,.005,.626)
  cyl(badge,seal,0,0,0,.424,.42,.076,40).rotation.x=pi/2
  ring(badge,gold,0,0,.04,.43,.046,44)
  ring(badge,edge,0,0,.051,.36,.012,44)
  const clapper=group(pivot,0,-.61,0)
  ball(clapper,gold,0,-.11,0,.174)
  cyl(clapper,copper,0,-.37,0,.022,.022,.51)
  const drop=mesh(clapper,new T.OctahedronGeometry(.155),silk,0,-.69,0)
  drop.scale.y=1.72
  for(const sign of [-1,1]){
   link(pivot,gold,v(sign*.6,-.58,0),v(sign*.61,-1,0),.016)
   star(pivot,edge,sign*.61,-1,0,.112,4)
  }
  const flare=glow(pivot,tint,0,0,.5,4.1,.08)
  const haloRing=ring(pivot,basic(tint,{transparent:true,opacity:0,depthWrite:false}),0,0,.1,.94,.026)
  return {crown,badge,clapper,flare,seal,silk,haloRing,x,y,tint,energy:0}
 })
 let stage=0,approach=0
 function sync(opts){
  stage=opts.groveStage
  staff.tint(opts.tint)
  for(const [i,b] of bells.entries()){
   b.ringing=opts.flash===i
   b.hint=opts.hint===i
   b.seal.emissive.set(b.ringing?b.tint:0x092034).multiplyScalar(b.ringing?.44:.35)
   if(b.ringing)b.energy=1
  }
 }
 const mooring=v()
 function step(dt,t,camera,bg,project,buttons){
  const aspect=camera.aspect
  const small=aspect<1
  frame.scale.setScalar(Math.min(1.05,aspect*.99))
  frame.position.y=small?.22:.18
  staff.step(dt,t,small)
  approach+=(stage-approach)*(reduced.matches?1:Math.min(1,dt*1.85))
  // Keep the model over the distant canoe as the camera pans and the boat approaches.
  mooring.set(.0256,-.122,0)
  bg.localToWorld(mooring)
  boat.position.lerpVectors(camera.position,mooring,.63-approach*.093)
  boat.position.y-=.018*Math.sin(t*1.5)
  boat.rotation.set(.1,-.43,.035*Math.sin(t*1.38))
  boat.scale.setScalar((.65+.055*approach)*bg.scale.y/40.6)
  mist.forEach((cloud,i)=>{
   cloud.position.x=(i%5-2)*8+Math.sin(t*.21+i)*2.5
   cloud.material.opacity=.29-.095*approach
  })
  motes.rotation.z=t*.014
  motes.position.y=Math.sin(t*.5)*.33
  for(const [i,b] of bells.entries()){
   b.energy=Math.max(0,b.energy-dt*1.13)
   const k=reduced.matches?0:b.energy,q=b.ringing?1:b.hint?.55:k*.67
   b.crown.rotation.z=.028*Math.sin(t*1.1+i)+k*.15*Math.sin((1-k)*10)
   b.clapper.rotation.z=.11*Math.cos(t*2+i)+k*.68*Math.cos((1-k)*15)
   b.silk.emissive.set(b.tint).multiplyScalar(.11+q*.89)
   b.flare.material.opacity=.08+q*.79
   b.haloRing.scale.setScalar(1+(1-k)*.64)
   b.haloRing.material.opacity=k
   project(b.badge,buttons[i])
  }
 }
 return {step,sync,cast(i){const b=bells[i];if(b){b.energy=1;staff.cast([b.x,b.y])}}}
}

// The scene graph only reflects lesson state. DOM focus targets follow the projected gems.
export function makeWorld(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
 const lake=new T.Scene(),room=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.1,90)
 lighting(lake,false);lighting(room,true)
 const outside=dock(lake),inside=desk(room),skyDust=dust(lake,false),lampDust=dust(room,true)
 const signalLight=glow(outside.boat,0xffda73,.86,.62,.53,2.6,0)
 let echoGlow=0
 const loader=new T.TextureLoader()
 const forest=new T.Scene()
 lighting(forest,false)
 let grove=null,inForest=false
 const backgrounds=[lake,room,forest].map((s,i)=>{
  const key=['lake','tower','grove'][i]
  const tex=loader.load(globalThis.campFiles?.[key]||'art/'+key+'.png')
  tex.colorSpace=T.SRGBColorSpace
  return mesh(s,new T.PlaneGeometry(1,1),basic(0xffffff,{map:tex,transparent:true}),0,0,-32)
 })
 const board=group(inside.disk),lights=[],wires=[],pulse=glow(inside.disk,0xffdd7b,0,0,.45,6,0)
 const staff=wand(inside.disk)
 const shooting=Array.from({length:23},()=>glow(lake,0xffbf42,0,0,0,.58,0))
 let arrival=1,latest=0
 const gems=[0x46def6,0xffad53,0xfc74ab,0x9b8bff,0x66f2af,0xffdf78]
 let active=null,elapsed=0,lastFrame=0,dragX=0,dragY=0,panX=0,panY=0,hitNodes=[],anchor=[],width=0,height=0,zoom=0,currentView='',waves=0
 const timer=new T.Timer();timer.connect(document)
 const brass=lit(0xeeb453),lightEdge=basic(0xffe780),off=lit(0x716897),litWire=basic(0xffed99),thin=basic(0x7287ac)
 function disposeBoard(){
  const saved=new Set([unit,boxGeo])
  board.traverse(b=>{
   if(b.geometry&&!saved.has(b.geometry)&&!b.isSprite)b.geometry.dispose()
   if(b.material&&b.userData.owned)b.material.dispose()
  })
  board.clear();lights.length=wires.length=0
 }
 function newBoard(l){
  disposeBoard();active=l
  for(const [i,[x,y]] of l.pts.entries()){
   const b=group(board,x,y,.15)
   const rim=ring(b,brass,0,0,.1,.355,.039,32)
   const material=lit(0x236496,{emissive:0x113255,specular:0xc7cfff,shininess:45})
   const jewel=mesh(b,new T.IcosahedronGeometry(.318,1),material,0,0,.12)
   jewel.scale.z=.56;jewel.userData.owned=true
   const aura=glow(b,0xffda70,0,0,.25,1.53);aura.userData.owned=true
   lights.push({b,rim,aura,jewel,material})
  }
  for(const [a,b] of l.edges||[]){
   const ab=[a,b].map(i=>v(...l.pts[i],.16))
   const wire=link(board,thin,...ab,.045)
   wires.push({a,b,wire})
  }
 }
 function size(){
  width=canvas.clientWidth;height=canvas.clientHeight
  camera.aspect=width/height
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(2250000/(width*height))))
  renderer.setSize(width,height,false)
  camera.updateProjectionMatrix()
  const asp=camera.aspect,vertical=asp<.96
  for(const [i,b] of backgrounds.entries()){
   const h=40.6*Math.max(1,asp/1.777)
   b.scale.set(h*1.777,h,1);b.position.x=vertical&&!i?-h*.113:0
  }
  outside.bridge.scale.x=Math.min(1,asp*.726)
  for(const l of outside.lamps)l.g.scale.x=1/Math.pow(outside.bridge.scale.x,.54)
  inside.disk.scale.setScalar(Math.min(1.04,asp*1.44))
  inside.disk.position.y=vertical?.03:.14
 }
 const aim=new T.Vector3(),projection=new T.Vector3()
 function project(b,el){
  if(!el)return
  b.getWorldPosition(projection);projection.project(camera)
  const x=(projection.x+1)*width*.5,y=(1-projection.y)*height*.5
  el.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) translate(-50%,-50%)`
 }
 function updateHits(){hitNodes=Array.from(document.querySelectorAll('.spellHit'));anchor=Array.from(document.querySelectorAll('.lampHit'))}
 function sync(opts){
  if(opts.view!==currentView){
   currentView=opts.view;dragX=dragY=0;zoom=reduced.matches?0:1
   if(currentView==='lit'){arrival=reduced.matches?1:0;latest=opts.count-1}
  }
  inForest=!!opts.grove
  if(inForest){
   grove??=treehouse(forest,outside.boat.clone())
   grove.sync(opts)
  }else if(opts.lesson&&active!==opts.lesson)newBoard(opts.lesson)
  const c=opts.tint||'#ffb640'
  staff.tint(c);pulse.material.color.set(c)
  for(const s of shooting)s.material.color.set(c)
  for(const [i,l] of outside.lamps.entries()){
   const done=i<opts.count
   l.glass.color.set(done?c:0x294958);l.glass.emissive.set(done?c:0x0d1821)
   l.shine.material.color.set(c);l.shine.visible=done;l.mark.material=done?lightEdge:gold
  }
  if(opts.lesson&&!inForest){
   const {lesson:l,path:p,flash,hint}=opts
   for(const [i,f] of lights.entries()){
    const here=l.type==='weave'&&(p.at(-1)??0)===i
    const on=l.type==='echo'?flash===i:p.includes(i)
    const litUp=on||here||hint===i
    const color=here?0xffc044:hint===i?0x78ffbc:l.type==='weave'?0x5ddfff:gems[i]
    f.material.color.set(color).multiplyScalar(litUp?1:.34)
    f.material.emissive.set(color).multiplyScalar(litUp?.73:.10)
    f.rim.material=litUp?lightEdge:brass
    f.aura.material.color.set(color);f.aura.visible=litUp
    f.aura.material.opacity=litUp?.77:0
    f.aura.scale.setScalar(hint===i||here||flash===i?1.92:1.3)
   }
   wires.forEach(({a,b,wire})=>{wire.material=used(a,b,p)?litWire:thin})
  }
  updateHits()
 }
 function loop(now){
  if(document.hidden||now-lastFrame<1000/(reduced.matches?18:42))return
  lastFrame=now;timer.update(now)
  const d=Math.min(.09,timer.getDelta());elapsed+=d
  const t=reduced.matches?.8:elapsed,inTower=currentView==='tower',tour=currentView==='tour'
  const amp=reduced.matches?0:1
  panX+=(dragX-panX)*Math.min(1,d*13);panY+=(dragY-panY)*Math.min(1,d*12)
  zoom=Math.max(0,zoom-d*.98)
  const z=zoom**3,close=tour||currentView==='lit'
  const landing=currentView==='lit'
  camera.position.set(panX*(inTower?1.6:2.4)+.068*Math.sin(t*.48)*amp,panY+Math.sin(.68*t)*.037*amp+(tour?-1.82:landing?-1.14:0),11+z*1.2-(tour?2.85:landing?1.3:0))
  camera.lookAt(aim.set(panX*.33,tour?-2.17:landing?-1.58:panY*.26,0))
  const bg=backgrounds[inForest?2:Number(inTower)]
  const backdropPad=1+Math.abs(panX)*.13+Math.abs(panY)*.14
  const bgHeight=40.6*Math.max(1,camera.aspect/1.777)*backdropPad
  bg.scale.set(bgHeight*1.777,bgHeight,1)
  bg.position.x=(camera.aspect<.96&&!inTower?-bgHeight*.113:0)-panX*3.7
  if(inForest)bg.position.x-=bgHeight*.045
  bg.position.y=-panY*1.5
  camera.updateMatrixWorld()
  const dots=inTower?lampDust:skyDust;dots.rotation.z=Math.sin(.27*t)*.08;dots.position.y=Math.sin(.63*t)*.25
  if(inForest){
   grove.step(d,t,camera,bg,project,hitNodes)
   renderer.render(forest,camera)
   return
  }else if(inTower){
   staff.step(d,t,camera.aspect<.97)
   inside.orrery.rotation.set(t*.17,t*.33,.26)
   inside.disk.rotation.set(-.057+panY*.08,-panX*.22,.008*Math.sin(t))
   inside.candles.forEach((c,i)=>{c.scale.y=1+.14*Math.sin(9*t+i);c.rotation.z=.13*Math.cos(6.4*t+i)})
   for(const [i,g] of lights.entries())g.jewel.rotation.z=i*.9+Math.sin(t*.93)*.24
   inside.disk.updateMatrixWorld()
   for(let i=0;i<lights.length;i++)project(lights[i].b,hitNodes[i])
  }else{
   const {lamps,boat,ripples,bridge}=outside
   const receiving=landing&&latest===1
   bridge.scale.x=Math.min(1,camera.aspect*(tour?.541:landing?.62:.704))
   bridge.position.y=close?(tour?-3.95:-3.55):-3.92
   boat.position.x=(Math.sin(t*.1)*2.45-5.8)*Math.min(1,camera.aspect*.78)
   boat.position.y=-2.38+.042*Math.sin(t*1.4);boat.rotation.set(.1,-.35,.034*Math.sin(t*1.38))
   boat.scale.setScalar(1)
   if(receiving){
    boat.position.x=(-1.55+.075*Math.sin(t*.6))*bridge.scale.x
    boat.position.y=-2.74+.04*Math.sin(t*1.5)
    boat.scale.setScalar(Math.min(.64,bridge.scale.x*.76))
   }
   echoGlow=Math.max(0,echoGlow-d*1.85)
   signalLight.material.opacity=receiving?echoGlow:0
   signalLight.scale.setScalar(reduced.matches?2.4:2.5+2.1*(1-echoGlow))
   ripples.forEach((b,i)=>{b.material.opacity=.27*(1+Math.sin(t*1.6+i));b.rotation.z=.019*Math.cos(t+i)})
   bridge.updateMatrixWorld()
   if(currentView==='lit'&&arrival<1&&lamps[latest]){
    const target=lamps[latest]
    arrival=Math.min(1,arrival+d*.68)
    const dest=target.mark.getWorldPosition(v())
    target.shine.visible=arrival>.6
    for(const [i,spot] of shooting.entries()){
     const u=clamp(arrival*1.6-.026*i,0,1)
     spot.position.lerpVectors(v(0,3,-3),dest,u)
     spot.position.x+=Math.sin(u*pi)*1.4
     spot.material.opacity=u>0&&u<1?1-.04*i:0
    }
   }else for(const s of shooting)s.material.opacity=0
   for(const [i,l] of lamps.entries()){l.shine.material.opacity=.8+.11*Math.sin(t*4+i);project(l.mark,anchor[i])}
  }
  waves=Math.max(0,waves-d*1.2)
  pulse.material.opacity=waves*.68;pulse.scale.setScalar(9-7*waves)
  renderer.render(inTower?room:lake,camera)
 }
 size();addEventListener('resize',size)
 renderer.setAnimationLoop(loop)
 return {sync,cast(i){if(inForest)grove.cast(i);else staff.cast(active?.pts[i])},
  answer(i){signalLight.material.color.set(gems[i]);echoGlow=1},
  rotate(x,y){dragX=clamp(x,-1,1);dragY=clamp(y,-.57,.57)},spark(){waves=1},resize:size}
}
