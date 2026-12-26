// Optional adapter for the stock r128 material path. No patching, hooks or global caches.
// Load three.min.js, finishes.js and this file with ordinary <script> tags, in that order.
// A library owns its resources. Treat returned materials as immutable.
function createAtmosphereMaterials(T=THREE, resolution=512){
 const mats=new Map(),sources=new Map();
 function maps(kind){
  if(!Finish.names.includes(kind))throw RangeError('Unknown finish '+kind);
  if(sources.has(kind))return sources.get(kind);
  const src=Finish.surface(kind,resolution),ctx=src.getContext('2d');
  const pigment=ctx.getImageData(0,0,resolution,resolution),height=ctx.createImageData(resolution,resolution);
  for(let i=0;i<pigment.data.length;i+=4){
   const h=pigment.data[i+3];height.data[i]=height.data[i+1]=height.data[i+2]=h;
   height.data[i+3]=pigment.data[i+3]=255
  }
  ctx.putImageData(pigment,0,0);
  const relief=document.createElement('canvas');relief.width=relief.height=resolution;
  relief.getContext('2d').putImageData(height,0,0);
  const data={pigment:src,height:relief};sources.set(kind,data);return data
 }
 function material(kind,color=0xffffff,repeatX=1,repeatY=1,phong=false){
  const key=JSON.stringify([kind,new T.Color(color).getHex(),repeatX,repeatY,phong]);
  if(mats.has(key))return mats.get(key);
  const data=maps(kind);
  function tex(image){
   const t=new T.CanvasTexture(image);
   t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeatX,repeatY);t.anisotropy=4;
   return t
  }
  const options={map:tex(data.pigment),color:new T.Color(color).multiplyScalar(1.297)};
  const gloss=Finish.gloss[Finish.names.indexOf(kind)];
  const m=phong?new T.MeshPhongMaterial({...options,bumpMap:tex(data.height),bumpScale:.006,
   shininess:14+82*gloss,specular:new T.Color(0xffffff).multiplyScalar(.14*gloss)}):new T.MeshLambertMaterial(options);
  mats.set(key,m);return m
 }
 function dispose(){
  for(const m of mats.values()){m.map.dispose();m.bumpMap?.dispose();m.dispose()}
  mats.clear();sources.clear()
 }
 return {material,maps,dispose}
}
