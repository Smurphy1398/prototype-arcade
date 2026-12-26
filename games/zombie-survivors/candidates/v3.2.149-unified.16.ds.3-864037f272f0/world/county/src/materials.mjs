
// Surface pass for the county renderer (Three r128). No geometry edits or instance reshuffling.
const tiles=['windpack','till','blackice','gneiss','cedar','oak','fir'];
export async function library(T){
 const names=[...tiles,...tiles.map(n=>n+'-nr'),'rime','hemlock'];
 const textures={};
 await Promise.all(names.map(async n=>{
  const t=await new T.TextureLoader().loadAsync(new URL('../assets/'+n+'.png',new URL('/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.ah.9-74b8a18c5211/world/county/src/materials.mjs',import.meta.url)).href);
  t.name=n;
  if(n!=='rime')t.wrapS=t.wrapT=T.RepeatWrapping;
  t.anisotropy=4;
  textures[n.replace('-nr','NR')]=t;
 }));
 return textures;
}
// A distance field around the ploughed tracks, following the pinned road paths.
function wearField(T,land,plans){
 const c=document.createElement('canvas');c.width=c.height=2048;
 const g=c.getContext('2d');g.scale(10,10);g.translate(102.4,102.4);
 g.lineJoin=g.lineCap='round';
 for(const r of land.roads){
  g.beginPath();r.path.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));
  for(const [fraction,v] of [[1.14,45],[.99,87],[.84,124],[.65,151],[.44,164]]){
   g.lineWidth=r.width*fraction;g.strokeStyle='rgb('+v+',0,0)';g.stroke();
  }
 }
 for(const p of plans)for(const d of p.doors.filter(d=>d.side)){
  const grad=g.createRadialGradient(d.x,d.z,.4,d.x,d.z,4);
  grad.addColorStop(0,'#ff0000');grad.addColorStop(1,'#00000000');
  g.fillStyle=grad;g.fillRect(d.x-4,d.z-4,8,8)
 }
 const t=new T.CanvasTexture(c);t.flipY=false;return t;
}
// Fixed relief in the snow at two doors. Never hooked to player motion or weather.
function treadPattern(T){
 const c=document.createElement('canvas');c.width=384;c.height=1536;
 const ctx=c.getContext('2d');ctx.fillStyle='black';ctx.fillRect(0,0,384,1536);
 for(let i=0;i<13;i++){
  const s=i%2?1:-1;
  ctx.save();ctx.translate(181+29*s+42*Math.sin(i*.42),77+i*115);
  ctx.rotate(.098*s-.162*Math.cos(i*.42));ctx.scale(s,1);
  ctx.fillStyle='#555';ctx.beginPath();ctx.ellipse(0,-11,14,21,.07,0,Math.PI*2);ctx.fill();
  ctx.fillRect(-11,14,22,14);ctx.strokeStyle='#ddd';ctx.lineWidth=3;
  for(const d of [-24,-17,-10,-3,4,18,24]){
   const b=d===-24?8:d<6?13:10;
   ctx.beginPath();ctx.moveTo(-b,d-2);ctx.lineTo(-2,d+1);ctx.lineTo(b,d-2);ctx.stroke();
  }
  ctx.restore()
 }
 const t=new T.CanvasTexture(c);t.flipY=false;t.anisotropy=4;return t;
}

const common=`
varying vec3 lbP;
uniform float refined;
vec3 pigment(sampler2D m,vec2 uv){vec3 c=texture2D(m,uv).rgb;return c*c;}
float relief(vec3 nr){return clamp(1.+dot(nr.xy-.5,vec2(-.94,.82)),.55,1.43);}
float local(vec3 p,vec3 q,float k){vec3 d=(p-q)*k;return 1./(1.+dot(d,d));}
`;
const terrain=`
 vec2 xz=lbP.xz;
 vec2 uvA=xz*.249, uvB=mat2(.8,-.6,.6,.8)*xz*.083;
 vec3 bank=pigment(windpack,uvA), nr=texture2D(windpackNR,uvA).rgb;
 vec3 macro=pigment(windpack,uvB);
 float track=texture2D(wear,xz/204.8+.5).r;
 float creek=1.-smoothstep(-.50,.53,lbP.y);
 float grit=max(track,creek*.92); float shrub=texture2D(till,xz*.15).g; grit*=.73+shrub*.64;
 float broken=smoothstep(.54,.88,grit+(nr.g-.5)*.67+(1.28-bank.r-macro.r)*.52)*smoothstep(.03,.35,grit);
 vec3 base=mix(macro,bank,.62)*relief(nr)*vec3(.87,.93,.98);
 base*=.94;
 vec3 dirt=pigment(till,xz*.5)*relief(texture2D(tillNR,xz*.5).rgb);
 base=mix(base,mix(dirt,base,.31),grit*.75);
 base=mix(base,dirt,broken);
 // The depressions pick up wet earth on the most travelled approaches.
 vec2 lead=xz-vec2(-35.8,38.62);
 if(xz.y<0.)lead=xz-vec2(-53.,-40.33);
 vec2 bootUV=lead/vec2(1.8,7.2)+vec2(.5,0.)+(nr.xy-.5)*vec2(.023,.006);
 float treadShade=texture2D(tread,bootUV).r;
 float raised=texture2D(tread,bootUV+vec2(.009,.003)).r;
 float depth=smoothstep(.12,.56,treadShade)*smoothstep(.22,.54,bank.g);
 base*=1.+.22*raised-.48*depth;
 base=mix(base,dirt,.42*depth);

 float occlude=1.-.54*exp(-dot((xz-vec2(-57.20,-41.0))*vec2(.77,1.76),(xz-vec2(-57.20,-41.0))*vec2(.77,1.76)));base*=occlude; float spark=pow(max(0.,nr.r*nr.g)*1.47,6.)*.28;
 diffuseColor.rgb=(base+spark)*mix(vec3(.33,.40,.45),vec3(1.),sunWeight);
`;
const ice=`
 vec2 uv=lbP.xz*.2;
 vec3 nr=texture2D(blackiceNR,uv).rgb;
 vec3 lake=pigment(blackice,uv);
 vec3 powder=pigment(windpack,uv*.57);
 float white=smoothstep(.70,.86,powder.r+.11*nr.b);
 vec3 eye=normalize(cameraPosition-lbP);
 float glint=pow(1.-clamp(eye.y+dot(nr.xy-.5,eye.xz)*.44,0.,1.),3.);
 lake=lake*relief(nr)*1.35+vec3(.30,.32,.31)*glint*(1.-nr.b);
 diffuseColor.rgb=mix(lake,powder,white*.81);
`;
const box=`
 vec3 n=abs(normalize(lbN));
 vec2 st=n.y>.62?lbP.xz:(n.x>.62?lbP.zy:lbP.xy);
 vec3 c=lbC;
 bool deck=distance(c,vec3(.337,.231,.138))<.009;
 bool bark=distance(c,vec3(.216,.082,.048))<.01||distance(c,vec3(.216,.125,.061))<.012;
 bool plaster=distance(c,vec3(.552,.491,.402))<.012;
 bool joinery=distance(c,vec3(.386,.262,.165))<.012||distance(c,vec3(.191,.107,.065))<.012;
 bool roofSnow=distance(c,vec3(.716,.784,.768))<.016;
 vec3 lodge=lbP-vec3(-39.,5.158431,29.);
 vec3 cabin=lbP-vec3(-53.,12.51672,-45.);
 bool sawyer=abs(cabin.x)<4.40&&abs(cabin.z)<3.5;
 vec3 site=sawyer?cabin:lodge;
 float level=sawyer?site.y:(site.y>3.59?site.y-3.6:site.y);
 bool inside=sawyer?(abs(site.x)<4.032&&abs(site.z)<3.13):(abs(site.x)<12.58&&abs(site.z)<8.08);
 bool roof=distance(c,vec3(.034,.07,.08))<.006||distance(c,vec3(.06,.076,.089))<.008;
 if(deck||bark||plaster||joinery||roofSnow||roof){
   vec3 surface;
   if(roofSnow){
     surface=pigment(windpack,st*.235)*vec3(.87,.96,1.)*relief(texture2D(windpackNR,st*.235).rgb);
   }else if(deck&&n.y>.7&&lbN.y>0.&&inside){
     vec2 oakUV=st/vec2(4.8,2.34);
     oakUV.x+=floor(oakUV.y)*.38197;
     vec3 nr=texture2D(oakNR,oakUV).rgb;
     surface=pigment(oak,oakUV)*relief(nr)*vec3(.74,.82,.81);
     float rubbed=smoothstep(.8,.1,abs(site.x-(sawyer?0.:3.2))*.25);
     surface+=.028*(1.-nr.b)*rubbed;
   }else if(plaster&&level>1.04){
     surface=mix(vec3(.429,.354,.242),vec3(.27,.325,.264),sawyer?.82:.25);
     surface*=.72+.46*texture2D(gneiss,st*.64).r;
   }else if((bark&&!inside)||deck&&lbN.y>.6){
     vec2 uv=vec2(st.x/4.8,(st.y-(sawyer?12.5167:5.15843))/2.4);
     uv.x+=floor(uv.y*8.)*.38197;
     vec3 nr=texture2D(cedarNR,uv).rgb;
     surface=mix(pigment(cedar,uv),vec3(.235,.142,.10),.28)*mix(1.,relief(nr),.6)*(sawyer?vec3(.71,.76,.68):vec3(.72,.52,.40));
     vec2 worn=st*vec2(.35,.11); float damp=1.-smoothstep(.0,.78,level+nr.r*.23);
     surface*=1.-damp*.62; surface*=.77+.31*texture2D(gneiss,st*vec2(.33,.08)).r;
     if(!deck){float aging=smoothstep(.47,.73,texture2D(gneiss,worn).g+nr.g*.14);surface=mix(surface,vec3(.16,.155,.134),aging*.47);float wash=local(lodge,vec3(2.,2.25,8.6),1.5)+local(lodge,vec3(4.6,2.25,8.6),1.5)+local(cabin,vec3(0.,2.17,3.57),1.06);surface*=vec3(.73,.79,.82)+vec3(3.1,1.23,.29)*wash;} if(deck)surface=mix(surface,pigment(windpack,st*.6),smoothstep(.71,.91,texture2D(windpack,st*.5).r)*.41);
   }else{
     vec2 uv=st/vec2(4.8,1.08);
     if(plaster||joinery&&lbSize.y>max(lbSize.x,lbSize.z))uv=st.yx/vec2(4.8,1.08);
     vec3 nr=texture2D(firNR,uv).rgb;
     surface=pigment(fir,uv)*relief(nr)*(roof?.56:1.16);
     if(plaster)surface*=vec3(.36,.77,.83);
   }
   diffuseColor.rgb=surface;
 }else if(inside&&c.r>c.g*1.17&&c.g>c.b*1.18){
   diffuseColor.rgb*=.43+texture2D(fir,st/vec2(3.3,.9)).r*1.28;
 }
 if(inside&&!roofSnow){
   float foot=smoothstep(.0,.47,level);
   if(n.y<.5)diffuseColor.rgb*=.54+.46*foot;
   float spill=local(lodge,vec3(-4.4,.6,-2.77),.78);
   float lamp=local(cabin,vec3(-2.37,2.12,1.78),1.24);
   vec3 fire=vec3(3.4,1.24,.30)*spill+vec3(2.1,.87,.26)*lamp;
   fire+=vec3(1.65,.80,.21)*(local(lodge,vec3(-1.75,3.02,-3.5),1.42)+local(lodge,vec3(2.1,3.02,-3.5),1.42)); float darkening=1.-.29*smoothstep(2.55,3.45,level);
   diffuseColor.rgb*=darkening*(vec3(.60,.55,.50)+fire);
 }
`.replace('smoothstep(.8,.1,','1.-smoothstep(.1,.8,');
export function coatCounty(T,county,tex,land,plans){
 const enabled={value:1}, wear=wearField(T,land,plans),tread=treadPattern(T),seen=new Set();
 const undo=[];
 function patch(m,kind,keys,code){
  if(seen.has(m))return;seen.add(m);
  const prior=m.customProgramCacheKey;
  undo.push(()=>{m.onBeforeCompile=old;m.customProgramCacheKey=prior;m.needsUpdate=true});
  const old=m.onBeforeCompile,key=m.customProgramCacheKey(),inst=kind==='boards';
  m.onBeforeCompile=function(s,r){
   old.call(this,s,r);
   s.uniforms.refined=enabled;
   let uniforms='';
   for(const k of keys.split(' ')){
    uniforms+='uniform sampler2D '+k+';\n';
    s.uniforms[k]={value:k==='wear'?wear:k==='tread'?tread:tex[k]};
   }
   const vary='varying vec3 lbP;'+(inst?'varying vec3 lbC,lbSize,lbN;':'');
   s.vertexShader=vary+'\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    ${inst?`lbP=(instanceMatrix*vec4(transformed,1.)).xyz;
      lbN=normalize(mat3(instanceMatrix)*normal);lbC=instanceColor;
      lbSize=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));`:'lbP=transformed;'}
   `);
   s.fragmentShader=uniforms+common+(inst?'varying vec3 lbC,lbSize,lbN;':'')+s.fragmentShader.replace('#include <alphatest_fragment>',`
    if(refined>.5){vec3 hostTint=diffuseColor.rgb;${code} diffuseColor.rgb=mix(hostTint,sqrt(max(diffuseColor.rgb,vec3(0.))),.78);}
    #include <alphatest_fragment>`);
  };
  m.customProgramCacheKey=()=>key+'-lab08-'+kind;
  m.needsUpdate=true;
 }
 for(const b of county.kit.batches)if(b.mesh.geometry===county.kit.geos.box&&b.mesh.material.isMeshLambertMaterial)
  patch(b.mesh.material,'boards','oak oakNR fir firNR cedar cedarNR windpack windpackNR gneiss',box);
 for(const o of county.root.children){
  if(o.isInstancedMesh||!o.material)continue;
  if(o.material.userData.shadowAtlas)patch(o.material,'snow','windpack windpackNR till tillNR wear tread',terrain);
  if(o.material.isMeshPhongMaterial)patch(o.material,'ice','blackice blackiceNR windpack',ice);
 }
 return {enabled,count:seen.size,dispose(){undo.forEach(fn=>fn());wear.dispose();tread.dispose()}};
}





