// Extend r128 hooks in installation order. Leave borrowed materials to their owner.
export function chain(c,mat,key,change){
 const prior=mat.onBeforeCompile, cache=mat.customProgramCacheKey,tag=cache.call(mat)
 mat.onBeforeCompile=function(shader,r){
  prior.call(this,shader,r)
  change(shader)
 }
 mat.customProgramCacheKey=()=>tag+'-ib14-'+key
 mat.needsUpdate=true
 c.own(()=>{mat.onBeforeCompile=prior;mat.customProgramCacheKey=cache;mat.needsUpdate=true})
}

// Reuse the county snow integrator. The vertical drift advances even in calm
// weather and freezes on pause. No frame handlers or new clock to tear down.
export function squalls(c){
 const county=c.host.county,kit=county.kit
 const flakes=county.root.getObjectByName('Icy Brook flurries')
 let drift
 const seconds={get value(){return drift?.value.y||0}}
 const gust={get value(){return Math.min(1,(county.weather?.sample?.wind||1.1)/12)}}
 if(flakes)chain(c,flakes.material,'flurry',s=>{
  drift=s.uniforms.brookDrift
  // Vary the fall speed and crosswind by seed. Apply before native wrap and
  // roof exclusion, so the simulation still masks flakes indoors.
  s.fragmentShader=s.fragmentShader.replace('2.8,1.05','1.9,1.08').replace('diffuseColor.a*=vFlake','diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.942,.946,.923),.72);diffuseColor.a*=vFlake*1.24')
  s.vertexShader=s.vertexShader.replace('vec3(60.,30.,60.)','vec3(38.,18.,38.)').replace('vec3 transformed=brookOrigin+',`
    float sizeSeed=fract(position.z*213.75);
    float swirl=brookDrift.y*(.88+position.z*.31)+position.x*44.;
    travel.y*=.76+sizeSeed*.52;
    travel.x+=.44*sin(swirl)+.20*sin(swirl*.43);
    travel.z+=.68*cos(swirl*.72);
    vec3 transformed=brookOrigin+`).replace('#include <logdepthbuf_vertex>',`
    gl_PointSize=min(max(1.65,gl_PointSize*(.77+.91*sizeSeed+.23*brookSquall)),7.5+brookSquall*4.);
    vFlake*=smoothstep(.55,2.5,-mvPosition.z)*(.81+.37*sizeSeed);
    #include <logdepthbuf_vertex>`)
 })
 const sky=county.sky?.material
 if(sky?.fragmentShader?.includes('gl_FragColor=vec4(color,1.)'))chain(c,sky,'ceiling',s=>{
  s.uniforms.lwAge=seconds;s.uniforms.lwDraft=gust
  s.fragmentShader='uniform float lwAge,lwDraft;\n'+s.fragmentShader.replace('gl_FragColor=vec4(color,1.);',`
    vec2 cloudUV=n.xz/(.236+max(.0,n.y))+lwAge*vec2(-.002,-.0005);
    float anvil=.54*noise(cloudUV*2.9)+.33*noise(cloudUV*6.3)+.13*noise(cloudUV*17.);
    float day=smoothstep(.13,.48,horizon.g),clearance=1.-smoothstep(.13,.93,lwDraft);
    float sunward=clamp(dot(n,normalize(vec3(.57,.143,-.83))),0.,1.);
    float pearl=pow(sunward,26.)*(1.-smoothstep(.38,.81,anvil));
    vec3 winter=mix(color,vec3(dot(color,vec3(.24,.67,.09))),.19);
    winter*=1.+(.51-anvil)*.57*smoothstep(0.,.23,n.y);
    winter+=vec3(.40,.318,.208)*pearl*day*clearance;
    winter+=vec3(.083,.041,.024)*(.23+day)*exp(-abs(n.y-.076)*8.)*clearance;
    winter+=vec3(.72,.57,.35)*smoothstep(.99969,.99995,sunward)*(.18+day)*clearance*(1.-anvil);
    gl_FragColor=vec4(mix(color,winter,smoothstep(-.08,.075,n.y)),1.);`)
 })
 const mats=new Set()
 for(const [id,m] of Object.entries(kit.modelMaterials)){
  if(!/-(crown|mid)-\d+$|-portrait$/.test(id)||mats.has(m))continue
  mats.add(m)
  chain(c,m,'bough',s=>{
   s.uniforms.lwSeconds=seconds;s.uniforms.lwGust=gust
   s.vertexShader='uniform float lwSeconds,lwGust;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    #ifdef USE_INSTANCING
      vec2 rootPoint=instanceMatrix[3].xz;
      float phase=dot(rootPoint,vec2(.193,.107));
      float breeze=sin(lwSeconds*1.18-phase)+.39*sin(lwSeconds*2.14+phase*1.81);
      float reach=clamp(position.y*.184,0.,1.);
      float sway=(.022+.079*lwGust)*(reach*reach+.21*length(position.xz))*(breeze+.7*lwGust);
      vec3 downwind=vec3(1.,0.,.29);
      transformed.xz+=sway*vec2(dot(normalize(instanceMatrix[0].xyz),downwind),dot(normalize(instanceMatrix[2].xyz),downwind));
    #endif`)
  })
 }
 c.notes.push(['wind materials',mats.size,!!flakes])
 return {seconds,gust}
}
