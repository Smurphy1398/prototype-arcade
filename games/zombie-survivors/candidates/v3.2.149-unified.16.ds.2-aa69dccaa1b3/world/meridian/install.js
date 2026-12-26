import {glaze} from './glaze.js'
import {settle} from './settle.js'
import {kit} from './kit.js'
import {shops} from './shops.js'
import {arrival} from './arrival.js'
import {sales} from './sales.js'
import {props} from './props.js'
import {reading} from './reading.js'
import {cinema} from './cinema.js'
import {fashion} from './fashion.js'
import {palm} from './palm.js'
import {food} from './food.js'
import {passage} from './passage.js'
import {galleries} from './galleries.js'
import {north} from './north.js'
import {athletics} from './athletics.js'
import {showcases} from './showcases.js'
import {service} from './service.js'
import {garage} from './garage.js'
import {park} from './park.js'
import {fronts} from './fronts.js'
import {lots} from './lots.js'
import {roof} from './roof.js'
import {security} from './security.js'
import {staff} from './staff.js'
export function evolution(c,a){
 if(c.host.id!=='mall')return
 settle(c)
 glaze(c)
 const k=kit(c,a.maps,a.materials)
 shops(k,c)
 arrival(k,c)
 sales(k,c)
 props(k,c)
 reading(k,c)
 cinema(k,c)
 fashion(k,c)
 palm(k,c)
 food(k,c)
 passage(k,c)
 galleries(k,c)
 north(k,c)
 athletics(k,c)
 showcases(k,c)
 service(k,c)
 garage(k,c)
 park(k,c)
 fronts(k,c)
 lots(k,c)
 roof(k,c)
 security(k,c)
 staff(k,c)
 k.report()
}
