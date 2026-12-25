import {rng} from './land.mjs';

// A seamless sheet of cloudy ice. All off-edge marks repeat on their opposite edge.
export function iceTexture(T){
 const c=document.createElement('canvas'),size=512;
 c.width=c.height=size;
 const g=c.getContext('2d'),random=rng(19441224);
 g.fillStyle='#e1ebed';g.fillRect(0,0,size,size);
 function wrapped(x,y,draw){
  for(const dx of [-size,0,size])for(const dy of [-size,0,size])draw(x+dx,y+dy);
 }
 for(let i=0;i<120;i++){
  const x=random()*size,y=random()*size,r=9+random()*38;
  wrapped(x,y,(cx,cy)=>{
   const m=g.createRadialGradient(cx,cy,0,cx,cy,r);
   m.addColorStop(0,i%3?'rgba(127,164,179,.17)':'rgba(250,251,239,.57)');m.addColorStop(1,'rgba(234,243,242,0)');
   g.fillStyle=m;g.fillRect(cx-r,cy-r,r*2,r*2);
  });
 }
 for(let i=0;i<92;i++){
  const x=random()*size,y=random()*size,angle=random()*6.28;
  const length=4+random()**2*78,dx=Math.cos(angle)*length,dy=Math.sin(angle)*length;
  const bends=Array.from({length:5},(_,j)=>[(j+1)*dx/5+(random()-.5)*length*.08,(j+1)*dy/5+(random()-.5)*length*.08]);
  wrapped(x,y,(cx,cy)=>{
   g.beginPath();g.moveTo(cx,cy);for(const [lx,ly] of bends)g.lineTo(cx+lx,cy+ly);
   g.lineWidth=i%9===0?1.15:.60;g.strokeStyle=i%3?'rgba(83,128,146,.32)':'rgba(255,255,248,.83)';g.stroke();
   if(i%6===0){const [lx,ly]=bends[2];g.beginPath();g.moveTo(cx+lx,cy+ly);g.lineTo(cx+lx+dx*.21-dy*.14,cy+ly+dy*.21+dx*.14);g.stroke()}
  });
 }
 for(let i=0;i<65;i++){
  const x=random()*size,y=random()*size;
  for(let j=0;j<5;j++){
   const px=x+(random()-.5)*13,py=y+(random()-.5)*13,r=.55+random()*1.25;
   wrapped(px,py,(cx,cy)=>{g.beginPath();g.ellipse(cx,cy,r*1.45,r,-.28,0,2*Math.PI);g.fillStyle='rgba(251,255,247,.66)';g.fill()});
  }
 }
 const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;map.wrapS=map.wrapT=T.RepeatWrapping;return map;
}