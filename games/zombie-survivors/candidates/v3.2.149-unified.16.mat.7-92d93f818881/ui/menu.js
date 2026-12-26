// No background renderer. Only fetch the still the player picked.
const frames=[
 ['icy-brook','Icy Brook','Bluebird Diner'],
 ['district','District','Main Street'],
 ['mall','Meridian Mall','Pixel Palace'],
 ['prison','Prison','C Block'],
 ['high-rise','High-Rise','The Atrium']
]
export function showcase(storage){
  document.querySelector('#character h2').dataset.count=document.querySelectorAll('[data-look]').length+' survivors'
  const hero=document.querySelector('#scene')
  const strip=document.querySelector('#frames')
  let index=Math.max(0,frames.findIndex(([id])=>id===storage.get('zss.menu.still','')))
  function display(next){
    index=(next+frames.length)%frames.length
    const [id,name,place]=frames[index]
    hero.src='/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.ah.9-74b8a18c5211/ui/stills/'+id+'.jpg'
    document.querySelector('#scene-place').textContent=place
    document.querySelector('#scene-map').textContent=name+'   /   0'+(index+1)+'   —   05'
    for(const [i,button] of [...strip.children].entries())button.setAttribute('aria-pressed',String(i===index))
  }
  for(const [i,[id,name]] of frames.entries()){
    const btn=document.createElement('button')
    btn.title=name;btn.setAttribute('aria-label','Show '+name)
    btn.onclick=()=>{display(i);storage.set('zss.menu.still',id)}
    strip.append(btn)
  }
  hero.onerror=()=>{hero.hidden=true}
  hero.onload=()=>{hero.hidden=false}
  display(index)
}
const node=(tag,text,cls)=>{
  const el=document.createElement(tag)
  if(text)el.textContent=text
  if(cls)el.className=cls
  return el
}
function release(item){
  const card=node('details'),head=node('summary')
  const meta=node('div',null,'meta')
  const date=node('time',item.date?new Date(item.date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'Undated')
  if(item.date)date.dateTime=item.date
  meta.append(node('b',item.version),date)
  head.append(meta,node('strong',item.title))
  card.append(head,node('p',item.kind+'   /   '+(item.identity==='@current'?document.querySelector('meta[name=build]').content:item.identity),'receipt'))
  for(const [label,notes] of Object.entries(item.sections)){
    const list=node('ul')
    for(const note of notes){
      const [lead,...details]=Array.isArray(note)?note:[note]
      const entry=node('li',lead)
      if(details.length){const sub=node('ul');for(const text of details)sub.append(node('li',text));entry.append(sub)}
      list.append(entry)
    }
    card.append(node('h3',label),list)
  }
  card.addEventListener('toggle',()=>{
    if(!card.open||!card.offsetWidth)return
    const container=document.querySelector('#changes')
    if(card.getBoundingClientRect().bottom>container.getBoundingClientRect().bottom+1)
      head.scrollIntoView({block:'start'})
  })
  return card
}
let opened=false
export async function archive(){
  if(opened)return
  opened=true
  const target=document.querySelector('#changes')
  target.textContent='Opening the archive…'
  try{
    const res=await fetch('/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/ui/releases.json')
    if(!res.ok)throw Error()
    const {releases}=await res.json()
    if(!Array.isArray(releases)||!releases.length)throw Error()
    const list=node('div'),bar=node('div',null,'older')
    const search=node('input',null,'f40Search')
    search.type='search'
    search.placeholder='Find a build, date or feature'
    search.setAttribute('aria-label','Search all release notes')
    const filter=node('div',null,'f40Filter')
    const match=node('span')
    match.setAttribute('role','status')
    filter.append(search,match)
    target.before(filter)
    const archiveText=releases.map(r=>[r.version,r.date,r.title,r.kind,r.identity==='@current'?document.querySelector('meta[name=build]').content:r.identity,...Object.entries(r.sections).flat(Infinity)].join(' ').toLowerCase())
    let visible=releases
    const more=node('button','Load Older Updates'),count=node('span')
    let offset=0
    function append(){
      const batch=visible.slice(offset,offset+10).map(release)
      if(!batch.length){
        list.append(node('p','No matching builds. Try a shorter search.'))
        more.hidden=true;count.textContent='';return
      }
      list.append(...batch)
      if(!offset)batch[0].open=true
      else {
        const next=batch[0].querySelector('summary')
        next.focus({preventScroll:true})
        next.scrollIntoView({block:'start'})
      }
      offset+=batch.length
      more.hidden=offset===visible.length
      count.textContent=offset+' of '+visible.length+' builds'
    }
    function update(){
      const words=search.value.trim().toLowerCase().split(/\s+/)
      visible=releases.filter((_,i)=>words.every(w=>archiveText[i].includes(w)))
      match.textContent=visible.length+' / '+releases.length
      target.scrollTop=0;offset=0;list.replaceChildren();append()
    }
    search.oninput=update
    search.onkeydown=e=>{
      if(e.key==='Escape'&&search.value){e.stopPropagation();e.preventDefault();search.value='';update()}
    }
    more.onclick=append;bar.append(more,count);target.replaceChildren(list,bar)
    match.textContent=releases.length+' builds'
    append()
  }catch{
    const retry=node('button','Retry')
    retry.onclick=()=>{opened=false;archive()}
    target.replaceChildren(node('p','Could not open the archive.'),retry)
  }
}
