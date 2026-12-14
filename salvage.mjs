// Each salvage item is baked once per variant and demolition stage.
// All geometry is in metres with +Y up, the base centred on the local origin.
import * as T from 'three'
import {model,random} from './models.mjs'

const ink=0x202733,iron=0x424757,steel=0x738293,silver=0xb3b6b0,
  rust=0x97442d,oxide=0x652f26,red=0xe0542c,gold=0xf7b63e,
  bone=0xead8b8,glass=0x284854,teal=0x399a98
const oct=new T.CylinderGeometry(1,1,1,8)
const hex=new T.CylinderGeometry(1,1,1,6)
const rim=new T.TorusGeometry(.8,.2,5,10)
const dish=new T.CylinderGeometry(1,.32,.39,12,1,true)
const dishInside=dish.clone()
const faces=dishInside.index.array
for(let n=0;n<faces.length;n+=3){
  const first=faces[n]
  faces[n]=faces[n+1]
  faces[n+1]=first
}
const shard=new T.IcosahedronGeometry(1)
const up=new T.Vector3(0,1,0)
const cache=new Map()

function bake(kind,v,stage){
  const r=random(3481+4327*v)
  const paint=[red,teal,gold,0x839cac][v]
  return model((part,b)=>{
    const cyl=(...args)=>part(oct,...args)
    const ring=(...args)=>part(rim,...args)
    const rod=(col,a,z,w)=>{
      const vec=new T.Vector3(z[0]-a[0],z[1]-a[1],z[2]-a[2])
      const len=vec.length()
      if(!len)return
      const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(up,vec.normalize()))
      b(col,(a[0]+z[0])/2,(a[1]+z[1])/2,(a[2]+z[2])/2,w,len,w,rot.x,rot.y,rot.z)
    }
    function wire(a,z,sag,w){
      let last=a
      for(let j=1;j<=6;j++){
        const f=j/6
        const next=a.map((n,k)=>n+(z[k]-n)*f)
        next[1]-=4*f*(1-f)*sag
        rod(ink,last,next,w)
        last=next
      }
    }
    function rubble(n,rad,size){
      for(let i=0;i<n;i++){
        const a=i*2.4+r()*.4,d=rad*(.45+.53*r())
        const s=size*(.35+.65*r())
        part(shard,[rust,steel,oxide,iron][i%4],d*Math.cos(a),s*.42,d*Math.sin(a),s,s*.41,s*.58,0,a,.13)
      }
    }
    if(kind==='parts'){
      rubble(4,.47,.135)
      if(v===0){
        // Discarded bolts, locknut and a slotted wrench.
        for(const k of [-1,1]){
          const x=k*.25,z=k*.16
          cyl(silver,x,.132,z,.073,.6,.073,1.57)
          part(hex,rust,x,.132,z+.24,.15,.13,.15,1.57)
          cyl(iron,x,.132,z-.21,.081,.12,.081,1.57)
        }
        ring(gold,-.37,.071,.32,.215,.215,.215,1.57)
        b(steel,-.06,.243,0,.84,.069,.14,0,.63,-.09)
        for(const z of [-.094,.094])b(steel,.286,.206,-.25+z,.168,.069,.075,0,.48)
        b(oxide,-.133,.272,.058,.118,.026,.153,0,.69,-.09)
      }else if(v===1){
        // PCB with contact fingers, processor and two capacitors.
        b(ink,0,.06,0,.98,.12,.74)
        b(0x298561,0,.151,0,1.04,.073,.78)
        b(ink,-.13,.221,.015,.39,.098,.31)
        b(steel,-.13,.276,.015,.26,.021,.19)
        for(let i=0;i<6;i++)b(gold,i*.12-.38,.191,.325,.075,.016,.155)
        for(const x of [.21,.402]){
          cyl(0x2364a6,x,.33,-.18,.081,.32)
          cyl(silver,x,.49,-.18,.074,.022)
        }
      }else if(v===2){
        // Drink cans and a crushed, folded panel.
        b(steel,-.035,.035,0,.93,.068,.62,0,.38)
        cyl(red,-.18,.36,-.075,.19,.61)
        cyl(silver,-.18,.67,-.075,.19,.03)
        cyl(bone,-.18,.39,-.075,.194,.13)
        cyl(teal,.25,.22,.022,.17,.59,.17,1.57,.23)
        cyl(silver,.32,.22,.313,.17,.03,.17,1.57,.23)
      }else{
        // Copper coil and cracked ceramic insulator.
        for(const y of [.09,.41])cyl(iron,-.14,y,0,.37,.09)
        cyl(0xdf6e34,-.14,.25,0,.306,.28)
        cyl(ink,-.14,.47,0,.116,.07)
        for(const z of [-.21,0,.21])cyl(bone,.39,.17,z,.152,.108,.152,1.57)
        cyl(oxide,.39,.17,0,.075,.65,.075,1.57)
      }
    }else if(kind==='appliance'){
      rubble(5,.78,.21)
      if(v%2===0){
        // Washer with a dislodged hatch.
        b(iron,0,.61,0,1.04,1.22,1.01)
        b(v?teal:bone,0,.69,0,1.14,1.14,1.03)
        b(rust,-.03,1.267,.1,1.15,.095,.95,.07,.095)
        b(steel,0,1.115,.53,1.13,.21,.08)
        b(ink,-.21,1.115,.58,.43,.115,.03)
        cyl(bone,.32,1.12,.60,.083,.05,.083,1.571)
        cyl(ink,0,.584,.524,.387,.063,.387,1.571)
        ring(silver,-.11,.52,.692,.422,.422,.422,0,-.42)
        cyl(glass,-.11,.52,.692,.31,.053,.31,1.571,0,.42)
        for(const k of [-1,1]){
          b(rust,k*.572,1.066,-.15,.016,.281,.14,.12)
          b(oxide,k*.573,.973,-.204,.016,.269,.047,.09)
          for(let j=0;j<3;j++)b(iron,k*.573,.24+.092*j,-.079,.023,.042,.51)
        }
        wire([-.47,.93,-.5],[-.77,.14,.08],.23,.046)
      }else{
        // Generator, cage rails, fuel tank, cooling fins and exhaust.
        b(ink,0,.15,0,1.58,.22,.98)
        cyl(steel,.23,.55,0,.343,.77,.343,0,0,1.571)
        b(iron,-.39,.51,0,.62,.56,.67)
        for(let j=0;j<4;j++)b(silver,-.61+j*.14,.55,.349,.06,.37,.072)
        b(paint,-.11,.976,-.05,1.36,.282,.81)
        cyl(ink,-.35,1.139,-.04,.13,.056)
        for(const k of [-1,1]){
          for(const j of [-1,1])b(rust,k*.71,.59,j*.45,.072,.984,.072)
          b(oxide,k*.71,1.118,0,.086,.099,1)
        }
        cyl(iron,.56,1.079,-.26,.092,.73)
        cyl(oxide,.56,1.376,-.26,.153,.144)
        b(bone,-.25,1.122,.13,.42,.015,.206,0,.056)
        b(oxide,-.279,1.133,.121,.254,.014,.042,0,.056)
      }
    }else if(kind==='car'){
      rubble(6,1.49,.31)
      const van=v===2
      b(ink,0,.406,0,1.55,.29,3.21)
      b(paint,0,.726,0,1.708,.477,3.36,.032)
      b(rust,.013,.958,1.062,1.61,.14,1.22,.13,-.05,.079)
      b(glass,0,1.161,-.43,1.472,.56,van?2.16:1.55)
      b(oxide,0,1.411,-.43,1.63,.143,van?2.36:1.74,0,0,.037)
      b(paint,.027,1.488,-.41,1.54,.085,van?2.26:1.69,0,0,.037)
      for(const k of [-1,1]){
        for(const z of [-1.12,-.36,.28])b(paint,k*.75,1.173,z,.115,.553,.107)
        for(const z of [-1.072,1.072]){
          if(z>0&&k===1){
            ring(ink,.958,.30,z,.44,.44,.45,1.1,.42)
          }else{
            cyl(ink,k*.792,.413,z,.411,.317,.411,0,0,1.571)
            cyl(steel,k*.96,.413,z,.228,.039,.228,0,0,1.571)
          }
        }
        b(k<0?bone:iron,k*.595,.792,1.701,.346,.193,.054)
        b(red,k*.567,.79,-1.69,.294,.13,.068)
      }
      // Crushed bumper, exposed grille, cracked windshield and a torn door.
      const windshield=van?.66:.355
      rod(silver,[.06,1.017,windshield],[.299,1.188,windshield],.036)
      rod(silver,[.299,1.188,windshield],[.254,1.383,windshield],.035)
      rod(silver,[.299,1.188,windshield],[.532,1.24,windshield],.028)
      b(ink,0,.705,1.695,.732,.228,.062)
      for(const x of [-.23,0,.23])b(steel,x,.71,1.731,.052,.203,.032)
      b(silver,-.092,.423,1.733,1.714,.146,.11,0,.106,-.099)
      b(oxide,.864,.656,-.452,.041,.354,.72,.127,.072,.275)
      if(v%2)b(paint,-1.087,.771,.113,.079,.62,.95,0,.56,.08)
    }else if(kind==='rig'){
      // Abandoned industrial crawler. Each pass removes a complete assembly.
      rubble(10,3.176,.73)
      for(const k of [-1,1]){
        b(ink,k*1.728,.618,0,1.02,1.159,5.64)
        b(iron,k*1.728,.659,0,1.107,.826,5.38)
        for(let j=-2;j<=2;j++){
          cyl(j===1?rust:steel,k*2.289,.649,j*1.048,.382,.154,.382,0,0,1.571)
          b(oxide,k*1.728,1.223,j*1.048,1.076,.19,.52)
        }
      }
      b(oxide,0,1.241,0,3.19,.67,5.67)
      cyl(iron,0,1.56,0,1.918,.44)
      rod(rust,[-1.28,1.6,-2.36],[-1.39,2.38,-2.6],.207)
      if(stage<2)return
      b(paint,0,2.244,-.165,4.402,1.12,4.37)
      b(iron,.8,3.173,-1.024,2.37,1.06,2.309)
      for(let j=0;j<6;j++)b(ink,2.003,3.175,-1.88+j*.33,.095,.878,.167)
      b(glass,-1.058,3.686,.543,1.76,1.918,2.17)
      b(rust,-1.028,4.661,.562,2.055,.168,2.37,.08,.113)
      for(const x of [-1.918,-.229]){
        for(const z of [-.46,1.564])b(paint,x,3.655,z,.12,1.992,.12)
      }
      cyl(oxide,1.628,4.018,-1.73,.19,1.68)
      b(steel,0,2.169,2.142,3.85,.352,.512)
      for(const i of [-1,0,1])b(ink,i*.63,2.167,2.414,.24,.31,.04,0,0,.48)
      b(rust,-1.161,3.649,1.654,.126,1.91,.083)
      b(bone,-.635,3.182,1.663,.57,.047,.048,0,0,-.453)
      b(iron,-.713,3.541,1.671,.57,.055,.048,0,0,.67)
      if(stage<3)return
      if(v%2){
        // Split exhaust stacks and torn ducting.
        for(const k of [-1,1]){
          cyl(rust,.598,5.398,k*.528-.917,.413,3.577)
          cyl(bone,.598,6.337,k*.528-.917,.439,.502)
          cyl(ink,.598,7.218,k*.528-.917,.344,.082)
        }
        rod(steel,[.51,6.128,-.74],[1.146,8.118,-.232],.212)
        wire([1.146,8.118,-.232],[1.772,3.056,1.611],1.2,.087)
      }else{
        // Buckled lifting boom, hydraulic piston and snapped hook.
        const h=[1.239,7.873,-.138],end=[.679,7.085,3.473]
        rod(paint,[.817,2.721,1.22],h,.72)
        rod(steel,[.667,2.526,1.927],[1.12,6.856,.24],.207)
        rod(paint,h,end,.541)
        cyl(ink,...h,.522,.94,.522,0,0,1.571)
        wire(h,end,.458,.076)
        rod(ink,end,[.679,4.693,3.473],.083)
        ring(rust,.679,4.391,3.47,.375)
      }
    }else if(kind==='tower'){
      // Tapered bolted truss. A shifting upper frame makes the break readable in silhouette.
      rubble(15,3.54,.824)
      const dir=v%2?1:-1
      const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
      const node=(l,j)=>{
        const [x,z]=corners[j%4],w=[2.5,1.902,1.31,.918][l]
        return [dir*[0,.114,.493,1.936][l]+x*w,l*5.432+.35+x*dir*[0,0,-.14,-.393][l],z*w-.184*l]
      }
      for(let j=0;j<4;j++){
        const [x,,z]=node(0,j)
        b(steel,x,.323,z,1.172,.65,1.172)
        for(let l=0;l<stage;l++){
          const a=node(l,j),u=node(l+1,j),n=node(l,j+1),t=node(l+1,j+1)
          rod(l===1?bone:rust,a,u,.318-.045*l)
          rod(oxide,a,n,.203)
          rod(v===1?paint:iron,a,t,.147)
          if(!(l===stage-1&&j===v))rod(rust,n,u,.142)
          b(steel,...u,.452,.373,.452)
        }
        const top=node(stage,j)
        rod(oxide,top,node(stage,j+1),.192)
        rod(rust,top,[top[0]+dir*.4,top[1]+.51+r()*1.23,top[2]+.174],.161)
      }
      b(oxide,-.48,1.354,-.832,2.525,2.586,1.93)
      b(iron,-.419,1.264,.161,1.49,2.337,.171)
      for(let j=0;j<4;j++)b(silver,-.429,.68+j*.212,.276,1.079,.106,.106)
      wire(node(1,2),node(0,1),2.271,.071)
      if(stage<2)return
      // Hazard-striped catwalk, damaged handrails and drop cable.
      const deck=11.207
      b(iron,dir*.44,deck,-.37,5.639,.298,4.542)
      b(gold,dir*.44,deck+.102,1.917,5.68,.176,.144)
      for(let i=-2;i<=2;i++){
        b(ink,dir*.44+i,deck+.109,1.996,.448,.184,.078,0,0,.149)
        b(rust,dir*.44+i*1.334,deck+.62,1.812,.082,1.171,.082)
      }
      b(rust,dir*.44,deck+1.141,1.812,5.473,.094,.094)
      wire([dir*3.114,deck,1.814],[dir*2.863,1.165,-2.196],2.009,.095)
      // Satellite receiver with a forward feed horn.
      const dx=-dir*1.021
      rod(steel,[dx,deck,1.21],[dx,13.728,1.817],.162)
      part(dish,silver,dx,13.634,1.858,1.424,1.424,1.424,1.08)
      part(dishInside,bone,dx,13.634,1.858,1.424,1.424,1.424,1.08)
      cyl(oxide,dx,13.645,1.862,.25,1.65,.25,1.08)
      if(stage<3)return
      const mast=[dir*1.892,16.58,-.54],tip=[dir*3.746,21.697,-.969]
      rod(iron,node(3,0),node(3,2),.309)
      rod(iron,node(3,1),node(3,3),.309)
      rod(steel,mast,tip,.25)
      rod(paint,[dir*1.27,19.228,-.72],[dir*4.187,18.16,-.72],.178)
      for(const k of [-1,1])rod(bone,[dir*2.432,17.832,-.709],[dir*1.773,17.832,k*1.99],.13)
      part(shard,red,...tip,.336,.493,.336)
      wire(tip,node(2,1),1.46,.06)
      wire(node(3,3),[-dir*2.193,deck,-2.554],1.943,.071)
    }else throw new RangeError('Unknown salvage type: '+kind)
  })
}

export function salvageMesh(kind,variant=0,remaining=1){
  const stage=kind==='tower'||kind==='rig'?(remaining>.8?3:remaining>.45?2:1):1
  const v=variant&3,key=kind+v+stage
  if(!cache.has(key)){
    const mesh=bake(kind,v,stage)
    mesh.geometry.computeBoundingBox()
    mesh.geometry.translate(0,-mesh.geometry.boundingBox.min.y,0)
    cache.set(key,mesh)
  }
  return cache.get(key).clone()
}
