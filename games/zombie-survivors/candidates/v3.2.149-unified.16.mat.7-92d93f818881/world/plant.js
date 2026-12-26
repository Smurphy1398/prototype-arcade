// Small-scale equipment on the existing drainage props. Dimensions measured
// from R1 foundations and the apparatus inside each chamber.
import {panel,framed} from './stock.js'
import {warm,cool} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/library/light/bounce.js'
const bronze=0x97683d,steel=0x61696a,iron=0x283033,body=0x50685c,old=0xac9758
function ring(B,p,n,r,col,key='tin'){
 B.rod(p,n,2*r,key,col,18)
}
function cabinet(B,x,y,z,w,h,face,k){
 const side=Math.abs(face)===1,n=Math.sign(face)
 const pt=(u,v,t)=>[x+(side?t*n:u),y+v,z+(side?u:t*n)]
 const box=(u,v,t,W,H,D,col)=>B.box(...pt(u,v,t),side?D:W,H,side?W:D,'tin',col)
 box(0,0,0,w,h,.041,iron)
 panel(B,...pt(0,0,.024),w-.052,h-.062,face,k)
 for(const s of [-1,1]){
  box(0,s*(h*.5-.021),.048,w,.033,.056,steel)
  box(s*(w*.5-.019),0,.048,.031,h,.056,steel)
 }
}
function washer(B,x){
 // The old circular glazing is behind the recessed replacement in this bezel.
 const q=(d)=>[x,-2.861,50.599-d]
 B.box(x,-2.816,50.592,.966,.918,.033,'enamel',0xc5cebf)
 ring(B,q(.016),q(.077),.339,steel)
 ring(B,q(.077),q(.097),.308,iron)
 ring(B,q(.097),q(.108),.266,0x5c706f)
 ring(B,q(.108),q(.115),.226,0x314145)
 for(let j=-2;j<3;j++){
  const a=j*.207+.597
  B.rod([x+.204*Math.sin(a),-2.861+.204*Math.cos(a),50.482],[x+.204*Math.sin(a+.207),-2.861+.204*Math.cos(a+.207),50.482],.018,'tin',0x93aaa4,5)
 }
 B.box(x,-2.415,50.558,.934,.125,.053,'tin',steel)
 B.box(x-.271,-2.415,50.519,.294,.083,.026,'enamel',0xeae5d0)
 for(let j=0;j<3;j++)ring(B,[x+.065+j*.137,-2.415,50.538],[x+.065+j*.137,-2.415,50.494],.047,0xe9dfbf)
 B.box(x,-2.333,51,.986,.046,.853,'enamel',0xdcdcca)
}
function bolts(B,x,z,Y,R,n){
 for(let j=0;j<n;j++){
  const u=x+R*Math.cos(j*Math.PI*2/n),v=z+R*Math.sin(j*Math.PI*2/n)
  B.rod([u,Y-.056,v],[u,Y+.054,v],.047,'tin',steel,6)
 }
}
function pipe(B,x,z,rad){
 for(const y of [-2.282,-1.132]){
  ring(B,[x,y-.037,z],[x,y+.037,z],rad+.086,0x615947)
  ring(B,[x,y-.011,z],[x,y+.011,z],rad+.091,0x211f1a)
  bolts(B,x,z,y,rad+.046,9)
 }
}
function dash(B,x,z,n){
 for(let j=0;j<n;j++){
  const col=j%2?0xb59447:0x393c36
  B.box(x+.214*j,-3.291,z,.161,.012,.108,'coach',col,{rot:[0,-.37,0],only:2})
 }
}
function stair(B,o,lights){
 const [x,z,len]=o.stair,mid=x+len/2,face=z-.95,key=o.id
 const colour=key==='B3'?0x795644:key==='B1'?0x675744:0x415f59
 B.box(mid,-1.775,face-.059,len-.024,3.041,.012,'lap',colour,{only:-3,step:.48})
 for(let i=0;i<4;i++){
  const u=x+.059+(len-.118)*i/3
  B.box(u,-1.748,face-.086,.105,3.056,.074,'grain',0x4a3c2e,{vertical:true})
  for(const y of [-.53,-2.976])B.box(u,y,face-.132,.056,.075,.026,'tin',bronze)
 }
 B.box(mid,-.374,face-.09,len,.157,.076,'grain',0x4a392a)
 B.box(mid,-3.139,face-.101,len,.251,.109,'course',0x605e50)
 framed(B,mid,-1.549,face-.105,1.066,.886,-3,key==='B3'?9:key==='B1'?10:15)
 B.box(mid,-.856,face-.138,.671,.113,.161,'tin',iron)
 B.box(mid,-.948,face-.161,.573,.086,.128,'bulb',0xffdda1)
 lights.push([mid,-1.178,face-.468,warm,.33,3.76])
}
export function machinery(B,o,lights){
 const key=o.id
 if(o.house)stair(B,o,lights)
 if(key==='B1'){
  cabinet(B,-36.898,-2.248,43.467,1.246,1.792,-1,2)
  for(let j=0;j<3;j++)B.box(-36.966,-2.704+j*.459,43.467,.136,.035,1.275,'grain',0x775139)
 }else if(key==='B2'){
  for(const x of [26,27.3]){
   washer(B,x)
   for(const y of [-2.164,-1.109,-.486])ring(B,[x,y-.043,51.4],[x,y+.043,51.4],.062,bronze)
  }
  lights.push([26.735,-1.628,50.99,cool,.179,2.522])
 }else if(key==='B3'){
  cabinet(B,48,-1.648,41.754,2.36,1.019,3,9)
  B.box(48,-2.384,42.1,3.371,.052,.632,'oak',0xae774b)
  for(let j=0;j<3;j++){
   const x=47.1+.17*j
   ring(B,[x,-2.36,42.141],[x,-2.129,42.141],.061,j===0?0x87392d:steel)
  }
 }else if(key==='S1'){
  cabinet(B,15.322,-2.18,-44.6,.955,1.31,-1,14)
  for(const x of [9,15])pipe(B,x,-51.8,.24)
  dash(B,7.5,-51.018,11);dash(B,13.71,-51.025,11)
 }else if(key==='S2'){
  pipe(B,63.6,-51.4,.22)
  B.box(63.6,-2.384,-51.4,1.259,.046,1.255,'tin',steel)
  bolts(B,63.6,-51.4,-2.341,.471,12)
  dash(B,62.55,-50.56,10)
 }else if(key==='P1'){
  cabinet(B,32.429,-1.84,26.6,1.161,1.611,1,14)
  for(let i=-1;i<2;i++)B.box(32.496,-1.044,26.6+i*.231,.045,.062,.101,'bulb',i?0xe1b350:0x82c48f)
  lights.push([32.728,-1.598,26.561,cool,.237,2.78])
 }else if(key==='M1'){
  B.box(60,-2.351,9.2,4.512,.046,.763,'oak',0xa67954)
  for(let j=-2;j<=2;j++)B.box(60+.729*j,-2.425,8.813,.051,.108,.067,'tin',iron)
  B.box(60,-.83,9.687,3.768,.121,.149,'tin',steel)
  B.box(60,-.909,9.657,3.586,.068,.101,'bulb',0xd8e2bb)
  lights.push([60,-1.31,9.246,cool,.319,4])
 }else if(key==='C1'){
  for(const z of [22.3,25.5]){
   for(const s of [-1,1]){
    B.box(-7.3,-3.016,z+s*.658,1.692,.047,.081,'tin',steel)
    for(let i=-2;i<=2;i++)B.rod([-7.3+.375*i,-3.044,z+s*.658],[-7.3+.375*i,-2.943,z+s*.658],.056,'tin',bronze,6)
   }
   dash(B,-6.103,z-.27,4)
  }
 }
}

