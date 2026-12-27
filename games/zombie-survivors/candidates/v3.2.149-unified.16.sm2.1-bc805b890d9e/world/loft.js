// Taproom gallery, manager's drawer, acoustic panels and stair-side joinery.
import {framed,panel} from './stock.js'
import {warm} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.sm2.1-bc805b890d9e/library/light/bounce.js'
const oak=0x915e3a,mahogany=0x532d20,bronze=0xab7d39,cloth=0x435657
export function gallery(B,props,lights){
 // S102 o7: the engine now builds the rooms upstairs. Only the plate over the bar and the wall booth are left to finish.
 const rooms=window.__s102Buildings!==false
 // Finish the three short, dark hanging plates already in the gallery.
 for(const [X,Z] of rooms?[[45.6,18.4]]:[[45.6,18.4],[45.6,21.5],[49.4,20]]){
  const p=y=>[X,y,Z]
  B.rod(p(5.735),p(4.813),.053,'tin',0x31332d,7)
  B.rod(p(5.714),p(5.647),.212,'brass',bronze,13)
  B.rod(p(5.052),p(4.748),.149,'tin',0x30534c,16,.554)
  B.rod(p(4.763),p(4.714),.566,'brass',bronze,16)
  B.rod(p(4.715),p(4.671),.516,'bulb',0xffcd7c,16)
  B.rod(p(4.68),p(4.615),.139,'bulb',0xffe3b0,10,.087)
  lights.push([X,4.486,Z,warm,.179,4.2])
 }
 const desk=props.find(a=>Math.abs(a.X-48.6)<.02&&Math.abs(a.Z-20.4)<.02&&Math.abs(a.H-.58)<.01)
 if(desk){
  const {X,Z,hi,Y}=desk
  B.box(X,hi+.017,Z,1.074,.046,.551,'oak',oak)
  for(const n of [-1,1]){
   for(let j=-1;j<=1;j++){
    B.box(X,Y+.166*j,Z+n*.253,.934,.146,.028,'grain',mahogany)
    for(const s of [-1,1])B.box(X+s*.273,Y+.166*j,Z+n*.281,.091,.026,.034,'brass',bronze)
   }
   B.box(X+.511*n,Y,Z,.029,.528,.465,'grain',oak,{vertical:true})
  }
  // Ledger, folded sheet and brass reading lamp on the existing drawer.
  B.box(X+.169,hi+.045,Z,.325,.013,.24,'coach',0xe1cf9a,{rot:[0,-.147,0]})
  B.box(X+.191,hi+.075,Z,.283,.048,.183,'grain',cloth,{rot:[0,.22,0]})
  const axis=dy=>[X-.284,hi+dy,Z]
  B.rod(axis(.04),axis(.076),.164,'brass',bronze,14)
  B.rod(axis(.075),axis(.313),.026,'brass',bronze,7)
  B.rod(axis(.422),axis(.291),.156,'tin',0x315249,12,.303)
  B.rod(axis(.291),axis(.271),.288,'bulb',0xffdd91,12)
  lights.push([X-.29,hi+.26,Z+.083,warm,.174,2.64])
 }
 if(!rooms){
 // This gallery has two interrupted balustrades with the stair between.
 for(const [X,a,b] of [[47.4,18.65,24.83],[50.35,16.65,24],[53.55,16.65,24]]){
  const n=Math.round((b-a)/.645)
  B.box(X,4.116,(a+b)/2,.169,.091,b-a,'oak',oak)
  for(const s of [-1,1]){
   B.box(X+s*.056,3.614,(a+b)/2,.021,.904,b-a,'grain',mahogany)
   B.box(X+s*.067,4.033,(a+b)/2,.023,.027,b-a,'brass',bronze)
   for(let i=0;i<n;i++){
    const width=(b-a)/n
    B.box(X+s*.074,3.63,a+width*(i+.5),.021,.665,width-.07,'grain',oak,{vertical:true})
    B.box(X+s*.088,3.63,a+width*(i+.5),.015,.586,width-.14,'grain',0x684532,{vertical:true})
   }
  }
 }
 for(const z of [16.145,22.838]){
  // Short rugs run across solid planks, stopping either side of the stair.
  B.box(48.86,3.178,z,1.933,.014,z>20?2.436:1.493,'heirloom',0xc8b48e,{fit:true,only:2,step:.31})
 }
 framed(B,48.072,4.52,24.79,1.077,1.124,-3,11)
 framed(B,46.558,4.52,24.79,.897,1.124,-3,10)
 for(const X of [46.47,49.679]){
  B.box(X,4.48,15.214,.843,1.43,.066,'grain',mahogany)
  for(let i=0;i<9;i++)B.box(X-.368+i*.092,4.48,15.262,.069,1.346,.043,'grain',oak,{vertical:true})
 }
 }
 // Upholstery in the original wall booth.
 for(let j=0;j<8;j++)B.box(50.079,.585,18.411+.211*j,.111,.803,.188,'wool',0x72322b)
 B.box(49.875,.462,19.15,.406,.083,1.68,'wool',0x9e4b39)
 B.box(49.363,.591,19.15,.755,.048,.571,'oak',oak)
 lights.push([47.966,4.721,23.736,warm,.196,4.44])
}

