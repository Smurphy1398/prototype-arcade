// Bench and tyre details. The original storage and contact volumes are untouched.
import {DistrictSurface as D} from './homes/src/surfaces.js'
import {bake,warm} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.sm2.1-bc805b890d9e/library/light/bounce.js'
const brown=0x735035,copper=0xc7995b,ink=0x242727
export function rubber(c,lib,records,bench){
 const B=D.batch(lib)
 if(bench){
  for(const Z of [-33.03,-32.57]){
   B.box(-13.743,.373,Z,.086,.71,.078,'tin',0x5e6461)
   B.box(-13.743,.059,Z,.108,.103,.103,'coach',0x252627)
  }
  B.box(-14.2,.723,-32.8,1.106,.057,.685,'oak',brown)
 }
 for(const record of records){
  let {x,y,z,w}=record
  if(bench&&x===-14.5&&y>.73){x=-14.362;y=.979;z=-32.789;w=.813}
  const axis=t=>[x,y+t,z]
  const ring=(t,h,r,col)=>B.rod(axis(t-h*.5),axis(t+h*.5),r,'coach',col,22)
  ring(0,.318,w*.952,0x1d1f20)
  for(let i=0;i<4;i++)ring(-.107+.071*i,.057,w,0x292a29)
  for(let n of [-1,1]){
   ring(.157*n,.034,w*.88,0x232526)
   ring(.172*n,.017,w*.75,0x2c2d2d)
   ring(.176*n,.018,w*.63,0x181a1d)
   ring(.183*n,.023,w*.514,0x101111)
  }
  // The tread is interrupted by short diagonal channels around the sidewall.
  for(let j=0;j<22;j++){
   const a=j*2*Math.PI/22+.024
   B.box(x+w*.498*Math.sin(a),y,z+w*.498*Math.cos(a),.016,.239,.016,'coach',0x151717,{rot:[0,a,-.134]})
  }
 }
 if(records.length){
  const g=B.finish('Furniture • tyre stacks')
  bake(g,[],[.133,.147,.158]);c.add(g);c.notes.push(['tyres',records.length,bench])
 }
}
export function cases(B,props,lights,o){
 if(o.id==='31_oak_manor')for(const a of props){
  const {X,Y,Z,W,H,L,hi}=a
  if(H<.837||H>.86||W<1.975||L<1.15||a.lo<3)continue
  const s=Z>o.cz?-1:1
  B.box(X,hi+.036,Z,W+.077,.058,L+.079,'oak',0x915735)
  for(let n of [-1,1]){
   for(let j=-1;j<=1;j++){
    const x=X+.295*W*n
    B.box(x,Y+.24*j,Z+s*(L/2+.029),W*.352,.218,.047,'grain',brown)
    B.box(x,Y+.24*j,Z+s*(L/2+.058),W*.318,.162,.026,'oak',0xa5754b)
    B.box(x,Y+.24*j,Z+s*(L/2+.087),.142,.026,.03,'brass',copper)
   }
   B.box(X+n*(W/2+.009),Y,Z,.029,H-.069,L-.048,'grain',0x4e3529,{vertical:true})
   B.box(X+n*(W/2+.026),Y,Z,.016,H-.165,L-.153,'grain',brown,{vertical:true})
  }
  B.box(X,Y,Z+s*(L/2+.021),W*.203,H-.132,.035,'grain',0x482d1e,{vertical:true})
  B.box(X,hi+.073,Z,.854,.013,.582,'wool',0x354c40)
  for(let j=0;j<3;j++)B.box(X+.083,hi+.086+.008*j,Z+.039,.231,.008,.322,'coach',0xeadcb8,{rot:[0,.14*j,0]})
  B.box(X-.12,hi+.107,Z+.02,.019,.019,.212,'tin',ink,{rot:[0,.45,0]})
  for(let j=0;j<4;j++){
   const x=X-W*.297
   B.box(x,hi+.102+j*.065,Z-s*.203,.383,.064,.246,'grain',[0x63342b,0x364353,0xa27647,0x314846][j])
   B.box(x,hi+.102+j*.065,Z-s*.203,.365,.046,.256,'coach',0xe7cca0)
  }
  const x=X+W*.307,z=Z-s*.214,p=t=>[x,hi+t,z]
  B.rod(p(.069),p(.108),.194,'brass',copper,13)
  B.rod(p(.098),p(.42),.031,'brass',copper,7)
  B.rod(p(.51),p(.333),.159,'tin',0x2d5942,14,.339)
  B.rod(p(.335),p(.309),.331,'bulb',0xffdf9b,14)
  lights.push([x,hi+.266,z,warm,.232,2.924])
 }
 if(o.id==='pond_cabin'){
  // Trail register fitted to the north and west wall piers.
  const z=o.cz+o.d/2-.198
  B.box(o.cx-1.899,1.582,z,1.347,1.004,.06,'oak',brown)
  for(let i=0;i<4;i++)B.box(o.cx-2.359+i*.305,1.641,z-.046,.212,.349,.021,'coach',0xe2c392,{rot:[0,0,.061*i-.112]})
  B.box(o.cx-1.899,1.19,z-.048,1.301,.051,.146,'oak',0xa68455)
 }
}

