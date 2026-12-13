import {tech,plans,order,research,validPlot} from './projects.mjs'
import {sites,minerals,R,home} from './geology.mjs'

const $=id=>document.getElementById(id)
const branches=['Antrieb','Bergung','Natur','Bauwerft']
export function createLab(s,world,save,toast){
  const dialog=$('lab'),list=$('researchList')
  let page=0,plot=-1,last=''
  function show(next=page,place=-1){
    page=next;plot=place
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0;last='';update()
  }
  $('openLab').onclick=()=>show()
  $('exitLab').onclick=()=>dialog.close()
  $('researchTab').onclick=()=>show(0)
  $('buildTab').onclick=()=>show(1)
  function action(title,body,label,handler,kind=''){
    const row=document.createElement('button')
    row.className='research '+kind
    row.innerHTML='<b>'+title+'</b><span>'+body+'</span><strong>'+label+'</strong>'
    row.disabled=!handler
    if(handler)row.onclick=handler
    list.append(row)
    return row
  }
  function section(title){
    const el=document.createElement('h3')
    el.textContent=title
    list.append(el)
  }
  function choice(id){
    const [name,cost,desc,need]=tech[id]
    const done=s.tech[id],locked=need&&!s.tech[need]
    action(name,desc,done?'✓':locked?'Nach '+tech[need][0]:cost+' ◆',
      done||locked||s.cores<cost?null:()=>{
        if(research(s,id)){
          save()
          if(id==='hangar')show(1)
          else update()
        }
      },done?'done':locked?'locked':'')
  }
  function buildList(){
    if(!s.tech.hangar){
      section('Erste Baudrohne')
      choice('hangar')
      return
    }
    const available=s.land.map((_,i)=>i).filter(i=>validPlot(s,i))
    if(!available.includes(plot))plot=available[0]??-1
    section(s.tech.twin?'MIKA & LUMI · Bauplatz':'MIKA · Bauplatz')
    if(plot<0)section('Zuerst Schrott abholen lassen')
    else{
      const selector=document.createElement('select')
      selector.setAttribute('aria-label','Bauplatz')
      for(const i of available){
        const deposit=s.land[i].ore
        const title='#'+(i+1)+' · '+minerals[deposit]+' · '+Math.round(home.angleTo(sites[i])*R)+' m · '+[2,1,3][deposit]+' ◆'
        selector.add(new Option(title,i,false,i===plot))
      }
      selector.onchange=()=>{plot=Number(selector.value);last='';update()}
      list.append(selector)
      for(const [id,[name,cost,desc]] of Object.entries(plans)){
        const detail=id==='mine'?'Hier +'+[2,1,3][s.land[plot].ore]*(s.tech.turbine?2:1)+' Kerne alle 10 s. Quarz liefert am meisten.':desc
        action(name,detail,cost+' ◆',s.cores<cost?null:()=>{
          if(order(s,id,plot)){
            save();dialog.close();world.follow(sites[plot]);toast('Bauauftrag · '+name)
          }
        })
      }
    }
    section('Bauaufträge · '+s.buildings.length)
    for(const a of s.buildings){
      action(plans[a.type][0]+' · #'+(a.id+1),minerals[s.land[a.id].ore]+' · '+(a.stage===3?'In Betrieb':a.worker===undefined?'Wartet':(a.worker?'LUMI':'MIKA')+' · '+a.stage+' / 3'),'Ansehen',()=>{
        dialog.close();world.follow(sites[a.id])
      })
    }
  }
  function update(){
    if(!dialog.open)return
    const signature=[page,s.cores,s.finds,s.green,s.buildings.map(b=>b.stage).join()].join(',')
    if(last===signature)return
    last=signature
    const scroll=dialog.scrollTop
    $('researchTab').classList.toggle('on',page===0)
    $('buildTab').classList.toggle('on',page===1)
    $('balance').textContent=s.cores+' ◆'
    list.replaceChildren()
    if(page===1)buildList()
    else{
      const ids=Object.keys(tech)
      branches.forEach((title,i)=>{
        const idsHere=ids.slice(i*4,i===3?undefined:i*4+4)
        section(title+' · '+idsHere.filter(k=>s.tech[k]).length+'/'+idsHere.length)
        idsHere.forEach(choice)
      })
    }
    dialog.scrollTop=scroll
  }
  return {show,update}
}
