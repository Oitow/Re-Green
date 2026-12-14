import {Vector3} from 'three'
import {R,total,sites,home,generate,rugged} from './geology.mjs'
import {generateWaste,yields} from './waste.mjs'
import {construct,unload,nearest} from './projects.mjs'
export {R,total,sites,home,rugged}
export const slots=['Rahmen','Antrieb','Kopf','Antenne','Energie']
export const catalog={
  light:[0,'Leichtbau','15 % schneller unterwegs'],
  heavy:[0,'Lastträger','Jede zweite Bergung bringt ein Extrateil'],
  legs:[1,'Beine','Einfacher Zweibeiner · mit Federknien schneller'],
  wheel:[1,'Reifen','Wendig auf freiem Boden'],
  track:[1,'Raupen','Voller Schub im Geröll'],
  rotor:[1,'Rotoren','Überfliegt Geröll mit 8,5 m/s Grundtempo'],
  grab:[2,'Sammler','Bringt lose Teile zur Station'],
  leaf:[2,'Pflanzer','Begrünt geräumte Flächen'],
  drill:[2,'Zerleger','Zerlegt Wracks und baut Türme in 3 Stufen ab'],
  scan:[2,'Scout','Spürt vergrabene Funde auf'],
  whip:[3,'Funkstab','Normale Zielerfassung'],
  radar:[3,'Radar','Reisetempo schon ab 12 statt 24 m'],
  cell:[4,'Akku','Standardleistung'],
  solar:[4,'Solarpack','40 % kürzere Arbeitspausen']
}
const initial=['light','legs','grab','whip','cell']
const sequence=['legs','light','whip','cell','leaf','drill','heavy','wheel','radar','cell','scan','light','track','whip','solar','grab','heavy','rotor','radar','cell']
export const target={grab:'junk',leaf:'clear',drill:'wreck',scan:'buried'}
export function bot(name,kit){
  return {name,kit,p:home.clone(),job:'idle',id:-1,wait:0,runs:0}
}
export function start(seed=Math.floor(100000+Math.random()*900000)){
  generate(seed)
  return {seed,tech:{},cores:0,green:0,deliveries:0,buildings:[],drones:[{p:home.clone(),weld:0,returning:false}],stock:Object.fromEntries(Object.keys(catalog).map(k=>[k,0])),finds:0,log:[],priority:-1,
    bots:[bot('PIP-01',initial.slice())],land:sites.map(generateWaste)}
}
export function restore(raw){
  const s=JSON.parse(raw)
  if(s?.land?.length!==total||!s.bots?.length||!s.stock)throw Error('Spielstand')
  generate(s.seed)
  for(const d of s.drones)d.p=new Vector3().copy(d.p)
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
  if(s.tech.clone)s.finds++
  s.stock[item]+=s.tech.clone?2:1
  s.log.unshift(item)
  s.log.length=Math.min(5,s.log.length)
  emit('loot',item)
}
const axis=new Vector3()
export function tick(s,dt,emit=()=>{}){
  if(s.tech.hangar)construct(s,dt,emit)
  for(const l of s.land)if(l.state==='growing'&&(l.age+=dt*(s.tech.bloom?3:1))>=3){
    l.state='green';s.green++;if(s.tech.pollen)s.cores++
    emit('green')
  }
  for(const b of s.bots){
    if(b.wait>0){b.wait-=dt;continue}
    if(b.job==='idle')assign(s,b)
    if(b.job==='idle')continue
    const [frame,drive,head,radio,power]=b.kit
    const dest=b.job==='back'?unload(s,b):sites[b.id],distance=b.p.angleTo(dest)*R
    const driveSpeed=drive==='legs'?(s.tech.stride?3.2:2):drive==='rotor'?(s.tech.sail?14.45:8.5):
      drive==='wheel'?(rugged(b.p)?3.1:5.2):5.8
    const speed=driveSpeed*(frame==='light'?1.15:1)*(s.tech.symbiosis?1+Math.min(100,Math.floor(s.green/3))*.01:1)
    const boost=distance>96?(s.tech.warp?100:38):s.tech.warp&&distance>32?9:distance>(radio==='radar'?12:24)?4:1
    const step=speed*boost*dt
    if(distance>step+(b.job==='back'?2:head==='grab'&&s.tech.winch?1.8:0)){
      b.p.applyAxisAngle(axis.crossVectors(b.p,dest).normalize(),step/R)
      continue
    }
    const l=s.land[b.id]
    b.wait=(head==='drill'?2.4:.75)*(power==='solar'?.6:1)
    if(b.job==='back'){
      l.state='clear'
      b.runs++;s.deliveries++
      s.cores+=[2,1,3][l.ore]+(l.ore===2&&s.tech.resonance?4:0)
      if(s.tech.sort&&s.deliveries%4===0)salvage(s,emit,'wheel')
      salvage(s,emit)
      if(frame==='heavy'&&b.runs%2===0)salvage(s,emit)
      if(l.cache){salvage(s,emit,l.cache);delete l.cache}
      for(let j=2;j<yields[l.kind];j++)salvage(s,emit)
    }else{
      if(!s.tech.winch||head!=='grab')b.p.copy(dest)
      if(head==='grab'){l.state='taken';b.job='back';continue}
      if(head==='drill'&&--l.steps>0){
        emit('cut',b.id)
        continue
      }
      l.state=head==='leaf'?'growing':'junk'
      if(head==='leaf'&&s.tech.roots){
        const id=nearest(s,b.p,'clear')
        if(id>=0){s.land[id].state='growing';if(s.priority===id)s.priority=-1}
      }
      if(head==='scan'&&s.tech.echo){
        const id=nearest(s,b.p,'buried')
        if(id>=0){s.land[id].state='junk';s.land[id].cache='radar';if(s.priority===id)s.priority=-1}
      }
      if(head==='scan')l.cache=['radar','rotor','solar'][b.id%3]
      if(head==='drill')l.cache=['track','heavy'][b.id%2]
      emit(head,b.id)
    }
    b.job='idle';b.id=-1
  }
}
