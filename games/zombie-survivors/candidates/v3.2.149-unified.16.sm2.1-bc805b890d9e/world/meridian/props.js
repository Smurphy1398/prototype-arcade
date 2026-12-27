import {Lab03} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.sm2.1-bc805b890d9e/library/props/recipes.js'
// One shared Lab 03 sheet. Split the indexed ranges at the room boundaries,
// retaining views into the same arrays and the receiving library's materials.
export function props(k,c){
 const areas=[
  ['Clock counter',[
    ['papers',1.24,.165,-6.67,.3,1.14],['soda',-4.76,.165,-6,-1,1,2],
    ['bear',-5.34,.62,-8.56,-.1,1.1,0],['books',11.54,.165,3.01,.3,1.12,1]
  ]],
  ['Field display',[
    ['pack',-2.49,5.28,13.11,3.3,1.34,1],['boots',-1.99,5.28,13.11,2.78,1.1,2],
    ['thermos',16.81,5.28,13.07,2.8,1.46,1],['pack',16.32,5.28,13.07,2.84,1.14,2]
  ]],
  ['Listening booth',[
    ['radio',41.23,5.28,13.15,3.26,1.35],['papers',24.6,4.94,14.2,.32,1.4],
    ['soda',28.14,4.94,19.68,.2,1.19,0]
  ]],
  ['Lighting sale',[
    ['lamp',45.33,5.28,13.02,3.14,.77,1],['books',46.77,5.28,13.12,3.14,1.2],
    ['kettle',66.84,5.28,13.12,3.1,1.33,0],['dishes',65.01,5.28,13.04,3.16,1.04],
    ['fern',60.26,5.64,18.34,.5,.49,1],['mug',60.92,5.64,18.36,0,1.14,0]
  ]],
  ['Lunch run',[
    ['pizza',47,.862,-4.5,.23,.92],['soda',47.5,.862,-4.6,1,.9,1],
    ['mug',59,.862,-.5,-.6,1.22,2],['soda',58.6,.862,-4.5,1.4,1,0],['papers',59,.862,-4.5,1.21,1.04,1]
  ]],
  ['Juniper two-tops',[
    ['mug',-68.47,.861,81.1,.9,1.2],['books',-68.84,.861,81.07,.3],
    ['mug',-73.54,.861,80.82,0,1.21,2],['papers',-73.22,.861,80.86,.1,1.13],
    ['dishes',-80.42,.861,80.9,1.4,1],['mug',-80.06,.861,80.93,1.2,1.04,1]
  ]],
  ['Shift board',[
    ['notice',10.8,6.14,28.245,0,.97],['clock',12.5,6.75,28.254,0,1.27],
    ['papers',13.6,4.934,28.87,1,1.41]
  ]]
 ]
 const list=areas.flatMap(([,items])=>items.map(([key,x,y,z,yaw,scale=1,finish=0])=>({key,x,y,z,yaw,scale,finish})))
 const T=THREE,root=Lab03.compose('Meridian • after hours',list,1)
 c.own(root.dispose)
 for(const o of root.children){
   const a=o.geometry.attributes.color
   for(let i=0;i<a.count;i++)a.setXYZ(i,Math.sqrt(a.getX(i)),Math.sqrt(a.getY(i)),Math.sqrt(a.getZ(i)))
   if(o.material.map)o.material.map.encoding=T.LinearEncoding
 }
 let start=0,batches=0
 for(const [name,items] of areas){
   const cluster=new T.Group(),end=start+items.length
   cluster.name='Meridian • '+name
   for(let j=0;j<root.children.length;j++){
     const src=root.children[j],g=src.geometry
     const lo=root.ranges[start].from[j]*3,hi=root.ranges[end-1].to[j]*3
     if(lo===hi)continue
     const slice=new T.BufferGeometry(),index=g.index.array.slice(lo,hi)
     let l=Infinity,h=0
     for(const n of index){l=Math.min(l,n);h=Math.max(h,n)}
     for(let i=0;i<index.length;i++)index[i]-=l
     for(const [key,a] of Object.entries(g.attributes))slice.setAttribute(key,new T.BufferAttribute(a.array.subarray(l*a.itemSize,(h+1)*a.itemSize),a.itemSize))
     slice.setIndex(new T.BufferAttribute(index,1));slice.computeBoundingBox();slice.computeBoundingSphere()
     const mesh=new T.Mesh(slice,src.material);mesh.matrixAutoUpdate=false;cluster.add(mesh);batches++
   }
   c.local(cluster,21,c.host.scene);start=end
 }
 c.notes.push({sharedLibrary:list.length,recipes:[...new Set(list.map(i=>i.key))],batches,materials:root.children.length,triangles:root.userData.triangles})
}
