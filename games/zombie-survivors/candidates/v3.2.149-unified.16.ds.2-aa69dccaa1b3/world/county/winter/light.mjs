// 8 by 8 parcels, three heights per parcel, one filtered sample. Bake
// shadows and room splash offline from rendering, never allocate lights.
export function roomField(T,sites,place){
 const N=1024,S=128,A=new Uint8Array(N*N*4).fill(118)
 let fixtures=0
 for(const s of sites){
  const {h,i,rooms,plan}=s
  const index=i+1,left=index%8*S,up=Math.floor(index/8)*S
  const sx=120/h.w,sz=120/h.d
  const stamp=(x,y,z,rx,rz,power,round=true)=>{
   const k=y-h.y<-.6?0:y-h.y>1.4?2:1
   const cx=S/2+(x-h.x)*sx,cz=S/2+(z-h.z)*sz
   const w=Math.max(rx*sx,1),d=Math.max(rz*sz,1)
   for(let v=Math.max(0,Math.floor(cz-d));v<Math.min(S,cz+d);v++)
    for(let u=Math.max(0,Math.floor(cx-w));u<Math.min(S,cx+w);u++){
     const dx=Math.abs((u+.5-cx)/w),dz=Math.abs((v+.5-cz)/d)
     const r=round?dx*dx+dz*dz:Math.max(dx**4,dz**4)
     if(r>=1)continue
     const id=((up+v)*N+left+u)*4+k
     A[id]=Math.max(10,Math.min(255,A[id]+power*(1-r)**2))
    }
  }
  s.fixtures=[]
  // Fixtures must terminate against an actual slab or sloped roof.
  const ceiling=(x,y,z)=>{
   const covers=(plan?.boxes||[]).filter(b=>['floor','ceiling'].includes(b.kind)&&b.minY>y+2.4&&x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ)
   if(covers.length)return Math.min(...covers.map(b=>b.minY))
   if(s.legacy)return h.y+(h.id==='refuge'?2.88:2.85)
   return null
  }
  const add=(x,y,z,style,lit,radius)=>{
   const top=ceiling(x,y,z)
   if(!top||top-y>5.2||s.fixtures.some(f=>Math.hypot(f.x-x,f.z-z,f.y-y)<1.9))return
   s.fixtures.push({x,y,z,top,style,lit})
   if(lit)stamp(x,y,z,radius,radius,103)
   fixtures++
  }
  if(s.skinId===0)continue
  if(s.legacy)add(h.x,h.y,h.z,'cage',true,3.9)
  for(const [j,fit] of rooms.entries()){
   const {room,props,bounds:b}=fit,level=room.y
   const w=b.maxX-b.minX,d=b.maxZ-b.minZ
   const service=/work|equipment|utility|store|stock|garage|storage|apparatus|garage/.test(room.name)
   const style=service||['market','garage','clinic','fire'].includes(h.id)?'strip':
     ['bank','townhall','post','station'].includes(h.id)?'globe':h.id==='diner'?'chrome':'shade'
   let x=(b.maxX+b.minX)/2,z=(b.maxZ+b.minZ)/2
   if(w>1.8&&d>1.8&&!/landing|public hall|stairs/.test(room.name)&&s.skinId){
    if(h.id==='diner'&&j===0){for(const tx of [20.4,23.4])add(tx,level,-10.3,'chrome',true,2.6)}
    else if(h.id==='chapel'&&level>h.y-1){/* ridge beams carry the pendant row */}
    else if(w>6.5&&d>6.5){
     for(const a of [-1,1])add(x+a*w*.23,level,z,style,a<0||j%2,4)
    }else add(x,level,z,style,(i+j)%4!==0||j===0,Math.min(4.2,Math.max(w,d)*.9))
   }
   for(const p of props){
    if(!p.solid||!p.bounds)continue
    const b=p.bounds
    stamp(p.x,p.y,p.z,(b.maxX-b.minX)*.72+.26,(b.maxZ-b.minZ)*.72+.26,-83,false)
   }
  }
  if(h.id==='chapel')for(const z of [-21,-26,-31])stamp(71,h.y,z,3.1,3.3,84)
  for(const w of s.windows)if(!w.fixed)stamp(w.x,w.y-.9,w.z,2.55,2.55,45)
  for(const p of place.props)if(p.building===h.id&&p.w&&p.d)stamp(p.x,p.floorY??h.y,p.z,p.w*.7+.3,p.d*.7+.3,-77,false)
  for(const b of plan?.boxes||[]){
   if(!['wall','prop','search'].includes(b.kind))continue
   if(b.minY>h.y+s.top-.2||b.maxY-b.minY<.35)continue
   const wall=b.kind==='wall'
   stamp((b.minX+b.maxX)/2,b.minY,(b.minZ+b.maxZ)/2,(b.maxX-b.minX)*.53+.29,(b.maxZ-b.minZ)*.53+.29,wall?-48:-75,false)
  }
 }
 const t=new T.DataTexture(A,N,N,T.RGBAFormat)
 t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;t.name='Room light and contact'
 return {t,fixtures}
}
