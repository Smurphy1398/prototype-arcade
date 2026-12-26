import {panelBatches} from './panels.js'
// Meridian County. Surface response only for the Prison static-visibility chunks.
// The source mesh, parent, draw range, raycast, position and index data stay intact.
// Roles are resolved by the R1 pigment, including the colours in merged batches.
const roles=new Map()
function codes(role,s){for(const word of s.split(' '))roles.set(parseInt(word,16),role)}
codes(1,'d4d2c8 b0aca0 b7b5ac d2d0c4 d6d8d0 787568 64777a 555b57 68635b 6e736b 6b7169 9b9786')
codes(2,'3c4446 2a3032 414c49 5a7080 3d6962 263c43 4e6464 4a5050 424f4a')
codes(3,'a89d8e b5ab96')
codes(4,'aaa89b 52534e 65736d 777b72 5e5c58 3e3c3a b4b0a6 a8a49c 9a968e b0aca4')
codes(5,'969c91 969788 a2a091 7a8176 3c4140 9a9c98 6a6c6a 6e6c68 8a8680 3a3834')
codes(6,'b4bcc0 8a7564 5c6568 8e989c 8a9294 5c656c 727e76 d5dcd8 8e969c 59615c c6a03a a86848 c4a060 4a5651 49584e 68746b 7c867e 62695e 69746a c4c0b8 c8c4bc b8b4ac 2a3340 809498 89988a 46524c 81816b 6e7670 7b6250 686e65 334455 5c665e 6a7168')
codes(7,'656c66')
codes(8,'5e6e3c b8c39d')
codes(9,'6e8a74 5c5348 6a4030 273d32 8a5040')
codes(10,'9a4a2e c46a48')
codes(11,'5a4030 4a3428 2a1c18 7a5a30 5a3a28 4a3828 6a5040 9a6a40 8a5a32 aa7a48 6a4e38 7a4e28 6a5038 4a3a2c 8d6840 858a79 5a3c20 6b4a28 4f5c52')
codes(12,'b7b3ab a39e96 8b9389 858e87 787b71 99988b 8e9496 62686c')
function finish(id){return roles.get(id)||0}

const vertexHead=`
varying vec3 vMPos;
varying vec3 vMFace;
varying float vMRole;
#ifdef MERIDIAN_BATCH
attribute float meridian;
#else
uniform float uMRole;
#endif
`
const vertex=`
 vMPos=(modelMatrix*vec4(position,1.)).xyz;
 vMFace=normalize(mat3(modelMatrix)*normal);
 #ifdef MERIDIAN_BATCH
 vMRole=meridian;
 #else
 vMRole=uMRole;
 #endif
`
const fragHead=`
varying vec3 vMPos;
varying vec3 vMFace;
varying float vMRole;
uniform sampler2D uMFinish;
uniform sampler2D uMBounce;
float mBox(vec2 p,vec4 b){vec2 q=step(b.xy,p)*step(p,b.zw);return q.x*q.y;}
float mLine(float t,float d,float w){return 1.-smoothstep(w,w+.009,abs(t-d));}
`
const pigment=`
 vec3 mp=vMPos;
 vec3 mf=abs(normalize(vMFace));
 vec2 mz=mp.xz;
 float mr=vMRole;
 bool under=mp.y< -1.55;
 bool upper=mp.y>3.55;
 float datum=under?-7.2:upper?(mp.y>8.39?8.4:3.6):.055;
 float fy=mp.y-datum;
 vec2 st=mf.y>.6?mz:vec2(mf.x>.6?mp.z:mp.x,mp.y);
 vec4 grain=texture2D(uMFinish,st/3.2);
 vec4 broad=texture2D(uMFinish,st/13.2+vec2(.57,.81));
 vec2 level=under?vec2(0.):mp.y>7.7?vec2(1.):upper?vec2(0.,1.):vec2(1.,0.);
 vec4 bounce=texture2D(uMBounce,(clamp(mz/204.8+.5,.006,.994)+level)*.5);
 float wet=clamp((.48-grain.a)*2.9,0.,1.);
 float scar=smoothstep(.77,.94,grain.a+(.55-broad.a)*.34);
 float muck=smoothstep(.22,.56,broad.a)*.19+.83;
 vec3 enamel=vec3(.29,.48,.46);
 vec3 lime=vec3(.84,.826,.734);
 vec3 rule=vec3(.86,.646,.32);
 bool C=mBox(mz,vec4(-66.3,-64.3,-25.8,-29.7))>.5;
 bool D=mBox(mz,vec4(25.8,-64.3,66.3,-29.7))>.5;
 bool clinic=mBox(mz,vec4(-66.3,17.7,-43.7,42.3))>.5;
 bool kitchens=mBox(mz,vec4(-36.2,-20.3,-21.7,4.3))>.5;
 bool dining=mBox(mz,vec4(-66.3,-29.7,-36.2,4.3))>.5;
 bool admin=mBox(mz,vec4(-12.3,17.7,26.2,42.3))>.5;
 bool industrial=mp.x>26.2&&mp.z<5.&&mp.z> -30.;
 bool wash=under&&mBox(mz,vec4(-50.3,-16.3,-33.7,.3))>.5;
 if(under){
   enamel=mp.x< -34.?vec3(.27,.383,.452):vec3(.22,.401,.368);
   lime=mp.x< -34.?vec3(.71,.732,.70):vec3(.715,.664,.55);
   rule=mp.x< -34.?vec3(.687,.292,.22):vec3(.93,.536,.156);
   if(wash){lime=vec3(.64,.781,.76);enamel=vec3(.28,.46,.49);}
 }else if(C){enamel=vec3(.223,.387,.403);lime=vec3(.795,.82,.769);}
 else if(D){enamel=vec3(.44,.287,.247);lime=vec3(.737,.693,.601);rule=vec3(.891,.508,.258);}
 else if(clinic){enamel=vec3(.326,.59,.564);lime=vec3(.851,.906,.859);rule=vec3(.796,.28,.205);}
 else if(admin){enamel=vec3(.294,.399,.43);lime=vec3(.906,.856,.72);}
 else if(dining){enamel=vec3(.458,.543,.386);lime=vec3(.86,.793,.63);}
 else if(kitchens){enamel=vec3(.383,.527,.52);lime=vec3(.817,.857,.813);}
 else if(industrial||mp.x>69.){enamel=vec3(.2,.34,.421);rule=vec3(.969,.531,.175);}
 else if(mp.x< -70.){enamel=vec3(.373,.353,.318);rule=vec3(.68,.282,.215);}
 vec3 baseInk=diffuse;
 #ifdef USE_COLOR
 baseInk*=vColor.rgb;
 #endif
 vec3 pigment=diffuseColor.rgb;
 if(mr>.5&&mr<3.5){
   bool outside=false;
   if(mr>2.5&&!under){
      // Preserve the county red brick on the exposed sides of the envelope.
      vec2 outp=mz+vMFace.xz*.23;
      float inside=mBox(outp,vec4(-66.,-64.,-26.,-30.))+mBox(outp,vec4(26.,-64.,66.,-30.))
       +mBox(outp,vec4(-26.,-46.,26.,-36.))+mBox(outp,vec4(-3.,-36.,3.,-12.))
       +mBox(outp,vec4(-66.,-20.,-22.,4.))+mBox(outp,vec4(-54.,-30.,-48.,-20.))
       +mBox(outp,vec4(26.,-20.,48.,4.))+mBox(outp,vec4(34.,-30.,40.,-20.))
       +mBox(outp,vec4(-66.,18.,-44.,42.))+mBox(outp,vec4(0.,18.,26.,42.))+mBox(outp,vec4(60.,18.,78.,42.));
      outside=inside<.5;
   }
   float edge=fy+(grain.a-.5)*.032;
   float low=1.-step(1.14,edge);
   if(mr>1.5&&mr<2.5)low=1.;
   float masonry=grain.r;
   if((!under&&(kitchens||clinic))||wash)masonry=grain.g;
   float ripple=(1.-smoothstep(.08,.75,fy));
   vec3 paint=mix(lime,enamel,low);
   if(!C&&!D||under)paint=mix(paint,rule,mLine(edge,1.164,.022));
   paint=mix(paint,vec3(.162,.19,.179),1.-step(.107,edge));
   paint=mix(paint,vec3(.52,.49,.427),scar*(.32+.45*low));
   if(outside){
     // Stagger the fired brick bond across adjacent boxes. Reduce mortar
     // contrast at distance to avoid high frequency shimmer along the yard.
     vec2 course=st*vec2(2.85,6.6);
     course.x+=.5*mod(floor(course.y),2.);
     vec2 joint=abs(fract(course)-.5);
     float grit=texture2D(uMFinish,(floor(course)+.5)/173.).a;
     float hair=max(smoothstep(.46,.486,joint.x),smoothstep(.432,.472,joint.y));
     float fade=1.-smoothstep(9.,31.,length(cameraPosition-mp));
     vec3 fired=mix(vec3(.374,.196,.145),vec3(.727,.426,.281),grit);
     paint=mix(fired,vec3(.609,.555,.428),hair*fade*.976);
     paint=mix(paint,vec3(.61,.623,.575),max(mLine(mp.y,3.56,.107),1.-step(.52,mp.y)));
     masonry=grain.b;
   }
   pigment=paint*(.24+masonry*.935)*muck*(1.-.14*wet-.24*ripple);
   if(mf.y>.6)pigment*=.81;
 }else if(mr>3.5&&mr<4.5){
   bool tile=(!under&&(kitchens||clinic||admin||dining))||wash;
   vec3 slab=under?vec3(.49,.492,.44):mix(vec3(.61,.597,.534),lime,.18);
   if((C||D)&&!under){
     slab=C?vec3(.652,.629,.555):vec3(.467,.435,.395);
     float side=abs(mp.z+50.);
     float trim=mLine(side,8.86,.035)+mLine(side,8.69,.02);
     slab=mix(slab,enamel,step(8.8,side)*.29);
     slab=mix(slab,rule,trim*(1.-wet*.65));
   }
   if(tile)slab=mix(lime,enamel,.34);
   if(wash)slab=vec3(.424,.579,.588);
   vec2 joint=abs(fract(mz/3.2+.5)-.5);
   float seam=1.-smoothstep(0.,.004,min(joint.x,joint.y));
   pigment=slab*(tile?grain.g*1.16:grain.b*1.22-seam*.19)*(1.-wet*.13)*muck;
 }else if(mr>4.5&&mr<5.5){
   vec2 seam=abs(fract(st/vec2(2.7,3.9)+.5)-.5);
   float joint=1.-smoothstep(.0009,.004,min(seam.x,seam.y));
   pigment=mix(baseInk,pigment,.28)*(grain.b*1.19-.19*joint)*muck;
   if(mp.y>4.18&&vMFace.y>.8)pigment*=vec3(.733,.789,.807);
 }else if(mr>5.5&&mr<6.5){
   float rust=smoothstep(.66,.84,grain.a+(.52-broad.a)*.5);
   pigment=mix(baseInk*.804+vec3(.022,.041,.054),vec3(.413,.238,.133),rust*.74);
   pigment*=.74+.31*grain.b+.14*scar;
 }else if(mr>6.5&&mr<7.5){
   pigment=mix(vec3(.178,.322,.33),vec3(.52,.277,.194),step(abs(mp.x-40.5),3.55)*step(7.95,abs(mp.z-26.)));
   pigment=mix(pigment,vec3(.384,.39,.36),wet*.64)*grain.b*1.2*muck;
 }else if(mr>7.5&&mr<8.5){
   pigment=mix(vec3(.212,.311,.198),vec3(.393,.401,.221),smoothstep(.21,.74,broad.a));
   pigment*=grain.b*(.82+.62*grain.a);
 }else if(mr>8.5&&mr<9.5){
   pigment=baseInk*(grain.b+.209)*(.885+.14*step(.1,fract(st.x*4.)));
 }else if(mr>11.5){
   float form=abs(fract(mp.y*.548)-.5);
   vec3 tone=mix(baseInk,vec3(.49,.541,.532),.41);
   pigment=tone*(grain.b*1.197+.07)*muck*(1.-.17*wet-.12*smoothstep(.485,.50,form));
 }else if(mr>10.5){
   float growth=sin(184.*st.y+8.*grain.b+3.*sin(st.x*5.3));
   pigment=mix(baseInk*1.116,pigment,.224)*(.94+growth*.052+.114*grain.b);
   pigment=mix(pigment,vec3(.74,.574,.363),scar*.28);
 }else if(mr>9.5){
   pigment=mix(pigment,baseInk*.91,.57)*grain.r*1.14;
 }else{
   pigment*=.92+.11*grain.b;
 }
 float contact=mix(1.,bounce.a,vMFace.y>.55&&abs(fy)<.2?.687:.109);
 diffuseColor.rgb=pigment*contact;
 vec3 reflectedM=diffuseColor.rgb*bounce.rgb*.54*(.81+.19*max(0.,vMFace.y));
 // Ambient return is local to solid finishes. Never alter lights or fog.
 float worn=(mr>5.5&&mr<6.5||mr>10.5)?.087:.026;
 reflectedM+=diffuseColor.rgb*(under?.076:worn)*vec3(.943,.95,.99);
`

// Optional surrogate data is owned by Lab 16. Releasing the map restores original resources.
export async function prepare(c){
 const T=THREE,loader=new T.TextureLoader()
 const load=name=>loader.loadAsync(new URL('./media/'+name+'.png',new URL('/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.ah.9-74b8a18c5211/world/prison/surfaces.js',import.meta.url)).href).then(t=>{
   c.own(()=>t.dispose());t.flipY=false;t.encoding=T.LinearEncoding
   if(name==='finishes'){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2}
   return t
 })
 const [paper,field]=await Promise.all([load('finishes'),load('bounce')])
 if(c.cancelled)return
 const panels=panelBatches(c),byMaterial=new Map(),changed=[],geos=[],seen=new Set(),stats={layers:0,pigments:0,glass:0,meshRuns:0,diffusers:0,arrays:0,windows:0}
 function swap(o,m,g){
   changed.push([o,o.material,o.geometry]);o.material=m
   if(g){o.geometry=g;geos.push(g)}
 }
 function copy(m,key,setup){
   const id=m.id+':'+key
   if(byMaterial.has(id))return byMaterial.get(id)
   const x=m.clone();x.name='Meridian / '+key
   setup(x)
   byMaterial.set(id,x);return x
 }
 function patch(o){
   if(!o.isMesh||!o.visible||o.isInstancedMesh||!o.geometry||seen.has(o))return
   seen.add(o)
   const m=o.material
   if(m?.color&&o.geometry.type==='BoxGeometry'&&m.color.getHex()===0xf7f1e2&&
      Math.abs((o.geometry.parameters?.height||0)-.035)<.001&&o.position.y>2){
     // R1 has the face of these live fluorescent tubes 2.5 mm inside the opaque
     // channel. Expose the lower half only. The switchable material stays live.
     const g=o.geometry.clone();g.translate(0,-.024,0)
     swap(o,m,g);stats.diffusers++;return
   }
   if(!m||!(m.isMeshLambertMaterial||m.isMeshPhongMaterial)||m.wireframe)return
   const base=m.color.getHex(),g=o.geometry
   if(base===0xa6ada5&&m.transparent&&g.type==='PlaneGeometry'&&m.map&&Math.abs(o.position.y-1.8)<.005){
     // The old .30 cutout ate the wire in low mip levels. Blend the original
     // diamond map through the existing transparent pass, including distant wires.
     swap(o,copy(m,'chain link',x=>{
       x.alphaTest=.014;x.depthWrite=false;x.opacity=.89
       x.emissive.setHex(0x3d4947);x.emissiveIntensity=.572
     }))
     stats.meshRuns++;return
   }
   if(base===0xaebdca&&o.position.y>10.3&&Math.abs(o.position.y-10.42)<.025&&m.emissiveIntensity>.4){
     // Only the non-interactive exterior luminous veil, never the physical glazing.
     swap(o,copy(m,'outer pane',x=>{x.transparent=true;x.opacity=.106;x.depthWrite=false;x.emissiveIntensity=.23}))
     stats.glass++;return
   }
   if(m.transparent||m.alphaTest>0||m.emissive.getHex()!==0||m.polygonOffset&&!(Math.abs(o.position.y-.055)<.004&&Math.abs(o.position.z+50)<.005)||m.depthWrite===false)return
   const merged=o.name.startsWith('staticMerge_'),box=g.type==='BoxGeometry'
   if(!box&&!merged&&!o.userData?.prisonV4&&o.name!=='prison-planted-berm')return
   let role=finish(base),geo=null
   if(!role&&!merged&&!m.vertexColors){
     // The original inlaid cell block slabs have unique maps and an uncoloured surface.
     if(Math.abs(o.position.y-.055)<.003&&Math.abs(Math.abs(o.position.x)-46)<.01&&o.position.z===-50&&m.map)role=4
     else if(o.name==='prison-planted-berm')role=8
     else if(m.map||!box)return
   }
   if(m.vertexColors&&g.attributes.color){
     const a=g.attributes.color,values=new Uint8Array(a.count)
     let p=0,prior=-1,kind=0
     for(let i=0;i<a.count;i++){
       const rgb=(Math.round(a.getX(i)*255)<<16)|(Math.round(a.getY(i)*255)<<8)|Math.round(a.getZ(i)*255)
       if(rgb!==prior){kind=finish(rgb);prior=rgb}
       if(kind)p++
       values[i]=kind
     }
     if(!p&&m.map)return
     if(p){
       geo=g.clone();geo.setAttribute('meridian',new T.BufferAttribute(values,1))
       stats.arrays+=values.length
       role=-1
     }
   }
   if(!role&&m.map)return
   const edited=copy(m,role,x=>{
     if(role===3)x.map=null
     if(role===-1)x.defines={...x.defines,MERIDIAN_BATCH:1}
     // Use native r128 Lambert/Phong lighting and fog, then the material's local diffuse return.
     x.customProgramCacheKey=()=>role===-1?'meridian16-b':'meridian16-s'
     x.onBeforeCompile=shader=>{
       shader.uniforms.uMFinish={value:paper};shader.uniforms.uMBounce={value:field}
       shader.uniforms.uMRole={value:role}
       shader.vertexShader=vertexHead+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vertex)
       shader.fragmentShader=fragHead+shader.fragmentShader
         .replace('#include <color_fragment>','#include <color_fragment>\n'+pigment)
         .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=reflectedM;')
     }
   })
   edited.onBeforeCompile.finish51=edited
   edited.customProgramCacheKey.finish51=edited
   swap(o,edited,geo)
   panels.stage(o,role)
   stats.layers++
 }
 c.own(()=>{
   for(const [o,m,g] of changed){o.material=m;o.geometry=g}
   for(const g of geos)g.dispose()
   for(const m of byMaterial.values())m.dispose()
 })
 // Never descend into hidden source archives, active leaves, items or movable containers.
 c.host.scene.traverse(group=>{
   if(!group.name?.startsWith('staticVisChunk_'))return
   stats.windows++
   for(const o of group.children)patch(o)
 })
 panels.bake()
 stats.pigments=byMaterial.size;c.notes.push(['Meridian finishes',stats])
}

