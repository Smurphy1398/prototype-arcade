import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function service(k,c){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,pendant,crumbs,joint,leaflet,trim,feet,way,paper,inset,missing}=details(k)

 const red=0xa84934,marine=0x34535a,zinc=0x73827e,ochre=0xedac42
 // Back-of-house pipe runs are fastened to the underside of their specific
 // slab. Clip brackets and conduit use simple cross sections for long runs.
 function trunk(x,y,z,len,axis=false){
  here(x,y,z,axis?E:N,()=>{
    box(0,-.173,0,len,.203,.579,zinc,'grate')
    for(let i of [-1,1]){
     box(0,-.097,i*.654,len,.086,.088,i>0?red:ochre,'brushed-alloy')
     box(0,-.072,i*.79,len,.064,.064,silver,'brushed-alloy')
    }
    for(let t=.66-len*.5;t<len*.5;t+=3.54){
     box(t,-.268,0,.083,.061,1.837,ink)
     for(let d of [-1,1])box(t,-.142,.853*d,.061,.29,.054,ink)
    }
  })
 }
 function dado(w,h=3.981){
   panel('block',0,1.414,0,w,2.726,0xb9b5a3,2.968,.358,.311)
   panel('concrete',0,.773,.017,w,1.46,marine,2.12,.462,.276)
   box(0,1.493,.037,w,.088,.041,ochre,'plain',0,.463)
   box(0,.177,.031,w,.257,.076,ink)
   box(0,h-.275,.047,w,.337,.063,zinc,'grate')
 }
 // Full-width span only between two known apertures.
 function walls(x0,x1,z,y,dir,opens){
   let start=x0
   for(let [x,half] of [...opens,[x1,0]]){
    let end=x-half
    if(end>start+.11)here((start+end)*.5,y,z,dir,()=>dado(end-start-.025,y===G?4.389:5.174))
    start=x+half
   }
 }
 for(let [x0,x1,z,y,id] of [[-77.71,-28.26,39,G,'pass'],[-7.78,67.74,31,G,'receive'],[-11.72,67.74,31,U,'back']]){
   zone('Service • '+id,51,()=>{
    const ceil=y===U?10.139:z===39?4.319:4.588,f=y===U?4.933:z===39?.157:.164
    const center=(x0+x1)/2
    field('concrete',x0,x1,z-2.74,z+2.74,f,0xb1b0a9,4.21,0,0,false,.287)
    for(let d of [-1,1])horizontal('plain',center,f+.005,z+d*1.861,x1-x0,.071,ochre,0,.474)
    field('concrete',x0,x1,z-2.741,z+2.741,ceil,0x827a6b,4.72,0,0,true,.154)
    trunk(center,ceil,z+1.57,x1-x0)
    for(let x=x0+1.699,i=0;x<x1-1;x+=4.187,i++){
      down(x,ceil,z-1.21,2.61,.254,i%5!==0,i%2?0xc9e7e1:0xf9d899)
      if(i%3===0)horizontal('caution',x,f+.008,z,.199,3.64,0xf0cc85,0,.295)
      if(i%4===2)crumbs(x,f+.012,z-1.53,8,1.721)
    }
    for(let x of [x0+7.05,z===39?x1-2.56:x1-9.83])way(id,x,ceil,z,E,3.405,.549,y===U?1.214:.671)
    if(z===39){
     walls(x0,x1,36.286,G,N,[[-65,1.928],[-40,1.947]])
     walls(x0,-50.22,41.72,G,S,[[-65,2.027]])
     for(let x of [-65,-40])here(x,G,36.32,N,()=>{
       frame(x===-65?'palm':'house',0,3.712,.059,4.884,.721,silver,.64)
     })
     here(-65,G,41.704,S,()=>{
       frame('crew',0,3.687,.064,5.192,.769,silver,.77)
       leaflet(3.116,1.844,.141,1.077,'evac')
     })
    }else{
     const list=y===G?[[0,'aid'],[15,'tools'],[30,'daily'],[45,'cotton'],[60,'sound']]:[[7,'track'],[31,'side'],[56,'home']]
     walls(x0,x1,28.244,y,N,list.map(([x])=>[x,1.948]))
     for(let [i,[x,key]] of list.entries()){
      here(x,y,28.322,N,()=>{
       frame(key,0,3.64,.064,4.001,.581,silver,.673)
       for(let d of [-1,1])box(d*1.916,1.311,.026,.046,2.508,.074,zinc,'brushed-alloy')
       frame('bay'+(i+1),-2.413,1.973,.05,.449,.548,silver,.746)
       if(key!=='track')paper(2.34,1.736,.071,.342,i%2?'closed':'evac')
      })
     }
    }
   })
 }
 zone('Staff Hold • disused sales floor',35,()=>{
   field('concrete',-77.61,-50.36,42.29,65.713,.166,0xa99c88,4.88,0,0,false,.22)
   field('acoustic',-77.61,-50.36,42.29,65.713,4.313,0xc3b599,3.25,0,0,true,.152)
   for(let x of [-73.2,-65,-56.8]){
    trunk(x,4.301,53.98,22.992,true)
    for(let z of [44.813,49.816,54.819,59.822,64.825])down(x,4.007,z,1.875,.272,rand()>.42,0xffd090)
   }
   here(-62.44,G,65.677,S,()=>{
    dado(23.568)
    frame('storage',0,3.166,.164,5.372,.738,silver,.78)
    missing(-4.417,1.865,.099,1.521,1.238)
    paper(3.005,1.676,.1,.563)
   })
   for(let [x,z] of [[-60,54],[-68.077,46.177],[-55.381,58.112]])crumbs(x,.185,z,12,3.171)
   joint(-63.61,-57.31,45.087,60.521,.17,false,ochre)
 })
 zone('Break room • last shift',28,()=>{
   field('quilt',-7.74,9.63,34.363,47.675,4.931,0xa3b6aa,3.308,0,0,false,.245)
   field('acoustic',-7.74,9.63,34.363,47.675,10.131,0xe7dfcf,3.19,0,0,true,.198)
   for(let x of [-3.7,3.5]){
    shadow(x,4.944,41.5,4.443,4.012)
    pendant(x,10.12,41.5,2.01,.427,teal)
    horizontal('closed',x+.748,5.646,41.641,.249,.342,cream,.172,.615)
   }
   here(-7.713,U,41,E,()=>{
    dado(13.44)
    leaflet(0,1.892,.123,1.33,'film')
    frame('desk',0,3.64,.081,4.731,.716)
    for(let d of [-1,1])leaflet(3.13*d,1.89,.123,1.271,d<0?'evac':'reel')
   })
   here(2.5,U,33.688,S,()=>frame('desk',0,3.649,.06,4.383,.723))
   crumbs(-2.741,4.945,42.829,11)
 })

 zone('Receiving • bay floor',39,()=>{
  // Keep the two loading lanes and hand painted stripes visible.
  for(let [x,z,w] of [[53.5,63.6,1.86],[55.7,63.6,1.86],[54.8,54.9,1.83],[56.9,54.9,1.86],[64.8,55.4,1.85],[66.6,55.4,1.86]]){
    shadow(x,.171,z,2.64,2.576)
    for(let d of [-1,1]){
     horizontal('plain',x,.173,z+d*.939,w,.054,ochre,0,.57)
     horizontal('plain',x+d*w*.5,.173,z,.056,1.906,ochre,0,.47)
    }
  }
  for(let i=0;i<5;i++){
   let x=40.9+2.5*i
   horizontal('bay'+(i+1),x,.179,61.484,.49,.631,cream,S,.63)
   shadow(x,.174,62.4,2.528,1.761)
  }
  for(let z of [57.13,62.71]){
    for(let i=0;i<12;i++)horizontal('caution',48.97+i*1.509,.175,z,1.239,.205,cream,0,.672)
  }
  here(44.762,0,56.267,N,()=>{
    frame('dispatch',0,3.462,0,5.151,.739,silver,.831)
    for(let x of [-2.071,2.071])box(x,3.043,0,.481,.067,.328,ochre)
  })
  here(67.489,0,58,W,()=>{
    frame('receive',0,4.003,.226,6.88,.824,silver,.853)
    for(let d of [-1,1]){
      frame('bay'+(d>0?2:1),d*4.151,3.787,.18,.92,1.18,silver,.82)
    }
  })
  for(let [x,z] of [[48.681,54.329],[52.197,61.128],[38.971,60.704]])crumbs(x,.19,z,12,2.457)
  // Painted numbers on the catwalk fascia.
  for(let [index,x] of [43,50,57,62].entries())here(x,0,64.55,S,()=>{
    frame('bay'+(index+1),0,4.536,.188,.587,.675,bronze)
  })
  here(28.353,0,58,E,()=>{
    frame('lift',0,3.888,.014,3.851,.624)
    for(let d of [-1,1])box(d*1.916,1.386,.018,.071,2.454,.091,ochre)
  })
 })
 zone('Receiving • glazed walk',42,()=>{
  for(let [a,b,z,Z,along] of [[28.43,67.481,48.96,51.276,true],[28.43,67.42,64.682,67.57,true],[28.47,31.344,51.276,64.682,false]]){
    // No deck extension over stair, ramp or lift openings.
    let x=(a+b)/2,v=(z+Z)/2
    for(let d of [-1,1]){
      let q=along?x:x+d*1.181,t=along?v+d*.978:v
      horizontal('plain',q,4.946,t,along?b-a:.043,along?.043:Z-z,ochre,0,.531)
    }
    trunk(x,8.019,v,along?b-a:Z-z,!along)
    for(let i=2;i<(along?b-a:Z-z);i+=5.437)down(along?a+i:x,7.692,along?v:z+i,1.961,.256,i!==2,0xd2eeee)
  }
  for(let x of [37.5,57.6])way('storage',x,7.738,50.179,E,1.886,.375,.173)
  crumbs(44.12,4.948,50.414,9,1.231)
 })
 zone('Loading • dispatch',36,()=>{
   field('concrete',28.278,47.736,36.263,47.726,4.43,0xa49781,3.45,0,0,true,.177)
   trunk(38,4.415,38.32,19.423)
   for(let z of [37.31,41.41,45.51])for(let x of [30.5,35.5,40.5,45.5])down(x,4.411,z,2.733,.273,rand()>.2)
   here(28.31,G,41.94,E,()=>{
     frame('dock',0,3.503,.054,5.385,.763,silver)
     for(let d of [-1,1])frame('bay'+(d===1?1:2),4.107*d,2.507,.082,.851,1.002)
   })
   for(let d of [-1,1])horizontal('caution',37.83,.164,42+d*2.412,17.997,.292,cream,0,.412)
   crumbs(40.844,.174,44.982,11)
   here(68.421,G,30.9,E,()=>{
     box(0,3.534,0,6.392,1.369,.451,zinc)
     frame('receive',0,3.541,.276,6.21,.95,ink)
     for(let u of [-1,1])frame('bay'+(u===1?1:2),u*3.944,1.963,.087,.937,1.182)
   })
 })
 for(let [x,y,z,tag] of [[91.6,.169,0,'lift'],[91.6,-5.467,0,'garage']]){
  zone('Lift landing • '+tag,26,()=>{
    field('terrazzo',88.413,93.38,-6.66,4.726,y,0x9faca4,3.32,4.21,91,false,.24)
    for(let i of [-3.711,2.882]){
     horizontal('caution',92.748,y+.009,i,.277,3.23,cream,N,.487)
     shadow(92.748,y+.006,i,1.382,3.337)
    }
  })
 }
}

