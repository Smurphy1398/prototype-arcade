const wallHeights={chapel:4.65,lodge:3.65,garage:3.60,store:3.90,relay:2.85};
export function buildingHeight(building){return wallHeights[building.type]??3.12}

// Facades and the sight model consume identical opening bounds in metres.
export function facadeOpenings(h,start,end,gate=null){
 const shop=['diner','garage','store'].includes(h.type);
 const spans=gate?[[start+.48,gate.x-gate.w/2-.365],[gate.x+gate.w/2+.365,end-.48]]:[[start+.55,end-.55]];
 const openings=gate?[{l:gate.x-gate.w/2,r:gate.x+gate.w/2,lo:h.y+.06,hi:h.y+2.32,door:true}]:[];
 for(const [left,right] of spans){
  const width=right-left;
  if(width<1.15)continue;
  if(h.type==='garage'&&gate&&width>3.5){
   openings.push({l:left+.10,r:right-.10,lo:h.y+.12,hi:h.y+2.66,shutter:true});
   continue;
  }
  const count=gate?(width>5.2?2:1):Math.max(1,Math.floor(width/3.9));
  const span=Math.min(width/count-.4,shop&&gate?3.2:1.64);
  if(span<.65)continue;
  for(let i=0;i<count;i++){
   const mid=left+width*(i+.5)/count;
   openings.push({l:mid-span/2,r:mid+span/2,lo:h.y+(shop?.77:1.03),hi:h.y+(shop?2.34:2.15)});
  }
 }
 return openings.sort((a,b)=>a.l-b.l);
}