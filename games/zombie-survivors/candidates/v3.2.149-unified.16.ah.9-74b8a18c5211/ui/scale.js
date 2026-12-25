// Keep the native canvas, pointer lock and screen coordinates in device CSS pixels.
// Apply layout zoom ONCE to the DOM layers. No RAF or per-frame geometry queries.
(() => {
  const root=document.documentElement
  const ownerKey='zss_owner_controls_v1'
  const levels={auto:0,small:.85,medium:1,large:1.15,xlarge:1.30}
  const names={auto:'Auto',small:'Small',medium:'Medium',large:'Large',xlarge:'Extra large'}
  const read=()=>{try{return JSON.parse(localStorage.getItem(ownerKey))?.uiScale}catch{}}
  let current,zoom=1,scaleText=''
  function apply(key=read()){
    current=Object.hasOwn(levels,key)?key:'auto'
    const auto=Math.max(.9,Math.min(1.6,Math.min(innerWidth/1440,innerHeight/830)))
    const requested=levels[current]||Math.round(auto*20)/20
    // Preserve a usable three-column inventory and the space between the HUD corners.
    const limit=Math.min(innerWidth/920,innerHeight/530)
    zoom=Math.floor(100*Math.min(requested,limit)+.00001)/100
    root.style.setProperty('--gui',zoom)
    root.style.setProperty('--screen-h',(innerHeight/zoom)+'px')
    root.style.setProperty('--screen-w',(innerWidth/zoom)+'px')
    root.dataset.dense=String(innerWidth/zoom<1150)
    root.dataset.short=String(innerHeight/zoom<690)
    scaleText=Math.round(zoom*100)+'%'+(requested-zoom>.009?' · fitted to screen':'')
    for(const label of document.querySelectorAll('[data-scale-info]')){
      label.textContent=scaleText
    }
    for(const select of document.querySelectorAll('#ownerCtrlUiScaleSel,#menu-scale')){
      select.value=current
      for(const o of select.options)o.textContent=names[o.value]+(levels[o.value]?' · '+Math.round(levels[o.value]*100)+'%':'')
    }
  }
  function contrast(on){
    if(on==null)try{on=localStorage.getItem('zss.ui.contrast')==='1'}catch{}
    root.dataset.contrast=String(!!on)
  }
  contrast()
  const dev=new URLSearchParams(location.search).get('dev')==='1'
  root.dataset.development=String(dev)
  window.Lab21UI={apply,dev,ownerKey,contrast,get zoom(){return zoom},get scaleText(){return scaleText}}
  apply()
  addEventListener('resize',()=>apply(current))
  addEventListener('pageshow',()=>{apply();contrast()})
})()
