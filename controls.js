// Synthesized soundscape. Audio starts only from the sound button.
let audio,noiseBuffer,bed,bedVolume;
function noise(hz,amplitude,duration){
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),level=audio.createGain();
 src.buffer=noiseBuffer;src.loop=true;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.6;
 src.connect(filter).connect(level).connect(audio.destination);
 const t=audio.currentTime;level.gain.value=amplitude;src.start(t,Math.random());
 if(duration){level.gain.exponentialRampToValueAtTime(.0001,t+duration);src.stop(t+duration)}
 return level.gain
}
function rustle(click=false){
 if(!sound)return;
 noise(1100,.085,.32);
 if(!click)return;
 for(const hz of [890,1530]){
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
  o.frequency.value=hz;g.gain.value=.022;g.gain.exponentialRampToValueAtTime(.0001,t+.115);
  o.connect(g).connect(audio.destination);o.start();o.stop(t+.13)
 }
}
function ambience(){if(audio)bedVolume.setTargetAtTime(rain&&sound ? .067 : 0,audio.currentTime,.12)}
$('#sound').onclick=async()=>{
 if(!audio){
  audio=new AudioContext();noiseBuffer=audio.createBuffer(1,3*audio.sampleRate,audio.sampleRate);
  let samples=noiseBuffer.getChannelData(0);
  for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1;
  bedVolume=noise(2200,0,0)
 }
 await audio.resume();sound=!sound;
 $('#sound').setAttribute('aria-pressed',sound);ambience();rustle(true)
}
const storm=$('#storm'),ctx=storm.getContext('2d');
let drops=Array.from({length:240},()=>[Math.random(),Math.random(),Math.random()]),stormFrame;
function fall(t){
 stormFrame=0;
 if(!rain)return;
 const W=storm.clientWidth,H=storm.clientHeight;
 if(storm.width!==W||storm.height!==H){storm.width=W;storm.height=H}
 ctx.clearRect(0,0,W,H);
 ctx.lineCap='round';
 for(const [x,y,z] of drops.slice(0,min(240,W/5))){
  let v=(y+t*(.00042+z*.00054))%1.08;
  let u=(x+.99-v*.071)%1;
  ctx.beginPath();ctx.moveTo(W*u,H*v-30);ctx.lineTo(W*u-1.3-z,H*v-23+z*17);
  ctx.lineWidth=.65+z;ctx.strokeStyle='rgba(255,255,255,'+(.23+.41*z)+')';ctx.stroke()
 }
 if(!gpu){
  for(const el of main.querySelectorAll('.item.on canvas,#big canvas')){
   const r=el.getBoundingClientRect();
   if(!r.height||!el.width||el.closest('#rack')&&main.classList.contains('detail'))continue;
   const pixels=el.getContext('2d'),area=main.getBoundingClientRect();
   ctx.save();ctx.translate(r.x-area.x,r.y-area.y);ctx.scale(r.width,r.height);
   for(let j=0;j<96;j++){
    const x=.15+.7*drops[j][0],y=(drops[j][1]+t*.000035*(1+drops[j][2]))%1;
    if(!el.mask?.data[4*((y*el.height|0)*el.width+(x*el.width|0))+3])continue;
    ctx.beginPath();ctx.ellipse(x,y,.003,.004,0,0,TAU);ctx.fillStyle='#fff9';ctx.fill()
   }
   ctx.restore()
  }
 }
 if(!reduced)stormFrame=requestAnimationFrame(fall)
}
$('#weather').onclick=()=>{
 rain=!rain;document.body.classList.toggle('wet',rain);
 $('#weather').setAttribute('aria-pressed',rain);
 ambience();window.setLight?.();cancelAnimationFrame(stormFrame);
 if(rain)fall(0);else ctx.clearRect(0,0,storm.width,storm.height);
 if(!gpu){models.forEach(m=>m.refresh());active?.refresh()}
}
// Direct manipulation of the rail. Keep the product index independent from its display position.
let pull=null,suppress=false;
function byOrder(){return all('.item').sort((a,b)=>Number(a.style.order)-Number(b.style.order))}
function indexOfButton(el){return Array.from(rack.children).indexOf(el)}
function railPosition(){
 const slot=byOrder().indexOf(rack.children[i]);
 rack.style.setProperty('--offset',-(16.667+slot*13.333)+'%');
 redraw()
}
function moveBy(step){
 const buttons=byOrder();if(!chosen&&innerWidth>700){show(indexOfButton(buttons[step>0?0:5]));return}show(indexOfButton(buttons[(buttons.indexOf(rack.children[i])+step+6)%6]))
}
all('.item').forEach((b,n)=>{
 b.style.order=n;
 b.onpointerdown=e=>{
  if(e.button!==0||pull)return;
  suppress=false;b.setPointerCapture(e.pointerId);
  pull={x:e.clientX,id:e.pointerId,el:b,sorted:byOrder(),start:b.getBoundingClientRect().left};
 };
 b.onpointermove=e=>{
  if(!pull||pull.id!==e.pointerId)return;
  let dx=e.clientX-pull.x;
  if(abs(dx)<6&&!suppress)return;
  if(!suppress)rustle();
  suppress=true;
  if(innerWidth<=700){rack.style.translate=dx*.54+'px';redraw();return}
  b.style.zIndex=4;
  let box=b.getBoundingClientRect(),area=rack.getBoundingClientRect();
  let delta=min(area.right-box.width-pull.start,max(area.left-pull.start,dx));
  b.style.translate=delta+'px';b.style.setProperty('--lean',max(-.13,min(.13,-dx*.00072)));
  redraw()
 };
 b.onpointerup=e=>{
  if(!pull)return;
  const orig=pull.sorted,dx=e.clientX-pull.x;
  pull=null;setTimeout(()=>suppress=false,130);rack.style.translate='';
  if(suppress&&innerWidth<=700){if(abs(dx)>26)moveBy(dx>0?-1:1);return}
  if(!suppress)return;
  const old=orig.map(el=>el.getBoundingClientRect().left);
  let centers=orig.map(el=>{let r=el.getBoundingClientRect();return r.left+r.width/2});
  let next=orig.filter(el=>el!==b);
  const insert=next.findIndex(el=>centers[orig.indexOf(el)]>e.clientX);
  next.splice(insert<0?next.length:insert,0,b);
  b.style.translate='';b.style.zIndex='';next.forEach((el,k)=>el.style.order=k);
  const offsets=orig.map((el,k)=>old[k]-el.getBoundingClientRect().left);
  orig.forEach((el,k)=>gsap.fromTo(el,{x:offsets[k]},{x:0,'--lean':0,duration:reduced?0:.58,ease:'back.out(1.35)',onUpdate:redraw,overwrite:true}));
  rustle(true);railPosition()
 };
 b.onpointercancel=()=>{pull=null;b.style.translate='';b.style.zIndex='';rack.style.translate='';b.style.setProperty('--lean',0);redraw()};
 b.addEventListener('click',e=>{if(suppress&&e.detail){e.stopImmediatePropagation();suppress=false}},true)
});
function fly(){
 const c=big.querySelector('canvas');
 if(!c)return;
 const a=rack.children[i].querySelector('canvas').getBoundingClientRect(),b=c.getBoundingClientRect();
 const off=innerWidth<=700?0:a.left+a.width/2-b.left-b.width/2;
 gsap.fromTo(c,{xPercent:-50,x:off,y:a.top+a.height/2-b.top-b.height/2,scale:a.height/b.height},
 {xPercent:-50,x:0,y:0,scale:1,duration:reduced?0:.66,ease:'power3.inOut',onUpdate:redraw,overwrite:true});
 gsap.fromTo('article',{opacity:0,x:24},{opacity:1,x:0,duration:reduced?0:.54,overwrite:true})
}
const touch=new Map();
let grab=null;
function gesture(){
 let [a,b]=touch.values();
 if(!a)return null;
 if(!b)return {x:a.x,angle:active.angle,time:a.time,speed:0};
 return {distance:max(1,Math.hypot(b.x-a.x,b.y-a.y)),twist:Math.atan2(b.y-a.y,b.x-a.x),angle:active.angle,zoom}
}
function setZoom(z){
 zoom=max(1,min(1.54,z));
 gsap.set(big.querySelector('canvas'),{scale:zoom,xPercent:-50,x:0,y:0,overwrite:true});redraw()
}
big.onpointerdown=e=>{
 if(!active)return;
 big.setPointerCapture(e.pointerId);touch.set(e.pointerId,{x:e.clientX,y:e.clientY,time:e.timeStamp});
 blockClick=touch.size>1;grab=gesture()
}
big.onpointermove=e=>{
 if(!touch.has(e.pointerId)||!grab)return;
 touch.set(e.pointerId,{x:e.clientX,y:e.clientY,time:e.timeStamp});
 if(touch.size>1){
  let g=gesture();setZoom(grab.zoom*g.distance/grab.distance);
  active.set(grab.angle+g.twist-grab.twist);return
 }
 const dx=e.clientX-grab.x;
 if(abs(dx)<4&&!blockClick)return;
 if(!blockClick)rustle();
 blockClick=true;
 const a=grab.angle+dx*TAU/big.clientWidth;
 grab.speed=(a-active.angle)/max(8,e.timeStamp-grab.time);grab.time=e.timeStamp;active.set(a)
}
big.onpointerup=e=>{
 if(grab&&touch.size===1&&blockClick&&e.timeStamp-grab.time<90)active.set(active.angle+max(-1.2,min(1.2,grab.speed*85)));
 touch.delete(e.pointerId);grab=gesture()
}
big.onpointercancel=e=>{touch.delete(e.pointerId);grab=gesture();blockClick=true};
big.onwheel=e=>{if(!e.ctrlKey){e.preventDefault();setZoom(zoom-e.deltaY*.001)}};
big.onclick=e=>{if(!blockClick||e.detail===0){rustle();active.set(active.angle+PI)}blockClick=false}
initStudio().catch(err=>console.warn('Using canvas renderer',err))
