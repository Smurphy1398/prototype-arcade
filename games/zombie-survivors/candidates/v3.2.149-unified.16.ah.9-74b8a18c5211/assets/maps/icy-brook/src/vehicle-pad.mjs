import {ground} from './land.mjs';
// Four measured v0.3 estate tire contacts in GLB metres; +Z is the vehicle nose.
export function estatePad(x,z,yaw,scale,surfaceLift){
 const contacts=[];
 for(const axle of [-1.42,1.40])for(const side of [-.86,.86]){
  const dx=scale*(Math.cos(yaw)*side+Math.sin(yaw)*axle),dz=scale*(-Math.sin(yaw)*side+Math.cos(yaw)*axle);
  contacts.push({dx,dz,y:ground(x+dx,z+dz)+surfaceLift});
 }
 const [a,b,c,d]=contacts;
 const crossRise=((b.y-a.y)+(d.y-c.y))/(2*1.72*scale);
 const foreRise=((c.y-a.y)+(d.y-b.y))/(2*2.82*scale);
 const dx=crossRise*Math.cos(yaw)+foreRise*Math.sin(yaw),dz=-crossRise*Math.sin(yaw)+foreRise*Math.cos(yaw);
 const origin=contacts.reduce((acc,p)=>acc+p.y-p.dx*dx-p.dz*dz,0)/4-.006*scale,mag=Math.hypot(dx,1,dz);
 return {x,y:origin,z,normal:[-dx/mag,1/mag,-dz/mag],contacts,residual:Math.max(...contacts.map(p=>Math.abs(p.y-(origin+.006*scale+dx*p.dx+dz*p.dz))))};
}