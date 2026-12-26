import {forecourt} from './forecourt.js'
import {architecture} from './architecture.js'
import {rubber} from './fittings.js'
import {roofs} from './rooftops.js'
import {shoreline} from './shore.js'
import {boulevard} from './boulevard.js'
import {loadStock} from './stock.js'
import {drains} from './collectors.js'
import {coachwork} from './fleet.js'
import {surfaces} from './streets.js'
import {grove} from './grove.js'
export async function evolve(c,lib){
 const root=c.host.root,batch=AstraR1.districtBatch(root)
 if(!batch)throw Error('Missing pre-merge District capture')
 const old=[...batch.bench,...batch.rubber.map(a=>a.o),...batch.highway.map(a=>a.o),...batch.fascias,...batch.shrub,...batch.fleet.map(a=>a.o),...batch.trees.flatMap(t=>t.parts)]
 c.own(()=>{for(const o of old)if(!o.parent)root.add(o)})
 coachwork(c,lib,batch)
 rubber(c,lib,batch.rubber,batch.bench.length)
 grove(c,lib,batch)
 shoreline(c,lib)
 await Promise.all([surfaces(c,lib),loadStock(c,lib)])
 if(c.cancelled)return
 boulevard(c,lib,batch)
 roofs(c,lib)
 forecourt(c,lib)
 await (globalThis.scheduler?.yield?.() ?? new Promise(done=>setTimeout(done,0)))
 if(!c.cancelled){architecture(c,lib);drains(c,lib)}
}

