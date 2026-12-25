// Each near infected has six articulated draw groups. Mesh buffers and materials are shared by outfit.
export class InfectedModels{
 constructor(kit){
  this.kit=kit;this.T=kit.T;this.library=new Map();this.material=new this.T.MeshLambertMaterial({vertexColors:true});
 }
 build(kind){
  if(this.library.has(kind))return this.library.get(kind);
  const T=this.T,kit=this.kit,parts={},coat=kind==='worker'?'#877e50':kind==='ranger'?'#506858':'#796979';
  const dark=kind==='worker'?'#66694d':kind==='ranger'?'#43584e':'#594f61',skin='#a7aaa0',pants=kind==='worker'?'#485764':'#515c68';
  const particle=new T.Object3D(),pos=new T.Vector3(),normal=new T.Vector3(),normMat=new T.Matrix3(),colour=new T.Color();
  function add(group,type,x,y,z,w,h,d,col,rx=0,ry=0,rz=0){
   const bucket=parts[group]||=( {p:[],n:[],c:[]} );particle.position.set(x,y,z);particle.rotation.set(rx,ry,rz);particle.scale.set(w,h,d);particle.updateMatrix();normMat.getNormalMatrix(particle.matrix);
   colour.set(col).convertSRGBToLinear();const g=kit.geos[type],pp=g.attributes.position,nn=g.attributes.normal,ix=g.index;
   const count=ix?ix.count:pp.count;for(let i=0;i<count;i++){const j=ix?ix.getX(i):i;pos.fromBufferAttribute(pp,j).applyMatrix4(particle.matrix);
    normal.fromBufferAttribute(nn,j).applyMatrix3(normMat).normalize();bucket.p.push(pos.x,pos.y,pos.z);bucket.n.push(normal.x,normal.y,normal.z);bucket.c.push(colour.r,colour.g,colour.b)}
  }
  add('body','soft',0,1.03,-.018,.55,.74,.39,coat,.13);
  add('body','soft',0,.75,-.02,.44,.27,.34,pants);add('body','box',0,.985,.185,.029,.43,.020,'#a5987b',.10);
  for(const s of [-1,1]){add('body','box',s*.155,.934,.169,.105,.109,.035,dark);add('body','soft',s*.15,1.31,.077,.23,.11,.18,dark,0,0,s*.3)}
  if(kind==='worker'){
   for(const s of [-1,1])add('body','box',s*.157,1.075,.156,.054,.47,.035,'#cfbd7c',.11,0,s*.10);
   add('body','box',0,.961,.18,.45,.044,.033,'#b8b68b');
  }else if(kind==='town'){
   add('body','soft',0,1.34,.03,.40,.15,.37,'#995e57');add('body','box',.135,1.16,.19,.11,.33,.045,'#a56d63',0,0,.12);
  }else add('body','box',-.146,1.17,.196,.087,.091,.022,'#a8945d');
  add('head','soft',0,.13,.019,.31,.40,.305,skin,.075);
  add('head','soft',0,.03,.105,.24,.17,.20,'#989a8c',.08);
  add('head','soft',0,.147,.162,.071,.096,.073,'#b3afa0');add('head','box',.014,.055,.172,.10,.018,.020,'#756f65',0,0,-.12);
  for(const s of [-1,1]){add('head','soft',s*.079,.173,.14,.084,.043,.048,'#818579');add('head','box',s*.074,.174,.165,.031,.019,.013,'#4b504e');
   add('head','soft',s*.15,.128,0,.043,.085,.047,'#a4a08c')}
  if(kind==='worker'){add('head','soft',0,.287,0,.35,.18,.35,'#b59c56');add('head','round',0,.241,.019,.39,.026,.38,'#a68b4b')}
  else if(kind==='ranger'){add('head','soft',0,.285,-.012,.32,.17,.33,'#506654');add('head','box',0,.247,.121,.32,.035,.24,'#4c604f')}
  else{add('head','soft',0,.278,-.013,.325,.18,.32,'#73626f');add('head','round',0,.23,0,.328,.057,.304,'#8b747c');add('head','soft',.015,.365,-.01,.081,.084,.080,'#93818b')}
  for(const s of [-1,1]){
   const arm=s<0?'la':'ra',leg=s<0?'ll':'rl';
   add(arm,'soft',0,-.15,0,.17,.38,.20,coat,-.09);
   add(arm,'soft',0,-.34,.065,.15,.24,.17,dark,-.31);add(arm,'round',0,-.413,.108,.14,.068,.15,'#677269',-.25);
   add(arm,'soft',0,-.484,.148,.132,.152,.135,skin,-.29);
   add(leg,'soft',0,-.19,-.01,.22,.47,.238,pants);add(leg,'soft',0,-.47,.007,.17,.33,.185,'#4d5a63');
   add(leg,'soft',0,-.618,.058,.207,.16,.302,'#484d4c');add(leg,'box',0,-.68,.071,.20,.037,.29,'#383f40');
  }
  const make=({p,n,c})=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeBoundingSphere();return g};
  const geos=Object.fromEntries(Object.entries(parts).map(([k,v])=>[k,make(v)]));
  const far={p:[],n:[],c:[]};
  for(const [id,b] of Object.entries(parts)){const [ox,oy,oz]=id==='head'?[0,1.39,.04]:id==='la'?[-.26,1.25,.015]:id==='ra'?[.26,1.25,.015]:id==='ll'?[-.127,.71,0]:id==='rl'?[.127,.71,0]:[0,0,0];
   for(let i=0;i<b.p.length;i+=3)far.p.push(b.p[i]+ox,b.p[i+1]+oy,b.p[i+2]+oz);far.n.push(...b.n);far.c.push(...b.c)}
  geos.far=make(far);this.library.set(kind,geos);return geos;
 }
 actor(kind){
  const T=this.T,g=this.build(kind),group=new T.Group(),close=new T.Group();group.add(close);
  const mesh=(id,x=0,y=0,z=0)=>{const m=new T.Mesh(g[id],this.material);m.position.set(x,y,z);close.add(m);return m};
  const torso=mesh('body'),head=mesh('head',0,1.39,.04),arms=[mesh('la',-.26,1.25,.015),mesh('ra',.26,1.25,.015)],legs=[mesh('ll',-.127,.71,0),mesh('rl',.127,.71,0)];
  const far=new T.Mesh(g.far,this.material);group.add(far);return {group,torso,head,arms,legs,close,far};
 }
}