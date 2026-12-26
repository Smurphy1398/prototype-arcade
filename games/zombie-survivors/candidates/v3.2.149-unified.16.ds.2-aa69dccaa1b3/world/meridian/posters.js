const ivory='#fae6c0',navy='#132f36',gold='#e5a958',rust='#b3482b',moss='#29534b',plum='#461e2a'
export function plates({banner,rect,txt,path,oval,logo}){
 const items=[
  ['public','01','CENTER COURT','PALM COURT    /    EAST FOOD COURT'],
  ['south','S','SOUTH ENTRANCE','MERIDIAN GALLERIA   •   MAIN CONCOURSE'],
  ['east','E','EAST ENTRANCE','EAST GALLERY    /    CENTRAL PARK'],
  ['west','W','WEST ENTRANCE','WEST GALLERY    /    CENTRAL PARK'],
  ['north','N','NORTH ENTRANCE','NORTH FORK    /    SUMMIT & FAIRWAY'],
  ['upper','02','UPPER GALLERY','FIELD & TRACK    /    SIDE B    /    HOMESTEAD'],
  ['westgal','W','WEST GALLERY','JUNIPER    /    FACET    /    GUN & FIELD'],
  ['eastgal','E','EAST GALLERY','COURT LINE    /    BLACK LABEL    /    AMP & SCREEN'],
  ['garden','S','GARDEN PLAZA','SOUTH COURT    /    OPEN AIR'],
  ['park','01','CENTRAL PARK','MERIDIAN GALLERIA    /    EST. 1986'],
  ['wings','W','PALM COURT','PIXEL PALACE    /    PALM ROOM    /    HOUSE WORKS'],
  ['hallway','N','NORTH PASSAGE','GALLERIES    /    CINEMA    /    CENTRAL PARK'],
  ['rest','01','COURT REST','PUBLIC RESTROOMS'],
  ['food','01','THE FOOD HALL','EAST FOOD COURT'],
  ['cin','01','BOX OFFICE','TICKETS   •   TODAY ONLY'],
  ['feature','01','SCREEN ONE','THE VANISHING HOUR   •   7.45 PM'],
  ['snack','M','CONCESSIONS','POPCORN    /    FOUNTAIN DRINKS'],
  ['checkout','L','CIRCULATION','LOANS   •   HOLDS   •   RETURNS'],
  ['lift','P','ELEVATORS','B1    /    MALL LEVELS 1 & 2'],
  ['garage','B1','PARKING','MERIDIAN GALLERIA    /    LOWER LEVEL'],
  ['parkway','P','WEST PARKING','VEHICLE ACCESS'],
  ['receive','04','RECEIVING','FREIGHT   /   CHECK IN AT DISPATCH'],
  ['back','02','BACK HALL','EMPLOYEES ONLY    /    DELIVERY ROUTE'],
  ['storage','03','STOCKROOM','AUTHORIZED STAFF ONLY'],
  ['maint','B1','MAINTENANCE','ELECTRICAL   /   PLANT ROOM'],
  ['security','R','SECURITY','OPERATIONS   /   AUTHORIZED STAFF'],
  ['roof','R','ROOF ACCESS','FACILITIES DEPARTMENT'],
  ['dock','05','LOADING COURT','KEEP APRON CLEAR'],
  ['crew','01','STAFF HOLD','WEST SERVICE    /    CLOCK IN'],
  ['desk','02','STAFF CAFÉ','BREAK ROOM'],
  ['pass','01','SERVICE CORRIDOR','RECEIVING   /   KEEP CLEAR'],
  ['spine','02','UPPER WALK','EAST WING    /    ELEVATORS'],
  ['northcourt','N','NORTH FOYER','NORTH FORK    /    ATHLETIC CLUB    /    SUMMIT & FAIRWAY']
 ]
 items.forEach(([key,num,title,sub],i)=>{
   const service=i>=21&&i<=30,cine=i>=14&&i<=16
   const bg=service?'#293339':cine?plum:navy,fc=service?'#e5e5d5':ivory,trim=service?'#efa342':cine?'#ffbb5e':gold
   banner(key,bg,()=>{
     rect(7,6,87,84,trim);txt(num,51,52,'900 45px Arial',bg,77)
     txt(title,113,36,'bold 36px '+(service?'Arial':'Georgia'),fc,466,'left',1.5)
     txt(sub,115,72,'bold 13px Arial',trim,462,'left',2)
     if(service)for(let j=0;j<4;j++)path('M'+(565+j*23)+' 78l23 -58h10l-23 58Z',trim)
     else logo(cine?'cine':'arch',629,51,.84,trim,bg,fc)
   })
 })
}
export function posters({g,poster,rect,txt,path,oval,logo,rand}){
 function label(s,y,size=20,c=ivory,x=128,align='center',f='Arial',w=218){
  txt(s,x,y,'bold '+size+'px '+f,c,w,align,1)
 }
 function directory(k,upper){
  poster(k,navy,()=>{
    logo('arch',33,30,.48,gold,navy,ivory);label('MERIDIAN',26,19,ivory,60,'left','Georgia')
    label('G A L L E R I A',45,8,gold,61,'left')
    rect(16,60,224,1,gold);label(upper?'Upper level':'Directory',83,27,ivory,16,'left','Georgia',175)
    label(upper?'02':'01',82,24,gold,218)
    const cyan='#6faca8',a=upper?gold:cyan,b=upper?cyan:gold
    rect(17,107,222,104,'#f0dbb2')
    rect(24,131,92,23,rust);rect(126,131,70,23,moss);rect(116,147,11,42,navy)
    rect(24,163,72,40,navy);rect(101,163,16,40,a);rect(126,163,42,40,b);rect(175,163,21,40,plum)
    rect(201,131,29,72,navy)
    for(let [x,y,t] of [[65,143,'WEST'],[157,143,'EAST'],[61,184,'COURT'],[149,184,'PARK'],[216,167,'N']])label(t,y,10,ivory,x)
    for(let i=0;i<4;i++){rect(24+i*52,114,44,10,[rust,moss,navy,gold][i])}
    const rows=upper?['READING ROOM','FIELD & TRACK   /   SIDE B','FOREVER 21','NORTH FORK   /   DINING','TIDEWELL   /   LARK & CO']:['FIRST AID   /   DAILY MART','MARQUEE CINEMA','JUNIPER   /   FACET','MERIDIAN ATHLETIC CLUB','AMP & SCREEN']
    rows.forEach((t,i)=>{label(['S','W','W','N','E'][i],229+i*21,11,gold,23);label(t,229+i*21,12,ivory,42,'left','Arial',195)})
    rect(17,326,220,1,gold)
  })
 }
 directory('dir',false);directory('dir2',true)
 function border(c){g.strokeStyle=c;g.lineWidth=1.5;g.strokeRect(10,10,236,320)}
 function mountain(){
    oval(166,112,64,64,'#ffc267')
    for(let k=0;k<5;k++)rect(83,127+k*10,150,k+1,'#a64a2f')
    path('M0 235L0 170L68 84L152 191L215 132L256 178V280H0Z','#963622')
    path('M30 151L68 84L106 133L76 120L62 129L68 106Z',ivory)
    path('M0 149L114 217L256 171V340H0Z',navy)
    for(let j=0;j<18;j++){
      let x=rand()*256,y=191+rand()*55
      for(let k=0;k<3;k++)path('M'+x+' '+(y-k*10)+'l-12 24h24Z',j%3?navy:moss)
    }
 }
 poster('ridge','#d15933',()=>{mountain();label('THE RIDGE',30,28);label('A HIGHER TRAIL',269,20);label('SUMMIT & FAIRWAY',301,15,gold);border(ivory)})
 poster('trailprint','#d99650',()=>{mountain();label('NORTH COUNTRY',34,24,navy);label('FIELD NOTES',271,23);label('GUN & FIELD',303,15,gold);border(ivory)})
 poster('flight','#eedaad',()=>{
   oval(146,117,84,84,rust)
   for(let j=0;j<6;j++)path('M0 '+(98+j*12)+'L250 '+(222+j*7),j%2?ivory:navy,4)
   path('M30 164Q70 93 86 95L130 120L180 91L215 99Q239 113 233 136L223 152L161 167L82 153Z',navy)
   path('M86 94L40 156H16L74 90ZM11 168L231 142Q214 168 132 176L20 187Z',ivory)
   label('AFTER HOURS',239,25,navy);label('ROAD RACE',266,31,navy);label('FIELD & TRACK    •    10 KM',302,12,rust);border(navy)
 })
 poster('reel',plum,()=>{
   oval(128,131,97,97,'#cd492a');oval(129,131,72,72,'#fca851');oval(129,131,41,41,ivory)
   for(let j=0;j<20;j++)rect(j*13,205-rand()*45,14,81,navy)
   path('M126 155L117 162L115 176L110 209H145L139 168Z',plum);oval(128,145,9,14,plum)
   rect(0,225,256,115,navy);label('THE VANISHING',250,24);label('H O U R',280,28);label('A MERIDIAN MIDNIGHT FEATURE',310,10,gold);border(gold)
 })
 poster('film','#14394a',()=>{
   for(let j=0;j<24;j++){g.save();g.translate(126,135);g.rotate(j*Math.PI/12);rect(0,0,5,195,'#3a6770');g.restore()}
   oval(126,133,77,77,ivory);path('M38 128L207 83L164 158L70 182Z',rust)
   path('M20 166L150 97L207 98L185 127L246 150L189 138L80 180Z',navy)
   label('LAST TRAIN',246,30);label('TO THE COAST',277,21,gold)
   label('35 MM   •   ONE NIGHT ONLY',314,11);border(ivory)
 })
 poster('espresso',moss,()=>{
   oval(128,127,87,87,'#c16b42')
   path('M143 122Q236 103 183 159L166 160',ivory,11);path('M68 112H182Q178 183 127 182Q74 179 68 112',ivory);oval(125,113,54,9,'#552619')
   oval(125,186,79,6,ivory)
   for(let j=0;j<3;j++)path('M'+(105+20*j)+' 101q-14 -14 0 -28q8 -8 0 -24',ivory,3)
   label('Juniper',242,39,ivory,128,'center','Georgia');label('MORNING BLEND',279,15,gold);label('ROASTED HERE   /   SINCE 1986',305,10);border(gold)
 })
 poster('jewel','#19273a',()=>{
   for(let j=0;j<40;j++)oval(rand()*256,rand()*212,1,1,ivory)
   for(let r of [89,81,72]){g.beginPath();g.arc(128,124,r,0,Math.PI*2);g.lineWidth=1;g.strokeStyle=gold;g.stroke()}
   logo('gem',128,131,1.7,ivory,navy,gold);label('F A C E T',247,29);label('WINTER COLLECTION',285,12,gold);border(gold)
 })
 poster('dress','#e3a990',()=>{
   oval(129,121,91,92,'#fce2b2');path('M111 46H143L149 70L172 74L151 123L192 221H66L106 123L83 74L106 70Z',plum)
   path('M112 49Q119 102 145 49M106 119H151M107 124H150M86 207L117 141M163 207L140 141',gold,2)
   label('Autumn',256,41,plum,128,'center','Georgia');label('THE NEW COLLECTION',299,13,plum);border(plum)
 })
 poster('music','#1b1823',()=>{
   for(let j=0;j<14;j++){g.beginPath();g.arc(127,138,107-j*5,0,Math.PI*2);g.strokeStyle=j%3?rust:gold;g.lineWidth=3;g.stroke()}
   oval(128,138,37,37,ivory);oval(128,138,5,5,plum)
   rect(23,70,203,26,plum);label('STATIC COAST',83,22)
   label('LIVE AT NINE',267,24,gold);label('IN STORE    /    FRI 12',302,13);border(rust)
 })
 poster('echo','#14313d',()=>{
   for(let j=0;j<38;j++){let h=8+rand()*78;rect(14+6*j,131-h,4,2*h,j%4?'#5eafad':ivory)}
   label('STEREO',49,34);label('DEMONSTRATION',254,18,gold);label('LISTENING ROOM',286,13);border(gold)
 })
 poster('market','#ffe7b2',()=>{
   for(let j=0;j<3;j++)for(let i=0;i<3;i++)logo('pear',64+i*64,63+62*j,.9,i===j?moss:rust,ivory,moss)
   label('FRESH',249,36,moss);label('LOCAL HARVEST',288,16,rust);border(moss)
 })
 poster('apron','#de8f35',()=>{
   logo('bolt',129,131,2.8,navy,ivory,rust);label('WORKSHOP',255,28,navy);label('SATURDAYS    /    9 AM',295,14,navy);border(navy)
 })
 poster('living','#e8d1a1',()=>{
   oval(126,122,92,92,'#be643b');logo('lamp',128,132,2.55,ivory,navy,gold);label('Soft Light',254,33,plum,128,'center','Georgia');label('THE HOME EDIT',292,13,plum);border(plum)
 })
 poster('arcade','#27163c',()=>{
   for(let i=0;i<13;i++)rect(14,39+i*16,228,3,'#683e94')
   logo('star',128,128,2.6,'#ffca44',plum,'#ed5782');label('FREE PLAY',250,35);label('TUESDAYS  /  6 – 8 PM',292,15,'#fa75b0');border('#ed5782')
 })
 poster('swim','#2c4942',()=>{
   oval(122,129,96,96,gold);logo('palm',124,125,2.2,navy,ivory,moss)
   for(let i=0;i<4;i++)rect(14,181+i*10,228,2,ivory)
   label('Palm Room',255,31,ivory,128,'center','Georgia');label('SUPPER   /   LIVE JAZZ',296,14,gold);border(gold)
 })
 poster('booksale','#672e26',()=>{
   for(let i=0;i<5;i++){rect(36+i%3*8,50+i*32,160,30,[navy,ivory,moss,gold,plum][i]);rect(51+i%3*8,50+i*32,3,30,rust)}
   label('BOOK FAIR',249,29);label('FRI – SUN   /   LEVEL 2',290,13,gold);border(ivory)
 })
 poster('closed','#e4d1aa',()=>{
   rect(17,19,222,55,rust);label('NOTICE',48,27);label('TEMPORARY',101,20,navy);label('CLOSURE',129,27,navy)
   label('UNTIL FURTHER NOTICE',161,11,rust)
   for(let i=0;i<7;i++)rect(27,190+i*10,142+rand()*56,2,'#776959')
   label('MERIDIAN MANAGEMENT',294,10,navy);border(navy)
 })
 poster('evac','#f0e4cc',()=>{
   label('FLOOR PLAN',31,19,navy);rect(22,55,210,157,navy)
   rect(28,61,198,145,'#cbc8a9')
   for(let j=0;j<3;j++)for(let i=0;i<4;i++)rect(34+i*49,70+j*46,39,32,j===1&&i===2?rust:moss)
   label('SERVICE ROUTES',243,17,navy)
   for(let j=0;j<3;j++)rect(29,267+j*11,195-j*30,3,'#755846')
   label('MERIDIAN   /   OPERATIONS',315,11,navy);border(navy)
 })
 poster('menu','#213b38',()=>{
   label('COUNTER',41,26);label('DAILY SPECIALS',69,12,gold)
   for(let [i,t] of ['HOUSE PLATE','LUNCH COMBO','GARDEN SALAD','FRESH JUICE','FOUNTAIN','COFFEE'].entries()){
    label(t,113+i*28,12,ivory,23,'left');label(['6.95','5.50','3.95','2.50','1.95','1.50'][i],113+i*28,13,gold,203)
    rect(22,127+i*28,212,1,'#b3ad8366')
   }
   label('PLEASE RETURN TRAYS',302,11);border(gold)
 })
 poster('med','#eee9d4',()=>{
   logo('cross',129,95,1.7,moss,ivory,rust);label('FIRST AID',188,27,moss);label('PHARMACY',218,18,moss)
   rect(22,247,212,1,moss);label('PRESCRIPTION PICKUP',270,12,navy);label('MON – FRI     /     9 – 6',297,12,navy);border(moss)
 })
 poster('move','#182737',()=>{
   for(let i=0;i<4;i++){g.save();g.translate(35+i*58,170);g.rotate(-.44);rect(0,-200,20,400,i%2?'#395165':'#26384b');g.restore()}
   logo('run',128,108,2.1,'#c2d868',navy,ivory);label('GO FURTHER',212,25);label('ATHLETIC CLUB',259,17,'#c2d868');label('OPEN HOUSE   /   ALL LEVELS',296,11);border('#cfdb6e')
 })
 poster('1986',navy,()=>{
   logo('arch',128,104,2.03,gold,navy,ivory)
   label('MERIDIAN',189,27,ivory,128,'center','Georgia');label('G A L L E R I A',217,14,gold)
   label('1986',266,38,ivory,128,'center','Georgia')
   label('GRAND OPENING   /   JUNE 14',307,10,gold);border(gold)
 })
}

