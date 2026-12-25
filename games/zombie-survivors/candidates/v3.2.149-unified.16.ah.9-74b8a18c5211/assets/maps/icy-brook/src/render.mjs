import {ground,structures,creekX,crossings,dist,inside,clamp,region,rng,reliefOffset} from './land.mjs';
import {dispatchLamps,lampState} from './dispatch.mjs';
import {props,interactions} from './place.mjs';
import {iso,depth,SKY,UP,COS,SIN,worldAt,ellipse,polygon,polyline,glow} from './view.mjs';
import {shell,buildingHeight,floorAndBack,lowWalls} from './buildings.mjs';
import {drawProp,drawActor} from './objects.mjs';
import {terrainAtlas,bridgeRail} from './terrain-art.mjs';
const loadImage=url=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Image failed '+url));im.src=url});
async function loadWinter(){
 const embedded=globalThis.ICY_PACKED_ART; const url=embedded?null:new URL('../art/winter/manifest.json',import.meta.url); const list=embedded||await(await fetch(url)).json(),assets=new Map();
 for(const asset of list.assets){
  const tiles=await Promise.all(asset.sprites.map(async s=>({...s,image:await loadImage(s.inline||new URL(s.file,url))})));
  assets.set(asset.id,tiles);
 }
 return (c,id,variant,u,v,scale)=>{const tiles=assets.get(id);if(!tiles)return false;const t=tiles[variant%tiles.length];c.drawImage(t.image,u-t.ox*scale,v-t.oy*scale,t.w/t.ppm*scale,t.h/t.ppm*scale);return true;};
}
function sprite(u,v,left,top,right,bottom,paint,ppm=32){
 const canvas=document.createElement('canvas');canvas.width=Math.ceil((right-left)*ppm);canvas.height=Math.ceil((bottom-top)*ppm);
 const c=canvas.getContext('2d');c.setTransform(ppm,0,0,ppm,(-u-left)*ppm,(-v-top)*ppm);c.lineJoin='round';c.lineCap='round';paint(c);
 return {canvas,x:u+left,y:v+top,w:canvas.width/ppm,h:canvas.height/ppm};
}
const stamp=(c,s)=>c.drawImage(s.canvas,s.x,s.y,s.w,s.h);
export class Renderer{
 constructor(canvas){
  this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.cam={u:0,v:0};this.zoom=1;this.weatherTime=0;this.metrics={frames:0,frameMs:0,objects:0};this.ready=false;
  this.resize();const random=rng(61029);this.snow=Array.from({length:110},()=>[random(),random(),random(),random()]);this.cache=new Map();
 }
 async init(){
  this.art=await loadWinter();this.land=terrainAtlas();this.houses=new Map();
  for(const h of structures){
   const [u,v]=iso(h.x,h.z,h.y),a=(h.w*COS+h.d*SIN)/2+2.2,b=(h.w*SIN+h.d*COS)/2*SKY;
   const exterior=[false,true].map(open=>sprite(u,v,-a,-b-(buildingHeight(h)+4)*UP-1,a,b+2.4,c=>shell(c,h,open,this.art)));
   this.houses.set(h.id,{h,u,v,dep:depth(h.x,h.z)+.5*(h.w*SIN+h.d*COS),ext:exterior,
    floor:[false,true].map(open=>sprite(u,v,-a,-b-3.2,a,b+1.2,c=>floorAndBack(c,h,open))),
    rim:[false,true].map(open=>sprite(u,v,-a,-b-1.1,a,b+1.5,c=>lowWalls(c,h,open)))});
  }
  this.staticProps=props.map(p=>{
   const y=ground(p.x,p.z),[u,v]=iso(p.x,p.z,y);
   const key=p.tree?p.type+'-'+p.seed+'-'+p.h.toFixed(1):p.id;
   // Sprites with different world anchors share the same bitmap and local offsets.
   let local=this.cache.get(key);
   if(!local){const a=p.tree?p.h*.63+1:Math.max(1.45,(p.w*COS+p.d*SIN)/2+.95),b=p.tree?.6:Math.max(.9,(p.w*SIN+p.d*COS)/2*SKY+.6);
    const s=sprite(u,v,-a,-p.h*1.13-b-1.2,a,b+.61,c=>drawProp(c,p,this.art),p.tree?21:35);
    local={...s,x:s.x-u,y:s.y-v};this.cache.set(key,local);
   }
   return {p,u,v,dep:depth(p.x,p.z)+(p.tree?0:p.d*.15),spr:{...local,x:u+local.x,y:v+local.y}};
  });
  this.ready=true;
 }
 resize(){
  this.w=window.innerWidth;this.h=window.innerHeight;this.dpr=Math.min(1.6,window.devicePixelRatio||1);
  this.canvas.width=Math.round(this.w*this.dpr);this.canvas.height=Math.round(this.h*this.dpr);
 }
 get scale(){return clamp(Math.min(this.w/45,this.h/28),15.5,30)*this.zoom}
 focus(x,z,instant=false,dt=.016){const [u,v]=iso(x,z,ground(x,z));const s=instant?1:1-Math.exp(-dt*6.5);this.cam.u+=(u-this.cam.u)*s;this.cam.v+=(v-1-this.cam.v)*s}
 screen(x,z,y=ground(x,z)){const [u,v]=iso(x,z,y);return {x:(u-this.cam.u)*this.scale+this.w*.5,y:(v-this.cam.v)*this.scale+this.h*.52}}
 aim(x,y){return worldAt((x-this.w*.5)/this.scale+this.cam.u,(y-this.h*.52)/this.scale+this.cam.v)}
 draw(game,dt,mode){
  if(!this.ready)return;const start=performance.now(),c=this.ctx,p=game.player,w=this.w,h=this.h,s=this.scale;
  this.weatherTime+=Math.min(dt,.08);const now=this.weatherTime;
  if(mode==='title')this.focus(-38.2+Math.sin(now*.039)*2.5,29.9+Math.cos(now*.031)*1.1,false,dt);
  else this.focus(p.x,p.z,false,dt);
  const dpr=this.dpr;c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#adbec6';c.fillRect(0,0,w,h);
  c.translate(w*.5,h*.52);c.scale(s,s);c.translate(-this.cam.u,-this.cam.v);c.lineCap='round';c.lineJoin='round';
  const ua=this.cam.u-w*.5/s,ub=ua+w/s,va=this.cam.v-h*.52/s,vb=va+h/s;
  const visible=(u,v,margin)=>u>ua-margin&&u<ub+margin&&v>va-margin&&v<vb+margin;
  const at=this.land,cutL=Math.max(ua,at.l),cutR=Math.min(ub,at.r),cutT=Math.max(va,at.t),cutB=Math.min(vb,at.b);
  if(cutR>cutL&&cutB>cutT)c.drawImage(at.canvas,(cutL-at.l)*at.scale,(cutT-at.t)*at.scale,(cutR-cutL)*at.scale,(cutB-cutT)*at.scale,cutL,cutT,cutR-cutL,cutB-cutT);
  const [pu,pv]=iso(p.x,p.z,ground(p.x,p.z)),pd=depth(p.x,p.z),room=inside(p.x,p.z);
  const queue=[];const enqueue=(d,fn)=>queue.push({d,fn});
  for(const f of game.footprints){const q=iso(f.x,f.z,ground(f.x,f.z));if(!visible(...q,1))continue;const alpha=.26*Math.max(0,1-(game.time-f.at)/100);ellipse(c,q[0]+f.side*.105,q[1],.11,.057,'rgba(77,100,114,'+alpha+')',-.4)}
  for(const b of game.bodies){const q=iso(b.x,b.z,ground(b.x,b.z));if(!visible(...q,2))continue;ellipse(c,q[0]+.16,q[1],.7,.28,'rgba(70,77,85,.40)',-.32);ellipse(c,q[0]-.13,q[1]-.08,.37,.17,b.kind==='ranger'?'#66776e':'#797783',-.40);ellipse(c,q[0]+.26,q[1]-.18,.13,.11,'#9ca59a')}
  const onGroundGlow=[];
  for(const sp of this.staticProps){
   const {p:o,u,v,dep,spr}=sp;if(!visible(u,v,Math.max(2.8,o.h+1)))continue;
   if(o.building&&room?.id!==o.building)continue;
   if(o.building&&o.type==='rug')continue;
   if(!o.building){
    const extent=o.tree?o.h*.29:o.w*.48,op=o.tree?.13:.16;
    ellipse(c,u+extent*.42,v+.12,Math.max(.18,extent),Math.max(.09,o.tree?.39:o.d*.24),'rgba(68,92,111,'+op+')',.2);
    if(o.type==='lamp')onGroundGlow.push([u,v,1.5]);
   }
   let faded=false;if(o.tree&&dep>pd&&Math.abs(u-pu)<o.w*.51&&pv-.8>v-o.h*.91&&pv-.8<v+.20)faded=true;
   enqueue(dep,()=>{if(faded)c.globalAlpha=.40;stamp(c,spr);c.globalAlpha=1});
  }
  for(const [u,v,radius] of onGroundGlow)glow(c,u,v,radius,'rgba(244,201,128,.26)','rgba(244,201,128,0)');
  for(const {h:b,u,v,dep,ext,floor,rim} of this.houses.values()){
   if(!visible(u,v,15))continue;const opened=game.open.has(b.id);
   if(room?.id===b.id&&mode!=='title'){
    stamp(c,floor[+game.open.has(b.id+'-rear')]);
    for(const sp of this.staticProps)if(sp.p.building===b.id&&sp.p.type==='rug')stamp(c,sp.spr);
    enqueue(dep+.1,()=>stamp(c,rim[+opened]));
   }else{
    ellipse(c,u+.78,v+.54,b.w*.54,b.d*.27,'rgba(70,94,108,.14)',.22);
    const extSprite=ext[+opened];
    const behind=mode!=='title'&&pd<dep&&pu>extSprite.x+.7&&pu<extSprite.x+extSprite.w-.7&&pv-.8< v+1&&pv-.8>v-buildingHeight(b)*UP-2.5&&dist(p,b)<13;
    enqueue(dep,()=>{if(behind)c.globalAlpha=.42;stamp(c,extSprite);c.globalAlpha=1});
   }
  }
  for(const b of crossings){
   if(b.id==='ford')continue;
   for(const side of [-1,1]){
    const x=creekX(b.z),z=b.z+side*(b.half-.14);
    if(visible(...iso(x,z,ground(x,z)),11))enqueue(depth(x,z),()=>bridgeRail(c,b,side));
   }
  }
  for(const id of ['maple','juniper','farm']){
   if(!game.looted.has('light-'+id))continue;const b=this.houses.get(id).h,x=b.x+reliefOffset[id],z=b.z+b.d/2+.04;
   const [u,v]=iso(x,z,b.y+1.3);if(visible(u,v,2))enqueue(depth(b.x,b.z)+.5*(b.w*SIN+b.d*COS)+.02,()=>{glow(c,u,v,1.42,'rgba(255,192,98,.72)','rgba(255,173,67,0)');ellipse(c,u,v,.09,.16,'#ffe5a4')});
  }
  for(const lamp of dispatchLamps){
   if(lamp.room&&room?.id!==lamp.room)continue;
   const intensity=lampState(lamp,game);if(intensity<.05)continue;
   const [u,v]=iso(lamp.x,lamp.z,lamp.y);if(!visible(u,v,1.7))continue;
   const colour=lamp.id==='tower'?'226,119,91':game.relay?'229,232,157':'245,181,95';
   const sort=lamp.id==='porch'?depth(lamp.x,lamp.z)+2:depth(lamp.x,lamp.z)+.55;
   enqueue(sort,()=>{glow(c,u,v,lamp.halo,'rgba('+colour+','+(intensity*.68)+')','rgba('+colour+',0)');ellipse(c,u,v,lamp.size*.36,lamp.size*.54,'rgb('+colour+')')});
  }
  for(const e of [...game.enemies,...(mode==='title'?[]:[p])]){
   if(mode==='title'&&dist(e,{x:-36,z:32})<15)continue;
   const q=iso(e.x,e.z,ground(e.x,e.z));if(!visible(...q,2))continue;
   const inner=inside(e.x,e.z);if(e!==p&&inner&&inner.id!==room?.id)continue;
   enqueue(depth(e.x,e.z),()=>{ellipse(c,q[0]+.05,q[1]+.03,.40,.16,'rgba(60,77,88,.27)');drawActor(c,e,e===p,now)});
  }
  queue.sort((a,b)=>a.d-b.d);for(const q of queue)q.fn();
  for(const f of game.fx){
   const a=iso(f.x,f.z,ground(f.x,f.z)+1.1),b=iso(f.ex,f.ez,ground(f.ex,f.ez)+.9);
   if(f.kind==='shot'){polyline(c,[a,b],'rgba(255,223,156,'+(f.life/f.total*.85)+')',.056);glow(c,...a,.63,'rgba(255,218,127,.80)','rgba(255,218,127,0)')}
   else{c.strokeStyle='rgba(245,224,177,.7)';c.lineWidth=.09;c.beginPath();c.arc(a[0],a[1],.94,-1.3,.80);c.stroke()}
  }
  c.setTransform(dpr,0,0,dpr,0,0);
  // Cold blue shadows and a warm strip of late-afternoon light.
  const sky=c.createLinearGradient(0,0,w*.3,h);sky.addColorStop(0,'rgba(225,213,185,.10)');sky.addColorStop(.55,'rgba(154,179,192,.015)');sky.addColorStop(1,'rgba(75,94,120,.12)');c.fillStyle=sky;c.fillRect(0,0,w,h);
  const vignette=c.createRadialGradient(w*.51,h*.49,Math.min(w,h)*.25,w*.5,h*.50,Math.max(w,h)*.67);vignette.addColorStop(0,'rgba(18,38,51,0)');vignette.addColorStop(1,'rgba(19,38,51,.27)');c.fillStyle=vignette;c.fillRect(0,0,w,h);
  if(!room||mode==='title'){
   if(game.weather>.2){c.fillStyle='rgba(202,216,221,'+(game.weather*.14)+')';c.fillRect(0,0,w,h)}
   for(const [x,y,d,speed] of this.snow){
    const xx=((x*w+now*(6+d*16)+(1-Math.cos((now-110)*Math.PI/78))*26+10*Math.sin(now*.19+y*49)-this.cam.u*(2+d))%(w+10)+w+10)%(w+10)-5;
    const yy=((y*h+now*(13+speed*23)-this.cam.v*1.5)%(h+8)+h+8)%(h+8)-4;
    ellipse(c,xx,yy,.48+d*1.05,.55+d*1.10,'rgba(246,249,242,'+(.25+d*.42)+')');
   }
  }
  if(p.hurt>.38&&mode==='playing'){c.fillStyle='rgba(148,45,40,'+((p.hurt-.38)*.40)+')';c.fillRect(0,0,w,h)}
  this.metrics.frames++;this.metrics.frameMs+=(performance.now()-start-this.metrics.frameMs)*.05;this.metrics.objects=queue.length;
 }
}
