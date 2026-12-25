import {ground,inside,rng,surfaceKind,clamp} from './land.mjs';
import {bootTexture} from './winter-effects.mjs';

// The field clock advances with active play. The quiet start gives a new player
// a clear view of the lodge board before the first squall crosses the valley.
export function squallAt(time){
 const phase=(time%210)/210;
 const rise=clamp((phase-.22)/.19,0,1),fall=clamp((.86-phase)/.28,0,1);
 const envelope=rise*fall;
 return envelope*envelope*(3-2*envelope);
}

// Exposure is local to one expedition. A plow liner and a maple ration come
// from completed host searches. Neither occupies a host inventory slot.
export function newExposure(){
 return {time:0,warmth:100,liner:false,ration:false,chilled:false,move:1,shelter:'open'};
}
const shelterRecovery={sugar:1.4,garage:.32,lookout:.45};
export function advanceExposure(field,dt,x,z,room,locker,tin){
 if(!(dt>0))return '';
 field.time+=dt;
 const hearth=room?.id==='lodge'&&Math.hypot(x-(room.x-4.4),z-(room.z-3.9))<3.3;
 const range=room?.id==='diner'&&Math.hypot(x-(room.x+6.51),z-(room.z-2.91))<3;
 const stove=room?.id==='refuge'&&Math.hypot(x-(room.x+2.8),z-(room.z-1.85))<2.5;
 field.shelter=hearth||range||stove?'heat':room?'indoors':'open';
 let message='';
 if(locker&&!field.liner){field.liner=true;message='Plow crew locker · wool liner fitted. It cuts wind chill.'}
 if(tin&&!field.ration){field.ration=true;field.warmth+=26;message='Sugarhouse maple ration · warmth restored.'}
 let rate=-(.22+.36*squallAt(field.time))*(field.liner ? .55 : 1);
 if(room)rate=shelterRecovery[room.id]??.85;
 if(field.shelter==='heat')rate=3.4;
 field.warmth=clamp(field.warmth+rate*dt,0,100);
 if(!field.chilled&&field.warmth<=38){field.chilled=true;message='Cold is slowing your stride. Get indoors or warm up by the lodge fire.'}
 else if(field.chilled&&field.warmth>=53){field.chilled=false;message='Warm again. Your stride has recovered.'}
 field.move=field.chilled?1-.12*clamp((53-field.warmth)/38,0,1):1;
 return message;
}

export function mountFieldWeather(T,root,roofAtlas){
 const random=rng(70191),seed=new Float32Array(192*3);
 for(let i=0;i<seed.length;i++)seed[i]=random();
 const flakes=new T.BufferGeometry();
 flakes.setAttribute('position',new T.BufferAttribute(seed,3));
 const origin={value:new T.Vector3()},drift={value:new T.Vector2()},storm={value:0};
 const snowMat=new T.PointsMaterial({color:0xbecbd1,size:.046,transparent:true,opacity:.56,depthWrite:false});
 snowMat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{brookOrigin:origin,brookDrift:drift,brookSquall:storm,brookRoofs:{value:roofAtlas}});
  s.vertexShader='uniform vec3 brookOrigin; uniform vec2 brookDrift; uniform float brookSquall; uniform sampler2D brookRoofs; varying float vFlake;\n'+
   s.vertexShader.replace('#include <begin_vertex>',`
    vec3 span=vec3(21.,10.,21.);
    vec3 travel=vec3(brookDrift.x,-brookDrift.y,brookDrift.x*.29);
    vec3 transformed=brookOrigin+mod(position*span+travel-brookOrigin,span)-span*.5;
    vec3 roof=texture2D(brookRoofs,transformed.xz/184.+.5).rgb;
    float covered=step(.30,roof.r)*step(transformed.y,roof.b*22.-2.+.4);
    float border=length((transformed.xz-brookOrigin.xz)/10.5);
    vFlake=(1.-covered)*(1.-smoothstep(.77,1.,border))*(.45+.55*brookSquall);`);
  s.fragmentShader='varying float vFlake;\n'+s.fragmentShader.replace('#include <map_particle_fragment>',`
    #include <map_particle_fragment>
    diffuseColor.a*=vFlake*(1.-smoothstep(.18,.50,length(gl_PointCoord-.5)));`);
 };
 snowMat.customProgramCacheKey=()=> 'brook-field-snow';
 const snow=new T.Points(flakes,snowMat);snow.name='Icy Brook flurries';snow.frustumCulled=false;
 root.add(snow);

 const limit=80,plane=new T.PlaneGeometry(.25,.40);plane.rotateX(-Math.PI/2);
 const birth=new T.InstancedBufferAttribute(new Float32Array(limit),1);
 birth.setUsage(T.DynamicDrawUsage);plane.setAttribute('brookBirth',birth);
 const clock={value:0},ink=new T.MeshBasicMaterial({map:bootTexture(T),transparent:true,
  opacity:.65,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 ink.onBeforeCompile=s=>{
  s.uniforms.brookTime=clock;
  s.vertexShader='attribute float brookBirth; uniform float brookTime; varying float vTrack;\n'+
   s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vTrack=1.-smoothstep(24.,55.,brookTime-brookBirth);');
  s.fragmentShader='varying float vTrack;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.a*=vTrack;');
 };
 ink.customProgramCacheKey=()=> 'brook-boot-fade';
 const prints=new T.InstancedMesh(plane,ink,limit);
 prints.name='Icy Brook boot trail';prints.count=0;prints.frustumCulled=false;
 prints.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(prints);
 const foot=new T.Object3D(),normal=new T.Vector3(),up=new T.Vector3(0,1,0);
 let lastX=NaN,lastZ=NaN,next=0,side=1,lastPrint=-Infinity;
 function reset(){
  clock.value=0;drift.value.set(0,0);storm.value=0;snow.visible=false;
  next=0;prints.count=0;side=1;lastX=NaN;lastZ=NaN;lastPrint=-Infinity;
 }
 reset();
 return {reset,update(x,eyeY,z,dt,grounded){
  if(!(dt>0))return;
  clock.value+=dt;storm.value=squallAt(clock.value);
  drift.value.x+=dt*(.36+storm.value*2.9);drift.value.y+=dt*(.82+storm.value*.36);
  origin.value.set(x,eyeY+1.4,z);snow.visible=true;
  flakes.setDrawRange(0,48+Math.round(144*storm.value));
  if(clock.value-lastPrint>55)prints.count=0;
  const dx=x-lastX,dz=z-lastZ,distance=Math.hypot(dx,dz);
  if(!grounded||!Number.isFinite(distance)||distance>3.2){lastX=x;lastZ=z;return}
  if(distance<.78)return;
  lastX=x;lastZ=z;
  const surface=surfaceKind(x,z);
  if(surface!=='snow'&&surface!=='trail')return;
  const px=x+side*.105*dz/distance,pz=z-side*.105*dx/distance;
  if(inside(px,pz))return;
  normal.set(ground(px-.17,pz)-ground(px+.17,pz),.34,ground(px,pz-.17)-ground(px,pz+.17)).normalize();
  foot.position.set(px,ground(px,pz)+(surface==='trail'?.095:.067),pz);
  foot.quaternion.setFromUnitVectors(up,normal);foot.rotateY(Math.atan2(dx,dz)+side*.085);
  foot.updateMatrix();if(!prints.count)next=0;
  prints.setMatrixAt(next,foot.matrix);birth.setX(next,clock.value);
  prints.count=Math.min(limit,prints.count+1);next=(next+1)%limit;
  prints.instanceMatrix.needsUpdate=true;birth.needsUpdate=true;side=-side;lastPrint=clock.value;
 }};
}
