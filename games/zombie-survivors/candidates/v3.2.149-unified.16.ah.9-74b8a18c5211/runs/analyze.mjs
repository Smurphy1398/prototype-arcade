// ZSS Run Intelligence · reading side. Pure functions, used by the review page, the archive server and the command line.
// Everything here is worked out from the raw record, so a new question needs no change to the game.
export const ANALYSIS=2 // raise this when a summary changes: it renews the saved list of runs
const r1=x=>Math.round(x*10)/10,sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0)
const add=(o,k,n=1)=>{o[k]=(o[k]||0)+n}
export const top=(o,n=5)=>Object.entries(o||{}).sort((a,b)=>b[1]-a[1]).slice(0,n)
export const clock=ms=>{const s=Math.max(0,Math.round(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}

/* Lines of one run file (text or parsed) -> one run. Order, repeats and a cut last line do not matter. */
export function join(lines,nowMs=Date.now()){
  const bySeq=new Map();let bad=0
  for(const l of lines){
    if(!l)continue
    try{const c=typeof l==='string'?JSON.parse(l):l;if(Number.isInteger(c.seq)&&c.head)bySeq.set(c.seq,c);else bad++}catch{bad++}
  }
  const chunks=[...bySeq.values()].sort((a,b)=>a.seq-b.seq)
  if(!chunks.length)return null
  const last=chunks.at(-1),strings=[],events=[],waves=[],moments=[],missing=[]
  for(let i=0;i<=last.seq;i++)if(!bySeq.has(i))missing.push(i)
  const schema=chunks.find(c=>c.schema)?.schema||null
  const cols=schema?.track?.cols||['t','x_cm','y_cm','z_cm','yaw_mrad','pitch_mrad','hp_x10','flags','input','held*','place*','alive','near5','near15','near40','nearest_cm','nearestKind*','nearestDy_cm','frames','frameMs_sum','frameMs_max_x10']
  const flat=[]
  for(const c of chunks){
    if(c.strings)c.strings[1].forEach((s,i)=>{strings[c.strings[0]+i]=s})
    if(c.track)for(const v of c.track)flat.push(v)
    if(c.events)events.push(...c.events)
    if(c.waves)waves.push(...c.waves)
    if(c.moments)moments.push(...c.moments)
  }
  if(last.cur)waves.push({...last.cur,unfinished:true})
  const n=Math.floor(flat.length/cols.length),track={n}
  cols.forEach((c,j)=>{
    const name=c.replace('*',''),a=new Array(n)
    for(let i=0;i<n;i++)a[i]=c.endsWith('*')?strings[flat[i*cols.length+j]]??'?':flat[i*cols.length+j]
    track[name]=a
  })
  events.sort((a,b)=>a.t-b.t)
  /* Nothing is written while a menu is open, so silence there does not mean a crash. */
  const screen=events.findLast(e=>e.k==='state')?.id||'playing'
  const status=last.end?(last.end.cause==='page closed'?'left':'ended'):nowMs-last.wall<45000?'running':screen==='playing'?'interrupted':'paused'
  const cause=last.end?.cause||({running:'still playing',paused:'paused or closed in a menu'}[status]||'tab closed or game crashed')
  return {id:last.run,v:last.v,head:last.head,status,cause,killedBy:last.end?.by||null,saved:last.wall,schema,strings,track,events,waves,moments,chunks:chunks.length,missing,bad}
}
export function momentRows(run,m){
  const s=run.strings,H=10,B=7
  return m.rows.map(r=>{
    const near=[]
    for(let i=0;i<r[9];i++){const o=H+i*B;near.push({who:r[o],kind:s[r[o+1]]??'?',x:r[o+2]/10,y:r[o+3]/10,z:r[o+4]/10,state:s[r[o+5]]??'?',hp:r[o+6]})}
    return {t:r[0],x:r[1]/100,y:r[2]/100,z:r[3]/100,yaw:r[4]/1000,pitch:r[5]/1000,hp:r[6]/10,flags:r[7],input:r[8],near}
  })
}
const rowAt=(T,t)=>{let a=0,b=T.n-1;while(a<b){const m=(a+b+1)>>1;if(T.t[m]<=t)a=m;else b=m-1}return a}
const span=(T,a,b)=>{const i=rowAt(T,a),j=rowAt(T,b);return [i,Math.max(i,j)]}
function frames(T,i,j){let n=0,ms=0,max=0;for(let k=i;k<=j;k++){n+=T.frames[k];ms+=T.frameMs_sum[k];if(T.frameMs_max_x10[k]>max)max=T.frameMs_max_x10[k]}return {fps:ms?r1(1000*n/ms):null,worstMs:r1(max/10)}}

/* A fight starts with the first shot, hit or wound and ends after 8 s without one. */
export function encounters(run,gap=8000){
  const T=run.track,out=[];let e=null
  const fight=x=>x.k==='hit'||x.k==='kill'||x.k==='fire'||x.k==='hurt'&&x.id!=='fall'
  for(const x of run.events){
    if(!fight(x))continue
    if(!e||x.t-e.t1>gap)out.push(e={t0:x.t,t1:x.t,wave:x.wave,at:x.at,dealt:0,taken:0,kills:0,foes:{},bodies:new Set(),by:{},hurtBy:{},shots:0})
    e.t1=Math.max(e.t1,x.t+(x.ms||0))
    if(x.k==='hit'){e.dealt+=x.n;add(e.by,x.by,x.n);if(x.who&&!e.bodies.has(x.who)){e.bodies.add(x.who);add(e.foes,x.id)}}
    else if(x.k==='kill'){e.kills++;if(x.who&&!e.bodies.has(x.who)){e.bodies.add(x.who);add(e.foes,x.id)}}
    else if(x.k==='fire')e.shots+=x.c||1
    else{e.taken+=x.n;add(e.hurtBy,x.id,x.n)}
  }
  /* Shots at nothing are not a fight. */
  return out.filter(e=>e.dealt||e.taken||e.kills||e.bodies.size).map((e,i)=>{
    const o={n:i+1,...e,engaged:e.bodies.size,dealt:r1(e.dealt),taken:r1(e.taken),ms:e.t1-e.t0}
    delete o.bodies
    if(T.n){
      const [a,b]=span(T,e.t0,e.t1)
      o.place=T.place[a];o.hp0=T.hp_x10[a]/10;o.hp1=T.hp_x10[b]/10
      o.crowd=0;let d=0
      for(let k=a;k<=b;k++){if(T.near15[k]>o.crowd)o.crowd=T.near15[k];if(k>a)d+=Math.hypot(T.x_cm[k]-T.x_cm[k-1],T.z_cm[k]-T.z_cm[k-1])/100}
      o.moved=Math.round(d);Object.assign(o,frames(T,a,b))
      const left=T.near15[Math.min(T.n-1,b+4)]
      o.outcome=run.cause==='death'&&T.t[T.n-1]-e.t1<3000?'died':left?'left '+left+' nearby':'cleared'
    }
    return o
  })
}
/* How long frames took, grouped by what was going on. */
export function frameTimes(run,fights){
  const T=run.track,by={crowd:{},place:{},activity:{}}
  const put=(g,k,i)=>{const o=by[g][k]||(by[g][k]={frames:0,ms:0,max:0,rows:0});o.frames+=T.frames[i];o.ms+=T.frameMs_sum[i];o.max=Math.max(o.max,T.frameMs_max_x10[i]/10);o.rows++}
  let f=0
  for(let i=0;i<T.n;i++){
    while(f<fights.length&&fights[f].t1<T.t[i])f++
    put('crowd',(q=>q+'–'+(+q+9)+' alive')(Math.floor(T.alive[i]/10)*10),i)
    put('place',T.place[i]||'?',i)
    put('activity',f<fights.length&&fights[f].t0<=T.t[i]?'fighting':'calm',i)
  }
  for(const g in by)by[g]=Object.entries(by[g]).map(([name,o])=>({name,fps:o.ms?r1(1000*o.frames/o.ms):null,frameMs:o.frames?r1(o.ms/o.frames):null,worstMs:r1(o.max),seconds:Math.round(o.ms/1000)}))
  by.crowd.sort((a,b)=>a.name<b.name?-1:1);by.place.sort((a,b)=>b.seconds-a.seconds)
  return by
}
/* Things an agent or the owner may want to look at. Each one points at a time in the run. */
export function findings(run,fights){
  const out=[],T=run.track,say=(rank,t,what,at)=>out.push({rank,t:Math.round(t),what,at})
  const group={}
  for(const e of run.events){
    if(e.k==='error')say(1,e.t,'The game reported an error: '+e.text,e.at)
    else if(e.k==='teleport')say(2,e.t,'Position jumped '+e.n+' m in one frame',e.at)
    else if(e.k==='stuck')say(2,e.t,'Movement keys held for 3 s without moving',e.at)
    else if(e.k==='hp_change')say(2,e.t,'Health changed by '+e.n+' outside the normal damage path',e.at)
    else if(e.k==='hurt'&&(e.id==='unknown'||e.id==='hazard'))(group[e.id+'|'+(e.via||'')]||(group[e.id+'|'+(e.via||'')]=[])).push(e)
    else if(e.k==='hurt'&&e.src&&e.d>4.5)say(2,e.t,'Hit for '+e.n+' from '+e.d+' m away by '+e.id+(e.via?' ('+e.via+')':''),e.at)
    else if(e.k==='land'&&e.dmg>0)say(3,e.t,'Fell '+e.n+' m and lost '+e.dmg+' health',e.at)
  }
  for(const k in group){const g=group[k];say(2,g[0].t,g.length+' hit'+(g.length>1?'s':'')+' for '+r1(g.reduce((a,e)=>a+e.n,0))+' without an infected at the source. Applied by: '+(g[0].via||'not known'),g[0].at)}
  for(const w of run.waves)if(w.fpsLow1&&w.fpsLow1<20&&w.frames>600)say(3,w.t0,'Wave '+w.wave+': slowest 1% of frames ran at '+w.fpsLow1+' FPS (average '+w.fpsAvg+')')
  let from=null
  for(let i=0;i<T.n;i++){
    const quiet=T.near40[i]===0
    if(quiet&&from===null)from=i
    if((!quiet||i===T.n-1)&&from!==null){if(T.t[i]-T.t[from]>=60000)say(4,T.t[from],'No infected within 40 m for '+clock(T.t[i]-T.t[from]),[T.x_cm[from]/100,T.y_cm[from]/100,T.z_cm[from]/100]);from=null}
  }
  const big=fights.filter(f=>f.taken>=40).sort((a,b)=>b.taken-a.taken).slice(0,3)
  for(const f of big)say(3,f.t0,'Lost '+Math.round(f.taken)+' health in one fight at '+(f.place||'?')+', mostly to '+(top(f.hurtBy,1)[0]?.[0]||'?'),f.at)
  for(const k in run.head.dropped||{})say(4,0,run.head.dropped[k]+' "'+k+'" records were thinned out. Wave totals are still exact.')
  if(run.missing.length)say(2,0,'Part of the record is missing: '+run.missing.length+' of '+(run.chunks+run.missing.length)+' chunks')
  if(run.head.errors)say(2,0,'The recorder itself had '+run.head.errors+' errors, last: '+run.head.lastError)
  return out.sort((a,b)=>a.rank-b.rank||a.t-b.t)
}
export function analyze(run){
  const h=run.head,W=run.waves,T=run.track,fights=encounters(run),merge=k=>{const o={};for(const w of W)for(const id in w[k])add(o,id,w[k][id]);for(const id in o)o[id]=r1(o[id]);return o}
  const all=frames(T,0,T.n-1),by=merge('killsBy'),out=merge('out'),shots=merge('shots'),hurtBy=merge('in'),items=merge('items')
  const weapons=[...new Set([...Object.keys(by),...Object.keys(out),...Object.keys(shots)])].map(id=>({id,kills:by[id]||0,damage:out[id]||0,shots:shots[id]||0})).sort((a,b)=>b.damage-a.damage)
  const places={}
  for(let i=0;i<T.n;i++){const p=places[T.place[i]||'?']||(places[T.place[i]||'?']={seconds:0,kills:0,taken:0,searches:0});p.seconds+=T.frameMs_sum[i]/1000}
  const where=t=>T.n?places[T.place[rowAt(T,t)]||'?']:null
  let searches=0,falls=0,fallDamage=0,crafts={},equips=0,yMin=Infinity,yMax=-Infinity
  for(const e of run.events){
    const p=where(e.t)
    if(e.k==='kill'&&p)p.kills++
    else if(e.k==='hurt'&&p)p.taken=r1(p.taken+e.n)
    else if(e.k==='search'){searches++;if(p)p.searches++}
    else if(e.k==='land'){falls++;fallDamage+=e.dmg||0}
    else if(e.k==='craft')add(crafts,e.id)
    else if(e.k==='equip')equips++
  }
  for(const y of T.y_cm){if(y<yMin)yMin=y;if(y>yMax)yMax=y}
  for(const p in places)places[p].seconds=Math.round(places[p].seconds)
  const calm=W.reduce((a,w)=>a+(w.calmMs||0),0),minutes=Math.max(.01,h.activeMs/60000)
  let low=null
  {let n=0;for(const w of W)if(w.fpsLow1&&w.frames>300){low=low===null?w.fpsLow1:Math.min(low,w.fpsLow1);n++}}
  const summary={id:run.id,kind:'run',started:h.started,build:h.build,version:h.version,map:h.map,seed:h.seed??null,difficulty:h.difficulty,length:h.length,mode:h.mode,port:h.port,by:h.by,byWhy:h.byWhy,status:run.status,cause:run.cause,killedBy:run.killedBy,
    activeMs:h.activeMs,wave:h.topWave,kills:h.kills,dealt:h.dmgOut,taken:h.dmgIn,healed:h.healed,shots:h.shots,accuracy:h.shots?r1(100*h.hits/h.shots):null,distance:Math.round(h.distance),searches,falls,fallDamage:r1(fallDamage),
    fps:all.fps,low1:low,worstMs:all.worstMs,calmPct:h.activeMs?Math.round(100*calm/h.activeMs):0,killsPerMin:r1(h.kills/minutes),takenPerMin:r1(h.dmgIn/minutes),fights:fights.length,topWeapon:weapons[0]?.id||null,moments:run.moments.length,events:h.events}
  return {analysis:ANALYSIS,summary,weapons,foes:merge('killsOf'),hurtBy,items,crafts,equips,places,heights:T.n?[yMin/100,yMax/100]:null,encounters:fights,frameTimes:frameTimes(run,fights),findings:findings(run,fights),screens:h.screens||{},recorder:h.self}
}

/* A life saved by the older performance recorder (Shift+F9, Save performance log, title > Performance logs). It never held combat or loot. */
export function fromPerformance(life,id){
  const started=Math.round((life.pageOrigin||0)+(life.startedMs||0)),play=life.play||{},win=life.windows||[],low=win.map(w=>w.low1Fps).filter(Number.isFinite)
  return {id,kind:'performance only',started,build:life.build,version:null,map:life.map,seed:null,difficulty:life.difficulty,length:life.length,mode:null,port:null,by:'unknown',byWhy:['saved by the older recorder, which did not note who played'],status:'ended',cause:'not recorded',killedBy:null,
    activeMs:Math.round(play.ms||0),wave:life.lastWave??life.waves?.at(-1)?.wave??null,kills:null,dealt:null,taken:null,healed:null,shots:null,accuracy:null,distance:null,searches:life.activity?.search?.count??null,falls:life.landingCount??null,fallDamage:life.fallDamage??null,
    fps:play.ms?r1(1000*play.intervals/play.ms):null,low1:low.length?Math.min(...low):null,worstMs:play.maxMs??null,calmPct:null,killsPerMin:null,takenPerMin:null,fights:null,topWeapon:null,moments:0,events:life.actionCount??null}
}

const pct=(a,b)=>b?Math.round(100*a/b)+'%':'n/a',list=(o,n,unit='')=>top(o,n).map(([k,v])=>k+' '+Math.round(v)+unit).join(', ')||'none'
/* Plain text a person or an agent can read without opening the page. */
export function brief(run,A){
  const s=A.summary,L=[],p=x=>L.push(x)
  p('# '+(s.map||'?')+' · wave '+s.wave+' · '+s.kills+' kills · '+clock(s.activeMs))
  p('');p('Run '+s.id+' · '+new Date(s.started).toLocaleString()+' · build '+s.build+' · seed '+(s.seed??'not set')+' · '+[s.difficulty,s.length,s.mode].filter(Boolean).join(', '))
  p('Played by: '+s.by+' ('+(s.byWhy||[]).join('; ')+')');p('Ended: '+s.cause+(s.killedBy?', killed by '+s.killedBy:'')+(s.status==='ended'?'':' ['+s.status+']'))
  p('');p('- Damage dealt '+Math.round(s.dealt)+', taken '+Math.round(s.taken)+' ('+list(A.hurtBy,4)+'), healed '+Math.round(s.healed))
  p('- Shots '+s.shots+', '+(s.accuracy===null?'none':s.accuracy+'%')+' hit on the shot. Best weapons: '+(A.weapons.slice(0,4).map(w=>w.id+' '+w.kills+' kills / '+Math.round(w.damage)+' damage').join(', ')||'none'))
  p('- Killed: '+list(A.foes,8));p('- Searched '+s.searches+', crafted '+(list(A.crafts,6))+', picked up or used: '+(top(Object.fromEntries(Object.entries(A.items).map(([k,v])=>[k,Math.abs(v)])),8).map(([k])=>k+' '+(A.items[k]>0?'+':'')+A.items[k]).join(', ')||'nothing'))
  p('- Walked '+s.distance+' m'+(A.heights?', between '+r1(A.heights[0])+' and '+r1(A.heights[1])+' m high':'')+'. Landings from over 1.2 m: '+s.falls+', fall damage '+s.fallDamage)
  p('- '+s.fps+' FPS on average, '+(s.low1===null?'too short to judge the slowest 1%':'slowest wave ran its worst 1% at '+s.low1+' FPS')+', longest frame '+s.worstMs+' ms');p('- Calm for '+s.calmPct+'% of play. Real time per screen: '+(top(A.screens,6).map(([k,v])=>k+' '+clock(v)).join(', ')||'n/a'))
  const E=run.events.filter(e=>e.k==='use')                       // builds before 16.evo-d do not record these
  if(E.length){const no={};let good=0,bad=0;for(const e of E){const n=e.c||1;if(e.ok)good+=n;else{bad+=n;add(no,(e.label?(e.unfocused?'near ':'')+e.label:'nothing in reach')+(e.why?' ('+e.why+')':''),n)}}
    {const V={};for(const e of E)if(!e.ok){const k=e.label?(e.unfocused?'aim missed: ':'refused: ')+e.label:'does nothing: '+(e.prop||'nothing in front');V[k]=(V[k]||0)+(e.c||1)}if(Object.keys(V).length)p('- Ten things most often tried in vain: '+list(V,10))}
    p('- Pressed E '+(good+bad)+' times: '+good+' worked, '+bad+' did not'+(bad?'. Most often in vain: '+list(no,4):''))}
  const B=run.events.filter(e=>/^barricade_/.test(e.k)),many=k=>B.filter(e=>e.k==='barricade_'+k).length
  if(B.length)p('- Barricades: '+many('commit')+' placed, '+many('repair')+' repairs, '+many('pry')+' boards taken off, '+B.filter(e=>e.broken).length+' broken through, '+many('refused')+' refused')
  p('');p('## Worth a look');for(const f of A.findings.slice(0,20))p('- '+clock(f.t)+(f.at?' at '+f.at.map(r1).join(', '):'')+' · '+f.what);if(!A.findings.length)p('- Nothing unusual was found.')
  p('');p('## Waves');p('| wave | time | kills | taken | shots | calm | FPS | slowest 1% |');p('|---|---|---|---|---|---|---|---|')
  for(const w of run.waves)p('| '+w.wave+(w.unfinished?' (cut off)':'')+' | '+clock(w.ms)+' | '+w.kills+' | '+Math.round(sum(w.in))+' | '+sum(w.shots)+' | '+pct(w.calmMs,w.ms)+' | '+(w.fpsAvg??'')+' | '+(w.fpsLow1??'')+' |')
  p('');p('## Fights');p('| # | at | place | against | kills | dealt | taken | health | most within 15 m | end |');p('|---|---|---|---|---|---|---|---|---|---|')
  for(const f of A.encounters.slice(0,60))p('| '+f.n+' | '+clock(f.t0)+'–'+clock(f.t1)+' | '+(f.place||'?')+' | '+list(f.foes,4)+' | '+f.kills+' | '+Math.round(f.dealt)+' | '+Math.round(f.taken)+' | '+Math.round(f.hp0??0)+'→'+Math.round(f.hp1??0)+' | '+(f.crowd??'')+' | '+(f.outcome||'')+' |')
  if(A.encounters.length>60)p('','('+(A.encounters.length-60)+' more)')
  p('');p('## Places by time');for(const [k,v] of Object.entries(A.places).sort((a,b)=>b[1].seconds-a[1].seconds).slice(0,10))p('- '+k+': '+clock(v.seconds*1000)+', '+v.kills+' kills, '+Math.round(v.taken)+' damage taken, '+v.searches+' searches')
  return L.join('\n')
}
const median=a=>{a=a.filter(Number.isFinite).sort((x,y)=>x-y);return a.length?r1(a.length%2?a[a.length>>1]:(a[a.length/2-1]+a[a.length/2])/2):null}
export const MEASURES={wave:'Wave reached',activeMs:'Minutes played',killsPerMin:'Kills per minute',takenPerMin:'Damage taken per minute',accuracy:'Shots that hit, %',calmPct:'Calm time, %',fps:'Average FPS',low1:'Slowest 1%, FPS'}
/* Median per build. Runs by people and by scripts are never mixed unless asked. */
export function compareBuilds(rows){
  const g=new Map();for(const s of rows){if(!g.has(s.build))g.set(s.build,[]);g.get(s.build).push(s)}
  return [...g].map(([build,a])=>({build,version:a.find(s=>s.version)?.version||null,runs:a.length,first:Math.min(...a.map(s=>s.started)),maps:[...new Set(a.map(s=>s.map))],...Object.fromEntries(Object.keys(MEASURES).map(k=>[k,median(a.map(s=>k==='activeMs'?s.activeMs/60000:s[k]))]))})).sort((a,b)=>a.first-b.first)
}
