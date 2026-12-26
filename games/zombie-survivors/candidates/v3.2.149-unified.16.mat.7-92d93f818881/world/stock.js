// Painted cases, carton labels, vintage prints and trim. One atlas per map.
import {warm,cool} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/library/light/bounce.js'
export async function loadStock(c,lib){
 const url53='/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.ah.9-74b8a18c5211/world/finishes/stock.jpg',t=await (window.__districtAssets53?.take(url53)??new lib.T.TextureLoader().loadAsync(url53))
 if(c.cancelled){t.dispose();return}
 lib.add('stock',t)
}
const oak=0x795237,walnut=0x46342a,brass=0xba8546,steel=0x485556
export function panel(B,x,y,z,w,h,face,tile,col=0xffffff){
 const side=Math.abs(face)===1,sign=Math.sign(face),u=(tile%4)*.25,v=.75-(tile>>2)*.25
 const p=(i,j)=>side?[x,y+h*(j-.5),z-sign*w*(i-.5)]:[x+sign*w*(i-.5),y+h*(j-.5),z]
 const a=p(0,0),b=p(1,0),c=p(1,1),d=p(0,1)
 const uv=(i,j)=>[u+.001+i*.248,v+.001+j*.248]
 B.triangle('stock',col,a,b,c,[uv(0,0),uv(1,0),uv(1,1)])
 B.triangle('stock',col,a,c,d,[uv(0,0),uv(1,1),uv(0,1)])
}
export function framed(B,x,y,z,w,h,face,tile){
 const n=Math.sign(face),side=Math.abs(face)===1
 B.box(x,y,z,side?.043:w+.105,h+.105,side?w+.105:.043,'oak',walnut)
 B.box(x+(side?n*.025:0),y,z+(side?0:n*.025),side?.019:w+.052,h+.052,side?w+.052:.019,'grain',0xe1cb94)
 panel(B,x+(side?n*.038:0),y,z+(side?0:n*.038),w,h,face,tile)
}
function casefront(B,b,axis,sign,tile,metal){
 const {W,H,L,Y,X,Z}=b
 const side=axis===1,span=side?L:W,half=(side?W:L)*.5
 const along=(dx,dy,dt)=>[X+(side?sign*(half+dt):dx),Y+dy,Z+(side?dx:sign*(half+dt))]
 const box=(u,v,t,w,h,d,col,k='grain')=>B.box(...along(u,v,t),side?d:w,h,side?w:d,k,col)
 const trim=metal?steel:oak,face=axis*sign
 const n=Math.max(1,Math.floor(span/1.03)),w=span/n,h=H-.15
 for(let i=0;i<n;i++){
  const a=(i+.5)*w-span/2
  panel(B,...along(a,.014,.008),w-.031,h,face,tile<3?(tile+i)%3:tile)
  for(let j=-1;j<=1;j++)box(a,.016+j*h/4,.031,w-.036,.026,.073,trim)
 }
 for(let i=0;i<=n;i++)box((i/n-.5)*(span-.031),0,.024,.055,H,.076,trim)
 box(0,-H/2+.047,.023,span,.108,.084,walnut)
 box(0,H/2-.031,.032,span+.022,.078,.093,trim)
 box(0,H/2-.057,.083,span,.011,.009,metal?0xcda55e:brass,'brass')
}
function till(B,b,dir,side,color){
 const {X,W,L,Z,Y,H,hi}=b
 B.box(X,hi+.017,Z,W+.064,.046,L+.064,'oak',oak)
 const span=side?L:W
 const put=(u,y,offset,w,h,t,k,col)=>{
  const off=((side?W:L)/2+offset)*dir
  B.box(X+(side?off:u),y,Z+(side?u:off),side?t:w,h,side?w:t,k,col)
 }
 put(0,Y,.015,span,H-.064,.029,'grain',walnut)
 const count=Math.max(2,Math.round(span/.58))
 for(let j=0;j<count;j++){
  const u=(j+.5)*span/count-span/2
  put(u,Y,.033,span/count-.035,H-.157,.018,'grain',color)
  put(u,Y,.046,span/count-.103,H-.241,.012,'grain',color)
 }
 put(0,hi-.119,.048,span,.019,.021,'brass',brass)
}
function station(B,b,sign,lights){
 const {W,L,X,Z,hi}=b,side=W<L
 const place=(u,y,off)=>[X+(side?sign*off:u),hi+y,Z+(side?u:sign*off)]
 const depth=side?W:L
 const span=Math.min(1.78,(side?L:W)*.78),back=-depth/2+.026
 const box=(u,y,t,w,h,d,k,col)=>B.box(...place(u,y,t),side?d:w,h,side?w:d,k,col)
 box(0,.018,0,side?L+.044:W+.044,.059,depth+.03,'oak',0x976e4e)
 // Angle brackets and a bottom sill tie the rack into the worktop.
 for(const s of [-1,1]){
  const u=s*(span*.5-.037)
  box(u,.51,back+.047,.041,.992,.036,'tin',0x3d4646)
  box(u,.057,back+.149,.052,.031,.293,'tin',0x596162)
  B.rod(place(u,.074,back+.27),place(u,.369,back+.065),.034,'tin',steel,6)
 }
 box(0,.063,back+.055,span+.114,.045,.129,'oak',0x714a34)
 box(0,.506,back,span+.098,.98,.072,'tin',steel)
 panel(B,...place(0,.515,back+.039),span,.919,side?sign:sign*3,9)
 for(let j=0;j<4;j++){
  const u=span*(.401-j*.072),height=.17+j*.039
  const y=(v)=>place(u,v,back+.071)
  B.rod(y(.47),y(.47+height),.023,'tin',0x9fa8a4)
  B.rod(y(.44),y(.54),.041,'coach',0x793425)
 }
 box(0,1,back+.033,span+.113,.065,.149,'tin',steel)
 box(0,.948,back+.08,span*.8,.021,.043,'bulb',0xffebb6)
 lights.push([...place(0,.742,back+.36),warm,.169,2.25])
 for(let i=0;i<3;i++){
  const u=-span*.364+.131*i
  B.rod(place(u,.047,.041),place(u,.238,.041),.112,'tin',[0x435556,0x953f2d,0xa37e48][i],10)
  B.rod(place(u,.222,.041),place(u,.241,.041),.117,'tin',0xbfa87f,10)
 }
}
export function commerce(B,lib,o,props,lights){
 const {kind,id,cx:x,cz:z}=o
 const trade=['garage','wing','warehouse'].includes(kind)
 const shop=kind==='shop',rx=id==='rx_pharmacy'
 const count={labels:0,shelves:0,benches:0}
 for(const b of props){
  const {X,Y,Z,W,H,L,hi}=b
  const side=L>W,face=side?1:3,span=side?L:W,depth=side?W:L
  const toward=(side?X>x:Z>z)?-1:1
  if(rx&&Math.abs(H-.26)<.006&&Math.abs(span-.18)<.006&&Math.abs(depth-.12)<.006){
   const tile=5+(Math.round((X+Y*2+Z)*8)&3)
   for(const n of [-1,1])panel(B,X+(side?n*.062:0),Y,Z+(side?0:n*.062),span-.003,H-.013,face*n,tile)
   count.labels++
  }
  if(shop&&!rx&&H>=1.48&&H<2.06&&span>=1.25&&depth<=.62&&depth>=.38){
   casefront(B,b,face,toward,Math.round(Math.abs(X+Z))%3,false)
   if(id==='main_n_shop'&&Math.abs(H-1.5)<.02)casefront(B,b,face,-toward,1,false)
   count.shelves++
  }
  if((shop||id==='gas_mart')&&H>=.99&&H<=1.08&&span>1.8&&depth>=.6&&depth<=.78){
   till(B,b,toward,side,rx?0x366557:0x93543d)
  }
  if(trade&&span>=1.91&&depth>=.4&&depth<=.8&&H>1.77&&H<2.32){
   casefront(B,b,face,toward,4,true);count.shelves++
  }
  if(trade&&H>=.94&&H<=1.1&&span>=2.28&&depth>=.67&&depth<=.88){
   station(B,b,toward,lights);count.benches++
  }
  if(kind==='mixed'&&side&&Math.abs(L-3.6)<.01&&Math.abs(H-.92)<.01){
   // Low paneled record console. Dark timber and narrow brass edges mirror the loft.
   B.box(X,hi+.012,Z,W+.038,.03,L+.029,'oak',oak)
   for(const n of [-1,1]){
    const front=X+n*(W/2+.008)
    for(let j=0;j<5;j++){
     const z=Z+(j-2)*.71
     B.box(front,Y,z,.022,.737,.67,'grain',0x865233)
     B.box(front+.013*n,Y,z,.013,.672,.61,'grain',0x4e3024)
     B.box(front+.022*n,Y,z,.012,.62,.55,'grain',0x744329)
     B.box(front+.033*n,Y+.206,z,.024,.027,.132,'brass',brass)
    }
    B.box(front,hi-.04,Z,.041,.012,L,'brass',brass)
   }
   count.shelves++
  }
 }
 if(rx){
  // Service panels fitted to the stockroom partition.
  framed(B,-10.653,1.71,21.409,1.144,.775,-3,12)
  for(const X of [-15.58,-10.42]){
   B.box(X,3.031,17.849,.138,.087,3.19,'tin',steel)
   B.box(X,3.156,17.849,.061,.199,3.19,'tin',steel)
   B.box(X,2.979,17.849,.11,.021,3.05,'bulb',0xe5fbf4)
   lights.push([X,2.66,17.724,cool,.09,2.73])
  }
 }
 return count
}
