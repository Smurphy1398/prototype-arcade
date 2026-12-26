import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function park(k,c){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,pendant,crumbs,joint,leaflet,trim,feet,way,paper,inset,missing}=details(k)

 // Original lightbox glazing is 40 mm deep. The four banks use the
 // individual print sizes and face inward from their existing mounts.
 const fern=0x396858,clay=0xaf694c,stone=0xe8dac2
 function lightbox(x,z,a,w,art){
   here(x,1.62,z,a,()=>{
    box(0,0,.021,w+.095,1.995,.078,teal,'brushed-alloy')
    face('plain',0,0,.064,w,1.90,N,brass,.43)
    face('plain',0,0,.068,w-.032,1.868,N,0x1c3739,.42)
    for(let i=-1;i<=1;i++)
      face(art[i+1],i*(w-.19)/3,0,.074,(w-.26)/3,1.643,0,0xfff2db,.686,.19)
    for(let i of [-1,1]){
     box(i*(w/2-.117),1.143,-.227,.053,.098,.552,bronze)
     box(i*(w/2-.117),-.874,-.227,.053,.098,.552,bronze)
    }
    box(0,1.164,.109,w+.18,.098,.32,teal)
    box(0,1.109,.178,w-.084,.022,.131,cream,'plain',0,.849)
    if(x===12&&z>100)paper(-1.328,-.539,.08,.471,'closed',-.17)
   })
 }
 const stock=[['flight','reel','film'],['dress','jewel','swim'],['dir','1986','dir2'],['ridge','trailprint','ridge'],
   ['music','echo','music'],['market','espresso','apron'],['living','booksale','living'],['arcade','swim','arcade']]
 function gate(x,z,a,key){
   here(x,0,z,a,()=>{
     box(0,4.113,.052,9.3,.748,.194,teal,'brushed-alloy')
     box(0,4.492,.042,9.43,.067,.286,bronze,'brushed-alloy')
     frame(key,0,4.117,.168,4.318,.591,brass,.674)
     for(let d of [-1,1]){
       box(3.402*d,4.1,.172,1.934,.035,.041,brass,'plain',0,.411)
       box(4.351*d,2.042,.139,.224,3.223,.191,teal)
       box(4.351*d,2.048,.251,.116,3.165,.03,bronze,'brushed-alloy')
       box(4.351*d,2.327,.345,.217,1.315,.159,teal)
       box(4.351*d,2.327,.438,.183,1.103,.051,cream,'plain',0,.875)
     }
   })
 }
 function bed(x,z,y,w,d){
   horizontal('gravel',x,y+.006,z,w-.138,d-.148,0x624132)
   shadow(x,z<0?.164:.074,z,w*1.56,d*1.62)
   for(let j of [-1,1]){
     box(x,y-.172,z+j*d/2,w+.013,.133,.048,fern,'glazed-brick')
     box(x+j*w/2,y-.172,z,.048,.133,d,fern,'glazed-brick')
   }
   for(let i=0;i<Math.ceil(w*1.45);i++){
     let a=x+(rand()-.5)*(w-.57),b=z+(rand()-.5)*(d-.56)
     for(let j=0;j<8;j++){
      const t=j*2.4,h=.18+rand()*.52
      here(a,y,b,t,()=>box(0,h*.29,h*.33,.096+rand()*.147,h,.015,
        [0x586c27,0x638541,0x314b35,0x999447,0x9f572c][(i+j)%5],'plain',0,.149,0,.411+rand()*.904))
     }
   }
   for(let i=0;i<20;i++){
     const u=x+(rand()-.5)*w*1.4,v=z+(rand()<.5?-1:1)*(d/2+rand()*1.35)
     horizontal('plain',u,(z<0?.165:.071)+i*.00041,v,.057+rand()*.03,.154,i%3?0x8c722f:0xa34c28,rand()*6,.18)
   }
 }
 for(let i of [-1,1]){
  zone('Sun court • '+(i<0?'southwalk':'northwalk'),64,()=>{
   const z=104+i*25.72,a=i<0?N:S
   for(let x of [-24,0,24])gate(x,z,a,x? 'park':i<0?'public':'northcourt')
   for(let [j,x] of [-34,-12,12,34].entries()){
     lightbox(x,z-i*.44,a,3.2,stock[(j+(i<0?0:4))%8])
     here(x,0,z,a,()=>{
       const w=Math.abs(x)===34?10.54:14.422
       panel('stone',0,2.326,.008,w,4.364,stone,3.11,.418,.217)
       panel('glazed-brick',0,.618,.025,w,.954,fern,2.437,.316,.153)
       trim(0,.126,.067,w,4.42,teal,bronze)
       for(let d of [-1,1])box(2.106*d,2.289,.052,.148,4.274,.112,clay,'brushed-alloy')
     })
   }
   for(let d of [-1,1]){

    shadow(28*d,.069,104+14*i,5.12,4.975)
   }
   for(let x of [-7.2,7.2]){
    let z=104+7*i
    shadow(x,.073,z,3.04,2.951)
    ring(x,.478,z,.473,.029,0x76b6b6)
    ring(x,.479,z,.284,.021,silver)
    pole(x,.545,z,.041,.265,bronze)
   }
  })
  zone('Sun court • '+(i<0?'west':'east'),53,()=>{
   const x=43.72*i,a=i<0?E:W
   for(let z of [90,104,118])gate(x,z,a,z===104?(i<0?'westgal':'eastgal'):'park')
   for(let [j,z] of [84,97,111,124].entries()){
     lightbox(x-.44*i,z,a,2.9,stock[(j+(i<0?3:7))%8])
   }
  })
 }

 zone('Sun court • fountain terrace',62,()=>{
   for(let a of [[18.2,97.6],[-20.4,112.35],[32.4,110.8],[-36.4,90.8]])bed(...a,.58,4.2,3)
   for(let d of [-1,1])bed(20*d,104+d*18,.48,1.8,1.4)
   for(let [x,X,z,Z] of [[-44,-2.5,101.5,106.5],[2.5,44,101.5,106.5],[-2.5,2.5,78,101.5],[-2.5,2.5,106.5,130],
      [-44,-2.5,78,83],[2.5,44,78,83],[-44,-2.5,125,130],[2.5,44,125,130],
      [-44,-39,83,101.5],[-44,-39,106.5,125],[39,44,83,101.5],[39,44,106.5,125]]){
     field('paving',x,X,z,Z,.134,0xdec19b,4.06,0,0,false,.275)
     joint(x,X,z,Z,.139,X-x>Z-z,teal,.16)
   }
   ring(0,.167,104,2.428,.292,teal)
   ring(0,.169,104,2.341,.054,brass)
   for(let r of [.59,.76,1.04,1.61])ring(0,.171,104,r,.027,0xbad9c5)
   for(let i=0;i<14;i++){
     const a=i*2.4,r=.16+rand()*.55,s=.013+rand()*.018
     bulb(r*Math.sin(a),.21+rand()*.92,r*Math.cos(a),s,s*1.62,s,0x99bcbc,.341)
   }
   for(let x of [-31,14,33])crumbs(x,.145,105.446,7,1.534)
 })
 zone('South Garden • tiled loggia',58,()=>{
   field('paving',8.24,49.77,-27.76,-12.21,.134,0xe0ba98,4.3)
   for(let z of [-24.9,-15.13]){
     horizontal('stone',29,.139,z,41.5,2.64,stone)
     joint(8.32,49.69,z-1.53,z+1.53,.142,true,teal,.185)
   }
   here(29,0,-27.774,N,()=>{
    panel('stone',0,2.4,0,41.56,4.55,stone,4.83,.35)
    panel('glazed-brick',0,.681,.029,41.57,1.08,fern,3.1)
    trim(0,G,.083,41.59,4.6,teal,brass)
    for(let x of [-20,-15,-10,-5,5,10,15,20]){
      box(x,2.369,.082,.284,4.463,.22,clay,'slats')
      box(x,2.49,.208,.151,1.98,.133,teal)
      box(x,2.49,.287,.117,1.637,.052,cream,'plain',0,.7)
    }
    frame('valley',0,2.505,.112,9.427,2.907,brass,.202)
    for(let x of [-7.5,7.5])frame(x<0?'jubilee':'garden',x,2.491,.038,4.127,.721,bronze,.286)
    for(let x of [-17.5,17.5])leaflet(x,2.49,.11,1.59,x>0?'dir':'swim')
   })
   for(let z of [-25.2,-19.2])here(49.746,0,z,W,()=>frame(z< -23?'south':'east',0,3.998,0,4.7,.714,bronze,.326))
   here(20,0,-12.258,S,()=>frame('public',0,4.125,0,5.967,.805,bronze,.332))
   for(let [x,z] of [[22,-20],[40,-20],[59,-17],[59,-27.2]]){
     bed(x,z,.6,2.7,2.7)
     if(x<50){
       ring(x,.143,z,2.242,.17,teal)
       ring(x,.145,z,2.006,.052,clay)
       crumbs(x-2.44,.148,z,8)
     }
   }
   fronds(65.36,.6,-19.6,.814,.723)
   fronds(51.72,.6,-21.15,.721,.921)
 })
}

