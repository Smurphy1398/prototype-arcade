import {putRangerChart} from './ranger-chart.mjs';
import {mountJukebox} from './jukebox.mjs';
import {estatePad} from './vehicle-pad.mjs';
import {fitting} from './village-fittings.mjs';
import {props} from './place.mjs';
import {ground,houseById,rng,creekX,riverWidth,roads,structures,pathDistance} from './land.mjs';
export function furnishCounty(kit){
 const k=kit;
 for(const p of props){
  const {x,z,w,d,h}=p,y=ground(x,z)+.09;
  const box=(dx,b,dz,ww,hh,dd,color,rot=0)=>k.box(x+dx,y+b,z+dz,ww,hh,dd,color,rot);
  const ball=(dx,b,dz,ww,hh,dd,color)=>k.add('soft',x+dx,y+b,z+dz,ww,hh,dd,color);
  const cyl=(dx,b,dz,ww,hh,dd,color)=>k.add('round',x+dx,y+b+hh/2,z+dz,ww,hh,dd,color);
  if(p.type==='fieldchart'){putRangerChart(k,p,y);continue}
  if(p.shared){
   k.add(p.type,x,y+(p.lift||0),z+(p.id==='refuge-aid'?.14:0),1,1,1,'#ffffff',0,p.yaw||0);
   if(p.id==='refuge-aid'){
    box(0,0,0,.76,.84,.56,'#8f765b');
    k.label('FIRST AID',x,y+.71,z-.29,.66,.19,'#536b5e','#f1e7ce','',Math.PI);
   }else if(p.id==='refuge-stove'){
    cyl(0,1.7,-.12,.15,1.25,.15,'#555854');
    box(0,.006,0,1.09,.023,1.02,'#68706a');
   }else if(p.id==='refuge-bench'){
    k.label('COUNTY DISPATCH',x+.35,y+1.87,z,1.64,.43,'#405a53','#f6e5c2','CH 6  ·  EVAC',-Math.PI/2);
   }
   continue;
  }
  if(p.tree){
   const angle=p.seed*1.61,scale=h/(p.type==='spruce'?5.9:4.37);
   if(p.type==='fir'||(p.type==='spruce'&&p.seed%6!==0)){
    const sc=h/5.9,name=p.type;
    k.add('trunk',x,y+h*.44,z,.33*sc,h*.90,.32*sc,'#6d6254',0,angle,0,'treeStem');
    k.add('conifer-core',x,y-.09,z,sc,sc,sc,name==='fir'?'#394e48':'#41574c',0,angle,0,'treeStem');
    for(const [suffix,lod] of [['-crown','nearTree'],['-mid','farTree']])k.add(name+suffix,x,y-.09,z,sc,sc,sc,'#ffffff',0,angle,0,lod);
    for(const a of [angle,angle+Math.PI/2])k.add(name+'-portrait',x,y-.07,z,sc,sc,sc,'#ffffff',0,a,0,'cardTree');
    continue;
   }
   if(p.type==='spruce'){
    k.add('brook-spruce',x,y-.13,z,scale,scale,scale,'#ffffff',0,angle,0,'nearTree');
    k.add('brook-spruce-far',x,y-.13,z,scale,scale,scale,'#f9fcf8',0,angle,0,'farTree');k.add('brook-spruce-card',x,y-.13,z,scale,scale,scale,'#ffffff',0,angle,0,'cardTree');continue;
   }
   if(p.type==='birch'){k.add('creek-birch',x,y-.14,z,scale,scale,scale,'#ffffff',0,angle,0,'nearTree');k.add('creek-birch-card',x,y-.14,z,scale,scale,scale,'#ffffff',0,angle,0,'beyondNear');continue}
   const random=rng(908+p.seed);k.add('trunk',x,y+h*.26,z,.46,h*.56,.44,'#6d655c');
   for(let limb=0;limb<7;limb++){
    const a=angle+limb*2.4,len=h*(.14+random()*.14),sy=y+h*(.30+limb*.05);
    const mx=x+Math.cos(a)*len*.55,mz=z+Math.sin(a)*len*.55,my=sy+h*.15;
    k.beam(x,sy,z,mx,my,mz,.14,'#726b62');
    const tx=x+Math.cos(a)*len,tz=z+Math.sin(a)*len,ty=my+h*(.11+random()*.07);
    k.beam(mx,my,mz,tx,ty,tz,.082,'#746e63');
    for(let t=0;t<2;t++){const aa=a+(t?.66:-.67);k.beam(tx,ty,tz,tx+Math.cos(aa)*h*.12,ty+h*.10,tz+Math.sin(aa)*h*.12,.038,'#7b766c')}
    k.beam(mx,my+.04,mz,tx,ty+.04,tz,.041,'#c8d3ca');
   }continue;
  }
  if(['oven','guitar','dogwood','sedge'].includes(p.type)){
   const id={oven:'enamel-range',guitar:'doublecut-guitar',dogwood:'redtwig-dogwood',sedge:'creek-sedge'}[p.type];
   k.add(id,x,y-.03,z,1,1,1,'#ffffff',0,p.building?0:x*.31);continue;
  }
  if(fitting(p,{box,oval:ball,beam:(a,b,c,e,f,g,s,col)=>k.beam(x+a,y+b,z+c,x+e,y+f,z+g,s,col),
   label:(str,a,b,c,ww,hh,bg,fg,sub,angle)=>k.label(str,x+a,y+b,z+c,ww,hh,bg,fg,sub,angle)}))continue;
  switch(p.type){
  case 'bed':
   box(0,0,0,w,.4,d,'#775f4a');box(0,.40,0,w+.05,.23,d-.04,'#dbd3b8');box(0,.64,.31,w+.07,.11,d*.71,p.tint||'#a78478');box(0,.65,-d*.34,w*.78,.15,.49,'#ece4cc');box(0,.1,-d*.49,w+.14,1.05,.15,'#8b745a');
   for(const off of [-.3,0,.3])box(off,.767,.34,.036,.009,d*.67,'#d0b9a3');break;
  case 'rug':
   box(0,.005,0,w,.022,d,'#ae8a64');box(0,.028,0,w-.14,.015,d-.14,'#7a4c41');box(0,.045,0,w-.37,.009,d-.39,'#a06d51');
   for(let j=-1;j<=1;j++)box(j*w*.23,.056,0,.35,.007,.35,'#d0b58a',.78);break;
  case 'sofa':case 'booth':{
   const fabric=p.type==='booth'?'#a05e53':'#507269';box(0,.15,0,w,.39,d,fabric);box(0,.23,-d*.39,w,.80,.23,fabric);
   for(const s of [-1,1]){box(s*(w/2-.10),.32,0,.19,.37,d,fabric);box(s*w*.22,.55,.09,w*.42,.16,d*.7,fabric)}
   box(0,.99,-d*.40,w+.02,.035,.24,'#c0a588');break;}
  case 'counter':case 'bench':case 'table':
   if(p.type==='counter'){box(0,0,0,w,h-.1,d,'#9b8b70');for(let i=0;i<4;i++)box(-w/2+(i+.5)*w/4,.18,d*.51,w*.21,.59,.06,'#aa9676')}
   else{for(const sx of [-1,1])for(const sz of [-1,1])box(sx*(w/2-.13),0,sz*(d/2-.1),.12,h-.1,.14,'#746552')}
   box(0,h-.14,0,w,.14,d,p.building?'#b29a75':'#a29882');
   if(!p.building)box(0,h,.02,w*.96,.07,d*.89,'#dce4dc');
   if(p.type==='table'){cyl(-.26,h,.08,.21,.20,.21,'#c5c6a8');box(.25,h+.01,.02,.43,.015,.28,'#d6c9a5')}
   break;
  case 'gondola':{
   for(const [index,offset] of [-.610,.610].entries()){
    k.add('borough-gondola',x+offset,y,z,1,1,1,'#ffffff');
    for(const [s,level,depth] of [[0,.238,.240],[1,.668,.195],[2,1.088,.180],[3,1.498,.163]]){
     const side=s%2===0?1:-1;
     k.add('pantry-stock',x+offset+.18*side,y+level,z+depth*side,1,1,1,'#ffffff',0,side>0?0:Math.PI);
     if(index===0&&s===1)k.add('pantry-stock',x+offset-.27,y+level,z+depth,1,1,1,'#ffffff');
    }
   }break;
  }
  case 'dairycase':{
   k.add('open-dairy-case',x,y,z,1,1,1,'#ffffff');
   for(const [dx,level,depth] of [[-.48,.402,.05],[.17,.402,.05],[.33,.775,-.02],[-.14,1.114,-.06]]){
    k.add('creamery-crate',x+dx,y+level,z+depth,1,1,1,'#ffffff');
   }break;
  }
  case 'shelf':case 'rack':{
   const frame=p.type==='rack'?'#556367':'#816c53';box(0,0,-d*.45,w,h,.09,frame);
   for(const s of [-1,1])box(s*(w/2-.065),0,0,.13,h+.05,d,frame);
   const n=Math.max(2,Math.floor(w/.36));for(let shelf=0;shelf<3;shelf++){const yy=shelf*h*.34;box(0,yy,0,w,.08,d,frame);
    for(let i=0;i<n;i++){
     const dx=(i+.5)*w/n-w/2;const color=['#9a8c60','#b27d5d','#668282','#b59e77','#a19583'][(i*7+shelf)%5];
     if(p.type==='rack'){box(dx,yy+.08,0,w/n*.7,.28,d*.72,'#5f7171');k.glow(x+dx+.045,y+yy+.23,z+d*.39,.035,.035,.025,'#b2c991')}
     else if(i%3===0)cyl(dx,yy+.08,0,.21,.27,.21,color);
     else box(dx,yy+.09,.015,w/n*.68,.21+(i+shelf)%3*.065,.37,color);
    }
   }break;}
  case 'stove':case 'hearth':{
   const fire=p.type==='hearth';box(0,0,0,w,h*.67,d,fire?'#837d6c':'#536260');box(0,h*.66,0,w+.12,.14,d+.10,'#837b6a');
   box(0,h*.79,-.10,w*.47,h*.3,d*.53,'#7e7462');
   if(fire){box(0,.14,d*.51,w*.66,.82,.06,'#41413b');for(let j=-1;j<=1;j++)k.add('cone',x+j*.22,y+.47,z+d*.55,.36,.68-Math.abs(j)*.16,.10,j?'#e49750':'#efc170',0,0,j*.12,'glow');box(0,.12,d*.72,w*.85,.12,.54,'#777465')}
   else cyl(.2,h*.76,-.2,.19,1.45,.19,'#69726c');break;}
  case 'jukebox':
   mountJukebox(k,x,y,z);break;
  case 'fuel':
   box(0,0,0,.72,.89,.48,'#a86044');box(0,.88,.015,.43,.075,.2,'#bd8a56');for(const side of [-1,1])box(side*.17,.88,0,.072,.14,.13,'#b17c50');
   cyl(.25,.87,-.11,.17,.11,.17,'#5b635b');k.label('FUEL',x,y+.45,z+.25,.49,.32,'#b67b50','#4f4d3f');break;
  case 'toolbox':box(0,0,0,w,.42,d,'#8b6350');box(0,.42,0,w+.05,.29,d+.05,'#a65144');box(0,.74,0,.45,.10,.15,'#5b5d53');k.label('LINE 6',x,y+.31,z+d/2+.016,.71,.23,'#825b43','#e8d9b9');break;
  case 'medical':box(0,.18,0,w,.69,d,'#c5c5ab');box(0,.85,0,w+.02,.1,d+.02,'#dedbc9');box(0,.31,d*.51,.13,.40,.035,'#b3584e');box(0,.44,d*.52,.40,.13,.04,'#b3584e');break;
  case 'radio':
   box(0,0,0,w,.75,d,'#8c765c');box(0,.75,0,w+.08,.11,d+.08,'#a68e69');box(0,.86,0,1.45,.60,.65,'#586b67');
   k.label('88.6',x-.25,y+1.20,z+.335,.60,.25,'#81977d','#314c46','VHF');for(let i=0;i<3;i++)ball(.22+i*.19,1.14,.34,.10,.1,.075,'#c4b998');k.beam(x+.54,y+1.42,z,x+.69,y+2.12,z+.02,.034,'#82918a');break;
  case 'chair':case 'stool':cyl(0,0,0,.52,.08,.52,'#687976');cyl(0,.08,0,.13,h*.64,.13,'#8d9991');cyl(0,h*.7,0,w,.15,d,p.type==='stool'?'#ab5e53':'#927b5b');if(p.type==='chair')box(0,h*.69,-d*.38,w,.52,.09,'#917c60');break;
  case 'tires':
   for(let i=0;i<3;i++){cyl(0,.29*i,0,1,.25,1,'#465056');cyl(0,.29*i+.255,0,.53,.025,.53,'#697373')}break;
  case 'boots':for(const side of [-1,1]){box(side*.17,0,.03,.23,.14,.48,'#755f4a');box(side*.17,.10,-.07,.22,.29,.24,'#706253')}break;
  case 'car':{
   if(p.estate){const scale=w/4.734,yaw=p.x<0?-Math.PI/2:Math.PI/2,pad=estatePad(x,z,yaw,scale,p.x>0?.102:.025);
    const T=k.T,o=new T.Object3D();o.position.set(x,pad.y,z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...pad.normal));o.rotateY(yaw);o.scale.setScalar(scale);o.updateMatrix();
    for(const key of k.compounds['brook-estate'])k.matrix(key,x,z,o.matrix,'#ffffff');break;
   }
   const paint=p.tint||'#687c81';box(0,.38,0,w,.49,d,paint);box(-.11,.87,0,2.12,.58,d*.87,paint);box(-.12,1.46,0,2.03,.12,d*.88,'#d3dcd6');
   for(const side of [-1,1]){for(let i=-1;i<=1;i+=2){
    k.add('round',x+i*1.24,y+.37,z+side*.84,.70,.27,.70,'#424c50',Math.PI/2);k.add('round',x+i*1.24,y+.37,z+side*.985,.39,.029,.39,'#87908d',Math.PI/2);
   }for(const xx of [-.60,.4])box(xx,.95,side*d*.438,.79,.40,.04,'#6d8994');
    box(.68,.66,side*d*.506,.22,.05,.035,'#a3aaa1')}
   box(w*.39,.88,0,w*.22,.10,d*.92,'#cfdad7');box(w*.505,.4,0,.12,.14,d*.96,'#98a3a0');box(w*.51,.61,0,.08,.16,.7,'#4d5e62');
   for(const ss of [-1,1])box(w*.512,.63,ss*.61,.06,.18,.28,'#d9d0a2');
   box(-w*.504,.53,0,.035,.16,.47,'#d9c99c');break;}
  case 'mailbox':box(0,0,0,.16,.87,.15,'#847360');box(0,.84,0,.43,.24,.60,'#758c85');ball(0,1.10,0,.45,.26,.63,'#d5dfd7');box(.25,1.03,.05,.045,.28,.17,'#ae5b4c');break;
  case 'pump':box(0,0,0,w,.98,d,'#98574d');box(0,.98,0,w+.08,.73,d+.09,'#d6d5be');k.label('008.9',x,y+1.4,z+d*.59,w*.72,.26,'#344e52','#b9cdb2','PER GALLON');
   k.beam(x+w*.52,y+1.4,z,x+w*.62,y+.48,z+.04,.065,'#505758');k.beam(x+w*.62,y+.48,z+.04,x+w*.54,y+1.06,z+.19,.065,'#505758');break;
  case 'lamp':
   cyl(0,0,0,.43,.34,.43,'#607070');cyl(0,.32,0,.15,h-.52,.15,'#546b6d');box(0,h-.38,0,.45,.46,.45,'#d5c498');k.glow(x,y+h-.13,z,.38,.48,.38,'#f8d59c');box(0,h+.08,0,.60,.11,.6,'#596d6d');k.add('cone4',x,y+h+.21,z,.84,.26,.84,'#dfe5d9',0,.785);
   if(p.festive)for(let i=0;i<6;i++)ball(Math.cos(i)*.12,1.68+i*.19,Math.sin(i)*.12,.23,.24,.22,i%4?'#436b5a':'#ac6753');break;
  case 'sign':
   if(p.name==='SAWYER CUT'){k.add('brook-fingerpost',x,y-.1,z,1,1,1,'#ffffff');k.label('SAWYER CUT',x,y+1.61,z+.16,1.26,.16,'#7c6950','#eee0bd')}
   else{box(0,0,0,.15,1.28,.15,'#82735c');box(0,1.1,0,w,.55,.16,'#4a6559');k.label(p.name,x,y+1.37,z+.09,w-.08,.48,'#425f52','#f0dbb4');box(0,1.65,0,w+.06,.06,.21,'#e0e5dc')}break;
  case 'fence':for(let i=0;i<4;i++)box(-w/2+i*w/3,0,0,.14,1.1,.14,'#948976');for(const yy of [.3,.79])box(0,yy,0,w+.08,.14,.10,'#a69a85');break;
  case 'marker':box(0,0,0,.12,h,.12,'#7b7665');box(0,h-.38,0,.15,.25,.15,'#577f9b');box(0,h-.13,0,.16,.10,.16,'#e8d2a4');break;
  case 'tower':
   for(const side of [-1,1])for(const ss of [-1,1])k.beam(x+side*w/2,y,z+ss*d/2,x+side*.29,y+h,z+ss*.29,.12,'#687f83');
   for(let i=0;i<6;i++){const yy=y+i*h/6,a=1-i*.112,b=a-.112;
    for(const side of [-1,1]){k.beam(x-a,yy,z+side*a,x+b,yy+h/6,z+side*b,.055,'#758e91');k.beam(x+a,yy,z+side*a,x-b,yy+h/6,z+side*b,.055,'#758e91')}
   }for(let i=0;i<18;i++)k.beam(x-.22,y+.2+i*.42,z+.48,x+.22,y+.2+i*.42,z+.48,.041,'#83908b');
   k.add('soft',x,y+h+.28,z,.22,.35,.22,'#8b6860');break;
  case 'holidayTree':
   k.add('brook-spruce',x,y-.08,z,h/5.9,h/5.9,h/5.9,'#ffffff',0,.42);
   for(let i=0;i<48;i++){const t=i/54+.06,r=(1-t)*1.28,a=i*.84;k.glow(x+Math.cos(a)*r,y+h*t,z+Math.sin(a)*r,.11,.13,.11,['#ffd295','#c97662','#a2d3bc','#efb67e'][i%4])}
   k.add('cone4',x,y+h+.08,z,.43,.48,.43,'#f2d49b',0,0,0,'glow');break;
  }
 }
 // A little tree litter, winter grass and fallen sticks give the woods an understorey.
 const random=rng(6337);
 for(let i=0;i<680;i++){
  const x=-77+random()*154,z=-68+random()*135;
  if(!((x<-54||z<-24||z>36)&&Math.abs(x-creekX(z))>riverWidth(z)+2))continue;
  if(structures.some(b=>Math.abs(x-b.x)<b.w/2+1&&Math.abs(z-b.z)<b.d/2+1)||roads.some(r=>pathDistance(x,z,r.path)<r.width/2+.70))continue;
  const y=ground(x,z);
  if(i%6===0){k.beam(x-.47,y+.10,z-.12,x+.53,y+.12,z+.14,.10,'#908775');k.beam(x-.43,y+.15,z-.12,x+.39,y+.18,z+.10,.046,'#d0d9cc')}
  else{for(let j=0;j<3;j++){const a=random()*6.28,hh=.18+random()*.29; k.beam(x,y,z,x+Math.cos(a)*.16,y+hh,z+Math.sin(a)*.18,.022,'#a59b81')}}
 }
 const poles=props.filter(p=>p.type==='utility');
 for(let i=1;i<poles.length;i++){
  const a=poles[i-1],b=poles[i],ya=ground(a.x,a.z)+a.h,yb=ground(b.x,b.z)+b.h;
  for(const side of [-.82,.82])for(let n=0;n<6;n++){
   const pos=j=>{const t=j/6;return [a.x+(b.x-a.x)*t+side,ya+(yb-ya)*t-.76*Math.sin(Math.PI*t),a.z+(b.z-a.z)*t]};
   k.beam(...pos(n),...pos(n+1),.031,'#535c5b')
  }
 }
 const lodge=houseById.lodge;
 for(let i=0;i<5;i++)k.add('porch-lights',lodge.x-4.8+i*2.4,lodge.y+2.57,lodge.z+lodge.d/2+1.85,1,1,1,'#ffffff');
}
