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
function model(make){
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
export function robot(t){
  const shell=[orange,0x88e645,0xa592ff][t]
  return model((p,b,c)=>{
    b(ink,0,.27,0,.78,.26,.7)
    for(const k of [-1,1]){
      b(ink,.43*k,.21,0,.22,.36,.78)
      for(const z of [-.24,0,.24])c(grey,k*.55,.21,z,.105,.04,.105,0,0,1.571)
      b(white,k*.49,.59,0,.12,.34,.31)
      b(shell,k*.48,.6,.34,.16,.13,.43)
      b(ink,k*.48,.68,.56,.14,.24,.13)
    }
    b(shell,0,.58,0,.9,.52,.73)
    b(white,0,.855,0,.74,.075,.58)
    b(ink,0,.61,.364,.74,.37,.09)
    for(const k of [-1,1])b(teal,k*.165,.63,.417,.093,.19,.04)
    if(t===1){
      c(0x367846,0,1,0,.04,.3,.04)
      for(const k of [-1,1])p(stone,shell,k*.14,1.14,0,.23,.09,.13,0,0,k*.46)
    }else{
      c(ink,-.28,1,0,.025,.32,.025)
      p(stone,shell,-.28,1.19,0,.089)
    }
    if(t===2)for(const k of [-1,1])c(teal,k*.3,.56,-.44,.12,.29,.12,1.57)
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
