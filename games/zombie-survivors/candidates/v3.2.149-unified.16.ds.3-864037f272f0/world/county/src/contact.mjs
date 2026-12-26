// View-space contact shading. Sample locations measured in metres, depth edges rejected.
export function contactPass(T,renderer,camera){
 const target=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 target.texture.encoding=T.sRGBEncoding;
 target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
 const second=target.clone();second.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
 const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const step={value:new T.Vector2()},u={value:1};
 const mat=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{
  frame:{value:target.texture},zmap:{value:target.depthTexture},pixel:step,activePass:u,inv:{value:camera.projectionMatrixInverse}
 },vertexShader:`varying vec2 coord;
 void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 coord;
 uniform sampler2D frame,zmap;
 uniform vec2 pixel;
 uniform mat4 inv;
 uniform float activePass;
 vec3 point(vec2 uv){
  vec4 p=inv*vec4(uv*2.-1.,texture2D(zmap,uv).r*2.-1.,1.);
  return p.xyz/p.w;
 }
 vec3 least(vec3 a,vec3 b){return dot(a,a)<dot(b,b)?a:b;}
 float ao(vec2 uv,vec3 p){
  vec2 e=vec2(pixel.x,0.),f=vec2(0.,pixel.y);
  vec3 right=least(point(uv+e)-p,p-point(uv-e)),up=least(point(uv+f)-p,p-point(uv-f));
  vec3 n=normalize(cross(right,up));
  float scale=clamp(.48/(-p.z*inv[1].y),.003,.32);
  float sum=0.;
  float spin=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))*6.283;
  vec2 d=vec2(cos(spin),sin(spin));
  for(int i=0;i<24;i++){
   float t=(float(i)+.5)/24.;
   vec2 offset=d*(2.1*pixel+scale*t*t*vec2(pixel.x/pixel.y,1.));
   vec3 v=point(uv+offset)-p;float dist=length(v);
   float horizon=max(0.,(dot(n,v)-.025)/max(.0001,dist)-.105);
   sum+=smoothstep(.048,.17,dist)*horizon*(1.-smoothstep(.02,1.08,dist));
   d=mat2(-.73737,-.67549,.67549,-.73737)*d;
  }
  return exp(-sum*.144);
 }
 void main(){
  vec3 rgb=texture2D(frame,coord).rgb;
  vec3 p=point(coord);
  if(activePass>.5){
   if(p.z> -40.){
     float openSnow=smoothstep(.14,.39,rgb.b)*(1.-smoothstep(.07,.20,abs(rgb.r-rgb.b)));
     rgb*=mix(1.,ao(coord,p),(1.-smoothstep(22.,40.,-p.z))*(1.-.92*openSnow));
   }
   vec3 bloom=vec3(0.);
   for(int i=0;i<12;i++){
    float a=float(i)*2.4;
    vec3 q=texture2D(frame,coord+vec2(cos(a),sin(a))*pixel*(float(i)*1.25+1.)).rgb;
    bloom+=q*smoothstep(.83,1.,q.r)*smoothstep(.16,.42,q.r-q.b);
   }
   rgb+=bloom*.017;
   rgb=clamp((rgb-.36)*1.10+.329,0.,1.);
   rgb=mix(rgb,vec3(dot(rgb,vec3(.25,.6,.15))),.095);
   rgb+=vec3(.023,.038,.042)*(1.-smoothstep(.03,.34,rgb.r));
   vec2 v=coord-.5;
   rgb*=1.-.37*dot(v,v);
  }
  gl_FragColor=vec4(rgb,1.);
 }`});
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),mat));
 const run=(scene,after,reuse=false)=>{
  const layer=after?second:target;
  mat.uniforms.frame.value=layer.texture;mat.uniforms.zmap.value=layer.depthTexture;
  const w=renderer.domElement.width,h=renderer.domElement.height;
  if(w!==target.width||h!==target.height){
   target.setSize(w,h);second.setSize(w,h);step.value.set(1/w,1/h);
  }
  u.value=+after;
  if(!reuse){
   renderer.setRenderTarget(layer);renderer.render(scene,camera);
   run.lastScene={...renderer.info.render};
  }
  renderer.setRenderTarget(null);renderer.render(screen,ortho);
 }
 return run;
}
