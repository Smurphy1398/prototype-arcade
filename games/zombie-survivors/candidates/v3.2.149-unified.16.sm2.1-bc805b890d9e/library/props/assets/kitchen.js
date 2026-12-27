(()=>{
const {add}=Lab03,k='Kitchen',s=0xc4bfac,black=0x26292b,brass=0xb27c44,white=0xfbeac9;
const enamel=v=>[0xe5dbc1,0x62978a,0xc25b42][v%3];
add(k,'fridge','Enamel refrigerator',({box,pipe,art,cyl,group,sign},v)=>{
 const c=enamel(v);
 box(0,.92,-.048,.911,1.816,.719,c,'wear',.055);
 box(0,.934,.304,.883,1.733,.049,black);
 for(let [y,h] of [[.659,1.18],[1.551,.565]]){
   box(0,y,.383,.905,h,.151,c,'wear',.052);
   let a=y>1?1.34:.817;
   pipe([[-.343,a,.449],[-.343,a+.027,.529],[-.343,a+.283,.529],[-.343,a+.31,.449]],.018,s,true);
   for(let z of [-1,1])box(.436,y+h*.354*z,.329,.041,.078,.122,s,'plain',.013);
 }
 sign(.193,1.67,.459,.302,.071,'H A L O','#913f32');
 group(.077,1.1,.461,-.01,()=>{
   art(0,0,0,.219,.285,'list',g=>{
     g.fillStyle='#ffefb5';g.fillRect(0,0,256,256);g.fillStyle='#443836';
     g.font='italic bold 34px Georgia';['Milk','Lemons','Batteries','Call Jack!'].forEach((t,i)=>g.fillText(t,23,65+i*49));
     g.fillRect(21,102,123,3)
   });
   cyl(0,.116,.009,.031,.024,0xbe4331,.031,Math.PI/2);
 },0,-.114);
 for(let i=0;i<3;i++)box(.193+i*.054,1.445,.468,.045,.054,.018,[0xe4a33c,0xad4536,0x42687a][i],'plain',.005,0,0,i*.43);
 for(let j=0;j<4;j++)box(0,.012+j*.012,.341,.78,.007,.028,black)
});
add(k,'range','Four-ring range',({box,cyl,ring,pipe,sign},v)=>{
 const c=enamel(v);
 box(0,.449,0,.823,.897,.709,c,'wear',.023);
 box(0,.407,.358,.755,.59,.041,black,'plain',.02);
 box(0,.406,.389,.706,.542,.038,c,'wear',.018);
 box(0,.387,.411,.592,.356,.024,0x19242a,'plain',.011);
 for(let y of [.299,.373,.447])box(0,y,.424,.526,.009,.005,0x60574f);
 pipe([[-.327,.645,.397],[-.327,.645,.48],[.327,.645,.48],[.327,.645,.397]],.021,black);
 for(let i=-2;i<=2;i++){
   let x=i*.147;cyl(x,.798,.388,.05,.063,black,.045,Math.PI/2);
   box(x,.812,.421,.009,.031,.006,s,'plain',0,0,0,i*.29)
 }
 box(0,.981,-.326,.809,.215,.085,c,'wear',.018);
 sign(0,1.005,-.281,.195,.082,'12:00','#1f2927','#abd990',0,0,true);
 for(let x of [-.196,.196])for(let z of [-.126,.166]){
   let r=z*x>0?.123:.096;
   cyl(x,.906,z,r,.021,black);ring(x,.921,z,r,.012,s,Math.PI/2);
   for(let j=1;j<4;j++)ring(x,.919,z,r*j/4,.007,0x544e4b,Math.PI/2)
 }
});
add(k,'kettle','Stovetop kettle',({ball,cyl,ring,pipe},v)=>{
 const c=[0xc1422a,0x45777a,0xb79751][v%3];
 ball(0,.104,0,.149,.109,.149,c);cyl(0,.023,0,.127,.045,black);
 cyl(0,.202,0,.086,.016,s,.074);ball(0,.225,0,.029,.025,.029,black);
 pipe([[-.113,.142,0],[-.111,.283,0],[0,.339,0],[.111,.283,0],[.113,.142,0]],.015,black,true);
 pipe([[-.11,.08,0],[-.174,.119,0],[-.207,.191,0]],.032,c,true);
 cyl(-.207,.191,0,.036,.014,s,.036,0,.414);cyl(-.21,.199,0,.029,.01,black,.029,0,.414)
});
add(k,'sink','Farmhouse sink',({box,pipe,cyl},v)=>{
 let c=[0x538074,0x985634,0x7d9293][v%3];
 box(0,.437,0,1.22,.87,.642,0x302e2d);
 for(let x of [-.301,.301]){
   box(x,.466,.341,.592,.774,.043,c,'oak',.012);
   box(x,.468,.366,.481,.65,.013,c,'wear');
   for(let i of [-1,1]){
     box(x+i*.245,.465,.379,.022,.659,.016,c);
     box(x,.468+i*.321,.379,.483,.019,.016,c);
   }
   cyl(x*.396,.709,.396,.023,.055,brass,.022,Math.PI/2)
 }
 box(0,.89,0,1.273,.078,.754,white,'stone',.014);
 box(0,.927,0,.809,.033,.521,s,'plain',.014);
 box(0,.945,0,.749,.01,.45,0x5f6765,'stone');
 for(let x of [-.183,.183])cyl(x,.952,0,.041,.009,black);
 box(0,.954,0,.024,.023,.462,s);
 pipe([[0,.93,-.29],[0,1.202,-.29],[0,1.241,-.097],[0,1.124,-.05]],.022,s,true);
 for(let x of [-.125,.125]){cyl(x,.97,-.29,.024,.081,s);box(x,1.017,-.29,.098,.019,.028,s)}
});
add(k,'dishes','Breakfast stack',({cyl,ring,use},v)=>{
 for(let j=0;j<5;j++){
   const y=.024+j*.026;
   cyl(0,y,0,.105,.035,white,.159);ring(0,y+.017,0,.15,.005,0x38706a,Math.PI/2)
 }
 use('mug',.02,.146,0,-.26,1,v)
});
})();
