import {hash,perRegion,ore} from './geology.mjs'
export const names={parts:'Kleinteile',appliance:'Altgerät',car:'Autowrack',rig:'Raupenwrack',tower:'Funkturm'}
export const yields={parts:1,appliance:1,car:2,rig:4,tower:6}
export function generateWaste(v,i){
  const n=i%perRegion
  const kind=n===23?'tower':n===19||n===16?'rig':n===7||n>11&&hash(i,29)<.32?'car':
    n<4||hash(i,51)<.55?'parts':'appliance'
  const steps=kind==='tower'||kind==='rig'?3:kind==='car'?1:0
  const state=steps?'wreck':n===11||n>8&&hash(i,54)<.17?'buried':'junk'
  return {ore:ore(v),kind,state,steps,age:0}
}
