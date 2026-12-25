import {buildingHeight,facadeOpenings} from './facade.mjs';
import {structures,houseById,roads,ground,creekX,riverWidth,crossings,reliefOffset,rearEntries,pathDistance,rng,clamp} from './land.mjs';
export const props=[], solids=[], interactions=[];
const add=(type,x,z,w=1,d=1,h=1,options={})=>{const p={id:options.id||'p'+props.length,type,x,z,w,d,h,...options};props.push(p);return p};
function furnishing(h,type,dx,dz,w,d,height,options={}){
 const p=add(type,h.x+dx,h.z+dz,w,d,height,{building:h.id,...options});
 if(options.solid!==false)solids.push({x:p.x,z:p.z,w,d,h:height,id:p.id});return p;
}
function search(h,key,text,dx,dz,loot,style='crate',w=1.35){
 const p=furnishing(h,style,dx,dz,w,.95,1.05,{id:key});
 interactions.push({id:key,x:p.x,z:p.z,building:h.id,label:text,loot,kind:'cache',range:2.05});
}
function doorRect(h){return {x:h.x+h.door,z:h.z+h.d/2,w:2.15,d:.32,id:h.id,building:h.id,side:'south',label:h.name.toLowerCase()}}
export const doors=Object.fromEntries(structures.filter(h=>h.id!=='refuge').map(h=>[h.id,doorRect(h)]));
for(const [id,entry] of Object.entries(rearEntries)){
 if(id==='refuge')doors[id]=doorRect(houseById[id]);
 const h=houseById[id],key=id+'-rear';doors[key]={id:key,building:id,label:entry.label,side:'north',x:h.x+entry.offset,z:h.z-h.d/2,w:entry.width,d:.32};
}
for(const h of structures){
 const left=h.x-h.w/2,right=h.x+h.w/2,top=h.z-h.d/2,bottom=h.z+h.d/2;
 const wallStart=solids.length,gap=doors[h.id];const a=gap.x-gap.w/2,b=gap.x+gap.w/2;
 solids.push({x:left,z:h.z,w:.32,d:h.d,id:h.id+'-w'},{x:right,z:h.z,w:.32,d:h.d,id:h.id+'-e'},
  {x:(left+a)/2,z:bottom,w:a-left,d:.32,id:h.id+'-sw'},
  {x:(right+b)/2,z:bottom,w:right-b,d:.32,id:h.id+'-se'});
 const rear=doors[h.id+'-rear'];if(rear){const lo=rear.x-rear.w/2,hi=rear.x+rear.w/2;solids.push({x:(left+lo)/2,z:top,w:lo-left,d:.32,id:h.id+'-nw'},{x:(right+hi)/2,z:top,w:right-hi,d:.32,id:h.id+'-ne'})}else solids.push({x:h.x,z:top,w:h.w,d:.32,id:h.id+'-n'});
 for(const wall of solids.slice(wallStart)){
  const sideWall=wall.x===left||wall.x===right;wall.axis=sideWall?'z':'x';wall.h=buildingHeight(h);
  const gate=sideWall?null:wall.z===bottom?gap:rear;
  wall.windows=facadeOpenings(h,sideWall?top:left,sideWall?bottom:right,gate).filter(o=>!o.door&&!o.shutter);
 }
}
for(const bridge of crossings.filter(b=>b.id!=='ford'))for(const side of [-1,1]){
 solids.push({x:creekX(bridge.z),z:bridge.z+side*(bridge.half-.21),w:bridge.id==='county'?13.75:11.86,d:.19,h:1.32,id:bridge.id+'-rail-'+side});
}
for(const h of structures.filter(h=>['lodge','home','farm','cabin','chapel','sugar','refuge'].includes(h.type))){
 const isLodge=h.id==='lodge',center=isLodge?h.x:h.x+h.door,width=isLodge?h.w-.45:3.65,depth=isLodge?1.7:1.3;
 for(const side of [-1,1])solids.push({x:center+side*(width/2-.14),z:h.z+h.d/2+depth-.1,w:.19,d:.20,id:h.id+'-porch-'+side});
}
{
 const h=houseById.lodge;
 furnishing(h,'hearth',-4.4,-3.9,2.5,1.4,2.5);furnishing(h,'sofa',-4.5,.1,3.1,1.1,1.1);
 furnishing(h,'rug',-.8,.5,4.2,3.2,.03,{solid:false});furnishing(h,'table',-1.9,.2,1.65,.9,.55);
 const p=furnishing(h,'jukebox',.4,-3.9,1.35,.95,1.95);
 interactions.push({id:'jukebox',kind:'jukebox',x:p.x,z:p.z,building:h.id,label:'Play the lodge jukebox',range:2.35});
 search(h,'lodge-shelf','Check the ranger shelf',5.1,-3.9,{rounds:9,firstaid:1},'shelf',2.2);
 furnishing(h,'boots',5.6,2.2,1,.6,.45,{solid:false});
}
for(const [i,id] of ['maple','juniper','cottage','farm','cabin'].entries()){
 const h=houseById[id],left=-h.w/2+1.35,back=-h.d/2+1.15,right=h.w/2-1.2;
 furnishing(h,'bed',left,back+.35,1.7,2.65,.8,{tint:['#ae8278','#829c9d','#d5ad79','#859682','#9f7770'][i]});
 furnishing(h,'stove',right,back,1,.9,1.5);
 furnishing(h,'rug',-.2,.75,2.6,1.65,.02,{solid:false});furnishing(h,'table',left,1.35,1.6,1,1);
 if(id==='cabin')search(h,'fuse','Search the lineworker’s chest',.15,back,{fuse:1,rounds:4},'toolbox');
 else search(h,id+'-cupboard','Search the kitchen cupboard',.3,back,{rounds:3+i,firstaid:i%2===0?1:0},'shelf',1.75);
}
{
 const h=houseById.diner;
 furnishing(h,'oven',6.51,-2.91,.88,.82,1.08);
 furnishing(h,'counter',3.43,-2.65,4.20,1.05,1.1);
 for(const x of [1.5,3.6,5.7])furnishing(h,'stool',x,-.95,.6,.6,.75);
 for(const x of [-5.6,-2.6]){furnishing(h,'booth',x,-2.7,2.15,1.05,1.1);furnishing(h,'table',x,-1.33,1.3,1,.88);}
 search(h,'diner-aid','Open the first-aid tin',5.8,2,{firstaid:2},'medical');
}
{
 const h=houseById.store;furnishing(h,'dairycase',-4.8,-2.8,1.735,.974,1.89);furnishing(h,'shelf',-1.4,-2.8,2.3,1.05,1.8);
 furnishing(h,'gondola',-3.3,.55,2.438,.953,1.714);furnishing(h,'counter',4.5,-2.45,1.1,2.6,1.1);
 search(h,'store-ammo','Check the sporting-goods cabinet',1.6,-3.4,{rounds:14},'shelf');
}
{
 const h=houseById.garage;furnishing(h,'bench',4.2,-2.8,3.35,1.1,1.08);furnishing(h,'tires',4.8,1.9,1,1,1.25);
 search(h,'fuel','Take the relay generator fuel',-.7,-3.15,{fuel:1,rounds:3},'fuel');
}
{
 const h=houseById.lookout;const p=furnishing(h,'radio',.3,-1.9,2.1,.9,1.5);
 interactions.push({id:'relay',kind:'relay',x:p.x,z:p.z,label:'Repair and call on the relay',building:h.id,range:2.15});
 furnishing(h,'chair',-2.7,.5,.8,.85,1.05);furnishing(h,'rack',2.9,-1.7,.95,1.6,2.25);
}
// Inner partitions leave a measured passage. Furniture and NPCs use the same blocker rectangles.
for(const id of ['maple','juniper','farm']){
 const h=houseById[id];furnishing(h,'divider',-.8,-h.d/2+1.53,.16,2.92,2.36,{tint:'#9b8c78'});
 furnishing(h,'coatstand',h.w/2-.65,1.1,.54,.54,1.65);
 furnishing(h,'sideboard',-h.w/2+.7,-.8,.81,1.12,.82);
}
{
 const h=houseById.lodge;furnishing(h,'guitar',2.85,-3.9,.4,.43,1.12);furnishing(h,'recordcase',1.86,-3.85,1.12,.78,1.24);
 furnishing(h,'coatstand',-5.85,3.18,.56,.56,1.8);furnishing(h,'lantern',-2.81,-3.7,.36,.36,.65,{solid:false});
 const chart=furnishing(h,'fieldchart',h.w/2-.19,-.95,.12,2.39,2.28,{solid:false});
 interactions.push({id:'lodge-chart',kind:'chart',building:h.id,x:chart.x-.10,z:chart.z,label:'Read the county trail chart',range:1.75});
 const p=furnishing(h,'journal',4.55,1.46,1.85,.82,.89);
 interactions.push({id:'lodge-log',kind:'note',x:p.x,z:p.z,building:h.id,label:'Read the ranger log',range:2.05,note:'Dec 24. Blue poles mark the Lampwick ice. The trestle at Sawyer Cut is the safer crossing in a whiteout.'});
}
{
 const h=houseById.diner,p=furnishing(h,'thermos',-5.05,2.46,.85,.66,1.03);
 interactions.push({id:'diner-coffee',kind:'coffee',x:p.x,z:p.z,building:h.id,label:'Pour hot diner coffee',range:1.9});
}
{
 const h=houseById.chapel;
 for(const zz of [-2.4,-.55,1.30,3.15])for(const sx of [-1,1])furnishing(h,'pew',sx*2.26,zz,2.9,.68,.95);
 furnishing(h,'altar',0,-5.10,3.6,1.15,1.16);furnishing(h,'organ',-3.15,-4.65,1.6,.90,1.56);
 const bell=furnishing(h,'bellrope',3.02,4.72,.56,.54,2.35);
 interactions.push({id:'chapel-bell',kind:'bell',x:bell.x,z:bell.z,building:h.id,label:'Ring the chapel bell',range:1.9});
 search(h,'chapel-kit','Search the vestry aid box',3.1,-4.97,{firstaid:2,rounds:3},'medical',1.0);
}
// The sugaring season is over. The crew has repurposed the evaporator shed as a windbreak.
{
 const h=houseById.sugar;
 furnishing(h,'evaporator',-1.95,-1.21,3.0,1.08,1.34);
 furnishing(h,'sap-pails',-3.32,.98,1.38,.80,1.05);
 const tin=furnishing(h,'sugar-tin',2.49,-1.69,1.86,.74,.9);
 interactions.push({id:'sugar-ration',kind:'ration',building:'sugar',x:tin.x,z:tin.z,label:'Take the crew’s maple ration',range:1.66});
}
// A delivery sheet at Bell & Sons connects the occupied houses to the main street.
{
 const h=houseById.store;
 const p=furnishing(h,'lampcase',3.6,1.8,1.22,.7,.96);
 interactions.push({id:'storm-lamps',kind:'lamps',building:h.id,x:p.x,z:p.z,range:1.8,label:'Collect the three storm lamps'});
}
for(const id of ['maple','juniper','farm']){
 const h=houseById[id],p=furnishing(h,'sill',reliefOffset[id],h.d/2-.52,1,.48,.90);
 interactions.push({id:'light-'+id,kind:'wick',building:id,x:p.x,z:p.z,range:1.85,label:'Light the front window'});
}
{
 const h=houseById.farm,p=furnishing(h,'record-sleeve',3.44,2.36,.98,.77,.94);
 interactions.push({id:'frost-record',kind:'record',building:h.id,x:p.x,z:p.z,range:1.75,label:'Take Frost Farm’s Christmas record'});
 const lodge=houseById.lodge,caseProp=props.find(p=>p.type==='recordcase');
 interactions.push({id:'record-selector',kind:'selector',building:lodge.id,x:caseProp.x,z:caseProp.z,range:1.48,label:'Choose a lodge record'});
}
{
 const h=houseById.lodge,p=furnishing(h,'fieldphone',5.50,3.60,.78,.55,1.12);
 interactions.push({id:'pickup',kind:'pickup',building:'lodge',x:p.x,z:p.z,label:'Radio the next relief truck',range:1.63});
}
const outdoor=(type,x,z,w,d,h,options={})=>{
 const p=add(type,x,z,w,d,h,options);if(options.solid)solids.push({x,z,w,d,h,id:p.id});return p
};
for(const [x,z,color] of [[18,5.8,'#5c798a'],[45,5.6,'#af7162'],[-64,-2.9,'#697989'],[-52,20,'#899183'],[53,-23,'#998744']])
 outdoor('car',x,z,4.05,1.8,1.45,{tint:color,solid:true,estate:x===18||x===-52});
for(const [x,z] of [[-37,23],[-64,17],[-43,-7],[-21,-5],[-48,61]])outdoor('mailbox',x,z,.45,.58,1.2);
for(const [x,z] of [[-60,-2.1],[-37,4.4],[-15,-2.8],[19,-2.9],[36,4.1],[54,-3.6],[63,4]])outdoor('lamp',x,z,.34,.34,4,{festive:x>15});
for(const [x,z] of [[32,23.5],[39,23.5]])outdoor('pump',x,z,1.05,.72,1.75,{solid:true});
const plow=outdoor('plow',-73.1,5.1,5.78,2.28,2.58,{solid:true});
interactions.push({id:'plow-blanket',kind:'cache',building:null,x:plow.x-1.70,z:plow.z+1.18,label:'Search the plow crew’s locker',loot:{liner:1,rounds:4},range:1.82});
for(const [x,z] of [[-69.5,3],[-68.5,4.7],[-76.8,6.4]])outdoor('cone-marker',x,z,.43,.43,.68);
outdoor('tower',55,-53,2,2,8.2,{solid:true});
for(const [x,z,name] of [[-32,38,'HEMLOCK LODGE'],[-52,-2.9,'PINE LANE'],[15,4.4,'BELL SQUARE'],[-55,-36,'SAWYER CUT'],[43,-44,'SIGNAL RIDGE']])
 outdoor('sign',x,z,2.3,.28,1.65,{name});
for(const [x,z] of [[-60,8],[-68,8],[-41,-18],[-36,-18],[-15,-14],[-36,57],[-37,52]])outdoor('fence',x,z,3,.22,1.1,{solid:true});
for(const [x,z] of [[-9,44],[-4,50],[11,44],[16,49]])outdoor('marker',x,z,.18,.18,1.6);
for(const [x,z] of [[23,4.8],[49,-2.7],[-44,35.6]])outdoor('bench',x,z,2.3,.7,1.0,{solid:true});
outdoor('holidayTree',40,-4.1,2.8,2.8,4.8,{solid:true});
// Street furniture follows occupied lots, with clear shop approaches and crossing lanes.
for(const [x,z] of [[-46.7,30],[-57.2,-41],[-51,57.5]])outdoor('woodpile',x,z,2.28,.85,.91,{solid:true});
for(const [x,z] of [[-57,15],[-39,-8.5],[43,-3.6],[53,19]])outdoor('bin',x,z,.64,.64,.95,{solid:true});
outdoor('menuBoard',28.8,-2.65,.75,.48,1.15,{solid:true});
outdoor('postbox',47.2,-2.7,.74,.63,1.39,{solid:true});
outdoor('noticeboard',-27.3,41.1,2.0,.34,1.83,{solid:true});
outdoor('snowman',-59.2,17,.95,.95,1.5,{solid:true});
outdoor('sled',-44.7,34.9,1.11,.61,.35);
outdoor('gas-sign',45.4,8.9,2.3,.35,3.82,{solid:true});
for(const [x,z] of [[-70,-5],[-46,-3.9],[-22,-4],[15,-3.8],[39,-3.8],[63,-5.8],[65,-25]])outdoor('utility',x,z,.38,.38,7.25,{solid:true});
for(const [x,z] of [[-65.3,15],[-57.5,16],[-47,-6.2],[-18.6,-6],[-42.5,34.8],[-32.9,34.7],[67.5,-20.5]])outdoor('planter',x,z,.72,.72,.87,{solid:true});
for(const [x,z,kind] of [[-3.6,24,'dogwood'],[-1.6,28,'sedge'],[.4,30,'sedge'],[11,30,'dogwood'],[10.5,33,'sedge'],[-5,-19,'dogwood'],[-2,-22,'sedge'],[-8.8,-31,'dogwood'],[1.4,-30,'sedge'],[14.5,6,'dogwood'],[-6.8,38,'sedge'],[15.4,42,'dogwood']]){
 if(Math.abs(x-creekX(z))>riverWidth(z)&&!roads.some(r=>pathDistance(x,z,r.path)<r.width*.5+.55))outdoor(kind,x,z,1.3,1.15,kind==='sedge'?1.0:1.37);
}
// Frost Farm's orchard sits along the old stock fence. The apple trees are pruned low; the footpath stays clear.
for(let row=0;row<3;row++)for(let i=0;i<5;i++){
 const x=-73+i*3.75+.31*Math.sin(i*1.4+row),z=46+row*4.15+.24*Math.cos(i+row);
 outdoor('appletree',x,z,2.6,2.7,2.8+.22*Math.sin(i+row),{solid:false,seed:i+row*5});
 solids.push({x,z,w:.36,d:.36,h:2.65,id:'orchard-'+row+'-'+i});
}
for(const [x,z] of [[-64,58],[-61.15,58],[-58.3,58]])outdoor('fieldwall',x,z,2.8,.65,.82,{solid:true});
for(const [x,z] of [[66,-38.4],[69,-38.25],[74,-38.1],[77,-38.0],[69,-41.3],[75,-41.2]])outdoor('headstone',x,z,.65,.38,.84,{solid:true});
outdoor('orchard-crate',-55.4,56.8,1.55,.89,.82,{solid:true});
outdoor('hayrack',-55.8,51,2.41,1.12,1.58,{solid:true});
// The refuge occupies an existing clearing. Keep the original woodland survey stable.
const woodlandLots=structures.filter(h=>h.id!=='refuge'),woodlandRoads=roads.filter(r=>r.site!=='refuge'&&r.id!=='relay-service');
const random=rng(0x1cebeef);const centers=[];
for(let i=0;i<2300;i++){
 const x=-80+random()*160,z=-70+random()*140;
 const wood=(z<-20&&x<-10)||(x<-63)||(z<-25&&x>12)||(z>34&&x>16)||(z>45&&x<-55);
 if(!wood&&random()>.115)continue;
 if(Math.abs(x-creekX(z))<riverWidth(z)+2.3)continue;
 if(woodlandLots.some(h=>Math.abs(x-h.x)<h.w/2+3.1&&Math.abs(z-h.z)<h.d/2+3.3))continue;
 if(woodlandRoads.some(r=>pathDistance(x,z,r.path)<r.width/2+1.05))continue;
 if(props.some(p=>!p.building&&Math.abs(x-p.x)<p.w/2+1.1&&Math.abs(z-p.z)<p.d/2+1.1))continue;
 if(centers.some(p=>(p[0]-x)**2+(p[1]-z)**2<7))continue;
 const seed=random(),size=(wood?4.4:3.4)+random()*3.5;
 const type=seed<.19?'birch':seed<.31?'oak':seed<.79?'spruce':'fir';
 centers.push([x,z]);outdoor(type,x,z,size*.54,size*.54,size,{seed:Math.floor(random()*24),tree:true});
 solids.push({x,z,w:type==='oak'?.63:.44,d:type==='oak'?.63:.44,h:size,id:'trunk-'+i});
}
// Survey stakes follow the authored ford. Append the patrol furnishings after woodland
// generation so their footprint cannot change the county's seeded trees or older prop IDs.
const ford=crossings.find(b=>b.id==='ford');
const midstream=creekX(ford.z);
for(const offset of [-7,0,7])for(const side of [-1,1]){
 outdoor('patrol-stake',midstream+offset,ford.z+side*(ford.half-.45),.12,.12,1.52);
}
for(const [x,z] of [[-22.1,31.2],[-14.8,37.6]]){
 outdoor('patrol-stake',x,z,.12,.12,1.52);
}
const patrolLocker=outdoor('patrol-locker',13.2,43.8,1.62,.82,1.85,{solid:true,id:'lampwick-patrol-aid'});
interactions.push({id:patrolLocker.id,kind:'cache',building:null,x:patrolLocker.x,z:patrolLocker.z,
 label:'Open the Lampwick patrol aid locker',range:1.85,loot:{firstaid:1}});
const refuge=houseById.refuge;
furnishing(refuge,'ward-cot',-2.4,-.65,.72,2.07,.58,{shared:true,id:'refuge-cot'});
furnishing(refuge,'brook-parlour-stove',2.8,-1.85,.86,.71,1.77,{shared:true,id:'refuge-stove'});
furnishing(refuge,'service-joiners-bench',3.15,.6,.72,1.85,.91,{shared:true,yaw:-Math.PI/2,id:'refuge-bench'});
const aid=furnishing(refuge,'ward-aid-cabinet',-2.2,2.42,.78,.64,1.48,{shared:true,yaw:Math.PI,lift:.84,id:'refuge-aid'});
interactions.push({id:aid.id,kind:'cache',building:refuge.id,x:aid.x,z:aid.z,label:'Search the refuge aid cabinet',range:1.85,loot:{firstaid:1}});
export const trees=props.filter(p=>p.tree);
export const itemById=Object.fromEntries(interactions.map(i=>[i.id,i]));
export function sceneryAt(x,z){const river=Math.abs(x-creekX(z))<riverWidth(z);return river?'creek':roads.some(r=>pathDistance(x,z,r.path)<r.width/2)?'track':'snow'}
