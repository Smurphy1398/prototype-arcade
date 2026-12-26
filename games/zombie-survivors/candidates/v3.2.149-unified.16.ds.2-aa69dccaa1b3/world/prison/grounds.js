import {PI,E,W,N,S,seeded} from './kit.js'
import {strip} from './rooms.js'
const yellow=0xd4a34c,paint=0xd1caa7,metal=0x64716d,dark=0x394647,red=0xb34832

function recreation(k){
 const {box,cyl,face,lay,area,ring,oval,arc}=k
 area('recreation',64)
 // Existing blacktop, uprights, two backboards and midline remain the host's.
 for(const s of [-1,1]){
   const x=40.5,z=26-s*13
   box(x,3.146,z+.061*s,1.55,.874,.018,0xcdc5ad)
   for(const a of [-1,1]){
    box(x+.409*a,3.19,z+.079*s,.044,.532,.013,red)
    box(x,3.19+.241*a,z+.079*s,.856,.04,.014,red)
    box(x,3.146+.39*a,z+.081*s,1.485,.038,.013,dark)
    box(x+.723*a,3.146,z+.081*s,.041,.799,.014,dark)
   }
   box(x,2.93,z+.148*s,.158,.099,.161,metal)
   ring(x,2.964,z+.433*s,.267,0xc75f33,E)
   // Slack net, dropped strands on the rear basket.
   const n=s>0?10:7
   for(let i=0;i<n;i++){
     const a=i*PI/5
     box(x+.19*Math.sin(a),2.816,z+.433*s+.19*Math.cos(a),.011,.296,.01,0xcac1a4,a,.26)
   }
   if(s>0)ring(x,2.673,z+.433*s,.155,0xcac1a4,E)
   box(x,.342,z,.176,.606,.174,dark)
   for(const dx of [-3.55,3.55])box(x+dx,.049,z+.986*s,.064,.006,7.963,paint)
   box(x,.05,z+5*s,7.14,.006,.066,paint)
   arc(x,.052,z+5*s,2.37,.057,s<0?0:PI,PI,paint)
   arc(x,.051,z+1.44*s,8.664,.063,s<0?0:PI,PI,paint)
   for(const dx of [-3.682,3.682])for(let i=0;i<4;i++){
     box(x+dx,.051,z+s*(.175+i*1.185),.213,.006,.065,paint)
   }
   // Contact and mounting plates seat onto the existing pole.
   box(x,.064,z,.377,.03,.349,metal)
   for(const dx of [-.14,.14])for(const dz of [-.118,.118])cyl(x+dx,.086,z+dz,.022,.024,0x937559)
 }
 arc(40.5,.049,26,2.817,.055,0,2*PI,paint)
 lay('seal',40.5,.067,26,1.925,1.925,PI,0x95988b,.21)
 // Existing benches gain slats and end caps within the original seat plan.
 for(const [x,z] of [[-43,10],[-43,39],[24,13],[24,39],[57,13],[15,49]]){
   for(let j=-1;j<=1;j++)box(x,.534,z+j*.157,1.983,.02,.149,j===0?0x957253:0x84684d)
   for(const s of [-1,1]){
    box(x+s*.959,.478,z,.068,.113,.487,metal)
    for(let j=-1;j<=1;j++)cyl(x+s*.755,.547,z+j*.157,.017,.008,0x544c3c)
   }
 }
 lay('letter',24.176,.548,13.01,.189,.233,.168)
 lay('card3',23.973,.548,13.091,.137,.119,.315)
}
function grass(k){
 const {area,face,lay}=k,r=seeded(16809)
 area('grounds and fence line',46)
 function tuft(x,y,z,scale=1){
   const h=(.124+r()*.224)*scale,w=h*(1.6+r()*.7),angle=r()*PI
   const tile='grass'+Math.floor(r()*4)
   for(const a of [angle,angle+E])face(tile,x,y+h*.46,z,w,h,a,.189,0,0xccceaf)
 }
 // Weather follows the base of the building. Keep grass off the service paving,
 // the regulated playing surface, gates and door swings.
 function fringe(x0,z0,x1,z1,amount,scale=1){
   for(let j=0;j<amount;j++){
     const u=(j+.8*r())/amount
     let x=x0+(x1-x0)*u,z=z0+(z1-z0)*u
     if(x0===x1)x+=r()*.48-.24
     if(z0===z1)z+=r()*.48-.24
     tuft(x,x>-42&&x< -6&&z>6&&z<44?.042:.001,z,scale)
   }
 }
 for(const [x,z,X,Z,n,s] of [
   [-65,17.45,-57.211,17.45,23,1.25],[-46.587,17.47,-44.68,17.47,9,1.08],
   [-65,42.538,-45.1,42.538,34,1.3],[-43.38,19.5,-43.38,37.8,31,1.18],
   [-65.48,4.568,-55.71,4.568,21,1.26],[-37.7,4.58,-22.5,4.58,22,1],
   [4.64,17.492,10.725,17.492,13,1.1],[15.4,17.476,25.4,17.476,20,1.28],
   [26.537,19.318,26.537,40.2,39,1],[60.53,19,60.53,28,15,.925],
   [-12.528,33.24,-12.528,41.2,13,1.37],[-6.811,42.513,6.8,42.513,23,1.22],
   [19.07,42.56,25.272,42.56,18,1.16],[-42.79,45.72,-29.1,45.72,27,1.421],
   [-18.76,45.71,-5.5,45.71,23,1.07],[18.9,45.65,32.04,45.65,27,1.329],
   [54.53,11.1,54.53,27.24,26,1.1],[46.77,63.53,53.38,63.53,16,1.15],
   [9.67,63.38,32.35,63.38,34,1.54],[-31.5,63.55,-19.8,63.55,29,1.2],
   [-95.574,-60,-95.574,-19.06,57,1.62],[-95.53,-8.432,-95.53,43.7,63,1.521],
   [95.57,-63.28,95.57,-10.26,56,1.422],[95.57,3.21,95.57,44.68,48,1.5],
   [-64.44,-64.633,-48.4,-64.633,23,1.38],[-44.44,-64.55,-26.8,-64.55,28,1.16],
   [28,-64.53,43,-64.53,28,1.34],[-54.21,-83.62,-7.89,-83.62,49,1.66]
 ])fringe(x,z,X,Z,n,s)
 // Leave the berm's shaped contours visible. Seed low clumps only at its foot.
 for(let i=0;i<84;i++){
  const a=r()*PI*2,u=1+r()*.057
  const x=-28+9.14*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.32*u
  const z=29+7.75*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.32*u
  if(Math.abs(x+28)>9.05||Math.abs(z-29)>7.56)tuft(x,.041,z,.821+r()*.32)
 }
 for(const [x,z,angle] of [[-64.32,17.819,N],[-58.081,17.819,N],[-44.73,17.819,N],[-58.25,4.167,S],[.946,17.818,N],[23.63,42.182,S],[7.081,42.178,S],[-31.48,-64.176,N]]){
   const h=1.728+r()*.762
   face('ivy',x,4.32-h/2,z,1.386,h,angle,.193)
 }
 for(let i=0;i<23;i++){
   const x=-54+r()*6,z=5.78+r()*10.5
   lay('leaf',x,.06,z,.52+r()*.51,.42+r()*.22,r()*6)
 }
}
function walks(k){
 const {box,area,lay,face,cyl,placard}=k
 area('road paint and grates',72)
 // Repair the intake route's abrupt end and grade changes with thin asphalt thresholds.
 for(const [x,z,w,d,y] of [[13,47.62,5.73,3.45,.062],[-9,44.08,3.65,4.14,.055],[13,13.52,4.09,8.64,.029],[40.02,73.041,11.818,1.93,.061]]){
   box(x,y-.012,z,w,.024,d,0x777c70)
 }
 for(const [x0,x1,z,span] of [[-67,56,48.54,3.93],[-68,47,-71.65,7.718]]){
   for(let x=x0;x<x1;x+=5.5)box(x,.069,z,2.611,.005,.098,0xb9a371)
   for(const s of [-1,1]){
    for(let x=x0;x<x1-4;x+=4.1){
     if(z>0&&(x<45&&x>30||x<17&&x>6||x< -8&&x> -22))continue
     box(x+2,.067,z+s*span/2,3.977,.006,.081,0xb7b39c)
    }
   }
 }
 for(const x of [35.03,44.97])for(let j=0;j<6;j++)box(x,.073,51.966+j*3.96,.116,.005,3.944,paint)
 for(const z of [52.8,60.34,67.7])box(40,.075,z,.147,.006,2.618,yellow)
 for(const x of [37.4,42.6])lay('arrow',x,.08,57.79,1.435,1.242,x<40?E:W,0xd6ca9f)
 for(const s of [-1,1]){
  for(let j=0;j<7;j++)box(40+s*(.568+j*.686),.073,62.217,.399,.008,1.46,paint)
  lay('hatch',40+5.239*s,.081,63.995,1.043,2.779,0,0xb9b4a6)
  face('hatch',40+6.25*s,1.402,64.165,.303,2.603,0,.204)
  face('hatch',40+6.25*s,1.402,63.831,.303,2.603,N,.204)
  box(40+6.25*s,3.356,64,.355,.344,.355,dark)
  box(40+6.25*s,3.564,64,.278,.097,.277,0xffba4a,0,0,0,.86)
 }
 placard('gate',40,4.66,63.839,5.472,.675,N,.458)
 for(const s of [-1,1]){
  box(40+s*1.502,4.918,64,.064,.402,.286,metal)
  box(40+s*1.562,4.933,64,.046,.28,.194,metal)
 }
 // Existing concrete approaches get drain covers, expansion cuts and kerb paint.
 for(const [x,z,y] of [[34.63,54,.063],[45.443,68,.063],[-54.45,13,.044],[-47.46,6,.044],[-70.73,-12,.063],[67.113,8,.063],[.012,-70.18,.051],[54.5,48,.063]]){
  box(x,y,z,.66,.01,.92,0x303b39)
  for(let i=0;i<9;i++)box(x,y+.011,z-.38+i*.095,.611,.013,.045,0x69706b)
 }
 // The old medical path ended on the door centre line. A narrow run of
 // alternating poured slabs bridges the last half of the exit to the paving.
 for(let i=0;i<3;i++){
   box(-55.904,.025,17.234-i*1.229,1.811,.036,1.217,i%2?0x757b72:0x828375)
   lay('grit',-56.444,.046,17.163-i*1.243,.824,1.111,i*PI,0x949896)
 }
 for(const z of [15.12,15.46])box(-55.154,.051,z,2.849,.01,.091,0xdec38d)
 for(const x of [-55.904,-54.376])lay('arrow',x,.058,16.467,.665,.761,W,0xc7bc9c)
 lay('tar',-9,.058,44.042,3.618,3.948,PI,0xc2c5b4)
 for(let j=0;j<5;j++)box(-9,.068,42.424+j*.118,1.942,.009,.052,0x393f3b)
 // Narrow reflective edge marks indicate the unimpeded west, east and secondary roads.
 for(const d of [-1,1]){
   for(let i=0;i<7;i++)box(-14+4.381*d,.067,52.88+i*3.222,.082,.008,3.109,0xc3bda2)
   for(const [x,z,l] of [[-98,-14,3.56],[96,-3,4.583]])for(let i=-2;i<=2;i++)
     box(x+i*3.2,.052,z+d*l,3.076,.008,.082,0xbab498)
   for(let i=0;i<4;i++)box(-14+d*(.522+.956*i),.069,62.717,.584,.005,1.121,0xc1bba3)
 }
 for(let i=0;i<5;i++)box(-14,.068,53.826+i*4.377,.122,.009,2.13,yellow)
 // Painted van spaces use the apron outside the fence. No parked prop can mask an exit.
 for(const s of [-1,1]){
   for(let i=0;i<4;i++)lay('tar',40+s*(7.625+3.25*i),.012,69.67,3.25,6.48,i%2?PI:0)
   for(let i=0;i<5;i++)box(40+s*(6.326+3.141*i),.022,69.566,.085,.013,5.38,0xb29f76)
   for(let i=0;i<4;i++)box(40+s*(7.891+3.141*i),.022,66.91,3.104,.013,.084,0xb29f76)
 }
}

function towers(k){
 const {area,face,placard,box,cyl,ring,lay}=k
 const sites=[[-90,-78,1],[90,-78,1],[-90,58,-1],[90,58,-1],[56,58,-1]]
 sites.forEach(([x,z,s],i)=>{
  area('observation posts',76)
  const id='T'+(i+1),heading=s>0?S:N
  // Number panels on the shaft sides between the two existing concrete courses.
  for(const dx of [-1,1]){
    const X=x+dx*1.751,yaw=dx*E
    box(X,3.73,z,.025,2.669,3.471,0x3b5b60)
    placard(id,x+dx*1.769,3.73,z,1.841,1.842,yaw)
    box(X,4.951,z,.035,.097,3.498,yellow)
    box(X,2.463,z,.035,.092,3.498,yellow)
    box(x+dx*2.525,8.902,z,.047,.177,5.061,0x434d4d)
    box(x+dx*1.512,9.33,z,.026,.114,2.846,0x823d30)
    for(const dz of [-1,1])box(x+dx*1.448,10.19,z+dz*1.454,.159,2.329,.171,dark)
  }
  box(x,3.722,z-s*1.751,3.484,2.693,.024,0x38575d)
  placard(id,x,3.73,z-s*1.769,1.831,1.831,s<0?0:N)
  box(x,9.183,z-s*1.511,2.912,.248,.027,0x773e2a)
  // Rear ledge, logbook, pencil, enamel cup. Door and landing are on the other side.
  // One continuous painted grip over each stepped side guard. The two
  // flights and switchback are the stock collidable stair.
  for(const [X,Y,Z] of [[x-1.05,0,15.8],[x+.45,4.5,9]]){
   for(const side of [-1,1]){
     const a=Math.atan2(4.25,5.1)
     box(X+side*.68,Y+3.526,z+s*(Z-2.55),.084,.091,6.924,0xd6a748,0,s*a)
   }
   for(let j=0;j<18;j+=3){
     box(X,Y+.254+j*.25,z+s*(Z-.3*j+.117),1.194,.007,.052,0xcaa157)
   }
  }
  area('watch ledges',26)
  const Z=z-s*1.224
  box(x,9.773,Z,2.606,.074,.343,0x775b3e)
  box(x,9.751,Z+s*.161,2.607,.053,.027,0x374746)
  for(const d of [-1,1]){
   box(x+d*.909,9.628,Z-s*.085,.066,.225,.087,metal)
   box(x+d*.909,9.629,Z+s*.039,.066,.266,.052,metal,0,s*.825)
  }
  const px=x+[-.39,.39,-.32,-.63,.61][i]
  box(px,9.829,Z,.425,.039,.276,0x392d22,heading+.063)
  for(const dx of [-1,1])lay(i%3?'letter':'card1',px+dx*.099,9.851,Z-dx*.006,.182,.251,heading+.063)
  const cx=x+[.66,-.346,.217,.189,-.165][i]
  cyl(cx,9.879,Z,.056,.135,0xe3dfc7)
  cyl(cx,9.948,Z,.048,.004,0x473422)
  ring(cx+.069,9.881,Z,.047,0xd5cfb8)
  if(i!==1){
   const q=x+(i===4?-.872:1.012)
   cyl(q,9.99,Z,.068,.365,i===3?red:0x3a604e)
   cyl(q,10.19,Z,.069,.055,0xb8b9ac)
   cyl(q,9.825,Z,.069,.025,metal)
  }
  box(px+.031,9.861,Z+.042,.164,.013,.014,0xb77133,.813*i)
  face(id,x-.813,9.43,z+1.385*s,.514,.514,s>0?N:0)
  placard(id,x-.806,9.439,z+1.516*s,.512,.51,heading)
  for(const a of [-1,1]){
   box(x+a*1.34,11.316,z,.09,.187,2.729,metal)
   box(x+a*1.34,9.133,z,.096,.233,2.689,metal)
  }
  strip(k,x,11.17,z-s*1.385,1.264,heading,i%2?0xa2cbd4:0xf0cca1)
  lay('grit',x+.191,9.022,z,.852,1.323,i*.34)
 })
}

function roofs(k){
 const {box,lay,face,cyl,area,placard}=k
 area('roof services',55)
 for(const [y,x0,x1,z0,z1] of [[4.2,-65.84,-36.16,-19.84,3.84],[8.4,-65.14,-26.88,-63.36,-36.73]]){
  // Edge flashing, inspection race and drainage. No part across a landing.
  for(const x of [x0+.119,x1-.119]){
   const zc=(z0+z1)*.5,d=z1-z0
   box(x,y+.047,zc,.223,.094,d,metal)
   box(x,y+.105,zc,.21,.023,d,0x919a97)
   for(let i=1;i<d-1;i+=1.87)box(x,y+.119,z0+i,.235,.023,.06,dark)
   for(const dz of [1.6,d-1.6]){
     const xx=x+(x< -60?.676:-.676),z=z0+dz
     lay('grit',xx,y+.004,z,1.87,1.92,dz*.48)
     box(xx,y+.01,z,.609,.018,.628,0x283131)
     for(let j=-3;j<=3;j++)box(xx+j*.08,y+.027,z,.034,.017,.592,0x747871)
   }
  }
  for(let j=0;j<2;j++){
    const x=x1-2.62-j*1.28
    box(x,y+.008,z0+5.88,.066,.012,10.22,0xc79949)
  }
  for(let j=0;j<7;j++){
   box(x1-3.262,y+.009,z0+1.197+j*1.529,1.071,.008,.059,0xc79949,.524)
  }
 }
 // Vents in the side walls of the existing C Block rooftop housing.
 face('vent',-58,8.731,-45.468,.953,.43)
 face('vent',-58,8.731,-46.532,.953,.43,N)
 for(const s of [-1,1]){
   box(-58+.492*s,8.723,-45.467,.034,.605,.035,metal)
   box(-58+.492*s,8.723,-46.532,.034,.605,.035,metal)
   box(-42.412,10.613,-41.05+s*.873,5.14,.11,.054,0x43636a)
   box(-42.412,10.719,-41.05+s*.873,5.14,.059,.054,yellow)
 }
 strip(k,-42.384,10.613,-41.926,1.106,N)
 // Roof landing. Leave the original roof inscription, repair gap and bedroll legible.
 for(let j=0;j<5;j++)box(-46.04-j*1.096,8.421,-42.31,.75,.009,.091,yellow)
 for(const x of [-40.947,-39.063])box(x,4.209,.58,.081,.013,6.356,yellow)
 for(let i=0;i<3;i++)lay('arrow',-40,4.223,1.28-i*1.488,.737,.781,E,0xd1b275)
 // Short cooker flues in the coping footprint.
 for(const z of [-16,-14.4,-3.5]){
   const x=-36
   box(x,4.946,z,.413,.098,.552,dark)
   cyl(x,5.123,z,.168,.326,0xa7a79a)
   cyl(x,5.299,z,.132,.119,dark)
   cyl(x,5.384,z,.238,.079,0x7f8e8c)
   cyl(x,5.427,z,.168,.036,0xa2aaa1)
   box(-36.166,4.469,z,.061,.518,.392,0x7a8583)
   face('vent',-36.204,4.482,z,.328,.396,W)
 }
 for(let j=0;j<5;j++){
   lay('grit',-63.73+4.37*j,4.211,-19.264,3.2,1.12,j%2?PI:0)
   lay('grit',-63.43+7.69*j,8.41,-62.269,3.31,2.01,j%2?PI:0)
 }
}

function mounts(k){
 const {area,box,placard}=k
 area('fence fixtures',56)
 for(const x of [-41,44]){
  box(x,2.248,45.835,3.042,.444,.036,dark)
  for(const s of [-1,1]){
    box(x+s*1.22,2.26,45.928,.043,.066,.174,metal)
    box(x+s*1.22,2.252,46,.061,.636,.063,metal)
  }
 }
 for(const s of [-1,1]){
   box(40+s*2.036,4.848,64.143,.083,.468,.104,metal)
   box(40+s*2.036,4.848,63.922,.083,.468,.104,metal)
 }
 // Suspended signs in the two covered passages.
 box(82.956,2.5,-9,.053,.431,3.028,dark)
 for(const s of [-1,1]){
   box(82.961,2.955,-9+s*1.224,.049,.509,.064,metal)
   box(82.563,2.554,-9+s*1.224,.771,.045,.039,metal)
   box(13+s*1.472,3.349,42.585,.066,.052,.87,metal)
 }
 // Screenhouse fascia, striped steel jambs and a public hours case.
 const {face,lay}=k
 box(13,3.576,46.177,10.129,.137,.183,0x435553)
 box(13,3.514,46.275,10.127,.034,.046,0xc19545)
 for(const s of [-1,1]){
   const x=13+s*1.443
   box(x,1.442,46.185,.073,2.802,.052,metal)
   face('hatch',x,.72,46.214,.059,.813)
   box(13+s*4.88,1.793,46.155,.138,3.489,.055,metal)
   box(13+s*3.261,.165,46.16,3.401,.207,.044,0x283636)
   strip(k,13+s*3.272,2.767,46.158,.846,0,s>0?0xd9e5d9:0xffdeaf)
 }
 placard('seal',16.16,1.906,46.153,1.201,1.201)
 placard('rules',9.863,1.904,46.153,.912,1.012)
 for(let j=0;j<5;j++)box(13,.079,46.469+j*.14,2.577,.015,.058,0x393f3b)
 for(const dx of [-1.521,1.521])box(13+dx,.078,47.948,.068,.013,3.624,0xd1ae60)
 lay('arrow',13,.078,48.29,.754,.793,E,0xd3b16f)
 for(const z of [47.426,49.05])for(const s of [-1,1]){
   lay('grit',13+s*2.11,.076,z,.925,1.61,z)
 }
 // Keep the second portal and its original text distinct from the arrival lane.
 for(const s of [-1,1]){
  box(6.247*s,4.84,-83.991,.337,.268,.348,dark)
  box(2.081*s,4.864,-83.851,.085,.486,.1,metal)
  face('hatch',6.247*s,1.428,-83.832,.298,2.342)
 }
 for(const s of [-1,1])for(let j=0;j<4;j++)k.lay('tar',3*s,-.003+.02,-77.63-3.26*j,6,3.26,j%2?PI:0)
 for(let j=0;j<4;j++)box(0,.032,-77.626-3.26*j,.138,.009,1.735,yellow)
 
}
export function grounds(c,k){
 recreation(k);grass(k);walks(k);towers(k);roofs(k);mounts(k)
}

