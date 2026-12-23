const {gsap}=Studio,states=new WeakMap();
let rain=false,sound=false,gpu=false,redraw=()=>{},zoom=1;
const vert=`
uniform float twist[14],shift[14],lean,flick;
varying vec3 N,P;
void main(){
 P=position;
 float y=-P.y;
 float h=clamp((y-.15)*16.+max(0.,abs(P.x)-.23)*16.,0.,12.999);
 int j=int(h);
 float r=mix(twist[j],twist[j+1],fract(h));
 mat2 rot=mat2(cos(r),-sin(r),sin(r),cos(r));
 vec3 pt=P,n=normal;
 pt.xz=rot*pt.xz;n.xz=rot*n.xz;
 float cuff=smoothstep(.19,.31,abs(P.x))*smoothstep(.21,.71,y);
 pt.x+=mix(shift[j],shift[j+1],fract(h))+lean*y+flick*cuff*.032;
 pt.z+=flick*.008*sin(P.x*20.+y*9.)*smoothstep(.23,.98,y);
 pt.y+=cuff*.017*flick*sign(P.x);
 N=normalMatrix*n;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);
}`;
const frag=`
varying vec3 N,P;
uniform vec3 dye;
uniform float wet,clock,part,style;
float hash(vec2 h){return fract(sin(dot(h,vec2(37.17,83.71)))*13758.5453);}
float spot(vec2 u,float r){return 1.-smoothstep(r-.009,r+.009,length(u));}
float soft(float v,float s){return exp(-v*v*s);}
void main(){
 vec3 n=normalize(N);
 if(n.z<0.)n=-n;
 float y=-P.y;
 vec3 paint=dye;
 vec2 uv=vec2(atan(P.x,P.z)*.191,y);
 if(part==8.){
   float t=clamp((y-.197)/.555,0.,1.);
   uv.x=atan(P.x-sign(P.x)*(.151+.174*t+.018*sin(3.14159*t)),P.z-.018-.022*t)*.084;
 }
 if(style==4.)paint=mix(paint,vec3(1.,.91,.81),smoothstep(-.05,.05,sin(y*54.+sin(P.x*28.)*.14+P.z*2.4)));
 if(style==3.){
   vec2 st=uv*vec2(6.66,6.);
   st.x+=.5*mod(floor(st.y),2.);
   vec2 a=fract(st)-.5,eye=vec2(abs(a.x)-.104,a.y+.108);
   vec3 ink=vec3(.17,.21,.06);
   paint=mix(paint,ink,max(spot(a*vec2(.88,1.15),.164),spot(eye,.071)));
   paint=mix(paint,vec3(.65,.77,.28),max(spot(a*vec2(.88,1.15),.15),spot(eye,.059)));
   paint=mix(paint,vec3(1.),spot(eye,.046));paint=mix(paint,ink,spot(eye,.026));
   if(abs(a.x)<.075&&abs(a.y-.063+4.*a.x*a.x)<.009)paint=ink;
 }
 if(part==1.)paint=vec3(.17,.105,.091);
 if(part==2.)paint*=.95;
 if(part==3.)paint*=.55;
 if(part==5.)paint=vec3(.79,.52,.14);
 if(part==6.)paint=vec3(1.,.94,.79);
 if(part==7.)paint*=.46;
 float drops=0.,highlight=0.;
 if(wet>0.&&part!=1.){
  for(int k=0;k<2;k++){
   float f=float(k);
   vec2 water=vec2(P.x+.45*P.z,y);
   if(part==8.)water.x=uv.x;
   vec2 grid=water*vec2(25.+f*30.,18.+f*28.);
   float lane=hash(vec2(floor(grid.x),f+1.));
   grid.y-=clock*(.29+lane*1.8)*(1.-f*.86);
   vec2 cell=floor(grid);
   float seed=hash(cell);
   vec2 a=fract(grid)-vec2(.25+.48*seed,.25+.5*hash(cell.yx));
   a.y*=1.4;
   float size=.071+seed*.103;
   float d=length(a)/size;
   float drop=(1.-smoothstep(.79,1.,d))*step(.41,seed)*wet;
   drops+=drop;highlight+=drop*soft(length(a/size+vec2(.27,.35)),11.);
   n=normalize(n+vec3(a/size,.13)*drop*.62);
  }
 }
 float key=max(0.,dot(n,normalize(vec3(-.6,.84,1.))));
 float fill=max(0.,dot(n,normalize(vec3(.95,.31,.44))));
 vec3 refl=reflect(vec3(0.,0.,-1.),n);
 float shine=(soft(refl.x+.66,24.)*soft(refl.y-.27,2.2)*.34+soft(refl.x-.79,65.)*soft(refl.y-.05,2.)*.21)*smoothstep(-.25,.36,refl.z)+pow(max(0.,refl.y),15.)*.22;
 float rim=pow(max(0.,1.-n.z),3.);
 float ao=1.;
 if(part==0.){
   ao-=.19*soft(y-.286,440.)*soft(P.x,36.);
   ao-=.15*soft(abs(P.x)-.185,550.)*soft(y-.48,16.);
   ao-=.19*soft(y-.687,4500.)*soft(abs(P.x)-.14,600.)*step(.04,P.z);
 }
 vec3 col=paint*(.58+.48*key+.16*fill)*ao;
 col+=vec3(1.,.99,.94)*(shine*(.84+wet*.56)+.15*rim+(hash(floor(P.xy*1650.+P.z*100.))-.5)*.019);
 col=mix(col,col*vec3(.79,.91,1.09)+vec3(.026,.047,.08)*rim,wet);
 gl_FragColor=vec4(col*(1.-drops*.24)+highlight*.79,1.);
}`;
async function initStudio(){
 const T=Studio,surface=document.createElement('canvas');
 surface.id='stage';surface.setAttribute('aria-hidden','true');
 const gl=surface.getContext('webgl2',{alpha:true,antialias:true});
 if(!gl)return;
 const renderer=new T.WebGLRenderer({canvas:surface,context:gl,alpha:true,antialias:true});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1,1,0,.01,10000);
 camera.position.z=4000;
 const shell=(await new T.GLTFLoader().loadAsync('coat.glb')).scene;
 const uniforms={wet:{value:0},clock:{value:0}};
 const parts=['Shell','Hanger','Trim','Stitch','Flaps','Snap','Enamel','Lining','Sleeve'];
 const objects=shades.map((color,index)=>{
  const model=shell.clone(true);
  const state={...uniforms,dye:{value:new T.Vector3(...color.map(v=>v/255))},style:{value:index},
  twist:{value:new Float32Array(14)},shift:{value:new Float32Array(14)},lean:{value:0},flick:{value:0}};
  model.traverse(m=>{if(!m.isMesh)return;
   m.material=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vert,fragmentShader:frag,
    uniforms:{...state,part:{value:parts.indexOf(m.material.name)}}});
  });
  scene.add(model);return {model,state};
 });
 main.insertBefore(surface,rack);
 let w=0,h=0,frame=0,until=0,failed=false;
 function queue(){until=performance.now()+570;if(!frame)frame=requestAnimationFrame(draw)}
 function fallback(){failed=true;gpu=false;main.classList.remove('gpu');cancelAnimationFrame(frame);redraw=()=>{};models.forEach(m=>m.refresh());active?.refresh()}
 renderer.debug.onShaderError=fallback;
 function draw(now){
  frame=0;if(document.hidden||failed)return;
  const detail=main.classList.contains('detail'),rect=main.getBoundingClientRect();
  if(rect.width!==w||rect.height!==h){
    w=rect.width;h=rect.height;
    renderer.setPixelRatio(min(1.5,devicePixelRatio));renderer.setSize(w,h,false);
    camera.right=w;camera.top=h;camera.updateProjectionMatrix();
  }
  uniforms.clock.value=reduced?0:now*.001;
  objects.forEach(({model,state},n)=>{
   model.visible=!detail||n===i;
   if(!model.visible)return;
   const el=detail?big.querySelector('canvas'):rack.children[n].querySelector('canvas');
   const layers=states.get(el);
   if(!layers){model.visible=false;return}
   const bounds=el.getBoundingClientRect();
   const H=bounds.height;
   if(!H||bounds.right<0||bounds.left>w){model.visible=false;return}
   model.scale.setScalar(H);
   model.position.set(bounds.left+bounds.width/2-rect.left,h-(bounds.top-rect.top),n===i?750:0);
   layers.forEach((l,j)=>{state.twist.value[j]=l.a;state.shift.value[j]=l.x});
   state.lean.value=detail?0:parseFloat(el.parentNode.style.getPropertyValue('--lean'))||0;
   state.flick.value=Math.tanh(layers[5].v*.11);
  });
  renderer.render(scene,camera);
  if(failed)return;
  if(!gpu){gpu=true;main.classList.add('gpu')}
  if(now<until||(rain&&!reduced))frame=requestAnimationFrame(draw);
 }
 surface.addEventListener('webglcontextlost',fallback);
 redraw=queue;window.addEventListener('resize',queue);document.addEventListener('visibilitychange',queue);
 window.setLight=()=>gsap.to(uniforms.wet,{value:rain?1:0,duration:reduced?0:.55,onUpdate:queue,overwrite:true});
 window.setLight();queue()
}
