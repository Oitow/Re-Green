import * as T from 'three'
import {R,regions,perRegion,sites,radius,impact,ore,hash} from './geology.mjs'

const N=14
const axes=[new T.Vector3(1,0,0),new T.Vector3(0,1,0),new T.Vector3(0,0,1)]
const earth=[0xca7746,0x89717b,0x739c91].map(c=>new T.Color(c))
const meadow=new T.Color(0x74bc42),clay=new T.Color(0x91452d),dust=new T.Color(0xffcc89)
function facePoint(face,x,y,out){
  const k=face%3,sign=face<3?1:-1
  return out.copy(axes[k]).multiplyScalar(sign).addScaledVector(axes[(k+1)%3],x*sign)
    .addScaledVector(axes[(k+2)%3],y).normalize()
}
const index=[]
for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const a=j*(N+1)+i
  index.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1)
}
// A short vertical lip hides T-junctions at different subdivision levels.
const border=[]
for(let i=0;i<N;i++)border.push(i)
for(let i=0;i<N;i++)border.push(N+i*(N+1))
for(let i=0;i<N;i++)border.push((N+1)**2-1-i)
for(let i=0;i<N;i++)border.push((N-i)*(N+1))
const topCount=(N+1)**2,count=topCount+border.length
for(let i=0;i<border.length;i++){
  const j=(i+1)%border.length
  index.push(border[i],topCount+i,border[j],border[j],topCount+i,topCount+j)
}
function makePatch(face,u,v,span,material,center){
  const pos=new T.BufferAttribute(new Float32Array(count*3),3)
  const base=new Float32Array(count*3),rgb=new T.BufferAttribute(new Float32Array(count*3),3)
  const ids=new Uint16Array(count),p=new T.Vector3(),c=new T.Color()
  const candidates=[]
  const margin=span*1.6+.15
  for(let n=0;n<regions.length;n++)if(center.distanceTo(regions[n])<margin)candidates.push(n)
  function closest(p){
    let best=-2,zone=0
    const list=candidates.length?candidates:null
    for(let i=0;i<(list||regions).length;i++){
      const n=list?list[i]:i,d=p.dot(regions[n])
      if(d>best){best=d;zone=n}
    }
    let id=zone*perRegion
    best=-2
    for(let i=zone*perRegion;i<(zone+1)*perRegion;i++){
      const d=p.dot(sites[i])
      if(d>best){best=d;id=i}
    }
    return id
  }
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
    const a=j*(N+1)+i
    const shift=i&&j&&i<N&&j<N?.54:0
    const a1=i+shift*(hash(i,j,74)-.5),a2=j+shift*(hash(i,j,75)-.5)
    facePoint(face,u+span*a1/N,v+span*a2/N,p)
    const h=radius(p),rim=impact(p)
    pos.setXYZ(a,p.x*h,p.y*h,p.z*h)
    ids[a]=closest(p)
    const proximity=sites[ids[a]].distanceTo(p)*R
    const band=Math.sin((h-R)*2.1+p.y*14)
    c.copy(earth[ore(p)])
    if(rim<0)c.lerp(clay,Math.min(.83,-rim/9))
    else if(rim>0)c.lerp(dust,Math.min(.91,rim/3))
    if(p.z>1-2/R**2)c.copy(meadow)
    c.multiplyScalar((.76+.145*band+.42*hash(Math.round(p.x*R*8),Math.round(p.y*R*8),Math.round(p.z*R*8)))*
      (.66+.34*Math.min(1,proximity/1.53)))
    c.toArray(base,a*3)
  }
  border.forEach((a,i)=>{
    const b=topCount+i
    p.fromBufferAttribute(pos,a)
    p.setLength(p.length()-Math.min(35,span*R/N*.95))
    pos.setXYZ(b,p.x,p.y,p.z)
    ids[b]=ids[a]
    base.copyWithin(b*3,a*3,a*3+3)
  })
  const geometry=new T.BufferGeometry()
  geometry.setIndex(index);geometry.setAttribute('position',pos);geometry.setAttribute('color',rgb)
  const mesh=new T.Mesh(geometry,material)
  mesh.receiveShadow=true
  function tint(s){
    let growing=false
    for(let i=0;i<count;i++){
      const l=s.land[ids[i]]
      if(l.state==='growing')growing=true
      const f=l.state==='green'?1:l.age/3
      c.fromArray(base,i*3)
      if(f)c.lerp(meadow,f*.89)
      rgb.setXYZ(i,c.r,c.g,c.b)
    }
    rgb.needsUpdate=true
    return growing
  }
  return {mesh,tint,stamp:-1}
}
export function terrain(){
  const mesh=new T.Group(),cache=new Map(),visible=[]
  const material=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.91})
  const center=new T.Vector3()
  let epoch=0
  function update(view,range,s,shifted=true){
    if(!shifted){
      for(const patch of visible)if(patch.stamp!==s.green||patch.growing){
        patch.growing=patch.tint(s)
        patch.stamp=s.green
      }
      return
    }
    epoch++
    for(const patch of visible)patch.mesh.visible=false
    visible.length=0
    const horizon=Math.min(2,Math.sqrt(2*range/(R+range))+.26)
    const distance=Math.max(9,range)
    function visit(face,depth,u,v,span,key){
      facePoint(face,u+span*.5,v+span*.5,center)
      const d=center.distanceTo(view)
      if(d>horizon+span*.78)return
      if(depth<9&&(depth<3&&distance>1000||depth<2||Math.max(d,distance/R*.25)<span*1.58)){
        const half=span*.5
        for(let k=0;k<4;k++)visit(face,depth+1,u+half*(k%2),v+half*(k>>1),half,key*4+k)
        return
      }
      let chunk=cache.get(key)
      if(!chunk){
        chunk=makePatch(face,u,v,span,material,center)
        cache.set(key,chunk);mesh.add(chunk.mesh)
      }
      chunk.epoch=epoch
      chunk.mesh.visible=true
      visible.push(chunk)
      if(chunk.stamp!==s.green||chunk.growing){
        chunk.growing=chunk.tint(s);chunk.stamp=s.green
      }
    }
    // Root keys 10…15 never overlap a descendant.
    for(let face=0;face<6;face++)visit(face,0,-1,-1,2,face+10)
    if(cache.size>390)for(const [key,chunk] of cache){
      if(epoch-chunk.epoch<2)continue
      mesh.remove(chunk.mesh);chunk.mesh.geometry.dispose();cache.delete(key)
      if(cache.size<=310)break
    }
  }
  return {mesh,update,pick(ray){return ray.intersectObjects(visible.map(q=>q.mesh),false)[0]?.point}}
}
