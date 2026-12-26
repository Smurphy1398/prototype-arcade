// Run Intelligence · review page. Reads the shared archive through the server, or this browser's own copy when the server has none.
import * as A from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/runs/analyze.mjs'
const api='/run-intel/v1/',app=document.getElementById('app'),tip=document.getElementById('tip'),{clock}=A
const num=(x,d=0)=>x===null||x===undefined||!Number.isFinite(+x)?'–':(+x).toLocaleString(undefined,{maximumFractionDigits:d}),when=t=>new Date(t).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})
const nice=s=>String(s??'–').replace(/^(weapon|res|ammo|food|consumable|utility|key)\./,'').replaceAll('_',' '),mapName=s=>nice(s).replaceAll('-',' ').replace(/^./,c=>c.toUpperCase())
// All text goes in as text nodes. Names come from files and are never treated as HTML.
function h(tag,props,...kids){
  const svg=/^(svg|g|path|line|rect|circle|text|polyline|title)$/.test(tag),e=svg?document.createElementNS('http://www.w3.org/2000/svg',tag):document.createElement(tag)
  for(const [k,v] of Object.entries(props||{})){if(v===undefined||v===null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k in e&&!svg&&k!=='list')e[k]=v;else e.setAttribute(k,v)}
  e.append(...kids.flat(9).filter(k=>k!==null&&k!==undefined&&k!==false));return e
}
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim(),dark=()=>matchMedia('(prefers-color-scheme:dark)').matches
function showTip(e,lines){tip.replaceChildren(...lines.map(l=>h('div',null,l)));tip.hidden=false;const r=tip.getBoundingClientRect();tip.style.left=Math.min(innerWidth-r.width-8,e.clientX+14)+'px';tip.style.top=Math.max(8,Math.min(innerHeight-r.height-8,e.clientY+14))+'px'}
const hideTip=()=>{tip.hidden=true}
const table=(cols,rows,go)=>h('div',{className:'scroll'},h('table',null,h('thead',null,h('tr',null,cols.map(c=>h('th',{className:c.n?'n':''},c.t)))),h('tbody',null,rows.map(r=>{
  const act=go&&go(r);return h('tr',act?{'data-go':'1',tabIndex:0,onclick:act,onkeydown:e=>{if(e.key==='Enter')act(e)}}:null,cols.map(c=>h('td',{className:c.n?'n':''},c.f(r))))}))))
const byTag=s=>h('span',{className:'by '+s.by,title:(s.byWhy||[]).join('; ')},{human:'Person',automated:'Script',unknown:'Unknown'}[s.by]||s.by)
const tile=(v,label,title)=>h('div',{className:'tile',title},h('b',null,v),h('span',null,label))

/* ---- where the data comes from ---- */
let local=false,archive=''
async function listRuns(){
  try{if(api==='/run-intel/v1/')throw 0;const r=await fetch(api+'runs',{cache:'no-store'});if(r.ok){const o=await r.json();archive=o.archive;local=false;return o.runs}}catch{}
  local=true;const s=await store(),rows=[]
  for(const r of await s.runs()){const run=A.join(await s.chunks(r.id));if(run)rows.push(A.analyze(run).summary)}
  return rows
}
async function store(){if(!window.ZSSRunRecorder)await new Promise((a,b)=>{const s=h('script',{src:'/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/runs/recorder.js',onload:a,onerror:b});document.head.append(s)});return window.ZSSRunRecorder.browserStore(window)}
async function getRun(id){
  if(!local){const r=await fetch(api+'run/'+id,{cache:'no-store'});if(r.ok)return r.json()}
  const run=A.join(await (await store()).chunks(id));return run?{run,analysis:A.analyze(run)}:null
}
const post=(p,o)=>fetch(api+p,{method:'POST',headers:{'Content-Type':'application/json'},body:typeof o==='string'?o:JSON.stringify(o)})

/* ---- frame of the page ---- */
const page=(title,on,...kids)=>app.replaceChildren(h('header',null,h('h1',null,title),h('nav',null,[['#','Runs'],['#compare','Compare builds']].map(([u,t])=>h('a',{href:u,'aria-current':u===on?'page':undefined},t))),h('span',{className:'end muted'},local?'Showing runs kept in this browser':'')),...kids.flat(9).filter(Boolean))
const saved=JSON.parse(localStorage.getItem('zss.run-intel.view')||'{}'),F={by:'people',map:'',build:'',days:'',...saved}
const keep=()=>{localStorage.setItem('zss.run-intel.view',JSON.stringify(F))}
const pass=s=>(F.by===''||(F.by==='people'?s.by!=='automated':s.by===F.by))&&(!F.map||s.map===F.map)&&(!F.build||s.build===F.build)&&(!F.days||s.started>(F.days==='today'?new Date().setHours(0,0,0,0):Date.now()-F.days*864e5))
function filters(all,redraw,withBuild=true){
  const sel=(k,label,opts)=>h('label',null,label,h('select',{onchange:e=>{F[k]=e.target.value;keep();redraw()}},opts.map(([v,t])=>h('option',{value:v,selected:F[k]===v},t))))
  const names=k=>[...new Set(all.map(s=>s[k]).filter(Boolean))]
  if(F.build&&!names('build').includes(F.build))F.build='';if(F.map&&!names('map').includes(F.map))F.map=''
  return h('div',{className:'filters'},sel('days','When',[['','All time'],['today','Today'],['7','Last 7 days'],['30','Last 30 days']]),sel('by','Played by',[['people','People and unknown'],['human','People only'],['unknown','Unknown only'],['automated','Scripts only'],['','Everyone']]),
    sel('map','Map',[['','All maps'],...names('map').map(m=>[m,mapName(m)])]),withBuild&&sel('build','Build',[['','All builds'],...names('build').map(b=>[b,b])]))
}
const median=a=>{a=a.filter(Number.isFinite).sort((x,y)=>x-y);return a.length?a[a.length>>1]:null}

/* ---- list of runs ---- */
function viewRuns(all){
  const rows=all.filter(pass),scripts=all.filter(s=>s.by==='automated').length,full=rows.filter(s=>s.kind==='run'),order=[...rows].reverse()
  const trend=(k,label,d=0)=>{
    const pts=order.filter(s=>Number.isFinite(s[k])&&s.activeMs>30000);if(pts.length<2)return null
    const W=400,H=84,max=Math.max(...pts.map(s=>s[k]))||1,x=i=>8+i*(W-16)/(pts.length-1),y=v=>H-8-v/max*(H-24)
    return h('div',{className:'chart'},h('h3',null,label,h('b',null,'latest '+num(pts.at(-1)[k],d))),h('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':label+' for each run, oldest first'},h('line',{x1:0,x2:W,y1:H-8,y2:H-8,stroke:css('--line')}),
      h('polyline',{points:pts.map((s,i)=>x(i)+','+y(s[k])).join(' '),fill:'none',stroke:css('--one'),'stroke-width':1.5,opacity:.45}),
      pts.map((s,i)=>h('g',{style:'cursor:pointer',onclick:()=>{location.hash='run='+s.id},onpointermove:e=>showTip(e,[num(s[k],d)+' '+label.toLowerCase(),mapName(s.map)+' · '+when(s.started),s.build]),onpointerleave:hideTip},h('circle',{cx:x(i),cy:y(s[k]),r:12,fill:'transparent'}),h('circle',{cx:x(i),cy:y(s[k]),r:4,fill:css('--one'),stroke:css('--surface'),'stroke-width':2})))))
  }
  const trends=[trend('wave','Wave reached'),trend('killsPerMin','Kills per minute',1),trend('takenPerMin','Damage taken per minute',1),trend('fps','Average FPS')].filter(Boolean)
  const pick=h('input',{type:'file',accept:'.json',multiple:true,hidden:true,onchange:async e=>{
    let added=0,bad=0;for(const f of e.target.files){const r=await post('performance',await f.text()).catch(()=>null);if(r?.ok)added+=(await r.json()).lives.filter(l=>l.archived).length;else bad++}
    status.textContent=added+' lives added'+(bad?', '+bad+' files were not ZSS performance logs':'');if(added)setTimeout(()=>route(true),900)}}),status=h('span',{className:'muted',role:'status'})
  page('Run Intelligence','#',filters(all,()=>viewRuns(all)),
    h('div',{className:'tiles'},tile(num(rows.length),'runs'),tile(num(rows.reduce((a,s)=>a+s.activeMs,0)/36e5,1)+' h','played'),tile(num(median(rows.map(s=>s.wave))),'median wave'),tile(num(full.reduce((a,s)=>a+(s.kills||0),0)),'kills recorded'),tile(num(median(rows.map(s=>s.fps))),'median FPS')),
    trends.length?h('section',{className:'card'},h('h2',null,'Run by run'),h('div',{className:'halves'},trends)):null,
    h('section',{className:'card'},h('div',{className:'row',style:'margin-bottom:8px'},h('h2',{style:'margin:0'},'Runs'),F.by==='people'&&scripts?h('span',{className:'muted'},scripts+' script runs hidden'):null,h('span',{style:'flex:1'}),status,pick,local?null:h('button',{onclick:()=>pick.click()},'Add saved performance logs…')),
      rows.length?table([{t:'When',f:s=>when(s.started)},{t:'Map',f:s=>mapName(s.map)},{t:'Wave',n:1,f:s=>num(s.wave)},{t:'Kills',n:1,f:s=>num(s.kills)},{t:'Time',n:1,f:s=>clock(s.activeMs)},{t:'Taken',n:1,f:s=>num(s.taken)},{t:'FPS',n:1,f:s=>num(s.fps)},{t:'Slowest 1%',n:1,f:s=>num(s.low1)},{t:'Ended',f:s=>s.kind==='run'?[endText(s),s.note?h('small',null,s.note.slice(0,90)):null]:[h('span',{className:'muted'},'Performance log only')]},{t:'Played by',f:byTag},{t:'Build',f:s=>s.build}],rows,s=>()=>{location.hash='run='+s.id})
        :h('p',{className:'muted'},all.length?'No runs match these filters.':'No runs yet. Play a life and it appears here by itself.')),
    h('p',null,h('label',null,h('input',{type:'checkbox',checked:/(^|; )zss_person=1(;|$)/.test(document.cookie),onchange:e=>{document.cookie='zss_person=1; path=/; samesite=strict; max-age='+(e.target.checked?34560000:0)}}),' I play in this browser'),h('small',{className:'muted',style:'display:block'},'Lets your new runs count as played by a person. Without it they are kept as unknown.')),
    archive?h('p',{className:'muted'},'Saved on this computer in '+archive):null)
}
const endText=s=>({death:'Died'+(s.killedBy?' to '+nice(s.killedBy):''),extracted_evac:'Extracted',overrun:'Overrun',abandoned:'Left the run',restarted:'Started again','page closed':'Tab closed','tab closed or game crashed':'Cut off','still playing':'Playing now','paused or closed in a menu':'Paused or closed'})[s.cause]||nice(s.cause)

/* ---- one run ---- */
const shapes={kill:['Kill','--one'],hurt:['Damage taken','--two'],search:['Search','--three'],land:['Fall','--two'],death:['Death','--bad']}
function shape(c,k,x,y,r){c.beginPath();if(k==='kill')c.arc(x,y,r*.75,0,7);else if(k==='hurt'){c.moveTo(x-r*.8,y-r*.8);c.lineTo(x+r*.8,y+r*.8);c.moveTo(x+r*.8,y-r*.8);c.lineTo(x-r*.8,y+r*.8);c.stroke();return}else if(k==='search')c.rect(x-r*.7,y-r*.7,r*1.4,r*1.4);else if(k==='land'){c.moveTo(x-r,y-r*.8);c.lineTo(x+r,y-r*.8);c.lineTo(x,y+r);c.closePath()}else{c.moveTo(x,y-r*1.5);c.lineTo(x+r*1.5,y);c.lineTo(x,y+r*1.5);c.lineTo(x-r*1.5,y);c.closePath()}c.fill()}
const ramp=()=>dark()?['#1757ac','#2370cd','#519ced','#9dc8f7']:['#9dc8f7','#519ced','#2370cd','#0e3d7e']
function fit(canvas,height){const w=canvas.clientWidth||600,d=devicePixelRatio||1;canvas.style.height=height+'px';canvas.width=w*d;canvas.height=height*d;const c=canvas.getContext('2d');c.setTransform(d,0,0,d,0,0);return [c,w,height]}
/* The same way up as the map in the game: +z is up, +x is left. */
function walls(c,plan,sx,sy,y,box){
  if(!plan)return
  const lo=[],hi=[];for(const r of plan.rows){if(r[0]/10>box[1]||r[1]/10<box[0]||r[2]/10>box[3]||r[3]/10<box[2])continue;(r[4]/10<y+1.6&&r[5]/10>y+.5?hi:lo).push(r)}
  for(const [set,col] of [[lo,'--wall2'],[hi,'--wall']]){c.fillStyle=css(col);c.beginPath();for(const r of set){const x=sx(r[1]/10),w=Math.max(1,sx(r[0]/10)-x),t=sy(r[3]/10),b=Math.max(1,sy(r[2]/10)-t);c.rect(x,t,w,b)}c.fill()}
}
async function viewRun(id,all,seek){
  const meta=all.find(s=>s.id===id);if(meta&&meta.kind!=='run')return viewPerformance(meta)
  const got=await getRun(id)
  if(!got)return page('Run not found','',h('p',null,h('a',{href:'#'},'Back to all runs')))
  const {run,analysis:a}=got,s=a.summary,T=run.track,plan=local?null:await fetch(api+'reference?key='+encodeURIComponent(s.build+'.'+s.map)).then(r=>r.status===200?r.json():null).catch(()=>null)
  let at=seek??(run.cause==='death'?s.activeMs:0),view=null;const paints=[],go=t=>{at=Math.max(0,Math.min(s.activeMs,t));paints.forEach(f=>f())}
  const idx=t=>{let l=0,r=T.n-1;while(l<r){const m=(l+r+1)>>1;if(T.t[m]<=t)l=m;else r=m-1}return l}
  const labels=new Map((plan?.weapons||[]).concat(plan?.items||[]).map(w=>[w.id,w.name||w.label])),nm=k=>labels.get(k)||nice(k)

  /* route */
  const canvas=h('canvas',{'aria-label':'Route from above'});let colour='crowd'
  const colourOf={crowd:i=>T.near15[i]/12,health:i=>1-T.hp_x10[i]/1000,frame:i=>T.frames[i]?(T.frameMs_sum[i]/T.frames[i]-10)/40:0,height:i=>(T.y_cm[i]-lowY)/Math.max(100,highY-lowY)},lowY=Math.min(...T.y_cm),highY=Math.max(...T.y_cm)
  function drawMap(){
    if(!T.n)return
    const [c,W,H]=fit(canvas,430),xs=T.x_cm,zs=T.z_cm
    if(!view){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<T.n;i++){x0=Math.min(x0,xs[i]);x1=Math.max(x1,xs[i]);z0=Math.min(z0,zs[i]);z1=Math.max(z1,zs[i])}view={x:(x0+x1)/200,z:(z0+z1)/200,k:Math.min(W/((x1-x0)/100+24),H/((z1-z0)/100+24),14)}}
    const sx=x=>W/2-(x-view.x)*view.k,sy=z=>H/2-(z-view.z)*view.k,me=idx(at),col=ramp()
    c.fillStyle=css('--surface');c.fillRect(0,0,W,H);walls(c,plan?.plan,sx,sy,T.y_cm[me]/100,[view.x-W/2/view.k,view.x+W/2/view.k,view.z-H/2/view.k,view.z+H/2/view.k])
    c.lineWidth=3;c.lineCap='round'
    for(let i=1;i<T.n;i++){const jump=Math.hypot(xs[i]-xs[i-1],zs[i]-zs[i-1])>900;if(jump)continue;c.strokeStyle=col[Math.max(0,Math.min(3,Math.floor(colourOf[colour](i)*4)))];c.globalAlpha=T.t[i]<=at?1:.3;c.beginPath();c.moveTo(sx(xs[i-1]/100),sy(zs[i-1]/100));c.lineTo(sx(xs[i]/100),sy(zs[i]/100));c.stroke()}
    c.globalAlpha=1
    for(const e of run.events){const k=e.k==='land'&&!e.dmg?null:shapes[e.k]?e.k:e.k==='run_end'&&run.cause==='death'?'death':null;if(!k||!e.at||e.t>at+1)continue;c.fillStyle=c.strokeStyle=css(shapes[k][1]);c.lineWidth=2;shape(c,k,sx(e.at[0]),sy(e.at[2]),5)}
    const x=sx(xs[me]/100),y=sy(zs[me]/100),f=T.yaw_mrad[me]/1000;c.fillStyle=css('--ink');c.strokeStyle=css('--surface');c.lineWidth=2
    const dx=Math.sin(f),dy=Math.cos(f);c.beginPath();c.moveTo(x+dx*13,y+dy*13);c.lineTo(x-dx*6+dy*7,y-dy*6-dx*7);c.lineTo(x-dx*6-dy*7,y-dy*6+dx*7);c.closePath();c.fill();c.stroke()
    here.textContent=clock(at)+' · '+(T.place[me]||'Unnamed place')+' · x '+num(xs[me]/100,1)+', height '+num(T.y_cm[me]/100,1)+', z '+num(zs[me]/100,1)+' · '+nm(T.held[me])
  }
  const here=h('p',{className:'muted',style:'margin:8px 0 0'});let drag=null
  canvas.addEventListener('wheel',e=>{e.preventDefault();view.k=Math.max(.5,Math.min(60,view.k*(e.deltaY<0?1.2:1/1.2)));drawMap()},{passive:false})
  canvas.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,0];canvas.setPointerCapture(e.pointerId)})
  canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];view.x+=dx/view.k;view.z+=dy/view.k;drag=[e.clientX,e.clientY,drag[2]+Math.abs(dx)+Math.abs(dy)];drawMap()})
  canvas.addEventListener('pointerup',e=>{if(drag&&drag[2]<4){const r=canvas.getBoundingClientRect(),X=view.x-(e.clientX-r.left-r.width/2)/view.k,Z=view.z-(e.clientY-r.top-r.height/2)/view.k;let b=0,d=1e9;for(let i=0;i<T.n;i++){const q=Math.hypot(T.x_cm[i]/100-X,T.z_cm[i]/100-Z);if(q<d){d=q;b=i}}if(d<8)go(T.t[b])}drag=null})
  paints.push(drawMap)

  /* timeline: three charts, one clock */
  const end=Math.max(1,s.activeMs),W=1000,X=t=>t/end*W,waves=run.waves.filter(w=>w.t0>0)
  function line(label,get,unit,color,d=0,fixed){
    const H=78,top=fixed||Math.max(1,...Array.from({length:T.n},(_,i)=>get(i)||0)),Y=v=>H-Math.min(1,v/top)*(H-12),step=Math.max(1,Math.floor(T.n/1000)),pts=[]
    for(let i=0;i<T.n;i+=step){let v=get(i);for(let j=1;j<step&&i+j<T.n;j++){const q=get(i+j);v=label==='Health'?Math.min(v,q):Math.max(v,q)}pts.push(X(T.t[i]).toFixed(1)+','+Y(v||0).toFixed(1))}
    const val=h('b'),cur=h('line',{y1:0,y2:H,stroke:css('--ink'),'stroke-width':1,'vector-effect':'non-scaling-stroke'})
    const svg=h('svg',{viewBox:`0 0 ${W} ${H}`,preserveAspectRatio:'none',style:`height:${H}px;cursor:crosshair`,role:'img','aria-label':label+' over the run, highest '+num(top,d)+unit},
      a.encounters.map(f=>h('rect',{x:X(f.t0),width:Math.max(1,X(f.t1)-X(f.t0)),y:0,height:H,fill:css('--wash')})),waves.map(w=>h('line',{x1:X(w.t0),x2:X(w.t0),y1:0,y2:H,stroke:css('--line'),'vector-effect':'non-scaling-stroke'})),
      h('line',{x1:0,x2:W,y1:H,y2:H,stroke:css('--line'),'vector-effect':'non-scaling-stroke'}),h('polyline',{points:pts.join(' '),fill:'none',stroke:css(color),'stroke-width':2,'vector-effect':'non-scaling-stroke','stroke-linejoin':'round'}),cur)
    const time=e=>{const r=svg.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*end}
    svg.addEventListener('pointermove',e=>{const t=time(e),i=idx(t),w=run.waves.findLast(w=>w.t0<=t);if(e.buttons)go(t);showTip(e,[clock(t)+(w?' · wave '+w.wave:''),h('b',null,num(T.hp_x10[i]/10))," health",h('b',null,num(T.near15[i])),' infected within 15 m',h('b',null,num(T.frames[i]?T.frameMs_sum[i]/T.frames[i]:null,1)+' ms'),' per frame, slowest '+num(T.frameMs_max_x10[i]/10)+' ms',T.place[i]].reduce((o,p)=>{if(typeof p!=='string'||!p.startsWith(' '))o.push(p instanceof Node?h('span',null,p):p);else o.at(-1).append?.(p);return o},[]))})
    svg.addEventListener('pointerleave',hideTip);svg.addEventListener('click',e=>go(time(e)))
    paints.push(()=>{const i=idx(at);cur.setAttribute('x1',X(at));cur.setAttribute('x2',X(at));val.textContent=num(get(i),d)+unit})
    return h('div',{className:'chart'},h('h3',null,label,val),svg)
  }
  const slider=h('input',{type:'range',min:0,max:end,step:100,'aria-label':'Time in the run',oninput:e=>go(+e.target.value)});paints.push(()=>{slider.value=at})

  /* black box */
  let boxCard=null
  if(run.moments.length){
    const cv=h('canvas',{'aria-label':'What was around the player, from above'}),text=h('p',{className:'muted',style:'margin:8px 0 0'}),sl=h('input',{type:'range',min:0,'aria-label':'Time in this moment',oninput:()=>paint()})
    let rows=[],timer=null;const names={death:'Death',fall:'Fall',big_damage:'Heavy damage',teleport:'Position jump',stuck:'Stuck'}
    const paint=()=>{
      const m=rows[+sl.value];if(!m)return;const [c,W,H]=fit(cv,360),k=H/32,sx=x=>W/2-(x-m.x)*k,sy=z=>H/2-(z-m.z)*k;c.fillStyle=css('--surface');c.fillRect(0,0,W,H);walls(c,plan?.plan,sx,sy,m.y,[m.x-W/2/k,m.x+W/2/k,m.z-16,m.z+16])
      c.fillStyle=css('--one')+'22';c.beginPath();const a0=Math.atan2(Math.cos(m.yaw),Math.sin(m.yaw));c.moveTo(W/2,H/2);c.arc(W/2,H/2,H/2,a0-.6,a0+.6);c.closePath();c.fill()
      c.font='12px system-ui';for(const z of m.near){const x=sx(z.x),y=sy(z.z),off=z.y-m.y;c.fillStyle=css('--two');c.beginPath();c.arc(x,y,6,0,7);c.fill();c.fillStyle=css('--ink');c.fillText(nice(z.kind)+(Math.abs(off)>1?(off>0?' +':' −')+Math.abs(off).toFixed(1)+' m':''),x+9,y+4)}
      c.fillStyle=css('--ink');c.beginPath();c.arc(W/2,H/2,6,0,7);c.fill()
      const does=[[4,'aiming'],[8,'trigger held'],[16,'reloading'],[32,'sprinting'],[2,'crouching'],[64,'on a ladder'],[128,'vaulting']].filter(([b])=>m.flags&b).map(x=>x[1]);if(!(m.flags&1))does.push('in the air')
      const n=m.near[0];text.textContent=clock(m.t)+' · health '+num(m.hp)+' · height '+num(m.y,1)+(does.length?' · '+does.join(', '):'')+(n?' · nearest '+nice(n.kind)+' '+num(Math.hypot(n.x-m.x,n.y-m.y,n.z-m.z),1)+' m ('+n.state+')':' · nothing within 40 m')
    }
    const load=i=>{rows=A.momentRows(run,run.moments[i]);sl.max=rows.length-1;sl.value=Math.max(0,rows.length-(run.moments[i].why==='death'?1:25));paint()}
    const pick=h('select',{'aria-label':'Moment',onchange:e=>{load(+e.target.value);go(run.moments[+e.target.value].t)}},run.moments.map((m,i)=>h('option',{value:i,selected:i===run.moments.length-1},clock(m.t)+' · '+(names[m.why]||nice(m.why))+(m.detail?' · '+nice(m.detail):''))))
    const play=h('button',{onclick:()=>{if(timer){clearInterval(timer);timer=null;play.textContent='Play';return}if(+sl.value>=rows.length-1)sl.value=0;play.textContent='Pause';timer=setInterval(()=>{if(!cv.isConnected)return clearInterval(timer);sl.value=+sl.value+1;paint();if(+sl.value>=rows.length-1){clearInterval(timer);timer=null;play.textContent='Play'}},100)}},'Play')
    boxCard=h('section',{className:'card'},h('div',{className:'row',style:'margin-bottom:8px'},h('h2',{style:'margin:0'},'Moments'),pick,play,sl),cv,text);boxCard.start=()=>load(run.moments.length-1);boxCard.paint=paint
  }

  /* tables */
  const sum=o=>Object.values(o||{}).reduce((x,y)=>x+y,0),pairs=(o,n=4)=>A.top(o,n).map(([k,v])=>nm(k)+' '+num(v)).join(', ')||'–'
  const kinds=[...new Set(run.events.map(e=>e.k))].sort();let ek='',eq='';const log=h('div')
  const about=e=>Object.entries(e).filter(([k])=>!['t','k','wave','at'].includes(k)).map(([k,v])=>['id','by'].includes(k)&&typeof v==='string'?(k==='by'?'by ':'')+nm(v):k+' '+(typeof v==='object'?JSON.stringify(v):v)).join(' · ')
  const drawLog=()=>{const m=run.events.filter(e=>(!ek||e.k===ek)&&(!eq||(e.k+' '+about(e)).toLowerCase().includes(eq)));log.replaceChildren(table([{t:'Time',f:e=>clock(e.t)},{t:'Wave',n:1,f:e=>e.wave},{t:'Event',f:e=>nice(e.k)},{t:'Details',f:about},{t:'Where',f:e=>e.at?e.at.map(v=>num(v)).join(', '):''}],m.slice(0,400),e=>()=>go(e.t)),m.length>400?h('p',{className:'muted'},'Showing the first 400 of '+m.length+'. Narrow the filter to see others.'):'')}
  const fpsTable=(t,rows)=>[h('h3',{style:'font-size:12.5px;font-weight:500;margin:10px 0 0',className:'muted'},t),table([{t:'',f:r=>r.name},{t:'Time',n:1,f:r=>clock(r.seconds*1000)},{t:'FPS',n:1,f:r=>num(r.fps)},{t:'Average frame',n:1,f:r=>num(r.frameMs,1)+' ms'},{t:'Slowest frame',n:1,f:r=>num(r.worstMs)+' ms'}],rows.slice(0,12))]
  const far=local&&window.ZSSRunRecorder&&window.ZSSRunRecorder.remote(window),canNote=!local||!!far&&far.wants(id)
  const noteBox=h('textarea',{placeholder:'What did you notice?',value:meta?.note||'',maxLength:4000}),noted=h('span',{className:'muted',role:'status'}),saveNote=async o=>{if(local){noted.textContent=await far.post('/note',JSON.stringify({id,...o}))===true?'Sent':'Not sent, try again later';return}const r=await post('note',{id,...o}).catch(()=>null);noted.textContent=r?.ok?'Saved':'Not saved: the archive did not answer'}
  const brief=A.brief(run,a),file=(name,text,type)=>{const u=URL.createObjectURL(new Blob([text],{type}));h('a',{href:u,download:name}).click();setTimeout(()=>URL.revokeObjectURL(u),30000)}
  page(mapName(s.map)+' · wave '+s.wave+' · '+endText(s),'',
    h('p',{className:'muted',style:'margin:-6px 0 14px'},when(s.started)+' · '+[s.difficulty,s.length,s.mode].filter(Boolean).join(', ')+' · build '+s.build+' · seed '+(s.seed??'not set')+' · ',byTag(meta||s),' '+((meta||s).byWhy||[]).join('; ')),
    h('div',{className:'tiles'},tile(clock(s.activeMs),'played'),tile(num(s.kills),'kills'),tile(num(s.dealt),'damage dealt'),tile(num(s.taken),'damage taken'),tile(s.accuracy===null?'–':num(s.accuracy)+'%','shots that hit','Hits counted at the moment of the shot. Rockets and grenades land later and count as a miss here.'),tile(num(s.distance)+' m','walked'),tile(num(s.calmPct)+'%','calm','No combat for 8 seconds or more'),tile(num(s.fps),'average FPS'),tile(num(s.low1),'slowest 1%','Worst wave: average of its slowest 1% of frames')),
    T.n?h('div',{className:'two'},h('section',{className:'card'},h('div',{className:'row',style:'margin-bottom:8px'},h('h2',{style:'margin:0;flex:1'},'Route'),h('label',{className:'muted'},'Colour by ',h('select',{onchange:e=>{colour=e.target.value;drawMap()}},[['crowd','Infected within 15 m'],['health','Health lost'],['frame','Frame time'],['height','Height']].map(([v,t])=>h('option',{value:v},t)))),h('button',{onclick:()=>{view=null;drawMap()}},'Fit')),canvas,
      h('div',{className:'legend'},Object.entries(shapes).map(([k,[t,c]])=>{const cv=h('canvas',{width:14,height:14,style:'width:14px;height:14px;display:inline-block;margin-right:5px;vertical-align:-2px'}),x=cv.getContext('2d');x.fillStyle=x.strokeStyle=css(c);x.lineWidth=2;shape(x,k,7,7,k==='death'?4:5);return h('span',null,cv,t)}),h('span',null,h('svg',{width:52,height:8,viewBox:'0 0 52 8'},ramp().map((c,i)=>h('rect',{x:i*13,width:13,height:8,fill:c}))),'less to more')),here),
      h('section',{className:'card'},h('h2',null,'Worth a look'),a.findings.length?h('ul',{className:'look'},a.findings.map(f=>h('li',null,h('button',{onclick:()=>go(f.t)},h('time',null,clock(f.t)),f.what)))):h('p',{className:'muted'},'Nothing unusual was found in this run.'))):null,
    T.n?h('section',{className:'card'},h('div',{className:'row',style:'margin-bottom:8px'},h('h2',{style:'margin:0'},'Timeline'),h('span',{className:'muted'},'Shaded parts are fights, thin lines are new waves'),slider),line('Health',i=>T.hp_x10[i]/10,'','--one',0,Math.max(100,...T.hp_x10.map(v=>v/10))),line('Infected within 15 m',i=>T.near15[i],'','--two'),line('Frame time',i=>T.frames[i]?T.frameMs_sum[i]/T.frames[i]:0,' ms','--three',1)):null,
    boxCard,
    h('section',{className:'card'},h('h2',null,'Fights'),table([{t:'Start',f:f=>clock(f.t0)},{t:'Length',n:1,f:f=>clock(f.ms)},{t:'Place',f:f=>f.place||'–'},{t:'Against',f:f=>pairs(f.foes)},{t:'Kills',n:1,f:f=>f.kills},{t:'Dealt',n:1,f:f=>num(f.dealt)},{t:'Taken',n:1,f:f=>num(f.taken)},{t:'Health',n:1,f:f=>num(f.hp0)+' → '+num(f.hp1)},{t:'Most near',n:1,f:f=>num(f.crowd)},{t:'FPS',n:1,f:f=>num(f.fps)},{t:'End',f:f=>f.outcome||'–'}],a.encounters,f=>()=>go(f.t0))),
    h('section',{className:'card'},h('h2',null,'Waves'),table([{t:'Wave',f:w=>w.wave+(w.unfinished?' (cut off)':'')},{t:'Time',n:1,f:w=>clock(w.ms)},{t:'Kills',n:1,f:w=>w.kills},{t:'Killed',f:w=>pairs(w.killsOf)},{t:'Damage taken',n:1,f:w=>num(sum(w.in))},{t:'From',f:w=>pairs(w.in,3)},{t:'Shots',n:1,f:w=>num(sum(w.shots))},{t:'Calm',n:1,f:w=>w.ms?num(100*w.calmMs/w.ms)+'%':'–'},{t:'FPS',n:1,f:w=>num(w.fpsAvg)},{t:'Slowest 1%',n:1,f:w=>num(w.fpsLow1)}],run.waves,w=>()=>go(w.t0))),
    h('div',{className:'halves'},
      h('section',{className:'card'},h('h2',null,'Weapons'),table([{t:'Weapon',f:w=>nm(w.id)},{t:'Kills',n:1,f:w=>num(w.kills)},{t:'Damage',n:1,f:w=>num(w.damage)},{t:'Shots',n:1,f:w=>num(w.shots)}],a.weapons)),
      h('section',{className:'card'},h('h2',null,'Items'),table([{t:'Item',f:([k])=>nm(k)},{t:'Change over the run',n:1,f:([,v])=>(v>0?'+':'')+num(v)}],Object.entries(a.items).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1])))),
      h('section',{className:'card'},h('h2',null,'Places'),table([{t:'Place',f:([k])=>k||'Unnamed'},{t:'Time',n:1,f:([,p])=>clock(p.seconds*1000)},{t:'Kills',n:1,f:([,p])=>p.kills},{t:'Damage taken',n:1,f:([,p])=>num(p.taken)},{t:'Searches',n:1,f:([,p])=>p.searches}],Object.entries(a.places).sort((x,y)=>y[1].seconds-x[1].seconds))),
      h('section',{className:'card'},h('h2',null,'Frame rate'),fpsTable('By infected alive',a.frameTimes.crowd),fpsTable('Fighting or calm',a.frameTimes.activity),fpsTable('By place',a.frameTimes.place))),
    h('section',{className:'card'},h('div',{className:'row',style:'margin-bottom:8px'},h('h2',{style:'margin:0;flex:1'},'Everything that happened'),h('select',{'aria-label':'Kind of event',onchange:e=>{ek=e.target.value;drawLog()}},h('option',{value:''},'All kinds'),kinds.map(k=>h('option',{value:k},nice(k)))),h('input',{type:'search',placeholder:'Search',oninput:e=>{eq=e.target.value.toLowerCase();drawLog()}})),log),
    !canNote?null:h('section',{className:'card'},h('h2',null,'Your note'),noteBox,h('div',{className:'row',style:'margin-top:8px'},h('button',{onclick:()=>saveNote({note:noteBox.value})},local?'Send note':'Save note'),local?null:h('label',{className:'muted'},'Played by ',h('select',{onchange:e=>saveNote({by:e.target.value})},[['human','A person'],['automated','A script'],['unknown','Unknown']].map(([v,t])=>h('option',{value:v,selected:(meta||s).by===v},t)))),noted)),
    h('section',{className:'card'},h('h2',null,'Take it with you'),h('div',{className:'row'},h('button',{onclick:e=>navigator.clipboard.writeText(brief).then(()=>{e.target.textContent='Copied'})},'Copy summary for an agent'),h('button',{onclick:()=>file('ZSS-run-'+id+'.json',JSON.stringify(got),'application/json')},'Save run as JSON'),!local&&meta?.performance?h('button',{onclick:async()=>file('ZSS-performance-'+s.build+'-'+id+'.json',JSON.stringify(await fetch(api+'performance/'+id).then(r=>r.json()),null,2),'application/json')},'Save performance log'):null),h('details',{style:'margin-top:10px'},h('summary',null,'Read the summary'),h('pre',null,brief))))
  drawLog();go(at);boxCard?.start();onresize=()=>{if(canvas.isConnected){drawMap();boxCard?.paint()}}
}
async function viewPerformance(s){
  const doc=await fetch(api+'performance/'+s.id).then(r=>r.json()),life=doc.matches[0],win=life.windows||[]
  page(mapName(s.map)+' · wave '+(s.wave??'?')+' · performance log','',h('p',{className:'muted',style:'margin:-6px 0 14px'},when(s.started)+' · build '+s.build+'. Saved by the older recorder, so it has no fights, damage or loot.'),
    h('div',{className:'tiles'},tile(clock(s.activeMs),'played'),tile(num(s.fps),'average FPS'),tile(num(s.low1),'slowest 1% in 10 s'),tile(num(s.worstMs)+' ms','longest frame'),tile(num(life.play?.over50),'frames over 50 ms'),tile(num(s.falls),'landings')),
    h('section',{className:'card'},h('h2',null,'Ten-second parts'),table([{t:'Time',f:w=>clock(w.atMs-(win[0]?.atMs||0))},{t:'Wave',n:1,f:w=>w.wave},{t:'Infected',n:1,f:w=>num(w.active)},{t:'FPS',n:1,f:w=>num(1000*w.intervals/w.ms)},{t:'Slowest 1%',n:1,f:w=>num(w.low1Fps)},{t:'Longest frame',n:1,f:w=>num(w.peakMs)+' ms'},{t:'Where',f:w=>(w.atFeet||[]).map(v=>num(v)).join(', ')}],win)))
}

/* ---- builds side by side ---- */
async function viewCompare(all){
  const rows=all.filter(s=>pass({...s,build:F.build||s.build})&&s.activeMs>30000),g=A.compareBuilds(rows),small=g.some(b=>b.runs<3),out=h('div')
  const bars=k=>{const v=g.filter(b=>b[k]!==null);if(!v.length)return null;const max=Math.max(...v.map(b=>b[k]))||1,d=['fps','low1','wave','accuracy','calmPct'].includes(k)?0:1
    return h('section',{className:'card'},h('h2',null,A.MEASURES[k]),v.map(b=>h('div',{style:'display:grid;grid-template-columns:minmax(0,1.3fr) 2fr 52px;gap:10px;align-items:center;margin:5px 0',onpointermove:e=>showTip(e,[num(b[k],d)+' median of '+b.runs+' runs',b.build,b.maps.map(mapName).join(', ')]),onpointerleave:hideTip},h('span',{style:'overflow:hidden;text-overflow:ellipsis;white-space:nowrap',title:b.build},b.build),h('div',{style:'height:12px'},h('div',{style:`height:12px;width:${Math.max(1,100*b[k]/max)}%;background:var(--one);border-radius:0 4px 4px 0`})),h('b',{style:'text-align:right;font-variant-numeric:tabular-nums'},num(b[k],d)))))}
  const names=g.map(b=>b.build);let one=names.at(-2),two=names.at(-1)
  async function pair(){
    out.replaceChildren(h('p',{className:'muted'},'Reading the runs…'))
    const side=async b=>{const o={ms:0,by:{},kills:{},crowd:{},n:0};for(const s of rows.filter(s=>s.build===b&&s.kind==='run').slice(0,20)){const r=await getRun(s.id);if(!r)continue;o.n++;o.ms+=s.activeMs;for(const k in r.analysis.hurtBy)o.by[k]=(o.by[k]||0)+r.analysis.hurtBy[k];for(const w of r.analysis.weapons)o.kills[w.id]=(o.kills[w.id]||0)+w.kills;for(const c of r.analysis.frameTimes.crowd){const q=o.crowd[c.name]||(o.crowd[c.name]={f:0,s:0});q.f+=c.fps*c.seconds||0;q.s+=c.seconds}}return o}
    const [p,q]=await Promise.all([side(one),side(two)]),per=(o,k,f)=>o.ms?o[f][k]*6e5/o.ms:null,cols=(t,f)=>[{t,f:k=>nice(k)},{t:one,n:1,f:k=>num(f(p,k),1)},{t:two,n:1,f:k=>num(f(q,k),1)}],keys=f=>[...new Set([...Object.keys(p[f]),...Object.keys(q[f])])].sort((a,b)=>(per(q,b,f)||per(p,b,f)||0)-(per(q,a,f)||per(p,a,f)||0)).slice(0,15)
    out.replaceChildren(p.n&&q.n?h('div',{className:'halves'},h('div',null,h('h2',null,'Damage taken per 10 minutes'),table(cols('From',(o,k)=>per(o,k,'by')),keys('by'))),h('div',null,h('h2',null,'Kills per 10 minutes'),table(cols('With',(o,k)=>per(o,k,'kills')),keys('kills'))),h('div',null,h('h2',null,'FPS by infected alive'),table(cols('Alive',(o,k)=>o.crowd[k]?.s?o.crowd[k].f/o.crowd[k].s:null),[...new Set([...Object.keys(p.crowd),...Object.keys(q.crowd)])].sort()))):h('p',{className:'muted'},'Both builds need at least one full run. Performance logs alone have no fights or damage.'))
  }
  const choose=(v,set)=>h('select',{'aria-label':'Build',onchange:e=>{set(e.target.value);pair()}},names.map(n=>h('option',{value:n,selected:n===v},n)))
  page('Compare builds','#compare',filters(all,()=>viewCompare(all),false),
    g.length?[h('p',{className:'muted'},'Medians per build, oldest first. Lives under 30 seconds are left out.'+(small?' Builds with one or two runs show single lives, not a pattern.':'')),h('div',{className:'halves'},Object.keys(A.MEASURES).map(bars)),
      g.length>1?h('section',{className:'card'},h('div',{className:'row',style:'margin-bottom:10px'},h('h2',{style:'margin:0'},'Two builds in detail'),choose(one,v=>{one=v}),choose(two,v=>{two=v})),out):null,
      h('section',{className:'card'},h('h2',null,'As a table'),table([{t:'Build',f:b=>b.build},{t:'Runs',n:1,f:b=>b.runs},{t:'Maps',f:b=>b.maps.map(mapName).join(', ')},...Object.entries(A.MEASURES).map(([k,t])=>({t,n:1,f:b=>num(b[k],1)}))],g))]:h('p',{className:'muted'},'No runs match these filters.'))
  if(g.length>1)pair()
}

let runs=null
async function route(fresh){
  hideTip();onresize=null
  try{
    if(!runs||fresh)runs=await listRuns()
    const q=new URLSearchParams(location.hash.slice(1)),id=q.get('run');scrollTo(0,0)
    if(id){if(!runs.some(r=>r.id===id))runs=await listRuns();await viewRun(id,runs,q.has('t')?+q.get('t'):undefined)}else if(q.has('compare'))await viewCompare(runs);else viewRuns(runs)
  }catch(e){console.error(e);app.replaceChildren(h('h1',null,'Run Intelligence could not open this'),h('p',null,String(e.message||e)),h('p',null,h('a',{href:'#'},'All runs')))}
}
addEventListener('hashchange',()=>{const id=new URLSearchParams(location.hash.slice(1)).get('run');route(!id)})
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>route())
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!location.hash.includes('run='))route(true)})
route()
if(!location.port.startsWith('33141'))store().then(s=>s.sync(null).then(n=>s.syncPerformance().then(m=>{if(n+m&&!location.hash.includes('run='))route(true)}))).catch(()=>{})
