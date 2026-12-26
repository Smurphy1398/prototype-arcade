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
