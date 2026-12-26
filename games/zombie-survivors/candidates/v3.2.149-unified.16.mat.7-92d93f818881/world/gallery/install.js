import {fixtures} from './fixtures.js'
import {createMeridianFinishes} from './meridian.js'
import {evolution} from '../meridian/install.js'
export function install(c){
 const a=createMeridianFinishes(THREE,{...c.host.gallery,polish:false})
 c.local(a.group,65,c.host.scene,a.dispose)
 c.notes.push(a.stats)
 fixtures(c)
 evolution(c,a)
}
