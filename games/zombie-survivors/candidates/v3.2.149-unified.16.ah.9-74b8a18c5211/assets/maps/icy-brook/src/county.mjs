import {MeshKit,loadModel} from './mesh-kit.mjs';
import {woodlandModels} from './woodland-models.mjs';
import {registerConifers} from './conifers.mjs';
import {makeLandscape,skyDome} from './ground-scene.mjs';
import {makeTown} from './town-scene.mjs';
import {furnishCounty} from './prop-scene.mjs';
import {mountFieldWeather} from './field-weather.mjs';
import {mountFieldDispatch} from './dispatch.mjs';
import {WORLD,SPAWN,infectedSites,roads,ground,terrainBed,inside,inRiver,region,structures,crossings} from './land.mjs';
import {solids,doors,interactions} from './place.mjs';
export const MAP_ID='icy-brook';
export const COUNTY_MODELS=Object.freeze(['brook-spruce','brook-spruce-far','creek-birch','cedar-wreath','snow-eave','brook-fingerpost','porch-lights','brook-estate','doublecut-guitar','enamel-range','redtwig-dogwood','creek-sedge','porch-lantern','borough-gondola','pantry-stock','open-dairy-case','creamery-crate']);
export const REFUGE_MODELS=Object.freeze(['ward-cot','brook-parlour-stove','service-joiners-bench','ward-aid-cabinet']);
export function mapLayout(){
 // Detached records. A host can add its own handles without changing a standalone game in the same page.
 return {schema:1,id:MAP_ID,units:'metres',up:'Y',bounds:{...WORLD},spawn:{...SPAWN,y:ground(SPAWN.x,SPAWN.z)},
  infectedSpawns:infectedSites.map(([x,z],i)=>({id:'icy-spawn-'+(i+1),x,y:ground(x,z),z})),
  structures:structures.map(v=>({...v})),roads:roads.map(v=>({...v,path:v.path.map(p=>p.slice())})),crossings:crossings.map(v=>({...v})),
  blockers:solids.map(v=>({...v,...(v.windows?{windows:v.windows.map(o=>({...o}))}:{}),baseY:ground(v.x,v.z),height:v.h??3.3})),doors:Object.values(doors).map(v=>({...v,axis:'x',baseY:ground(v.x,v.z),height:2.29,hingeX:v.x+(v.side==='north'?1:-1)*v.w/2})),interactions:interactions.map(v=>({...v,...(v.loot?{loot:{...v.loot}}:{})}))};
}
export const mapSurface=Object.freeze({groundY:ground,terrainY:terrainBed,isWeakIce:inRiver,roomAt:(x,z)=>inside(x,z)?.id||null,regionAt:region});
function disposeCounty(root,kit){
 const geos=new Set(Object.values(kit.geos)),mats=new Set([kit.lambert,kit.coloured,kit.glowing,...Object.values(kit.finishes),...Object.values(kit.modelMaterials),...Object.values(kit.cardMats||{})]),textures=new Set([kit.roomLight,...kit.ownedTextures]);
 root.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)for(const m of [].concat(o.material))mats.add(m)});
 for(const m of mats){for(const p of [...Object.values(m),...Object.values(m.userData)])if(p?.isTexture)textures.add(p);m.dispose()}
 for(const t of textures){t.image?.close?.();t.dispose()}for(const g of geos)g.dispose();root.removeFromParent?root.removeFromParent():root.parent?.remove(root)
}
export async function mountCounty(T,parent,{modelURL,sky=true,fieldWeather=false}={}){
 if(!T?.InstancedMesh||!parent?.add)throw Error('Icy Brook needs a THREE scene parent and InstancedMesh support.');
 const node=new T.Group();node.name=MAP_ID;const kit=new MeshKit(T,node);
 try{
  // Loading in order keeps a failed mount fully reclaimable, including partially loaded assets.
  for(const id of COUNTY_MODELS)await loadModel(kit,id,modelURL?.(id));
  for(const id of REFUGE_MODELS)await loadModel(kit,id,new URL('../../../astra-c/models/'+id+'.glb',import.meta.url));
  woodlandModels(T,kit);registerConifers(kit);const dome=sky?skyDome(T,node):null;
  makeLandscape(T,node,kit);const gates=makeTown(T,node,kit);furnishCounty(kit);kit.finish();
  const weather=fieldWeather?mountFieldWeather(T,node,kit.roomLight):null;
  const dispatchLights=fieldWeather?mountFieldDispatch(T,node):null;parent.add(node);
  let disposed=false;
  return {root:node,kit,sky:dome,gates,weather,dispatchLights,
   update(x,z,forwardX,forwardZ,open,dt,range=80){
    if(disposed)return;kit.cull(x,z,range,forwardX,forwardZ);
    for(const {id,group,base} of gates){const target=base+(open.has(id)?1.48:0);group.rotation.y+=(target-group.rotation.y)*Math.min(1,dt*14)}
   },
   dispose(){if(disposed)return;disposed=true;disposeCounty(node,kit)}
  };
 }catch(e){disposeCounty(node,kit);throw e}
}
