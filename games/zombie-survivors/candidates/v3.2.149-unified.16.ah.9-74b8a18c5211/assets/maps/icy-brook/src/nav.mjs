import {WORLD,inRiver,clamp,ground} from './land.mjs';
import {solids,doors} from './place.mjs';
const cell=3.0,buckets=new Map();
const bucketKey=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
for(const r of solids){
 for(let x=Math.floor((r.x-r.w/2-.65)/cell);x<=Math.floor((r.x+r.w/2+.65)/cell);x++)
  for(let z=Math.floor((r.z-r.d/2-.65)/cell);z<=Math.floor((r.z+r.d/2+.65)/cell);z++){
   const key=x+','+z;if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(r);
  }
}
const signedRect=(x,z,r,rad)=>{const dx=Math.max(0,Math.abs(x-r.x)-r.w/2),dz=Math.max(0,Math.abs(z-r.z)-r.d/2);return dx*dx+dz*dz<rad*rad};
const doorList=Object.values(doors);
export function blockingDoor(x,z,open,radius=.34){return doorList.find(r=>!open.has(r.id)&&signedRect(x,z,r,radius))}
export function passable(x,z,r=.34,open=null){
 if(!Number.isFinite(x+z)||x<WORLD.minX+.6||x>WORLD.maxX-.6||z<WORLD.minZ+.6||z>WORLD.maxZ-.6||inRiver(x,z))return false;
 for(const rect of buckets.get(bucketKey(x,z))||[]){if(signedRect(x,z,rect,r))return false}
 return !open||!blockingDoor(x,z,open,r);
}
export function clearLine(a,b,open=null,r=.33){
 const dx=b.x-a.x,dz=b.z-a.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.3));
 for(let i=1;i<=n;i++)if(!passable(a.x+dx*i/n,a.z+dz*i/n,r,open))return false;
 return true;
}
// Visibility is a height-aware segment. Weak ice prevents walking, but does not stop a line of sight.
export function clearSight(a,b,open,fromY=ground(a.x,a.z)+1.48,toY=ground(b.x,b.z)+1.27,throughGlass=true){
 const dx=b.x-a.x,dz=b.z-a.z,dy=toY-fromY,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.27));
 for(let j=1;j<=n;j++){
  const t=j/n,x=a.x+dx*t,z=a.z+dz*t,y=fromY+dy*t,gy=ground(x,z);
  if(y<gy+.035)return false;
  for(const rect of buckets.get(bucketKey(x,z))||[]){
   if(y>gy+(rect.h??3.3)||!signedRect(x,z,rect,.035))continue;
   if(throughGlass&&rect.windows){
    const horizontal=rect.axis==='x'?x:z;
    if(rect.windows.some(o=>horizontal>o.l+.09&&horizontal<o.r-.09&&y>o.lo+.085&&y<o.hi-.085&&Math.abs(horizontal-(o.l+o.r)/2)>.075&&Math.abs(y-(o.lo+(o.hi-o.lo)*.55+.0285))>.056))continue;
   }
   return false;
  }
  if(y<gy+2.29&&blockingDoor(x,z,open,.035))return false;
 }
 return true;
}
function canApproach(x,z,actor,others,clearance){
 if(!others)return true;
 for(const other of others){
  if(other===actor||Math.abs(x-other.x)>=clearance||Math.abs(z-other.z)>=clearance)continue;
  const proposed=(x-other.x)**2+(z-other.z)**2;
  if(proposed<clearance*clearance&&proposed+1e-9<(actor.x-other.x)**2+(actor.z-other.z)**2)return false;
 }
 return true;
}
export function moveActor(a,dx,dz,open,r=.34,others=null,clearance=.61){
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.2));dx/=steps;dz/=steps;
 for(let i=0;i<steps;i++){
  if(dx&&passable(a.x+dx,a.z,r,open)&&canApproach(a.x+dx,a.z,a,others,clearance))a.x+=dx;
  if(dz&&passable(a.x,a.z+dz,r,open)&&canApproach(a.x,a.z+dz,a,others,clearance))a.z+=dz;
 }
}
// At a tree or door jamb, reaching the waypoint tolerance alone cannot authorize cutting its corner.
export function advancePath(actor,path,tolerance,radius=.34){
 while(path.length>1&&Math.hypot(actor.x-path[0].x,actor.z-path[0].z)<tolerance&&clearLine(actor,path[1],null,radius))path.shift();
 if(path.length===1&&Math.hypot(actor.x-path[0].x,actor.z-path[0].z)<Math.min(tolerance,.19))path.shift();
}
const step=.85,nx=Math.ceil((WORLD.maxX-WORLD.minX)/step)+1,nz=Math.ceil((WORLD.maxZ-WORLD.minZ)/step)+1;
const grid=new Uint8Array(nx*nz);
const point=id=>({x:WORLD.minX+(id%nx)*step,z:WORLD.minZ+Math.floor(id/nx)*step});
for(let i=0;i<grid.length;i++){const p=point(i);grid[i]=Number(passable(p.x,p.z,.37));}
const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
const edgeMask=new Uint8Array(grid.length);
for(let id=0;id<grid.length;id++){
 if(!grid[id])continue;
 const p=point(id);
 for(let k=0;k<8;k++){
  const [dx,dz]=dirs[k],j=id+dz*nx+dx;if(!grid[j])continue;
  if(k>=4&&(!grid[id+dx]||!grid[id+dz*nx]))continue;
  // Thin building walls can sit between two free cells.
  if(!passable(p.x+dx*step/2,p.z+dz*step/2,.37))continue;
  edgeMask[id]|=1<<k;
 }
}
function nearest(p){
 const gx=clamp(Math.round((p.x-WORLD.minX)/step),0,nx-1),gz=clamp(Math.round((p.z-WORLD.minZ)/step),0,nz-1);
 let best=-1,err=Infinity;
 for(let ring=0;ring<5;ring++){
  for(let dz=-ring;dz<=ring;dz++)for(let dx=-ring;dx<=ring;dx++){
   if(Math.max(Math.abs(dx),Math.abs(dz))!==ring)continue;
   const x=gx+dx,z=gz+dz;if(x<0||x>=nx||z<0||z>=nz)continue;
   const id=z*nx+x;if(!grid[id])continue;const n=point(id),score=(p.x-n.x)**2+(p.z-n.z)**2;
   if(score<err&&clearLine(p,n,null,.31)){best=id;err=score}
  }
  if(best>=0)break;
 }
 return best;
}
const from=new Int32Array(grid.length),score=new Float64Array(grid.length),seen=new Uint32Array(grid.length),closed=new Uint32Array(grid.length);let iteration=0;
function push(heap,id,f){let i=heap.length;heap.push([id,f]);while(i>0){const parent=(i-1)>>1;if(heap[parent][1]<=f)break;heap[i]=heap[parent];i=parent;}heap[i]=[id,f]}
function pop(heap){const first=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1][1]<heap[j][1])j++;if(heap[j][1]>=last[1])break;heap[i]=heap[j];i=j;}heap[i]=last;}return first[0]}
export function findPath(a,b){
 if(clearLine(a,b,null,.37))return [{x:b.x,z:b.z}];
 const start=nearest(a),goal=nearest(b);if(start<0||goal<0)return [];
 const run=++iteration;const heap=[],gx=goal%nx,gz=Math.floor(goal/nx);
 seen[start]=run;score[start]=0;from[start]=-1;push(heap,start,0);
 while(heap.length){
  const id=pop(heap);if(closed[id]===run)continue;
  if(id===goal){
   const path=[];for(let p=id;p!==-1;p=from[p])path.push(point(p));path.reverse();
   path.push({x:b.x,z:b.z});const out=[];let anchor=a;
   for(let i=0;i<path.length;){let j=i;while(j+1<path.length&&j-i<11&&clearLine(anchor,path[j+1],null,.37))j++;out.push(path[j]);anchor=path[j];i=j+1;}return out;
  }
  closed[id]=run;
  for(let k=0;k<8;k++){
   if(!(edgeMask[id]&(1<<k)))continue;
   const [dx,dz]=dirs[k],j=id+dx+dz*nx;if(closed[j]===run)continue;
   const g=score[id]+(k<4?1:Math.SQRT2);
   if(seen[j]===run&&score[j]<=g)continue;
   seen[j]=run;score[j]=g;from[j]=id;
   const xx=Math.abs(j%nx-gx),zz=Math.abs(Math.floor(j/nx)-gz);
   push(heap,j,g+Math.max(xx,zz)+.41421356*Math.min(xx,zz));
  }
 }
 return [];
}
export const navSummary=()=>({cellMetres:step,columns:nx,rows:nz,walkable:grid.reduce((a,b)=>a+b,0)});
