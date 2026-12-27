(()=>{
const {add}=Lab03,decor='Wall & floor',walnut=0x65391f,gold=0xd0a260,trim=0xeee0c1;
const pine=(g,x,y,h,c)=>{
 g.fillStyle=c;g.fillRect(x-h*.025,y-h,h*.05,h);
 for(let i=0;i<4;i++){
   let w=(i+2)*.048*h,t=y-h+i*h*.19;
   g.beginPath();g.moveTo(x,t);g.lineTo(x+w,t+h*.38);g.lineTo(x-w,t+h*.38);g.fill()
 }
};
function view(g,r,v,poster=false){
 let sky=g.createLinearGradient(0,0,0,256);
 sky.addColorStop(0,['#7a91a6','#47779e','#193549'][v%3]);
 sky.addColorStop(.64,['#ffc57b','#c3e2e9','#9db8c5'][v%3]);
 sky.addColorStop(1,'#ebb780');g.fillStyle=sky;g.fillRect(0,0,256,256);
 g.fillStyle=v===0?'#ffe097':'#fff8dc';g.beginPath();g.arc(161,91,36,0,7);g.fill();
 if(v===2){
   for(let i=0;i<26;i++){
     let x=i*11,y=r()*119+37;
     g.fillStyle=i%2?'#486073':'#334556';g.fillRect(x,y,14,256);
     for(let j=y+6;j<251;j+=11)if(r()<.5){g.fillStyle='#e5ce8f';g.fillRect(x+2,j,6,4)}
   }
   for(let i=0;i<470;i++){
     g.fillStyle='#ccf3ff48';g.fillRect(256*r(),256*r(),1,r()*13)
   }
 }else{
   for(let k=0;k<3;k++){
     g.fillStyle=[v?'#dbe8ed':'#bb7251',v?'#6f91a3':'#824d45',v?'#426674':'#503c3d'][k];
     g.beginPath();g.moveTo(0,260);for(let j=0;j<=10;j++)g.lineTo(j*27,76+k*43+r()*49);g.lineTo(264,260);g.fill();
   }
   for(let i=0;i<29;i++)pine(g,r()*256,261,60+r()*72,v?'#2e4e60':'#203836');
   if(v)for(let i=0;i<280;i++){g.fillStyle='#fff9';g.fillRect(r()*256,r()*256,2,2)}
 }
 if(poster){
   g.fillStyle='#fce7b9';g.fillRect(0,0,256,54);g.fillRect(0,224,256,32);
   g.textAlign='center';g.fillStyle='#213737';g.font='900 32px Georgia';
   g.fillText(['WEST RIDGE','ICY BROOK','MIDTOWN'][v],128,39,222);
   g.font='bold 15px Georgia';g.fillText('S T A T E   P A R K S',128,244)
 }
}
add(decor,'print','Framed travel print',({box,art},v)=>{
 box(0,.58,0,.914,1.157,.064,walnut,'oak',.01);
 box(0,.58,.033,.85,1.094,.01,gold);
 box(0,.58,.04,.825,1.069,.007,trim);
 art(0,.58,.045,.741,.981,'print'+v,(g,r)=>view(g,r,v%3,true))
});
add(decor,'window','Window & blind',({box,art,pipe,ball},v)=>{
 const c=v===1?0x905b37:v===2?0x415666:trim;
 box(0,.935,0,2.032,1.871,.081,c,'wear');
 art(0,.935,.044,1.944,1.779,'view'+v,(g,r)=>view(g,r,v%3),0,0,true);
 for(let j of [-1,1,0]){
   box(j*.994,.936,.069,.061,1.865,.066,c,'oak');
   box(0,.938+j*.9,.07,2.027,.06,.068,c,'wood')
 }
 box(0,.04,.105,2.174,.083,.28,c,'wood',.012);
 if(v!==1){
   box(0,1.889,.156,2.152,.129,.104,c,'wear');
   for(let j=0;j<(v?10:6);j++)
     box(0,1.786-j*.071,.157,2.072,.019,.11,v?0x7d9096:trim,'plain',0,0,.46,v&&j>=6?-.034:0);
   for(let x of [-.736,.736])box(x,1.654-v*.067,.207,.013,.424+v*.14,.014,0xad9876);
   pipe([[.949,1.844,.192],[.948,.847,.193]],.006,0xbfad8b);
   ball(.949,.831,.193,.017,.037,.017,0x9f6446)
 }
});
add(decor,'rug','Woven kilim',({box,art},v)=>{
 box(0,.009,0,3.355,.018,2.175,0x9c5739,'cloth');
 art(0,.019,0,3.349,2.17,'rug'+v,(g,r)=>{
   const c=['#a8412a','#2a5457','#c68742'][v%3],iv='#ecc486',b='#1f393a';
   g.fillStyle=c;g.fillRect(0,0,256,256);
   for(let j=0;j<5;j++){
     let t=7+j*5;g.strokeStyle=[iv,b,b,iv,b][j];g.lineWidth=4;g.strokeRect(t,t,256-2*t,256-2*t)
   }
   function diamond(x,y,size,col){
     g.fillStyle=col;g.beginPath();g.moveTo(x-size*.76,y);g.lineTo(x,y-size);g.lineTo(x+size*.76,y);g.lineTo(x,y+size);g.fill()
   }
   for(let x=0;x<16;x++)for(let y of [15,241]){diamond(8+16*x,y,5,iv);diamond(y,8+16*x,5,iv)}
   for(let x=0;x<3;x++)for(let y=0;y<2;y++){
     let j=64+64*x,i=81+y*94;diamond(j,i,42,b);diamond(j,i,33,iv);diamond(j,i,25,c);diamond(j,i,12,b);diamond(j,i,6,iv)
   }
   for(let i=0;i<8000;i++){g.fillStyle=r()<.5?'#431c1842':'#f6d99929';g.fillRect(r()*256,r()*256,1,2)}
 },-Math.PI/2);
 for(let j=0;j<57;j++)for(let s of [-1,1])box(1.709*s,.008,1.04-j*.037,.07,.009,.02,trim)
});
add(decor,'notice','Incident board',({box,art,group,cyl,rnd},v)=>{
 box(0,.59,0,1.798,1.179,.079,walnut,'wood',.011);
 box(0,.592,.047,1.719,1.101,.022,0xbe8a58,'stone');
 art(-.239,.591,.061,1.061,.883,'route'+v,(g,r)=>{
   g.fillStyle='#e4d9ac';g.fillRect(0,0,256,256);
   for(let x=0;x<256;x+=14)for(let y=0;y<256;y+=17){
     g.fillStyle=r()>.23?'#a4ac8a':'#72967e';g.fillRect(x,y,12,15)
   }
   g.strokeStyle='#46889a';g.lineWidth=11;g.beginPath();g.moveTo(-10,207);g.bezierCurveTo(180,221,114,103,272,147);g.stroke();
   g.strokeStyle='#ae3728';g.lineWidth=4;g.beginPath();
   for(let [x,y] of [[25,202],[117,154],[108,94],[192,97],[225,42]])g.lineTo(x,y);
   g.stroke();g.beginPath();g.arc(223,44,19,0,7);g.stroke();g.fillStyle='#31352c';g.fillRect(0,0,137,32);
   g.fillStyle='#ffedcc';g.font='bold 16px Arial';g.fillText(['EXIT PLAN','RIDGE TRAIL','EVAC  04'][v%3],10,22)
 });
 for(let i=0;i<3;i++)group(.521+(.085*(i%2)),.888-i*.277,.069+i*.013,0,()=>{
   art(0,0,0,.38,.346,'note'+i,(g,r)=>{
     g.fillStyle=['#e9d7ac','#f2e5cd','#eeb663'][i];g.fillRect(0,0,256,256);
     g.fillStyle='#a23328';g.font='bold 26px Arial';g.fillText(['MISSING','CHECK-IN','DO NOT WAIT'][i],17,51,225);
     g.fillStyle='#433b32';for(let j=0;j<9;j++)g.fillRect(19,69+j*18,104+r()*116,6)
   });cyl(0,.144,.009,.017,.019,0xb63b2c,.017,Math.PI/2)
 },0,rnd()*.371-.193)
});
add(decor,'clock','Stopped wall clock',({cyl,box,pipe,group,tau})=>{
 cyl(0,.263,0,.26,.077,0x303738,.26,Math.PI/2,0,'wear',32);
 cyl(0,.263,.041,.227,.009,trim,.227,Math.PI/2,0,'plain',32);
 for(let i=0;i<12;i++)group(0,.263,.05,0,()=>box(0,.195,0,.013,.032,.004,0x303338),0,tau*i/12);
 pipe([[-.116,.32,.054],[0,.263,.054],[.156,.21,.054]],.011,0x272626);
 pipe([[0,.263,.069],[.036,.453,.069]],.006,0xae3326)
});
add(decor,'strip','Caged strip lamp',({box,cyl,ring})=>{
 box(0,.099,0,1.536,.197,.102,0x4a5356,'wear',.017);
 for(let y of [.067,.137])cyl(0,y,.074,.031,1.421,0xfff2d5,.031,0,Math.PI/2,'plain',12,true);
 for(let x of [-.666,.666,0])box(x,.101,.107,.019,.165,.018,0x424849)
});
})();
