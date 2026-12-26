import {Lab03} from './props/recipes.js'
export function cluster(c,label,items){
 const g=Lab03.compose(label,items)
 g.name=label
 for(const o of g.children){
   // Lab03 draws in linear space. S95.5's r128 window uses legacy linear output.
   const a=o.geometry.attributes.color
   for(let i=0;i<a.count;i++)a.setXYZ(i,Math.sqrt(a.getX(i)),Math.sqrt(a.getY(i)),Math.sqrt(a.getZ(i)))
   if(o.material.map)o.material.map.encoding=THREE.LinearEncoding
 }
 c.local(g,34,c.host.scene,g.dispose)
 c.notes.push({label,assets:items.map(x=>'astra03.'+x.key),bounds:new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()).toArray(),...g.userData})
}

