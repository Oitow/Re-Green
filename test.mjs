import assert from 'node:assert/strict'
import {start,restore,autoKit,equip,parts,tick,total,options} from './sim.mjs'

let s=start()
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
s=start()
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
for(let i=0;i<6000;i++){
  cycle(10)
  const next=autoKit(s)
  if(next.every(Boolean)&&s.bots.length<20)assert(equip(s,s.bots.length,next,''))
  if(i%71===0)s=restore(JSON.stringify(s))
  assert.equal(parts(s)+5*(s.bots.length-1),s.finds)
  const ids=s.bots.filter(b=>b.id!==-1).map(b=>b.id)
  assert.equal(ids.length,new Set(ids).size)
  if(s.land.every(l=>l.state==='green')){
    console.log('Fertig nach',i/2,'s mit',s.bots.length,'Bots und',s.finds,'Funden')
    break
  }
}
assert.equal(s.land.filter(l=>l.state==='green').length,total)
assert.equal(new Set(s.bots.map(b=>b.kit[2])).size,4)
console.log([0,1,2,3,4].reduce((n,i)=>n*options(i).length,1),'Kombinationen')
