
// Non-interactive dressing. Reads floor metadata, never writes to the tower or registers objects.
import {meridianMaterials,meridianKit,meridianInk} from './materials.js'
import {finishCatalog} from './catalog.js'
export function createRooms(){
const palette=meridianMaterials(THREE,finishCatalog,{},'/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.ah.9-74b8a18c5211/world/tower/finishes/');
const ink=meridianInk(THREE),variants=new Map();
function refine(f,room,k){
 if(variants.has(k))return variants.get(k);
 const kit=meridianKit(THREE,palette,5*f.i),{box,tube,orb,panel,rod,mesh,light,finish}=kit;
 const {plaque,print,poster}=ink,{x0,x1,z0,z1}=room,pi=Math.PI,Q=pi/2;
 const brass='satin',jade='verde',stone='calacatta',wood='walnut',steel=0x344042,inkwell=0x172124,
 ivory=0xd5bf98,lip=0xc69950,glow='!ffe4aa',warm=0xffbc75,oak='oak',teal=0x204849,red=0x712939;
 const W=x1-x0,D=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;
 // A local wall frame. +U goes viewer-right, +V points into the room.
 function frame(x,z,angle=0){
   const s=Math.sin(angle),c=Math.cos(angle);
   const p=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
   const block=(u,y,v,w,h,d,m,roll=0)=>{let [X,Z]=p(u,v);box(X,y,Z,w,h,d,m,angle,0,roll)};
   const face=(u,y,v,w,h,m,roll=0)=>{let [X,Z]=p(u,v);panel(X,y,Z,w,h,m,angle,0,roll)};
   function trim(u,y,v,w,h,b,m){
    for(let t of [-1,1]){block(u+t*(w-b)/2,y,v,b,h,.022,m);block(u,y+t*(h-b)/2,v,w-b*2,b,.022,m)}
   }
   function art(u,y,v,w,h,m){block(u,y,v,w+.105,h+.105,.05,inkwell);trim(u,y,v+.033,w+.065,h+.065,.028,brass);face(u,y,v+.04,w,h,m)}
   function pier(u,v,width=.32,high=4.6,m=jade){
    block(u,high/2,v,width,high,.12,m);
    for(let j=-2;j<=2;j++)block(u,high/2,v+.073,.018,high-.66,.034,j%2?inkwell:brass);
    for(let s of [0,1])for(let j=0;j<3;j++)block(u,s?high-.09-.092*j:.09+.092*j,v+.035,width+.18-j*.052,.085,.19-j*.02,j===1?brass:m);
   }
   function sconce(u,v,y=2.5){
    block(u,y,v,.25,1.12,.065,inkwell);trim(u,y,v+.04,.21,1.06,.016,brass);
    for(let i=-1;i<=1;i++)block(u+i*.082,y,v+.105,.066,.82-.21*Math.abs(i),.095,glow);
    for(let s of [-1,1])block(u,y+s*.33,v+.16,.29,.038,.04,brass);
   }
   return {block,face,trim,art,pier,sconce,p};
 }
 function floor(m,X=x0+.15,Z=z0+.15,U=x1-.15,V=z1-.15,height=.004){
   panel((X+U)/2,height,(Z+V)/2,U-X,V-Z,m,0,-Q);
 }
 function border(x,z,w,d,m,t=.045,y=.01){
   for(let s of [-1,1]){
    box(x,y,z+s*d/2,w+t,.004,t,m);box(x+s*w/2,y,z,t,.004,d-t,m);
   }
 }
 function rug(x,z,w,d,m){floor(m,x-w/2,z-d/2,x+w/2,z+d/2,.017);border(x,z,w-.13,d-.13,lip,.048,.021);border(x,z,w-.27,d-.27,ivory,.018,.021)}
 // Restrict joinery to existing full-height partitions. Clip at room limits and leave
 // the original jambs, door voids, facade glazing and upper transoms alone.
 function line(field,base,options={}){
   for(const p of f.walls){
    if(!p.s91Part||p.base!==0||p.h<4.6)continue;
    let along=p.w>p.d,o=along?p.z:p.x,lo=along?z0:x0,hi=along?z1:x1;
    let side=Math.abs(o-lo)<.01?1:Math.abs(o-hi)<.01?-1:0;if(!side)continue;
    let a=Math.max(along?x0:z0,along?p.x-p.w/2:p.z-p.d/2)+.14;
    let b=Math.min(along?x1:z1,along?p.x+p.w/2:p.z+p.d/2)-.14;
    let len=b-a;if(len<.45)continue;
    const m=(a+b)/2,angle=along?(side>0?0:pi):side*Q;
    if(options.skip?.(angle,m))continue;
    const {block,trim,pier,sconce}=frame(along?m:o,along?o:m,angle);
    const rail=options.rail||1.1;
    if(field)block(0,(4.55+rail)/2,.124,len,4.55-rail,.02,field);
    if(base)block(0,rail/2,.142,len,rail,.026,base);
    for(const [y,h,v,d,c] of [[.105,.21,.164,.041,inkwell],[.22,.024,.17,.04,lip],[rail-.075,.035,.17,.038,brass],[rail,.085,.162,.09,base||wood],[4.47,.21,.156,.106,options.crown||wood],[4.345,.055,.186,.065,brass],[4.25,.032,.147,.03,lip],[4.61,.092,.211,.17,inkwell]])block(0,y,v,len,h,d,c);
    let n=Math.max(1,Math.round(len/(options.pitch||1.48))),step=len/n;
    for(let j=0;j<n;j++){
     const u=step*(j+.5)-len/2;
     if(base)trim(u,(rail+.16)/2,.165,step-.12,rail-.42,.022,options.inset||lip);
     if(!options.plain)trim(u,2.72,.15,step-.145,2.79,.026,options.edge||brass);
     if(j)block(u-step/2,2.7,.147,.047,3.18,.035,options.edge||wood);
    }
    if(options.piers&&len>2.4)for(let s of [-1,1])pier(s*(len/2-.23),.19,.24,4.56,options.piers);
   }
 }
 // Trim only existing apertures above and outside the leaf.
 if([2,3,5,6,7].includes(k))for(let d of f.doors){
   const vertical=d.axis==='z',u=vertical?d.z:d.x,o=vertical?d.x:d.z,
     a=vertical?x0:z0,b=vertical?x1:z1,sign=Math.abs(o-a)<.01?1:Math.abs(o-b)<.01?-1:0;
   if(!sign||u<(vertical?z0:x0)||u>(vertical?z1:x1))continue;
   const F=frame(d.x,d.z,vertical?sign*Q:sign===1?0:pi),span=d.span||d.w,h=d.h||2.45;
   F.block(0,(4.6+h)/2,.134,span+.268,4.6-h,.031,wood);
   F.block(0,h+.098,.18,span+.37,.133,.099,wood);
   F.block(0,h+.188,.205,span+.43,.042,.102,brass);
   for(let s of [-1,1]){F.block(s*(span/2+.084),h/2,.185,.145,h,.105,wood);F.block(s*(span/2+.098),h/2,.241,.022,h,.013,brass)}
 }
 function coffer(X,Z,U,V,n,m,base,bars,lit=false){
   let dx=(U-X)/n,dz=(V-Z)/m;
   box((X+U)/2,4.647,(Z+V)/2,U-X,.04,V-Z,base);
   for(let j=0;j<=m;j++){
    const z=Z+j*dz;box((X+U)/2,4.54,z,U-X+.15,.17,.18,bars);box((X+U)/2,4.45,z,U-X+.15,.024,.082,brass);
   }
   for(let i=0;i<=n;i++){
    const x=X+i*dx;box(x,4.536,(Z+V)/2,.18,.17,V-Z,bars);box(x,4.446,(Z+V)/2,.082,.026,V-Z,brass);
    if(i<n)for(let j=0;j<m;j++)border(x+dx/2,Z+(j+.5)*dz,dx-.46,dz-.46,lit?glow:lip,.03,4.619);
   }
 }
 function chandelier(x,z,r=1,y=3.21){
   tube(x,(4.64+y)/2,z,.058,4.64-y,.058,brass);tube(x,4.43,z,r*.54,.115,r*.54,brass);
   for(let j=0;j<3;j++){
    const R=r*(1-.25*j),Y=y-.19*j;
    tube(x,Y,z,R*2,.16,R*2,glow);
    for(let s of [-1,1])tube(x,Y+s*.086,z,2.03*R,.032,2.03*R,brass);
    for(let a=0;a<16;a++)tube(x+Math.cos(a*pi/8)*R,Y,z+Math.sin(a*pi/8)*R,.033,.18,.033,lip);
   }
   for(let a=0;a<4;a++)rod(x,4.34,z,x+Math.cos(a*Q)*r,y,z+Math.sin(a*Q)*r,.026,brass);
   orb(x,y-.54,z,.22,.2,.22,glow);
 }
 function shade(x,y,z,r=.23){
   tube(x,y-.24,z,.038,.45,.038,brass);tube(x,y-.46,z,r*1.06,.052,r*1.06,inkwell);
   mesh(new THREE.CylinderGeometry(.34,.5,1,18),x,y,z,r*2,r*1.5,r*2,glow);
   for(let s of [-1,1])tube(x,y+s*r*.74,z,r*(1.72-.32*s),.023,r*(1.72-.32*s),brass);
 }
 function curtain(x,z,angle,w,color){
  let {block}=frame(x,z,angle);
  for(let j=0;j<21;j++)block((j/20-.5)*w,2.24,.015+.057*Math.sin(j*pi/2),w/18,4.19+.035*Math.cos(j),.099,j%4===3?inkwell:color);
  block(0,4.35,.012,w+.16,.16,.23,wood);block(0,4.265,.025,w+.16,.024,.23,brass);
 }
 function papers(x,y,z,n){
  for(let i=0;i<n;i++){let a=i*.79;box(x+.11*Math.cos(a),y+i*.004,z+.075*Math.sin(a),.224,.003,.293,i%4?0xdfcfaa:0xa98e67,a)}
 }
 function clock(x,y,z,r){
  for(const [d,s,c] of [[0,1,brass],[.034,.925,inkwell],[.058,.84,ivory]])tube(x,y,z+d,r*2*s,.045,r*2*s,c,0,Q);
  for(let i=0;i<12;i++){let a=i*pi/6;box(x+Math.sin(a)*r*.72,y+Math.cos(a)*r*.72,z+.085,.023,r*.13,.017,inkwell,0,0,-a)}
  for(let [a,l] of [[2.24,.4],[1.78,.63]])rod(x,y,z+.12,x+r*l*Math.sin(a),y+r*l*Math.cos(a),z+.12,.04,inkwell);
 }
 function column(x,z){
  for(let j=0;j<4;j++){let t=Q*j,F=frame(x,z,t);F.block(0,2.42,.379,.77,3.91,.021,jade);
   for(let u=-3;u<=3;u++)F.block(u*.094,2.45,.399,.023,3.8,.027,u%3===0?lip:inkwell);
   F.block(0,.255,.495,.993,.49,.031,wood);
  }
  for(let y of [.5,.58,4.32,4.4])box(x,y,z,.92,.054,.92,brass);
 }
 // Wall textiles and fixtures follow the room schedule. The grand stair and double-height well
 // are left open. Floating metalwork is supported from the edge of the mezzanine.
 if(k===0){
   // Light the reveal along the existing balcony edge, clear of both stair runs.
   for(let x of [-11.1,-8,-4.8,-1.6,1.6,4.8,8,11.1]){
    box(x,4.611,13.088,3.08,.076,2.21,teal);
    border(x,13.088,2.921,2.025,lip,.038,4.564);
    box(x,4.536,13.088,1.73,.054,.65,brass);
    box(x,4.494,13.088,1.608,.04,.551,glow);
    for(let j=-2;j<=2;j++)box(x+j*.272,4.467,13.088,.019,.023,.56,brass)
   }
   for(let x of [-13.5,13.5]){
    box(x,4.812,20.7,.124,.301,12.6,jade);
    box(x,4.658,20.7,.182,.052,12.6,brass);
    box(x,4.916,20.7,.147,.044,12.6,glow)
   }
   floor(stone);line(stone,jade,{piers:jade,crown:jade,pitch:2.05});
   for(let x of [-11.8,-9.2,-2.45,2.45,9.2,11.8])floor(jade,x-.108,11.97,x+.108,26.84,.007);
   for(let x of [-2.63,2.63,-8.99,8.99])floor(brass,x-.03,11.97,x+.03,26.84,.009);
   const F=frame(-5.8,19.7);
   F.block(0,.65,.017,6.77,1.18,.045,jade);F.block(0,.14,.05,6.8,.16,.067,brass);
   for(let j=-3;j<=3;j++){F.trim(j*.947,.708,.06,.84,.83,.028,brass);if(Math.abs(j)>1)for(let s of [-1,0,1])F.block(j*.947+.12*s,.704,.077,.04,.48-.18*Math.abs(s),.028,brass)}
   F.art(1.42,.72,.092,1.921,.48,plaque('RECEPTION','REGISTRY    •    PORTER    •    MAIL'));
   for(let x of [-8.56,-3.05])shade(x,1.75,19.12,.245);
   papers(-5.3,1.274,19.21,5);
   for(let x of [-8.85,-2.75]){
    tube(x,1.904,18.09,.068,1.35,.068,brass);tube(x,1.36,18.09,.16,.26,.16,inkwell);
    for(let j=0;j<3;j++)tube(x,2.55+j*.105,18.09,.22+j*.12,.102,.22+j*.12,brass);
   }
   const H=frame(-5.8,18.08);
   for(let j=0;j<3;j++)H.block(0,2.87+.194*j,0,6.82-j*.41,.215,.25,j===1?brass:jade);
   H.art(0,3.09,.172,5.27,.8,plaque('M E R I D I A N','G R A N D    H A L L      •      M C M X X X I','#143331','#f7d797',6.4));
   for(let x of [-8.85,-2.75])rod(x,3.36,18.05,x,4.68,14.31,.04,brass);
   // Fascia runs outside the clear air volume of the mezzanine.
   for(let [y,h,d,m] of [[4.84,.3,.17,jade],[4.67,.065,.23,brass],[5.007,.06,.23,lip]])box(0,y,14.43,26.92,h,d,m);
   for(let x=-13;x<=13;x+=.5)box(x,4.84,14.527,.022,.22,.038,brass);
   for(let x of [-4,4,-10,10]){const wall=frame(x,11.7);wall.sconce(0,.25,2.3)}
   clock(-5.8,3.97,18.07,.48);box(-5.8,3.52,18.083,.29,.34,.174,brass);
   for(let u of [-2.8,-1.6,0,1.6,2.8])H.block(u,3.09,.098,.15,.53,.18,brass);
   for(let x of [-8.85,-2.75])tube(x,2.73,18.09,.069,.34,.069,brass);
   box(-5.8,1.248,18.8,6.81,.039,1.81,stone);
   box(-5.8,1.233,19.719,6.83,.056,.052,brass);
   for(let x of [-8.3,-3.1])light(x,2.28,19.8,warm,1.3,5.4);
   light(-5.5,3.32,13.51,0xffdda9,.82,8);
 }
 if(k===1){
   floor('palladio');line(0x435d58,wood,{edge:0xbb8f58,piers:wood});
   coffer(-40.17,-23.58,-28.1,-12.85,4,3,0x988776,teal);
   const F=frame(-34.2,-23.8);
   for(let side of [-1,1])F.sconce(side*5.15,.25,2.68);
   // Glazed bands, individually framed sample cards and a striped shop canopy.
   for(let j=-6;j<=6;j++){
    F.block(j*.68,3.57,.46,.675,.07,.78,j%2?teal:ivory);
    F.block(j*.68,3.29,.815,.676,.55,.064,j%2?teal:ivory);
    F.block(j*.68,3.01,.826,.678,.035,.084,brass);
   }
   F.art(-.2,3.81,.91,6.37,.91,plaque('A L D E R    &    S O N','CLOTHIERS      /      ALTERATIONS     •     M','#43262a','#ffdc9f',6.8));
   for(let j=0;j<12;j++){
    let u=-3.79+j*.364;
    F.block(u,2.07,.197,.341,1.58,.06,[red,teal,0x977544,inkwell,0x786653,0x5c765b][j%6]);
    for(let t of [-1,1])F.block(u+t*.095,2.07,.231,.012,1.54,.013,lip);
    F.block(u,1.56,.242,.22,.1,.026,ivory);
   }
   for(let j=-4;j<=4;j++)F.block(j*.9,3.034,.206,.86,.27,.069,'reeded');
   F.art(-1.93,2.22,.299,1.03,1.43,poster('SPRING','THE  EXCHANGE   /   M',1));
   F.art(4.41,2.11,.24,1.24,1.8,poster('ALDER','CUT  TO  MEASURE',2));
   for(let i=0;i<5;i++)box(-36.08,1.27+.068*i,-23.06,.7-i*.04,.065,.42,[red,lip,teal,ivory,red][i],i*.04);
   for(let x of [-37.3,-31.3]){chandelier(x,-21.27,.47,3.28);light(x,2.76,-21.94,warm,1.65,6.6)}
   rug(-34.3,-19.35,7.82,2.88,'twill');
 }
 if(k===2){
   floor('twill');line(0x637a71,wood,{plain:true,edge:0x324e45});
   coffer(-6.09,19.12,6.09,26.72,5,4,0x89918b,steel);
   const F=frame(0,18.9);
   F.art(0,3.43,.217,3.82,.71,plaque('THE CITY DESK','05    /    EDITORS’ ROOM     •     NIGHT EDITION','#243738','#e8e1c1',5.25));
   for(let s of [-1,1]){
    F.block(s*.929,1.45,.183,.09,2.9,.095,wood);
    F.block(s*3.46,2.14,.187,3.89,1.82,.072,inkwell);
    F.trim(s*3.46,2.14,.243,3.92,1.85,.08,brass);
   }
   const proof=print('Emergency edition',360,488,(a,w,h)=>{
     a.fillStyle='#d6c7a3';a.fillRect(0,0,w,h);a.fillStyle='#302e28';a.font='bold 43px Georgia';a.fillText('The City Record',14,51,330);a.fillRect(14,65,330,5);a.font='bold 31px Arial';a.fillText('PORT FALLS SILENT',15,111,328);
     for(let c=0;c<3;c++)for(let i=0;i<32;i++)a.fillRect(16+c*111,133+i*10,99-(i*33%9),4);
     a.fillStyle='#504d42';a.fillRect(16,129,211,146);a.fillStyle='#a49e89';for(let j=0;j<7;j++)a.fillRect(20+j*30,221-j%3*25,26,52+j%3*25)
   });
   const columns=print('Night proof',360,488,(a,w,h)=>{
     a.fillStyle='#dfd1ab';a.fillRect(0,0,w,h);a.fillStyle='#483928';a.font='bold 39px Georgia';a.fillText('NIGHT  WIRE',16,56,325);a.fillRect(16,77,325,6);
     for(let i=0;i<24;i++)a.fillRect(16,102+i*15,319-(i*137%26),6);
     a.strokeStyle='#a23f2a';a.lineWidth=6;a.beginPath();a.ellipse(107,177,85,34,.09,0,7);a.stroke()
   });
   for(let j=0;j<5;j++){let x=-4.83+j*.69;F.face(x,2.26+(j%2)*.09,.27,.55,.81,j%2?columns:proof,(j-2)*.052);F.block(x,2.62+(j%2)*.09,.28,.13,.04,.015,red)}
   for(let j=0;j<8;j++){let y=1.49+j*.19;F.block(3.38,y,.24,3.45,.013,.02,ivory);
    for(let t=0;t<3;t++)F.block(2.22+t*.91,y+.079,.253,.61-.14*((t+j)%3),.049,.024,(t+j)%5?ivory:0xba5437)}
   for(let x of [-4.9,-2.05,2.14,4.86]){box(x,4.29,20.5,2,.15,.49,steel);for(let s of [-1,1])tube(x,4.18,20.5+s*.12,.073,1.82,.073,'!e3fff1',0,0,Q)}
   // Typewriter, platen and copy stack on the night desk.
   box(-2.659,.895,19.528,.452,.129,.299,steel);
   box(-2.659,.941,19.659,.443,.022,.164,inkwell,0,.14);
   tube(-2.659,1.041,19.435,.087,.472,.087,inkwell,0,0,Q);
   box(-2.659,1.148,19.425,.264,.235,.012,ivory,0,-.094);
   for(let j=0;j<3;j++)for(let i=0;i<10;i++)tube(-2.83+i*.038,.967-j*.006,19.626+.04*j,.023,.021,.023,ivory);
   for(let j=0;j<5;j++)box(-2.674,1.213-.022*j,19.438,.19-j*.013,.006,.006,steel);
   for(let x of [-2.6,2.65])light(x,3.43,20.19,0xd7f5eb,1.57,6);
   const side=frame(-6.3,22,Q);side.art(.5,2.29,.21,1.41,1.99,poster('LAST CALL','PRESS   /   04 : 17'));
   papers(-3.15,.837,19.62,6);papers(2.18,.89,19.67,4);papers(-1.71,.012,20.61,3);
   clock(0,2.85,19.191,.202);
 }
 if(k===3){
   floor(oak,-13.49,-22.2,-5.55,-11.89);floor(oak,-16,-19.99,-13.49,-11.89);
   line('linen',wood,{edge:0x865439,rail:.95});
   rug(-8.9,-19.69,5.14,4.46,'axminster');
   const east=frame(-5.4,-18.69,-Q);
   east.art(.19,2.18,.214,1.73,2.4,poster('MERIDIAN','A   HOME   ABOVE   THE   HARBOR',1));
   for(let x of [-12.89,-9.96,-6.14])curtain(x,-22.19,0,.68,0x35645c);
   box(-9.43,4.35,-22.09,7.81,.22,.34,wood);box(-9.43,4.212,-22.09,7.81,.035,.36,brass);
   box(-9.55,4.587,-17.1,7.82,.1,10.29,0xaf9980);
   for(let i=0;i<3;i++)border(-9.55,-17.1,7.54-i*.161,10-i*.16,i===1?lip:wood,.054,4.52);
   chandelier(-9.35,-18.3,.58,3.32);light(-9.35,3,-18.3,0xffd2a0,1.25,6.2);
   shade(-10.44,1.17,-21.89,.245);light(-10.43,1.28,-21.53,0xffa653,1.65,3.33);
   light(-7,2.66,-21.73,0xadcfff,1.03,5.6);
   box(-8.648,.654,-20.49,1.79,.061,.44,red);
   // The note for 12B records dinner for three and one candle.
   tube(-6.75,.76,-17.25,1.38,.092,1.38,wood);tube(-6.75,.39,-17.25,.16,.71,.16,brass);tube(-6.75,.058,-17.25,.71,.099,.71,inkwell);
   for(let i=0;i<3;i++){
    let x=-6.75+Math.cos(i*2.094)*.43,z=-17.25+Math.sin(i*2.094)*.43;
    tube(x,.83,z,.29,.034,.29,ivory);tube(x,.85,z,.208,.018,.208,stone);
    if(i===2){tube(x,.917,z,.155,.11,.155,0xbd8859);tube(x,1.049,z,.017,.156,.017,red)}
   }
   const door=frame(-14.85,-11.7,pi);door.art(0,2.93,.21,.92,.34,plaque('12 B','','#453023','#ffe3a2',2.8));
 }
 if(k===4){
   floor(oak);line(0x622739,null,{skip:a=>a===0,edge:lip});
   // Wrap the original green Salle du Soleil sign and existing vertical inlays.
   const F=frame(19.36,-11.7);
   F.trim(0,2.64,.247,2.81,.676,.028,brass);
   for(let s of [-1,1]){
    curtain(19.36+s*2.54,-11.29,0,.65,red);
    for(let i=0;i<3;i++)orb(19.36+s*(1.48+.31*i),2.63+.56*i,-11.42,.094,.094,.094,glow);
    F.block(s*1.39,2.68,.267,.028,1.49,.031,brass);
   }
   for(let i=-10;i<=10;i++){
    let a=i*.123;let d=i%2===0?.68:.51;
    rod(19.36+.17*Math.sin(a),3.1+.17*Math.cos(a),-11.43,19.36+d*Math.sin(a),3.1+d*Math.cos(a),-11.43,.025,brass);
   }
   for(let i=-15;i<=15;i++)orb(19.36+i*.168,4.074,-11.27,.071,.071,.071,glow);
   box(19.36,4.075,-11.37,5.54,.18,.16,wood);
   for(let z of [-10.89,-7.64,-4.06,-.45])curtain(22.23,z,-Q,.71,red);
   for(let z of [-10.79,-7.3,-3.8]){
    box(19.35,4.36,z,6.1,.29,.19,wood);box(19.35,4.196,z,6.1,.045,.16,brass);
    for(let x of [17.32,21.41]){tube(x,3.992,z,.24,.36,.24,inkwell);tube(x,3.801,z,.217,.031,.217,glow)}
   }
   const west=frame(16.2,-8.55,Q);west.art(0,2.52,.208,1.4,2.08,poster('SOLEIL','ONE  NIGHT   /   TWO  SETS',1));
   west.sconce(-1.62,.232,2.65);west.sconce(1.62,.232,2.65);
   // Empty music stand, two set lists and the lead running back to the amplifier.
   tube(18.19,.596,-9.98,.038,1.13,.038,steel);
   for(let j=0;j<3;j++)rod(18.19,.28,-9.98,18.19+.28*Math.cos(2.094*j),.043,-9.98+.28*Math.sin(2.094*j),.028,steel);
   box(18.19,1.23,-9.98,.61,.381,.036,inkwell,.33,-.29);
   for(let j of [-1,1])box(18.2+j*.124,1.24,-9.95-j*.046,.229,.291,.012,ivory,.33,-.29);
   let cord=new THREE.CatmullRomCurve3([[19.93,.148,-10.14],[20.22,.061,-9.99],[20.67,.058,-9.4],[20.32,.058,-8.91],[19.66,.058,-9.28],[19.08,.15,-9.42]].map(a=>new THREE.Vector3(...a)));
   mesh(new THREE.TubeGeometry(cord,36,.013,6),0,0,0,1,1,1,inkwell);
   light(17.71,2.74,-10.29,0xff8844,2.7,5.26);light(20.51,3.1,-9.45,0xffcc8b,1.8,5.08);light(21.67,1.94,-6.4,0x719bd6,1.23,5.99);
 }
 if(k===5){
   floor(stone);line(0x813e3b,wood,{piers:wood,pitch:1.94});
   coffer(-22.18,9.29,22.18,17.69,10,2,0x9f7f65,wood,true);
   rug(0,10.646,42.85,2.04,'axminster');border(0,14.28,42.32,4.95,jade,.11);
   for(let s of [-1,1]){
    // Keep both service passages open. The freestanding banquet piers intersect the lane.
    for(let j=0;j<5;j++)curtain(s*(2.37+j*4.29),17.66,pi,.64,red);
    for(let j=0;j<4;j++)chandelier(s*(3.46+j*4.6),13.46,.806,3.38);
    for(let h of [4.5,9]){
     const x=h*s,z=h===9?13.3:15.7;
     // Table numbers and tapers sit between the existing place settings.
     for(let d of [-.48,.48]){
      tube(x+d,1.13,z,.046,.317,.046,brass);tube(x+d,1.022,z,.19,.07,.19,brass);
      tube(x+d,1.389,z,.052,.27,.052,ivory);orb(x+d,1.55,z,.04,.093,.04,glow);
     }
     tube(x,1.125,z,.17,.288,.17,jade);
     for(let j=0;j<7;j++){const X=x+.145*Math.sin(j*2.4),Z=z+.126*Math.cos(j*2.4),Y=1.31+j*.039;
        rod(x,1.194,z,X,Y,Z,.012,0x415031);orb(X,Y,Z,.12,.094,.11,j%3?red:0xe9b588)}
    }
   }
   for(let x of [4.5,9,14.8,-7.6])light(x,2.94,13.63,0xffc483,1.64,7.7);
   const F=frame(4.32,9);F.art(.14,2.64,.257,3.025,.928,plaque('THE CROWN','15     /     ANNUAL   SUPPER     •     8 PM','#50222a','#ffdc9a',3.4));
   const P=frame(11.46,9);P.art(0,2.38,.19,1.25,1.86,poster('GALA','MERIDIAN   /   DINNER   &   DANCE',1));
   for(let u of [-1.41,1.41])P.sconce(u,.21);
 }
 if(k===6){
   floor(oak);line(wood,jade,{piers:wood,edge:lip,rail:1.22});
   coffer(-8.81,-17.69,8.81,-11.91,6,3,0x97836a,0x3c2722);
   for(let x of [-3.42,0,3.42]){
    for(let z of [-15.24,-14.46])tube(x,3.999,z,.032,1.05,.032,brass);
    box(x,3.47,-14.85,2.8,.182,1.13,brass);
    box(x,3.355,-14.85,2.65,.087,1.018,glow);
    for(let j=-4;j<=4;j++)box(x+j*.305,3.304,-14.85,.027,.03,1.04,steel);
    light(x,3.03,-14.85,0xffdca7,1.28,6.65);
   }
   for(let s of [-1,1]){
    for(let x of [2.75,5.47,8.35])curtain(x*s,-17.71,0,.61,0x204449);
    let F=frame(9*s,-14.85,-Q*s);
    for(let j of [-1,1])F.sconce(j*1.98,.251,2.24);
    F.art(0,3.52,.274,3.22,.746,plaque('BOARD CHAMBERS','16   /   MERIDIAN   TRUST   •   DIRECTORS','#173637','#efd29d',4.36));
    let side=frame(s*6.88,-11.7,pi);side.art(0,2.42,.204,1.08,1.63,poster(s===1?'TRUST':'ALDER','BOARD   OF   DIRECTORS',2));
   }
   light(7.7,2.95,-14.98,0xffba77,1.43,6.3);
   // Keep the projected image surface and slide projector clear.
   for(let j=-2;j<=2;j++)for(let s of [-1,1]){
    if(j===1&&s===-1)continue;
    tube(j*1.23-.2,.821,-14.85+.535*s,.087,.113,.087,ivory);
    tube(j*1.23-.2,.88,-14.85+.535*s,.075,.007,.075,wood);
   }
 }
 if(k===7){
   floor(oak);line(wood,jade,{rail:1.03,edge:lip,plain:true});
   coffer(16.39,11.92,22.16,17.68,3,3,0xb69c78,wood);
   column(18,13.9);rug(19.37,14.63,3.91,3.95,'axminster');
   const F=frame(19.35,11.7);
   // Brass nameplate and pen rest on the desk.
   box(18.708,.869,12.56,.456,.056,.102,wood);
   box(18.708,.964,12.57,.425,.152,.027,brass);
   panel(18.708,.968,12.586,.396,.135,plaque('E.  ALDER','','#39251c','#f2d399',3));
   rod(18.28,.846,12.537,18.44,.846,12.497,.013,inkwell);
   F.art(-1,2.69,.19,2.96,.684,plaque('PRESIDENT','16   /   MERIDIAN   TRUST','#153732','#fae1ad',4.42));
   F.sconce(-2.48,.22,2.33);
   F.art(.16,1.77,.212,.62,.86,poster('BONDS','ALDER   TRUST',0));
   // Flush library with reeded upper lights and two missing volumes.
   F.block(1.82,2.04,.223,2.01,3.47,.206,inkwell);
   for(let t of [-1,1])F.block(1.82+t*.99,2.04,.36,.1,3.59,.16,wood);
   for(let j=0;j<6;j++){
    let y=.482+j*.47;F.block(1.82,y,.334,2,.051,.224,wood);
    for(let l=0;l<13;l++){
     if(j===2&&l>7&&l<11)continue;
     let H=.28+.112*Math.cos(j*37+l*31)**2,u=.976+l*.139;
     F.block(u,y+.028+H/2,.369,.126,H,.119,[0x284a43,0x71392a,0x403033,0x9b7043,0x4d5256][(j*7+l*17)%5]);F.block(u,y+.115,.438,.117,.02,.008,lip)
    }
   }
   F.block(1.82,3.288,.37,1.86,.83,.063,'reeded');F.trim(1.82,3.29,.419,1.91,.93,.052,brass);
   chandelier(19.65,14.5,.61,3.52);shade(17.76,1.32,12.38,.214);
   light(18,1.68,12.83,warm,1.66,4.3);light(20.77,3.06,13.5,0xffddac,1.54,5.5);
 }
 if(k===8){
   floor('shuttered');
   const F=frame(24.12,-31.5);
   F.block(4.24,2.33,.228,23.67,4.62,.053,'shuttered');
   F.block(4.24,.736,.265,23.67,1.45,.041,0x2b5a59);F.block(4.24,1.46,.287,23.67,.097,.027,0xda8b27);
   F.art(-1.68,2.64,.321,3.63,.871,plaque('B2    /    CHILLER','PUMP    02      •      EAST   RETURN','#1f3231','#f3c970',4.25));
   for(let x of [18.17,19.8,24.91,28.66,32.07,37.88]){
    for(let [z,d] of [[-30.83,.318],[-30.41,.146]]){
     tube(x,2.14,z,d,4.28,d,d>.2?0x326465:0x9a4529);
     for(let y of [.31,1.2,1.29,3.4,4.1])tube(x,y,z,d*1.36,.07,d*1.36,y===1.29?lip:steel);
    }
    const ring=new THREE.TorusGeometry(.248,.033,8,24);mesh(ring,x,1.52,-30.265,1,1,1,0xc33e21);
    rod(x,1.52,-30.48,x,1.52,-30.25,.089,steel);
    for(let j=0;j<3;j++){let A=j*pi/3;rod(x+.242*Math.cos(A),1.52+.242*Math.sin(A),-30.266,x-.242*Math.cos(A),1.52-.242*Math.sin(A),-30.266,.026,0xc6532b)}
   }
   for(let j=0;j<5;j++){
    const z=-30.83+j*.58;
    rod(16.46,4.087,z,40.12,4.087,z,.29,j===1?0xac4425:steel);
    for(let x=17;x<40;x+=3.6)rod(x-.065,4.087,z,x+.065,4.087,z,.334,j%2?lip:0x647071);
   }
   for(let x=18;x<40;x+=3.6){
    box(x,3.846,-29.7,.12,.138,3.28,steel);
    for(let z of [-31.19,-28.22])tube(x,4.29,z,.056,.82,.056,steel);
    box(x,4.43,-26.46,2.4,.18,.44,steel);box(x,4.32,-26.46,2.23,.046,.365,'!ccfff1');
   }
   for(let x of [19.68,22.64,25.81,28.74]){
    border(x,-29.65,2.62,2.67,0xe29d33,.078,.011);
    for(let j=0;j<10;j++)box(x-1.1+j*.241,.015,-28.054,.113,.013,.415,0xe29d33,.58);
   }
   for(let x of [26,27.23]){
    box(x,1.52,-30.968,1.15,2.93,.492,0x395152);
    box(x,1.49,-30.70,1.033,2.74,.047,0x607778);
    for(let j=0;j<9;j++)box(x,.496+j*.055,-30.668,.73,.019,.033,steel);
    tube(x,2.27,-30.65,.38,.094,.38,inkwell,0,Q);
    tube(x,2.27,-30.59,.315,.037,.315,ivory,0,Q);
    box(x,2.3,-30.556,.02,.144,.017,red,0,0,.6);
    for(let j=0;j<4;j++)orb(x-.26+j*.171,1.81,-30.635,.082,.082,.055,j===2?'!ff7822':inkwell);
    F.face(x-24.12,1.349,.875,.768,.284,plaque(x===26?'E–02':'E–03','','#20282a','#f5c778',2.7));
   }
   // Connect the delivered circulation pump to the return.
   rod(22.64,.518,-29.82,22.64,.518,-29.301,.182,0x325754);
   rod(22.64,.518,-29.301,24.91,.518,-29.301,.182,0x325754);
   rod(24.91,.518,-29.301,24.91,.518,-30.85,.182,0x325754);
   for(let x of [22.64,24.91])orb(x,.518,-29.301,.194,.194,.194,0x325754);
   for(let x of [22.96,23.08,24.28,24.39])rod(x,.518,-29.301,x+.071,.518,-29.301,.315,steel);
   for(let z of [-29.62,-30.16])tube(24.91,.518,z,.282,.069,.282,brass,0,Q);
   box(22.64,3.48,-30.43,2.42,.13,.38,steel);box(22.64,3.377,-30.43,2.22,.061,.296,'!eafff5');
   light(22.62,3.034,-29.83,0xb8ffef,2.27,7);light(26.97,2.3,-29.17,0xff9959,1.54,5.43);light(19.77,2.9,-26.16,0x69b7cb,1.4,6);
 }
 const result=finish();result.name='Meridian • '+room.name;variants.set(k,result);return result;
}
return {refine,dispose(){variants.clear();ink.dispose();palette.dispose()}}
}