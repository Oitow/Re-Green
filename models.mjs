import * as T from 'three'
const cube=new T.BoxGeometry(), stone=new T.DodecahedronGeometry(1), gem=new T.IcosahedronGeometry(1)
const ring=new T.TorusGeometry(.78,.22,6,14), barrel=new T.CylinderGeometry(1,1,1,12)
const cone=new T.ConeGeometry(1,1,8)
const mat=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.82})
const ink=0x203142, white=0xfff6df, orange=0xff9023, teal=0x43f8eb, grey=0x8497a7
export function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
// Bake the colored parts into one draw call per moving model.
export function model(make){
  const pos=[],rgb=[],v=new T.Vector3(),m=new T.Matrix4(),color=new T.Color()
  function part(shape,c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){
    color.set(c)
    m.makeRotationFromEuler(new T.Euler(rx,ry,rz)).scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
    const p=shape.attributes.position
    for(let i=0;i<(shape.index?.count??p.count);i++){
      v.fromBufferAttribute(p,shape.index?shape.index.getX(i):i).applyMatrix4(m)
      pos.push(v.x,v.y,v.z)
      rgb.push(color.r,color.g,color.b)
    }
  }
  make(part,part.bind(null,cube),part.bind(null,barrel))
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,mat)
  mesh.castShadow=mesh.receiveShadow=true
  return mesh
}
export function station(){
  return model((p,b,c)=>{
    c(ink,0,.03,0,1.14,.27,1.14)
    c(grey,0,.19,0,1.02,.16,1.02)
    c(white,0,.55,0,.87,.7,.87)
    c(orange,0,.9,0,.93,.18,.93)
    c(white,0,1,0,.77,.13,.77)
    c(ink,0,1.12,0,.54,.15,.54)
    c(teal,0,1.22,0,.45,.08,.45)
    b(ink,0,.45,.84,.83,.65,.16)
    for(let i=-1;i<=1;i++)b(teal,i*.22,.64,.94,.13,.08,.05)
    b(grey,0,.12,1.13,.77,.08,.55,.3)
    for(const k of [-1,1]){
      b(ink,k*1.04,.68,0,.8,.12,.15)
      b(white,k*1.44,.8,0,.94,.1,1.52,.24)
      for(let j=0;j<4;j++)for(let i=0;i<2;i++)
        b(0x3461a4,k*(1.22+i*.44),.87-(j-1.5)*.084,(j-1.5)*.35,.4,.055,.32,.24)
    }
    c(ink,-.52,1.44,-.15,.048,1.2,.048)
    p(stone,orange,-.52,2.06,-.15,.12)
    b(orange,-.23,1.82,-.15,.56,.31,.05)
    b(white,-.24,1.82,-.115,.1,.22,.02)
  })
}
export function junk(i){
  const r=random(813+i*110)
  return model((p,b,c)=>{
    const rust=[0xb44726,0xed7134,0x9b4531,0xd3652f][i%4]
    for(let j=0;j<8;j++){
      const a=r()*6.28, d=r()*.85
      p(gem,[0x485261,0x956553,rust,grey][j%4],Math.cos(a)*d,.13,Math.sin(a)*d,.18+r()*.4,.16+r()*.24,.32,0,a,.3)
    }
    if(i%3===0){
      b(rust,.1,.5,0,1.35,.7,.77,.1,.25,.19)
      b(ink,.2,.9,0,.78,.48,.68,.1,.25,.19)
      b(rust,.16,1.15,0,.89,.12,.82,.1,.25,.19)
      for(const x of [-.38,.47])p(ring,ink,x,.3,.47-x*.22,.27)
    }else{
      const tilt=i%2?.33:-.45
      c(rust,-.26,.55,0,.39,1.05,.39,0,0,tilt)
      for(const h of [-.34,.34])c(ink,-.26-h*Math.sin(tilt),.55+h*Math.cos(tilt),0,.41,.08,.41,0,0,tilt)
      c(0xffbf56,-.26,.55,0,.4,.14,.4,0,0,tilt)
      b(grey,.43,.45,.06,.65,.64,.68,.2,.44,-.3)
      p(ring,ink,.45,.51,.44,.43,.43,.43,-.46,.32)
    }
    if(i%4===0){
      b(ink,-.54,.9,-.22,.21,2.1,.2,0,0,.23)
      b(rust,-.69,1.64,-.22,1.14,.14,.16,0,0,.23)
      b(grey,.22,.87,-.36,.21,1.8,.26,0,0,-.55)
    }
  })
}
export function grove(i){
  const r=random(i*364+566)
  return model((p,b,c)=>{
    for(let j=0;j<4;j++){
      const x=j===0?0:Math.cos(j*2.1)*.92,z=j===0?0:Math.sin(j*2.1)*.92
      const h=j===0?1.12+r()*.38:.38+r()*.47
      c(0x684635,x,.38*h,z,.105*h,1.1*h,.105*h)
      if(i%3===0){
        p(stone,0x33964f,x,1.06*h,z,.68*h,.7*h,.68*h)
        p(stone,0x95d83e,x+.12,1.45*h,z,.51*h,.52*h,.5*h)
      }else{
        for(let l=0;l<3;l++){
          const w=(.59-l*.11)*h
          p(cone,[0x117956,0x37ad53,0x9ddb42][l],x,(.85+l*.38)*h,z,w,1.05*h,w)
        }
      }
    }
    for(let j=0;j<18;j++){
      const a=r()*6.28,d=.68+r()*.84
      p(gem,[0x9cdb44,0x54a639,0xffcb45,0xfff6cb][j%4],Math.cos(a)*d,.07,Math.sin(a)*d,.12,.21,.12)
    }
  })
}
export function rocks(i){
  const r=random(725+i*444)
  return model((p,b)=>{
    for(let j=0;j<6;j++){
      const h=j===0?.34+r()*.96:r()*.48
      p(stone,[0x965840,0xcd7951,0xed9963,0x9b6150][j%4],r()-.5,h*.25,r()-.5,.13+h*.32,h,.18+h*.22,r()*.3,r(),r()*.4)
    }
    if(i%4===1){
      b(0x583937,0,.58,0,.14,1.4,.15,0,0,.14)
      b(0x583937,.18,.83,0,.12,.75,.13,0,0,-.91)
      b(0x583937,-.23,1.16,0,.1,.7,.11,0,0,.71)
    }
  })
}

export function outcrop(type,i){
  const r=random(i*734+495)
  const tones=[[0x884433,0xbc6344,0xe68c55,0xffbb73],[0x343448,0x514761,0x74617a,0xa58d89],[0x346170,0x498685,0x61dcd3,0xbcfff0]][type]
  return model((p,b,c)=>{
    for(let j=0;j<5;j++){
      const angle=r()*6.28, d=j===0?0:r()*.9
      const x=Math.cos(angle)*d,z=Math.sin(angle)*d,h=j===0?1.3+r():.22+r()
      if(type===2){
        const tilt=x*.5
        c(tones[1+j%2],x,h*.34,z,.18,h*.94,.18,0,0,tilt)
        p(cone,tones[3],x-h*.47*Math.sin(tilt),h*.34+h*.47*Math.cos(tilt),z,.185,.38,.185,0,0,tilt)
      }else if(type===1){
        c(tones[j%2],x,h*.38,z,.36,h,.36,.09,angle,.09)
        c(tones[2],x-.04*h,h*.89,z+.04*h,.36,.065,.36,.09,angle,.09)
      }else{
        for(let l=0;l<4;l++){
          const w=(.36+h*.21)*(1-l*.09)
          p(stone,tones[l],x+l*.037,h*(l*.215+.04),z,w,.22*h,w*.83,0,angle,.06)
        }
      }
    }
  })
}
export function tuft(seed){
  const r=random(73+seed*457)
  return model((p,b,c)=>{
    for(let j=0;j<12;j++){
      const a=r()*6.28,d=r()*.86,x=Math.sin(a)*d,z=Math.cos(a)*d
      if(j<5)p(gem,[0x744838,0xb87747,0xffbe7d][j%3],x,.016,z,.085+r()*.13,.09,.13)
      else p(cone,[0xc88442,0xebae57,0xffda7b][j%3],x,.1,z,.062,.27+r()*.52,.06,z,0,x)
    }
  })
}
export function foundation(type){
  const accent={depot:orange,mine:teal,garden:0xb8fa51}[type]
  return [
    model((p,b,c)=>{
      c(ink,0,.04,0,1.27,.42,1.27)
      c(grey,0,.29,0,1.13,.14,1.13)
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4
        b(accent,Math.sin(a)*1.13,.315,Math.cos(a)*1.13,.38,.12,.17,0,a)
      }
    }),
    model((p,b,c)=>{
      if(type==='garden'){
        p(stone,0x308460,0,.72,0,.86,.81,.86)
        p(stone,0x72cf45,.16,1.17,.09,.63,.54,.63)
      }else if(type==='mine'){
        c(ink,0,1.05,0,.41,1.47,.41)
        for(let j=0;j<5;j++)c(j%2?teal:grey,0,.64+j*.26,0,.5,.122,.5)
      }else{
        b(white,0,.84,0,1.44,.95,1.31)
        b(ink,0,.78,.681,.83,.84,.098)
        for(let i=0;i<3;i++)b(grey,0,.64+i*.18,.746,.72,.066,.05)
      }
      for(const k of [-1,1])for(const j of [-1,1])
        b(grey,.64*k,1.02,.58*j,.125,1.4,.125,0,0,k*(type==='mine'?.32:.04))
    }),
    model((p,b,c)=>{
      const h=type==='mine'?1.81:1.55
      c(ink,0,h,0,.98,.17,.98)
      c(accent,0,h+.14,0,.87,.13,.87)
      c(white,0,h+.26,0,.76,.12,.76)
      if(type==='garden'){
        p(stone,0x89e850,0,2.1,0,.33,.39,.33)
        for(const k of [-1,1])p(stone,0xa6ec46,k*.35,2.12,0,.42,.14,.23,0,0,k*.46)
      }else{
        c(ink,0,h+.74,0,.08,.92,.08)
        if(type==='mine')p(ring,teal,0,h+.83,0,.48)
        else b(orange,.31,h+1.01,0,.59,.37,.056)
        p(gem,accent,0,h+1.22,0,.13)
      }
    })
  ]
}
export function builder(accent=orange){
  const rig=new T.Group()
  const hull=model((p,b,c)=>{
    b(accent,0,0,0,1.16,.52,.9)
    b(white,0,.24,0,.88,.18,.81)
    b(ink,0,0,.456,.93,.35,.08)
    for(const k of [-1,1]){
      b(teal,k*.23,.02,.51,.096,.18,.04)
      b(ink,k*.42,-.45,0,.132,.52,.17,0,0,k*.2)
      b(orange,k*.424,-.675,0,.29,.12,.23)
      for(const j of [-1,1]){
        b(grey,k*.65,.07,j*.43,.78,.15,.13,0,-k*j*.6)
        c(ink,k*.96,.17,j*.68,.203,.28,.203)
        c(teal,k*.96,.294,j*.68,.17,.068,.17)
      }
    }
  })
  rig.add(hull)
  const prop=model((p,b)=>b(white,0,0,0,1.18,.042,.12))
  const fans=[]
  for(const k of [-1,1])for(const j of [-1,1]){
    const f=prop.clone()
    f.position.set(k*.96,.36,j*.68);fans.push(f);rig.add(f)
  }
  const crate=model((p,b)=>{
    b(ink,0,-.86,0,.78,.46,.64)
    for(const k of [-1,1])b(orange,k*.22,-.86,0,.1,.49,.69)
  })
  const beam=new T.Mesh(new T.CylinderGeometry(.036,.065,1,6),new T.MeshBasicMaterial({color:0x8affe7}))
  const spark=new T.Mesh(new T.IcosahedronGeometry(.15),new T.MeshBasicMaterial({color:0xffffac}))
  rig.add(crate,beam,spark)
  rig.userData.update=(time,carrying,welding,height)=>{
    fans.forEach((f,i)=>f.rotation.y=time*31*(i%2?1:-1))
    crate.visible=carrying;beam.visible=spark.visible=welding
    beam.position.y=-height*.5;beam.scale.y=height
    spark.position.y=-height;spark.scale.setScalar(1+Math.sin(time*39)*.48)
  }
  return rig
}
