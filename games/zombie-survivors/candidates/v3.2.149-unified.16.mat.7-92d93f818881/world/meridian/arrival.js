import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function arrival(k){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,crumbs,joint,leaflet,trim,feet,way,paper,inset}=details(k)
 zone('South • 1986 portico',80,()=>{
   // Follow the original 9 m radius and its 40-segment construction.
   for(let i=0;i<40;i++){
    let a=(i+.5)/40*PI-E
    here(Math.sin(a)*9,4.8,-21-Math.cos(a)*9,-a,()=>{
     box(0,0,0,.714,.484,.074,teal)
     for(let d of [-1,1])box(0,d*.217,-.04,.717,.064,.065,brass,'brushed-alloy')
     box(0,-.059,-.042,.687,.032,.036,0xffda92,'plain',0,.78)
    })
   }
   for(const r of [4.5,7.6,8.54])for(let i=0;i<(r===4.5?9:17);i++){
    const a=(i+.5)*PI/(r===4.5?9:17)
    spot(r*Math.cos(a),4.68,-21-r*Math.sin(a),.112,i!==4)
   }
   for(let x of [-3.52,0,3.52])box(x,5.12,-28.88,.125,.66,.15,ink)
   here(0,5.92,-28.96,S,()=>{
    box(0,-.031,-.035,10.12,1.74,.3,teal)
    frame('meridian',0,0,.121,9.86,1.48,brass,.88)
    for(let i of [-1,1])box(0,i*.814,.092,10.36,.08,.19,brass,'brushed-alloy')
   })
   for(let d of [-1,1]){
    const x=d*7.5
    box(x,5.02,-21.35,.87,9.98,.98,0xf1d9b6,'concrete')
    for(let i=-2;i<=2;i++)box(x+i*.15,5.03,-21.856,.043,9.4,.041,bronze,'brushed-alloy')
    for(let y of [.48,4.46,5.03,9.76])box(x,y,-21.36,.98,.13,1.08,teal)
    for(let z of [-34.2,-31]){
     box(3.7*d,.35,z,1.335,.5,1.335,0xaa7853,'glazed-brick')
     box(3.7*d,.598,z,1.36,.06,1.36,0xf8d092,'brushed-alloy')
     fronds(3.7*d,.62,z,.83,1.05,0x496b3e,17)
     shadow(3.7*d,.133,z,2.5,2.5)
    }
    fronds(3.7*d,.8,-24,.59,.82,0x57704c)
    for(let i=0;i<5;i++)box(d*(2.6+i*1.03),2.38,-21.19,.068,3.9,.08,bronze,'brushed-alloy')
    // Inner vestibule entry jambs stand outside the 4.8 m open centre.
    box(d*2.49,1.76,-21.17,.155,3.47,.24,teal)
    box(d*2.494,1.8,-21.304,.036,3.35,.033,brass,'brushed-alloy')
   }
   frame('south',0,3.62,-21.35,5.15,.727,bronze,.83)
   face('meridian',0,3.62,-21.39,4.92,.667,S,cream,.723)
   field('paving',-2.4,2.4,-34,-21.2,.131,0xd9c7b6,3.6)
   joint(-2.4,2.4,-34,-21.2,.137,false)
   for(let z of [-31.8,-27.1,-22.4])inset(0,.137,z,.65)
   crumbs(1.55,.142,-29,8,1.3)
 })
 zone('Foyer • timepieces',52,()=>{
   field('terrazzo',-7.79,7.79,-20.99,-12,.158,0xf7e7cc,4.8,8.4,0,false,.13)
   joint(-7.79,7.79,-20.99,-12,.162,false)
   feet(0,.165,-19.32,4.14,2.5,teal)
   horizontal('meridian',0,.172,-19.36,3.17,.49,cream,PI,.24)
   for(let d of [-1,1]){
    horizontal('plain',d*1.67,.17,-14.92,.105,6.1,teal)
    horizontal('brushed-alloy',d*1.8,.17,-14.92,.043,6.1,brass)
    here(7.78*d,0,-16.5,-E*d,()=>{
     panel('concrete',0,7.12,0,8.97,5.76,0xe9d6bd,2.94)
     box(0,4.28,.08,8.96,.23,.18,teal)
     box(0,4.16,.126,8.96,.04,.16,brass,'brushed-alloy')
     for(let j=0;j<3;j++)frame(['1986','reel','ridge','dress','music','swim'][(d>0?0:3)+j],-2.83+j*2.83,6.78,.076,2.13,3.16)
    })
   }
   frame('meridian',0,5.2,-20.806,9.98,1.43)
   field('acoustic',-7.8,7.8,-20.83,-12.04,9.883,0xe8dcc6,3.1,0,0,true)
   way('public',0,4.615,-11.57,S,5.72,.78,.44)
   box(0,4.37,-11.91,15.6,.34,.29,teal)
   box(0,4.2,-11.92,15.67,.05,.33,brass,'brushed-alloy')
   for(let x of [-6,-3.85,3.85,6])down(x,4.598,-10,1.12,.48)
   for(let x of [-7.71,7.71])box(x,2.4,-11.94,.16,4.48,.183,bronze,'brushed-alloy')
   fronds(5,.74,-17.8,1.13,1.46,0x346139,19)
   shadow(5,.167,-17.8,3.35,3.14)
   shadow(-5.8,.169,-16,3.1,1.43)
   crumbs(-1.6,.176,-14.8,7)
 })
 zone('Center Court • compass',60,()=>{
   field('stone',-7.79,35.79,-12,6,.16,0xf4e4ce,4.8,-10,0,false,.18)
   // Recover the exact foyer medallion centre and radii, with cut-brass compass points.
   disk(0,.164,-.6,5.1,0x425d56,-E,'stone',.2)
   ring(0,.166,-.6,5.1,.105,brass);ring(0,.166,-.6,4.85,.79,cream,'terrazzo')
   ring(0,.166,-.6,3.86,.059,brass)
   for(let i=0;i<32;i++){
    const a=2*PI*i/32
    horizontal('plain',Math.sin(a)*4.46,.17,-.6+Math.cos(a)*4.46,.19,.19,teal,PI/4+a)
    if(i%2===0){
     const r=i%4===0?2.24:1.98
     horizontal('brushed-alloy',Math.sin(a)*r,.17,-.6+Math.cos(a)*r,i%4?.04:.104,i%4?1.42:2.32,brass,a)
    }
   }
   disk(0,.169,-.6,1.08,0xf1ce81);disk(0,.172,-.6,.964,teal);ring(0,.175,-.6,.68,.048,brass)
   for(let [x,z,w,d,y] of [[-5,-8.2,1.8,1.5,.6],[-4.6,4.3,1.6,1.2,.6],[21.4,-4.6,2.2,1.6,.6],[21.6,4.4,2,1.4,.6],[5.5,-2.2,2.4,2.2,.48],[6.6,3.1,2.2,2,.48],[14.2,2.15,1.05,1.05,.48],[18.6,-5.85,2.2,1.6,.48],[22.5,-1.6,2.8,2.6,.48],[4.2,5.2,1.7,1.4,.48]]){
     shadow(x,.176,z,w*1.62,d*1.82)
     box(x,(G+y)*.5,z,w+.034,y-G-.04,d+.034,0xb99972,'glazed-brick')
     box(x,y-.025,z,w+.065,.049,d+.065,0x806443,'brushed-alloy')
     box(x,y+.005,z,w-.14,.02,d-.14,0x615439,'gravel')
     fronds(x-.18,y+.03,z,.72,.74,0x3d693b,11)
     fronds(x+.26,y+.03,z+.12,.54,.49,0x788642,8)
   }
   for(let [x,z] of [[-5,-6.4],[14,-3.5],[21.4,-6.3]])shadow(x,.179,z,2.46,1.2)
   for(let [x,z] of [[2.4,-5.4],[10.6,4]]){
    const color=x<5?0x334443:0x572734
    for(let d of [-1,1])here(x,0,z,d===1?N:S,()=>{
     panel('slats',0,.657,.915,3.18,.873,0xc9996e,1.7)
     for(let j of [.28,1.045])box(0,j,.928,3.22,.04,.04,brass,'brushed-alloy')
     box(0,.68,.935,1.34,.486,.04,color)
     for(let i of [-1,1])box(0,.68+i*.18,.96,1.23,.018,.012,brass)
     if(x<5){
       disk(0,.68,.964,.146,brass,0);disk(0,.68,.967,.127,cream,0)
       box(.04,.716,.973,.107,.016,.014,ink,'plain',0,0,.72)
       box(-.04,.68,.973,.087,.017,.014,ink)
     }else{face('1986',0,.68,.96,.26,.36)}
     box(0,2.707,1.042,3.44,.173,.062,color)
     box(0,2.63,1.068,3.44,.033,.037,brass,'brushed-alloy')
     for(let j=-1;j<=1;j++)spot(j*.93,2.658,.72,.074)
    })
    shadow(x,.18,z,5.15,3.42)
   }
   crumbs(3.34,.181,-6.9,11,2.5);crumbs(-3,.183,1,4);crumbs(11,.179,2.5,7)
 })
 zone('Court portals',58,()=>{
  for(let [x,yaw,sign] of [[-8,E,'wings'],[36,W,'food']]){
   here(x,0,0,yaw,()=>{
    for(let [l,r] of [[-11.98,-3.01],[3.01,5.99]]){
     if(x===-8)[l,r]=[-r,-l]
     const mid=(l+r)*.5
     panel('concrete',mid,2.34,.217,r-l,4.36,0xeee4cf,2.18,.36,.09)
     trim(mid,.16,.238,r-l,4.24)
     for(let j=l+.23;j<r;j+=2.15)box(j,2.43,.255,.045,4.04,.048,bronze,'brushed-alloy')
     leaflet(mid,1.88,.334,1.24,r-l>4?'dir':x<0?'swim':'menu')
    }
    for(let d of [-1,1])box(d*3.15,1.99,.244,.27,3.72,.19,teal)
    box(0,4.06,.282,6.73,.81,.17,teal)
    frame(sign,0,4.05,.411,5.27,.69,brass)
   })
  }
  for(let x of [-15,15,38,59])for(let z of [-6.3,5.5]){
    box(x,2.47,z,.554,3.97,.554,0xe0c7a4,'concrete')
    box(x,7.38,z,.553,5.32,.553,0xd5be9c,'concrete')
    for(let y of [.51,.67,4.385,4.83,9.91])box(x,y,z,.624,.071,.624,bronze,'brushed-alloy')
    box(x,4.61,z,1.431,.18,1.431,teal)
   }
 })
}

