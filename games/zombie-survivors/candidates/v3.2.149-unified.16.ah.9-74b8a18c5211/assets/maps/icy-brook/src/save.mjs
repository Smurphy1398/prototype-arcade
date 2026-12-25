import {Survival} from './survival.mjs';
import {doors,interactions} from './place.mjs';
import {inside,rng} from './land.mjs';
import {passable} from './nav.mjs';
const key='icy-brook:run:v1';
const finite=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi;
function validPoint(p){return p&&finite(p.x,-84,85)&&finite(p.z,-74,73)&&passable(p.x,p.z,.3)}
function restorePosition(data){
 const player=data.player;
 if(validPoint(player))return {x:player.x,z:player.z};
 if(data.mapRevision===2||!player||!finite(player.x,-83,84)||!finite(player.z,-73,72))return null;
 const room=inside(player.x,player.z)?.id;
 for(let ring=1;ring<=12;ring++)for(let i=0;i<32;i++){
  const angle=i*Math.PI/16,p={x:player.x+Math.sin(angle)*ring*.22,z:player.z+Math.cos(angle)*ring*.22};
  if(inside(p.x,p.z)?.id===room&&validPoint(p))return p;
 }
 return null;
}
export function serialize(g){
 return {schema:1,mapRevision:2,seed:g.seed,randomState:g.random.state(),doorHits:{...g.doorHits},noise:g.noise?{...g.noise}:null,at:new Date().toISOString(),time:g.time,player:{...g.player},open:[...g.open],looted:[...g.looted],inventory:{...g.inventory},enemies:g.enemies.map(e=>({...e,path:[],target:null})),bodies:g.bodies,serial:g.enemySerial,relay:g.relay,warmth:g.warmth,bellAt:g.bellAt,transmitAt:g.transmitAt,relayAt:g.relayAt,jukebox:g.jukebox,recordSide:g.recordSide,staying:g.staying,kills:g.kills,shots:g.shots,hits:g.hits,searches:g.searches,nextSpawn:g.nextSpawn,spawnCycle:g.spawnCycle,selection:g.selection,stats:g.stats};
}
export function restore(data){
 if(!data||data.schema!==1||!finite(data.time,0,1e7))return null;
 const position=restorePosition(data);if(!position)return null;
 const g=new Survival(Number.isInteger(data.seed)?data.seed:1312);
 for(const k of ['hp','stamina','mag','rounds','firstaid'])if(!finite(data.player[k],k==='hp'?0.01:0,k==='mag'?7:k==='hp'||k==='stamina'?100:10000))return null;
 Object.assign(g.player,data.player,position,{attack:0,strike:0,hurt:0,reload:0,moved:0});
 g.open=new Set((Array.isArray(data.open)?data.open:[]).filter(id=>doors[id]));
 g.looted=new Set((Array.isArray(data.looted)?data.looted:[]).filter(id=>interactions.some(i=>i.id===id)));
 g.inventory={fuel:g.looted.has('fuel'),fuse:g.looted.has('fuse')};
 g.relay=!!data.relay&&g.inventory.fuel&&g.inventory.fuse;g.staying=!!data.staying&&g.relay;g.jukebox=!!data.jukebox;g.recordSide=g.looted.has('frost-record')&&data.recordSide===1?1:0;
 for(const k of ['time','relayAt','kills','shots','hits','searches','nextSpawn','spawnCycle'])if(finite(data[k],0,1e7))g[k]=data[k];
 if(finite(data.warmth,0,100))g.warmth=data.warmth;
 if(finite(data.bellAt,-100,g.time))g.bellAt=data.bellAt;
 if(g.inventory.fuel&&g.inventory.fuse&&!g.relay&&finite(data.transmitAt,g.time,g.time+18.01))g.transmitAt=data.transmitAt;
 g.wave=1+Math.min(5,Math.floor(g.time/95));
 if(Number.isInteger(data.randomState)&&finite(data.randomState,0,4294967295))g.random=rng(data.randomState);
 for(const [id,hits] of Object.entries(data.doorHits||{})){
  if(doors[id]&&!g.open.has(id)&&Number.isInteger(hits)&&finite(hits,1,3))g.doorHits[id]=hits;
 }
 const noise=data.noise;
 if(noise&&finite(noise.until,g.time,g.time+7.01)&&Number.isFinite(noise.x)&&Number.isFinite(noise.z)&&finite(noise.radius,0,48))g.noise={...noise};
 g.selection=data.selection==='fuse'?'fuse':'fuel';
 if(Array.isArray(data.enemies))g.enemies=data.enemies.filter(e=>validPoint(e)&&finite(e.hp,1,3)&&finite(e.speed,.1,5)&&finite(e.id,1,1e7)).slice(0,32).map(e=>({...e,path:[],replan:0}));
 g.enemySerial=Math.max(data.serial||0,...g.enemies.map(e=>e.id));g.bodies=(Array.isArray(data.bodies)?data.bodies:[]).filter(validPoint).slice(-26);
 for(const k of Object.keys(g.stats))if(Number.isFinite(data.stats?.[k]))g.stats[k]=data.stats[k];
 g.messages=[];g.events=[];g.trace=[];g.say('Field log restored.');return g;
}
export function loadSaved(){try{return restore(JSON.parse(localStorage.getItem(key)))}catch{return null}}
export function storeSaved(g){try{localStorage.setItem(key,JSON.stringify(serialize(g)));return true}catch{return false}}

