// Seeded 2 m samples. RGB = pigment multiplier (neutral 192), A = micro-height.
// Standalone Canvas2D generator. You can use a single sample without Three.js.
const Finish = (() => {
 const names=['paint','oak','render','iron','linen','tile','rug','cement','brick','paper','stripe','glass','board','wallpaper','rubber','zinc'];
 const gloss=[.24,.34,.05,.55,.03,.7,.02,.32,.06,.04,.28,.8,.25,.08,.12,.62];
 function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
 const clamp=x=>Math.min(1,Math.max(0,x)), fract=x=>x-Math.floor(x);
 function surface(name,N=512){
  const id=names.indexOf(name), rand=random(14501+id),c=document.createElement('canvas');
  c.width=c.height=N;const ctx=c.getContext('2d'),img=ctx.createImageData(N,N),d=img.data;
  const table=Float32Array.from({length:65536},()=>rand()-.5);
  function noise(x,y,w,h=w){
   x=fract(x)*w;y=fract(y)*h;let i=x|0,j=y|0,a=x-i,b=y-j,k=(i+1)%w,l=((j+1)%h)*256;
   a*=a*(3-2*a); b*=b*(3-2*b); j*=256;
   return (table[j+i]*(1-a)+table[j+k]*a)*(1-b)+(table[l+i]*(1-a)+table[l+k]*a)*b
  }
  const edge=t=>.5-Math.abs(fract(t)-.5);
  for(let j=0,p=0;j<N;j++)for(let i=0;i<N;i++){
   let x=i/N,y=j/N,f=rand()-.5,m=noise(x,y,7),n=noise(x,y,23),s=noise(x,y,85),r=noise(x,y,173);
   let cloud=m*.55+n*.32+s*.17+r*.1, streak=noise(x,y,160,5),stain=clamp((-cloud-.12)*4);
   let v=198+f*21+cloud*54-stain*24,h=f*14+s*22,R=0,G=0,B=0;
   if(id===1||id===12){
    let row=Math.floor(y*12),t=y+noise(x,y,4,8)*.022+.011*Math.sin(12.566*x+10*m);
    let grain=noise(x,t,7,225)*58+noise(x,t,3,82)*47+Math.sin(t*720+14*n)*7;
    let joint=id===12?Math.min(edge(y*12),edge(x*2+table[row]*2)*5):1;
    v+=grain+table[row]*23*(id===12);h+=grain*.5;
    if(joint<.022){v*=.36;h-=64}else if(joint<.043){v+=26;h+=18}
   }
   if(id===2||id===0||id===13){
    v+=s*26+r*19+streak*stain*58;
    let flake=clamp((cloud+.19*r+.07*f-.24)*30);
    v-=44*flake;B-=31*flake;G-=14*flake;h+=r*38-47*flake;
    if(id===13){let a=Math.abs(fract(x*9)-.5),b=Math.abs(fract(y*7)-.5);
     if(Math.abs(a-b)<.023||a*a+b*b<.016||Math.abs(a-b)<.11&&Math.abs(a-b)>.09)v-=45}
   }
   if([3,10,15].includes(id)){
    let rust=clamp((cloud+.14*r+.13*f-(id===15?.33:.19))*18);
    R+=9*rust;G-=66*rust;B-=100*rust;v-=65*rust;h-=rust*38;
    v+=streak*32+noise(x,y,5,240)*18;
    if(id===10&&fract((x+y)*6)<.5){v*=.19;R*=.3;G*=.3;B*=.3}
   }
   if(id===4||id===6){
    v+=Math.cos(i*2.094)*11+Math.sin(j*2.094)*13+f*47;h+=f*48;
    if(id===6){
     let a=Math.abs(x-.5),b=Math.abs(y-.5),e=.5-Math.max(a,b),u=fract((a+b)*12),w=fract((a-b)*12);
     let motif=e<.11?Math.cos(e*193)+.7*Math.cos((a+b)*135)>0:Math.abs(u-.5)+Math.abs(w-.5)<.25||Math.abs(a+b-.27)<.02;
     if(motif){v+=36;G+=70;B+=48}else if(e<.11||u<.06||w<.06){v*=.46;B+=17}
    }
   }
   if(id===5||id===8){
    let rows=id===8?16:5,cols=id===8?6:5,u=x*cols+(id===8?Math.floor(y*rows)%2*.5:0);
    let seam=Math.min(edge(y*rows),edge(u)*rows/cols)+(id===8?.06:.008)*(r+s);
    v+=table[(Math.floor(y*rows)*cols+Math.floor(u)%cols)]*45;
    if(id===8){v+=s*50+f*35;h+=r*53}
    if(seam<(id===8?.054:.014)){h-=64;v=id===8?124+f*43:87+cloud*30;B+=18}
    else if(seam<(id===8?.08:.028)){v+=30;h-=22}
   }
   if(id===7){
    v+=f*46+r*27+stain*streak*70;h+=r*41;
    if(Math.abs(m+.22*n+.06*s)<.006&&n>-.03){v-=84;h-=37}
    if(Math.max(Math.abs(x-.5),Math.abs(y-.5))>.497)v*=.62
   }
   if(id===9)v+=streak*7+22;
   if(id===11)v+=streak*89;
   if(id===14)v+=Math.cos(x*202)*26;
   d[p++]=v+R;d[p++]=v+G;d[p++]=v+B;d[p++]=128+h
  }
  ctx.putImageData(img,0,0);return c
 }
 function atlas(){
  const c=document.createElement('canvas');c.width=c.height=2048;
  const ctx=c.getContext('2d');
  names.forEach((name,i)=>ctx.drawImage(surface(name),512*(i%4),512*Math.floor(i/4)));
  return c
 }
 return {names,gloss,random,surface,atlas}
})();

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

export {createAtmosphereMaterials}
