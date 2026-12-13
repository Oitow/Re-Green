import * as T from 'three'
const black=0x172637,steel=0x617890,silver=0xb3c6d2,white=0xfff4dd,yellow=0xff9f23,cyan=0x4effef
const shells={grab:yellow,leaf:0x9dda35,scan:0x48cbff,drill:0xf16337}
const geometries=new Map(),materials=new Map(),pi=Math.PI
function geometry(shape,w,h,d){
  const key=[shape,w,h,d].join()
  if(!geometries.has(key)){
    let g
    if(shape==='box'){
      g=new T.BoxGeometry(w,h,d,5,5,5)
      const r=Math.min(w,h,d,.32)*.19, v=new T.Vector3(),p=g.attributes.position
      const max=new T.Vector3(w/2-r,h/2-r,d/2-r),min=max.clone().negate()
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i)
        const c=v.clone().clamp(min,max)
        v.sub(c).normalize().multiplyScalar(r).add(c)
        p.setXYZ(i,v.x,v.y,v.z)
      }
      g.computeVertexNormals()
    }else if(shape==='ball')g=new T.SphereGeometry(w,16,10)
    else g=new T.CylinderGeometry(w,d??w,h,20)
    geometries.set(key,g)
  }
  return geometries.get(key)
}
function group(parent,x=0,y=0,z=0){
  const g=new T.Group()
  parent.add(g);g.position.set(x,y,z);return g
}
function add(parent,shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.48,
    metalness:[steel,silver].includes(color)?.55:.12,emissive:color===cyan?0x17bbaa:0}))
  const m=new T.Mesh(geometry(shape,w,h,d),materials.get(color))
  m.position.set(x,y,z);m.rotation.set(rx,ry,rz)
  m.castShadow=m.receiveShadow=true
  parent.add(m);return m
}
const box=(g,...a)=>add(g,'box',...a),cyl=(g,...a)=>add(g,'cyl',...a)
const ball=(g,...a)=>add(g,'ball',...a)
export function makeBot([frame,drive,head,radio,power],detail=true){
  const rig=new T.Group(),chassis=group(rig),motor=group(rig),face=group(rig),antenna=group(rig),energy=group(rig)
  const shell=shells[head]??yellow, loaded=frame==='heavy',w=loaded?1.32:1.04
  const rotors=[],wheels=[],eyes=[],arms=[],legs=[]
  box(chassis,black,0,.39,0,w,.29,1.36)
  box(chassis,loaded?steel:white,0,.56,0,w+.06,.17,1.42)
  box(chassis,shell,0,.42,.714,.75,.13,.09)
  for(const k of [-1,1]){
    box(chassis,black,k*.43,.5,.715,.17,.18,.1)
    box(chassis,cyan,k*.43,.52,.77,.1,.06,.02)
    if(loaded)box(chassis,yellow,k*.61,.73,-.29,.17,.31,.77)
    const x=k*(w/2+.1)
    if(drive==='legs'){
      const hip=group(motor,k*.355,.91,0)
      const knee=group(hip,0,-.415,0),foot=group(knee,0,-.415,0)
      for(const joint of [hip,knee]){
        cyl(joint,black,0,0,0,.135,.27,.135,0,0,pi/2)
        cyl(joint,shell,.143*k,0,0,.092,.03,.092,0,0,pi/2)
        box(joint,steel,0,-.218,0,.142,.4,.148)
        box(joint,joint===hip?white:shell,0,-.21,.06,.198,.22,.11)
      }
      box(foot,black,0,-.012,.086,.41,.145,.55)
      box(foot,shell,0,.069,.17,.36,.098,.31)
      legs.push({hip,knee,foot,k})
      continue
    }
    if(drive==='track'){
      box(motor,black,x,.28,0,.34,.5,1.52)
      box(motor,steel,x,.32,0,.355,.28,1.38)
      if(detail)for(let j=-5;j<=5;j++)box(motor,0x354351,x,.506,j*.134,.36,.065,.076)
    }
    for(const z of drive==='track'?[-.49,0,.49]:[-.48,.48]){
      if(drive==='rotor'){
        const hub=group(motor,x*1.52,.62,z*1.52)
        box(hub,steel,-k*.23,0,-z*.32,.7,.14,.17,0,-k*z,0)
        cyl(hub,black,0,.07,0,.17,.23)
        cyl(hub,shell,0,.21,0,.11,.08)
        const prop=group(hub,0,.28,0)
        rotors.push(prop)
        for(let j=0;j<3;j++)box(prop,silver,Math.sin(j*2.094)*.25,0,Math.cos(j*2.094)*.25,.12,.032,.48,0,j*2.094)
      }else{
        const r=drive==='track'?.198:.32
        const wheel=group(motor,x,drive==='track'?.275:r,z)
        wheels.push(wheel)
        cyl(wheel,black,0,0,0,r,.33,r,0,0,pi/2)
        cyl(wheel,steel,k*.173,0,0,r*.7,.03,r*.7,0,0,pi/2)
        cyl(wheel,shell,k*.19,0,0,r*.43,.04,r*.43,0,0,pi/2)
        if(detail){
          cyl(wheel,black,k*.215,0,0,.052,.025,.052,0,0,pi/2)
          if(drive!=='track')for(let j=0;j<14;j++){
            const angle=pi*j/7
            box(wheel,0x303e4d,0,r*Math.sin(angle),r*Math.cos(angle),.34,.073,.047,-angle)
          }
        }
      }
    }
  }
  cyl(face,steel,0,.721,.18,.32,.21)
  box(face,shell,0,1.045,.18,1.12,.64,.82)
  box(face,white,0,1.05,.48,1.065,.556,.35)
  box(face,black,0,1.05,.593,.988,.48,.21)
  for(const k of [-1,1]){
    cyl(face,steel,k*.565,1.04,.18,.187,.11,.187,0,0,pi/2)
    cyl(face,silver,k*.627,1.04,.18,.115,.035,.115,0,0,pi/2)
    eyes.push(box(face,cyan,k*.215,1.065,.704,.097,.215,.035))
    if(detail)for(let i=0;i<3;i++)box(face,black,k*.561,.984,-.12+i*.055,.022,.13,.024,.18)
    if(head==='grab'){
      const arm=group(face,k*.44,.54,.66)
      arms.push(arm)
      box(arm,steel,0,0,.21,.115,.116,.48,-.18)
      cyl(arm,yellow,0,.036,.4,.106,.14)
      box(arm,silver,-k*.077,.038,.523,.104,.116,.32,0,-k*.66)
      box(arm,black,-k*.18,.04,.65,.14,.13,.085)
    }
  }
  if(head==='drill'){
    const drill=group(face,0,.54,.85)
    cyl(drill,steel,0,0,.3,.04,.84,.285,pi/2)
    for(let i=0;i<5;i++)cyl(drill,i%2?black:yellow,0,0,.14*i,.219-.038*i,.082,.26-.038*i,pi/2)
  }else if(head==='leaf'){
    cyl(face,0x376c39,0,1.46,.22,.038,.32)
    for(const k of [-1,1])ball(face,shell,k*.15,1.59,.22,.16).scale.set(1.25,.52,.67)
    box(face,0x47883c,0,.56,.77,.35,.21,.21)
    cyl(face,silver,0,.36,.83,.064,.23)
  }else if(head==='scan'){
    cyl(face,black,0,1.46,.2,.17,.23)
    cyl(face,cyan,0,1.52,.2,.19,.075)
    cyl(face,shell,0,1.61,.2,.21,.08)
  }
  cyl(antenna,steel,-.39,1.5,-.105,.034,.68)
  if(radio==='radar'){
    cyl(antenna,white,-.39,1.83,-.105,.27,.15,.087,1)
    ball(antenna,cyan,-.39,1.94,.07,.058)
  }else{
    cyl(antenna,black,-.432,1.87,-.105,.023,.24,.023,0,0,.36)
    ball(antenna,shell,-.477,1.98,-.105,.07)
  }
  box(energy,black,0,.81,-.49,.78,.4,.43)
  if(power==='solar'){
    box(energy,silver,0,1.089,-.559,.95,.066,.54,-.27)
    for(let i=-2;i<=2;i++)box(energy,0x2765bf,i*.182,1.13,-.559,.163,.035,.47,-.27)
  }else for(let i=-1;i<=1;i++)cyl(energy,i===0?cyan:yellow,i*.233,.89,-.59,.093,.37)
  rig.userData.update=(time,moving)=>{
    if(legs.length){
      const phase=time*11
      const lift=moving?.032*Math.sin(phase*2):.009*Math.sin(time*2)
      for(const m of [chassis,face,antenna,energy])m.position.y=.53+lift
      for(const {hip,knee,foot,k} of legs){
        const swing=moving?k*Math.sin(phase):0
        hip.position.y=.91+lift
        const reach=.77+lift-(moving?.19*Math.max(0,k*Math.cos(phase)):0)
        const z=swing*.246
        const bend=Math.acos(Math.min(1,Math.hypot(reach,z)/.83))
        hip.rotation.x=-Math.atan2(z,reach)-bend
        knee.rotation.x=bend*2
        foot.rotation.x=-hip.rotation.x-knee.rotation.x
      }
    }
    if(moving)for(const m of wheels)m.rotation.x=time*8
    for(const m of rotors)m.rotation.y=time*22
    for(const eye of eyes)eye.scale.y=time%3.8<.13?.12:1
    arms.forEach((arm,i)=>arm.rotation.y=(i?1:-1)*(.18*Math.sin(time*3)-.14))
    rig.position.y=drive==='rotor'?.63+.072*Math.sin(time*4):.02
  }
  ;[chassis,motor,face,antenna,energy].forEach((g,i)=>g.visible=!![frame,drive,head,radio,power][i])
  return rig
}
export function pedestal(){
  const p=new T.Group()
  cyl(p,black,0,-.17,0,1.69,.2,1.55)
  cyl(p,cyan,0,-.076,0,1.61,.046)
  cyl(p,steel,0,-.032,0,1.59,.07)
  cyl(p,0x283e51,0,.01,0,1.46,.03)
  for(let i=0;i<36;i++){
    const a=pi*i/18
    box(p,i%3?steel:cyan,1.39*Math.sin(a),.029,1.39*Math.cos(a),.025,.012,.09,0,a)
  }
  return p
}
