import {tenants} from './brands.js'
import {posters,plates} from './posters.js'

// One page per Mall build. Four large and sixteen small seamless finishes,
// 63 wide marquees and 24 portrait inserts. All coordinates include gutters.
export function printHouse(surfaces){
 const sheet=document.createElement('canvas'),rects={}
 sheet.width=4096;sheet.height=2048
 const g=sheet.getContext('2d')
 let seed=33117,signIndex=0,postIndex=0
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function path(d,c,w){const p=new Path2D(d);if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke(p)}else{g.fillStyle=c;g.fill(p)}}
 function oval(x,y,w,h,c){g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=c;g.fill()}
 function txt(t,x,y,font,c,width=630,align='center',spacing=0){
   g.save();g.font=font;g.fillStyle=c;g.textBaseline='middle';g.textAlign=align
   g.letterSpacing=spacing+'px';g.fillText(t,x,y,width);g.restore()
 }
 function tile(k,x,y,w,h,bg,draw,wear=0){
   if(rects[k])throw Error('Duplicate artwork '+k)
   g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
   rect(0,0,w,h,bg);draw?.()
   for(let i=0;i<wear;i++)rect(rand()*w,rand()*h,.5+rand()*1.7,rand()*1.8,rand()>.5?'#271f1422':'#ffffca20')
   if(wear){
    for(let i=0;i<w/9;i++)rect(rand()*w,h-rand()*6-1,rand()*9,rand()*4,'#29150648')
    const gr=g.createLinearGradient(0,0,0,h)
    gr.addColorStop(0,'#09080670');gr.addColorStop(.11,'#ffffff08');gr.addColorStop(.84,'#e3ba7800');gr.addColorStop(1,'#18070038')
    rect(0,0,w,h,gr)
   }
   g.restore()
   rects[k]=[x+3,y+3,w-6,h-6]
 }
 function banner(k,c,draw){
   const i=signIndex++
   if(i>=63)throw Error('Sign sheet full')
   tile(k,1024+i%3*680,Math.floor(i/3)*96,680,96,c,draw,1150)
 }
 function poster(k,c,draw){
   const i=postIndex++
   if(i>=24)throw Error('Print sheet full')
   tile(k,3072+i%4*256,Math.floor(i/4)*340,256,340,c,draw,2100)
 }
 function logo(id,x,y,s,c,b,a){
   g.save();g.translate(x,y);g.scale(s,s)
   switch(id){
   case 'arch':
    for(let j=0;j<4;j++)path('M'+(-34+j*6)+' 0 A'+(34-j*6)+' '+(34-j*6)+' 0 0 1 '+(34-j*6)+' 0',c,3.5)
    path('M-35 28V4H-27L-16 14V4H-4V22H-14L-25 14V28ZM35 28V4H27L16 14V4H4V22H14L25 14V28Z',c);break
   case 'cross':rect(-11,-33,22,66,c);rect(-33,-11,66,22,c);path('M-25 0H-9L-4 -10L2 10L7 0H24',b,3);break
   case 'bolt':path('M-31 -1L-16 -28H17L32 0L16 28H-16Z',c);oval(0,0,18,18,b);path('M1 -16L-12 5H0L-4 17L11 -5H1L7 -16Z',a);break
   case 'pear':path('M-2 -15C-23 -29 -40 -4 -21 20Q-12 35 0 27Q16 35 25 14Q38 -24 1 -16Z',c);path('M0 -19Q3 -37 24 -33Q19 -20 0 -19',a);path('M0 -12L-5 -27',a,3);break
   case 'flower':for(let i=0;i<8;i++){g.rotate(Math.PI/4);oval(0,16,7,16,c);oval(0,16,4,13,b)}oval(0,0,6,6,a);break
   case 'disc':oval(0,0,34,34,c);for(let r of [31,28,24,20,16]){oval(0,0,r,r,b);oval(0,0,r-1,r-1,c)}oval(0,0,14,14,a);oval(0,0,3,3,b);break
   case 'wave':for(let i=-5;i<=5;i++){let h=[28,18,10,19,31,15][Math.abs(i)];rect(i*6,-h,3.6,h*2,i<0?a:c)}break
   case 'run':for(let i=0;i<3;i++)path('M-36 24L-4 -24H9L-23 24Z',i<2?c:a),g.translate(15,0);break
   case 'lamp':path('M-19 -28H19L30 2H-30ZM-3 2H3V24H18V29H-18V24H-3Z',c);path('M19 4V14',a,2);oval(19,15,2,3,a);break
   case 'leaf':case 'palm':
    g.rotate(-.36);path('M0 32Q-5 5 0 -24',c,3)
    for(let j=0;j<4;j++){for(let d of [-1,1]){g.save();g.scale(d,1);g.translate(0,id==='palm'?-20:-9+j*10);g.rotate(id==='palm'?j*.65-.45:0);path('M0 0Q7 -15 27 -14Q18 0 0 0',j%2?a:c);g.restore()}}break
   case 'house':path('M-34 -1L0 -29L34 -1M-23 -4V24H23V-4',c,7);rect(-6,4,12,22,a);break
   case 'star':for(let i=-3;i<=3;i++){for(let j=-3;j<=3;j++){if(['0010100','0001000','0011100','1111111','0111110','0100010','1000001'][i+3][j+3]==='1')rect(j*9-4,i*9-4,8,8,i<1?c:a)}}break
   case 'book':path('M-31 -21Q-14 -22 -2 -11V22Q-12 12 -31 12ZM31 -21Q14 -22 2 -11V22Q12 12 31 12Z',c);path('M-35 17Q-12 17 0 28Q12 17 35 17',a,3);break
   case 'gem':path('M-32 -8L-15 -26H15L32 -8L0 29Z M-32 -8H32 M-15 -26L0 29L15 -26 M-13 -8L0 -26L13 -8',c,3);break
   case 'peak':oval(12,-16,12,12,a);path('M-37 22L-8 -23L7 2L17 -9L36 22Z',c);path('M-10 -8L-25 18L-7 5L4 14Z',b);break
   case 'cine':oval(0,0,31,31,c);for(let i=0;i<5;i++){g.rotate(2*Math.PI/5);oval(0,17,7.5,7.5,b)}oval(0,0,4,4,b);rect(0,27,39,4,c);break
   default:for(let j=0;j<16;j++){g.rotate(Math.PI/8);rect(-1.5,21,3,11,c)}oval(0,0,17,17,a)
   }
   g.restore()
 }
 const fonts={roman:'bold 52px Georgia',italic:'italic bold 60px Georgia',bold:'bold 51px Arial',heavy:'bold 54px Arial Black',speed:'italic 900 51px Arial'}
 for(const [id,[name,sub,bc,fc,ac,mark,font]] of Object.entries(tenants)){
   const b='#'+bc,c='#'+fc,a='#'+ac
   banner(id,b,()=>{
     for(let j of [7,87])rect(5,j,670,1.6,a)
     if(['track','court','club','tools'].includes(id)){
       for(let j=0;j<5;j++)path('M'+(631+j*13)+' 9l-43 78',a,7)
     }else if(['side','black','amp','sound','pixel'].includes(id)){
       for(let j=0;j<5;j++)rect(566+j*20,16,10,62,j%2?a:c)
     }else{
       rect(97,17,1.5,62,a);rect(582,17,1.5,62,a)
       logo(mark,628,48,.8,c,b,a)
     }
     logo(mark,51,48,.98,c,b,a)
     const w=['side','black','amp','sound','pixel'].includes(id)?429:455
     txt(name,340,39,fonts[font],'#0b080642',w,'center',font==='italic'?0:2)
     txt(name,339,37,fonts[font],c,w,'center',font==='italic'?0:2)
     txt(sub,339,75,'bold 13px Arial',id==='tools'?c:a,w,'center',3)
   })
 }
 const api={g,rect,path,oval,txt,banner,poster,logo,rand}
 plates(api);posters(api)
 materials(api,surfaces,tile)
 return {sheet,rects}
}

function materials({g,rect,oval,path,rand,txt},src,tile){
 // Borrow the receiving gallery's existing maps. No extra donor allocation.
 function copy(k,w){if(!src[k])throw Error('Missing gallery surface '+k);g.drawImage(src[k],0,0,w,w)}
 function grit(size,n=10500){
  for(let i=0;i<n;i++){
   const x=rand()*size,y=rand()*size
   rect(x,y,rand()*2+.3,rand()*2+.3,rand()<.5?'#0b091021':'#fffbe525')
  }
 }
 function joints(size,nx,ny,c,offset=false){
  const w=size/nx,h=size/ny
  for(let j=0;j<ny;j++)for(let i=-1;i<nx;i++){
   const x=(i+(offset&&j%2?.5:0))*w,y=j*h
   g.globalAlpha=.04+rand()*.1;rect(x,y,w,h,'#251d14');g.globalAlpha=1
   rect(x,y,w,1.25,c);rect(x,y,1.25,h,c);rect(x+1.4,y+1.6,w-1.5,.7,'#ffffffbb');rect(x+1.4,y+1.6,.8,h-2,'#ffffff88')
  }
 }
 tile('stone',0,0,512,512,'#fff',()=>copy('limestone',512))
 tile('terrazzo',512,0,512,512,'#f6f0e5',()=>{
   for(let i=0;i<15200;i++){
     let r=.35+rand()*2.1
     rect(rand()*512,rand()*512,r,r*rand()*1.35,['#4a392a2e','#69534d2e','#a79d9366','#85623344','#2b555536','#ffffffc0'][i%6])
   }
   joints(512,6,6,'#968b74')
 })
 tile('plank',0,512,512,512,'#f6e9d2',()=>{
   copy('oak',512)
   for(let i=0;i<13;i++){
     let x=i*512/13
     rect(x,0,1.6,512,'#40200c94');rect(x+1.7,0,1,512,'#ffeed159');rect(x,rand()*512,512/13,1.3,'#23100688')
   }
 })
 tile('paving',512,512,512,256,'#dfdcd2',()=>{
   g.scale(1,.5);joints(512,6,12,'#6e6458',true);grit(512,24000)
 })
 // Original opening-year mural on the West Gallery plaster. The two
 // panels fit in the spare half of the brick repeat.
 tile('valley',512,768,512,161,'#eeba7c',()=>{
    for(let i=0;i<5;i++)rect(0,13*i,512,13,['#8f413e','#ab5140','#c86d4c','#e18651','#eea65e'][i])
    oval(264,73,49,49,'#ffe5a2')
    for(let x of [13,63,155,311,342,403])rect(x,x%48+12,24+x%53,2,'#f5c890')
    path('M0 70L62 38 102 75 149 60 178 89 203 75 270 106 333 74 360 89 408 46 428 61 466 40 512 59V161H0Z','#97553f')
    path('M0 59L72 91 133 52 177 101 212 92 265 111 382 99 453 59 512 97V161H0Z','#4c6351')
    path('M84 83L133 52 158 79 131 65 114 76 118 69Z M391 94L453 59 480 76 454 68 441 80 441 74Z','#e9cc96')
    path('M0 79L92 102 188 98 235 117H352L512 77V161H0Z','#164748')
    path('M188 110Q314 108 318 114T244 127Q214 134 410 161H219Q99 132 240 122T188 110Z','#d7aa73')
    for(let i=0;i<56;i++){
      const x=rand()*500,h=(.16+rand()*.78)*Math.abs(x-254)*.346+3,y=125+rand()*52
      path('M'+x+' '+(y-h)+'l'+h*.19+' '+h+'h-'+h*.38+'Z',i%4?'#102f32':'#2b5550')
    }
    for(let x of [350,371,385])path('M'+x+' '+(x%27+11)+'q5 -2 8 3q3 -5 9 -4','#412c28',1.4)
 },1200)
 tile('jubilee',512,929,512,95,'#133536',()=>{
    for(let i=0;i<3;i++)for(let d of [-1,1])rect(d<0?0:474+i*5,34+i*14,38-i*5,1.8,'#d69851')
    txt('THE   MERIDIAN   GALLERIA',256,21,'bold 14px Georgia','#f1b563',408,'center',3)
    txt('Grand Opening',256,50,'italic bold 39px Georgia','#f5dbad',404)
    txt('SATURDAY    •    JUNE 14    •    1986',256,79,'bold 12px Arial','#f1b563',402,'center',3.3)
 },680)
 let i=0
 function small(k,bg,draw){const n=i++;tile(k,n%4*256,1024+Math.floor(n/4)*256,256,256,bg,draw)}
 // Reserve a white sample for untextured trim. The remaining space and
 // lower margin hold small vendor fascias, bay numbers and dispatch labels.
 i++
 tile('plain',0,1024,64,40,'#fff')
 const counters=[
   ['burger','BURGER YARD','#923321'],['roast','ROTISSERIE','#744327'],
   ['deli','DELI & SUBS','#20593e'],['soup','SOUP & SALAD','#206069'],
   ['bbq','BBQ SMOKEHOUSE','#572615'],['bagel','BAGELS & EGGS','#965328'],
   ['sushi','SUSHI EXPRESS','#1a4052'],['curry','CURRY HOUSE','#a44a17'],
   ['waffle','WAFFLE CO.','#6d375f'],['dispatch','D I S P A T C H','#264248'],
   ['checkin','MEMBER SERVICES','#192c3a'],['hike','CAMPING   /   TRAIL','#234338'],
   ['clubs','PRO SHOP   /   GOLF','#234338'],['rent','SPACE AVAILABLE','#662c28']
 ]
 for(const [j,[id,s,c]] of counters.entries()){
   const x=j<6?0:1024+256*(j-6),y=j<6?1064+36*j:2016,h=j<6?36:32
   tile(id,x,y,256,h,c,()=>{
     for(let u of [11,245])oval(u,h/2,2.53,2.53,'#f9b669')
     txt(s,128,h/2+1,j%3===0?'bold 21px Georgia':j%3===1?'italic bold 21px Arial':'900 21px Arial','#fff3ce',210,'center',1.4)
   })
 }
 for(let n=1;n<=6;n++)tile('bay'+n,64+32*(n-1),1024,32,40,'#e3a047',()=>txt('0'+n,16,22,'900 20px Arial','#1b1a1c',24))
 for(const k of ['oak','acoustic','linen','brushed-alloy','glazed-brick'])small(k,'#eee',()=>copy(k,256))
 small('block','#edeae0',()=>{joints(256,5,10,'#7f786c',true);grit(256)})
 small('concrete','#dad9d5',()=>{
   grit(256,18000)
   for(let j=0;j<140;j++)rect(rand()*256,rand()*256,1+rand()*7,rand()*72,'#33282009')
   for(let x of [24,232])for(let y of [20,128,236]){oval(x,y+1.3,2.8,2.9,'#ffffffaa');oval(x,y,2.7,2.7,'#3b30278c')}
   joints(256,2,1,'#877e70')
 })
 small('carpet','#d7d3c9',()=>{
   for(let j=0;j<256;j+=2)rect(0,j,256,1,'#352a2428')
   for(let j=0;j<256;j+=32)for(let k=0;k<256;k+=32){
    const x=j+16,y=k+16
    path('M'+x+' '+(y-13)+'l13 13 -13 13 -13 -13Z','#49323248',2)
    rect(x-3,y-3,6,6,'#ffffff96')
   }
   grit(256)
 })
 small('asphalt','#9d9a97',()=>{grit(256,34000);for(let j=0;j<5;j++)path('M'+(rand()*256)+' 0l-7 22 13 7 -18 16 7 4 -7 20','#221f202e',1)})
 small('slats','#ded6c6',()=>{
   copy('oak',256)
   for(let j=0;j<256;j+=16){rect(j,0,4,256,'#341d12bb');rect(j+4,0,1.5,256,'#fffcecbd')}
 })
 small('grate','#d3cec6',()=>{
   for(let j=0;j<256;j+=6){rect(0,j,256,4,'#302d2a');rect(0,j+5,256,1,'#fafafa')}
   for(let i=0;i<256;i+=64)rect(i,0,2,256,'#908675')
 })
 small('caution','#eab344',()=>{
   for(let i=-256;i<300;i+=64)path('M'+i+' 0l256 256h32L'+(i+32)+' 0Z','#242027')
   grit(256)
 })
 small('gravel','#cfcec0',()=>{
   grit(256,18000);for(let j=0;j<900;j++){let x=rand()*256,y=rand()*256,w=1+rand()*4;oval(x,y,w,w*.67,'#32302c6c');oval(x-1,y-1,w,w*.61,'#ecead4aa')}
 })
 small('quilt','#faf8ec',()=>{
   for(let x=0;x<256;x+=32)for(let y=0;y<256;y+=32)rect(x,y,32,32,((x^y)&32)?'#171c2470':'#29222c0f')
   joints(256,8,8,'#60574d');grit(256)
 })
 small('books','#332220',()=>{
   for(let y=0;y<256;y+=64){
    for(let x=0;x<256;){
     const w=4+rand()*9,h=37+rand()*19,c=['#782a26','#db9c51','#355654','#d0c396','#496279','#9c6d4c'][Math.floor(rand()*6)]
     rect(x,y+60-h,w-.9,h,c);rect(x,y+61-h,1,h-2,'#fff3c644')
     for(let j of [4,8,h-7])rect(x+1,y+60-h+j,w-2,1,'#ffeaa89a')
     x+=w
    }
    rect(0,y+60,256,4,'#ae7e49')
   }
 })
}

