(()=>{
const {add}=Lab03,iron=0x263036,silver=0x97a4a7,ivory=0xeddebd,leather=0x783f28,brass=0xba8d4a;
add('Furniture','television','Woodgrain television',({box,cyl,art,pipe,group},v)=>{
 for(let k of [-1,1]){
   box(.27*k,.041,0,.068,.082,.342,iron);
   pipe([[.056*k,.623,-.081],[.253*k,.955,-.084]],.006,silver);
   cyl(.253*k,.957,-.084,.009,.023,iron)
 }
 box(0,.348,0,.764,.556,.465,leather,'wood',.035);
 box(0,.348,.23,.731,.513,.058,iron,'wear',.023);
 box(-.064,.351,.248,.571,.465,.085,silver,'wear',.039);
 box(-.064,.351,.282,.532,.427,.067,0x132029,'plain',.033);
 art(-.064,.354,.316,.474,.372,'tv'+v,(g,r)=>{
   const bars=['#ced6d1','#dbc94f','#549caa','#5cb173','#a34577','#c85547','#374486'];
   for(let i=0;i<7;i++){g.fillStyle=bars[i];g.fillRect(i*37,0,37,256)}
   g.fillStyle='#1c2830';g.fillRect(0,91,256,87);
   g.textAlign='center';g.font='bold 31px Arial';g.fillStyle='#f4ddaf';
   g.fillText(['STAND BY','NO SIGNAL','ALERT  04'][v%3],128,131);g.font='17px Consolas';
   g.fillText(['EMERGENCY RELAY','CHECK ANTENNA','SHELTER INSIDE'][v%3],128,159);
   for(let i=0;i<256;i+=4){g.fillStyle='#050d192e';g.fillRect(0,i,256,2)}
   for(let j=0;j<300;j++){g.fillStyle='#ffeec733';g.fillRect(r()*256,r()*256,r()*11,1)}
 },0,0,true);
 for(let i=0;i<2;i++){
   cyl(.283,.513-i*.129,.296,.054,.074,silver,.051,Math.PI/2);
   box(.282,.513-i*.129,.338,.018,.083,.012,iron,'plain',.004,0,0,i*.827)
 }
 for(let j=0;j<8;j++)box(.281,.134+j*.021,.262,.104,.009,.011,0x555a56);
 for(let i=-9;i<=9;i++)box(i*.031,.491,-.234,.012,.138,.013,iron);
 pipe([[.104,.159,-.233],[.104,.062,-.284],[-.177,.014,-.254],[-.324,.01,-.192]],.008,iron,true)
});
add('Belongings','case','Travel suitcase',({box,group,cyl,pipe,sign},v)=>{
 const c=[0x905435,0x426b6c,0x933931][v%3];
 box(0,.347,0,.889,.589,.312,c,'wear',.051);
 box(0,.347,0,.893,.596,.032,leather,'plain',.015);
 for(let k of [-1,1]){
   box(k*.243,.349,0,.055,.594,.333,0x522d25,'wear',.016);
   box(k*.243,.448,.17,.076,.091,.017,brass,'wear',.007);
   box(k*.243,.448,.183,.043,.052,.009,leather);
   for(let y of [.103,.591])for(let j of [-1,1])box(k*.399,y,j*.113,.093,.104,.092,brass,'wear',.036);
   for(let j of [-1,1])cyl(.346*k,.041,.092*j,.043,.046,iron,.043,0,Math.PI/2)
 }
 pipe([[-.109,.636,0],[-.092,.728,0],[.092,.728,0],[.109,.636,0]],.021,leather,true);
 group(.031,.319,.158,0,()=>sign(0,0,0,.289,.126,'BROOK   24','#1e4349'),0,-.182);
 group(-.338,.443,.158,0,()=>sign(0,0,0,.109,.106,'E • 7','#e8c283','#712520'),0,.271);
 pipe([[.096,.701,0],[.123,.648,.136],[.156,.566,.174]],.004,ivory);
 box(.156,.517,.175,.063,.124,.012,ivory,'wear',.006,0,0,.217)
});
add('Office','headset','Operator headset',({pipe,cyl,ring,box,ball},v)=>{
 const c=[0xd9892e,0x559b96,0xbd5335][v%3];
 const arc=[[-.128,.052,0],[-.129,.056,-.123],[0,.057,-.211],[.129,.056,-.123],[.128,.052,0]];
 pipe(arc,.012,iron,true);pipe([[-.106,.057,-.166],[0,.058,-.21],[.106,.057,-.166]],.019,iron,true);
 for(let k of [-1,1]){
   cyl(.108*k,.063,0,.064,.055,iron,.064,0,Math.PI/2);
   cyl(.137*k,.063,0,.049,.009,c,.049,0,Math.PI/2);
   ring(.082*k,.063,0,.044,.013,0x16191b,0,Math.PI/2)
 }
 pipe([[-.144,.065,0],[-.123,.053,.146],[-.032,.056,.149]],.005,silver,true);
 ball(-.03,.056,.149,.024,.012,.012,iron);
 pipe([[.129,.014,0],[.17,.004,.074],[.199,.004,.022],[.152,.005,-.191],[.273,.005,-.204]],.003,iron,true)
});
add('Industrial','reel','Extension cable drum',({cyl,pipe,ring,box,group},v)=>{
 const c=[0xcc5b22,0xc78e30,0x4a8175][v%3];
 for(let k of [-1,1]){
   pipe([[.226*k,.019,.129],[.217*k,.019,-.166],[.131*k,.481,-.111],[.068*k,.531,-.072]],.016,iron);
   cyl(0,.259,.099*k,.217,.026,iron,.217,Math.PI/2,0,'wear',28)
 }
 pipe([[-.081,.531,-.072],[.081,.531,-.072]],.026,c);
 for(let j=0;j<8;j++)ring(0,.259,-.079+j*.022,.181,.012,c);
 cyl(0,.259,.12,.159,.021,c,.159,Math.PI/2,0,'wear',24);
 for(let i of [-1,1])for(let k of [-1,1]){
   cyl(.064*i,.259+k*.062,.141,.046,.023,iron,.046,Math.PI/2);
   for(let j of [-1,1])box(.064*i+.014*j,.261+k*.062,.155,.007,.021,.007,silver)
 }
 pipe([[.149,.17,0],[.214,.039,0],[.351,.014,.016],[.399,.014,.209],[.222,.014,.318]],.012,c,true);
 box(.21,.022,.32,.071,.039,.043,iron,'plain',.016,-.12)
});
})();
