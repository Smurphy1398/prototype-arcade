import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function staff(k,c){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,pendant,crumbs,joint,leaflet,trim,feet,way,paper,inset,missing}=details(k)

 const wash=0xa0aeae,iron=0x424955,curry=0xd28732
 zone('Dispatch • time office',29,()=>{
   field('terrazzo',40.181,51.817,49.148,55.834,.147,wash,3.563,-3.12,52,false,.248)
   field('acoustic',40.181,51.817,49.148,55.834,3.29,0xbdbdb4,3.132,0,0,true,.213)
   for(let x of [42.54,46,49.46])down(x,3.278,52.428,1.643,.421,x!==46,0xfdf3da)
   for(let x of [40.236,51.756])here(x,G,52.439,x<45?E:W,()=>{
     panel('block',0,1.559,0,6.382,3.096,0xccc7bb,2.251,.312,.327)
     box(0,1.048,.039,6.401,.179,.065,iron,'plain',0,.311)
     frame('evac',-1.505,2.036,.071,.925,1.236,silver,.632)
     frame('receive',.978,2.212,.046,3.336,.493,curry,.621)
   })
   for(let [x,y,z] of [[44.6,.888,53.6],[49,.927,49.5]]){
     horizontal('linen',x,y,z,1.4,.485,0xaa9a82,.044)
     for(let j=0;j<4;j++)horizontal(j%2?'linen':'closed',x-.525+j*.287,y+.004*j+.005,z,.248,.376,cream,rand()*.266)
     pole(x+.678,y+.106,z,.088,.214,teal,'plain')
     disk(x+.678,y+.219,z,.068,0x3a2a24)
   }
   // S30W zS=48.90. Face the blind wall into the dispatch room.
   // Keep panels clear of both cabinets and the manifest bench.
   panel('block',46,1.724,49.021,11.628,3.053,0xc7cebf,2.18,.25,.414)
   panel('concrete',46,.711,49.031,11.628,1.082,0x426369,2.18,.41,.377)
   box(46,1.289,49.048,11.624,.069,.034,curry,'plain',0,.592)
   box(46,3.051,49.07,11.599,.154,.092,iron,'grate',0,.412)
   for(const x of [42.6,46.5,49.15]){
     box(x,2.862,49.077,1.374,.079,.123,iron)
     box(x,2.854,49.143,1.224,.042,.014,0xffeac4,'plain',0,.877)
   }
   frame('dispatch',49.1,2.06,49.062,2.467,.49,silver,.635)
   frame('closed',42.65,2.139,49.061,.625,.846,bronze,.596)
   for(const [x,z,w,d] of [[44.6,53.6,2.28,1.231],[49,49.58,2.966,.91],[42.6,49.43,1.448,.756],[46.5,49.48,1.456,.781]])
     shadow(x,.153,z,w,d)
   crumbs(48,.157,53.181,8)
 })
 zone('Upper • belt hall',30,()=>{
   field('concrete',64.122,67.893,34.114,48.121,4.928,0x919695,3.575,4.87,66,false,.394)
   joint(64.283,67.714,34.114,48.121,4.937,false,curry)
   for(let x of [64.238,67.764])here(x,U,41.003,x<66?E:W,()=>{
     panel('block',0,2.641,.01,13.618,5.198,0xc4c3be,3.475,.383,.39)
     box(0,1.172,.036,13.628,.212,.028,0x31666b,'plain',0,.426)
     for(let z of [-4.58,0,4.58]){
       box(z,2.56,.109,.227,1.589,.158,iron)
       box(z,2.56,.197,.171,1.327,.032,0xdffffd,'plain',0,z!==0||x<66?.81:.111)
     }
     leaflet(-2.16,2.397,.047,.942,'evac')
   })
   for(let z of [35.85,41.31,46.24])down(66,10.132,z,1.863,.428,z!==41.31,0xd8e7ec)
   way('pass',66,10.133,45.41,S,3.228,.525,1.96)
   crumbs(66.8,4.941,43.675,8,.941)
 })
}

