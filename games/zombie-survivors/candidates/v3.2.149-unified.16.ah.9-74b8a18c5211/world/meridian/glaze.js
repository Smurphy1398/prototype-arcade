// Add edge haze to the host pane itself. Each pane keeps its material, alpha,
// visibility, break lifecycle and collider. No replacement pane or duplicate quad.
export function glaze(c){
 const T=THREE,protos=T.Material.prototype
 const refs=new Map()
 for(const g of c.host.glasses){
   if(!g.mesh||g.axis==='y'||g.broken||g.cracked||g.h<1.5)continue
   const shop=(g.axis==='z'&&(Math.abs(g.z-12)<.2||Math.abs(g.z+12)<.3||Math.abs(g.z+21)<.3||Math.abs(g.z-150)<.3))||
     (g.axis==='x'&&Math.abs(Math.abs(g.x)-64)<.3&&g.z>=78&&g.z<=130)
   if(!shop)continue
   const m=g.mesh.material
   if(!m?.isMeshPhongMaterial||!m.transparent||m.onBeforeCompile!==protos.onBeforeCompile||refs.has(m))continue
   refs.set(m,[m.onBeforeCompile,m.customProgramCacheKey])
   m.customProgramCacheKey=()=> 'meridian13-pane'
   m.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 shopUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n shopUV=uv;')
    s.fragmentShader='varying vec2 shopUV;\n'+s.fragmentShader.replace('#include <tonemapping_fragment>',`
      float edge=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);
      float haze=1.-smoothstep(0.,.088,shopUV.y);
      float q=shopUV.x+shopUV.y*.36;
      float gleam=(1.-smoothstep(.02,.052,abs(q-.72)))+.4*(1.-smoothstep(.004,.014,abs(q-.79)));
      gl_FragColor.rgb+=vec3(.23,.27,.27)*(edge+.72*gleam+.45*haze);
      gl_FragColor.a+=.12*edge+.085*gleam+.085*haze;
      #include <tonemapping_fragment>`)
   }
   m.needsUpdate=true
 }
 c.notes.push({paneFinishes:refs.size})
 c.own(()=>{for(const [m,[compile,key]] of refs){m.onBeforeCompile=compile;m.customProgramCacheKey=key;m.needsUpdate=true}})
}
