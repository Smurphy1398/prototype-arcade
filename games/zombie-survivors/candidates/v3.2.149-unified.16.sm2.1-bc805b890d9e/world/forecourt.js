import {DistrictSurface as D} from './homes/src/surfaces.js'
import {bake,cool} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.sm2.1-bc805b890d9e/library/light/bounce.js'
import {plate} from './signs.js'
const red=0xa4382c,ivory=0xe7d9b6,metal=0x6a7379,black=0x1f2729
export function forecourt(c,lib){
 const fixtures=[],T=lib.T
 const pos=new T.Vector3()
 c.host.root.traverse(o=>{
  if(!o.isMesh||o.material?.color?.getHex()!==0xcc3333||Math.abs((o.geometry.parameters?.width||0)-.85)>.003)return
  o.getWorldPosition(pos)
  if(Math.abs(Math.abs(pos.x-18)-4)<.01&&Math.abs(Math.abs(pos.z+5)-2)<.01&&Math.abs(pos.y-.75)<.003)fixtures.push(o)
 })
 for(const [index,o] of fixtures.entries()){
  const B=D.batch(lib)
  for(const n of [-1,1]){
   const panel=(y,z,w,h,d,k,color)=>B.box(0,y,n*z,w,h,d,k,color)
   panel(.16,.332,.772,.82,.037,'coach',ivory)
   panel(.256,.357,.661,.414,.023,'coach',black)
   for(let j=-2;j<=2;j++){
    B.box(j*.116,.306,n*.372,.09,.168,.012,'tin',0x39413d)
    B.box(j*.116,.312,n*.384,.053,.079,.014,'bulb',0x8f9a73)
    B.box(j*.116,.312,n*.393,.019,.044,.009,'coach',black)
   }
   panel(.118,.376,.411,.041,.02,'tin',metal)
   for(let j=-1;j<=1;j++)B.box(j*.197,-.098,n*.373,.162,.159,.052,'tin',[0x966726,0x385954,red][j+1])
   for(let j=0;j<4;j++)panel(-.371-j*.047,.331,.57,.021,.027,'coach',0x5c2421)
   B.box(n*.416,-.019,0,.026,1.315,.664,'tin',0x913d34)
  }
  B.box(0,-.655,0,.923,.149,.739,'tin',black)
  B.box(0,.669,0,.898,.103,.701,'tin',metal)
  B.box(0,.842,0,.75,.219,.565,'coach',black)
  B.box(0,1.016,0,.591,.139,.397,'bulb',0xffc44c)
  // Recessed dark trim, on the side toward the centre aisle.
  const side=o.position.x<18?1:-1
  const point=(y,z)=>[side*.457,y,z]
  let p=point(.368,-.2)
  for(let j=1;j<=12;j++){
   const a=Math.PI*j/12,q=point(.368-.859*Math.sin(a),-.2*Math.cos(a))
   B.rod(p,q,.042,'coach',black,6);p=q
  }
  const g=B.finish('Furniture • forecourt '+index)
  bake(g,[],[.161,.147,.125]);c.add(g,o)
 }
 if(fixtures.length){
  const B=D.batch(lib),lamps=[]
  for(let j=0;j<=8;j++)B.box(10+j*2,3.55,-4.98,.07,.087,9.93,'tin',metal)
  for(const X of [11,25])for(const z of [-1,-8]){
   B.box(X,.469,z,.366,.922,.366,'course',0x8d8676)
   for(const y of [1.056,2.821])B.box(X,y,z,.353,.124,.356,'tin',red)
   B.box(X,3.432,z,.556,.201,.559,'tin',ivory)
  }
  for(const x of [14,22])for(const z of [-2.272,-6.03]){
   B.box(x,3.517,z,1.456,.126,.438,'tin',metal)
   B.box(x,3.447,z,1.366,.029,.379,'bulb',0xfbeac8)
   lamps.push([x,3.312,z,cool,.166,3.721])
  }
  B.box(18,3.677,.014,16.114,.381,.143,'tin',red)
  B.box(18,3.512,.103,16.114,.052,.049,'bulb',0xffbd66)
  plate(B,lib,'fuel-canopy',18,3.748,.131,4.84,.399,3,['GAS   MART     •     24 H','','#6c211d','#ffcd8b'],.44)
  // Fit the old flat pylon between the existing post and trim.
  if(globalThis.__s102Signs===false)plate(B,lib,'fuel-pylon',10.2,5.102,-6.348,1.19,1.568,3,['GAS','24   /   MART','#74291f','#ffd070'],.46)
  const g=B.finish('District • Gas canopy');bake(g,lamps,[.131,.14,.15]);c.local(g,48)
 }
 c.notes.push(['forecourt',fixtures.length])
}

