import * as T from 'three'
import {sites,home,R, rugged} from './sim.mjs'
import {radius,ore,hash} from './geology.mjs'
import {unload} from './projects.mjs'
import * as M from './models.mjs'
import {makeBot,pedestal} from './bot.mjs'

const up=new T.Vector3(0,1,0), rnd=M.random(478)
const vec=()=>new T.Vector3()
function anchor(v,r=radius(v)){
  const g=new T.Group()
  g.position.copy(v).multiplyScalar(r)
  g.quaternion.setFromUnitVectors(up,v)
  return g
}
function sphere(){
  const geo=new T.IcosahedronGeometry(R,58)
  const pos=geo.attributes.position, color=new T.BufferAttribute(new Float32Array(pos.count*3),3)
  const paints=sites.map(()=>[])
  const palette=a=>a.map(c=>new T.Color(c))
  const sand=palette([0xb66945,0xc68056,0xda965f,0xe6a66f])
  const ash=palette([0x615263,0x806879,0x92767d,0xaf8984])
  const shelf=palette([0x478384,0x679997,0x86afa0,0xacc2a2])
  const grass=palette([0x338458,0x5ca345,0x87bf47,0x9ccd4c])
  const v=vec(),p=vec()
  for(let i=0;i<pos.count;i+=3){
    v.set(0,0,0)
    for(let k=i;k<i+3;k++){
      p.fromBufferAttribute(pos,k).normalize()
      v.add(p);p.multiplyScalar(radius(p));pos.setXYZ(k,p.x,p.y,p.z)
    }
    v.normalize()
    let id=0,best=-2
    for(let j=0;j<sites.length;j++){
      const d=v.dot(sites[j])
      if(d>best){best=d;id=j}
    }
    const band=.85*Math.sin(radius(v)*2.65+v.x*12+v.y*9)
    const shade=T.MathUtils.clamp(Math.floor(1.3+band+rnd()*1.8),0,3)
    const base=(v.z>.99978?grass:[sand,ash,shelf][ore(v)])[shade]
    for(let k=i;k<i+3;k++)color.setXYZ(k,base.r,base.g,base.b)
    paints[id].push({i,base,green:grass[shade],distance:Math.acos(best)})
  }
  geo.setAttribute('color',color)
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true}))
  mesh.receiveShadow=true
  const c=new T.Color()
  function grow(id,f){
    for(const {i,base,green,distance} of paints[id]){
      c.copy(base).lerp(green,f===1?1:T.MathUtils.clamp((f-distance*5)*3,0,1))
      for(let k=i;k<i+3;k++)color.setXYZ(k,c.r,c.g,c.b)
    }
    color.needsUpdate=true
  }
  return {mesh,grow}
}
function lights(scene){
  const sun=new T.DirectionalLight(0xffebce,2.38)
  sun.position.set(-16,23,19)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:90})
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.normalBias=.026
  sun.shadow.bias=-.0002
  const rim=new T.DirectionalLight(0xa6eaff,2.9)
  rim.position.set(6,5,-11)
  scene.add(new T.HemisphereLight(0xfffaff,0xcca5ab,1.58),sun,rim,sun.target)
  return sun
}
export function createWorld(canvas,state){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.15,1500)
  const planet=new T.Group()
  scene.add(planet)
  const sun=lights(scene)
  sun.position.z+=R;sun.target.position.z=R
  const ground=sphere()
  planet.add(ground.mesh)
  const base=anchor(home)
  base.scale.setScalar(1.37)
  base.add(M.station())
  planet.add(base)
  const debris=Array.from({length:12},(_,i)=>M.junk(i))
  const trees=Array.from({length:9},(_,i)=>M.grove(i))
  const rocks=Array.from({length:9},(_,i)=>M.outcrop(i%3,i))
  const formations=Array.from({length:3},(_,i)=>M.tuft(i))
  const drones=[M.builder(),M.builder(0x916eff)]
  planet.add(...drones)
  const towers=[]
  const prefabs=Object.fromEntries(['mine','depot','garden'].map(t=>[t,M.foundation(t)]))
  const ring=(r,c)=>new T.Mesh(new T.TorusGeometry(r,.052,5,28),new T.MeshBasicMaterial({color:c}))
  const seedRing=ring(.69,0xbaff6d),buried=ring(1,0x53e8ff)
  const tiles=sites.map((v,i)=>{
    const g=anchor(v),pile=debris[Math.floor(hash(i,75)*12)].clone(),tree=trees[i%9].clone()
    const wreck=debris[0].clone(),mark=seedRing.clone(),signal=buried.clone()
    const factor=Math.min(3,1+Math.sqrt(i)*.15)
    wreck.scale.setScalar(2.12)
    pile.rotation.y=hash(i,18)*6.28
    pile.scale.setScalar(Math.min(1.65,factor))
    mark.rotation.x=signal.rotation.x=Math.PI/2
    mark.position.y=signal.position.y=.14
    // Estimate the tangent plane for markers on sloping terrain.
    const tangent=vec().crossVectors(v,up).normalize(),side=vec().crossVectors(v,tangent)
    const gradient=axis=>radius(v.clone().addScaledVector(axis,.005).normalize())-radius(v.clone().addScaledVector(axis,-.005).normalize())
    const normal=v.clone().addScaledVector(tangent,-gradient(tangent)).addScaledVector(side,-gradient(side)).normalize()
    const offset=new T.Quaternion().setFromUnitVectors(up,normal.applyQuaternion(g.quaternion.clone().invert()))
    for(const disc of [mark,signal])disc.quaternion.premultiply(offset)
    g.add(pile,tree,wreck,mark,signal)
    planet.add(g)
    return {g,pile,tree,wreck,mark,signal,factor,age:-1}
  })
  // Batch scattered rock formations, sharing geometry and material per variant.
  const clusters=[]
  const samples=[...rocks,...formations].map(()=>[])
  const scatter=M.random(state.seed)
  for(let j=0;j<3200;j++){
    const near=j<670, az=scatter()*6.28
    const v=vec().setFromSphericalCoords(1,Math.acos(scatter()*2-1),az)
    if(near){
      const a=.035+scatter()**1.45*.39
      v.set(Math.sin(a)*Math.cos(az),Math.sin(a)*Math.sin(az),Math.cos(a))
    }
    const decor=near&&scatter()<.82
    const scale=decor?.44+scatter()*1.25:(near?.25:1.04)+scatter()**2*(near?1.9:3.85)
    if(sites.some(s=>s.dot(v)>Math.cos((1.45+scale*.96)/R)))continue
    const g=anchor(v,radius(v)-.04)
    g.rotateY(scatter()*6.28)
    g.scale.setScalar(scale)
    g.updateMatrix()
    samples[(decor?9:ore(v))+3*(decor?0:Math.floor(scatter()*3))+(decor?j%3:0)].push({v,matrix:g.matrix})
  }
  ;[...rocks,...formations].forEach((rock,i)=>{
    const entries=samples[i]
    const batch=new T.InstancedMesh(rock.geometry,rock.material,entries.length)
    batch.receiveShadow=true;batch.castShadow=true
    batch.frustumCulled=false
    clusters.push({batch,entries})
    planet.add(batch)
  })
  // Local pollinators share a single draw call for both flapping wings.
  const wings=new T.InstancedMesh(new T.CircleGeometry(.131,5),new T.MeshBasicMaterial({side:T.DoubleSide,color:0xffe569}),96)
  const wing=new T.Object3D()
  wings.frustumCulled=false
  planet.add(wings)
  const pointer=ring(1.94,0xffed5c)
  pointer.rotation.x=Math.PI/2
  pointer.position.y=.27
  const bots=[],botGeo=new T.IcosahedronGeometry(1.13)
  const botColors={}
  for(const [role,color] of Object.entries({grab:0xffae30,leaf:0xbaff57,drill:0xff5523,scan:0x42c8ff}))
    botColors[role]=new T.MeshBasicMaterial({color})
  const initial=new T.Quaternion().setFromEuler(new T.Euler(.022,-.003,0))
  planet.quaternion.copy(initial)
  let height=36,dist=380,focus=null,watch=-1,editing=false
  const bench=new T.Scene(),lens=new T.PerspectiveCamera(31,1,.1,80)
  lights(bench)
  const turntable=pedestal()
  bench.add(turntable)
  let sample,spin=-.59,opened=0
  function preview(kit){
    flyIn=0
    if(sample)turntable.remove(sample)
    sample=makeBot(kit)
    turntable.add(sample)
    opened=performance.now()
    editing=true
    resize()
  }
  function resize(){
    const w=innerWidth,h=innerHeight
    camera.aspect=w/h
    const px=Math.min(.403*w,(h-(h<520?123:w<741?288:232))*.405)
    dist=R*(Math.hypot(1,h/(2*Math.tan(Math.PI/10)*Math.max(px,75)))-1)
    camera.setViewOffset(w,h,0,h<520?13:30,w,h)
    const ratio=Math.min(devicePixelRatio,1.55)
    if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){
      renderer.setPixelRatio(ratio)
      renderer.setSize(w,h,false)
    }
    if(editing){
      const a=document.getElementById('stage').getBoundingClientRect()
      const d=Math.max(6.25,7.25*a.height/a.width)
      lens.aspect=w/h
      lens.position.set(0,1.08+d*.36,d)
      lens.lookAt(0,1.08,0)
      lens.setViewOffset(a.width,a.height,a.left*-1,a.top*-1,w,h)
    }
  }
  addEventListener('resize',resize)
  resize()
  function rotate(dx,dy){
    if(editing){spin+=dx*.015;return}
    flyIn=0;focus=null;watch=-1
    const speed=height*.65/(R*innerHeight)
    planet.quaternion.premultiply(new T.Quaternion().setFromEuler(new T.Euler(dy*speed,dx*speed,0))).normalize()
  }
  function magnify(ratio){height=T.MathUtils.clamp(height/ratio,10,dist*1.15)}
  function center(){height=36;focus=initial;watch=-1}
  function globe(){height=dist;focus=null;watch=-1}
  function track(n){watch=(watch+1)%n;height=13;focus=null;return watch}
  function follow(v){watch=-1;focus=new T.Quaternion().setFromUnitVectors(v,home);height=28}
  function pick(x,y){
    const ray=new T.Raycaster()
    ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera)
    const p=ray.intersectObject(ground.mesh,false)[0]?.point
    if(!p)return -1
    planet.worldToLocal(p).normalize()
    let best=Math.cos(Math.min(.13,.027+height*.00027)),id=-1
    sites.forEach((v,i)=>{if(v.dot(p)>best){best=v.dot(p);id=i}})
    return id
  }
  let flyIn=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1
  const basis=new T.Matrix4(),right=vec(),forward=vec(),view=vec()
  function render(s,time,dt){
    if(editing){
      turntable.rotation.y=spin
      sample.userData.update(time,false)
      sample.position.y+=.36*Math.max(0,1-(performance.now()-opened)/250)**2
      renderer.render(bench,lens)
      return
    }
    if(watch>=0||focus||height!==36)flyIn=0
    flyIn=Math.max(0,flyIn-dt*.56)
    const range=height+flyIn**3*(dist-height)
    if(watch>=0){
      const now=s.bots[watch].p.clone().applyQuaternion(planet.quaternion)
      const aim=home
      const change=new T.Quaternion().setFromUnitVectors(now,aim)
      planet.quaternion.premultiply(new T.Quaternion().slerp(change,1-Math.exp(-dt*21))).normalize()
    }
    if(focus)planet.quaternion.slerp(focus,1-Math.exp(-dt*9))
    view.copy(home).applyQuaternion(planet.quaternion.clone().invert())
    const tilt=(watch<0?.69:.92)*T.MathUtils.clamp((87-range)/48,0,1)
    camera.rotation.x=tilt
    camera.position.set(0,-range*Math.sin(tilt),radius(view)+range*Math.cos(tilt))
    sun.position.z=radius(view)+19;sun.target.position.z=radius(view)
    const threshold=Math.max(R/(R+range)-.074,Math.cos(Math.min(1.7,.22+range*.009)))
    for(const {batch,entries} of clusters){
      let n=0
      for(const entry of entries)if(entry.v.dot(view)>threshold)batch.setMatrixAt(n++,entry.matrix)
      batch.count=n
      batch.instanceMatrix.needsUpdate=true
    }
    for(const a of s.buildings){
      const tile=tiles[a.id]
      if(!towers[a.id]){
        const blocks=prefabs[a.type].map(m=>m.clone())
        tile.g.add(...blocks)
        towers[a.id]=blocks
      }
      towers[a.id].forEach((m,j)=>m.visible=a.stage>j)
    }
    drones.forEach((drone,i)=>{
      drone.visible=!!s.tech.hangar&&!!s.drones[i]
      if(!drone.visible)return
      const d=s.drones[i],task=s.buildings.find(o=>o.stage<3&&o.worker===i)
      const altitude=4.26+Math.sin(time*5)*.11
      drone.position.copy(d.p).multiplyScalar(radius(d.p)+altitude)
      drone.quaternion.setFromUnitVectors(up,d.p)
      if(!task&&!d.returning)drone.position.x+=i?-2.6:2.6
      drone.userData.update(time,!!task&&!d.returning&&!d.weld,d.weld>0,altitude-.28-(task?.stage??0)*.62)
    })
    let insects=0
    tiles.forEach(({g,pile,tree,age,wreck,mark,signal,factor},i)=>{
      const l=s.land[i],f=l.state==='green'?1:l.age/3
      g.visible=sites[i].dot(view)>threshold
      if(f!==age){
        tree.scale.setScalar(factor*Math.min(1,f*1.4))
        if(f||age>0)ground.grow(i,f)
        tiles[i].age=f
      }
      if(!g.visible)return
      mark.visible=l.state==='clear'
      signal.visible=l.state==='buried'
      signal.position.y=.18+.11*Math.sin(time*4)
      wreck.visible=l.state==='wreck'
      pile.visible=l.state==='junk'
      tree.visible=f>0&&!towers[i]
      if(tree.visible&&insects<96&&range<60&&sites[i].dot(view)>.975){
        for(let j=0;j<2;j++){
          const a=time*1.25+i*21+j*3
          for(const k of [-1,1]){
            wing.position.set(Math.sin(a)*1.75+k*.096,1.44+.48*Math.sin(a*1.8),Math.cos(a)*1.73)
            wing.rotation.set(-1.1,k*Math.sin(22*time+i)*.85,.3)
            wing.scale.set(.91,1.35,1)
            wing.updateMatrix()
            wings.setMatrixAt(insects++,wing.matrix.premultiply(g.matrix))
          }
        }
      }
      if(s.priority===i && pointer.parent!==g)g.add(pointer)
    })
    wings.count=insects;wings.instanceMatrix.needsUpdate=true
    pointer.visible=s.priority>=0 && pointer.parent===tiles[s.priority].g
    pointer.scale.setScalar(1+Math.sin(time*5)*.07)
    s.bots.forEach((b,i)=>{
      if(bots[i]?.kit!==b.kit){
        if(bots[i])planet.remove(bots[i].g)
        const g=new T.Group(),model=makeBot(b.kit,false),cargo=debris[5].clone()
        const marker=new T.Mesh(botGeo,botColors[b.kit[2]])
        marker.position.y=1
        g.add(marker)
        cargo.scale.setScalar(.54);cargo.position.set(0,.89,-.97)
        g.add(model,cargo);planet.add(g)
        bots[i]={g,cargo,model,marker,kit:b.kit}
      }
      const {g,model,cargo,marker}=bots[i],p=b.p
      g.visible=p.dot(view)>threshold
      if(!g.visible)return
      let dest=b.job==='out'?sites[b.id]:unload(s,b)
      if(b.job==='idle'||p.dot(dest)>.9999999)dest=up
      right.crossVectors(p,dest).normalize()
      forward.crossVectors(right,p).normalize()
      g.quaternion.setFromRotationMatrix(basis.makeBasis(right,p,forward))
      g.position.copy(p).multiplyScalar(radius(p)+.04)
      if(b.job==='idle'&&p.z>.99999){
        const angle=i*2.39996
        g.position.set(Math.sin(angle)*3,Math.cos(angle)*3,R)
      }
      marker.visible=range>90||p.dot(view)<.96
      model.visible=!marker.visible
      if(model.visible)model.userData.update(time+i,b.job!=='idle'&&b.wait<=0)
      cargo.position.y=model.position.y+(b.kit[1]==='legs'?1.5:1)
      cargo.visible=model.visible&&b.job==='back'
    })
    renderer.render(scene,camera)
  }
  return {render,rotate,center,pick,magnify,follow,track,globe,preview,close:()=>{editing=false},watching:()=>watch>=0}
}
