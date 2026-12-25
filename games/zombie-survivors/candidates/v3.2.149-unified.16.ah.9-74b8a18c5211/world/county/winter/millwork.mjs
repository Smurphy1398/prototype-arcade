import {chain} from './weather.mjs'

// The door is the native swinging, breachable leaf. All decoration lives
// in leaf space and multiplies its current finish, including damage tint.
export function millwork(c,sites){
 const leaves49=new Set()
 let painted=0
 for(const d of c.host.doors){
  const leaf=d.leaf,source49=leaf?.material
  if(!source49?.isMeshLambertMaterial||!d.s89icy||!leaf.geometry.attributes.normal||leaves49.has(leaf))continue
  const s=sites.find(s=>s.h.id===d.s89icy||s.plan?.doors.some(e=>e.id===d.s89icy))
  if(!s||!s.skinId)continue
  const exterior=s.faces.some(f=>f.id===d.s89icy)||s.legacy
  leaf.geometry.computeBoundingBox()
  const b=leaf.geometry.boundingBox,size=b.getSize(new THREE.Vector3()),center=b.getCenter(new THREE.Vector3())
  const axis=d.axis==='x'
  const dims=new THREE.Vector4(axis?size.z:size.x,size.y,axis?1:0,exterior?1:0)
  const enamel=s.skin==='enamel'||s.skin==='metal'
  const trim=new THREE.Color(exterior?s.dado:s.trim).convertSRGBToLinear()
  // Equal finishes may share a material at mount time. The leaf uniforms
  // belong to this particular hinge, even when the program is shared.
  leaves49.add(leaf)
  const paint=source49.clone()
  const key49=source49.customProgramCacheKey()
  paint.onBeforeCompile=source49.onBeforeCompile
  paint.customProgramCacheKey=()=>key49
  if(d.breachColor && d.breachHp===d.breachMaxHp)paint.color.copy(d.breachColor)
  leaf.material=paint
  c.own(()=>{
   if(leaf.material===paint)leaf.material=source49
   paint.dispose()
  })
  chain(c,paint,'millwork',shader=>{
   shader.uniforms.lwDims={value:dims}
   shader.uniforms.lwPivot={value:center}
   shader.uniforms.lwLeafPaint={value:trim}
   shader.uniforms.lwEnamel={value:+enamel}
   const vars='uniform vec4 lwDims; varying vec3 lwDoor;\n'
   shader.vertexShader=vars+'uniform vec3 lwPivot;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 pDoor=position-lwPivot;
    lwDoor=lwDims.z>.5?vec3(pDoor.zy,abs(normal.x)):vec3(pDoor.xy,abs(normal.z));`)
   shader.fragmentShader=vars+'uniform vec3 lwLeafPaint; uniform float lwEnamel;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`
    if(lwDoor.z>.72){
     vec2 st=lwDoor.xy/lwDims.xy+.5;
     vec2 p2=abs(st-.5);
     bool stile=p2.x>.385;
     vec2 p=stile||p2.y<.376?lwDoor.xy:lwDoor.yx;
     float irregular=.53*sin(p.y*7.5+p.x*31.)+.74*sin(p.y*2.8+.38*sin(p.x*4.))+p.y*.037;
     float grain=sin(235.*p.x+2.5*irregular)+.46*sin(703.*p.x+5.*irregular);
     float scratch=fract(sin(dot(floor(p*vec2(169.,12.)),vec2(3.45,35.71)))*3142.12);
     float v=mix(2.,3.,lwDims.w);
     vec2 cell=vec2((st.x-.116)*2./.768,(st.y-.126)*v/.804);
     vec2 panel=(.5-abs(fract(cell)-.5))*vec2(.384,.804/v);
     float border=min(panel.x,panel.y);
     float inner=min(.384-p2.x,min(st.y-.126,.93-st.y));
     float cut=min(border,inner);
     float aa=min(.012,.42*fwidth(st.x)+.001);
     float lobes=1.-.44*smoothstep(.003-aa,.007+aa,cut)+.37*smoothstep(.012-aa,.017+aa,cut)
                   -.19*smoothstep(.024-aa,.030+aa,cut)+.13*smoothstep(.031-aa,.037+aa,cut);
     vec3 varnish=mix(diffuseColor.rgb,lwLeafPaint,.13+.18*lwDims.w);
     float streak=1.+grain*.078+.075*(scratch-.5);
     varnish*=lobes*mix(streak,1.,.8*lwEnamel);
     if(inner<0.&&stile) varnish*=.88;
     if(st.y<.093&&lwDims.w>.5) varnish=mix(varnish,vec3(.255,.179,.092)*(.85+scratch*.26),.71);
     diffuseColor.rgb=varnish*(.77+.23*smoothstep(.03,.52,st.y));
    }
    #include <alphatest_fragment>`)
  })
  painted++
 }
 c.notes.push(['Painted host leaves',painted])
}
