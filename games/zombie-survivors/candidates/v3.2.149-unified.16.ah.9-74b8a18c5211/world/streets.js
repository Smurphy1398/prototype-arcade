import {batchRoads} from './road-batches.js'
import {pondRim} from './shore.js'
// Map-local replacements. No renderer patches and no extra frame loop.
import {cutWalk} from './boulevard.js'
import {storm} from './atmosphere.js'
export async function surfaces(c,lib){
 const h=c.host,T=lib.T,cache={},maps=h.districtTextures,materials=new Map(),original=[]
 const timer={value:0},wet={value:0}
 let last=-1
 function tick(){
  const frame=h.renderer.info.render.frame
  if(last===frame)return
  if(h.precipitation!==activeRain)bindRain(h.precipitation)
  last=frame;timer.value=performance.now()*.001
  wet.value=h.weatherMode==='rain'?1:h.weatherMode==='snow'?.33:.04
 }
 c.own(()=>{for(const [o,m,fn] of original){o.material=m;o.onBeforeRender=fn}
   Object.values(cache).forEach(m=>m.dispose());materials.forEach(m=>m.dispose())})
 await Promise.all(['macadam','walk','shop','cement','drift','bank'].flatMap(k=>['','-s','-n'].map(async suffix=>{
  const url53='/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.ah.9-74b8a18c5211/world/finishes/'+k+suffix+'.jpg',t=await (window.__districtAssets53?.take(url53)??new T.TextureLoader().loadAsync(url53))
  if(c.cancelled){t.dispose();return}
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=suffix?1:4;cache[k+suffix]=t
 })))
 if(c.cancelled)return
 lib.roadGrit=cache.macadam
 const sheen=storm(c,lib,cache,timer,wet)
 const recipe={
  asphalt:['macadam',6.2,.69,.135],sidewalk:['walk',5.1,.51,.068],tile:['shop',3.06,.32,.125],
  grass:['bank',5,.38,.086],water:['drift',6,.57,.19],wood:['grain',1.8,.37,.12],metal:['felt',2.74,.14,.096],
  siding:['lap',2.85,.56,.08],roof:['felt',3,.46,.089],brick:['kiln',2.06,.55,.096],brickB:['kiln',2.06,.55,.099],conc:['cement',3,.38,.11]
 }
 const kinds=new Map(Object.keys(recipe).filter(k=>maps[k]).map(k=>[maps[k],k]))
 const counts={}
 // Streaming may have detached the far county cells by the time the
 // surface library arrives. Finish them too, without reattaching them.
 const pending=new Set(h.root.userData.countySurfaces)
 function dress(o){
  pending.delete(o)
  const old=o.material
  if(!o.isMesh||!o.visible||!o.parent.name.startsWith('staticVisChunk_')||o.isInstancedMesh||!old?.map||old.isShaderMaterial)return
  let kind=kinds.get(old.map)

    if(!kind)return
  if(kind==='water'&&Math.abs(o.position.x+32)<.01&&Math.abs(o.position.z-16)<.01){
   const origin=o.position.clone(),geo=o.geometry
   // The old circle lay under Main North. Keep the water on the flat, undeveloped
   // patch between the bridge, the east bank path and the delivery wall.
   o.position.set(-29.56,.037,17.583)
   const sink=o.geometry=new T.CircleGeometry(1,82),p=sink.attributes.position
   for(let i=1;i<p.count;i++){
    const a=2*Math.PI*(i-1)/82,L=pondRim(a)
    p.setXYZ(i,3.817*L*Math.cos(a),3.633*L*Math.sin(a),0)
   }
   sink.computeBoundingSphere();o.updateMatrix();o.updateMatrixWorld(true)
   c.own(()=>{o.position.copy(origin);o.geometry=geo;sink.dispose();o.updateMatrix()})
  }
  // Only ground and the host's static chunk meshes. Never the scene-wide texture table.
  const [key,size,strength,floor]=recipe[kind],water=kind==='water',street=kind==='asphalt',walk=kind==='sidewalk'
  const wettable=water||street||walk,one=!wettable&&globalThis.__sweF1OneSurface!==false
  if(old.transparent&&!water)return
  counts[kind]=(counts[kind]||0)+1
  const code=[kind,old.id].join('/')
  let m=materials.get(code)
  if(!m){
   const rough=key==='bank'||key==='kiln'||key==='lap'||key==='cement'
   const col=old.color.clone()
   if(water)col.setHex(0x7e9287)
   if(street)col.lerp(new T.Color(0xffffff),.58)
   if(walk)col.lerp(new T.Color(0xb7b5ad),.24)
   if(street&&old.color.getHex()===0x6a6e72)col.setHex(0xffffff)
   if(kind==='brickB')col.multiply(new T.Color(0xb1bcc1))
   const map=cache[key]||lib.maps[key],normal=cache[key+'-n']||lib.maps[key+'-n']
   m=new T.MeshPhongMaterial({map,normalMap:normal||null,normalScale:new T.Vector2(strength,strength),
    specularMap:cache[key+'-s']||null,color:col,vertexColors:old.vertexColors,
    side:old.side,transparent:old.transparent,opacity:old.opacity,depthWrite:old.depthWrite,
    polygonOffset:old.polygonOffset,polygonOffsetUnits:old.polygonOffsetUnits,polygonOffsetFactor:old.polygonOffsetFactor,
    specular:water?0x98adc2:walk?0x373d42:wettable?0x565e64:rough?0x090a0b:0x1b1712,shininess:water?75:wettable?42:21,
    emissive:old.emissive||0,emissiveIntensity:old.emissiveIntensity??1})
   m.name='District / '+kind
   m.customProgramCacheKey=()=> 'd12-metres-'+(one?'dry':kind)
   m.onBeforeCompile=sh=>{
    sh.uniforms.uSheen={value:sheen};sh.uniforms.uD12Clock=timer;sh.uniforms.uD12Rain=wet
    const head='varying vec3 vD12;uniform float uD12Clock,uD12Rain;\n'+(one?'uniform float uD12Size,uD12Floor;\n':'')
    if(one){sh.uniforms.uD12Size={value:size};sh.uniforms.uD12Floor={value:floor}}
    sh.vertexShader=head+sh.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
     vD12=(modelMatrix*vec4(position,1.)).xyz;
     vec3 an=abs(mat3(modelMatrix)*normal);
     vUv=(an.y>max(an.x,an.z)?vD12.xz:vec2(an.x>an.z?vD12.z:vD12.x,vD12.y)) / ${one?'uD12Size':size.toFixed(3)};
     ${water?'vUv+=vec2(.008,-.017)*uD12Clock;':''}`)
    sh.fragmentShader='uniform sampler2D uSheen;'+head+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      ${walk?cutWalk+`
      // Under the Nite Owl strip light, including a contact shadow at the bench.
      vec2 pool=(vD12.xz-vec2(9.47,13.12))*vec2(.48,.64);
      float edge07=max(0.,1.-dot(pool,pool));
      vec2 seat=(vD12.xz-vec2(9.4,13.55))*vec2(1.1,2.9);
      float bench07=smoothstep(.32,1.23,dot(seat,seat));
      totalEmissiveRadiance+=diffuseColor.rgb*vec3(.89,.57,.23)*edge07*edge07*bench07;
      diffuseColor.rgb*=.49+.51*bench07;`:''}
      totalEmissiveRadiance+=diffuseColor.rgb*${one?'uD12Floor':floor.toFixed(3)};
      ${street||walk?`
       float wet=uD12Rain*specularStrength;
       float edge=pow(max(.0,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
       diffuseColor.rgb*=1.-.26*wet;
       float sky= .3 + .7*smoothstep(.16,.75,specularStrength);
       totalEmissiveRadiance+=vec3(.109,.148,.207)*edge*wet*sky;
       vec3 toEye=cameraPosition-vD12;
       vec2 reflected=vD12.xz-toEye.xz*(2.94/max(.61,toEye.y));
       vec2 wobble=texture2D(normalMap,vUv).rg-.5;
       vec3 lamp=texture2D(uSheen,(reflected+wobble*6.)/192.+.5).rgb;
       totalEmissiveRadiance+=lamp*wet*(.108+.391*edge)*(1.-smoothstep(1.,32.,length(toEye)));
       specularStrength*=.13+.87*uD12Rain;`:''}
      ${water?`
       vec2 rip=texture2D(normalMap,vec2(vUv.y,vUv.x)*1.73+uD12Clock*vec2(.03,.016)).rg-.5;
       normal=normalize(normal+vec3(rip.x,rip.y,0.)*.48);
       float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.5);
       totalEmissiveRadiance+=mix(vec3(.012,.023,.028),vec3(.134,.192,.236),edge)*(.7+1.4*rip.x);
       vec3 facade=texture2D(uSheen,(vD12.xz+normalize(vD12.xz-cameraPosition.xz)*5.3+rip*3.8)/192.+.5).rgb;
       totalEmissiveRadiance+=facade*(.065+.241*edge);
       float glint=sin((vD12.z+rip.x*.48)*119.+rip.y*16.-uD12Clock*1.3);
       totalEmissiveRadiance+=vec3(.11,.13,.17)*smoothstep(.889,1.,glint)*smoothstep(.016,.142,rip.y)*(.16+edge);`:''}
     `)
   }
   if(o.geometry.attributes.countyIrradiance){
    const wetSurface=m.onBeforeCompile
    m.customProgramCacheKey=()=> 'd12-county-'+(one?'dry':kind)
    m.onBeforeCompile=sh=>{
     wetSurface(sh)
     sh.vertexShader='attribute vec3 countyIrradiance; varying vec3 countyFill;\n'+
      sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n countyFill=countyIrradiance;')
     sh.fragmentShader='varying vec3 countyFill;\n'+
      sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*countyFill;')
    }
   }
   if(!wettable){
    m.onBeforeCompile.r43Surface=m
    m.customProgramCacheKey.r43Surface=m
   }
   materials.set(code,m)
  }
  original.push([o,old,o.onBeforeRender]);o.material=m
  if(wettable){const prev=o.onBeforeRender;o.onBeforeRender=function(...args){tick();prev.apply(this,args)}}
 }
 h.root.traverse(dress)
 for(const part of pending)dress(part)
 batchRoads(c,lib,original,tick)
 // Dress the game's current rain particles in place, retaining mode, speed, roof
 // checks, fade, visibility and particle budget. Snow keeps the original fall.
 let activeRain,releaseRain
 function bindRain(rain){
  releaseRain?.();releaseRain=null;activeRain=rain
  if(rain?.userData.mode!=='rain')return
  const m=rain.material,fn=m.onBeforeCompile,oldKey=m.customProgramCacheKey
  m.customProgramCacheKey=()=>oldKey.call(m)+'-d12-streak'
  m.onBeforeCompile=function(s,r){
   fn.call(this,s,r)
   s.vertexShader=s.vertexShader.replace('#include <logdepthbuf_vertex>','gl_PointSize=clamp(gl_PointSize*2.8,1.5,32.);\n#include <logdepthbuf_vertex>')
   s.fragmentShader=s.fragmentShader.replace('#include <map_particle_fragment>',`#include <map_particle_fragment>
     vec2 uv=gl_PointCoord-.5;
     float fade=1.-smoothstep(.05,.5,abs(uv.y));
     float tail=1.-smoothstep(.014,.11,abs(uv.x+.16*uv.y));
     diffuseColor.a*=fade*tail*.89;`)
  };m.needsUpdate=true
  releaseRain=()=>{m.onBeforeCompile=fn;m.customProgramCacheKey=oldKey;m.needsUpdate=true}
 }
 bindRain(h.precipitation)
 c.own(()=>releaseRain?.())
 c.notes.push(['materials',counts,!!activeRain])
}
