import {slots,catalog,options,equip,autoKit} from './sim.mjs'
const $=id=>document.getElementById(id)
const icons=['M3 8l9-5 9 5-9 5zM3 8v8l9 5 9-5V8M12 13v8','M12 2a10 10 0 1 0 .01 0M12 8a4 4 0 1 0 .01 0','M4 6h16v13H4zM9 11v3m6-3v3M12 6V3','M12 10v11M8 21h8M8 6q-4 4 0 8M16 6q4 4 0 8M5 3q-7 7 0 14M19 3q7 7 0 14','M14 2 5 14h6l-1 8 9-12h-6z']
function button(parent,cls,action){
  const b=document.createElement('button')
  b.className=cls;b.onclick=action;parent.append(b)
  return b
}
export function workshop(state,world,save,toast){
  let index,kit,active
  const screen=$('work')
  const count=k=>(state.stock[k]??0)+Number(state.bots[index]?.kit.includes(k)??false)
  function show(n){
    index=n
    const old=state.bots[n]
    kit=old?.kit.slice()??autoKit(state)
    active=kit.includes(null)?kit.indexOf(null):2
    $('botName').value=old?.name??'PIP-'+String(index+1).padStart(2,'0')
    screen.hidden=false
    $('roster').replaceChildren()
    const tab=(label,i)=>{
      const b=button($('roster'),index===i?'selected':'',()=>show(i))
      b.textContent=label
    }
    tab('＋ Neu',state.bots.length)
    state.bots.forEach((b,i)=>tab(b.name,i))
    $('roster').querySelector('.selected').scrollIntoView({block:'nearest',inline:'nearest'})
    draw()
  }
  function draw(){
    const old=state.bots[index]
    $('slots').replaceChildren()
    $('choices').replaceChildren()
    slots.forEach((slot,i)=>{
      const b=button($('slots'),(active===i?'selected ':'')+(!count(kit[i])?'empty':''),()=>{active=i;draw()})
      b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg>'+slot
    })
    for(const k of options(active)){
      const b=button($('choices'),(kit[active]===k?'selected ':'')+(!count(k)?'missing':''),()=>{
        kit[active]=k;draw()
      })
      const label=old?.kit[active]===k?'Montiert':count(k)?count(k)+' im Lager':'Fehlt'
      b.innerHTML=catalog[k][1]+'<span>'+label+'</span>'
    }
    const missing=kit.filter(k=>!count(k)).length
    $('deploy').disabled=missing>0
    $('deploy').textContent=missing?missing===1?'1 Teil fehlt':missing+' Teile fehlen':old?'Umbau speichern':'Bot bauen'
    $('auto').textContent=old?'Zurücksetzen':'Vorschlag'
    $('role').textContent=catalog[kit[2]]?.[1]??'Kopf fehlt'
    const k=kit[active]
    $('info').textContent=k?catalog[k][2]+(!count(k)?' · Nur Vorschau':''):'Teil antippen zum Ausprobieren. PIP bringt neue Funde ins Lager.'
    world.preview(kit)
  }
  function leave(){
    screen.hidden=true
    world.close()
  }
  $('leave').onclick=leave
  $('garage').onclick=()=>show(state.bots.length)
  $('fleet').onclick=()=>show(0)
  $('auto').onclick=()=>show(index)
  $('deploy').onclick=()=>{
    if(!equip(state,index,kit,$('botName').value))return
    save();leave();world.center()
    toast(state.bots[index].name+' ist einsatzbereit')
  }
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!screen.hidden)leave()})
}
