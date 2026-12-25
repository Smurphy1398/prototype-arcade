
import {relics} from './relics.mjs';
import {joinery,firebox} from './joinery.mjs';
const half=Math.PI/2;
// Static context for apertures that the gameplay host normally fills. Shared by A and B.
export function frostWindow(T,j,h,w,i){
 const a=w.axis==='z',sign=Math.sign(a?w.z-h.z:w.x-h.x),angle=a?(sign>0?0:Math.PI):sign*half;
 const pos=(u,v,z)=>[w.x+sign*(a?u:z),w.y+v,w.z+sign*(a?z:-u)];
 const rot=[0,angle,0],box=(m,c,u,v,z,b,height,d)=>j.box(m,c,...pos(u,v,z),b,height,d,rot);
 for(const side of [-1,1]){
  box('fir',0xc4cdbd,side*(w.w/2+.066),w.h/2,.173,.13,w.h+.28,.073);
  box('fir',0xe8d4af,side*(w.w/2+.066),w.h/2,-.17,.14,w.h+.27,.044);
  box('metal',0x41443a,side*(w.w*.5+.067),.085,.215,.022,.022,.015);
 }
 for(const v of [-.061,w.h+.056])box('fir',0xdccfa7,0,v,.16,w.w+.38,.134,.24);
 box('oak',0xe0c79c,0,-.053,-.175,w.w+.33,.122,.184);
 for(const v of [.017,w.h+.137]){
  for(let q=0;q<10;q++){
   const u=(q-4.5)*(w.w+.21)/10;
   j.piece(j.sphere,'windpack',0xd6e0dc,pos(u,v,.236),[.305,.055+j.random()*.058,.165],rot);
  }
 }
}
export function iceLip(T,j,x,y,z,width,depth=.13){
 const r=j.random;
 const spike=new T.CylinderGeometry(.5,.014,1,6);
 for(let u=-width/2+.07;u<width/2;u+=.115+r()*.17){
  const drip=.7+.26*Math.cos(u*5.24)+.16*Math.sin(u*1.56);
  j.piece(j.sphere,'windpack',0xe7edeb,[x+u,y+.025,z],[.41,.075+.102*r(),depth],[0,0,.06*(r()-.5)]);
  if(r()<.60*drip){
   const len=(.125+r()**2*.63)*drip;
   for(let k=0;k<3;k++){
    const h=len*(k===0?1:r()*.63),w=.025+h*.116;
    j.piece(spike,'ice',k===0?0xd9ede9:0xb1c9ca,[x+u+k*.043,y-h*.5,z+.037],[w,h,w],[0,0,.049*(r()-.5)]);
   }
  }
 }
 spike.dispose()
}
function lantern(j,x,y,z){
 j.box('metal',0x292723,x,y,z,.20,.34,.20);
 j.box('lit',0xffcf76,x,y,z,.211,.24,.211);
 for(const a of [-1,1])for(const b of [-1,1])j.box('metal',0x342f26,x+.106*a,y,z+b*.106,.016,.27,.016);
 j.box('metal',0x38322a,x,y+.18,z,.28,.05,.28);
 j.bar('metal',0x3d3528,[x,y+.20,z],[x,y+.34,z],.023);
}
function casing(T,j,plan){
 const {h,windows,boxes,roofs}=plan,{x,y,z,w,d}=h;
 const side=z+d/2,lodge=h.id==='lodge';
 const timber=(x1,y1,z1,a,b,c,col=0xc7ad96)=>j.box('fir',col,x1,y1,z1,a,b,c);
 windows.forEach((win,i)=>frostWindow(T,j,h,win,i));
 for(const b of boxes){
  // Cover the hairline at the inner wall-to-slab line without crossing an opening.
  if(b.kind==='wall'&&!b.interior&&Math.abs(b.minY-y)<.005){
   const axis=b.maxX-b.minX>b.maxZ-b.minZ;
   const sx=(b.minX+b.maxX)*.5,sz=(b.minZ+b.maxZ)*.5;
   timber(sx-(axis?0:Math.sign(sx-x)*.135),y+.073,sz-(axis?Math.sign(sz-z)*.135:0),axis?b.maxX-b.minX:.049,.146,axis?.049:b.maxZ-b.minZ);
  }
  const w=b.maxX-b.minX,d=b.maxZ-b.minZ;
  const X=(b.minX+b.maxX)*.5,Z=(b.minZ+b.maxZ)*.5;
  if(b.kind==='canopy'){
   iceLip(T,j,X,b.maxY+.05,b.maxZ+.038,w,.22);
   timber(X,b.minY+.06,b.maxZ+.044,w,.20,.09);
   for(const edge of [-1,1]){
    const lx=X+edge*(lodge?2.25:1.54);
    lantern(j,lx,b.minY-.33,b.maxZ-.24);
   }
  }
  if(b.kind==='wall'&&b.interior){
   const across=w>d;
   for(const level of [y,y+3.6]){
    if(level<b.minY-.02||level+1.025>b.maxY)continue;
    for(const [v,bh] of [[.079,.15],[1.04,.078]]){
     timber(X,level+v,Z,w+(across?0:.087),bh,d+(across?.087:0));
    }
   }
  }
  if(b.kind==='post'){
   timber(X,y+1.31,Z,.205,2.62,.205,0xd9bf9f);
   for(const yy of [.18,2.41])j.box('metal',0x343832,X,y+yy,Z,.216,.085,.216);
  }
 }
 for(const s of [-1,1]){
  for(const sd of [-1,1]){
   timber(x+s*w/2,y+plan.top/2,z+sd*d/2,.32,plan.top,.32);
   timber(x+s*(w/2-.23),y+plan.top/2,z+sd*d/2,.12,plan.top,.28);
  }
  const height=y+plan.top;
  timber(x,height-.085,z+s*(d/2+.172),w+.55,.19,.15);
  iceLip(T,j,x,height+.128,z+s*(d/2+.349),w+.45,.235);
  if(lodge){
   timber(x,y+3.57,z+s*(d/2+.121),w+.22,.195,.144);
   for(let i=-2;i<=2;i++)timber(x+4.27*i,y+5.13,z+s*(d/2+.128),.16,2.96,.10);
  }
 }
 for(const p of roofs){
  for(const sd of [-1,1])j.box('fir',0xfce5c8,x+sd*(p.w/2),p.y,p.z,.12,.188,p.length,[p.angle,0,0]);
 }
 // Interior ceiling joists and carved perimeter rail caps follow the existing gallery.
 if(lodge){
  for(const xx of [-5.9,-4,-2,0,2,4,5.85])timber(x+xx,y+3.287,z-5.69,.155,.232,4.53);
  timber(x-.06,y+3.38,z-3.39,12.19,.34,.237);
  timber(x-.06,y+4.686,z-3.42,12.26,.111,.30);
  for(const edge of [-6.1,5.98]){
   timber(x+edge,y+4.686,z+2.33,.32,.11,11.64);
   timber(x+edge,y+3.4,z+2.33,.32,.26,11.64);
  }
  for(const xx of [-5.92,5.82]){
   for(const zz of [-3.29,5.92])timber(x+xx,y+1.68,z+zz,.25,3.36,.25);
  }
  for(const xx of [-1.75,2.1])lantern(j,x+xx,y+3.03,z-3.53);
 }else{
  for(const dx of [-3.2,-1.8,0,1.8,3.2])timber(x+dx,y+3.068,z,.14,.152,6.26);
  lantern(j,x,y+2.68,z+.18);
 }
}
function pool(T,group,x,y,z,w,h,color,opacity,glow=false){
 const c=document.createElement('canvas');c.width=c.height=128;
 const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);
 r.addColorStop(0,'white');r.addColorStop(.46,'rgba(255,255,255,.47)');r.addColorStop(1,'rgba(255,255,255,0)');
 g.fillStyle=r;g.fillRect(0,0,128,128);
 const m=new T.MeshBasicMaterial({color,map:new T.CanvasTexture(c),transparent:true,opacity,depthWrite:false,blending:glow?T.AdditiveBlending:T.NormalBlending});
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),m);mesh.position.set(x,y,z);mesh.rotation.x=-Math.PI/2;group.add(mesh);
}
export function details(T,scene,plans,place,land,tex){
 const j=joinery(T,scene,tex,1955),root=j.group;
 root.name='08  /  Winter finishes';
 for(const p of plans)casing(T,j,p);
 const hearth=place.props.find(p=>p.type==='hearth'&&p.building==='lodge');
 const y=land.ground(hearth.x,hearth.z)+.09;
 firebox(T,j,[hearth.x,y,hearth.z]);
 const rug=place.props.find(p=>p.type==='rug'&&p.building==='lodge');
 j.box('hemlock',0xffffff,rug.x,land.ground(rug.x,rug.z)+.155,rug.z,rug.w-.15,.008,rug.d-.16);
 for(const p of place.props.filter(p=>['lodge','cabin'].includes(p.building)&&p.w>0&&p.d>0)){
  const h=land.houseById[p.building];
  pool(T,root,p.x,h.y+.008,p.z,p.w*1.65+.6,p.d*1.75+.4,0x160f0b,p.type==='rug'?.39:.8)
 }
 pool(T,root,hearth.x,y-.079,hearth.z+1.35,3.6,3.5,0xff8224,.22,true);
 relics(T,j,plans,land,place);
 j.finish();return root;
}
