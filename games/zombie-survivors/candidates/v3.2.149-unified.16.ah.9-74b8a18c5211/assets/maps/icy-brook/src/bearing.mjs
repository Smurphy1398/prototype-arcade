const cardinals=['N','NE','E','SE','S','SW','W','NW'];
export function drawBearing(canvas,yaw,player,site){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const scale=Math.min(devicePixelRatio||1,1.7);
 if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)}
 const c=canvas.getContext('2d');c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,w,h);
 const heading=Math.atan2(Math.sin(yaw),-Math.cos(yaw))*180/Math.PI,goal=Math.atan2(site.x-player.x,player.z-site.z)*180/Math.PI;
 const wrap=t=>((t+540)%360)-180,range=120,xx=d=>w*.5+d*w/range;
 c.lineWidth=1;c.textAlign='center';c.textBaseline='top';c.font='600 11px Segoe UI, sans-serif';
 for(let i=0;i<24;i++){
  const deg=i*15,delta=wrap(deg-heading);if(Math.abs(delta)>range/2-2)continue;
  const x=xx(delta),major=i%3===0;c.strokeStyle=major?'#d4ded4':'#8d9d99';c.beginPath();c.moveTo(x,h-6);c.lineTo(x,h-(major?11:8));c.stroke();
  if(major){c.fillStyle='#e7ebdc';c.fillText(cardinals[i/3],x,3)}
 }
 const d=wrap(goal-heading),goalX=Math.min(w-6,Math.max(6,xx(d)));c.fillStyle='#f3be76';c.beginPath();
 if(Math.abs(d)>range*.5){const dir=d<0?-1:1;c.moveTo(goalX+dir*3,h-4);c.lineTo(goalX-dir*2,h-7);c.lineTo(goalX-dir*2,h-1)}
 else{c.moveTo(goalX,h-8);c.lineTo(goalX+3,h-4);c.lineTo(goalX,h);c.lineTo(goalX-3,h-4)}c.closePath();c.fill();
 c.fillStyle='#f7f2df';c.fillRect(w*.5-.65,0,1.3,3);
}