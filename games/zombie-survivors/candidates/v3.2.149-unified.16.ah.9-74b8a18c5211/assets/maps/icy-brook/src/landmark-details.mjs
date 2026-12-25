// Details stay inside existing building envelopes, over already-solid pump islands or above head height.
import {rng,ground} from './land.mjs';
export function dressLandmark(k,h,hh){
 const {x,z,w,d,y}=h,l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2;
 const snow='#e4e9e4',timber='#79604a',trim='#ccc5a8',steel='#728184',red='#985947';
 const box=(xx,yy,zz,ww,ht,dd,col)=>k.box(xx,y+yy,zz,ww,ht,dd,col);
 const beam=(a,b,c,e,f,g,s,col)=>k.beam(a,y+b,c,e,y+f,g,s,col);
 const gable=(xx,zz,ww,dd,high,rise,roof)=>{
  const slope=Math.atan2(rise,ww*.5),len=Math.hypot(ww*.5,rise);
  for(const side of [-1,1]){
   k.add('box',xx+side*ww*.25,y+high+rise*.5,zz,len+.14,.12,dd,roof,0,0,-side*slope);
   k.add('box',xx+side*ww*.25,y+high+rise*.5+.085,zz,len+.16,.075,dd+.08,snow,0,0,-side*slope)
  }
 };
 // Each front window has a sill with frost; some homes still carry their storm shutters.
 if(['home','farm','cabin'].includes(h.type)){
  const entry=x+h.door,spans=[[l+.48,entry-1.44],[entry+1.44,r-.48]];
  for(const [a,bb] of spans){const width=bb-a;if(width<1.15)continue;const n=width>5.2?2:1;
   for(let i=0;i<n;i++){
    const mid=a+width*(i+.5)/n,sw=Math.min(width/n-.40,1.64);
    for(const s of [-1,1]){
     const sx=mid+s*(sw/2+.20);box(sx,.99,f+.17,.27,1.19,.056,h.id==='maple'?'#4a666b':h.id==='farm'?'#6d6654':'#687a6a');
     for(let a=0;a<5;a++)box(sx,1.13+a*.17,f+.21,.23,.035,.05,'#8a9484')
    }
    box(mid,.93,f+.22,sw+.30,.093,.31,timber);box(mid+.035,1.013,f+.23,sw+.22,.043,.27,snow);
   }
  }
 }
 if(h.id==='lodge'){
  // Dry-laid hearth stones, mantle and stockings give the ranger room a lived-in focal point.
  const hx=x-4.4,hz=z-3.9,stoneRandom=rng(17421),stones=['#8e8d7d','#9d9782','#837e71','#a59a83'];
  for(let row=0;row<6;row++)for(let n=0;n<7;n++){
   const xx=hx+(n-3)*.342+(row%2?.075:-.06),sy=.12+row*.235;
   if(row<4&&Math.abs(xx-hx)<.82)continue;
   k.add('soft',xx,y+sy+.18,hz+.708,.45+stoneRandom()*.06,.32,.20,stones[(row+n)%4],0,stoneRandom()*.15,stoneRandom()*.09)
  }
  box(hx,1.66,hz+.09,2.97,.18,1.75,'#795f49');
  for(const side of [-1,1]){
   const xx=hx+side*.97;box(xx,1.46,hz+.99,.22,.16,.095,'#d6cfb5');
   k.add('soft',xx,y+1.31,hz+.99,.19,.36,.10,'#a36151');k.add('soft',xx+.075,y+1.16,hz+1.00,.29,.16,.12,'#ad6853');
  }
  for(const i of [-1,0,1]){k.add('round',hx+i*.26,y+.30,hz+.68,.24,.64,.24,'#5d5548',Math.PI/2,.18*i);k.glow(hx+i*.28,y+.42,hz+.82,.24,.08,.12,'#cd924d')}
  for(const s of [-1,1]){
   k.add('soft',x-4.5+s*.85,y+.80,z+.05,.55,.43,.36,s===1?'#c09b74':'#a4695b',-.27,0,s*.15);
  }
  const rr=rng(151);for(const side of [-1,1])for(let i=0;i<4;i++){
   const xx=x+side*(w/2-.35),zz=f+1.54;
   box(xx,.10+i*.145,zz,.44+rr()*.08,.16,.44+i*.02,i%2?'#87897b':'#969384');
  }
  for(const xx of [l+.33,r-.33]){beam(xx,2.31,f+1.54,xx+(xx<x?.70:-.70),2.70,f+1.54,.16,timber);beam(xx,2.29,f+1.54,xx,2.64,f+.90,.15,timber)}
  // A small steep peak over the entrance distinguishes the lodge from the cottages.
  box(x+h.door+.97,2.16,f+.19,.28,.39,.18,'#566c60');box(x+h.door+.97,2.22,f+.292,.19,.22,.025,'#9d9c7e');
  const cx=x+h.door;gable(cx,f+.7,4.3,2.05,2.82,1.12,'#51625c');
  k.label('WARMING ROOM',cx-2.25,y+1.66,f+.20,1.83,.52,'#455c54','#f0dbb1','PLOW LINERS · WEST END OF RTE 6');
  k.label('COUNTY 6 EVAC',x+4.70,y+2.38,f-.18,2.03,.47,'#4e6355','#f1e1bf','RADIO AT ORCHARD REFUGE  ·  SOUTHWEST',Math.PI);
  k.label('SIGNAL RIDGE SERVICE',x+2.6,y+1.85,b+.19,2.40,.73,'#d5ceb5','#3c514a','FUEL · BROOK SERVICE   /   FUSE · SAWYER CABIN');
  beam(cx-2.05,2.89,f+1.78,cx,3.90,f+1.78,.16,timber);beam(cx,3.90,f+1.78,cx+2.05,2.89,f+1.78,.16,timber);
  beam(cx,2.86,f+1.78,cx,3.90,f+1.78,.12,timber);
  for(const side of [-1,1])for(let i=0;i<3;i++){const xx=x+side*(w*.34+i*.27);box(xx,2.28,f+.18,.14,.33,.13,'#739184')}
 }else if(h.id==='sugar'){
  // Long steam monitor and cooling louvers above the main ridge, visible from Sugarbush Cut.
  box(x-.52,hh+1.40,z,4.38,1.19,1.34,'#766c58');
  for(const side of [-1,1])for(let i=0;i<6;i++)box(x-.52,hh+1.84+i*.115,z+side*.687,4.04,.052,.075,'#a59a7f');
  for(const side of [-1,1]){
   k.add('box',x-.52,y+hh+2.73,z+side*.43,4.69,.115,.96,'#697776',side*.27);
   k.add('box',x-.52,y+hh+2.80,z+side*.43,4.72,.071,.99,snow,side*.27);
  }
  const stackX=x-3.09,stackZ=z-1.42;
  k.add('round',stackX,y+3.08,stackZ,.25,5.52,.25,'#5e6665');k.add('round',stackX,y+5.76,stackZ,.35,.12,.35,'#788282');
  k.label('FROST SUGARHOUSE',x-.92,y+2.65,f+.19,3.93,.49,'#78664e','#f2ddae','SUGAR BUSH · SINCE 1932');
 }else if(h.id==='maple'||h.id==='farm'){
  const xx=x+(h.id==='maple'?-1.20:.75),ww=h.id==='farm'?3.1:2.3,zz=z+d*.28,base=hh+.67;
  box(xx,base,zz,ww,.82,1.35,h.id==='maple'?'#8297a0':'#995e50');gable(xx,zz,ww+.27,1.76,base+.82,.67,h.roof);
  box(xx,base+.18,zz+.69,ww*.54,.49,.067,'#607883');box(xx,base+.14,zz+.74,ww*.58,.055,.10,trim);box(xx,base+.17,zz+.75,.055,.51,.055,trim);
 }else if(h.id==='juniper'){
  for(let i=0;i<3;i++){k.add('box',r+.19,y+1.15+i*.31,z+.90,.08,.16,1.75,'#90745b',i*.14,0,0)}
  box(l+.31,.09,f-.42,.13,hh,.13,'#849293');k.add('pipe',l+.27,y+.19,f-.17,.14,.49,.14,steel,Math.PI/2);
 }else if(h.id==='cottage'){
  gable(x+h.door,f+.72,3.48,1.71,2.79,.82,'#62736f');
  box(l+.05,1.21,z-1.47,.11,1.30,.45,'#93866f');
 }else if(h.id==='cabin'){
  for(let n=0;n<9;n++)for(const side of [-1,1]){
   k.add('round',x+side*(w/2-.16),y+.25+n*.32,f+.105,.28,.23,.28,'#9d8468',Math.PI/2);
  }
  box(l+.75,.10,b+.45,1.1,1.02,.65,'#816c53');k.label('LINEMAN',l+.75,y+.77,b+.80,.83,.26,'#796b53','#eddebd');
 }else if(h.id==='diner'){
  for(const level of [.43,.57,2.44,3.78]){box(x,level,f+.16,w+.03,.055,.09,steel);box(l-.145,level,z,.078,.055,d,steel)}
  box(x+.70,hh+.62,z+.30,4.62,.86,.21,'#447478');
  k.label('BLUEBIRD',x+.70,y+hh+1.08,z+.423,4.39,.72,'#396c72','#fae2b3');
  for(const s of [-1,1])beam(x+.70+s*1.73,hh+.15,z+.24,x+.70+s*1.73,hh+.76,z+.27,.076,steel);
  for(let i=0;i<6;i++){const xx=x+1.14+i*.64;box(xx,1.18,b+.26,.44,.48,.46,i%2?'#aa9272':'#b4b29d')}
  box(x+2.9,2.23,b+.36,4.21,.17,.63,'#a1aba3');
  // Christmas Eve line-crew supper. Everything rests on the two existing
  // booth tables or the serving counter; the rear delivery aisle stays open.
  const enamel='#d9d9c0',coffee='#554538',pine='#4e6454',cranberry='#99524d';
  for(const [offset,color] of [[-5.6,pine],[-2.6,cranberry]]){
   const tx=x+offset,tz=z-1.33,table=.09+.88;
   box(tx+.13,table+.003,tz-.18,.41,.014,.28,color);
   k.add('round',tx+.13,y+table+.034,tz-.18,.25,.043,.25,enamel);
   k.add('round',tx+.13,y+table+.062,tz-.18,.19,.016,.19,'#a08058');
   box(tx+.42,table+.011,tz-.18,.022,.013,.22,steel);
   beam(tx,hh-.06,tz,tx,2.43,tz,.028,'#56656a');
   k.add('cone',tx,y+2.32,tz,.51,.23,.51,color);
   k.glow(tx,y+2.21,tz,.39,.07,.39,'#ffd5a0');
  }
  const urnX=x+3.40,urnZ=z-2.72,counter=.09+1.1;
  k.add('round',urnX,y+counter+.035,urnZ,.42,.07,.42,steel);
  k.add('round',urnX,y+counter+.30,urnZ,.33,.47,.33,'#a9b2ab');
  k.add('soft',urnX,y+counter+.55,urnZ,.37,.12,.37,enamel);
  box(urnX+.01,counter+.16,urnZ+.20,.066,.066,.14,coffee);
  for(const off of [-.62,-.39]){
   k.add('round',urnX+off,y+counter+.08,urnZ+.19,.15,.16,.15,cranberry);
   k.add('round',urnX+off,y+counter+.162,urnZ+.19,.114,.009,.114,coffee);
  }
  k.label('RELIEF SUPPER',x+2.8,y+2.02,b+.24,2.05,.54,'#496354','#f4e0bc','DEC 24 · LINE CREWS');

 }else if(h.id==='store'){
  // Fixtures stay within the store envelope and above its existing checkout and shelf footprints.
  box(x,hh-.11,z,w-.22,.11,d-.2,'#a9a99c');
  for(let i=1;i<7;i++)box(l+i*w/7,hh-.131,z,.025,.018,d-.22,'#8d958a');
  for(const cx of [x-3.2,x+2.1])for(const cz of [z-1.88,z+1.72]){
   box(cx,hh-.22,cz,1.48,.12,.35,'#7e8981');
   box(cx,hh-.238,cz,1.31,.025,.27,'#d9d7b6');k.glow(cx,y+hh-.232,cz,1.18,.047,.17,'#e6dcae');
  }
  for(const [xx,label,detail] of [[l+1.86,'CREAMERY','FROST FARM · RETURN THE BOTTLES'],[x-.91,'GROCERIES','DRY GOODS AND PROVISIONS']]){
   box(xx,2.55,b+.16,2.73,.55,.09,'#7d7058');
   k.label(label,xx,y+2.83,b+.214,2.62,.47,'#627769','#f0dfbc',detail);
  }
  const tillX=x+4.5,tillZ=z-2.0;
  box(tillX,1.18,tillZ,.72,.16,.48,'#656e69');box(tillX,1.31,tillZ-.095,.64,.28,.29,'#819084');
  box(tillX,1.49,tillZ-.11,.58,.19,.20,'#77877c');
  k.label('12.24',tillX,y+1.59,tillZ+.004,.39,.12,'#38473f','#d2d1a2');
  for(let ix=0;ix<4;ix++)for(let iz=0;iz<2;iz++)box(tillX-.22+ix*.12,1.34,tillZ+.065+iz*.085,.080,.028,.060,'#ded6bd');
  box(x,hh+.65,f-.25,w+.2,.34,.41,'#7d5145');box(x,hh+.97,f-.24,w+.33,.11,.49,snow);
  for(const sx of [l+.14,r-.14]){box(sx,.09,f+.15,.39,hh+.69,.35,'#7e594b');box(sx-.02,hh+.72,f+.15,.50,.15,.46,trim)}
  k.label('BELL & SONS',x,y+hh+.71,f-.02,4.65,.49,'#7e5f50','#e8d1a5','EST. 1941');
 }else if(h.id==='garage'){
  // Pillars stand within the existing fuel-pump footprints.
  const cy=Math.max(ground(32,23.5),ground(39,23.5))+3.60;
  for(const px of [32,39]){const by=ground(px,23.5);k.box(px,by+.1,23.36,.17,cy-by-.12,.19,'#6b7e7b')}
  k.box(35.5,cy,23.4,11,.18,3.75,'#7a8581');k.box(35.5,cy+.17,23.4,11.03,.23,3.79,'#a26756');
  k.box(35.5,cy+.39,23.4,11.13,.105,3.89,snow);for(const xx of [32.20,38.8])k.glow(xx,cy-.04,23.42,.69,.034,.28,'#e9d4a1');
  k.label('BROOK SERVICE',35.5,cy+.27,25.31,4.20,.20,'#995d4c','#f5d7a6');
 }else if(h.id==='lookout'){
  k.label('RELAY 6',x+1.87,y+1.74,f+.19,1.54,.58,'#536674','#e1dac4','COUNTY DISPATCH');
 }else if(h.id==='chapel'){
  k.label('EVENSONG',x-2.85,y+1.44,f+.23,1.10,.71,'#435954','#e7d7b0','DECEMBER 24');
 }
}
