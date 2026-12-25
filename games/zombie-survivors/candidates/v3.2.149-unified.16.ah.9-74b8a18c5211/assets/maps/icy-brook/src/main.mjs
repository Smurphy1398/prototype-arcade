import {drawBearing} from './bearing.mjs';
import {VERSION} from './release.mjs';
import {Survival,siteLocation} from './survival.mjs';
import {Renderer} from './render.mjs';
import {GroundView} from './ground-view.mjs';
import {BrookSound} from './sound.mjs';
import {drawChart} from './chart.mjs';
import {loadSaved,storeSaved} from './save.mjs';
import {unrotate} from './view.mjs';
import {inside,region,dist,ground} from './land.mjs';
const $=s=>document.getElementById(s),canvas=$('world'),rend=new Renderer(canvas),audio=new BrookSound();
const fp=new GroundView($('ground-view'));let view='trail',preference='ground',changing=false,drag=null,postcard=false,wasLocked=false,lastUnlock=-1000;
function choose(v){preference=v;$('ground-choice').setAttribute('aria-pressed',String(v==='ground'));$('trail-choice').setAttribute('aria-pressed',String(v==='trail'))}
$('ground-choice').onclick=()=>choose('ground');$('trail-choice').onclick=()=>choose('trail');
function displayView(){document.body.classList.toggle('postcard',postcard&&mode==='playing');fp.postcard=postcard;const groundMode=view==='ground'&&['playing','chart','pause','guide','end'].includes(mode);
 $('bearing').hidden=!groundMode||mode!=='playing';$('ground-view').hidden=!groundMode;canvas.hidden=groundMode;$('crosshair').hidden=!groundMode||mode!=='playing';
 $('look-hint').hidden=!groundMode||mode!=='playing'||document.pointerLockElement===$('ground-view')||game.time>22;
}
let trailPromise=null;
function prepareTrail(){if(!trailPromise)trailPromise=rend.init().catch(e=>{trailPromise=null;throw e});return trailPromise}
async function setView(v){
 if(changing)return;changing=true;
 try{if(v==='ground'){await fp.initialize();fp.reset(game)}else await prepareTrail();view=v}
 catch(e){if(v!=='ground')throw e;await prepareTrail();view='trail';game.say('Ground-level rendering unavailable. Trail view is active.')}
 finally{changing=false;displayView();if(view==='trail'){if(document.pointerLockElement)document.exitPointerLock();rend.focus(game.player.x,game.player.z,true)}}
}
let game=new Survival(),mode='title',guideFrom='title',saved=loadSaved(),last=performance.now(),lastHud=0,aiming=false,fire=false,mouse=null,prevTime=0;
const newFrameStats=()=>({count:0,wallSeconds:0,longestMs:0,over100ms:0,over250ms:0});
const keys=new Set();let presentation=newFrameStats(),droppedSeconds=0;let sampleTime=0,frameTimes=[],hudKey='';
const held=k=>keys.has(k);
function show(next){
 mode=next;keys.clear();fire=false;aiming=false;
 for(const id of ['cover','chart','guide','pause','end','hud'])$(id).hidden=id==='hud'?!['playing','chart'].includes(next):next!==(id==='cover'?'title':id);
 document.body.classList.toggle('playing',next==='playing');audio.volume(next==='playing');if(next==='playing')(view==='ground'?$('ground-view'):canvas).focus({preventScroll:true});
 if(next!=='playing'&&document.pointerLockElement)document.exitPointerLock();displayView();if(next==='chart')chart();if(next==='title')$('continue').hidden=!saved;
}
async function start(resume=false){
 if(changing)return;postcard=false;$('start').disabled=true;$('start').textContent='Entering town…';frameTimes.length=0;presentation=newFrameStats();droppedSeconds=0;game=resume?(loadSaved()||new Survival()):new Survival();if(!resume)game.events=[];
 audio.start().then(()=>audio.volume(true));try{await setView(preference)}catch(e){$('start').disabled=false;$('start').textContent='Try again';$('loading-error').hidden=false;$('loading-error').textContent='Could not open the county. '+e.message;return}$('loading-error').hidden=true;$('start').disabled=false;$('start').innerHTML='Enter Icy Brook <span>→</span>';rend.focus(game.player.x,game.player.z,true);hudKey='';last=performance.now();show('playing');hud(true);
}
function chart(){
 drawChart($('map'),game);$('chart-relief').textContent=game.optionalRoute;$('chart-relief').hidden=!game.optionalRoute;$('chart-targets').replaceChildren();
 for(const id of ['fuel','fuse']){const el=document.createElement('button');el.textContent=game.inventory[id]?'✓ '+siteLocation[id].short:siteLocation[id].short;el.disabled=game.inventory[id]||game.relay;el.classList.toggle('selected',game.goal===id);el.onclick=()=>{game.selectGoal(id);chart();hud(true)};$('chart-targets').append(el)}
}
const timeText=t=>{let mins=16*60+12+Math.floor(t/13);return String(Math.floor(mins/60)%24).padStart(2,'0')+':'+String(mins%60).padStart(2,'0')};
function hud(force=false){
 const p=game.player,room=inside(p.x,p.z),place=room?room.name.toLowerCase().replace(/\b\w/g,s=>s.toUpperCase()):region(p.x,p.z),site=siteLocation[game.goal],target=game.nearby();
 $('place-name').textContent=place;$('clock').textContent='Dec 24  ·  '+timeText(game.time);
 if(view==='ground')drawBearing($('bearing'),fp.yaw,p,site);$('mission').textContent=game.objective;$('track').textContent=game.staying?(game.optionalRoute||'Next pickup · lodge field phone'):site.title+'  ·  '+Math.round(dist(site,p))+' m';
 $('hurt-screen').style.opacity=String(Math.max(0,(p.hurt-.12)*.68));$('crosshair').classList.toggle('hit',game.hitUntil>game.time);$('hp-value').textContent=Math.ceil(p.hp);$('hp-bar').style.width=p.hp+'%';$('sp-bar').style.width=p.stamina+'%';$('sp-bar').style.backgroundColor=p.winded?'#ce9764':'';$('warmth').textContent=Math.round(game.warmth)+'% warmth';$('warmth').classList.toggle('chilled',game.warmth<25);$('mag').textContent=p.mag;$('reserve').textContent=p.rounds;
 $('medical').textContent=p.firstaid+' dressing'+(p.firstaid===1?'':'s')+'  ·  Q';$('action-hint').textContent=p.reload>0?'Reloading…':p.mag===0&&p.rounds===0?'F · crowbar':'R · reload';
 $('prompt').hidden=!target;if(target)$('prompt').lastElementChild.textContent=game.searching?'Searching… '+Math.min(100,Math.round((1-(game.searching.finish-game.time)/game.searching.duration)*100))+'%':target.label;
 const n=game.messages[0];$('notice').hidden=!n;if(n)$('notice').textContent=n.text;
}
function endGame(){
 const win=game.state==='won';$('keep-playing').hidden=!win;$('end-title').textContent=win?'The lights come home.':'Lost in the snow.';
 $('end-text').textContent=win?'Headlights turn into the lodge drive. This time, the radio answers.':'The relay falls silent. Another route through the woods is still out there.';
 $('end-stats').textContent=Math.floor(game.time/60)+'m '+Math.floor(game.time%60)+'s survived · '+game.kills+' infected stopped · '+game.searches+' caches searched'+(game.lanternCount?' · '+game.lanternCount+'/3 windows lit':'');
 saved=loadSaved();show('end');
}
$('start').onclick=()=>start();$('continue').onclick=()=>start(true);$('again').onclick=()=>start();$('keep-playing').onclick=()=>{if(game.stayBehind()){show('playing');hud(true)}};$('end-title-btn').onclick=()=>show('title');
$('guide-button').onclick=()=>{guideFrom='title';show('guide')};$('pause-guide').onclick=()=>{guideFrom='pause';show('guide')};$('close-guide').onclick=()=>show(guideFrom);
$('chart-key').onclick=()=>show('chart');$('close-chart').onclick=()=>show('playing');$('resume').onclick=()=>show('playing');
$('save').onclick=()=>{if(storeSaved(game)){saved=loadSaved();show('title')}else{$('save').textContent='Storage unavailable · return to game'}};
$('quality').onclick=()=>{fp.fixedQuality=!fp.fixedQuality;$('quality').textContent=fp.fixedQuality?'Resolution · full':'Resolution · adaptive'};
$('mute').onclick=()=>{audio.muted=!audio.muted;$('mute').textContent=audio.muted?'Sound off':'Sound on'};
document.addEventListener('keydown',e=>{
 const k=e.code;if(mode==='playing'&&k==='KeyH'&&!e.repeat){postcard=!postcard;displayView();return}if(mode==='playing'&&k==='KeyV'&&!e.repeat){setView(view==='ground'?'trail':'ground');return}if(mode==='playing'&&k==='KeyL'&&!e.repeat){fp.flash=!fp.flash;return}
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','Tab'].includes(k)&&mode==='playing')e.preventDefault();
 if(k==='Escape'){if(e.repeat||mode==='pause'&&performance.now()-lastUnlock<180)return;if(mode==='playing')show('pause');else if(mode==='chart'||mode==='pause')show('playing');else if(mode==='guide')show(guideFrom);return}
 if(k==='KeyM'&&(mode==='playing'||mode==='chart')){if(!e.repeat)show(mode==='playing'?'chart':'playing');return}
 if(mode!=='playing')return;keys.add(k);if(e.repeat)return;
 if(k==='KeyE')game.interact();if(k==='KeyR')game.reload();if(k==='KeyQ')game.heal();
 if(k==='KeyF'||k==='Space')game.attack(aimTarget(),true);if(k==='KeyJ')game.attack(aimTarget());
});
document.addEventListener('keyup',e=>keys.delete(e.code));
function aimTarget(){
 if(view==='ground')return fp.aim(game.player);
 if(mouse&&aiming)return rend.aim(mouse.x,mouse.y);
 const p=game.player,near=game.enemies.filter(e=>dist(p,e)<13).sort((a,b)=>dist(a,p)-dist(b,p))[0];return near||{x:p.x+Math.sin(p.angle)*7,z:p.z+Math.cos(p.angle)*7};
}
canvas.addEventListener('pointermove',e=>{if(mode!=='playing')return;mouse={x:e.clientX,y:e.clientY};aiming=true});
canvas.addEventListener('pointerdown',e=>{if(mode!=='playing')return;mouse={x:e.clientX,y:e.clientY};aiming=true;if(e.button===0){fire=true;game.attack(aimTarget());canvas.setPointerCapture(e.pointerId)}else if(e.button===2)game.attack(aimTarget(),true)});
const groundCanvas=$('ground-view');
groundCanvas.addEventListener('pointerdown',e=>{
 if(mode!=='playing')return;
 if(document.pointerLockElement!==groundCanvas&&e.pointerType!=='touch'){
  try{const pending=groundCanvas.requestPointerLock();if(pending?.catch)pending.catch(()=>{})}catch{}drag={x:e.clientX,y:e.clientY};return;
 }
 if(e.pointerType==='touch'){drag={x:e.clientX,y:e.clientY};groundCanvas.setPointerCapture(e.pointerId);return}
 if(e.button===0){fire=true;game.attack(aimTarget())}else if(e.button===2)game.attack(aimTarget(),true);
});
groundCanvas.addEventListener('pointermove',e=>{if(mode!=='playing')return;
 if(document.pointerLockElement===groundCanvas)fp.look(e.movementX,e.movementY);
 else if(drag){fp.look(e.clientX-drag.x,e.clientY-drag.y);drag={x:e.clientX,y:e.clientY}}
});
groundCanvas.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('pointerlockchange',()=>{const locked=document.pointerLockElement===groundCanvas;if(wasLocked&&!locked&&view==='ground'&&mode==='playing'){lastUnlock=performance.now();show('pause')}wasLocked=locked;displayView()});
window.addEventListener('pointerup',()=>{fire=false;drag=null});canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('wheel',e=>{if(mode!=='playing')return;e.preventDefault();rend.zoom=Math.min(1.46,Math.max(.75,rend.zoom-Math.sign(e.deltaY)*.09))},{passive:false});
window.addEventListener('blur',()=>{keys.clear();fire=false;if(mode==='playing')show('pause')});
window.addEventListener('resize',()=>{rend.resize();fp.resize();if(mode==='chart')chart()});
$('touchbar').hidden=!matchMedia('(pointer: coarse)').matches;
const touchKeys={left:'KeyA',up:'KeyW',down:'KeyS',right:'KeyD'};
for(const el of $('touchbar').children){
 const kind=el.dataset.touch;el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);if(touchKeys[kind])keys.add(touchKeys[kind]);else if(kind==='use')game.interact();else game.attack(aimTarget())});
 el.addEventListener('pointerup',()=>keys.delete(touchKeys[kind]));el.addEventListener('pointercancel',()=>keys.delete(touchKeys[kind]));
}
function tick(now){
 const raw=Math.max(0,(now-last)/1000),dt=Math.min(raw,.22);last=now;if(mode==='playing'&&raw>0){
  droppedSeconds+=Math.max(0,raw-dt);presentation.count++;presentation.wallSeconds+=raw;
  presentation.longestMs=Math.max(presentation.longestMs,raw*1000);if(raw>.1)presentation.over100ms++;if(raw>.25)presentation.over250ms++;
 }
 if(mode==='playing'){
  const right=Number(held('KeyD')||held('ArrowRight'))-Number(held('KeyA')||held('ArrowLeft'));
  const down=Number(held('KeyS')||held('ArrowDown'))-Number(held('KeyW')||held('ArrowUp'));
  let move=unrotate(right,down),aim=aiming?aimTarget():null;
  if(view==='ground'){
   const turn=Number(held('ArrowRight'))-Number(held('ArrowLeft'));fp.yaw-=turn*dt*1.72;
   fp.pitch=Math.min(1.08,Math.max(-1.22,fp.pitch+(Number(held('PageUp'))-Number(held('PageDown')))*dt*.98));
   move=fp.moveVector(Number(held('KeyD'))-Number(held('KeyA')),-down);aim=fp.aim(game.player);
  }
  const input={...move,sprint:held('ShiftLeft')||held('ShiftRight'),aim,fire};
  const sub=Math.max(1,Math.ceil(dt/.026));for(let i=0;i<sub;i++)game.tick(dt/sub,input);
  for(const e of game.events){audio.event(e);if(e.type==='open-chart')show('chart')}game.events.length=0;audio.update(game,true);
  if(now-lastHud>90){hud();displayView();lastHud=now}
  if(game.state!=='playing')endGame();
  if(raw<.5){frameTimes.push(raw*1000);if(frameTimes.length>600)frameTimes.shift()}
 }else audio.update(game,false);
 if(mode==='title'&&$('cover-art').hidden)rend.draw(game,dt,mode);else if(mode==='playing'||(mode==='end'&&prevTime!==game.time)){if(view==='ground')fp.draw(game,dt);else rend.draw(game,dt,mode)}prevTime=game.time;
 requestAnimationFrame(tick);
}
// Read-only observers used by the standalone evidence recorder. All input still enters through ordinary controls.
Object.defineProperty(window,'icyBrookAudioTrack',{value:()=>audio.captureTrack()});
Object.defineProperty(window,'icyBrookStatus',{value:()=>({mode,view,postcard,firstPerson:view==='ground'?{renderer:fp.gpu,flashlight:!!fp.flash,fixedResolution:!!fp.fixedQuality,yaw:fp.yaw,pitch:fp.pitch,resolutionScale:fp.pixelRatio,...fp.metrics}:null,version:VERSION,sourceCommit:globalThis.ICY_COMMIT||null,time:game.time,player:{...game.player},zone:region(game.player.x,game.player.z),room:inside(game.player.x,game.player.z)?.id||null,height:ground(game.player.x,game.player.z),open:[...game.open],looted:[...game.looted],nearby:game.nearby(),goal:game.goal,warmth:game.warmth,staying:game.staying,transmitAt:game.transmitAt,regionWeather:game.weather,searching:game.searching?.id||null,relay:game.relay,jukebox:game.jukebox,recordSide:game.recordSide,lanterns:game.lanternCount,kills:game.kills,shots:game.shots,hits:game.hits,state:game.state,stats:{...game.stats},enemies:game.enemies.map(e=>({id:e.id,x:e.x,z:e.z,mode:e.mode,hp:e.hp,screen:rend.screen(e.x,e.z)})),trace:game.trace.map(e=>({...e})),render:{...rend.metrics},frameMs:frameTimes.slice(),presentation:{...presentation},droppedSeconds})});
$('version').textContent='Prototype '+VERSION+(window.ICY_COMMIT?' · '+window.ICY_COMMIT.slice(0,8):' · local source');show('title');
$('cover-art').onerror=()=>{$('cover-art').hidden=true;prepareTrail().then(()=>rend.focus(-38,30,true)).catch(()=>{})};
$('start').disabled=false;$('start').innerHTML='Enter Icy Brook <span>→</span>';requestAnimationFrame(tick);
