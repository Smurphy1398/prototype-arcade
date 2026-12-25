import {WORLD,roads,ground,creekX,riverWidth,crossings,rng,pathDistance,structures,clamp} from './land.mjs';
import {iso,polygon,polyline,ellipse,box,plane,UP} from './view.mjs';
const P=(x,z,h=0)=>iso(x,z,ground(x,z)+h);
function alongPath(points,spacing){
 const out=[];for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/spacing));
  for(let j=0;j<n;j++)out.push([a[0]+dx*j/n,a[1]+dz*j/n]);
 }out.push(points.at(-1));return out;
}
function strip(c,points,width,color,offset=0,variable=null){
 let prev=null;
 for(let i=0;i<points.length;i++){
  const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;
  let x=points[i][0],z=points[i][1],nx=-dz/l,nz=dx/l,w=variable?variable(i,width):width;
  const v=[P(x+nx*(offset-w/2),z+nz*(offset-w/2),.02),P(x+nx*(offset+w/2),z+nz*(offset+w/2),.02)];
  if(prev)polygon(c,[prev[0],prev[1],v[1],v[0]],color,color,.022);prev=v;
 }
}
export function terrainAtlas(){
 const scale=20,bounds={l:-113,t:-83,r:113,b:81};
 const canvas=document.createElement('canvas');canvas.width=(bounds.r-bounds.l)*scale;canvas.height=(bounds.b-bounds.t)*scale;
 const c=canvas.getContext('2d');c.setTransform(scale,0,0,scale,-bounds.l*scale,-bounds.t*scale);c.lineJoin='round';c.lineCap='round';
 const random=rng(84290);const step=2.6,columns=Math.ceil((WORLD.maxX-WORLD.minX+22)/step),rows=Math.ceil((WORLD.maxZ-WORLD.minZ+22)/step);
 const points=[];
 for(let j=0;j<=rows;j++){const row=[];for(let i=0;i<=columns;i++){
  const x=WORLD.minX-11+(i+(random()-.5)*.32)*step,z=WORLD.minZ-11+(j+(random()-.5)*.32)*step;row.push({x,z,y:ground(x,z)});
 }points.push(row)}
 function triangle(a,b,d){
  const dx1=b.x-a.x,dz1=b.z-a.z,dx2=d.x-a.x,dz2=d.z-a.z,det=dx1*dz2-dx2*dz1||1;
  const dhdx=((b.y-a.y)*dz2-(d.y-a.y)*dz1)/det,dhdz=(dx1*(d.y-a.y)-dx2*(b.y-a.y))/det;
  const sun=clamp(-dhdx*.7-dhdz*.37,-.55,.52);
  const nx=(a.x+b.x+d.x)/3,nz=(a.z+b.z+d.z)/3;
  const variation=2*Math.sin(nx*.15+nz*.11)+1.2*Math.cos(nz*.26)+random()*2;
  const shade=sun*49+variation;
  const greenTint=(nx<-53&&nz<-21)?-4:0;
  const col='rgb('+[193+shade+greenTint,210+shade*.83+greenTint,219+shade*.6].map(v=>Math.round(v)).join(',')+')';
  polygon(c,[iso(a.x,a.z,a.y),iso(b.x,b.z,b.y),iso(d.x,d.z,d.y)],col,col,.055);
 }
 for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
  const a=points[j][i],b=points[j][i+1],e=points[j+1][i],d=points[j+1][i+1];
  triangle(a,b,e);triangle(b,d,e);
 }
 // Wind-brushed ridges follow ground support. Keep dark grass tufts clustered away from town.
 for(let i=0;i<15500;i++){
  const x=WORLD.minX+random()*(WORLD.maxX-WORLD.minX),z=WORLD.minZ+random()*(WORLD.maxZ-WORLD.minZ),[u,v]=P(x,z),length=.08+random()*.58;
  polyline(c,[[u-length*.4,v+.035],[u+length*.14,v],[u+length*.6,v-.022]],i%4?'rgba(243,250,249,.36)':'rgba(93,126,144,.18)',.023+random()*.032);
  if(i%13===0&&(z<-22||x<-53)&&random()>.35)for(let k=0;k<3;k++)polyline(c,[[u+k*.047,v],[u+(k-1)*.14,v-.095-random()*.15]],'rgba(113,112,95,.45)',.036);
 }
 // Creek has a darker inset channel and milky ice along the banks.
 const banks=[];
 for(let z=WORLD.minZ-9;z<=WORLD.maxZ+9;z+=.7){
  const x=creekX(z),w=riverWidth(z),y=-.6;
  const levels=[-1.15,-.98,-.77,-.34,.20,.69,.96,1.15].map((f,i)=>iso(x+w*f,z,i===0||i===7?ground(x+w*f,z):y+.03*Math.cos(z*.18+i)));
  if(banks.length){
   const prior=banks.at(-1);const hues=['#dce6e6','#a3c1cb','#87aebf','#7da5b7','#89b1c0','#aac8cd','#e4ebeb'];
   for(let n=0;n<hues.length;n++)polygon(c,[prior[n],prior[n+1],levels[n+1],levels[n]],hues[n],hues[n],.035);
  }
  banks.push(levels);
 }
 for(let i=0;i<240;i++){
  const z=WORLD.minZ+random()*145,x=creekX(z)+(random()-.5)*riverWidth(z)*1.6,sign=random()<.5?-1:1;
  const a=iso(x,z,-.51),b=iso(x+sign*(.25+random()),z+.11,-.51),d=iso(x+sign*(.75+random()),z+.22+random()*.5,-.51);
  polyline(c,[a,b,d],i%3?'rgba(223,245,244,.54)':'rgba(68,105,128,.35)',.035);
  if(i%5===0)polyline(c,[b,iso(x+.28,z+.82,-.51)],'#a7c9d0',.039);
 }
 for(const road of roads){
  let points=alongPath(road.path,.83);const street=road.kind==='street',walk=road.kind==='walk';
  const drift=(i,w)=>w*(1+.026*Math.sin(i*.41));
  strip(c,points,road.width+1.15,street?'#dbe5e6':'#d5e0e3',0,drift);
  strip(c,points,road.width+.33,street?'#a1b4bd':'#b1c0c5',0,drift);
  strip(c,points,road.width,street?'#acb9bf':walk?'#b8bcb8':'#bdcbd0',0,drift);
  if(street){
   for(const off of [-.28,-.19,.19,.28])strip(c,points,.23,'#91a2ad',road.width*off);
   for(let i=0;i+2<points.length;i+=8){if(road.id==='main')strip(c,points.slice(i,i+3),.12,'#bbb89d',.02)}
  }else if(!walk){
   for(let i=0;i<points.length;i+=2){const [x,z]=points[i],[u,v]=P(x+(random()-.5)*.6,z);ellipse(c,u,v,.14,.052,'#9dabb2',-.35)}
  }
 }
 for(const h of structures){
  const x=h.x+h.door,z=h.z+h.d/2;
  plane(c,x,z+.56,2.7,1.3,h.y+.08,'#879399');plane(c,x,z+.44,2.55,1.06,h.y+.12,'#abada7');
 }
 for(const b of crossings){
  const x=creekX(b.z),z=b.z;
  if(b.id==='ford'){
   for(let i=0;i<25;i++){const a=x-6+random()*12,d=z+(random()-.5)*2.8,p=iso(a,d,ground(a,d)+.025);ellipse(c,p[0],p[1],.33,.12,'#bcced0',-.4)}
   continue;
  }
  const length=b.span,width=b.half*2-.25,y=ground(x,z)+.12;
  plane(c,x,z,length+.35,width+.36,y-.14,'#586872');
  if(b.id==='county'){
   plane(c,x,z,length,width,y,'#a3aeb4');
   for(const side of [-1,1]){plane(c,x,z+side*(width/2-.36),length,.62,y+.045,'#d8e3e3');plane(c,x,z+side*1.24,length,.23,y+.04,'#8899a5')}
  }else{
   for(let u=-length/2;u<length/2;u+=.42)plane(c,x+u,z,.39,width,y,Math.round((u+length)*2)%3?'#9c9487':'#a6a295');
   plane(c,x,z,length,.86,y+.045,'#d1dad9');
  }
 }
 return {canvas,...bounds,scale};
}
export function bridgeRail(c,b,side){
 const x=creekX(b.z),length=b.span,z=b.z+side*(b.half-.14),y=ground(x,b.z)+.12;
 const metal=b.id==='county',height=metal?.83:.98;
 for(let dx=-length/2;dx<length/2+.1;dx+=length/6)box(c,x+dx,z,.16,.16,height,y,metal?'#65747a':'#72675b','#d7e4e5');
 box(c,x,z,length+.18,.18,.13,y+height,metal?'#6f7d84':'#736b5d','#e0e6e6');
 box(c,x,z,length,.09,.075,y+height*.47,metal?'#71828a':'#8c8271');
}
