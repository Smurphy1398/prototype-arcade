import {chain} from './weather.mjs'
// Clip only the visual portion of branches in the built envelope. No
// trunk, canopy origin, collider, route, batching or LOD edits.
export function prune(c,index){
 const kit=c.host.county.kit
 let count=0
 for(const b of kit.batches){
  const pipe=b.mesh.geometry===kit.geos.pipe
  if(!pipe&&!['nearTree','farTree','cardTree','beyondNear'].includes(b.mode))continue
  const orig=b.mesh.material,m=orig.clone()
  m.onBeforeCompile=orig.onBeforeCompile
  m.customProgramCacheKey=()=>orig.customProgramCacheKey()
  b.mesh.material=m
  c.own(()=>{b.mesh.material=orig;m.dispose()})
  count++
  chain(c,m,pipe?'oak':'prune',s=>{
   s.uniforms.lwFootprints={value:index}
   const vary='varying vec4 lwTwig;\n'
   if(!pipe){
    const crown=b.mode==='nearTree'||b.mode==='farTree'
    const feature=crown?'normal.y':'0.'
    s.vertexShader='varying float lwBough;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lwBough='+feature+';')
    s.fragmentShader='varying float lwBough;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`
     #include <alphatest_fragment>
     float icyPatch=.52+.20*sin(lwTwig.x*3.46+lwTwig.z*5.4)+.18*cos(lwTwig.y*10.1-lwTwig.x*5.44);
     float rest=smoothstep(.18,.72,lwBough)*smoothstep(.27,.62,icyPatch);
     float laden=smoothstep(.096,.39,diffuseColor.g);
     diffuseColor.rgb*=vec3(1.146,1.052,.949);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.713,.744,.742),.48*rest*laden);
     diffuseColor.rgb+=vec3(.051,.056,.049)*laden;`)
   }
   const gate=pipe?`
       float leaf=min(min(distance(instanceColor,vec3(.1683,.147,.1221)),distance(instanceColor,vec3(.17465,.15593,.12477))),
                      min(distance(instanceColor,vec3(.19807,.18116,.14996)),distance(instanceColor,vec3(.57758,.65141,.59062))));
       lwTwig.w=1.-step(.009,leaf);`:'lwTwig.w=1.;'
   s.vertexShader=vary+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    lwTwig.xyz=(instanceMatrix*vec4(transformed,1.)).xyz;
    `+gate)
   s.fragmentShader=vary+'uniform sampler2D lwFootprints;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`
    #include <alphatest_fragment>
    if(lwTwig.w>.5){
      float id=texture2D(lwFootprints,(floor(lwTwig.xz)+256.5)/512.).x;
      if(id>.5){
        vec4 lot=texture2D(lwFootprints,vec2(id+.5,.5)/512.);
        vec4 elev=texture2D(lwFootprints,vec2(id+.5,1.5)/512.);
        if(all(lessThan(abs(lwTwig.xz-lot.xy),lot.zw+.272))&&lwTwig.y<elev.x+elev.y+.38)discard;
      }
    }`)
  })
 }
 c.notes.push(['branch clipping',count])
}

