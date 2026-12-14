import {sites,home,R} from './geology.mjs'
export const tech={
  stride:['Federknie',3,'Zweibeiner machen 60 % längere Schritte.'],
  winch:['Seilwinde',9,'Sammler greifen Schrott aus 1,8 m Entfernung.','stride'],
  sail:['Segelmodus',25,'Rotoren folgen dem Höhenwind und fliegen 70 % schneller.','winch'],
  warp:['Faltantrieb',64,'Reisetempo 9× ab 32 m und 100× ab 96 m.','sail'],
  sort:['Magnetsieb',5,'Bei jeder vierten Lieferung fällt ein Extrateil ab.'],
  resonance:['Quarzresonanz',14,'Quarz liefert vier zusätzliche Kerne.','sort'],
  echo:['Echolot',28,'Scouts decken auch das nächste vergrabene Depot auf.','resonance'],
  clone:['Gussform',55,'Jedes geborgene Bauteil erhält eine zweite Kopie.','echo'],
  pollen:['Sporenpost',6,'Jeder neue Wald liefert einen Kern.'],
  roots:['Wurzelnetz',16,'Pflanzer säen auf einer zweiten freien Fläche in der Nähe.','pollen'],
  bloom:['Zeitraffer',30,'Wälder wachsen in einer Sekunde.','roots'],
  symbiosis:['Symbiose',70,'Alle 3 begrünten Flächen steigt das Flottentempo um 1 %, bis +100 %.','bloom'],
  hangar:['Bauwerft',8,'Schaltet die Baudrohne MIKA und drei Baupläne frei.'],
  welder:['Plasmaschweißgerät',16,'Halbe Montagezeit für beide Baudrohnen.','hangar'],
  courier:['Kurzstreckenportal',35,'Baudrohnen laden direkt auf der Baustelle nach.','welder'],
  twin:['Zwillingswerft',24,'Baudrohne LUMI übernimmt einen zweiten Auftrag parallel.','hangar'],
  turbine:['Überdruck',55,'Bohrtürme liefern doppelt so viele Kerne.','courier']
}
export const plans={
  mine:['Bohrturm',4,'Fördert alle 10 s Kerne. Auf Quarz 3, auf Kupfer 2, auf Basalt 1.'],
  depot:['Sammeldepot',9,'Sammler liefern hier ab, wenn der Weg kürzer ist.'],
  garden:['Sporendom',12,'Begrünt alle 6 s eine freie Fläche im Umkreis von 25 m.']
}
export function research(s,id){
  const item=tech[id]
  if(!item||s.tech[id]||s.cores<item[1]||(item[3]&&!s.tech[item[3]]))return false
  s.cores-=item[1];s.tech[id]=true
  if(id==='twin')s.drones.push({p:home.clone(),weld:0,returning:false})
  return true
}
export function validPlot(s,i){
  return ['clear','green','growing'].includes(s.land[i]?.state)&&!s.buildings.some(b=>b.id===i)
}
export function order(s,type,i){
  if(!s.tech.hangar||!plans[type]||!validPlot(s,i)||s.cores<plans[type][1])return false
  s.cores-=plans[type][1]
  s.buildings.push({type,id:i,stage:0,timer:0})
  return true
}
export function unload(s,b){
  let dest=home
  for(const a of s.buildings)if(a.type==='depot'&&a.stage===3&&b.p.dot(sites[a.id])>b.p.dot(dest))dest=sites[a.id]
  return dest
}
export function nearest(s,p,state,limit=-2){
  let id=-1
  for(let i=0;i<s.land.length;i++){
    if(s.land[i].state!==state)continue
    const d=p.dot(sites[i])
    if(d>limit&&!s.bots.some(b=>b.id===i)){limit=d;id=i}
  }
  return id
}
export function construct(s,dt,emit){
  for(const a of s.buildings){
    if(a.stage!==3||a.type==='depot')continue
    a.timer+=dt
    if(a.type==='mine'&&a.timer>=10){
      a.timer-=10
      s.cores+=[2,1,3][s.land[a.id].ore]*(s.tech.turbine?2:1)
    }
    if(a.type==='garden'&&a.timer>=6){
      a.timer-=6
      const i=nearest(s,sites[a.id],'clear',Math.cos(25/R))
      if(i>=0){s.land[i].state='growing';if(s.priority===i)s.priority=-1}
    }
  }
  s.drones.forEach((d,i)=>{
    const a=s.buildings.find(o=>o.stage<3&&o.worker===i)??s.buildings.find(o=>o.worker===undefined)
    if(a)a.worker=i
    assemble(s,d,a,dt,emit)
  })
}
function assemble(s,d,a,dt,emit){
  const dest=a&&!d.returning?sites[a.id]:home
  const distance=d.p.angleTo(dest)*R
  if(distance>.001){
    const step=dt*(distance>96?350:distance>22?62:9)
    if(step>=distance)d.p.copy(dest)
    else d.p.applyAxisAngle(d.p.clone().cross(dest).normalize(),step/R)
    return
  }
  if(d.returning){d.returning=false;return}
  if(!a)return
  d.weld+=dt*(s.tech.welder?2:1)
  if(d.weld>=1.55){
    d.weld=0;a.stage++
    d.returning=a.stage===3||!s.tech.courier
    if(a.stage===3)emit('built',a.type)
  }
}
