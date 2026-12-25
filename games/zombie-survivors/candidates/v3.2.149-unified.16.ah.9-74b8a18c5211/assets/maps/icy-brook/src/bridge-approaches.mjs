import {crossings,creekX,terrainBed} from './land.mjs';

const heads=crossings.filter(c=>c.span).map(c=>({x:creekX(c.z),z:c.z,half:c.half,halfSpan:c.span/2}));

export function nearBridgeApproach(x,z){
 for(const crossing of heads){
  if(Math.abs(z-crossing.z)>crossing.half+4.5)continue;
  const along=Math.abs(x-crossing.x)-crossing.halfSpan;
  if(along>=-3.5&&along<=6)return true;
 }
 return false;
}
// Split the coarse snow grid only at the four headwalls. Share the new edge
// vertices between adjoining cells, and keep the perimeter on the coarse mesh.
export function finishBridgeCells(cells,count,pos,indices,colors,uv){
 const cache=new Map(),sub=3;
 for(const k of cells){
  const nw=k-count-1,ne=k-count,sw=k-1,se=k,ids=[];
  for(let j=0;j<=sub;j++)for(let i=0;i<=sub;i++){
   const u=i/sub,v=j/sub;
   if((i===0||i===sub)&&(j===0||j===sub)){
    ids.push(j===0?(i===0?nw:ne):(i===0?sw:se));continue;
   }
   const key=(Math.floor(nw/count)*sub+j)*(count*sub+1)+(nw%count)*sub+i;
   let id=cache.get(key);
   if(id===undefined){
    const x=pos[nw*3]+(pos[ne*3]-pos[nw*3])*u;
    const z=pos[nw*3+2]+(pos[sw*3+2]-pos[nw*3+2])*v;
    const mix=(array,offset)=>array[nw*3+offset]*(1-u)*(1-v)+array[ne*3+offset]*u*(1-v)+array[sw*3+offset]*(1-u)*v+array[se*3+offset]*u*v;
    const perimeter=(i===0&&!cells.has(k-1))||(i===sub&&!cells.has(k+1))||
                    (j===0&&!cells.has(k-count))||(j===sub&&!cells.has(k+count));
    id=pos.length/3;cache.set(key,id);
    pos.push(x,perimeter?mix(pos,1):terrainBed(x,z),z);
    colors.push(mix(colors,0),mix(colors,1),mix(colors,2));uv.push(x/6,z/6);
   }
   ids.push(id);
  }
  for(let j=1;j<=sub;j++)for(let i=1;i<=sub;i++){
   const q=j*(sub+1)+i,a=ids[q-sub-2],b=ids[q-1],c=ids[q-sub-1],d=ids[q];
   indices.push(a,b,c,c,b,d);
  }
 }
}
