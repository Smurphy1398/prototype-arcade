// Needles, branchlets and snow are baked into small shared textures. Each tree uses one instanced crown mesh.
import {rng} from './land.mjs';
const kinds={spruce:{green:'#435f5c',light:'#718979',snow:'#b7c9c8',spread:1.48},fir:{green:'#405953',light:'#738d74',snow:'#c8d3c6',spread:1.78}};
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function stroke(c,x,y,tx,ty,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke()
}
function boughTexture(kind){
 const o=kinds[kind],c=canvas(256,128),g=c.getContext('2d'),random=rng(kind==='fir'?9811:4379);
 g.lineCap='round';g.lineJoin='round';
 const center=t=>65-3*Math.sin(t*Math.PI)+3*t;
 stroke(g,3,65,249,66,'#635c46',2.8);
 for(let j=0;j<39;j++){
  const t=j/40,xx=4+239*t,spread=9+40*Math.pow(Math.sin(Math.PI*(t*.86+.11)),.85)*(1-.65*t);
  for(const side of [-1,1]){
   const len=spread*(.75+.38*random()),endX=Math.min(252,xx+15+16*random()),endY=center(t)+side*len;
   stroke(g,xx,center(t),endX,endY,o.green,2.5);
   for(let i=0;i<8;i++){
    const f=i/8,ax=xx+(endX-xx)*f,ay=center(t)+(endY-center(t))*f,m=1-f*.46;
    const tx=ax+(5+7*random())*m,ty=ay+side*(3+8*random())*m;
    stroke(g,ax,ay,tx,ty,i%3?o.green:o.light,1.15+1.3*random());stroke(g,ax+2,ay,ax+8,ay-side*2,o.light,1.05)
   }
  }
 }
 // Small pockets of snow occupy the top of individual boughs, leaving visible needle margins.
 for(let k=0;k<13;k++){
  const t=.07+random()*.75,xx=5+t*230,cy=center(t)+(random()-.50)*25;
  for(let i=0;i<7;i++){
   const ax=xx+(random()-.5)*22,ay=cy+(random()-.5)*13,r=1.4+random()*3.4;
   g.fillStyle=i%3?o.snow:'#a8bdb6';g.beginPath();g.ellipse(ax,ay,r*1.8,r,random()*.65,0,Math.PI*2);g.fill();
  }
 }
 return c
}
function skirtTexture(kind){
 const o=kinds[kind],c=canvas(256,128),g=c.getContext('2d'),r=rng(kind==='fir'?177:915);
 g.lineCap='round';const y=t=>42+23*Math.sin(t*Math.PI)-21*t;
 for(let i=0;i<65;i++){
  const t=i/66,xx=t*251,yy=y(t),len=(18+39*r())*(.25+Math.sin(Math.PI*(t*.8+.13))*.73)*(kind==='fir'?.73:1);
  const dx=4+r()*15,dy=len*r()*.7+9;
  stroke(g,xx,yy,xx+dx,yy+dy,o.green,3.0);
  for(let n=0;n<8;n++){const f=n/8,ax=xx+dx*f,ay=yy+dy*f;stroke(g,ax,ay,ax+6+r()*5,ay+4+r()*7,n%4?o.green:o.light,1.35)}
  if(i%7<5&&i>4)stroke(g,xx,yy-1,xx+4+r()*7,yy+2,o.snow,1.7+r()*2.8);
 }
 return c
}
const treeImages=new Map();
export function treePortrait(kind,variant=0){
 const key=kind+variant;if(treeImages.has(key))return treeImages.get(key);
 const o=kinds[kind],c=canvas(232,384),g=c.getContext('2d'),r=rng(1093+variant*535+(kind==='fir'?713:0));
 g.lineCap='round';const base=363,top=13,stem=113;stroke(g,stem-1,base,stem+3,top,'#746956',5);stroke(g,stem+1,base,stem+3,top,'#9a8b72',1);
 // Far branches are painted first. Close sprays carry the brighter snow and visible terminal twigs.
 for(let tier=0;tier<34;tier++){
  const u=tier/34,yy=base-39-u*(base-top-44),span=(kind==='fir'?95:78)*(1-u)**.66;
  for(let q=0;q<8;q++){
   const a=q*Math.PI/4+tier*2.39,dir=Math.cos(a),depth=Math.sin(a),len=span*(.68+r()*.37),ex=stem+dir*len;
   const ey=yy+(depth*10+7)*(1-u)-(.07+u*.07)*len;
   const midX=(stem+ex)/2,midY=(yy+ey)/2+(kind==='fir'?2:7)*(1-u);
   stroke(g,stem,yy,midX,midY,'#495b4d',Math.max(1,4*(1-u)));stroke(g,midX,midY,ex,ey,o.green,Math.max(1.2,3.5*(1-u)));
   for(let f=.09;f<1;f+=.047){
    const tx=stem+(ex-stem)*f,ty=yy+(ey-yy)*f+Math.sin(f*Math.PI)*(kind==='fir'?3:7)*(1-u);
    const fringe=(4+8*r())*(1-u*.71)*(1-.36*f);
    stroke(g,tx,ty,tx+dir*(2+3*r()),ty+fringe,depth<-.1?o.green:o.light,Math.max(.8,(2.5-u)*(.6+r()*.5)));
    if(depth>-.2&&f>.14&&f<.92&&Math.sin(f*10+tier*.73+q)>.04)
     stroke(g,tx-1,ty-1,tx+dir*(2+fringe*.33),ty+.8,r()>.22?o.snow:'#b7c9c0',Math.max(1.1,3*(1-u*.67)));
   }
  }
 }
 treeImages.set(key,c);return c;
}
function textured(T,image){
 const map=new T.CanvasTexture(image);map.encoding=T.sRGBEncoding;map.anisotropy=2;
 const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.31});
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying float vBrookDepth;\n'+shader.vertexShader.replace('#include <project_vertex>',
   '#include <project_vertex>\n vBrookDepth=-mvPosition.z;');
  shader.fragmentShader='varying float vBrookDepth;\n'+shader.fragmentShader.replace('#include <envmap_fragment>',`#include <envmap_fragment>
   float skylight=clamp(dot(vIndirectFront,vec3(.21,.72,.07)),0.,1.);
   outgoingLight+=diffuseColor.rgb*vec3(.08,.12,.14)*skylight;
   outgoingLight=mix(outgoingLight,vec3(.19,.26,.29)*skylight,.36*smoothstep(16.,72.,vBrookDepth));`);
 };
 mat.customProgramCacheKey=()=> 'brook-conifer-depth';return mat;
}
function crown(T,kind,lod){
 const o=kinds[kind],r=rng(kind==='fir'?1597:777),pos=[[],[]],uv=[[],[]],idx=[[],[]],layers=lod?11:18;
 function quad(group,points,coords){const k=pos[group].length/3;for(let j=0;j<4;j++){pos[group].push(...points[j]);uv[group].push(...coords[j])}idx[group].push(k,k+1,k+2,k,k+2,k+3)}
 for(let n=0;n<layers;n++){
  const u=(n+.3)/layers,y=.52+u*5.16;
  const radius=o.spread*(1-u)**.68*(n===0?.83:1),count=(lod?5:8)-(u>.73?2:0);
  for(let j=0;j<count;j++){
   const a=n*2.39+j*2*Math.PI/count+(r()-.5)*.25,s=Math.sin(a),c=Math.cos(a),L=radius*(.76+.27*r()),drop=kind==='fir'?.075:.16;
   const at=(t,side,offset=0)=>{const w=(.05+.29*Math.sin(Math.PI*(.17+t*.77)))*(1-.4*t)*Math.min(1,L*1.43);
    return [s*L*t+c*side*w,y-.03-drop*Math.sin(Math.PI*t)*L+.105*L*t+offset,c*L*t-s*side*w]};
   for(let k=0;k<2;k++){const t=k*.5,b=t+.5;quad(0,[at(t,-1),at(b,-1),at(b,1),at(t,1)],[[t,0],[b,0],[b,1],[t,1]])}
   const off=Math.min(.29,L*.29);quad(1,[at(.03,0,off*.64),at(1,0,off*.64),at(1,0,-off*1.55),at(.03,0,-off*1.55)],[[0,1],[1,1],[1,0],[0,0]]);
  }
 }
 return pos.map((arr,i)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv[i],2));g.setIndex(idx[i]);g.computeVertexNormals();return g});
}
export function registerConifers(kit){
 const T=kit.T;
 // A small inner crown connects the branch whorls at both three-dimensional LODs.
 const core=[ [.14,.74],[.48,1.25],[.36,1.92],[.42,2.33],[.29,2.88],[.31,3.35],[.21,3.85],[.19,4.12],[.12,4.62],[.075,5.02],[.008,5.48] ];
 kit.geos['conifer-core']=new T.LatheGeometry(core.map(([r,y])=>new T.Vector2(r*.53,y)),7);
 for(const kind of Object.keys(kinds)){
  const mats=[textured(T,boughTexture(kind)),textured(T,skirtTexture(kind))];
  for(const lod of [false,true]){const id=kind+(lod?'-mid':'-crown'),keys=[];
   for(const [i,g] of crown(T,kind,lod).entries()){const k=id+'-'+i;kit.geos[k]=g;kit.modelMaterials[k]=mats[i];keys.push(k)}
   kit.compounds[id]=keys;
  }
  const plane=new T.PlaneGeometry(3.73,6.1);plane.translate(0,3.03,0);
  kit.geos[kind+'-portrait']=plane;kit.modelMaterials[kind+'-portrait']=textured(T,treePortrait(kind));
 }
}
