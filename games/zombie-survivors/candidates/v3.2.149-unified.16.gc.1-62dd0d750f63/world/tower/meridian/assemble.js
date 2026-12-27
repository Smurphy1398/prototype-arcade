// Meridian High-Rise, visual-only local adapter for the R1 map lifecycle.
// Buffers and maps are shared across storeys. No renderer patch, light, custom shader or hit target.
const asset=name=>new URL(name,new URL('/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.ah.9-74b8a18c5211/world/tower/meridian/assemble.js',import.meta.url)).href
async function request(name){
 const r=await fetch(asset(name))
 if(!r.ok)throw Error(name+' returned '+r.status)
 return r
}
async function unpack(){
 const r=await request('meridian.dat')
 return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
export async function assemble(c){
 const begin=performance.now(),t=c.host.tower
 const maps=[],mats=[]
 const controller=()=>{for(const m of [...mats,...maps])m.dispose()}
 c.own(controller)
 const loader=new THREE.TextureLoader()
 function map(name){
  return new Promise((ok,err)=>{
   const tex=loader.load(asset(name),ok,undefined,err)
   tex.encoding=THREE.sRGBEncoding
   tex.anisotropy=8
   maps.push(tex)
  })
 }
 const [batch,buffer,stone]=await Promise.all([request('batches.json').then(r=>r.json()),unpack(),map('meridian.webp')])
 if(c.cancelled){controller();return}
 const then=performance.now()
 const lit=(name,map,level)=>new THREE.MeshLambertMaterial({name,map,vertexColors:true,emissive:0x020201,color:new THREE.Color(level,level,level)})
 mats.push(lit('Meridian Â· surfaces',stone,1.48),new THREE.MeshBasicMaterial({name:'Meridian Â· diffusers',vertexColors:true,color:new THREE.Color(1.46,1.46,1.43)}))
 const groups=new Map()
 let triangles=0
 for(const b of batch){
  const {floor,cell,grade,sheet,count,indices,offsets:[p,n,k,u,i]}=b
  const parent=floor<0?t.city:t.rooms[floor]
  if(!parent)throw Error('Missing Meridian parent '+floor)
  const key=floor+'/'+cell+'/'+grade
  let record=groups.get(key)
  if(!record){
    const group=new THREE.Group()
    group.name='Meridian 15 / '+key
    group.position.y=(floor<0?0:floor*5)-parent.position.y
    record={parent,group,grade,floor,cell};groups.set(key,record)
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(buffer,p,count*3),3))
  g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(buffer,n,count*3),3,true))
  g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(buffer,k,count*3),3,true))
  g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(buffer,u,count*2),2,true))
  const I=count>65535?Uint32Array:Uint16Array
  g.setIndex(new THREE.BufferAttribute(new I(buffer,i,indices),1))
  g.computeBoundingSphere()
  const mesh=new THREE.Mesh(g,mats[sheet])
  mesh.name=record.group.name+' / '+sheet
  record.group.add(mesh)
  triangles+=indices/3
 }
 // R1 owns the storey band. Inside it, short-range furnishings keep their ordinary
 // distance LOD. Use Three's LOD traversal to omit enclosed room finish batches on
 // the other level of a solid slab. Keep the public stairs, all circulation,
 // skyline, decks and visible double-height rooms outside that test.
 for(const {group,parent,grade,floor,cell} of groups.values()){
  if(grade)c.local(group,grade,parent)
  else if(/^[WE][NS]$/.test(cell)){
   const lod=new THREE.LOD()
   lod.name=group.name
   const y=floor*5
   const w=floor<4?40.5:floor<9?31.5:floor<15?27:22.5
   const d=floor<4?31.5:floor<9?27:floor<15?22.5:18
   // Additional adjacent wing visibility for ramps, the public mezzanine,
   // balcony well, press gantry and clockworks stair. Main or return stairs
   // themselves, signage and the core always live in the host's usual band.
   const openToNeighbour=(upper)=>{
    switch(upper){
     case 1:return cell[0]==='W'
     case 2:return cell==='EN'
     case 3:return cell[1]==='S'
     case 5:return cell[0]==='E'
     case 12:return cell[0]==='E'||cell[1]==='S'
     case 18:return cell==='WS'
     default:return false
    }
   }
   const low=openToNeighbour(floor)?-5.3:-1.05,high=openToNeighbour(floor+1)?10.3:6.05
   const localBounds=new THREE.Box3().setFromObject(group)
   const bounds=new THREE.Box3(),matrix=new THREE.Matrix4(),clip=new THREE.Frustum()
   lod.addLevel(group,0)
   lod.update=camera=>{
    const e=camera.matrixWorld.elements,dh=e[13]-y
    const show=dh>low&&dh<high||Math.abs(e[12])>w-.36||Math.abs(e[14])>d-.36
    if(!show){group.visible=false;return}
    // Slabs and long walls have loose bounding spheres. Test the enclosing
    // box too, once per sector, without changing the host renderer.
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    clip.setFromProjectionMatrix(matrix)
    bounds.copy(localBounds).applyMatrix4(lod.matrixWorld)
    group.visible=clip.intersectsBox(bounds)
   }
   c.add(lod,parent)
  }
  else c.add(group,parent)
 }
 c.meridian15={triangles,bytes:buffer.byteLength,groups:groups.size,batches:batch.length,materials:mats.length,maps:maps.length,lights:0,loadMs:then-begin,assembleMs:performance.now()-then}
 c.notes.push(['Meridian Lab 15',batch.length,triangles])
}
