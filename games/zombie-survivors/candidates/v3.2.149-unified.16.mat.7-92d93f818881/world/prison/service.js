import {E,W,N,S,PI,seeded} from './kit.js'
import {clusterAt} from './housing.js'
import {pinboard,strip} from './rooms.js'
import {counter,cool,warm} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/library/light/bounce.js'
const iron=0x4d6160,nickel=0x93a09a,black=0x243438,yellow=0xc39146,rust=0xad5434

export function machine(k,x,y,z,yaw,i=0){
 const {cyl,ring,face,box}=k,dz=Math.cos(yaw),dx=Math.sin(yaw)
 box(x,y,z,.439,.605,.109,iron,yaw)
 face('vent',x+dx*.061,y-.117,z+dz*.061,.354,.257,yaw,.23)
 face('dial',x+dx*.061+dz*.075,y+.141,z+dz*.061-dx*.075,.162,.162,yaw,.34)
 for(let j=0;j<3;j++){
  box(x+dx*.067-dz*.125,y+.057+j*.072,z+dz*.067+dx*.125,.048,.037,.033,
    i%3===j?0xf4a749:black,yaw,0,0,i%3===j?.799:.2)
 }
 box(x,y+.306,z,.484,.037,.172,nickel,yaw)
}
export function service(c,k){
 const {box,cyl,face,ring,area,lay,oval,placard}=k
 area('laundry and boiler',30)
 // Twelve host machines, two opposing runs. Closed fronts remain readable from the aisle.
 for(let i=0;i<6;i++){
  const x=73.35+i*.85
  for(const s of [1,-1]){
   const z=s>0?-36.55:-29.9,yaw=s>0?S:N
   box(x,1.066,z+s*.352,.671,.154,.019,iron)
   box(x-.21,1.073,z+s*.368,.154,.061,.024,0xd4cfb3)
   cyl(x-.029,1.067,z+s*.371,.045,.033,0x29383a,E)
   cyl(x-.029,1.067,z+s*.392,.034,.014,0xb8b8a9,E)
   ring(x,.66,z+s*.397,.241,nickel)
   ring(x,.66,z+s*.405,.191,iron)
   face('vent',x,.247,z+s*.36,.467,.097,yaw,.198)
   for(const d of [-1,1])box(x+d*.29,.12,z+s*.354,.071,.093,.031,iron)
   if((s>0&&i===3)||(s<0&&i===0))lay('washcare',x,1.224,z,.237,.307,yaw+.115)
  }
 }
 pinboard(k,70.482,1.83,-36.63,1.696,.823,E,['washcare','duty','log'])
 strip(k,70.482,2.479,-36.63,1.36,E,0xd6ece8)
 placard('linen',80.539,2.75,-33.471,2.173,.749,W,.436)
 face('hatch',80.533,1.358,-33.47,2.22,.116,W,.21)
 // Return cart and folded parcels sit on a fixed metal counter near the dock.
 clusterAt(c,'Laundry • unclaimed effects',[
  {key:'linen',x:74.205,y:1.22,z:-36.516,finish:1,scale:.827},
  {key:'linen',x:77.545,y:1.22,z:-29.957,finish:2,scale:.695},
  {key:'mug',x:77.094,y:1.22,z:-30.073,scale:.82},
  {key:'papers',x:79.496,y:1.23,z:-19.708,scale:.797},
  {key:'radio',x:78.625,y:1.23,z:-19.636,scale:.73,yaw:N}
 ],[[75.41,2.85,-33.961,counter,.185,6]])
 for(let i=0;i<2;i++){
  const x=84.35+i*2.8,z=-32.6
  for(const y of [.328,1.537,2.28])cyl(x,y,z,.733,.071,iron)
  cylinderBand(k,x,1.139,z,.732,1.129)
  // G05 cross pipe at 2.85, front at +.07. Seat gauge on a flange.
  cyl(x,2.848,z+.087,.208,.149,iron,E)
  cyl(x,2.848,z+.166,.185,.034,nickel,E)
  face('dial',x,2.848,z+.186,.342,.342,S,.558)
  cyl(x,2.672,z,.054,.24,iron)
  cyl(x,1.55,z+.747,.079,.095,iron,E)
  machine(k,x,1.972,z+.753,S,i)
  box(x,1.165,z+.739,.463,.239,.034,0x2c3a39)
  face('hatch',x,1.165,z+.762,.439,.222,S)
  for(const a of [-.58,.58])cyl(x+a,.904,z+.48,.031,1.67,0x885537)
 }
 for(let i=0;i<2;i++){
  const z=-26.4-i*.37
  cyl(85.9,3.249,z,.074,10.746,iron,0,E)
  for(let x=81;x<=91;x+=2)cyl(x,3.249,z,.084,.108,i?yellow:rust,0,E)
 }
 for(const x of [81.43,85.4,90.22]){
  box(x,3.169,-26.57,.077,.079,.743,iron)
  box(x,3.67,-26.916,.053,1.056,.059,iron)
 }
 pinboard(k,80.703,1.823,-26.247,1.47,.858,E,['log','washcare','duty'])
 strip(k,80.703,2.518,-26.247,1.39,E)
 machine(k,91.219,1.71,-28.96,W,2)
 area('workshop',33)
 // Existing workbench and storage staff entrance stay interactive.
 lay('log',39.834,.974,-2.029,.312,.36,-.113)
 box(39.643,.982,-2.058,.013,.013,.21,rust,.247)
 for(let j=0;j<4;j++)cyl(40.21+.061*j,.996,-2.175,.027,.052,nickel)
 for(const s of [-1,1]){
  box(40,.88,-2+.427*s,2.27,.089,.023,0x62482e)
  box(40,.835,-2+.432*s,2.27,.024,.018,0xab8658)
 }
 clusterAt(c,'Maintenance • bench ledger',[
  {key:'mug',x:40.979,y:.972,z:-2.223,scale:.795,finish:2},
  {key:'thermos',x:39.205,y:.972,z:-1.78,scale:.866}
 ],[[40,2.361,-2,counter,.19,3.7]])
 placard('storage',39.706,2.047,-19.843,1.963,.799,S)
 strip(k,39.7,2.735,-19.843,1.424,S)
 // The small stores-to-laundry bridge has a paired gate at the far end.
 for(const s of [-1,1]){
  const z=-17+1.854*s
  for(const x of [51.7,58.2,64.7]){
    strip(k,x,2.485,z,1.262,s>0?N:S,0xd5dcc6)
    face('hatch',x,.723,z-s*.014,1.255,.125,s>0?N:S,.216)
  }
 }
 area('separation and loading',35)
 clusterAt(c,'Separation • night post',[
  {key:'radio',x:-74.875,y:.851,z:-48.625,scale:.838,yaw:E},
  {key:'mug',x:-74.13,y:.851,z:-48.47,scale:.813},
  {key:'papers',x:-74.414,y:.851,z:-48.813,scale:.746},
  {key:'phone',x:-76.69,y:.991,z:-50.552,scale:.927},
  {key:'files',x:-77.639,y:.991,z:-50.548,scale:.634}
 ],[[-74.5,2.082,-48.55,warm,.12,3]])
 lay('duty',-77.09,.994,-50.293,.254,.323,-.187)
 // The passage arch is part of the existing 180 mm partition at x -79.51.
 placard('isolation',-79.416,2.654,-46.311,1.894,.811,E,.525)
 strip(k,-79.416,3.276,-46.311,1.317,E)
 placard('staff',-79.605,2.625,-46.3,1.617,.627,W,.443)
 // SHU cells are separated from the visitor side by the original spine.
 for(let j=0;j<5;j++){
  const x=-90.55+2.45*j
  for(const s of [-1,1]){
   const z=-53.37+s*1.012
   box(x,2.699,z,.548,.168,.037,iron)
   for(let m=0;m<=j;m++)box(x-.19+.081*m,2.699,z-s*.024,.043,.117,.016,ivoryTone)
  }
 }
 pinboard(k,62.739,1.85,-71.858,1.64,.83,0,['log','letter','duty'])
 strip(k,62.724,2.53,-71.858,1.38)
 lay('log',60.91,1.124,-71.518,.29,.29,.146)
 box(61.13,1.132,-71.54,.013,.015,.188,rust,-.1)
 face('hatch',61,.93,-71.584,1.173,.116,S)
 placard('dock',62.638,2.259,-72.142,2.918,1.06,N,.441)
 strip(k,62.643,2.988,-72.142,1.623,N)
}
const ivoryTone=0xcbb989
function cylinderBand(k,x,y,z,r,h){
 for(let j=0;j<8;j++){
   const a=j*PI/4
   k.box(x+Math.sin(a)*r,y,z+Math.cos(a)*r,.035,h,.025,0x855e41,a)
 }
}

