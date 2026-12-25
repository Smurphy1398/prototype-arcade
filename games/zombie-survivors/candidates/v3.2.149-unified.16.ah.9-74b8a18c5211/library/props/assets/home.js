(()=>{
const {add}=Lab03,home='Furniture',daily='Belongings',oak=0x935532,dark=0x352930,brass=0xd6984e,cream=0xeedabd;
add(home,'sette','Channel-back sofa',({box,group,cyl,pipe},v)=>{
 const c=[0x39716d,0x954039,0x40567c][v%3],trim=[0x679087,0xb26150,0x596e90][v%3];
 for(const x of [-.91,.91])for(const z of [-.34,.34])cyl(x,.08,z,.04,.16,oak,.065);
 box(0,.25,0,2.14,.26,.87,c,'cloth',.065);
 box(0,.16,.435,2.04,.025,.02,trim);
 for(let i=-1;i<2;i++){
   const x=i*.589;
   box(x,.434,.10,.586,.186,.674,c,'cloth',.061);
   box(x,.431,.44,.52,.009,.009,trim);
   group(x,.696,-.302,0,()=>{
     box(0,0,0,.59,.66,.244,c,'cloth',.074);
     for(let j=-1;j<2;j++){
       box(j*.172,.035,.083,.176,.505,.103,c,'cloth',.05);
       cyl(j*.172,0,.136,.014,.012,trim,.014,Math.PI/2);
     }
   },-.145)
 }
 for(let k of [-1,1]){
   box(.99*k,.489,0,.215,.45,.92,c,'cloth',.08);
   box(.99*k,.69,0,.23,.10,.91,c,'cloth',.047);
   pipe([[k*.918,.345,.46],[k*.918,.65,.46],[k*1.06,.65,.46],[k*1.06,.345,.46]],.006,trim);
 }
});
add(home,'pillow','Tartan cushions',({box,pipe,group},v)=>{
 for(let i=0;i<2;i++)group((i-.5)*.306,.24,i*.12,i*.27-.12,()=>{
   box(0,0,0,.433,.425,.182,[0xd7a143,0xc95b3c,0x7e9ca0][(v+i)%3],i?'check':'cloth',.09);
   pipe([[-.15,-.21,0],[-.204,-.172,0],[-.216,.118,0],[-.186,.192,0],[-.118,.212,0],[.126,.212,0],[.196,.179,0],[.216,.123,0],[.216,-.119,0],[.191,-.181,0],[.122,-.212,0],[-.15,-.21,0]],.006,cream);
 },-.15,.16-i*.38)
});
add(home,'table','Slatted coffee table',({box,pipe})=>{
 box(0,.441,0,1.32,.062,.673,oak,'wood',.025);
 box(0,.393,0,1.23,.037,.585,0x603923);
 for(let j=-5;j<=5;j++)box(j*.105,.148,0,.087,.034,.51,oak,'oak');
 for(const k of [-1,1]){
   box(0,.125,k*.222,1.16,.06,.035,oak,'wood');
   for(const j of [-1,1])pipe([[k*.602,0,j*.273],[k*.54,.42,j*.216]],.032,0x633523)
 }
});
add(home,'shelf','Record cabinet',({box,cyl,pick,rnd,group})=>{
 for(let x of [-.65,.65])for(let z of [-.155,.155])cyl(x,.08,z,.034,.16,0x533124,.05);
 box(0,.462,0,1.55,.63,.433,oak,'wood',.018);
 box(0,.465,.22,1.46,.539,.018,0x331f1a);
 for(let x of [-.496,.496]){
   box(x,.465,.244,.454,.527,.055,0x70391f,'oak',.009);
   for(let i=-7;i<8;i++)box(x+i*.029,.465,.277,.015,.49,.016,0xad6e42,'oak');
   cyl(x-Math.sign(x)*.144,.601,.305,.024,.062,brass,.019,Math.PI/2)
 }
 box(0,.586,.24,.502,.03,.058,oak);
 for(let i=0;i<17;i++)box(-.225+i*.021,.373,.254,.018,.31+rnd()*.027,.045,pick([0x556369,0xdebd79,0x953121,cream,dark]),'wear',0,0,0,i>13?-.10:0);
 box(0,.676,.239,.432,.097,.039,0xb8afa1);
 box(-.04,.685,.261,.24,.012,.012,dark);
 for(let x of [.15,.18])cyl(x,.67,.267,.013,.02,dark,.013,Math.PI/2);
});
add(home,'lamp','Pleated standard lamp',({cyl,ring,pipe,ball,tau},v)=>{
 cyl(0,.031,0,.238,.062,dark,.195);cyl(0,.071,0,.13,.035,brass,.063);
 cyl(0,.759,0,.017,1.4,brass);ball(0,1.309,0,.07,.14,.07,dark);
 cyl(0,1.575,0,.302,.398,v===1?0xffc988:0xffdea0,.177,0,0,'cloth',32,true);
 for(let j=0;j<32;j++){let x=Math.cos(j*tau/32),z=Math.sin(j*tau/32);pipe([[x*.302,1.377,z*.302],[x*.177,1.77,z*.177]],.004,0xc88e53)}
 for(let [y,r] of [[1.38,.302],[1.77,.178]])ring(0,y,0,r,.009,brass,Math.PI/2);
 pipe([[.098,1.5,0],[.098,1.235,0]],.004,brass);ball(.098,1.225,0,.014,.025,.014,brass)
});
add(home,'fern','Rubber tree',({cyl,pipe,ball,rnd,tau,ring},v)=>{
 let c=[0xb95636,0x588b84,cream][v%3];
 cyl(0,.162,0,.157,.319,c,.215,0,0,'stone');ring(0,.313,0,.21,.021,c,Math.PI/2);cyl(0,.316,0,.198,.018,0x433125);
 for(let i=0;i<22;i++){
   let a=i*2.399,x=Math.cos(a),z=Math.sin(a),h=.52+i*.041,r=.105+rnd()*.17;
   pipe([[0,.31,0],[x*.036,h-.128,z*.036],[x*r,h,z*r]],.009,0x667037);
   ball(x*(r+.084),h+.022,z*(r+.084),.176,.029,.078,[0x416643,0x759345,0x345b42,0x56855b][i%4],'cloth',rnd()*.77-.25,-a);
 }
});
add(daily,'books','Worn paperbacks',({box,group,pick,rnd,art},v)=>{
 for(let i=0;i<4;i++)group(0,.023+.046*i,0,rnd()*.35-.16,()=>{
 const c=pick([0x263e4a,0x9d493a,0xd6933e,0x485441]);
 box(0,0,0,.239,.038,.158,cream,'wood');
 for(let s of [-1,1])box(0,s*.021,0,.25,.004,.169,c);
 box(0,0,.083,.25,.046,.01,c,'wear',.004);
 for(let j of [-1,1])box(j*.096,0,.089,.006,.038,.002,brass);
 box(0,0,.089,.098,.009,.002,cream);
 if(i===3)art(0,.0234,0,.16,.12,'paperback',g=>{
   g.fillStyle='#bd6636';g.fillRect(0,0,256,256);g.fillStyle='#ffde9b';g.beginPath();g.arc(128,99,60,0,7);g.fill();
   g.fillStyle='#2d3739';g.beginPath();g.moveTo(0,195);g.lineTo(98,94);g.lineTo(160,149);g.lineTo(196,110);g.lineTo(256,160);g.lineTo(256,256);g.lineTo(0,256);g.fill();
   g.fillStyle='#fff1c4';g.font='bold 32px Georgia';g.fillText('A LONG WAY',15,227,226)
 },-Math.PI/2);
 })
});
add(daily,'mug','Cold coffee',({cyl,ring},v)=>{
 let c=[cream,0xbd4b2e,0x477d8e][v%3];cyl(0,.059,0,.048,.118,c,.055);cyl(0,.119,0,.051,.002,0x38221b);
 ring(0,.119,0,.054,.004,c,Math.PI/2);ring(.058,.063,0,.033,.009,c);
 cyl(0,.026,0,.051,.009,brass,.052)
});
add(daily,'pack','Canvas rucksack',({box,pipe,group},v)=>{
 let c=[0xbe6332,0x637145,0x386075][v%3];
 box(0,.253,0,.375,.506,.22,c,'cloth',.103);
 box(0,.18,.116,.329,.239,.133,c,'cloth',.049);
 box(0,.371,.11,.368,.144,.066,c,'cloth',.031);
 for(let s of [-1,1]){
   pipe([[s*.079,.446,-.07],[s*.106,.375,-.173],[s*.14,.142,-.19],[s*.131,.072,-.052]],.026,dark,true);
   box(s*.105,.344,.153,.044,.17,.018,dark);
   box(s*.105,.308,.167,.05,.046,.017,brass,'plain',.005);
   box(s*.105,.308,.177,.029,.022,.005,dark);
   box(s*.18,.168,0,.085,.199,.169,c,'cloth',.03);
 }
 pipe([[-.056,.47,0],[-.047,.536,0],[.047,.536,0],[.056,.47,0]],.014,dark,true);
 box(0,.218,.184,.31,.009,.006,dark);
 box(.086,.195,.188,.012,.044,.006,brass);box(0,.132,.184,.087,.048,.012,0xdeaa5a,'wear',.006)
});
add(daily,'radio','Shortwave receiver',({box,ring,cyl,pipe})=>{
 box(0,.129,0,.399,.25,.122,0x4c625a,'wear',.022);
 box(0,.13,.063,.372,.213,.01,0x22292a,'plain',.004);
 ring(-.077,.124,.071,.088,.006,0xb8b29b);
 for(let j=-6;j<=6;j++)box(-.077,.124+.012*j,.077,Math.sqrt(.0069-(.012*j)**2)*2,.006,.004,0x57605b);
 box(.103,.184,.071,.141,.043,.008,0xeac882);
 for(let i=0;i<14;i++)box(.043+i*.009,.195,.076,.003,i%3?.012:.019,.003,dark);
 for(let x of [.062,.141])cyl(x,.091,.083,.029,.035,0xa5a696,.027,Math.PI/2);
 pipe([[-.128,.248,0],[-.128,.318,0],[.128,.318,0],[.128,.248,0]],.011,dark);
 pipe([[.17,.225,0],[.311,.618,0]],.005,0xbbc2bc);
});
add(daily,'snapshot','Family photograph',({box,art,group})=>{
 group(0,.126,0,0,()=>{
 box(0,0,0,.276,.231,.027,oak,'wood',.009);
 art(0,0,.014,.25,.204,'family',g=>{
 g.fillStyle='#ffe5bd';g.fillRect(0,0,256,256);g.fillStyle='#76a1a1';g.fillRect(16,18,224,209);
 g.fillStyle='#bd9956';g.fillRect(16,132,224,95);
 for(let [x,y,c] of [[79,98,'#b34c30'],[169,83,'#324657'],[129,151,'#e8b346']]){
 g.fillStyle='#473128';g.beginPath();g.arc(x,y,31,0,7);g.fill();
 g.fillStyle='#eab581';g.beginPath();g.arc(x,y+9,23,0,7);g.fill();
 g.fillStyle=c;g.fillRect(x-34,y+31,68,196-y);
 }
 });},-.18);box(0,.067,-.051,.055,.146,.012,dark,'plain',0,0,.64)
});
})();
