(()=>{
const {add}=Lab03,u='Industrial',steel=0x98a5a8,black=0x232c31,grey=0x56666a,yellow=0xe1a633,silver=0xc2c8bf;
add(u,'washer','Extraction washer',({box,cyl,ring,sign,pipe,ball,group},v)=>{
 let c=[0xa2b1b1,0x7f999e,0x99a392][v%3];
 box(0,.695,0,1.136,1.333,.976,c,'wear',.054);
 box(0,.107,0,1.169,.214,1.033,black,'wear',.017);
 box(0,.693,.489,1.061,.903,.026,grey,'wear',.012);
 box(0,.693,.51,1.025,.869,.026,c,'wear',.012);
 box(0,1.232,.49,1.105,.18,.051,black);
 sign(-.276,1.233,.518,.439,.118,'WASH  0'+(v%3+1),'#294748');
 sign(.114,1.234,.518,.19,.094,['0 : 17','0 : 09','0 : 00'][v%3],'#212827','#ebbb5e',0,0,true);
 for(let i=0;i<3;i++)cyl(.279+i*.091,1.231,.522,.03,.029,[0xb94831,0x599363,silver][i],.03,Math.PI/2);
 cyl(0,.687,.551,.4,.069,black,.4,Math.PI/2,0,'plain',32);
 ring(0,.687,.593,.359,.037,silver);ring(0,.687,.607,.311,.019,grey);
 cyl(0,.687,.593,.289,.019,0x16242b,.289,Math.PI/2,0,'plain',32);
 if(v!==2){
   for(let i=0;i<7;i++){
     const a=i*.833+v,r=.111+.032*Math.sin(2*i);
     ball(Math.cos(a)*r,.628+Math.sin(a)*r,.605,.103,.075,.013,
       [grey,0xb85e2b,0x47565d,0x7e7767][(i+v*2)%4],'cloth',a*.575)
   }
 }else ring(0,.682,.603,.218,.009,0x314451);
 for(let i=0;i<2;i++)box(-.111+i*.065,.799,.622,.024,.142,.006,0x6a8689,'plain',0,0,0,-.613);
 box(-.393,.688,.59,.107,.193,.128,grey,'wear',.016);
 pipe([[.377,.586,.576],[.423,.586,.69],[.423,.797,.69],[.377,.797,.576]],.022,silver);
 for(let k of [-1,1])for(let j of [-1,1])cyl(k*.469,.686+j*.391,.532,.014,.019,grey,.014,Math.PI/2,0,'plain',6)
});
add(u,'locker','Vented locker',({box,cyl,sign,pipe},v)=>{
 let c=[0x58797b,0x727d6f,0x45616e][v%3];
 box(0,1.045,0,.638,2.089,.549,grey,'wear',.016);
 box(0,1.084,.278,.609,1.939,.024,black);
 box(0,1.083,.297,.583,1.907,.036,c,'wear',.009);
 for(let k of [-1,1])for(let i=0;i<5;i++){
   let y=1.083+k*(.639+i*.048);
   box(0,y,.318,.349,.022,.012,black);
   box(0,y+.013,.327,.356,.017,.022,steel)
 }
 for(let i=0;i<3;i++)box(-.3,.31+i*.757,.306,.031,.115,.029,steel);
 sign(0,1.519,.318,.205,.099,'B – '+(14+v),'#e3d5af','#243436');
 box(.194,1.074,.33,.079,.261,.033,black,'plain',.009);
 pipe([[.195,1.027,.342],[.195,1.027,.403],[.195,1.179,.403],[.195,1.179,.342]],.011,steel);
 box(.195,1.006,.397,.071,.068,.043,yellow,'wear',.009)
});
add(u,'hamper','Canvas laundry cart',({box,cyl,pipe})=>{
 for(let s of [-1,1])for(let j of [-1,1]){
   cyl(.423*s,.081,.287*j,.072,.047,black,.072,0,Math.PI/2);
   box(.423*s,.178,.287*j,.041,.121,.075,steel);
   pipe([[.423*s,.147,.287*j],[.493*s,.787,.334*j]],.022,steel);
 }
 box(0,.219,0,1.021,.055,.684,grey,'wear');
 for(let k of [-1,1]){
   box(.47*k,.49,0,.041,.5,.655,0xb9aa86,'cloth',.015);
   box(0,.49,.322*k,.954,.5,.037,0xc6b890,'cloth',.015);
   box(0,.76,.337*k,1.036,.037,.041,steel);
   box(.491*k,.76,0,.043,.037,.659,steel);
   for(let i=-3;i<=3;i++)box(i*.139,.726,.342*k,.038,.108,.027,0xb69661,'cloth',.012)
 }
 pipe([[-.471,.67,.321],[-.601,.865,.321],[-.601,.865,-.321],[-.471,.67,-.321]],.019,steel)
});
add(u,'linen','Folded uniforms',({box,group,rnd,sign},v)=>{
 for(let i=0;i<4;i++)group(0,.045+i*.085,0,rnd()*.114-.057,()=>{
   let c=[0xd96527,0xcebd9d,0x607c81][v%3];
   box(0,0,0,.401,.089,.324,c,'cloth',.04);
   box(0,0,.163,.339,.011,.011,[0x9d411e,0x998869,grey][v%3]);
   box(-.106,0,.17,.053,.037,.011,silver)
 })
});
add(u,'valves','Service manifold',({box,cyl,pipe,ring,sign,group,art,tau})=>{
 for(let [i,x] of [-.338,.338].entries()){
   let c=i?0xb1452c:0x477a97;
   cyl(x,1.336,0,.064,2.672,c,.064,0,0,'wear');
   for(let y of [.133,.971,1.369,2.51]){
     cyl(x,y,0,.099,.092,grey);
     box(x,y,-.097,.271,.063,.102,steel)
   }
   cyl(x,1.141,.093,.067,.183,steel,.067,Math.PI/2);
   ring(x,1.141,.189,.144,.017,c);
   for(let i=0;i<5;i++)pipe([[x,1.141,.189],[x+.144*Math.cos(tau*i/5),1.141+.144*Math.sin(tau*i/5),.189]],.009,c);
   cyl(x,1.141,.19,.034,.069,grey,.034,Math.PI/2);
   cyl(x,1.673,.092,.112,.117,black,.112,Math.PI/2);
   cyl(x,1.673,.155,.096,.013,0xf9e6c4,.096,Math.PI/2);
   for(let i=-4;i<=4;i++)box(x+.082*Math.sin(i*.52),1.673+.082*Math.cos(i*.52),.163,.008,.019,.003,black,'plain',0,0,0,-i*.52);
   pipe([[x,1.673,.165],[x+(i?-.049:.053),1.717,.165]],.005,0xa02319)
 }
 box(0,2.19,0,.659,.277,.146,black);
 sign(0,2.19,.075,.636,.25,'HOT WATER|ISOLATION','#f7ae31','#2d2926')
});
add(u,'bench','Slatted change bench',({box,pipe,cyl})=>{
 for(let k of [-1,1]){
   let x=.808*k;
   box(x,.031,0,.162,.062,.414,grey,'wear',.014);
   box(x,.223,0,.071,.382,.11,grey,'wear');
   box(x,.412,0,.086,.051,.45,grey)
 }
 box(0,.232,0,1.611,.051,.066,grey);
 for(let j=-1;j<=1;j++){
   box(0,.467,j*.165,2.018,.061,.151,0xab6936,'wood',.012);
   for(let s of [-1,1])cyl(s*.811,.498,j*.165,.013,.005,steel)
 }
});
add(u,'drums','Detergent jugs',({box,cyl,sign,pipe,group},v)=>{
 for(let i of [-1,1])group(.147*i,0,0,i*.163,()=>{
   const c=i<0?0xd5d6c5:0x43929b;
   box(0,.182,0,.254,.364,.177,c,'wear',.037);
   pipe([[-.067,.341,0],[-.067,.427,0],[.044,.427,0],[.072,.344,0]],.018,c);
   cyl(.073,.393,0,.039,.079,0xb0462a);
   sign(0,.188,.09,.199,.208,i<0?'SOAP|05':'RINSE|12','#314659')
 })
});
})();
