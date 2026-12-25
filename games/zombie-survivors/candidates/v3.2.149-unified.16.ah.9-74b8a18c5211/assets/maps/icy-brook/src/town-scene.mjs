import {facadeOpenings} from './facade.mjs';
import {structures,ground,rng} from './land.mjs';
import {buildingHeight} from './buildings.mjs';
import {shadeRooms} from './room-light.mjs';
import {dressLandmark} from './landmark-details.mjs';
import {doors} from './place.mjs';
const white='#e4e5d8',cream='#d1c9aa',dark='#425054';
export function makeTown(T,scene,kit){
 const moving=[];
 function doorLeaf(h,d){
  const y=h.y,group=new T.Group(),north=d.side==='north',base=north?Math.PI:0;group.position.set(d.x+(north?1:-1)*d.w/2,y+.08,d.z);group.rotation.y=base;
  const dark=h.type==='lodge'?'#426456':'#576d6b';
  function piece(x,yy,z,w,hh,dd,color){const mat=new T.MeshLambertMaterial({color:new T.Color(color).convertSRGBToLinear()});shadeRooms(mat,kit.roomLight);const mesh=new T.Mesh(kit.geos.box,mat);mesh.scale.set(w,hh,dd);mesh.position.set(x,yy,z);group.add(mesh)}
  piece(d.w/2,1.09,0,d.w,.01+2.18,.105,dark);piece(d.w/2,1.43,.075,d.w-.26,.81,.04,h.id==='lodge'?'#dfb679':'#94a9a9');piece(d.w/2,1.4,.10,d.w-.24,.07,.04,'#637471');
  piece(d.w-.17,.9,.15,.085,.20,.11,'#c0aa7a');piece(.18,1.36,-.07,.06,.16,.07,'#8a927c');
  scene.add(group);moving.push({id:d.id,group,base});
 }
 for(const h of structures){
  const {x,z,w,d,y}=h,l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2,hh=buildingHeight(h),store=['diner','garage','store'].includes(h.type);
  const oak=h.type==='lodge'||h.type==='cabin',frost='#e4e9e4',trim=h.type==='diner'?'#bdd5ce':h.type==='garage'?'#6c797b':'#d3d0b9';
  const deckColor=store?'#a1a9a0':'#9d8468';kit.box(x,y-.13,z,w+.05,.20,d+.05,'#88928c');kit.box(x,y+.03,z,w-.1,.055,d-.1,deckColor);
  if(h.type==='diner'){for(let ix=0;ix<Math.floor(w/.8);ix++)for(let iz=0;iz<Math.floor(d/.8);iz++)if((ix+iz)%2===0)kit.box(l+.47+ix*.80,y+.088,b+.49+iz*.80,.785,.012,.785,'#767e73')}
  else if(h.type==='store'){
   // Worn linoleum strips terminate at the interior edge of the walls.
   for(let ix=0;ix<13;ix++)for(let iz=0;iz<9;iz++){
    const stain=(ix*17+iz*23)%31,shade=(ix+iz)%2===0?'#acb1a1':stain<5?'#b7b7a5':'#babfae';
    kit.box(l+ix+.5,y+.092,b+iz+.5,.977,.014,.977,shade)
   }
  }else if(!store){for(let xx=l+.45;xx<r;xx+=.52)kit.box(xx,y+.087,z,.018,.009,d-.25,'#8e7961')}
  function wall(axis,pos,start,end,bottom,top,colour,offset=0,th=.22){
   if(end-start<.01||top-bottom<.01)return;
   if(axis==='x')kit.box((start+end)/2,bottom,pos+offset,end-start,top-bottom,th,colour);
   else kit.box(pos+offset,bottom,(start+end)/2,th,top-bottom,end-start,colour);
  }
  function panel(axis,pos,s0,s1,lo,hi,side){
   if(s1-s0<.01||hi-lo<.01)return;wall(axis,pos,s0,s1,lo,hi,h.wall);
   if(h.type==='store'){
    // Interior beadboard, wall cap and baseboard follow the same window and door openings.
    const base=Math.max(lo,y+.09),top=Math.min(hi,y+.82);
    if(top>base){
     wall(axis,pos,s0,s1,base,top,'#819082',-side*.12,.05);
     if(top>y+.75)wall(axis,pos,s0,s1,y+.73,y+.79,'#ada78c',-side*.155,.07);
    }
   }
   if(!store||h.type==='store'){
    for(let yy=y+.29;yy<y+hh;yy+=oak?.29:.35){
     if(yy<lo+.018||yy>hi-.02)continue;wall(axis,pos,s0,s1,yy,yy+.026,oak?'#695847':'#84908b',side*.113,.035);
    }
   }
  }
  function elevation(axis,pos,start,end,facing,gate=null){
   const entry=gate?.x??null,sign=facing,openings=facadeOpenings(h,start,end,gate);let last=start;
   for(const o of openings){
    panel(axis,pos,last,o.l,y+.06,y+hh,sign);panel(axis,pos,o.l,o.r,y+.06,o.lo,sign);panel(axis,pos,o.l,o.r,o.hi,y+hh,sign);
    if(o.door){
     wall(axis,pos,o.l-.105,o.l+.02,y+.06,o.hi+.11,trim,sign*.11,.14);wall(axis,pos,o.r-.02,o.r+.105,y+.06,o.hi+.11,trim,sign*.11,.14);
     wall(axis,pos,o.l-.11,o.r+.11,o.hi,o.hi+.15,trim,sign*.11,.15);
    }else if(o.shutter){
     wall(axis,pos,o.l,o.r,o.lo,o.hi,'#9eaaa3');for(let yy=o.lo+.23;yy<o.hi;yy+=.30)wall(axis,pos,o.l,o.r,yy,yy+.037,'#778887',sign*.13,.03);
     for(let k=0;k<3;k++){const xx=o.l+(o.r-o.l)*(k+.5)/3;wall(axis,pos,xx-.34,xx+.34,y+1.77,y+2.12,'#546973',sign*.14,.06)}
    }else{
     const warm=h.id==='lodge'||h.id==='diner'||h.id==='cottage';
     wall(axis,pos,o.l,o.r,o.lo,o.hi,warm?'#dfba86':'#879da7',0,.052);
     for(const edge of [o.l,o.r])wall(axis,pos,edge-.064,edge+.064,o.lo-.07,o.hi+.08,trim,sign*.105,.15);
     for(const yy of [o.lo,o.hi])wall(axis,pos,o.l-.14,o.r+.14,yy-.063,yy+.065,trim,sign*.12,.17);
     const m=(o.l+o.r)/2;wall(axis,pos,m-.042,m+.042,o.lo,o.hi,'#596c6b',sign*.04,.09);
     wall(axis,pos,o.l,o.r,o.lo+(o.hi-o.lo)*.55,o.lo+(o.hi-o.lo)*.55+.057,'#596c6b',sign*.04,.09);
     wall(axis,pos,o.l-.16,o.r+.16,o.lo-.07,o.lo-.01,frost,sign*.19,.26);
     if(!store&&!oak&&entry!==null){for(const q of [o.l-.36,o.r+.12]){wall(axis,pos,q,q+.24,o.lo,o.hi,'#5f7270',sign*.15,.09);for(let yy=o.lo+.14;yy<o.hi;yy+=.17)wall(axis,pos,q+.03,q+.21,yy,yy+.023,'#81908a',sign*.205,.025)}}
    }
    last=o.r;
   }
   panel(axis,pos,last,end,y+.06,y+hh,sign);
   wall(axis,pos,start,end,y+.07,y+.23,trim,-sign*.12,.075);
  }
  const rear=doors[h.id+'-rear'];elevation('x',f,l,r,1,doors[h.id]);elevation('x',b,l,r,-1,rear);elevation('z',l,b,f,-1);elevation('z',r,b,f,1);
  for(const xx of [l,r])for(const zz of [b,f])kit.box(xx,y,zz,.24,hh+.07,.26,oak?'#6b503b':trim);
  doorLeaf(h,doors[h.id]);if(rear){doorLeaf(h,rear);kit.label(h.id==='diner'?'DELIVERIES':h.id==='lodge'?'MUDROOM':h.id==='refuge'?'TRAIL ENTRANCE':'WOODSHED',rear.x,y+2.54,b-.17,1.67,.32,'#68756b','#ead9b4','',Math.PI)}
  if(store){
   kit.box(x,y+hh,z,w+.5,.25,d+.4,'#6a7072');kit.box(x,y+hh+.24,z,w+.58,.14,d+.48,frost);
   for(const zz of [b,f]){kit.box(x,y+hh+.34,zz,w+.5,.26,.24,h.wall);kit.box(x,y+hh+.60,zz,w+.54,.08,.31,frost)}
   kit.box(x+w*.27,y+hh+.37,z-.7,2.1,.8,1.4,'#87918f');kit.box(x+w*.27,y+hh+1.15,z-.7,2.16,.12,1.46,frost);
   for(let i=0;i<7;i++)kit.box(x+w*.27-.83+i*.27,y+hh+.5,z+.018,.13,.49,.04,'#566a6e');
  }else{
   const tall=h.type==='lodge'?2.85:h.type==='farm'?2.48:1.94,half=d/2+.55,ang=Math.atan2(tall,half),rise=y+hh,peak=rise+tall;
   for(const zz of [-1,1]){
    const midz=z+zz*half/2,cy=rise+tall*.5;
    kit.add('box',x,cy,midz,w+.85,.22,Math.hypot(half,tall)+.15,h.roof,zz*ang);
    kit.add('box',x,cy+.12,midz,w+.94,.14,Math.hypot(half,tall)+.18,frost,zz*ang);
   }
   // Solid clipped gable end triangles.
   const geomKey='gable-'+h.id;
   const g=new T.BufferGeometry(),v=[];
   for(const xx of [-w/2,w/2]){v.push(xx,0,-d/2,xx,tall,0,xx,0,d/2);v.push(xx,0,d/2,xx,tall,0,xx,0,-d/2)}
   g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();kit.geos[geomKey]=g;kit.add(geomKey,x,rise,z,1,1,1,h.wall);
   kit.box(x,peak+.12,z,w+.95,.10,.30,frost);
   const chx=h.id==='refuge'?x+2.8:x-w*.27,chz=h.id==='refuge'?z-1.97:z+.75;kit.box(chx,peak-.72,chz,.84,1.66,.83,'#9b7767');kit.box(chx,peak+.89,chz,1.06,.17,1.03,'#d7dcd0');kit.box(chx,peak+1.03,chz,.43,.08,.46,'#5d6766');
   const lattice=rng(h.id.charCodeAt(1)*70);for(let i=0;i<Math.ceil(w);i++){const xx=l+lattice()*w;kit.add('cone',xx,rise-.12,f+.54,.055,.18+lattice()*.32,.055,'#c1d9dc',Math.PI)}
  }
  if(h.type==='refuge'){
   kit.box(x,y+2.88,z,w-.23,.12,d-.23,'#bdac91');
   kit.label('EAST EVAC',x-1.84,y+2.47,b+.18,2.00,.40,'#5d6456','#f2dfb6','PINE LANE NORTH  /  COUNTY 6 EAST');
   kit.label('ORCHARD ROAD REFUGE',x-1.55,y+2.55,f+.19,3.5,.59,'#415b50','#f3e8cb','COUNTY AID STATION');
   kit.label('ORCHARD ROAD REFUGE',x+1.93,y+2.52,b-.19,3.05,.49,'#415b50','#f3e8cb','HEAT  ·  FIRST AID  ·  RADIO',Math.PI);
  }
  const dx=x+h.door;
  if(h.type==='lodge'||(!store&&h.type!=='relay')){
   const isLodge=h.type==='lodge',cw=isLodge?w-.45:3.65,cz=isLodge?1.7:1.3,cx=isLodge?x:dx;
   kit.box(cx,y+.055,f+cz/2,cw,.10,cz,'#9d8670');for(const q of [-1,1])kit.box(cx+q*(cw/2-.14),y+.15,f+cz-.1,.19,2.40,.20,'#79604a');
   kit.add('box',cx,y+2.72,f+cz/2,cw+.32,.17,cz+.35,'#63766f',.13);
   kit.add('box',cx,y+2.84,f+cz/2,cw+.38,.105,cz+.43,frost,.13);
   if(isLodge){
    kit.label('HEMLOCK LODGE',x-1.4,y+3.22,f+.20,6.4,.78,'#3d5049','#eddfb6','TRAILHEAD · EST. 1936');
    for(let q=0;q<19;q++){const xx=cx-cw/2+.24+q*(cw-.48)/18;const yy=y+2.63-.14*Math.sin(q/18*Math.PI);
     kit.beam(xx,yy+.12,f+cz+.12,xx,yy,f+cz+.12,.025,'#556b60');kit.glow(xx,yy-.035,f+cz+.12,.14,.20,.14,['#ffc483','#d57e66','#9bc6aa'][q%3])}
   }
  }else if(h.type==='diner'||h.type==='store'){
   const cw=w+.4;for(let q=0;q<Math.ceil(cw/.56);q++){const xx=x-cw/2+.28+q*.56;
    const color=h.type==='diner'?'#538c8d':q%2?'#c9d4bc':'#a4604a';kit.add('box',xx,y+2.72,f+.69,.568,.115,1.43,color,.23);kit.box(xx,y+2.36,f+1.39,.568,.23,.09,color)}
   const hue=h.type==='diner'?'#346170':'#6d453b';kit.label(h.name,x,y+3.23,f+.18,w-.64,.82,hue,'#f4dbaf',h.type==='diner'?'COFFEE · PIE · HOT PLATES':'GROCERIES & HARDWARE');
   if(h.type==='diner'){
    kit.beam(l+.27,y+3.65,f+.18,r-.27,y+3.65,f+.18,.055,'#e7a48d');
    kit.box(l+.3,y+2.8,f+1.14,.16,1.44,1.75,'#4b7478');
    kit.label('EAT',l+.40,y+3.55,f+1.18,1.33,.86,'#396d70','#f3bd98','OPEN LATE',Math.PI/2);
   }
  }else if(h.type==='garage'){kit.label('BROOK SERVICE',x,y+3.17,f+.17,w-.52,.8,'#4a666a','#e8d9ad','GASOLINE · REPAIRS')}
  if(h.type==='chapel'){
   const tx=x+2.77,tz=f-1.23,ty=y+hh+1.05;
   kit.box(tx,ty,tz,2.24,2.62,2.18,'#a0aa98');
   for(let q=0;q<4;q++){kit.box(tx,ty+.65+q*.27,tz+1.105,1.37,.11,.09,'#63746c');kit.box(tx+1.13,ty+.65+q*.27,tz,.08,.11,1.37,'#63746c')}
   kit.box(tx,ty+2.58,tz,2.57,.22,2.49,'#dfe5d9');kit.add('cone4',tx,ty+3.86,tz,3.36,2.37,3.36,'#708480',0,.785);
   kit.beam(tx,ty+4.91,tz,tx,ty+5.71,tz,.08,'#697c71');kit.beam(tx-.22,ty+5.45,tz,tx+.22,ty+5.45,tz,.067,'#697c71');
   kit.label('ST. AGNES',x,y+2.85,f+.18,3.62,.68,'#50665a','#f0dfb9','EST. 1908');
   for(let n=0;n<3;n++){const wx=x-1.20+n*1.2;kit.box(wx,y+3.22,f+.15,.55,.90,.06,['#839d9d','#b48d75','#84968a'][n]);kit.box(wx,y+3.69,f+.19,.58,.045,.05,'#687778')}
  }
  if(h.type==='relay')kit.label('COUNTY RELAY',x,y+2.48,f+.17,3.8,.49,'#51696d','#e2e1c8');
  if(h.type==='cabin')kit.label('SAWYER',dx,y+2.49,f+.17,2,.38,'#6b5941','#eadfbe');
  if(h.type==='home'||h.type==='farm')kit.label(h.id==='maple'?'22':h.id==='juniper'?'14':h.id==='cottage'?'08':'FROST',dx+1.32,y+1.62,f+.15,.54,.36,'#4f625c','#e7dfbb');
  if(['lodge','chapel','cottage','diner'].includes(h.id))kit.add('porch-lantern',dx-1.52,y+1.37,f+.16,1.22,1.22,1.22,'#ffffff');
  else{kit.box(dx+1.48,y+1.65,f+.20,.23,.32,.28,'#63716b');kit.glow(dx+1.48,y+1.86,f+.33,.22,.26,.20,'#f5c385')}
  if(['lodge','store','juniper'].includes(h.id))kit.add('cedar-wreath',dx+1.57,y+1.9,f+.22,1.05,1.05,1.05,'#ffffff');
  if(h.type==='lodge'||h.type==='diner'){for(let i=0;i<Math.floor(w/2.4);i++)kit.add('snow-eave',l+1.1+i*2.4,y+(h.type==='lodge'?2.80:2.59),f+(h.type==='lodge'?1.82:1.44),1,1,1,'#ffffff')}
  // Radios, notices, and paintings break up the interior backs and show the purpose of each building.
  const cards={refuge:['COUNTY RELIEF','PINE LANE STATION'],chapel:['MIDNIGHT SERVICE','CHRISTMAS EVE'],lodge:['PINE TRAIL','HIKERS SIGN IN'],home:['WINTER FAIR','DECEMBER 18'],cabin:['LINE SERVICE','CERAMIC FUSES'],diner:['TODAY’S PIE','BLUEBERRY · 2.50'],store:['WINTER STOCK','GLOVES · LANTERNS'],garage:['BROOK TOWING','NIGHT SERVICE'],farm:['FROST FARM','APPLE CIDER'],relay:['VHF / CH 06','KEEP CLEAR']};
  dressLandmark(kit,h,hh);
  const a=cards[h.type]||cards.home;kit.label(a[0],rear&&Math.abs(x+w*.18-rear.x)<1.8?x-w*.21:x+w*.18,y+1.95,b+.14,2.1,.94,'#8d927a','#f0e6c7',a[1]);
 }
 return moving;
}
