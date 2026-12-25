import {ground,clamp} from './land.mjs';
export const COS=Math.cos(.38),SIN=Math.sin(.38),SKY=.58,UP=Math.sqrt(1-SKY*SKY);
export const iso=(x,z,y=0)=>[COS*x-SIN*z,(SIN*x+COS*z)*SKY-y*UP];
export const depth=(x,z)=>SIN*x+COS*z;
export function worldAt(u,v){
 let low=-2,high=17;
 for(let i=0;i<14;i++){
  const h=(low+high)/2,d=(v+h*UP)/SKY,x=COS*u+SIN*d,z=-SIN*u+COS*d;
  if(h<ground(x,z))low=h;else high=h;
 }
 const d=(v+(low+high)/2*UP)/SKY;return {x:COS*u+SIN*d,z:-SIN*u+COS*d};
}
export const unrotate=(right,down)=>({dx:COS*right+SIN*down,dz:-SIN*right+COS*down});
const colors=new Map();
export function tint(hex,amount){
 amount=Math.round(amount*100)/100;const key=hex+amount;
 if(colors.has(key))return colors.get(key);
 const n=parseInt(hex.slice(1),16),v=[n>>16,(n>>8)&255,n&255].map(c=>Math.round(clamp(c*amount,0,255)));
 const out='rgb('+v.join(',')+')';if(colors.size<12000)colors.set(key,out);return out;
}
export function polygon(c,pts,fill,stroke=null,width=.04){
 c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();
 if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
export function polyline(c,pts,color,width=.055){c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
export function ellipse(c,x,y,rx,ry,color,rot=0){c.fillStyle=color;c.beginPath();c.ellipse(x,y,Math.max(.001,rx),Math.max(.001,ry),rot,0,Math.PI*2);c.fill()}
export function plane(c,x,z,w,d,y,color){polygon(c,[iso(x-w/2,z-d/2,y),iso(x+w/2,z-d/2,y),iso(x+w/2,z+d/2,y),iso(x-w/2,z+d/2,y)],color)}
export function box(c,x,z,w,d,h,y,base,top=null){
 const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2,t=y+h;
 polygon(c,[iso(r,b,y),iso(r,f,y),iso(r,f,t),iso(r,b,t)],tint(base,.78));
 polygon(c,[iso(l,f,y),iso(r,f,y),iso(r,f,t),iso(l,f,t)],base);
 plane(c,x,z,w,d,t,top||tint(base,1.17));
}
export function glow(c,u,v,r,inner,edge){const g=c.createRadialGradient(u,v,0,u,v,r);g.addColorStop(0,inner);g.addColorStop(1,edge);ellipse(c,u,v,r,r,g)}
