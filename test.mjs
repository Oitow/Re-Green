import assert from 'node:assert/strict'
import {start,build,tick,restore,total,delivered,costs} from './sim.mjs'
for(const fleet of [false,true]){
  let s=start(), spent=0, first=0
  assert(!build(s,1))
  for(let i=0;i<24000;i++){
    tick(s,1/30)
    if(i===210)s.priority=48
    if(i%113===0)s=restore(JSON.stringify(s))
    if(!first && build(s,1)){first=i/30;spent+=6}
    if(fleet && s.bots.length<12 && first){
      const t=[0,1,2][s.bots.length%3]
      if(build(s,t))spent+=costs[t]
    }
    assert.equal(s.parts+spent,delivered(s)*3)
    const active=s.bots.filter(b=>b.id>=0)
    assert.equal(new Set(active.map(b=>b.id)).size,active.length)
    if(s.land.every(l=>l.state==='green')){
      console.log(s.bots.length,'Bots, erster Pflanzer',first,'s, fertig',i/30,'s')
      break
    }
  }
  assert(first>0&&first<10)
  assert.equal(s.land.filter(l=>l.state==='green').length,total)
}
