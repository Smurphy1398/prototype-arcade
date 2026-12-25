import {iso,COS,SIN,SKY,UP,polygon,polyline,ellipse,plane,box,tint,glow} from './view.mjs';
import {rng,clamp,rearEntries} from './land.mjs';
const trim='#d7d1bc',dark='#43555c',snow='#e3e9e8';
const front=(x,z,y)=>iso(x,z,y);
function face(c,x1,x2,z,y1,y2,col){polygon(c,[iso(x1,z,y1),iso(x2,z,y1),iso(x2,z,y2),iso(x1,z,y2)],col)}
function side(c,x,z1,z2,y1,y2,col){polygon(c,[iso(x,z1,y1),iso(x,z2,y1),iso(x,z2,y2),iso(x,z1,y2)],col)}
export function lettering(c,text,x,z,y,width,size,ink,font='Georgia',bold=true){
 const p=iso(x,z,y);c.save();c.transform(COS,SIN*SKY,0,1,p[0],p[1]);c.font=(bold?'bold ':'')+size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.fillText(text,0,0,width);c.restore();
}
function frameWindow(c,x,z,y,w,h,warm,curtain=false){
 face(c,x-w/2-.10,x+w/2+.10,z,y-.08,y+h+.10,'#384e54');
 face(c,x-w/2,x+w/2,z+.012,y,y+h,warm?'#ecbb77':'#83a2ad');
 face(c,x-w/2+.08,x+w/2-.08,z+.025,y+.10,y+h*.5,warm?'#c49159':'#617d8b');
 if(curtain){face(c,x-w/2+.045,x-w*.18,z+.028,y+.03,y+h-.06,warm?'#af6a4e':'#92a4a2');face(c,x+w*.23,x+w/2-.05,z+.03,y+.07,y+h-.08,'#89918b')}
 face(c,x-.045,x+.045,z+.035,y,y+h,'#4a5b5c');face(c,x-w/2,x+w/2,z+.035,y+h*.61,y+h*.61+.065,'#5d6663');
 box(c,x,z+.06,w+.32,.20,.11,y-.11,trim,snow);
}
function chimney(c,x,z,y,h){
 box(c,x,z,.91,.92,h,y,'#8b6f64','#75665f');
 for(let i=.23;i<h;i+=.25)polyline(c,[iso(x-.44,z+.465,y+i),iso(x+.45,z+.465,y+i),iso(x+.46,z-.45,y+i)],'#a48a7c',.028);
 box(c,x,z,1.11,1.1,.16,y+h,'#9a9e96',snow);plane(c,x,z,.42,.43,y+h+.17,'#49535b');
}
function gableRoof(c,b,height){
 const l=b.x-b.w/2-.43,r=b.x+b.w/2+.43,back=b.z-b.d/2-.49,fore=b.z+b.d/2+.49,m=b.z;
 const e=b.y+height,peak=e+(b.type==='lodge'?2.85:b.type==='farm'?2.45:1.9);
 polygon(c,[iso(r,back,e),iso(r,fore,e),iso(r,m,peak)],tint(b.wall,.86));
 polygon(c,[iso(l,back,e),iso(r,back,e),iso(r,m,peak),iso(l,m,peak)],'#bacbd2');
 polygon(c,[iso(l,m,peak),iso(r,m,peak),iso(r,fore,e),iso(l,fore,e)],'#e4e9e7');
 const rand=rng(b.id.charCodeAt(0)*55);let len=r-l;
 // Broad wind scour shows the slope and the underlying roof at the southern eave.
 for(let i=0;i<46;i++){
  const x=l+rand()*len,frac=.12+rand()*.86,z=m+(fore-m)*frac,y=peak+(e-peak)*frac;
  const w=.15+rand()*.9;
  polyline(c,[iso(x,z,y+.016),iso(Math.min(r,x+w),z+.025,y+.012)],i%5?'rgba(170,193,204,.55)':'rgba(250,250,239,.80)',.025+rand()*.054);
 }
 polyline(c,[iso(l,m,peak+.03),iso(r,m,peak+.03)],'#f3f3e9',.14);
 const lip=[];for(let x=l;x<=r;x+=.35){const f=(x-l)/len;lip.push(iso(x,fore,e-.09-.08*Math.sin(f*20)-rand()*.105))}
 lip.push(iso(r,fore,e+.035),iso(l,fore,e+.035));polygon(c,lip,'#c4d5da');
 polyline(c,[iso(l,fore,e-.25),iso(r,fore,e-.25)],b.roof,.13);
 polyline(c,[iso(r,fore,e+.04),iso(r,m,peak+.04),iso(r,back,e+.04)],'#f2f4eb',.15);
 for(let i=0;i<Math.floor(len*1.3);i++){const x=l+rand()*len;const a=iso(x,fore+.02,e-.2),end=iso(x+.03,fore+.03,e-.25-rand()*.37);polygon(c,[a,[a[0]+.065,a[1]-.015],end],'#b9d4db')}
 chimney(c,b.x-b.w*.28,b.z+.42,peak-.74,1.65);
}
function flatRoof(c,b,h){
 const y=b.y+h;box(c,b.x,b.z,b.w+.38,b.d+.38,.25,y,b.roof,'#d2dee0');
 for(const z of [b.z-b.d/2,b.z+b.d/2])box(c,b.x,z,b.w+.40,.30,.28,y+.25,b.wall,snow);
 for(const x of [b.x-b.w/2,b.x+b.w/2])box(c,x,b.z,.30,b.d,.25,y+.25,b.wall,snow);
 const ac=b.x+b.w*.22;box(c,ac,b.z-.9,2.3,1.6,.74,y+.26,'#7c8b8d','#cbd8d8');for(let i=0;i<7;i++)face(c,ac-1.02+i*.3,ac-.9+i*.3,b.z-.09,y+.38,y+.83,'#4c6066');
 for(let i=0;i<2;i++)box(c,b.x-b.w*.3+i*.85,b.z-1.8,.32,.34,.8,y+.26,'#71828b','#e5eae4');
}
function porch(c,b,h){
 const z=b.z+b.d/2,x=b.x+b.door,lodge=b.type==='lodge',w=lodge?b.w-.5:3.65,d=lodge?1.65:1.15,cx=lodge?b.x:x,y=b.y;
 plane(c,cx,z+d/2,w+.2,d,y+.10,'#9b9386');
 for(let i=-w/2+.15;i<=w/2;i+=.42)polyline(c,[iso(cx+i,z,y+.11),iso(cx+i,z+d,y+.11)],'#827b71',.04);
 for(const j of [-1,1])box(c,cx+j*(w/2-.18),z+d-.16,.20,.2,2.45,y,lodge?'#6d5340':'#bac3b6');
 const frontY=y+2.52,backY=y+2.87;
 polygon(c,[iso(cx-w/2-.18,z-.05,backY),iso(cx+w/2+.18,z-.05,backY),iso(cx+w/2+.18,z+d+.22,frontY),iso(cx-w/2-.18,z+d+.22,frontY)],'#dfe7e6');
 polyline(c,[iso(cx-w/2-.18,z+d+.22,frontY-.07),iso(cx+w/2+.18,z+d+.22,frontY-.07)],'#9baeb2',.15);
 if(lodge){
  for(let i=0;i<15;i++){let px=cx-w/2+i*w/14;let [u,v]=iso(px,z+d+.25,frontY-.13-.11*Math.sin(i/14*Math.PI));ellipse(c,u,v,.071,.086,['#f5c777','#b8645b','#82ada0'][i%3])}
 }
}
function canopy(c,b,width,striped){
 const z=b.z+b.d/2+.04,x=b.x,y=b.y+2.65;
 for(let j=0;j<Math.ceil(width/.62);j++){
  let a=x-width/2+j*.62,end=Math.min(x+width/2,a+.63);
  polygon(c,[iso(a,z,y+.2),iso(end,z,y+.2),iso(end,z+1.24,y-.23),iso(a,z+1.24,y-.23)],striped&&j%2?'#ccdbcf':b.type==='diner'?'#3f777b':'#895449');
  face(c,a,end,z+1.24,y-.42,y-.23,striped&&j%2?'#bccbc2':b.type==='diner'?'#457b7e':'#804d46');
 }
 polyline(c,[iso(x-width/2,z,y+.23),iso(x+width/2,z,y+.23)],snow,.14);
}
function exteriorDoor(c,b,h,opened){
 const x=b.x+b.door,z=b.z+b.d/2+.025,y=b.y,w=2.15;
 face(c,x-w/2-.10,x+w/2+.1,z,y,y+2.35,'#4b5251');
 face(c,x-w/2,x+w/2,z+.02,y,y+2.26,opened?'#374242':b.type==='lodge'?'#42635d':'#52696b');
 if(!opened){face(c,x-.75,x+.75,z+.04,y+.88,y+2.00,b.type==='lodge'?'#e9b66d':'#95aaae');face(c,x-.70,x+.7,z+.05,y+1.4,y+1.47,'#647270');const knob=iso(x+.72,z+.07,y+.86);ellipse(c,...knob,.06,.06,'#dfba77')}
 else{side(c,x-w/2+.06,z-.78,z+.06,y,y+2.2,'#60736a')}
}
export {buildingHeight} from './facade.mjs';
import {buildingHeight} from './facade.mjs';
export function shell(c,b,opened,atlas){
 const y=b.y,wallh=buildingHeight(b),l=b.x-b.w/2,r=b.x+b.w/2,back=b.z-b.d/2,frontZ=b.z+b.d/2;
 box(c,b.x,b.z,b.w+.25,b.d+.25,.24,y-.15,'#808787','#9fa4a0');
 box(c,b.x,b.z,b.w,b.d,wallh,y+.06,b.wall);
 const board=b.type==='lodge'||b.type==='cabin'?.27:.43;
 for(let h=board;h<wallh;h+=board){
  polyline(c,[iso(l,frontZ,y+h),iso(r,frontZ,y+h)],tint(b.wall,.85),.045);
  polyline(c,[iso(r,frontZ,y+h),iso(r,back,y+h)],tint(b.wall,.68),.045);
 }
 for(let j=0;j<2;j++){
  const z=back+1.45+j*(b.d-2.9);
  side(c,r+.018,z-.58,z+.58,y+1.05,y+2.03,'#435762');side(c,r+.022,z-.48,z+.48,y+1.14,y+1.93,b.type==='lodge'?'#d3ad74':'#75929e');
  polyline(c,[iso(r+.04,z,y+1.13),iso(r+.04,z,y+2)],'#5e7276',.065);
 }
 const isShop=['diner','store','garage'].includes(b.type);
 const warm=['lodge','diner','cottage'].includes(b.type==='home'?b.id:b.type);
 const dx=b.x+b.door;
 for(const s of [[l+.48,dx-1.38],[dx+1.38,r-.48]]){
  const space=s[1]-s[0];if(space<.72)continue;
  if(isShop&&b.type==='garage'&&space>3){
   face(c,s[0],s[1],frontZ+.015,y+.1,y+2.6,'#879897');for(let k=0;k<7;k++)polyline(c,[iso(s[0],frontZ+.02,y+.3+k*.34),iso(s[1],frontZ+.02,y+.3+k*.34)],'#687c81',.063);
   for(let k=0;k<3;k++)face(c,s[0]+.26+k*.95,s[0]+.94+k*.95,frontZ+.029,y+1.75,y+2.09,'#475c67');
  }else{
   const n=space>5?2:1;for(let i=0;i<n;i++){const wx=s[0]+space*((i+.5)/n);frameWindow(c,wx,frontZ+.03,y+(isShop?.65:1.05),Math.min(space/n-.32,isShop?3.2:1.8),isShop?1.55:1.06,warm,!isShop)}
  }
 }
 exteriorDoor(c,b,wallh,opened);
 if(isShop){
  flatRoof(c,b,wallh);if(b.type!=='garage')canopy(c,b,b.w-.35,b.type==='store');
  const w=b.w-.6,sgn=b.type==='diner'?'#35616b':b.type==='store'?'#623c36':'#526268';
  face(c,b.x-w/2,b.x+w/2,frontZ+.065,y+2.9,y+3.66,sgn);
  lettering(c,b.name,b.x,frontZ+.08,y+3.28,w-.5,.54,b.type==='diner'?'#ffdec1':'#ece1c6',b.type==='diner'?'Georgia':'Arial');
  if(b.type==='diner'){for(let zz of [y+2.94,y+3.61])polyline(c,[iso(l+.4,frontZ+.09,zz),iso(r-.4,frontZ+.09,zz)],'#d9988a',.05)}
 }else{
  gableRoof(c,b,wallh);
  porch(c,b,wallh);
  if(b.type==='lodge'){
   const sx=b.x-1.65;face(c,sx-2.65,sx+2.65,frontZ+.04,y+2.85,y+3.46,'#4f4437');
   lettering(c,b.name,sx,frontZ+.055,y+3.15,4.95,.38,'#f1d7a4');
  }
 }
 if(b.type==='sugar'){
  const high=y+wallh+1.42,xx=b.x-.52;
  box(c,xx,b.z,4.35,1.35,1.18,high,'#7c725e','#aaa68e');
  for(let i=0;i<4;i++)face(c,xx-1.97,xx+1.97,b.z+.69,high+.44+i*.14,high+.49+i*.14,'#b0a181');
  box(c,xx,b.z,4.74,1.75,.22,high+1.18,'#727e7c','#e4e8df');
  box(c,b.x-3.09,b.z-1.42,.24,.24,1.75,y+4.03,'#68716f','#92988a');
  lettering(c,'FROST SUGARHOUSE',b.x-.91,frontZ+.12,y+2.72,3.96,.29,'#ebd6ad');
 }
 if(b.type==='chapel'){
  const tx=b.x+2.75,tz=b.z+b.d/2-1.05,yy=b.y+wallh+1.00;
  box(c,tx,tz,2.18,2.12,2.60,yy,'#9ca696','#d1d9ce');
  for(let i=0;i<3;i++)face(c,tx-.70,tx+.70,tz+1.08,yy+.73+i*.30,yy+.85+i*.30,'#576660');
  const p=iso(tx,tz,yy+5.04);polygon(c,[iso(tx-1.27,tz+1.2,yy+2.6),iso(tx+1.27,tz+1.2,yy+2.6),p],'#7d8c88');
  polygon(c,[iso(tx+1.27,tz+1.2,yy+2.6),iso(tx+1.27,tz-1.2,yy+2.6),p],'#657b7c');
  polyline(c,[p,iso(tx,tz,yy+5.75)],'#6c7469',.08);
 }
 if(atlas){
  if(b.id==='lodge'||b.id==='juniper'||b.id==='store'){
   const mount=iso(b.id==='store'?r-.92:dx+.02,frontZ+.08,y+(isShop?2.05:1.12));atlas(c,'cedar-wreath',0,mount[0],mount[1],1.22);
  }
  if(b.id==='lodge'||b.id==='diner'){
   const width=b.id==='lodge'?b.w-.5:b.w-.35;
   for(let i=1;i<width/2.4;i++){let p=iso(b.x-width/2+i*2.4,frontZ+(b.id==='lodge'?1.85:1.25),y+(b.id==='lodge'?2.5:2.44));atlas(c,'snow-eave',0,p[0],p[1],1);}
  }
 }
}
export function floorAndBack(c,b,rearOpen=false){
 const l=b.x-b.w/2,r=b.x+b.w/2,back=b.z-b.d/2,z=b.z+b.d/2,y=b.y,commercial=['diner','garage','relay'].includes(b.type);
 plane(c,b.x,b.z,b.w,b.d,y+.035,commercial?'#9eaaa8':'#a28a70');
 for(let i=-b.w/2;i<b.w/2;i+=commercial?.75:.57){
  polyline(c,[iso(b.x+i,back,y+.04),iso(b.x+i,z,y+.04)],commercial?'#869697':'#8d7865',.045);
  if(!commercial){for(let j=1;j<4;j++){const zz=back+(b.d/4)*(j+(Math.sin(i*7)*.34));polyline(c,[iso(b.x+i,zz,y+.045),iso(Math.min(r,b.x+i+.57),zz,y+.045)],'#8d7865',.032)}}
 }
 if(commercial)for(let zz=back;zz<z;zz+=.75)polyline(c,[iso(l,zz,y+.04),iso(r,zz,y+.04)],'#879798',.035);
 const rear=rearEntries[b.id],col=commercial?'#a4afa8':'#9a816d',rx=rear?b.x+rear.offset:0;
 if(rear){
  const left=rx-rear.width/2,right=rx+rear.width/2;
  box(c,(l+left)/2,back+.07,left-l,.16,2.65,y,col,'#d3cdb6');box(c,(right+r)/2,back+.07,r-right,.16,2.65,y,col,'#d3cdb6');box(c,rx,back+.07,rear.width,.16,.37,y+2.28,col);
  if(!rearOpen){box(c,rx,back+.08,rear.width-.05,.102,2.23,y,'#627268');face(c,rx-.38,rx+.38,back+.15,y+1.21,y+1.79,'#9aa99c')}
  else box(c,left+.04,back-.47,.09,.99,2.22,y,'#65766a');lettering(c,'EXIT',rx,back+.17,y+2.46,.62,.17,'#e5d8aa');
 }else box(c,b.x,back+.07,b.w,.16,2.65,y,col,'#d3cdb6');
 box(c,l+.07,b.z,.16,b.d,2.65,y,commercial?'#859594':'#8a766a','#c7c1aa');
 for(let i=0;i<2;i++){const wx=l+b.w*(.28+.47*i);if(!rear||Math.abs(wx-rx)>1.75)frameWindow(c,wx,back+.17,y+1.12,1.45,1.1,false)}
 if(b.id==='lodge'){face(c,r-3.6,r-1.5,back+.23,y+1.28,y+2.34,'#594d40');face(c,r-3.46,r-1.64,back+.24,y+1.42,y+2.20,'#c7b17f');lettering(c,'TRAIL CHART',r-2.56,back+.25,y+1.85,1.5,.18,'#4d554d')}
}
export function lowWalls(c,b,open){
 const y=b.y,l=b.x-b.w/2,r=b.x+b.w/2,z=b.z+b.d/2,dx=b.x+b.door;
 box(c,r,b.z,.22,b.d,.48,y,b.wall,'#dddcca');
 const a=dx-1.075,e=dx+1.075;box(c,(l+a)/2,z,a-l,.23,.48,y,b.wall,'#dedbc9');box(c,(e+r)/2,z,r-e,.23,.48,y,b.wall,'#dedbc9');
 if(!open)box(c,dx,z,2.11,.16,.68,y,'#546e6a','#aebcb2');
}
