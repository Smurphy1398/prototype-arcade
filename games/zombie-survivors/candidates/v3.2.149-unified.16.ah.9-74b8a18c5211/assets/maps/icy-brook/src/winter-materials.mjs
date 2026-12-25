import {props} from './place.mjs';
import {structures,rng,clamp} from './land.mjs';
export function bakedShadows(T){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;const c=canvas.getContext('2d'),scale=1024/208;
 c.fillStyle='#ffffff';c.fillRect(0,0,1024,1024);c.setTransform(scale,0,0,scale,104*scale,104*scale);
 function shape(points,alpha){c.beginPath();points.forEach(([x,z],i)=>c[i?'lineTo':'moveTo'](x,z));c.closePath();c.fillStyle='rgba(15,27,31,'+alpha+')';c.fill()}
 function blob(x,z,rx,rz,alpha,angle=.32){c.beginPath();c.ellipse(x,z,rx,rz,angle,0,Math.PI*2);c.fillStyle='rgba(22,38,42,'+alpha+')';c.fill()}
 for(const o of props){
  if(o.building)continue;const {x,z,h,w,d}=o;
  if(o.tree){
   const len=h*1.14,a=.37,dir=[Math.cos(a),Math.sin(a)],side=[-dir[1],dir[0]];let j=0;
   const pt=(t,s)=>[x+dir[0]*t+side[0]*s,z+dir[1]*t+side[1]*s];
   if(o.type==='birch'||o.type==='oak'){
    c.strokeStyle='rgba(36,55,62,.35)';c.lineWidth=.18;c.beginPath();c.moveTo(x,z);c.lineTo(...pt(len*.78,.24));c.stroke();
    for(let q=0;q<6;q++){
     const t=.25+q*.08;const end=pt(len*(t+.29),(q%2?1:-1)*(.6+(q%3)*.35));c.lineWidth=.07;c.beginPath();c.moveTo(...pt(len*t,.11));c.lineTo(...end);c.stroke();
    }
   }else{
    const out=[pt(0,0),pt(len*.13,-.12)];for(const t of [.22,.42,.63,.78]){out.push(pt(len*t,-w*(1-t)*.43),pt(len*(t+.12),-w*(1-t)*.16))}
    out.push(pt(len,0));for(const t of [.78,.63,.42,.22])out.push(pt(len*(t+.12),w*(1-t)*.15),pt(len*t,w*(1-t)*.46));out.push(pt(len*.13,.12));shape(out,.47);
   }
   blob(x+.24,z+.1,.6,.33,.19);
  }else if(['car','pump','tower','bench','mailbox','holidayTree','sign','lamp','fence'].includes(o.type)){
   blob(x+h*.34,z+h*.17,Math.max(.38,w*.50+h*.30),Math.max(.16,d*.32),.25);
  }
 }
 for(const h of structures){
  const w=h.w,d=h.d,xx=h.x,zz=h.z,dx=h.type==='lodge'?5.2:3.9,dz=dx*.43;
  const l=xx-w/2,r=xx+w/2,b=zz-d/2,f=zz+d/2;
  shape([[l-.18,b-.15],[r,b-.15],[r+dx,b+dz],[r+dx,f+dz],[l+dx,f+dz],[l-.18,f+.17]],.48);
  shape([[l+.16,b+.2],[r+.16,b+.1],[r+.44,f+.40],[l-.18,f+.38]],.19);
 }
 const tex=new T.CanvasTexture(canvas);tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;return tex;
}
// Keep the host's day/night and flashlight response. Roll off the brightest
// channel before display encoding, scaling all three together to retain hue.
export function winterHighlights(material){
 const previous=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);
  shader.fragmentShader=shader.fragmentShader.replace('#include <tonemapping_fragment>',`
   float brookPeak=max(max(gl_FragColor.r,gl_FragColor.g),gl_FragColor.b);
   float brookExcess=max(0.,brookPeak-.46);
   gl_FragColor.rgb*=(min(brookPeak,.46)+.46*brookExcess/(.46+brookExcess))/max(brookPeak,.00001);
   #include <tonemapping_fragment>`);
 };
 material.customProgramCacheKey=()=>key+'-brook-highlights';return material;
}
export function groundShade(material,texture){
 material.userData.shadowAtlas=texture;
 material.onBeforeCompile=shader=>{
  shader.uniforms.countyShade={value:texture};
  shader.vertexShader='varying vec2 vCountyXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vCountyXZ=position.xz;');
  shader.fragmentShader='uniform sampler2D countyShade;varying vec2 vCountyXZ;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 shadeUv=vec2((vCountyXZ.x+104.)/208.,1.-(vCountyXZ.y+104.)/208.);
   float sunWeight=texture2D(countyShade,shadeUv).r;
   vec2 roadNoise=vCountyXZ*4.7;float fleck=fract(sin(dot(floor(roadNoise),vec2(13.17,79.29)))*13275.128);diffuseColor.rgb*=.962+.06*fleck;
   diffuseColor.rgb*=mix(vec3(.27,.40,.53),vec3(1.),sunWeight);`);
 };
 material.customProgramCacheKey=()=> 'icy-ground-shadows-v1';return winterHighlights(material);
}
const wood=new Set(['#80513e','#a15f58','#806346','#9d5c56','#985947','#8196a1','#78938c','#79604a','#a29882','#816c53','#8c765c','#8b745a','#a68e69','#9d8468','#917c60','#9d8670','#b29a75','#695847','#756b5c','#a69a85','#746552','#776450','#a78478','#8e7961']);
const glass=new Set(['#dfba86','#879da7','#94a9a9','#dfb679','#6d8994']);
const snow=new Set(['#e4e9e4','#e4e9e8','#dce5e3','#d5dfe0','#dce4dc','#d7e0dc','#e0e5dc','#dfe5d9','#dfe7e6','#e4e5d8','#d3dcd6','#cfdad7','#d7dcd0']);
const brick=new Set(['#9b7767','#837d6c','#888177','#8b8170']);
export function finishOf(type,color,mode){
 if(mode!=='solid'||type.includes('brook-')||type.includes('creek-')||['cedar-wreath','snow-eave','porch-lights'].includes(type))return mode;
 if(glass.has(color))return 'glass';if(snow.has(color))return 'snow';if(wood.has(color))return 'wood';if(brick.has(color))return 'brick';
 return mode;
}
function grainTile(T,kind){
 const size=256,c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d'),random=rng(835566+kind.length),im=ctx.createImageData(size,size);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4;let v;
  if(kind==='wood'){
   let seam=(y%32),line=Math.sin(y*2.07+1.3*Math.sin(x*.043+y*.03)+.54*Math.sin(x*.077));
   v=221+(random()-.5)*11+line*9+Math.sin(y*.195)*8;if(seam<1.8)v-=39;if(seam>29.5)v+=10;
   const knotX=(x-53)*.074,knotY=(y-90)*.32,dd=knotX*knotX+knotY*knotY;
   if(dd<14)v-=Math.cos(Math.sqrt(dd)*8)*8+14*(1-dd/14);
  }else if(kind==='brick'){
   const row=Math.floor(y/43),xx=(x+(row%2)*32)%64,yy=y%43;v=209+(random()-.5)*28+10*Math.sin((row*28+Math.floor((x+(row%2)*32)/64))*19);
   if(xx<3||yy<4)v=245+(random()-.5)*8;
  }else if(kind==='glass'){
   const streak=Math.sin(x*.08+y*.11)*.5+.5;v=196+streak*24+(random()-.5)*5+Math.max(0,(y-203)/52)*21;
  }else v=229+(random()-.5)*14+3*Math.cos(x*.06+y*.1);
  v=clamp(v,95,255);im.data[i]=v;im.data[i+1]=v;im.data[i+2]=v;im.data[i+3]=255;
 }
 ctx.putImageData(im,0,0);const texture=new T.CanvasTexture(c);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=2;return texture;
}
export function finishMaterial(T,kind){
 const texture=grainTile(T,kind);const mat=kind==='glass'?new T.MeshPhongMaterial({color:0xffffff,shininess:38,specular:0x677973,transparent:true,opacity:.52,depthWrite:false}):new T.MeshLambertMaterial({color:0xffffff});
 mat.userData.finishTexture=texture;
 mat.onBeforeCompile=shader=>{
  shader.uniforms.icyFinish={value:texture};shader.vertexShader='varying vec3 vIcyPos;varying vec3 vIcyN;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   #ifdef USE_INSTANCING
    vIcyPos=(instanceMatrix*vec4(position,1.)).xyz;vIcyN=normalize(mat3(instanceMatrix)*normal);
   #else
    vIcyPos=position;vIcyN=normal;
   #endif`);
  shader.fragmentShader='uniform sampler2D icyFinish;varying vec3 vIcyPos;varying vec3 vIcyN;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 n=abs(normalize(vIcyN));vec2 finishUV=n.y>.62?vIcyPos.xz:(n.x>.62?vIcyPos.zy:vIcyPos.xy);
   float grain=texture2D(icyFinish,finishUV*vec2(${kind==='wood'?'.38,.55':kind==='brick'?'.78,1.6':'.51,.65'})).r;
   diffuseColor.rgb*=.42+.64*grain;${kind==='glass'?'diffuseColor.rgb+=vec3(.042,.048,.044)*smoothstep(.8,.96,grain);':''}`);
 };
 mat.customProgramCacheKey=()=> 'icy-finish-'+kind;return mat;
}
