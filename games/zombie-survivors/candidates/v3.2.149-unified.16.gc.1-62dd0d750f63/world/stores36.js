// Finishes for plain meshBox stock. Use the six faces already being drawn.
// One 512-square canvas per participating map. No image loads or extra pass.
function sheets(T){
 const paper=document.createElement('canvas')
 paper.width=paper.height=512
 const g=paper.getContext('2d')
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const frame=(x,y,w,h,c,line=2)=>{g.strokeStyle=c;g.lineWidth=line;g.strokeRect(x,y,w,h)}
 const edge='#23282a',brass='#d5b56b',iron='#899898',glint='#dbe2d8'
 const band=(x,y,w,h,a,b)=>{
  const gr=g.createLinearGradient(x,y,x+w,y)
  gr.addColorStop(0,b);gr.addColorStop(.32,a);gr.addColorStop(1,b)
  rect(x,y,w,h,gr)
 }
 const bolt=(x,y)=>{rect(x-2,y-2,5,5,edge);rect(x-2,y-2,4,3,glint)}
 const wood=(x,y,w,h)=>{
  band(x,y,w,h,'#b47a4b','#815231')
  for(let i=1;i<h;i+=3)rect(x,y+i,w,1,i%5?'#bd825644':'#492d2088')
 }
 // Institutional steel cabinet. Narrow reveal and folded louvers.
 band(0,0,256,256,'#7f9495','#526467')
 frame(6,9,244,228,edge,4)
 rect(5,237,246,14,'#31393a')
 for(const x of [11,130]){
  band(x,12,115,221,'#94a5a1','#647671')
  frame(x,12,114,220,'#b6bcb0')
  rect(x+32,24,48,16,edge);rect(x+35,27,42,10,'#e3d3af')
  rect(x+41,30,28,2,'#6b6353')
  for(const y of [49,56,63,195,202,209]){
   rect(x+22,y,70,4,edge);rect(x+21,y-2,72,2,'#bac7bc')
  }
  const px=x+(x>100?9:91)
  rect(px,102,13,39,edge);band(px+3,105,6,20,glint,iron);bolt(px+6,133)
  for(const y of [40,173])rect(x+(x>100?111:-2),y,5,22,iron)
 }
 // Pantry fitted under the cabin window. Three recessed shelves.
 g.save();g.translate(256,0);wood(0,0,256,256);frame(9,9,238,236,'#68462c',4)
 const labels=['#b45035','#b7c0aa','#d99536','#568487','#d6c397']
 for(let j=0;j<3;j++){
  const y=13+j*77
  rect(15,y,226,71,'#432e22');rect(15,y,226,9,'#32251e')
  for(let i=0;i<7;i++){
   if((i===4&&j===0)||(j===2&&i===1))continue
   const h=32+((17*i+12*j)%25),x=22+i*31,t=y+68-h
   const k=labels[(i+j*2)%5]
   band(x,t,24,h,k,'#6b4734');rect(x,t+7,23,h-14,k)
   rect(x-1,t,26,5,j===1?brass:iron)
   rect(x+3,t+12,18,9,'#e3d5b2');rect(x+6,t+15,11,3,'#685538')
   rect(x,t+h-3,24,3,'#503629')
  }
  rect(14,y+68,228,6,'#bf8b52');rect(14,y+68,228,1,'#ebcb8e')
 }
 g.restore()
 // Field chest and a neutral side panel.
 g.save();g.translate(0,256);wood(0,0,256,256)
 for(let j=0;j<4;j++){
  const y=j*64;rect(0,y+58,256,5,'#35261f');rect(0,y,256,3,'#ce975e')
 }
 for(const x of [18,207]){
  rect(x-2,0,32,256,edge);band(x,0,27,256,iron,'#526060')
  for(const y of [22,44,87,223])bolt(x+14,y)
 }
 rect(99,42,58,60,edge);band(103,45,50,54,brass,'#997343')
 rect(119,69,18,17,edge);rect(116,58,24,13,glint)
 rect(90,133,76,27,edge);rect(94,138,68,12,'#909592')
 g.translate(256,0);band(0,0,256,256,'#829292','#495c5d')
 frame(12,8,232,238,'#384947',4);frame(15,12,226,230,'#96a59c')
 for(const x of [25,230])for(const y of [21,235])bolt(x,y)
 g.restore()
 const t=new T.CanvasTexture(paper)
 // C26 uses linear-output Lambert lighting on these registered boxes.
 // Keep the painted values in the same range as the adjacent wood and files.
 t.encoding=T.LinearEncoding
 t.name='36 stores'
 return t
}
export function dress(c){
 const T=THREE,icy=c.host.id==='icy-brook'
 if(!icy&&c.host.id!=='prison')return
 let atlas
 const fitted=[]
 c.notes.push(['stores36',fitted])
 const fit=obj=>{
  const m=obj.mesh,kind=obj.kind,label=obj.label
  if(!m?.userData?.stockFace36||!m.parent||!m.material?.isMeshLambertMaterial||m.userData.dressed36)return
  const before=m.geometry,mat=m.material,q=obj.searchCollider
  if(!q||!before?.attributes)return
  // A prior UV pass converts boxes to BufferGeometry. The authored blocker
  // survives that conversion and supplies the side lengths in either case.
  const width=q.maxX-q.minX,depth=q.maxZ-q.minZ
  if(!width||!depth||before.attributes.uv?.count!==24||!before.attributes.normal)return
  const geo=before.clone(),{uv,normal}=geo.attributes
  const tile=kind==='shelf'?1:kind==='trunk'?2:0
  for(let k=0;k<uv.count;k++){
   const front=Math.abs(width>depth?normal.getZ(k):normal.getX(k))>.99
   const a=front?tile:3
   uv.setXY(k,((a%2)*256+4+248*uv.getX(k))/512,((1-(a>>1))*256+4+248*uv.getY(k))/512)
  }
  atlas??=sheets(T)
  m.userData.dressed36=true
  const surface=mat.clone(),saved=obj._baseColor,owned=obj._s76l08iMat
  surface.map=atlas
  surface.color.setHex(obj.searched?0x808080:0xfaf8f0)
  const cloned=obj._wn14MatCloned
  obj._wn14MatCloned=true
  obj._s76l08iMat=surface
  obj._baseColor=new T.Color(0xfaf8f0)
  m.material=surface;m.geometry=geo
  fitted.push([label,obj.x,obj.y,obj.z])
  c.own(()=>{
   delete m.userData.dressed36
   if(m.material===surface){m.material=mat;obj._baseColor=saved;obj._wn14MatCloned=cloned}
   if(obj._s76l08iMat===surface)obj._s76l08iMat=owned
   if(m.geometry===geo)m.geometry=before
   geo.dispose();surface.dispose()
  })
 }
 // Some extras are populated by pickContainerRewards after initial setup.
 c.host.dress36=fit
 c.own(()=>{c.host.dress36=null;atlas?.dispose()})
 for(const obj of c.host.containers)fit(obj)
}
