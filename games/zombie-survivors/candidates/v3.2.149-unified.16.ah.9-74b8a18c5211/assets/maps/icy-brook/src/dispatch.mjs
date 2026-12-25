import {houseById,ground,clamp,reliefOffset} from './land.mjs';
import {itemById} from './place.mjs';

// The tower, ridge radio and relief receiver share one broadcast state in both cameras.
const ridge=houseById.lookout,lodge=houseById.lodge,radio=itemById.relay,phone=itemById.pickup;
export const dispatchLamps=[
 {id:'tower',x:55,z:-53,y:ground(55,-53)+8.57,room:null,size:.27,halo:.98},
 {id:'radio',x:radio.x+.47,z:radio.z+.37,y:ridge.y+1.42,room:'lookout',size:.074,halo:.24},
 {id:'phone',x:phone.x+.18,z:phone.z+.152,y:lodge.y+1.489,room:'lodge',size:.068,halo:.21},
 {id:'porch',x:lodge.x+lodge.door+.97,z:lodge.z+lodge.d/2+.304,y:lodge.y+2.32,room:null,size:.17,halo:.70}
];
// Three small lights reuse the dispatch geometry, halo texture and disposal.
for(const id of Object.keys(reliefOffset)){
 const h=houseById[id];
 dispatchLamps.push({id:'light-'+id,window:id,x:h.x+reliefOffset[id],y:h.y+1.22,z:h.z+h.d/2-.52,size:.19,halo:1.65});
}
export function lampState(lamp,game){
 if(lamp.window)return game.litWindows?.includes(lamp.window)?1:0;
 const warm=game.transmitAt!==null;
 if(!warm&&!game.relay)return 0;
 if(lamp.id==='porch'||lamp.id==='phone')return game.relay?.82+.16*Math.sin(game.time*2.4):0;
 if(lamp.id==='radio')return warm?.24+.75*(.5+.5*Math.sin(game.time*5.1)):.86;
 const phase=game.time%3.1;
 return clamp(1-Math.min(Math.abs(phase-.2),Math.abs(phase-.60))/.17,0,1);
}
// Native runs use the existing host search records for both supplies. Work at
// the radio and collection at the lodge require standing inside the proper room.
export function newFieldDispatch(){
 return {fuel:false,fuse:false,time:0,transmitAt:null,hold:0,relay:false,delivered:false,checkedIn:false,evacRequested:false,litWindows:[],coffeeTaken:false,bellAt:null,atRadio:false,atPhone:false};
}
// Read and use the delivered furnishings in the native county. The host owns
// aiming, ordinary use priority, health, inventory and the evacuation result.
export function useStoryObject(it,run,field,hasLamps){
 switch(it.kind){
 case 'chart':
  if(run.checkedIn)return 'County chart · Call at Orchard Road Refuge, then follow County Road 6 east to the landing zone.';
  if(run.relay)return 'County chart · Dispatch answered. Check in at the field phone in Hemlock Lodge.';
  if(run.fuel&&run.fuse)return 'County chart · Both parts found. Take the trail to Signal Ridge and hold the relay house.';
  return 'County chart · Fuel at Brook Service. Lineworker’s fuse at Sawyer Cabin. Bring both to Signal Ridge.';
 case 'note': return it.note;
 case 'coffee':
  if(run.coffeeTaken)return 'The Bluebird thermos is empty.';
  run.coffeeTaken=true;field.warmth=Math.min(100,field.warmth+38);
  return 'The last cup is still hot. Your hands warm around the enamel mug.';
 case 'bell':
  if(run.bellAt!==null&&run.time-run.bellAt<8)return 'The chapel bell is still swinging.';
  run.bellAt=run.time;return 'The bell rings out across the valley.';
 case 'wick':
  if(!hasLamps)return 'Empty lamp bracket. Bell & Sons supplied the storm lamps.';
  if(run.litWindows.includes(it.building))return 'The relief lamp is burning in this window.';
  run.litWindows.push(it.building);
  return run.litWindows.length===3?'All three relief windows are burning. The way home is marked.':
    run.litWindows.length+' of 3 relief windows lit. Mark 22 Pine Lane, 14 Pine Lane and Frost Farm.';
 default: return '';
 }
}
export function advanceFieldDispatch(run,dt,x,z,room,fuel,fuse){
 if(!(dt>0))return '';
 run.time+=dt;
 const atRadio=room==='lookout'&&Math.hypot(x-radio.x,z-radio.z)<=radio.range;
 const atPhone=room==='lodge'&&Math.hypot(x-phone.x,z-phone.z)<=phone.range;
 const enterRadio=atRadio&&!run.atRadio,enterPhone=atPhone&&!run.atPhone;
 run.atRadio=atRadio;run.atPhone=atPhone;
 const newFuel=fuel&&!run.fuel,newFuse=fuse&&!run.fuse;
 run.fuel||=!!fuel;run.fuse||=!!fuse;
 if(run.relay){
  if(enterPhone&&!run.delivered){run.checkedIn=true;return 'collect'}
  return '';
 }
 if(run.transmitAt!==null){
  if(room!=='lookout')return '';
  run.hold+=dt;
  if(run.hold>=18){run.relay=true;run.transmitAt=null;return 'answered'}
  return '';
 }
 if(atRadio&&run.fuel&&run.fuse){run.transmitAt=run.time;return 'start'}
 if(enterRadio)return !run.fuel&&!run.fuse?'missingBoth':run.fuel?'missingFuse':'missingFuel';
 if(newFuel||newFuse)return run.fuel&&run.fuse?'ready':newFuel?'fuel':'fuse';
 return '';
}
export function mountFieldDispatch(T,root){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=32;
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(16,16,0,16,16,16);
 g.addColorStop(0,'rgba(255,243,193,.90)');g.addColorStop(.28,'rgba(255,218,156,.36)');g.addColorStop(1,'rgba(255,200,140,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,32,32);
 const lights=new DispatchLights(T,root,new T.CanvasTexture(canvas),new T.SphereGeometry(.5,8,6));
 // Sprite's built-in quad is shared by the entire Three.js instance. The
 // county disposes its scene geometries at map exit, so give these halos their own.
 const quad=lights.lamps[0].halo.geometry.clone();
 for(const {halo} of lights.lamps)halo.geometry=quad;
 lights.update(newFieldDispatch());
 let next=0,stage='';
 return {update(run){
  const phase=run.relay?'on':run.transmitAt!==null?'starting':'off';
  const current=phase+':'+(run.litWindows?.length||0);
  if(current===stage&&(phase==='off'||(run.time<next&&run.time>=next-.1)))return;
  lights.update(run);stage=current;next=run.time+.1;
 }};
}
export class DispatchLights{
 constructor(T,scene,haloMap,geometry){
  this.lamps=dispatchLamps.map(lamp=>{
   const bulb=new T.Mesh(geometry,new T.MeshBasicMaterial());
   bulb.position.set(lamp.x,lamp.y,lamp.z);bulb.scale.set(lamp.size,lamp.size*1.20,lamp.size*.73);
   const halo=new T.Sprite(new T.SpriteMaterial({map:haloMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
   halo.position.copy(bulb.position);halo.position.z+=lamp.window ? .68 : .04;halo.scale.setScalar(lamp.halo);scene.add(bulb,halo);
   return {lamp,bulb,halo};
  });
 }
 update(game){
  for(const {lamp,bulb,halo} of this.lamps){
   const power=lampState(lamp,game);bulb.visible=halo.visible=power>.025;if(!bulb.visible)continue;
   const color=lamp.window?0xffc185:lamp.id==='tower'?0xf78868:game.relay?0xd6e9ac:0xffbf68;
   bulb.material.color.setHex(color).multiplyScalar(.52+.48*power);halo.material.color.setHex(color);halo.material.opacity=.64*power;
  }
 }
}
