import * as T from '../vendor/three.module.js'
// A folded paper bird. Each wing pivots on its own crease.
const canvas=document.querySelector('#flight')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
if(gl){
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,1,.01,60)
 camera.position.z=12
 scene.add(new T.HemisphereLight(0xfff2cf,0xf09638,1.9))
 const light=new T.DirectionalLight(0xffe1a0,2.7);light.position.set(2,5,3);scene.add(light)
 const flock=[]
 function facet(parent,points,color){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));geo.computeVertexNormals()
  parent.add(new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,color,roughness:.48,metalness:.22,emissive:0x70380e})))
 }
 for(let j=0;j<3;j++){
  const bird=new T.Group(),wings=[]
  scene.add(bird)
  for(const s of [-1,1]){
   const a=[-.48,0,0],b=[.47,.06,0],c=[0,-.18,.18*s],d=[-.74,.65,0],h=[-.57,.4,s*.068]
   facet(bird,[a,b,c],0xffb733);facet(bird,[a,c,h],0xffd261);facet(bird,[a,d,h],0xffec91)
   facet(bird,[d,h,[-1,.49,0]],0xf59728)
   facet(bird,[b,c,[1.18,.29,0]],0xffdc73)
   const w=new T.Group();bird.add(w);wings.push(w)
   const p=[.73,.36,1.22*s],q=[.11,.11,.41*s]
   facet(w,[a,q,p],0xffec8b);facet(w,[a,b,q],0xffb135);facet(w,[q,b,p],0xf68712)
  }
  flock.push({bird,wings})
 }
 function size(){
  renderer.setSize(innerWidth,innerHeight,false);renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 }
 size();addEventListener('resize',size)
 let prev=0
 function frame(ms){
  requestAnimationFrame(frame)
  if(ms-prev<32)return
  prev=ms
  if(document.hidden||document.body.dataset.motion==='off'||motion.matches||document.querySelector('dialog[open]'))return
  let u=ms*.001
  flock.forEach(({bird,wings},i)=>{
   let v=((u*.052+i*.29)%1)
   const y=(.43+.16*Math.sin(v*5.1+i))*(innerWidth<650?1.14:1)
   const z=-1.1+Math.sin(v*3.14)*2-i*.65
   bird.position.set((.68-v*1.36)*(12-z)*.81*camera.aspect,(12-z)*.81*(y*.42+.066),z)
   bird.scale.setScalar((innerWidth<650?.16:.284)*(1.08-.21*i))
   bird.rotation.set(.18+.35*Math.sin(v*4),.24*Math.sin(v*7),-.22*Math.cos(v*5+i))
   wings.forEach((w,k)=>{w.rotation.x=(k?1:-1)*(.53*Math.sin(u*4.1+i*2)-.19)})
  })
  renderer.render(scene,camera)
 }
 requestAnimationFrame(frame)
}
