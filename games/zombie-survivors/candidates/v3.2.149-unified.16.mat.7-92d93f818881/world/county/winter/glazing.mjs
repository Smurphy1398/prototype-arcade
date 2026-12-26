import {chain} from './weather.mjs'

// Shade intact glass in-place, so the existing cracked/shattered material
// path and per-pane visibility remain authoritative for every opening.
export function hoarfrost(c){
 const mats=new Set()
 for(const g of c.host.glasses){
  const mat=g.mesh?.material
  if(!mat?.isMeshPhongMaterial||g.broken||g.noDress||g.axis==='y'||!g.mesh.geometry?.attributes.uv||mats.has(mat))continue
  mats.add(mat)
  chain(c,mat,'rime',s=>{
   s.vertexShader='varying vec2 lwPane;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlwPane=uv;')
   s.fragmentShader='varying vec2 lwPane;\n'+s.fragmentShader.replace('#include <dithering_fragment>',`
    vec2 edge=min(lwPane,1.-lwPane);
    float border=min(edge.x,edge.y);
    float grains=fract(sin(dot(floor(lwPane*450.),vec2(2.644,9.342)))*28954.74);
    float feather=.55+.17*sin(lwPane.x*63.+lwPane.y*19.)+.19*sin(lwPane.y*71.-lwPane.x*37.);
    float frost=1.-smoothstep(.015,.158+.13*(1.-lwPane.y),border+.083*grains+.059*feather);
    float tips=smoothstep(.76,.91,cos(dot(lwPane,vec2(272.,-154.))+.91*grains));
    float cold=clamp(frost*(.39+grains*.39+.16*tips),0.,.79);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.76,.816,.824),cold);
    gl_FragColor.a=mix(gl_FragColor.a,.81,cold);
    #include <dithering_fragment>`)
  })
 }
 // The legacy orange vertical strips are interior reveal lights. Subdue
 // just those long thin bars. Preserve all holiday bulbs and dispatch cues.
 const kit=c.host.county.kit
 chain(c,kit.glowing,'reveal',s=>{
  s.vertexShader=s.vertexShader.replace('#include <color_vertex>',`
    #include <color_vertex>
    #ifdef USE_INSTANCING_COLOR
    if(length(instanceMatrix[1].xyz)>1.0&&length(instanceMatrix[0].xyz)<.15&&length(instanceMatrix[2].xyz)<.15&&
      distance(instanceColor,vec3(1.,.4735,.13287))<.012)vColor.rgb=vec3(.54,.386,.221);
    #endif`)
 })
 c.notes.push(['rime on host materials',mats.size])
}
