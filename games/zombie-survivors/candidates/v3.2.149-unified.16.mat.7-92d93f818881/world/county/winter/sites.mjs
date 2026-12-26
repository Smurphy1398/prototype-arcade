// Pigments are specified as display swatches. Surface shaders mix these
// with the physical tiles already resident in the R1 county.
const schedules={
 // siding, trim, interior dado, floor, hand-lettered insert, small print
 lodge:'reserve 86513e d9bc86 3c594c oak',cabin:'reserve 806346 e0cdac 546552 oak',
 maple:'lap 777e75 e4d9bc 54716c oak',juniper:'brick 975442 e7dab8 825242 maple',
 cottage:'shake 6c8779 e7e2ce 566857 pine',farm:'lap 9a493b efe0c0 6f764d pine',
 'pine-n3':'lap 698083 d8d6bd 61594b oak','pine-n4':'shake 907459 e4d8c0 78473e pine',
 'pine-n5':'brick 80553e edd7bb 465f5d maple','pine-s3':'lap 994e44 decaaa 5e735c maple',
 'pine-s4':'lap 89908e d9cba7 774f36 oak','pine-s5':'cedar 735440 bbab8a 725447 pine',
 'pine-e1':'lap 8e513e d2ba9f 694b46 oak','pine-e2':'brick 8f794f e1d5bf 4d606c pine',
 h2a:'lap 93805e ebd5ab 785241 maple',h2b:'lap 637775 e1d1af 596755 pine',
 ranch1:'brick 92432c e6ca99 764f37 maple',ranch2:'brick a6754f e8d3bc 704844 oak',
 duplex1:'brick 755346 cdcdb9 648378 maple',split1:'shake 718079 ddd1b8 415557 oak',
 sub2:'lap 6a7965 dac6a6 794236 pine',
 'hemlock-cabin':'cedar 6e4937 c49963 58372d pine','orchard-cabin':'cedar 91563a d9bb80 615740 pine',
 'hemlock-gear':'plank 545e4d a48b6a 414d42 stone','ridge-shed':'plank 876b47 b29977 6d503e stone',
 refuge:'lap 63785a e0c896 425949 oak',lookout:'metal 607173 dcac62 556461 stone',
 sugar:'plank 8e6949 d3b78b 554433 pine|MAPLE SYRUP|FROST FAMILY   •   PURE AMBER',
 diner:'enamel 59938b eedbb0 36817a check|BLUEBIRD|DINER    •    OPEN ALL NIGHT',
 garage:'metal 87887b de9f4a 794133 stone|BROOK SERVICE|GAS   •   TIRES   •   REPAIR',
 store:'brick 884839 e7c580 6c4831 oak|BELL & SONS|HARDWARE   •   SEED   •   STOVES',
 chapel:'stone 958a73 ede3ce 704233 oak|ST. AGNES|THE PARISH OF ICY BROOK',
 market:'brick a4513c f4d5a0 587557 tile|BROOK MARKET|PRODUCE   •   BREAD   •   DRY GOODS',
 post:'brick 975b4c d9d3bf 416269 tile|POST OFFICE|ICY BROOK    •    PARCEL SERVICE',
 clinic:'enamel 96aba0 e7e4cf 55877c tile|FAMILY CLINIC|PHARMACY   +   WALK IN',
 fire:'brick 9e4235 e7ceb2 8c3931 stone|VOLUNTEER FIRE HALL|ENGINE COMPANY   •   Nº 6',
 townhall:'stone aa9672 e4d7bb 586451 maple|TOWN HALL|LIBRARY   •   COUNTY RECORDS',
 bank:'stone a39582 f1d7a6 445955 marble|SAVINGS BANK|ESTABLISHED  1912',
 tavern:'cedar 69392e d7a962 853e2b oak|THE ANTLER|TAVERN    •    ROOMS',
 station:'lap 896541 ebd8ac 4c665b tile|ICY BROOK|BRANCH LINE    •    TICKETS',
 flats1:'shake 566e70 e6b86a 435b50 oak|OUTFITTERS|FISH   •   CAMP',
 flats2:'brick 985945 e6cd9e 6e4140 maple|BROOK BOOKS|USED   •   RARE'
}
const offset={'flats1':1.97,'flats2':1.97,'sugar':-1.39}
export const signShift=id=>offset[id]??0
const skins='reserve lap brick shake cedar plank metal enamel stone'.split(' ')
const floors='oak pine maple tile check stone marble'.split(' ')
export function sites(land,place){
 return land.structures.map((h,i)=>{
  const plan=place.architecture.find(p=>p.h.id===h.id)
  const [colors,title,detail]=schedules[h.id].split('|')
  const [skin,paint,trim,dado,floor]=colors.split(' ')
  const legacy=!plan
  const entry=plan?.doors.find(o=>o.id===h.id)||{x:h.x+h.door,z:h.z+h.d/2,y:h.y,w:2.07,h:2.19,axis:'z',side:'south'}
  const windows=plan?.windows||place.legacyWindows.filter(w=>w.building===h.id)
  const faces=plan?.doors.filter(o=>o.side)||[entry]
  const rooms=place.interiors.filter(f=>f.building===h.id)
  const top=plan?.top||(h.id==='lookout'?2.85:3.12)
  const [nx,nz]=[[0,1],[-1,0],[0,-1],[1,0]][h.turn||0]
  return {h,i,plan,entry,faces,windows,rooms,legacy,top,nx,nz,title,detail,
    skin,skinId:skins.indexOf(skin),floor,floorId:floors.indexOf(floor),paint:parseInt(paint,16),trim:parseInt(trim,16),dado:parseInt(dado,16)}
 })
}
export function seed(n){
 return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296}
}
// Resolve by instance origin instead of fragment colour alone. The stock
// renderer compacts its instance arrays on every cull. No instance index
// survives that operation. Reserve the top 8 rows for exact parcel data.
export function parcelMap(T,sites){
 const res=512,buf=new Float32Array(res*res*4)
 function set(x,z,values){buf.set(values,(z*res+x)*4)}
 const rgb=color=>new T.Color(color).toArray()
 for(const s of sites){
  const {h,i,skinId,floorId,paint,dado,top,entry}=s,id=i+1
  set(id,0,[h.x,h.z,h.w/2,h.d/2])
  set(id,1,[h.y,top,skinId,floorId])
  set(id,2,[...rgb(paint),h.architecture==='split-level'?(h.turn===2?-1:1):0])
  set(id,3,[...rgb(dado),h.id==='cottage'?2.88:3.42])
  set(id,4,[...rgb(h.wall).map(a=>a<.04045?a/12.92:((a+.055)/1.055)**2.4),id])
  set(id,5,[entry.x,entry.z,entry.y,s.title?1:0])
  set(id,6,[...rgb(h.roof).map(a=>a<.04045?a/12.92:((a+.055)/1.055)**2.4),s.legacy?1:0])
  for(let z=Math.floor(h.z-h.d/2-.32);z<=Math.floor(h.z+h.d/2+.32);z++)
   for(let x=Math.floor(h.x-h.w/2-.32);x<=Math.floor(h.x+h.w/2+.32);x++)
    set(x+256,z+256,[id,0,0,1])
 }
 const t=new T.DataTexture(buf,res,res,T.RGBAFormat,T.FloatType)
 t.needsUpdate=true;t.name='County parcel index'
 return t
}
