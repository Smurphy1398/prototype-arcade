import {seeded,PI,E,W,S,N} from './kit.js'
import {clusterAt} from './housing.js'
import {warm,cool,counter} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.sm2.1-bc805b890d9e/library/light/bounce.js'

const steel=0x63716f,dark=0x283436,trim=0xb2bbb2,ivory=0xdacd9a,red=0xb64a32,blue=0x4c7c83

export function pinboard(k,x,y,z,width,height,yaw,ids){
 const {box,face}=k,dx=Math.sin(yaw),dz=Math.cos(yaw)
 box(x+dx*.026,y,z+dz*.026,width,height,.056,0x39433f,yaw)
 box(x+dx*.056,y,z+dz*.056,width-.066,height-.066,.016,0x965e39,yaw)
 ids.forEach((id,i)=>{
   const u=width*((i+.54)/ids.length-.5),h=height*(i%2?.592:.684)
   const xx=x+dx*.068+dz*u,zz=z+dz*.068-dx*u
   face(id,xx,y+(i%2?.034:-.032),zz,width/ids.length*.793,h,yaw,.201,(i%2?.053:-.045))
   box(xx+dx*.009,y+(i%2?.034:-.032)+h*.451,zz+dz*.009,.037,.032,.021,i%2?ivory:red,yaw)
 })
}
export function strip(k,x,y,z,w,yaw=0,tint=0xffdda4){
 const {box}=k,dx=Math.sin(yaw),dz=Math.cos(yaw)
 box(x+dx*.041,y,z+dz*.041,w,.189,.092,dark,yaw)
 box(x+dx*.093,y,z+dz*.093,w-.112,.107,.051,tint,yaw,0,0,.906)
 for(const u of [-.414,0,.414]){
   box(x+dx*.113+dz*u*w,y,z+dz*.113-dx*u*w,.022,.163,.039,steel,yaw)
 }
}
export function offices(c,k){
 const {box,cyl,ring,oval,face,lay,placard,area}=k
 area('administration',29)
 // Two long partitions share a battered dado with protective strips and
 // a lighter skirting. Run it on the measured wall, outside the door returns.
 for(const z of [26.95,33.25])for(const s of [-1,1]){
   const Z=z+s*.089
   box(19.956,.553,Z,10.814,.948,.019,0x3b545c)
   box(19.956,1.017,Z+s*.012,10.832,.081,.022,0x7d5b3a)
   box(19.956,.115,Z+s*.014,10.824,.126,.02,0x263637)
   for(let j=0;j<14;j++)box(14.61+j*.814,.545,Z+s*.014,.029,.875,.012,0x35474c)
 }
 // The original interview chair at the warden's desk has a seat and back with no supports.
 for(const x of [18.965,19.435]){
  for(const z of [36.155,36.555])box(x,.293,z,.043,.43,.043,0x684c36)
  box(x,.393,36.355,.034,.044,.44,0x8f6643)
  box(x,.8,36.365,.061,.047,.476,0x926d49)
  box(x,.68,36.54,.04,.218,.04,0x694730)
 }
 box(19.2,.624,36.35,.53,.052,.428,0x53372d)
 // Lift the dark wood faces with edge banding, hardware and drawer reveals.
 for(const [x,z,w,d] of [[19.2,37.4,2.2,.85],[20.2,22.8,1.6,.7],[19.5,30.6,1.5,.65],[23.2,28.7,1.45,.62]]){
  box(x,.74,z,w+.032,.063,d+.027,0x976b43)
  for(let i=0;i<3;i++){
    box(x-w/2-.009,.579-i*.177,z,.023,.156,d*.838,0x67472e)
    box(x-w/2-.031,.594-i*.177,z,.028,.025,.143,0xb89556)
  }
 }
 // Keep the original screen, keyboard, files, loot cabinet and office doors clear.
 function deskLight(x,z){
   cyl(x,.798,z,.115,.036,0x3c4037)
   cyl(x,1.012,z,.017,.422,0xb99758)
   cyl(x,1.18,z,.039,.04,0x967449)
   oval(x,1.27,z,.32,.155,.169,0x285849)
   box(x,1.222,z,.27,.026,.119,0xffd587,0,0,0,.91)
 }
 deskLight(18.51,37.167)
 deskLight(23.63,28.59)
 box(19.2,.778,37.4,2.192,.007,.847,0x765238)
 face('terminal',19.8,1.02,37.768,.277,.192,0,.655)
 for(let i=0;i<7;i++)box(19.648+i*.05,.835,37.811,.04,.01,.127,0x3a4141)
 lay('duty',19.16,.783,37.37,.28,.334,-.08)
 lay('letter',18.884,.784,37.535,.234,.276,.12)
 lay('intake',20.1,.784,22.715,.22,.277,.215)
 box(19.315,.79,37.42,.012,.012,.157,0x2e3b43,-.05)
 lay('letter',19.47,.786,30.58,.23,.298,-.026)
 // The existing bookcase is a solid with three spines. Dress its surface.
 const volumes=[0x37536a,0x72352d,0x536047,0x775541,0x9b6943,0x574849]
 const rand=seeded(911)
 for(let level=0;level<=5;level++){
  const y=.1+level*.354
  // Leave the annex locker footprint uninterrupted at the east end.
  box(24.309,y,level<5?35.056:35.6,.107,.041,level<5?.924:2.012,0x815b35)
  if(level===5)continue
  for(let j=0;j<17;j++){
    const z=34.693+j*.112
    if(level<5&&z>35.45||Math.abs(z-36)<.185||level===3&&Math.abs(z-35.2)<.16||level===4&&Math.abs(z-35.8)<.18||rand()<.191)continue
    const ht=.214+rand()*.111
    box(24.311,y+.021+ht/2,z,.076,ht,.103,volumes[rand()*6|0])
    box(24.27,y+.067,z,.006,.021,.083,ivory)
  }
 }
 for(const x of [24.255,24.293])box(x,.949,34.614,.04,1.905,.046,0x815b35)
 pinboard(k,17.8,1.862,33.321,1.86,.996,S,['duty','log','calendar','intake'])
 pinboard(k,21.82,1.706,26.879,1.69,.93,N,['chart','log','letter'])
 pinboard(k,18.11,1.864,27.021,1.49,.83,S,['calendar','letter','card1'])
 placard('records',14.379,1.738,24.6,1.14,.48,W)
 face('seal',14.369,1.792,36.036,.592,.592,W,.43)
 strip(k,17.81,2.599,33.321,1.289)
 strip(k,20.93,2.521,26.879,1.22,N,0xcddce2)
 // Staff side recline. Small objects sit directly on surveyed horizontal surfaces.
 clusterAt(c,'Administration • shift handover',[
  {key:'phone',x:19.889,y:.78,z:37.235,scale:.871,yaw:PI-.18},
  {key:'mug',x:18.61,y:.78,z:37.571,scale:1.04,finish:2},
  {key:'snapshot',x:19.323,y:.78,z:37.115,scale:.71,yaw:.19},
  {key:'files',x:22.849,y:.78,z:28.69,scale:.819,yaw:-.092},
  {key:'papers',x:19.01,y:.78,z:30.595,scale:.72,yaw:.24},
  {key:'radio',x:20.794,y:.78,z:22.609,scale:.639,yaw:-.197},
  {key:'thermos',x:7.924,y:.795,z:37.005,scale:.85},
  {key:'mug',x:8.574,y:.795,z:37.466,scale:.79},
  {key:'headset',x:8.773,y:.92,z:29.53,scale:.87},
  {key:'files',x:8.258,y:1.1,z:26.878,scale:.713},
  {key:'radio',x:5.65,y:1.1,z:26.694,scale:.86,yaw:2.9}
 ],[[18.53,1.19,37.194,warm,.29,3],[23.63,1.219,28.59,warm,.235,2.8],[7,2.2,26.5,counter,.227,4]])
 lay('intake',6.984,1.104,26.724,.258,.33,.215)
 lay('duty',7.304,1.105,26.758,.249,.31,-.077)
 box(8.355,1.429,21.3,.065,.112,.085,0x101919)
 cyl(8.399,1.429,21.3,.052,.045,0x1b2c30,0,E)
 cyl(8.424,1.429,21.3,.032,.005,0x5d99ad,0,E)
 box(8.2,1.594,21.3,.107,.104,.123,steel)
 box(8.257,1.594,21.3,.014,.077,.098,0xe5f4de,0,0,0,.63)
 strip(k,11.477,2.97,21.3,1.42,W,0xc7dee9)
 // Property labels applied to existing cartons, skipping the missing carton.
 for(let j=0;j<3;j++)for(let i=0;i<4;i++){
   if(j===1&&i===2)continue
   face('box',17.345,1.315+j*.49,42.82+i*.64,.19,.088,W,.19)
 }
 area('visitation',32)
 for(let j=0;j<3;j++){
   const z=36+j*2
   for(const s of [-1,1]){
     const yaw=s===1?E:W
     // Six receivers in R1 hover above the ledge. Cradles return to the ledge at y=1.06.
     box(-6+s*.225,1.344,z-.43,.099,.569,.179,dark)
     for(const dy of [-.117,.117]){
       box(-6+s*.276,1.45+dy,z-.43,.117,.063,.14,steel)
       cyl(-6+s*.344,1.45+dy,z-.43,.059,.09,0x1c2224,0,E)
     }
     for(let i=0;i<9;i++)ring(-6+s*.325,1.094+i*.021,z-.434,.022,dark,E)
     placard('phone'+(j+1),-6+s*.142,2.749,z,.341,.341,yaw,.478)
     box(-6+s*.081,1.722,z+.561,.137,1.34,.047,steel)
     box(-6+s*.081,1.722,z-.561,.137,1.34,.047,steel)
   }
 }
 lay('kid',-6.239,1.064,38.092,.244,.187,W)
 lay('letter',-5.805,1.064,40.09,.297,.224,E)
 lay('card2',-6.261,1.064,38.312,.169,.146,W+.24)
 pinboard(k,-11.859,1.665,37.73,1.716,1.01,E,['rules','intake','letter'])
 strip(k,-11.859,2.489,37.73,1.33,E)
 strip(k,-5.859,2.637,37.013,1.383,E)
 strip(k,-6.141,2.637,38.984,1.383,W)
 placard('signIn',-10.99,1.726,42.142,1.37,.62)
}

export function clinical(c,k){
 const {box,cyl,face,ring,lay,oval,area,cloth,placard}=k
 area('ward and exam',30)
 const blankets=[0x78969b,0x5a8680,0x54717b,0x829c89]
 function bed(x,z,s,style,exam=false){
  const foot=x-.999*s
  box(x,.395,z,1.887,.051,.766,0x959e92)
  // Keep the stained bed as authored. Other blankets are folded, tucked or pulled to one side.
  if(style>0){
   const length=style%3===1?.545:style%3===2?1.18:.815
   const u=x+s*(length/2-.824)
   cloth(u,.542,z,.812,length,blankets[style%4],.445*style,E,.064)
   for(const i of [0,.049])box(u+s*(length/2-.079-i),.606,z,.023,.012,.695,0xbdccc2)
  }
  // Low enamel rails attach inside each existing footboard.
  for(const t of [-1,1]){
    box(foot,.573,z+t*.353,.026,.311,.027,trim)
    for(const m of [-1,1]){
     cyl(x+.847*m,.115,z+.319*t,.053,.041,dark,E)
     cyl(x+.847*m,.115,z+.344*t,.028,.012,trim,E)
    }
  }
  box(foot,.729,z,.029,.024,.727,trim)
  box(foot-s*.021,.563,z,.029,.288,.237,0x725740)
  face('chart',foot-s*.039,.563,z,.211,.261,-s*E,.12)
  box(foot-s*.04,.701,z,.026,.039,.116,steel)
  if(!exam){
    // A second short rail is supported by the frame underneath the existing pillow.
    for(const t of [-1,1])box(x+s*.98,.681,z+t*.364,.025,.262,.03,trim)
    box(x+s*.98,.811,z,.028,.028,.749,trim)
  }
 }
 for(let j=0;j<4;j++)for(const s of [-1,1])bed(-55+2.4*s,21+2.6*j,s,j*2+(s>0?1:0))
 bed(-60.8,36.6,-1,5,true)
 pinboard(k,-58.661,1.85,32.329,1.295,.79,N,['chart','log','duty'])
 strip(k,-58.65,2.384,32.329,1.326,N,0xd2f2ea)
 pinboard(k,-64.329,1.794,36.7,1.339,.85,E,['chart','calendar','letter'])
 placard('clinic',-63.433,2.211,32.472,1.596,.583,S)
 face('cross',-63.438,1.524,32.477,.38,.38,0,.38,0,0xb44538)
 lay('chart',-58.534,.834,30.134,.232,.322,.109)
 // Add prescription labels to the stationary shelves, not the stock or pickup containers.
 for(const [x,z] of [[-49.4,38.6],[-47.1,36.4]]){
  for(const y of [.754,1.094,1.434])for(const i of [-1,0,1]){
   face('box',x+i*.405,y-.018,z+.2,.135,.044,0,.138)
   face('box',x+i*.405,y-.018,z-.2,.135,.044,PI,.138)
  }
 }
 clusterAt(c,'Ward • rounds',[
   {key:'phone',x:-58.945,y:.832,z:29.976,scale:.81,yaw:3.32},
   {key:'mug',x:-58.232,y:.832,z:30.281,scale:.84},
   {key:'linen',x:-61.238,y:.541,z:36.598,scale:.52}
 ],[[-58.55,1.78,30.273,cool,.137,3]])
}
export function dining(c,k){
 const {box,cyl,face,lay,ring,oval,placard,area}=k
 area('meal service',29)
 // The two L-shaped brass queue rails had no uprights in R1. Fix their feet to the
 // overturned tables and crate faces, without introducing a new fence across the aisle.
 for(const s of [-1,1]){
   const x=-51+s*3.3
   box(x,.599,-6,.042,.73,.042,steel)
   box(x,.846,-8.05,.056,.233,.056,steel)
   box(x-s*.18,.732,-8.05,.412,.041,.117,steel)
   box(x-s*.53,.826,-8.05,.036,.245,.036,steel)
   box(x-s*.307,.953,-8.05,.737,.037,.033,0xbc934f)
 }
 // Shallow rubber tray mats close the gap between the original trays and table tops.
 for(const [x,z] of [[-62.301,-15.478],[-62.416,-10.178],[-62.476,-.178],[-58.692,-13.196],[-58.589,-2.596],[-54.102,-16.416],[-54.025,-1.415],[-48.015,-8.623],[-48.008,-3.823],[-40.755,-12.185],[-54.145,1.184],[-48.045,1.177]]){
   box(x,.781,z,.414,.029,.315,0x485958)
 }
 function tray(x,y,z,i){
   const color=i%2?0x638784:0x8a9a96
   box(x,y+.019,z,.372,.033,.246,color)
   box(x-.066,y+.039,z,.182,.01,.194,0x415752)
   box(x+.104,y+.039,z+.056,.104,.009,.087,0x456362)
   box(x+.104,y+.039,z-.056,.104,.009,.087,0x495e57)
   if(i%3===0){
     oval(x-.068,y+.056,z,.135,.047,.155,0xc79151)
     oval(x+.107,y+.055,z-.054,.09,.028,.074,0x819255)
   }
   if(i%2===1){
     cyl(x,y+.062,z-.199,.046,.122,0xd2c9ac)
     cyl(x,y+.123,z-.199,.039,.004,0x544231)
   }
 }
 for(const [i,[x,z]] of [[-62.4,-15.5],[-58.6,-13.2],[-54.05,-16.4],[-47.95,-8.6],[-47.95,-3.8],[-40.8,-12.2],[-54.05,1.2],[-47.95,1.2]].entries()){
   tray(x-.566,.768,z+.105,i)
   if(i%3!==1)tray(x+.532,.768,z-.101,i+1)
   if(i%2===0)lay('letter',x+.021,.77,z-.249,.12,.127,.13)
 }
 // Menu board and two suspenders. Its lower edge clears the serving glass.
 for(const z of [-14.278,-13.16])cyl(-45.51,3.268,z,.016,1.419,steel)
 box(-45.51,2.052,-13.719,.064,1.025,1.486,0x273936)
 face('meal',-45.547,2.052,-13.719,1.406,.951,W,.295)
 face('meal',-45.474,2.052,-13.719,1.406,.951,E,.295)
 for(let i=0;i<3;i++){
   const z=-15.25+i*2.236
   box(-45.797,.515,z,.048,.75,2.167,0x567775)
   for(const h of [.182,.838])box(-45.831,h,z,.022,.019,2.17,trim)
 }
 face('seal',-45.832,.524,-13.007,.499,.499,W,.382)
 for(let i=0;i<8;i++)box(-45.402,1.018+.035*i,-10,.449,.031,.311,i%2?0x8caaa8:0x688483)
 // Wall-backed duty board in the dining link, halfway between its two openings.
 placard('mess',-48.152,1.961,-24.3,2.011,.759,W)
 strip(k,-48.152,2.609,-24.3,1.516,W)
 // Kitchen pass. Keep the active stove and its existing pots clear.
 for(let i=0;i<4;i++){
   const z=-9.991+i*.773
   box(-34.891,1.104,z,.39,.254,.611,0x66716c)
   box(-34.891,1.236,z,.418,.028,.636,0xaeb4a5)
   box(-34.879,1.269,z,.054,.05,.168,0x343b38)
   face('box',-34.69,1.104,z,.281,.131,E,.19)
 }
 for(let j=0;j<3;j++){
  const z=-15.38+j*.404
  for(let i=0;i<3;i++){
    const x=-23.32+i*.176
    cyl(x,.99,z,.076,.18,0xb2b3a2)
    cyl(x,.99,z,.077,.122,j===0?red:j===1?blue:ivory)
    cyl(x,1.084,z,.067,.009,0x8b8d81)
  }
 }
 clusterAt(c,'Kitchen • close of service',[
   {key:'dishes',x:-34.92,y:.976,z:-3.71,yaw:E,scale:.77},
   {key:'kettle',x:-34.89,y:.976,z:-2.871,yaw:.15,scale:.927},
   {key:'mug',x:-23.126,y:.9,z:-13.79,scale:1.1},
   {key:'papers',x:-23.137,y:.9,z:-13.05,scale:.81,yaw:E},
   {key:'thermos',x:-23.126,y:.9,z:-12.437,scale:.963}
 ],[[-34.3,2.38,-3.31,counter,.15,3],[-23.8,2.468,-13.88,warm,.12,3]])
}

