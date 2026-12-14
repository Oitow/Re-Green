import * as T from 'three'
import {sites,home,R, rugged} from './sim.mjs'
import {terrain} from './terrain.mjs'
import {salvageMesh} from './salvage.mjs'
import {radius,ore,hash,normalAt,regions,perRegion,craters} from './geology.mjs'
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
function lights(scene){
  const sun=new T.DirectionalLight(0xffebce,2.38)
  sun.position.set(-16,23,19)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:90})
  sun.shadow.camera.updateProjectionMatrix()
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
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.28,24000)
  const planet=new T.Group()
  scene.add(planet)
  const sun=lights(scene)
  sun.position.z+=R;sun.target.position.z=R
  const ground=terrain()
  planet.add(ground.mesh)
  const base=anchor(home)
  base.scale.setScalar(1.37)
  base.add(M.station())
  planet.add(base)
  const cargoModel=salvageMesh('parts',0)
  const trees=Array.from({length:9},(_,i)=>M.grove(i))
  const rocks=Array.from({length:9},(_,i)=>M.outcrop(i%3,i))
  const formations=Array.from({length:3},(_,i)=>M.tuft(i))
  const drones=[M.builder(),M.builder(0x916eff)]
  planet.add(...drones)
  const towers=[]
  const prefabs=Object.fromEntries(['mine','depot','garden'].map(t=>[t,M.foundation(t)]))
  const ring=(r,c)=>new T.Mesh(new T.TorusGeometry(r,.052,5,28),new T.MeshBasicMaterial({color:c}))
  const seedRing=ring(.69,0xbaff6d),buried=ring(1,0x53e8ff)
  const tiles=new Array(sites.length)
  const hits=[]
  function ensureTile(i){
    if(tiles[i])return tiles[i]
    const v=sites[i],g=anchor(v),tree=trees[i%9].clone()
    const mark=seedRing.clone(),signal=buried.clone()
    const factor=1+hash(i,16)*1.25
    mark.rotation.x=signal.rotation.x=Math.PI/2
    mark.position.y=signal.position.y=.185
    const normal=normalAt(v)
    const offset=new T.Quaternion().setFromUnitVectors(up,normal.applyQuaternion(g.quaternion.clone().invert()))
    for(const disc of [mark,signal])disc.quaternion.premultiply(offset)
    g.add(tree,mark,signal)
    planet.add(g)
    return tiles[i]={g,tree,mark,signal,factor,offset}
  }
  const beacons=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial(),regions.length)
  const pin=new T.Object3D(),gold=new T.Color(0xffcd6b),mint=new T.Color(0x9dff90)
  beacons.frustumCulled=false
  planet.add(beacons)
  // Batch scattered rock formations, sharing geometry and material per variant.
  const clusters=[]
  const samples=[...rocks,...formations].map(()=>[])
  const scatter=M.random(state.seed)
  for(let n=0;n<regions.length;n++){
    const center=regions[n],a=vec().crossVectors(up,center).normalize(),b=vec().crossVectors(center,a)
    for(let j=0;j<(n===0?550:120);j++){
      const az=scatter()*6.28,d=(3.3+scatter()**1.25*(n?86:57))/R
      const v=center.clone().addScaledVector(a,d*Math.sin(az)).addScaledVector(b,d*Math.cos(az)).normalize()
      const decor=scatter()<.73
      const scale=decor?.44+scatter()*1.25:.25+scatter()**2*2.35
      let close=false
      for(let i=n*perRegion;i<(n+1)*perRegion;i++){
        const w=state.land[i]
        if(sites[i].dot(v)>Math.cos(((w.kind==='tower'||w.kind==='rig'?5:1.55)+scale*.96)/R)){close=true;break}
      }
      if(close)continue
      const g=anchor(v,radius(v)-.04)
      g.rotateY(scatter()*6.28)
      g.scale.setScalar(scale)
      g.updateMatrix()
      samples[decor?9+j%3:ore(v)+3*Math.floor(scatter()*3)].push({v,matrix:g.matrix})
    }
  }
  // Shattered blocks along the impact rims.
  for(const {p,width} of craters){
    const a=vec().crossVectors(up,p).normalize(),b=vec().crossVectors(p,a)
    for(let j=0;j<52;j++){
      const az=scatter()*6.28,d=(.86+.44*scatter())*width/R
      const v=p.clone().addScaledVector(a,d*Math.sin(az)).addScaledVector(b,d*Math.cos(az)).normalize()
      if(v.distanceTo(sites[23])*R<5.4)continue
      const g=anchor(v,radius(v)-.22)
      g.rotateY(scatter()*6.28)
      g.scale.setScalar((.22+scatter()**3*1.52)*width/48)
      g.updateMatrix()
      samples[j%3*3+(j%4===0?0:1)].push({v,matrix:g.matrix})
    }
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
  const initial=new T.Quaternion().setFromEuler(new T.Euler(.0022,-.0003,0))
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
  function center(){framing=0;follow(home,36);focus=initial}
  function globe(){framing=0;flyIn=0;height=dist;focus=null;watch=-1}
  function track(n){watch=(watch+1)%n;height=13;focus=null;return watch}
  let framing=0
  function follow(v,distance=28,lift=0){
    flyIn=0;watch=-1;focus=new T.Quaternion().setFromUnitVectors(v,home)
    height=distance;framing=lift
    planet.quaternion.copy(focus)
  }
  function pick(x,y){
    const ray=new T.Raycaster()
    ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera)
    const terrainHit=ground.pick(ray)
    const hit=ray.intersectObjects(hits,false)[0]
    const limit=terrainHit?terrainHit.distanceTo(camera.position):Infinity
    if(hit&&hit.distance<limit)return hit.object.userData.site
    // A fingertip between open girders should still select the ruin.
    let nearest=limit,selected=-1
    const box=new T.Box3(),inverse=new T.Matrix4(),localRay=new T.Ray(),point=vec()
    for(const m of hits){
      const id=m.userData.site
      if(state.land[id].state!=='wreck')continue
      inverse.copy(m.matrixWorld).invert()
      localRay.copy(ray.ray).applyMatrix4(inverse)
      box.copy(m.geometry.boundingBox).expandByScalar(.35)
      if(!localRay.intersectBox(box,point))continue
      const d=point.applyMatrix4(m.matrixWorld).distanceTo(camera.position)
      if(d<nearest){nearest=d;selected=id}
    }
    if(selected>=0)return selected
    const p=terrainHit
    if(!p)return -1
    planet.worldToLocal(p).normalize()
    if(height>350&&!focus){
      let zone=0
      regions.forEach((v,i)=>{if(v.dot(p)>regions[zone].dot(p))zone=i})
      follow(regions[zone],105)
      return -1
    }
    let best=Math.cos(Math.min(.013,(1.4+height*.022)/R)),id=-1
    sites.forEach((v,i)=>{if(v.dot(p)>best){best=v.dot(p);id=i}})
    return id
  }
  let flyIn=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1
  const basis=new T.Matrix4(),right=vec(),forward=vec(),view=vec()
  const lastView=vec()
  let lastRange=-1
  function render(s,time,dt){
    if(editing){
      turntable.rotation.y=spin
      sample.userData.update(time,false)
      sample.position.y+=.36*Math.max(0,1-(performance.now()-opened)/250)**2
      renderer.render(bench,lens)
      return
    }
    if(watch>=0||focus||height!==36)flyIn=0
    flyIn=Math.max(0,flyIn-dt*.48)
    const range=height*(dist/height)**flyIn
    if(watch>=0){
      const now=s.bots[watch].p.clone().applyQuaternion(planet.quaternion)
      const aim=home
      const change=new T.Quaternion().setFromUnitVectors(now,aim)
      planet.quaternion.premultiply(new T.Quaternion().slerp(change,1-Math.exp(-dt*21))).normalize()
    }
    if(focus)planet.quaternion.slerp(focus,1-Math.exp(-dt*9))
    view.copy(home).applyQuaternion(planet.quaternion.clone().invert())
    const tilt=(watch<0?.82:.93)*T.MathUtils.clamp((540-range)/425,0,1)
    camera.rotation.x=tilt
    camera.position.set(0,-range*Math.sin(tilt),radius(view)+(focus?framing:0)+range*Math.cos(tilt))
    sun.position.z=radius(view)+19;sun.target.position.z=radius(view)
    const shifted=lastView.distanceToSquared(view)>1e-10||lastRange!==range
    if(shifted){lastView.copy(view);lastRange=range}
    ground.update(view,range,s,shifted)
    const threshold=Math.cos(Math.min(.38,(26+range*1.35)/R))
    const rockLimit=Math.cos(Math.min(.27,(15+range*1.28)/R))
    beacons.visible=range>350&&!focus
    if(beacons.visible){
      regions.forEach((v,i)=>{
        pin.position.copy(v).multiplyScalar(radius(v)+16)
        pin.scale.setScalar(3+range*.0021);pin.updateMatrix()
        beacons.setMatrixAt(i,pin.matrix)
        const done=s.land.slice(i*perRegion,(i+1)*perRegion).every(l=>l.state==='green')
        beacons.setColorAt(i,done?mint:gold)
      })
      beacons.instanceMatrix.needsUpdate=beacons.instanceColor.needsUpdate=true
    }
    if(shifted)for(const {batch,entries} of clusters){
      batch.visible=range<360
      if(!batch.visible)continue
      let n=0
      for(const entry of entries)if(entry.v.dot(view)>rockLimit)batch.setMatrixAt(n++,entry.matrix)
      batch.count=n
      batch.instanceMatrix.clearUpdateRanges()
      if(n)batch.instanceMatrix.addUpdateRange(0,n*16)
      batch.instanceMatrix.needsUpdate=true
    }
    for(const a of s.buildings){
      const tile=ensureTile(a.id)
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
    hits.length=0
    sites.forEach((v,i)=>{
      const l=s.land[i],f=l.state==='green'?1:l.age/3
      if(range>350||v.dot(view)<=threshold){
        if(tiles[i])tiles[i].g.visible=false
        return
      }
      const tile=ensureTile(i)
      const {g,tree,mark,signal,factor}=tile
      g.visible=true
      tree.scale.setScalar(factor*Math.min(1,f*1.4))
      const appearance=l.state==='wreck'?l.steps:l.state==='junk'?0:-1
      if(appearance!==tile.appearance){
        if(tile.pile)g.remove(tile.pile)
        tile.appearance=appearance
        tile.pile=null
        if(appearance>=0){
          const kind=l.state==='junk'&&['tower','rig','car'].includes(l.kind)?'parts':l.kind
          const m=salvageMesh(kind,Math.floor(hash(i,75)*4),l.steps/3)
          m.rotation.y=hash(i,18)*6.28
          if(kind!=='tower')m.quaternion.premultiply(tile.offset)
          if(kind==='parts')m.position.y=.07
          m.userData.site=i
          g.add(m);tile.pile=m
        }
      }
      if(tile.pile)hits.push(tile.pile)
      mark.visible=l.state==='clear'
      signal.visible=l.state==='buried'
      signal.position.y=.18+.11*Math.sin(time*4)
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
    pointer.visible=s.priority>=0 && pointer.parent===tiles[s.priority]?.g
    pointer.scale.setScalar((1+Math.sin(time*5)*.07)*(s.land[s.priority]?.state==='wreck'?2.6:1))
    s.bots.forEach((b,i)=>{
      if(bots[i]?.kit!==b.kit){
        if(bots[i])planet.remove(bots[i].g)
        const g=new T.Group(),model=makeBot(b.kit,false),cargo=cargoModel.clone()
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
      const normal=b.kit[1]==='rotor'||range>90?p:normalAt(p)
      right.crossVectors(p,dest).normalize()
      forward.crossVectors(right,normal).normalize()
      right.crossVectors(normal,forward).normalize()
      g.quaternion.setFromRotationMatrix(basis.makeBasis(right,normal,forward))
      g.position.copy(p).multiplyScalar(radius(p)+.04)
      if(b.job==='idle'&&p.z>.99999999){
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
  return {render,near:v=>v.dot(view)>.996,rotate,center,pick,magnify,follow,track,globe,preview,close:()=>{editing=false},watching:()=>watch>=0}
}
