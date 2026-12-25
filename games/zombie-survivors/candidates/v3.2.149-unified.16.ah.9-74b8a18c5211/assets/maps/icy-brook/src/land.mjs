// Coordinates are metres, +x east and +z south. Heights and collision use this same map.
export const WORLD = Object.freeze({ minX:-83, maxX:84, minZ:-73, maxZ:72 });
export const infectedSites=[[-66,-18],[-30,-23],[22,-18],[59,8],[31,33],[-57,-34],[23,-42],[60,-41],[-62,40],[-17,27],[38,47],[-71,-48],[64,-26],[-34,60]];
export const SPAWN = Object.freeze({ x:-28, z:43 });
export const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
export const mix=(a,b,t)=>a+(b-a)*t;
export const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export function rng(seed){
 const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 next.state=()=>seed>>>0;
 return next;
}
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function segmentDistance(x,z,a,b){
  let dx=b[0]-a[0],dz=b[1]-a[1];
  let t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);
  return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
}
export function pathDistance(x,z,path){let best=Infinity;for(let i=1;i<path.length;i++)best=Math.min(best,segmentDistance(x,z,path[i-1],path[i]));return best}
export const creekX=z=>4+6*Math.sin((z+8)*0.049)+2*Math.sin(z*0.111);
export const iceTop=-.55;
export function iceHeight(x,z){const ratio=Math.abs(x-creekX(z))/riverWidth(z);return iceTop+Math.min(1,ratio)**5*.045}
export const crossings=[{id:'county',z:1,half:3.8,span:13.6,deckY:1.15,name:'County bridge'},{id:'foot',z:-41,half:1.65,span:11.7,deckY:1.05,name:'Timber footbridge'},{id:'ford',z:47,half:2.6,name:'Marked ice crossing'}];
const raisedBridges=crossings.filter(c=>c.span);
const ford=crossings.find(c=>c.id==='ford');
export const inCrossing=(z,pad=0)=>crossings.find(b=>Math.abs(z-b.z)<b.half-pad);
export function riverWidth(z){return 3.45+0.65*Math.sin(z*.09+.8)}
const hill=(x,z,cx,cz,rx,rz)=>Math.exp(-((x-cx)**2/rx**2+(z-cz)**2/rz**2));
function naturalHeight(x,z){
 const bank=Math.abs(x-creekX(z))-riverWidth(z);
 const high=2.3+0.7*Math.cos(x*.089+z*.03)+0.65*Math.sin(z*.105)+
   8.9*hill(x,z,-53,-46,27,22)+9.3*hill(x,z,52,-54,34,25)+
   4.8*hill(x,z,-48,43,25,30)+3.1*hill(x,z,37,45,31,22);
 // A low drumlin carries the west road past the abandoned county plow. Its
 // compact footprint tapers to the existing grade before Pine Lane and the lots.
 let roadCrest=0;
 if(x<-56&&x>-86&&Math.abs(z-1)<13){
  const along=(x+73)/13,across=(z-1-.16*(x+73))/8;
  const shoulder=Math.max(0,1-along*along-across*across);
  roadCrest=.72*shoulder*shoulder;
 }
 return mix(-.65,high+roadCrest,smooth((bank+1.1)/12));
}
export const structures=[
 // id, sign, centre, dimensions, door offset on south facade, character, exterior, roof
 ['lodge','HEMLOCK LODGE',-39,29,14,10,3.2,'lodge','#80513e','#344b50'],
 ['maple','22 PINE LANE',-62,12,9,8,1.9,'home','#8196a1','#51586b'],
 ['juniper','14 PINE LANE',-44,-13,10,8,-2.1,'home','#a15f58','#45515d'],
 ['cottage','THE COTTAGE',-22,-11,8,7,1.5,'home','#78938c','#614d55'],
 ['cabin','SAWYER CABIN',-53,-45,10,8,2.1,'cabin','#806346','#454e54'],
 ['diner','BLUEBIRD DINER',26,-9,15,8,-2.7,'diner','#77a1a0','#783e48'],
 ['store','BELL & SONS',49,-9,13,9,2.2,'store','#985947','#4f565b'],
 ['garage','BROOK SERVICE',36,17,13,9,-2.5,'garage','#858785','#4b5664'],
 ['lookout','RELAY HOUSE',48,-51,8,6,0,'relay','#657b86','#445261'],
 ['farm','FROST FARM',-48,55,11,8,2.4,'farm','#9d5c56','#55535c'],
 ['sugar','FROST SUGARHOUSE',-33,-33,8.6,5.8,2.12,'sugar','#8a7560','#646c6b'],
 ['chapel','ST. AGNES CHAPEL',71,-28,8.6,13,0,'chapel','#b8b9a9','#59686d'],
 ['refuge','ORCHARD ROAD REFUGE',-47,44,7.4,5.8,1.35,'refuge','#718576','#485b64']
].map(([id,name,x,z,w,d,door,type,wall,roof])=>({id,name,x,z,w,d,door,type,wall,roof,y:naturalHeight(x,z)}));
export const rearEntries={lodge:{offset:-1.80,width:1.70,label:'lodge mudroom'},diner:{offset:-.25,width:1.72,label:'diner delivery'},cabin:{offset:2.03,width:1.52,label:'cabin woodshed'},refuge:{offset:.05,width:1.7,label:'refuge trail entrance'},
 lookout:{offset:-2.15,width:1.7,label:'relay service door'}};
export const reliefOffset={maple:-1.78,juniper:1.93,farm:-3.53};
export const houseById=Object.fromEntries(structures.map(h=>[h.id,h]));
// Stable, graded parking bays beside the square. A soft shoulder carries the grade into the brook bank.
const yards=[
 {x:20.5,z:6.9,w:9,d:4.3,y:1.61,dx:.065,dz:.012},
 {x:43.5,z:6.4,w:10,d:4.0,y:2.35,dx:.018,dz:.025},
 {x:-52,z:20,w:5.1,d:2.65,y:naturalHeight(-52,20),dx:.015,dz:.013},
 {x:-64,z:-2.9,w:5.3,d:2.6,y:naturalHeight(-64,-2.9),dx:.016,dz:-.011}
];
function ungradedBed(x,z){
 let h=naturalHeight(x,z);
 for(const lot of yards){
  const xx=x-lot.x,zz=z-lot.z,edge=Math.hypot(Math.max(0,Math.abs(xx)-lot.w/2),Math.max(0,Math.abs(zz)-lot.d/2));
  if(edge<3.6)h=mix(lot.y+xx*lot.dx+zz*lot.dz,h,smooth(edge/3.6));
 }
 for(const b of structures){let dx=Math.max(0,Math.abs(x-b.x)-b.w/2),dz=Math.max(0,Math.abs(z-b.z)-b.d/2); if(dx<3.8&&dz<3.8){let d=Math.hypot(dx,dz);h=mix(b.y,h,smooth(d/3.8));}}
 return h;
}
// The bed stays open beneath the spans. At each headwall the snow rises to
// meet the deck and falls away over the shoulders instead of cutting through the path.
function bridgeSurface(x,z,bed,feet){
 for(const crossing of raisedBridges){
  const side=Math.abs(z-crossing.z)-crossing.half;
  if(side>=2.9)continue;
  const along=Math.abs(x-creekX(crossing.z))-crossing.span/2;
  if(along>=4.5)return bed;
  const grade=1-smooth(along/4.5),shoulder=1-smooth((side-.35)/2.55);
  const headwall=feet&&side<.35?1:smooth((along+2.45)/2.05);
  return mix(bed,crossing.deckY,grade*shoulder*headwall);
 }
 return bed;
}
export function terrainBed(x,z){
 return bridgeSurface(x,z,ungradedBed(x,z),false);
}
export function ground(x,z){
 const bed=ungradedBed(x,z);
 if(Math.abs(z-ford.z)<ford.half+.35&&Math.abs(x-creekX(z))<riverWidth(z))return Math.max(bed,iceHeight(x,z));
 return bridgeSurface(x,z,bed,true);
}
export const roads=[
 {id:'main',name:'County Road 6',width:6.4,kind:'street',path:[[-82,.16],[-80,-.65],[-78,-1],[-76,-.65],[-74,.16],[-72,.83],[-70,1.2],[-68,2.01],[-66,2.98],[-64,3.4],[-62,2.98],[-60,2.01],[-58,1.2],[-56,1],[-52,1],[-27,1],[-10,1],[18,1],[52,1],[81,-3]]},
 {id:'pine',name:'Pine Lane',width:4.5,kind:'street',path:[[-54,-23],[-54,-8],[-53,1],[-51,13],[-49,20],[-49,28],[-49,34],[-44,38],[-37,40],[-30,45],[-29,66]]},
 {id:'service',name:'Station Road',width:4.2,kind:'street',path:[[58,-28],[59,-15],[58,0],[53,12],[49,22],[42,27],[27,29],[16,37]]},
 {id:'westtrail',name:'Sawyer Trail',width:2.25,kind:'trail',path:[[-51,4],[-64,-6],[-69,-17],[-65,-28],[-59,-34],[-50,-39],[-40,-42],[-25,-45],[-13,-41],[2,-41],[9,-41]]},
 {id:'ridge',name:'Lookout Trail',width:2.15,kind:'trail',path:[[8,-41],[16,-40],[23,-46],[33,-49],[42,-45],[49,-46],[62,-40],[67,-31],[62,-21],[58,-17]]},
 {id:'creekpath',name:'Lampwick Trail',width:2.15,kind:'trail',path:[[-35,36],[-29,31],[-22,29],[-16,33],[-10,41],[-5,47],[12,47],[21,40],[28,32],[35,29]]},
 {id:'farmtrack',name:'Orchard Track',width:2.25,kind:'trail',path:[[-45,59],[-39,61],[-31,56],[-28,47],[-20,40],[-16,33]]},
 {id:'creekwest',name:'Trapper Cut',width:1.7,kind:'trail',path:[[-12,1],[-17,-10],[-15,-22],[-19,-31],[-14,-41]]}
];
for(const h of structures.filter(h=>h.id!=='refuge')){
 const door=[h.x+h.door,h.z+h.d/2+.2];let nearest=null,minimum=Infinity;
 for(const road of roads.filter(r=>r.kind!=='walk'))for(let i=1;i<road.path.length;i++){
  let a=road.path[i-1],b=road.path[i];let dx=b[0]-a[0],dz=b[1]-a[1];let t=clamp(((door[0]-a[0])*dx+(door[1]-a[1])*dz)/(dx*dx+dz*dz||1),0,1);
  let p=[a[0]+dx*t,a[1]+dz*t];let d=Math.hypot(p[0]-door[0],p[1]-door[1]);if(d<minimum){nearest=p;minimum=d;}
 }
 roads.push({id:h.id+'-walk',name:h.name,width:1.8,kind:'walk',path:[door,[door[0],door[1]+1.85],nearest]});
}
roads.push(
 {id:'mudroom',name:'Ranger Cut',width:1.65,kind:'trail',path:[[-40.8,23.9],[-40.8,21],[-35,20],[-29,25],[-22,29]]},
 {id:'delivery',name:'Bell delivery alley',width:2.5,kind:'walk',path:[[25.75,-13],[25.75,-16.3],[44,-16.5],[55.6,-16.5],[59,-15]]},
 {id:'sapline',name:'Sugarbush Cut',width:1.58,kind:'trail',path:[[-51,-22],[-45,-24],[-39,-28],[-32,-28],[-27,-30],[-23,-36],[-25,-45]]},
 {id:'woodpile',name:'Woodshed path',width:1.6,kind:'trail',path:[[-50.97,-49],[-50.97,-52],[-45,-53],[-42,-49],[-40,-42]]},
 // Existing clearing behind the relay. Maintenance crews can return to the trail without crossing the front porch.
 {id:'relay-service',name:'Relay service path',width:1.6,kind:'trail',path:[[45.85,-54],[45.85,-56],[44,-56],[41.6,-55],[40.1,-52.8],[39.5,-49],[38.5,-46.6]]},
 {id:'refuge-north',name:'Refuge trail entrance',site:'refuge',width:1.65,kind:'walk',path:[[-46.95,41.1],[-46.95,39.1],[-45,37.2]]},
 {id:'refuge-south',name:'Refuge porch walk',site:'refuge',width:1.8,kind:'walk',path:[[-45.65,46.9],[-45.65,49],[-42,49.4],[-39,47.5],[-37,40]]}
);
export function inside(x,z,pad=0){return structures.find(h=>Math.abs(x-h.x)<h.w/2-pad&&Math.abs(z-h.z)<h.d/2-pad)}
export const inRiver=(x,z)=>Math.abs(x-creekX(z))<riverWidth(z)-.2&&!inCrossing(z);
export function region(x,z){if(z<-30)return x<creekX(z)?'Sawyer Wood':'Signal Ridge';if(z>48&&x<-30)return 'Frost Farm';if(z>42&&x>-23)return 'Lampwick Bend';if(Math.abs(x-creekX(z))<8)return 'Icy Brook';if(x>creekX(z))return 'Bell Square';return z>21?'Hemlock Hollow':'Pine Lane'}
const surfaceCache=new Map();
export function surfaceKind(x,z){
 if(inside(x,z))return 'floor';
 const cross=inCrossing(z);if(cross&&Math.abs(x-creekX(z))<7)return cross.id==='ford'?'ice':'deck';
 const gx=Math.floor(x),gz=Math.floor(z),key=(gx+90)*180+gz+80;if(surfaceCache.has(key))return surfaceCache.get(key);
 let kind='snow';for(const r of roads){if(pathDistance(gx+.5,gz+.5,r.path)<=r.width*.5){kind=r.kind==='street'?'road':'trail';break}}
 surfaceCache.set(key,kind);return kind;
}
export const countyExit=Object.freeze({id:'icy_county_road_east',kind:'apron',name:'County Road 6 East',cx:76,cz:-2});
export const objectiveSites={fuel:'garage',fuse:'cabin',radio:'lookout',home:'lodge'};
