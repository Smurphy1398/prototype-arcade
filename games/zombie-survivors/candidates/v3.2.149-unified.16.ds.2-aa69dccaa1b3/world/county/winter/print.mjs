import {seed} from './sites.mjs'
// Shared print shop. The lettering, landscapes and diagrams are drawn
// at mount and carried on a single mipmapped sheet. All art is local.
export function printShop(T,sites){
 const c=document.createElement('canvas'),N=2048
 c.width=c.height=N
 const g=c.getContext('2d'),rand=seed(3519)
 const tiles={}
 function tile(id,x,y,w,h,draw){
  g.save()
  g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
  draw(w,h)
  for(let j=0;j<w*h*.025;j++){
   g.fillStyle=rand()>.4?'#34281e33':'#fff6d252'
   g.fillRect(rand()*w,rand()*h,rand()*1.9,.4+rand()*2.2)
  }
  g.restore()
  tiles[id]={x:(x+1)/N,y:1-(y+h-1)/N,w:(w-2)/N,h:(h-2)/N}
 }
 function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function rim(w,h,col,inset=5,t=2){g.lineWidth=t;g.strokeStyle=col;g.strokeRect(inset,inset,w-inset*2,h-inset*2)}
 function text(line,x,y,size,col,maxw,font='Georgia',bold=700){
  g.fillStyle=col;g.font=bold+' '+size+'px '+font;g.textAlign='center';g.textBaseline='middle'
  g.fillText(line,x,y,maxw)
 }
 function disc(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 function poly(col,...a){
  g.fillStyle=col;g.beginPath()
  for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1])
  g.closePath();g.fill()
 }
 function pine(x,y,h,col){
  rect(x-h*.017,y-h*.94,h*.034,h,col)
  for(let i=0;i<6;i++){
   const b=y-h*(.74-i*.127),w=h*(.062+i*.028)
   poly(col,x,b-h*.29,x-w,b,x-w*.28,b-2,x+w,b)
  }
 }
 const ink='#233635',milk='#ffe5af',paper='#f2d9a4',red='#9d3c29'
 const bg={diner:'#792c27',post:'#233848',fire:'#781f1e',clinic:'#18524b',tavern:'#512822',bank:'#30372b',market:'#35503b',flats1:'#324348',garage:'#543224',station:'#213d3d',sugar:'#653527'}
 const brands=sites.filter(s=>s.title)
 brands.forEach((s,i)=>{
  const id=s.h.id
  tile('sign-'+id,i%4*512,Math.floor(i/4)*112,512,112,(w,h)=>{
   const tone=bg[id]||'#3e392c',gold=id==='diner'?'#ffe6bc':'#edc480'
   rect(0,0,w,h,tone)
   rim(w,h,gold,5,3);rim(w,h,gold,11,1)
   for(const x of [29,483]){
    const y=56
    if(id==='clinic'){rect(x-4,y-17,8,34,milk);rect(x-12,y-6,24,12,milk)}
    else if(id==='diner'){poly(milk,x,y-25,x+4,y-4,x+14,y,x+4,y+4,x,y+25,x-4,y+4,x-14,y,x-4,y-4)}
    else if(['station','post','bank','fire'].includes(id)){disc(x,56,11,gold);disc(x,56,7,tone);disc(x,56,3,gold)}
    else pine(x,81,51,gold)
   }
   const face=['garage','fire','market','diner','clinic'].includes(id)?'Arial':'Georgia'
   text(s.title,257,47,51,'#181b17',414,face,900)
   text(s.title,256,44,51,milk,414,face,900)
   text(s.detail,256,84,19,gold,405,'Arial')
  })
 })
 const postcards=['SIGNAL RIDGE','ICY BROOK','SAWYER WOOD','ORCHARD HOLLOW','FROST FARM','BELL SQUARE','HEMLOCK','LAMPWICK']
 const palettes=[['#cf9863','#fff8d2','#935744','#5d4336'],['#557776','#f2a455','#40555c','#1e333c'],['#869881','#fada91','#506251','#263e34'],['#a96754','#fff4c4','#874636','#432a28']]
 for(const [i,title] of postcards.entries())tile('view'+i,i*256,448,256,304,(w,h)=>{
  const [sky,sun,mtn,tree]=palettes[i%4]
  rect(0,0,w,h,paper);rect(11,11,234,222,sky)
  g.save();g.beginPath();g.rect(11,11,234,222);g.clip()
  disc(70+rand()*110,48+rand()*28,32,sun)
  for(let j=0;j<3;j++){
   const x=j*122+rand()*43,y=58+rand()*60
   poly(mtn,x-105,191,x,y,x+121,191)
   poly('#f5dfb3',x-45,y+((191-y)*.43),x,y,x+43,y+((191-y)*.356),x+8,y+15,x-8,y+34)
  }
  for(let j=0;j<48;j++)pine(rand()*260,173+rand()*19,19+rand()*52,tree)
  rect(0,184,256,64,'#e2d2af')
  poly(sky,138,181,185,185,126,196,239,221,174,233,72,236,161,217,91,197)
  for(let j=0;j<12;j++)pine(j<6?rand()*63:223+rand()*36,194+rand()*60,50+rand()*122,tree)
  g.restore()
  text(title,128,258,26,tree,222)
  text('W I N T E R    •    1 9 3 6',128,283,13,tree,210,'Arial')
  rim(w,h,tree,4,2)
 })
 const ads=[
 ['BLUEBIRD','Coffee','BOTTOMLESS   •   25¢','diner'],
 ['OVEN FRESH','Apple Pie','A SLICE OF HOME','pie'],
 ['FROST FARM','Maple','PURE   •   GRADE A','maple'],
 ['BROOK SERVICE','MOTOR OIL','WINTER BLEND','oil'],
 ['BELL & SONS','TOOLS','HAND FORGED','hammer'],
 ['BROOK MARKET','CIDER','FRESH EVERY DAY','fruit'],
 ['COUNTY POST','AIR MAIL','LAST PICKUP   4 PM','post'],
 ['FAMILY CLINIC','E   F','P    T    O    Z','eye'],
 ['VOLUNTEERS','ENGINE 6','ICY BROOK COUNTY','fire'],
 ['THE ANTLER','DRAUGHT','ON TAP HERE','tavern'],
 ['PUBLIC LIBRARY','READ','TOWN HALL   •   2F','read'],
 ['SAVINGS BANK','THRIFT','DEPOSIT WEEKLY','bank'],
 ['NORTH LINE','TIMETABLE','ICY BROOK   •   EAST','train'],
 ['HEMLOCK','TRAILS','WINTER CLUB','trail'],
 ['ST AGNES','HYMNS','SUNDAY   •   10 AM','chapel'],
 ['NORTH LINE','COUNTY 6','MILL ROAD   •   WEST','bus']
 ]
 for(const [i,[a,b,d,k]] of ads.entries())tile(k,i%8*256,752+Math.floor(i/8)*320,256,320,(w,h)=>{
  const accent=i%3===0?red:i%3===1?'#276060':'#624733'
  rect(0,0,w,h,paper);rim(w,h,ink,5,4);rim(w,h,accent,12,1)
  rect(16,16,224,48,accent)
  text(a,128,42,23,milk,210,'Arial')
  if(k==='train'||k==='bus'){
   for(let j=0;j<7;j++){
    const label=['HEMLOCK','MILL ROAD','BELL SQUARE','ICY BROOK','PINE LANE','JUNCTION','NORTH END'][j]
    text(label,86,82+j*19,14,ink,139,'Arial')
    text((j+6)+':'+(j%2?'45':'15'),193,82+j*19,14,ink,59,'Arial')
    rect(29,91+j*19,198,1,accent)
   }
  }else if(k==='diner'){
   disc(128,141,69,'#388180');disc(175,149,25,milk);disc(175,149,16,'#388180')
   rect(72,129,102,30,milk);poly(milk,72,159,174,159,153,184,91,184)
   rect(57,184,134,7,milk)
   for(let x of [105,124,143])poly(milk,x,123,x-8,111,x+1,88,x+3,105,x-2,111)
  }else if(k==='eye'){
   for(let i=0;i<4;i++)text(['E','P T','O T Z','D E F P'][i],128,100+i*35,52-i*10,ink,187,'Arial')
  }else if(k==='post'){
   rect(41,88,174,112,ink);rect(47,94,162,100,milk);poly(ink,44,94,128,162,211,94);poly(paper,52,94,128,151,204,94)
  }else if(k==='chapel'){
   for(let j=0;j<3;j++)text([182,314,77][j],128,96+j*45,42,ink,200)
  }else if(k==='read'||k==='bank'){
   for(let j=0;j<5;j++){rect(43+j%2*15,85+j*25,151,22,j%2?ink:red);rect(63+j%2*15,85+j*25,3,22,milk)}
  }else if(k==='fruit'||k==='pie'||k==='maple'){
   disc(103,150,51,accent);disc(146,150,51,accent);rect(123,82,8,53,ink);poly(ink,128,112,148,80,190,80,172,102)
  }else if(k==='hammer'){
   poly(ink,61,201,77,214,177,117,161,100);poly(accent,102,82,153,77,209,132,182,157)
  }else{
   disc(128,144,70,accent);disc(128,144,60,ink)
   if(k==='trail')pine(128,197,108,paper)
   else text(k==='fire'?'6':k==='tavern'?'A':'W',128,150,93,milk,91)
  }
  text(b,128,238,41,accent,215)
  text(d,128,284,17,ink,211,'Arial')
  rect(34,262,188,2,accent)
 })
 tile('clock',0,1408,256,256,(w,h)=>{
  rect(0,0,w,h,'#483f36');rim(w,h,milk)
  disc(128,128,118,paper)
  for(let i=0;i<60;i++){
   const a=i*Math.PI/30
   disc(128+Math.sin(a)*109,128-Math.cos(a)*109,i%5?1.5:3.5,ink)
   if(!(i%5))text(i/5||12,128+Math.sin(a)*87,128-Math.cos(a)*87,24,ink,36)
  }
  poly(ink,123,133,169,61,133,129,62,107);disc(128,128,7,red)
 })
 tile('map',256,1408,512,336,(w,h)=>{
  rect(0,0,w,h,paper);rim(w,h,ink,6,4)
  for(let i=0;i<35;i++){
   const x=rand()*416+48,y=rand()*210+57
   disc(x,y,13+rand()*19,'#66765952')
  }
  for(let x=16;x<510;x+=24)rect(x,14,1,310,'#61554655')
  for(let y=18;y<330;y+=24)rect(12,y,485,1,'#61554655')
  function path(points,color,width){
   g.beginPath();g.strokeStyle=color;g.lineWidth=width
   for(const [x,y] of points)g.lineTo(x,y)
   g.stroke()
  }
  path([[239,8],[213,81],[247,134],[224,170],[259,240],[246,330]],'#578080',8)
  path([[11,162],[150,172],[265,165],[500,166]],red,5)
  path([[172,90],[150,172],[179,222],[148,250],[117,290]],ink,3)
  path([[268,165],[313,108],[395,72]],ink,3)
  for(const [x,y,t] of [[118,125,'PINE LANE'],[164,271,'HEMLOCK'],[362,103,'SIGNAL RIDGE'],[378,188,'MAIN STREET']])text(t,x,y,17,ink,135,'Arial')
  rect(17,17,172,39,ink);text('ICY BROOK',103,37,24,milk,157)
 })
 // High-contrast tartans with a common wool warp and distinct sett.
 const cloths=[['#88372b','#482c24','#e7c088'],['#205953','#192d30','#e3bc66'],
  ['#414957','#1d2936','#d5d4ba'],['#9c6532','#4f3728','#dfd4b8']]
 for(const [i,[base,dark,gold]] of cloths.entries())tile('wool'+i,768+i*256,1744,256,304,()=>{
  rect(0,0,256,304,base)
  for(let j=0;j<2;j++){
   for(let k=-32;k<336;k+=64){
    rect(k-13,0,26,335,dark+'aa')
    for(let q=-5;q<=5;q+=5)rect(k+q,0,1,335,gold+'77')
    rect(k+25,0,3,335,gold+'bb')
    rect(k+29,0,1,335,gold+'bb')
   }
   g.transform(0,1,1,0,0,0)
  }
  for(let k=0;k<304;k+=2)rect(0,k,256,1,'#1e181627')
  for(const k of [6,9,294,297])rect(0,k,256,1,gold)
 })
 const panels=[
  ['trainboard','DEPARTURES',['07.10   RIDGE LOCAL    1','08.45   MILL BRANCH    2','09.25   COUNTY LTD    1','11.30   NORTH FORK    3','14.00   PARCELS     2','19.45   NIGHT MAIL    1']],
  ['menu','BLUEBIRD',['SERVED ALL DAY','EGGS   •   TOAST   2.25','GRIDDLE CAKES   3.75','HOME FRIES   1.25','CHERRY PIE   1.50','COFFEE   0.75']],
  ['teller','TELLER',['CURRENT RATES','SAVINGS       4.50%','CERTIFICATES   6.25%','FOREIGN EXCHANGE','MONEY ORDERS','MON  –  FRI   9  –  4']],
  ['bottles','ON TAP',['HOUSE BITTER','BROWN ALE','DRY STOUT','LAGER   •   PILS','HOT CIDER','LAST CALL   11 PM']],
  ['catalogue','LIBRARY',['100   PHILOSOPHY','300   SOCIETY','500   SCIENCE','700   ART','810   LITERATURE','900   HISTORY']]
 ]
 for(const [i,[k,title,lines]] of panels.entries())tile(k,768+i*256,1408,256,320,(w,h)=>{
  rect(0,0,w,h,i===1?'#233932':'#222522');rim(w,h,paper,6)
  text(title,128,39,27,milk,224)
  rect(16,67,224,2,paper)
  lines.forEach((line,n)=>{
   rect(15,80+n*36,226,32,n%2?'#dca5601a':'#0d121638')
   text(line,128,97+n*36,17,n%2?milk:paper,213,'Consolas')
  })
 })
 tile('cans',0,1750,512,286,(w,h)=>{
  rect(0,0,w,h,'#241915')
  for(let r=0;r<3;r++)for(let k=0;k<13;k++){
   if(rand()<.17)continue
   const x=k*39+4,y=(r+1)*95,ht=56+Math.floor(rand()*20)
   const col=['#c06b39','#a63723','#8e9848','#cd8f38','#436a67'][Math.floor((k+r*4)/3)%5]
   rect(x,y-ht,34,ht,col)
   rect(x+2,y-ht+4,30,9,paper);disc(x+17,y-23,10,'#ffe3a0')
   disc(x+18,y-22,6,col);rect(x+29,y-ht,5,ht,'#0d0d0d55')
   rect(x+3,y-ht,2,ht,'#ffffdd66')
   rect(x,y-ht,34,3,'#bfbead');rect(x,y-4,34,4,'#bfbead')
  }
 })
 tile('coffee',512,1748,256,62,(w,h)=>{
  rect(0,0,w,h,'#932c20')
  text('COFFEE   ★   PIE',128,32,32,'#ffdf9c',239,'Georgia')
 })
 tile('runner',1792,1744,256,304,(w,h)=>{
  rect(0,0,w,h,'#692820')
  for(let i=0;i<4;i++)rim(w,h,['#b17944','#432d23','#d7a757','#472921'][i],4+i*6,4)
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
   const u=55+i*73,v=49+j*68
   const outer=(i+j)%2?'#b98851':'#d5ab6a'
   poly(outer,u,v-26,u+27,v,u,v+26,u-27,v)
   poly('#54261d',u,v-20,u+21,v,u,v+20,u-21,v)
   poly('#445950',u,v-14,u+15,v,u,v+14,u-15,v)
   disc(u,v,5,outer)
  }
  for(let k=0;k<h;k+=3)rect(0,k,w,1,'#200b1638')
 })
 tile('coir',512,1812,256,236,(w,h)=>{
  rect(0,0,w,h,'#443729');rim(w,h,'#ad9674',6,4);rim(w,h,'#ad9674',13,1)
  for(let i=21;i<217;i+=6)rect(20,i,216,2,'#78654f')
  disc(128,112,72,'#3b5146');disc(128,112,65,'#8f7458');disc(128,112,62,'#34453c')
  pine(128,127,75,milk);pine(99,129,46,paper);pine(157,129,46,paper)
  text('ICY BROOK',128,145,13,paper,102,'Georgia')
 })
 const map=new T.CanvasTexture(c)
 map.name='County print shop';map.anisotropy=4
 return {map,tiles}
}

