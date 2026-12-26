
// Meridian Galleria | optional visual layer for Three r128. World units are metres.
// The caller owns the scene, original architecture, glass and all game state.
import {meridianPrint} from './meridian-print.js';
export function createMeridianFinishes(T,{shell:S,opening:V,upper:U=4.9,roof:R=10.3,print=meridianPrint(),polish=true}){
 if(!S||!V||S.bays.map(b=>b.id).join()!=='ua,ub,uc'||S.x0!==64||S.x1!==76||
    S.bays.some((b,i)=>b.z0!==[78,89,100][i]||b.z1!==[89,100,108][i])||
    S.ceilY!==8.5||S.bays.some((b,i)=>b.doors.length!==3||b.doors.some((d,j)=>
       d.z!==[[80,83.5,87],[91,94.5,98],[101.4,104,106.6]][i][j]||
       d.w!==(j===1?(i===2?3:3.6):(i===2?1.8:3))||
       d.head!==(j===1?3.2:3.12)||(j!==1&&(d.sill!==.42||!d.glass))))||
    V.x0!==50||V.x1!==58||V.z0!==86||V.z1!==126||U!==4.9||R!==10.3)throw Error('Expected S95.5 S46 East Gallery geometry');
 const group=new T.Group();group.name='Meridian • East Gallery finishes';
 const textures={},materials={},batches={},white=0xffffff,pi=Math.PI;
 for(let [k,c] of Object.entries(print.maps)){
  const t=textures[k]=new T.CanvasTexture(c);t.name=k;t.anisotropy=4;
  if(!['meridian-print','occlusion','handling','glazing'].includes(k))t.wrapS=t.wrapT=T.RepeatWrapping
 }
 function material(key,map,opts={},flat=false){
   let Cls=flat?T.MeshBasicMaterial:T.MeshPhongMaterial;
   let m=new Cls({map:textures[map]||null,vertexColors:true,...opts});m.name=key;materials[key]=m;return m
 }
 material('plaster','linen',{shininess:4,specular:0x151110});
 material('matte',null,{shininess:16,specular:0x25221e});
 material('oak','oak',{shininess:22});
 material('tile','glazed-brick',{shininess:67,specular:0x443933});
 material('metal','brushed-alloy',{specular:0xb89b7b,shininess:50});
 material('ceiling','acoustic',{shininess:2,specular:0x111111});
 material('bulb',null,{},true);
 material('print','meridian-print',{side:T.DoubleSide},true);
 material('wear','handling',{transparent:true,depthWrite:false},true);
 material('shade','occlusion',{transparent:true,depthWrite:false},true);
 material('glow','occlusion',{transparent:true,depthWrite:false,blending:T.AdditiveBlending},true);
 material('mosaic','limestone',{shininess:24});
 const stone=material('polished','limestone',{shininess:44,specular:0x15130f});
 const glass=material('glass','glazing',{transparent:true,depthWrite:false,shininess:96,specular:0x454339});
 glass.vertexColors=false;glass.side=T.FrontSide;
 glass.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <tonemapping_fragment>',`
     float fres=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);
     float dust=1.-smoothstep(0.,.118,vUv.y);
     float smear=smoothstep(.77,.81,vUv.x+.18*vUv.y)-smoothstep(.81,.847,vUv.x+.18*vUv.y);
     gl_FragColor.a+=.21*fres+.13*dust+.065*smear;
     #include <tonemapping_fragment>`)
 };
 glass.customProgramCacheKey=()=> 'meridian-window-r128';

 const br=0xd8a465, nickel=0xb7c2c1, shadow=0x2e2824, warm=0xffdfac, cream=0xe9d9c5;
 const palettes=[
  {id:'ua',base:0x652618,trim:0xf5a466,wall:0xb36440,floor:0xffdfb3,art:'kitchen'},
  {id:'ub',base:0x123b41,trim:0xe1ad5d,wall:0x2b6562,floor:0xdcc3a9,art:'books'},
  {id:'uc',base:0xeee0cc,trim:0xb47b67,wall:0xad6867,floor:0xc7afa5,art:'cloth'}
 ];
 // Pack rigid primitives by material. No visual piece contributes a raycast or collider.
 let pieces=0;
 const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),tube=new T.CylinderGeometry(1,1,1,16);
 const temp=new T.Vector3(),rot=new T.Euler(),q=new T.Quaternion(),xf=new T.Matrix4(),scale=new T.Vector3();
 function add(geo,k,c,x,y,z,w,h,d,ry=0,rx=0,rz=0,uv=[0,0,1,1]){
   const b=batches[k]||(batches[k]={p:[],n:[],uv:[],c:[],i:[]});
   const tint=new T.Color(c),base=b.p.length/3;
   xf.compose(temp.set(x,y,z),q.setFromEuler(rot.set(rx,ry,rz,'YXZ')),scale.set(w,h,d));
   let a=geo.attributes;
   for(let i=0;i<a.position.count;i++){
     temp.fromBufferAttribute(a.position,i).applyMatrix4(xf);b.p.push(temp.x,temp.y,temp.z);
     temp.fromBufferAttribute(a.normal,i).divide(scale).normalize().applyQuaternion(q);b.n.push(temp.x,temp.y,temp.z);
     b.c.push(tint.r,tint.g,tint.b);b.uv.push(uv[0]+a.uv.getX(i)*uv[2],uv[1]+a.uv.getY(i)*uv[3])
   }
   for(let i of geo.index.array)b.i.push(i+base);pieces++
 }
 function B(x,y,z,w,h,d,c,k='matte',yaw=0){add(cube,k,c,x,y,z,w,h,d,yaw)}
 function rod(x,y,z,r,h,c,k='metal',rx=0,rz=0){add(tube,k,c,x,y,z,r,h,r,0,rx,rz)}
 function W(x,y,z,w,h,c,k='plaster',ry=-pi/2,u=1,v=1){add(plane,k,c,x,y,z,w,h,1,ry,0,0,[0,0,u,v])}
 function floor(x0,x1,z0,z1,y,c,k='polished',m=4.8){
   add(plane,k,c,(x0+x1)/2,y,(z0+z1)/2,x1-x0,z1-z0,1,0,-pi/2,0,[x0/m,-z1/m,(x1-x0)/m,(z1-z0)/m])
 }
 function decal(id,x,y,z,w,h,yaw=-pi/2,roll=0){
  let [a,b,u,v]=print.rects[id];add(plane,'print',white,x,y,z,w,h,1,yaw,0,roll,[a/2048,1-(b+v)/2048,u/2048,v/2048])
 }
 function shade(x,y,z,w,d){add(plane,'shade',white,x,y,z,w,d,1,0,-pi/2)}
 function frame(id,x,y,z,w,h,c=br){
   B(x,y,z,.062,h+.1,w+.1,shadow);
   B(x-.037,y,z,.018,h+.053,w+.053,c,'metal');
   decal(id,x-.049,y,z,w,h)
 }
 // Finish planes follow the split slab exactly. Tint ribbons and clipped joints are in the shader.
 for(let [x0,x1,z0,z1] of [[44,64,78,86],[44,64,126,130],[44,50,86,126],[58,64,86,126]])
   floor(x0,x1,z0,z1,U+.006,white);
 const target=polish?new T.WebGLRenderTarget(768,432,{minFilter:T.LinearFilter,magFilter:T.LinearFilter}):null;
 const resolution=new T.Vector2(1,1),refCam=new T.PerspectiveCamera(),amount={value:0};
 stone.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{reflection:{value:target?.texture||textures.limestone},roughMap:{value:textures['stone-roughness']},pixels:{value:resolution},shine:amount});
  shader.vertexShader='varying vec3 galleryP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n galleryP=position;');
  shader.fragmentShader='varying vec3 galleryP;uniform sampler2D reflection,roughMap;uniform vec2 pixels;uniform float shine;\n'+shader.fragmentShader.replace('#include <tonemapping_fragment>',`
    vec2 p=galleryP.xz;
    float ed=min(abs(p.x-58.7),abs(p.x-63.1));
    float strip=1.-smoothstep(.115,.13,ed);
    float rule=1.-smoothstep(.014,.022,abs(ed-.201));
    vec3 col=gl_FragColor.rgb;
    col=mix(col,col*vec3(.17,.34,.36),strip);
    col=mix(col,vec3(.71,.48,.25),rule);
    float md=abs(p.x-60.9)+abs(mod(p.y-1.,4.)-2.);
    if(md<.32)col*=md>.23?vec3(.43,.55,.54):md>.16?vec3(1.,.86,.55):vec3(.34,.45,.46);
    float fall=1.-smoothstep(58.,63.9,p.x);
    float grid=1.-smoothstep(.025,.11,abs(mod(p.y+.46*p.x,4.)-2.));
    float ray=(1.-grid)*fall*smoothstep(85.,87.,p.y)*smoothstep(-127.,-124.,-p.y);
    col*=.97+.10*ray+.05*fall;
    float soil=texture2D(roughMap,vUv*1.73+.125).r;
    float paths=1.-smoothstep(.13,.95,min(abs(p.x-62.3),abs(p.x-60.3)));
    float threshold=(1.-smoothstep(.28,1.61,abs(p.x-63.95)))*(1.-smoothstep(.3,1.94,min(abs(p.y-83.5),min(abs(p.y-94.5),abs(p.y-104.)))));
    col*=1.-(.13*paths+.32*threshold)*smoothstep(.32,.54,soil);
    col*=.61+.39*smoothstep(.0,.7,abs(p.x-63.85));
    float rough=texture2D(roughMap,vUv).r;
    // Single-pass highlight rolloff in the host.
    float peak=max(col.r,max(col.g,col.b));
    float hot=max(0.,peak-.55);
    gl_FragColor.rgb=col*(min(peak,.55)+.38*hot/(.38+hot))/max(.0001,peak);
    #include <tonemapping_fragment>`);
 };
 stone.customProgramCacheKey=()=> 'meridian-r128-polish';
 function reflect(renderer,scene,camera){
   amount.value=0;if(!target||!group.visible||camera.position.y<=U+.05)return;
   renderer.getDrawingBufferSize(resolution);
   let scale=Math.min(.65,1024/Math.max(resolution.x,resolution.y));
   let w=Math.max(1,Math.round(resolution.x*scale)),h=Math.max(1,Math.round(resolution.y*scale));target.setSize(w,h);
   const dir=camera.getWorldDirection(new T.Vector3());dir.y*=-1;
   refCam.copy(camera);refCam.position.y=2*(U+.006)-camera.position.y;refCam.up.set(0,1,0);
   refCam.lookAt(dir.add(refCam.position));refCam.updateMatrixWorld();
   // Oblique near plane clips the original floor and everything beneath it.
   let pl=new T.Plane(new T.Vector3(0,1,0),-U-.025).applyMatrix4(refCam.matrixWorldInverse);
   let clip=new T.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);
   let m=refCam.projectionMatrix.elements;
   let far=new T.Vector4((Math.sign(clip.x)+m[8])/m[0],(Math.sign(clip.y)+m[9])/m[5],-1,(1+m[10])/m[14]);
   clip.multiplyScalar(2/clip.dot(far));m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w;
   const old=renderer.getRenderTarget(), flag=renderer.getScissorTest(),f=group.getObjectByName('polished');
   f.visible=false;
   try{renderer.setScissorTest(false);renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,refCam)}
   finally{renderer.setRenderTarget(old);renderer.setScissorTest(flag);f.visible=true}
   amount.value=1
 }

 // Canopies, dressed piers, sash reveals and original shop interiors.
 function storefront(b,i){
  const p=palettes[i],a=b.z0,e=b.z1,L=e-a-.6,z=(a+e)/2,door=b.doors[1],w=door.w;
  const ink=i===2?0x462238:0xf2c883;
  B(63.61,8.595,z,.22,.94,L,p.base); // keyed to the source head at U + 3.2
  B(63.49,8.595,z,.06,.825,L-.08,p.base);
  for(let y of [8.157,9.034]){
   B(63.54,y,z,.34,.052,L+.02,p.trim,'metal');
   B(63.36,y-.018,z,.03,.026,L,cream,'bulb')
  }
  const labelWidth=i===2?6.26:7.45;
  B(63.424,8.592,z,.079,.769,labelWidth+.13,ink,'metal');
  decal(p.id,63.38,8.592,z,labelWidth,.727);
  for(let s of [-1,1]){
   let left=(L-labelWidth-.2)/2;
   for(let k=0;k<Math.floor(left/.093);k++)
    B(63.435,8.59,z+s*(L/2-.06-.093*k),.077,.79,.032,p.trim,'metal');
   let j=z+s*(w/2+.099);
   B(63.688,6.50,j,.152,3.2,.196,p.base);
   B(63.60,6.50,j,.04,3.2,.04,p.trim,'metal');
   B(63.665,5.07,j,.22,.33,.196,shadow,'metal');
   // Entry-to-floor contact and side wall finishes
   let wall=s<0?a+.215:e-.215,ang=s<0?0:pi;
   W(70,6.65,wall,11.56,3.48,i===0?0xfff1db:i===1?0x57817a:0xf6e4d8,i===0?'tile':'plaster',ang,5.78,1.75);
   B(70,5.03,wall+s*(-.019),11.57,.255,.04,p.base);
   B(70,7.94,wall+s*(-.022),11.57,.092,.06,p.trim,'metal');
   for(let dx of [65.06,67.92,70.78,73.64,75.5])B(dx,6.54,wall-s*.034,.057,2.75,.07,i===1?0x75513b:p.trim,'metal');
  }
  for(let d of [b.doors[0],b.doors[2]]){
   const span=d.w;
   // Window surrounds stay outside the visible opening.
   for(let y of [5.285,8.064]){
     B(63.686,y,d.z,.225,.071,span+.15,p.base);
     B(63.566,y,d.z,.025,.037,span+.11,p.trim,'metal')
   }
   B(63.729,5.079,d.z,.14,.343,span+.15,p.base);
   B(63.64,4.983,d.z,.056,.143,span+.16,shadow,'metal');
   W(63.61,5.076,d.z,span+.124,.33,white,'wear');
   for(let s of [-1,1])B(63.703,6.68,d.z+s*(span/2+.034),.18,2.72,.066,p.trim,'metal');
   B(63.83,6.67,d.z,.042,2.50,.054,p.trim,'metal');
   // Decal placards backed by physical display rails behind a single pane.
   const cardW=span*.353,zc=d.z+(d.z<z?-1:1)*span*.244;
   if((i!==2&&d.z<z)||(i===1&&d.z>z)){
     const item=d.z>z?'notice':p.art,h=cardW*1.48;
     const base=6.62;
     for(let s of [-1,1])rod(64.31,(8.4+base+h*.5)/2,zc+s*cardW*.38,.009,8.4-base-h*.5,nickel);
     B(64.31,base,zc,.033,h+.04,cardW+.04,shadow);
     decal(item,64.29,base,zc,cardW,h);
     decal(item,64.33,base,zc,cardW,h,pi/2)
   }
   // Local display light, hood and illuminated lip
   B(64.76,8.33,d.z,.34,.14,span-.04,shadow);
   B(64.76,8.25,d.z,.21,.025,span-.2,warm,'bulb')
  }
  // Interior floors and a brass threshold finish, no raised trim.
  floor(64.21,75.78,a+.212,e-.212,U+.008,p.floor,i===0?'mosaic':i===1?'oak':'mosaic',i===1?2.15:3.6);
  floor(64,64.22,z-w/2,z+w/2,U+.009,p.floor,'mosaic',3.6);
  floor(64.24,65.46,z-w*.46,z+w*.46,U+.013,i===2?0x773d4f:p.base,'plaster',1.2);
  for(let dx of [64.29,65.39])floor(dx,dx+.034,z-w*.46,z+w*.46,U+.016,br,'metal',1);
  W(75.781,6.65,z,L,3.48,p.wall,'plaster',-pi/2,3,1.5);
  for(let y of [5.025,7.98])B(75.75,y,z,.048,.169,L,p.base);
  for(let s of [-1,1])for(let j=0;j<8;j++)B(75.727,6.53,z+s*(L/2-.18-j*.121),.1,2.86,.043,br,'metal');
  if(i===1){
    B(75.714,7.344,z,.13,.586,5.49,br,'metal');
    decal('ub',75.643,7.344,z,5.44,.53)
  }else{
    frame(p.art,75.749,6.59,z,1.76,2.64,p.trim);
    for(let s of [-1,1])for(let j=0;j<3;j++){
      const zz=z+s*(1.18+j*.265);
      B(75.712,6.5,zz,.14,2.86,.14,p.base)
    }
  }
  add(plane,'ceiling',white,70,8.39,z,11.53,L,1,0,pi/2,0,[0,0,4.8,L/2.4]);
  for(let dz of [-1,1]){
    const zz=z+dz*(L/2-1.12);
    B(70,8.328,zz,10.74,.124,.068,shadow);
    for(let xx of [65.48,67.64,69.80,71.96,74.12]){
      rod(xx,8.176,zz,.1,.18,shadow);rod(xx,8.078,zz,.087,.016,warm,'bulb')
    }
  }
  // The small source panels are stood off from their party walls. Add visible brackets.
  const sx=[71.4,70.5,69.7][i];
  for(let s of [-1,1])B(sx+s*1.78,7.25,a+.285,.044,.12,.146,nickel,'metal');
  // Store-specific pendant silhouettes.
  for(let j=-1;j<=1;j++){
    let xx=i===0?69.8+j*1.2:i===1?72.8:72.3+j*.82,zz=i===0?80.35:i===1?97.5+j*.57:103.7;
    let yy=[7.27,7.18,7.44][i]+(i===2?.16*j:0);
    rod(xx,(yy+8.4)/2,zz,.016,8.4-yy,shadow);
    rod(xx,8.37,zz,.113,.065,shadow);
    rod(xx,yy+.135,zz,.087,.16,br);
    let geo=new T.CylinderGeometry(i===0?.084:i===1?.217:.15,i===0?.304:i===1?.233:.15,.285,24);
    add(geo,i===0?'metal':'matte',i===0?0xd48047:i===1?0x224942:0xefb89d,xx,yy,zz,1,1,1);geo.dispose();
    rod(xx,yy-.145,zz,[.28,.21,.135][i],.024,warm,'bulb')
  }
  for(let side of [-1,1])shade(64.44,U+.018,z+side*(w/2+.48),1.51,1.84)
 }
 S.bays.forEach(storefront);
 for(let z of [78,89,100,108]){
   B(63.441,7.486,z,.104,5.17,.638,cream,'mosaic');
   for(let n=-3;n<=3;n++)B(63.379,7.357,z+n*.077,.042,4.21,.026,nickel,'metal');
   for(let y of [5.11,8.143,9.16]){
     B(63.39,y,z,.167,y<6?.406:.115,.674,y<6?shadow:br,'metal')
   }
   B(63.331,7.35,z,.127,.832,.215,shadow);
   B(63.256,7.35,z,.042,.69,.154,0xffdea5,'bulb');
   for(let y of [7,7.7])B(63.256,y,z,.055,.04,.181,br,'metal');
   W(63.219,7.35,z,.65,1.8,0xffeac4,'glow');
   W(63.301,5.118,z,.668,.425,white,'wear');
   shade(63.46,U+.014,z,1.83,1.7)
 }
 // Smaller details make the original furniture legible at eye level.
 for(let [x,z,w,d] of [[69.8,80.35,4.3,1.15],[73.4,80.35,1.8,1.05],[71.8,88.05,5.8,.75],
  [65.8,86.8,2.3,.7],[66.4,98.4,3,.75],[72.8,97.5,2,2.5],[71.7,106.8,2.2,.7],[74.1,101.2,1.9,.78],
  [67.8,106.7,1,1],[67.2,101.3,1,1],[70.5,101.3,1,1],[64.85,101.2,.45,.45],[64.85,106.7,.45,.45]])
   shade(x,U+.016,z,w*1.55+.3,d*1.9+.3);
 for(let [x,z] of [[68.6,80.35],[69.8,80.35],[71,80.35],[70,88.05],[71.3,88.05],[72.6,88.05],[73.9,88.05]]){
  rod(x,6.033,z,.195,.031,0xe9ac71);rod(x,5.925,z,.174,.028,shadow);
  B(x-.285,6.02,z,.14,.057,.064,0x56321e,'oak')
 }
 for(let side of [0,1])for(let dx of [69,72]){
   shade(dx,U+.018,92.32,2.94,1.81);
   for(let y of [5.12,5.5,5.88,6.26]){
    B(dx,y,side?92.746:91.894,1.65,.028,.025,br,'metal')
   }
 }
 for(let [x,z] of [[67.2,101.3],[70.5,101.3],[67.8,106.7]]){
   for(let j=0;j<5;j++){
    let X=x-.383+j*.173;
    B(X,6.279,z,.026,.185,.026,br,'metal');
    B(X,6.174,z,.085,.097,.483,cream,'oak');
    B(X,5.871,z,.087,.574,.414,[0x605864,0xca8b77,0xecc4a0,0x50685d,0xebdcc9][j],'plaster')
   }
 }

 

 // Counter joinery belongs to the existing counters. Use their original footprints.
 function counter(x,z,w,d,tint){
   for(let s of [-1,1]){
    let face=z+s*(d/2+.009);
    B(x,5.406,face,w-.04,.792,.014,tint,'oak');
    for(let y of [5.02,5.793])B(x,y,face+s*.008,w,.043,.022,br,'metal');
    let n=Math.floor(w/.65);
    for(let j=0;j<n;j++){
     let xx=x-w/2+(j+.5)*w/n;
     B(xx,5.422,face+s*.012,w/n-.048,.658,.022,tint,'oak');
     B(xx,5.612,face+s*.028,.201,.025,.027,br,'metal')
    }
    B(x+s*(w/2+.008),5.41,z,.014,.79,d,tint,'oak');
   }
   B(x,5.878,z,w,.049,d,shadow);
   B(x,5.987,z,w+.054,.014,d+.05,0xffe4c5,'mosaic');
   shade(x,5.995,z,w*.84,d*.7)
 }
 counter(69.8,80.35,4.3,1.15,0xe6bd98);counter(71.8,88.05,5.8,.75,cream);
 counter(65.8,86.8,2.3,.7,cream);counter(66.4,98.4,3,.75,0xc4996a);counter(71.7,106.8,2.2,.7,cream);
 // Lids, label holders and an enamel crock of utensils.
 for(let [x,z] of [[68.6,80.35],[69.8,80.35],[71,80.35],[70,88.05],[71.3,88.05],[72.6,88.05],[73.9,88.05]]){
   rod(x,6.125,z,.207,.025,nickel);
   rod(x,6.168,z,.048,.066,shadow);
   B(x,6.064,z+.299,.186,.14,.018,cream);B(x,6.015,z+.299,.21,.036,.087,br,'metal');
   B(x,6.091,z+.31,.14,.023,.005,shadow);B(x,6.048,z+.31,.081,.018,.005,0x8e3d2b)
 }
 for(let x of [68.04,71.55]){
   rod(x,6.128,80.1,.107,.268,0xd8d8c9,'matte');rod(x,6.251,80.1,.109,.034,0x71503a);
   for(let j=-1;j<=1;j++){
     rod(x+j*.041,6.384,80.1+.021*j,.013,.247,0xcf9957,'oak');
     rod(x+j*.041,6.49+.033*j,80.1+.021*j,.039,.026,0xc0804c,'oak',pi/2)
   }
 }
 // Copper samples mounted to a long wall rail.
 B(67.77,7.41,78.318,1.554,.054,.046,br,'metal');
 for(let i=0;i<3;i++){
  let x=67.271+i*.50,y=6.819+(i%2)*.087;
  B(x,7.42,78.267,.064,.082,.107,shadow);
  B(x,(7.4+y)/2,78.337,.062,7.4-y,.041,br,'metal');
  rod(x,y,78.35,.229,.089,0xbb643b,'matte',pi/2);
  rod(x,y,78.4,.197,.023,0x723327,'matte',pi/2)
 }
 // Recessed visual end panels on the aisle-facing sides of Tidewell islands.
 const spines=[0xb85a36,0x2e5756,0xdda553,0x8e4e44,0xeed3a4,0x526976,0x593d4c,0xe4bb80];
 for(let x of [69,72]){
   B(x,5.796,92.757,1.659,1.618,.022,0x321c12);
   for(let y of [5.12,5.50,5.88,6.26]){
    B(x,y,92.784,1.66,.049,.051,0x976443,'oak');
    B(x,y+.018,92.814,1.622,.009,.01,br,'metal');
    for(let k=0;k<18;k++){
      let j=k+Math.round(10*y)+x*13;
      if(j%17===0)continue;
      let h=.22+.019*(j*7%6),xx=x+(k-8.5)*.084;
      B(xx,y+.0245+h*.5,92.78,.076,h,.022,spines[(j*5)%8]);
      B(xx,y+h-.018,92.793,.06,.014,.005,j%2?br:cream);
      if(k%3===1)B(xx,y+.091,92.793,.039,.068,.005,cream)
    }
   }
   B(x,6.624,92.325,1.706,.044,.884,0xc49870,'oak');
   for(let d of [-1,1]){
     let X=x+.854*d;
     B(X,5.763,92.326,.014,1.676,.817,0xad865d,'oak');
     B(X+d*.009,5.76,92.325,.008,1.424,.654,0x2d564e);
     decal('books',X+d*.018,5.902,92.325,.548,.821,pi*d/2)
   }
 }
 // Bindery ornaments and display labels at the top of the source perimeter stacks.
 for(let [x,z,ry] of [[75.3,91.8,-pi/2],[75.3,94.5,-pi/2],[75.3,97.1,-pi/2],
    [67.2,89.65,0],[69.4,89.65,0],[71.6,89.65,0],[73.8,89.65,0]]){
   B(x,6.643,z,1.74,.046,.459,0xdeba8a,'oak',ry);
   shade(x,U+.015,z,ry?1:2.48,ry?2.48:1);
   for(let j=0;j<4;j++){
    let y=5.12+j*.38;
    B(x+Math.sin(ry)*.193,y,z+Math.cos(ry)*.193,1.64,.035,.014,br,'metal',ry);
    B(x+Math.sin(ry)*.207,y,z+Math.cos(ry)*.207,.184,.056,.02,cream,'matte',ry)
   }
 }
 for(let j=-1;j<=1;j++){
   let x=72.8+j*.5;
   B(x,5.742,97.5,.354,.027,.5,spines[j+2]);B(x,5.766,97.5,.328,.024,.487,cream);
   B(x,5.785,97.5,.354,.016,.5,spines[j+3]);
   B(x,5.795,97.485,.137,.006,.205,cream)
 }
 // A framed travel print on the reading nook wall.
 {
   let x=70.55;
   B(x,6.611,99.735,1.13,1.60,.094,br,'metal');
   decal('books',x,6.611,99.684,1.063,1.536,pi)
 }
 // Dress the two source mannequins. Flared silhouettes follow the window poses.
 for(let [j,z] of [101.2,106.7].entries()){
   const coat=j?0x275455:0xce704c;
   let dress=new T.CylinderGeometry(.149,j?.21:.246,.716,12);
   add(dress,'plaster',coat,64.85,5.873,z,.77,1,1);dress.dispose();
   rod(64.85,6.269,z,.059,.142,cream,'matte');
   B(64.705,5.951,z,.028,.054,.342,0x40293a);
   B(64.686,5.952,z,.019,.046,.072,br,'metal');
   for(let s of [-1,1]){
     B(64.85,6.013,z+s*.208,.128,.423,.105,coat,'plaster');
     add(cube,'plaster',cream,64.737,6.121,z+s*.072,.034,.212,.066,0,-s*.565);
   }
   rod(64.85,4.966,z,.211,.072,shadow)
 }
 // The existing changing cubicle gets a ribbed rosewood screen on its outer panel.
 B(73.448,6.08,106.468,.023,2.324,2.513,0x764141,'plaster');
 for(let j=0;j<17;j++)B(73.417,6.08,105.282+j*.15,.052,2.303,.046,0xd7b897,'oak');
 B(73.404,7.241,106.479,.122,.052,2.51,br,'metal');
 B(73.404,5.016,106.479,.122,.196,2.51,shadow,'metal');
 frame('cloth',73.36,6.33,106.44,.76,1.135,br);
 // A few remnants over the entrance mat. Paper and tape sit on the substrate.
 for(let [x,z,t] of [[63.086,95.21,.39],[62.674,95.35,-.42],[62.572,95.44,.35],[59.201,90.81,-.14],[62.13,104.293,.2]]){
   add(plane,'matte',0xe8dbb9,x,U+.015,z,.092,.221,1,t,-pi/2);
   for(let n=0;n<4;n++)add(plane,'matte',0x797163,x+Math.sin(t)*(.025*n-.047),U+.017,z+Math.cos(t)*(.025*n-.047),.062,.007,1,t,-pi/2)
 }
 // Grid frames and slats across the original luminous ceiling panels.
 for(let b of S.bays){
  const z=(b.z0+b.z1)/2,d=(b.z1-b.z0-.6)*.55;
  for(let dx of [-2.5,-1.25,0,1.25,2.5])B(70+dx,8.347,z,.056,.037,d+.04,0x857968,'metal');
  for(let j=0;j<=5;j++)B(70,8.345,z+d*(j/5-.5),5.03,.038,.046,0x857968,'metal')
 }
 // Soffit returns and service strips, supported brackets, ribbed brass caps.
 add(plane,'ceiling',0xf9f0dc,60.5,8.971,93,5,30,1,0,pi/2,0,[0,0,2,12]);
 for(let x of [58.15,62.81]){
  B(x,8.91,93,.22,.133,30,0x473b31,'metal');
  B(x,8.832,93,.061,.025,29.93,warm,'bulb')
 }
 for(let j=0;j<12;j++){
  let z=79.25+2.5*j;
  for(let x of [59.68,61.56]){
   rod(x,8.936,z,.175,.072,shadow);
   rod(x,8.893,z,.134,.025,j===8&&x<60?0x827e69:warm,'bulb')
  }
  if(j%3===2)for(let t=-4;t<5;t++)B(60.5+t*.054,8.949,z,.035,.045,.85,0x50483e,'metal')
 }
 for(let x of [50,58]){
  let dir=x===50?1:-1;
  B(x,4.952,106,.158,.102,40,0x424a45,'metal');
  B(x,5.01,106,.119,.024,40,br,'metal');
  rod(x,6.093,106,.054,40,nickel,'metal',pi/2);
  B(x+dir*.116,4.344,106,.03,.521,40,0x256162,'plaster');
  for(let y of [4.03,4.67])B(x+dir*.14,y,106,.065,.063,40,br,'metal');
  for(let z=86;z<126;z+=2.4){
   B(x,5.435,z,.131,.851,.074,nickel,'metal');
   for(let y of [5.17,5.76]){
     rod(x,y,z,.071,.16,br,'metal',0,pi/2);
     rod(x,y,z,.033,.165,shadow,'metal',0,pi/2)
   }
  }
  B(x,9.946,106,.26,.486,40,0x65665a,'metal');
  B(x,9.698,106,.163,.05,40,warm,'bulb');
  for(let z=86;z<=126;z+=4){
   B(x,9.812,z,.42,.49,.33,0x524b40,'metal');
   for(let y of [9.592,10.04])B(x,y,z,.458,.05,.37,br,'metal')
  }
 }
 // Both printed faces share the hanging rail. Its downrods land on S46 frame feet.
 for(let [x,z,id] of [[58,86,'floor'],[50,98,'pennant'],[58,114,'pennant'],[50,122,'floor']]){
   const s=x===58?-1:1,xc=x+s*1.33;
   B(x+s*1.125,9.733,z,2.37,.07,.07,br,'metal');
   for(let d of [-.612,.612])rod(xc+d,9.38,z,.016,.689,nickel);
   for(let y of [6.77,9.038])B(xc,y,z,1.73,.044,.061,br,'metal');
   B(xc,7.904,z,1.61,2.244,.023,shadow);
   for(let d of [1,-1])decal(id,xc,7.904,z+d*.014,1.61,2.239,d===1?0:pi)
 }
 // Re-use the display cases north of Lark. The wall-mounted guide sits between them.
 W(63.777,7.6,119,21.96,5.37,0xc8b496,'plaster',-pi/2,8,2);
 B(63.731,5.04,119,.12,.259,21.96,shadow,'metal');
 B(63.72,8.88,119,.163,.11,21.96,br,'metal');
 for(let [i,z,id] of [[0,110.9,'cloth'],[1,122,'wick']]){
  let col=i?0x412d34:0xecc1af;
  B(63.232,6.68,z,.067,2.25,4.34,col);
  for(let j of [-1,1]){
   B(63.181,6.68,z+j*2.171,.073,2.34,.05,br,'metal');
   B(63.181,6.68+j*1.144,z,.073,.051,4.372,br,'metal');
   for(let m=0;m<6;m++)B(63.167,6.68,z+j*(.996+m*.178),.053,2.22,.064,br,'metal')
  }
  decal(id,63.192,6.68,z,1.56,2.19);
  B(63.64,8.42,z,.31,.5,3.53,shadow);
 }
 for(let s of [-1,1])for(let y of [5.62,7.65])B(63.717,y,116.3+s*.64,.122,.115,.11,shadow);
 B(63.62,6.64,116.3,.11,2.69,1.872,0x243532,'metal');
 frame('directory',63.536,6.64,116.3,1.674,2.511,br);
 B(63.468,7.982,116.3,.29,.065,1.93,br,'metal');
 B(63.406,7.941,116.3,.129,.026,1.707,warm,'bulb');
 W(63.504,5.384,116.3,1.85,.115,white,'wear');
 for(let z of [114.58,118.04]){
  B(63.721,6.74,z,.116,3.38,.233,0x6e503d,'oak');
  B(63.629,7.02,z,.08,1.32,.126,0xffd597,'bulb')
 }
 // Compile once. The layer has no animation tick or registration side effects.
 cube.dispose();plane.dispose();tube.dispose();
 for(let [k,b] of Object.entries(batches)){
   const g=new T.BufferGeometry();
   for(let [n,a,size] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]])g.setAttribute(n,new T.Float32BufferAttribute(a,size));
   g.setIndex(b.i);g.computeBoundingBox();g.computeBoundingSphere();
   let m=new T.Mesh(g,materials[k]);m.name=k;m.raycast=()=>{};m.matrixAutoUpdate=false;
   if(k==='shade'||k==='wear')m.renderOrder=1;
   group.add(m)
 }
 function dispose(){
   if(group.parent)group.parent.remove(group);
   group.children.forEach(m=>m.geometry.dispose());Object.values(materials).forEach(m=>m.dispose());
   Object.values(textures).forEach(t=>t.dispose());target?.dispose()
 }
 return {group,materials,reflect,dispose,maps:print.maps,stats:{pieces,batches:group.children.length,materials:Object.keys(materials).length}}
}

