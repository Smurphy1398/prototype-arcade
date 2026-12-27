// District. Road names, route cards and service notices share one opaque atlas.
// Attach detail to the approved poles, bench and desks, never to a door or glass.
import {DistrictSurface as D} from './homes/src/surfaces.js'
import {bake,warm,cool} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.sm2.1-bc805b890d9e/library/light/bounce.js'

function makeCards(lib,layout){
 const atlas=document.createElement('canvas')
 atlas.width=atlas.height=1024
 const pen=atlas.getContext('2d')
 const cards=[
  ['BROADWAY'],['MAIN ST'],['OAK AVE'],['MILL RD'],
  ['07    NIGHT BUS','NITE OWL     /     MILL RD','#204456','#f5d581'],
  ['LAST BUS   11:40','NO RETURN SERVICE','#613627'],
  ['+   RELIEF','INTAKE    /    MILL ROAD','#842d24'],
  ['COMMERCE AVE'],
  ['BUS 07   /   INTAKE',layout.shift?'14 BOARDED    •    11 ARRIVED':'14 BOARDED    •    9 ARRIVED','#7a2820'],
  ['MILL RD    →','MEDICAL    /    EAST LOT','#722722'],
  ['FOUNDRY','THE LAST RECORD    •    OPEN LATE','#4c3137','#ecc370'],
  ['NIGHT WINDOW','PRESCRIPTIONS    /    RING BELL','#194c42'],
  ['SOUTH AVE'],
  ['HARBOR BLVD'],
  ['ELM CT'],
  ['COUNTY  07',layout.shift?'MISSING   •   SEATS  1–3':'MISSING   •   SEATS  1–5','#edd5a0','#592919'],
  ['⚡  FEEDER  07','HARBOR    /    SOUTH AVE','#d6962d','#181e22'],
  ['DANGER','DO NOT ENERGIZE','#962d21'],
  ['NIGHT SHIFT','LINE MAINTENANCE','#1b3942'],
  ['07    /    23:40','KEEP THIS TICKET','#f1dbaa','#2b3241']
 ]
 let seed=531
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 cards.forEach(([text,sub,bg='#0c413c',fg='#e9ead7'],i)=>{
  pen.save();pen.translate(i%2*512,(i>>1)*102.4);pen.scale(1,.8)
  pen.fillStyle=bg;pen.fillRect(0,0,512,128)
  pen.fillStyle=fg;pen.strokeStyle=fg;pen.lineWidth=4
  pen.strokeRect(9,9,494,110)
  pen.textAlign='center';pen.textBaseline='middle'
  pen.font='900 '+(sub?54:80)+'px Arial'
  pen.fillText(text,256,sub?49:67,432)
  if(sub){pen.font='bold 27px Arial';pen.fillText(sub,256,92,445)}
  for(const x of [22,490]){
   pen.fillStyle='#161819';pen.fillRect(x-4,61,9,9)
   pen.fillStyle='#bab8af';pen.fillRect(x-3,61,7,5)
  }
  for(let n=0;n<680;n++){
   pen.fillStyle=rand()<.5?'#1a17152a':'#f2e7d013'
   pen.fillRect(rand()*506,rand()*126,1+rand()*9,1+rand()*2)
  }
  pen.restore()
 })
 const t=new lib.T.CanvasTexture(atlas)
 lib.add('night-route',t)
 const material=lib.get('night-route')
 material.emissiveMap=t;material.emissive.setScalar(.52)
 return (B,id,x,y,z,w,h,dx=0,dz=1)=>{
  const a=(id%2)*.5+.003,b=1-(id>>1)/10-.003
  const xyz=(u,v)=>[x+(u-.5)*w*dz,y+(v-.5)*h,z-(u-.5)*w*dx]
  const uv=(u,v)=>[a+u*.494,b-(1-v)*.094]
  for(const tri of [[[0,0],[1,0],[1,1]],[[0,0],[1,1],[0,1]]]){
   B.triangle('night-route',0xffffff,...tri.map(q=>xyz(...q)),tri.map(q=>uv(...q)))
  }
 }
}
export function nightRoute(c,lib,batch){
 const layout=batch.worldF
 if(!layout||!batch.crossings)return
 const card=makeCards(lib,layout)
 const dark=0x21282d,steel=0x636866,rust=0x804935,ivory=0xd7cfad,amber=0xd58a37
 const B=D.batch(lib),{box,rod}=B
 const plate=(id,x,y,z,w,h,dx,dz,both=false)=>{
  box(x,y,z,dx?.064:w+.056,h+.05,dx?w+.056:.064,'tin',dark)
  for(const n of both?[1,-1]:[1])card(B,id,x+dx*.035*n,y,z+dz*.035*n,w,h,dx*n,dz*n)
 }
 for(const s of batch.crossings){
  const {x,z}=s.pole,{x:h,z:k}=s.head,dx=-s.travelDir.x,dz=-s.travelDir.z
  const [street,avenue]=({
   ix_main_bwy:[1,0],ix_oak_bwy:[2,0],ix_mill_bwy:[3,0],
   ix_south_bwy:[12,0],ix_harbor_bwy:[13,0],ix_main_commerce:[1,7],ix_main_elm:[1,14]
  })[s.ixId]||[1,0]
  // Braced arms and insulated supply with a visible sag. Head rim stays behind the lenses.
  rod([x,5.57,z],[x+(h-x)*.69,5.13,z+(k-z)*.69],.046,'tin',steel,6)
  let last=[x,5.38,z]
  for(let i=1;i<=5;i++){
   const t=i/5,next=[x+(h-x)*t,5.38-.64*t*(1-t),z+(k-z)*t]
   rod(last,next,.026,'coach',dark,5);last=next
  }
  for(const n of [-1,1]){
   box(h+n*dz*.286,4.85,k+n*dx*.286,dx?.17:.032,1.45,dx?.032:.17,'tin',amber)
   box(h,4.85+n*.716,k,dx?.17:.595,.035,dx?.595:.17,'tin',amber)
  }
  plate(dx?avenue:street,x*.57+h*.43,4.77,z*.57+k*.43,1.89,.44,dx,dz,true)
  for(const t of [.27,.59])rod([x+(h-x)*t,5.12,z+(k-z)*t],[x+(h-x)*t,4.94,z+(k-z)*t],.045,'tin',steel,5)
  if(s.ixId!=='ix_main_bwy'){
   for(let j=0;j<3;j++){
    // Rain caps over open lenses. Do not close off an approach.
    box(h+dx*.174,5.453-j*.42,k+dz*.174,dx?.23:.399,.028,dx?.399:.23,'tin',dark)
   }
  }
  if(s.sharedPole)continue
  // Hardware attached within the plinth. Yellow bands catch light at street level.
  for(const y of [.42,.61])box(x,y,z,.194,.102,.194,'tin',amber)
  box(x,1.32,z,.239,.47,.24,'tin',steel)
  for(const n of [-1,1]){
   box(x,1.335,z+n*.126,.195,.28,.017,'coach',dark)
   box(x,1.34,z+n*.143,.078,.078,.026,'bulb',0xc37c35)
  }
  if(street===3)plate(9,x,2.7,z,1.33,.37,0,1)
  if(street===2)plate(10,x,2.7,z,1.33,.37,0,-1,true)
 }
 const frame=B.finish('Broadway • direction blades and tension stays')
 bake(frame,[],[.22,.25,.29]);frame.children.forEach(m=>{m.castShadow=false});c.add(frame)
 // Route 07, the waiting bench at the Nite Owl. No sidewalk supports.
 // Use the original 2.17 m soffit. Its fascia starts at z=12.30.
 plate(4,9.77,2.394,12.228,2.34,.502,0,-1,true)
 for(const x of [8.81,10.73])box(x,2.222,12.308,.052,.152,.18,"tin",steel)
 box(9.46,2.153,13.155,1.72,.033,.137,'tin',dark)
 box(9.46,2.118,13.155,1.54,.038,.099,'bulb',0xffdc92)
 plate(5,9.81,1.59,14.74,1.79,.47,0,-1)
 for(const x of [9.18,10.42]) box(x,1.59,14.798,.078,.12,.136,"tin",steel)
 // Torn ticket pairs and a thermos left on the seat.
 for(const x of [8.93,8.81,9.929])box(x,.456,13.59,.104,.009,.065,'coach',ivory,{rot:[0,x,0]})
 rod([9.92,.454,13.47],[9.92,.735,13.47],.098,'tin',rust,10)
 rod([9.92,.735,13.47],[9.92,.78,13.47],.104,'tin',steel,10)
 // A light above the Rx threshold and a diversion to the lot. Clear door and pane volumes.
 // S102 s3: the pharmacy fascia and cross are its one sign; the second board only returns with __s102Signs off.
 if(globalThis.__s102Signs===false){
  plate(11,-13,2.711,12.882,2.23,.424,0,-1)
  for(const x of [-13.92,-12.08])box(x,2.731,13.428,.061,.105,1.07,'tin',steel)
 }
 // Paper seals and the bus company's cream-and-blue bands catch the light.
 if(layout.placed?.includes('f-night-bus')){
  for(const a of [-1,1]) box(9.41+a*.195,.631,13.55,.044,.355,.395,'coach',0xb89960)
  // Canvas document pocket, leather buckle, passenger ticket pinned under the strap.
  box(9.41,.643,13.354,.33,.207,.02,'coach',0xb77c43)
  box(9.41,.689,13.339,.338,.099,.015,'coach',0xe0ad76)
  for(const x of [9.215,9.605]) box(x,.624,13.34,.072,.064,.02,'tin',0xe1ba73)
  card(B,19,9.409,.636,13.326,.271,.082,0,-1)
 }
 // The counter staff were still taking names. Leave the table's search face free.
 for(const [x,z] of [[8.91,16.53],[9.248,16.36],[9.46,16.617]]){
  rod([x,.883,z],[x,.896,z],.167,'coach',ivory,12)
  rod([x,.896,z],[x,1.006,z],.105,'tin',ivory,12)
  rod([x,1.006,z],[x,1.009,z],.084,'coach',0x321a12,10)
  rod([x+.038,.931,z],[x+.084,.96,z],.019,'tin',ivory,6)
  rod([x+.084,.96,z],[x+.04,.981,z],.019,'tin',ivory,6)
 }
 box(9.708,.891,16.423,.215,.014,.26,'coach',ivory,{rot:[0,.16,0]})
 for(let i=0;i<6;i++)box(9.706,.9,16.339+.026*i,.127,.002,.005,'coach',dark)
 box(9.781,.908,16.426,.012,.012,.174,'tin',rust,{rot:[0,-.22,0]})
 // Service number facing in, fixed against the windowless wall behind the bench.
 plate(4,9.34,1.99,15.211,1.86,.46,0,1)
 const station=B.finish('Route 07 • discontinued night service')
 bake(station,[[9.46,2.118,13.155,warm,1.55,3.2],[9.4,1.22,12.97,warm,.46,1.76],[9.3,1.88,16.63,warm,.53,1.85]], [.21,.22,.24]);c.local(station,43)
 if(layout.placed?.includes('f-intake')){
  const X=layout.shift?25.6:26.38
  // A folding intake shade on the desk, with flood strips, wet canvas and intake forms.
  for(const x of [X-.674,X+.674]){
   box(x,1.251,-39.406,.052,2.381,.05,'tin',steel)
   rod([x,1.769,-39.406],[x,2.326,-38.773],.035,'tin',steel,6)
  }
  for(const n of [-1,1]){
   box(X,2.52,-39.12+n*.448,3.62,.058,.96,'coach',layout.rain?0x59665a:0x8c4531,{rot:[n*.314,0,0]})
   box(X,2.267,-39.12+n*.889,3.61,.244,.045,'coach',ivory)
   for(let i=-3;i<=3;i++)box(X+i*.5,2.267,-39.12+n*.89,.184,.244,.05,'coach',rust)
  }
  plate(8,X,2.152,-38.18,2.48,.55,0,1,true)
  box(X,2.325,-38.78,1.92,.048,.115,'bulb',0xbde2ff)
  for(let i=0;i<4;i++)box(X-.07+i*.038,.852+i*.007,-38.915,.18,.006,.23,'coach',ivory,{rot:[0,.2*i,0]})
  plate(15,X,1.674,-39.393,1.36,.333,0,1)
  // Reflective stitched roof edge and two long diagonal tie rods.
  for(const a of [-1,1]){
   rod([X+a*.665,1.75,-39.4],[X+a*1.756,2.382,-38.22],.028,'tin',steel,5)
   rod([X+a*1.78,2.374,-38.22],[X+a*1.78,2.684,-39.1],.043,'tin',steel,6)
   box(X+a*.928,2.412,-38.22,.243,.063,.097,'bulb',0xffac45)
  }
  const tent=B.finish('Mill Road • last arrival')
  bake(tent,[[X,2.28,-38.81,cool,1.32,4.4]],[.28,.28,.29]);c.local(tent,43)
 }
 if(layout.placed?.includes('f-ambulance')){
  // Temporary field unit identification on the roof, visible above parked cars.
  plate(6,20.93,2.768,-33.57,1.98,.502,0,1,true)
  for(const x of [20.29,21.57])box(x,2.47,-33.57,.04,.304,.04,'tin',steel)
  const g=B.finish('Mill Road • field unit')
  bake(g,[],[.28,.28,.29]);c.local(g,66)
 }
 // Utility outage. Keep every part above its own cabinet or on the grass
 // strip. No wiring across either footpath, the lane or the van's cargo steps.
 if(layout.placed?.includes('f-breakers')){
  plate(16,11.19,2.476,-55.5,1.66,.402,0,1,true)
  for(const x of [10.61,11.77])box(x,2.217,-55.5,.056,.22,.054,'tin',steel)
  plate(17,11.19,1.331,-55.136,.813,.233,0,1)
  // Fabricated skid and weather lip. Amber fault lamp inside an open cage.
  box(11.19,.066,-55.5,1.586,.081,.759,'coach',dark)
  rod([11.82,2.183,-55.27],[11.82,2.257,-55.27],.172,'tin',dark,10)
  rod([11.82,2.257,-55.27],[11.82,2.378,-55.27],.114,'bulb',0xff9f27,10)
  for(let j=0;j<3;j++){
   const A=11.28+.11*j
   rod([A,.331,-55.18],[A,.129,-55.034],.052,'coach',dark,6)
   rod([A,.129,-55.034],[A,.054,-55.01],.052,'coach',dark,6)
   rod([A,.054,-55.01],[12.49,.049,-54.96-j*.037],.042,'coach',j===0?rust:dark,5)
  }
  const fault=B.finish('South Avenue • isolated feeder')
  bake(fault,[[11.84,2.35,-54.912,warm,.69,2.7]],[.2,.21,.25]);c.local(fault,60)
 }
 if(layout.placed?.includes('f-crew')){
  plate(18,14.07,.656,-55.143,1.21,.32,0,1)
  const X=layout.shift?14.52:13.62
  // A continuity meter, insulated drivers and the uncoiled leads.
  box(X,.988,-55.58,.186,.086,.268,'coach',amber)
  box(X,1.034,-55.64,.133,.015,.084,'coach',dark)
  box(X,1.046,-55.64,.098,.009,.057,'bulb',0xaada97)
  rod([X,1.035,-55.517],[X,1.066,-55.517],.069,'coach',dark,10)
  for(const k of [-1,1]){
   const lead=k===-1?0x962b1b:dark
   rod([X+.055*k,.991,-55.45],[X+.08*k,.963,-55.268],.013,'coach',lead,6)
   rod([X+.08*k,.963,-55.268],[X+.171*k,.963,-55.282],.013,'coach',lead,6)
   rod([X+.171*k,.963,-55.282],[X+.214*k,.963,-55.428],.03,'coach',lead,6)
   rod([X+.214*k,.963,-55.428],[X+.241*k,.963,-55.548],.014,'tin',ivory,5)
  }
  const bench=B.finish('South Avenue • unfinished repair')
  bake(bench,[[14,2,-54.9,warm,.7,3.8]],[.2,.21,.24]);c.local(bench,41)
 }
 c.notes.push(['Night bus',layout])
}
