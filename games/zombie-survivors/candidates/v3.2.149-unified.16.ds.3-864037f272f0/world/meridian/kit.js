import {printHouse} from './print.js'
export const PI=Math.PI, E=PI/2, W=-E, N=0, S=PI, G=.12, U=4.9
export const brass=0xf1bb70,bronze=0xb68452,ink=0x242229,cream=0xffebca,silver=0xcbd1cb,teal=0x154345

// Local print, terrazzo and solid trim share a Phong batch. Only the new geometry
// uses this material. No scene callback, environment capture, light or render target.
function paper(T,texture){
 const m=new T.MeshPhongMaterial({map:texture,vertexColors:true,specular:0x6f6256,shininess:47})
 m.name='Meridian • printed laminates and trim'
 m.customProgramCacheKey=()=> 'meridian13-r43'
 m.onBeforeCompile=s=>{
  const vary='varying vec4 vLaminate; varying vec3 vSite; varying vec3 vInk;\n'
  s.vertexShader=vary+'attribute vec4 laminate; attribute vec3 imprint;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n vLaminate=laminate; vSite=position; vInk=imprint;')
  s.fragmentShader=vary+s.fragmentShader.replace('#include <color_fragment>',
   'vec3 swatch=diffuseColor.rgb*vInk;\n#include <color_fragment>')
   .replace('#include <specularmap_fragment>',
   '#include <specularmap_fragment>\n specularStrength*=vLaminate.y;')
   .replace('#include <tonemapping_fragment>',`
     // Local print and lamp diffusers. Paper still takes light from the room.
     vec3 dye=diffuseColor.rgb;
     // A soft shoulder on this layer keeps pale terrazzo below clipping
     // where the exterior daylight wash meets the inside of the vestibule.
     vec3 hot=max(gl_FragColor.rgb-.62*dye,vec3(0.));
     gl_FragColor.rgb=min(gl_FragColor.rgb,.62*dye)+hot/(1.+2.6*hot);
     // The host bakes the room's light level into vertex color. The lacquer
     // stays lit by the host. Reserve unbaked ink for self-lit diffusers
     // and the printed fraction of backlit panels.
     float coverage=vLaminate.x;
     vec3 printColor=mix(dye,swatch,.34+.66*smoothstep(.22,.84,coverage));
     gl_FragColor.rgb=mix(gl_FragColor.rgb,printColor,coverage);
     // Soft reflection of a strip of ceiling or the vault on polished tile.
     // The projected grid follows the eye. Its energy comes from the lit floor.
     if(abs(vLaminate.z)>.05 && cameraPosition.y>vSite.y){
       vec3 d=cameraPosition-vSite;
       bool fork=(abs(vLaminate.z+8.13)<.01 && abs(vLaminate.w-164.)<.01)
              || (abs(vLaminate.z-9.)<.01 && abs(vLaminate.w-48.)<.01 && vSite.z>150.);
       bool east=abs(vLaminate.z+9.86)<.01 && abs(vLaminate.w+1.28)<.01;
       vec2 q=vSite.xz-d.xz*(fork?8.13:abs(vLaminate.z))/max(.16,d.y);
       if(fork||vLaminate.z<0.)q=q.yx;
       float axis=fork?164.:vLaminate.w;
       float crossway=abs(q.x-axis);
       float span=abs(vLaminate.z)>6.?4.:1.1;
       float edge=1.-smoothstep(span*.75,span*1.2,crossway);
       vec2 pitch=abs(fract(q/vec2(1.6,3.2))-.5);
       float grid=(1.-smoothstep(.407,.5,max(pitch.x,pitch.y)));
       float light=edge*(.35+.65*grid)*(.5+.5*abs(normalize(d).z));
       if(fork||east){
         // The vaulted opening spans z154..174. Its center strip formerly
         // projected a different, perpendicular light. Keep the two finishes
         // and inlays but share the projection across their joint.
         float metres=length(d.xz);
         float farMix=smoothstep(2.,18.,metres);
         float width43=fork?10.:5.5;
         float penumbra=width43*(.24+.96*farMix);
         float coverage=1.-smoothstep(width43-penumbra*.7,width43+penumbra,crossway);
         // Suppress unresolved grid lines. A broad lobe follows the floor
         // under the glass after the specular ray leaves the aperture.
         float feather=1.-smoothstep(width43*.38,width43*1.35,abs(vSite.z-axis));
         float panel=mix(.34+.66*grid,.71,farMix);
         float glancing=1.-clamp(d.y/max(.01,length(d)),0.,1.);
         light=(coverage*panel*(.78-.36*farMix)+feather*(.12+.26*farMix))*(.68+.32*glancing);
       }
       gl_FragColor.rgb+=vec3(.105,.157,.19)*light*clamp(gl_FragColor.g*2.,0.,1.);
     }
     #include <tonemapping_fragment>`)
 }
 return m
}
export function kit(c,surfaces,borrowed){
 const T=THREE,{sheet,rects}=printHouse(surfaces),tx=new T.CanvasTexture(sheet)
 tx.name='M13 • tenants and architectural finishes';tx.anisotropy=4
 const m=paper(T,tx),geo={box:new T.BoxGeometry(),plane:new T.PlaneGeometry(),tube:new T.CylinderGeometry(1,1,1,8),disk:new T.CircleGeometry(1,16),orb:new T.SphereGeometry(1,6,4)}
 // A matching slope offset on just the replacement wear courses. The
 // original decals use -6, so all road markings still resolve above it.
 const paving=paper(T,tx)
 paving.name='Meridian • paving over existing biased slabs'
 paving.polygonOffset=true;paving.polygonOffsetFactor=-3;paving.polygonOffsetUnits=-3
 c.own(()=>paving.dispose())
 const tint=new T.Color(),p=new T.Vector3(),q=new T.Quaternion(),sc=new T.Vector3(),angle=new T.Euler(),local=new T.Matrix4(),xf=new T.Matrix4(),normal=new T.Matrix3()
 const root=new T.Matrix4(),stack=[]
 let ao=[]
 let group=null,B=null,pieces=0,triangles=0,batches=0,seed=409
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const surfacesGloss={'brushed-alloy':1,'glazed-brick':.52,stone:.45,terrazzo:.32,plain:.09,oak:.14,plank:.19,asphalt:.02}
 const own=()=>{m.dispose();tx.dispose();for(const v of Object.values(geo))v.dispose()}
 c.own(own)
 function here(x,y,z,yaw,f){
  stack.push(root.clone())
  root.multiply(local.makeRotationY(yaw).setPosition(x,y,z))
  try{f()}finally{root.copy(stack.pop())}
 }
 function stamp(g,x,y,z,w,h,d,c,k='plain',yaw=0,pitch=0,roll=0,light=0,roof=0,axis=0,shade=0,uv=null){
  if(!(w>0&&h>0&&d>0)||!rects[k]||![x,y,z,yaw,pitch,roll].every(Number.isFinite))throw Error('Bad '+k+' in '+group+' '+[x,y,z,w,h,d])
  const quad=rects[k],at=g.attributes,offset=B.p.length/3
  xf.multiplyMatrices(root,local.compose(p.set(x,y,z),q.setFromEuler(angle.set(pitch,yaw,roll,'YXZ')),sc.set(w,h,d)))
  normal.getNormalMatrix(xf);tint.set(c)
  const gloss=surfacesGloss[k]??.055
  for(let i=0;i<at.position.count;i++){
   p.fromBufferAttribute(at.position,i).applyMatrix4(xf);B.p.push(p.x,p.y,p.z)
   p.fromBufferAttribute(at.normal,i).applyMatrix3(normal).normalize();B.n.push(p.x,p.y,p.z)
   let u=at.uv.getX(i),v=at.uv.getY(i)
   const l=1-shade*(1-v)
   B.c.push(tint.r*l,tint.g*l,tint.b*l)
   if(uv){u=uv[0]+uv[2]*u;v=uv[1]+uv[3]*v}
   B.uv.push((quad[0]+u*quad[2])/4096,1-(quad[1]+(1-v)*quad[3])/2048)
   B.f.push(light,gloss,roof,axis)
  }
  for(let i=0;i<g.index.count;i++)B.i.push(g.index.array[i]+offset)
  pieces++
 }
 function shadow(x,y,z,w,d,yaw=0){
   p.set(x,y,z).applyMatrix4(root)
   ao.push([p.x,p.y,p.z,w,d,yaw+Math.atan2(root.elements[8],root.elements[0])])
 }
 function zone(name,radius,draw){
  group=name;B={p:[],n:[],uv:[],c:[],f:[],i:[]}
  draw()
  if(!B.i.length)return
  const geometry=new T.BufferGeometry()
  for(let [key,a,n] of [['position','p',3],['normal','n',3],['uv','uv',2],['color','c',3],['laminate','f',4]]){
   if(!B[a].every(Number.isFinite))throw Error('Invalid '+key+' '+name)
   geometry.setAttribute(key,new T.Float32BufferAttribute(B[a],n))
  }
  geometry.setAttribute('imprint',new T.Uint8BufferAttribute(B.c.map(v=>Math.min(255,Math.round(v*255))),3,true))
  geometry.setIndex(B.i);geometry.computeBoundingBox();geometry.computeBoundingSphere()
  const mesh=new T.Mesh(geometry,/^(Asphalt|Dispatch • time office)/.test(name)?paving:m)
  mesh.name='Meridian • '+name;mesh.matrixAutoUpdate=false
  triangles+=B.i.length/3;batches++;B=null
  c.local(mesh,radius,c.host.scene)
  if(ao.length){
   // Contact patches use R1's soft shadow texture and blend state.
   const a=[],u=[],ii=[]
   for(const [x,y,z,w,d,theta] of ao){
    const n=a.length/3,cs=Math.cos(theta),sn=Math.sin(theta)
    for(let [i,j] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
     a.push(x+.5*(cs*w*i+sn*d*j),y,z+.5*(-sn*w*i+cs*d*j))
     u.push((i+1)/2,(j+1)/2)
    }
    ii.push(n,n+1,n+2,n,n+2,n+3)
   }
   const gg=new T.BufferGeometry()
   gg.setAttribute('position',new T.Float32BufferAttribute(a,3))
   gg.setAttribute('uv',new T.Float32BufferAttribute(u,2))
   gg.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(a.length).fill(1),3))
   gg.setIndex(ii)
   const pad=new T.Mesh(gg,borrowed.shade)
   pad.name='Contact • '+name;pad.renderOrder=1
   c.local(pad,Math.min(radius,32),c.host.scene)
   batches++;triangles+=ao.length*2;ao=[]
  }
 }
 function box(x,y,z,w,h,d,col,k='plain',yaw=0,emit=0,rz=0,rx=0){stamp(geo.box,x,y,z,w,h,d,col,k,yaw,rx,rz,emit)}
 function pole(x,y,z,r,h,col,k='brushed-alloy',rz=0,rx=0){stamp(geo.tube,x,y,z,r,h,r,col,k,0,rx,rz)}
 function bulb(x,y,z,r,ry,rz,col,lit=.8){stamp(geo.orb,x,y,z,r,ry,rz,col,'plain',0,0,0,lit)}
 function disk(x,y,z,r,col,rx=-E,k='plain',light=0,yaw=0){stamp(geo.disk,x,y,z,r,r,1,col,k,yaw,rx,0,light)}
 function face(k,x,y,z,w,h,yaw=0,col=0xffffff,lit=.68,shade=0,roll=0){stamp(geo.plane,x,y,z,w,h,1,col,k,yaw,0,roll,lit,0,0,shade)}
 function horizontal(k,x,y,z,w,d,col=0xffffff,yaw=0,emit=0){stamp(geo.plane,x,y,z,w,d,1,col,k,yaw,-E,0,emit)}
 // Square modules, fractional end cuts. Floor input is the actual top of the finish.
 function field(k,x0,x1,z0,z1,y,col=0xffffff,pitch=4.8,reflect=0,center=0,down=false,lit=0){
  const nx=Math.ceil((x1-x0)/pitch),nz=Math.ceil((z1-z0)/pitch)
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   let x=x0+i*pitch,z=z0+j*pitch,w=Math.min(pitch,x1-x),d=Math.min(pitch,z1-z)
   if(w<.001||d<.001)continue
   stamp(geo.plane,x+w/2,y,z+d/2,w,d,1,col,k,0,down?E:-E,0,lit,reflect,center,0,[0,0,w/pitch,d/pitch])
  }
 }
 function panel(k,x,y,z,w,h,col=0xffffff,repeat=2.4,shade=.22,lit=0){
  const n=Math.max(1,Math.ceil(w/repeat)),v=Math.max(1,Math.ceil(h/repeat))
  for(let i=0;i<n;i++)for(let j=0;j<v;j++){
   const cw=w/n,ch=h/v
   face(k,x-w/2+cw*(i+.5),y-h/2+ch*(j+.5),z,cw,ch,0,col,lit,j===0?shade:0)
  }
 }
 function frame(k,x,y,z,w,h,col=brass,lit=.68){
   box(x,y,z,w+.09,h+.09,.066,ink)
   box(x,y,z+.035,w+.055,h+.055,.019,col,'brushed-alloy')
   face(k,x,y,z+.048,w,h,0,0xffffff,lit)
 }
 function ring(x,y,z,r,width,col,k='brushed-alloy',start=0,len=2*PI){
  const g=new T.RingGeometry(Math.max(.01,r-width),r,Math.max(16,Math.ceil(48*len/(2*PI))),1,start,len)
  stamp(g,x,y,z,1,1,1,col,k,0,-E);g.dispose()
 }
 function report(){c.notes.push({module:'Meridian 13',pieces,batches,triangles,materials:2,textures:1,tiles:Object.keys(rects).length})}
 return {zone,here,box,pole,bulb,disk,face,horizontal,field,panel,frame,ring,shadow,rand,report}
}

