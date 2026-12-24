// Parametric garment meshes. Coordinates in coat lengths, +z faces the viewer.
const {sin,cos,PI,sqrt,abs,max,min,exp}=Math,TAU=PI*2;
const shades=[[197,24,43],[99,172,224],[255,181,8],[247,239,212],[247,137,107],[195,174,183]];
const pts=[],faces=[];
function surface(U,V,fn,material=0,loop=true){
 const base=pts.length;
 for(let j=0;j<=V;j++)for(let k=0;k<=U;k++){
  let u=k/U,v=j/V,p=fn(u,v),a=fn(u+.0003,v),b=fn(u-.0003,v),c=fn(u,v+.0003),d=fn(u,v-.0003);
  for(let z=0;z<3;z++){a[z]-=b[z];c[z]-=d[z]}
  let x=a[1]*c[2]-a[2]*c[1],y=a[2]*c[0]-a[0]*c[2],z=a[0]*c[1]-a[1]*c[0],r=Math.hypot(x,y,z)||1;
  let h=pts.length;
  pts.push([...p,x/r,y/r,z/r,material]);
  if(k&&j)faces.push(h-U-2,h-U-1,h,h-U-2,h,h-1)
 }
}
function oval(x,y,z,w,h,d,m){
 surface(22,12,(u,v)=>[x+w*sin(TAU*u)*sin(PI*v),y-h*cos(PI*v),z+d*cos(TAU*u)*sin(PI*v)],m)
}
function pipe(f,r,m,N=28){
 surface(9,N,(u,v)=>{
  let [x,y,z]=f(v),[X,Y]=f(v+.001),a=Math.atan2(Y-y,X-x);
  return [x-r*sin(a)*sin(TAU*u),y+r*cos(a)*sin(TAU*u),z+r*cos(TAU*u)]
 },m)
}
pipe(t=>[-.007+.028*cos(PI*(1.02+1.48*t)),.038+.029*sin(PI*(1.02+1.48*t)),0],.00245,1)
pipe(t=>[-.007*(1-t),.067+.055*t,0],.00245,1)
for(let s of [-1,1])pipe(t=>[s*.139*t,.115+.093*t**1.35,0],.013,1)
function body(a,v){
 const shoulder=.58+.42*(1-exp(-v*36)),w=(.172+.099*v)*shoulder;
 const fold=(.006*sin(a*9+v*3)+.004*sin(a*15-v*4)+.002*sin(a*27+7*v))*(.5+v)+.0025*sin(v*37+5*sin(4*a)+a*6);
 return [(w+fold)*sin(a),.164+.798*v+.008*sin(7*a)*v**5+.008*sin(2*a)*v,(.104*shoulder+.02*v+fold*1.6)*cos(a)]
}
surface(96,58,(u,v)=>body(TAU*u,v))
function panel(a,b,top,bottom,depth,m,U=16,V=12){
 surface(U,V,(u,v)=>{
 let t=a+(b-a)*u,p=body(t,top+v*(bottom-top));
 let r=depth+.002*sin(PI*u)*sin(PI*v);p[0]+=r*sin(t);p[2]+=r*cos(t);return p
 },m)
}
panel(0,TAU,.975,1,.002,2,96,3)
panel(-.105,.105,.04,1,.006,2,6,58)
panel(-.115,-.102,.08,1,.007,3,2,40)
for(let s of [-1,1]){
 panel(.66*s-.345,.66*s+.345,.575,.828,.009,2)
 panel(.66*s-.355,.66*s+.355,.563,.643,.015,4)
 panel(.66*s-.355,.66*s+.355,.64,.651,.013,3)
 panel(PI/2*s-.013,PI/2*s+.013,.12,1,.003,3,2,42)
 // Balloon sleeves and gathered cuffs
 function sleeve(u,t){
  let a=TAU*u,shape=.076+.012*sin(t*PI)-.023*exp(-((t-.99)**2)/.006)-.034*exp(-t*28);
  let r=shape+.003*sin(6*a+t*5)+.0014*sin(13*a+t*9)+.002*sin(28*t+3*sin(a*3))+.004*sin(16*a)*t**4;
  return [s*(.151+.174*t+.018*sin(PI*t))+r*sin(a),.197+.555*t-.32*s*r*sin(a),.018+.022*t+r*cos(a)]
 }
 surface(44,43,sleeve,8)
 surface(44,6,(u,v)=>{let p=sleeve(u,.935+.067*v);p[0]+=.003*sin(TAU*u);p[2]+=.003*cos(TAU*u);return p},2)
 surface(44,3,(u,v)=>{let p=sleeve(u,1.002);return [s*.325+(p[0]-s*.325)*(1-v),.753+(p[1]-.753)*(1-v),.04+(p[2]-.04)*(1-v)]},3)
}
for(let v of [.15,.31,.47,.63,.8]){
 let [x,y,z]=body(0,v);oval(x,y,z+.011,.019,.019,.009,5);oval(x,y,z+.019,.013,.013,.004,6)
 for(let s of [-1,1])oval(x+s*.004,y,z+.023,.002,.002,.001,3)
}
// Hood, folded rim, lining
surface(60,30,(u,v)=>{
 let a=u*TAU,b=PI*v,r=sin(b)*(.99+.05*cos(6*a+4*v)+.025*cos(11*a-3*v));
 return [.144*r*sin(a),.211-.106*cos(b)+.012*sin(4*a+.6)*r,-.085+.081*r*cos(a)]
},2)
function hood(u,v){
 let a=TAU*u,t=cos(a),r=.108+.048*v+.007*sin(PI*v)+.004*sin(8*a+v*4);
 return [r*sin(a),.143+.059*v+.039*t+.018*max(0,t)**8+.006*sin(3*a+.4),-.013+(.136+.02*v)*t]
}
surface(76,13,hood,4)
surface(76,10,(u,v)=>{let p=hood(u,.03);let a=TAU*u;return [p[0]*(1-.6*v),p[1]+v*.105,p[2]*(1-.65*v)]},7)
for(let t of [0,1])surface(76,9,(u,v)=>{let p=hood(u,t);return [p[0]+.004*sin(TAU*u)*cos(TAU*v),p[1]+.004*sin(TAU*v),p[2]+.004*cos(TAU*u)*cos(TAU*v)]},2)
// A mass-spring chain transmits angular motion and lateral displacement down the cloth.
const patterns=[];
function pattern(n){
 return patterns[n]??=pts.map(p=>[...cutPoint(n,...p.slice(0,3),p[6]),...p.slice(3)])
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function makeModel(canvas,n,angle){
 const ctx=canvas.getContext('2d'),rows=14;
 const pts=pattern(n);
 const onRail=!!canvas.closest("#rack");
 const layers=Array.from({length:rows},()=>({a:angle,v:0,x:0,dx:0}));
 states.set(canvas,layers);
 let frame=0,last=0,goal=angle,held=false,data,depth,rendered=false;
 const pos=new Float32Array(pts.length*6)
 function render(moving){
 let H=min(moving?380:920,max(112,Math.round(canvas.clientHeight*(moving?1:1.65)))),W=H;
 if(!data||canvas.width!==W){canvas.width=canvas.height=W;data=ctx.createImageData(W,H);depth=new Float32Array(W*H)}
 depth.fill(-2);let pixels=data.data;pixels.fill(0)
 for(let l of layers){l.s=sin(l.a);l.c=cos(l.a)}
 let base=shades[n];
 for(let idx=0;idx<pts.length;idx++){
 let p=pts[idx],x=p[0],y=p[1],z=p[2],m=p[6],q=idx*6;
 let h=max(0,min(rows-1.001,(y-.15)*16+max(0,abs(x)-.23)*16)),k=h|0,f=h-k,L=layers[k],R=layers[k+1];
 let s=L.s+(R.s-L.s)*f,c=L.c+(R.c-L.c)*f;
 let nx=p[3]*c+p[5]*s,ny=p[4],nz=p[5]*c-p[3]*s;
 let sway=L.x+(R.x-L.x)*f;
 pos[q]=(x*c+z*s+.5+sway)*H;pos[q+1]=y*H;pos[q+2]=z*c-x*s;
 let color=base;
 
 if(m===1)color=[39,33,32];if(m===5)color=[245,213,150];if(m===6)color=[255,240,201];
 let light=.69+.27*nz-.21*ny-.19*nx;
 let gloss=79*max(0,.86*nz-.44*nx-.255*ny)**36+47*max(0,.67*nz+.74*nx)**24+21*abs(nx)**10;
 if(m===3||m===7){light*=m===7?.54:.66;gloss*=.3}
 if(m===2)light*=.94;if(m===4)light*=1.04;if(m===1)gloss*=.34;
 if(m===0&&y<.32)light*=.78+.22*min(1,abs(y-.24)*14);
 for(let j=0;j<3;j++)pos[q+3+j]=color[j]*light+gloss
 }
 for(let t=0;t<faces.length;t+=3){
 let a=faces[t]*6,b=faces[t+1]*6,c=faces[t+2]*6;
 let x=pos[a],y=pos[a+1],dx=pos[b]-x,dy=pos[b+1]-y,ex=pos[c]-x,ey=pos[c+1]-y,D=dx*ey-dy*ex;
 if(abs(D)<.001)continue;
 let left=max(0,Math.ceil(min(x,pos[b],pos[c]))),right=min(W-1,max(x,pos[b],pos[c])),bottom=min(H-1,max(y,pos[b+1],pos[c+1]));
 for(let Y=max(0,Math.ceil(min(y,pos[b+1],pos[c+1])));Y<=bottom;Y++){
 let u=((left-x)*ey-(Y-y)*ex)/D,v=((Y-y)*dx-(left-x)*dy)/D;
 for(let X=left;X<=right;X++,u+=ey/D,v-=dy/D){
 let w=1-u-v;if(u<-.0001||v<-.0001||w<-.0001)continue;
 let j=Y*W+X,Z=pos[a+2]*w+pos[b+2]*u+pos[c+2]*v;
 if(Z<=depth[j])continue;
 depth[j]=Z;let o=j*4;
 for(let ch=0;ch<3;ch++)pixels[o+ch]=pos[a+3+ch]*w+pos[b+3+ch]*u+pos[c+3+ch]*v;
 if((n===3||n===4)&&pts[faces[t]][6]%5!==1&&pts[faces[t]][6]!==5){
 let y=Y/H;
 if(n===4&&Math.floor(y*17+.055*sin(X/H*43)+.035*sin(Z*67))%2===0){
 pixels[o+1]*=1.66;pixels[o+2]*=1.94
 }
 if(n===3&&pts[faces[t]][6]===0){
 let x=pts[faces[t]][0]*w+pts[faces[t+1]][0]*u+pts[faces[t+2]][0]*v;
 let z=pts[faces[t]][2]*w+pts[faces[t+1]][2]*u+pts[faces[t+2]][2]*v;
 let A=(Math.atan2(x,z)*1.55+9+Math.floor(y*6)*.5)%1-.5,B=(y*6)%1-.5;
 let eye=(abs(A)-.094)**2+(B+.114)**2,head=A*A+B*B*1.1;
 if(head<.025||eye<.0045){
 let dark=eye<.00055||eye>.0034&&B<-.106&&head>.022||head>.021&&eye>.0034||abs(A)<.071&&abs(B-.052+4*A*A)<.009;
 let pale=eye<.0029&&!dark;
 pixels[o]*=dark?.23:pale?1:.6;pixels[o+1]*=dark?.26:pale?1:.74;pixels[o+2]*=dark?.09:pale?1:.36
 }
 }
 }
 pixels[o+3]=n===5&&pts[faces[t]][6]!==1?176:255
 }
 }
 }
 ctx.putImageData(data,0,0)
 canvas.mask=data;
 }
 function tick(now){
 frame=0;if(!canvas.isConnected||!canvas.clientHeight)return;
 let dt=last?min(.075,(now-last)/1000):.016;last=now;
 let steps=Math.ceil(dt*180),d=dt/steps;
 for(let step=0;step<steps;step++){
 for(let j=0;j<rows;j++){
 let l=layers[j],prev=layers[j-1]||l,next=layers[j+1]||l;
 // Rigid hanger leads, lower fabric follows with a damped overshoot.
 let K=(onRail?(j?136:310):(j?380:1400))*(j?cuts[n][6]:1);
 l.v+=d*(K*(goal-l.a)+1450*(prev.a+next.a-2*l.a)-(onRail?(j?17:25):(j?28:67))*l.v*(j?cuts[n][7]:1));
 l.dx+=d*(140*(0-l.x)+710*(prev.x+next.x-2*l.x)-13*l.dx-(.53+.42*j/rows)*l.v*j/rows)
 }
 for(let l of layers){l.a+=d*l.v;l.x=max(-.065,min(.065,l.x+d*l.dx))}
 }
 let moving=!reduced&&layers.some(l=>abs(l.a-goal)+abs(l.v)*.05+abs(l.x)+abs(l.dx)*.05>.001)
 if(!moving)for(let l of layers){l.a=goal;l.v=l.x=l.dx=0}
 if(!gpu||canvas.closest("dialog")||canvas.closest("#backrail"))render(moving);redraw();rendered=true;if(moving)frame=requestAnimationFrame(tick)
 }
 function set(a,force=false){if(a===goal&&rendered&&!force)return;goal=a;if(!frame){last=0;frame=requestAnimationFrame(tick)}}
 set(angle)
 return {set,get angle(){return goal},refresh(){set(goal,true)}}
}
