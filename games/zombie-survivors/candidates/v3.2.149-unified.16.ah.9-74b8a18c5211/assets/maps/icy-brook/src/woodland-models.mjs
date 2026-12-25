// Fir boughs bend under asymmetric snow. Needles, undersides and snow are distinct faces in a single mesh.
function card(T,g,scale=28){
 const pp=g.attributes.position,cc=g.attributes.color,ii=g.index?.array;g.computeBoundingBox();const box=g.boundingBox;
 const extent=Math.max(box.max.x-box.min.x,box.max.z-box.min.z)*1.13,height=box.max.y-box.min.y+.14;
 const canvas=document.createElement('canvas');canvas.width=Math.ceil(extent*scale);canvas.height=Math.ceil(height*scale);
 const ctx=canvas.getContext('2d');const projected=[],triangles=[],q=new T.Color();const co=.895,si=.446;
 for(let i=0;i<pp.count;i++){const x=pp.getX(i),y=pp.getY(i),z=pp.getZ(i);projected.push([(co*x-si*z)*scale+canvas.width/2,canvas.height-(y-box.min.y+.02)*scale,x*si+z*co])}
 const count=ii?ii.length:pp.count;
 for(let i=0;i<count;i+=3){const a=ii?ii[i]:i,b=ii?ii[i+1]:i+1,c=ii?ii[i+2]:i+2;triangles.push([a,b,c,(projected[a][2]+projected[b][2]+projected[c][2])/3])}triangles.sort((a,b)=>a[3]-b[3]);
 const div=cc.normalized&&cc.array.BYTES_PER_ELEMENT===1?255:1;
 for(const [a,b,c] of triangles){
  q.setRGB(cc.getX(a)/div,cc.getY(a)/div,cc.getZ(a)/div).multiplyScalar(.86).convertLinearToSRGB();
  ctx.fillStyle=q.getStyle();ctx.beginPath();ctx.moveTo(projected[a][0],projected[a][1]);ctx.lineTo(projected[b][0],projected[b][1]);ctx.lineTo(projected[c][0],projected[c][1]);ctx.fill();
 }
 const tex=new T.CanvasTexture(canvas);tex.encoding=T.sRGBEncoding;
 const geom=new T.BufferGeometry();const pos=[],uv=[],idx=[];
 for(let i=0;i<2;i++){
  const dx=i?0:extent/2,dz=i?extent/2:0,k=i*4;pos.push(-dx,0,-dz,dx,0,dz,dx,height,dz,-dx,height,-dz);uv.push(0,0,1,0,1,1,0,1);idx.push(k,k+1,k+2,k,k+2,k+3);
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(idx);
 const mat=new T.MeshBasicMaterial({map:tex,alphaTest:.42,side:T.DoubleSide});
 return {geom,mat};
}
export function woodlandModels(T,kit){
 kit.cardMats={};
 for(const id of ['brook-spruce','creek-birch']){
  const {geom,mat}=card(T,kit.geos[id]);kit.geos[id+'-card']=geom;kit.cardMats[id+'-card']=mat;
 }
}
