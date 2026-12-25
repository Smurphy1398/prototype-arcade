import {nearBridgeApproach,finishBridgeCells} from './bridge-approaches.mjs';
import {iceTexture} from './brook-ice.mjs';
import {WORLD,roads,iceHeight,ground,terrainBed,creekX,riverWidth,crossings,structures,pathDistance,rng,clamp,inside} from './land.mjs';
import {bakedShadows,groundShade,winterHighlights} from './winter-materials.mjs';
const GA=(x,z)=>ground(x,z);
export function makeLandscape(T,scene,kit){
 const random=rng(80096),paint=new T.Color();let pos=[],indices=[],colors=[],uv=[];
 function vert(x,y,z,color,u=x/6,v=z/6){pos.push(x,y,z);paint.set(color).convertSRGBToLinear();colors.push(paint.r,paint.g,paint.b);uv.push(u,v);return pos.length/3-1}
 function flush(material){
  if(!indices.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();const mesh=new T.Mesh(g,material);scene.add(mesh);pos=[];indices=[];colors=[];uv=[];return mesh;
 }
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');ctx.fillStyle='#f6f7f2';ctx.fillRect(0,0,256,256);
 for(let i=0;i<5000;i++){let x=random()*256,y=random()*256,small=random();ctx.fillStyle=small>.64?'rgba(127,158,177,.20)':'rgba(255,255,255,.63)';ctx.fillRect(x,y,.45+random()*2.8,.36+random()*1.3)}
 for(let i=0;i<32;i++){const x=random()*256,y=random()*256;ctx.strokeStyle='rgba(161,183,192,.18)';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+5,y+1.2,x+15,y-1.5);ctx.stroke()}
 const texture=new T.CanvasTexture(canvas);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.encoding=T.sRGBEncoding;
 const shade=bakedShadows(T);const snowMat=groundShade(new T.MeshLambertMaterial({vertexColors:true,map:texture,side:T.DoubleSide}),shade);
 const medium=groundShade(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),shade);
 const bankCells=new Set();
 const step=1.65,min=-104,max=104,count=Math.ceil((max-min)/step)+1;
 for(let j=0;j<count;j++)for(let i=0;i<count;i++){
  const x=min+i*step,z=min+j*step,y=terrainBed(x,z);
  const edge=Math.abs(x-creekX(z))-riverWidth(z),low=edge<1.1,canopy=x<-53&&z<-20;
  // Cool lee slopes and warmer windward faces still read when the sun is high.
  const face=clamp(terrainBed(x-.8,z-.55)-y,-.6,.6);
  const drift=Math.sin(x*.31+z*.16+1.8*Math.sin(z*.12));
  const shade=Math.round(face*21+drift*4+3*Math.cos(z*.18)+random()*3);
  const rgb=low?[150,174,188]:canopy?[166,183,189]:[187,201,206];
  const col=(rgb[0]+shade)*65536+(rgb[1]+shade)*256+rgb[2]+shade;
  const k=vert(x,y,z,col);if(i&&j){
   if(nearBridgeApproach(x-step*.5,z-step*.5))bankCells.add(k);
   else indices.push(k-count-1,k-1,k-count,k-count,k-1,k);
  }
 }
 finishBridgeCells(bankCells,count,pos,indices,colors,uv);
 flush(snowMat);
 function ribbon(path,width,col,offset=0,yoff=.048,noise=0,across=3){
  const points=[];for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.ceil(Math.hypot(dx,dz)/.95)||1;for(let j=0;j<n;j++)points.push([a[0]+dx*j/n,a[1]+dz*j/n])}points.push(path.at(-1));
  const footbridge=crossings.find(b=>b.id==='foot'),footX=creekX(footbridge.z);
  for(let i=0;i<points.length;i++){
   const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;
   for(let j=0;j<=across;j++){
    const f=j/across,off=(f-.5)*width+offset+noise*Math.sin(i*.28+f*3),x=points[i][0]-dz/l*off,z=points[i][1]+dx/l*off;
    const tone=.94+.075*Math.sin(points[i][0]*.55+points[i][1]*.79+j*.8)+.029*Math.cos(i*.81+j*1.6);
    const tint=(Math.min(255,Math.round(((col>>16)&255)*tone))<<16)|(Math.min(255,Math.round(((col>>8)&255)*tone))<<8)|Math.min(255,Math.round((col&255)*tone));
    const k=vert(x,GA(x,z)+yoff,z,tint);
    const markedIce=Math.abs(z-47)<3.6&&Math.abs(x-creekX(z))<riverWidth(z)+.55;
    const timberDeck=Math.abs(z-footbridge.z)<footbridge.half&&Math.abs(x-footX)<footbridge.span*.5;
    if(i&&j&&!markedIce&&!timberDeck)indices.push(k-across-2,k-1,k-across-1,k-across-1,k-1,k);
   }
  }
 }
 for(const r of roads){
  const street=r.kind==='street',walk=r.kind==='walk';
  if(street||walk){
   ribbon(r.path,r.width+.35,street?0xbac6ca:0xc5cecf,0,.07,.10);
   ribbon(r.path,r.width,street?0x9daab0:0xbfc1ba,0,.086,.09);
  }else{
   ribbon(r.path,r.width*.88,0xb4c1c4,0,.054,.17,4);
   ribbon(r.path,r.width*.44,0x9baeb2,-.045,.066,.19,3);
  }
  if(street){for(const side of [-1,1]){ribbon(r.path,.60,0x9ba6a9,side*r.width*.25,.095,.04,1);ribbon(r.path,.15,0x7b898e,side*r.width*.28,.115,.04,1)}}
  if(r.id==='main'){
   // Paint follows the plowed surface around the west bend. Maintain the
   // gap through the bridge and the original dash cadence through town.
   for(let x=-80;x<53;x+=7)if(Math.abs(x-creekX(1))>8){
    ribbon(countyDash(r.path,x),.12,0xc4b898,0,.125,0,1);
   }
  }
 }
 for(const [x1,x2,z,width] of [[16,25,6.9,4.2],[39,48,6.4,3.65]]){
  ribbon([[x1,z],[x2,z]],width,0xaab5b8,0,.09,0,6);
  for(let x=x1+.6;x<x2-.1;x+=2.85)ribbon([[x,z-.75],[x,z+.75]],.08,0xcccec1,0,.118,0,1);
 }
 for(const [x1,x2,z,width] of [[17,57,-3.82,1.52],[19,51,5.20,1.30],[65,74,-19.6,1.05]]){
  ribbon([[x1,z],[x2,z]],width,0xb3bbba,0,.104,0,4);
  for(let x=x1+1.45;x<x2;x+=1.55)ribbon([[x,z-width/2],[x,z+width/2]],.026,0x788589,0,.122,0,1);
 }
 for(let z=-1.6;z<3.85;z+=.82)ribbon([[32.7,z],[35,z]],.34,0xc8c9bc,0,.129,.015,1);
 flush(medium);
 // The frozen channel remains visible beneath both raised bridges.
 const bands=[-1,-.81,-.48,0,.49,.83,1];let k=0;
 for(let z=-94;z<=94;z+=.78){let b=0;for(const f of bands){
  const x=creekX(z)+riverWidth(z)*f;
  const palette=[0xdce7e6,0xa8c6ca,0x81aebd,0x77a5b7,0x85afba,0xa9c9cd,0xe0e7e4];
  const id=vert(x,iceHeight(x,z),z,palette[b],x/8+.26*z/8,z/8-.14*x/8);if(k&&b)indices.push(id-8,id-1,id-7,id-7,id-1,id);b++;
 }k++}
 flush(winterHighlights(new T.MeshPhongMaterial({vertexColors:true,map:iceTexture(T),specular:0x56676c,shininess:37,side:T.DoubleSide})));
 for(let i=0;i<58;i++){
  const z=-70+random()*140,f=(random()>.5?1:-1)*(.63+random()*.33),x=creekX(z)+f*riverWidth(z);
  kit.add('soft',x,iceHeight(x,z)+.012,z,.18+random()*.42,.032,.35+random()*.97,'#cbd9d8',0,random()*.72-.36);
 }
 // Interrupted boot scuffs show the crossing without hiding the seams in the frozen channel.
 const centre=creekX(47);
 for(let n=0;n<22;n++){
  const x=centre-4.20+n*.405,z=47+.25*Math.sin(n*.38)+(n%2?.16:-.16);
  if(Math.abs(x-creekX(z))>=riverWidth(z)-.06)continue;
  kit.add('soft',x,iceHeight(x,z)+.014,z,.26,.018,.114,'#a6c2ca',0,.14*Math.sin(n));
 }
 // Low snowbanks along plowed roads and low rocks/reeds on the brook. Decorative clutter stays below foot height on paths.
 for(const r of roads.filter(r=>r.kind==='street'))for(let n=1;n<r.path.length;n++){
  const a=r.path[n-1],b=r.path[n],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(!len)continue;
  for(let j=0;j<len;j+=1.3+random()*2.6)for(const side of [-1,1]){
   const off=r.width/2+.50+random()*.42,x=a[0]+dx*j/len-side*dz/len*off,z=a[1]+dz*j/len+side*dx/len*off;
   if(inside(x,z,-1)||Math.abs(x-creekX(z))<riverWidth(z)+3||roads.some(other=>other!==r&&pathDistance(x,z,other.path)<other.width/2+.65))continue;
   kit.add('blob',x,GA(x,z)+.045,z,.85+random()*.85,.25+random()*.54,1.2+random()*1.55,random()>.6?'#dce5e3':'#d5dfe0',0,Math.atan2(dx,dz));
  }
 }
 for(let i=0;i<200;i++){
  const z=-68+random()*136,x=creekX(z)+(random()>.5?1:-1)*(riverWidth(z)+1.1+random()*3.3);
  if(roads.some(r=>pathDistance(x,z,r.path)<r.width/2+1.15)||crossings.some(b=>Math.abs(z-b.z)<b.half+2))continue;
  const y=GA(x,z);if(i%4===0){const w=.4+random()*.75;kit.add('blob',x,y+.05,z,w,.42,w*.8,'#78898a',0,random()*3);kit.add('blob',x,y+.18,z,w*.82,.28,w*.74,'#d7e0dc',0,.7)}
  else for(let j=0;j<3;j++){const bx=x+(random()-.5)*.26,bz=z+(random()-.5)*.27;kit.beam(bx,y,bz,bx+(random()-.5)*.16,y+.24+random()*.48,bz+.09,.028,'#9e947a')}
 }
 for(const b of crossings){if(b.id==='ford')continue;
  const x=creekX(b.z),z=b.z,len=b.span,w=b.half*2-.22,y=GA(x,z),metal=b.id==='county';
  kit.box(x,y-.50,z,len,.46,w,'#6b767a');if(!metal){for(let u=-len/2;u<len/2;u+=.43)kit.box(x+u,y-.04,z,.40,.05,w,'#aea99b')}else kit.box(x,y-.04,z,len,.05,w,'#a3b0b7');
  for(const a of [-1,1]){
   const supportX=x+a*(len*.5-.68),bed=terrainBed(supportX,z);
   if(metal){kit.box(supportX,Math.min(y-.55,bed-.3),z,.89,Math.max(.32,y-Math.min(y-.55,bed-.3)-.32),w+.52,'#879088')}
   else{for(const ss of [-1,1]){const zz=z+ss*(w*.5-.32),low=terrainBed(supportX,zz)-.12;kit.box(supportX,low,zz,.27,Math.max(.32,y-.05-low),.26,'#7b6957')}}
  }
  for(const side of [-1,1]){
   const zz=z+side*(w/2-.10);for(let u=-len/2;u<len/2+.01;u+=len/6)kit.box(x+u,y+.14,zz,.19,.95,.20,metal?'#566a73':'#766f60');
   kit.box(x,y+1.02,zz,len+.28,.16,.20,metal?'#76858a':'#7f7461');kit.box(x,y+1.18,zz,len+.29,.055,.23,'#e1e7df');kit.box(x,y+.61,zz,len,.10,.085,metal?'#6a7b83':'#817b68');
   if(metal){kit.box(x,y-.40,zz,len,.25,.14,'#546573');for(const ax of [-1,1])kit.box(x+ax*(len*.5-.16),y+.79,zz+.12*side,.19,.10,.04,'#ddc594')}
   else for(let j=0;j<4;j++)kit.beam(x-len*.49+j*len/4,y-.42,zz,x-len*.49+(j+.65)*len/4,y-.88,zz,.13,'#796754');
  }
  if(metal)kit.label('ICY BROOK',x+len*.25,y+.82,z+w/2+.09,2.76,.43,'#46675d','#eadfbf','COUNTY ROAD 6');
  else{
   kit.label('SAWYER CUT',x-len*.29,y+.80,z+w/2+.08,1.54,.30,'#786b54','#e6d6ac');
   for(const side of [-1,1]){
    const xx=x+side*(len*.5-.07),zz=z+(w/2-.10);
    kit.box(xx,y+.92,zz,.18,.22,.24,'#b67c42');
    kit.label(side<0?'RELAY':'CABIN',xx+side*.103,y+1.02,zz,.22,.12,'#785c44','#f2e4bb','',side*Math.PI/2);
   }
  }
 }
}

// Include each bend vertex inside the dash so the paint follows the plow line.
export function countyDash(path,start){
 const point=x=>{
  const i=path.findIndex(([u])=>u>=x),[a,b]=path[i-1],[c,d]=path[i];
  return [x,b+(d-b)*(x-a)/(c-a)];
 };
 return [point(start),...path.filter(([x])=>x>start&&x<start+2.9),point(start+2.9)];
}
export function skyDome(T,scene){
 const g=new T.SphereGeometry(225,42,24);const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
 uniforms:{top:{value:new T.Color('#718fa8').convertSRGBToLinear()},horizon:{value:new T.Color('#e1ded2').convertSRGBToLinear()},sun:{value:new T.Color('#f3d6b4').convertSRGBToLinear()}},
 vertexShader:'varying vec3 skyPos; void main(){skyPos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:`uniform vec3 top;uniform vec3 horizon;uniform vec3 sun;varying vec3 skyPos;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 n=normalize(skyPos);float h=max(0.,n.y);vec3 color=mix(horizon,top,smoothstep(-.035,.74,h));float facing=max(0.,dot(n,normalize(vec3(-.74,.19,-.62))));color=mix(color,sun,pow(facing,11.)*.64);
 vec2 p=n.xz/(h+.13);float clouds=noise(p*2.)*.52+noise(p*5.3)*.27+noise(p*13.)*.13;color=mix(color,vec3(.79,.80,.78),smoothstep(.45,.69,clouds)*.24);color+=vec3(.22,.17,.11)*smoothstep(.997,.9998,facing);gl_FragColor=vec4(color,1.);
 #include <encodings_fragment>
 }`});const sky=new T.Mesh(g,mat);sky.renderOrder=-50;scene.add(sky);
 // Join the distant spruce silhouettes directly to their own ridgelines.
 const ridge=(a,band)=>({
  r:116+band*28+4*Math.sin(a*6+band*.8)+1.8*Math.cos(a*3),
  y:7.8+band*6.1+3.8*Math.sin(a*5+band*.8)+2.3*Math.cos(a*8+band)+.46*Math.sin(a*24)
 });
 const terrain=new T.BufferGeometry(),pos=[],col=[],idx=[],cc=new T.Color();
 for(let band=0;band<2;band++){const start=pos.length/3;
  for(let i=0;i<=240;i++){const a=i*Math.PI/120,edge=ridge(a,band);
   for(const [height,color] of [[-5,band?'#b9c6cf':'#a3b5bd'],[edge.y,band?'#bbc7cd':'#91a8af']]){
    pos.push(Math.sin(a)*edge.r,height,Math.cos(a)*edge.r);cc.set(color).convertSRGBToLinear();col.push(cc.r,cc.g,cc.b);
   }
   if(i){const j=start+i*2;idx.push(j-2,j-1,j,j,j-1,j+1)}
  }
 }
 terrain.setAttribute('position',new T.Float32BufferAttribute(pos,3));terrain.setAttribute('color',new T.Float32BufferAttribute(col,3));terrain.setIndex(idx);
 scene.add(new T.Mesh(terrain,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})));
 const backdrop=new T.BufferGeometry(),v=[],palette=[],prng=rng(62377);
 // One indexed fan per spruce. Irregular shoulders break up the repeated triangles at the horizon.
 const firIndices=[],profile=[[-.65,0],[-1,.18],[-.60,.24],[-.82,.42],[-.44,.47],[-.55,.62],[-.20,.70],[0,1],[.29,.67],[.20,.63],[.59,.49],[.44,.45],[.82,.27],[.61,.23],[.93,.09],[.62,0]];
 for(let band=0;band<2;band++)for(let i=0;i<750;i++){
  const a=(i+prng()*.75)/750*Math.PI*2,edge=ridge(a,band),sx=Math.cos(a),sz=-Math.sin(a);
  const r=edge.r-.28,cx=Math.sin(a)*r,cz=Math.cos(a)*r,foot=edge.y-.28;
  const height=.88+prng()*1.6+.32*Math.sin(a*15),width=height*(.18+prng()*.085);
  const first=v.length/3;cc.set(band?'#a4b6c0':'#738f98').convertSRGBToLinear();cc.multiplyScalar(.95+prng()*.075);
  const vertex=(off,yy)=>{v.push(cx+sx*off,foot+yy,cz+sz*off);palette.push(cc.r,cc.g,cc.b)};
  vertex(0,height*.33);for(const [xx,yy] of profile)vertex(xx*width,yy*height);
  for(let j=0;j<profile.length;j++)firIndices.push(first,first+j+1,first+1+(j+1)%profile.length);
 }
 backdrop.setAttribute('position',new T.Float32BufferAttribute(v,3));backdrop.setAttribute('color',new T.Float32BufferAttribute(palette,3));backdrop.setIndex(firIndices);
 scene.add(new T.Mesh(backdrop,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})));
 return sky;
}
