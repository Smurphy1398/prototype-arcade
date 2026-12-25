import {jukeboxFace} from './jukebox.mjs';
import {treePortrait} from './conifers.mjs';
import {fitting} from './village-fittings.mjs';
import {ground,rng} from './land.mjs';
import {iso,box,plane,polygon,polyline,ellipse,glow,tint,COS,SIN,SKY,UP} from './view.mjs';
import {lettering} from './buildings.mjs';
function wood(c,a,b,width,col){polyline(c,[a,b],col,width)}
function cabinet(c,p,y,medical=false){
 box(c,p.x,p.z,p.w,p.d,p.h,y,medical?'#c6c7af':'#8a7360',medical?'#e1dfcc':'#b0997f');
 const z=p.z+p.d/2+.02;
 if(medical){const cx=p.x;polygon(c,[iso(cx-.10,z,y+.2),iso(cx+.10,z,y+.2),iso(cx+.10,z,y+.78),iso(cx-.10,z,y+.78)],'#9c5e53');polygon(c,[iso(cx-.32,z,y+.42),iso(cx+.32,z,y+.42),iso(cx+.32,z,y+.58),iso(cx-.32,z,y+.58)],'#9c5e53')}
 else for(const k of [.2,.79])wood(c,iso(p.x-p.w*k/2,z,y+.1),iso(p.x+p.w*k/2,z,y+p.h-.1),.06,'#b39a7d');
}
function car(c,p,y){
 const {x,z,w,d,tint:color}=p;
 for(const xx of [-1.16,1.16])for(const zz of [-.79,.79]){const [u,v]=iso(x+xx,z+zz,y+.35);ellipse(c,u,v,.37,.34,'#3b454e');ellipse(c,u,v,.18,.165,'#77868b')}
 box(c,x,z,w,d,.54,y+.35,color,'#c1d1d2');
 box(c,x-.08,z,1.95,d*.88,.62,y+.90,color,'#dee5e3');
 const f=z+d*.44+.01;for(const xx of [-.55,.37])polygon(c,[iso(x+xx-.34,f,y+1.03),iso(x+xx+.34,f,y+1.03),iso(x+xx+.30,f,y+1.43),iso(x+xx-.30,f,y+1.43)],'#596f7d');
 box(c,x+w*.38,z,w*.23,d*.89,.12,y+.9,'#b5c2c6','#dee5e4');
 for(const zz of [-.57,.57]){const pos=iso(x+w/2+.02,z+zz,y+.66);ellipse(c,...pos,.096,.09,'#d7cfa7')}
 box(c,x+w*.49,z,.12,d+.04,.12,y+.38,'#8c9798');
}
function naturalTree(c,p,y){
 const rand=rng(90+p.seed*8),[u,v]=iso(p.x,p.z,y),h=p.h;
 c.save();c.translate(u,v);c.scale(h,h);
 if(p.type==='birch'||p.type==='oak'){
  const birch=p.type==='birch',trunk=birch?'#b5c4c2':'#6a6862';
  function branch(x,z,len,angle,w,level){
   const bx=x+Math.cos(angle)*len,by=z+Math.sin(angle)*len;
   wood(c,[x,z],[bx,by],w+.007,'#69777b');wood(c,[x-.002,z-.005],[bx-.002,by-.007],w,trunk);
   if(birch&&level>1){const f=.50+rand()*.15;wood(c,[x+(bx-x)*f-w*.22,z+(by-z)*f],[x+(bx-x)*f+w*.4,z+(by-z)*f+.005],w*.28,'#68777b')}
   if(level===0)return;
   const spread=.30+rand()*.24;
   branch(bx,by,len*(.57+rand()*.11),angle-spread,w*.57,level-1);
   branch(x+(bx-x)*.77,z+(by-z)*.77,len*(.56+rand()*.18),angle+spread*(1+rand()*.38),w*.54,level-1);
   if(level===2)wood(c,[x+(bx-x)*.78,z+(by-z)*.78-.007],[bx,by-.007],w*.48,'#d4dddd');
  }
  branch(-.04,0,.32,-1.66,.041,4);branch(.035,-.015,.29,-1.30,.028,4);
 }else{
  wood(c,[0,0],[0,-.45],.057,'#756b5c');let crown=p.type==='fir'?.36:.32;
  for(let i=0;i<5;i++){
   const base=-.14-i*.118,w=crown*(1-i*.145),top=-.62-i*.064;
   const pts=[[0,top],[-w*.65,base-.13],[-w,base-.02],[-w*.74,base+.005],[-w*.56,base-.009],[-w*.50,base+.025],[-w*.11,base+.055],[w*.23,base+.030],[w*.60,base+.02],[w*.94,base-.025],[w*.78,base-.079]];
   polygon(c,pts,['#365956','#42645e','#4c7067','#57796d','#648270'][i]);
   polygon(c,[[0,top],[-w*.62,base-.115],[-w*.9,base-.031],[-w*.47,base-.064],[-w*.42,base-.033],[-w*.1,base-.076],[w*.2,base-.068],[w*.53,base-.052],[w*.39,base-.11]],['#a6c1bd','#b2c9c3','#c0d1c9','#cfdbce','#d7dfd5'][i]);
  }
 }
 c.restore();
}
function furniture(c,p,y){
 const {x,z,w,d,h}=p;
 switch(p.type){
 case 'bed':
  box(c,x,z,w,d,.45,y,'#765e4f');box(c,x,z,w+.08,d-.05,.22,y+.43,'#c6c0a6');box(c,x,z+.33,w+.09,d*.67,.1,y+.65,p.tint||'#9c8980');
  box(c,x,z-d*.33,w*.80,.52,.12,y+.66,'#dcd6bb');box(c,x,z-d/2,w+.11,.15,1.12,y,'#806d57');break;
 case 'rug':
  plane(c,x,z,w,d,y+.06,'#805344');plane(c,x,z,w-.19,d-.19,y+.07,'#ccb492');plane(c,x,z,w-.36,d-.36,y+.074,'#996858');
  for(let i=-1;i<=1;i++)plane(c,x+i*w*.23,z,.34,d*.39,y+.08,'#d6bd91');break;
 case 'sofa':case 'booth':
  box(c,x,z,w,d,.48,y,p.type==='booth'?'#a15f55':'#537974');box(c,x,z-d*.42,w,.28,.79,y+.23,p.type==='booth'?'#ad6e61':'#5e8379');
  for(const s of [-1,1])box(c,x+s*(w/2-.12),z,.23,d,.62,y+.12,p.type==='booth'?'#a66e61':'#63837a');break;
 case 'table':case 'bench':case 'counter':
  if(p.type==='counter'){box(c,x,z,w,d,h*.96,y,'#9c8f76','#bdb093')}
  else for(const a of [-1,1])for(const b of [-1,1])box(c,x+a*(w/2-.15),z+b*(d/2-.1),.12,.14,h-.13,y,'#655d52');
  box(c,x,z,w,d,.15,y+h-.15,p.type==='counter'?'#acaa98':'#917b60',p.building?'#b29c7a':'#d6dfdd');
  if(p.type==='table'&&p.building){box(c,x-.2,z,.27,.23,.22,y+h,'#c7d1bb');plane(c,x+.28,z+.09,.41,.29,y+h+.01,'#ddd0ac')}
  break;
 case 'dairycase':case 'gondola':case 'shelf':case 'rack':
  box(c,x,z-d*.4,w,.14,h,y,p.type==='rack'?'#4e5b61':'#8c7156');
  for(const a of [-1,1])box(c,x+a*(w/2-.055),z,.11,d,h,y,'#786b59');
  for(let j=0;j<3;j++){
   const level=y+j*h*.36;box(c,x,z,w,d,.09,level,'#927b5f');
   for(let i=0;i<Math.max(2,Math.floor(w/.44));i++){let cx=x-w/2+.27+i*.43;let cols=p.type==='rack'?['#52616b','#61737a','#778a8b']:['#929376','#a56d58','#b39360','#788e88'];box(c,cx,z+.01,.24,.33,.17+(i+j)%3*.09,level+.09,cols[(i*3+j)%cols.length])}
  }break;
 case 'stove':case 'hearth':
  box(c,x,z,w,d,h*.68,y,p.type==='hearth'?'#8b8170':'#53686c');
  box(c,x,z,w*.85,d*.95,.12,y+h*.68,'#6b665a');
  box(c,x,z-d*.16,w*.46,d*.46,h*.38,y+h*.70,'#807766');
  if(p.type==='hearth'){
   const f=z+d/2+.005;polygon(c,[iso(x-w*.32,f,y+.1),iso(x+w*.32,f,y+.1),iso(x+w*.26,f,y+.86),iso(x-w*.26,f,y+.86)],'#3b4241');
   let [u,v]=iso(x,f,y+.43);glow(c,u,v,.89,'rgba(255,177,81,.34)','rgba(255,170,65,0)');
   for(let i=-1;i<=1;i++)polygon(c,[[u+i*.21-.16,v+.22],[u+i*.21+.16,v+.22],[u+i*.19,v-.18-(1-Math.abs(i))*.16]],i?'#d98a49':'#f5c16e');
  }break;
 case 'jukebox':{
  const [u,v]=iso(x,z+.25,y);box(c,x,z,w,d,h*.68,y,'#815f48');
  ellipse(c,u,v-h*.62,w*.45,h*.27,'#538e82');ellipse(c,u,v-h*.62,w*.36,h*.22,'#e8ba71');ellipse(c,u,v-h*.62,w*.28,h*.15,'#586e69');
  for(let i=-2;i<=2;i++)wood(c,[u+i*.095,v-.25],[u+i*.095,v-.85],.041,'#dcb682');
  for(const i of [-1,1])wood(c,[u+i*w*.40,v-.1],[u+i*w*.40,v-h*.61],.097,'#e3bd78');
  const pt=iso(x,z+d*.41,y);c.save();c.transform(COS,SIN*SKY,0,1,pt[0],pt[1]);c.drawImage(jukeboxFace(),-w/2,-h*UP,w,h*UP);c.restore();
  break;}
 case 'radio':
  box(c,x,z,w,d,.78,y,'#8b7964');box(c,x,z-.05,1.4,.65,.62,y+.79,'#52676b','#6d807c');
  box(c,x-.32,z+.28,.55,.03,.22,y+.99,'#a1b798');for(let i=0;i<3;i++){const pt=iso(x+.23+i*.18,z+.30,y+1.04);ellipse(c,...pt,.06,.055,'#d0c69b')}
  wood(c,iso(x+.5,z,y+1.4),iso(x+.64,z,y+2.1),.045,'#6e7e7f');break;
 case 'fuel':
  box(c,x,z,w*.72,d*.62,.91,y,'#a46347','#cb8a59');box(c,x,z,.49,.22,.13,y+.92,'#876447');box(c,x+.30,z-.12,.20,.23,.13,y+.91,'#5c6968');
  wood(c,iso(x-.26,z+d*.32,y+.16),iso(x+.26,z+d*.32,y+.73),.07,'#d39263');break;
 case 'toolbox':
  box(c,x,z,w,d,.55,y,'#997252','#a88360');box(c,x,z,w+.05,d+.05,.28,y+.54,'#a04f43','#be6853');box(c,x,z,.46,.18,.13,y+.83,'#555956');break;
 case 'medical':cabinet(c,p,y,true);break;
 case 'stool':case 'chair':
  box(c,x,z,.24,.24,h*.7,y,'#7d8481');box(c,x,z,w,d,.19,y+h*.68,p.type==='chair'?'#927c63':'#a25146');if(p.type==='chair')box(c,x,z-d*.42,w,.09,.45,y+h*.8,'#927c63');break;
 case 'tires':
  for(let i=0;i<3;i++){const pt=iso(x,z,y+.25+i*.30);ellipse(c,...pt,.55,.30,'#48565b');ellipse(c,pt[0],pt[1]-.09,.53,.25,'#5e6a69');ellipse(c,pt[0],pt[1]-.09,.21,.09,'#424f54')}break;
 case 'boots':
  for(const side of [-1,1])box(c,x+side*.18,z,.23,.48,.31,y,'#695b50');break;
 default:cabinet(c,p,y);
 }
}
export function drawProp(c,p,atlas){
 const y=ground(p.x,p.z);const {x,z,w,d,h}=p;let pt;
 if(!p.tree&&fitting(p,{
  box:(a,b,c,ww,hh,dd,col)=>box2(a,b,c,ww,hh,dd,col),
  oval:(a,b,k,ww,hh,dd,col)=>ellipse(c,...iso(x+a,z+k,y+b),ww*.50,Math.max(hh*.49,dd*.23),col),
  beam:(a,b,k,e,f,g,s,col)=>wood(c,iso(x+a,z+k,y+b),iso(x+e,z+g,y+f),s,col),
  label:(str,a,b,k,ww,hh,bg,fg)=>{box2(a,b-hh/2,k,ww,hh,.04,bg);lettering(c,str,x+a,z+k+.025,y+b,ww*.94,Math.min(.14,hh*.5),fg)}
 }))return;
 function box2(a,b,k,ww,hh,dd,col){box(c,x+a,z+k,ww,dd,hh,y+b,col)}
 if(p.tree){
  if(p.type==='fir'||p.type==='spruce'&&p.seed%6!==0){
   const [u,v]=iso(x,z,y),a=treePortrait(p.type,p.seed%4);c.drawImage(a,u-h*.324,v-h*.98,h*.648,h*1.04);return;
  }
  if(p.type==='spruce'&&atlas&&atlas(c,'brook-spruce',p.seed%4,...iso(x,z,y),p.h/5.9))return;
  naturalTree(c,p,y);return;
 }
 if(p.building||['bench'].includes(p.type)){furniture(c,p,y);return}
 switch(p.type){
 case 'car':car(c,p,y);break;
 case 'mailbox':
  box(c,x,z,.14,.14,.86,y,'#796c58');box(c,x,z,.41,.62,.29,y+.82,'#758c8b','#dde5df');box(c,x+.23,z,.055,.19,.25,y+.98,'#ae6351');break;
 case 'lamp':
  box(c,x,z,.39,.39,.39,y,'#657476');box(c,x,z,.14,.14,h-.30,y+.30,'#586b70');
  box(c,x,z,.49,.49,.52,y+h-.39,'#d5b579','#f0d69b');box(c,x,z,.62,.62,.13,y+h+.10,'#5c7073','#dce2d7');
  if(p.festive){for(let i=0;i<5;i++){pt=iso(x,z,y+1.8+i*.24);ellipse(c,pt[0]+Math.sin(i)*.10,pt[1],.12,.14,i%3?'#507060':'#ae6652')}}
  pt=iso(x,z,y+h-.08);glow(c,...pt,.95,'rgba(255,211,128,.32)','rgba(255,211,128,0)');break;
 case 'pump':
  box(c,x,z,w,d,1.25,y,'#a35d53');box(c,x,z,w+.08,d+.08,.55,y+1.22,'#d9d5be','#e9e9db');
  box(c,x,z+d/2+.05,w*.69,.08,.24,y+1.38,'#4f6d72');break;
 case 'tower':
  for(let i=0;i<4;i++){const xx=x+(i%2-.5)*w,zz=z+(Math.floor(i/2)-.5)*d;wood(c,iso(xx,zz,y),iso(x+(xx-x)*.35,z+(zz-z)*.35,y+h),.10,'#687c83')}
  for(let i=0;i<6;i++){const k=i/6,wa=w*(1-k*.65),wb=w*(1-(k+.16)*.65);wood(c,iso(x-wa/2,z+wa/2,y+h*k),iso(x+wb/2,z+wb/2,y+h*(k+.16)),.06,'#7e9093');wood(c,iso(x+wa/2,z+wa/2,y+h*k),iso(x-wb/2,z+wb/2,y+h*(k+.16)),.06,'#819292')}
  pt=iso(x,z,y+h+.15);ellipse(c,...pt,.16,.15,'#c26653');break;
 case 'fence':for(let i=0;i<4;i++)box(c,x-w/2+i*w/3,z,.13,.13,h,y,'#8a8274','#d7dfdb');for(let k of [.29,.75])box(c,x,z,w,.13,.15,y+k,'#9a9385','#d2dcd8');break;
 case 'marker':box(c,x,z,.14,.14,h,y,'#a17759');box(c,x,z,.16,.16,.34,y+h-.4,'#c47a58','#ece3c9');break;
 case 'sign':{
  if(p.name==='SAWYER CUT'&&atlas&&atlas(c,'brook-fingerpost',0,...iso(x,z,y),1))break;
  box(c,x,z,.16,.2,1.42,y,'#766d5b');box(c,x,z,w,.19,.63,y+1,'#456660','#cddbd3');lettering(c,p.name,x,z+.12,y+1.31,w-.12,.21,'#eee4c8','Arial');break;}
 case 'holidayTree':
  naturalTree(c,{...p,type:'spruce',seed:12},y);
  pt=iso(x,z,y);for(let i=0;i<25;i++){const frac=i/30+.1,dx=Math.sin(i*1.43)*(1-frac)*h*.235,dy=-h*(.15+.66*frac);ellipse(c,pt[0]+dx,pt[1]+dy,.068,.074,['#d69867','#d8c979','#b3706b','#87b6b1'][i%4])}
  polygon(c,[[pt[0],pt[1]-h*.94],[pt[0]+.12,pt[1]-h*.87],[pt[0]+.31,pt[1]-h*.86],[pt[0]+.10,pt[1]-h*.83],[pt[0]+.05,pt[1]-h*.78],[pt[0]-.10,pt[1]-h*.82],[pt[0]-.28,pt[1]-h*.84],[pt[0]-.10,pt[1]-h*.86]],'#ead5a1');break;
 default:furniture(c,p,y);
 }
}
export function drawActor(c,a,player,time){
 const [u,v]=iso(a.x,a.z,ground(a.x,a.z)),s=Math.sin(a.step||0),hurt=a.hit>.01||a.hurt>.49;
 c.save();c.translate(u,v);const facingX=Math.sin(a.angle)*COS-Math.cos(a.angle)*SIN;
 const behind=Math.sin(a.angle)*SIN+Math.cos(a.angle)*COS<-.25;
 const forward=facingX>=0?1:-1,lean=player?0:.075*forward;const gait=(player?.18:.135)*s;
 const coat=player?'#bd894e':a.kind==='worker'?'#92955c':a.kind==='ranger'?'#58746c':'#75788a';
 const head=player?'#d7b59a':'#a0aea0';
 const arm=(p1,p2,w,color)=>wood(c,p1,p2,w,color);
 arm([-.14,-.71],[-.18-gait,-.12],.20,player?'#40576a':'#56606c');arm([.12,-.70],[.15+gait,-.09],.20,player?'#485e70':'#616977');
 ellipse(c,-.16-gait+.03*forward,-.06,.16,.08,'#394852');ellipse(c,.15+gait+.03*forward,-.05,.16,.08,'#394852');
 polygon(c,[[-.18,-1.29],[.13,-1.34],[.27+lean,-1.09],[.21,-.68],[-.24,-.67],[-.28+lean,-1.10]],hurt?'#c98e79':coat);
 if(player){
  if(behind){polygon(c,[[-.20,-1.22],[.12,-1.24],[.20,-.82],[-.17,-.81]],'#536c65');arm([-.14,-1.10],[.13,-1.10],.055,'#97a49a')}
  else{arm([-.11,-1.30],[-.035,-.77],.055,'#78664d');arm([.14,-1.18],[.06,-.76],.048,'#e2b774')}
 }else{arm([-.16,-1.07],[.05,-.84],.065,'#835e56')}
 const bob=Math.abs(s)*.035;ellipse(c,lean*.65,-1.50+bob,.19,.235,head);
 if(player){ellipse(c,0,-1.67+bob,.214,.115,'#854d42');arm([-.19,-1.57+bob],[.17,-1.57+bob],.085,'#a35e50');arm([-.16,-1.34],[.15,-1.37],.12,'#566f6c')}
 else{ellipse(c,lean*.65-.025,-1.65+bob,.166,.085,'#68716c');if(!behind)ellipse(c,lean*.65+forward*.10,-1.49+bob,.036,.027,'#475453')}
 const handX=player?facingX*.57:forward*(.34+gait*.44),handY=behind?-1.23:-.99;
 arm([lean+forward*.185,-1.24],[handX,handY],.14,coat);ellipse(c,handX,handY,.078,.068,player?'#4e5550':head);
 if(player){const d=Math.sin(a.angle)*SIN+Math.cos(a.angle)*COS;arm([handX,handY],[handX+facingX*.39,handY+d*.17],.095,'#39494d')}
 else{arm([-forward*.19,-1.2],[-forward*.21+gait,-.94],.12,coat)}
 c.restore();
}
