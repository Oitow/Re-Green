import {start,restore,tick,sites,total,parts,catalog,autoKit,target} from './sim.mjs'
import {createLab} from './lab.mjs'
import {names} from './waste.mjs'
import {minerals,craters,home,R,regions} from './geology.mjs'
import {validPlot,plans} from './projects.mjs'
import {workshop} from './workshop.mjs'
import {createWorld} from './world.mjs'
import {random} from './models.mjs'

const $=id=>document.getElementById(id)
function sky(){
  const c=$('sky'),r=random(204),w=c.width=innerWidth,h=c.height=innerHeight,ctx=c.getContext('2d')
  for(let i=0;i<w*h/680;i++){
    const x=r()*w,y=r()*h,size=.2+r()**4*1.35
    ctx.fillStyle='rgba(202,235,255,'+(.15+r()*.7)+')'
    ctx.beginPath();ctx.arc(x,y,size,0,7);ctx.fill()
    if(size>1.49){ctx.fillRect(x-4,y-.35,8,.7);ctx.fillRect(x-.35,y-4,.7,8)}
  }
  ctx.translate(w*.14,h*.28)
  const d=Math.min(w,h)*.044
  ctx.rotate(-.43)
  const g=ctx.createRadialGradient(-d*.53,-d*.7,0,0,0,d)
  g.addColorStop(0,'#83b1c6');g.addColorStop(.63,'#365979');g.addColorStop(1,'#12273e')
  ctx.strokeStyle='#8cbed682';ctx.lineWidth=d*.1
  ctx.beginPath();ctx.ellipse(0,0,d*1.82,d*.22,0,Math.PI,2*Math.PI);ctx.stroke()
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,d,0,7);ctx.fill()
  ctx.beginPath();ctx.ellipse(0,0,d*1.82,d*.22,0,0,Math.PI);ctx.stroke()
}
sky()
addEventListener('resize',sky)
let s=start(),saved=true,timeout,confirming=false
const key='regreen.orbis04.v4'
try{if(localStorage.getItem(key))s=restore(localStorage.getItem(key))}catch{saved=false}
function save(){
  try{localStorage.setItem(key,JSON.stringify(s));saved=true}catch{saved=false}
}
function toast(msg){
  $('toast').textContent=msg
  clearTimeout(timeout)
  timeout=setTimeout(()=>$('toast').textContent='',1900)
}
let world
try{world=createWorld($('game'),s)}catch(err){
  $('goal').textContent='WebGL 2 konnte nicht gestartet werden.'
  throw err
}
workshop(s,world,save,toast)
const lab=createLab(s,world,save,toast)
let previous=''
function hud(){
  const green=s.green
  const signature=[green,s.finds,s.cores,s.buildings.length,s.bots.map(b=>b.kit.join()).join(),s.priority].join(',')
  if(signature===previous)return
  previous=signature
  $('parts').textContent=parts(s)
  $('cores').textContent=s.cores+' ◆'
  $('openLab').classList.toggle('hint',s.cores>=3&&!s.tech.stride)
  $('loot').textContent=s.log.length?catalog[s.log[0]][1]:'Lager leer'
  const pct=(Math.floor(green*1000/total)/10).toLocaleString('de-DE')+' %'
  $('percent').textContent=pct
  $('fill').style.width=pct
  $('stats').textContent=green+' / '+total+' begrünt  ·  '+s.finds+(s.finds===1?' Teil geborgen':' Teile geborgen')
  $('fleetNum').textContent=s.bots.length+(s.bots.length===1?' Bot':' Bots')

  const has=k=>s.bots.some(b=>b.kit[2]===k)
  const ready=autoKit(s).every(Boolean)
  const want=Object.keys(target).find(k=>target[k]===s.land[s.priority]?.state)
  $('goal').textContent=green===total?'Orbis 04 blüht!':
    want?'Markiert · '+catalog[want][1]+(has(want)?' angefordert':' benötigt'):
    !has('grab')&&s.land.some(l=>l.state==='junk')?'Rüste einen Sammlerkopf aus':
    !s.tech.stride&&s.cores>=3?'Labor · Federknie für PIP erforschen':
    s.tech.hangar&&!s.buildings.length&&s.cores>=4?'Labor · Ersten Bohrturm bauen':
    !s.tech.hangar&&s.cores>=8?'Labor · Baudrohne MIKA freischalten':
    s.finds<5?'PIP sammelt Bauteile · '+s.finds+' / 5':
    !has('leaf')?'Baue einen Pflanzer in der Werkstatt':
    ready?'Teile für einen neuen Bot vorhanden':
    !has('drill')?'Zerleger öffnen große Wracks':
    !has('scan')?'Scouts untersuchen blaue Ringe':
    'Tippe auf ein Ziel für Vorrang'
}
const menu=$('menu')
$('pause').onclick=()=>{
  save()
  $('summary').textContent=s.bots.length+(s.bots.length===1?' Bot unterwegs · ':' Bots unterwegs · ')+parts(s)+' Bauteile im Lager'
  $('seed').textContent='Weltcode '+s.seed+' · Ein Neustart erzeugt neues Gelände.'
  $('save').textContent=saved?'Automatisch in diesem Browser gespeichert.':'Speichern in diesem Browser nicht möglich.'
  $('restart').textContent='Planet neu starten'
  confirming=false
  menu.showModal()
}
$('resume').onclick=()=>menu.close()
$('restart').onclick=()=>{
  if(!confirming){confirming=true;$('restart').textContent='Spielstand löschen und neu starten?';return}
  s=start();save();location.reload()
}
let touring=-1
function endTour(){
  touring=-1
  $('landmark').textContent='Erkunden'
  $('next').hidden=true
}
function explore(){
  const stops=['tower','crater','rig','car','basin','appliance','parts','hills']
  const item=stops[++touring%stops.length]
  let title
  if(item==='crater'||item==='basin'){
    const c=craters[item==='crater'?0:1]
    world.follow(c.p,c.width*(innerWidth<innerHeight?8.6:5.5))
    title='Krater · Ø '+Math.round(c.width*2)+' m'
  }else if(item==='hills'){
    world.follow(regions[4],319)
    title='Hochland · Gebiet 05'
  }else{
    let id=s.land.findIndex(l=>l.kind===item&&['wreck','junk'].includes(l.state))
    if(id===-1)id=s.land.findIndex(l=>l.kind===item)
    const scale={tower:78,rig:45,car:24,parts:12,appliance:16}
    world.follow(sites[id],scale[item],item==='tower'?9:item==='rig'?3:.65)
    const l=s.land[id]
    title=names[item]+' · '+Math.round(home.angleTo(sites[id])*R)+' m'
    if(!['wreck','junk'].includes(l.state))title=names[item]+' · geräumt'
  }
  $('landmark').textContent=title
  $('next').hidden=false
}
$('tour').onclick=explore
$('next').onclick=explore
$('center').onclick=()=>{endTour();world.center()}
$('globe').onclick=()=>{endTour();world.globe();toast('100 Gebiete · Zum Landen tippen')}
$('watch').onclick=()=>{
  endTour()
  const i=world.track(s.bots.length)
  toast(s.bots[i].name+' · '+catalog[s.bots[i].kit[2]][1])
}
$('plus').onclick=()=>world.magnify(1.38)
$('minus').onclick=()=>world.magnify(1/1.38)
const canvas=$('game'), fingers=new Map()
let tap=null
const distance=()=>{
  const [a,b]=fingers.values()
  return Math.hypot(a.x-b.x,a.y-b.y)
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,e)
  tap=fingers.size===1?e:null
}
canvas.onpointermove=e=>{
  const last=fingers.get(e.pointerId)
  if(!last)return
  if(tap&&Math.hypot(tap.x-e.x,tap.y-e.y)>6)tap=null
  const before=fingers.size===2?distance():0
  fingers.set(e.pointerId,e)
  if(fingers.size===1&&!tap){endTour();world.rotate(e.x-last.x,e.y-last.y)}
  else if(before)world.magnify(distance()/before)
}
canvas.onpointercancel=e=>{tap=null;fingers.delete(e.pointerId)}
canvas.onpointerup=e=>{
  fingers.delete(e.pointerId)
  if(!$("work").hidden||!tap)return
  tap=null
  const id=world.pick(e.x,e.y)
  if(id<0)return
  if(s.tech.hangar&&validPlot(s,id)){lab.show(1,id);return}
  const building=s.buildings.find(o=>o.id===id)
  if(building){toast(plans[building.type][0]+' · '+(building.stage===3?'Aktiv':'Bau '+building.stage+'/3'));return}
  if(Object.values(target).includes(s.land[id].state)){
    if(s.bots.some(b=>b.id===id))toast(names[s.land[id].kind]+' · Bot unterwegs')
    else {s.priority=s.priority===id?-1:id;toast(s.priority===-1?'Markierung entfernt':names[s.land[id].kind]+' · '+minerals[s.land[id].ore])}
  }else if(s.land[id].state==='green')world.follow(sites[id])
  else toast('Wird bearbeitet')
}
canvas.onwheel=e=>{e.preventDefault();if($('work').hidden)world.magnify(Math.exp(-e.deltaY*.0015))}
let last=performance.now(),time=0
function event(kind,item){
  if(kind==='cut'&&world.near(sites[item]))toast(names[s.land[item].kind]+' · Abbau '+(3-s.land[item].steps)+'/3')
  if(kind==='built')toast(plans[item][0]+' in Betrieb')
  if(kind==='green'){
    const n=s.land.filter(l=>l.state==='green').length
    if(n===total){world.globe();toast('Orbis 04 gerettet!')}
    else if(n===1)toast('Dein erster Wald wächst!')
    else if(n%150===0)toast(n/total*100+' % des Planeten sind grün!')
  }
  if(kind==='loot'){
    document.querySelector('.wallet').animate([{transform:'scale(1.14)',color:'#ffbe4a'},{}],350)
    if(s.finds<=5||s.stock[item]===1)toast('+ '+catalog[item][1])
  }
}
function frame(now){
  const dt=Math.max(0,Math.min(.4,(now-last)/1000))
  last=now
  if(!menu.open&&!document.hidden){
    time+=dt
    if($('work').hidden&&!$('lab').open){
      for(let d=dt;d>0;d-=.05)tick(s,Math.min(.05,d),event)
      hud()
    }
    if(!$('lab').open)world.render(s,time,dt)
    $('watch').classList.toggle('active',world.watching())
  }
  requestAnimationFrame(frame)
}
addEventListener('pagehide',save)
document.addEventListener('visibilitychange',save)
setInterval(save,3000)
requestAnimationFrame(frame)
