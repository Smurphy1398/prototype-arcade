// Local storytelling. Pigmented paper, a saw-cut endgrain, tarnished porch joinery.
export function countyPrint(T,notice=false){
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=960;
 const g=canvas.getContext('2d');let seed=7545;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function type(txt,y,size,color,f='Georgia'){
  g.fillStyle=color;g.font='bold '+size+'px '+f;g.textAlign='center';g.fillText(txt,384,y,677)
 }
 function poly(c,vertices){
  g.fillStyle=c;g.beginPath();vertices.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()
 }
 const paper='#e5cca0',red='#933e27',ink='#213a35';
 rect(0,0,768,960,paper);
 g.strokeStyle=ink;g.lineWidth=6;g.strokeRect(32,32,704,896);
 g.save();g.beginPath();g.rect(49,53,670,684);g.clip();
 rect(48,48,676,690,notice?'#475053':'#81968a');
 g.fillStyle='#e7b06c';g.beginPath();g.arc(496,299,112,0,Math.PI*2);g.fill();
 for(const [i,c] of ['#ced0ba','#73817b','#45615a','#293e38'].entries()){
  const v=[[0,780]];
  for(let j=0;j<=28;j++)v.push([j*28,365+i*76+Math.sin(j*.31+i*1.3)*68-r()*52]);
  poly(c,[...v,[780,780]]);
 }
 poly('#e3d7bc',[[0,460],[290,565],[496,583],[768,428],[768,780],[0,780]]);
 poly('#6d8a87',[[334,558],[468,610],[297,737],[558,737],[500,678],[550,604]]);
 function pine(x,y,h,c){
  rect(x-4,y-h*.74,8,h*.74,c);
  for(let k=0;k<11;k++){
   const yy=y-h+k*h*.068,w=h*(.032+.015*k);
   poly(c,[[x,yy],[x-w,yy+.23*h],[x,yy+.186*h],[x+w,yy+.231*h]]);
  }
 }
 for(let i=0;i<115;i++){
  let x=r()*768;pine(x,574-Math.abs(x-400)*.27,r()*123+19,'#3d5249')
 }
 for(const x of [44,90,157,248,620,700,745])pine(x,760,258+r()*270,ink);
 if(notice){
  rect(0,53,768,124,red);type('THIN ICE',151,102,'#f5e6c7','Arial');
  poly(red,[[284,548],[384,358],[484,548]]);type('!',526,128,paper,'Arial');
 }else type('ICY BROOK',160,91,'#f8eaca');
 g.restore();
 type(notice?'WINTER ADVISORY':'HEMLOCK LODGE',825,62,red);
 type(notice?'STAY ON MARKED TRAILS':'P I N E   L A N E     •     E S T.   1 9 3 6',882,30,ink,'Arial');
 for(let i=0;i<43000;i++){
  g.globalAlpha=r()*.25;rect(r()*768,r()*960,1+r()*3,1+r()*2,r()<.58?paper:ink)
 }
 for(let k=0;k<16;k++){
  g.globalAlpha=.16;rect(r()*735,r()*900,1,80+r()*200,paper)
 }
 g.globalAlpha=1;
 const texture=new T.CanvasTexture(canvas);texture.encoding=T.sRGBEncoding;texture.anisotropy=4;
 return texture;
}
function reliefPrint(T,root,t,x,y,z,w,a){
 const m=new T.Mesh(new T.PlaneGeometry(w,w*1.25),new T.MeshLambertMaterial({map:t}));
 m.position.set(x,y,z);m.rotation.y=a;root.add(m)
}
function aura(T,root,x,y,z,scale,opacity,tint=0xff9b42){
 const c=document.createElement('canvas');c.width=c.height=128;
 const ctx=c.getContext('2d'),f=ctx.createRadialGradient(64,64,0,64,64,64);
 for(const [k,a] of [[0,1],[.21,.48],[.52,.155],[1,0]])f.addColorStop(k,'rgba(255,255,255,'+a+')');
 ctx.fillStyle=f;ctx.fillRect(0,0,128,128);
 const m=new T.SpriteMaterial({map:new T.CanvasTexture(c),color:tint,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false});
 const sprite=new T.Sprite(m);sprite.position.set(x,y,z);sprite.scale.set(scale,scale,1);root.add(sprite);
}
function pineRope(T,j,left,right,y,z,drop,snow){
 const r=j.random;
 const len=right-left,branches=Math.ceil(len*29);
 const tuft=new T.ConeGeometry(.5,1,5,1);
 for(let i=0;i<branches;i++){
  const t=i/branches,xx=left+len*t,yy=y-drop*Math.sin(Math.PI*t);
  const k=r()*6.28;
  j.piece(tuft,'solid',[0x1d423a,0x253b30,0x425642,0x345043][i%4],
   [xx,yy+.052*Math.sin(k),z+.046*Math.cos(k)],[.09+r()*.082,.24+r()*.086,.10],[k*.16,0,1.18+r()*.84]);
  if(i%6===0)j.piece(j.sphere,'metal',0xa5341e,[xx,yy-.047,z+.105],[.062,.065,.063]);
  if(snow&&i%4===0)j.piece(j.sphere,'windpack',0xdce3da,[xx,yy+.08,z+.03],[.198,.065,.096]);
 }
 tuft.dispose()
}
function entrance(T,j,p,advisory){
 const d=p.doors.find(x=>x.side==='south'),{x,y,z}=d;
 const h=p.h,lodge=h.id==='lodge',r=j.random;
 // Door and all face-mounted trim stay with the live leaf.
 const xx=x-(lodge?2.12:1.038);
 j.box('fir',0xedccaf,xx,y+1.52,z+.183,.49,.59,.065);
 reliefPrint(T,j.group,advisory,xx,y+1.52,z+.218,.412,0);
 for(const edge of [-1,1]){
  const lx=x+(lodge?2.25:1.54)*edge,az=z+1.45;
  aura(T,j.group,lx,y+2.29,az+.13,1.74,.37);
 }
 const n=lodge?3:1;
 for(let i=0;i<n;i++){
  const u=x+(i-(n-1)/2)*(lodge?3:4.9);
  pineRope(T,j,u-(lodge?1.5:2.45),u+(lodge?1.5:2.45),y+2.709,z+1.78,.14,true)
 }
 // Tapered discolouration trails below the post collars.
 const drip=new T.ConeGeometry(.5,1,4,1);
 for(const b of p.boxes.filter(b=>b.kind==='post')){
  for(let i=0;i<11;i++){
   const len=r()*.246;
   j.piece(drip,'solid',0x442819,[(b.minX+b.maxX)*.5+(r()-.5)*.17,y+2.38-len*.5,b.maxZ+.014],[.006+r()*.011,len,.003],[0,0,Math.PI]);
  }
 }
 drip.dispose()
}
export function relics(T,j,plans,land,place){
 const lodge=plans.find(p=>p.h.id==='lodge').h;
 const {x,y,z}=lodge;
 const print=countyPrint(T),advisory=countyPrint(T,true);
 print.name='winter-1936';advisory.name='thin-ice';
 j.box('fir',0xbb9474,x-5.94,y+1.97,z-.86,.116,1.64,1.36);
 j.box('metal',0xa9834d,x-5.873,y+1.97,z-.86,.021,1.51,1.21);
 reliefPrint(T,j.group,print,x-5.857,y+1.97,z-.86,1.14,Math.PI/2);
 const fx=x-4.4,fz=z-3.9;
 pineRope(T,j,fx-1.31,fx+1.31,y+1.95,fz+1.101,.082,false);
 for(const i of [-1,1]){
  j.piece(j.rod,'solid',0xe9cca2,[fx+i*1.06,y+2.075,fz+.795],[.083,.241,.083]);
  j.piece(j.sphere,'lit',0xffcb60,[fx+i*1.06,y+2.222,fz+.795],[.037,.082,.037]);
  aura(T,j.group,fx+i*1.06,y+2.222,fz+.807,.58,.48);
 }
 aura(T,j.group,fx,y+.688,fz+1.32,2.46,.48);
 aura(T,j.group,x+1.03,y+1.11,z-3.54,1.37,.14,0xffaf40);
 for(const xx of [-1.75,2.1])aura(T,j.group,x+xx,y+3.04,z-3.36,1.67,.41);
 const C=plans.find(p=>p.h.id==='cabin').h;


 aura(T,j.group,C.x-2.56,C.y+1.56,C.z+3.05,1.78,.25);
 for(const plan of plans)entrance(T,j,plan,advisory);
 // Apply individual endgrain rings over the cut faces of the existing firewood.
 const p=place.props.find(p=>p.type==='woodpile'&&p.z<0);
 if(p){
  const base=p.floorY??land.ground(p.x,p.z)+(p.onGrade?0:.09);
  // Windpack buildup under the downhill cut ends, tapering into the existing bank.
  const drift=new T.PlaneGeometry(3.52,2.72,30,22);drift.rotateX(-Math.PI/2);
  const vertices=drift.attributes.position;
  for(let i=0;i<vertices.count;i++){
   const u=vertices.getX(i),v=vertices.getZ(i),rad=Math.hypot(u*.67,v*.99);
   const weight=1-T.MathUtils.smoothstep(rad+.033*Math.sin(7*u+v),.48,1.08);
   const below=Math.min(base-.34,land.terrainBed(p.x+u,p.z+v)-.16);
   vertices.setY(i,T.MathUtils.lerp(below,base+.081+.028*Math.sin(4*u-3*v)+.04*Math.cos(v*7),weight))
  }
  drift.computeVertexNormals();
  j.piece(drift,'windpack',0xbacdd5,[p.x,0,p.z],[1,1,1]);drift.dispose();
  for(let row=0;row<3;row++)for(let i=0;i<6-row;i++){
   const cx=p.x+(i-(5-row)/2)*.32+.038,cy=base+.17+row*.23,cz=p.z+p.d*.47;
   j.piece(j.rod,'cedar',0xb5aa98,[cx-.019,cy,cz-p.d*.47],[.279,p.d*.944,.279],[Math.PI/2,.044,0],[.87,1.8],[j.random(),j.random()]);
   const plane=new T.CircleGeometry(.134,9);
   j.piece(plane,'oak',0xf4e6d0,[cx,cy,cz+.012],[1,1,1],[0,0,i*1.35],[3,3],[j.random(),j.random()]);
   for(let k=0;k<4;k++){
    const radius=.027*(k+1)+j.random()*.01,ring=new T.RingGeometry(radius-.004,radius,13);
    j.piece(ring,'solid',0x785737,[cx,cy,cz+.014],[1,.88,1],[0,0,i]);ring.dispose()
   }
   plane.dispose()
  }
 }
}

