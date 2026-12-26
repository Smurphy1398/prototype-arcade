/* ZSS Run Intelligence · recorder core (schema zss.run v1).
 * No game code in here: the engine passes a small `host` (see the adapter at the end of engine.js), so this file runs in Node tests.
 * Cheap by design: fixed typed buffers per frame, objects only when something happens, writing in idle time.
 * Nothing is named by list: weapons, items, infected, maps, places, notices and states are recorded under the ids and names the game itself uses. */
(function(root){
'use strict'
const SCHEMA={
  name:'zss.run',v:1,
  about:'One file per life. Each line is one chunk (about 10 s of play). Join the lines by seq. t is active play time in ms (menus excluded), at/from/to are world metres, y is height of the feet.',
  units:{t:'ms of active play since the run started',at:'[x, y, z] metres, y = feet height',yaw:'radians, 0 looks toward -z, forward = (-sin yaw, -cos yaw)',who:'number of one infected body in this run; the same number is the same body until it dies'},
  strings:'Chunk field strings=[firstIndex,[text...]]. Columns marked * hold an index into the joined list.',
  track:{everyMs:500,note:'Flat list of integers, one row per half second of play.',
    cols:['t','x_cm','y_cm','z_cm','yaw_mrad','pitch_mrad','hp_x10','flags','input','held*','place*','alive','near5','near15','near40','nearest_cm','nearestKind*','nearestDy_cm','frames','frameMs_sum','frameMs_max_x10'],
    meaning:{alive:'living infected on the map',near5:'infected within 5 m on about the same floor (3 m)',near15:'the same within 15 m',near40:'within 40 m on any floor',nearest_cm:'closest infected on about the same floor, -1 when none',nearestDy_cm:'its height above the player',frames:'frames drawn in this row',frameMs_sum:'their total time',frameMs_max_x10:'slowest one, tenths of a ms'}},
  flags:{1:'on ground',2:'crouching',4:'aiming down sights',8:'trigger held',16:'reloading',32:'sprint key',64:'on ladder',128:'vaulting',256:'flashlight on',512:'mouse captured',1024:'third person'},
  input:{1:'forward',2:'left',4:'back',8:'right',16:'jump',32:'sprint',64:'use'},
  moments:{note:'Black box. The 12 s around something worth a look, ten rows a second.',everyMs:100,
    head:['t','x_cm','y_cm','z_cm','yaw_mrad','pitch_mrad','hp_x10','flags','input','bodies'],
    body:['who','kind*','x_dm','y_dm','z_dm','state*','hp'],
    layout:'Each row is head, then `bodies` groups of body: the closest infected, up to eight, any floor.'},
  events:{common:{t:'when',k:'what kind',wave:'wave number',at:'where the player stood',id:'the game id of the thing',n:'amount',c:'count',d:'distance in metres',ms:'duration'},
    kinds:{run_start:'the run began',run_end:'id = cause; by = last thing that hurt the player',wave_start:'n = wave',wave_end:'n = kills in the wave; full totals are in waves[]',
      hit:'damage dealt to one body, joined while hits are under 1 s apart: id infected, who, by weapon, how the game labelled the hit, n damage, c hits',
      kill:'id infected, who, by weapon, how, d',partner_kill:'co-op: the other player killed id, who. Not in this player\'s totals',fire:'shots joined per second: id weapon, c count',swing:'melee swings joined per second: id weapon, c count; what they hit is in hit',
      hurt:'damage taken: id what did it. An infected here is the closest body to the point the game says the hit came from (src="nearest"). via = game functions that applied it, hp = after',
      heal:'health went up by n',hp_change:'health changed outside the normal damage path',throw:'something left the hand: id = the item, whether or not it hit',camera:'the camera changed: id = fp, follow or shoulder',land:'landed after a drop of n metres, dmg = fall damage',
      item:'carried amount changed by n; why = pickup source, drop, craft or empty when the game did not say',equip:'now holding id',craft:'made id',search:'finished searching a container or body: id kind, first = first time',package:'opened a care package: id = which kind',
      use:'a press of E. ok = it did something; id = door, search, pickup, package, ladder, jukebox, workbench, other or nothing. aim, label, d = the target the game had in focus; unfocused = it had none, so this is only the closest door, container or boards in front. prompt = the text on screen, why = the message or reason of a refusal (release = E let go early, lost = looked away), part = how much of a search was done (0 to 1), to = open or closed, got = item ids. The same failed press repeated within 4 s is one record: c tries over ms',
      door_broken:'a door was broken through: id, spot, d',
      barricade_commit:'boards were nailed over the opening id: hp of `of`, left boards of slots, spot, boards and nails still carried',barricade_repair:'one more board: plan = restore, reinforce or patch, the state after it',barricade_pry:'one board taken off, the state after it (left 0 = opening clear)',
      barricade_refused:'the game turned a placement or repair down: what, boards, nails and hammer carried',
      barricade_damage:'damage to one barricade, joined for up to 5 s or until a board is lost: n damage, lost boards, the state after it, broken, near = infected within 2.5 m and nearest = the closest one\'s id; near 0 points to fire, a blast or a tool',
      barricades:'at the start of a wave, every standing barricade: list of [x, z, health %, boards]',
      area:'entered the named place id',state:'screen changed: id = new screen (loading = the load before play, not counted as play), from = old one, ms = real time spent in it',notice:'text the game showed the player',objective:'the mission changed',
      stuck:'movement keys held for 3 s with under 0.4 m moved',teleport:'position changed n metres between two frames; gap_ms = time between them when it was long (menu or hitch)',error:'the game reported an error',
      other:'Any other k is an event of the game itself, copied with its plain fields. New systems appear here without changes to the recorder.'}},
  waves:'Totals per wave, exact even when single events were dropped: kills by infected and by weapon, damage in and out by source, shots, hits, items, frames, fpsAvg, fpsLow1 (mean of the slowest 1 %), distance_m, calmMs (no combat for 8 s), views (first and third person: ms, shots, hits, swings, kills, taken).',
  provenance:'head.by is human, automated or unknown, with reasons in byWhy. Doubt is always unknown. human needs a browser a person marked as theirs (Run Intelligence page), hand-like input and no test signal.'
}
const TRACK=SCHEMA.track.cols.length, HEADN=10, BODY=7, NEAR=8, BOXW=HEADN+BODY*NEAR, BOXN=120, TROWS=128
const BOX_MS=100, TRACK_MS=500, CALM_MS=8000, FLUSH_MS=10000
const LIMIT={events:20000,moments:60,textLen:140,perKind:{hit:240,notice:40}, perKindDefault:80}
const r1=x=>Math.round(x*10)/10, r2=x=>Math.round(x*100)/100
const add=(o,k,n)=>{o[k]=r1((o[k]||0)+n)}

function create(host){
  let run=null,serial=0,lastError='',errors=0
  const near=new Int32Array(NEAR),nearD=new Float64Array(NEAR),foe=new Float64Array(4),pose=new Float64Array(7)
  const fail=e=>{errors++;lastError=String(e&&e.message||e).slice(0,160)}
  const now=()=>host.now()

  function str(s){
    s=String(s==null?'':s).slice(0,80)
    let i=run.dict.get(s)
    if(i===undefined){i=run.dict.size;run.dict.set(s,i);run.newStrings.push(s)}
    return i
  }
  function here(){return [r2(pose[0]),r2(pose[1]),r2(pose[2])]}
  function clean(f){
    const o={}
    let n=0
    for(const k in f){
      const v=f[k]
      if(v===undefined||v===null||typeof v==='function')continue
      if(++n>16)break
      if(typeof v==='number'){if(Number.isFinite(v))o[k]=r2(v)}
      else if(typeof v==='boolean')o[k]=v
      else if(typeof v==='string')o[k]=v.slice(0,LIMIT.textLen)
      else if(Array.isArray(v))o[k]=v.slice(0,16).map(x=>typeof x==='number'?r2(x):typeof x==='string'?x.slice(0,60):Array.isArray(x)?x.slice(0,4):null)
    }
    return o
  }
  /* The one way in. Unknown kinds are kept. A flood of one kind is thinned and counted, never silent. */
  function event(kind,fields,t){
    if(!run)return null
    kind=String(kind).slice(0,40)
    if(kind==='search'&&run.w)run.w.searches++       // counted here so a thinned flood still adds up
    const h=run.head,slot=Math.floor(run.t/10000)
    let b=run.budget.get(kind)
    if(!b||b.slot!==slot)run.budget.set(kind,b={slot,n:0})
    if(++b.n>(LIMIT.perKind[kind]||LIMIT.perKindDefault)||h.events>=LIMIT.events&&!/^(run|wave)_/.test(kind)){
      h.dropped[kind]=(h.dropped[kind]||0)+1
      return null
    }
    const e={t:Math.round(t===undefined?run.t:t),k:kind,wave:h.wave,at:here(),...clean(fields||{})}
    h.events++
    run.ev.push(e)
    run.dirty=true
    return e
  }

  /* ---- waves ---- */
  const sight=()=>({ms:0,shots:0,hits:0,swings:0,kills:0,taken:0})
  function seen(k,n){if(run.w){const o=run.w.views[run.view==='fp'?'first':'third'];o[k]=r1(o[k]+n)}}
  function newWave(w){
    run.head.wave=w
    if(w>run.head.topWave)run.head.topWave=w
    run.w={wave:w,t0:Math.round(run.t),ms:0,kills:0,killsOf:{},killsBy:{},out:{},in:{},shots:{},hits:0,items:{},healed:0,searches:0,frames:0,fpsAvg:null,fpsLow1:null,distance_m:0,calmMs:0,views:{first:sight(),third:sight()}}
    run.hist.fill(0)
    event('wave_start',{n:w})
  }
  function rates(w){
    if(!w.frames)return
    const h=run.hist,take=Math.max(1,Math.ceil(w.frames/100))
    let left=take,slow=0,ms=0
    for(let i=h.length-1;i>0;i--){
      const n=h[i]
      if(!n)continue
      ms+=n*i
      if(left>0){const u=Math.min(left,n);slow+=u*i;left-=u}
    }
    w.fpsAvg=ms?r1(2000*w.frames/ms):null
    w.fpsLow1=slow?r1(2000*take/slow):null
  }
  function endWave(){
    const w=run.w
    if(!w)return
    closeHits(true)
    rates(w)
    w.views.first.ms=Math.round(w.views.first.ms);w.views.third.ms=Math.round(w.views.third.ms)
    w.ms=Math.round(w.ms);w.calmMs=Math.round(w.calmMs);w.distance_m=r1(w.distance_m)
    event('wave_end',{n:w.kills,ms:w.ms})
    run.waves.push(w)
    run.w=null
    run.dirty=true
  }

  /* ---- combat ---- */
  const body=z=>String(host.foeKind(z)).split('+')[0]      // "runner+nightmare" is still the same runner
  function who(z){
    if(!z)return 0
    /* Another kind in the same slot is another body, even when the slot was refilled between two looks. */
    if(z._riRun!==run.serial||z.alive&&(z._riGone||body(z)!==z._riKind)){z._riRun=run.serial;z._riGone=false;z._riKind=body(z);z._riN=++run.bodies}
    return z._riN
  }
  function gap(z){
    if(!host.foe(z,foe))return undefined        // dying or gone: the buffer still holds another body
    return r1(Math.hypot(foe[0]-pose[0],foe[1]-pose[1],foe[2]-pose[2]))
  }
  function hit(z,amount,by,how){
    if(!run||!(amount>0))return
    const h=run.head
    run.lastCombat=run.t;run.hitNow=true
    h.dmgOut=r1(h.dmgOut+amount)
    if(run.w)add(run.w.out,by,amount)
    const id=who(z),key=id+'|'+by+'|'+how
    let o=run.openHits.get(key)
    if(!o){
      if(run.openHits.size>200)closeHits(true)
      run.openHits.set(key,o={t:run.t,last:run.t,id:host.foeKind(z),who:id,by,how,n:0,c:0,d:gap(z),at:here()})
    }
    o.n+=amount;o.c++;o.last=run.t
  }
  function closeHits(all){
    for(const [key,o] of run.openHits){
      if(!all&&run.t-o.last<1000&&run.t-o.t<4000)continue
      run.openHits.delete(key)
      event('hit',{id:o.id,who:o.who,by:o.by,how:o.how||undefined,n:r1(o.n),c:o.c,d:o.d,ms:Math.round(o.last-o.t)||undefined,at:o.at},o.t)
    }
    for(const [id,o] of run.openFire){
      if(!all&&run.t-o.t<1000)continue
      run.openFire.delete(id)
      event(o.k||'fire',{id:o.id||id,c:o.c},o.t)
    }
  }
  function kill(z,by,how,d){
    if(!run)return
    const id=host.foeKind(z)
    run.head.kills++
    run.lastCombat=run.t
    if(run.w){run.w.kills++;add(run.w.killsOf,id,1);add(run.w.killsBy,by,1);seen('kills',1)}
    event('kill',{id,who:who(z),by,how:how||undefined,d:d===undefined?gap(z):d})
    z._riGone=true               // the slot is reused later: the next life gets its own number
  }
  function shot(id,landed){
    if(!run)return
    const h=run.head
    h.shots++
    if(landed)h.hits++
    if(run.w){add(run.w.shots,id,1);seen('shots',1);if(landed){run.w.hits++;seen('hits',1)}}
    const o=run.openFire.get(id)
    if(o)o.c++
    else run.openFire.set(id,{t:run.t,c:1})
  }
  function swing(id){                    // melee: kept apart from shots, so gun accuracy stays gun accuracy
    if(!run)return
    const h=run.head
    h.swings=(h.swings||0)+1
    if(run.w){add(run.w.swings||(run.w.swings={}),id,1);seen('swings',1)}
    const key='swing|'+id,o=run.openFire.get(key)
    if(o)o.c++
    else run.openFire.set(key,{t:run.t,c:1,k:'swing',id})
  }
  function hurt(f){
    if(!run||!(f.n>0))return
    const h=run.head
    run.lastCombat=f.id==='fall'?run.lastCombat:run.t
    run.lastHurt=f.id
    h.dmgIn=r1(h.dmgIn+f.n)
    if(run.w){add(run.w.in,f.id,f.n);seen('taken',f.n)}
    const e=run.hurtRow
    if(e&&e.id===f.id&&e.who===f.who&&run.t-e.t<600){e.n=r1(e.n+f.n);e.c=(e.c||1)+1;e.hp=r1(f.hp)}
    else run.hurtRow=event('hurt',f)
    run.recentLoss=(run.t-run.recentLossT<1500?run.recentLoss:0)+f.n
    run.recentLossT=run.t
    if(run.recentLoss>=.3*host.maxHp()){moment('big_damage',2,f.id);run.recentLoss=0}
  }

  /* ---- black box ---- */
  function moment(why,rank,detail){
    if(!run)return
    if(run.want){if(rank>run.want.rank){run.want.why=why;run.want.rank=rank;run.want.detail=detail};return}
    if(run.t-run.lastMoment<8000&&rank<=run.lastRank)return
    if(run.head.moments>=LIMIT.moments&&rank<4)return
    run.want={why,rank,detail,t:run.t,due:run.t+2000}
  }
  function takeMoment(){
    const q=run.want
    run.want=null
    run.lastMoment=q.t;run.lastRank=q.rank
    const rows=[],n=Math.min(run.boxCount,BOXN)
    for(let i=n;i>0;i--){
      const at=((run.boxCount-i)%BOXN)*BOXW
      rows.push(Array.from(run.box.subarray(at,at+HEADN+run.box[at+9]*BODY)))
    }
    run.head.moments++
    run.moments.push({t:Math.round(q.t),why:q.why,detail:q.detail==null?undefined:String(q.detail).slice(0,120),wave:run.head.wave,rows})
    run.dirty=true
  }
  function look(){                       // nearest bodies, once per 100 ms
    const list=host.foes()
    let n=0
    run.alive=run.near5=run.near15=run.near40=0
    run.nearest=-1;run.nearestKind=0;run.nearestDy=0
    let bestSame=1e9,bestZ=null
    for(let i=0;i<list.length;i++){
      const z=list[i]
      if(!host.foe(z,foe)){if(z&&z.alive===false&&z._riRun===run.serial)z._riGone=true;continue}   // removed without a kill: the next body here gets a new number
      run.alive++
      const dx=foe[0]-pose[0],dz=foe[2]-pose[2],dy=foe[1]-pose[1],d=dx*dx+dz*dz
      if(d<1600){
        run.near40++
        if(dy<3&&dy>-3){
          if(d<225){run.near15++;if(d<25)run.near5++}
          if(d<bestSame){bestSame=d;bestZ=z;run.nearestDy=dy}
        }
        const dd=d+dy*dy
        if(n<NEAR||dd<nearD[n-1]){
          let j=n<NEAR?n++:n-1
          while(j>0&&nearD[j-1]>dd){nearD[j]=nearD[j-1];near[j]=near[j-1];j--}
          nearD[j]=dd;near[j]=i
        }
      }
    }
    if(bestZ){run.nearest=Math.sqrt(bestSame);run.nearestKind=str(host.foeKind(bestZ))}
    const b=run.box
    let o=(run.boxCount%BOXN)*BOXW
    b[o++]=run.t;b[o++]=pose[0]*100;b[o++]=pose[1]*100;b[o++]=pose[2]*100;b[o++]=pose[3]*1000;b[o++]=pose[4]*1000;b[o++]=pose[5]*10
    b[o++]=run.flags;b[o++]=run.input;b[o++]=n
    for(let k=0;k<n;k++){
      const z=list[near[k]]
      host.foe(z,foe)
      b[o++]=who(z);b[o++]=str(host.foeKind(z));b[o++]=foe[0]*10;b[o++]=foe[1]*10;b[o++]=foe[2]*10;b[o++]=str(host.foeState(z));b[o++]=foe[3]
    }
    run.boxCount++
  }
  function row(){
    if(run.rows>=TROWS){run.head.dropped.track=(run.head.dropped.track||0)+1;return}
    const b=run.track
    let o=run.rows*TRACK
    const held=host.held(),place=host.place()
    if(held!==run.held){run.held=held;event('equip',{id:held})}
    if(place!==run.place){run.place=place;event('area',{id:place})}
    b[o++]=run.t;b[o++]=pose[0]*100;b[o++]=pose[1]*100;b[o++]=pose[2]*100;b[o++]=pose[3]*1000;b[o++]=pose[4]*1000;b[o++]=pose[5]*10
    b[o++]=run.flags;b[o++]=run.inputRow;b[o++]=str(held);b[o++]=str(place);b[o++]=run.alive;b[o++]=run.near5;b[o++]=run.near15;b[o++]=run.near40
    b[o++]=run.nearest<0?-1:run.nearest*100;b[o++]=run.nearestKind;b[o++]=run.nearestDy*100;b[o++]=run.fN;b[o++]=run.fSum;b[o++]=run.fMax*10
    run.rows++
    run.fN=run.fSum=run.fMax=0
    run.dirty=true
  }

  /* A screen change is noticed by whichever comes first, a frame or a tick, so time in a menu is never play time. */
  function screen(a){
    const s=host.state()
    if(s===run.state)return
    event('state',{id:s,from:run.state,ms:Math.round(a-run.stateAt)})
    run.head.screens[run.state]=Math.round((run.head.screens[run.state]||0)+a-run.stateAt)
    run.state=s;run.stateAt=a;run.lastFrame=a
  }
  function jumped(d,dy,gap){
    const e={n:r1(Math.hypot(d,dy)),from:[r2(run.px),r2(run.py),r2(run.pz)]}
    if(gap>=500)e.gap_ms=Math.round(gap)
    event('teleport',e);moment('teleport',2)
  }
  /* ---- every played frame ---- */
  function frame(){
    if(!run)return
    const a=now(),gap=a-run.seenAt
    run.seenAt=a
    try{
      screen(a)
      const dt=a-run.lastFrame
      run.lastFrame=a
      host.pose(pose)
      if(run.state==='loading'){run.px=pose[0];run.py=pose[1];run.pz=pose[2];run.hp=pose[5];return}     // not play: no time, no route, no frame rate
      if(!(dt>0&&dt<5000)){
        /* Back from a menu or a very long stop: nobody walked, so any real change of place is a jump. */
        if(run.px===run.px){const d=Math.hypot(pose[0]-run.px,pose[2]-run.pz),dy=pose[1]-run.py;if(d>3||Math.abs(dy)>2.5)jumped(d,dy,gap)}
        run.px=pose[0];run.py=pose[1];run.pz=pose[2];run.hp=pose[5];return}
      run.t+=dt
      const w=run.w,h=run.head
      h.frames++
      run.fN++;run.fSum+=dt
      if(dt>run.fMax)run.fMax=dt
      {const keys=host.input();run.input|=keys;run.inputRow|=keys}
      if(w){
        w.frames++;w.ms+=dt
        w.views[run.view==='fp'?'first':'third'].ms+=dt
        run.hist[Math.min(run.hist.length-1,Math.max(1,Math.round(dt*2)))]++
        if(run.t-run.lastCombat>CALM_MS)w.calmMs+=dt
      }
      if(run.px===run.px){
        const dx=pose[0]-run.px,dz=pose[2]-run.pz,dy=pose[1]-run.py,d=Math.sqrt(dx*dx+dz*dz)
        if(d<3&&dy<2.5){if(w)w.distance_m+=d;h.distance+=d;run.stuckMoved+=d}
        /* A long gap (menu, hitch) allows ordinary movement for its length, up to 12 m/s; gap_ms says how long nobody was looking. */
        else if(dt<500||d>3+dt*.012||dy>2.5)jumped(d,dy,dt)
      }
      run.px=pose[0];run.py=pose[1];run.pz=pose[2]
      const dh=pose[5]-run.hp
      if(dh<-.4){event('hp_change',{n:r1(dh),hp:r1(pose[5])});h.dmgIn=r1(h.dmgIn-dh);if(w){add(w.in,'unexplained',-dh);seen('taken',-dh)}}
      else if(dh>.05){
        if(w)w.healed=r1(w.healed+dh)
        h.healed=r1(h.healed+dh)
        const e=run.healRow
        if(e&&run.t-e.t<4000)e.n=r1(e.n+dh)
        else run.healRow=event('heal',{n:r1(dh)})
      }
      run.hp=pose[5]
      const land=host.landing()
      if(land!==run.land){
        run.land=land
        if(land&&land.drop>1.2){
          event('land',{n:r1(land.drop),dmg:r1(land.damage||0),from:r1(land.from),to:r1(land.to)})
          if(land.damage>0)moment('fall',3,r1(land.drop)+' m')
        }
      }
      if(run.t>=run.boxAt){
        run.boxAt=run.t+BOX_MS
        run.flags=host.flags()
        const view=host.view?host.view():'fp'
        if(view!==run.view){run.view=view;event('camera',{id:view})}
        look()
        if(run.openHits.size||run.openFire.size)closeHits(false)
        if(run.want&&run.t>=run.want.due)takeMoment()
        // Pushing against something without moving.
        const push=(run.input&15)&&!(run.flags&(64|128))
        if(!push||run.stuckMoved>=.4){run.stuckAt=run.t;run.stuckMoved=0}
        else if(run.t-run.stuckAt>3000){run.stuckAt=run.t+17000;event('stuck',{});moment('stuck',1)}
        run.input=0
        if(run.t>=run.trackAt){run.trackAt=run.t+TRACK_MS;row();run.inputRow=0}
      }
    }catch(e){fail(e)}
    finally{
      const c=now()-a,s=run.head.self
      s.frames++;s.ms+=c
      if(c>s.maxMs)s.maxMs=c
    }
  }

  /* ---- a few times a second, menus included ---- */
  function tick(){
    if(!run)return
    const a=now()
    try{
      screen(a)
      run.ticks++
      if((!run.stock||run.ticks%4===0)&&run.head.frames)stock()
      if(run.ticks%20===0&&host.objective){
        const o=host.objective()
        const same=o&&o.replace(/\d+/g,'#') /* counters ticking are not a new mission */
        if(o&&same!==run.objective){run.objective=same;event('objective',{id:o})}
      }
      if(run.ticks%4===0)judge()
      if(a-run.lastFlush>FLUSH_MS&&!run.saving){run.saving=true;const mine=run;host.idle(()=>{if(run===mine){run.saving=false;flush()}})}
    }catch(e){fail(e)}
    finally{if(run){const c=now()-a;run.head.self.tickMs+=c;if(c>run.head.self.tickMaxMs)run.head.self.tickMaxMs=c}}
  }
  function stock(quiet){
    const cur=host.stock(),old=run.stock
    run.stock=cur
    if(!old){run.head.startStock=Object.fromEntries(Object.entries(cur).map(([k,v])=>[k,v.n]));return}
    for(const id in {...old,...cur}){
      const n=(cur[id]?cur[id].n:0)-(old[id]?old[id].n:0)
      if(!n)continue
      if(run.w)add(run.w.items,id,n)
      if(quiet||n<0&&(cur[id]||old[id]).spent)continue   // ammunition used by firing stays in the totals only
      const y=run.reasons.get(id)
      event('item',{id,n,why:y&&a5(y.t)?y.why:undefined})
    }
  }
  const a5=t=>now()-t<3000
  function because(id,why){if(run&&id){if(run.reasons.size>80)run.reasons.clear();run.reasons.set(id,{why:String(why||'').slice(0,40),t:now()})}}

  /* ---- who played: from signals, reasons kept, doubt stays unknown ---- */
  function input(e){
    if(!run)return
    const p=run.play
    if(!e.isTrusted){p.synthetic++;return}
    if(e.type==='keydown'){if(!e.repeat)p.keys++;return}
    if(e.type==='mousedown'){p.clicks++;return}
    if(!e.movementX&&!e.movementY)return
    p.moves++
    const s=Math.floor(now()/250)
    if(s!==p.slot){p.slot=s;p.burst=0}
    if(++p.burst>=18){if(p.burst===18)p.fast++}          // 72+ mouse reports a second: a hand on a real mouse
    if(p.steps.size<64)p.steps.add(e.movementX+','+e.movementY)
  }
  function judge(){
    const h=run.head,p=run.play,why=host.signals()
    if(p.synthetic>3)why.push('input events made by a script')
    for(const w of why)run.flagged.add(w)
    if(run.flagged.size){h.by='automated';h.byWhy=[...run.flagged].slice(0,8);return}
    const need=host.doubts?[...host.doubts()]:[]                   // cheats and test buttons: could still be a person, so never automated
    for(const w of need)run.doubted.add(w)
    need.splice(0,need.length,...run.doubted)
    if(run.t<20000)need.push('less than 20 s of play')
    if(p.keys<10)need.push('few key presses')
    if(p.fast<4)need.push('no fast mouse movement')
    if(p.steps.size<30)need.push('little variety in mouse movement')
    /* A careful script can move a mouse like a hand. Only a browser a person has marked as theirs makes a run human. */
    if(!need.length&&!(host.person&&host.person()))need.push('input looks like a person, but this browser is not marked as one a person plays in')
    h.by=need.length?'unknown':'human'
    h.byWhy=need.length?need.slice(0,8):['a person marked this browser as theirs, the input looks like a hand, and there are no test signals']
  }

  /* ---- run life ---- */
  function start(extra){
    if(run)finish('restarted')
    const m=host.meta(),wall=host.wall()
    const id='r'+wall.toString(36)+'-'+host.random().toString(36).slice(2,8).padEnd(6,'0')
    host.pose(pose)
    run={serial:++serial,t:0,dirty:true,seq:0,ticks:0,lastFlush:now(),lastFrame:now(),dict:new Map(),newStrings:[],budget:new Map(),ev:[],waves:[],moments:[],w:null,
      hist:new Uint32Array(1001),track:new Int32Array(TRACK*TROWS),rows:0,box:new Int32Array(BOXW*BOXN),boxCount:0,boxAt:0,trackAt:0,fN:0,fSum:0,fMax:0,flags:0,view:'fp',input:0,inputRow:0,
      px:NaN,py:0,pz:0,hp:NaN,land:host.landing(),held:null,place:null,alive:0,near5:0,near15:0,near40:0,nearest:-1,nearestKind:0,nearestDy:0,
      openHits:new Map(),openFire:new Map(),hurtRow:null,healRow:null,lastHurt:null,recentLoss:0,recentLossT:-1e9,lastCombat:-1e9,hitNow:false,bodies:0,
      want:null,lastMoment:-1e9,lastRank:0,stuckAt:0,stuckMoved:0,stock:null,reasons:new Map(),objective:null,state:host.state(),stateAt:now(),seenAt:now(),ending:null,flagged:new Set(),doubted:new Set(),
      play:{synthetic:0,keys:0,clicks:0,moves:0,slot:0,burst:0,fast:0,steps:new Set()},
      head:{schema:SCHEMA.name,v:SCHEMA.v,id,started:wall,...m,by:'unknown',byWhy:[],activeMs:0,wave:0,topWave:0,kills:0,dmgIn:0,dmgOut:0,healed:0,shots:0,hits:0,distance:0,frames:0,events:0,moments:0,dropped:{},screens:{},
        self:{frames:0,ms:0,maxMs:0,tickMs:0,tickMaxMs:0,writes:0,writeMs:0,writeMaxMs:0}}}
    str('')
    event('run_start',{id:m.build,...(extra||{})})
    return id
  }
  /* Facts such as the seed are settled by the game a moment after the start. */
  function facts(f){if(run)Object.assign(run.head,f)}
  function chunk(end){
    const h=run.head
    h.activeMs=Math.round(run.t)
    h.distance=r1(h.distance)
    h.self.ms=r2(h.self.ms);h.self.maxMs=r2(h.self.maxMs);h.self.tickMs=r2(h.self.tickMs);h.self.tickMaxMs=r2(h.self.tickMaxMs)
    if(run.w)rates(run.w)
    const c={v:SCHEMA.v,run:h.id,seq:run.seq,wall:host.wall(),head:{...h,errors:errors||undefined,lastError:lastError||undefined}}
    if(run.seq===0)c.schema=SCHEMA
    if(run.newStrings.length)c.strings=[run.dict.size-run.newStrings.length,run.newStrings]
    if(run.rows)c.track=Array.from(run.track.subarray(0,run.rows*TRACK))
    if(run.ev.length)c.events=run.ev
    if(run.waves.length)c.waves=run.waves
    if(run.moments.length)c.moments=run.moments
    if(run.w)c.cur=run.w
    if(end)c.end=end
    return c
  }
  function flush(end,urgent){
    if(!run||!run.dirty&&!end)return
    const a=now(),s=run.head.self
    try{
      if(end&&end.cause!=='page closed')judge()
      const c=chunk(end),text=JSON.stringify(c)
      host.store(run.head.id,c.seq,text,c.head,!!end,!!urgent)
      run.seq++
      run.newStrings=[];run.rows=0;run.ev=[];run.waves=[];run.moments=[]
      run.hurtRow=run.healRow=null
      run.dirty=false
      run.lastFlush=a
    }catch(e){fail(e)}
    const ms=now()-a
    s.writes++;s.writeMs=r2(s.writeMs+ms)
    if(ms>s.writeMaxMs)s.writeMaxMs=r2(ms)
  }
  function finish(cause){
    if(!run)return
    try{
      if(run.stock)stock(true)
      if(run.want||cause==='death'){run.want=run.want||{t:run.t,rank:5};if(cause==='death'){run.want.why='death';run.want.detail=run.lastHurt;run.want.t=run.t};if(run.boxCount)takeMoment()}
      closeHits(true)
      endWave()
      event('run_end',{id:cause,by:cause==='death'?run.lastHurt:undefined})
    }catch(e){fail(e)}
    flush({cause,by:cause==='death'?run.lastHurt||undefined:undefined},true)
    run=null
  }
  /* The tab is going away. The run may go on after a cancelled close, so this only saves what is there. */
  function leaving(){if(run){run.dirty=true;try{closeHits(true)}catch(e){fail(e)};flush({cause:'page closed'},true)}}
  const guard=f=>function(...a){try{return f.apply(null,a)}catch(e){fail(e)}}
  return {start:guard(start),facts:guard(facts),finish:guard(finish),leaving:guard(leaving),flush:guard(()=>flush()),frame,tick,event:guard((k,f,t)=>{event(k,f,t)}),time:()=>run?run.t:0,
    wave:guard(w=>{if(run){endWave();newWave(w)}}),hit:guard(hit),kill:guard(kill),far:guard(z=>run?gap(z):undefined),shot:guard(shot),swing:guard(swing),hurt:guard(hurt),moment:guard(moment),because:guard(because),craft:guard(id=>{if(run){stock();event('craft',{id});because(id,'craft')}}),
    input:guard(input),hitNow(v){if(run){const o=run.hitNow;run.hitNow=!!v;return o}},who:guard(z=>run?who(z):0),syncHp:guard(()=>{if(run){host.pose(pose);run.hp=pose[5]}}),
    id:()=>run?run.head.id:null,status:()=>({open:!!run,errors,lastError,head:run?JSON.parse(JSON.stringify(run.head)):null})}
}

/* DS-A1 >>> run reports to a receiver elsewhere. The packer writes its address into the page head: window.ZSS_RUN_RECEIVER="https://...".
 * It is used only on the Arcade's own address, and only after the player said yes. Empty (the normal case): remote() is null and everything below stays asleep. Off switch: window.__dsA1Remote=false before this file loads. */
const SEND='zss.run-intel.send',PAGE='https://smurphy1398.github.io',WAITS=[30,120,600]                 // seconds of silence after a failure; after the fourth, nothing more until the next visit
/* Addresses, folders, names of people's accounts and mail addresses never leave the browser. Works on the finished JSON text; what it puts in is plain text. */
function strip(text){
  const keep=/^(map|difficulty|waves|seed|opening|trace|quick|dev|drive|coop|role)=[\w-]{0,24}$/
  const cut=(sign,re,to)=>{if(sign.test(text))text=text.replace(re,to)}                   // most pieces hold none of these: one quick look each
  cut(/"launch":"/,/"launch":"((?:[^"\\]|\\.)*)"/g,(_,q)=>'"launch":"?'+q.replace(/^\?/,'').split('&').filter(p=>keep.test(p)).join('&')+'"')
  cut(/:\/\//,/(?:blob:)?\b(?:https?|wss?|file|chrome-extension|moz-extension):\/\/[^"\\\s)]*/gi,m=>'[page]/'+(m.replace(/^(?:blob:)?[\w-]+:\/+[^/]*/i,'').split(/[?#]/)[0].split('/').pop()||'').slice(0,90))
  cut(/[A-Za-z]:(?:\\\\|\/)/,/\b[A-Za-z]:(?:\\\\|\/)(?:[^"\\]|\\\\)*/g,'[folder]')
  cut(/\/(?:Users|home)\//,/\/(?:Users|home)\/[^"\\\s]*/g,'[folder]')
  cut(/@/,/[\w.+-]{1,64}@[\w-]{1,64}\.[\w.-]{2,64}/g,'[mail]')
  cut(/\d\.\d{1,3}\.\d{1,3}\.\d/,/\b\d{1,3}(?:\.\d{1,3}){3}\b/g,'[address]')
  return text
}
function remote(win){
  if(!win||win.__dsA1Remote===false)return null
  if(win.__dsA1Remote)return win.__dsA1Remote
  let url=''
  try{
    const to=String(win.ZSS_RUN_RECEIVER||'').replace(/\/$/,''),here=win.location.origin
    if(here===PAGE&&/^https:\/\/[a-z0-9.-]+$/.test(to)||/^http:\/\/127\.0\.0\.1:\d+$/.test(to)&&/^http:\/\/127\.0\.0\.1:\d+$/.test(here))url=to      // the second is for tests on this PC
  }catch(e){}
  if(!url)return null
  let quietTill=0,fails=0,over=false,last='',memory=null
  const flying=new Set(),hear=new Set()
  const read=()=>{try{const o=JSON.parse(win.localStorage.getItem(SEND)||'null');return o&&(o.answer==='yes'&&Number.isFinite(o.since)&&/^[a-f0-9]{16}$/.test(o.who)||o.answer==='no')?o:{}}catch(e){return memory||{answer:'no',blocked:true}}}
  const stop=()=>{for(const c of flying)c.abort();flying.clear()}
  const told=()=>{if(read().answer!=='yes')stop();for(const f of hear)try{f()}catch(e){}}
  function set(yes){
    const was=read()
    if(yes&&was.answer==='yes')return
    const o=yes?{v:1,answer:'yes',since:Date.now(),who:Array.from(win.crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('')}:{v:1,answer:'no'}
    try{win.localStorage.setItem(SEND,JSON.stringify(o));memory=null}catch(e){memory={v:1,answer:'no'}}      // an answer that cannot be remembered never counts as a yes
    if(yes){quietTill=0;fails=0;over=false}
    told()
  }
  win.addEventListener&&win.addEventListener('storage',e=>{if(e.key===SEND||e.key===null)told()})
  const startOf=id=>parseInt(String(id).slice(1).split('-')[0],36)
  const wants=id=>{const a=read();return a.answer==='yes'&&startOf(id)>=a.since}
  const wantsLife=raw=>{const a=read(),m=/"id":"[^"\/]*\/([\d.]+)\/([\d.]+)\//.exec(raw.slice(0,300));return a.answer==='yes'&&!!m&& +m[1]+ +m[2]>=a.since}
  const ready=()=>!over&&Date.now()>=quietTill&&read().answer==='yes'
  /* Browser and graphics card explain slow starts. They go with the first piece of a run and with every performance log. */
  function gpu(name){const o=read();if(o.answer!=='yes')return;try{win.localStorage.setItem(SEND,JSON.stringify({...o,gpu:strip(String(name)).slice(0,160)}))}catch(e){}}
  function browser(){
    const u=String(win.navigator&&win.navigator.userAgent||''),m=/(Edg|OPR|Firefox)\/([\d.]+)/.exec(u)||/(HeadlessChrome|Chrome)\/([\d.]+)/.exec(u)||/(Version)\/([\d.]+).*Safari/.exec(u)
    return {browser:m?({Edg:'Edge',OPR:'Opera',Version:'Safari'}[m[1]]||m[1])+' '+m[2].split('.')[0]:'unknown',system:(/Windows|Mac OS X|CrOS|Android|iPhone|iPad|Linux/.exec(u)||['unknown'])[0]}
  }
  const withClient=(text,what,path)=>what==='performance'||what==='append'&&/seq=0\b/.test(path)?'{"client":'+JSON.stringify({...browser(),gpu:read().gpu||undefined})+','+text.slice(1):text
  /* true: it arrived. 'refused': the receiver will never take this one, so it is not sent again. false: later. */
  async function tell(path,body,urgent){
    if(!urgent&&ready()&&win.requestIdleCallback)await new Promise(r=>win.requestIdleCallback(r,{timeout:1000}))      // cleaning the text waits for a free moment between frames
    if(!ready())return false
    const what=/^\/(append|performance|note)\b/.exec(path)
    if(!what||what[1]==='append'&&!wants(/run=([^&]*)/.exec(path)[1])||what[1]==='performance'&&!wantsLife(body))return false
    const c=win.AbortController?new win.AbortController():null,t=c&&win.setTimeout(()=>c.abort(),8000)
    if(c)flying.add(c)
    try{
      const text=withClient(strip(body),what[1],path),bytes=text.length
      /* text/plain: no second request to ask for permission first, which a closing page could not wait for. */
      const r=await win.fetch(url+'/run-intel/v1'+path+(path.includes('?')?'&':'?')+'from='+read().who,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:text,keepalive:!!urgent&&bytes<60000,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:c?c.signal:undefined})
      if(r.ok){fails=0;return true}
      last='answer '+r.status
      if(r.status===409){fails=0;return true}                                            // this piece number of this run is there already
      if([400,413].includes(r.status)){fails=0;return 'refused'}
      if([403,404,405,415].includes(r.status)){over=true;return false}                    // wrong page, unknown build or no receiver there
      wait(+(r.headers&&r.headers.get&&r.headers.get('Retry-After'))||0)
      return false
    }catch(e){if(read().answer==='yes'){last=String(e&&e.message||e).slice(0,160);wait(0)}return false}
    finally{if(c){win.clearTimeout(t);flying.delete(c)}}
  }
  function wait(s){if(s>1800||fails>=WAITS.length){over=true;return}quietTill=Date.now()+1000*Math.max(s,WAITS[fails]);fails++}
  const far={answer:()=>read().answer||'',blocked:()=>!!read().blocked,set,wants,wantsLife,ready,post:tell,gpu,on:f=>{hear.add(f)},status:()=>({url,answer:read().answer||'',ready:ready(),fails,over,quietTill,lastError:last})}
  win.__dsA1Remote=far
  watch(win,far)
  return far
}
/* A page that breaks before a match runs has no run to put its error in. It gets a small one of its own: same pieces, one error list, ended by "page error". */
function watch(win,far){
  if(!win.addEventListener)return
  const list=[];let count=0,sent=false,timer=0
  const live=()=>{try{return win.__zssRunIntel.status().recorder.open}catch(e){return false}}
  function add(text,line,own){
    if(sent&&!live()||++count>40||far.answer()!=='yes')return
    text=String(text||'').slice(0,140)
    if(live()){if(own)win.__zssRunIntel.event('error',{text,line});return}                // the match records its own window errors
    if(list.length<16)list.push({text,line})
    if(!timer)timer=win.setTimeout(send,5000)
  }
  function send(){
    if(sent||!list.length||far.answer()!=='yes')return
    sent=true
    const meta=n=>{const m=win.document.querySelector('meta[name="'+n+'"]');return m?m.content:''},store=browserStore(win),q=new URLSearchParams(win.location.search)
    const r=create({now:()=>win.performance.now(),wall:()=>Date.now(),random:()=>win.crypto.getRandomValues(new Uint32Array(1))[0]/4294967296,idle:f=>f(),state:()=>'loading',landing:()=>null,pose:o=>o.fill(0),objective:null,foes:()=>[],stock:()=>({}),
      signals:()=>win.navigator.webdriver?['browser is driven by automation']:[],meta:()=>({build:meta('build'),version:meta('zss-version'),map:q.get('map')||'title',mode:'solo',port:win.location.port||null,launch:win.location.search.slice(0,160)||undefined}),
      store:(...a)=>store.save(...a)})
    r.start();for(const e of list)r.event('error',e);r.finish('page error')
  }
  win.addEventListener('error',e=>{const t=e.target;if(t&&t!==win){if(t.tagName==='SCRIPT')add('could not load '+(t.src||'a script'))}else add(e.message,e.lineno)},true)
  win.addEventListener('unhandledrejection',e=>add('promise: '+String(e.reason&&e.reason.message||e.reason),undefined,true))
  win.addEventListener('pagehide',send)
  far.pageError=(e,where)=>add((where?where+': ':'')+String(e&&e.message||e),undefined,true)
}
/* <<< DS-A1 */
/* ---- browser storage: IndexedDB first, then the shared archive folder through the game's own server ---- */
function browserStore(win,opts){
  const api=opts&&opts.api||'/run-intel/v1',KEEP=40
  const far=opts&&opts.api?null:remote(win)                        // DS-A1: null everywhere but on a page with a receiver
  let perfAt=0,base=null
  const acks=new Map()
  let db=null,net=api==='/run-intel/v1'?false:null,chain=Promise.resolve(),last=''
  const held=new Map()                                             // chunks neither saved here nor archived yet; only used when the browser database fails
  const note=e=>{last=String(e&&e.message||e).slice(0,160)}
  const req=q=>new Promise((res,rej)=>{q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})
  const done=tx=>new Promise((res,rej)=>{tx.oncomplete=()=>res();tx.onerror=tx.onabort=()=>rej(tx.error)})
  function open(){
    return db||(db=new Promise((res,rej)=>{
      const q=win.indexedDB.open('zss.run-intel',1)
      q.onupgradeneeded=()=>{q.result.createObjectStore('runs',{keyPath:'id'});q.result.createObjectStore('chunks',{keyPath:['run','seq']})}
      q.onsuccess=()=>{base=q.result;res(q.result)}
      q.onerror=()=>{db=null;rej(q.error)}
    }))
  }
  async function post(path,body,urgent){
    if(far){const r=await far.post(path,body,urgent);net=!!r||far.ready();return r}
    if(net===false)return false
    try{
      const r=await win.fetch(api+path,{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:!!urgent&&body.length<60000,cache:'no-store',signal:win.AbortSignal&&win.AbortSignal.timeout?win.AbortSignal.timeout(15000):undefined})
      if(r.ok){net=true;return true}
      if(r.status===404||r.status===405||r.status===403)net=false      // this server has no archive: keep the browser copy
      return false
    }catch(e){note(e);return false}
  }
  function save(id,seq,text,head,end,urgent){
    if(urgent&&base&&win.__dsA1Last!==false)try{                    // no waiting here: the page may be gone after this line
      const tx=base.transaction(['runs','chunks'],'readwrite'),a=acks.get(id)||{acked:[]}
      tx.objectStore('chunks').put({run:id,seq,text});tx.objectStore('runs').put({id,head,seq,end:!!end,saved:Date.now(),acked:[...a.acked],...(a.refused?{refused:[...a.refused]}:{})})
      if(tx.commit)tx.commit()
    }catch(e){note(e)}
    const sent=post('/append?run='+id+'&seq='+seq,text,urgent)
    chain=chain.then(async()=>{
      const d=await open(),tx=d.transaction(['runs','chunks'],'readwrite'),runs=tx.objectStore('runs')
      tx.objectStore('chunks').put({run:id,seq,text})
      const old=await req(runs.get(id))
      runs.put({id,head,seq,end:!!end,saved:Date.now(),acked:old&&old.acked||[],...(old&&old.refused?{refused:old.refused}:{})})
      await done(tx)
    }).then(()=>true,e=>{note(e);return false}).then(kept=>{
      /* The answer of the server is not waited for here: a silent server must not hold back the local copy of the next chunk. */
      sent.then(ok=>{
        if(ok)return kept&&ack(id,seq,ok)
        if(!kept){held.set(id+'/'+seq,{id,seq,text});if(held.size>60)held.delete(held.keys().next().value)}
      }).catch(note)
    })
    return chain
  }
  const missing=r=>r.acked.length+(r.refused?r.refused.length:0)<=r.seq,gone=(r,seq)=>r.acked.includes(seq)||!!r.refused&&r.refused.includes(seq)
  async function ack(id,seq,how){
    const d=await open(),tx=d.transaction('runs','readwrite'),s=tx.objectStore('runs'),r=await req(s.get(id))
    if(r&&!gone(r,seq)){(how==='refused'?r.refused||(r.refused=[]):r.acked).push(seq);s.put(r)}
    if(r)acks.set(id,{acked:r.acked,refused:r.refused})
    await done(tx)
  }
  async function runs(){const d=await open();return (await req(d.transaction('runs').objectStore('runs').getAll())).sort((a,b)=>b.head.started-a.head.started)}
  async function chunks(id){const d=await open();return (await req(d.transaction('chunks').objectStore('chunks').getAll(win.IDBKeyRange.bound([id,0],[id,1e9])))).map(c=>c.text)}
  /* Send what an earlier crash or an older server left behind, then drop the oldest copies that are safely archived. */
  async function sync(live){
    let sent=0
    perfAt=0
    for(const [k,c] of held)if(await post('/append?run='+c.id+'&seq='+c.seq,c.text)){held.delete(k);sent++}
    try{
      const rows=await runs()
      send:for(const r of rows){
        if(r.id===live||!missing(r))continue
        if(far){if(!far.ready())break;if(!far.wants(r.id))continue}
        const d=await open(),all=await req(d.transaction('chunks').objectStore('chunks').getAll(win.IDBKeyRange.bound([r.id,0],[r.id,1e9])))
        for(const c of all){
          if(gone(r,c.seq))continue
          const got=await post('/append?run='+r.id+'&seq='+c.seq,c.text)
          if(!got){if(net===false)break send;continue}
          await ack(r.id,c.seq,got);if(got===true)sent++
        }
      }
      let kept=0
      for(const r of await runs()){
        const safe=r.acked.length>r.seq
        if(r.id===live||++kept<=KEEP||!safe&&kept<=KEEP*3)continue
        const d=await open(),tx=d.transaction(['runs','chunks'],'readwrite')
        tx.objectStore('runs').delete(r.id)
        tx.objectStore('chunks').delete(win.IDBKeyRange.bound([r.id,0],[r.id,1e9]))
        await done(tx)
      }
    }catch(e){note(e)}
    return sent
  }
  /* Lives the older performance recorder keeps on this address: archived beside their run, or as a performance-only entry. */
  async function syncPerformance(leaving){                // leaving: the page is closing, only what fits a keepalive request
    let n=0
    /* DS-A1: over the internet this log (up to 250 KB) goes every two minutes and at the end of a life, not every 20 s. */
    if(far){if(!far.ready()||!leaving&&Date.now()-perfAt<120000)return 0;perfAt=Date.now()}
    try{
      const seen=JSON.parse(win.localStorage.getItem('zss.run-intel.perf')||'{}')
      for(let i=0;i<6;i++){
        const raw=win.localStorage.getItem('zss.dev.history.58.v1.'+i)
        if(!raw)continue
        const mark=raw.length+':'+raw.slice(0,160)
        if(seen[i]===mark||leaving&&raw.length>=30000)continue // 2 bytes a character at worst; the browser allows 64 KB
        if(far&&!far.wantsLife(raw))continue
        if(await post('/performance',raw,leaving)){seen[i]=mark;n++}
        else if(net===false)break
      }
      if(n)win.localStorage.setItem('zss.run-intel.perf',JSON.stringify(seen))
    }catch(e){note(e)}
    return n
  }
  return {save,sync,syncPerformance,post,runs,chunks,status:()=>({archive:net,lastError:last,...(far?{remote:far.status()}:{})})}
}
const api={SCHEMA,create,browserStore,remote,strip,pageError:(e,where)=>{const f=root.document&&remote(root);if(f)f.pageError(e,where)}}
root.ZSSRunRecorder=api
if(typeof module!=='undefined'&&module.exports)module.exports=api
else if(root.document)try{remote(root)}catch(e){}
})(typeof window!=='undefined'?window:globalThis)
