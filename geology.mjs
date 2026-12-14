import {Vector3} from 'three'
export const R=1000, perRegion=24, total=100*perRegion, home=new Vector3(0,0,1)
export const sites=[],regions=[],craters=[]
export const minerals=['Kupfer','Basalt','Quarz']
let salt=0
export function hash(x,y=0,z=0){
  let h=Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791)^salt
  h=Math.imul(h^h>>>16,0x45d9f3b)
  h=Math.imul(h^h>>>16,0x45d9f3b)
  return ((h^h>>>16)>>>0)/4294967296
}
const blend=(a,b,t)=>a+(b-a)*t
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>x*x*(3-2*x)
function noise(x,y,z){
  const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z)
  const a=smooth(x-i),b=smooth(y-j),c=smooth(z-k)
  const row=(u,v)=>blend(hash(i,u,v),hash(i+1,u,v),a)
  return blend(blend(row(j,k),row(j+1,k),b),blend(row(j,k+1),row(j+1,k+1),b),c)
}
const up=new Vector3(0,1,0)
const local=(x,y)=>new Vector3(x,y,R).normalize()
function spiral(i,n,phase){
  const z=1-2*(i+.54)/n, r=Math.sqrt(1-z*z), a=i*2.39996323+phase
  return new Vector3(r*Math.cos(a),r*Math.sin(a),z)
}
// Bounding cells avoid scanning the full impact catalogue per terrain vertex.
const bins=new Map(),footings=new Map()
function cell(x,y,z){return (x*32+y)*32+z}
function crater(p,width,depth){
  const c={p,width,depth}
  craters.push(c)
  const w=width*1.52/R
  for(let i=Math.floor((p.x-w)*8);i<=Math.floor((p.x+w)*8);i++)
  for(let j=Math.floor((p.y-w)*8);j<=Math.floor((p.y+w)*8);j++)
  for(let k=Math.floor((p.z-w)*8);k<=Math.floor((p.z+w)*8);k++){
    const id=cell(i,j,k)
    if(!bins.has(id))bins.set(id,[])
    bins.get(id).push(c)
  }
}
export function generate(seed){
  salt=seed|0
  sites.length=regions.length=craters.length=0
  bins.clear();footings.clear()
  crater(local(47,22),29,9)
  crater(local(-148,108),78,28)
  const phase=hash(81,7)*6.28
  for(let i=0;i<164;i++){
    const p=spiral(i,164,phase)
    const w=30+hash(i,6)**2*114
    if(p.distanceTo(home)*R>w*1.6+110&&craters.every(c=>c.p.distanceTo(p)*R>(w+c.width)*1.13))
      crater(p,w,w*(.26+hash(i,7)*.14))
  }
  for(let n=0;n<total/perRegion;n++){
    const center=n===0?home:n===1?local(-118,85):n===2?local(98,72):n===3?local(-30,-144):spiral(n-3,97,phase+1.6)
    regions.push(center)
    const east=new Vector3().crossVectors(up,center).normalize()
    const north=new Vector3().crossVectors(center,east)
    for(let j=0;j<perRegion;j++){
      const i=sites.length
      const angle=j*2.39996323+hash(n,9)*6.28+(hash(i,3)-.5)*.11
      const d=(j<8?4+j*.79:11+(j-8)*2.5)*(n?1.57:1)
      const point=center.clone().addScaledVector(east,d*Math.cos(angle)/R).addScaledVector(north,d*Math.sin(angle)/R).normalize()
      sites.push(point)
    }
  }
  // Place the first landmark on the rim, clear of the starter station.
  sites[23]=local(25,4)
  for(let i=8;i<23;i++)if(sites[i].distanceTo(sites[23])*R<10)sites[i]=local(-38-(i-8)*2,27-i*4)
  // Ruins occupy old level pads even when the surrounding slope is steep.
  for(let n=0;n<regions.length;n++)for(const j of [16,19,23]){
    const p=sites[n*perRegion+j],h=baseRadius(p)
    const w=j===23?5:4
    for(let i=Math.floor((p.x-.009)*32);i<=Math.floor((p.x+.009)*32);i++)
    for(let k=Math.floor((p.y-.009)*32);k<=Math.floor((p.y+.009)*32);k++)
    for(let m=Math.floor((p.z-.009)*32);m<=Math.floor((p.z+.009)*32);m++){
      const id=(i*100+k)*100+m
      if(!footings.has(id))footings.set(id,[])
      footings.get(id).push({p,h,w})
    }
  }
}
export function ore({x,y,z}){
  const n=noise(x*15+31,y*15+13,z*15+28)*.58+noise(x*75,y*75,z*75)*.42
  return n<.437?0:n<.584?1:2
}
export const rugged=v=>ore(v)===1
export function impact({x,y,z}){
  const list=bins.get(cell(Math.floor(x*8),Math.floor(y*8),Math.floor(z*8)))
  if(!list)return 0
  let h=0
  for(const {p,width,depth} of list){
    const t=Math.sqrt((p.x-x)**2+(p.y-y)**2+(p.z-z)**2)*R/width
    if(t>1.5)continue
    const bowl=1-smooth(clamp((t-.18)/.83))
    const rim=Math.exp(-((t-.976)**2)/.022)
    h+=depth*(.34*rim-bowl)
  }
  return h
}
function baseRadius(v){
  const {x,y,z}=v
  const d=R*Math.sqrt(Math.max(0,2-2*z))
  const base=noise(x*3+13,y*3,z*3)-.5
  const ridge=1-Math.abs(2*noise(x*7,y*7,z*7)-1)
  const mountain=(base*132+ridge**3*38)*(smooth(clamp((d-75)/370)))
  const hills=(noise(x*23+19,y*23,z*23)-.5)*15+(noise(x*48,y*48+9,z*48)-.5)*4
  const micro=(noise(x*117,y*117,z*117)-.5)*.68
  const rolling=smooth(clamp((d-5)/28))*(hills+2.6*Math.sin(x*92+z*9)*Math.cos(y*74))
  return R+mountain+rolling+impact(v)+micro*smooth(clamp(d/10))
}
export function radius(v){
  const key=(Math.floor(v.x*32)*100+Math.floor(v.y*32))*100+Math.floor(v.z*32)
  let h=baseRadius(v)
  const foundations=footings.get(key)
  if(foundations)for(const f of foundations){
    const d=f.p.distanceTo(v)*R
    if(d<f.w+4)h=blend(f.h,h,smooth(clamp((d-f.w)/4)))
  }
  return h
}
export function normalAt(v){
  const a=new Vector3().crossVectors(v,Math.abs(v.y)>.99?home:up).normalize()
  const b=new Vector3().crossVectors(v,a)
  const slope=w=>radius(v.clone().addScaledVector(w,.5/R).normalize())-radius(v.clone().addScaledVector(w,-.5/R).normalize())
  return v.clone().addScaledVector(a,-slope(a)).addScaledVector(b,-slope(b)).normalize()
}
