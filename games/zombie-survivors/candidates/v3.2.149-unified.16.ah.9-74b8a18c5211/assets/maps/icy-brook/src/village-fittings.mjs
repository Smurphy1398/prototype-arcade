// Metre-scale furniture shared by the first-person meshes and the trail cutaway.
export function fitting(p,draw){
 const {type,w,d,h}=p,{box,oval,beam,label}=draw;
 const timber='#78614e',grain='#a18464',paint='#527365',snow='#e1e6db',brass='#c9a367',ink='#354c4e';
 function legs(){for(const a of [-1,1])for(const b of [-1,1])box(a*(w*.5-.09),0,b*(d*.5-.07),.11,h-.09,.11,timber)}
 function top(){legs();box(0,h-.11,0,w,.11,d,grain)}
 switch(type){
 case 'evaporator':{
  box(0,.07,0,w,.70,d,'#745e51');box(0,.76,0,w+.04,.22,d+.05,'#6b7470');
  // Empty stainless boiling pans with raised channels; stacked cordwood under the feed door.
  for(const s of [-1,1])box(0,.94,s*d*.48,w+.06,.24,.066,'#9ca5a0');
  for(const dx of [-w*.49,-.69,-.03,.64,w*.49])box(dx,.94,0,.065,.24,d,'#a4ada7');
  for(let i=0;i<5;i++)box(-1.15+i*.50,.98,0,.35,.025,.81,'#7e8987');
  box(-1.11,.21,d*.51,.60,.39,.07,'#3d4b48');beam(-1.29,.49,d*.56,-.98,.49,d*.56,.05,'#beb9a7');
  box(w*.42,1.13,0,.24,.17,.22,'#8b7a68');break;
 }
 case 'sap-pails':{
  for(const [dx,dy,dz] of [[-.38,0,0],[.19,0,.14],[.35,0,-.21],[-.41,.31,0]]){
   oval(dx,dy+.20,dz,.44,.38,.39,'#919d97');oval(dx,dy+.36,dz,.46,.07,.41,'#b8c1b7');
   oval(dx,dy+.393,dz,.37,.02,.33,'#637370');beam(dx-.20,dy+.34,dz,dx-.10,dy+.55,dz,.028,'#b1afa1');beam(dx-.10,dy+.55,dz,dx+.17,dy+.34,dz,.028,'#b1afa1');
  }break;
 }
 case 'sugar-tin':{
  top();for(const dx of [-.55,.14,.46]){box(dx,.90,0,.25,.32,.15,'#b17559');label('MAPLE',dx,1.06,.083,.22,.13,'#d9c59c','#754e3f')}
  box(-.11,.90,-.07,.29,.08,.32,'#c9bea5');break;
 }
 case 'oven':
  box(0,.05,0,w,.76,d,'#a4ada5');box(0,.83,0,w+.02,.08,d+.03,'#6b7572');box(0,.91,-d*.43,w,.18,.10,'#bbbcaa');
  for(const a of [-1,1])for(const b of [-1,1])oval(a*.21,.918,b*.17,.25,.023,.24,ink);
  box(0,.27,d*.51,w*.68,.34,.024,ink);break;
 case 'guitar':
  oval(0,.29,0,.36,.47,.12,'#9e5c49');oval(.04,.44,0,.23,.23,.12,'#a96c51');beam(.02,.44,0,.12,1.09,0,.055,grain);
  box(.116,1.02,0,.091,.17,.06,'#916d4e');box(.025,.25,.065,.1,.04,.025,ink);break;
 case 'dogwood':case 'sedge':
  for(let i=0;i<17;i++){const a=i*2.39,len=.2+.42*Math.abs(Math.sin(i));const ex=Math.cos(a)*len,ez=Math.sin(a)*len;
   const yy=.55+Math.abs(Math.sin(i*3.8))*h*.52;
   beam(0,0,0,ex,yy,ez,type==='sedge'?.019:.043,type==='sedge'?'#b2a27c':'#9c5c51');
   if(type==='dogwood')beam(ex*.6,yy*.6,ez*.6,ex+.12,yy+.16,ez-.20,.023,'#a56a59')
  }break;
 case 'plow':{
  const orange='#ad7051',amber='#dfae5e',rubber='#414e52',glass='#718b94';
  box(-.15,.37,0,4.70,.24,1.59,ink);box(.90,.72,0,1.71,.65,1.82,orange);box(.56,1.38,0,1.22,.65,1.66,orange);
  box(.56,2.02,0,1.37,.13,1.77,snow);box(1.65,1.11,0,.80,.23,1.74,orange);box(1.68,1.34,0,.78,.064,1.66,snow);
  for(const s of [-1,1]){
   box(.56,1.49,s*.842,.91,.43,.034,glass);box(.24,1.11,s*.925,.19,.048,.028,'#beb9a2');
   for(const xx of [-1.54,1.29]){
    oval(xx,.55,s*.87,.94,.98,.36,rubber);oval(xx,.55,s*1.074,.54,.55,.065,'#76827e');oval(xx,.55,s*1.114,.26,.27,.035,ink)
   }
   box(-1.29,.94,s*.84,2.02,.8,.11,orange);label('HEMLOCK',-1.19,1.39,s*.91,1.33,.31,'#95634d','#f2dcb6');
  }
  // The county crew strapped its closure board to the salt bed, facing the road.
  for(const x of [-1.92,-.59])box(x,1.58,-.74,.065,.77,.065,ink);
  box(-1.25,1.87,-.74,1.86,.47,.075,'#805431');
  label('WEST PASS CLOSED',-1.25,2.10,-.786,1.78,.41,'#dba853','#332d26','EAST VIA COUNTY 6',Math.PI);
  box(-1.29,1.18,0,2.21,.57,1.72,'#a28867');oval(-1.26,1.75,0,2.04,.33,1.57,'#d5d9c8');
  for(let q=0;q<4;q++)box(-2.15+q*.56,1.05,.89,.073,.71,.07,grain);
  label('WOOL LINERS',-1.69,1.09,1.01,.98,.25,'#e4d8af',ink);
  box(1.17,1.46,0,.038,.51,1.49,glass);box(1.88,.78,0,.045,.22,1.05,ink);
  for(const s of [-1,1])box(1.91,.95,s*.64,.06,.19,.32,'#e1d6a7');
  oval(.57,2.23,0,.24,.25,.24,amber);box(.58,2.14,0,.30,.06,.30,ink);
  for(const s of [-1,1])beam(1.54,.61,s*.58,2.42,.35,s*.80,.12,ink);
  for(let i=0;i<7;i++){let zz=(i-3)*.36,xx=2.38+zz*.14;box(xx,.16,zz,.20,.66,.365,orange);box(xx+.07,.13,zz,.19,.09,.37,'#656e6a');box(xx-.04,.8,zz,.20,.075,.37,snow)}
  break;}
 case 'cone-marker':
  box(0,0,0,w,.06,d,'#57635e');oval(0,.25,0,.29,.42,.29,'#b87558');oval(0,.35,0,.20,.12,.20,'#dfdbbc');oval(0,.48,0,.12,.19,.12,'#ac6c50');break;
 case 'fieldchart':{
  box(0,.78,0,.10,1.65,2.4,timber);box(-.063,.86,0,.034,1.48,2.24,'#d9d7ba');
  for(let i=0;i<7;i++)beam(-.086,1.03+i*.12,-.8+i*.15,-.086,1.14+i*.10,-.28+i*.14,.024,i%2?'#819472':'#81a5a7');
  break;
 }
 case 'fieldphone':
  top();box(0,h,-.015,.53,.24,.35,paint);box(0,h+.21,.025,.43,.06,.32,ink);
  box(0,h+.31,-.062,.40,.06,.10,ink);for(const a of [-1,1])oval(a*.18,h+.29,-.065,.13,.13,.16,ink);
  for(let i=0;i<3;i++)box((i-1)*.055,h+.282,.086,.033,.016,.031,brass);break;
 case 'sill':case 'record-sleeve':
  top();if(type==='record-sleeve'){box(0,h+.009,.01,.46,.018,.47,'#a15d50');box(0,h+.029,-.02,.30,.012,.12,'#e2c4a2')}
  else{box(0,h+.01,0,.29,.07,.29,'#737e70');beam(-.12,h+.07,0,-.12,h+.27,0,.03,brass);beam(.12,h+.07,0,.12,h+.27,0,.03,brass)}
  break;
 case 'lampcase':
  box(0,.08,0,w,.47,d,'#976d50');for(const a of [-1,1])box(a*w*.4,.08,0,.077,.49,d+.02,grain);
  for(const a of [-1,0,1]){oval(a*.32,.73,0,.24,.37,.24,'#d3b68c');box(a*.32,.88,0,.25,.06,.22,paint)}
  label('STORM LAMPS',0,.32,d*.52,w*.82,.23,'#a38060','#3d4d46');break;
 case 'appletree':{
  const phase=(p.seed||0)*.73;
  beam(0,0,0,.09,1.10,0,.24,'#76695b');
  for(let j=0;j<5;j++){const a=phase+j*2.4,bx=Math.sin(a)*.62,bz=Math.cos(a)*.58,ey=2.13+.28*Math.sin(a*3);
   beam(.09,.78+j*.085,0,bx,1.54,bz,.14,'#76695b');beam(bx,1.54,bz,bx*1.74,ey,bz*1.71,.085,'#887b68');
   beam(bx*1.25,1.76,bz*1.26,bx*1.34+.19,ey+.40,bz*1.35-.22,.051,'#877a68');
   beam(bx,1.57,bz,bx*1.61,ey-.03,bz*1.62,.045,snow);
  }break;}
 case 'fieldwall':
  for(let i=0;i<7;i++){const xx=(i-3)*w/7;oval(xx,.24,.05*Math.sin(i),.54,.41,d,'#909084');oval(xx+.04,.51,.02,.45,.34,d*.86,'#99988b');oval(xx+.04,.66,.03,.49,.13,d*.85,snow)}break;
 case 'headstone':
  box(0,0,0,w+.13,.15,d+.16,'#838c86');box(0,.13,0,w*.83,.50,d*.69,'#939d98');oval(0,.62,0,w*.82,.35,d*.69,'#939d98');oval(0,.765,0,w*.80,.09,d*.72,snow);
  for(let n=0;n<3;n++)box(0,.43-.065*n,d*.35,.30-n*.05,.014,.01,'#7b8880');break;
 case 'orchard-crate':
  for(const a of [-1,1]){for(let i=0;i<4;i++)box(0,.10+i*.18,a*d*.46,w,.136,.07,grain);box(a*w*.45,.05,0,.10,h,d,timber)}
  box(0,.70,0,w*.88,.10,d*.80,snow);label('FROST',0,.44,d*.52,.65,.26,'#996e4f','#e8d4ae');break;
 case 'hayrack':
  for(const a of [-1,1]){box(a*w*.42,0,0,.13,.9,d*.75,timber);beam(a*w*.4,.66,-d*.35,a*w*.4,1.38,d*.45,.10,grain)}
  box(0,.68,0,w,.13,d,grain);for(const a of [-1,0,1]){oval(a*.67,.99,0,.73,.63,d*.76,'#a8996e');oval(a*.67,1.23,0,.67,.14,d*.73,snow)}break;
 case 'divider':
  box(0,0,0,w,h,d,p.tint);box(0,0,0,w+.05,.16,d+.01,timber);box(0,h-.08,0,w+.05,.08,d+.01,grain);break;
 case 'coatstand':
  box(0,0,0,w,.08,.18,timber);box(0,.08,0,.17,.06,d,timber);beam(0,.08,0,0,h,0,.092,grain);
  for(const a of [-1,1]){beam(0,h-.42,0,a*.26,h-.14,.06,.065,timber);oval(a*.12,h-.62,.02,.23,.60,.21,a===1?paint:'#856652')}break;
 case 'sideboard':case 'recordcase':
  box(0,0,0,w,h,d,timber);box(0,h,0,w+.055,.07,d+.05,grain);
  if(type==='recordcase'){
   box(0,.33,d*.51,w*.86,h*.58,.04,ink);
   for(let i=0;i<11;i++)box(-w*.38+i*.078,.36,d*.55,.054,.56-i%3*.055,.035,[grain,'#73887b','#a07466','#c3b38f'][i%4]);
  }else for(const a of [1,2,3]){box(0,a*.19,d*.51,w*.78,.16,.04,grain);oval(0,a*.19+.08,d*.54,.065,.064,.05,brass)}break;
 case 'lantern':
  box(0,0,0,.34,.06,.28,ink);oval(0,.25,0,.25,.37,.25,'#eed2a0');box(0,.44,0,.32,.07,.3,ink);
  for(const a of [-1,1])beam(a*.14,.07,0,a*.13,.46,0,.029,ink);
  beam(-.12,.50,0,0,.65,0,.032,ink);beam(0,.65,0,.12,.50,0,.032,ink);break;
 case 'journal':case 'thermos':case 'altar':
  top();if(type==='journal'){box(.26,h,0,.48,.035,.36,'#845c49');box(.26,h+.035,.01,.42,.011,.30,'#e2d1a9');beam(-.32,h+.023,-.11,-.13,h+.023,.09,.021,ink)}
  if(type==='thermos'){oval(-.13,h+.23,0,.21,.46,.21,paint);box(-.13,h+.435,0,.17,.07,.17,'#b7c6b6');oval(.18,h+.08,.07,.15,.16,.15,'#d9ccb1')}
  if(type==='altar'){box(0,h,0,w*.60,.025,d+.02,'#d4c8a3');for(const s of [-1,1]){box(s*1.4,h,0,.18,.08,.18,brass);box(s*1.4,h+.08,0,.09,.29,.09,'#e7dcba')}}break;
 case 'pew':
  for(const s of [-1,1]){box(s*(w*.5-.1),0,0,.15,.68,d,timber);box(s*(w*.5-.1),.65,0,.20,.08,d+.04,grain)}
  box(0,.38,0,w,.13,d,grain);box(0,.47,d*.40,w,.42,.12,timber);box(0,.89,d*.40,w+.03,.065,.15,grain);break;
 case 'organ':
  box(0,0,0,w,.80,d,timber);box(0,.8,-.18,w,.39,d*.53,grain);box(0,.79,.19,w*.85,.035,d*.43,'#d6ccae');
  for(let i=0;i<10;i++)box(-w*.39+i*w*.08,.82,.145,.041,.02,.17,ink);
  for(let i=0;i<7;i++)beam(-w*.40+i*w*.13,1.10,-.1,-w*.40+i*w*.13,1.42+.27*Math.cos(i*.55),-.1,.075,'#9a9c91');break;
 case 'bellrope':
  beam(0,.86,0,0,h+.63,0,.056,brass);oval(0,.99,0,.12,.26,.12,'#9a594a');oval(0,.77,0,.09,.26,.09,brass);break;
 case 'woodpile':
  for(let j=0;j<3;j++)for(let i=0;i<6-j;i++){let off=(i-(5-j)/2)*.32;beam(off,.17+j*.23,-d*.46,off+.038,.17+j*.23,d*.47,.27,i%2?timber:grain)}
  oval(0,h*.88,0,w*.87,.21,d*.98,snow);break;
 case 'bin':box(0,.08,0,w*.88,h*.82,d*.87,'#506863');box(0,h-.12,0,w,.12,d,ink);box(0,h,0,w*.93,.05,d*.93,snow);break;
 case 'menuBoard':
  for(const s of [-1,1])for(const t of [-1,1])beam(s*w*.43,.02,t*d*.5,s*w*.43,h,0,.055,grain);
  box(0,.12,.09,w,.91,.09,timber);label('BLUE PLATE',0,.62,.15,w*.90,.74,ink,'#e8dec8','COFFEE · 25¢');break;
 case 'postbox':
  for(const a of [-1,1])box(a*w*.37,0,0,.12,.37,d*.72,ink);
  box(0,.32,0,w,.77,d,'#4b6673');oval(0,1.06,0,w,.45,d,'#637e87');box(0,1.02,d*.52,w*.7,.09,.04,ink);label('POST',0,.71,d*.53,.40,.17,'#526d79','#f0e6cb');break;
 case 'noticeboard':
  for(const a of [-1,1])box(a*w*.41,0,0,.14,h,.15,timber);
  box(0,.74,0,w,h-.79,.14,grain);box(0,h-.04,0,w+.18,.11,d+.14,snow);
   label('LAMPWICK TRAILS',0,h-.21,.085,w*.90,.23,paint,'#e4dcbc');
   label('EAST BANK AID',0,1.15,.09,1.69,.47,'#dfd2ac',ink,'FOLLOW THE TWIN ORANGE BANDS');break;
 case 'patrol-stake':
   box(0,-.12,0,w,h+.12,d,timber);
   for(const y of [.40,.65,.90])box(0,y,0,w+.012,.036,d+.012,ink);
   box(0,h-.42,0,w+.02,.42,d+.02,'#f4e6be');
   for(const y of [h-.37,h-.18])box(0,y,0,w+.04,.105,d+.04,'#c4532f');
   break;
 case 'patrol-locker':{
   // County rescue cabinet on piles, with a coiled throw line beside the latched door.
   for(const dx of [-.58,.58])box(dx,-.52,0,.15,1.25,.56,timber);
   box(0,.65,0,w,1.02,d,'#546d6b');
   label('COUNTY RD 6',-w/2-.006,1.23,0,d*.94,.48,paint,snow,'NORTH VIA STATION RD',-Math.PI/2);
   box(-.25,.72,d*.5,.91,.81,.042,'#d8ccb0');
   box(.08,1.01,d*.5+.04,.07,.18,.05,brass);
   label('PATROL AID',-.25,1.31,d*.5+.048,.75,.23,paint,snow);
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6,b=(i+1)*Math.PI/6;
    beam(.51+.18*Math.cos(a),1.16+.23*Math.sin(a),.46,.51+.18*Math.cos(b),1.16+.23*Math.sin(b),.46,.058,'#d78d4c');
   }
   beam(.68,1.16,.46,.63,.79,.46,.048,'#d78d4c');
   box(0,1.67,0,w+.12,.10,d+.15,timber);box(0,1.77,0,w+.15,.08,d+.18,snow);
   break;
 }
 case 'snowman':
  oval(0,.40,0,w,.80,d,snow);oval(0,.93,0,.69,.59,.68,snow);oval(0,1.35,0,.49,.46,.49,snow);
  box(0,1.13,.01,.44,.12,.45,'#a05d4d');box(.14,.91,.24,.13,.32,.05,'#ad6955');
  for(const s of [-1,1]){oval(s*.091,1.40,.21,.045,.047,.04,ink);beam(s*.21,.96,0,s*.6,1.15,.05,.037,timber)}
  beam(0,1.34,.20,.017,1.32,.36,.065,'#cc8c56');break;
 case 'sled':
  for(const a of [-1,1]){beam(-.56,.10,a*.25,.47,.10,a*.25,.052,'#59666a');beam(.47,.10,a*.25,.60,.24,a*.25,.052,'#59666a')}
  for(const a of [-1,0,1])box(0,.20,a*.17,w,.078,.12,'#a56e51');break;
 case 'gas-sign':
  box(0,0,0,.24,h-.4,.22,'#7f8d85');box(0,h-1.1,0,w,1.08,.20,'#a65f51');label('BROOK',0,h-.52,.11,w*.94,.89,'#945849','#f5e3b9','SERVICE  ·  GAS & OIL');box(0,h-.02,0,w+.06,.08,.24,snow);break;
 case 'utility':
  beam(0,0,0,0,h,0,.28,'#847765');box(0,h-.38,0,2.02,.16,.18,timber);
  for(const a of [-1,1])oval(a*.82,h-.16,0,.16,.29,.15,'#a8b4aa');break;
 case 'planter':
  box(0,0,0,w,.44,d,'#847464');box(0,.42,0,w+.06,.09,d+.06,grain);oval(0,.54,0,w*.9,.18,d*.91,snow);
  for(let i=0;i<5;i++){let a=i*2.37;beam(0,.50,0,Math.cos(a)*.25,.91+.1*Math.sin(i),Math.sin(a)*.26,.041,paint)}break;
 default:return false;
 }
 return true;
}
