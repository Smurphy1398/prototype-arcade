import {seeded,S,E,W,N,PI} from './kit.js'

// Unreachable silhouettes on the existing map skirt. All vehicle extremities and
// trunks remain past the host's 130 m world limit. Keep the two exits clear.
export function horizon(k){
 const {box,cyl,face,lay,foliage,area}=k,r=seeded(32843)
 const rubber=0x171f1f,hubs=0x838682,body=0xf2e0bc,glass=0x213d48,blue=0x295367
 area('county road',147)
 for(let j=0;j<12;j++){
   const z=77+j*6
   for(const dx of [-1,1]){
     lay('tar',40+dx*3,.016,z,6,6,j%2?0:PI,0xd1d1d1)
     box(40+dx*5.03,.026,z,.107,.007,5.963,0xc2c2ae)
   }
   box(40,.026,z,.126,.006,3.164,0xb99752)
 }
 // A compact shuttle, parked crosswise at the distant turn.
 function axle(x,z,r,width){
   for(const s of [-1,1]){
    cyl(x,r+.016,z+width*s,r,.282,rubber,E)
    cyl(x,r+.016,z+(width+.15)*s,r*.582,.043,hubs,E)
    cyl(x,r+.016,z+(width+.178)*s,r*.256,.061,0x485352,E)
   }
 }
 function bus(x,z){
   box(x,.709,z,8.58,.49,2.335,rubber)
   box(x,1.815,z,8.594,2.19,2.419,body)
   box(x,2.954,z,8.351,.177,2.285,0xd7ceb9)
   box(x+.061,1.347,z,8.574,.234,2.438,blue)
   box(x,1.56,z,8.611,.043,2.441,blue)
   box(x,2.12,z,8.613,.948,2.451,glass)
   box(x,2.539,z,8.626,.079,2.452,0x192c37)
   box(x-.274,3.141,z,2.346,.269,1.56,hubs)
   for(const s of [-1,1]){
     const X=x+4.314*s
     box(X,.738,z,.145,.247,2.426,0x364241)
     for(const a of [-1,1]){
      box(X,1.07,z+.87*a,.072,.202,.358,s===-1?0xdedabc:0xa44136)
      box(X,2.282,z+1.202*a,.103,1.012,.103,body)
     }
     for(let j=0;j<8;j++){
       box(x-2.965+j*1.007,2.126,z+1.227*s,.085,.965,.046,0xafada0)
       box(x-2.965+j*1.007,2.785,z+1.217*s,.125,.098,.041,0xd37a22)
     }
     box(x+.44,2.109,z+1.268*s,6.751,.034,.062,hubs)
     box(x-2.366,1.613,z+1.248*s,1.176,1.764,.043,blue)
     for(const a of [-1,1])box(x-2.366+.271*a,1.911,z+1.279*s,.471,1.061,.052,glass)
     face('seal',x-.3,1.218,z+1.25*s,.65,.65,s<0?N:S,.105)
   }
   box(x-4.309,1.23,z,.092,.61,1.165,0x333d40)
   for(const d of [-2.982,2.683])axle(x+d,z,.486,1.148)
   lay('tar',x,.021,z,8.79,2.823,0,0x535a55)
 }
 bus(42.74,137.85)
 function car(x,z,tint){
   box(x,.627,z,4.683,.657,1.916,tint)
   box(x,.933,z,4.3,.214,1.846,tint)
   box(x+.213,1.19,z,2.35,.489,1.771,glass)
   box(x+.216,1.462,z,2.281,.108,1.787,tint)
   for(const s of [-1,1]){
     box(x+.247+s*1.228,1.199,z,.49,.043,1.761,glass,0,0,-s*1.196)
     box(x+.221+s*1.184,1.155,z,.088,.64,1.767,tint,0,0,s*.421)
     box(x+.046,1.161,z+.875*s,.124,.56,.059,tint)
     box(x+2.315*s,.431,z,.132,.175,1.926,0x444f55)
     for(const d of [-.689,.689])box(x+2.35*s,.748,z+d,.058,.154,.39,s>0?0xbc5330:0xe7e4bf)
   }
   for(const d of [-1.517,1.517])axle(x+d,z,.337,.824)
 }
 car(34.514,133.14,0xc8c3aa)
 car(49.82,134.73,0x844635)
 car(-13.656,132.46,0x69747b)
 // Anchor both cars to the verge and soften the join at the end of the road.
 for(const [x,z] of [[34.514,133.14],[49.82,134.73],[-13.656,132.46]]){
   lay('tar',x,.021,z,4.53,2.074,0,0x594f44)
   for(const s of [-1,1])lay('grit',x+s*1.39,.024,z-.858,1.852,1.493,x)
 }
 for(const s of [-1,1]){
   for(let i=0;i<12;i++){
    const x=40+s*(6.4+r()*1.1),z=76.81+i*5.291
    lay('grit',x,.028,z,2.066,3.003,r(),0x948660)
    for(let j=0;j<7;j++){
      face('grass'+(j%4),x+r()*.659,.115,z+r()*3,.793,.268,r()*PI,.184)
    }
   }
 }
 for(const s of [-1,1]){
   box(38.492,2.769,137.85+s*.93,.146,.113,.189,0xffb03d,0,0,0,1.124)
   box(38.423,1.086,137.85+s*.855,.072,.135,.231,0xffdaa1,0,0,0,.836)
 }

 // Windbreaks beyond the four perimeter runs. Irregular spacing and alternating species
 // break up the horizon without cutting across playable ground or the tower approaches.
 area('windbreaks',155)
 const hedge=seeded(38908)
 for(let j=0;j<4;j++){
  for(let i=0;i<79;i++){
    const u=-142+hedge()*284,v=(j%2?1:-1)*(138+hedge()*13)
    if(j===3&&u>25&&u<56)continue
    const x=j<2?v:u,z=j<2?u:v,h=1.37+hedge()*4.324
    for(let a=0;a<2;a++)face('brush'+(i%2),x,h*.346,z,h*1.96,h*1.213,E*(a+hedge()*.32),.124)
  }
 }
 function tree(x,z,h){
    const fir=r()>.41
    const u=r()
    cyl(x,h*.29,z,.019*h,h*.58,0x533d2a)
    for(const a of [u*3,u*3+E]){
      face(fir?'brush2':u>.5?'brush1':'brush0',x,h*(fir?.557:.674),z,h*(fir?.719:.947),h*(fir?1.118:.889),a,.197)
    }
    if(fir){
      const tints=u>.5?[0x29453c,0x365543,0x49614e]:[0x203e39,0x2b4843,0x3a5950]
      for(let j=0;j<3;j++){
        const w=h*(.453-j*.079)
        foliage(x,h*(.394+.19*j),z,w,h*.418,w*.937,tints[j],j+u,true)
      }
    }else{
      const tints=u>.5?[0x5e5d36,0x746837,0x7d7542]:[0x3d5734,0x475e3e,0x576a3f]
      foliage(x,h*.62,z,h*.579,h*.463,h*.51,tints[0],u)
      foliage(x+h*.181,h*.68,z-.08*h,h*.415,h*.369,h*.413,tints[1],u*4)
      foliage(x-h*.079,h*.804,z+h*.043,h*.423,h*.331,h*.394,tints[2],u*2)
    }
 }
 for(let i=0;i<4;i++){
   let j=-137
   while(j<137){
      const v=(i%2?1:-1)*(137.5+r()*12),t=r()
      if(i<2||!(i===3&&j>28&&j<55))tree(i<2?v:j,i<2?j:v,6.54+r()*10.6)
      j+=t<.7?3.91+r()*5:11+r()*12
   }
 }
}

