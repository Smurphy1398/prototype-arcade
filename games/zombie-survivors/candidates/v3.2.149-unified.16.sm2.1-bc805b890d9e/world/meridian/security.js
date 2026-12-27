import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function security(k,c){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,pendant,crumbs,joint,leaflet,trim,feet,way,paper,inset,missing}=details(k)

 const R=10.425,f=10.608,blue=0x365566,sea=0x687979,amber=0xd89041,chalk=0xdbd8c9
 zone('Operations • control room',31,()=>{
   field('carpet',-49.84,-29.364,12.658,28.56,f,0x70838b,3.881)
   field('terrazzo',-49.84,-29.29,28.56,31.142,f,0xc2b8a2,3.12,-3.83,29.91)
   joint(-49.841,-29.29,28.335,31.32,f+.005,true,blue,.091)
   field('acoustic',-49.84,-29.36,12.65,31.23,14.295,0xc5c5bc,3.241,0,0,true,.087)
   for(let z of [20.9,26.2])for(let x of [-45,-39.5,-34])down(x,14.107,z,1.747,.366,x!==-34||z>21,0xecf6ee)
   for(let d of [-1,1])here(d<0?-49.851:-29.341,R,20.448,d<0?E:W,()=>{
     panel('concrete',0,1.908,0,15.52,3.787,chalk,2.71,.231)
     panel('glazed-brick',0,.712,.031,15.52,1.357,blue,2.4)
     trim(0,0,.037,15.52,3.784,blue,silver)
     box(0,1.437,.056,15.51,.078,.06,amber)
     for(let x of [-5.36,4.138])frame(x<0?'evac':'dir',x,2.339,.085,1.012,1.41,silver,.402)
   })
   frame('security',-39.6,13.124,12.716,5.482,.84,bronze,.484)
   // The original narrow edge and the back of each monitor remain in
   // place. The chair side gets a stand, status, display and keyboard.
   box(-39.5,11.261,17.302,12.314,.051,1.164,0x91604b,'oak')
   shadow(-39.5,f+.006,17.317,14.98,2.944)
   for(let i=0;i<7;i++){
     let x=-44.6+1.7*i,on=[1,3,4].includes(i)
     here(x,R,16.75,N,()=>{
       box(0,1.058,.121,.192,.398,.161,ink,'brushed-alloy')
       box(0,1.442,.058,1.146,.701,.024,ink)
       face('grate',0,1.47,.078,1.112,.618,0,on?0x709da2:0x17272e,on?.714:.02)
       face('plain',.525,1.104,.078,.039,.012,0,on?0x7cf199:0xf87924,.842)
       if(on){
          face('plain',0,1.461,.084,.763,.163,0,ink,.597)
          face(i===3?'security':'closed',0,1.461,.088,i===3?.715:.091,i===3?.117:.131,0,silver,.725)
       }
       box(0,.883,.79,.835,.05,.296,ink)
       horizontal('quilt',0,.911,.788,.776,.266,0x616561)
       box(.532,.889,.795,.11,.074,.165,0x263233,'plain',-.24)
       if(i===4)horizontal('evac',-.424,.918,.781,.335,.452,chalk,.524)
       shadow(0,.19,2.6,1.61,1.733)
       box(0,.454,2.6,.757,.094,.732,blue,'carpet')
       // Seat back stays on the existing stool footprint.
       box(0,.774,2.923,.717,.696,.086,ink,'brushed-alloy')
       box(0,.904,2.887,.729,.413,.116,blue,'carpet')
     })
   }
   for(const [x,z,w,d,h] of [[-46.4,23.75,3.4,.62,11.145],[-34,23.75,3.4,.62,11.145],[-46,26.35,2.2,1.05,11.185],[-35.4,26,3.5,1.12,11.165]]){
     shadow(x,f+.008,z,w*1.407,d*1.967)
     box(x,h+.012,z,w+.04,.032,d+.032,0xae7953,'oak')
     for(let j=0;j<4;j++)horizontal(j===3?'evac':'linen',x+(rand()-.5)*(w-.47),h+.033+.002*j,z,.296,.394,j%2?chalk:silver,rand())
     pole(x-w*.36,h+.123,z,.069,.191,chalk,'plain')
     disk(x-w*.36,h+.221,z,.058,0x4e2714)
   }
   crumbs(-35,f+.009,21,9,2.542)
 })
 zone('Operations • ready rooms',29,()=>{
   for(let [x,X,door,key,mat,tint] of [[-49.84,-39.647,-44.8,'crew','carpet',0xad8473],[-39.355,-34.35,-36.8,'back','concrete',0x909e9d],[-34.065,-29.35,-31.6,'rest','terrazzo',0xb6cbcb]]){
     field(mat,x,X,31.388,37.862,f,tint,3.272)
     // Leave the original room-specific plaques legible below this rail.
     box(door,14.071,31.127,Math.min(3.54,X-x-.24),.089,.11,blue,'brushed-alloy')
     down((x+X)*.5,14.319,34.1,1.66,.388,true,0xeaf5e8)
     for(let p of [x+.15,X-.15])box(p,12.283,31.162,.138,3.69,.136,blue,'brushed-alloy')
   }
   here(-46,12.425,37.694,S,()=>{
     for(let i=-2;i<=2;i++)paper(i*.543,rand()*.413-.221,.029,.354,['evac','dir','closed','1986','music'][i+2],rand()*.281-.144)
   })
   here(-29.036,R,29.92,E,()=>{
     frame('security',0,3.24,.053,4.859,.693,amber,.537)
     for(let d of [-1,1]){
       box(d*1.318,1.35,.042,.147,2.688,.144,blue)
       face('caution',d*1.318,1.336,.12,.148,.498)
     }
   })
   here(-39.599,R,12.324,S,()=>{
     panel('slats',0,1.834,0,7.938,3.375,0x97754b,2.67)
     frame('security',0,1.896,.306,6.763,.94,brass,.418)
     box(0,1.896,.184,6.69,.846,.311,ink)
     for(let d of [-1,1])box(d*8.127,1.84,.092,.12,2.614,.172,0xffdeb1,'plain',0,.656)
   })
 })
}

