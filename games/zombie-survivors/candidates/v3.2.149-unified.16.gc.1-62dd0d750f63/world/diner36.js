// Nite Owl's service island. Reuse the room's material atlas and batch.
// Dress only the face, ends and rolled lip of the S81 counter.
export function island36(B,{X:x,Z:z,lo:y,hi:t,W:w,L:d}){
 const red=0x76372a,inset=0x994236,nickel=0xb7aba0,black=0x2c2c2a,butter=0xe2c288
 const face=z-d/2
 const box=(u,h,v,a,b,c,k,color,opts)=>B.box(x+u,y+h,face+v,a,b,c,k,color,opts)
 box(0,.519,-.008,w+.025,1.031,.028,'enamel',red)
 for(const s of [-1,1]){
  box(s*(w/2+.01),.516,d/2-.005,.029,1.031,d+.033,'enamel',red)
  box(s*(w/2+.023),.54,d/2-.005,.018,.66,d-.119,'enamel',inset)
  for(const k of [.16,.89,.962])box(s*(w/2+.032),k,d/2,.018,.037,d+.061,'tin',nickel)
 }
 box(0,.062,-.027,w+.055,.12,.018,'coach',black)
 for(const h of [.16,.89,.962])box(0,h,-.026,w+.06,.037,.028,'tin',nickel)
 for(let j=-2;j<=2;j++){
  const u=j*1.024
  box(u,.52,-.027,.984,.656,.018,'enamel',inset)
  for(const s of [-1,1]){
   box(u+.487*s,.52,-.038,.019,.662,.013,'tin',nickel)
   if(j===0)continue
   box(u+s*.123,.535,-.04,.219,.012,.012,'coach',butter)
  }
  const diamond=(a,v,col)=>box(u,.535,v,a,a,.014,'coach',col,{rot:[0,0,Math.PI/4]})
  diamond(j?.081:.318,-.051,butter)
  if(!j){diamond(.248,-.066,red);diamond(.109,-.081,butter)}
 }
 B.box(x,t-.018,z-.006,w+.087,.049,d+.079,'tin',nickel)
 B.box(x,t+.006,z-.006,w+.07,.009,d+.064,'enamel',0xb4a489)
}
