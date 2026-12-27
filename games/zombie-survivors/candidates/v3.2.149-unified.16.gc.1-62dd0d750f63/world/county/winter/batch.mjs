// Geometry collector. One indexed mesh for each spatial unit. Prelight small
// opaque details with directional and underside shading. Letters reference
// rectangles in a shared atlas. No emitters, foreign collision or depth decals.
export function workshop(c,tex,atlas,wind){
 const T=THREE,w=c.host.county.weather
 const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 material.customProgramCacheKey=()=> 'ib14-dressing'
 material.onBeforeCompile=s=>{
  s.uniforms.lwAge=wind.seconds;s.uniforms.lwDraft=wind.gust
  s.uniforms.lwWinter={value:tex.windpack}
  s.uniforms.lwTile={value:tex.gneiss}
  s.uniforms.lwPrint={value:atlas.map}
  s.uniforms.lwSun={get value(){return Math.min(1,(w?.sample?.ambient??.55)/.55)}}
  const vary='varying vec3 lwV; varying vec2 lwUV; varying float lwLit;\n'
  s.vertexShader='uniform float lwDraft,lwAge;attribute float lightMode;\n'+vary+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    lwV=position;lwUV=uv;lwLit=max(0.,lightMode);
    if(lightMode<0.){
     float phase=dot(position.xz,vec2(.49,.52));
     float wave=sin(lwAge*1.4-phase)+.32*sin(lwAge*2.14+phase*1.81);
     transformed.xz-=lightMode*(wave+.6*lwDraft)*(.045+.075*lwDraft)*vec2(1.,.35);
    }`)
  s.fragmentShader='uniform sampler2D lwTile,lwPrint,lwWinter;uniform float lwSun;\n'+vary+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    if(lwUV.x>=0.)diffuseColor.rgb*=texture2D(lwPrint,lwUV).rgb;
    else{
     vec2 p=vec2(lwV.x+lwV.z*.53,lwV.y+lwV.z*.46);
     float patina=texture2D(lwTile,p*.64).g;
     diffuseColor.rgb*=.825+.36*patina;
     if(diffuseColor.b>.43&&diffuseColor.r<=diffuseColor.b&&lwLit<.05){
      vec3 drift=texture2D(lwWinter,lwV.xz*.193+patina*.038).rgb;
      diffuseColor.rgb*=mix(vec3(.43,.48,.5),vec3(1.07,1.04,1.),smoothstep(.44,.966,drift.g));
     }
    }
    diffuseColor.rgb*=mix(vec3(.42,.46,.51),vec3(1.),lwSun+(1.-lwSun)*lwLit);`)
 }
 c.own(()=>{material.dispose();atlas.map.dispose()})
 const stats={groups:0,pieces:0,triangles:0}
 const cube=new T.BoxGeometry(),chip=new T.IcosahedronGeometry(.5,0),sphere=new T.SphereGeometry(.5,7,4)
 const round=new T.CylinderGeometry(.5,.5,1,7),taper=new T.CylinderGeometry(.5,.018,1,5),shade=new T.CylinderGeometry(.24,.5,1,8)
 const needle=new T.CylinderGeometry(.06,.5,1,5)
 const panel=new T.PlaneGeometry(1,1),v=new T.Vector3(),n=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion(),size=new T.Vector3(),pt=new T.Vector3(),axis=new T.Vector3(0,1,0)
 const colors=new Map(),euler=new T.Euler()
 const units=(name,range)=>{
  const points=[],colorsRGB=[],uv=[],lit=[],indices=[]
  function put(shape,col,x,y,z,width,height,depth,angle=0,light=0,pattern=null){
   if(!Number.isFinite(x+y+z+width+height+depth)||width<=0||depth<=0||height<=0)throw Error('Invalid detail on '+name+' at '+[x,y,z,width,height,depth])
   if(!colors.has(col))colors.set(col,new T.Color(col))
   const pigment=colors.get(col)
   if(angle?.isQuaternion)q.copy(angle)
   else q.setFromEuler(Array.isArray(angle)?euler.set(...angle,'YXZ'):euler.set(0,angle,0))
   m.compose(pt.set(x,y,z),q,size.set(width,height,depth))
   const {position,normal,uv:src}=shape.attributes,start=points.length/3
   const count=shape.index?.count||position.count
   for(let j=0;j<position.count;j++){
    v.fromBufferAttribute(position,j).applyMatrix4(m)
    n.fromBufferAttribute(normal,j).applyQuaternion(q)
    const shade=.53+.205*n.y+.077*n.x+.042*n.z
    const gain=pattern?.gain??(shade+(1.-shade)*light)
    points.push(v.x,v.y,v.z);lit.push(light)
    colorsRGB.push(pigment.r*gain,pigment.g*gain,pigment.b*gain)
    if(pattern)uv.push(pattern.x+src.getX(j)*pattern.w,pattern.y+src.getY(j)*pattern.h)
    else uv.push(-1,-1)
   }
   for(let j=0;j<count;j++)indices.push(start+(shape.index?shape.index.getX(j):j))
   stats.pieces++
  }
  const wrap=shape=>(...args)=>put(shape,...args)
  function beam(col,a,b,thick,light=0,shape=round){
    const diff=v.fromArray(b).sub(pt.fromArray(a)),length=diff.length()
    if(length<.0001)return
    q.setFromUnitVectors(axis,diff.normalize())
    put(shape,col,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,thick,length,thick,q,light)
  }
  function print(tile,x,y,z,width,height,angle=0,gain=.78){
   put(panel,0xffffff,x,y,z,width,height,1,angle,.5,{...tile,gain})
  }
  // A ribbon with a fixed base and a pair of soft, wind-driven tips.
  function blade(col,x,y,z,width,height,angle,lean,tip=.12){
   const first=points.length/3
   if(!colors.has(col))colors.set(col,new T.Color(col))
   const p=colors.get(col),sn=Math.sin(angle),cs=Math.cos(angle)
   for(let i=0;i<4;i++){
    const top=i>=2,r=width*(top?tip:1)*(i%2-.5),dx=top?lean:0,s=top?.77:.35
    points.push(x+r*cs+dx*sn,y+(top?height:0),z+r*sn-dx*cs)
    colorsRGB.push(p.r*s,p.g*s,p.b*s)
    uv.push(-1,-1);lit.push(top?-height:0)
   }
   indices.push(first,first+1,first+3,first,first+3,first+2)
   stats.pieces++
  }
  function finish(){
   if(!indices.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colorsRGB,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setAttribute('lightMode',new T.Float32BufferAttribute(lit,1))
   g.setIndex(indices);g.computeBoundingSphere()
   const mesh=new T.Mesh(g,material)
   mesh.name=name
   c.local(mesh,range,c.host.scene,()=>g.dispose())
   stats.groups++;stats.triangles+=indices.length/3
  }
  return {blade,put,beam,print,box:wrap(cube),chip:wrap(chip),ball:wrap(sphere),round:wrap(round),taper:wrap(taper),cone:wrap(needle),shade:wrap(shade),finish}
 }
 return {units,stats,atlas}
}

