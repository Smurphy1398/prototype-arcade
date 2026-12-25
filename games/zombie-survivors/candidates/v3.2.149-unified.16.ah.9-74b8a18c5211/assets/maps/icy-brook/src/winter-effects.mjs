import {ground,houseById} from './land.mjs';
export function bootTexture(T){
 const c=document.createElement('canvas');c.width=40;c.height=72;const g=c.getContext('2d');g.fillStyle='rgba(84,108,120,.62)';
 g.beginPath();g.ellipse(20,25,12,19,-.12,0,7);g.fill();g.beginPath();g.ellipse(18,54,9,10,-.08,0,7);g.fill();
 g.globalCompositeOperation='destination-out';g.lineWidth=2;g.strokeStyle='rgba(0,0,0,.62)';
 for(let y=13;y<64;y+=7){g.beginPath();g.moveTo(7,y);g.lineTo(18,y+4);g.lineTo(32,y-2);g.stroke()}
 const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;return tex;
}
export class WinterEffects{
 constructor(T,scene,halo){
  this.T=T;this.obj=new T.Object3D();this.normal=new T.Vector3();this.up=new T.Vector3(0,1,0);
  const plane=new T.PlaneGeometry(.25,.41);plane.rotateX(-Math.PI/2);
  const mat=new T.MeshBasicMaterial({map:bootTexture(T),transparent:true,opacity:.68,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  this.prints=new T.InstancedMesh(plane,mat,160);this.prints.frustumCulled=false;this.prints.count=0;this.prints.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(this.prints);
  this.particles=new T.BufferGeometry();this.cloud=new Float32Array(15*3);this.particles.setAttribute('position',new T.BufferAttribute(this.cloud,3));
  this.plume=new T.Points(this.particles,new T.PointsMaterial({map:halo,color:'#aab2ab',size:.99,transparent:true,opacity:.30,depthWrite:false}));
  this.plume.frustumCulled=false;scene.add(this.plume);
  this.lastSerial=-1;this.next=0;
 }
 draw(game){
  const o=this.obj,t=game.time;
  if(game.printSerial!==this.lastSerial||t>this.next){
   this.lastSerial=game.printSerial;this.next=t+2;let count=0;
   for(const f of game.footprints){
    if(t-f.at>100)continue;
    const x=f.x+Math.cos(f.angle)*f.side*.095,z=f.z-Math.sin(f.angle)*f.side*.095;
    const dx=(ground(x+.12,z)-ground(x-.12,z))/.24,dz=(ground(x,z+.12)-ground(x,z-.12))/.24;
    this.normal.set(-dx,1,-dz).normalize();o.position.set(x,ground(x,z)+.12,z);
    o.quaternion.setFromUnitVectors(this.up,this.normal);o.rotateY(f.angle+f.side*.11);
    const scale=f.owner==='infected'?1.08:1;o.scale.set(scale,1,scale);
    o.updateMatrix();this.prints.setMatrixAt(count++,o.matrix);
   }
   this.prints.count=count;this.prints.instanceMatrix.needsUpdate=true;
  }
  const h=houseById.lodge;let j=0;
  for(let i=0;i<15;i++){
   const age=(t*.28+i/15)%1;this.cloud[j++]=h.x-h.w*.27+age*(1.7+game.weather*1.7)+Math.sin(age*5+i)*age*.20;
   this.cloud[j++]=h.y+7.52+age*3.5;this.cloud[j++]=h.z+.75+.46*age+Math.cos(age*6+i*.9)*age*.19;
  }
  this.particles.attributes.position.needsUpdate=true;
 }
}
