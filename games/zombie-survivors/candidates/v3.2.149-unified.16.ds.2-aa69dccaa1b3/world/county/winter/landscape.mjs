import {chain} from './weather.mjs'
// A single 10 cm (central R1) mask did not reach the outer roads.
// Store three independent fields across the whole 409.6 m square.
function field(T,land,place,sites){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=2048
 const g=canvas.getContext('2d')
 g.fillStyle='black';g.fillRect(0,0,2048,2048)
 g.scale(5,5);g.translate(204.8,204.8)
 g.lineJoin=g.lineCap='round'
 g.globalCompositeOperation='lighten'
 const spot=(x,z,r,color)=>{
  const s=g.createRadialGradient(x,z,.03,x,z,r)
  s.addColorStop(0,color);s.addColorStop(1,'black');g.fillStyle=s
  g.fillRect(x-r,z-r,2*r,2*r)
 }
 for(const {kind,path,width:w} of land.roads){
  const street=kind==='street'
  g.beginPath()
  path.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z))
  for(const [f,b] of [[1.29,24],[1.18,59],[1.04,92],[.98,149],[.94,198],[.82,225],[.66,240]]){
   g.lineWidth=w*f;g.strokeStyle='rgb('+Math.round(b*(street?1:kind==='walk'?.62:.5))+',0,0)';g.stroke()
  }
  if(street)for(const sign of [-1,1]){
   // Follow averaged segment tangents at bends. The car ruts never
   // participate in bridge height, collisions or traction.
   g.beginPath()
   path.forEach(([x,z],i)=>{
    const [ax,az]=path[Math.max(i-1,0)],[bx,bz]=path[Math.min(i+1,path.length-1)]
    const t=sign*w*.253/(Math.hypot(bx-ax,bz-az)||1)
    g.lineTo(x-(bz-az)*t,z+(bx-ax)*t)
   })
   for(const [width,k] of [[.88,60],[.61,130],[.34,240]]){
    g.lineWidth=width;g.strokeStyle='rgb(0,'+k+',0)';g.stroke()
   }
  }
 }
 for(const tree of place.trees)spot(tree.x,tree.z,tree.w*.66+.92,'#0000f9')
 for(const a of place.architecture)for(const d of a.doors)if(d.side)spot(d.x,d.z,3,'#9c0000')
 // Reserve alpha for lamp spill. Keep RGB untouched as straight
 // pigment channels, even where the light overlaps a rut or path.
 g.globalCompositeOperation='destination-out'
 const pool=(x,z,r,power)=>{
  const ramp=g.createRadialGradient(x,z,.02,x,z,r)
  ramp.addColorStop(0,'rgba(0,0,0,'+power+')')
  ramp.addColorStop(.45,'rgba(0,0,0,'+power*.55+')')
  ramp.addColorStop(1,'rgba(0,0,0,0)')
  g.fillStyle=ramp;g.fillRect(x-r,z-r,r*2,r*2)
 }
 for(const s of sites){
  const {entry:e,nx,nz}=s
  pool(e.x+nx*.95,e.z+nz*.95,s.title?3.65:2.61,s.title?.69:.52)
  for(const win of s.windows)if(win.y-s.h.y<1.45&&win.exterior&&s.i%4!==1)
   pool(win.x,win.z,2.34,.31)
 }
 for(const p of place.props)if(!p.building&&p.type==='lamp')pool(p.x,p.z,5.22,.72)
 const t=new T.CanvasTexture(canvas);t.flipY=false;t.name='Plough, rut and duff';return t
}
const terrain=`
 float lampPool=0.;
 if(refined>.5){
  vec2 wp=lbP.xz;
  vec3 crust=texture2D(windpackNR,wp*.26).rgb;
  vec4 treatment=texture2D(wear,wp/409.6+.5+(crust.rg-.5)*.00091);
  vec3 field=treatment.rgb;
  lampPool=(1.-treatment.a)*(1.-treatment.a)*(.87+.33*crust.g);
  vec3 sediment=texture2D(till,wp*.29).rgb;
  float blot=texture2D(windpack,wp*vec2(.044,.079)+sediment.r*.08).g;
  float dry=clamp(2.8*(blot-.73)+.7*(crust.r-.51),0.,1.);
  float ditch=field.b*(.51+sediment.g*1.3);
  float plough=smoothstep(.39,.81,field.r+crust.g*.32-.16);
  vec3 rock=vec3(.293,.306,.296)*(.49+.82*sediment.r+.39*crust.g);
  vec3 tint=mix(vec3(.79,.85,.89),vec3(1.12,1.085,1.023),dry);
  vec3 ground=diffuseColor.rgb*tint;
  float pine=clamp(ditch+max(.0,sediment.r-.6)*.54,0.,1.);
  ground=mix(ground,sediment*vec3(.87,.768,.59),.58*pine*pine);
  float drift=smoothstep(.0,.48,field.r)*(1.-smoothstep(.45,.70,field.r));
  ground+=vec3(.144,.141,.13)*drift*(.45+dry);
  vec3 powder=texture2D(windpack,wp*.31).rgb;
  float slush=clamp((powder.g-.735)*2.7+(crust.r-.48)*.88,.0,.66);
  vec3 surface=mix(rock,powder,slush*.77);
  surface*=1.-field.g*(.28+.40*crust.g);
  surface+=vec3(.071,.076,.076)*(1.-smoothstep(.2,.66,abs(field.g-.45)*2.));
  // Recover painted dashes and crossing bars embedded in the plough mesh.
  #ifdef USE_COLOR
   float paint=smoothstep(.040,.117,vColor.r-vColor.b);
   surface=mix(surface,vec3(.81,.644,.348),paint*(1.-slush));
  #endif
  surface*=mix(vec3(.46,.49,.53),vec3(1.),sunWeight);
  diffuseColor.rgb=mix(ground,surface,plough)+lampPool*vec3(.275,.124,.035);
 }
`
const brook=`
 if(refined>.5){
  vec2 q=lbP.xz;
  vec3 frost=texture2D(blackiceNR,q*.202).rgb;
  vec3 powder=texture2D(windpack,q*.257).rgb;
  vec3 water=texture2D(blackice,q*vec2(.128,.065)+.006*frost.xy+vec2(0.,lwTime*.0019)).rgb;
  float edge=1.-smoothstep(.02,.29,vColor.b-vColor.r);
  vec3 eye=normalize(cameraPosition-lbP);
  float fleck=clamp(.5+dot(frost.rg-.5,eye.xz),0.,1.);
  float mirror=pow(1.-clamp(eye.y-.11*fleck,0.,1.),3.);
  // Subsurface drift is faint and slow. The frost and fault lines remain fixed.
  vec3 cool=water*vec3(.39,.44,.40)+vec3(.036,.073,.073);
  float lead=smoothstep(.37,.67,frost.b+.75*(water.g-.42))*(1.-edge);
  vec3 color=mix(diffuseColor.rgb*vec3(.87,.85,.79),cool,.52*lead);
  color+=vec3(.265,.245,.207)*mirror*(.12+fleck*.89)*(1.-edge);
  color+=vec3(.13,.118,.107)*smoothstep(.62,.88,frost.g);
  diffuseColor.rgb=mix(color,powder*.91,smoothstep(.51,1.1,edge+frost.r*.22));
 }
`
export function landscape(c,land,place,wind,sites){
 const t=field(THREE,land,place,sites)
 c.own(()=>t.dispose())
 for(const o of c.host.county.root.children){
  if(o.isInstancedMesh||!o.material)continue
  const m=o.material
  if(m.userData.shadowAtlas)chain(c,m,'road',s=>{
   s.uniforms.wear.value=t
   s.uniforms.lwDusk={get value(){return Math.max(0,(.55-(c.host.county.weather.sample?.ambient??.55))/.3)}}
   s.fragmentShader='uniform float lwDusk;\n'+s.fragmentShader
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(.51,.244,.073)*lampPool*(.073+.855*lwDusk);')
    .replace('texture2D(wear,xz/204.8+.5).r','texture2D(wear,xz/409.6+.5).r*.72')
    .replace('#include <alphatest_fragment>',terrain+'\n#include <alphatest_fragment>')
  })
  if(m.isMeshPhongMaterial)chain(c,m,'water',s=>{
   s.uniforms.lwTime=wind.seconds
   s.fragmentShader='uniform float lwTime;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',brook+'\n#include <alphatest_fragment>')
  })
 }
}

