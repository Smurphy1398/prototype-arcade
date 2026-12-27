import {DistrictSurface} from './src/surfaces.js'
import {bake,warm,cool} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.sm2.1-bc805b890d9e/library/light/bounce.js'
// Live two-storey variants. Reuse only the infill faces at the host's wall cuts.
// The parcel match and four corner pairs must survive the receiving build.
const parcels=[
 ['5 Willow',-46,-38,9,8,0xdcba9a,0xeee5ce,0x436357],
 ['14 Hillside',-26,45,11,9,0xb79a83,0xf4e3cb,0x4e5661],
 ['15 Hillside',40,45,8,8.5,0xc4a38d,0xc9ded7,0x563e38]
]
export function neighbors(c,lib){
 const h=c.host
 for(const [label,x,z,w,d,brick,inside,trim] of parcels){
  const door=h.doors.find(q=>q.id===label+':s:door:1'&&Math.hypot(q.x-x,q.z-z+d/2)<.01)
  if(!door){c.notes.push('skipped '+label);continue}
  const B=DistrictSurface.batch(lib),near=(a,b)=>Math.abs(a-b)<.002
  let corners=0,faces=0
  for(const a of h.colliders){
   const X=(a.minX+a.maxX)/2,Z=(a.minZ+a.maxZ)/2,Y=(a.minY+a.maxY)/2
   const W=a.maxX-a.minX,D=a.maxZ-a.minZ,H=a.maxY-a.minY
   if(Math.abs(X-x)>w/2+.01||Math.abs(Z-z)>d/2+.01||a.minY<-.01||a.maxY>5.405)continue
   if(a.kind==='wall'&&near(W,.32)&&near(D,.32)&&near(Math.abs(X-x),w/2-.16)&&near(Math.abs(Z-z),d/2-.16))corners++
   if(a.kind!=='generic'||!a.solid||H<.16)continue
   const front=near(D,.32)&&near(Math.abs(Z-z),d/2)&&W>.24
   const lateral=near(W,.32)&&near(Math.abs(X-x),w/2)&&D>.24
   if(!front&&!lateral)continue
   const side=front?3*Math.sign(Z-z):Math.sign(X-x)
   const args=[X,Y,Z,W,H,D]
   const ao=p=>.93+.07*Math.min(1,Math.max(0,p[1]-.16))
   B.box(...args,'kiln',brick,{only:side,skin:.004,step:.62,ao})
   const paper=front&&Z>z&&label==='5 Willow'&&a.minY>=2.89
   B.box(...args,paper?'briar':'lime',inside,{only:-side,skin:.004,step:.6})
   if(a.minY<.01){
    B.box(X,.127,Z,W,.115,D,'grain',trim,{only:-side,skin:.009})
    B.box(X,.194,Z,W,.016,D,'grain',0xdacfb2,{only:-side,skin:.009})
   }
   faces++
  }
  if(corners!==8||faces<12){c.notes.push(['unmatched shell',label,corners,faces]);continue}
  // Front reveals are built from live opening widths. No preview glass or door leaf.
  const front=z-d/2,face=front-.19,ivory=label==='5 Willow'?0xe8daba:label==='14 Hillside'?0xd4c6b6:0xf0ead3
  const mount=x-(door.w/2+.286)
  const seam=(cx,y,w,h,dist,depth,color,key='grain')=>B.box(cx,y,face-dist,w,h,depth,key,color)
  const apertures=h.glasses.filter(g=>g.axis==='z'&&near(g.z,front)&&Math.abs(g.x-x)<w/2-.28&&g.y<5.4)
  for(const g of apertures){
   seam(g.x,g.y-g.h*.5-.066,g.w+.238,.079,.066,.192,ivory)
   seam(g.x,g.y+g.h*.5+.073,g.w+.245,.098,.036,.09,ivory)
   for(const side of [-1,1])seam(g.x+side*(g.w*.5+.053),g.y,.072,g.h+.057,.041,.063,trim)
  }
  for(const side of [-1,1]){
   seam(x+side*(door.w*.5+.064),1.097,.093,2.18,.03,.09,ivory)
   seam(x+side*(w/2-.189),2.665,.253,5.33,-.06,.143,trim)
  }
  seam(x,2.23,door.w+.32,.132,.055,.143,ivory)
  seam(x,2.34,door.w+.49,.065,.089,.211,trim)
  seam(x,2.895,w-.08,.116,.009,.134,ivory)
  seam(x,5.203,w+.085,.174,.073,.191,trim)
  // Backing, bracket, frosted glass, protective canopy and enamel number.
  seam(mount,1.865,.16,.325,.019,.08,trim)
  seam(mount,1.856,.082,.061,.131,.179,0x473f39)
  seam(mount,1.835,.127,.201,.221,.126,label==='15 Hillside'?0xf3d6a3:0xffdb88,'bulb')
  for(const s of [-1,1]){
   seam(mount,1.835+s*.122,.209,.049,.221,.199,trim)
   seam(mount+.064*s,1.835,.016,.22,.289,.024,trim)
  }
  const cv=document.createElement('canvas');cv.width=256;cv.height=160
  const ctx=cv.getContext('2d');ctx.fillStyle='#142027';ctx.fillRect(0,0,256,160)
  ctx.strokeStyle='#edce8c';ctx.lineWidth=6;ctx.strokeRect(8,8,240,144)
  ctx.font='bold 108px Georgia';ctx.textAlign='center';ctx.fillStyle='#fff0c4';ctx.fillText(label.split(' ')[0],128,116)
  const sign='address'+label.split(' ')[0]
  lib.add(sign,new THREE.CanvasTexture(cv))
  seam(mount,1.42,.344,.221,.053,.072,trim)
  B.box(mount,1.42,face-.091,.32,.201,.003,sign,0xffffff,{only:-3,fit:true})
  const g=B.finish(label+' • brick and plaster')
  bake(g,[[mount,1.805,face-.52,warm,.243,3.84],[x,2.42,z-2,warm,.105,4.8],[x+1.55,4.76,z+1,cool,.084,4.2]],[.095,.099,.104])
  c.local(g,39);c.notes.push([label,faces,g.children.length])
 }
}

