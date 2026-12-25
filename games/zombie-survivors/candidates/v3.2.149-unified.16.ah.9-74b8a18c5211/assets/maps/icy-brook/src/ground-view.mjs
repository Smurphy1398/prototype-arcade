import {loadThree} from './mesh-kit.mjs';
import {DispatchLights} from './dispatch.mjs';
import {mountCounty} from './county.mjs';
import {InfectedModels} from './infected-models.mjs';
import {WinterEffects} from './winter-effects.mjs';
import {ground,inside,dist,houseById,rng,clamp,reliefOffset} from './land.mjs';
export class GroundView{
 constructor(canvas){this.canvas=canvas;this.yaw=Math.PI;this.pitch=-.025;this.flash=false;this.ready=false;this.first=true;this.actors=new Map();this.corpses=new Map();this.metrics={frames:0,frameMs:0,calls:0,triangles:0};this.pixelRatio=1;this.lastRatioChange=0;}
 async initialize(){
  if(this.ready)return;if(this.promise)return this.promise;
  this.promise=this.create().catch(e=>{this.promise=null;throw e});return this.promise;
 }
 async create(){
  const T=this.T=await loadThree();this.renderer=new T.WebGLRenderer({canvas:this.canvas,antialias:true,alpha:false,powerPreference:'low-power',preserveDrawingBuffer:false});
  this.renderer.outputEncoding=T.sRGBEncoding;this.renderer.setClearColor('#c8d1d2');this.scene=new T.Scene();this.scene.fog=new T.Fog(0xc5d1d0,27,109);
  this.camera=new T.PerspectiveCamera(70,1,.075,240);this.camera.rotation.order='YXZ';this.scene.add(this.camera);
  const hemi=new T.HemisphereLight(0xbccfe3,0x898e9a,.78);this.ambientLight=hemi;this.scene.add(hemi);
  const sun=new T.DirectionalLight(0xffe4bf,.70);sun.position.set(-75,38,-39);this.winterSun=sun;this.scene.add(sun);
  this.county=await mountCounty(T,this.scene);this.kit=this.county.kit;this.infectedModels=new InfectedModels(this.kit);this.sky=this.county.sky;
  this.materials=new Map();
  this.glowTexture=this.createHalo();this.winterEffects=new WinterEffects(T,this.scene,this.glowTexture);
  this.dispatch=new DispatchLights(T,this.scene,this.glowTexture,this.kit.geos.soft);this.halos=[];
  for(const [x,z,h,size,col] of [[-43.4,25.1,1.04,2.2,'#eeb06c'],[-38.6,25.1,1.3,1.25,'#e9b76e'],[-43,34.18,1.62,.9,'#f4c684'],[24,-4.85,1.7,.7,'#ecb281']]){
   const m=new T.SpriteMaterial({map:this.glowTexture,color:col,transparent:true,depthWrite:false,opacity:.52,blending:T.AdditiveBlending});const sp=new T.Sprite(m);sp.position.set(x,ground(x,z)+h,z);sp.scale.set(size,size,1);this.scene.add(sp);this.halos.push(sp);
  }
  this.reliefWindows=[];
  for(const id of ['maple','juniper','farm']){
   const h=houseById[id],x=h.x+reliefOffset[id],z=h.z+h.d/2-.52,yy=h.y+1.22;
   const bulb=new T.Mesh(this.kit.geos.soft,new T.MeshBasicMaterial({color:0xffca7e}));bulb.position.set(x,yy,z);bulb.scale.set(.19,.36,.17);
   const halo=new T.Sprite(new T.SpriteMaterial({map:this.glowTexture,color:0xffb96e,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.88}));
   halo.position.set(x,yy+.13,z+.68);halo.scale.set(1.7,1.65,1);
   this.scene.add(bulb,halo);this.reliefWindows.push({id,bulb,halo});
  }
  this.firelight=new T.PointLight(0xffb46c,1.08,10,1.4);this.firelight.position.set(-43.4,houseById.lodge.y+1.4,25.6);this.scene.add(this.firelight);
  this.torch=new T.SpotLight(0xffe8be,0,20,.48,.62,1);this.target=new T.Object3D();this.scene.add(this.torch,this.target);this.torch.target=this.target;
  this.weapon=this.makeHands();this.camera.add(this.weapon);
  this.snow=this.makeSnow();this.scene.add(this.snow);this.resize();this.ready=true;
  const gl=this.renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info');this.gpu=dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
  if(/swiftshader|llvmpipe|software rasterizer/i.test(this.gpu)){this.pixelRatio=.68;this.resize()}
 }
 createHalo(){
  const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,248,220,.92)');g.addColorStop(.17,'rgba(255,221,164,.49)');g.addColorStop(.50,'rgba(255,196,119,.15)');g.addColorStop(1,'rgba(255,170,90,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);return new this.T.CanvasTexture(c);
 }
 makeSnow(){
  const T=this.T,g=new T.BufferGeometry(),pos=[],rand=rng(9911);
  for(let i=0;i<500;i++)pos.push((rand()-.5)*24,rand()*12,(rand()-.5)*24);
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  const mat=new T.PointsMaterial({color:'#e9eee7',size:.037,transparent:true,opacity:.75,depthWrite:false});
  const points=new T.Points(g,mat);points.frustumCulled=false;this.initialSnow=Float32Array.from(pos);return points;
 }
 material(color){if(!this.materials.has(color))this.materials.set(color,new this.T.MeshLambertMaterial({color:new this.T.Color(color).convertSRGBToLinear()}));return this.materials.get(color)}
 part(parent,type,x,y,z,w,h,d,col){
  const m=new this.T.Mesh(this.kit.geos[type],this.material(col));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
 }
 makeHands(){
  const T=this.T,parent=new T.Group(),arm=new T.Group();parent.add(arm);arm.position.set(.188,-.185,-.50);arm.scale.setScalar(.68);
  this.part(arm,'soft',.075,-.14,.26,.17,.20,.48,'#957757').rotation.x=-.38;
  this.part(arm,'soft',-.15,-.16,.27,.16,.19,.43,'#9b815e').rotation.set(-.36,-.38,.22);
  for(const side of [-1,1])this.part(arm,'round',side*.083,-.085,.145,.145,.07,.16,'#5b665d').rotation.x=1.12;
  for(let i=0;i<3;i++)this.part(arm,'soft',-.016,.023-i*.032,.008,.112,.043,.064,'#5f6c60').rotation.z=-.18;
  this.part(arm,'soft',.02,.01,.017,.13,.12,.18,'#4c5e57');
  this.part(arm,'soft',-.07,-.04,.08,.15,.12,.21,'#53685f').rotation.y=-.42;
  this.part(arm,'box',.011,.024,-.015,.073,.16,.075,'#4b5555').rotation.x=.18;
  this.part(arm,'box',.01,.105,-.078,.076,.084,.27,'#536367');this.part(arm,'box',.01,.148,-.066,.070,.02,.27,'#718083');
  this.part(arm,'box',.01,.167,-.198,.013,.025,.018,'#d4bd8f');
  for(const side of [-1,1]){
   this.part(arm,'box',.01+side*.033,.147,-.015,.012,.016,.056,'#475658');
   this.part(arm,'box',.01+side*.037,.114,-.061,.009,.023,.075,'#465357');
  }
  this.bar=new T.Group();this.bar.position.set(.18,-.26,-.40);parent.add(this.bar);
  const crook=(a,b,r,col)=>{const av=new T.Vector3(...a),bv=new T.Vector3(...b),v=bv.clone().sub(av),m=this.part(this.bar,'pipe',...(av.clone().add(bv).multiplyScalar(.5).toArray()),r,v.length(),r,col);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())};
  crook([.025,-.03,.09],[-.048,.17,-.22],.028,'#84574e');crook([-.048,.17,-.22],[-.066,.195,-.245],.029,'#89908a');crook([-.066,.195,-.245],[-.081,.163,-.264],.025,'#a4aba0');
  this.part(this.bar,'soft',.02,-.03,.05,.10,.10,.15,'#51645a');this.part(this.bar,'soft',.08,-.092,.18,.13,.14,.29,'#9e815d');this.bar.visible=false;
  const flash=this.part(arm,'blob',.01,.109,-.30,.13,.13,.23,'#f8db88');flash.visible=false;this.muzzle=flash;this.gunArm=arm;return parent;
 }
 makeInfected(e){const actor=this.infectedModels.actor(e.kind);this.scene.add(actor.group);return actor}
 updateActors(game){
  const live=new Set(game.enemies.map(e=>e.id));
  for(const [id,a] of this.actors)if(!live.has(id)){this.scene.remove(a.group);this.actors.delete(id);const body=game.bodies.find(b=>b.id===id);if(body){a.group.rotation.set(Math.PI/2,0,body.angle);a.group.position.set(body.x,ground(body.x,body.z)+.20,body.z);this.scene.add(a.group);this.corpses.set(id,a.group)}}
  for(const [id,g] of this.corpses)if(!game.bodies.some(b=>b.id===id)){this.scene.remove(g);this.corpses.delete(id)}
  for(const body of game.bodies){
   if(this.corpses.has(body.id)||dist(body,game.player)>30)continue;
   const a=this.makeInfected(body);a.close.visible=true;a.far.visible=false;a.group.rotation.set(Math.PI/2,0,body.angle);
   a.group.position.set(body.x,ground(body.x,body.z)+.20,body.z);this.corpses.set(body.id,a.group);
  }
  for(const e of game.enemies){
   if(dist(e,game.player)>60){const a=this.actors.get(e.id);if(a)a.group.visible=false;continue}
   if(!this.actors.has(e.id))this.actors.set(e.id,this.makeInfected(e));const a=this.actors.get(e.id);a.group.visible=true;
   const close=dist(e,game.player)<21;a.close.visible=close;a.far.visible=!close;
   const s=Math.sin(e.step),yl=ground(e.x,e.z);a.group.position.set(e.x,yl+Math.abs(s)*.035,e.z);a.group.rotation.set(e.hit*.35,e.angle,0);
   if(!close){a.far.rotation.z=.045*s;continue}
   a.head.rotation.x=-.08+.05*Math.sin(e.step*.8);a.head.rotation.z=.09*Math.sin(e.id*.95);
   a.arms[0].rotation.x=e.mode==='pursue'?-.81+s*.22:-.24+s*.26;a.arms[1].rotation.x=e.mode==='pursue'?-.62-s*.29:-.19-s*.28;
   if(e.attack>1.0)a.arms[e.id%2].rotation.x-=.76*Math.sin((1.35-e.attack)/.35*Math.PI);
   a.legs[0].rotation.x=s*.47;a.legs[1].rotation.x=-s*.47;
  }
 }
 resize(){if(!this.renderer)return;this.width=window.innerWidth;this.height=window.innerHeight;
  this.renderer.setPixelRatio(this.pixelRatio);this.renderer.setSize(this.width,this.height,false);this.camera.aspect=this.width/this.height;this.camera.updateProjectionMatrix();
 }
 moveVector(right,forward){return {dx:-Math.cos(this.yaw)*right+Math.sin(this.yaw)*forward,dz:Math.cos(this.yaw)*forward+Math.sin(this.yaw)*right}}
 look(dx,dy){this.yaw-=dx*.0028;this.pitch=clamp(this.pitch-dy*.0024,-1.22,1.08)}
 aim(player,range=17){return {x:player.x+Math.sin(this.yaw)*range,z:player.z+Math.cos(this.yaw)*range,pitch:this.pitch,eye:this.eye||ground(player.x,player.z)+1.57}}
 reset(game){this.lastRatioChange=game.time;this.first=true;this.yaw=game.player.angle;this.pitch=-.035;for(const a of this.actors.values())this.scene.remove(a.group);this.actors.clear();for(const a of this.corpses.values())this.scene.remove(a);this.corpses.clear()}
 draw(game,dt){
  if(!this.ready)return;const t0=performance.now(),p=game.player,now=game.time,px=p.x,pz=p.z,base=ground(px,pz),bob=p.moved>.001?Math.sin(p.step*1.06)*.022:0;
  if(this.first){this.eye=base+1.57;this.first=false}this.eye+=(base+1.57+bob-this.eye)*Math.min(1,dt*21);
  this.camera.position.set(px,this.eye,pz);this.camera.rotation.set(this.pitch,this.yaw+Math.PI,0,'YXZ');
  // Three cameras look toward -Z; +yaw here maps to the simulation's +X heading.
  const fx=Math.sin(this.yaw),fz=Math.cos(this.yaw);const room=inside(px,pz);this.county.update(px,pz,fx,fz,game.open,dt,room?45:80);
  this.updateActors(game);this.winterEffects.draw(game);this.dispatch.update(game);
  this.sky.position.copy(this.camera.position);
  this.snow.visible=!room;
  for(const q of this.reliefWindows){q.bulb.visible=q.halo.visible=game.looted.has('light-'+q.id)}
  const gust=game.weather||0,dusk=clamp(now/1250,0,1);this.scene.fog.far=109-gust*43-dusk*15;
  this.scene.fog.color.setRGB(.556-dusk*.17,.64-dusk*.20,.66-dusk*.17);this.scene.fog.near=27-gust*12;this.ambientLight.intensity=.74-dusk*.20;this.winterSun.intensity=.74-dusk*.38-gust*.13;
  const uniforms=this.sky.material.uniforms;uniforms.top.value.setRGB(.102-dusk*.061,.186-dusk*.094,.305-dusk*.13);uniforms.horizon.value.setRGB(.66-dusk*.28,.591-dusk*.31,.556-dusk*.21);
  this.snow.material.opacity=.73+gust*.22;this.snow.material.size=.037+gust*.022;
  if(!room){const a=this.snow.geometry.attributes.position;for(let i=0;i<a.count;i++){const j=i*3;a.array[j]=px+((this.initialSnow[j]+now*.36+(1-Math.cos((now-110)*Math.PI/78))*3.7-px+12000)%24)-12;a.array[j+1]=this.eye+((this.initialSnow[j+1]-now*.89-this.eye+12000)%12)-3;a.array[j+2]=pz+((this.initialSnow[j+2]+now*.11-pz+12000)%24)-12}a.needsUpdate=true}
  this.torch.position.set(px+.08,this.eye-.22,pz);this.target.position.set(px+fx*8,this.eye+Math.tan(this.pitch)*8-.18,pz+fz*8);this.torch.intensity=this.flash?2.35:0;
  this.gunArm.position.y=-.188+bob*.46-Math.sin(clamp(p.reload/1.35,0,1)*Math.PI)*.24;
  this.gunArm.position.z=-.50+(p.strike>0&&p.attack<.31?.048:0);this.gunArm.rotation.z=Math.sin(clamp(p.reload/1.35,0,1)*Math.PI)*.57;
  const swing=p.attackKind==='melee'&&p.attack>.09;this.bar.visible=swing;this.gunArm.visible=!swing;
  if(swing){const phase=clamp((.52-p.attack)/.43,0,1);this.bar.rotation.set(-.8+Math.sin(phase*Math.PI)*.95,.28-Math.sin(phase*Math.PI)*1.08,.39-Math.sin(phase*Math.PI)*.65)}
  const recordFace=this.kit.modelMaterials['phonograph-face'];if(recordFace)recordFace.color.setScalar(game.jukebox?.99:.74);
  this.muzzle.visible=p.attackKind==='shot'&&p.strike>.077;
  this.intervalEMA=(this.intervalEMA||.035)*.965+dt*.035;
  this.firelight.intensity=.76+.07*Math.sin(now*4.3);
  const full=this.postcard||this.fixedQuality;
  if(full&&!this.showingFull){this.savedRatio=this.pixelRatio;this.pixelRatio=1;this.resize()}
  if(!full&&this.showingFull){this.pixelRatio=this.savedRatio??1;this.resize()}
  this.showingFull=full;
  this.weapon.visible=!this.postcard;this.renderer.render(this.scene,this.camera);this.metrics.frames++;this.metrics.updatedBatches=this.kit.lastCull?.rebuilt||0;this.metrics.uploadedInstances=this.kit.lastCull?.uploadedInstances||0;this.metrics.calls=this.renderer.info.render.calls;this.metrics.triangles=this.renderer.info.render.triangles;this.metrics.frameMs+=(performance.now()-t0-this.metrics.frameMs)*.05;
  if(!full&&this.metrics.frames>90&&now-this.lastRatioChange>4&&(this.intervalEMA>.047&&this.pixelRatio>.56||this.intervalEMA<.022&&this.pixelRatio<.99)){this.pixelRatio=clamp(this.pixelRatio+(this.intervalEMA>.047?-.10:.05),.55,1);this.lastRatioChange=now;this.resize()}
 }
}
