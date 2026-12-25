import {WORLD,roads,ground,creekX,riverWidth,structures,crossings,houseById,countyExit} from './land.mjs';
import {siteLocation} from './survival.mjs';
const major=['lodge','cabin','garage','lookout'];
export function drawChart(canvas,game,printSize=null){
 const dpr=printSize?1:Math.min(devicePixelRatio||1,1.6),w=printSize?.width||Math.max(10,canvas.clientWidth),h=printSize?.height||Math.max(10,canvas.clientHeight);
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 const c=canvas.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
 const s=Math.min((w-30)/172,(h-25)/150),left=w*.5-s*.5,top=h*.5;
 const p=(x,z)=>[left+x*s,top+z*s];const line=(points,col,width,dash=[])=>{c.strokeStyle=col;c.lineWidth=width;c.setLineDash(dash);c.beginPath();for(let i=0;i<points.length;i++)c[i?'lineTo':'moveTo'](...points[i]);c.stroke();c.setLineDash([])};
 const fillRect=(x,z,ww,hh,col)=>{c.fillStyle=col;const a=p(x,z);c.fillRect(a[0],a[1],ww*s,hh*s)};
 c.save();const corner=p(-84,-73);c.beginPath();c.rect(corner[0],corner[1],168*s,146*s);c.clip();
 fillRect(-84,-73,168,146,'#dedfc9');
 const contours=[1.5,3,4.5,6,7.5,9,10.5];const step=4;
 for(let z=-74;z<74;z+=step)for(let x=-84;x<84;x+=step){
  const pts=[[x,z],[x+step,z],[x+step,z+step],[x,z+step]],ys=pts.map(a=>ground(...a));const mid=ys.reduce((a,b)=>a+b)/4;
  if(mid>5.5){const a=Math.min(0.12,(mid-5)/50);fillRect(x,z,step+.02,step+.02,'rgba(108,134,95,'+a+')')}
  for(const level of contours){const hits=[];for(let k=0;k<4;k++){const j=(k+1)%4;if((ys[k]<level)===(ys[j]<level))continue;const t=(level-ys[k])/(ys[j]-ys[k]);hits.push(p(pts[k][0]+(pts[j][0]-pts[k][0])*t,pts[k][1]+(pts[j][1]-pts[k][1])*t))}
   if(hits.length>=2)line(hits.slice(0,2),'rgba(129,145,108,.55)',Math.max(.55,s*.16));
  }
 }
 const river=[];for(let z=-76;z<77;z+=2)river.push(p(creekX(z)-riverWidth(z),z));for(let z=76;z>-77;z-=2)river.push(p(creekX(z)+riverWidth(z),z));
 c.fillStyle='#90adb1';c.beginPath();river.forEach((v,i)=>c[i?'lineTo':'moveTo'](...v));c.closePath();c.fill();
 for(const r of roads){
  const pts=r.path.map(a=>p(...a));if(r.kind==='walk'){line(pts,'#abb09a',Math.max(.7,s*.28));continue}
  if(r.kind==='street'){line(pts,'#958f78',Math.max(2,r.width*s*.55));line(pts,'#e4d9b9',Math.max(1,r.width*s*.55-1.9))}
  else line(pts,'#75876a',Math.max(1.1,s*.39),[s*.8,s*.8]);
 }
 for(const b of structures){
  fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d,major.includes(b.id)?'#7e7861':'#999781');
 }
 const label=(txt,x,z,size=10,col='#53674f',italic=false)=>{
  const a=p(x,z);c.font=(italic?'italic ':'')+size+'px Georgia';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#dde0cb';c.lineJoin='round';c.strokeText(txt,...a);c.fillStyle=col;c.fillText(txt,...a);
 };
 label('Sawyer Wood',-57,-58,Math.max(10,s*3.4),'#617557',true);label('Pine Lane',-48,4,Math.max(9,s*2.7));
 label('Sugarhouse',-33,-34.5,Math.max(8,s*2.2));label('Bell Square',39,-22,Math.max(10,s*3.1),'#6d7158',true);label('Frost Farm',-50,67,Math.max(9,s*2.7));label('Lampwick Bend',29,55,Math.max(9,s*2.7),'#617557',true);
 for(const b of crossings){line([p(creekX(b.z)-5,b.z),p(creekX(b.z)+5,b.z)],'#6f7566',b.id==='county'?3:1.5,b.id==='ford'?[2,2]:[])}
 for(const [id,site] of Object.entries(siteLocation)){
  const focused=game.goal===id,done=(id==='fuel'||id==='fuse')&&game.inventory[id]||id==='relay'&&game.relay;
  const [u,v]=p(site.x,site.z);c.beginPath();c.arc(u,v,focused?6:4,0,Math.PI*2);c.fillStyle=done?'#808f76':focused?'#a35a3c':'#536d60';c.fill();c.lineWidth=1.4;c.strokeStyle='#f5ead3';c.stroke();
  label(site.title,site.x,site.z+9,Math.max(9,s*2.6),'#5e5744');
 }
 // The field copy ties the two ends of the county radio route to their actual sites.
 const refuge=houseById.refuge,[rx,rz]=p(refuge.x,refuge.z);
 c.fillStyle='#435d51';c.fillRect(rx-5,rz-1.5,10,3);c.fillRect(rx-1.5,rz-5,3,10);
 line([p(refuge.x-1,refuge.z),p(-61,46)],'#57644c',1);
 label('Orchard Refuge',-64,50,Math.max(9,s*2.5),'#415b50');
 const [ex,ez]=p(countyExit.cx,countyExit.cz);
 c.strokeStyle='#865e43';c.lineWidth=2;c.beginPath();c.arc(ex,ez,4,0,Math.PI*2);c.stroke();
 label('East Evac',69,6,Math.max(9,s*2.5),'#77533d');
 if(game.looted.has('storm-lamps')){
  for(const [id,name] of [['maple','22 Pine'],['juniper','14 Pine'],['farm','Frost']]){
   const house=houseById[id],lit=game.looted.has('light-'+id),[x,y]=p(house.x,house.z);c.fillStyle=lit?'#d79d4e':'#5f7068';c.fillRect(x-3,y-3,6,6);
   c.strokeStyle='#f3e9c3';c.strokeRect(x-3,y-3,6,6);label(name,house.x,house.z-5.6,Math.max(8,s*2.2))
  }
 }
 if(game.player){const [ux,vz]=p(game.player.x,game.player.z);
 c.beginPath();c.arc(ux,vz,6,0,Math.PI*2);c.fillStyle='#a4422e';c.fill();c.lineWidth=2;c.strokeStyle='#fff0d2';c.stroke()}
 c.restore();
 c.fillStyle='#536951';c.textAlign='left';c.font='bold 11px Arial';c.fillText('N',8,18);line([[12,22],[12,40]],'#536951',1.3);line([[8,28],[12,22],[16,28]],'#536951',1.3);
}
