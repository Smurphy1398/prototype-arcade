import {winterField} from './woodland.mjs'
import {facades,labels} from './facades.mjs'
import {crossings} from './crossings.mjs'
import {housekeeping} from './housekeeping.mjs'
import {fittings} from './fittings.mjs'
import {furnishings} from './interior.mjs'
import {workshop} from './batch.mjs'
import {printShop} from './print.mjs'
import {exterior} from './exterior.mjs'
export function decorate(c,sites,tex,land,place,wind){
 labels(c,sites)
 const atlas=printShop(THREE,sites)
 const w=workshop(c,tex,atlas,wind)
 for(const s of sites){
  const j=w.units('Snow and trim / '+s.h.id,68)
  exterior(j,s,atlas.tiles);facades(j,s,atlas.tiles)
  j.finish()
  const room=w.units('Rooms / '+s.h.id,26);furnishings(room,s,atlas.tiles);fittings(room,s,atlas.tiles)
  housekeeping(room,s,atlas.tiles);room.finish()
 }
 crossings(w,land,place)
 winterField(c,w,land,place)
 c.details=sites.map(s=>({id:s.h.id,skin:s.skin,floor:s.floor,fixtures:s.fixtures,fittings:s.log||[],art:s.art?.length||0}))
 c.notes.push(['dressing',w.stats])
}

