(()=>{
const {add}=Lab03,field='Field gear',iron=0x2f3539,steel=0x677274,wood=0x895031,ochre=0xe3ad5d,ivory=0xe9dbc0;
add(field,'stove','Cast iron stove',({box,cyl,pipe,ring,ball,sign,art})=>{
 for(let k of [-1,1])for(let j of [-1,1])cyl(k*.332,.097,.22*j,.052,.19,iron,.036);
 box(0,.525,0,.855,.747,.581,iron,'wear',.047);
 box(0,.916,0,.932,.057,.672,0x40474b,'wear',.021);
 box(0,.182,0,.925,.067,.668,0x41484c,'wear',.021);
 box(0,.571,.304,.722,.504,.079,0x11181c,'plain',.033);
 box(0,.571,.35,.659,.428,.045,steel,'wear',.022);
 art(0,.583,.374,.578,.348,'embers',(g,r)=>{
   let glow=g.createRadialGradient(134,213,12,134,216,232);
   glow.addColorStop(0,'#ffdd75');glow.addColorStop(.45,'#d1461b');glow.addColorStop(1,'#190d13');
   g.fillStyle=glow;g.fillRect(0,0,256,256);
   for(let i=0;i<29;i++){
     const x=r()*256,y=59+r()*127;
     g.fillStyle=i%2?'#ffda63':'#ff8b27';g.beginPath();g.moveTo(x-15,218);
     g.quadraticCurveTo(x-28,y+61,x+14,y);g.quadraticCurveTo(x,y+74,x+15,218);g.fill()
   }
   for(let i=0;i<200;i++){
     g.fillStyle=i%3?'#58211b':'#ffa333';g.fillRect(r()*256,197+r()*59,r()*28,r()*14)
   }
 },0,0,true);
 for(let j=-2;j<3;j++)box(j*.097,.58,.38,.017,.387,.019,iron);
 for(let j=-3;j<=3;j++)box(j*.051,.278,.304,.029,.074,.039,0x151a1b);
 pipe([[.341,.564,.335],[.44,.564,.394],[.44,.431,.394]],.019,ochre);
 for(let y of [.407,.74])cyl(-.36,y,.338,.024,.093,steel);
 cyl(0,1.931,-.149,.122,1.991,iron,.122,0,0,'wear',24);
 for(let y of [.986,1.862,2.873])cyl(0,y,-.149,.14,.08,0x4d5457);
});
add(field,'logs','Split log cradle',({box,cyl,pipe,rnd,ring})=>{
 for(let z of [-.172,.172])pipe([[-.514,.568,z],[-.464,.053,z],[.464,.053,z],[.514,.568,z]],.024,iron);
 for(let row=0;row<4;row++)for(let i=0;i<5-row;i++){
   const x=(i-2+row*.5)*.181,y=.149+row*.157,z=rnd()*.066-.028,r=.081+rnd()*.013;
   cyl(x,y,z,r,.457,wood,r,Math.PI/2,0,'oak',9);
   for(let k of [-1,1])cyl(x,y,z+k*.23,r*.895,.005,ochre,r*.895,Math.PI/2,0,'wood',9);
   ring(x,y,z+.234,r*.495,.003,0xaf743f);
 }
});
add(field,'cot','Camp cot & quilt',({box,pipe,cyl,group,ring},v)=>{
 const c=[0xb74429,0x21544d,0x366189][v%3];
 for(let j of [-1,1]){
   const x=j*1.022;
   for(let k of [-1,1]){
     cyl(x,.36,k*.443,.027,.72,steel);
     cyl(x,.717,k*.443,.033,.026,ochre);
     pipe([[x,.704,k*.443],[x,.81,k*.355],[x,.81,0]],.026,steel);
     box(0,.305,k*.441,2.064,.08,.045,iron,'wear');
   }
   for(let i=-2;i<3;i++)cyl(x,.571,i*.141,.012,.459,steel);
 }
 box(0,.406,0,2.01,.194,.879,ivory,'cloth',.068);
 box(-.243,.513,.014,1.512,.105,.933,c,'check',.044);
 box(-.243,.42,.466,1.513,.202,.048,c,'check',.021);
 for(let x of [.331,.392,-.83,-.891]){
   box(x,.568,0,.026,.008,.901,ivory);
   box(x,.42,.492,.026,.198,.008,ivory)
 }
 box(.512,.549,.006,.166,.123,.919,c,'check',.051);
 box(.778,.573,0,.409,.166,.688,ivory,'cloth',.081,.099);
});
add(field,'boots','Laced trail boots',({box,cyl,ring,group,pipe,ball},v)=>{
 for(let k of [-1,1])group(k*.105,0,k*.047,k*.177,()=>{
   box(0,.031,0,.155,.057,.32,iron,'wear',.024);
   box(0,.089,0,.151,.083,.305,wood,'wear',.04);
   box(0,.171,-.057,.148,.24,.171,wood,'wear',.053);
   ball(0,.121,.038,.071,.072,.076,wood);
   cyl(0,.292,-.057,.072,.041,0xb47740);cyl(0,.313,-.057,.058,.002,iron);
   for(let i=0;i<5;i++){
     for(let j of [-1,1])pipe([[j*.044,.124+i*.03,.104-i*.019],[-j*.044,.15+i*.03,.09-i*.019]],.004,ochre);
     box(0,.008,.123-i*.06,.146,.014,.025,iron)
   }
 })
});
add(field,'lantern','Storm lantern',({cyl,pipe,ring,ball},v)=>{
 const c=[0xb63927,0x537961,0xba8734][v%3];
 cyl(0,.051,0,.125,.102,c,.091);cyl(0,.113,0,.098,.018,iron);
 cyl(0,.219,0,.092,.198,0xffd47a,.073,0,0,'plain',16,true);
 cyl(0,.343,0,.126,.059,c,.071);cyl(0,.39,0,.058,.051,iron);
 cyl(0,.421,0,.086,.029,c,.043);
 for(let k of [-1,1]){
   pipe([[k*.078,.03,0],[k*.134,.161,0],[k*.127,.305,0],[k*.034,.38,0]],.012,c,true);
   pipe([[k*.074,.122,.028],[-k*.092,.315,.039]],.004,iron);
 }
 pipe([[-.128,.246,0],[-.143,.461,0],[0,.549,0],[.143,.461,0],[.128,.246,0]],.005,iron,true)
});
add(field,'thermos','Insulated flask',({cyl,pipe},v)=>{
 let c=[0x537265,0x99513b,0xa98636][v%3];
 cyl(0,.159,0,.076,.318,c,.076,0,0,'wear');cyl(0,.319,0,.076,.047,c,.057);
 for(let y of [.027,.299])cyl(0,y,0,.077,.026,steel);
 cyl(0,.374,0,.063,.085,0xc0c3bc);
 pipe([[.064,.116,0],[.114,.117,0],[.114,.268,0],[.064,.268,0]],.012,iron)
});
add(field,'snowshoes','Ash snowshoes',({group,pipe,box,ring})=>{
 for(let j of [-1,1])group(j*.217,.611,0,0,()=>{
   const path=[];
   for(let i=0;i<=28;i++){
     let a=i/28*Math.PI*2;
     path.push([.163*Math.sin(a)*(.87+.3*Math.cos(a)),.49*Math.cos(a)+.054,0])
   }
   pipe(path,.019,0xc78648);pipe([[0,-.415,0],[0,-.59,0]],.022,wood);
   for(let i=-6;i<=6;i++){
     let y=i*.066,r=.163*Math.sqrt(1-(y/.49)**2)*(.87+.3*y/.49);
     pipe([[-r,y+.054,0],[r,y+.054,0]],.005,ivory)
   }
   for(let i=-3;i<=3;i++)pipe([[i*.024,-.307,0],[i*.037,.399,0]],.005,ivory);
   for(let y of [.156,-.087])box(0,y,.015,.241,.042,.024,wood);
   pipe([[-.065,.157,0],[-.074,0,.072],[0,-.066,.094],[.074,0,.072],[.065,.157,0]],.019,wood,true);
 },-.08,-j*.104)
});
})();
