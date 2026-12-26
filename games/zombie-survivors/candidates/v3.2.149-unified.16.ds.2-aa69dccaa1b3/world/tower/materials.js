
// Three r128. World units are metres. A palette owns one copy of each loaded map.
export function meridianMaterials(THREE, catalog, urls={}, base='finishes/'){
 const cache=new Map(), loader=new THREE.TextureLoader(), textures=[];
 function texture(file){
   const map=loader.load(urls[base+file]||base+file);
   map.anisotropy=8;map.wrapS=map.wrapT=THREE.RepeatWrapping;textures.push(map);return map;
 }
 function material(key){
   if(cache.has(key))return cache.get(key);
   const item=catalog[key];let m;
   if(item){
     m=new THREE.MeshStandardMaterial({color:['shuttered','calacatta','palladio','oak'].includes(key)?0xa39994:0xd8ccc3,map:texture(key+'.png'),normalMap:texture(key+'-normal.png'),
       normalScale:new THREE.Vector2(.8,.8),roughnessMap:texture(key+'-roughness.png'),roughness:1,
       metalness:item.metalness,transparent:item.opacity<1,opacity:item.opacity,depthWrite:item.opacity===1});
   }else if(typeof key==='string'&&key.startsWith('!'))m=new THREE.MeshBasicMaterial({color:parseInt(key.slice(1),16)});
   else if(key?.isMaterial)m=key;
   else m=new THREE.MeshPhongMaterial({color:key,shininess:18,specular:0x181616});
   m.name=typeof key==='string'?key:m.name||'Enamel';cache.set(key,m);return m;
 }
 return {material,metres:key=>catalog[key]?.tileMetres,dispose(){textures.forEach(t=>t.dispose());cache.forEach(m=>m.dispose())}};
}
// Batch rigid non-interactive lining by material. Texture coordinates come from face dimensions,
// independent of aspect ratio. Positions are local to the returned group at the storey datum.
export function meridianKit(THREE,palette,y0){
 const group=new THREE.Group(),batches=new Map(),obj=new THREE.Object3D(),normal=new THREE.Matrix3(),v=new THREE.Vector3();
 group.position.y=y0;
 const cube=new THREE.BoxGeometry(),cyl=new THREE.CylinderGeometry(.5,.5,1,12),ball=new THREE.SphereGeometry(.5,10,7),flat=new THREE.PlaneGeometry();
 function mesh(g,x,y,z,w,h,d,key,ry=0,rx=0,rz=0,repeat=true){
   const mat=palette.material(key);
   let batch=batches.get(mat);if(!batch){batch={p:[],n:[],uv:[],ix:[]};batches.set(mat,batch)}
   const {p,n,uv,ix}=batch,at=p.length/3;
   obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix();normal.getNormalMatrix(obj.matrix);
   const a=g.attributes,metres=repeat&&palette.metres(key);
   for(let i=0;i<a.position.count;i++){
      v.fromBufferAttribute(a.position,i).applyMatrix4(obj.matrix);p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(a.normal,i);
      const sx=metres?(Math.abs(v.x)>.8?d:w)/metres:1,sy=metres?(Math.abs(v.y)>.8?d:h)/metres:1;
      v.applyNormalMatrix(normal);n.push(v.x,v.y,v.z);uv.push(a.uv.getX(i)*sx,a.uv.getY(i)*sy);
   }
   if(g.index)for(const i of g.index.array)ix.push(i+at);
   else for(let i=0;i<a.position.count;i++)ix.push(at+i);
 }
 const box=(...a)=>mesh(cube,...a),tube=(...a)=>mesh(cyl,...a),orb=(...a)=>mesh(ball,...a);
 const panel=(x,y,z,w,h,key,ry=0,rx=0,rz=0)=>mesh(flat,x,y,z,w,h,1,key,ry,rx,rz);
 function rod(x,y,z,X,Y,Z,D,key){
   const vec=new THREE.Vector3(X-x,Y-y,Z-z),len=vec.length();
   const e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),vec.normalize()),'YXZ');
   tube((x+X)/2,(y+Y)/2,(z+Z)/2,D,len,D,key,e.y,e.x,e.z);
 }
 function light(x,y,z,color,intensity,reach){
   const col=new THREE.Color(color)
   ;(group.userData.spill??=[]).push([x,y0+y,z,col.toArray(),intensity*.18,reach])
 }
 function finish(){
  for(let [m,b] of batches){
   const g=new THREE.BufferGeometry();for(let [k,v,s] of [['position',b.p,3],['normal',b.n,3],['uv',b.uv,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,s));
   g.setIndex(b.ix);g.computeBoundingSphere();const child=new THREE.Mesh(g,m);child.name=m.name;group.add(child);
  }
  return group;
 }
 return {box,tube,orb,panel,rod,mesh,light,finish,group};
}
export function meridianInk(THREE){
 const cache=new Map();
 function print(key,w,h,paint,transparent=false){
  if(cache.has(key))return cache.get(key);
  const c=document.createElement('canvas');c.width=w;c.height=h;const a=c.getContext('2d');paint(a,w,h);
  let map=new THREE.CanvasTexture(c);map.anisotropy=8;
  const m=new THREE.MeshBasicMaterial({map,transparent,depthWrite:!transparent});m.name=key;cache.set(key,m);return m;
 }
 const contact=print('Contact',128,128,a=>{
  let g=a.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'#130907b0');g.addColorStop(.48,'#100a0866');g.addColorStop(1,'#120d0900');a.fillStyle=g;a.fillRect(0,0,128,128)
 },true);
 function plaque(title,sub,bg='#173838',fg='#f6d195',ratio=4){
  return print(title+sub+bg,1024,Math.round(1024/ratio),(a,w,h)=>{
   a.fillStyle=bg;a.fillRect(0,0,w,h);a.strokeStyle=fg;a.fillStyle=fg;
   for(let j of [10,19]){a.lineWidth=j===10?5:1.6;a.strokeRect(j,j,w-2*j,h-2*j)}
   a.textAlign='center';a.textBaseline='middle';
   a.font='bold '+Math.round(h*(sub?.41:.51))+'px Georgia';a.fillText(title,w/2,h*(sub?.418:.515),w*.81);
   if(sub){a.font='bold '+Math.round(h*.146)+'px Arial';a.fillText(sub,w/2,h*.76,w*.8)}
   for(let x of [58,w-58]){a.beginPath();a.moveTo(x-11,h/2);a.lineTo(x,h/2-22);a.lineTo(x+11,h/2);a.lineTo(x,h/2+22);a.fill()}
  });
 }
 function poster(title,subtitle,scheme=0){
  return print(title+subtitle,512,768,(a,w,h)=>{
    const [paper,dark,accent,mid]=[['#ead4a9','#182d36','#c65539','#628581'],['#ecd3a4','#362336','#c57649','#a94639'],['#d1c9ae','#192d31','#a9452c','#54736a']][scheme];
    const rect=(c,...args)=>{a.fillStyle=c;a.fillRect(...args)};
    rect(paper,0,0,w,h);rect(dark,14,14,484,740);rect(mid,28,28,456,548);
    a.save();a.beginPath();a.rect(28,28,456,548);a.clip();
    for(let i=0;i<36;i+=2){a.beginPath();a.moveTo(325,242);for(let j of [i,i+1])a.lineTo(325+700*Math.cos(j*Math.PI/18),242+700*Math.sin(j*Math.PI/18));a.fillStyle=paper;a.globalAlpha=.33;a.fill()}a.globalAlpha=1;
    a.beginPath();a.arc(325,212,130,0,7);a.fillStyle=accent;a.fill();
    for(let i=0;i<12;i++){let x=i*44,y=337+Math.sin(i*43)*80;rect(dark,x,y,42,240);for(let j=0;j<6;j++)rect(paper,x+6,y+10+j*23,15,5)}
    for(let i=0;i<6;i++){let x=88+i*15,y=270-i*35;rect(paper,x,y,212-30*i,576-y);rect(dark,x+8,y+7,200-i*30,570-y)}
    for(let i=0;i<9;i++)rect(paper,111+i*21,300,4,270);rect(paper,192,56,4,242);a.restore();
    a.textAlign='center';a.fillStyle=paper;a.font='bold 68px Georgia';a.fillText(title,256,661,424);
    a.font='bold 22px Arial';a.fillText(subtitle,256,711,418);
  });
 }
 return {print,contact,plaque,poster,dispose(){cache.forEach(m=>m.map?.dispose());cache.clear()}};
}
