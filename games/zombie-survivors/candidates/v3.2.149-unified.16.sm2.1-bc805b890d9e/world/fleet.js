// +X is the hood. Local origin is the centre of the unchanged boot-search OBB.
import {DistrictSurface as D} from './homes/src/surfaces.js'
import {bake} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.sm2.1-bc805b890d9e/library/light/bounce.js'
export function coachwork(c,lib,batch){
 const T=lib.T,chrome=0xc0b8a0,rubber=0x17191d,ink=0x11161b
 const tag=document.createElement('canvas')
 tag.width=512;tag.height=1024
 const ctx=tag.getContext('2d')
 for(let j=0;j<12;j++){
  const row=j*64
  ctx.fillStyle=j%3?'#dfd1a4':'#48646c';ctx.fillRect(0,row,512,64)
  ctx.fillStyle=j%3?'#21282a':'#e7c777'
  ctx.font='900 53px Arial';ctx.textBaseline='middle';ctx.textAlign='center'
  ctx.fillText(['OW','DR','HT','BW','PN','XT','CV','PM','AR','WK','QZ','DA'][j]+'  '+(156+71*j),256,row+33,416)
  ctx.fillRect(12,row+28,11,11);ctx.fillRect(489,row+28,11,11)
 }
 // Rows 12 to 15: side lettering for the patrol car and the work van.
 ctx.fillStyle='#e9ebe6';ctx.fillRect(0,768,512,64);ctx.fillStyle='#16305e';ctx.font='900 58px Arial';ctx.fillText('POLICE',256,802,430)
 ctx.fillStyle='#b7b09c';ctx.fillRect(0,832,512,192);ctx.fillStyle='#28505a';ctx.font='900 66px Arial';ctx.fillText('HALE & SONS',256,880,480)
 ctx.fillRect(16,922,480,7);ctx.font='700 40px Arial';ctx.fillText('HEATING  \u00b7  DRAINS',256,958,470);ctx.font='700 30px Arial';ctx.fillText('MERIDIAN 555 0148',256,1000,470)
 const tagMap=new T.CanvasTexture(tag)
 lib.add('registration',tagMap)
 /* SWE-D1 windows: one texture, four states side by side: whole, cracked, only shards in the frame, nothing */
 const sweOn=window.__sweD1Cabins!==false,sg=document.createElement('canvas');sg.width=1024;sg.height=256
 if(sweOn){const q=sg.getContext('2d');let r=7919;const R=()=>(r=(r*16807)%2147483647)/2147483647
  for(let k=0;k<2;k++){
   const w=q.createLinearGradient(k*256,0,k*256+256,256);const s4g=window.__s4D2Cabin!==false?[.22,.11,.24,.11,.22]:[.34,.24,.36,.24,.32];w.addColorStop(0,'rgba(96,124,134,'+s4g[0]+')');w.addColorStop(.46,'rgba(70,92,102,'+s4g[1]+')');w.addColorStop(.5,'rgba(150,176,186,'+s4g[2]+')');w.addColorStop(.58,'rgba(70,92,102,'+s4g[3]+')');w.addColorStop(1,'rgba(46,62,70,'+s4g[4]+')')
   q.fillStyle=w;q.fillRect(k*256,0,256,256);q.fillStyle='rgba(30,28,24,.35)';q.fillRect(k*256,0,256,5);q.fillRect(k*256,244,256,12)}
  q.save();q.beginPath();q.rect(256,0,256,256);q.clip()
  for(const [cx,cy,n] of [[256+118,112,17],[256+196,186,9]]){q.fillStyle='rgba(226,238,242,.55)';q.beginPath();q.arc(cx,cy,9,0,7);q.fill()
   for(let i=0;i<n;i++){let a=i/n*6.283+R()*.3,x=cx,y=cy;q.strokeStyle='rgba(228,240,244,'+(.55+.4*R())+')';q.lineWidth=.8+R()*1.6;q.beginPath();q.moveTo(x,y);for(let j=0;j<6;j++){a+=(R()-.5)*.5;x+=Math.cos(a)*(16+R()*22);y+=Math.sin(a)*(16+R()*22);q.lineTo(x,y)}q.stroke()}
   for(const d of [22,44,70]){q.strokeStyle='rgba(220,234,240,.5)';q.lineWidth=1;q.beginPath();for(let i=0;i<=n;i++){const a=i/n*6.283,e=d*(.8+.4*R());q[i?'lineTo':'moveTo'](cx+Math.cos(a)*e,cy+Math.sin(a)*e)}q.stroke()}}
  q.restore()
  for(let side=0;side<4;side++)for(let i=0;i<15;i++){const t=i/15*256,u=t+17,h=8+R()*(side===3?46:26)+(i<2||i>12?16:0),m=t+17*R(),P=side===0?[[t,0],[u,0],[m,h]]:side===1?[[0,t],[0,u],[h,m]]:side===2?[[256,t],[256,u],[256-h,m]]:[[t,256],[u,256],[m,256-h]]
   q.fillStyle='rgba('+(120+60*R()|0)+',156,166,.62)';q.beginPath();P.forEach(([x,y],j)=>q[j?'lineTo':'moveTo'](512+x,y));q.fill();q.strokeStyle='rgba(226,238,242,.7)';q.lineWidth=1;q.stroke()}
 }
 let sweGlass=null
 if(sweOn){const m=new T.CanvasTexture(sg);lib.add('sweglass',m);sweGlass=lib.get('sweglass');sweGlass.transparent=true;sweGlass.depthWrite=false;sweGlass.side=T.DoubleSide}
 const reg=lib.get('registration');reg.side=T.DoubleSide
 const paint=lib.get('coach')
 paint.side=T.DoubleSide
 const polish=lib.get('coachPaint');polish.side=T.DoubleSide
 polish.onBeforeCompile=sh=>{
  sh.vertexShader='varying float paintGrazing;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n float rim=max(0.,1.-abs(dot(normalize(normalMatrix*normal), normalize(mvPosition.xyz)))); paintGrazing=rim*rim;')
  sh.fragmentShader='varying float paintGrazing;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(.038,.052,.064)*paintGrazing;')
 }
 for(const [index,{v,color,wreck,kind}] of batch.fleet.entries()){
  const B=D.batch(lib),{box,rod,triangle}=B
  const estate=kind.startsWith('wagon'),pickup=kind.startsWith('pickup'),van=kind==='van',patrol=kind==='police'
  const body=new T.Color(color).lerp(new T.Color([0x829b9c,0x7d8e71,0xab7155,0x82797c][index%4]),van||patrol?0:.32).getHex()
  const panel=(a,b,c,d,col,key='coachPaint')=>{triangle(key,col,a,b,c);triangle(key,col,c,d,a)}
  const strip=(a,b,r,t=ink,k='coach')=>rod(a,b,r,k,t,6)
  // Variable section body with pinched corners and a rolled shoulder.
  const belt=[[-2.08,.72,.81],[-1.96,.865,.896],[-1.52,.903,.91],[-.43,.92,.92],[.88,.918,.902],[1.63,.89,.861],[1.98,.845,.801],[2.075,.71,.753]]
  /* SWE-D1 cabin: cr..cf is open to the sky inside the body, dr is the front door, and the belt gets a ring at each of them */
  const cab=sweOn&&!wreck,dr=van?[.34,1.36]:[-.145,.897],cr=van?-.04:estate?-1.67:pickup?-.47:-1.24,cf=van?1.40:1.0,panes=[],pane=(n,...q)=>panes.push({n,q})
  if(cab)for(const x of [cr,dr[0],dr[1],cf]){const i=belt.findIndex(b=>b[0]>x),a=belt[i-1],b=belt[i],t=(x-a[0])/(b[0]-a[0]);belt.splice(i,0,[x,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t])}
  const cut=(a,b,j)=>cab&&(j===4||j===5)&&a[0][0]>=cr-1e-6&&b[0][0]<=cf+1e-6
  const run=(x0,x1,y,z,r,c,k)=>{const X=cab?[x0,...dr,x1]:[x0,x1];for(let i=1;i<X.length;i++)strip([X[i-1],y,z],[X[i],y,z],r,c,k)}
  const section=([x,w,h])=>[[x,.25,-w*.89],[x,.37,-w],[x,h-.09,-w],[x,h,-w*.92],[x,h+.022,0],[x,h,w*.92],[x,h-.09,w],[x,.37,w],[x,.25,w*.89]]
  const loft=(rings,cols,cut)=>{
   for(let i=1;i<rings.length;i++){
    const p=rings[i-1],q=rings[i]
    for(let j=1;j<q.length;j++)if(!cut||!cut(p,q,j))panel(p[j-1],q[j-1],q[j],p[j],cols[j-1])
   }
   for(const p of [rings[0],rings.at(-1)])for(let j=2;j<p.length;j++)triangle('coachPaint',body,p[0],p[j-1],p[j])
  }
  loft(belt.map(section),[rubber,body,body,body,body,body,body,rubber],cut)
  box(0,.23,0,3.94,.12,1.56,'coach',ink)
  const rear=van?-2.03:estate?-1.71:pickup?-.51:-1.28,rTop=van?-2.0:estate?-1.54:pickup?-.465:-.815,front=van?1.5:1.11,fTop=van?1.0:.48,top=wreck?1.297:van?1.86:1.319,zTop=van?.8:.705,lean=van?.03:.122
  // Smoked panes have a cool horizon stripe and shallow convex roof.
  const base=(x,w,y)=>[[x,y,-w],[x,y+.028,-w*.76],[x,y+.039,0],[x,y+.028,w*.76],[x,y,w]]
  loft([base(rTop,zTop-.001,top),base(-.22,zTop+.007,top+.023),base(fTop,zTop-.004,top)],[body,body,body,body])
  for(const [bx,tx] of [[rear,rTop],[front,fTop]]){
   const edge=(s,f)=>[bx+(tx-bx)*f,.87+(top-.87)*f,s*(.825-lean*f)]
   if(cab&&!(van&&bx===rear))pane(bx===front?'W':'R',edge(-1,0),edge(-1,1),edge(1,1),edge(1,0))
   else for(const [l,u,col] of [[0,.18,0x1f3036],[.18,.8,wreck?0x352f2d:0x45616c],[.8,1,0x283f48]])panel(edge(-1,l),edge(1,l),edge(1,u),edge(-1,u),van&&bx===rear?body:col)
   strip(edge(-1,0),edge(1,0),.037,ink)
   if(bx===front&&!van)for(const s of [-1,1])strip([1.123,.882,s*.35],[1.03,.967,s*.35+.38],.019)
  }
  for(const s of [-1,1]){
   const bp=-.145,p=(x,y,z)=>[x,y,z*s]
   const LR=s<0?'L':'R'
   if(!cab)panel(p(rear,.875,.835),p(rTop,top,zTop),p(fTop,top,zTop),p(front,.875,.835),wreck?0x302d2a:van?body:0x2b424c)
   else if(van){const q=(x,y)=>[x,y,s*(.835-(y-.875)*(.035/.985))]
    panel(q(rear,.875),q(rTop,top),q(.34,top),q(.34,.875),body);panel(q(.34,1.66),q(.34,top),q(1,top),q(1,1.66),body);panel(q(.34,.875),q(.34,1),q(1.36,1),q(1.5,.875),body);panel(q(1,1.66),q(1,top),q(1.5,.875),q(1.36,1),body)
    pane('F'+LR,q(.34,1),q(.34,1.66),q(1,1.66),q(1.36,1))}
   else{pane('F'+LR,p(bp,.875,.835),p(bp-.044,top,zTop),p(fTop,top,zTop),p(front,.875,.835));pane('B'+LR,p(rear,.875,.835),p(rTop,top,zTop),p(bp-.044,top,zTop),p(bp,.875,.835))}
   for(const [x,t,w] of van?[[rear,rTop,.09],[front,fTop,.075]]:[[rear,rTop,.128],[bp,bp-.044,.07],[front,fTop,.075]]){
    strip(p(x,.865,.843),p(t,top,zTop+.003),w,body,'tin')
   }
   strip(p(rTop,top,zTop),p(fTop,top,zTop),.041,body,'tin')
   run(rear,front,.873,s*.846,.029,chrome,'tin')
   run(-1.89,1.87,.44,s*.904,.056,rubber)
   run(-1.91,1.87,.47,s*.907,.012,chrome,'tin')
   for(const x of [-.92,bp,.897])strip(p(x,.442,.923),p(x,.817,.923),.011)
   for(const x of [-.72,.06])box(x,.735,s*.924,.181,.035,.028,'tin',chrome)
   box(.765,.962,.927*s,.162,.087,.115,'tin',body)
   strip(p(.724,.922,.816),p(.778,.967,.924),.043)
   box(.683,.966,.94*s,.01,.064,.082,'tin',0x72848f)
   for(const x of [-1.322,1.322]){
    const cy=.324
    // wheel wells, tyre, lip, disc and radial spokes
    const cyl=(r,lo,hi,clr,k='coach',n=16)=>rod(p(x,cy,lo),p(x,cy,hi),r*2,k,clr,n)
    cyl(.368,.863,.917,ink);cyl(.335,.725,.967,0x202124)
    cyl(.224,.958,.972,0x494749);cyl(.211,.972,.978,0x97948c,'tin')
    cyl(.173,.978,.98,0x303237);cyl(.071,.981,.99,chrome,'tin',10)
    for(let j=0;j<7;j++){
     const a=j*Math.PI*2/7
     strip(p(x+.071*Math.cos(a),cy+.071*Math.sin(a),.984),p(x+.178*Math.cos(a+.12),cy+.178*Math.sin(a+.12),.984),.031,chrome,'tin')
    }
    for(let j=0;j<10;j++){
     const arc=i=>p(x+.382*Math.cos(i*Math.PI/10),cy+.38*Math.sin(i*Math.PI/10),.917)
     strip(arc(j),arc(j+1),.039,body,'tin')
    }
   }
   // Recessed front grille and fluted lenses
   box(2.067,.611,.537*s,.056,.157,.341,'coach',ink)
   for(let j=0;j<4;j++)box(2.102,.61,s*(.424+j*.076),.017,.114,.063,'bulb',wreck?(s===(index%2?1:-1)?ink:0x6c6452):0xd3c097)
   box(2.097,.614,.705*s,.019,.113,.066,'bulb',0xb85a1c)
   box(-2.074,.637,.547*s,.051,.156,.349,'coach',0x261e20)
   box(-2.104,.65,.544*s,.016,.071,.306,'bulb',0x9e281b)
   box(-2.104,.592,.545*s,.015,.027,.294,'bulb',0x77392b)
   box(s*2.042,.389,0,.137,.125,1.603,'coach',rubber)
   box(s*2.107,.447,0,.019,.026,1.55,'tin',chrome)
   box(s*2.125,.457,0,.028,.129,.315,'tin',0xcbb996)
   const A=(u,v)=>[s*2.142,.399+.116*v,s*(.146-.292*u)]
   const uv=(u,v)=>[u,1-(index%12+.971-v*.942)/16]
   triangle('registration',0xffffff,A(0,0),A(1,0),A(1,1),[uv(0,0),uv(1,0),uv(1,1)])
   triangle('registration',0xffffff,A(0,0),A(1,1),A(0,1),[uv(0,0),uv(1,1),uv(0,1)])
  }
  box(2.078,.606,0,.04,.211,.732,'coach',ink)
  for(let i=0;i<5;i++)box(2.102,.532+i*.038,0,.018,.012,.726,'tin',chrome)
  box(2.115,.612,0,.022,.073,.103,'tin',body)
  if(pickup){
   box(-1.292,.95,0,1.53,.052,1.63,'coach',rubber)
   for(const side of [-1,1])box(-1.305,.998,.82*side,1.51,.14,.075,'tin',body)
   box(-2.014,.952,0,.07,.19,1.63,'tin',body)
   for(let i=0;i<9;i++)box(-1.32,.98,-.64+i*.16,1.25,.023,.034,'coach',0x353537)
  }
  if(van||patrol){
   // Same body, dressed for work. sign(): one lettered panel per flank, reading left to right on both.
   const sign=(x0,x1,y0,y1,z,r0,r1)=>{for(const s of [-1,1]){
    const A=(u,v)=>[s>0?x0+(x1-x0)*u:x1-(x1-x0)*u,y0+(y1-y0)*v,s*z],uv=(u,v)=>[u,1-(r1-(r1-r0)*v)/16]
    triangle('registration',0xffffff,A(0,0),A(1,0),A(1,1),[uv(0,0),uv(1,0),uv(1,1)])
    triangle('registration',0xffffff,A(0,0),A(1,1),A(0,1),[uv(0,0),uv(1,1),uv(0,1)])
   }}
   if(van){
    sign(-1.72,-.18,1.06,1.62,.846,13.05,15.95)
    for(const s of [-1,1]){
     const q=(x,y,o=.012)=>[x,y,s*(.835-(y-.875)*(.035/.985)+o)]
     if(!cab)panel(q(.34,1.0),q(.34,1.66),q(1.0,1.66),q(1.36,1.0),0x2b424c)   // cab door glass
     strip(q(.34,.98),q(.34,1.68),.035,ink);strip(q(.34,1.68),q(1.0,1.68),.03,ink)
     strip(q(-.02,.46,.09),q(-.02,1.72),.014);strip(q(-1.86,1.0),q(.2,1.0),.022,0x6f6b60,'tin') // sliding door rail
     box(.12,1.02,s*.86,.17,.04,.03,'tin',chrome)
     for(const x of [-1.5,-.6,.3])box(x,1.915,s*.6,.05,.08,.05,'coach',ink)
     strip([-1.75,1.96,s*.6],[.6,1.96,s*.6],.04,0x8a8c88,'tin')
     panel([-2.045,1.15,s*.12],[-2.03,1.66,s*.12],[-2.03,1.66,s*.66],[-2.045,1.15,s*.66],0x2b424c)
    }
    for(let i=0;i<7;i++)strip([-1.6+i*.34,1.985,-.42],[-1.6+i*.34,1.985,-.1],.028,0xb9a14c,'tin')          // ladder on the rack
    for(const z of [-.42,-.1])strip([-1.75,1.985,z],[.6,1.985,z],.04,0xb9a14c,'tin')
    strip([-2.05,.5,0],[-2.03,1.8,0],.02)
   }else{
    for(const s of [-1,1])box(-.02,.62,s*.925,1.76,.36,.016,'coachPaint',0xe9ebe6)
    sign(-.62,.56,.56,.74,.936,12.04,12.96)
    for(const s of [-1,1]){box(-.12,1.385,s*.31,.24,.09,.56,'bulb',s>0?0xa32420:0x2545a0);box(-.12,1.385,s*.31,.26,.05,.6,'coach',ink)}
    box(-.12,1.385,0,.27,.1,.07,'tin',chrome)
    box(2.2,.62,0,.05,.36,1.24,'coach',ink)
    for(const z of [-.5,.5])box(2.24,.66,z,.06,.5,.06,'tin',0x787c80)
    for(const y of [.46,.88])strip([2.24,y,-.6],[2.24,y,.6],.05,0x787c80,'tin')
    strip([.86,1.04,.86],[.94,1.05,.95],.07,0x9aa0a4,'tin')
    strip([-1.5,.93,.4],[-1.56,1.5,.4],.012)
   }
  }
  if(wreck){
   // All parts stay in the original open coach envelope, baked with the body.
   const hot=0xa04a28,steel=0x787976,brass=0xbf8840
   box(1.489,1.183,0,.97,.069,1.506,'tin',body,{rot:[0,0,.82]})
   box(1.482,1.137,0,.854,.035,1.363,'coach',0x282628,{rot:[0,0,.82]})
   for(const n of [-1,1]){
    strip([1.23,.914,n*.615],[1.76,1.392,n*.615],.039,steel,'tin')
    strip([1.33,.998,n*.466],[1.746,1.363,0],.043,0x433c33)
    box(1.56,.918,n*.707,.84,.064,.083,'tin',body)
    // Wiper-side fracture from the crushed roof.
    const pt=(u,v)=>[.20+u,.88+.412*v,n*(.844-.13*v)]
    for(const [u,v] of [[.29,.21],[-.12,.08],[.09,.86],[-.18,.54]])strip(pt(0,.43),pt(u,v),.008,0xb9aaa1,'tin')
   }
   strip([1.906,.90,-.62],[1.714,1.347,-.62],.018,chrome,'tin')
   box(1.57,.904,0,.816,.065,1.33,'coach',ink)
   // Rocker cover, filler neck, ignition boots and individual leads.
   box(1.55,.995,.04,.31,.125,.661,'tin',0x666965)
   box(1.55,1.067,.04,.258,.042,.626,'tin',0x343a3d)
   for(let j=0;j<3;j++)box(1.49+j*.052,1.091,.09,.018,.011,.396,'tin',steel)
   rod([1.55,1.084,-.188],[1.55,1.118,-.188],.093,'tin',brass,10)
   for(let j=0;j<4;j++){
    const z=j*.138-.181
    strip([1.704,1.026,z],[1.78,1.019,z],.066,steel,'tin')
    strip([1.78,1.019,z],[1.819,.947,z+.026],.059,0x6c422c,'tin')
    strip([1.435,1.063,z],[1.383,1.086,z],.032,rubber)
    strip([1.383,1.086,z],[1.296,.968,.352],.016,hot)
   }
   box(1.66,1.007,-.503,.305,.146,.247,'coach',0x292e30)
   box(1.66,1.085,-.503,.276,.016,.225,'tin',0x575553)
   for(const n of [-1,1]){
    box(1.67+n*.096,1.104,-.502,.044,.035,.053,'tin',n===1?hot:ink)
    strip([1.67+n*.096,1.11,-.502],[1.524+n*.127,.965,-.655],.019,n===1?hot:ink)
   }
   box(1.532,.989,.516,.253,.132,.201,'tin',0xb1a88d)
   rod([1.55,1.052,.519],[1.55,1.09,.519],.083,'coach',0x633422,10)
   const hose=[[1.64,1.013,.492],[1.773,1.054,.514],[1.863,1.038,.409],[1.907,.971,.368]]
   for(let j=1;j<hose.length;j++)strip(hose[j-1],hose[j],.056,rubber)
   box(1.929,.941,0,.066,.096,1.262,'tin',0x383d40)
   for(let i=-8;i<=8;i++)box(1.929,.992,i*.068,.061,.012,.014,'tin',steel)
   // Rust bleeding from the impact, with a missing headlight on alternating cars.
   for(const n of [-1,1])for(let i=0;i<5;i++)box(1.82-i*.081,.521,n*.919,.064,.048+.029*((i*7)%5),.012,'coach',i%2?0x593426:0x40281c)
  }else for(const s of [-1,1])strip([1.14,.918,s*.673],[1.942,.837,s*.597],.015,body,'tin')
  if(cab){
   const ox=van?.56:0,oy=van?.24:0,b=(x,y,z,w,h,d,c,o)=>box(x+ox,y+oy,z,w,h,d,'coach',c,o),cloth=[0x4a3c2e,0x36404a,0x523a30,0x3f4334][index%4],trim=0x24262a,dark=0x141619
   box((cr+cf)/2,.30+oy*.5,0,cf-cr,.03+oy,1.62,'coach',0x1b1a18)
   box(cr+.012,.60,0,.03,.56,1.62,'coach',trim);box(cf-.012,.60,0,.03,.56,1.62,'coach',dark)
   const s4D2cab=window.__s4D2Cabin!==false
   const dx=van?.74:.80,dw=van?.22:.36
   b(dx,.72,0,dw,.23,1.58,trim);b(dx+.02,.842,0,dw+.08,.02,1.56,dark)
   b(.655,.868,-.38,.17,.085,.42,dark);for(const [z,w] of s4D2cab?[]:[[-.47,.095],[-.35,.095],[-.265,.05]]){b(.565,.872,z,.012,.058,w,0x0c0d0e);b(.557,.872,z,.006,.04,w*.72,0xb9ac84)}
   b(.60,.70,0,.09,.20,.34,dark);b(.55,.755,0,.012,.05,.24,0x3a4a44);b(.55,.70,0,.012,.03,.26,0x565a5c);for(const z of [-.1,.1])b(.548,.645,z,.02,.034,.034,0x6d6f70)
   b(.607,.735,.40,.02,.15,.42,0x2e3136);b(.594,.79,.40,.012,.018,.09,0x7a7c7e) // glovebox
   b(.18,.44,0,.62,.17,.20,trim);const G=[.26+ox,.52+oy,.0],K=[.20+ox,.68+oy,0];rod(G,K,.022,'tin',0x8b8d8f,6);b(.196,.69,0,.045,.05,.045,dark)
   for(const z of [-.38,.38]){b(-.10,.375,z,.52,.13,.50,cloth);b(-.42,.70,z,.13,.60,.47,cloth,{rot:[0,0,.17]});b(-.425,.74,z,.145,.32,.30,trim,{rot:[0,0,.17]});b(-.505,1.105,z,.085,.13,.25,cloth,{rot:[0,0,.12]})}
   if(!van&&!pickup){b(-.93,.39,0,.46,.15,1.36,cloth);b(-1.15,.67,0,.12,.46,1.36,cloth,{rot:[0,0,.16]})}
   if(estate)b(-1.44,.64,0,.46,.03,1.5,dark)
   for(const s of [-1,1]){
    for(const [x0,x1] of [[cr,dr[0]],dr,[dr[1],cf]]){if(x1-x0<.05)continue;const m=(x0+x1)/2,l=x1-x0-.012;box(m,.60,s*.838,l,.50,.022,'coach',trim);box(m,.858,s*.832,l,.024,.075,'coach',dark)}
    const m=(dr[0]+dr[1])/2;box(m-.05,.665,s*.795,.46,.05,.07,'coach',cloth);box(m+.22,.74,s*.82,.10,.022,.03,'tin',0x8b8d8f);box(m-.02,.50,s*.822,.62,.12,.02,'coach',dark)
    if(!van)strip([-.150,.87,s*.805],[-.194,top,s*.685],.05,trim)
   }
   const r0=van?0:rTop+.03,r1=fTop-.01;box((r0+r1)/2,top-.022,0,r1-r0,.016,van?1.5:1.36,'coach',0x55524a)
   b(.40,van?1.40:1.235,0,.028,window.__s4D2Cabin!==false?.05:.058,window.__s4D2Cabin!==false?.175:.21,dark);b(.386,van?1.40:1.235,0,.004,window.__s4D2Cabin!==false?.036:.044,window.__s4D2Cabin!==false?.155:.19,window.__s4D2Cabin!==false?0x3b464e:0x59656c)
   if(van)box(-.06,1.08,0,.03,1.52,1.54,'coach',0x3b3d3f)
   const C=s4D2cab?[.44+ox,.84+oy,-.38]:[.40+ox,.905+oy,-.38],at=(a,r)=>[C[0]+Math.sin(a)*r*.36,C[1]+Math.sin(a)*r*.933,C[2]+Math.cos(a)*r] // the wheel, turned in place by the engine while driving
   for(let i=0;i<16;i++)rod(at(i*Math.PI/8,.17),at((i+1)*Math.PI/8,.17),s4D2cab?.036:.026,'coach',0x101214,5)
   for(const a of [0,Math.PI,-Math.PI/2])rod(at(a,.03),at(a,.165),s4D2cab?.036:.028,'coach',0x1d2023,5)
   if(s4D2cab)box(C[0],C[1],C[2],.036,.058,.104,'coach',0x17191d,{rot:[0,0,-.37]});else rod([C[0]-.02,C[1]+.007,C[2]],[C[0]+.02,C[1]-.007,C[2]],.085,'coach',0x2a2e33,8);rod([C[0]+.03,C[1]-.01,C[2]],[C[0]+.24,C[1]-.09,C[2]],.05,'coach',0x141619,6)
   /* S104-D2-CABIN: what the driver sees. Dials, vents, column, visors, mirror stalk, wipers, door cards, seat shapes, console. All merged into the car's own two meshes. */
   if(s4D2cab){
    const P=(x,y,z)=>[x+ox,y+oy,z],metal=0x8b8d8f,black=0x0a0b0c
    b(.63,.917,-.38,.11,.018,.44,dark)
    for(const [z,na] of [[-.475,-1.15],[-.285,.45]]){
     rod(P(.580,.868,z),P(.571,.868,z),.096,'tin',0x565a5c,14);rod(P(.572,.868,z),P(.563,.868,z),.082,'coach',black,14)
     for(let k=0;k<7;k++){const a=-2.19+k*.73;b(.561,.868+Math.cos(a)*.031,z+Math.sin(a)*.031,.004,.007,.007,0xd8ceac)}
     strip(P(.558,.868,z),P(.558,.868+Math.cos(na)*.03,z+Math.sin(na)*.03),.006,0xff6a3a)
    }
    b(.562,.852,-.38,.006,.012,.018,0xd9912e)
    for(const z of [-.66,-.085,.665]){b(.614,.80,z,.012,.064,.13,black);for(const y of [.782,.80,.818])b(.606,y,z,.006,.006,.118,0x55595e)}
    b(.56,.80,-.38,.10,.085,.13,dark)
    rod(P(.53,.815,-.44),P(.50,.832,-.555),.022,'coach',dark,6);rod(P(.53,.815,-.32),P(.50,.832,-.205),.022,'coach',dark,6);b(.508,.772,-.30,.012,.024,.024,metal)
    strip(P(.41,van?1.43:1.262,0),P(van?.455:Math.min(.455,fTop+.02),van?1.475:1.30,0),.018,dark);
    if(!van&&fTop<.4){b(fTop-.03,top-.031,0,.03,.006,1.30,0x8a8474);for(const z of [-.38,.38])b(fTop-.21,top-.031,z,.13,.008,.40,0x4a463c)}   /* header trim and folded sun visors */
    b(.3825,van?1.409:1.244,0,.002,.012,.15,0x56636c)   /* mirror glass */
    const wp=(t,z)=>[front-(front-fTop)*t,.875+(top-.875)*t+.014,z]
    for(const z of [-.70,.02]){strip(wp(.05,z),wp(.15,z+.56),.018,0x0b0c0d,'tin');strip(wp(.02,z+.05),wp(.10,z+.33),.012,0x2a2d30,'tin')}
    for(const s of [-1,1]){
     const m=(dr[0]+dr[1])/2,l=dr[1]-dr[0]
     box(m,.874,s*.832,l-.02,.008,.062,'tin',0x74777a);box(m-.05,.762,s*.824,.50,.11,.008,'coach',cloth)
     rod([dr[1]-.15,.665,s*.826],[dr[1]-.15,.665,s*.812],.14,'coach',black,12);rod([dr[1]-.15,.665,s*.815],[dr[1]-.15,.665,s*.806],.05,'tin',0x55595e,10)
     box(m+.07,.694,s*.762,.10,.014,.038,'tin',0x5a5e60)
    }
    for(const z of [-.38,.38])for(const s of [-1,1]){
     b(-.10,.43,z+s*.235,.50,.11,.075,cloth);b(-.405,.72,z+s*.215,.17,.50,.065,cloth,{rot:[0,0,.17]})
     b(-.09,.443,z+s*.12,.44,.004,.008,0x9a8a70);b(-.49,1.02,z+s*.05,.022,.09,.022,metal)
    }
    b(.196,.708,0,.058,.05,.058,black)
    strip(P(.06,.535,-.082),P(-.15,.615,-.082),.034,dark);b(-.16,.62,-.082,.05,.035,.035,black)
    for(const z of [-.045,.055])rod(P(.00,.520,z),P(.00,.531,z),.082,'coach',black,10)
    rod(P(.00,.522,.055),P(.00,.625,.055),.064,'coach',0xcfc6b2,10);rod(P(.00,.625,.055),P(.00,.637,.055),.068,'coach',0x3a3d40,10)
    b(-.06,.447,.40,.26,.008,.20,0xc8bd9c,{rot:[0,.35,0]});b(-.06,.452,.40,.20,.002,.007,0x8a4a38,{rot:[0,.35,0]})
   }
   for(const {q:[a,e,c,d]} of panes){triangle('sweglass',0xffffff,a,e,c,[[.01,.02],[.01,.98],[.24,.98]]);triangle('sweglass',0xffffff,c,d,a,[[.24,.98],[.24,.02],[.01,.02]])}
   v.sweCab={kind:van?'van':estate?'wagon':pickup?'pickup':patrol?'police':'sedan',eye:s4D2cab?(van?[.42,1.44,-.40]:[-.13,1.17,-.38]):van?[.42,1.40,-.40]:[-.13,1.10,-.38],seat:.44+oy,floor:.33+oy,hip:-.26+ox,dr,cr,cf,top,wheel:C,tilt:.36,panes:panes.map(q=>({n:q.n,q:q.q,s:0}))}
  }else v.sweCab=null
  const g=B.finish('Coachwork • '+index+(wreck?' service':estate?' estate':' saloon'))
  g.position.set(v.cx,v.minY+.012,v.cz);g.rotation.y=v.yaw
  bake(g,[],[.158,.167,.183])
  if(v.sweCab)v.sweCab.glass=g.children.find(m=>m.name==='sweglass')
  v.s102Vis=g // the engine chars this car's own vertices when it burns (S102 vehicles)
  // The original bounding core remains at all distances. Retain the full
  // coachwork at the same range as the distant stands of street trees.
  c.local(g,91)
  // From 91 m on a plain body stands in for the car, as the old box core did. It travels with the car.
  if(v.sweCore){const q=new T.BoxGeometry(3.64,.52,1.46),n=q.attributes.position.count,k=new Float32Array(n*3),t=new T.Color(body),far=g.parent.levels[1].object,move=far.updateMatrixWorld
   for(let i=0;i<n;i++){k[i*3]=t.r*.8;k[i*3+1]=t.g*.8;k[i*3+2]=t.b*.8} q.setAttribute('color',new T.BufferAttribute(k,3))
   const m=new T.Mesh(q,paint);m.name='far body';m.position.y=.52;m.raycast=()=>{};far.add(m);m.updateMatrix();c.own(()=>q.dispose())
   far.updateMatrixWorld=function(force){this.position.copy(g.position);this.quaternion.copy(g.quaternion);this.updateMatrix();move.call(this,force)}}
 }
 c.notes.push(['coachwork',batch.fleet.length,batch.fleet.filter(s=>s.wreck).length])
}
