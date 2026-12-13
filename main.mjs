import {start,restore,build,tick,sites,total,types,costs,available,delivered} from './sim.mjs'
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
const key='regreen.keim01.v1'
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
try{world=createWorld($('game'))}catch(err){
  $('goal').textContent='WebGL 2 konnte nicht gestartet werden.'
  throw err
}
function face(t){
  const color=['#ffad38','#a3e658','#ae9dff'][t]
  return `<svg class="face" viewBox="0 0 76 68" aria-hidden="true">
  <g fill="#17283c" stroke="#587087" stroke-width="2">
  <rect x="7" y="46" width="17" height="19" rx="6"/><rect x="52" y="46" width="17" height="19" rx="6"/>
  <path d="M37 24V10" stroke="#bce6ed" stroke-width="4"/></g>
  <g fill="${color}">
  ${t===1?'<path d="M38 16Q17 15 21 3Q36 2 38 16Q39 0 56 1Q55 14 38 16Z"/>':'<circle cx="37" cy="8" r="5"/>'}
  <rect x="3" y="28" width="70" height="17" rx="6"/>
  <rect x="18" y="42" width="40" height="17" rx="6"/></g>
  <rect x="10" y="17" width="56" height="35" rx="13" fill="#e1edf0"/>
  <path d="M14 28Q14 19 25 19H51Q62 19 62 28" fill="${color}"/>
  <rect x="15" y="26" width="46" height="22" rx="9" fill="#112638"/>
  <path d="M28 34v6m20-6v6" stroke="#64fff0" stroke-linecap="round" stroke-width="5"/></svg>`
}
const shop=types.map((name,t)=>{
  const el=document.createElement('button')
  el.className='bot'
  el.innerHTML=face(t)+'<b>'+name+'</b><span class="cost"></span><span class="count"></span>'
  el.onclick=()=>{
    if(build(s,t)){
      toast(name+' gebaut')
      save()
    }else if(!available(s,t)){
      toast(!s.bots.some(b=>b.type===1)?'Baue zuerst einen Pflanzer':t===2&&delivered(s)<6?'Ab 6 Lieferungen':'Alle Aufträge vergeben')
    }else toast('Es fehlen '+(costs[t]-s.parts)+' Teile')
  }
  $('shop').append(el)
  return el
})
let previous=''
function hud(){
  const green=s.land.filter(l=>l.state==='green').length, n=delivered(s)
  const signature=[green,n,s.parts,s.bots.length,s.priority].join(',')
  if(signature===previous)return
  previous=signature
  $('parts').textContent=s.parts
  const pct=Math.round(green*100/total)+'%'
  $('percent').textContent=pct
  $('fill').style.width=pct
  $('stats').textContent=green+' / '+total+' begrünt  ·  '+n+(n===1?' Lieferung':' Lieferungen')
  $('goal').textContent=green===total?'Keim 01 blüht!  •  Alle 60 Flächen begrünt':
    s.bots.length===1?(s.parts>=6?'Baue jetzt deinen ersten Pflanzer ↓':'Sammle 6 Teile für den Pflanzer'):
    n<6?'Blitzbot freischalten  ·  '+n+' / 6 Lieferungen':
    n===total?'Der letzte Schrott ist weg. Lass den Wald wachsen!':
    s.priority>=0?'Nächstes Sammelziel markiert':'Tippe auf Schrott, um ihn vorzuziehen'
  shop.forEach((el,t)=>{
    const count=s.bots.filter(b=>b.type===t).length
    const ready=available(s,t)
    el.className='bot '+(!ready?'locked':s.parts>=costs[t]?'ready':'')
    el.querySelector('.count').textContent=count
    el.querySelector('.cost').innerHTML=ready?'<svg><use href="#part"/></svg>'+costs[t]+' ＋':
      t===2&&n<6?'Ab 6 Fuhren':s.bots.length===1?'Erst Pflanzer':'Fertig'
    el.setAttribute('aria-label',types[t]+' bauen, '+costs[t]+' Teile, '+count+' aktiv')
  })
}
const menu=$('menu')
$('pause').onclick=()=>{
  save()
  $('summary').textContent=s.bots.length+' Bots unterwegs · '+delivered(s)+' von 60 Lieferungen'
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
$('center').onclick=world.center
$('watch').onclick=()=>{
  const i=world.track(s.bots.length)
  toast(types[s.bots[i].type]+' · Bot '+(i+1))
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
  if(fingers.size===1)world.rotate(e.x-last.x,e.y-last.y)
  else if(before)world.magnify(distance()/before)
}
canvas.onpointercancel=e=>{tap=null;fingers.delete(e.pointerId)}
canvas.onpointerup=e=>{
  fingers.delete(e.pointerId)
  if(!tap)return
  tap=null
  const id=world.pick(e.x,e.y)
  if(id<0)return
  if(s.land[id].state==='junk'){
    if(s.bots.some(b=>b.id===id))toast('Sammler unterwegs')
    else {s.priority=s.priority===id?-1:id;toast(s.priority===-1?'Markierung entfernt':'Schrott markiert')}
  }else if(s.land[id].state==='green')world.follow(sites[id])
  else toast('Wird bearbeitet')
}
canvas.onwheel=e=>{e.preventDefault();world.magnify(Math.exp(-e.deltaY*.0015))}
let last=performance.now(),time=0
function event(kind){
  if(kind==='green'){
    const n=s.land.filter(l=>l.state==='green').length
    if(n===total){world.center();toast('Keim 01 gerettet!')}
    else if(n===1)toast('Dein erster Wald wächst!')
    else if(n%15===0)toast(n/total*100+' % des Planeten sind grün!')
  }
  if(kind==='parts'){
    document.querySelector('.wallet').getAnimations().forEach(x=>x.cancel())
    document.querySelector('.wallet').animate([{transform:'scale(1.14)',color:'#ffbe4a'},{}],350)
    if(delivered(s)===6)toast('Blitzbot freigeschaltet')
  }
}
function frame(now){
  const dt=Math.min(.1,(now-last)/1000)
  last=now
  if(!menu.open&&!document.hidden){
    time+=dt
    tick(s,dt,event)
    hud()
    world.render(s,time,dt)
    $('watch').classList.toggle('active',world.watching())
  }
  requestAnimationFrame(frame)
}
addEventListener('pagehide',save)
document.addEventListener('visibilitychange',save)
setInterval(save,3000)
requestAnimationFrame(frame)
