/* Lab 03 • Three r128 • Y up, metres, fronts face +Z.
   Recipes stamp primitives into indexed, vertex-tinted static batches. */
const Lab03 = (() => {
  const T=THREE, pi=Math.PI, tau=pi*2, V=T.Vector3;
  const catalog=new Map(), rooms=[], shapes=new Map();
  const add=(group,key,name,build)=>catalog.set(key,{group,key,name,build});
  function random(seed) {
    let n=1779033703;
    for(const c of String(seed)) n=Math.imul(n^c.charCodeAt(0),3432918353);
    return ()=>((n=Math.imul(1664525,n)+1013904223|0)>>>0)/4294967296;
  }
  // Local tile atlas. Gutters protect the borders during minification.
  function atlas(){
    const canvas=document.createElement('canvas'), tiles=new Map(), size=2048, pitch=256;
    canvas.width=canvas.height=size;
    const g=canvas.getContext('2d');
    function tile(key,draw){
      if(tiles.has(key))return tiles.get(key);
      let i=tiles.size;
      if(i>=64)throw Error('Atlas full: '+key);
      const x=i%8*pitch,y=(i>>3)*pitch;
      g.save();g.translate(x,y);g.beginPath();g.rect(0,0,256,256);g.clip();
      g.fillStyle='#fff';g.fillRect(0,0,256,256);draw(g,random(key));g.restore();
      const uv=[(x+3)/size,1-(y+253)/size,250/size];
      tiles.set(key,uv);return uv;
    }
    function surface(key){
      return tile(key,(g,r)=>{
        if(key==='plain')return;
        const a=g.createImageData(256,256);
        const wood=key==='wood'||key==='oak',cloth=key==='cloth'||key==='check',stone=key==='stone';
        for(let y=0;y<256;y++)for(let x=0;x<256;x++){
          const i=(x+y*256)*4;
          let k=253-r()*(stone?48:cloth?37:19);
          if(wood){
            const u=key==='wood'?x:y,v=key==='wood'?y:x;
            const s=v+.32*Math.sin(u*.043+v*.04)+3*Math.sin(u*.013+v*.09);
            k-=9+9*Math.cos(s*2)+26*Math.pow((1+Math.cos(s*.33))/2,10);
          }
          if(cloth)k-=(x%4===0?20:0)+(y%4===0?23:0);
          if(key==='check')k-=((x%64<21?48:0)+(y%64<21?48:0));
          if(stone)k-=9*(1+Math.sin(x*.1+Math.sin(y*.05))*Math.cos(y*.085));
          a.data[i]=a.data[i+1]=a.data[i+2]=k;a.data[i+3]=255;
        }
        const origin=g.getTransform();g.putImageData(a,origin.e,origin.f);
        if(key==='check'){
          g.fillStyle='#e5bd7b';for(let i=18;i<256;i+=64){g.fillRect(i,0,2,256);g.fillRect(0,i,256,2)}
        }
        if(!cloth)for(let i=0;i<(stone?780:95);i++){
          g.fillStyle=r()<.4?'#fff6':'#47281430';let x=r()*256,y=r()*256;
          g.fillRect(x,y,wood?40*r():stone?r()*4:r()*11,r()*(stone?3:1.4));
        }
        if(key==='wear'){
          for(let i=0;i<190;i++){
            g.fillStyle=r()<.6?'#64392155':'#462e2c40';
            let x=r()*256,y=r()*256;
            if(i%2)x=r()>.5?r()*10:256-r()*10;else y=r()>.5?r()*10:256-r()*10;
            g.fillRect(x,y,r()*10,r()*4);
          }
        }
      })
    }
    function finish(sets){
      // Repack sparse atlases for standalone assets. Remap each tile in place.
      let image=canvas;
      if(tiles.size<=32){
        const cols=tiles.size<=1?1:tiles.size<=4?2:tiles.size<=16?4:8;
        const rows=2**Math.ceil(Math.log2(Math.ceil(tiles.size/cols)));
        image=document.createElement('canvas');image.width=cols*pitch;image.height=rows*pitch;
        const dst=image.getContext('2d');
        for(let i=0;i<tiles.size;i++)
          dst.drawImage(canvas,i%8*pitch,(i>>3)*pitch,pitch,pitch,i%cols*pitch,Math.floor(i/cols)*pitch,pitch,pitch);
        for(const {uv} of sets)for(let j=0;j<uv.length;j+=2){
          let x=uv[j]*8,y=(1-uv[j+1])*8,i=Math.floor(x)+Math.floor(y)*8;
          uv[j]=(i%cols+x%1)/cols;uv[j+1]=1-(Math.floor(i/cols)+y%1)/rows
        }
      }
      let t=new T.CanvasTexture(image);t.encoding=T.sRGBEncoding;t.anisotropy=4;
      return t;
    }
    return {tile,surface,finish};
  }
  // Bevel a subdivided cube by projecting edge vertices onto a rounded inner hull.
  function bevel(w,h,d,b){
    b=Math.min(b,w*.49,h*.49,d*.49);
    const t=new T.BoxGeometry(w,h,d,3,3,3),a=t.attributes,p=new V(),q=new V();
    for(let i=0;i<a.position.count;i++){
      p.fromBufferAttribute(a.position,i);
      ['x','y','z'].forEach((k,j)=>{
        const half=[w,h,d][j]/2;
        if(Math.abs(p[k])<half*.75)p[k]=Math.sign(p[k])*(half-b);
        q[k]=Math.max(b-half,Math.min(half-b,p[k]));
      });
      p.sub(q).normalize();a.normal.setXYZ(i,p.x,p.y,p.z);p.multiplyScalar(b).add(q);
      a.position.setXYZ(i,p.x,p.y,p.z);
    }
    return t;
  }
  function memo(key,make){if(!shapes.has(key))shapes.set(key,make());return shapes.get(key)}
  function create(id,variant=0,scene=false,build=null){
    const sheet=atlas(),rnd=random(id+':'+variant),pick=list=>list[Math.floor(rnd()*list.length)];
    let basis=new T.Matrix4(),parts=0,instances=0,depth=0;
    const ranges=[];
    const sets=[0,1].map(()=>({p:[],n:[],c:[],uv:[],idx:[]}));
    const compose=(x,y,z,rx,ry,rz,w=1,h=1,d=1)=>new T.Matrix4().compose(new V(x,y,z),
      new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new V(w,h,d));
    function group(x,y,z,ry,fn,rx=0,rz=0,s=1){
      const old=basis;basis=old.clone().multiply(compose(x,y,z,rx,ry,rz,s,s,s));fn();basis=old;
    }
    function stamp(geo,mat,col,tex='plain',lit=false){
      const buf=sets[lit?1:0],m=basis.clone().multiply(mat),normal=new T.Matrix3().getNormalMatrix(m);
      const {position,normal:n,uv}=geo.attributes,base=buf.p.length/3,v=new V(),color=new T.Color(col).convertSRGBToLinear();
      const [u0,v0,du]=Array.isArray(tex)?tex:sheet.surface(tex);
      for(let i=0;i<position.count;i++){
        v.fromBufferAttribute(position,i).applyMatrix4(m);buf.p.push(v.x,v.y,v.z);
        v.fromBufferAttribute(n,i).applyMatrix3(normal).normalize();buf.n.push(v.x,v.y,v.z);
        let shade=lit?1:.92+.08*v.y;
        buf.c.push(color.r*shade,color.g*shade,color.b*shade);
        buf.uv.push(u0+du*Math.max(0,Math.min(1,uv.getX(i))),v0+du*Math.max(0,Math.min(1,uv.getY(i))));
      }
      const ix=geo.index;
      for(let i=0;i<(ix?ix.count:position.count);i++)buf.idx.push(base+(ix?ix.getX(i):i));
      parts++;
    }
    function box(x,y,z,w,h,d,c,t='plain',b=0,ry=0,rx=0,rz=0,lit=false){
      let geo=b?memo([w,h,d,b].join(),()=>bevel(w,h,d,b)):memo('box',()=>new T.BoxGeometry());
      stamp(geo,compose(x,y,z,rx,ry,rz,b?1:w,b?1:h,b?1:d),c,t,lit);
    }
    function cyl(x,y,z,r,h,c,top=r,rx=0,rz=0,t='plain',sides=16,lit=false){
      const geo=memo('c'+[top/r,sides],()=>new T.CylinderGeometry(top/r,1,1,sides));
      stamp(geo,compose(x,y,z,rx,0,rz,r,h,r),c,t,lit)
    }
    function ball(x,y,z,w,h,d,c,t='plain',rz=0,ry=0,rx=0){
      stamp(memo('sphere',()=>new T.SphereGeometry(1,12,8)),compose(x,y,z,rx,ry,rz,w,h,d),c,t);
    }
    function pipe(points,r,c,curve=false){
      let path=points.map(p=>new V(...p));
      if(curve){
        const geo=new T.TubeGeometry(new T.CatmullRomCurve3(path),path.length*4,r,8,false);
        stamp(geo,new T.Matrix4(),c);geo.dispose();return;
      }
      for(let i=1;i<path.length;i++){
        let a=path[i-1],b=path[i],v=b.clone().sub(a),m=new T.Matrix4().compose(a.clone().lerp(b,.5),
          new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.clone().normalize()),new V(r,v.length()+.0005,r));
        stamp(memo('rod',()=>new T.CylinderGeometry(1,1,1,10)),m,c);
      }
    }
    function ring(x,y,z,r,t,c,rx=0,ry=0){
      stamp(memo('tor'+t/r,()=>new T.TorusGeometry(1,t/r,7,24)),compose(x,y,z,rx,ry,0,r,r,r),c);
    }
    function art(x,y,z,w,h,key,paint,rx=0,ry=0,lit=false){
      stamp(memo('plane',()=>new T.PlaneGeometry()),compose(x,y,z,rx,ry,0,w,h,1),0xffffff,sheet.tile('@'+key,paint),lit);
    }
    function sign(x,y,z,w,h,text,bg='#263534',fg='#f8e9c8',rx=0,ry=0,lit=false){
      art(x,y,z,w,h,[text,bg,fg,w/h].join(),g=>{
        g.fillStyle=bg;g.fillRect(0,0,256,256);g.fillStyle=g.strokeStyle=fg;
        g.lineWidth=3;g.strokeRect(9,9,238,238);
        const lines=text.split('|'),ratio=w/h;
        g.scale(1,ratio);g.textAlign='center';g.textBaseline='middle';
        lines.forEach((s,i)=>{
          g.font='900 '+Math.min(184/(ratio*lines.length),390/s.length)+'px Arial';
          g.fillText(s,128,(128+(i-(lines.length-1)/2)*194/lines.length)/ratio+1,224);
        })
      },rx,ry,lit)
    }
    function use(key,x=0,y=0,z=0,ry=0,s=1,style=variant,rx=0,rz=0){
      const recipe=catalog.get(key);if(!recipe)throw Error('Unknown '+key);
      const from=sets.map(buf=>buf.idx.length/3);depth++;
      group(x,y,z,ry,()=>recipe.build(api,style),rx,rz,s);instances++;depth--;
      if(!depth)ranges.push({key,style:Math.max(0,style)%3,from,to:sets.map(buf=>buf.idx.length/3)})
    }
    const api={box,cyl,pipe,ring,ball,group,sign,art,use,pick,rnd,pi,tau,variant};
    if(build)build(api);else if(scene)rooms.find(r=>r.key===id).build(api);else use(id);
    const root=new T.Group(),map=sheet.finish(sets);root.name=id;root.ranges=ranges;
    sets.forEach(({p,n,c,uv,idx},i)=>{
      if(!idx.length)return;
      if(!p.every(Number.isFinite)||!n.every(Number.isFinite))throw Error('Invalid geometry in '+id);
      const g=new T.BufferGeometry();
      for(const [name,array,num] of [['position',p,3],['normal',n,3],['color',c,3],['uv',uv,2]])
        g.setAttribute(name,new T.Float32BufferAttribute(array,num));
      g.setIndex(idx);g.computeBoundingBox();
      let m=i?new T.MeshBasicMaterial({map,vertexColors:true}):new T.MeshStandardMaterial({map,vertexColors:true,roughness:.81});
      const mesh=new T.Mesh(g,m);mesh.castShadow=mesh.receiveShadow=!i;root.add(mesh);
    });
    root.userData={parts,instances,placements:ranges.length,variant,triangles:root.children.reduce((n,m)=>n+m.geometry.index.count/3,0)};
    root.dispose=()=>{map.dispose();root.children.forEach(m=>{m.geometry.dispose();m.material.dispose()})};
    return root;
  }
  // Compose a small static cluster with one texture and at most two draw batches.
  // Call once per spatial group to retain useful frustum culling granularity.
  function compose(id,placements,seed=0){
    return create(id,seed,false,({use})=>{
      for(const {key,x=0,y=0,z=0,yaw=0,scale=1,finish=0,pitch=0,roll=0} of placements){
        if(!catalog.has(key)||![x,y,z,yaw,scale,pitch,roll].every(Number.isFinite)||scale<=0||
           !Number.isInteger(finish)||finish<0||finish>2)throw Error('Invalid placement for '+key);
        use(key,x,y,z,yaw,scale,finish,pitch,roll)
      }
    })
  }
  return {catalog,rooms,add,create,compose};
})();

(()=>{
const {add}=Lab03,home='Furniture',daily='Belongings',oak=0x935532,dark=0x352930,brass=0xd6984e,cream=0xeedabd;
add(home,'sette','Channel-back sofa',({box,group,cyl,pipe},v)=>{
 const c=[0x39716d,0x954039,0x40567c][v%3],trim=[0x679087,0xb26150,0x596e90][v%3];
 for(const x of [-.91,.91])for(const z of [-.34,.34])cyl(x,.08,z,.04,.16,oak,.065);
 box(0,.25,0,2.14,.26,.87,c,'cloth',.065);
 box(0,.16,.435,2.04,.025,.02,trim);
 for(let i=-1;i<2;i++){
   const x=i*.589;
   box(x,.434,.10,.586,.186,.674,c,'cloth',.061);
   box(x,.431,.44,.52,.009,.009,trim);
   group(x,.696,-.302,0,()=>{
     box(0,0,0,.59,.66,.244,c,'cloth',.074);
     for(let j=-1;j<2;j++){
       box(j*.172,.035,.083,.176,.505,.103,c,'cloth',.05);
       cyl(j*.172,0,.136,.014,.012,trim,.014,Math.PI/2);
     }
   },-.145)
 }
 for(let k of [-1,1]){
   box(.99*k,.489,0,.215,.45,.92,c,'cloth',.08);
   box(.99*k,.69,0,.23,.10,.91,c,'cloth',.047);
   pipe([[k*.918,.345,.46],[k*.918,.65,.46],[k*1.06,.65,.46],[k*1.06,.345,.46]],.006,trim);
 }
});
add(home,'pillow','Tartan cushions',({box,pipe,group},v)=>{
 for(let i=0;i<2;i++)group((i-.5)*.306,.24,i*.12,i*.27-.12,()=>{
   box(0,0,0,.433,.425,.182,[0xd7a143,0xc95b3c,0x7e9ca0][(v+i)%3],i?'check':'cloth',.09);
   pipe([[-.15,-.21,0],[-.204,-.172,0],[-.216,.118,0],[-.186,.192,0],[-.118,.212,0],[.126,.212,0],[.196,.179,0],[.216,.123,0],[.216,-.119,0],[.191,-.181,0],[.122,-.212,0],[-.15,-.21,0]],.006,cream);
 },-.15,.16-i*.38)
});
add(home,'table','Slatted coffee table',({box,pipe})=>{
 box(0,.441,0,1.32,.062,.673,oak,'wood',.025);
 box(0,.393,0,1.23,.037,.585,0x603923);
 for(let j=-5;j<=5;j++)box(j*.105,.148,0,.087,.034,.51,oak,'oak');
 for(const k of [-1,1]){
   box(0,.125,k*.222,1.16,.06,.035,oak,'wood');
   for(const j of [-1,1])pipe([[k*.602,0,j*.273],[k*.54,.42,j*.216]],.032,0x633523)
 }
});
add(home,'shelf','Record cabinet',({box,cyl,pick,rnd,group})=>{
 for(let x of [-.65,.65])for(let z of [-.155,.155])cyl(x,.08,z,.034,.16,0x533124,.05);
 box(0,.462,0,1.55,.63,.433,oak,'wood',.018);
 box(0,.465,.22,1.46,.539,.018,0x331f1a);
 for(let x of [-.496,.496]){
   box(x,.465,.244,.454,.527,.055,0x70391f,'oak',.009);
   for(let i=-7;i<8;i++)box(x+i*.029,.465,.277,.015,.49,.016,0xad6e42,'oak');
   cyl(x-Math.sign(x)*.144,.601,.305,.024,.062,brass,.019,Math.PI/2)
 }
 box(0,.586,.24,.502,.03,.058,oak);
 for(let i=0;i<17;i++)box(-.225+i*.021,.373,.254,.018,.31+rnd()*.027,.045,pick([0x556369,0xdebd79,0x953121,cream,dark]),'wear',0,0,0,i>13?-.10:0);
 box(0,.676,.239,.432,.097,.039,0xb8afa1);
 box(-.04,.685,.261,.24,.012,.012,dark);
 for(let x of [.15,.18])cyl(x,.67,.267,.013,.02,dark,.013,Math.PI/2);
});
add(home,'lamp','Pleated standard lamp',({cyl,ring,pipe,ball,tau},v)=>{
 cyl(0,.031,0,.238,.062,dark,.195);cyl(0,.071,0,.13,.035,brass,.063);
 cyl(0,.759,0,.017,1.4,brass);ball(0,1.309,0,.07,.14,.07,dark);
 cyl(0,1.575,0,.302,.398,v===1?0xffc988:0xffdea0,.177,0,0,'cloth',32,true);
 for(let j=0;j<32;j++){let x=Math.cos(j*tau/32),z=Math.sin(j*tau/32);pipe([[x*.302,1.377,z*.302],[x*.177,1.77,z*.177]],.004,0xc88e53)}
 for(let [y,r] of [[1.38,.302],[1.77,.178]])ring(0,y,0,r,.009,brass,Math.PI/2);
 pipe([[.098,1.5,0],[.098,1.235,0]],.004,brass);ball(.098,1.225,0,.014,.025,.014,brass)
});
add(home,'fern','Rubber tree',({cyl,pipe,ball,rnd,tau,ring},v)=>{
 let c=[0xb95636,0x588b84,cream][v%3];
 cyl(0,.162,0,.157,.319,c,.215,0,0,'stone');ring(0,.313,0,.21,.021,c,Math.PI/2);cyl(0,.316,0,.198,.018,0x433125);
 for(let i=0;i<22;i++){
   let a=i*2.399,x=Math.cos(a),z=Math.sin(a),h=.52+i*.041,r=.105+rnd()*.17;
   pipe([[0,.31,0],[x*.036,h-.128,z*.036],[x*r,h,z*r]],.009,0x667037);
   ball(x*(r+.084),h+.022,z*(r+.084),.176,.029,.078,[0x416643,0x759345,0x345b42,0x56855b][i%4],'cloth',rnd()*.77-.25,-a);
 }
});
add(daily,'books','Worn paperbacks',({box,group,pick,rnd,art},v)=>{
 for(let i=0;i<4;i++)group(0,.023+.046*i,0,rnd()*.35-.16,()=>{
 const c=pick([0x263e4a,0x9d493a,0xd6933e,0x485441]);
 box(0,0,0,.239,.038,.158,cream,'wood');
 for(let s of [-1,1])box(0,s*.021,0,.25,.004,.169,c);
 box(0,0,.083,.25,.046,.01,c,'wear',.004);
 for(let j of [-1,1])box(j*.096,0,.089,.006,.038,.002,brass);
 box(0,0,.089,.098,.009,.002,cream);
 if(i===3)art(0,.0234,0,.16,.12,'paperback',g=>{
   g.fillStyle='#bd6636';g.fillRect(0,0,256,256);g.fillStyle='#ffde9b';g.beginPath();g.arc(128,99,60,0,7);g.fill();
   g.fillStyle='#2d3739';g.beginPath();g.moveTo(0,195);g.lineTo(98,94);g.lineTo(160,149);g.lineTo(196,110);g.lineTo(256,160);g.lineTo(256,256);g.lineTo(0,256);g.fill();
   g.fillStyle='#fff1c4';g.font='bold 32px Georgia';g.fillText('A LONG WAY',15,227,226)
 },-Math.PI/2);
 })
});
add(daily,'mug','Cold coffee',({cyl,ring},v)=>{
 let c=[cream,0xbd4b2e,0x477d8e][v%3];cyl(0,.059,0,.048,.118,c,.055);cyl(0,.119,0,.051,.002,0x38221b);
 ring(0,.119,0,.054,.004,c,Math.PI/2);ring(.058,.063,0,.033,.009,c);
 cyl(0,.026,0,.051,.009,brass,.052)
});
add(daily,'pack','Canvas rucksack',({box,pipe,group},v)=>{
 let c=[0xbe6332,0x637145,0x386075][v%3];
 box(0,.253,0,.375,.506,.22,c,'cloth',.103);
 box(0,.18,.116,.329,.239,.133,c,'cloth',.049);
 box(0,.371,.11,.368,.144,.066,c,'cloth',.031);
 for(let s of [-1,1]){
   pipe([[s*.079,.446,-.07],[s*.106,.375,-.173],[s*.14,.142,-.19],[s*.131,.072,-.052]],.026,dark,true);
   box(s*.105,.344,.153,.044,.17,.018,dark);
   box(s*.105,.308,.167,.05,.046,.017,brass,'plain',.005);
   box(s*.105,.308,.177,.029,.022,.005,dark);
   box(s*.18,.168,0,.085,.199,.169,c,'cloth',.03);
 }
 pipe([[-.056,.47,0],[-.047,.536,0],[.047,.536,0],[.056,.47,0]],.014,dark,true);
 box(0,.218,.184,.31,.009,.006,dark);
 box(.086,.195,.188,.012,.044,.006,brass);box(0,.132,.184,.087,.048,.012,0xdeaa5a,'wear',.006)
});
add(daily,'radio','Shortwave receiver',({box,ring,cyl,pipe})=>{
 box(0,.129,0,.399,.25,.122,0x4c625a,'wear',.022);
 box(0,.13,.063,.372,.213,.01,0x22292a,'plain',.004);
 ring(-.077,.124,.071,.088,.006,0xb8b29b);
 for(let j=-6;j<=6;j++)box(-.077,.124+.012*j,.077,Math.sqrt(.0069-(.012*j)**2)*2,.006,.004,0x57605b);
 box(.103,.184,.071,.141,.043,.008,0xeac882);
 for(let i=0;i<14;i++)box(.043+i*.009,.195,.076,.003,i%3?.012:.019,.003,dark);
 for(let x of [.062,.141])cyl(x,.091,.083,.029,.035,0xa5a696,.027,Math.PI/2);
 pipe([[-.128,.248,0],[-.128,.318,0],[.128,.318,0],[.128,.248,0]],.011,dark);
 pipe([[.17,.225,0],[.311,.618,0]],.005,0xbbc2bc);
});
add(daily,'snapshot','Family photograph',({box,art,group})=>{
 group(0,.126,0,0,()=>{
 box(0,0,0,.276,.231,.027,oak,'wood',.009);
 art(0,0,.014,.25,.204,'family',g=>{
 g.fillStyle='#ffe5bd';g.fillRect(0,0,256,256);g.fillStyle='#76a1a1';g.fillRect(16,18,224,209);
 g.fillStyle='#bd9956';g.fillRect(16,132,224,95);
 for(let [x,y,c] of [[79,98,'#b34c30'],[169,83,'#324657'],[129,151,'#e8b346']]){
 g.fillStyle='#473128';g.beginPath();g.arc(x,y,31,0,7);g.fill();
 g.fillStyle='#eab581';g.beginPath();g.arc(x,y+9,23,0,7);g.fill();
 g.fillStyle=c;g.fillRect(x-34,y+31,68,196-y);
 }
 });},-.18);box(0,.067,-.051,.055,.146,.012,dark,'plain',0,0,.64)
});
})();

(()=>{
const {add}=Lab03,k='Kitchen',s=0xc4bfac,black=0x26292b,brass=0xb27c44,white=0xfbeac9;
const enamel=v=>[0xe5dbc1,0x62978a,0xc25b42][v%3];
add(k,'fridge','Enamel refrigerator',({box,pipe,art,cyl,group,sign},v)=>{
 const c=enamel(v);
 box(0,.92,-.048,.911,1.816,.719,c,'wear',.055);
 box(0,.934,.304,.883,1.733,.049,black);
 for(let [y,h] of [[.659,1.18],[1.551,.565]]){
   box(0,y,.383,.905,h,.151,c,'wear',.052);
   let a=y>1?1.34:.817;
   pipe([[-.343,a,.449],[-.343,a+.027,.529],[-.343,a+.283,.529],[-.343,a+.31,.449]],.018,s,true);
   for(let z of [-1,1])box(.436,y+h*.354*z,.329,.041,.078,.122,s,'plain',.013);
 }
 sign(.193,1.67,.459,.302,.071,'H A L O','#913f32');
 group(.077,1.1,.461,-.01,()=>{
   art(0,0,0,.219,.285,'list',g=>{
     g.fillStyle='#ffefb5';g.fillRect(0,0,256,256);g.fillStyle='#443836';
     g.font='italic bold 34px Georgia';['Milk','Lemons','Batteries','Call Jack!'].forEach((t,i)=>g.fillText(t,23,65+i*49));
     g.fillRect(21,102,123,3)
   });
   cyl(0,.116,.009,.031,.024,0xbe4331,.031,Math.PI/2);
 },0,-.114);
 for(let i=0;i<3;i++)box(.193+i*.054,1.445,.468,.045,.054,.018,[0xe4a33c,0xad4536,0x42687a][i],'plain',.005,0,0,i*.43);
 for(let j=0;j<4;j++)box(0,.012+j*.012,.341,.78,.007,.028,black)
});
add(k,'range','Four-ring range',({box,cyl,ring,pipe,sign},v)=>{
 const c=enamel(v);
 box(0,.449,0,.823,.897,.709,c,'wear',.023);
 box(0,.407,.358,.755,.59,.041,black,'plain',.02);
 box(0,.406,.389,.706,.542,.038,c,'wear',.018);
 box(0,.387,.411,.592,.356,.024,0x19242a,'plain',.011);
 for(let y of [.299,.373,.447])box(0,y,.424,.526,.009,.005,0x60574f);
 pipe([[-.327,.645,.397],[-.327,.645,.48],[.327,.645,.48],[.327,.645,.397]],.021,black);
 for(let i=-2;i<=2;i++){
   let x=i*.147;cyl(x,.798,.388,.05,.063,black,.045,Math.PI/2);
   box(x,.812,.421,.009,.031,.006,s,'plain',0,0,0,i*.29)
 }
 box(0,.981,-.326,.809,.215,.085,c,'wear',.018);
 sign(0,1.005,-.281,.195,.082,'12:00','#1f2927','#abd990',0,0,true);
 for(let x of [-.196,.196])for(let z of [-.126,.166]){
   let r=z*x>0?.123:.096;
   cyl(x,.906,z,r,.021,black);ring(x,.921,z,r,.012,s,Math.PI/2);
   for(let j=1;j<4;j++)ring(x,.919,z,r*j/4,.007,0x544e4b,Math.PI/2)
 }
});
add(k,'kettle','Stovetop kettle',({ball,cyl,ring,pipe},v)=>{
 const c=[0xc1422a,0x45777a,0xb79751][v%3];
 ball(0,.104,0,.149,.109,.149,c);cyl(0,.023,0,.127,.045,black);
 cyl(0,.202,0,.086,.016,s,.074);ball(0,.225,0,.029,.025,.029,black);
 pipe([[-.113,.142,0],[-.111,.283,0],[0,.339,0],[.111,.283,0],[.113,.142,0]],.015,black,true);
 pipe([[-.11,.08,0],[-.174,.119,0],[-.207,.191,0]],.032,c,true);
 cyl(-.207,.191,0,.036,.014,s,.036,0,.414);cyl(-.21,.199,0,.029,.01,black,.029,0,.414)
});
add(k,'sink','Farmhouse sink',({box,pipe,cyl},v)=>{
 let c=[0x538074,0x985634,0x7d9293][v%3];
 box(0,.437,0,1.22,.87,.642,0x302e2d);
 for(let x of [-.301,.301]){
   box(x,.466,.341,.592,.774,.043,c,'oak',.012);
   box(x,.468,.366,.481,.65,.013,c,'wear');
   for(let i of [-1,1]){
     box(x+i*.245,.465,.379,.022,.659,.016,c);
     box(x,.468+i*.321,.379,.483,.019,.016,c);
   }
   cyl(x*.396,.709,.396,.023,.055,brass,.022,Math.PI/2)
 }
 box(0,.89,0,1.273,.078,.754,white,'stone',.014);
 box(0,.927,0,.809,.033,.521,s,'plain',.014);
 box(0,.945,0,.749,.01,.45,0x5f6765,'stone');
 for(let x of [-.183,.183])cyl(x,.952,0,.041,.009,black);
 box(0,.954,0,.024,.023,.462,s);
 pipe([[0,.93,-.29],[0,1.202,-.29],[0,1.241,-.097],[0,1.124,-.05]],.022,s,true);
 for(let x of [-.125,.125]){cyl(x,.97,-.29,.024,.081,s);box(x,1.017,-.29,.098,.019,.028,s)}
});
add(k,'dishes','Breakfast stack',({cyl,ring,use},v)=>{
 for(let j=0;j<5;j++){
   const y=.024+j*.026;
   cyl(0,y,0,.105,.035,white,.159);ring(0,y+.017,0,.15,.005,0x38706a,Math.PI/2)
 }
 use('mug',.02,.146,0,-.26,1,v)
});
})();

(()=>{
 const {add}=Lab03,ret='Retail',steel=0xb4bbba,black=0x263238,red=0xc84831,cream=0xfee8bb;
 const labels=[['RICE',0xd48231],['MILO BAY',0x377b7e],['TIDEWAY',0x35557c],['CITRUS',0xcb4d26],['OATS',0x943832],['BASIL',0x567147]];
 function packageArt(a,i,x,y,z,w,h){
   const [name,c]=labels[i%6];
   a.art(x,y,z,w,h,'food'+name,g=>{
     g.fillStyle='#'+c.toString(16);g.fillRect(0,0,256,256);
     g.fillStyle='#ffecb8';g.fillRect(0,28,256,70);g.fillRect(0,218,256,4);
     g.fillStyle='#47352a';g.font='900 54px Georgia';g.textAlign='center';g.fillText(name,128,82,224);
     g.fillStyle='#ffc64f';g.beginPath();g.arc(128,160,45,0,7);g.fill();
     g.fillStyle='#fff3ce';g.font='bold 30px Arial';g.fillText('★',128,169);g.font='bold 14px Arial';g.fillText('FARM SELECT   /   500 G',128,242);
   })
 }
 add(ret,'market','Grocery bay',(a,v)=>{
   const {box,cyl,sign,rnd}=a;
   box(0,1.112,-.241,1.462,2.203,.065,0x93a49b,'wear');
   for(let j of [-1,1]){
     box(j*.71,1.114,-.17,.043,2.214,.079,steel);
     for(let i=0;i<21;i++)box(j*.71,.1+.097*i,-.129,.021,.049,.006,black);
   }
   box(0,.083,0,1.45,.166,.546,black);
   for(let j=0;j<5;j++){
     const y=.18+j*.368;
     box(0,y,0,1.46,.038,.54,steel,'wear');
     box(0,y,.271,1.465,.067,.019,0x2c514e);
     for(let x of [-.53,-.11,.34])sign(x,y,.282,.133,.051,j%2?'$ 2.49':'$ 1.99','#ffe79a','#352d27');
     for(let i=0;i<8;i++){
       const k=(j*2+(i>=4?1:0)+v)%6,c=labels[k][1],x=-.613+.175*i;
       const gap=rnd()<.096;
       // Back stock is only detailed where it is exposed.
       if(!gap)box(x,y+.132,-.108,.153,.224,.141,c);
       for(let l=gap?1:0;l<(gap?2:1);l++){
         const z=.147-l*.21-rnd()*.039;
         if(j===1||j===3){
           cyl(x,y+.143,z,.072,.248,c,.072,0,0,'plain',10);
           cyl(x,y+.273,z,.073,.013,steel,.073,0,0,'plain',10);
           cyl(x,y+.031,z,.073,.013,steel,.073,0,0,'plain',10);
           packageArt(a,k,x,y+.15,z+.073,.096,.156)
         }else{
           let h=.275+(k%3)*.017;
           box(x,y+.019+h/2,z,.157,h,.156,c);
           packageArt(a,k,x,y+.019+h/2,z+.079,.155,h-.002);
         }
       }
     }
   }
   box(0,2.081,-.145,1.46,.255,.168,red);
   sign(0,2.081,-.058,1.422,.226,['P A N T R Y','G R O C E R Y','D R Y   G O O D S'][v%3],'#a43221');
 });
 add(ret,'till','Checkout terminal',({box,cyl,sign,pipe})=>{
   box(0,.068,0,.518,.136,.448,black,'wear',.013);
   box(0,.068,.228,.477,.101,.017,steel);
   cyl(0,.068,.245,.024,.028,black,.024,Math.PI/2);
   box(0,.195,-.069,.474,.129,.286,0xd0c8ae,'wear',.023);
   box(.165,.29,-.105,.138,.103,.178,black,'plain',.018);
   box(.165,.355,-.094,.091,.083,.006,cream,'plain',0,0,-.36);
   for(let i=0;i<7;i++)for(let j=0;j<5;j++)
     box(-.169+i*.039,.242-.011*j,-.016+.041*j,.033,.046,.036,j===4&&i>4?red:i<2?steel:black,'plain',0,0,.24);
   box(-.059,.178,.069,.36,.049,.247,0xd0c8ae,'plain',.009,0,.24);
   cyl(-.081,.368,-.14,.024,.23,black);
   box(-.081,.481,-.14,.331,.142,.067,black,'plain',.018);
   sign(-.081,.481,-.105,.294,.099,'$ 16.40','#172e2b','#95fcbd',0,0,true)
 });
 add(ret,'counter','Checkout island',({box,use,sign})=>{
   box(0,.435,0,1.69,.868,.717,0x28665d,'wear',.029);
   box(0,.106,0,1.705,.21,.737,black);
   box(0,.897,0,1.813,.102,.839,cream,'stone',.021);
   for(let j=-8;j<=8;j++)box(.093*j,.529,.36,.026,.624,.019,0x488170);
   sign(0,.532,.374,.86,.324,'SUN MART','#a93221');
   box(-.309,.949,0,.968,.011,.628,black);
   use('till',.484,.948,0,-.09)
 });
 add(ret,'cart','Wire shopping cart',({box,cyl,pipe,ring})=>{
   for(let k of [-1,1]){
     const x=k*.264;
     for(let z of [-.372,.372]){
       cyl(x,.073,z,.069,.042,black,.069,0,Math.PI/2);
       cyl(x,.073,z,.033,.051,steel,.033,0,Math.PI/2);
       box(x,.158,z,.026,.106,.057,steel)
     }
     pipe([[x,.178,.404],[x,.178,-.396],[x,.882,-.423],[x,1.038,-.583]],.021,steel);
     pipe([[x,.398,-.406],[x,.414,.427],[x,.815,.427],[x,.876,-.408],[x,.398,-.406]],.014,steel);
     for(let i=0;i<16;i++)pipe([[x,.405,-.394+i*.053],[x,.879-i*.004,-.394+i*.053]],.005,steel);
   }
   pipe([[-.264,.875,-.406],[.264,.875,-.406]],.012,steel);
   for(let z of [-.406,.427])for(let i=-5;i<=5;i++)pipe([[i*.047,.411,z],[i*.047,z<0?.875:.815,z]],.005,steel);
   for(let y of [.41,.567,.711,.815]){
     pipe([[-.266,y,-.406],[.266,y,-.406],[.266,y,.427],[-.266,y,.427],[-.266,y,-.406]],.008,steel)
   }
   for(let i=0;i<12;i++)box(0,.409,-.38+i*.07,.52,.009,.009,steel);
   cyl(0,1.044,-.584,.025,.602,red,.025,0,Math.PI/2);
   box(0,.669,-.301,.48,.023,.21,red)
 });
 add(ret,'crate','Orchard crate',({box,ball,cyl,rnd,pick},v)=>{
   for(let k of [-1,1])for(let j of [-1,1])box(.339*k,.135,.224*j,.054,.27,.054,0x8e552c);
   box(0,.039,0,.73,.065,.48,0x8c572c,'wood');
   for(let j=0;j<3;j++)for(let k of [-1,1]){
     box(0,.059+j*.084,k*.253,.742,.069,.024,0xbd8649,'wood');
     box(.374*k,.059+j*.084,0,.022,.069,.519,0x9c6c39,'wood')
   }
   if(v<0)return; // empty stack below a full top crate
   for(let j=0;j<4;j++)for(let i=0;i<6;i++){
     let x=-.273+i*.109+rnd()*.019,z=-.156+j*.103,y=.223+rnd()*.064;
     ball(x,y,z,.062,.059,.062,pick([[0xcc3825,0xfb5734],[0xf29c1f,0xe37420],[0x93ac41,0xc4bf55]][v%3]));
     cyl(x,y+.059,z,.005,.026,0x674127,.005,0,rnd()-.5)
   }
 });
 add(ret,'chiller','Bottled drinks chiller',({box,cyl,sign,pipe},v)=>{
   const paint=[0xae3926,0x2c686b,0x385477][v%3];
   box(0,1.111,0,1.393,2.219,.651,paint,'wear',.044);
   box(0,1.097,.328,1.28,1.668,.019,0x1c3138);
   box(0,.129,.326,1.201,.154,.016,black);
   for(let i=0;i<5;i++)box(0,.076+i*.027,.337,1.15,.01,.013,steel);
   sign(0,2.046,.327,1.253,.215,'C O L D    D R I N K S','#ffe8b5','#9c3327',0,0,true);
   for(let j=0;j<4;j++){
     let y=.32+j*.391;box(0,y,.446,1.264,.037,.243,steel);
     for(let i=0;i<8;i++){
       if((i+5*j+v)%13===0)continue;
       const x=-.533+i*.151,c=[0xa95723,0x28705a,0x4a251a,0xc7912e][(j+(i>3?1:0)+v)%4];
       cyl(x,y+.133,.434,.059,.219,c,.059,0,0,'plain',10);
       cyl(x,y+.261,.434,.059,.04,c,.029,0,0,'plain',10);
       cyl(x,y+.307,.434,.029,.059,c,.029,0,0,'plain',10);
       cyl(x,y+.342,.434,.031,.021,red,.031,0,0,'plain',10);
       cyl(x,y+.128,.434,.061,.125,cream,.061,0,0,'plain',10);
       sign(x,y+.129,.496,.081,.092,j%2?'FIZZ':'POP','#bd3d24')
     }
   }
   for(let s of [-1,1]){
     box(s*.656,1.096,.445,.062,1.698,.268,paint);
     box(s*.593,1.124,.562,.021,1.586,.022,0xbfffff,'plain',0,0,0,0,true)
   }
   for(let x of [0,-.65,.65])box(x,1.109,.58,.052,1.694,.051,black);
   for(let y of [.28,1.929])box(0,y,.58,1.32,.061,.052,black);
   pipe([[.022,.861,.602],[.022,.861,.668],[.022,1.349,.668],[.022,1.349,.602]],.022,steel)
 });
 add(ret,'sack','Paper shopping bag',({box,cyl,pipe,group})=>{
   for(let i of [-1,1]){
     box(0,.19,i*.1,.346,.38,.006,0xc59356,'wear');
     box(i*.172,.19,0,.006,.38,.2,0x9a6934,'oak');
     pipe([[-.078,.339,i*.103],[-.066,.457,i*.103],[.066,.457,i*.103],[.078,.339,i*.103]],.007,0x8a4a28,true)
   }
   box(0,.043,0,.338,.08,.197,0x54351e);
   group(.093,.335,0,0,()=>{
     cyl(0,0,0,.061,.32,0x35553b,.061);cyl(0,.19,0,.06,.061,0x35553b,.026);
     cyl(0,.25,0,.025,.094,0x35553b);cyl(0,.301,0,.028,.024,red)
   },0,-.233);
   box(-.073,.281,0,.157,.31,.146,cream,'wear')
 });
})();

(()=>{
const {add}=Lab03,field='Field gear',iron=0x2f3539,steel=0x677274,wood=0x895031,ochre=0xe3ad5d,ivory=0xe9dbc0;
add(field,'stove','Cast iron stove',({box,cyl,pipe,ring,ball,sign,art})=>{
 for(let k of [-1,1])for(let j of [-1,1])cyl(k*.332,.097,.22*j,.052,.19,iron,.036);
 box(0,.525,0,.855,.747,.581,iron,'wear',.047);
 box(0,.916,0,.932,.057,.672,0x40474b,'wear',.021);
 box(0,.182,0,.925,.067,.668,0x41484c,'wear',.021);
 box(0,.571,.304,.722,.504,.079,0x11181c,'plain',.033);
 box(0,.571,.35,.659,.428,.045,steel,'wear',.022);
 art(0,.583,.374,.578,.348,'embers',(g,r)=>{
   let glow=g.createRadialGradient(134,213,12,134,216,232);
   glow.addColorStop(0,'#ffdd75');glow.addColorStop(.45,'#d1461b');glow.addColorStop(1,'#190d13');
   g.fillStyle=glow;g.fillRect(0,0,256,256);
   for(let i=0;i<29;i++){
     const x=r()*256,y=59+r()*127;
     g.fillStyle=i%2?'#ffda63':'#ff8b27';g.beginPath();g.moveTo(x-15,218);
     g.quadraticCurveTo(x-28,y+61,x+14,y);g.quadraticCurveTo(x,y+74,x+15,218);g.fill()
   }
   for(let i=0;i<200;i++){
     g.fillStyle=i%3?'#58211b':'#ffa333';g.fillRect(r()*256,197+r()*59,r()*28,r()*14)
   }
 },0,0,true);
 for(let j=-2;j<3;j++)box(j*.097,.58,.38,.017,.387,.019,iron);
 for(let j=-3;j<=3;j++)box(j*.051,.278,.304,.029,.074,.039,0x151a1b);
 pipe([[.341,.564,.335],[.44,.564,.394],[.44,.431,.394]],.019,ochre);
 for(let y of [.407,.74])cyl(-.36,y,.338,.024,.093,steel);
 cyl(0,1.931,-.149,.122,1.991,iron,.122,0,0,'wear',24);
 for(let y of [.986,1.862,2.873])cyl(0,y,-.149,.14,.08,0x4d5457);
});
add(field,'logs','Split log cradle',({box,cyl,pipe,rnd,ring})=>{
 for(let z of [-.172,.172])pipe([[-.514,.568,z],[-.464,.053,z],[.464,.053,z],[.514,.568,z]],.024,iron);
 for(let row=0;row<4;row++)for(let i=0;i<5-row;i++){
   const x=(i-2+row*.5)*.181,y=.149+row*.157,z=rnd()*.066-.028,r=.081+rnd()*.013;
   cyl(x,y,z,r,.457,wood,r,Math.PI/2,0,'oak',9);
   for(let k of [-1,1])cyl(x,y,z+k*.23,r*.895,.005,ochre,r*.895,Math.PI/2,0,'wood',9);
   ring(x,y,z+.234,r*.495,.003,0xaf743f);
 }
});
add(field,'cot','Camp cot & quilt',({box,pipe,cyl,group,ring},v)=>{
 const c=[0xb74429,0x21544d,0x366189][v%3];
 for(let j of [-1,1]){
   const x=j*1.022;
   for(let k of [-1,1]){
     cyl(x,.36,k*.443,.027,.72,steel);
     cyl(x,.717,k*.443,.033,.026,ochre);
     pipe([[x,.704,k*.443],[x,.81,k*.355],[x,.81,0]],.026,steel);
     box(0,.305,k*.441,2.064,.08,.045,iron,'wear');
   }
   for(let i=-2;i<3;i++)cyl(x,.571,i*.141,.012,.459,steel);
 }
 box(0,.406,0,2.01,.194,.879,ivory,'cloth',.068);
 box(-.243,.513,.014,1.512,.105,.933,c,'check',.044);
 box(-.243,.42,.466,1.513,.202,.048,c,'check',.021);
 for(let x of [.331,.392,-.83,-.891]){
   box(x,.568,0,.026,.008,.901,ivory);
   box(x,.42,.492,.026,.198,.008,ivory)
 }
 box(.512,.549,.006,.166,.123,.919,c,'check',.051);
 box(.778,.573,0,.409,.166,.688,ivory,'cloth',.081,.099);
});
add(field,'boots','Laced trail boots',({box,cyl,ring,group,pipe,ball},v)=>{
 for(let k of [-1,1])group(k*.105,0,k*.047,k*.177,()=>{
   box(0,.031,0,.155,.057,.32,iron,'wear',.024);
   box(0,.089,0,.151,.083,.305,wood,'wear',.04);
   box(0,.171,-.057,.148,.24,.171,wood,'wear',.053);
   ball(0,.121,.038,.071,.072,.076,wood);
   cyl(0,.292,-.057,.072,.041,0xb47740);cyl(0,.313,-.057,.058,.002,iron);
   for(let i=0;i<5;i++){
     for(let j of [-1,1])pipe([[j*.044,.124+i*.03,.104-i*.019],[-j*.044,.15+i*.03,.09-i*.019]],.004,ochre);
     box(0,.008,.123-i*.06,.146,.014,.025,iron)
   }
 })
});
add(field,'lantern','Storm lantern',({cyl,pipe,ring,ball},v)=>{
 const c=[0xb63927,0x537961,0xba8734][v%3];
 cyl(0,.051,0,.125,.102,c,.091);cyl(0,.113,0,.098,.018,iron);
 cyl(0,.219,0,.092,.198,0xffd47a,.073,0,0,'plain',16,true);
 cyl(0,.343,0,.126,.059,c,.071);cyl(0,.39,0,.058,.051,iron);
 cyl(0,.421,0,.086,.029,c,.043);
 for(let k of [-1,1]){
   pipe([[k*.078,.03,0],[k*.134,.161,0],[k*.127,.305,0],[k*.034,.38,0]],.012,c,true);
   pipe([[k*.074,.122,.028],[-k*.092,.315,.039]],.004,iron);
 }
 pipe([[-.128,.246,0],[-.143,.461,0],[0,.549,0],[.143,.461,0],[.128,.246,0]],.005,iron,true)
});
add(field,'thermos','Insulated flask',({cyl,pipe},v)=>{
 let c=[0x537265,0x99513b,0xa98636][v%3];
 cyl(0,.159,0,.076,.318,c,.076,0,0,'wear');cyl(0,.319,0,.076,.047,c,.057);
 for(let y of [.027,.299])cyl(0,y,0,.077,.026,steel);
 cyl(0,.374,0,.063,.085,0xc0c3bc);
 pipe([[.064,.116,0],[.114,.117,0],[.114,.268,0],[.064,.268,0]],.012,iron)
});
add(field,'snowshoes','Ash snowshoes',({group,pipe,box,ring})=>{
 for(let j of [-1,1])group(j*.217,.611,0,0,()=>{
   const path=[];
   for(let i=0;i<=28;i++){
     let a=i/28*Math.PI*2;
     path.push([.163*Math.sin(a)*(.87+.3*Math.cos(a)),.49*Math.cos(a)+.054,0])
   }
   pipe(path,.019,0xc78648);pipe([[0,-.415,0],[0,-.59,0]],.022,wood);
   for(let i=-6;i<=6;i++){
     let y=i*.066,r=.163*Math.sqrt(1-(y/.49)**2)*(.87+.3*y/.49);
     pipe([[-r,y+.054,0],[r,y+.054,0]],.005,ivory)
   }
   for(let i=-3;i<=3;i++)pipe([[i*.024,-.307,0],[i*.037,.399,0]],.005,ivory);
   for(let y of [.156,-.087])box(0,y,.015,.241,.042,.024,wood);
   pipe([[-.065,.157,0],[-.074,0,.072],[0,-.066,.094],[.074,0,.072],[.065,.157,0]],.019,wood,true);
 },-.08,-j*.104)
});
})();

(()=>{
const {add}=Lab03,office='Office',ink=0x26323d,black=0x172027,metal=0x879199,paper=0xf1e8cf,blue=0x46667c;
add(office,'desk','Pedestal desk',({box,cyl})=>{
 box(0,.775,0,1.934,.069,.874,0xa76f40,'wood',.017);
 box(0,.712,0,1.815,.067,.804,ink);
 box(0,.474,-.36,1.765,.473,.041,blue,'wear');
 for(let k of [-1,1])box(-.85,.348,k*.331,.064,.696,.064,metal);
 box(-.85,.039,0,.088,.071,.795,ink);
 box(.601,.364,0,.551,.696,.749,ink);
 for(let i=0;i<3;i++){
   let y=.163+.206*i;
   box(.601,y,.383,.516,.195,.043,blue,'wear',.008);
   box(.601,y+.036,.416,.176,.028,.028,metal);
   box(.447,y,.407,.083,.039,.013,paper)
 }
});
add(office,'screen','Dispatch console',({box,cyl,pipe,art},v)=>{
 box(0,.02,0,.369,.039,.225,ink,'plain',.016);
 box(0,.219,-.039,.072,.425,.055,metal);
 box(0,.393,0,.709,.433,.074,black,'plain',.021);
 box(0,.412,-.054,.394,.224,.068,ink,'wear',.017);
 art(0,.402,.038,.656,.375,'console'+v,(g,r)=>{
   g.fillStyle='#0f202a';g.fillRect(0,0,256,256);
   let c=['#4dc5c4','#e69654','#a5c564'][v%3];
   g.fillStyle=c;g.fillRect(0,0,256,28);g.fillStyle='#132832';g.font='bold 15px Consolas';g.fillText(['DISPATCH / 04','SIGNAL LOST','BACKUP  78%'][v%3],11,21);
   for(let i=0;i<15;i++){
     g.fillStyle=i%5?c:'#e7e0b9';g.fillRect(13,42+i*13,14,4);g.fillRect(36,42+i*13,r()*74+12,4)
   }
   g.strokeStyle=c;g.lineWidth=2;
   for(let i=0;i<3;i++){
     g.strokeRect(136,42+i*65,108,55);g.beginPath();
     for(let j=0;j<28;j++)g.lineTo(141+j*3.5,86+i*65-r()*34);
     g.stroke()
   }
 },0,0,true);
 box(.286,.199,.039,.021,.004,.003,0x90eace,'plain',0,0,0,0,true);
 pipe([[.032,.35,-.067],[.153,.096,-.105],[.116,.009,-.167],[-.264,.008,-.2]],.007,black,true)
});
add(office,'keys','Keyboard & mouse',({box,ball,pipe})=>{
 box(0,.018,0,.48,.035,.179,ink,'plain',.012);
 for(let i=0;i<15;i++)for(let j=0;j<5;j++)if(j!==4||i<4||i>9)
   box(-.209+i*.03,.039,-.061+j*.031,.026,.014,.025,i>=12?metal:black);
 box(-.014,.039,.063,.172,.014,.025,black);
 ball(.345,.018,0,.043,.024,.069,ink);box(.345,.042,-.022,.01,.005,.026,metal);
 pipe([[.344,.026,-.054],[.293,.009,-.206],[.144,.007,-.221],[0,.013,-.089]],.004,black,true)
});
add(office,'chair','Five-star task chair',({box,cyl,pipe,group,ring,tau},v)=>{
 const c=[0x315361,0x702f33,0x484951][v%3];
 cyl(0,.284,0,.038,.382,metal);cyl(0,.167,0,.061,.186,black);
 for(let i=0;i<5;i++)group(0,0,0,tau*i/5,()=>{
   pipe([[0,.156,0],[.331,.091,0]],.029,ink);
   cyl(.33,.061,0,.06,.067,black,.06,Math.PI/2);
   cyl(.33,.061,0,.025,.069,metal,.025,Math.PI/2)
 });
 box(0,.434,0,.49,.062,.466,black,'plain',.027);
 box(0,.498,0,.539,.101,.515,c,'cloth',.046);
 pipe([[0,.416,-.099],[0,.433,-.309],[0,.838,-.365]],.038,black);
 group(0,.837,-.291,0,()=>{
   box(0,0,0,.495,.573,.103,black,'plain',.051);
   box(0,0,.044,.474,.545,.113,c,'cloth',.056);
   for(let i of [-1,1])box(i*.15,0,.101,.011,.417,.006,ink)
 },-.139);
 for(let j of [-1,1]){
   pipe([[j*.193,.427,0],[j*.302,.459,0],[j*.302,.696,0]],.022,ink);
   box(j*.303,.702,0,.072,.043,.307,black,'plain',.019)
 }
});
add(office,'copier','Floor photocopier',({box,cyl,sign})=>{
 box(0,.497,0,.714,.947,.677,0xc3c7bd,'wear',.028);
 for(let j=0;j<3;j++){
   let y=.164+.162*j;
   box(0,y,.342,.652,.152,.033,metal,'wear',.012);
   box(0,y,.361,.629,.131,.018,0xc3c7bd);
   box(0,y+.018,.374,.232,.043,.018,ink)
 }
 box(0,.724,.198,.602,.201,.301,ink);
 box(.006,.657,.346,.437,.042,.296,paper,'wood',0,.091);
 box(0,.944,0,.781,.141,.711,ink,'wear',.016);
 box(0,1.045,0,.762,.062,.703,0xd0cebb,'plain',.024);
 box(-.142,1.118,0,.429,.115,.539,metal,'plain',.026);
 box(.069,1.159,0,.427,.035,.44,paper);
 sign(.163,.94,.357,.242,.096,'JAM  02','#274050','#fdab6d',0,0,true);
 for(let i=0;i<8;i++)box(-.273+i*.037,.94,.361,.023,.033,.014,i===7?0xc74c39:metal)
});
add(office,'files','Records box',({box,sign,rnd,pick},v)=>{
 for(let j of [-1,1]){
   box(0,.167,j*.191,.54,.334,.022,0xc4a373,'wear');
   box(j*.26,.167,0,.023,.334,.383,0xb58a53,'oak')
 }
 box(0,.029,0,.511,.054,.379,0x8b653e);
 for(let i=0;i<9;i++){
   let y=.325+rnd()*.059,z=-.152+i*.039;
   box(0,y/2+.029,z,.456,y-.058,.035,paper,'wood');
   let c=pick([0x8f4633,0x54898e,0xe0b252]);
   box(0,y/2+.008,z+.018,.472,y,.005,c);
   box((i%3-1)*.128,y+.015,z+.018,.115,.039,.005,c)
 }
 sign(0,.151,.203,.346,.126,['TRANSIT  12','ARCHIVE  08','INTAKE  27'][v%3],'#f2dfbe','#34332b');
 box(0,.275,.205,.159,.041,.003,black)
});
add(office,'papers','Loose memos',({group,box,art,rnd})=>{
 for(let i=0;i<3;i++)group(i*.039,i*.002+.001,0,rnd()*.84-.38,()=>{
   box(0,0,0,.211,.0019,.283,paper);
   art(0,.0011,0,.202,.261,'memo',(g,r)=>{
     g.fillStyle='#f1e8cf';g.fillRect(0,0,256,256);g.fillStyle='#923d2c';g.font='bold 23px Arial';g.fillText('MEMORANDUM',16,39);
     g.fillStyle='#384045';for(let i=0;i<17;i++)if(i%6!==0)g.fillRect(17,49+i*11,97+r()*119,4)
   },-Math.PI/2)
 })
});
})();

(()=>{
const {add}=Lab03,u='Industrial',steel=0x98a5a8,black=0x232c31,grey=0x56666a,yellow=0xe1a633,silver=0xc2c8bf;
add(u,'washer','Extraction washer',({box,cyl,ring,sign,pipe,ball,group},v)=>{
 let c=[0xa2b1b1,0x7f999e,0x99a392][v%3];
 box(0,.695,0,1.136,1.333,.976,c,'wear',.054);
 box(0,.107,0,1.169,.214,1.033,black,'wear',.017);
 box(0,.693,.489,1.061,.903,.026,grey,'wear',.012);
 box(0,.693,.51,1.025,.869,.026,c,'wear',.012);
 box(0,1.232,.49,1.105,.18,.051,black);
 sign(-.276,1.233,.518,.439,.118,'WASH  0'+(v%3+1),'#294748');
 sign(.114,1.234,.518,.19,.094,['0 : 17','0 : 09','0 : 00'][v%3],'#212827','#ebbb5e',0,0,true);
 for(let i=0;i<3;i++)cyl(.279+i*.091,1.231,.522,.03,.029,[0xb94831,0x599363,silver][i],.03,Math.PI/2);
 cyl(0,.687,.551,.4,.069,black,.4,Math.PI/2,0,'plain',32);
 ring(0,.687,.593,.359,.037,silver);ring(0,.687,.607,.311,.019,grey);
 cyl(0,.687,.593,.289,.019,0x16242b,.289,Math.PI/2,0,'plain',32);
 if(v!==2){
   for(let i=0;i<7;i++){
     const a=i*.833+v,r=.111+.032*Math.sin(2*i);
     ball(Math.cos(a)*r,.628+Math.sin(a)*r,.605,.103,.075,.013,
       [grey,0xb85e2b,0x47565d,0x7e7767][(i+v*2)%4],'cloth',a*.575)
   }
 }else ring(0,.682,.603,.218,.009,0x314451);
 for(let i=0;i<2;i++)box(-.111+i*.065,.799,.622,.024,.142,.006,0x6a8689,'plain',0,0,0,-.613);
 box(-.393,.688,.59,.107,.193,.128,grey,'wear',.016);
 pipe([[.377,.586,.576],[.423,.586,.69],[.423,.797,.69],[.377,.797,.576]],.022,silver);
 for(let k of [-1,1])for(let j of [-1,1])cyl(k*.469,.686+j*.391,.532,.014,.019,grey,.014,Math.PI/2,0,'plain',6)
});
add(u,'locker','Vented locker',({box,cyl,sign,pipe},v)=>{
 let c=[0x58797b,0x727d6f,0x45616e][v%3];
 box(0,1.045,0,.638,2.089,.549,grey,'wear',.016);
 box(0,1.084,.278,.609,1.939,.024,black);
 box(0,1.083,.297,.583,1.907,.036,c,'wear',.009);
 for(let k of [-1,1])for(let i=0;i<5;i++){
   let y=1.083+k*(.639+i*.048);
   box(0,y,.318,.349,.022,.012,black);
   box(0,y+.013,.327,.356,.017,.022,steel)
 }
 for(let i=0;i<3;i++)box(-.3,.31+i*.757,.306,.031,.115,.029,steel);
 sign(0,1.519,.318,.205,.099,'B – '+(14+v),'#e3d5af','#243436');
 box(.194,1.074,.33,.079,.261,.033,black,'plain',.009);
 pipe([[.195,1.027,.342],[.195,1.027,.403],[.195,1.179,.403],[.195,1.179,.342]],.011,steel);
 box(.195,1.006,.397,.071,.068,.043,yellow,'wear',.009)
});
add(u,'hamper','Canvas laundry cart',({box,cyl,pipe})=>{
 for(let s of [-1,1])for(let j of [-1,1]){
   cyl(.423*s,.081,.287*j,.072,.047,black,.072,0,Math.PI/2);
   box(.423*s,.178,.287*j,.041,.121,.075,steel);
   pipe([[.423*s,.147,.287*j],[.493*s,.787,.334*j]],.022,steel);
 }
 box(0,.219,0,1.021,.055,.684,grey,'wear');
 for(let k of [-1,1]){
   box(.47*k,.49,0,.041,.5,.655,0xb9aa86,'cloth',.015);
   box(0,.49,.322*k,.954,.5,.037,0xc6b890,'cloth',.015);
   box(0,.76,.337*k,1.036,.037,.041,steel);
   box(.491*k,.76,0,.043,.037,.659,steel);
   for(let i=-3;i<=3;i++)box(i*.139,.726,.342*k,.038,.108,.027,0xb69661,'cloth',.012)
 }
 pipe([[-.471,.67,.321],[-.601,.865,.321],[-.601,.865,-.321],[-.471,.67,-.321]],.019,steel)
});
add(u,'linen','Folded uniforms',({box,group,rnd,sign},v)=>{
 for(let i=0;i<4;i++)group(0,.045+i*.085,0,rnd()*.114-.057,()=>{
   let c=[0xd96527,0xcebd9d,0x607c81][v%3];
   box(0,0,0,.401,.089,.324,c,'cloth',.04);
   box(0,0,.163,.339,.011,.011,[0x9d411e,0x998869,grey][v%3]);
   box(-.106,0,.17,.053,.037,.011,silver)
 })
});
add(u,'valves','Service manifold',({box,cyl,pipe,ring,sign,group,art,tau})=>{
 for(let [i,x] of [-.338,.338].entries()){
   let c=i?0xb1452c:0x477a97;
   cyl(x,1.336,0,.064,2.672,c,.064,0,0,'wear');
   for(let y of [.133,.971,1.369,2.51]){
     cyl(x,y,0,.099,.092,grey);
     box(x,y,-.097,.271,.063,.102,steel)
   }
   cyl(x,1.141,.093,.067,.183,steel,.067,Math.PI/2);
   ring(x,1.141,.189,.144,.017,c);
   for(let i=0;i<5;i++)pipe([[x,1.141,.189],[x+.144*Math.cos(tau*i/5),1.141+.144*Math.sin(tau*i/5),.189]],.009,c);
   cyl(x,1.141,.19,.034,.069,grey,.034,Math.PI/2);
   cyl(x,1.673,.092,.112,.117,black,.112,Math.PI/2);
   cyl(x,1.673,.155,.096,.013,0xf9e6c4,.096,Math.PI/2);
   for(let i=-4;i<=4;i++)box(x+.082*Math.sin(i*.52),1.673+.082*Math.cos(i*.52),.163,.008,.019,.003,black,'plain',0,0,0,-i*.52);
   pipe([[x,1.673,.165],[x+(i?-.049:.053),1.717,.165]],.005,0xa02319)
 }
 box(0,2.19,0,.659,.277,.146,black);
 sign(0,2.19,.075,.636,.25,'HOT WATER|ISOLATION','#f7ae31','#2d2926')
});
add(u,'bench','Slatted change bench',({box,pipe,cyl})=>{
 for(let k of [-1,1]){
   let x=.808*k;
   box(x,.031,0,.162,.062,.414,grey,'wear',.014);
   box(x,.223,0,.071,.382,.11,grey,'wear');
   box(x,.412,0,.086,.051,.45,grey)
 }
 box(0,.232,0,1.611,.051,.066,grey);
 for(let j=-1;j<=1;j++){
   box(0,.467,j*.165,2.018,.061,.151,0xab6936,'wood',.012);
   for(let s of [-1,1])cyl(s*.811,.498,j*.165,.013,.005,steel)
 }
});
add(u,'drums','Detergent jugs',({box,cyl,sign,pipe,group},v)=>{
 for(let i of [-1,1])group(.147*i,0,0,i*.163,()=>{
   const c=i<0?0xd5d6c5:0x43929b;
   box(0,.182,0,.254,.364,.177,c,'wear',.037);
   pipe([[-.067,.341,0],[-.067,.427,0],[.044,.427,0],[.072,.344,0]],.018,c);
   cyl(.073,.393,0,.039,.079,0xb0462a);
   sign(0,.188,.09,.199,.208,i<0?'SOAP|05':'RINSE|12','#314659')
 })
});
})();

(()=>{
const {add}=Lab03,decor='Wall & floor',walnut=0x65391f,gold=0xd0a260,trim=0xeee0c1;
const pine=(g,x,y,h,c)=>{
 g.fillStyle=c;g.fillRect(x-h*.025,y-h,h*.05,h);
 for(let i=0;i<4;i++){
   let w=(i+2)*.048*h,t=y-h+i*h*.19;
   g.beginPath();g.moveTo(x,t);g.lineTo(x+w,t+h*.38);g.lineTo(x-w,t+h*.38);g.fill()
 }
};
function view(g,r,v,poster=false){
 let sky=g.createLinearGradient(0,0,0,256);
 sky.addColorStop(0,['#7a91a6','#47779e','#193549'][v%3]);
 sky.addColorStop(.64,['#ffc57b','#c3e2e9','#9db8c5'][v%3]);
 sky.addColorStop(1,'#ebb780');g.fillStyle=sky;g.fillRect(0,0,256,256);
 g.fillStyle=v===0?'#ffe097':'#fff8dc';g.beginPath();g.arc(161,91,36,0,7);g.fill();
 if(v===2){
   for(let i=0;i<26;i++){
     let x=i*11,y=r()*119+37;
     g.fillStyle=i%2?'#486073':'#334556';g.fillRect(x,y,14,256);
     for(let j=y+6;j<251;j+=11)if(r()<.5){g.fillStyle='#e5ce8f';g.fillRect(x+2,j,6,4)}
   }
   for(let i=0;i<470;i++){
     g.fillStyle='#ccf3ff48';g.fillRect(256*r(),256*r(),1,r()*13)
   }
 }else{
   for(let k=0;k<3;k++){
     g.fillStyle=[v?'#dbe8ed':'#bb7251',v?'#6f91a3':'#824d45',v?'#426674':'#503c3d'][k];
     g.beginPath();g.moveTo(0,260);for(let j=0;j<=10;j++)g.lineTo(j*27,76+k*43+r()*49);g.lineTo(264,260);g.fill();
   }
   for(let i=0;i<29;i++)pine(g,r()*256,261,60+r()*72,v?'#2e4e60':'#203836');
   if(v)for(let i=0;i<280;i++){g.fillStyle='#fff9';g.fillRect(r()*256,r()*256,2,2)}
 }
 if(poster){
   g.fillStyle='#fce7b9';g.fillRect(0,0,256,54);g.fillRect(0,224,256,32);
   g.textAlign='center';g.fillStyle='#213737';g.font='900 32px Georgia';
   g.fillText(['WEST RIDGE','ICY BROOK','MIDTOWN'][v],128,39,222);
   g.font='bold 15px Georgia';g.fillText('S T A T E   P A R K S',128,244)
 }
}
add(decor,'print','Framed travel print',({box,art},v)=>{
 box(0,.58,0,.914,1.157,.064,walnut,'oak',.01);
 box(0,.58,.033,.85,1.094,.01,gold);
 box(0,.58,.04,.825,1.069,.007,trim);
 art(0,.58,.045,.741,.981,'print'+v,(g,r)=>view(g,r,v%3,true))
});
add(decor,'window','Window & blind',({box,art,pipe,ball},v)=>{
 const c=v===1?0x905b37:v===2?0x415666:trim;
 box(0,.935,0,2.032,1.871,.081,c,'wear');
 art(0,.935,.044,1.944,1.779,'view'+v,(g,r)=>view(g,r,v%3),0,0,true);
 for(let j of [-1,1,0]){
   box(j*.994,.936,.069,.061,1.865,.066,c,'oak');
   box(0,.938+j*.9,.07,2.027,.06,.068,c,'wood')
 }
 box(0,.04,.105,2.174,.083,.28,c,'wood',.012);
 if(v!==1){
   box(0,1.889,.156,2.152,.129,.104,c,'wear');
   for(let j=0;j<(v?10:6);j++)
     box(0,1.786-j*.071,.157,2.072,.019,.11,v?0x7d9096:trim,'plain',0,0,.46,v&&j>=6?-.034:0);
   for(let x of [-.736,.736])box(x,1.654-v*.067,.207,.013,.424+v*.14,.014,0xad9876);
   pipe([[.949,1.844,.192],[.948,.847,.193]],.006,0xbfad8b);
   ball(.949,.831,.193,.017,.037,.017,0x9f6446)
 }
});
add(decor,'rug','Woven kilim',({box,art},v)=>{
 box(0,.009,0,3.355,.018,2.175,0x9c5739,'cloth');
 art(0,.019,0,3.349,2.17,'rug'+v,(g,r)=>{
   const c=['#a8412a','#2a5457','#c68742'][v%3],iv='#ecc486',b='#1f393a';
   g.fillStyle=c;g.fillRect(0,0,256,256);
   for(let j=0;j<5;j++){
     let t=7+j*5;g.strokeStyle=[iv,b,b,iv,b][j];g.lineWidth=4;g.strokeRect(t,t,256-2*t,256-2*t)
   }
   function diamond(x,y,size,col){
     g.fillStyle=col;g.beginPath();g.moveTo(x-size*.76,y);g.lineTo(x,y-size);g.lineTo(x+size*.76,y);g.lineTo(x,y+size);g.fill()
   }
   for(let x=0;x<16;x++)for(let y of [15,241]){diamond(8+16*x,y,5,iv);diamond(y,8+16*x,5,iv)}
   for(let x=0;x<3;x++)for(let y=0;y<2;y++){
     let j=64+64*x,i=81+y*94;diamond(j,i,42,b);diamond(j,i,33,iv);diamond(j,i,25,c);diamond(j,i,12,b);diamond(j,i,6,iv)
   }
   for(let i=0;i<8000;i++){g.fillStyle=r()<.5?'#431c1842':'#f6d99929';g.fillRect(r()*256,r()*256,1,2)}
 },-Math.PI/2);
 for(let j=0;j<57;j++)for(let s of [-1,1])box(1.709*s,.008,1.04-j*.037,.07,.009,.02,trim)
});
add(decor,'notice','Incident board',({box,art,group,cyl,rnd},v)=>{
 box(0,.59,0,1.798,1.179,.079,walnut,'wood',.011);
 box(0,.592,.047,1.719,1.101,.022,0xbe8a58,'stone');
 art(-.239,.591,.061,1.061,.883,'route'+v,(g,r)=>{
   g.fillStyle='#e4d9ac';g.fillRect(0,0,256,256);
   for(let x=0;x<256;x+=14)for(let y=0;y<256;y+=17){
     g.fillStyle=r()>.23?'#a4ac8a':'#72967e';g.fillRect(x,y,12,15)
   }
   g.strokeStyle='#46889a';g.lineWidth=11;g.beginPath();g.moveTo(-10,207);g.bezierCurveTo(180,221,114,103,272,147);g.stroke();
   g.strokeStyle='#ae3728';g.lineWidth=4;g.beginPath();
   for(let [x,y] of [[25,202],[117,154],[108,94],[192,97],[225,42]])g.lineTo(x,y);
   g.stroke();g.beginPath();g.arc(223,44,19,0,7);g.stroke();g.fillStyle='#31352c';g.fillRect(0,0,137,32);
   g.fillStyle='#ffedcc';g.font='bold 16px Arial';g.fillText(['EXIT PLAN','RIDGE TRAIL','EVAC  04'][v%3],10,22)
 });
 for(let i=0;i<3;i++)group(.521+(.085*(i%2)),.888-i*.277,.069+i*.013,0,()=>{
   art(0,0,0,.38,.346,'note'+i,(g,r)=>{
     g.fillStyle=['#e9d7ac','#f2e5cd','#eeb663'][i];g.fillRect(0,0,256,256);
     g.fillStyle='#a23328';g.font='bold 26px Arial';g.fillText(['MISSING','CHECK-IN','DO NOT WAIT'][i],17,51,225);
     g.fillStyle='#433b32';for(let j=0;j<9;j++)g.fillRect(19,69+j*18,104+r()*116,6)
   });cyl(0,.144,.009,.017,.019,0xb63b2c,.017,Math.PI/2)
 },0,rnd()*.371-.193)
});
add(decor,'clock','Stopped wall clock',({cyl,box,pipe,group,tau})=>{
 cyl(0,.263,0,.26,.077,0x303738,.26,Math.PI/2,0,'wear',32);
 cyl(0,.263,.041,.227,.009,trim,.227,Math.PI/2,0,'plain',32);
 for(let i=0;i<12;i++)group(0,.263,.05,0,()=>box(0,.195,0,.013,.032,.004,0x303338),0,tau*i/12);
 pipe([[-.116,.32,.054],[0,.263,.054],[.156,.21,.054]],.011,0x272626);
 pipe([[0,.263,.069],[.036,.453,.069]],.006,0xae3326)
});
add(decor,'strip','Caged strip lamp',({box,cyl,ring})=>{
 box(0,.099,0,1.536,.197,.102,0x4a5356,'wear',.017);
 for(let y of [.067,.137])cyl(0,y,.074,.031,1.421,0xfff2d5,.031,0,Math.PI/2,'plain',12,true);
 for(let x of [-.666,.666,0])box(x,.101,.107,.019,.165,.018,0x424849)
});
})();

/* Objects left mid-task. Reusable without any scene logic. */
(()=>{
const {add}=Lab03,d='Belongings',off='Office',home='Furniture',iron=0x242d30,steel=0x8b9a97,cream=0xe8d7ab,brass=0xc39551;
add(off,'phone','Corded desk phone',({box,cyl,pipe,group,sign})=>{
 group(0,.049,0,0,()=>{
   box(0,0,0,.265,.079,.22,iron,'wear',.019);
   for(let z of [-.074,.074]){
     box(-.078,.062,z,.071,.059,.064,0x161e21,'plain',.018);
     box(-.078,.082,z,.076,.039,.069,0x3e4849,'plain',.015)
   }
   box(-.078,.083,0,.046,.034,.149,0x3e4849,'plain',.014);
   for(let i=0;i<3;i++)for(let j=0;j<4;j++)box(.014+i*.029,.043,-.018+j*.028,.024,.011,.022,steel,'plain',.004);
   sign(.041,.041,-.067,.137,.049,'EXT  409','#91af92','#223235',-Math.PI/2);
 },.136);
 const spiral=[[-.079,.122,.101]];
 for(let i=0;i<60;i++)spiral.push([-.087-i*.00254,.018+.009*Math.sin(i),.116+.009*Math.cos(i)]);
 spiral.push([-.244,.011,.022],[-.13,.034,-.022]);pipe(spiral,.003,iron)
});
add(off,'cooler','Breakroom cooler',({box,cyl,ring,sign})=>{
 box(0,.53,0,.443,1.046,.412,0xc6ceca,'wear',.033);
 box(0,.157,0,.456,.247,.423,iron,'wear',.015);
 box(0,.728,.185,.361,.415,.067,0x42545c,'plain',.019);
 box(0,.544,.241,.329,.041,.106,steel,'plain',.012);
 for(let i=-5;i<=5;i++)box(i*.027,.566,.251,.016,.004,.074,iron);
 for(let i of [-1,1]){
   cyl(i*.074,.837,.239,.019,.09,cream);
   box(i*.074,.871,.245,.053,.026,.093,i>0?0x3d89ae:0xbc452c,'plain',.009)
 }
 cyl(0,1.077,0,.162,.065,iron);
 cyl(0,1.165,0,.078,.132,0x43869d,.178);
 cyl(0,1.383,0,.178,.315,0x5295b7,.178,0,0,'plain',24);
 for(let j=0;j<4;j++)ring(0,1.254+j*.086,0,.177,.009,0x75afc7,Math.PI/2);
 cyl(0,1.553,0,.178,.029,0x76b4ce,.152);
 sign(0,.387,.208,.254,.092,'BROOK','#184c6b')
});
add(d,'pizza','Last slice',({box,cyl,group,art,pipe,ball,rnd})=>{
 box(0,.01,0,.477,.019,.466,0xaa7846,'wood');
 for(let i of [-1,1]){
   box(.238*i,.04,0,.009,.079,.471,0xc18d54);
   box(0,.04,.233*i,.481,.079,.008,0xc18d54)
 }
 group(0,.074,-.23,0,()=>{
   box(0,.235,0,.478,.472,.011,0xc6945b,'wear');
   art(0,.236,.006,.464,.454,'pizza',(g,r)=>{
     g.fillStyle='#d5995d';g.fillRect(0,0,256,256);g.strokeStyle=g.fillStyle='#9f3927';
     g.lineWidth=6;g.beginPath();g.arc(128,126,99,0,7);g.stroke();
     g.textAlign='center';g.font='900 46px Georgia';g.fillText('NICO’S',128,115,169);g.fillText('PIZZA',128,165);
     g.font='bold 16px Arial';g.fillText('SINCE  1975',128,192)
   })
 },-.332);
 art(0,.02,0,.452,.45,'grease',(g,r)=>{
   g.fillStyle='#d9b47e';g.fillRect(0,0,256,256);
   for(let i=0;i<240;i++){
     let a=r()*6.283,rad=Math.sqrt(r())*98;g.fillStyle='#98512222';g.beginPath();g.arc(128+rad*Math.cos(a),128+rad*Math.sin(a),r()*16,0,7);g.fill()
   }
 },-Math.PI/2);
 group(-.048,.021,.019,.413,()=>{
   for(let i=0;i<13;i++)box(0,.008,i*.014-.09,.015+i*.012,.016,.0141,0xebad44);
   for(let i=0;i<3;i++)cyl(i===0?0:i===1?.029:-.029,.019,i===0?-.021:.039,.018,.006,0xb84226);
   pipe([[-.08,.017,.081],[0,.017,.094],[.08,.017,.081]],.014,0xa8622e,true)
 });
 for(let i=0;i<17;i++)ball(.12+.059*rnd(),.023,rnd()*.211-.09,.006,.003,.004,0xaa5c31)
});
add(d,'soda','Discarded soda cans',({group,cyl,ring,sign},v)=>{
 const c=[0xc63b29,0x348c81,0xcd8532][v%3];
 for(let j=0;j<2;j++)group(j*.136,j?.039:.073,0,-.389,()=>{
   cyl(0,0,0,.039,.127,c,.039);
   for(let i of [-1,1]){
     cyl(0,i*.066,0,.034,.014,steel);ring(0,i*.073,0,.032,.002,0xd8d6c7,Math.PI/2)
   }
   cyl(0,.074,.015,.01,.002,iron);
   ring(0,.076,-.004,.007,.002,steel,Math.PI/2);
   sign(0,0,.0395,.054,.057,'POP',v===0?'#c83a25':v===1?'#247774':'#a56826')
 },j?Math.PI/2:0)
});
add(home,'chest','Reinforced steamer trunk',({box,cyl,pipe,sign},v)=>{
 const c=[0x496054,0x835133,0x476777][v%3];
 box(0,.191,0,.907,.382,.538,c,'wear',.022);
 box(0,.443,0,.927,.113,.549,c,'wear',.018);
 for(let j of [-1,1]){
   box(.284*j,.251,0,.062,.51,.56,0x5e3821,'wear',.011);
   for(let y of [.045,.365,.467])box(0,y,0,.925,.035,.559,brass,'wear',.011);
   for(let k of [-1,1]){
     box(j*.444,.249,k*.265,.042,.488,.043,brass,'wear',.009);
     for(let y of [.04,.347,.468])cyl(j*.44,y,k*.289,.012,.009,iron,.012,Math.PI/2)
   }
   box(j*.282,.366,.291,.089,.128,.018,brass,'wear',.011);
   box(j*.282,.379,.306,.044,.056,.019,iron);
   pipe([[j*.452,.248,-.103],[j*.516,.248,-.099],[j*.516,.248,.099],[j*.452,.248,.103]],.014,brass)
 }
 sign(0,.193,.271,.334,.115,'FIELD   07','#2f4339')
});
add('Field gear','parka','Trail parka on hook',({box,pipe,ball,cyl,group},v)=>{
 const c=[0xc15926,0x43675a,0xa9742c][v%3];
 box(0,.518,0,.535,.912,.212,c,'cloth',.097);
 for(let i=0;i<5;i++)box(0,.162+i*.155,.041,.542,.178,.186,c,'cloth',.081);
 box(0,.497,.142,.022,.803,.013,iron);
 for(let j of [-1,1]){
   group(.327*j,.572,.015,0,()=>{
     box(0,0,0,.184,.759,.185,c,'cloth',.086);
     box(0,-.363,0,.152,.072,.141,iron,'cloth',.033);
     box(0,.067,0,.19,.057,.189,cream,'plain',.027)
   },-.19,j*.176);
   box(j*.157,.264,.137,.17,.132,.054,c,'wear',.022,0,0,j*.124)
 }
 ball(0,1.014,0,.25,.251,.154,c,'cloth');
 ball(0,1.008,.082,.197,.191,.129,iron,'cloth');
 pipe([[0,1.165,0],[.092,1.273,0],[.032,1.361,0],[-.046,1.307,0]],.011,steel,true)
});
add('Field gear','rack','Wall peg rail',({box,cyl})=>{
 box(0,.092,0,1.205,.184,.067,0x8c542c,'wood',.014);
 for(let i=-2;i<=2;i++){
   cyl(i*.247,.101,.103,.019,.186,brass,.019,Math.PI/2);
   cyl(i*.247,.101,.193,.033,.019,brass,.033,Math.PI/2)
 }
});
add('Industrial','mop','Wringer & mop',({box,cyl,pipe,ball,ring,rnd,sign})=>{
 const c=0xe0a129;
 for(let i of [-1,1])for(let j of [-1,1]){
   cyl(i*.197,.054,j*.197,.054,.039,iron,.054,0,Math.PI/2);
   box(i*.197,.114,j*.197,.04,.101,.064,steel)
 }
 box(0,.169,0,.504,.083,.506,c,'wear',.022);
 for(let i of [-1,1]){
   box(.241*i,.334,0,.032,.327,.494,c,'wear',.011);
   box(0,.334,.241*i,.485,.327,.035,c,'wear',.011)
 }
 box(0,.329,0,.456,.027,.449,0x585e57);
 sign(0,.332,.261,.333,.176,'CAUTION','#d99c21','#23272a');
 box(.139,.532,0,.261,.221,.463,0xa56a25,'wear',.016);
 for(let j=0;j<7;j++)box(.138,.655,.053*j-.151,.207,.018,.024,iron);
 pipe([[.206,.56,.241],[.283,.924,.241],[.283,.924,.027]],.017,iron);
 pipe([[-.087,.379,0],[-.34,1.724,0]],.019,0xb5834d);
 for(let i=0;i<18;i++){
    let x=rnd()*.143-.203,z=rnd()*.281-.14;
    pipe([[-.091,.487,0],[x,.477,z*.6],[x-.034,.349,z]],.012,cream)
 }
});
add('Industrial','warning','Folding caution sign',({group,box,sign,pipe})=>{
 for(let j of [-1,1])group(0,.34,.092*j,j<0?Math.PI:0,()=>{
   box(0,-.016,0,.386,.477,.03,0xeead25,'wear',.014);
   for(let k of [-1,1])box(.162*k,0,0,.064,.693,.039,0xe5a42a,'wear',.014);
   box(0,.321,0,.36,.056,.046,0xe3a92c,'plain',.019);
   sign(0,.094,.017,.338,.164,'CAUTION','#f9bc25','#242423');
   sign(0,-.108,.017,.339,.203,'WET|FLOOR','#292927','#f9bc25')
 },-.254);
});
add(d,'bear','Mended teddy',({ball,cyl,box,group,pipe},v)=>{
 const c=[0xb37a45,0xc18d68,0x95684a][v%3];
 ball(0,.181,0,.126,.139,.103,c,'cloth');
 ball(0,.345,0,.139,.122,.109,c,'cloth');
 for(let i of [-1,1]){
   ball(i*.102,.429,0,.058,.056,.037,c,'cloth');
   ball(i*.104,.428,.022,.037,.036,.021,cream,'cloth');
   ball(i*.129,.188,.012,.046,.097,.053,c,'cloth',i*.47);
   ball(i*.092,.077,.078,.066,.079,.093,c,'cloth');
   ball(i*.092,.079,.146,.048,.052,.032,cream);
   ball(i*.053,.368,.1,.013,.013,.009,iron);
   box(i*.033,.243,.109,.069,.042,.037,0xa43126,'cloth',.016,0,0,i*.27)
 }
 ball(0,.312,.092,.067,.05,.041,cream,'cloth');ball(0,.331,.133,.023,.014,.012,iron);
 pipe([[0,.324,.133],[0,.296,.133],[.019,.303,.133]],.002,iron)
});
})();

(()=>{
const {add}=Lab03,iron=0x263036,silver=0x97a4a7,ivory=0xeddebd,leather=0x783f28,brass=0xba8d4a;
add('Furniture','television','Woodgrain television',({box,cyl,art,pipe,group},v)=>{
 for(let k of [-1,1]){
   box(.27*k,.041,0,.068,.082,.342,iron);
   pipe([[.056*k,.623,-.081],[.253*k,.955,-.084]],.006,silver);
   cyl(.253*k,.957,-.084,.009,.023,iron)
 }
 box(0,.348,0,.764,.556,.465,leather,'wood',.035);
 box(0,.348,.23,.731,.513,.058,iron,'wear',.023);
 box(-.064,.351,.248,.571,.465,.085,silver,'wear',.039);
 box(-.064,.351,.282,.532,.427,.067,0x132029,'plain',.033);
 art(-.064,.354,.316,.474,.372,'tv'+v,(g,r)=>{
   const bars=['#ced6d1','#dbc94f','#549caa','#5cb173','#a34577','#c85547','#374486'];
   for(let i=0;i<7;i++){g.fillStyle=bars[i];g.fillRect(i*37,0,37,256)}
   g.fillStyle='#1c2830';g.fillRect(0,91,256,87);
   g.textAlign='center';g.font='bold 31px Arial';g.fillStyle='#f4ddaf';
   g.fillText(['STAND BY','NO SIGNAL','ALERT  04'][v%3],128,131);g.font='17px Consolas';
   g.fillText(['EMERGENCY RELAY','CHECK ANTENNA','SHELTER INSIDE'][v%3],128,159);
   for(let i=0;i<256;i+=4){g.fillStyle='#050d192e';g.fillRect(0,i,256,2)}
   for(let j=0;j<300;j++){g.fillStyle='#ffeec733';g.fillRect(r()*256,r()*256,r()*11,1)}
 },0,0,true);
 for(let i=0;i<2;i++){
   cyl(.283,.513-i*.129,.296,.054,.074,silver,.051,Math.PI/2);
   box(.282,.513-i*.129,.338,.018,.083,.012,iron,'plain',.004,0,0,i*.827)
 }
 for(let j=0;j<8;j++)box(.281,.134+j*.021,.262,.104,.009,.011,0x555a56);
 for(let i=-9;i<=9;i++)box(i*.031,.491,-.234,.012,.138,.013,iron);
 pipe([[.104,.159,-.233],[.104,.062,-.284],[-.177,.014,-.254],[-.324,.01,-.192]],.008,iron,true)
});
add('Belongings','case','Travel suitcase',({box,group,cyl,pipe,sign},v)=>{
 const c=[0x905435,0x426b6c,0x933931][v%3];
 box(0,.347,0,.889,.589,.312,c,'wear',.051);
 box(0,.347,0,.893,.596,.032,leather,'plain',.015);
 for(let k of [-1,1]){
   box(k*.243,.349,0,.055,.594,.333,0x522d25,'wear',.016);
   box(k*.243,.448,.17,.076,.091,.017,brass,'wear',.007);
   box(k*.243,.448,.183,.043,.052,.009,leather);
   for(let y of [.103,.591])for(let j of [-1,1])box(k*.399,y,j*.113,.093,.104,.092,brass,'wear',.036);
   for(let j of [-1,1])cyl(.346*k,.041,.092*j,.043,.046,iron,.043,0,Math.PI/2)
 }
 pipe([[-.109,.636,0],[-.092,.728,0],[.092,.728,0],[.109,.636,0]],.021,leather,true);
 group(.031,.319,.158,0,()=>sign(0,0,0,.289,.126,'BROOK   24','#1e4349'),0,-.182);
 group(-.338,.443,.158,0,()=>sign(0,0,0,.109,.106,'E • 7','#e8c283','#712520'),0,.271);
 pipe([[.096,.701,0],[.123,.648,.136],[.156,.566,.174]],.004,ivory);
 box(.156,.517,.175,.063,.124,.012,ivory,'wear',.006,0,0,.217)
});
add('Office','headset','Operator headset',({pipe,cyl,ring,box,ball},v)=>{
 const c=[0xd9892e,0x559b96,0xbd5335][v%3];
 const arc=[[-.128,.052,0],[-.129,.056,-.123],[0,.057,-.211],[.129,.056,-.123],[.128,.052,0]];
 pipe(arc,.012,iron,true);pipe([[-.106,.057,-.166],[0,.058,-.21],[.106,.057,-.166]],.019,iron,true);
 for(let k of [-1,1]){
   cyl(.108*k,.063,0,.064,.055,iron,.064,0,Math.PI/2);
   cyl(.137*k,.063,0,.049,.009,c,.049,0,Math.PI/2);
   ring(.082*k,.063,0,.044,.013,0x16191b,0,Math.PI/2)
 }
 pipe([[-.144,.065,0],[-.123,.053,.146],[-.032,.056,.149]],.005,silver,true);
 ball(-.03,.056,.149,.024,.012,.012,iron);
 pipe([[.129,.014,0],[.17,.004,.074],[.199,.004,.022],[.152,.005,-.191],[.273,.005,-.204]],.003,iron,true)
});
add('Industrial','reel','Extension cable drum',({cyl,pipe,ring,box,group},v)=>{
 const c=[0xcc5b22,0xc78e30,0x4a8175][v%3];
 for(let k of [-1,1]){
   pipe([[.226*k,.019,.129],[.217*k,.019,-.166],[.131*k,.481,-.111],[.068*k,.531,-.072]],.016,iron);
   cyl(0,.259,.099*k,.217,.026,iron,.217,Math.PI/2,0,'wear',28)
 }
 pipe([[-.081,.531,-.072],[.081,.531,-.072]],.026,c);
 for(let j=0;j<8;j++)ring(0,.259,-.079+j*.022,.181,.012,c);
 cyl(0,.259,.12,.159,.021,c,.159,Math.PI/2,0,'wear',24);
 for(let i of [-1,1])for(let k of [-1,1]){
   cyl(.064*i,.259+k*.062,.141,.046,.023,iron,.046,Math.PI/2);
   for(let j of [-1,1])box(.064*i+.014*j,.261+k*.062,.155,.007,.021,.007,silver)
 }
 pipe([[.149,.17,0],[.214,.039,0],[.351,.014,.016],[.399,.014,.209],[.222,.014,.318]],.012,c,true);
 box(.21,.022,.32,.071,.039,.043,iron,'plain',.016,-.12)
});
})();

export {Lab03}
