// Presentation and existing preference contracts only. The match's original
// widgets keep their listeners. The menu writes the shapes the game loads.
(() => {
  const ui=window.Lab21UI
  const $=id=>document.getElementById(id)
  // A visible scroll cue also works when the OS hides its scrollbars.
  function scrollCue(scroller,host){
    const measure=()=>{
      if(scroller.clientHeight)host.toggleAttribute('data-more',scroller.scrollTop+scroller.clientHeight<scroller.scrollHeight-2)
    }
    const size=new ResizeObserver(measure)
    size.observe(scroller)
    for(const child of scroller.children)size.observe(child)
    scroller.addEventListener('scroll',measure,{passive:true})
  }
  function nav(group,buttons){
    group.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||e.target.tagName!=='BUTTON')return
      const list=Array.from(group.querySelectorAll(buttons)).filter(b=>b.offsetWidth&&!b.disabled)
      const i=list.indexOf(e.target)
      if(i<0)return
      e.preventDefault();e.stopPropagation()
      const next=e.key==='Home'?0:e.key==='End'?list.length-1:(i+list.length+(e.key==='ArrowRight'?1:-1))%list.length
      list[next].focus();list[next].click()
    })
  }
  const presets={lean:[120,false],balanced:[200,true],far:[320,true]}
  function quality(row,read,write){
    row.innerHTML='<span>Graphics quality<small>Changes view distance and distant skyline</small></span><select aria-label="Graphics quality"><option value="custom" disabled>Custom</option><option value="lean">Performance</option><option value="balanced">Balanced</option><option value="far">High</option></select>'
    const sel=row.querySelector('select')
    const sync=()=>{const [m,sky]=read();sel.value=Object.keys(presets).find(k=>presets[k][0]===m&&presets[k][1]===sky)||'custom'}
    sel.onchange=()=>{write(...presets[sel.value]);sync()}
    sync()
    return sync
  }
  ui.menuSettings=(storage,audio)=>{
    const prefs=(k=ui.ownerKey)=>{try{return JSON.parse(storage.get(k,'{}'))||{}}catch{return {}}}
    const save=(patch,k=ui.ownerKey)=>storage.set(k,JSON.stringify({...prefs(k),...patch}))
    const refresh=[]
    const inputKey='zss_s68_input_v1'
    const display=$('menu-display'),game=$('menu-gameplay'),sound=$('menu-audio'),controls=$('menu-controls')
    function add(host,id,name,kind,read,write,extra=''){
      const row=document.createElement('label')
      row.className='switch'
      const select=typeof kind==='object'&&!Array.isArray(kind)
      row.innerHTML='<span>'+name+extra+'</span>'+(select?'<select></select>':Array.isArray(kind)?'<div class="slider"><input type="range"><output></output></div>':'<input type="checkbox">')
      const el=row.querySelector('input,select')
      el.id=id;el.setAttribute('aria-label',name)
      if(select)for(const [k,v] of Object.entries(kind))el.add(new Option(v,k))
      if(Array.isArray(kind))[el.min,el.max,el.step]=kind
      const sync=()=>{
        if(el.type==='checkbox')el.checked=!!read()
        else el.value=read()
        if(row.querySelector('output'))row.querySelector('output').value=id==='menu-far'&&prefs().renderDistanceAuto!==false?'Auto':el.value
      }
      el.addEventListener(el.type==='range'?'input':'change',()=>{
        write(el.type==='checkbox'?el.checked:select?el.value:Number(el.value))
        sync()
      })
      host.append(row);refresh.push(sync);sync()
      return el
    }
    add(display,'menu-scale','Interface scale',{auto:'Auto',small:'Small',medium:'Medium',large:'Large',xlarge:'Extra large'},()=>prefs().uiScale||'auto',v=>{save({uiScale:v});ui.apply(v)},'<small data-scale-info></small>')
    add(display,'menu-labels','Inventory labels',{names:'Item names',compact:'Compact icons'},()=>prefs().invLabels||'names',v=>save({invLabels:v}))
    add(display,'menu-hud','HUD mode',{full:'Full',minimal:'Minimal',hidden:'Hidden'},()=>prefs().hudMode||'full',v=>save({hudMode:v}))
    const cinematic='zss.menu.film'
    add(display,'menu-film','Slow title camera',true,()=>storage.get(cinematic,'0')==='1',v=>{storage.set(cinematic,v?'1':'0');document.body.classList.toggle('film',v)},'<small>Respects reduced motion</small>')
    const graphics=document.createElement('label')
    graphics.className='switch';display.append(graphics)
    const syncQ=quality(graphics,()=>[prefs().renderDistance??111,prefs().skylineEnabled??true],(m,sky)=>{
      save({renderDistanceAuto:false,renderDistance:m,skylineEnabled:sky});refresh.forEach(f=>f())
    })
    refresh.push(syncQ)
    const distance=add(display,'menu-far','View distance (m)',[100,320,1],()=>prefs().renderDistance??111,v=>{save({renderDistance:v,renderDistanceAuto:false});syncQ();$('menu-auto').checked=false})
    add(display,'menu-auto','Automatic view distance',true,()=>prefs().renderDistanceAuto!==false,v=>{
      save({renderDistanceAuto:v,renderDistance:v?111:Number(distance.value)})
      refresh.forEach(f=>f())
    },'<small>Follows the map and fog on your next run</small>')
    add(display,'menu-sky','Distant skyline',true,()=>prefs().skylineEnabled??true,v=>{save({skylineEnabled:v});syncQ()})
    add(display,'menu-light','Brightness (%)',[70,130,5],()=>Math.round(100*(prefs().lightingMul??1)),v=>save({lightingMul:v/100}))
    const fovKey='zss_hip_fov'
    add(controls,'menu-fov','Field of view (°)',[70,110,1],()=>{const f=prefs(fovKey);return f.hipFov??f.fov??(Number(f)||72)},v=>storage.set(fovKey,JSON.stringify({hipFov:v})))
    add(controls,'menu-x','Invert horizontal look',true,()=>prefs(inputKey).invX,v=>save({invX:v},inputKey))
    const heading=document.createElement('h3')
    heading.textContent='Accessibility'
    game.append(heading)
    for(const [k,name] of [['zss.ob.tips','Show tips'],['zss.lootHighlight','Loot highlight'],['zss.ui.contrast','High contrast HUD']]){
      add(game,k.split('.').pop(),name,true,
        ()=>!['0','off','false'].includes(storage.get(k,k==='zss.ui.contrast'?'0':'1')),
        v=>{storage.set(k,v?'1':'0');if(k==='zss.ui.contrast')ui.contrast(v)})
    }
    for(const [id,name] of [['overlay','Screen blood splatter'],['weaponblood','Weapon blood']]){
      const k='zss.s93fx.'+id
      add(game,id,name,true,()=>storage.get(k,'1')!=='0',v=>storage.set(k,v?'1':'0'))
    }
    // Retain the same bus object, including unknown fields added by audio integrations.
    const buses='zss_audio_buses'
    for(const [bus,gain] of Object.entries({Master:1,Music:.32,Weapons:.88,Zombies:.88,Ambience:.32,UI:.88})){
      // Lab 22 supplies its own Music fader before installMenuAudio runs.
      if($('menu-'+bus))continue
      const fader=add(sound,'menu-'+bus,bus+' volume',[0,100,1],()=>Math.round((prefs(buses).audioBuses?.[bus]?.gain??gain)*100),v=>{
        const data=audio.read()
        data.audioBuses[bus]={...data.audioBuses[bus],gain:v/100}
        storage.set(buses,JSON.stringify(data));audio.refresh()
      })
      if(bus!=='Music'){
        const mute=document.createElement('button')
        mute.type='button'
        mute.setAttribute('aria-label','Mute '+bus)
        const row=fader.closest('.switch')
        const wrap=document.createElement('div')
        wrap.className='mix'
        row.before(wrap);wrap.append(row,mute)
        function muted(){
          const on=!!prefs(buses).audioBuses?.[bus]?.muted
          mute.setAttribute('aria-pressed',String(on));mute.textContent=on?'Muted':'Mute'
        }
        mute.onclick=()=>{
          const data=audio.read()
          const state=data.audioBuses[bus]
          data.audioBuses[bus]={...state,muted:!state?.muted}
          storage.set(buses,JSON.stringify(data));muted();audio.refresh()
        }
        refresh.push(muted);muted()
      }
    }
    nav(document.querySelector('.pref-tabs'),'[data-pref]')
    scrollCue($('menu-scroll'),$('settings-page'))
    for(const b of document.querySelectorAll('[data-pref]'))b.onclick=()=>{
      for(const t of document.querySelectorAll('[data-pref]')){
        $(t.dataset.pref).hidden=t!==b;t.setAttribute('aria-pressed',String(t===b))
      }
      $('menu-scroll').scrollTop=0
    }
    return ()=>{refresh.forEach(f=>f());ui.apply();document.body.classList.toggle('film',storage.get(cinematic,'0')==='1')}
  }
  ui.matchSettings=()=>{
    const tabs=$('settingsTabs')
    const display=$('setPane-display')
    const panel=display.querySelector('.opt')
    if(!panel.childElementCount){
      for(const pane of document.querySelectorAll('#settingsShell .settings-pane'))scrollCue(pane,pane)
      nav(tabs,'button')
      $('handsOff').previousElementSibling.textContent='Hide first-person hands'
      const move=id=>{const row=$(id)?.closest('label');if(row)panel.append(row);return row}
      const scale=move('ownerCtrlUiScaleSel')
      scale.firstElementChild.innerHTML='Interface scale<small data-scale-info></small>'
      for(const key of ['InvLabelsSel','HudModeSel','KeepCrossBtn'])move('ownerCtrl'+key)
      const g=document.createElement('label')
      panel.append(g)
      const range=$('ownerCtrlRenderDistRange'),sky=$('ownerCtrlSkylineBtn')
      range.step='1'
      const sync=quality(g,()=>[Number($('ownerCtrlRenderDistVal').textContent),sky.classList.contains('on')],(m,s)=>{
        range.value=m;range.dispatchEvent(new Event('input',{bubbles:true}))
        if(sky.classList.contains('on')!==s)sky.click()
      })
      range.addEventListener('input',sync);sky.addEventListener('click',sync)
      move('ownerCtrlRenderDistRange').firstElementChild.textContent='View distance (m)'
      for(const key of ['SkylineBtn','LightRange','WeatherBtn','FogRange'])move('ownerCtrl'+key)
      move('minimapModeBtn')
      $('ui06FovRow').firstElementChild.textContent='Field of view (°)'
      const contrast=document.createElement('label')
      contrast.innerHTML='<span>High contrast HUD</span><input type="checkbox" id="match-contrast">'
      $('setPane-gameplay').querySelector('.opt').append(contrast)
      const toggle=$('match-contrast')
      toggle.checked=document.documentElement.dataset.contrast==='true'
      toggle.onchange=()=>{
        ui.contrast(toggle.checked)
        try{localStorage.setItem('zss.ui.contrast',toggle.checked?'1':'0')}catch{toggle.previousElementSibling.textContent='High contrast HUD (this match)'}
      }
      const pop=$('s72PopLine')
      if(pop)$('setPane-developer').querySelector('.opt').prepend(pop)
      const legend=$('setPane-controls').querySelector('[data-settings-ownerctrl]')
      if(legend)legend.hidden=true
      display.syncQuality=sync
    }
    display.syncQuality()
    ui.apply($('ownerCtrlUiScaleSel').value)
    for(const t of tabs.querySelectorAll('button')){
      t.setAttribute('aria-controls','setPane-'+t.dataset.settingsPane)
      t.setAttribute('aria-selected',String(t.classList.contains('on')))
    }
    const list=$('controlsKeybindList')
    if(list?.firstElementChild){
      list.firstElementChild.textContent='Key bindings'
      if(!ui.dev)for(const tr of list.querySelectorAll('tr')){
        const cell=tr.lastElementChild
        if(/noclip toggle|dev lab|debug|diagnostic|harness/i.test(cell.textContent)){tr.hidden=true;continue}
        cell.textContent=cell.textContent.replace(/ · noclip fly (up|down)/i,'').replace(/ \(free top-up if No reload cheat.*\)/,'')
      }
    }
    $('setPane-display').scrollTop=0
  }
})()
