(()=>{
 const {add}=Lab03,ret='Retail',steel=0xb4bbba,black=0x263238,red=0xc84831,cream=0xfee8bb;
 const labels=[['RICE',0xd48231],['MILO BAY',0x377b7e],['TIDEWAY',0x35557c],['CITRUS',0xcb4d26],['OATS',0x943832],['BASIL',0x567147]];
 function packageArt(a,i,x,y,z,w,h){
   const [name,c]=labels[i%6];
   a.art(x,y,z,w,h,'food'+name,g=>{
     g.fillStyle='#'+c.toString(16);g.fillRect(0,0,256,256);
     g.fillStyle='#ffecb8';g.fillRect(0,28,256,70);g.fillRect(0,218,256,4);
     g.fillStyle='#47352a';g.font='900 54px Georgia';g.textAlign='center';g.fillText(name,128,82,224);
     g.fillStyle='#ffc64f';g.beginPath();g.arc(128,160,45,0,7);g.fill();
     g.fillStyle='#fff3ce';g.font='bold 30px Arial';g.fillText('★',128,169);g.font='bold 14px Arial';g.fillText('FARM SELECT   /   500 G',128,242);
   })
 }
 add(ret,'market','Grocery bay',(a,v)=>{
   const {box,cyl,sign,rnd}=a;
   box(0,1.112,-.241,1.462,2.203,.065,0x93a49b,'wear');
   for(let j of [-1,1]){
     box(j*.71,1.114,-.17,.043,2.214,.079,steel);
     for(let i=0;i<21;i++)box(j*.71,.1+.097*i,-.129,.021,.049,.006,black);
   }
   box(0,.083,0,1.45,.166,.546,black);
   for(let j=0;j<5;j++){
     const y=.18+j*.368;
     box(0,y,0,1.46,.038,.54,steel,'wear');
     box(0,y,.271,1.465,.067,.019,0x2c514e);
     for(let x of [-.53,-.11,.34])sign(x,y,.282,.133,.051,j%2?'$ 2.49':'$ 1.99','#ffe79a','#352d27');
     for(let i=0;i<8;i++){
       const k=(j*2+(i>=4?1:0)+v)%6,c=labels[k][1],x=-.613+.175*i;
       const gap=rnd()<.096;
       // Back stock is only detailed where it is exposed.
       if(!gap)box(x,y+.132,-.108,.153,.224,.141,c);
       for(let l=gap?1:0;l<(gap?2:1);l++){
         const z=.147-l*.21-rnd()*.039;
         if(j===1||j===3){
           cyl(x,y+.143,z,.072,.248,c,.072,0,0,'plain',10);
           cyl(x,y+.273,z,.073,.013,steel,.073,0,0,'plain',10);
           cyl(x,y+.031,z,.073,.013,steel,.073,0,0,'plain',10);
           packageArt(a,k,x,y+.15,z+.073,.096,.156)
         }else{
           let h=.275+(k%3)*.017;
           box(x,y+.019+h/2,z,.157,h,.156,c);
           packageArt(a,k,x,y+.019+h/2,z+.079,.155,h-.002);
         }
       }
     }
   }
   box(0,2.081,-.145,1.46,.255,.168,red);
   sign(0,2.081,-.058,1.422,.226,['P A N T R Y','G R O C E R Y','D R Y   G O O D S'][v%3],'#a43221');
 });
 add(ret,'till','Checkout terminal',({box,cyl,sign,pipe})=>{
   box(0,.068,0,.518,.136,.448,black,'wear',.013);
   box(0,.068,.228,.477,.101,.017,steel);
   cyl(0,.068,.245,.024,.028,black,.024,Math.PI/2);
   box(0,.195,-.069,.474,.129,.286,0xd0c8ae,'wear',.023);
   box(.165,.29,-.105,.138,.103,.178,black,'plain',.018);
   box(.165,.355,-.094,.091,.083,.006,cream,'plain',0,0,-.36);
   for(let i=0;i<7;i++)for(let j=0;j<5;j++)
     box(-.169+i*.039,.242-.011*j,-.016+.041*j,.033,.046,.036,j===4&&i>4?red:i<2?steel:black,'plain',0,0,.24);
   box(-.059,.178,.069,.36,.049,.247,0xd0c8ae,'plain',.009,0,.24);
   cyl(-.081,.368,-.14,.024,.23,black);
   box(-.081,.481,-.14,.331,.142,.067,black,'plain',.018);
   sign(-.081,.481,-.105,.294,.099,'$ 16.40','#172e2b','#95fcbd',0,0,true)
 });
 add(ret,'counter','Checkout island',({box,use,sign})=>{
   box(0,.435,0,1.69,.868,.717,0x28665d,'wear',.029);
   box(0,.106,0,1.705,.21,.737,black);
   box(0,.897,0,1.813,.102,.839,cream,'stone',.021);
   for(let j=-8;j<=8;j++)box(.093*j,.529,.36,.026,.624,.019,0x488170);
   sign(0,.532,.374,.86,.324,'SUN MART','#a93221');
   box(-.309,.949,0,.968,.011,.628,black);
   use('till',.484,.948,0,-.09)
 });
 add(ret,'cart','Wire shopping cart',({box,cyl,pipe,ring})=>{
   for(let k of [-1,1]){
     const x=k*.264;
     for(let z of [-.372,.372]){
       cyl(x,.073,z,.069,.042,black,.069,0,Math.PI/2);
       cyl(x,.073,z,.033,.051,steel,.033,0,Math.PI/2);
       box(x,.158,z,.026,.106,.057,steel)
     }
     pipe([[x,.178,.404],[x,.178,-.396],[x,.882,-.423],[x,1.038,-.583]],.021,steel);
     pipe([[x,.398,-.406],[x,.414,.427],[x,.815,.427],[x,.876,-.408],[x,.398,-.406]],.014,steel);
     for(let i=0;i<16;i++)pipe([[x,.405,-.394+i*.053],[x,.879-i*.004,-.394+i*.053]],.005,steel);
   }
   pipe([[-.264,.875,-.406],[.264,.875,-.406]],.012,steel);
   for(let z of [-.406,.427])for(let i=-5;i<=5;i++)pipe([[i*.047,.411,z],[i*.047,z<0?.875:.815,z]],.005,steel);
   for(let y of [.41,.567,.711,.815]){
     pipe([[-.266,y,-.406],[.266,y,-.406],[.266,y,.427],[-.266,y,.427],[-.266,y,-.406]],.008,steel)
   }
   for(let i=0;i<12;i++)box(0,.409,-.38+i*.07,.52,.009,.009,steel);
   cyl(0,1.044,-.584,.025,.602,red,.025,0,Math.PI/2);
   box(0,.669,-.301,.48,.023,.21,red)
 });
 add(ret,'crate','Orchard crate',({box,ball,cyl,rnd,pick},v)=>{
   for(let k of [-1,1])for(let j of [-1,1])box(.339*k,.135,.224*j,.054,.27,.054,0x8e552c);
   box(0,.039,0,.73,.065,.48,0x8c572c,'wood');
   for(let j=0;j<3;j++)for(let k of [-1,1]){
     box(0,.059+j*.084,k*.253,.742,.069,.024,0xbd8649,'wood');
     box(.374*k,.059+j*.084,0,.022,.069,.519,0x9c6c39,'wood')
   }
   if(v<0)return; // empty stack below a full top crate
   for(let j=0;j<4;j++)for(let i=0;i<6;i++){
     let x=-.273+i*.109+rnd()*.019,z=-.156+j*.103,y=.223+rnd()*.064;
     ball(x,y,z,.062,.059,.062,pick([[0xcc3825,0xfb5734],[0xf29c1f,0xe37420],[0x93ac41,0xc4bf55]][v%3]));
     cyl(x,y+.059,z,.005,.026,0x674127,.005,0,rnd()-.5)
   }
 });
 add(ret,'chiller','Bottled drinks chiller',({box,cyl,sign,pipe},v)=>{
   const paint=[0xae3926,0x2c686b,0x385477][v%3];
   box(0,1.111,0,1.393,2.219,.651,paint,'wear',.044);
   box(0,1.097,.328,1.28,1.668,.019,0x1c3138);
   box(0,.129,.326,1.201,.154,.016,black);
   for(let i=0;i<5;i++)box(0,.076+i*.027,.337,1.15,.01,.013,steel);
   sign(0,2.046,.327,1.253,.215,'C O L D    D R I N K S','#ffe8b5','#9c3327',0,0,true);
   for(let j=0;j<4;j++){
     let y=.32+j*.391;box(0,y,.446,1.264,.037,.243,steel);
     for(let i=0;i<8;i++){
       if((i+5*j+v)%13===0)continue;
       const x=-.533+i*.151,c=[0xa95723,0x28705a,0x4a251a,0xc7912e][(j+(i>3?1:0)+v)%4];
       cyl(x,y+.133,.434,.059,.219,c,.059,0,0,'plain',10);
       cyl(x,y+.261,.434,.059,.04,c,.029,0,0,'plain',10);
       cyl(x,y+.307,.434,.029,.059,c,.029,0,0,'plain',10);
       cyl(x,y+.342,.434,.031,.021,red,.031,0,0,'plain',10);
       cyl(x,y+.128,.434,.061,.125,cream,.061,0,0,'plain',10);
       sign(x,y+.129,.496,.081,.092,j%2?'FIZZ':'POP','#bd3d24')
     }
   }
   for(let s of [-1,1]){
     box(s*.656,1.096,.445,.062,1.698,.268,paint);
     box(s*.593,1.124,.562,.021,1.586,.022,0xbfffff,'plain',0,0,0,0,true)
   }
   for(let x of [0,-.65,.65])box(x,1.109,.58,.052,1.694,.051,black);
   for(let y of [.28,1.929])box(0,y,.58,1.32,.061,.052,black);
   pipe([[.022,.861,.602],[.022,.861,.668],[.022,1.349,.668],[.022,1.349,.602]],.022,steel)
 });
 add(ret,'sack','Paper shopping bag',({box,cyl,pipe,group})=>{
   for(let i of [-1,1]){
     box(0,.19,i*.1,.346,.38,.006,0xc59356,'wear');
     box(i*.172,.19,0,.006,.38,.2,0x9a6934,'oak');
     pipe([[-.078,.339,i*.103],[-.066,.457,i*.103],[.066,.457,i*.103],[.078,.339,i*.103]],.007,0x8a4a28,true)
   }
   box(0,.043,0,.338,.08,.197,0x54351e);
   group(.093,.335,0,0,()=>{
     cyl(0,0,0,.061,.32,0x35553b,.061);cyl(0,.19,0,.06,.061,0x35553b,.026);
     cyl(0,.25,0,.025,.094,0x35553b);cyl(0,.301,0,.028,.024,red)
   },0,-.233);
   box(-.073,.281,0,.157,.31,.146,cream,'wear')
 });
})();
