import {SPAWN,infectedSites,dist,structures,inside,region,ground,rng,clamp,surfaceKind,inRiver,inCrossing} from './land.mjs';
import {interactions,doors,itemById} from './place.mjs';
import {findPath,advancePath,clearSight,passable,moveActor,blockingDoor} from './nav.mjs';
const stride=(x,z)=>Math.hypot(x,z);
const face=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
export const MAX_MAG=7;
export const SAVE_VERSION=1;
const objectiveOrder=['fuel','fuse','relay','home'];
export const siteLocation={
 fuel:{x:36,z:17,title:'Brook Service',short:'Generator fuel'},
 fuse:{x:-53,z:-45,title:'Sawyer Cabin',short:'Relay fuse'},
 relay:{x:48,z:-51,title:'Signal Ridge',short:'Radio relay'},
 home:{x:-39,z:29,title:'Hemlock Lodge',short:'Return to shelter'}
};
export class Survival {
 constructor(seed=1312){
  this.seed=seed;this.random=rng(seed);this.time=0;this.state='playing';this.wave=1;
  this.player={...SPAWN,hp:100,stamina:100,winded:false,rounds:14,mag:MAX_MAG,firstaid:1,angle:Math.atan2(-7.8,-9),step:0,hurt:0,reload:0,attack:0,strike:0,moved:0};
  this.open=new Set();this.looted=new Set();this.inventory={fuel:false,fuse:false};this.enemySerial=0;
  this.enemies=[];this.bodies=[];this.fx=[];this.footprints=[];this.printSerial=0;this.messages=[];this.events=[];this.trace=[];
  this.noise=null;this.iceWarnAt=-90;this.staying=false;this.searching=null;this.relay=false;this.relayAt=0;this.jukebox=false;this.recordSide=0;this.kills=0;this.hitUntil=-1;this.shots=0;this.hits=0;this.searches=0;this.nextSpawn=42;this.spawnCycle=0;this.selection='fuel';this.warmth=100;this.transmitAt=null;this.bellAt=-100;this.weather=0;this.lastZone='';this.furthest=0;
  this.doorHits={};this.stats={doorsOpened:0,doorsBreached:0,detected:0,playerMetres:0,terrainLow:Infinity,terrainHigh:-Infinity};
  for(let i=0;i<9;i++)this.spawnEnemy(i);this.say('The emergency relay is down. The lodge trail chart marks two supplies.','story');
 }
 signal(type,data={}){this.events.push({type,...data});if(this.events.length>120)this.events.shift()}
 record(type,data={}){this.trace.push({t:+this.time.toFixed(2),type,...data});if(this.trace.length>300)this.trace.shift()}
 say(text,kind='info'){this.messages.unshift({text,kind,until:this.time+6});this.messages.length=Math.min(3,this.messages.length);this.signal('message',{text,kind})}
 spawnEnemy(index,alert=false){
  const base=infectedSites[index%infectedSites.length],angle=this.random()*Math.PI*2,offset=2+this.random()*4;
  let x=base[0],z=base[1];
  for(let j=0;j<12;j++){
   const a=angle+j*.53,tx=base[0]+Math.sin(a)*offset,tz=base[1]+Math.cos(a)*offset;
   if(passable(tx,tz,.37,this.open)&&!inside(tx,tz)&&dist({x:tx,z:tz},this.player)>9){x=tx;z=tz;break}
  }
  if(!passable(x,z,.37,this.open)||dist({x,z},this.player)<8)return null;
  const id=++this.enemySerial,e={id,x,z,homeX:x,homeZ:z,angle,step:0,speed:1.05+this.random()*.32,hp:2+(id%7===0?1:0),kind:id%5===0?'worker':id%3===0?'ranger':'town',mode:alert?'pursue':'idle',memory:alert?20:0,path:[],replan:this.random(),target:null,lastKnown:alert?{x:this.player.x,z:this.player.z}:null,idle:2+this.random()*5,hit:0,attack:0,doorBeat:0};
  this.enemies.push(e);this.record('spawn',{id,x:+x.toFixed(1),z:+z.toFixed(1)});return e;
 }
 get lanternCount(){return ['maple','juniper','farm'].filter(id=>this.looted.has('light-'+id)).length}
 get optionalRoute(){return !this.looted.has('storm-lamps')?'':this.lanternCount===3?'All three relief windows are lit':(3-this.lanternCount)+' unlit relief window'+(this.lanternCount===2?'':'s')+' on the chart'}
 stayBehind(){if(this.state!=='won')return false;this.staying=true;this.state='playing';this.say('The first truck leaves. The county is still on the air.','story');this.record('stayed-in-county');return true}
 get goal(){
  if(this.relay)return 'home';
  if(this.inventory.fuel&&this.inventory.fuse)return 'relay';
  if(!this.inventory[this.selection])return this.selection;
  return this.inventory.fuel?'fuse':'fuel';
 }
 selectGoal(id){if(!objectiveOrder.includes(id))return;if((id==='fuel'||id==='fuse')&&!this.inventory[id])this.selection=id}
 get objective(){if(this.staying)return 'Shelter the valley · wave '+this.wave;if(this.transmitAt!==null&&dist(this.player,siteLocation.relay)>13)return 'Return within range of the relay';if(this.transmitAt!==null)return 'Hold out for dispatch · '+Math.ceil(Math.max(0,this.transmitAt-this.time))+' s';return this.relay?'Return to Hemlock Lodge':this.inventory.fuel&&this.inventory.fuse?'Bring both parts to the ridge relay':'Find fuel and a relay fuse'}
 toggleDoor(id,force=false){
  const d=doors[id];if(!d)return false;
  if(this.open.has(id)){
   if(force||[this.player,...this.enemies].some(a=>Math.abs(a.x-d.x)<d.w/2+.32&&Math.abs(a.z-d.z)<.6))return false;
   this.open.delete(id);
  }else{this.open.add(id);if(force)this.stats.doorsBreached++;else this.stats.doorsOpened++}
  delete this.doorHits[id];this.signal('door',{id,open:this.open.has(id),force});this.record(force?'door-breached':'door',{id,open:this.open.has(id)});
  return true;
 }
 nearby(){
  const p=this.player,room=inside(p.x,p.z);
  let nearest=null,best=Infinity;
  for(const it of interactions){
   if((room?.id??null)!==it.building||it.kind==='pickup'&&!this.staying)continue;
   const d=dist(p,it);
   if(d>it.range)continue;
   const used=this.looted.has(it.id)||it.id==='relay'&&this.relay;
   const rank=d+(used?1:0)+(it.kind==='selector'&&!this.looted.has('frost-record')?.55:0);
   if(rank<best){nearest={...it,used,label:used?(it.id==='relay'?'Relay transmitting':it.kind==='wick'?'Relief window is lit':it.kind==='coffee'?'Thermos is empty':'Already collected'):it.id==='jukebox'&&this.jukebox?'Stop the jukebox':it.label};best=rank}
  }
  for(const door of Object.values(doors)){
   const d=dist(p,door);
   if(d<1.85&&d<best){best=d;nearest={kind:'door',id:door.id,label:(this.open.has(door.id)?'Close ':'Open ')+door.label+' door'}}
  }
  return nearest;
 }
 interact(){
  if(this.state!=='playing')return;
  const it=this.nearby();if(!it)return;
  if(it.kind==='door'){this.toggleDoor(it.id);return}
  if(it.used){this.say(it.label);return}
  if(it.kind==='jukebox'){this.jukebox=!this.jukebox;this.signal('jukebox',{on:this.jukebox});this.record('jukebox',{on:this.jukebox});this.say(this.jukebox?'The needle finds a slow winter waltz.':'The record spins down.');return}
  if(it.kind==='pickup'){this.staying=false;this.state='won';this.record('boarded-convoy');this.signal('end');return}
  if(it.kind==='lamps'){this.looted.add(it.id);this.say('Relief list: 22 and 14 Pine Lane, then Frost Farm. Leave a lamp in each front window.','story');this.record('storm-lamps');this.signal('loot');return}
  if(it.kind==='wick'){
   if(!this.looted.has('storm-lamps')){this.say('An empty lamp bracket. Bell & Sons supplied the relief crews.');return}
   this.looted.add(it.id);this.record('window-lit',{id:it.building});this.signal('wick');
   this.say(this.lanternCount===3?'Three windows glow across the snow. The relief route is marked.':this.lanternCount+' of 3 relief windows lit.','story');return
  }
  if(it.kind==='record'){this.looted.add(it.id);this.say('A red sleeve: Christmas Eve at Frost Farm. It fits the lodge jukebox.','story');this.signal('loot');this.record('record-found');return}
  if(it.kind==='selector'){if(!this.looted.has('frost-record')){this.say('One slot is empty. The handwritten label reads “Frost Farm”.');return}
   this.recordSide=1-this.recordSide;this.jukebox=true;this.signal('record-change');this.record('record-selected',{side:this.recordSide});this.say(this.recordSide?'Now playing: Christmas Eve at Frost Farm.':'Now playing: Hemlock Waltz.');return}
  if(it.kind==='chart'){this.signal('open-chart');this.record('chart-read');return}
  if(it.kind==='note'){this.say(it.note,'story');this.record('read',{id:it.id});return}
  if(it.kind==='ration'){this.looted.add(it.id);this.player.stamina=Math.min(100,this.player.stamina+40);this.warmth=Math.min(100,this.warmth+12);this.signal('loot');this.say('Maple sugar from the spring run. Your legs feel steadier.','story');this.record('maple-ration');return}
  if(it.kind==='coffee'){this.looted.add(it.id);this.warmth=Math.min(100,this.warmth+38);this.say('Still hot. You cup both hands around the enamel mug.');this.signal('loot');this.record('coffee');return}
  if(it.kind==='bell'){if(this.time-this.bellAt<8){this.say('The bell is still swinging.');return}this.bellAt=this.time;this.raiseNoise(48,it,7);this.signal('bell');this.say('The chapel bell rolls down the valley.');this.record('bell');return}
  if(it.kind==='relay'){
   if(this.transmitAt!==null){this.say('The set is warming up. Listen for dispatch.');return}
   if(!this.inventory.fuel||!this.inventory.fuse){this.say('Generator needs a fuel can and a ceramic fuse.');return}
   const inbound=this.spawnEnemy(7,true);if(inbound)this.record('relay-contact',{id:inbound.id});
   this.transmitAt=this.time+18;this.say('Generator running. Hold out until dispatch answers.','story');this.record('relay-start');this.signal('radio-start');this.raiseNoise(38,it,6);return;
  }
  if(it.kind!=='cache')return;
  if(it.id==='fuel'){this.takeCache(it);return}
  if(!this.searching){const t=it.id==='fuse'?1.25:it.id.includes('aid')?.82:1.05;this.searching={id:it.id,x:this.player.x,z:this.player.z,health:this.player.hp,finish:this.time+t,duration:t};this.record('search-start',{id:it.id});this.signal('rummage')}
 }
 takeCache(it){
  if(this.looted.has(it.id))return;this.looted.add(it.id);this.searches++;let found=[];
  for(const [key,v] of Object.entries(it.loot)){
   if(!v)continue;
   if(key==='fuel'||key==='fuse'){this.inventory[key]=true;found.push(siteLocation[key].short);this.signal('objective',{id:key})}
   if(key==='liner'){this.warmth=Math.min(100,this.warmth+16);found.push('Wool coat liner · reduces exposure')} 
   if(key==='rounds'){this.player.rounds+=v;found.push(v+' rounds')}
   if(key==='firstaid'){this.player.firstaid+=v;found.push(v+' dressing'+(v>1?'s':''))}
  }
  this.say(found.join('  ·  '),'loot');this.record('loot',{id:it.id});this.signal('loot');
 }
 reload(){
  const p=this.player;if(this.state!=='playing'||p.reload>0||p.mag>=MAX_MAG||p.rounds<=0)return false;
  p.reload=1.35;this.signal('reload');return true;
 }
 heal(){const p=this.player;if(this.state!=='playing'||p.hp>=99.95||p.firstaid<=0)return false;p.firstaid--;p.hp=Math.min(100,p.hp+44);this.say('Dressing applied.');this.signal('heal');return true}
 raiseNoise(radius,at=this.player,duration=2.3){if(this.noise&&this.noise.until>this.time&&this.noise.radius>radius)return;this.noise={x:at.x,z:at.z,radius,until:this.time+duration}}
 injureEnemy(e,amount){
  e.hp-=amount;e.hit=.24;e.mode='pursue';e.lastKnown={x:this.player.x,z:this.player.z};e.memory=15;
  if(e.hp>0)return;
  this.kills++;this.bodies.push({id:e.id,x:e.x,z:e.z,angle:e.angle,kind:e.kind,at:this.time});if(this.bodies.length>26)this.bodies.shift();
  this.signal('down');this.record('infected-down',{id:e.id});this.enemies=this.enemies.filter(a=>a!==e);
 }
 attack(target,melee=false){
  const p=this.player;if(this.state!=='playing'||p.attack>0||p.reload>0)return;
  if(target)p.angle=face(p,target);
  const dx=Math.sin(p.angle),dz=Math.cos(p.angle),range=melee?1.95:20;
  if(!melee&&p.mag===0){if(!this.reload()){p.attack=.38;this.signal('empty')}return}
  if(melee&&p.stamina<8)return;
  p.attackKind=melee?'melee':'shot';p.attack=melee?.52:.28;p.strike=melee?.28:.11;
  if(melee)p.stamina=Math.max(0,p.stamina-7);else{p.mag--;this.shots++}
  this.raiseNoise(melee?4.5:20);
  let victim=null,best=Infinity;const origin={x:p.x,z:p.z};
  for(const e of this.enemies){
   const ex=e.x-p.x,ez=e.z-p.z,along=ex*dx+ez*dz,side=Math.abs(ex*dz-ez*dx);
   if(along<-.1||along>range||side>(melee?.82:.48+along*.013)||along>=best)continue;
   const eye=Number.isFinite(target?.eye)?target.eye:ground(p.x,p.z)+1.52;
   let hitY=ground(e.x,e.z)+1.18;
   if(!melee&&Number.isFinite(target?.pitch)){
    const feet=ground(e.x,e.z),rise=Math.tan(target.pitch),impact=target.eye+rise*along;
    if(impact<feet+.12||impact>feet+1.81)continue;
    hitY=impact;
   }
   if(!clearSight(origin,e,this.open,eye,hitY,false))continue;
   victim=e;best=along;
  }
  let reach=range;
  if(victim)reach=Math.max(.15,best);
  else if(!melee){
   const eye=Number.isFinite(target?.eye)?target.eye:ground(p.x,p.z)+1.52,rise=Number.isFinite(target?.pitch)?Math.tan(target.pitch):0;
   let from=origin;
   for(let d=.45;d<=range;d+=.45){const to={x:p.x+dx*d,z:p.z+dz*d};if(!clearSight(from,to,this.open,eye+(d-.45)*rise,eye+d*rise,false)){reach=d;break}from=to}
  }
  if(victim){this.hitUntil=this.time+.19;this.injureEnemy(victim,melee?1:2);if(!melee)this.hits++}
  this.fx.push({kind:melee?'arc':'shot',x:p.x,z:p.z,ex:p.x+dx*reach,ez:p.z+dz*reach,angle:p.angle,life:melee?.19:.095,total:melee?.19:.095});
  this.signal(melee?'swing':'shot',{hit:!!victim});
 }
 updateEnemy(e,dt){
  const p=this.player,d=dist(e,p);
  e.hit=Math.max(0,e.hit-dt);e.attack=Math.max(0,e.attack-dt);e.doorBeat=Math.max(0,e.doorBeat-dt);
  e.replan-=dt;e.idle-=dt;e.memory=Math.max(0,e.memory-dt);
  const noise=this.noise,heard=noise&&this.time<noise.until&&dist(noise,e)<noise.radius;
  const range=(this.jukebox&&inside(p.x,p.z)?.id==='lodge'?9:11.5)*(1-this.weather*.13);
  const visible=d<range&&clearSight(e,p,this.open);
  if(visible||heard){
   if(e.mode!=='pursue'){this.stats.detected++;this.record('infected-alert',{id:e.id})}
   e.mode='pursue';e.memory=visible?12:10;const target=visible?p:noise;e.lastKnown={x:target.x,z:target.z};
  }
  if(e.mode==='pursue'&&e.memory<=0){e.mode='idle';e.path=[];e.idle=1.2}
  if(e.mode==='pursue'&&d<.95&&visible){
   e.angle=face(e,p);
   if(e.attack<=0&&e.hit<=0){e.attack=1.35;if(p.hurt<=0){p.hp=Math.max(0,p.hp-(e.kind==='worker'?13:10));p.hurt=.75;this.signal('hurt');this.record('hurt',{id:e.id,hp:p.hp})}}
   return;
  }
  if(e.hit>.07)return;
  if(e.mode==='pursue'&&e.replan<=0&&e.lastKnown){e.path=findPath(e,e.lastKnown);e.replan=.65+(e.id%5)*.08}
  else if(e.mode==='idle'&&e.idle<=0&&e.path.length===0){
   e.idle=4+this.random()*7;
   const aim={x:e.homeX+(this.random()-.5)*10,z:e.homeZ+(this.random()-.5)*10};if(passable(aim.x,aim.z,.37,this.open))e.path=findPath(e,aim);
  }
  advancePath(e,e.path,.25,.33);
  if(!e.path.length)return;
  const next=e.path[0],ang=face(e,next),speed=e.speed*(e.mode==='pursue'?1.35:.37);
  const sx=Math.sin(ang),sz=Math.cos(ang);
  const door=blockingDoor(e.x+sx*.51,e.z+sz*.51,this.open,.36);
  if(door){
   if(e.mode==='pursue'&&e.doorBeat<=0){e.doorBeat=.82;if(dist(p,door)<16)this.signal('door-thud',{distance:dist(p,door)});this.doorHits[door.id]=(this.doorHits[door.id]||0)+1;if(this.doorHits[door.id]>=4){this.toggleDoor(door.id,true);if(dist(p,door)<11)this.say('A door gives way.','warn')}}
   if(e.mode==='idle')e.path=[];return;
  }
  const oldX=e.x,oldZ=e.z;const stride=Math.min(speed*dt,dist(e,next));moveActor(e,sx*stride,sz*stride,this.open,.33,this.enemies,.47);
  if(stride>.008&&stride*.15>Math.hypot(e.x-oldX,e.z-oldZ)&&e.mode==='pursue'){
   const side=e.id%2?1:-1;moveActor(e,sz*stride*.59*side,-sx*stride*.59*side,this.open,.33,this.enemies,.47);
  }
  const travel=Math.hypot(e.x-oldX,e.z-oldZ);if(travel>.001&&e.mode==='pursue'&&Math.floor((e.step+travel*4)/3)!==Math.floor(e.step/3)&&surfaceKind(e.x,e.z)==='snow')this.print(e.x,e.z,ang,'infected');e.step+=travel*4;e.angle=ang;
 }
 print(x,z,angle,owner){
  this.footprints.push({x,z,angle,side:(++this.printSerial%2?1:-1),at:this.time,owner,serial:this.printSerial});if(this.footprints.length>160)this.footprints.shift()
 }
 tick(dt,input={}){
  if(this.state!=='playing')return;
  dt=clamp(dt,0,.1);this.time+=dt;const p=this.player;
  const room=inside(p.x,p.z);this.weather=clamp((Math.cos((this.time-110)*Math.PI/78)-.12)*1.18,0,1);
  const warmthRate=room?.id==='lodge'?2.7:room?.id==='diner'?.65:room?.id==='cabin'?.33:room?.id==='garage'?0:room ? .13:-.105-this.weather*.19;
  const oldWarmth=this.warmth;this.warmth=clamp(this.warmth+warmthRate*dt*(warmthRate<0&&this.looted.has('plow-blanket')?.55:1),0,100);
  if(oldWarmth>=25&&this.warmth<25)this.say('Hands going numb. Find shelter or hot coffee.','warn');
  if(this.warmth<=0)p.hp=Math.max(0,p.hp-dt*.26);
  if(this.transmitAt!==null&&dist(p,siteLocation.relay)>13)this.transmitAt+=dt;
  if(this.transmitAt!==null&&this.time>=this.transmitAt){this.transmitAt=null;this.relay=true;this.relayAt=this.time;this.say('Dispatch answers. Return to Hemlock Lodge for pickup.','story');this.signal('radio-reply');this.record('relay-on')}
  p.attack=Math.max(0,p.attack-dt);p.hurt=Math.max(0,p.hurt-dt);p.strike=Math.max(0,p.strike-dt);
  if(p.reload>0){p.reload-=dt;if(p.reload<=0){const n=Math.min(MAX_MAG-p.mag,p.rounds);p.mag+=n;p.rounds-=n;p.reload=0;this.signal('rack')}}
  let dx=input.dx||0,dz=input.dz||0,len=stride(dx,dz);if(len>1){dx/=len;dz/=len}
  if(p.stamina<=2)p.winded=true;
  if(p.winded&&p.stamina>=18)p.winded=false;
  const run=!!(input.sprint&&len>.1&&!p.winded),surface=surfaceKind(p.x,p.z);
  const slope=len>.01?Math.max(0,ground(p.x+dx*.7,p.z+dz*.7)-ground(p.x,p.z)):0;
  const speed=(run?5.75:3.55)*(surface==='snow'?.90:1)*(1-Math.min(.17,slope*.24));
  // Packed roads and planks stop immediately. At Lampwick the marked ice carries a short, controllable glide.
  const blend=surface==='ice'?1-Math.exp(-dt*(len>0?7:5)):1;
  p.vx=(p.vx||0)+(dx*speed-(p.vx||0))*blend;p.vz=(p.vz||0)+(dz*speed-(p.vz||0))*blend;
  p.stamina=clamp(p.stamina+(run?-13.5:this.warmth<25?4.5:9)*dt,0,100);
  const old={x:p.x,z:p.z};moveActor(p,p.vx*dt,p.vz*dt,this.open,.34,this.enemies);const moved=dist(old,p);
  if(len>.1&&moved<dt*.9&&this.time-this.iceWarnAt>8&&!inCrossing(p.z)&&inRiver(p.x+dx*.75,p.z+dz*.75)){
   this.iceWarnAt=this.time;this.say('Thin ice. Look for blue poles or a bridge.','warn');this.signal('ice-warning');this.record('thin-ice-warning')
  }
  p.moved=moved;p.step+=moved*3.5;this.stats.playerMetres+=moved;
  const height=ground(p.x,p.z);this.stats.terrainLow=Math.min(this.stats.terrainLow,height);this.stats.terrainHigh=Math.max(this.stats.terrainHigh,height);
  if(input.aim)p.angle=face(p,input.aim);else if(moved>.002)p.angle=Math.atan2(dx,dz);
  if(input.fire)this.attack(input.aim);if(input.melee)this.attack(input.aim,true);
  if(Math.floor(this.stats.playerMetres*1.65)!==Math.floor((this.stats.playerMetres-moved)*1.65)&&!inside(p.x,p.z)){
   if(surface!=='deck'&&surface!=='ice')this.print(p.x,p.z,Math.atan2(p.vx,p.vz),'player');
   if(run&&Math.floor(this.stats.playerMetres)%3===0)this.raiseNoise(6);
  }
  this.fx=this.fx.filter(f=>(f.life-=dt)>0);this.messages=this.messages.filter(m=>m.until>=this.time);
  const zone=region(p.x,p.z);if(zone!==this.lastZone){this.lastZone=zone;this.record('zone',{zone});this.signal('zone',{zone})}
  for(const e of this.enemies)this.updateEnemy(e,dt);
  if(this.searching){
   const s=this.searching;
   if(dist(s,p)>.68||p.hp<s.health-.01||p.attack>.01){this.searching=null;this.record('search-interrupted',{id:s.id});this.say('Search interrupted.')}
   else if(this.time>=s.finish){this.searching=null;this.takeCache(itemById[s.id])}
  }
  const wave=1+Math.min(5,Math.floor(this.time/95));if(wave>this.wave){this.record('wave',{wave});if(this.staying)this.say('Movement beyond the tree line. Wave '+wave+'.','warn')}this.wave=wave;
  if(this.time>=this.nextSpawn){this.nextSpawn=this.time+Math.max(19,42-this.wave*3);if(this.enemies.length<10+this.wave)this.spawnEnemy(9+this.spawnCycle++);}
  if(p.hp<=0){this.state='lost';this.record('lost');this.signal('end');return}
  if(this.relay&&!this.staying&&inside(p.x,p.z,.55)?.id==='lodge'){this.state='won';this.record('extracted');this.signal('end')}
 }
}
