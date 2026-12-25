
/* Placement is separate from the structural finish. Set {wear:false} for the
   lighter pass. Every overlay is attached to a wall, panel or existing floor. */
export function districtWeather({B,h,face,W,D,H,first,sealed,P,R}){
 const {box,rod}=B
 for(const f of ['s','n','e','w']){
  const {put,stamp,L,normal}=face(f)
  const right=f==='n'||f==='e'?1:-1
  const count=Math.ceil(L*.85)
  for(let i=0;i<count;i++){
   const span=(2*L-.32)/count,u=-L+.16+(i+.5)*span
   stamp(u,.313,.218,span,.595,'damp',0xb5956d)
   if(f!=='s'||sealed){
    const n=(i+.5)/count
    if(n<.35||n>.65)stamp(u,H-.48,.164,span,.52,'runoff')
   }
  }
  for(let s of [-1,1]){
   stamp((L-.037)*s,.751,.208,.137,1.42,'flake')
   const x=s*(L-.64)
   stamp(x,.721,.165,.776,.819,'damp',0x8f8766)
   if(!first)stamp(x,1.841,.165,.68,1.611,'fissure')
  }
  for(const o of h.openings.filter(o=>o.face===f)){
   const u=(f==='n'||f==='s'?o.x:o.z)*face(f).right
   if(o.type==='door'){
    for(let s of [-1,1])stamp(u+s*(o.w/2+.048),o.y-.329,.26,.101,1.28,'flake')
   }else{
    for(let s of [-1,1]){
     stamp(u+s*(o.w*.45),o.y-o.h/2-.422,.166,.271,.522,'runoff')
     stamp(u+s*(o.w*.5+.026),o.y-.121,.188,.053,.883,'flake')
    }
    stamp(u,o.y-o.h/2-.084,.292,o.w+.21,.082,'flake')
    stamp(u-.127,o.y-o.h/2-.419,-.162,o.w-.348,.49,'runoff',0xe0bb83,true)
    if(h.twoStory&&o.face==='s'&&o.y>3){
     for(let i=0;i<7;i++){
      const tilt=i<4?0:.01*(i-3)
      put(u,o.y+.594-i*.074,-.126,o.w-.11,.047,.053,'grain',0xcdc5ae,{rot:[-.43,0,tilt]})
     }
     for(let s of [-1,1])put(u+s*.461,o.y+.345,-.143,.009,.56,.009,'tin',0x514633)
    }
   }
  }
 }
 // Deck wear, small roof patches and traces of water trapped against the flashing.
 const ry=H+(h.twoStory?.14:sealed?.15:.13)
 for(let [x,z,w,d] of [[-2.74,.31,1.95,1.35],[.171,-1.82,2.559,2.03],[1.878,2.032,1.86,1.49]]){
  box(x,ry+.016,z,w,.001,d,'tide',0xffffff,{only:2})
 }
 if(!sealed){
  box(-.41,.192,-D-1.27,1.67,.001,1.18,'tide',0xffffff,{only:2})
  box(-.23,.102,-D-2.673,1.013,.001,1.26,'fissure',0x605043,{only:2})
  for(let x of [-1.481,1.481]){
   for(let j=0;j<12;j++)rod([x,.19,-D-.163-j*.147],[x,.194,-D-.163-j*.147],.021,'tin',0x413124,5)
  }
 }
 if(first){
  // Faint water rings on the plaster soffit, and narrow damp along old paper.
  box(-3.46,2.636,-.949,1.08,.001,1.36,'tide',0xdcbc8d,{only:-2})
  box(.396,2.636,1.677,.977,.001,1.258,'tide',0xffffff,{only:-2})
  box(-3.72,1.88,-.419,.818,1.299,.002,'runoff',0xd5a27e,{only:-3})
  box(-2.642,2.295,-.423,.848,.55,.002,'runoff',0x9b8259,{only:-3})
  box(-4.331,.477,-1.894,.002,.632,2.813,'damp',0xffffff,{only:1})
  box(-3.15,.078,1.558,1.516,.001,1.371,'tide',0xffffff,{only:2})
  // Soot above the oven, water damage under the sink, and wear on the kick boards.
  box(3.08,2.209,.216,.932,.584,.001,'damp',0xb69b73,{only:-3})
  box(2.075,.264,-.444,1.133,.294,.001,'flake',0x968a6b,{only:-3})
  box(.898,.527,.223,.001,.587,1.92,'damp',0xebcc88,{only:-1})
  box(-.899,.491,-2.831,.001,.549,.752,'flake',0xd5ac7d,{only:1})
  // An empty picture hook and a faint, lighter rectangle left by the frame.
  box(1.288,1.696,.237,.363,.531,.001,'lime',0xfff4ce,{only:-3})
  rod([1.288,1.99,.227],[1.288,1.992,.189],.017,'brass',0xa5946c,7)
 }
 if(h.twoStory){
  // Board-and-batten skin follows the original solid rear balcony guard.
  for(let j=-11;j<=11;j++){
   const x=j*.171
   box(x,3.352,6.224,.163,.872,.047,'grain',j%4?0x73614e:0x90785f,{vertical:true})
   for(let y of [3.027,3.673])rod([x,y,6.241],[x,y,6.268],.026,'tin',0x342b22,6)
  }
  for(let x of [-2,-.997,.997,2]){
   box(x,3.35,6.261,.099,.953,.093,'grain',P.trim,{vertical:true})
   box(x,3.835,6.261,.132,.053,.137,'tin',P.dark)
  }
  for(let y of [2.92,3.789])box(0,y,6.262,4.09,.083,.079,'grain',0xbbaa92)
  box(0,2.826,6.17,4.133,.169,.138,'grain',P.dark)
  for(let s of [-1,1]){
   box(s*2,3.802,5.378,.169,.06,1.86,'grain',P.trim)
   box(s*2.061,3.32,5.425,.001,.842,1.523,'damp',0xffffff,{only:s})
   rod([s*1.753,2.234,4.672],[s*1.753,2.802,5.932],.12,'tin',0x544638,4)
  }
  box(3.92,3.654,-2.82,1.019,.053,1.178,'wool',0x5b7379)
  for(let s of [-1,1]){
   box(3.92+s*.494,3.49,-2.82,.035,.317,1.178,'wool',0x516a6d)
   box(3.92,3.682,-2.82+s*.51,1.02,.007,.046,'wool',0xb8b099)
  }
  box(3.92,3.695,-3.709,.752,.076,.331,'wool',0xefe4c4)
  box(3.083,5.135,-3.114,1.79,.001,1.871,'tide',0xdcb583,{only:-2})
  box(1.287,2.966,-.14,2.208,.001,1.914,'tide',0xffffff,{only:2})
  box(-1.88,4.114,-4.33,.771,1.665,.001,'spall',0x94794d,{only:3})
  for(let s of [-1,1]){
   const x=s*3.41
   box(x,1.871,-4.673,1.153,1.592,.001,'runoff',0xbc925a,{only:-3})
   box(x,3.986,-4.674,.778,1.448,.001,'tide',0xffffff,{only:-3})
  }
 }
 if(sealed){
  box(1.6,.489,2.533,1.54,.828,.017,'wool',0x576973)
  for(let y of [.283,.672]){
   box(1.6,y,2.517,1.52,.022,.017,'wool',0x344351)
   for(let x of [1.061,1.6,2.139])rod([x,y,2.51],[x,y,2.482],.037,'plain',0x403834)
  }
  box(1.139,.607,2.498,.537,.816,.032,'wool',0x897056)
  for(let y of [.239,.285])box(1.139,y,2.476,.538,.021,.013,'wool',0x413e35)
  box(1.139,1.056,2.851,.537,.04,.694,'wool',0x897056)
  box(1.981,1.9,D-.276,.984,.351,.001,'fissure',0xffffff,{only:-3})
  box(3.815,.709,1.818,.001,1.103,2.87,'damp',0x997955,{only:-1})
  box(3.825,1.85,-1.098,.001,1.492,.793,'spall',0xbca176,{only:-1})
  box(.829,2.745,1.933,2.073,.001,1.067,'tide',0x755339,{only:-2})
 }
}
