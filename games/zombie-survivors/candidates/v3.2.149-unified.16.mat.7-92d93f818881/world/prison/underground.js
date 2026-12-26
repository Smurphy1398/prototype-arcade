import {E,W,N,S,PI,seeded} from './kit.js'
import {clusterAt} from './housing.js'
import {strip,pinboard} from './rooms.js'
import {machine} from './service.js'
import {counter,cool,warm} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/library/light/bounce.js'
const F=-7.2,brass=0xc99753,signal=0xd29b42,cold=0x7097ad,red=0xb95132,slate=0x3a4b4e,iron=0x616c68,white=0xc8c8ac

// Each centre line comes from the actual V4 corridor. Width, spring-line and
// direction are retained for pipes. Low striping never widens the original paving.
const passages=[
 ['steam',78,-9,18,3.4,false,signal],
 ['power',58,-24,12,3.2,true,red],
 ['cold',42,-33,10,3.2,false,cold],
 ['dock',62,-52,16,4.2,true,signal],
 ['waste',26,-44,12,3.4,true,signal],
 ['link',20,-17,50,3.4,false,signal],
 ['return',45,6,46,3.6,true,cold],
 ['holding',-76,-30,8,3.1,false,red],
 ['holding',-71,-32,6,3.1,true,red],
 ['water',-42,-23,14,3.1,false,cold],
 ['water',-64,-6,28,3.1,true,cold],
 ['holding',-78,-8,8,3.1,false,red],
 ['pump',-19,-10,30,3.3,true,cold],
 ['pump',-6,-2,20,3.3,false,cold],
 ['link',7,6,22,3.3,true,signal],
 ['cable',-8,-38,60,3.1,true,red]
]
export function basement(c,k){
 const {box,ring,cyl,face,lay,oval,area,placard,cloth}=k
 area('service circuits',32)
 // Require a solid behind the full print, avoiding the union's cross passages.
 const fixed=c.host.colliders.filter(a=>a.kind==='wall'&&a.minY<F+.1&&a.maxY>F+2.36)
 function support(x,z,yaw,width){
  const dx=Math.sin(yaw),dz=Math.cos(yaw)
  for(let j=-1;j<=1;j+=.25){
    const X=x-dx*.08+dz*j*width*.5,Z=z-dz*.08-dx*j*width*.5
    if(!fixed.some(a=>X>=a.minX&&X<=a.maxX&&Z>=a.minZ&&Z<=a.maxZ))return false
  }
  return true
 }
 let stations=0
 for(const [key,x,z,len,h,along,col] of passages){
  const top=F+h,pt=(t,d)=>[x+(along?t:d),z+(along?d:t)]
  const orientation=along?0:E
  for(const d of [-1.446,1.446]){
   const [u,v]=pt(0,d)
   box(u,F+.0045,v,along?len-.516:.056,.006,along?.056:len-.516,col)
   for(let a=-len/2+1.6;a<len/2-.75;a+=3){
    const [i,j]=pt(a,d*.926)
    box(i,F+.005,j,along?.49:.033,.006,along?.033:.49,white)
   }
  }
  let placed=0
  for(let a=-len/2+2;a<len/2-1;a+=6){
    for(const off of [-.65,.65]){
     const [i,j]=pt(a,off)
     // Paint sleeves and hangers around existing longitudinal mains.
     cyl(i,top-.55,j,off<0?.135:.102,.347,off<0?col:iron,along?0:E,along?E:0)
     for(let step of [-.156,.156]){
      const [u,v]=pt(a+step,off)
      cyl(u,top-.55,v,off<0?.147:.116,.043,slate,along?0:E,along?E:0)
     }
    }
    const sides=placed%2?[1,-1]:[-1,1]
    if(placed>0&&a<len/2-8&&len>16&&a<0)continue
    for(const side of sides){
     const [u,v]=pt(a,side*1.858),yaw=along?(side<0?0:N):(side<0?E:W)
     if(!support(u,v,yaw,1.837))continue
     placard(key,u,F+1.856,v,1.668,.59,yaw,.418)
     strip(k,u,F+2.345,v,1.192,yaw,col===red?0xe59d74:col===cold?0xbbe2df:0xeace93)
     const [pu,pv]=pt(a,-side*1.848),opp=yaw+PI
     if(support(pu,pv,opp,.8)){
       machine(k,pu+.053*Math.sin(opp),F+1.42,pv+.053*Math.cos(opp),opp,placed)
       box(pu+.041*Math.sin(opp),F+2.21,pv+.041*Math.cos(opp),.033,.971,.036,iron,opp)
     }
     placed++;stations++
     break
    }
    if(placed>=Math.ceil(len/20))break
  }
 }
 c.notes.push(['B1 service stations',stations])
 area('stair approaches',39)
 for(const [x,z,id] of [[84,-12.8,'A'],[-84,-40,'B'],[68,-64.8,'stairC']]){
   for(const side of [-1,1]){
    const u=x+side*1.758,a=side<0?E:W
    for(const t of [1.74,6.38,10.79]){
      const y=.09-(t-.64)*7.28/11.48
      placard(id,u,y+1.923,z+t,.718,.718,a,.47)
      strip(k,u,y+2.537,z+t,.847,a,side>0?0xe8c28e:0xb7d8d1)
    }
   }
 }
 // The boiler gallery stays open on all sides. Mechanical detail rides on the host vessels.
 area('central plant',42)
 for(const [x,z] of [[74,4],[86,10]]){
   const y=F+2.05
   for(const dz of [-2.414,-1.199,1.18,2.45])cyl(x,y,z+dz,1.471,.096,slate,E)
   ring(x,y,z-2.833,1.184,0x78543d)
   for(let i=0;i<14;i++){
    const a=i*PI/7
    cyl(x+Math.cos(a)*1.006,y+Math.sin(a)*1.006,z-2.921,.051,.116,0x9d9984,E)
   }
   face('dial',x-.46,y+.333,z-2.827,.522,.522,N,.373)
   face('vent',x,F+1.7,z-2.918,.665,.576,N,.23)
   face('hatch',x,F+.149,z-3.253,3.978,.157,N,.187)
   for(const s of [-1,1]){
     box(x+s*1.431,y,z,.045,.625,2.07,0x354342)
     face('steam',x+s*1.462,y,z,1.905,.509,s>0?E:W,.406)
   }
 }
 for(let z=4;z<=6;z++){
  face('dial',91.148,F+2,z,.311,.311,W,.34)
  for(let m=0;m<4;m++)box(91.215,F+1.14,z-.249+m*.167,.091,.183,.121,m===1?red:iron)
 }
 for(let x of [70,74])for(let z of [13.256,16.744])box(x,F+1.448,z,.127,.014,.446,signal)
 area('power and refrigeration',36)
 for(const x of [68,80]){
  ring(x,F+1.2,-27.446,.866,slate)
  ring(x,F+1.2,-27.411,.564,iron)
  cyl(x,F+1.2,-27.444,.284,.144,0x3b4842,E)
  for(let i=0;i<10;i++){
    const a=PI*i/5
    box(x+Math.sin(a)*.45,F+1.2+Math.cos(a)*.45,-27.424,.078,.552,.088,0x405649,0,0,-a)
  }
  for(const s of [-1,1]){
   box(x+s*1.373,F+1.525,-30.749,.11,.379,2.73,0x263732)
   face('power',x+s*1.439,F+1.558,-30.772,1.354,.34,s>0?E:W)
   box(x+s*1.711,F+.405,-30,.104,.011,6.446,signal)
  }
  face('hatch',x,F+.23,-26.744,3.664,.14,S,.21)
 }
 for(let x=66;x<83;x+=2.7){
  face('vent',x,F+.561,-35.018,1.34,.568)
  face('dial',x,F+1.65,-34.965,.34,.34)
  for(let j=0;j<4;j++)box(x-.25+j*.165,F+1.239,-35,.073,.063,.078,j===2?0xf4b439:0x762e20,0,0,0,j===2?.642:.139)
 }
 for(const x of [36.5,49.5])for(const z of [-26,-17]){
  const s=x<40?1:-1
  machine(k,x+1.264*s,F+1.679,z,s>0?E:W,1)
  for(const y of [1.083,2.871])cyl(x,F+y,z,1.263,.047,0x526e77)
  for(const dz of [-1,1]){
    box(x,F+2.467,z+dz*1.249,.849,.412,.043,0x3e565f)
    face('cold',x,F+2.467,z+dz*1.276,.784,.341,dz>0?S:N,.382)
  }
 }
 for(let x=40;x<47;x+=2){
   ring(x,F+1.6,-13.399,.612,slate)
   for(let i=0;i<6;i++)box(x,F+1.6,-13.431,.031,1.011,.041,iron,0,0,i*PI/6)
   cyl(x,F+1.6,-13.451,.121,.082,slate,E)
 }
 // Press, transfer and lower storage
 area('waste and stores',34)
 face('hatch',36,F+2.345,-47.242,3.553,.209)
 for(const x of [34.497,37.503])machine(k,x,F+1.556,-47.05,0)
 face('vent',36,F+1.578,-46.866,2.041,1.109)
 for(const x of [29,38.5])for(const z of [10.5,14.5]){
   const s=x===29?1:-1
   for(let i=0;i<3;i++){
     face('box',x+s*.329,F+.5+.75*i,z,.328,.185,s>0?E:W)
     box(x,F+.535+.75*i,z-.35,.663,.061,.059,0xbb9764)
   }
 }
 area('pump room',33)
 for(const x of [0,4]){
   ring(x,F+.689,-16.349,.562,slate)
   face('dial',x,F+.692,-16.341,.398,.398)
   box(x,F+.095,-16.91,1.245,.17,1.46,slate)
   face('hatch',x,F+.104,-16.169,1.167,.104)
 }
 area('wash house and holding',33)
 const rng=seeded(32)
 for(const x of [-48,-36])for(let z=-12;z<=-3;z+=3){
  for(let j=0;j<6;j++)box(x+.174-j*.07,F+.035,z,.025,.009,.405,iron)
  cyl(x,F+.108,z,.059,.206,iron)
  ring(x,F+2.131,z+.071,.113,(z===-9?red:cold))
  cyl(x,F+2.131,z+.035,.043,.118,slate,E)
 }
 for(const z of [-21,-17,-13]){
   oval(-87,F+1.065,z-.639,.691,.126,.287,0xb7b3a1)
   cloth(-87,F+1.004,z+.327,1.202,.899,z===-17?0x786044:0x536662,rng()*55)
   face(z===-21?'marks':'letter',-87,F+1.74,z-1.516,.239,.254,S,.185,.032)
 }
 for(const x of [-43,-41]){
   lay('letter',x,F+1.004,-38.465,.217,.309,x*.16)
   box(x+.35,F+1.066,-38.526,.21,.133,.265,0x755333)
   lay('box',x+.35,F+1.136,-38.526,.161,.089)
 }
 pinboard(k,-46.08,F+1.774,-39.858,1.414,.855,S,['duty','log','letter'])
 clusterAt(c,'Wash house • left behind',[
   {key:'linen',x:-43.468,y:F+.604,z:-.74,scale:.713},
   {key:'boots',x:-40.847,y:F+.604,z:-.767,scale:.751,yaw:2.835}
 ],[[-42,F+2.504,-1.42,cool,.17,3]])
}

