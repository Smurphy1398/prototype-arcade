import {beds} from './anchors.js'
import {seeded,PI,E,W,S,N} from './kit.js'
import {cluster} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/library/placements.js'
import {bake,warm,cool,counter} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/library/light/bounce.js'

const coats=[0x617c73,0x785b44,0x5c7881,0x586461,0xb29569,0x985238,0x475970]
const covers=[0x813e31,0x395460,0x746443,0x354535,0x473747]
const rag=0xd4ccac
export function clusterAt(c,name,items,lights=[]){
 const start=c.groups.length
 cluster(c,name,items)
 for(const g of c.groups.slice(start))bake(g,lights,[.185,.19,.198])
}
export function cells(c,k){
 const {area,box,cyl,ring,oval,face,lay,cloth,placard}=k
 area('housing',18)
 // Use the actual cubicle, including the one displaced for the excavation.
 // Galvanised risers support the short basin return. No additional scene nodes.
 let fitted36=0
 for(const q of c.host.colliders){
  if(!q.sanitary36)continue
  const [x,y,z,dir,side]=q.sanitary36,u=x+side*.28,v=z+dir*.05
  cyl(u,y+.125,v,.05,.25,0x6b7774)
  cyl(u,y+.027,v,.082,.046,0x424c4e)
  oval(u,y+.404,v+dir*.018,.222,.018,.145,0x657678)
  cyl(u,y+.412,v+dir*.04,.023,.009,0x2e3533)
  box(u,y+.635,v+dir*.054,.059,.048,.137,0xbcc1be)
  box(u,y+.603,v+dir*.105,.044,.042,.037,0x899b9c)
  oval(x,y+.436,z+dir*.057,.366,.047,.308,0xb5bcaf)
  oval(x,y+.454,z+dir*.057,.273,.019,.219,0x4d5c5d)
  box(x,y+.629,z-dir*.12,.343,.022,.169,0xd5d8d0)
  fitted36++
 }
 c.notes.push(['cell fittings',fitted36])
 function page(id,x,y,z,w,h,yaw,tilt){
   const s=Math.sin(yaw)
   face(id,x,y,z,w,h,yaw,.18,tilt)
   for(const i of [-1,1]){
     box(x+.002*s,y+h*.46-i*w*.33*tilt,z+i*w*.33*s,.002,.026,.064,0xbcb293,0,tilt+i*.2,0)
   }
 }
 function book(x,y,z,w,col){
   box(x,y+.021,z,.173,.042,w,col)
   box(x,y+.021,z,.174,.028,w-.01,0xd8cba8)
 }
 for(const [id,x,y,bx,bz,sx,sz] of beds){
   const home=id==='C-108',C=id[0]==='C',r=seeded(Math.round((x+99)*329+100*y+bz*123))
   for(let i=0;i<4;i++)r()
   const wall=Math.sign(bx-x),dir=bz< -50?1:-1
   const wallX=x+wall*1.312,freeX=x-wall*1.312,near=bz+dir*1.96
   const bedTop=y+1.51
   const selection=r()
   if(id!=='C-111'&&(home||selection>.26)){
     const cover=home?0x547488:coats[Math.floor(r()*coats.length)]
     const length=home?1.04:.44+r()*.62,end=bz+dir*(.74-length/2)
     cloth(bx,bedTop,end,.643,length,cover,r()*39,dir*(r()-.5)*.041)
     const fold=end+dir*(length*.5-.081)
     box(bx,bedTop+.056,fold,.58,.016,.069,0xbdb498)
     box(bx,bedTop+.056,fold-dir*.067,.58,.013,.019,0xbbab80)
     if(home||r()<.66){
       const pz=bz-dir*.583
       oval(bx,bedTop+.067,pz,.53,.16,.361,rag,(r()-.5)*.26)
     }
   }
   if(home){
     // C-108's original stripped lower frame and loose mattress stay stripped.
     lay('letter',bx,.507,bz+.205,.214,.274,.18)
     lay('card1',bx+.074,.509,bz+.281,.143,.119,-.235)
     page('kid',wallX,1.79,near,.375,.284,E,-.071)
     page('card0',wallX,1.537,near-.145,.2,.175,E,.06)
     page('calendar',freeX,1.71,near+.05,.308,.356,W,.029)
     face('marks',freeX,1.46,near-.33,.218,.093,W,.17,-.025)
     page('letter',wallX,2.02,bz+.07,.239,.282,E,.042)
     page('card3',wallX,2.057,bz-.19,.19,.204,E,-.067)
     page('card2',wallX,1.78,bz+.05,.231,.175,E,-.02)
   }else if(id!=='D-109'&&id!=='C-106'){
     if(r()>.39){
       const z=near+dir*(r()-.52)*.48
       page(['calendar','marks','card3','card1','letter','card0','kid'][Math.floor(r()*7)],freeX,y+1.56+r()*.29,z,.245,.232,wall*E,(r()-.5)*.19)
       if(r()>.47)page('card'+Math.floor(r()*4),freeX,y+1.84,z-dir*.256,.148,.156,wall*E,-.09)
     }
     if(r()>.58)face('marks',wallX,y+1.18,bz+.18,.29,.16,-wall*E,.165,.037)
   }
   if(!sx||id==='C-111'||id==='D-109')continue
   const t=y+1.31
   if(home||r()>.44){
     const n=home?3:1+(r()*3|0)
     for(let j=0;j<n;j++)book(sx,t+j*.042,sz-dir*.148,.22,covers[Math.floor(r()*covers.length)])
   }
   if(home||r()>.54){
     const z=sz+dir*.154
     cyl(sx,t+.066,z,.043,.132,C?0xd0d8bd:0x718488)
     cyl(sx,t+.133,z,.04,.005,0x44433b)
     box(sx,t+.186,z,.015,.13,.012,0xc65f3a,0,.14)
     box(sx,t+.252,z+.01,.019,.033,.014,0xe3d5b8,0,.14)
   }
   if(r()>.78){
     // Fold over the short end away from the centreline of a trunk.
     const xx=sx+wall*.034,z=sz-dir*.36
     box(xx,t-.235,z,.163,.47,.018,coats[Math.floor(r()*coats.length)])
     box(xx,t-.412,z-dir*.011,.166,.024,.008,rag)
     box(xx,t+.011,z+dir*.048,.163,.022,.117,0xa2a591)
   }
 }
 area('gallery fittings',41)
 for(const cx of [-46,46]){
   for(const dir of [-1,1]){
     const z=dir>0?-59.76:-40.24,yaw=dir>0?0:N
     for(const dx of [-15.5,-12.5,-9.5,-6.5,-3.5,3.5,6.5,9.5,12.5,15.5]){
      const x=cx+dx
      // Rusted square collars where the fixed panel meets its stile, off the moving leaf.
      for(const side of [-1,1]){
        box(x+side*1.275,.206,z,.079,.265,.064,0x454d4b)
        box(x+side*1.275,1.68,z,.076,.114,.062,0x677374)
      }
      // Original upper/lower number plates remain exposed.
      if(dx===-3.5||dx===12.5){
        for(const tier of [0,3.6]){
         const h=tier+2.845
         box(x,h,z+dir*.066,1.16,.155,.153,0x454d4d)
         box(x,h-.033,z+dir*.148,1.048,.062,.022,cx<0?0xfddda2:0xa8cad2,0,0,0,.83)
         for(const d of [-.43,0,.43])box(x+d,h,z+dir*.166,.026,.132,.028,0x313b39)
        }
      }
     }
   }
   // Near-side walls at each block end. Keep the upper checkpoint and gallery clearance.
   const C=cx<0
   for(const x of [cx-19.85,cx+19.85]){
     const yaw=x<cx?E:W
     placard(C?'C':'D',x,2.38,-49.59,2.43,1.22,yaw,.52)
     placard(C?'CU':'DU',x,5.55,-49.59,2.43,1.22,yaw,.52)
   }
 }
 area('common rooms',24)
 // At each dayroom corner a different interruption. Stools, furniture,
 // search markers, missing seats and the host's overturned items stay intact.
 for(const [x,z] of [[-60.8,-52.6],[-54,-45],[-40.8,-46.4],[52.2,-52],[40,-46.6],[50.2,-44.2]]){
   box(x,.746,z,1.547,.068,.722,0x778283)
   for(const s of [-1,1]){
    box(x,.731,z+s*.358,1.491,.029,.025,0x455150)
    box(x+s*.731,.66,z,.05,.147,.649,0x546465)
   }
 }
 function game(x,z,n){
   const s=.064
   box(x,.802,z,.565,.037,.565,0x5e3a29)
   lay('checkers',x,.822,z,.56,.56)
   const pieces=[[0,1],[1,2],[2,1],[2,3],[4,3],[5,2],[6,1],[7,0],[0,7],[1,4],[2,5],[3,4],[4,7],[4,5],[6,7],[7,6]]
   pieces.forEach(([i,j],l)=>{
      if(n&&l%3===0)return
      cyl(x+(i-3.5)*s,.834,z+(j-3.5)*s,.025,.022,l<8?0xa33923:0xe6c993)
   })
   for(let i=0;i<4;i++)cyl(x+.376,.797+.022*i,z-.16,.025,.022,0xaa3b25)
 }
 game(-54.116,-45,0)
 game(52.13,-51.992,1)
 lay('press',-60.72,.786,-52.625,.432,.522,-.121)
 lay('letter',-40.74,.786,-46.42,.221,.289,.179)
 lay('card2',-40.86,.789,-46.26,.133,.116,-.045)
 lay('press',40.157,.786,-46.604,.391,.536,3.085)
 for(const [x,z] of [[-41.6,-50.2],[41.4,-50]]){
   box(x,.993,z,2.954,.073,.778,0x806449)
   for(const sign of [-1,1]){
    const yaw=sign<0?N:S
    face('cam'+(x<0?0:2),x-.7,1.183,z+sign*.036,.337,.227,yaw,.654)
    box(x,.803,z+sign*.331,2.751,.076,.031,0x394f50)
    box(x,.228,z+sign*.331,2.751,.061,.031,0x394f50)
   }
   lay('stock',x+.072,1.034,z,.38,.415,.073)
   box(x+.305,1.042,z,.013,.017,.228,0x671b16,.17)
   box(x+.62,1.087,z,.395,.11,.296,0x735344)
   lay('duty',x+.62,1.145,z,.356,.266,N)
   for(let i=0;i<4;i++)box(x+.624,1.051+i*.022,z+.151,.34,.012,.009,0xcdbca1)
   cyl(x-1.158,1.114,z,.08,.168,x<0?0xb5bab4:0x879275)
   cyl(x-1.158,1.201,z,.071,.006,0x322919)
   ring(x-1.256,1.114,z,.052,0xb9baac)
 }
 area('control bridge',35)
 // The original four stand-alone screens receive mounts and different channel faces.
 for(let i=0;i<4;i++){
  const x=-5.5+i*1.1
  box(x,4.55,-44.885,.075,.35,.092,0x313d3b)
  box(x,4.4,-44.73,.39,.05,.265,0x36423e)
  face('cam'+i,x,4.85,-44.749,.693,.389,0,.687)
  box(x+.315,4.644,-44.746,.031,.012,.011,i===3?0xf88b45:0x9df8bb,0,0,0,1.01)
  box(x,4.409,-44.32,.633,.065,.288,0x253237,0,.075)
  for(let j=0;j<6;j++)box(x-.249+j*.094,4.45,-44.31,.048,.03,.062,j===i?0xe3a354:0x657575)
 }
 face('hatch',1.83,4.272,-44.119,5.91,.056,0,.26)
 face('seal',2,3.978,-44.115,.49,.49,0,.31)
 for(const x of [-1,4.61]){
  box(x,4.42,-44.65,.18,.08,.18,0x2d3631)
  cyl(x,4.507,-44.65,.058,.123,0xe3973a,0,0,0,.56)
 }
 clusterAt(c,'Control • night log',[
  {key:'phone',x:-.52,y:4.375,z:-44.44,scale:.91},
  {key:'files',x:3.81,y:4.375,z:-44.51,scale:.93},
  {key:'radio',x:.46,y:4.375,z:-44.58,scale:.85},
  {key:'papers',x:1.6,y:4.375,z:-44.47,scale:.76},
  {key:'mug',x:2.24,y:4.375,z:-44.35,scale:.9}
 ],[[0,5.6,-44.1,cool,.18,5]])
 // Floor-mounted bridge edge strips stop at the original glass and door thresholds.
 for(const s of [-1,1])for(const z of [-42.21,-39.89]){
   box(s*17.05,3.606,z,17.55,.008,.042,0xc89747)
 }
}

