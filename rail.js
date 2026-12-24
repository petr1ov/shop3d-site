// Draw the rear rail only on entering the product view, keeping the foreground
// WebGL scene free of redundant draw calls during rotation.
const backrail=$('#backrail'),smallCoats=[];
function dressScene(){
 if(!smallCoats.length){
  coats.forEach((_,n)=>{
   const slot=document.createElement('div'),canvas=document.createElement('canvas');
   slot.append(canvas);backrail.append(slot);
   smallCoats.push(null)
  })
 }
 Array.from(backrail.children).forEach((slot,n)=>{
  slot.style.order=rack.children[n].style.order;
  slot.style.visibility=n===i?'hidden':'visible';

 });
 // Spread software rasterization across frames after the entrance animation.
 clearTimeout(dressScene.timer);
 function fill(){
  if(!detail()||!backrail.clientHeight)return;
  const n=smallCoats.findIndex((m,n)=>n!==i&&!backrail.children[n].firstChild.mask);
  if(n<0)return;
  if(smallCoats[n])smallCoats[n].refresh();
  else smallCoats[n]=makeModel(backrail.children[n].firstChild,n,profile);
  dressScene.timer=setTimeout(fill,55);
 }
 dressScene.timer=setTimeout(fill,reduced?0:570);
 swingTag(.28)
}
// Damped pendulum pivoted at the end of the cord.
let pendulum=0;
function swingTag(impulse){
 const tag=$('#tag');
 if(!tag||reduced)return;
 cancelAnimationFrame(pendulum);
 let angle=Number(tag.dataset.angle||0)+impulse,velocity=0,last=performance.now();
 function step(now){
  if(!tag.isConnected||!detail())return;
  const dt=min(.048,(now-last)/1000);last=now;
  for(let k=0;k<4;k++){
   velocity+=(-67*sin(angle)-4.35*velocity)*dt/4;angle+=velocity*dt/4
  }
  tag.dataset.angle=angle;
  tag.style.setProperty('--turn',angle+'rad');
  if(abs(angle)+abs(velocity)>.003)pendulum=requestAnimationFrame(step)
 }
 pendulum=requestAnimationFrame(step)
}
big.addEventListener('pointerup',e=>swingTag(.18*(e.clientX>big.getBoundingClientRect().x+big.clientWidth/2?-1:1)));
big.addEventListener('pointermove',e=>{if(e.buttons&&abs(e.movementX)>2)swingTag(max(-.06,min(.06,-e.movementX*.002)))});
const settings=document.createElement('details'),tray=document.createElement('div');
settings.id='settings';tray.className='tray';
settings.innerHTML='<summary><svg viewBox="0 0 24 24"><path d="M2 7h4m5 0h11M2 17h11m5 0h4"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/></svg></summary>';
settings.append(tray);
$('#home').before(settings);
const options=['night','weather','sound','lang'];
for(const id of options)tray.append($('#'+id));
function settingLabels(){
 const strings=[t('Night','Ночь'),t('Rain','Дождь'),t('Sound','Звук')];
 options.slice(0,3).forEach((id,j)=>$('#'+id).dataset.label=strings[j]);
 settings.firstChild.ariaLabel=t('Display, sound and language','Экран, звук и язык');
 settings.firstChild.title=settings.firstChild.ariaLabel;
 $('#lang').dataset.label=t('Русский','English')
}
settingLabels();
$('#lang').addEventListener('click',settingLabels);
document.addEventListener('pointerdown',e=>{if(!settings.contains(e.target))settings.open=false},true);
settings.addEventListener('keydown',e=>{if(e.key==='Escape'){settings.open=false;settings.firstChild.focus();e.stopPropagation()}});
