import assert from 'node:assert/strict'
import {start,restore,autoKit,equip,parts,tick,total,options} from './sim.mjs'

let s=start(78192)
const cycle=(n,dt=.05)=>{for(let i=0;i<n;i++)tick(s,dt)}
assert(!equip(s,1,autoKit(s),''))
s.priority=1
tick(s,.01)
assert.equal(s.bots[0].id,1)
while(s.bots[0].job!=='back')tick(s,.05)
assert.equal(s.land[1].state,'taken')
assert(equip(s,0,s.bots[0].kit,'PIP'))
assert.equal(s.land[1].state,'junk')
assert.equal(parts(s),0)
s=start(78192)
while(s.finds<5)tick(s,.05)
assert.equal(autoKit(s)[2],'leaf')
assert(equip(s,1,autoKit(s),'Birke'))
assert.equal(parts(s),0)
assert(!equip(s,2,s.bots[1].kit,'Double'))
while(s.finds<6)tick(s,.05)
const before=s.bots[1].kit.slice(), kit=before.slice()
kit[2]='drill'
assert(equip(s,1,kit,'Bohrer'))
assert.equal(s.stock.leaf,1)
assert(equip(s,1,before,'Birke'))
assert.equal(s.stock.drill,1)
assert(!equip(s,1,['cell','wheel','grab','whip','cell'],''))
for(let i=0;i<10000;i++){
  cycle(20,.1)
  const next=autoKit(s)
  if(next.every(Boolean)&&s.bots.length<20)assert(equip(s,s.bots.length,next,''))
  if(i%71===0)s=restore(JSON.stringify(s))
  assert.equal(parts(s)+5*(s.bots.length-1),s.finds)
  const ids=s.bots.filter(b=>b.id!==-1).map(b=>b.id)
  assert.equal(ids.length,new Set(ids).size)
  if(s.land.every(l=>l.state==='green')){
    console.log('Fertig nach',i*2,'s mit',s.bots.length,'Bots und',s.finds,'Funden')
    break
  }
}
assert.equal(s.land.filter(l=>l.state==='green').length,total)
assert.equal(new Set(s.bots.map(b=>b.kit[2])).size,4)
console.log([0,1,2,3,4].reduce((n,i)=>n*options(i).length,1),'Kombinationen')

import {sites,radius,ore,home,regions,R,impact,craters} from './geology.mjs'
import {order,research,tech,unload} from './projects.mjs'
const fingerprint=()=>sites.map(p=>[p.x,radius(p),ore(p)])
s=start(7310)
const world=fingerprint()
assert.equal(s.bots[0].kit[1],'legs')
assert.equal(new Set(s.land.map(l=>l.ore)).size,3)
const json=JSON.stringify(s)
start(48020)
assert.notDeepEqual(fingerprint(),world)
s=restore(json)
assert.deepEqual(fingerprint(),world)
assert(!research(s,'stride'))
assert(!order(s,'mine',0))
while(s.deliveries<14)cycle(1)
assert(s.cores>=14)
assert(!research(s,'winch'))
assert(research(s,'hangar'))
assert(!research(s,'hangar'))
const ready=s.land.map((l,i)=>l.state==='clear'?i:-1).filter(i=>i>=0)
assert(order(s,'mine',ready[0]))
assert(!order(s,'mine',ready[0]))
cycle(50)
s=restore(JSON.stringify(s))
assert(s.buildings[0].stage>=1)
cycle(200)
assert.equal(s.buildings[0].stage,3)
s.bots[0].wait=50
const balance=s.cores
cycle(201)
assert.equal(s.cores-balance,[2,1,3][s.land[ready[0]].ore])
s.cores=1000
for(const key of Object.keys(tech))if(!s.tech[key])assert(research(s,key))
assert(order(s,'depot',ready[1]))
assert(order(s,'garden',ready[2]))
assert(!order(s,'garden',599))
cycle(2)
assert.notEqual(s.buildings[1].worker,s.buildings[2].worker)
s=restore(JSON.stringify(s))
cycle(598)
assert(s.buildings.every(a=>a.stage===3))
assert.equal(unload(s,{p:sites[ready[1]]}),sites[ready[1]])
assert(s.green>0)
for(let i=0;i<6500;i++){
  cycle(20,.1)
  const next=autoKit(s)
  if(next.every(Boolean)&&s.bots.length<20)assert(equip(s,s.bots.length,next,''))
  if(i%71===0)s=restore(JSON.stringify(s))
  assert.equal(parts(s)+5*(s.bots.length-1),s.finds)
  if(s.green===total)break
}
assert.equal(s.green,total)
console.log('Seed, alle 17 Upgrades, Montage, Förderung, Depot, Sporen und zweite Runde OK')

assert.equal(R,1000)
assert.equal(total,2400)
assert.equal(regions.length,100)
for(const seed of [102031,520392,990445]){
  s=start(seed)
  assert(craters.length>100)
  assert(impact(craters[0].p)<-8)
  const rim=craters[0].p.clone()
  rim.x+=.028
  assert(impact(rim.normalize())>1)
  assert.equal(new Set(s.land.map(l=>l.kind)).size,5)
  assert.equal(s.land.filter(l=>l.kind==='tower').length,100)
  assert(Math.max(...sites.map(radius))-Math.min(...sites.map(radius))>80)
  assert(sites.slice(0,5).every(p=>p.angleTo(home)*R<8))
  const b=s.bots[0],id=23
  b.kit[2]='drill'
  s.priority=id
  for(const steps of [2,1,0]){
    for(let i=0;i<500&&s.land[id].steps>steps;i++)tick(s,.05)
    assert.equal(s.land[id].steps,steps)
    s=restore(JSON.stringify(s))
  }
  assert.equal(s.land[id].state,'junk')
  s.bots[0].kit[2]='grab'
  s.priority=id
  while(!s.deliveries)tick(s,.05)
  assert.equal(s.finds,6)
  assert.equal(s.land[id].state,'clear')
}
console.log('Orbis · Krater, Höhe, Schrottvielfalt, Turmabbau und sechs geborgene Teile OK')
