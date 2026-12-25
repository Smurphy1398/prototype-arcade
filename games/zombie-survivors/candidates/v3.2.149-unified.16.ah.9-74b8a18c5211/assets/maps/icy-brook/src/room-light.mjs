import {structures,clamp} from './land.mjs';
import {buildingHeight} from './buildings.mjs';
// A single world-space atlas gives shuttered rooms a dimmer interior while leaving every
// window, the porch, street and roof in daylight. The green channel stores local lamplight.
export function roomLightAtlas(T){
 const n=512,data=new Uint8Array(n*n*4),span=184;
 for(const h of structures){
  const ceil=h.y+buildingHeight(h),minX=Math.floor(((h.x-h.w/2)/span+.5)*n),maxX=Math.ceil(((h.x+h.w/2)/span+.5)*n);
  const minZ=Math.floor(((h.z-h.d/2)/span+.5)*n),maxZ=Math.ceil(((h.z+h.d/2)/span+.5)*n);
  const heat=h.id==='refuge'?[[2.8,-1.85,3.5,.92],[3.1,.6,2,.35]]:h.id==='lodge'?[[-4.4,-3.65,4.3,1],[.5,-3.7,2.2,.54],[2.8,2.4,1.8,.42]]:h.id==='diner'?[[0,-1.1,6,.50]]:h.id==='chapel'?[[0,-4.5,3,.46]]:h.id==='cabin'?[[h.w*.3,-2,3,.55]]:h.id==='store'?[[-3.2,-1.88,3.8,.57],[2.1,1.72,3.4,.43]]:[[-2.0,1.5,2,.22]];
  for(let iz=minZ;iz<=maxZ;iz++)for(let ix=minX;ix<=maxX;ix++){
   const x=((ix+.5)/n-.5)*span-h.x,z=((iz+.5)/n-.5)*span-h.z;
   const wall=Math.min(h.w/2-Math.abs(x),h.d/2-Math.abs(z));if(wall<.11)continue;
   const mask=clamp((wall-.11)/.35,0,1);
   let warm=0;for(const [cx,cz,rad,v] of heat){warm+=v*Math.max(0,1-Math.hypot(cx-x,cz-z)/rad)**1.2}
   const off=(iz*n+ix)*4;data[off]=Math.round(mask*245);data[off+1]=Math.round(Math.min(1,warm)*255);data[off+2]=Math.round((ceil+2)/22*255);data[off+3]=255;
  }
 }
 const tex=new T.DataTexture(data,n,n,T.RGBAFormat);tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.needsUpdate=true;return tex;
}
export function shadeRooms(mat,atlas){
 if(mat.userData.icyRoomShade)return mat;mat.userData.icyRoomShade=true;
 // Retain the material's own grain and cache key while layering the room light.
 const compile=mat.onBeforeCompile,oldKey=mat.customProgramCacheKey();mat.onBeforeCompile=function(s,renderer){
  compile.call(this,s,renderer);s.uniforms.icyRooms={value:atlas};
  s.vertexShader='varying vec3 vBrookRoomPos;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vec4 brookPos=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   brookPos=instanceMatrix*brookPos;
   #endif
   vBrookRoomPos=(modelMatrix*brookPos).xyz;`);
  s.fragmentShader='uniform sampler2D icyRooms;varying vec3 vBrookRoomPos;\n'+s.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
   vec3 room=texture2D(icyRooms,vBrookRoomPos.xz/184.+.5).rgb;
   float indoors=room.r*(1.-smoothstep(room.b*22.-2.-.12,room.b*22.-2.+.20,vBrookRoomPos.y));
   reflectedLight.directDiffuse*=mix(1.,.39,indoors);
   reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(.70,.63,.61),indoors);
   reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.40,.235,.086)*room.g*indoors;`);
 };
 mat.customProgramCacheKey=()=>oldKey+'-room-v1';return mat;
}