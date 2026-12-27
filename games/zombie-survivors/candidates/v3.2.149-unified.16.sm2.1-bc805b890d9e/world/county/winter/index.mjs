import {millwork} from './millwork.mjs'
import {hoarfrost} from './glazing.mjs'
import {prune} from './prune.mjs'
import {decorate} from './dressing.mjs'
import {sites,parcelMap} from './sites.mjs'
import {roomField} from './light.mjs'
import {cladding} from './surfaces.mjs'
import {landscape} from './landscape.mjs'
import {squalls} from './weather.mjs'

export function winter(c,land,place,tex){
 const T=THREE,county=sites(land,place)
 const breeze=squalls(c)
 const {t,fixtures}=roomField(T,county,place)
 c.own(()=>t.dispose())
 if(c.coat&&c.host.renderer.capabilities.floatVertexTextures){
  const parcels=parcelMap(T,county)
  c.own(()=>parcels.dispose())
  hoarfrost(c);millwork(c,county);prune(c,parcels);cladding(c,parcels,t,tex)
  landscape(c,land,place,breeze,county)
 }
 decorate(c,county,tex,land,place,breeze)
 c.notes.push(['Long Winter',county.length,fixtures])
}

