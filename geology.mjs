import {Vector3} from 'three'
export const R=100,total=600,home=new Vector3(0,0,1)
export const sites=[]
export const minerals=['Kupfer','Basalt','Quarz']
let salt=0
export function hash(x,y=0,z=0){
  let h=Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791)^salt
  h=Math.imul(h^h>>>16,0x45d9f3b)
  h=Math.imul(h^h>>>16,0x45d9f3b)
  return ((h^h>>>16)>>>0)/4294967296
}
const blend=(a,b,t)=>a+(b-a)*t
const smooth=x=>x*x*(3-2*x)
function noise(x,y,z){
  const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z)
  const a=smooth(x-i),b=smooth(y-j),c=smooth(z-k)
  const row=(u,v)=>blend(hash(i,u,v),hash(i+1,u,v),a)
  return blend(blend(row(j,k),row(j+1,k),b),blend(row(j,k+1),row(j+1,k+1),b),c)
}
export function generate(seed){
  salt=seed|0
  sites.length=0
  for(let i=0;i<total;i++){
    const z=.99943-1.99943*((i+1.5+(hash(i,8)-.5)*.8)/(total+1.15))**1.55
    const a=i*2.39996323+hash(0,9)*6.28+(hash(i,3)-.5)*.45/Math.sqrt(i+1)
    const r=Math.sqrt(1-z*z)
    sites.push(new Vector3(r*Math.cos(a),r*Math.sin(a),z))
  }
}
export function ore({x,y,z}){
  const n=noise(x*6+31,y*6+13,z*6+28)*.68+noise(x*17,y*17,z*17)*.32
  return n<.437?0:n<.584?1:2
}
export const rugged=v=>ore(v)===1
export function radius({x,y,z}){
  const mask=smooth(Math.min(1,Math.max(0,(1-z)*115)))
  const base=noise(x*3+13,y*3,z*3)
  const ridge=1-Math.abs(2*noise(x*6,y*6,z*6)-1)
  const detail=noise(x*16+19,y*16,z*16)-.5
  const h=(base-.47)*14+ridge**3*base*12+detail*2.6
  return R+mask*(h+.2*Math.sin(h*2.7))+.22*Math.sin(32*x)*Math.sin(30*y)
}
