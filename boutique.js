let ru=true,favorites=[];
try{ru=localStorage.drizzleStoreLang!=='en';favorites=JSON.parse(localStorage.drizzleStars||'[]')}catch{}
const t=(en,rus)=>ru?rus:en;
const colors=['Вишнёвый','Небесно-голубой','Солнечно-жёлтый','Принт с лягушками','В коралловую полоску','Дымчатый'];
const age=y=>ru?y+(y<5?' года':' лет'):y+'Y';
const names=['Вишня','Облако','Утёнок','Пруд','Ириска','Туман'];
const itemName=n=>t(coats[n][0]+' Coat','Плащ «'+names[n]+'»');
function updateBag(){
 const count=cart.reduce((a,b)=>a+b.q,0);
 $('#bag span').textContent=pad(count);
 $('#bag').ariaLabel=t('Shopping bag','Корзина')+' ('+count+')'
}
const detail=()=>main.classList.contains('detail');
function labels(q,text){all(q).forEach(el=>{el.title=text;el.setAttribute('aria-label',text)})}
function hearts(){
 const on=favorites.includes(i);
 all('.love').forEach(el=>el.setAttribute('aria-pressed',on));
 labels('.love',on?t('Remove from favorites','Убрать из избранного'):t('Save to favorites','В избранное'));
 $('#saved').classList.toggle('has',favorites.length>0);
 labels('#saved',t('Favorites','Избранное')+' ('+favorites.length+')')
}
function localize(){
 document.documentElement.lang=ru?'ru':'en';
 document.title=t('DRIZZLE — Kids’ Raincoats','DRIZZLE — Детские дождевики');
 updateBag();
 if(chosen)$('#price').textContent=money(coats[i][2]);
 $('#lang').textContent=ru?'EN':'RU';labels('#lang',t('Русский','English'));
 $('#home').textContent=detail()?t('BACK TO RAIL','НАЗАД'):t('COLLECTION 04','КОЛЛЕКЦИЯ 04');
 $('#bag').firstChild.nodeValue=t('BAG ','КОРЗИНА ');
 $('#view').firstChild.nodeValue=t('VIEW THE COAT ','ОТКРЫТЬ ');
 $('#weather span').textContent=t('RAIN MODE','ДОЖДЬ');
 labels('#night',t('Night lighting','Ночное освещение'));labels('#sound',t('Sound','Звук'));
 labels('#weather',t('Rain and thunder','Дождь и гроза'));
 labels('.arrows button:first-child',t('Previous coat','Предыдущий плащ'));labels('.arrows button:last-child',t('Next coat','Следующий плащ'));
 labels('#big',t('Drag to rotate or pull a sleeve','Поверните плащ или потяните за рукав'));
 labels('dialog .row:first-child .qty',t('Close','Закрыть'));
 $('h1').textContent=$('article h2').textContent=itemName(i);
 $('article p').textContent=(ru?colors[i]:coats[i][1])+(fx.mode!=='rail'?' · '+money(coats[i][2]):'');
 all('.item').forEach((el,n)=>el.ariaLabel=itemName(n));
 all('.sizes button').forEach((el,n)=>el.textContent=age(2+n*2));
 all('header span').forEach(el=>el.textContent=t('DRIZZLE  /  SPRING RAIN  ●  MADE TO SPLASH','DRIZZLE  /  ВЕСЕННИЙ ДОЖДЬ  ●  ПО ЛУЖАМ'));
 all('#modes button').forEach((el,n)=>{el.textContent=[t('Coat','Плащ'),t('Try on','Примерка'),t('Macro','Макро')][n];el.setAttribute('aria-pressed',el.dataset.mode===fx.mode)});
 if($('#big small'))$('#big small').textContent=fx.mode==='rail'?t('360° · DRAG TO TURN OR PULL A SLEEVE','360° · ВРАЩАЙТЕ ИЛИ ТЯНИТЕ ЗА РУКАВ'):t('360° · DRAG TO TURN','360° · ПОВЕРНИТЕ ПЛАЩ');
 if(!chosen){
  $('h1').textContent=t('Spring Rain','Весенний дождь');
  $('#price').textContent=t('6 raincoats','6 дождевиков');
  $('#view').firstChild.nodeValue=t('CHOOSE A COAT ','ВЫБРАТЬ ');
  $('#mini output').textContent='— / 06'
 }
 hearts()
}
$('#lang').onclick=()=>{ru=!ru;try{localStorage.drizzleStoreLang=ru?'ru':'en'}catch{}localize();select()};
function toggleFav(n){
 favorites=favorites.includes(n)?favorites.filter(x=>x!==n):[...favorites,n];
 try{localStorage.drizzleStars=JSON.stringify(favorites)}catch{}
 hearts();rustle()
}
all('.love').forEach(el=>el.onclick=()=>toggleFav(i));
function drawer(stars){
 $('dialog h2').textContent=stars?t('Favorites','Избранное'):t('Shopping bag','Корзина');
 lines.replaceChildren();let total=0;
 const rows=stars?favorites.map(n=>({n,q:1})):cart;
 rows.forEach(({n,y,q},j)=>{
  const row=document.createElement('div');row.className='row';
  total+=coats[n][2]*q;
  row.innerHTML='<canvas></canvas><button class=choose></button>';
  let choice=row.querySelector('button');choice.textContent=itemName(n);
  let meta=document.createElement('small');meta.textContent=(stars?'':age(y)+' · ')+money(coats[n][2]*q);choice.append(meta);
  choice.onclick=()=>{modal.close();if(!stars)size=y;show(n);openCoat()};
  function control(symbol,title,fn){let b=document.createElement('button');b.className='qty';b.textContent=symbol;b.ariaLabel=title;b.onclick=fn;row.append(b)}
  if(stars)control('×',t('Remove','Убрать'),()=>{toggleFav(n);drawer(true)});
  else{
   control('−',t('Decrease','Уменьшить'),()=>{if(!--cart[j].q)cart.splice(j,1);save();drawer(false)});
   row.append(String(q));control('+',t('Increase','Увеличить'),()=>{cart[j].q++;save();drawer(false)})
  }
  lines.append(row);makeModel(row.querySelector('canvas'),n,0)
 });
 function action(label,fn){let b=document.createElement('button');b.className='action';b.textContent=label;b.onclick=fn;lines.append(b)}
 const close=()=>action(t('BACK TO RAIL','К КОЛЛЕКЦИИ'),()=>{modal.close();back()});
 if(!rows.length){lines.textContent=stars?t('Tap a heart to save a coat.','Нажмите на сердечко, чтобы сохранить плащ.'):t('Your bag is empty.','Корзина пуста.');close()}
 else if(!stars){
  lines.insertAdjacentHTML('beforeend','<div class=row><b>'+t('Total','Итого')+'</b><b>'+money(total)+'</b></div>');
  action(t('DEMO CHECKOUT','ОФОРМИТЬ ЗАКАЗ (ДЕМО)'),()=>{lines.textContent=t('Demo complete. No payment was taken or order placed.','Это пробный заказ. Мы не отправили его в магазин и не списали деньги.');cart=[];save();close()})
 }
 if(!modal.open)modal.showModal()
}
$('#saved').onclick=()=>drawer(true);$('#bag').onclick=()=>drawer(false);
let parcel=null;
function resetMode(){
 if(parcel){parcel.kill();parcel=null;gsap.set('#bag',{scale:1})}
 gsap.killTweensOf(fx,'macro,fold,flight,dx,dy');
 Object.assign(fx,{mode:'rail',macro:0,fold:0,flight:0,dx:0,dy:0});
 main.classList.remove('macro','packing','fit');redraw()
}
function mode(m){
 resetMode();fx.mode=m;main.classList.toggle('macro',m==='macro');main.classList.toggle('fit',m==='fit');
 active?.set(0);setZoom(1);
 if(m==='macro')gsap.to(fx,{macro:1,duration:reduced?0:.55,onUpdate:redraw});
 localize();redraw()
}
all('#modes button').forEach(el=>el.onclick=()=>mode(el.dataset.mode));
function pack(){
 if(reduced)return;
 mode('rail');main.classList.add('packing');
 parcel=gsap.timeline({onUpdate:redraw,onComplete:()=>{parcel=null;resetMode();localize()}})
 .to(fx,{fold:1,duration:.49,ease:'power2.inOut'}).to(fx,{flight:1,duration:.5,ease:'power2.inOut'})
 .to('#bag',{scale:1.12,duration:.12,repeat:1,yoyo:true})
}
$('#night').onclick=()=>{
 const dark=document.body.classList.toggle('night');$('#night').setAttribute('aria-pressed',dark);
 gsap.to(fx,{night:+dark,duration:reduced?0:.8,onUpdate:redraw,overwrite:'auto'})
}
let lightning;
function thunder(){
 if(!rain||reduced||document.hidden)return;
 gsap.fromTo(fx,{flash:.94},{flash:0,duration:.94,onUpdate:()=>{document.body.style.setProperty('--flash',fx.flash*.24);redraw()}});
 setTimeout(()=>{if(rain&&sound){noise(91,.48,3);noise(155,.19,2.5)}},650)
}
$('#weather').addEventListener('click',()=>{
 clearInterval(lightning);
 if(rain&&!reduced){thunder();lightning=setInterval(thunder,14500)}
});
let lastX=0;
main.addEventListener('pointermove',e=>{
 if(reduced||e.pointerType!=='mouse')return;
 const speed=lastX?max(-1,min(1,(e.clientX-lastX)/34)):0;lastX=e.clientX;
 fx.wind=speed;gsap.to(fx,{wind:0,duration:.94,onUpdate:redraw,overwrite:'auto'});
 if(detail()||pulledSleeve)return;
 all('.item').forEach((el,j)=>{
  let r=el.getBoundingClientRect(),dx=e.clientX-r.x-r.width/2;
  fx.near[j]=max(0,1-abs(dx)/310)*(dx*.00034+speed*.045);
  gsap.to(fx.near,{[j]:0,duration:1.15,ease:'elastic.out(1,.55)',overwrite:'auto',onUpdate:redraw})
 })
});
let pulledSleeve=null;
function release(){
 pulledSleeve=null;
 gsap.to(fx,{dx:0,dy:0,duration:reduced?0:1.2,ease:'elastic.out(1,.38)',overwrite:'auto',onUpdate:redraw})
}
big.addEventListener('pointerdown',e=>{
 if(pulledSleeve){release();return}
 if(!gpu||fx.mode!=='rail'||touch.size||fx.fold)return;
 const r=big.querySelector('canvas').getBoundingClientRect(),x=(e.clientX-r.x)/r.width-.5,y=(e.clientY-r.y)/r.height;
 if(abs(x)<.218||abs(x)>.42||y<.35||y>.79||abs(cos(active.angle))<.77)return;
 fx.arm=Math.sign(x*cos(active.angle));pulledSleeve={id:e.pointerId,x:e.clientX,y:e.clientY,h:r.height};
 gsap.killTweensOf(fx,'dx,dy');big.setPointerCapture(e.pointerId);blockClick=true;e.stopImmediatePropagation();rustle()
},true);
big.addEventListener('pointermove',e=>{
 if(!pulledSleeve||pulledSleeve.id!==e.pointerId)return;
 fx.dx=max(-.14,min(.14,(e.clientX-pulledSleeve.x)/pulledSleeve.h));
 fx.dy=max(-.13,min(.17,(pulledSleeve.y-e.clientY)/pulledSleeve.h));redraw()
},true);
for(let event of ['pointerup','pointercancel'])big.addEventListener(event,e=>{if(pulledSleeve?.id===e.pointerId){release();e.stopImmediatePropagation()}},true)
// Lower sleeves stretch independently. Pulling the shoulder still slides the hanger.
rack.addEventListener('pointerdown',e=>{
 if(!chosen||!gpu||innerWidth<=700||e.button||pulledSleeve)return;
 const b=rack.children[i],r=b.querySelector('canvas').getBoundingClientRect();
 const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height;
 if(!b.contains(e.target)||abs(x)<.214||abs(x)>.4||y<.42||y>.765)return;
 e.stopImmediatePropagation();b.setPointerCapture(e.pointerId);
 gsap.killTweensOf(fx,'dx,dy');fx.arm=Math.sign(x);
 pulledSleeve={id:e.pointerId,x:e.clientX,y:e.clientY,h:r.height};
 suppress=true;rustle()
},true);
rack.addEventListener('pointermove',e=>{
 if(pulledSleeve?.id!==e.pointerId)return;
 fx.dx=max(-.16,min(.16,(e.clientX-pulledSleeve.x)/pulledSleeve.h));
 fx.dy=max(-.115,min(.17,(pulledSleeve.y-e.clientY)/pulledSleeve.h));
 for(let j of [-1,1]){
  let neighbor=byOrder()[byOrder().indexOf(rack.children[i])+j];
  if(neighbor)fx.near[indexOfButton(neighbor)]=fx.dx*.36
 }
 redraw()
},true);
for(let ev of ['pointerup','pointercancel'])rack.addEventListener(ev,e=>{
 if(pulledSleeve?.id!==e.pointerId)return;
 e.stopImmediatePropagation();release();
 setTimeout(()=>suppress=false,150);
 gsap.to(fx.near,{0:0,1:0,2:0,3:0,4:0,5:0,duration:reduced?0:1.1,ease:'elastic.out(1,.47)',onUpdate:redraw})
},true)
