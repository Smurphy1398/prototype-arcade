import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function fronts(k,c){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,pendant,crumbs,joint,leaflet,trim,feet,way,paper,inset,missing}=details(k)

 // Independent frontages. Keep the picture windows, glazing reveals,
 // access doors, drop canopy and the approach to each one on the host.
 const limestone=0xdac9ae,moss=0x326058,night=0x21353c,copper=0xd48952
 for(const [x,z,a,w,title] of [[0,192.27,N,6,'north'],[104.26,104,E,4,'east'],[-104.26,104,W,4,'west']]){
  zone('Canopy • '+title,72,()=>here(x,0,z,a,()=>{
    box(0,7.281,.114,10.06,4.416,.359,teal,'slats')
    frame(title==='north'?'jubilee':title==='east'?'eastgal':'westgal',0,7.364,.332,9.2,title==='north'?1.858:1.427,brass,.447)
    for(let d of [-1,1]){
      box(0,7.362+d*1.222,.305,9.484,.033,.061,bronze,'brushed-alloy')
      box(d*5.129,5.154,.213,.315,8.808,.407,copper,'brushed-alloy')
      box(d*5.13,2.116,.352,.583,4.168,.428,night,'glazed-brick')
      box(d*5.13,2.236,.586,.203,2.61,.063,cream,'plain',0,.586)
      if(w===4){
        panel('stone',d*5.967,2.122,.024,3.777,4.101,limestone,2.4)
        box(d*5.967,.515,.117,3.787,.811,.217,moss,'glazed-brick')
        leaflet(d*6.656,2.124,.183,1.331,d===1?'dir':'1986')
      }
    }
    frame(title,0,4.53,.808,6.461,.882,brass,.58)
    for(let t of [-1,1])box(t*2.46,4.534,.311,.092,.106,.988,teal)
    for(let t of [-1,1])horizontal('plain',t*3.49,.139,1.364,.141,2.573,bronze)
    field('paving',-3.924,3.924,.146,2.811,.134,0xb4a18d,4.37)
    crumbs(-2.31,.145,1.46,11,2.052)
  }))
 }
 zone('South road • library and arcade',68,()=>{
   here(-50,0,-30.284,S,()=>{
     // Lower course below the high reading room windows.
     panel('block',0,2.245,.014,55.41,4.244,0xb6654d,3.355,.486,.11)
     panel('glazed-brick',0,.557,.024,55.52,.873,0x634132,3.51)
     box(0,4.432,.05,55.76,.121,.158,bronze,'brushed-alloy')
     for(let i=-4;i<5;i++){
       const x=i*6.516
       box(x,2.384,.097,.222,4.321,.195,0x6b4235,'brushed-alloy')
       box(x,2.63,.206,.386,1.048,.236,night)
       box(x,2.63,.361,.266,.882,.12,0xffdea6,'plain',0,i===2?.123:.696)
     }
     for(let [x,art] of [[-22.816,'dir'],[-16.291,'booksale'],[-3.258,'arcade'],[9.774,'film'],[22.816,'1986']]){
       leaflet(x,2.509,.11,1.77,art)
     }
     frame('jubilee',16.29,2.556,.106,6.074,1.399,bronze,.365)
   })
   field('paving',-78,-22,-36.988,-34.86,.135,0xb9b9b1,4.87)
 })
 zone('Motor court • underpass',53,()=>{
    field('asphalt',68.347,87.761,-6.72,4.716,.149,0xbab9b2,4.633,0,0,false,.272)
    here(68.269,0,-1,E,()=>{
      frame('east',0,4.042,.102,5.891,.773,brass,.783)
      for(let d of [-1,1]){
        box(2.445*d,1.986,.059,.184,3.427,.192,night)
        box(2.445*d,2.202,.162,.116,2.481,.081,cream,'plain',0,.864)
      }
    })
    for(let t of [71,76,81,86])for(let d of [-1,1]){
      horizontal('plain',t,.158,d*3.64-1,2.14,.125,0xedad55,0,.493)
    }
 })

 zone('West parking • closed shutter',45,()=>{
   here(-126.776,0,104,W,()=>{
    panel('grate',0,1.536,.028,8.712,2.702,0xb6b7ab,4.392,.462)
    for(let d of [-1,1]){
     box(d*4.463,1.672,.026,.226,2.971,.317,night,'brushed-alloy')
     face('caution',d*4.465,1.436,.197,.211,2.433,N,0xf0db9f,.254)
    }
    box(0,.294,.122,8.724,.17,.108,night)
    box(0,1.44,.077,8.743,.157,.074,0xcc7c32,'brushed-alloy')
    paper(.038,1.621,.162,.695,'closed',.094)
    field('concrete',-5.432,5.432,.157,8.671,.228,0xc4bfb3,4.68)
    for(let d of [-1,1])horizontal('plain',d*4.12,.234,4.398,.126,8.311,copper)
    crumbs(2,.238,.847,13,1.44)
   })
 })
}

