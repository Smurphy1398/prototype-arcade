// Existing sky dome and weather clock only. Cloud forms are a seamless density
// map sampled in direction space, so cube seams / low-res highlights stay subdued.
import {sites} from './sites.js'
import {DistrictSurface as D} from './homes/src/surfaces.js'
export function storm(c,lib,cache,clock,wet){
 const T=lib.T,r=D.rnd(73614)
 const sky=c.host.sky
 const density=document.createElement('canvas');density.width=density.height=512
 const g=density.getContext('2d')
 g.fillStyle='#111';g.fillRect(0,0,512,512)
 g.globalCompositeOperation='lighter'
 for(let n=4;n<=256;n*=2){
  const cv=document.createElement('canvas');cv.width=cv.height=n
  const ctx=cv.getContext('2d'),pixels=ctx.createImageData(n,n)
  for(let j=0;j<n*n;j++){
   const m=255*r()
   pixels.data.set([m,m,m,255],4*j)
  }
  ctx.putImageData(pixels,0,0)
  g.globalAlpha=.41*(4/n)**.66
  const d=256/n
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)g.drawImage(cv,i*512+d,j*512+d,512,512)
 }
 const noise=cache.cloud=new T.CanvasTexture(density)
 noise.wrapS=noise.wrapT=T.RepeatWrapping
 if(sky){
  const mats=Array.isArray(sky.material)?sky.material:[sky.material]
  for(const mat of mats){
   if(!mat.isMeshBasicMaterial)continue
   const base=mat.onBeforeCompile,ck=mat.customProgramCacheKey,old=ck.call(mat)
   mat.customProgramCacheKey=()=>old+'-DistrictStorm'
   mat.onBeforeCompile=function(sh,renderer){
    base.call(this,sh,renderer)
    sh.uniforms.d12Cloud={value:noise};sh.uniforms.d12Time=clock;sh.uniforms.d12Wet=wet
    sh.vertexShader='varying vec3 d12Ray;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n d12Ray=mat3(modelMatrix)*position;')
    sh.fragmentShader='uniform sampler2D d12Cloud;uniform float d12Time,d12Wet;varying vec3 d12Ray;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     vec3 dir=normalize(d12Ray);
     vec2 skyUV=dir.xz/(max(dir.y,0.)+.275);
     float n=texture2D(d12Cloud,skyUV*.235+vec2(.0019,.00065)*d12Time).r;
     float high=texture2D(d12Cloud,skyUV*.72+vec2(.00165,-.00038)*d12Time).r;
     float vapour=smoothstep(.286,.829,n*.86+high*.24);
     float hm=smoothstep(-.044,.178,dir.y);
     vec3 dusk=mix(vec3(.108,.14,.169),vec3(.016,.032,.065),smoothstep(-.04,.59,dir.y));
     vec3 cloud=dusk*mix(1.33,.37,vapour)+vec3(.024,.029,.04)*high;
     vec3 baseSky=diffuseColor.rgb;
     // Leave day/night transitions and the lower silhouette to the host.
     float fog=d12Wet*(.72+.21*vapour)*hm;
     diffuseColor.rgb=mix(baseSky,cloud+.19*min(baseSky,vec3(.39)),fog);`)
   }
   mat.needsUpdate=true
   c.own(()=>{mat.onBeforeCompile=base;mat.customProgramCacheKey=ck;mat.needsUpdate=true})
  }
  c.notes.push(['sky',sky.geometry.type,mats.length])
 }
 // Static radiance proxy for signs and street furniture. It carries no scene
 // copies or dynamic actors. World XZ maps to a 192 m square around the core.
 const cv=document.createElement('canvas');cv.width=cv.height=1024
 const a=cv.getContext('2d')
 a.fillStyle='#000';a.fillRect(0,0,1024,1024);a.globalCompositeOperation='lighter'
 a.translate(512,512);a.scale(1024/192,1024/192)
 function pool(x,z,w,d,tint){
  a.save();a.translate(x,z);a.scale(w,d)
  const grad=a.createRadialGradient(0,0,0,0,0,1)
  grad.addColorStop(0,tint);grad.addColorStop(.34,tint+'a3');grad.addColorStop(1,'#0000')
  a.fillStyle=grad;a.fillRect(-1,-1,2,2);a.restore()
 }
 for(const o of sites){
  if(['sealed','house','manor','cabin'].includes(o.kind))continue
  pool(o.cx,o.cz+(o.doorFace==='n'?1:-1)*(o.d/2+.23),Math.min(4,o.w*.41),1.38,
   o.id==='rx_pharmacy'?'#58ad87':o.id==='nite_owl'?'#ff5b33':o.id==='mixed_use'?'#f47238':'#dc9d54')
 }
 for(const a of c.host.colliders){
  const w=a.maxX-a.minX,d=a.maxZ-a.minZ
  if(a.kind==='prop'&&w<.215&&d<.215&&a.minY<.127&&a.maxY>4.27&&a.maxY<5.55)pool(a.minX,a.minZ,.817,1.05,'#e8bd69')
 }
 const t=cache.sheen=new T.CanvasTexture(cv);t.flipY=false
 return t
}
