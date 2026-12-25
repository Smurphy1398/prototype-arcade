// All distances are in metres. Repeated geometry is batched by material and spatial cell.
import {roomLightAtlas,shadeRooms} from './room-light.mjs';
import {rng} from './land.mjs';
import {finishOf,finishMaterial} from './winter-materials.mjs';
let vendorPromise;
export function loadThree(){
 if(globalThis.THREE)return Promise.resolve(globalThis.THREE);
 if(!vendorPromise)vendorPromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=globalThis.ICY_THREE_URI||new URL('../vendor/three-r128.min.js',import.meta.url);script.onload=()=>resolve(globalThis.THREE);script.onerror=()=>reject(Error('Could not load the local 3D renderer'));document.head.append(script)});
 return vendorPromise;
}
export async function loadModel(kit,id,url){
 const T=kit.T;
 const buf=await (await fetch(url||globalThis.ICY_MODEL_URIS?.[id]||new URL('../art/models/'+id+'.glb',import.meta.url))).arrayBuffer();
 const view=new DataView(buf),n=view.getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,n))),start=28+n;
 const primitives=doc.meshes[0].primitives;
 const types={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
 function attr(idx){const a=doc.accessors[idx],b=doc.bufferViews[a.bufferView],C=types[a.componentType],k={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type];return new T.BufferAttribute(new C(buf,start+(b.byteOffset||0)+(a.byteOffset||0),a.count*k),k,!!a.normalized)}
 const keys=[];
 for(const [index,part] of primitives.entries()){
  const key=primitives.length===1?id:id+'-part-'+index;
  const geo=new T.BufferGeometry(),at=part.attributes;geo.setAttribute('position',attr(at.POSITION));geo.setAttribute('normal',attr(at.NORMAL));
  if(at.COLOR_0!==undefined)geo.setAttribute('color',attr(at.COLOR_0));
  if(at.TEXCOORD_0!==undefined)geo.setAttribute('uv',attr(at.TEXCOORD_0));
  geo.setIndex(attr(part.indices));geo.computeBoundingSphere();kit.geos[key]=geo;keys.push(key);
  const material=doc.materials?.[part.material],spec=material?.pbrMetallicRoughness;
  const Material=material?.extensions?.KHR_materials_unlit?T.MeshBasicMaterial:T.MeshLambertMaterial;
  if(Material===T.MeshBasicMaterial)kit.modelMaterials[key]=new Material({vertexColors:!!geo.attributes.color});
  if(spec?.baseColorTexture){
   const image=doc.images[doc.textures[spec.baseColorTexture.index].source],slice=doc.bufferViews[image.bufferView];
   const imageBytes=new Uint8Array(buf,start+(slice.byteOffset||0),slice.byteLength);
   const bitmap=await createImageBitmap(new Blob([imageBytes],{type:image.mimeType}));
   const tex=new T.Texture(bitmap);tex.encoding=T.sRGBEncoding;tex.flipY=false;tex.needsUpdate=true;
   kit.modelMaterials[key]=new Material({map:tex,vertexColors:!!geo.attributes.color});
  }
 }
 if(keys.length>1)kit.compounds[id]=keys;
}
export class MeshKit {
 constructor(T,scene){
  this.T=T;this.scene=scene;this.ownedTextures=[];this.roomLight=roomLightAtlas(T);this.compounds={};this.modelMaterials={};this.dummy=new T.Object3D();this.groups=new Map();this.batches=[];this.signs=[];this.signIndex=new Map();this.signData=[];this.geos={
   box:new T.BoxGeometry(1,1,1),round:new T.CylinderGeometry(.5,.5,1,10),trunk:new T.CylinderGeometry(.34,.5,1,7),
   cone:new T.ConeGeometry(.5,1,7),cone4:new T.ConeGeometry(.5,1,4),blob:new T.IcosahedronGeometry(.5,0),soft:new T.IcosahedronGeometry(.5,1),pipe:new T.CylinderGeometry(.5,.5,1,6)
  };
  this.lambert=new T.MeshLambertMaterial({color:0xffffff});
  this.coloured=new T.MeshLambertMaterial({color:0xffffff,vertexColors:true});
  this.finishes=Object.fromEntries(['wood','glass','snow','brick'].map(k=>[k,finishMaterial(T,k)]));
  this.glowing=new T.MeshBasicMaterial({color:0xffffff});
  const c=document.createElement('canvas');c.width=2048;c.height=2048;this.signCanvas=c;this.signCtx=c.getContext('2d');this.signCtx.fillStyle='#454f4c';this.signCtx.fillRect(0,0,c.width,c.height);
 }
 add(type,x,y,z,w,h,d,color,rx=0,ry=0,rz=0,mode='solid'){
  const o=this.dummy;o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix();for(const mesh of this.compounds[type]||[type])this.matrix(mesh,x,z,o.matrix,color,mode);
 }
 matrix(type,x,z,m,color,mode='solid'){
  mode=finishOf(type,color,mode);
  const cx=Math.floor(x/16),cz=Math.floor(z/16),key=[cx,cz,type,mode].join('/');let g=this.groups.get(key);
  if(!g){g={geom:type,mode,cx:cx*16+8,cz:cz*16+8,matrices:[],colors:[]};this.groups.set(key,g)}
  g.matrices.push(m.clone());g.colors.push(color);
 }
 box(x,y,z,w,h,d,color,ry=0){this.add('box',x,y+h/2,z,w,h,d,color,0,ry)}
 beam(x,y,z,x2,y2,z2,diameter,color){
  const T=this.T,v=new T.Vector3(x2-x,y2-y,z2-z),len=v.length();if(len<.001)return;
  const o=this.dummy;o.position.set((x+x2)/2,(y+y2)/2,(z+z2)/2);o.scale.set(diameter,len,diameter);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.multiplyScalar(1/len));o.updateMatrix();this.matrix('pipe',x,z,o.matrix,color);
 }
 glow(x,y,z,w,h,d,color){this.add('soft',x,y,z,w,h,d,color,0,0,0,'glow')}
 label(text,x,y,z,w,h,bg,fg='#f1eacf',detail='',angle=0,font='Georgia'){
  const ratio=w/h;const key=[text,bg,fg,detail,font,ratio.toFixed(1)].join('|');let tile=this.signIndex.get(key);
  if(tile===undefined){
   tile=this.signIndex.size;if(tile>=128)return;this.signIndex.set(key,tile);
   const c=this.signCtx,col=(tile%8)*256,row=Math.floor(tile/8)*128;
   c.fillStyle=bg;c.fillRect(col,row,256,128);c.strokeStyle=fg;c.globalAlpha=.55;c.lineWidth=2;c.strokeRect(col+5,row+5,246,118);c.globalAlpha=1;c.textAlign='center';c.textBaseline='middle';
   const virtualWidth=128*ratio;c.save();c.translate(col,row);c.scale(256/virtualWidth,1);
   const lines=text.split('\n');let size=lines.length>1?36:detail?52:66;c.font='bold '+size+'px '+font;
   while(c.measureText(lines.reduce((a,b)=>a.length>b.length?a:b,'')).width>virtualWidth*.91&&size>10){c.font='bold '+(--size)+'px '+font}
   c.fillStyle=fg;lines.forEach((s,i)=>c.fillText(s,virtualWidth*.5,(detail?48:64)+(i-(lines.length-1)/2)*(size+3),virtualWidth*.94));
   if(detail){c.font='600 20px Arial';c.fillText(detail,virtualWidth*.5,96,virtualWidth*.86)}c.restore()
  }
  this.signData.push({tile,x,y,z,w,h,angle});
 }
 finish(){
  const T=this.T,color=new T.Color();
  const pools=new Map();
  for(const g of this.groups.values()){
   const key=g.geom+'/'+g.mode;if(!pools.has(key))pools.set(key,[]);pools.get(key).push(g);
  }
  for(const groups of pools.values()){
   const first=groups[0],ge=this.geos[first.geom];
   const material=this.modelMaterials[first.geom]||this.cardMats?.[first.geom]||(first.mode==='glow'?this.glowing:ge.attributes.color?this.coloured:this.finishes[first.mode]||this.lambert);
   if((material.isMeshLambertMaterial||material.isMeshPhongMaterial)&&!['nearTree','farTree','cardTree','beyondNear'].includes(first.mode))shadeRooms(material,this.roomLight);
   const count=groups.reduce((n,g)=>n+g.matrices.length,0),mesh=new T.InstancedMesh(ge,material,count),cells=[];
   let offset=0;for(const g of groups){
    cells.push({cx:g.cx,cz:g.cz,offset,count:g.matrices.length});
    for(let i=0;i<g.matrices.length;i++){mesh.setMatrixAt(offset+i,g.matrices[i]);mesh.setColorAt(offset+i,color.set(g.colors[i]).convertSRGBToLinear())}
    offset+=g.matrices.length;
   }
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.instanceColor.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;this.scene.add(mesh);
   this.batches.push({mesh,cells,mode:first.mode,matrices:mesh.instanceMatrix.array.slice(),colours:mesh.instanceColor.array.slice()});
  }
  this.groups.clear();
  const geom=new T.BufferGeometry(),verts=[],uv=[],indices=[];
  for(const s of this.signData){
   const co=Math.cos(s.angle),si=Math.sin(s.angle);const i=verts.length/3;
   for(const [dx,dy] of [[-1,-1],[1,-1],[1,1],[-1,1]])verts.push(s.x+dx*s.w/2*co,s.y+dy*s.h/2,s.z-dx*s.w/2*si);
   const u=s.tile%8/8,v=1-Math.floor(s.tile/8)/16;
   uv.push(u+.001,v-1/16+.001,u+1/8-.001,v-1/16+.001,u+1/8-.001,v-.001,u+.001,v-.001);indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(indices);
  const tex=new T.CanvasTexture(this.signCanvas);tex.encoding=T.sRGBEncoding;tex.anisotropy=2;
  const board=new T.Mesh(geom,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));this.scene.add(board);
 }
 cull(px,pz,range=70,fx=0,fz=0){
  if(this.lastCull&&this.lastCull.range===range&&Math.hypot(px-this.lastCull.x,pz-this.lastCull.z)<.50&&Math.abs(fx-this.lastCull.fx)+Math.abs(fz-this.lastCull.fz)<.064)return;
  this.lastCull={x:px,z:pz,fx,fz,range};
  let rebuilt=0,uploaded=0;
  for(const b of this.batches){
   const m=b.mesh;let out=0,changed=false;
   for(const cell of b.cells){const dx=cell.cx-px,dz=cell.cz-pz,d2=dx*dx+dz*dz,along=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx);
    const inView=d2<=range*range&&along>=-14&&side<=Math.max(0,along)*1.72+17;
    const wrongDetail=(b.mode==='nearTree'&&d2>=22**2)||(b.mode==='farTree'&&(d2<22**2||d2>=44**2))||(b.mode==='treeStem'&&d2>=44**2)||(b.mode==='cardTree'&&d2<44**2)||(b.mode==='beyondNear'&&d2<22**2);
    const visible=inView&&!wrongDetail;
    if(visible!==cell.visible){cell.visible=visible;changed=true}
   }
   if(!changed)continue;
   rebuilt++;
   for(const cell of b.cells){
    if(!cell.visible)continue;
    m.instanceMatrix.array.set(b.matrices.subarray(cell.offset*16,(cell.offset+cell.count)*16),out*16);
    m.instanceColor.array.set(b.colours.subarray(cell.offset*3,(cell.offset+cell.count)*3),out*3);out+=cell.count;
   }
   m.visible=out>0;m.count=out;
   if(out){
    m.instanceMatrix.updateRange.count=out*16;m.instanceColor.updateRange.count=out*3;
    m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;uploaded+=out;
   }
  }
  this.lastCull.rebuilt=rebuilt;this.lastCull.uploadedInstances=uploaded;
 }
}
