
// Geometry built here belongs to disposable display groups only. Dimensions in metres.
export function joinery(T,parent,tex,seed=95){
 const group=new T.Group();parent.add(group);
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const materials={},buckets=new Map();
 function surface(id,map,options={}){
  let copy;
  if(map){
   copy=tex[map].clone();copy.encoding=T.LinearEncoding;copy.needsUpdate=true;
  }
  const {unlit,...params}=options, M=unlit?T.MeshBasicMaterial:T.MeshPhongMaterial;
  const m=new M({vertexColors:true,...(unlit?{}:{shininess:12,specular:0x111111}),...(copy?{map:copy}:{}),...params});
  return materials[id]=m;
 }
 for(const name of ['oak','fir','cedar','windpack','gneiss','hemlock'])surface(name,name);
 surface('solid');surface('metal',null,{shininess:42,specular:0x625543});
 surface('ice',null,{transparent:true,opacity:.68,shininess:82,specular:0xffffff,depthWrite:false});
 surface('lit',null,{unlit:true});
 surface('glass',null,{transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide,shininess:64});
 surface('rime','rime',{transparent:true,depthWrite:false,side:T.DoubleSide,unlit:true});
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,6,4),rod=new T.CylinderGeometry(.5,.5,1,9);
 const V=(...a)=>new T.Vector3(...a),up=V(0,1,0);
 function piece(geometry,mat,color,at,size,rot=[0,0,0],uvScale=null,offset=[0,0]){
  const key=mat+(at[2]<0?"-cabin":"-lodge");if(!buckets.has(key))buckets.set(key,{mat,p:[],n:[],uv:[],c:[]});
  const b=buckets.get(key),c=new T.Color(color);
  const q=rot.isQuaternion?rot:new T.Quaternion().setFromEuler(new T.Euler(...rot,'YXZ'));
  const tr=new T.Matrix4().compose(V(...at),q,V(...size)),nm=new T.Matrix3().getNormalMatrix(tr);
  const a=geometry.attributes,idx=geometry.index,pt=V(),nor=V();
  for(let i=0;i<(idx?idx.count:a.position.count);i++){
   const j=idx?idx.getX(i):i;
   pt.fromBufferAttribute(a.position,j).applyMatrix4(tr);nor.fromBufferAttribute(a.normal,j).applyNormalMatrix(nm);
   b.p.push(pt.x,pt.y,pt.z);b.n.push(nor.x,nor.y,nor.z);b.c.push(c.r,c.g,c.b);
   let u=a.uv.getX(j),v=a.uv.getY(j);
   if(uvScale){
    const nx=Math.abs(a.normal.getX(j))>.8,ny=Math.abs(a.normal.getY(j))>.8;
    const w=nx?size[2]:size[0],h=ny?size[2]:size[1];
    if(h>w&&mat!=='gneiss')[u,v]=[v*h,u*w];else [u,v]=[u*w,v*h];
    u=u/uvScale[0]+offset[0];v=v/uvScale[1]+offset[1];
   }
   b.uv.push(u,v);
  }
 }
 function box(mat,c,x,y,z,w,h,d,rot){
  const repeat={fir:[3.6,1.1],cedar:[4.8,2.4],oak:[3.2,2.34],windpack:[2.8,2.8],gneiss:[1.4,1.4]}[mat];
  piece(cube,mat,c,[x,y,z],[w,h,d],rot,repeat,[random(),random()])
 }
 function bar(mat,c,a,b,r){
  const vec=V(...b).sub(V(...a)),l=vec.length();
  piece(rod,mat,c,V(...a).lerp(V(...b),.5).toArray(),[r,l,r],new T.Quaternion().setFromUnitVectors(up,vec.normalize()));
 }
 function finish(){
  for(const [k,b] of buckets){
   const g=new T.BufferGeometry();
   for(const [attr,v,n] of [['position',b.p,3],['normal',b.n,3],['uv',b.uv,2],['color',b.c,3]])g.setAttribute(attr,new T.Float32BufferAttribute(v,n));
   const mesh=new T.Mesh(g,materials[b.mat]);mesh.name=k;group.add(mesh);
  }
  buckets.clear();return group
 }
 return {piece,box,bar,sphere,rod,group,materials,random,finish,surface};
}
// Jagged outlines and a bevel keep the mortar at a different depth from the face.
export function fieldstone(T,j,x,y,z,w,h,depth,tint){
 const r=j.random,bevel=Math.min(.022,h*.09,w*.08);
 const a=w*.5-bevel,b=h*.5-bevel;
 const path=new T.Shape();
 [[-.82,-1],[.73,-1],[1,-.54],[1,.62],[.68,1],[-.75,1],[-1,.56],[-1,-.63]].forEach(([u,v],i)=>{
  path[i?'lineTo':'moveTo'](u*a*(.91+r()*.09),v*b*(.90+r()*.1));
 });path.closePath();
 const stone=new T.ExtrudeGeometry(path,{depth,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:bevel,bevelThickness:bevel});
 j.piece(stone,'gneiss',tint,[x,y,z],[1,1,1],[0,0,(r()-.5)*.044],[1.2,1.2],[r(),r()]);
 stone.dispose()
}
export function firebox(T,j,origin){
 const {box,bar,piece,random:r}=j,[x,y,z]=origin;
 const part=(m,c,u,v,t,w,h,d,rot)=>box(m,c,x+u,y+v,z+t,w,h,d,rot);
 const tones=[0xe1d8c8,0xb5b4ac,0x969997,0xffe7bf,0xbdaba0,0xccc7b9];
 function course(l,right,v,h,t,count){
  const widths=Array.from({length:count},()=>.6+r()*.82),total=widths.reduce((a,b)=>a+b);
  let u=l;
  for(const val of widths){
   const w=val*(right-l)/total;
   fieldstone(T,j,x+u+w*.5,y+v,z+t,w-.004,h-.007,.079+r()*.047,tones[Math.floor(r()*tones.length)]);u+=w;
  }
 }
 part('solid',0x37332c,0,.87,.712,2.54,1.64,.05);
 part('solid',0x160e0a,0,.565,.758,1.67,.86,.044);
 for(let i=0;i<4;i++){
  for(const side of [-1,1])course(side<0?-1.275:.81,side<0?-.81:1.275,.136+i*.255,.255,.742,i%3===1?2:1);
 }
 for(let i=0;i<2;i++)course(-1.28,1.28,1.192+i*.303,.30,.74,5+i);
 for(const side of [-1,1]){
  for(let row=0;row<6;row++){
   const count=3+row%2,w=1.49/count;
   for(let k=0;k<count;k++)part('gneiss',tones[Math.floor(r()*tones.length)],side*1.268,.14+row*.275,-.696+(k+.5)*w,.065+r()*.05,.262,w-.012);
  }
  part('fir',0xbd9c7e,side*1.055,1.49,.93,.18,.38,.23);
  part('metal',0x342e26,side*1.055,1.71,.771,.109,.23,.72);
 }
 part('fir',0xffdeb6,0,1.725,.12,2.86,.206,1.87);
 part('oak',0xc29868,0,1.84,.12,2.91,.05,1.91);
 part('solid',0x443932,0,2.63,-.12,1.25,1.58,.95);
 for(let i=0;i<6;i++)course(-.66,.66,1.99+i*.259,.255,.355,2+i%2);
 for(const side of [-1,1])for(let i=0;i<6;i++)part('gneiss',tones[i],.641*side,1.99+i*.259,-.1,.065,.244,.98);
 for(let i=-2;i<=2;i++)part('gneiss',0x989189,i*.47,.14,1.008,.464,.094,.36);
 for(let i=0;i<6;i++){
  const u=.34*(r()-.5),v=.31+r()*.14,t=.89+r()*.22;
  bar('fir',0x62372b,[x+u-.47,y+v,z+t],[x+u+.42,y+v+.10,z+1.93-t],.117);
 }
 for(let i=0;i<45;i++)piece(j.sphere,'lit',r()<.35?0xffb344:0xd8400a,[x+(r()-.5)*1.32,y+.26+.042*r(),z+.88+r()*.34],[.03+r()*.064,.021,.038]);
 for(let i=-4;i<=4;i++)part('metal',0x241d19,i*.171,.399,1.23,.018,.32,.03);
 part('metal',0x282521,0,.435,1.227,1.5,.032,.03);
 // Stationary ribbons of coals and flame. No game loop or weather clock.
 for(let i=0;i<15;i++){
  const flame=new T.Shape(),u=(i-7)*.073,v=.292+r()*.063,h=.21+r()*.32-.18*Math.abs(u);
  flame.moveTo(-.093,0);flame.bezierCurveTo(-.12,h*.53,.06,h*.58,-.012,h);
  flame.bezierCurveTo(.19,h*.39,.10,.03,.078,0);flame.lineTo(-.093,0);
  const shape=new T.ShapeGeometry(flame);
  j.piece(shape,'lit',i%3===0?0xec631c:0xffb136,[x+u,y+v,z+.931+r()*.12],[1,1,1],[0,0,(r()-.5)*.64]);shape.dispose()
 }
}

