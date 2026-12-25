(()=>{
const {add}=Lab03,office='Office',ink=0x26323d,black=0x172027,metal=0x879199,paper=0xf1e8cf,blue=0x46667c;
add(office,'desk','Pedestal desk',({box,cyl})=>{
 box(0,.775,0,1.934,.069,.874,0xa76f40,'wood',.017);
 box(0,.712,0,1.815,.067,.804,ink);
 box(0,.474,-.36,1.765,.473,.041,blue,'wear');
 for(let k of [-1,1])box(-.85,.348,k*.331,.064,.696,.064,metal);
 box(-.85,.039,0,.088,.071,.795,ink);
 box(.601,.364,0,.551,.696,.749,ink);
 for(let i=0;i<3;i++){
   let y=.163+.206*i;
   box(.601,y,.383,.516,.195,.043,blue,'wear',.008);
   box(.601,y+.036,.416,.176,.028,.028,metal);
   box(.447,y,.407,.083,.039,.013,paper)
 }
});
add(office,'screen','Dispatch console',({box,cyl,pipe,art},v)=>{
 box(0,.02,0,.369,.039,.225,ink,'plain',.016);
 box(0,.219,-.039,.072,.425,.055,metal);
 box(0,.393,0,.709,.433,.074,black,'plain',.021);
 box(0,.412,-.054,.394,.224,.068,ink,'wear',.017);
 art(0,.402,.038,.656,.375,'console'+v,(g,r)=>{
   g.fillStyle='#0f202a';g.fillRect(0,0,256,256);
   let c=['#4dc5c4','#e69654','#a5c564'][v%3];
   g.fillStyle=c;g.fillRect(0,0,256,28);g.fillStyle='#132832';g.font='bold 15px Consolas';g.fillText(['DISPATCH / 04','SIGNAL LOST','BACKUP  78%'][v%3],11,21);
   for(let i=0;i<15;i++){
     g.fillStyle=i%5?c:'#e7e0b9';g.fillRect(13,42+i*13,14,4);g.fillRect(36,42+i*13,r()*74+12,4)
   }
   g.strokeStyle=c;g.lineWidth=2;
   for(let i=0;i<3;i++){
     g.strokeRect(136,42+i*65,108,55);g.beginPath();
     for(let j=0;j<28;j++)g.lineTo(141+j*3.5,86+i*65-r()*34);
     g.stroke()
   }
 },0,0,true);
 box(.286,.199,.039,.021,.004,.003,0x90eace,'plain',0,0,0,0,true);
 pipe([[.032,.35,-.067],[.153,.096,-.105],[.116,.009,-.167],[-.264,.008,-.2]],.007,black,true)
});
add(office,'keys','Keyboard & mouse',({box,ball,pipe})=>{
 box(0,.018,0,.48,.035,.179,ink,'plain',.012);
 for(let i=0;i<15;i++)for(let j=0;j<5;j++)if(j!==4||i<4||i>9)
   box(-.209+i*.03,.039,-.061+j*.031,.026,.014,.025,i>=12?metal:black);
 box(-.014,.039,.063,.172,.014,.025,black);
 ball(.345,.018,0,.043,.024,.069,ink);box(.345,.042,-.022,.01,.005,.026,metal);
 pipe([[.344,.026,-.054],[.293,.009,-.206],[.144,.007,-.221],[0,.013,-.089]],.004,black,true)
});
add(office,'chair','Five-star task chair',({box,cyl,pipe,group,ring,tau},v)=>{
 const c=[0x315361,0x702f33,0x484951][v%3];
 cyl(0,.284,0,.038,.382,metal);cyl(0,.167,0,.061,.186,black);
 for(let i=0;i<5;i++)group(0,0,0,tau*i/5,()=>{
   pipe([[0,.156,0],[.331,.091,0]],.029,ink);
   cyl(.33,.061,0,.06,.067,black,.06,Math.PI/2);
   cyl(.33,.061,0,.025,.069,metal,.025,Math.PI/2)
 });
 box(0,.434,0,.49,.062,.466,black,'plain',.027);
 box(0,.498,0,.539,.101,.515,c,'cloth',.046);
 pipe([[0,.416,-.099],[0,.433,-.309],[0,.838,-.365]],.038,black);
 group(0,.837,-.291,0,()=>{
   box(0,0,0,.495,.573,.103,black,'plain',.051);
   box(0,0,.044,.474,.545,.113,c,'cloth',.056);
   for(let i of [-1,1])box(i*.15,0,.101,.011,.417,.006,ink)
 },-.139);
 for(let j of [-1,1]){
   pipe([[j*.193,.427,0],[j*.302,.459,0],[j*.302,.696,0]],.022,ink);
   box(j*.303,.702,0,.072,.043,.307,black,'plain',.019)
 }
});
add(office,'copier','Floor photocopier',({box,cyl,sign})=>{
 box(0,.497,0,.714,.947,.677,0xc3c7bd,'wear',.028);
 for(let j=0;j<3;j++){
   let y=.164+.162*j;
   box(0,y,.342,.652,.152,.033,metal,'wear',.012);
   box(0,y,.361,.629,.131,.018,0xc3c7bd);
   box(0,y+.018,.374,.232,.043,.018,ink)
 }
 box(0,.724,.198,.602,.201,.301,ink);
 box(.006,.657,.346,.437,.042,.296,paper,'wood',0,.091);
 box(0,.944,0,.781,.141,.711,ink,'wear',.016);
 box(0,1.045,0,.762,.062,.703,0xd0cebb,'plain',.024);
 box(-.142,1.118,0,.429,.115,.539,metal,'plain',.026);
 box(.069,1.159,0,.427,.035,.44,paper);
 sign(.163,.94,.357,.242,.096,'JAM  02','#274050','#fdab6d',0,0,true);
 for(let i=0;i<8;i++)box(-.273+i*.037,.94,.361,.023,.033,.014,i===7?0xc74c39:metal)
});
add(office,'files','Records box',({box,sign,rnd,pick},v)=>{
 for(let j of [-1,1]){
   box(0,.167,j*.191,.54,.334,.022,0xc4a373,'wear');
   box(j*.26,.167,0,.023,.334,.383,0xb58a53,'oak')
 }
 box(0,.029,0,.511,.054,.379,0x8b653e);
 for(let i=0;i<9;i++){
   let y=.325+rnd()*.059,z=-.152+i*.039;
   box(0,y/2+.029,z,.456,y-.058,.035,paper,'wood');
   let c=pick([0x8f4633,0x54898e,0xe0b252]);
   box(0,y/2+.008,z+.018,.472,y,.005,c);
   box((i%3-1)*.128,y+.015,z+.018,.115,.039,.005,c)
 }
 sign(0,.151,.203,.346,.126,['TRANSIT  12','ARCHIVE  08','INTAKE  27'][v%3],'#f2dfbe','#34332b');
 box(0,.275,.205,.159,.041,.003,black)
});
add(office,'papers','Loose memos',({group,box,art,rnd})=>{
 for(let i=0;i<3;i++)group(i*.039,i*.002+.001,0,rnd()*.84-.38,()=>{
   box(0,0,0,.211,.0019,.283,paper);
   art(0,.0011,0,.202,.261,'memo',(g,r)=>{
     g.fillStyle='#f1e8cf';g.fillRect(0,0,256,256);g.fillStyle='#923d2c';g.font='bold 23px Arial';g.fillText('MEMORANDUM',16,39);
     g.fillStyle='#384045';for(let i=0;i<17;i++)if(i%6!==0)g.fillRect(17,49+i*11,97+r()*119,4)
   },-Math.PI/2)
 })
});
})();
