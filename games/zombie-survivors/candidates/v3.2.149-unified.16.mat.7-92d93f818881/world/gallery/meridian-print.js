
// All print masters and surfaces are generated locally. UV rectangles use top-left pixel coordinates.
export function meridianPrint(){
 const maps={},rects={}; let seed=7148;
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function make(id,w=512,h=w){const c=maps[id]=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
 const g=make('meridian-print',2048);
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function oval(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()}
 function line(d,c,w=4){g.lineWidth=w;g.strokeStyle=c;g.stroke(new Path2D(d))}
 function shape(d,c){g.fillStyle=c;g.fill(new Path2D(d))}
 function text(s,x,y,font,col,track=0,align='center',max=1900){
  g.font=font;g.fillStyle=col;g.textBaseline='middle';g.textAlign='left';
  let w=Array.from(s).reduce((a,k)=>a+g.measureText(k).width,0)+track*(s.length-1);
  g.save();g.translate(x,y);g.scale(Math.min(1,max/w),1);let a=align==='center'?-w/2:0;
  for(let k of s){g.fillText(k,a,0);a+=g.measureText(k).width+track}g.restore()
 }
 function plate(id,x,y,w,h,bg,fn){
  rects[id]=[x+2,y+2,w-4,h-4];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();box(0,0,w,h,bg);fn();
  for(let i=0;i<3800;i++)box(r()*w,r()*h,1+1.8*r(),r()*2,r()<.5?'#19090517':'#fff5ce18');
  for(let k=0;k<54;k++){let sx=r()*w;box(sx,h-2-r()*6,1+r()*10,1+r()*5,'#3625054f')}
  g.restore()
 }
 const ink='#112e34',teal='#10565c',cream='#ffedce',gold='#e4ae63',rust='#a5391e',red='#572016',blush='#edc8af',plum='#462238';
 function emblem(x,y,s,c){
  g.save();g.translate(x,y);g.scale(s,s);
  for(let j=0;j<4;j++){g.beginPath();g.arc(0,0,24+j*12,Math.PI,2*Math.PI);g.strokeStyle=c;g.lineWidth=6;g.stroke()}
  shape('M-65 23V2H-46L-22 18V2H-5V33H-23L-47 17V33H-65Z',c);
  shape('M5 33V2H22V18L46 2H65V33H47V17L23 33Z',c);g.restore()
 }
 function bird(x,y,k,c){g.save();g.translate(x,y);g.scale(k,k);shape('M-89 -29 Q-24 -23 0 2 Q20 -33 92 -52 Q43 -21 23 11 L56 8 L24 20 Q-4 43 -53 39 L-25 21 Q-33 3 -89 -29',c);g.restore()}
 function book(x,y,s,c){
  g.save();g.translate(x,y);g.scale(s,s);
  for(let d of [1,-1]){g.save();g.scale(d,1);shape('M5 -28 Q30 -56 83 -53 L83 3 Q40 -3 5 20Z',c);for(let i=0;i<2;i++)line('M5 '+(34+i*14)+' Q45 '+(10+i*14)+' 92 '+(16+i*14),c,6);g.restore()}
  g.restore()
 }
 plate('ua',0,0,2048,192,red,()=>{
  for(let i of [10,180])box(12,i,2024,2,gold);
  for(let x of [148,1900]){g.save();g.translate(x,99);g.rotate(.6);oval(0,-38,22,31,gold);box(-5,-34,10,111,gold);g.restore()}
  text('COPPER SPOON',1024,101,'900 151px Georgia',cream,16,'center',1500)
 });
 plate('ub',0,192,2048,192,ink,()=>{
  book(402,98,1.05,gold);text('TIDEWELL',991,103,'148px Georgia',cream,13);
  box(1517,46,3,100,gold);text('BOOKS',1710,102,'bold 57px Arial',gold,8);
  for(let i=0;i<4;i++)line('M0 '+(76+13*i)+'q75 -28 150 0t124 0 M1900 '+(76+13*i)+'q75 -28 150 0',gold,4)
 });
 plate('uc',0,384,2048,192,'#f8dfca',()=>{
  bird(393,99,1.3,plum);text('LARK & CO',1140,106,'bold 139px Arial',plum,41)
 });
 plate('kitchen',0,576,512,768,'#f9dfad',()=>{
  text('C O P P E R   S P O O N',256,54,'bold 21px Arial',red,2);
  text('Sunday',256,153,'italic bold 113px Georgia',rust,-5);text('supper',256,238,'italic bold 113px Georgia',rust,-5);
  oval(256,500,209,209,rust);oval(256,598,165,18,red);
  for(let j=0;j<3;j++)line('M'+(215+j*42)+' 422q28 -27 0 -54t0 -59',cream,9);
  shape('M111 463H401L380 568Q376 590 346 590H166Q136 590 132 568Z',cream);
  box(79,479,354,16,cream);box(101,438,310,16,cream);box(224,418,64,14,cream);
  text('CAST IRON   /   COLLECTION  04',256,731,'bold 19px Arial',red,2)
 });
 plate('books',512,576,512,768,teal,()=>{
  oval(255,318,202,202,gold);oval(255,318,177,177,'#f8d59b');
  for(let i=0;i<8;i++)shape('M-20 '+(334+i*25)+' q125 -85 263 0 t304 0 V780 H-20Z',[ink,'#257f7b','#59aaa0'][i%3]);
  book(254,274,1.33,ink);text('TIDEWELL',256,64,'bold 32px Georgia',cream,9);
  text('Lost at sea',256,601,'italic 93px Georgia',cream,-4);
  text('THE TRAVEL ISSUE',256,685,'bold 23px Arial',gold,4);
  text('VOL. 16    •    IN STORE NOW',256,728,'17px Arial',cream,3)
 });
 plate('cloth',1024,576,512,768,blush,()=>{
  oval(330,336,277,273,'#cf7362');bird(276,213,1.27,cream);
  for(let i=0;i<9;i++){g.save();g.translate(82+i*43,552);g.rotate(i*.12-.5);oval(0,0,52,218,[plum,'#86424c','#ba5c58'][i%3]);g.restore()}
  text('LARK & CO',256,56,'bold 27px Arial',plum,9);text('soft',257,420,'italic 159px Georgia',cream,-7);
  text('forms',257,540,'italic 159px Georgia',cream,-7);text('LINEN   /   EDIT  02',256,710,'bold 22px Arial',cream,4)
 });
 plate('directory',1536,576,512,768,ink,()=>{
  emblem(64,77,.65,gold);text('MERIDIAN',131,50,'30px Georgia',cream,5,'left');text('GALLERIA',132,87,'16px Arial',cream,6,'left');
  box(25,117,462,2,gold);text('East Gallery',28,164,'44px Georgia',cream,0,'left');
  text('02',396,166,'bold 59px Arial',gold,0,'left');
  box(28,213,456,232,'#ece3ce');box(58,305,396,118,'#9bbcb2');box(113,335,275,59,ink);
  text('ATRIUM',250,365,'bold 14px Arial',cream,4);
  for(let [x,w,id,c] of [[58,93,'A',rust],[156,93,'B',teal],[254,68,'C',plum],[327,127,'',ink]]){
   box(x,233,w,68,c);text(id,x+w/2,268,'bold 30px Arial',cream)
  }
  oval(389,318,12,12,'#b23a27');oval(389,318,5,5,cream);
  text('YOU',394,349,'bold 16px Arial',ink,0,'left');text('ARE',394,368,'bold 16px Arial',ink,0,'left');text('HERE',394,387,'bold 16px Arial',ink,0,'left');
  ['Copper Spoon','Tidewell','Lark & Co'].forEach((n,i)=>{let y=488+i*68;
   box(28,y-21,40,40,gold);text('ABC'[i],48,y,'bold 24px Arial',ink);
   text(n,87,y,'bold 27px Arial',cream,0,'left');text(['KITCHEN','BOOKS','CLOTH'][i],365,y,'16px Arial',gold,1,'left')
  });
  box(28,666,454,2,gold);text('←   ESCALATORS',131,713,'bold 18px Arial',cream,1);text('NORTH FOYER   →',369,713,'bold 18px Arial',cream,1)
 });
 plate('pennant',0,1344,512,704,'#995134',()=>{
  for(let i=0;i<7;i++){g.beginPath();g.arc(257,712,74+i*42,Math.PI,2*Math.PI);g.strokeStyle=i%2?gold:'#c77a4a';g.lineWidth=20;g.stroke()}
  emblem(256,151,1.5,cream);text('MERIDIAN',256,270,'48px Georgia',cream,7);text('GALLERIA',256,329,'bold 21px Arial',cream,11)
 });
 plate('floor',512,1344,512,704,teal,()=>{
  emblem(255,133,1,cream);text('02',246,352,'bold 274px Arial',cream,-13);box(53,495,406,5,gold);
  text('EAST',256,557,'bold 43px Arial',cream,12);text('GALLERY',256,625,'29px Arial',cream,9)
 });
 plate('wick',1024,1344,512,704,'#412d34',()=>{
   for(let j=0;j<14;j++){g.strokeStyle='#be8d62';g.lineWidth=3;g.beginPath();g.arc(256,411,39+12*j,Math.PI,Math.PI*2);g.stroke()}
   shape('M256 341 Q166 302 267 181 Q251 230 293 268 Q313 323 256 341Z',gold);box(195,359,122,142,cream);
   text('BRIGHTWICK',256,90,'48px Georgia',cream,4);text('FIG   /   CEDAR   /   AMBER',256,604,'bold 19px Arial',cream,3)
 });
 plate('notice',1536,1344,512,704,'#f4e7c9',()=>{
  text('MERIDIAN   /   GALLERIA',256,60,'bold 23px Arial',ink,2);box(37,95,438,5,ink);
  text('NOTICE',256,176,'bold 83px Arial',rust);
  for(const [i,t] of ['Reduced hours','until further notice','MON – SAT     10 – 5','SUNDAY        CLOSED','Please use the main doors.'].entries())text(t,256,285+i*67,i<2?'bold 37px Arial':'26px Arial',ink);
  box(37,609,438,2,ink);text('MANAGEMENT OFFICE',256,652,'19px Arial',ink,5)
 });

 // Low-frequency mineral veining plus a non-repeating aggregate within each 4.8 m sheet.
 function base(id,col,size=512){let p=make(id,size);p.fillStyle=col;p.fillRect(0,0,size,size);return p}
 function noise(p,amount){
  const n=p.canvas.width,a=p.getImageData(0,0,n,n),d=a.data;
  for(let i=0;i<d.length;i+=4){let v=(r()+r()-1)*amount; for(let j=0;j<3;j++)d[i+j]+=v}p.putImageData(a,0,0)
 }
 let p=base('limestone','#ded4bf',1024);
 for(let i=0;i<1700;i++){
  let x=r()*1024,y=r()*1024,s=8+r()*94;
  let grd=p.createRadialGradient(x,y,0,x,y,s);
  grd.addColorStop(0,i%2?'#73563b0d':'#fffdf623');grd.addColorStop(1,'#b7ab9000');
  p.fillStyle=grd;p.fillRect(x-s,y-s,s*2,s*2)
 }
 for(let i=0;i<21000;i++){
  p.fillStyle=['#704f394a','#fffaf580','#ae988957','#5a585539'][i%4];
  p.beginPath();p.ellipse(1024*r(),1024*r(),.4+r()*2.6,.4+r()*1.5,r()*3,0,7);p.fill()
 }
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
  p.fillStyle=r()<.5?'#7c695613':'#fff6e129';p.fillRect(i*128,j*128,128,128);
  p.strokeStyle='#8c8172';p.lineWidth=1.6;p.strokeRect(i*128,j*128,128,128);
  p.strokeStyle='#fff9e98c';p.lineWidth=1;p.strokeRect(i*128+1.6,j*128+1.6,125,125)
 }
 for(let i=0;i<210;i++){let x=1024*r(),y=1024*r();p.strokeStyle='#43372553';p.lineWidth=.5+r()*2.7;
  p.beginPath();p.ellipse(x,y,6+r()*40,1+r()*15,6*r(),.3,2);p.stroke()}
 noise(p,12);
 let h=base('stone-roughness','#696969',1024);
 for(let i=0;i<8;i++){h.fillStyle='#f3f3f3';h.fillRect(i*128,0,3,1024);h.fillRect(0,i*128,1024,3)}
 for(let i=0;i<1800;i++){
   h.strokeStyle=i%2?'#f7f7f71e':'#2323231e';h.lineWidth=1+r()*5;
   h.beginPath();h.ellipse(1024*r(),1024*r(),30+100*r(),40+80*r(),r()*6,0,r()*4);h.stroke()
 }noise(h,22);
 p=base('oak','#ac7750');
 for(let i=0;i<8;i++){
  let j=i*64;p.fillStyle=i%3?'#ffe4ab1b':'#41231c25';p.fillRect(j,0,64,512);
  p.fillStyle='#513825';p.fillRect(j,0,1.7,512);p.fillRect(j,Math.floor(r()*350)+60,64,2)
 }
 for(let i=0;i<1900;i++){
   let x=r()*512,y=r()*512;p.strokeStyle=i%2?'#4b2b1c2c':'#ffe8a61c';p.lineWidth=r()*1.3;
   p.beginPath();p.moveTo(x,y-70);p.bezierCurveTo(x+6,y+30,x-6,y+38,x,y+r()*340);p.stroke()
 }noise(p,14);
 p=base('glazed-brick','#f0dec4');
 for(let i=0;i<8;i++)for(let j=-1;j<4;j++){
   let x=j*128+(i%2)*64,y=i*64,gr=p.createLinearGradient(x,y,x,y+64);
   gr.addColorStop(0,'#ffffff');gr.addColorStop(.11,'#e6dccd');gr.addColorStop(.76,i%3?'#cbbba9':'#efe2ca');gr.addColorStop(.98,'#aa9c8d');gr.addColorStop(1,'#665b53');
   p.fillStyle=gr;p.fillRect(x,y,128,64);p.strokeStyle='#776250';p.lineWidth=2;p.strokeRect(x,y,128,64)
 }noise(p,8);
 p=base('brushed-alloy','#bcbcbc');
 for(let i=0;i<9000;i++){p.fillStyle=i%2?'#ffffff23':'#231a151a';p.fillRect(r()*670-140,r()*512,140*r(),1)}
 p=base('linen','#ece9df');
 for(let i=0;i<512;i+=3){p.fillStyle='#78645e30';p.fillRect(i,0,1,512);p.fillRect(0,i,512,1)}noise(p,17);
 p=base('acoustic','#e7dfd0');
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   p.strokeStyle='#9b9285';p.lineWidth=2;p.strokeRect(i*128,j*128,128,128);
   p.strokeStyle='#fff5e4';p.lineWidth=3;p.strokeRect(i*128+3,j*128+3,122,122)
 }noise(p,24);
 p=make('handling');
 let gr=p.createLinearGradient(0,0,0,512);
 gr.addColorStop(0,'#21181348');gr.addColorStop(.13,'#21181300');gr.addColorStop(.55,'#25150f00');gr.addColorStop(.92,'#25150f1c');gr.addColorStop(1,'#221912c4');
 p.fillStyle=gr;p.fillRect(0,0,512,512);
 for(let i=0;i<2150;i++){p.fillStyle=i%3?'#31272230':'#fbe4bf70';p.fillRect(r()*512,512-200*Math.pow(r(),6),2+r()*8,1+r()*4)}
 for(let i=0;i<135;i++){p.fillStyle='#5d463615';p.fillRect(r()*512,0,1+r()*4,r()*r()*197)}
 p=make('glazing');gr=p.createLinearGradient(0,0,489,324);
 for(let [i,a] of [[0,.11],[.17,.12],[.18,.24],[.24,.21],[.25,.1],[.31,.1],[.34,.17],[.35,.09],[.8,.02],[1,.18]])gr.addColorStop(i,'rgba(210,235,236,'+a+')');
 p.fillStyle=gr;p.fillRect(0,0,512,512);
 for(let i=0;i<350;i++){p.fillStyle='#eee8dd23';p.fillRect(r()*512,r()*512,1,r()*30)}
 p=make('occlusion');gr=p.createRadialGradient(256,256,0,256,256,256);
 gr.addColorStop(0,'#1b100ab8');gr.addColorStop(.45,'#26171274');gr.addColorStop(1,'#24140d00');p.fillStyle=gr;p.fillRect(0,0,512,512);
 return {maps,rects}
}

