import * as T from 'three'
import {sites,home} from './sim.mjs'
import * as M from './models.mjs'

const up=new T.Vector3(0,1,0), front=home, rnd=M.random(478)
const vec=()=>new T.Vector3()
function anchor(position,r=10){
  const g=new T.Group()
  g.position.copy(position).multiplyScalar(r)
  g.quaternion.setFromUnitVectors(up,position)
  return g
}
function sphere(){
  const geo=new T.IcosahedronGeometry(10,36)
  const pos=geo.attributes.position, color=new T.BufferAttribute(new Float32Array(pos.count*3),3)
  const paints=sites.map(()=>[])
  const sand=[0xb86c48,0xca8051,0xe39c61,0xe9ac72,0xd18c60].map(c=>new T.Color(c))
  const grass=[0x4ca653,0x6bb645,0x8bc948,0xa2d552,0x83cc55].map(c=>new T.Color(c))
  const v=vec()
  for(let i=0;i<pos.count;i+=3){
    v.fromBufferAttribute(pos,i).normalize()
    const {x,y,z}=v
    const noise=(Math.sin(x*11+y*3)*Math.cos(y*8-z*4)+Math.sin(z*16+x*8)*.55)*.76
    const shade=T.MathUtils.clamp(Math.floor(1.47+noise+rnd()*1.76),0,4)
    let id=0,best=-2
    sites.forEach((s,j)=>{if(v.dot(s)>best){best=v.dot(s);id=j}})
    const base= z>.978?grass[shade]:sand[shade]
    for(let k=i;k<i+3;k++)color.setXYZ(k,base.r,base.g,base.b)
    paints[id].push({i,base,green:grass[shade],distance:Math.acos(best)})
  }
  geo.setAttribute('color',color)
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true}))
  mesh.receiveShadow=true
  const c=new T.Color()
  function grow(id,f){
    for(const {i,base,green,distance} of paints[id]){
      c.copy(base).lerp(green,T.MathUtils.clamp((f-distance*2.35)*5,0,1))
      if(f===1)c.copy(green)
      for(let k=i;k<i+3;k++)color.setXYZ(k,c.r,c.g,c.b)
    }
    color.needsUpdate=true
  }
  return {mesh,grow}
}
export function createWorld(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(36,1,.08,140)
  const planet=new T.Group()
  scene.add(planet)
  const sun=new T.DirectionalLight(0xffebce,2.38)
  sun.position.set(-16,23,19)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:60})
  sun.shadow.mapSize.set(1536,1536)
  sun.shadow.normalBias=.023
  sun.shadow.bias=-.0002
  const rim=new T.DirectionalLight(0xa6eaff,2.9)
  rim.position.set(6,5,-11)
  scene.add(new T.HemisphereLight(0xfffaff,0xcca5ab,1.58),sun,rim)
  const ground=sphere()
  planet.add(ground.mesh)
  const base=anchor(home)
  base.scale.setScalar(1.13)
  base.add(M.station())
  planet.add(base)
  const debris=Array.from({length:12},(_,i)=>M.junk(i))
  const trees=Array.from({length:9},(_,i)=>M.grove(i))
  const rocks=Array.from({length:12},(_,i)=>M.rocks(i))
  const tiles=sites.map((v,i)=>{
    const g=anchor(v), pile=debris[i%12].clone(), tree=trees[i%9].clone()
    pile.rotation.y=i*3.75
    g.add(pile,tree)
    planet.add(g)
    return {g,pile,tree,age:-1}
  })
  for(let i=0;i<340;i++){
    const v=vec().setFromSphericalCoords(1,Math.acos(rnd()*2-1),rnd()*6.28)
    if(v.z>.97||sites.some(s=>s.dot(v)>.985))continue
    const g=anchor(v,9.96)
    g.add(rocks[i%12].clone())
    g.scale.setScalar(.24+rnd()**2*1.08)
    planet.add(g)
  }
  const seedRing=new T.Mesh(new T.TorusGeometry(.48,.045,5,20),new T.MeshBasicMaterial({color:0xc9ff7d}))
  seedRing.rotation.x=Math.PI/2
  seedRing.position.y=.045
  for(const tile of tiles){
    tile.mark=seedRing.clone()
    tile.g.add(tile.mark)
  }
  const pointer=new T.Mesh(new T.TorusGeometry(1.18,.05,6,40),new T.MeshBasicMaterial({color:0xe9ff6f}))
  pointer.rotation.x=Math.PI/2
  pointer.position.y=.12
  const bots=[],models=[0,1,2].map(M.robot)
  function addBot(t){
    const g=new T.Group(),model=models[t].clone(),cargo=debris[5].clone()
    cargo.scale.setScalar(.48)
    cargo.position.set(0,.76,-.38)
    g.add(model,cargo)
    planet.add(g)
    bots.push({g,cargo,model})
  }
  const initial=new T.Quaternion().setFromEuler(new T.Euler(.24,-.09,0))
  planet.quaternion.copy(initial)
  let zoom=1,dist=40,offset=0,focus=null,watch=-1
  function resize(){
    const w=innerWidth,h=innerHeight
    camera.aspect=w/h
    const radius=Math.min(.403*w,(h-(h<520?123:w<741?288:232))*.405)
    dist=10*Math.hypot(1,h/(2*Math.tan(Math.PI/10)*Math.max(radius,75)))
    offset=h<520?-13:-30
    camera.setViewOffset(w,h,0,-offset,w,h)
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.75))
    renderer.setSize(w,h,false)
  }
  addEventListener('resize',resize)
  resize()
  function rotate(dx,dy){
    focus=null;watch=-1
    const speed=(camera.position.z-10)*.65/(10*innerHeight)
    planet.quaternion.premultiply(new T.Quaternion().setFromEuler(new T.Euler(dy*speed,dx*speed,0))).normalize()
  }
  function magnify(ratio){zoom=T.MathUtils.clamp(zoom*ratio,.82,8)}
  function center(){zoom=1;focus=initial;watch=-1}
  function track(n){
    watch=(watch+1)%n
    zoom=(dist-10)/8
    focus=null
    return watch
  }
  function follow(v){watch=-1;focus=new T.Quaternion().setFromUnitVectors(v,front);zoom=3.3}
  function pick(x,y){
    const ray=new T.Raycaster()
    ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera)
    const p=ray.ray.intersectSphere(new T.Sphere(vec(),10.35),vec())
    if(!p)return -1
    planet.worldToLocal(p).normalize()
    let best=.969,id=-1
    sites.forEach((v,i)=>{if(v.dot(p)>best){best=v.dot(p);id=i}})
    return id
  }
  const basis=new T.Matrix4(),right=vec(),forward=vec()
  function render(s,time,dt){
    if(watch>=0){
      const p=s.bots[watch].p
      const now=p.clone().applyQuaternion(planet.quaternion)
      const aim=new T.Vector3(0,.42,1).normalize()
      const change=new T.Quaternion().setFromUnitVectors(now,aim)
      planet.quaternion.premultiply(new T.Quaternion().slerp(change,1-Math.exp(-dt*21))).normalize()
    }
    if(focus)planet.quaternion.slerp(focus,1-Math.exp(-dt*9))
    camera.position.z=10+(dist-10)/zoom
    const tilt=watch<0?0:Math.atan2(4.05,camera.position.z-9.68)
    camera.rotation.x+=(tilt-camera.rotation.x)*(1-Math.exp(-dt*21))
    tiles.forEach(({g,pile,tree,age},i)=>{
      const l=s.land[i], f=l.state==='green'?1:l.age/3
      tiles[i].mark.visible=l.state==='clear'
      pile.visible=l.state==='junk'
      tree.visible=f>0
      if(f!==age){
        tree.scale.setScalar(Math.min(1,f*1.4))
        if(f||age>0)ground.grow(i,f)
        tiles[i].age=f
      }
      if(s.priority===i && pointer.parent!==g)g.add(pointer)
    })
    pointer.visible=s.priority>=0
    pointer.scale.setScalar(1+Math.sin(time*5)*.07)
    while(bots.length<s.bots.length)addBot(s.bots[bots.length].type)
    bots.forEach(({g,model,cargo},i)=>{
      const b=s.bots[i]
      g.visible=!!b
      if(!b)return
      const p=b.p
      let dest=b.job==='out'?sites[b.id]:home
      if(b.job==='idle'||p.dot(dest)>.99999)dest=up
      right.crossVectors(p,dest).normalize()
      forward.crossVectors(right,p).normalize()
      g.quaternion.setFromRotationMatrix(basis.makeBasis(right,p,forward))
      g.position.copy(p).multiplyScalar(10.03)
      if(b.job==='idle'&&p.z>.9999){
        const angle=i*2.39996
        g.position.set(Math.sin(angle)*2.1,Math.cos(angle)*2.1,9.82)
        g.quaternion.setFromUnitVectors(up,g.position.clone().normalize())
      }
      model.rotation.x=Math.sin(time*14+i)*.04
      model.position.y=.035*Math.sin(time*10+i)
      cargo.visible=b.job==='back'
    })
    renderer.render(scene,camera)
  }
  return {render,rotate,center,pick,magnify,follow,track,watching:()=>watch>=0}
}
