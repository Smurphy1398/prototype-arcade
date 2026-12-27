import {N,E,W,S,PI} from './kit.js'
import {strip} from './rooms.js'

// Only on the fixed head, jamb and surrounding brick. Preserve the opening's
// inner width, the door sweep, the stock address and the host-provided buttons.
export function facades(k){
 const {area,face,box,cyl,lay,placard}=k
 const zinc=0x73837f,ash=0x314345,gold=0xd1a047
 area('service entries',62)
 function pipe(x,z,s,h){
   const p=z+s*.122
   cyl(x,h*.5+.01,p,.066,h,0x596563)
   cyl(x,.44,p,.094,.801,0x364544)
   for(let y=.86;y<h-.02;y+=1.72){
     cyl(x,y,p,.083,.068,zinc)
     box(x,y,z+s*.052,.23,.071,.119,ash)
   }
   box(x,h-.052,p,.178,.185,.162,zinc)
   box(x,h-.063,z+s*.055,.206,.072,.131,ash)
 }
 for(const cx of [-46,46]){
   const C=cx<0,color=C?0x275a59:0x7a3c31
   for(const s of [-1,1]){
    pipe(cx+s*17.746,-64.15,-1,8.827)
    pipe(cx+s*2.311,-64.15,-1,3.458)
    box(cx+s*1.659,1.484,-64.168,.413,2.878,.035,color)
    face('hatch',cx+s*1.66,.526,-64.189,.395,.761,N,.193)
    box(cx+s*1.646,2.774,-64.191,.39,.05,.036,gold)
    box(cx+s*1.642,2.377,-64.207,.178,.251,.083,ash)
    box(cx+s*1.642,2.377,-64.255,.118,.205,.045,0xf8cf83,0,0,0,.784)
    // Small paved threshold joins rear service road to the existing door.
    lay('tar',cx+s*.999,.018,-65.576,1.998,2.86,s>0?PI:0,0xe4ddc4)
    box(cx+s*1.886,.028,-65.57,.054,.009,2.797,gold)
    box(cx+s*.987,.029,-66.842,1.863,.011,.063,gold)
   }
   placard(C?'C':'D',cx,3.119,-64.159,2.824,.834,N,.563)
   strip(k,cx,3.724,-64.159,1.713,N,C?0xfdd796:0xceebef)
   box(cx,3.958,-64.235,4.317,.117,.211,ash)
   box(cx,3.93,-64.364,4.288,.069,.064,color)
   // The tall brick panel separating the two rows of barred windows.
   face('seal',cx,5.839,-64.162,1.997,1.997,N,.245,0,0xc6bb9e)
 }
 for(const x of [-65.21,-44.707])pipe(x,17.849,-1,4.728)
 for(const x of [26.82,47.18])pipe(x,4.152,1,4.707)
 // Retain the stock medical legend, with a projecting lintel and cross markers.
 for(const s of [-1,1]){
   const x=-55+s*1.613
   box(x,1.855,17.838,.803,1.307,.042,0x286158)
   face('cross',x,1.914,17.811,.662,.662,N,.473)
   box(x,1.343,17.809,.732,.092,.02,0x9f3a2c)
   box(x,2.599,17.812,.931,.071,.165,ash)
   box(-55+s*1.654,3.2,17.822,.106,.421,.096,ash)
 }
 box(-55,3.628,17.547,5.147,.116,.667,0x354346)
 box(-55,3.618,17.209,5.221,.113,.047,0x8c4032)
 strip(k,-55,3.488,17.838,2.175,N,0xdcfff5)
 // Stores shutter, including its original door beside the main opening.
 placard('storage',37,3.373,4.151,3.198,.906,0,.491)
 strip(k,37,3.982,4.155,2.155)
 for(const s of [-1,1]){
   face('hatch',37+s*1.731,1.357,4.161,.284,2.587,S,.296)
   box(37+s*1.736,2.777,4.188,.37,.147,.085,zinc)
 }
 area('central checks',42)
 for(const sign of [-1,1]){
   const x=sign*25.845,dir=-sign*E
   placard('check',x,3.075,-42,2.252,.635,dir,.424)
   for(const s of [-1,1]){
    box(x,1.356,-42+s*1.486,.036,2.53,.247,ash)
    face('hatch',x-sign*.024,1.356,-42+s*1.486,.198,2.431,dir,.259)
   }
   face('seal',x-sign*.021,1.852,-44.227,.839,.839,dir,.307)
 }
}

