import {Vector3} from 'three'
export const R=100, total=600, home=new Vector3(0,0,1)
export const sites=Array.from({length:total},(_,i)=>{
  const z=.99943-1.99943*((i+1.5)/(total+1.15))**1.55, a=i*2.39996323+.29
  const r=Math.sqrt(1-z*z)
  return new Vector3(r*Math.cos(a),r*Math.sin(a),z)
})
export const slots=['Rahmen','Antrieb','Kopf','Antenne','Energie']
export const catalog={
  light:[0,'Leichtbau','15 % schneller unterwegs'],
  heavy:[0,'Lastträger','Jede zweite Bergung bringt ein Extrateil'],
  wheel:[1,'Reifen','Wendig auf freiem Boden'],
  track:[1,'Raupen','Voller Schub im Geröll'],
  rotor:[1,'Rotoren','Fliegt über Geröll · 30 % schneller'],
  grab:[2,'Sammler','Bringt lose Teile zur Station'],
  leaf:[2,'Pflanzer','Begrünt geräumte Flächen'],
  drill:[2,'Zerleger','Zerlegt große Wracks zu Schrott'],
  scan:[2,'Scout','Spürt vergrabene Funde auf'],
  whip:[3,'Funkstab','Normale Zielerfassung'],
  radar:[3,'Radar','Reisetempo schon ab 12 statt 24 m'],
  cell:[4,'Akku','Standardleistung'],
  solar:[4,'Solarpack','40 % kürzere Arbeitspausen']
}
const initial=['light','wheel','grab','whip','cell']
const sequence=['track','light','whip','cell','leaf','drill','heavy','wheel','radar','solar','scan','light','rotor','whip','cell','grab','heavy','wheel','radar','cell']
export const target={grab:'junk',leaf:'clear',drill:'wreck',scan:'buried'}
export function bot(name,kit){
  return {name,kit,p:home.clone(),job:'idle',id:-1,wait:0,runs:0}
}
export function start(){
  return {stock:Object.fromEntries(Object.keys(catalog).map(k=>[k,0])),finds:0,log:[],priority:-1,
    bots:[bot('PIP-01',initial.slice())],land:sites.map((_,i)=>({state:i>6&&i%7===0?'wreck':i>10&&i%5===0?'buried':'junk',age:0}))}
}
export function restore(raw){
  const s=JSON.parse(raw)
  if(s?.land?.length!==total||!s.bots?.length||!s.stock)throw Error('Spielstand')
  s.bots.forEach(b=>b.p=new Vector3(b.p.x,b.p.y,b.p.z))
  return s
}
export function parts(s){return Object.values(s.stock).reduce((a,b)=>a+b,0)}
export function options(slot){return Object.keys(catalog).filter(k=>catalog[k][0]===slot)}
export function autoKit(s){
  const roles=s.bots.map(b=>b.kit[2])
  return slots.map((_,i)=>{
    const free=options(i).filter(k=>s.stock[k])
    return (i===2 && free.find(k=>!roles.includes(k)))||free[0]||null
  })
}
// A refit is atomic. An unfinished haul returns to its original site.
export function equip(s,index,kit,name){
  const old=s.bots[index]
  if(index!==s.bots.length&&!old)return false
  if(kit.length!==5||!slots.every((_,j)=>options(j).includes(kit[j])&&(old?.kit[j]===kit[j]||s.stock[kit[j]]>0)))return false
  if(old){
    if(old.job==='back')s.land[old.id].state='junk'
    old.kit.forEach(k=>s.stock[k]++)
  }
  kit.forEach(k=>s.stock[k]--)
  const b=bot(name.trim().slice(0,16)||'PIP-'+String(index+1).padStart(2,'0'),kit.slice())
  b.runs=old?.runs||0
  s.bots[index]=b
  return true
}
export const rugged=({x,y,z})=>Math.sin(x*11+z*4+Math.sin(y*8))+
  Math.sin(y*9-z*2+Math.cos(6*x))+.42*Math.cos(z*21+x*17-y*10)>.64
function assign(s,b){
  const wish=target[b.kit[2]]
  let best=-Infinity,id=-1
  for(let i=0;i<total;i++){
    if(s.land[i].state!==wish)continue
    const score=b.p.dot(sites[i])+(s.priority===i?3:0)
    if(score>best&&!s.bots.some(o=>o.id===i)){best=score;id=i}
  }
  if(id<0){b.wait=.65;return}
  b.job='out';b.id=id
  if(s.priority===id)s.priority=-1
}
function salvage(s,emit,special){
  const n=s.roll??0,cycle=sequence.length
  if(!special)s.roll=n+1
  s.finds++
  const item=special??(n<cycle?sequence[n]:sequence[(n+Math.floor(n/cycle)*7)%cycle])
  s.stock[item]++
  s.log.unshift(item)
  s.log.length=Math.min(5,s.log.length)
  emit('loot',item)
}
const axis=new Vector3()
export function tick(s,dt,emit=()=>{}){
  for(const l of s.land)if(l.state==='growing'&&(l.age+=dt)>=3){
    l.state='green';emit('green')
  }
  for(const b of s.bots){
    if(b.wait>0){b.wait-=dt;continue}
    if(b.job==='idle')assign(s,b)
    if(b.job==='idle')continue
    const [frame,drive,head,radio,power]=b.kit
    const dest=b.job==='back'?home:sites[b.id],distance=b.p.angleTo(dest)*R
    const speed=5.8*(frame==='light'?1.15:1)*(drive==='rotor'?1.3:drive==='wheel'&&rugged(b.p)?.58:1)
    const boost=distance>(radio==='radar'?12:24)?4:1
    const step=speed*boost*dt
    if(distance>step+(b.job==='back'?2:0)){
      b.p.applyAxisAngle(axis.crossVectors(b.p,dest).normalize(),step/R)
      continue
    }
    const l=s.land[b.id]
    b.wait=(head==='drill'?2.4:.75)*(power==='solar'?.6:1)
    if(b.job==='back'){
      l.state='clear'
      b.runs++
      salvage(s,emit)
      if(frame==='heavy'&&b.runs%2===0)salvage(s,emit)
      if(l.cache){salvage(s,emit,l.cache);delete l.cache}
    }else{
      b.p.copy(dest)
      if(head==='grab'){l.state='taken';b.job='back';continue}
      l.state=head==='leaf'?'growing':'junk'
      if(head==='scan')l.cache=['radar','rotor','solar'][b.id%3]
      if(head==='drill')l.cache=['track','heavy'][b.id%2]
      emit(head,b.id)
    }
    b.job='idle';b.id=-1
  }
}
