import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function lots(k,c){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,pendant,crumbs,joint,leaflet,trim,feet,way,paper,inset,missing}=details(k)

 // The parking inventory includes several body styles, some with bespoke
 // wheels and roof racks. Keep all vehicle surfaces native. Work from
 // the vehicle pose on the host to seat them in their actual environment.
 const pods=new Map()
 let n=0
 for(let v of c.host.colliders){
    const {cx:x,cz:z,yaw:a}=v
    if(![x,z,a].every(Number.isFinite)||v.hl!==2.1||v.hw!==.925)continue
    const y=z< -7?.043:x< -119?.041:z>23?-5.451:.061
    const id=Math.floor(x/32)+':'+Math.floor(z/32)
    if(!pods.has(id))pods.set(id,[])
    pods.get(id).push([x,y,z,a]);n++
 }
 c.notes.push({parkingContacts:n})
 for(let [id,cars] of pods)zone('Vehicle contact • '+id,35,()=>{
   for(let car of cars)here(...car,()=>{
     shadow(0,.003,0,6.218,3.312)
     for(let x of [-1.25,1.25])for(let z of [-.94,.94])shadow(x,.004,z,1.564,.962)
     if(rand()<.442)crumbs(-1.38,.008,1.386,4,1.419)
     if(car[1]>.01){
       for(let i=0;i<13;i++){
         let x=rand()*4-2,z=(rand()<.57?-1:1)*(.86+rand()*.512)
         horizontal('plain',x,.012+i*.00019,z,.037+rand()*.033,.114,i%3?0x74402a:0x9a752c,rand()*6)
       }
     }
   })
 })
 for(let [id,x,X,z,Z] of [
    ['west',-80,-8.4,-63.4,-37],['front',-8,68,-52,-33.22],
    ['south',8.4,68,-63.4,-52],['east',82,108,-63.4,-25.6],
    ['motor',68,82,-63.4,-25.6],['bridge',72,82,-25.6,-7.08]
 ])zone('Asphalt • '+id,67,()=>{
   field('asphalt',x,X,z,Z,.042,0x949da2,5.7)
   for(let i=0;i<12;i++){
     const xx=x+.95+rand()*(X-x-2),zz=z+1.4+rand()*(Z-z-3)
     shadow(xx,.047,zz,.591+rand()*2.54,.536+rand()*2.618,rand()*6)
   }
 })
}

