// S102 s6-options: the Graphics page, shared by the title menu and the pause settings.
// Nothing is written until the player changes something, so an untouched game looks as before.
// Switch: window.__s102Gfx=false makes every engine hook read the built-in value.
// View distance, fog, skyline, rain and screen blood keep their existing saves; only the rest live in KEY.
(() => {
  const KEY='zss.s102.gfx',FOG=0.031,LIGHT=0.022
  const $=id=>document.getElementById(id)
  const parse=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch{return {}}}
  const put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
  const own=()=>parse(KEY)
  const DEF={scale:100,blood:100,bodies:0,foliage:100,perf:0}
  // A saved value outside these (hand-edited or from another version) falls back to today's.
  const OK={scale:[50,67,75,85,100,125],blood:[30,60,100],bodies:[0,24,48,96],foliage:[25,60,100],perf:[0,1,2]}
  let cache=own()
  // Engine hooks call this every frame or so: no storage read here.
  function value(k){
    if(window.__s102Gfx===false||(k==='perf'&&window.__sweQ1Perf===false))return DEF[k]
    return OK[k].includes(cache[k])?cache[k]:DEF[k]
  }
  // In a match the engine holds these (window.ZSSGfx.bridge); on the title menu only the saved copy exists.
  const live=()=>window.ZSSGfx?.bridge?.state()||null
  const ownerKey=()=>window.Lab21UI?.ownerKey||''
  const pref=(k,d)=>(live()||parse(ownerKey()))[k]??d
  function setPref(patch){
    if(live())window.ZSSGfx.bridge.set(patch)
    else{
      put(ownerKey(),JSON.stringify({...parse(ownerKey()),...patch}))
      // the title page's Display rows show the same values
      try{if(typeof refreshMenu==='function')refreshMenu()}catch{}
    }
  }
  function setOwn(k,v){
    cache={...cache,...own(),[k]:v};put(KEY,JSON.stringify(cache))
    try{window.ZSSGfx.applied?.(k)}catch(e){console.warn('[graphics]',e)}
  }
  const flag=(k,d)=>{try{return localStorage.getItem(k)??d}catch{return d}}
  const screenBlood=()=>{
    if(window.S93FX?.setOverlayLevel)return S93FX.overlayOn?S93FX.overlayLevel:0
    if(flag('zss.s93fx.overlay','1')==='0')return 0
    const v=flag('zss.s96.screenblood','1');return /^[0-3]$/.test(v)?+v:1
  }
  // get/set use the option value. base = the value that is today's look.
  const CONTROLS=[
    {id:'scale',name:'Render scale',what:'Resolution of the 3D view; the HUD stays sharp. The game may also lower it when frames drop.',base:100,
      opts:[[50,'50%'],[67,'67%'],[75,'75%'],[85,'85%'],[100,'100% (today)'],[125,'125% (sharper)']],
      get:()=>value('scale'),set:v=>setOwn('scale',v)},
    {id:'distance',name:'View distance',what:'Auto suits each map and its fog. 320 m shows more only where fog allows.',base:0,
      opts:[[0,'Auto (today)'],[320,'320 m']],
      get:()=>pref('renderDistanceAuto',true)!==false?0:Math.round(pref('renderDistance',111)),
      set:v=>setPref({renderDistanceAuto:!v,renderDistance:v||111})},
    {id:'fog',name:'Fog',maps:['district'],what:'District only. Light fog shows more of the distance.',base:FOG,
      opts:[[FOG,'Normal (today)'],[LIGHT,'Light']],
      get:()=>Number(pref('fogDensity',FOG)),
      set:v=>setPref({fogDensity:v})},
    {id:'skyline',name:'Distant skyline',maps:['district'],what:'District only. Terrain and silhouettes beyond the play area.',base:1,
      opts:[[1,'On (today)'],[0,'Off']],
      get:()=>pref('skylineEnabled',true)?1:0,set:v=>setPref({skylineEnabled:!!v})},
    {id:'rain',name:'Rain and storm',maps:['district','prison'],what:'District and Prison only. Rain and lightning.',base:1,
      opts:[[1,'On (today)'],[0,'Off']],
      get:()=>pref('weatherOn',true)?1:0,set:v=>setPref({weatherOn:!!v})},
    {id:'foliage',name:'Plant density',maps:['district'],what:'District only: grass, ferns, brambles, shrubs and leaf litter. Trees and rocks stay.',base:100,
      opts:[[100,'Full (today)'],[60,'Reduced'],[25,'Sparse']],
      get:()=>value('foliage'),set:v=>setOwn('foliage',v)},
    {id:'blood',name:'Blood and bullet marks',what:'How many stains and marks stay in the world. Hits still spray.',base:100,
      opts:[[100,'Full (today)'],[60,'Reduced'],[30,'Low']],
      get:()=>value('blood'),set:v=>setOwn('blood',v)},
    {id:'bodies',name:'Bodies kept on the ground',what:'Older bodies fade out first, a few at a time: after a big fight it takes a minute or two. Loot left on them drops as a bag.',base:0,
      opts:[[0,'Auto, up to 160 (today)'],[96,'96'],[48,'48'],[24,'24']],
      get:()=>value('bodies'),set:v=>setOwn('bodies',v)},
    {id:'screen',name:'Screen blood splatter',what:'Splashes on the camera. Low health warnings are never turned off.',base:1,
      opts:[[0,'Off'],[1,'Subtle (today)'],[2,'Normal'],[3,'Heavy']],
      get:screenBlood,
      set:v=>{
        if(window.S93FX?.setOverlayLevel)S93FX.setOverlayLevel(v)
        else{put('zss.s96.screenblood',String(v));put('zss.s93fx.overlay',v?'1':'0')}
      }}
  ]
  const PRESETS={
    performance:{name:'Performance',set:{scale:75,distance:0,fog:FOG,skyline:0,rain:0,foliage:25,blood:30,bodies:48,screen:1}},
    balanced:{name:'Balanced (today\'s look)',set:{scale:100,distance:0,fog:FOG,skyline:1,rain:1,foliage:100,blood:100,bodies:0,screen:1}},
    high:{name:'High',set:{scale:125,distance:0,fog:LIGHT,skyline:1,rain:1,foliage:100,blood:100,bodies:0,screen:1}}
  }
  // Measured labels, written by lab/s6-options/labels.mjs from a paired run; a control without one makes no performance claim.
  const COST={"scale":"Speed: no measurable gain in one test scene (late District wave, test PC). 125% may be slower.","foliage":"Speed: no measurable gain in one test scene (late District wave, test PC).","rain":"Speed: no measurable gain in one test scene (late District wave, test PC).","skyline":"Speed: no measurable gain in one test scene (late District wave, test PC).","bodies":"Speed: no measurable gain in one test scene (late District wave, test PC).","blood":"Speed: no measurable gain in one test scene (late District wave, test PC)."}
  /* SWE-Q1 */
  const LEVELS=[
    {name:'Full',set:{distance:0,fog:FOG,scale:100,skyline:1,rain:1,foliage:100,blood:100,bodies:0},line:'The game as made.'},
    {name:'Balanced',set:{distance:0,fog:FOG,scale:85,skyline:1,rain:1,foliage:60,blood:60,bodies:48},line:'A softer picture, fewer plants, stains and kept bodies, far infected animate less often. As many infected as on Full.'},
    {name:'Fast',set:{distance:0,fog:FOG,scale:67,skyline:0,rain:0,foliage:25,blood:30,bodies:24},line:'A coarser picture, few plants and stains, no skyline or rain, fewer kept bodies, far infected animate less often. As many infected as on Full.'}
  ]
  function level(v){
    v=Number(v);if(!(v===0||v===1||v===2))return
    setOwn('perf',v)
    for(const c of CONTROLS){const want=LEVELS[v].set[c.id];if(want!==undefined&&!same(c.get(),want))c.set(want)}
    sync()
  }
  /* the level whose rows are all in force, else 'custom' (an older preset, or rows changed by hand) */
  const shown=()=>{const l=value('perf');return CONTROLS.every(c=>LEVELS[l].set[c.id]===undefined||same(c.get(),LEVELS[l].set[c.id]))?String(l):'custom'}
  const same=(a,b)=>Math.abs(a-b)<0.0005
  const current=()=>Object.keys(PRESETS).find(p=>CONTROLS.every(c=>same(c.get(),PRESETS[p].set[c.id])))||'custom'
  const views=[]
  function build(host,menu){
    const sels={}
    function row(id,name,what,opts){
      const label=document.createElement('label')
      if(menu)label.className='switch'
      const span=document.createElement('span'),title=document.createElement(menu?'strong':'b'),small=document.createElement('small'),select=document.createElement('select')
      title.textContent=name;small.textContent=what;small.style.display='block';small.style.opacity='.75'
      span.append(title,small)
      select.id=(menu?'menu-gfx-':'match-gfx-')+id;select.setAttribute('aria-label',name)
      for(const [v,text] of opts)select.add(new Option(text,String(v)))
      label.append(span,select);host.append(label)
      sels[id]=select
      select.note=small
      return select
    }
    const preset=row('preset','Performance',LEVELS[0].line,[...LEVELS.map((l,i)=>[i,l.name]),['custom','Custom']])
    preset.options[preset.options.length-1].disabled=true
    preset.onchange=()=>level(preset.value)
    for(const c of CONTROLS){
      const what=COST[c.id]?c.what+' '+COST[c.id]:c.what
      const s=row(c.id,c.name,what,c.opts)
      s.what=what
      s.onchange=()=>{c.set(Number(s.value));if(shown()==='custom')setOwn('perf',0);sync()}
    }
    const note=document.createElement('p')
    note.className=menu?'note':'settings-note'
    note.textContent='Changes apply at once, with no reload, and are saved on this device. No setting here turns off infected, warnings, objectives or traps. The game has no real-time shadows, so there is no shadow setting.'
    host.append(note)
    function sync(){
      const map=window.ZSSGfx?.bridge?.map()
      for(const c of CONTROLS){
        const s=sels[c.id],v=c.get(),hit=[...s.options].find(o=>same(+o.value,v))
        // in a match, a row that cannot change anything here is greyed and says so
        const idle=!!(map&&c.maps&&!c.maps.includes(map))
        s.disabled=idle;s.note.textContent=idle?'Does nothing on this map. '+s.what:s.what
        s.querySelector('[data-custom]')?.remove()
        if(hit)s.value=hit.value
        else{const o=new Option('Custom ('+v+')',String(v));o.dataset.custom='1';s.add(o);s.value=o.value}
      }
      preset.value=shown();preset.note.textContent=preset.value!=='custom'?LEVELS[value('perf')].line:'Some rows below were set by hand or by an older preset. Pick a level to set them.'+(value('perf')?' Still on from '+LEVELS[value('perf')].name+': '+LEVELS[value('perf')].line:'')
    }
    views.push(sync);sync()
    return sync
  }
  const sync=()=>views.forEach(f=>f())
  function reset(){
    try{localStorage.removeItem(KEY)}catch{}
    cache={}
    CONTROLS.find(c=>c.id==='screen').set(1)
    for(const k of ['scale','foliage','blood','perf'])try{window.ZSSGfx.applied?.(k)}catch(e){console.warn('[graphics]',e)}
    sync()
  }
  window.ZSSGfx={value,sync,reset,level,levels:LEVELS,presets:PRESETS,controls:CONTROLS,current}
  document.addEventListener('DOMContentLoaded',()=>{
    const menu=$('menu-graphics'),match=$('setPane-graphics')
    if(menu)build(menu,true)
    if(match)build(match.querySelector('.opt'),false)
    // Another page or tab may have changed the same values: read them again when the page is opened.
    document.addEventListener('click',e=>{if(e.target.closest?.('button'))setTimeout(()=>{cache={...cache,...own()};sync()},0)})
    // The older row on Display only ever set distance and skyline; name it for what it does.
    for(const s of document.querySelectorAll('select[aria-label="Graphics quality"]')){
      const span=s.closest('label')?.querySelector('span')
      if(span)span.innerHTML='Distance preset<small>View distance and skyline only. See Graphics for the rest.</small>'
    }
  })
})()
