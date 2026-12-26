/* Objects left mid-task. Reusable without any scene logic. */
(()=>{
const {add}=Lab03,d='Belongings',off='Office',home='Furniture',iron=0x242d30,steel=0x8b9a97,cream=0xe8d7ab,brass=0xc39551;
add(off,'phone','Corded desk phone',({box,cyl,pipe,group,sign})=>{
 group(0,.049,0,0,()=>{
   box(0,0,0,.265,.079,.22,iron,'wear',.019);
   for(let z of [-.074,.074]){
     box(-.078,.062,z,.071,.059,.064,0x161e21,'plain',.018);
     box(-.078,.082,z,.076,.039,.069,0x3e4849,'plain',.015)
   }
   box(-.078,.083,0,.046,.034,.149,0x3e4849,'plain',.014);
   for(let i=0;i<3;i++)for(let j=0;j<4;j++)box(.014+i*.029,.043,-.018+j*.028,.024,.011,.022,steel,'plain',.004);
   sign(.041,.041,-.067,.137,.049,'EXT  409','#91af92','#223235',-Math.PI/2);
 },.136);
 const spiral=[[-.079,.122,.101]];
 for(let i=0;i<60;i++)spiral.push([-.087-i*.00254,.018+.009*Math.sin(i),.116+.009*Math.cos(i)]);
 spiral.push([-.244,.011,.022],[-.13,.034,-.022]);pipe(spiral,.003,iron)
});
add(off,'cooler','Breakroom cooler',({box,cyl,ring,sign})=>{
 box(0,.53,0,.443,1.046,.412,0xc6ceca,'wear',.033);
 box(0,.157,0,.456,.247,.423,iron,'wear',.015);
 box(0,.728,.185,.361,.415,.067,0x42545c,'plain',.019);
 box(0,.544,.241,.329,.041,.106,steel,'plain',.012);
 for(let i=-5;i<=5;i++)box(i*.027,.566,.251,.016,.004,.074,iron);
 for(let i of [-1,1]){
   cyl(i*.074,.837,.239,.019,.09,cream);
   box(i*.074,.871,.245,.053,.026,.093,i>0?0x3d89ae:0xbc452c,'plain',.009)
 }
 cyl(0,1.077,0,.162,.065,iron);
 cyl(0,1.165,0,.078,.132,0x43869d,.178);
 cyl(0,1.383,0,.178,.315,0x5295b7,.178,0,0,'plain',24);
 for(let j=0;j<4;j++)ring(0,1.254+j*.086,0,.177,.009,0x75afc7,Math.PI/2);
 cyl(0,1.553,0,.178,.029,0x76b4ce,.152);
 sign(0,.387,.208,.254,.092,'BROOK','#184c6b')
});
add(d,'pizza','Last slice',({box,cyl,group,art,pipe,ball,rnd})=>{
 box(0,.01,0,.477,.019,.466,0xaa7846,'wood');
 for(let i of [-1,1]){
   box(.238*i,.04,0,.009,.079,.471,0xc18d54);
   box(0,.04,.233*i,.481,.079,.008,0xc18d54)
 }
 group(0,.074,-.23,0,()=>{
   box(0,.235,0,.478,.472,.011,0xc6945b,'wear');
   art(0,.236,.006,.464,.454,'pizza',(g,r)=>{
     g.fillStyle='#d5995d';g.fillRect(0,0,256,256);g.strokeStyle=g.fillStyle='#9f3927';
     g.lineWidth=6;g.beginPath();g.arc(128,126,99,0,7);g.stroke();
     g.textAlign='center';g.font='900 46px Georgia';g.fillText('NICO’S',128,115,169);g.fillText('PIZZA',128,165);
     g.font='bold 16px Arial';g.fillText('SINCE  1975',128,192)
   })
 },-.332);
 art(0,.02,0,.452,.45,'grease',(g,r)=>{
   g.fillStyle='#d9b47e';g.fillRect(0,0,256,256);
   for(let i=0;i<240;i++){
     let a=r()*6.283,rad=Math.sqrt(r())*98;g.fillStyle='#98512222';g.beginPath();g.arc(128+rad*Math.cos(a),128+rad*Math.sin(a),r()*16,0,7);g.fill()
   }
 },-Math.PI/2);
 group(-.048,.021,.019,.413,()=>{
   for(let i=0;i<13;i++)box(0,.008,i*.014-.09,.015+i*.012,.016,.0141,0xebad44);
   for(let i=0;i<3;i++)cyl(i===0?0:i===1?.029:-.029,.019,i===0?-.021:.039,.018,.006,0xb84226);
   pipe([[-.08,.017,.081],[0,.017,.094],[.08,.017,.081]],.014,0xa8622e,true)
 });
 for(let i=0;i<17;i++)ball(.12+.059*rnd(),.023,rnd()*.211-.09,.006,.003,.004,0xaa5c31)
});
add(d,'soda','Discarded soda cans',({group,cyl,ring,sign},v)=>{
 const c=[0xc63b29,0x348c81,0xcd8532][v%3];
 for(let j=0;j<2;j++)group(j*.136,j?.039:.073,0,-.389,()=>{
   cyl(0,0,0,.039,.127,c,.039);
   for(let i of [-1,1]){
     cyl(0,i*.066,0,.034,.014,steel);ring(0,i*.073,0,.032,.002,0xd8d6c7,Math.PI/2)
   }
   cyl(0,.074,.015,.01,.002,iron);
   ring(0,.076,-.004,.007,.002,steel,Math.PI/2);
   sign(0,0,.0395,.054,.057,'POP',v===0?'#c83a25':v===1?'#247774':'#a56826')
 },j?Math.PI/2:0)
});
add(home,'chest','Reinforced steamer trunk',({box,cyl,pipe,sign},v)=>{
 const c=[0x496054,0x835133,0x476777][v%3];
 box(0,.191,0,.907,.382,.538,c,'wear',.022);
 box(0,.443,0,.927,.113,.549,c,'wear',.018);
 for(let j of [-1,1]){
   box(.284*j,.251,0,.062,.51,.56,0x5e3821,'wear',.011);
   for(let y of [.045,.365,.467])box(0,y,0,.925,.035,.559,brass,'wear',.011);
   for(let k of [-1,1]){
     box(j*.444,.249,k*.265,.042,.488,.043,brass,'wear',.009);
     for(let y of [.04,.347,.468])cyl(j*.44,y,k*.289,.012,.009,iron,.012,Math.PI/2)
   }
   box(j*.282,.366,.291,.089,.128,.018,brass,'wear',.011);
   box(j*.282,.379,.306,.044,.056,.019,iron);
   pipe([[j*.452,.248,-.103],[j*.516,.248,-.099],[j*.516,.248,.099],[j*.452,.248,.103]],.014,brass)
 }
 sign(0,.193,.271,.334,.115,'FIELD   07','#2f4339')
});
add('Field gear','parka','Trail parka on hook',({box,pipe,ball,cyl,group},v)=>{
 const c=[0xc15926,0x43675a,0xa9742c][v%3];
 box(0,.518,0,.535,.912,.212,c,'cloth',.097);
 for(let i=0;i<5;i++)box(0,.162+i*.155,.041,.542,.178,.186,c,'cloth',.081);
 box(0,.497,.142,.022,.803,.013,iron);
 for(let j of [-1,1]){
   group(.327*j,.572,.015,0,()=>{
     box(0,0,0,.184,.759,.185,c,'cloth',.086);
     box(0,-.363,0,.152,.072,.141,iron,'cloth',.033);
     box(0,.067,0,.19,.057,.189,cream,'plain',.027)
   },-.19,j*.176);
   box(j*.157,.264,.137,.17,.132,.054,c,'wear',.022,0,0,j*.124)
 }
 ball(0,1.014,0,.25,.251,.154,c,'cloth');
 ball(0,1.008,.082,.197,.191,.129,iron,'cloth');
 pipe([[0,1.165,0],[.092,1.273,0],[.032,1.361,0],[-.046,1.307,0]],.011,steel,true)
});
add('Field gear','rack','Wall peg rail',({box,cyl})=>{
 box(0,.092,0,1.205,.184,.067,0x8c542c,'wood',.014);
 for(let i=-2;i<=2;i++){
   cyl(i*.247,.101,.103,.019,.186,brass,.019,Math.PI/2);
   cyl(i*.247,.101,.193,.033,.019,brass,.033,Math.PI/2)
 }
});
add('Industrial','mop','Wringer & mop',({box,cyl,pipe,ball,ring,rnd,sign})=>{
 const c=0xe0a129;
 for(let i of [-1,1])for(let j of [-1,1]){
   cyl(i*.197,.054,j*.197,.054,.039,iron,.054,0,Math.PI/2);
   box(i*.197,.114,j*.197,.04,.101,.064,steel)
 }
 box(0,.169,0,.504,.083,.506,c,'wear',.022);
 for(let i of [-1,1]){
   box(.241*i,.334,0,.032,.327,.494,c,'wear',.011);
   box(0,.334,.241*i,.485,.327,.035,c,'wear',.011)
 }
 box(0,.329,0,.456,.027,.449,0x585e57);
 sign(0,.332,.261,.333,.176,'CAUTION','#d99c21','#23272a');
 box(.139,.532,0,.261,.221,.463,0xa56a25,'wear',.016);
 for(let j=0;j<7;j++)box(.138,.655,.053*j-.151,.207,.018,.024,iron);
 pipe([[.206,.56,.241],[.283,.924,.241],[.283,.924,.027]],.017,iron);
 pipe([[-.087,.379,0],[-.34,1.724,0]],.019,0xb5834d);
 for(let i=0;i<18;i++){
    let x=rnd()*.143-.203,z=rnd()*.281-.14;
    pipe([[-.091,.487,0],[x,.477,z*.6],[x-.034,.349,z]],.012,cream)
 }
});
add('Industrial','warning','Folding caution sign',({group,box,sign,pipe})=>{
 for(let j of [-1,1])group(0,.34,.092*j,j<0?Math.PI:0,()=>{
   box(0,-.016,0,.386,.477,.03,0xeead25,'wear',.014);
   for(let k of [-1,1])box(.162*k,0,0,.064,.693,.039,0xe5a42a,'wear',.014);
   box(0,.321,0,.36,.056,.046,0xe3a92c,'plain',.019);
   sign(0,.094,.017,.338,.164,'CAUTION','#f9bc25','#242423');
   sign(0,-.108,.017,.339,.203,'WET|FLOOR','#292927','#f9bc25')
 },-.254);
});
add(d,'bear','Mended teddy',({ball,cyl,box,group,pipe},v)=>{
 const c=[0xb37a45,0xc18d68,0x95684a][v%3];
 ball(0,.181,0,.126,.139,.103,c,'cloth');
 ball(0,.345,0,.139,.122,.109,c,'cloth');
 for(let i of [-1,1]){
   ball(i*.102,.429,0,.058,.056,.037,c,'cloth');
   ball(i*.104,.428,.022,.037,.036,.021,cream,'cloth');
   ball(i*.129,.188,.012,.046,.097,.053,c,'cloth',i*.47);
   ball(i*.092,.077,.078,.066,.079,.093,c,'cloth');
   ball(i*.092,.079,.146,.048,.052,.032,cream);
   ball(i*.053,.368,.1,.013,.013,.009,iron);
   box(i*.033,.243,.109,.069,.042,.037,0xa43126,'cloth',.016,0,0,i*.27)
 }
 ball(0,.312,.092,.067,.05,.041,cream,'cloth');ball(0,.331,.133,.023,.014,.012,iron);
 pipe([[0,.324,.133],[0,.296,.133],[.019,.303,.133]],.002,iron)
});
})();
