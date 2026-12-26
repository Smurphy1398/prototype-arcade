import {chain} from './weather.mjs'

// Per-instance classification travels with the original culled boxes. Bind
// the actual parcel bounds, material tags and local datum once per vertex.
const transfer=`
 varying vec4 lwLot,lwData,lwPaint,lwDado,lwEntry;
 varying vec3 lwTags;
`
const lookup=`
 #ifdef USE_INSTANCING
 vec2 lwCell=(floor(instanceMatrix[3].xz)+256.5)/512.;
 float lwId=texture2D(lwParcels,lwCell).r;
 float lwU=(lwId+.5)/512.;
 lwLot=texture2D(lwParcels,vec2(lwU,.5/512.));
 lwData=texture2D(lwParcels,vec2(lwU,1.5/512.));
 lwPaint=texture2D(lwParcels,vec2(lwU,2.5/512.));
 lwDado=texture2D(lwParcels,vec2(lwU,3.5/512.));
 vec3 wallColor=texture2D(lwParcels,vec2(lwU,4.5/512.)).rgb;
 lwEntry=texture2D(lwParcels,vec2(lwU,5.5/512.));
 vec3 roofColor=texture2D(lwParcels,vec2(lwU,6.5/512.)).rgb;
 lwTags=vec3(lwId,distance(wallColor,instanceColor),distance(roofColor,instanceColor));
 #endif
`
const common=`
 uniform sampler2D lwLight;
 float lwRand(vec2 p){
   vec3 f=fract(p.xyx*vec3(.1031,.11369,.13787));
   f+=dot(f,f.yzx+19.19);
   return fract((f.x+f.y)*f.z);
 }
 float lwGap(vec2 p,vec2 width){
   vec2 ab=abs(fract(p)-.5);
   vec2 aa=min(fwidth(p)*.64,vec2(.18))+.001;
   vec2 mask=smoothstep(.5-width-aa,.5-width+aa,ab);
   return max(mask.x,mask.y);
 }
 vec3 lwMasonry(vec2 p,vec3 base,bool stone){
   vec2 cell=p/(stone?vec2(.62,.315):vec2(.405,.21));
   cell.x+=mod(floor(cell.y),2.)*.5;
   float tile=lwRand(floor(cell));
   vec3 rock=texture2D(gneiss,p*.46+tile*.33).rgb;
   float mortar=lwGap(cell,stone?vec2(.016,.026):vec2(.022,.042));
   float lip=lwGap(cell-vec2(.012,.04),vec2(.019,.056));
   vec3 body=base*(.57+.32*tile+.53*rock.r)*mix(1.,.65,lip);
   body+=vec3(.062,.042,.029)*(tile-.5);
   return mix(body,stone?vec3(.29,.264,.217):vec3(.62,.565,.48),mortar*.86);
 }
 vec3 lwWood(vec2 p,float style,vec3 paint,float y){
   bool upright=style==5.;
   vec2 uv=(upright?p.yx:p)/vec2(4.8,style==4.?2.4:2.08);
   float pitch=style==3.?.37:style==4.?.30:style==5.?.19:.26;
   float board=(upright?p.x:y)/pitch;
   float id=floor(board);
   uv.x+=floor(uv.y)*.38197;
   vec3 grain=texture2D(cedar,uv).rgb;
   float fibre=texture2D(cedarNR,uv).g-.5;
   vec2 shingle=vec2(p.x*3.5+floor(board)*.419,board);
   float t=lwRand(vec2(id,style==3.?floor(shingle.x):0.));
   float join=lwGap(shingle,vec2(.011,.028));
   float seam=smoothstep(.85,1.,fract(board));
   float patina=texture2D(gneiss,p*vec2(.25,.086)).r;
   float stripped=smoothstep(.53,.83,patina+.34*fibre+.19*t);
   vec3 old=mix(grain*.79,vec3(.49,.427,.343),.28);
   vec3 timber=mix(paint,old,(style>=4.?.45:.08)+.35*stripped);
   return timber*(.65+grain.r*.57+fibre*.74+.17*t)*(1.-.21*seam-(style==3.?.24*join:0.));
 }
 vec3 lwFloor(vec2 p,float kind,float seed){
   vec3 grit=texture2D(gneiss,p*.59).rgb;
   if(kind<2.5){
     vec2 uv=(mod(seed,2.)>.5?p.xy:p.yx)/vec2(4.8,2.34);
     uv.x+=floor(uv.y)*.38197;
     vec3 board=texture2D(oak,uv).rgb;
     vec2 nr=texture2D(oakNR,uv).rg-.5;
     vec3 stain=kind<.5?vec3(.96,.859,.76):kind<1.5?vec3(1.15,1.15,1.04):vec3(.83,.94,1.03);
     return board*stain*(.9+dot(nr,vec2(-.54,.87))+.19*grit.r);
   }
   vec2 cell=p/(kind==5.?1.48:kind==6.?.77:kind==4.?.455:.50);
   float alt=mod(floor(cell.x)+floor(cell.y),2.);
   float wear=lwRand(floor(cell));
   vec3 tile=kind==6.?mix(vec3(.78,.684,.534),vec3(.44,.397,.337),alt):
     kind==5.?vec3(.47,.468,.426):kind==4.?mix(vec3(.84,.766,.628),vec3(.175,.215,.19),alt):
     mix(vec3(.7,.656,.551),vec3(.526,.588,.558),alt);
   tile*=.70+.18*wear+.42*grit.r;
   if(kind==6.)tile+=.095*sin(cell.y*3.+cell.x*2.+grit.g*7.);
   return tile*(1.-.48*lwGap(cell,vec2(kind==5.?.003:.012)));
 }
`
const boards=`
 float lwLamp=0.;
 if(refined>.5&&lwTags.x<.5&&abs(lbP.x)<22.){
  bool plank=distance(lbC,vec3(.423,.397,.328))<.009;
  bool rail=distance(lbC,vec3(.212,.175,.120))<.009||distance(lbC,vec3(.262,.117,.085))<.009;
  if(plank||rail){
   vec2 uv=(plank?lbP.zx:lbP.xy)/vec2(4.8,1.08);
   float board=lwRand(vec2(floor(lbP.x/.43),floor(lbP.z/18.)));
   if(plank)uv.x+=board;
   vec3 timber=texture2D(fir,uv).rgb;
   vec3 ice=texture2D(windpack,lbP.xz*.28).rgb;
   float frozen=smoothstep(.72,.89,ice.g+.12*texture2D(gneiss,uv*.83).r);
   vec3 wet=timber*(plank?vec3(.90,.964,.939):vec3(.86,.642,.48));
   diffuseColor.rgb=mix(wet,ice,plank?(.058+.25*frozen):.032)*(.77+.24*board);
  }
 }
 if(refined>.5&&lwTags.x>.5&&lwData.z>.5){
  vec3 N=normalize(lbN);
  vec2 p=lbP.xz-lwLot.xy,edge=lwLot.zw-abs(p);
  float ground=lwData.x,dy=lbP.y-ground,style=floor(lwData.z+.5);
  bool lateral=abs(N.x)>.62;
  vec2 st=vec2(lateral?lbP.z:lbP.x,lbP.y);
  bool inner=min(edge.x,edge.y)>-.035;
  float storey=lwDado.w,level=0.;
  if(abs(lwPaint.w)>.5){
    if(p.x*lwPaint.w<6.45-lwLot.z)level=dy>1.54?1.8:-1.8;
  }else if(dy<-.24)level=-3.06;
  else if(lwData.y>5.8&&dy>=storey-.09)level=storey;
  float ht=dy-level;
  float face=floor(lwTags.x+.5);
  vec2 atlas=(vec2(mod(face,8.),floor(face*.125))+.5+clamp(p/lwLot.zw,-1.,1.)*.46875)*.125;
  vec3 layers=texture2D(lwLight,atlas).rgb;
  float pool=level<0.?layers.r:level>0.?layers.b:layers.g;
  float warmth=max(0.,pool-.46);
  float contact=min(1.,pool*2.24);
  vec3 grain=texture2D(gneiss,st*.42).rgb;
  bool deck=distance(lbC,vec3(.337,.231,.138))<.009;
  bool plaster=distance(lbC,vec3(.552,.491,.402))<.012||distance(lbC,vec3(.287,.301,.274))<.014;
  bool shell=lwTags.y<.009;
  bool roof=lwTags.z<.009;
  bool basement=level<-.01;
  bool slab=deck&&N.y>.66;
  bool overhead=(roof||deck)&&N.y<-.62;
  bool riser=distance(lbC,vec3(.386,.262,.165))<.012;
  vec3 dado=lwDado.rgb,paint=lwPaint.rgb;
  vec3 color=diffuseColor.rgb;
  if(slab){
    float floorKind=basement&&level< -2.?5.:floor(lwData.w+.5);
    if(inner)color=lwFloor(p,floorKind,face+2.*level);
    else color=mix(texture2D(cedar,lbP.xz/vec2(4.8,2.4)).rgb,texture2D(windpack,lbP.xz*.33).rgb,.36);
    color*=.54+.46*contact;
    color*=.68+.32*smoothstep(.09,.73,min(edge.x,edge.y));
  }else if(overhead){
    vec2 uv=(abs(N.y)>.99?lbP.xz:lbP.xz+lbP.y*.17);
    color=mix(vec3(.55,.492,.391),dado,.16)*(.78+.42*texture2D(gneiss,uv*.41).r);
    if(lwEntry.w>.5)color*=1.-.23*lwGap(uv/vec2(1.2,.6),vec2(.012));
    else color*=.87+.34*texture2D(fir,uv/vec2(4.8,1.08)).r;
  }else if(roof&&N.y>.65){
    color=texture2D(windpack,lbP.xz*.238).rgb*vec3(.93,.95,.97);
  }else if((shell||plaster)&&abs(N.y)<.6){
    vec2 wall=vec2(st.x,dy);
    if(inner||plaster){
      vec3 lime=mix(vec3(.82,.731,.587),dado,.16+.22*mod(face,3.)*.5);
      lime*=.81+.39*grain.r;
      if(lwEntry.w<.5&&style<=3.1&&mod(face,4.)>.75){
       vec2 repeated=st*vec2(6.,3.2);
       repeated.x+=floor(repeated.y)*.5;
       vec2 v=fract(repeated)-.5;
       float flower=abs(v.x)+abs(v.y)*1.67;
       lime*=.975+.025*cos(st.x*64.)-.14*(1.-smoothstep(.085,.136,abs(flower-.23)));
      }
      vec3 base=dado*(.64+.72*texture2D(fir,st.yx/vec2(3.6,1.2)).r);
      if(style==7.||style==6.)base*=1.-.31*lwGap(st/vec2(.31,.1575),vec2(.01,.017));
      else base*=1.-.24*lwGap(st/vec2(.152,5.),vec2(.022,0.));
      if(style==4.||style==5.)lime=mix(lime,lwWood(wall,4.,paint,dy),.57);
      color=ht<1.045?base:lime;
      if(ht<.14||abs(ht-1.045)<.047)color=mix(dado,vec3(.55,.4,.25),.37)*(.72+.32*grain.g);
      if(abs(ht-1.079)<.009||abs(ht-.125)<.008)color+=.17;
      if(level< -2.)color=lwMasonry(st,vec3(.554,.521,.446),true);
      color*=.58+.42*smoothstep(.0,.45,ht);
      color*=.74+.26*smoothstep(.03,.74,min(ground+lwData.y-lbP.y,storey-ht));
    }else{
      if(style==2.||style==8.)color=lwMasonry(wall,paint,style==8.);
      else if(style==6.||style==7.){
        float seam=cos(st.x*(style==6.?44.:8.));
        color=paint*(.79+.32*grain.r+.083*seam);
        if(style==7.)color*=1.-.21*lwGap(wall/vec2(1.22,.62),vec2(.006,.011));
        if(dy<.84)color=dado*(.81+.31*grain.r+.055*seam);
      }else color=lwWood(st,style,paint,dy);
      if(dy<.41)color=lwMasonry(wall,vec3(.428,.398,.345),true);
      color*=.68+.32*smoothstep(0.,.68,dy+.2*grain.r);
      color*=.57+.43*smoothstep(.0,.70,lwData.y-dy);
      float wash=local(lbP,vec3(lwEntry.x,lwEntry.z+2.35,lwEntry.y),.69);
      color*=vec3(.90,.91,.92)+vec3(1.48,.63,.165)*wash;
      vec3 delta=lbP-vec3(lwEntry.x,lwEntry.z+1.97,lwEntry.y);
      float fall=length(vec2(length(delta.xz)-(lwEntry.w>.5?1.278:1.02),delta.y*.82));
      lwLamp=(1.-smoothstep(.0,1.24,fall))*.45*(.46+grain.g);
    }
  }else if(riser){
    color=texture2D(fir,(abs(N.y)>.5?lbP.xz:st)/vec2(4.8,1.08)).rgb*vec3(.91,.76,.635);
  }else if(inner){
    // Keep the host's object colours but let very dark casework catch the light.
    color=mix(color,sqrt(max(lbC,vec3(.001))),.37);
    if(lbC.r>lbC.g*1.2&&lbC.g>lbC.b*1.14)color*=.77+.53*texture2D(fir,st/vec2(3.4,1.2)).r;
  }
  if(inner&&dy<lwData.y+.07){
    float reflected=.88+.12*contact;
    color*=reflected*(vec3(1.16,1.106,1.044)+vec3(2.42,1.23,.42)*warmth);
    color+=vec3(.18,.089,.028)*warmth;
    lwLamp+=warmth*(slab?.56:.74);
  }
  diffuseColor.rgb=max(color,vec3(.001));
 }
`
export function cladding(c,parcels,light,tex){
 const kit=c.host.county.kit,done=new Set()
 for(const {mesh,mode} of kit.batches){
  const m=mesh.material
  if((mesh.geometry!==kit.geos.box&&mode!=='interior:solid')||!m.isMeshLambertMaterial||done.has(m))continue
  if(!m.customProgramCacheKey().includes('lab08-boards'))continue
  done.add(m)
  chain(c,m,'walls',s=>{
   s.uniforms.lwParcels={value:parcels};s.uniforms.lwLight={value:light}
   s.vertexShader='uniform sampler2D lwParcels;\n'+transfer+s.vertexShader.replace('#include <project_vertex>',lookup+'\n#include <project_vertex>')
   s.fragmentShader=transfer+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(.262,.116,.036)*lwLamp;').replace("void main() {",common+"void main() {").replace('#include <alphatest_fragment>',boards+'\n#include <alphatest_fragment>')
  })
 }
 c.notes.push(['parcel finishes',done.size])
}



