import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function roof(k,c){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,pendant,crumbs,joint,leaflet,trim,feet,way,paper,inset,missing}=details(k)

 // The visual membrane sits at 10.60. The stair support is at 10.425.
 const R=10.425,r=10.608,pebble=0xc8bbb0,metal=0x636b6c,paint=0xe1a646
 // Keep the base H, stair notch, all glazed spans and the entire approach
 // clear. All roof elements stay flat, including the perimeter indicators.
 zone('Suite roof • landing paint',65,()=>{
   const x=-39.6,z=25.25,f=14.699
   // Original base and white H are left exposed between the rings.
   ring(x,f+.004,z,6.821,.379,0xfac254,'plain')
   ring(x,f+.006,z,6.239,.081,0xebddc1,'plain')
   for(let i=0;i<32;i++){
     const a=i*PI/16
     horizontal('plain',x+7.124*Math.sin(a),f+.006,z+7.124*Math.cos(a),.117,.34,i%4?cream:paint,a)
   }
   for(let d of [-1,1]){
    field('gravel',-49.81,-29.39,z+10.62*d-1.789,z+10.62*d+1.789,14.651,pebble,3.965)
    field('gravel',x+9.489*d-.654,x+9.489*d+.654,z-8.784,z+8.784,14.651,pebble,3.965)
    for(let i=-3;i<=3;i++){
      for(let [X,Z] of [[x+i*2.49,z+d*8.047],[x+d*8.05,z+i*2.49]]){
        disk(X,f+.009,Z,.151,ink)
        disk(X,f+.013,Z,.104,i%3===1?metal:0xffba57,-E,'plain',.65)
      }
    }
    for(let t of [-1,1]){
     here(x+7.294*d,0,z+7.31*t,d*t*PI/4,()=>{
       horizontal('caution',0,f+.007,0,1.78,.293,0xe1bd7a)
     })
    }
    horizontal('plain',-45+d*.84,14.659,36.007,.11,3.88,paint)
   }
 })
 zone('Facilities • west roof',60,()=>{
   field('gravel',-77.89,-50.11,36.12,39.014,r,pebble,5.03)
   field('gravel',-77.89,-28.101,39.014,65.88,r,pebble,5.03)
   field('concrete',-47.418,-42.576,39.12,52.324,r+.007,0x959586,4.83)
   field('concrete',-42.575,-28.093,39.12,41.92,r+.007,0x959586,4.83)
   for(let d of [-1,1]){
    horizontal('plain',-45+d*1.493,r+.014,46.12,.106,12.032,paint)
    horizontal('caution',-45+d*1.393,r+.016,49.43,.533,1.204)
    for(let j=0;j<8;j++)horizontal('plain',-41.27+j*1.751,r+.019,40.52+d*.945,1.26,.083,paint)
   }
   for(let x of [-53,-65,-74])horizontal('grate',x,r+.013,52,.458,25.82,metal)
   here(-36.921,R,38.191,N,()=>{
    panel('concrete',0,2.044,0,14.046,4.02,0xb8bcb5,3.49)
    frame('roof',0,2.826,.074,5.835,.788,silver,.374)
    for(let d of [-1,1])frame('grate',d*5,2.212,.027,2.3,1.886,metal,.113)
   })
 })
 // A perimeter of rolled membrane, metal flashings and a striped safety
 // setback beside each original vault. No new barrier or skylight pane.
 function run(x,z,a,length){
   here(x,0,z,a,()=>{
      field('gravel',-length/2,length/2,0,length<8?3.61:4.694,r,pebble,4.724)
      horizontal('brushed-alloy',0,r+.005,.347,length,.59,metal)
      horizontal('plain',0,r+.005,1.473,length,.121,paint)
      for(let i=-length/2+.966;i<length/2;i+=3.645){
        horizontal('plain',i,r+.009,.993,.167,.671,paint,-.44)
        horizontal('grate',i,r+.009,.357,.721,.38,silver)
      }
   })
 }
 for(let d of [-1,1]){
  zone('Vault • '+(d<0?'west':'east'),48,()=>{
    for(let e of [-1,1])run(54*d+4.118*e,106,e<0?W:E,39.83)
    for(let e of [-1,1])run(54*d,106+20.157*e,e<0?S:N,7.94)
  })
 }
 zone('Vault • main',62,()=>run(23,6.164,N,77.869))
 zone('Vault • north',66,()=>run(0,142.164,N,79.849))
}

