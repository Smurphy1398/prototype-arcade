import {houseById,dist,inside,clamp,surfaceKind} from './land.mjs';
export class BrookSound{
 constructor(){this.ctx=null;this.muted=false;this.note=0;this.nextNote=0;this.nextStep=0;this.nextCreak=14;this.wind=null;this.nextGrowl=2}
 async start(){
  try{
   if(!this.ctx){
    this.ctx=new AudioContext();const c=this.ctx;
    this.master=c.createGain();this.master.gain.value=.48;this.master.connect(c.destination);
    this.generator=c.createGain();this.generator.gain.value=0;this.generator.connect(this.master);
    const motor=c.createOscillator(),harmonic=c.createOscillator();motor.frequency.value=47;motor.type='triangle';harmonic.frequency.value=94.6;harmonic.type='sine';
    const overtone=c.createGain();overtone.gain.value=.21;motor.connect(this.generator);harmonic.connect(overtone);overtone.connect(this.generator);motor.start();harmonic.start();
    this.music=c.createGain();this.music.gain.value=0;this.music.connect(this.master);
    const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const data=b.getChannelData(0);let last=0,seed=129;
    for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;last=.87*last+.13*(seed/2147483648-1);data[i]=last}
    this.buffer=b;const src=c.createBufferSource();src.buffer=b;src.loop=true;
    this.windFilter=c.createBiquadFilter();this.windFilter.type='lowpass';this.windFilter.frequency.value=1060;
    this.wind=c.createGain();this.wind.gain.value=.12;src.connect(this.windFilter);this.windFilter.connect(this.wind);this.wind.connect(this.master);src.start();
   }
   if(this.ctx.state==='suspended')await this.ctx.resume();
  }catch{this.ctx=null}
 }
 captureTrack(){if(!this.ctx)return null;if(!this.output){this.output=this.ctx.createMediaStreamDestination();this.master.connect(this.output)}return this.output.stream.getAudioTracks()[0]?.clone()||null}
 volume(on){if(this.ctx)this.master.gain.setTargetAtTime(on&&!this.muted?.48:0,this.ctx.currentTime,.08)}
 tone(hz,duration,volume,wave='sine',end=hz,bus=null,delay=0){
  if(!this.ctx)return;const c=this.ctx,t=c.currentTime+delay,o=c.createOscillator(),amp=c.createGain();
  o.type=wave;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(Math.max(10,end),t+duration);
  amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),t+.012);amp.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(amp);amp.connect(bus||this.master);o.start(t);o.stop(t+duration+.02);
 }
 noise(hz,vol,duration){
  if(!this.ctx)return;const c=this.ctx,t=c.currentTime,o=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();o.buffer=this.buffer;f.type='bandpass';f.frequency.value=hz;f.Q.value=.9;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(f);f.connect(g);g.connect(this.master);o.start(t,.35);o.stop(t+duration);
 }
 event(e){
  if(e.type==='shot'){this.noise(1850,2.5,.19);this.tone(152,.14,.42,'triangle',38);if(e.hit)this.tone(270,.06,.08,'triangle',115)}
  if(e.type==='swing')this.noise(940,.8,.18);
  if(e.type==='hurt'){this.tone(124,.19,.25,'sawtooth',60);this.noise(650,.7,.19)}
  if(e.type==='ice-warning'){this.tone(1240,.16,.085,'triangle',410);this.noise(2150,.53,.22)}
  if(e.type==='door-thud'){this.tone(102,.185,.19/(1+e.distance*.12),'triangle',48);this.noise(380,.20/(1+e.distance*.15),.18)}
  if(e.type==='door'){this.tone(e.open?185:128,e.force?.38:.18,.085,'triangle',e.open?130:62);this.noise(510,.45,.14)}
  if(e.type==='reload'||e.type==='rack')this.noise(e.type==='rack'?2400:1500,.95,.11);
  if(e.type==='loot'||e.type==='heal')this.noise(1850,.56,.25);
  if(e.type==='radio-start'){this.noise(1150,.24,.43);this.tone(97,.41,.13,'triangle',47)}
  if(e.type==='radio-reply'){this.noise(1440,.29,.52);for(const [i,hz] of [796,597,796].entries())this.tone(hz,.13,.10,'sine',hz,null,.19+i*.18)}
  if(e.type==='objective'){this.tone(436,.32,.14,'sine');this.tone(654,.38,.12,'sine',654,null,.16)}
  if(e.type==='record-change'){this.note=0;this.nextNote=0;this.noise(900,.29,.25)}
  if(e.type==='rummage'){this.noise(1080,.34,.24);this.tone(187,.12,.035,'triangle',136)}
  if(e.type==='wick')this.noise(1900,.6,.27);
  if(e.type==='bell')for(const [hz,v] of [[196,.20],[394,.11],[529,.062],[823,.026]]){this.tone(hz,3.25,v,'sine');this.tone(hz,2.65,v*.50,'sine',hz*.999,null,.88)}
  if(e.type==='empty')this.noise(2100,.65,.045);
 }
 update(game,active){
  if(!this.ctx)return;const c=this.ctx,p=game.player,room=inside(p.x,p.z),now=c.currentTime;
  const indoors=!!room;
  const motor=active&&(game.transmitAt!==null||game.relay)?clamp(1-dist(p,houseById.lookout)/19,0,1):0;
  this.generator.gain.setTargetAtTime(motor*.088*(room&&room.id!=='lookout'?.20:1),now,.30);
  if(active&&now>this.nextGrowl){const nearest=game.enemies.filter(e=>e.mode==='pursue').sort((a,b)=>dist(a,p)-dist(b,p))[0];const d=nearest?dist(nearest,p):30;
   if(d<12){const v=.072*(1-d/15),hz=69+(nearest.id%6)*7;this.tone(hz,.57,v,'sawtooth',hz*.78);this.tone(hz*1.51,.45,v*.44,'triangle',hz*1.31,null,.07);this.noise(430,v*3,.28);this.nextGrowl=now+2.45+nearest.id%3*.71}else this.nextGrowl=now+.8}
  this.wind.gain.setTargetAtTime(active?(indoors?.032:.10+.16*game.weather+.025*Math.sin(now*.13)):0,now,.4);
  this.windFilter.frequency.setTargetAtTime(indoors?430:1050+290*Math.sin(now*.08),now,.5);
  const d=dist(p,houseById.lodge),amount=active&&game.jukebox?clamp(1-d/23,0,1)*(room?.id==='lodge'?1:.4):0;
  this.music.gain.setTargetAtTime(amount,now,.21);
  if(active&&p.moved>.001&&now>=this.nextStep){const s=surfaceKind(p.x,p.z);this.nextStep=now+(p.moved>.09?.29:.36);this.noise(s==='deck'?420:s==='floor'?570:s==='ice'?2450:s==='road'?900:1500,s==='deck'?.38:indoors?.19:.29,.105);if(s==='deck')this.tone(95,.12,.04,'triangle',67)}
  if(active&&!indoors&&now>this.nextCreak){this.nextCreak=now+18+Math.sin(now)*4;this.tone(375,.64,.021,'triangle',220)}
  if(!game.jukebox||!active){this.nextNote=now;this.note=0;return}
  if(now>=this.nextNote){this.nextNote=now+(game.recordSide?.285:.34);
   const melody=game.recordSide?[72,69,67,64,67,69,71,67,64,62,64,67,69,72,74,76,74,72,67,69,64,62,64,60]:[67,71,74,76,74,71,69,72,76,77,76,72,66,69,72,74,72,69,67,71,74,79,74,71];
   const k=this.note++%melody.length,hz=440*2**((melody[k]-69)/12);
   this.tone(hz,.59,.16,'triangle',hz*.999,this.music);this.tone(hz*2,.29,.035,'sine',hz*2,this.music);
   if(k%3===0){const bass=(game.recordSide?[48,48,43,43,45,41,43,48]:[43,43,48,48,50,50,43,43])[Math.floor(k/3)];this.tone(440*2**((bass-69)/12),.78,.19,'sine',440*2**((bass-69)/12),this.music)}
  }
 }
}
