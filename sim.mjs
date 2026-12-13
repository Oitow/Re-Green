import {Vector3} from 'three'

export const home = new Vector3(0,0,1)
export const types = ['Sammler','Pflanzer','Blitzbot']
export const costs = [9,6,15]
export const total = 60
export const sites = Array.from({length:total},(_,i)=>{
  const z = 1-2*(i+.98)/(total+.35), a = i*2.39996323+.29
  const r = Math.sqrt(1-z*z)
  return new Vector3(r*Math.cos(a),r*Math.sin(a),z)
})
export function start(){
  return {parts:0, priority:-1, bots:[robot(0)], land:sites.map(()=>({state:'junk',age:0}))}
}
function robot(type){
  return {type,p:home.clone(),job:'idle',id:-1,wait:0}
}
export function delivered(s){
  return s.land.filter(x=>x.state!=='junk' && x.state!=='taken').length
}
export function available(s,t){
  if(t===1)return s.land.some(x=>!['growing','green'].includes(x.state))
  return s.bots.some(b=>b.type===1) && (t===0||delivered(s)>=6) && s.land.some(x=>x.state==='junk')
}
export function build(s,t){
  if(!available(s,t)||s.parts<costs[t])return false
  s.parts-=costs[t]
  s.bots.push(robot(t))
  return true
}
function assign(s,b){
  const wish = b.type===1?'clear':'junk'
  let best=-Infinity, id=-1
  s.land.forEach(({state},i)=>{
    if(state!==wish || s.bots.some(o=>o.id===i))return
    const score=b.p.dot(sites[i])+(s.priority===i?3:0)
    if(score>best){ best=score; id=i }
  })
  if(id<0)return
  b.job='out'
  b.id=id
  if(s.priority===id)s.priority=-1
}
export function tick(s,dt,emit=()=>{}){
  s.land.forEach((l,i)=>{
    if(l.state==='growing' && (l.age+=dt)>=3){
      l.state='green'
      emit('green',i)
    }
  })
  for(const b of s.bots){
    if(b.wait>0){b.wait-=dt;continue}
    if(b.job==='idle')assign(s,b)
    if(b.job==='idle')continue
    const target=b.job==='back'?home:sites[b.id]
    const step=[.54,.66,1.08][b.type]*dt
    // Unload on the station perimeter, so the bot stays visible.
    const dock = b.job==='back' ? .19 : 0
    if(b.p.angleTo(target)>step+dock){
      b.p.applyAxisAngle(new Vector3().crossVectors(b.p,target).normalize(),step)
      continue
    }
    if(!dock)b.p.copy(target)
    b.wait=.52
    const l=s.land[b.id]
    if(b.job==='back'){
      s.parts+=3
      l.state='clear'
      emit('parts',b.id)
    }else if(b.type===1){
      l.state='growing'
      emit('plant',b.id)
    }else{
      l.state='taken'
      b.job='back'
      continue
    }
    b.job='idle'
    b.id=-1
  }
}
export function restore(raw){
  const s=JSON.parse(raw)
  if(s?.land?.length!==total||!s.bots?.length)throw Error('Spielstand')
  s.bots.forEach(b=>b.p=new Vector3(b.p.x,b.p.y,b.p.z))
  return s
}
