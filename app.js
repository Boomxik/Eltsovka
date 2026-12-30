(()=>{
'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const fmt=n=>n.toLocaleString('ru-RU')+' ₽';
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(x,hi));
const menu=$('#menu'), links=$('#links');
function toggleMenu(open){
 links.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',String(open));
 menu.setAttribute('aria-label',open?'Закрыть меню':'Меню');
}
menu.onclick=()=>toggleMenu(!links.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){toggleMenu(false);menu.focus()}});
const packages=[
 ['Комплексная мойка',1500,'Для регулярного ухода. Мойка кузова и дисков, сушка, уборка пылесосом и очистка ковриков. Заменяет трёхфазную мойку в расчёте.'],
 ['Трёхфазная мойка',2200,'Для более тщательной очистки кузова. Сначала смываем крупную грязь, затем вручную убираем дорожную плёнку с шампунем и наносим защитный состав. Заменяет комплексную мойку.'],
 ['Химчистка салона',8000,'Обрабатываем сиденья, ковровое покрытие и дверные карты. Удаляем загрязнения из швов и стыков. Результат зависит от материала и давности пятен.'],
 ['Химчистка багажника',1500,'Пылесосим пол и боковые стенки, обрабатываем пятна на обивке и очищаем коврик. Подходит после перевозки колёс, багажа или животных.'],
 ['Мойка двигателя',2000,'Очищаем кожухи и доступные поверхности под капотом от пыли и следов технических жидкостей, затем просушиваем. На чистых деталях легче заметить свежие подтёки.'],
 ['Удаление битума',1200,'Растворяем и аккуратно снимаем тёмные точки на порогах, дверях и арках, которые остаются после обычной мойки.']
];
const bodies=[
 ['Седан',1,'M6 22 9 15 28 12Q37 4 44 4H62Q68 4 80 12L95 14 97 23 90 25M32 12H76L64 6M52 5V12'],
 ['Кроссовер',1.2,'M6 22 8 13 27 11Q34 4 43 2H71Q78 2 89 9L95 11 97 22 90 25M32 11H85L74 4M52 3V11'],
 ['Внедорожник',1.4,'M6 22V12L27 10 38 1H85L94 10V23L90 25M32 10H89L82 3M53 2V10M71 2V10'],
 ['Минивэн',1.5,'M6 22 8 12 20 9Q29 1 36 1H88L95 7V22L90 25M25 10H91M46 2V10M67 2V10']
];
let type=0, chosen=new Set();
const price=i=>Math.round(packages[i][1]*bodies[type][1]);
const total=()=>[...chosen].reduce((cost,i)=>cost+price(i),0);
bodies.forEach(([name,,d],i)=>{
 const btn=document.createElement('button');
 btn.innerHTML='<svg viewBox="0 -2 102 36" aria-hidden="true"><path d="'+d+'M6 22 12 25H14Q21 10 28 25H76Q83 10 90 25"/><circle cx="21" cy="25" r="5.3"/><circle cx="83" cy="25" r="5.3"/></svg>'+name;
 btn.onclick=()=>{type=i;render()};
 $('#types').append(btn);
});
packages.forEach(([name,,detail],i)=>{
 const container=document.createElement('div');
 container.className='item';
 container.innerHTML='<label class="row"><input type="checkbox"><span>'+name+'</span><b></b></label><details><summary>Что входит</summary><p>'+detail+'</p></details>';
 container.querySelector('input').onchange=e=>{select(i,e.target.checked);render()};
 $('#options').append(container);
});
function select(i,on){
 if(!on)chosen.delete(i);
 else{if(i<2)chosen.delete(1-i);chosen.add(i)}
}
function render(){
 $$('.types button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===type)));
 $$('.row').forEach((row,i)=>{
  row.querySelector('input').checked=chosen.has(i);
  row.querySelector('b').textContent=fmt(price(i));
 });
 $('#className').textContent=bodies[type][0];
 $('#items').innerHTML=chosen.size?[...chosen].sort().map(i=>'<p><span>'+packages[i][0]+'</span><b>'+fmt(price(i))+'</b></p>').join(''):'Выберите хотя бы одну услугу.';
 $('#sum').textContent=fmt(total());
 $('#clear').disabled=!chosen.size&&type===0;
 $('#bookCost').disabled=!chosen.size;
 $('#running').hidden=!chosen.size;
 $('#running span').textContent=fmt(total());
}
const quotes=[
 [$('#quote').textContent,$('#author').textContent],
 ['«Мойка понравилась, для этого района удобное расположение и отличный сервис!»','Владимир Бредюк'],
 ['«Отличный сервис, обслуживание на высшем уровне, рекомендую»','Владимир Красников']
];
$$('.quoteNav button').forEach((el,i)=>el.onclick=()=>{
 $$('.quoteNav button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 $('#quote').textContent=quotes[i][0];
 $('#author').textContent=quotes[i][1];
 if(!motion.matches&&$('#quote').animate)$('#quote').animate([{opacity:0},{opacity:1}],{duration:280});
});
$('#clear').onclick=()=>{chosen.clear();type=0;render()};
render();
const comparison=$('.compare'), slider=$('.compare input');
function reveal(){
 const value=+slider.value;
 comparison.style.setProperty('--x',value+'%');
 $('.first').style.opacity=value<16?0:1;
 $('.last').style.opacity=value>82?0:1;
 slider.setAttribute('aria-valuetext','До мойки '+value+'%, после '+(100-value)+'%');
}
slider.addEventListener('input',reveal);reveal();
const booking=$('#booking'), day=$('#day'), hour=$('#hour'), message=$('#ready textarea');
const localDay=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Novosibirsk',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
for(let i=8;i<22;i++)hour.add(new Option(String(i).padStart(2,'0')+':00'));
function preventPastTime(){
 const now=new Date();
 const hr=Number(new Intl.DateTimeFormat('ru-RU',{timeZone:'Asia/Novosibirsk',hour:'2-digit',hourCycle:'h23'}).format(now));
 const today=localDay();
 day.min=hr>=21?new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Novosibirsk',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(+now+86400000)):today;
 if(day.value&&day.value<day.min)day.value=day.min;
 for(const item of hour.options)item.disabled=day.value===today&&parseInt(item.value,10)<=hr;
 if(hour.selectedIndex<0||hour.options[hour.selectedIndex].disabled)hour.selectedIndex=[...hour.options].findIndex(x=>!x.disabled);
}
day.onchange=preventPastTime;
function step(ready){
 $('#draft').hidden=ready;
 $('#ready').hidden=!ready;
 $('#dialogTitle').textContent=ready?'Текст для записи':'Запись на уход';
 $('#copy').textContent='Скопировать текст';
 booking.scrollTop=0;
}
function toCost(){ $('#cost').scrollIntoView({block:'start'}); }
const list=()=>[...chosen].sort().map(i=>packages[i][0]).join(', ');
$$('[data-book]').forEach(btn=>btn.onclick=()=>{
 if(!chosen.size){toCost();return}
 $('#orderText').textContent=bodies[type][0]+' · '+fmt(total())+'\n'+list();
 day.min=localDay();
 if(!day.value||day.value<day.min)day.value=day.min;
 preventPastTime();step(false);booking.showModal();
});
$('#edit').onclick=()=>{booking.close();toCost()};
$('#dismiss').onclick=()=>booking.close();
booking.addEventListener('click',e=>{if(e.target===booking)booking.close()});
$('#request').onsubmit=e=>{
 e.preventDefault();
 const model=$('#model');
 if(!model.value.trim()){model.value='';model.reportValidity();return}
 const date=day.value.split('-').reverse().join('.');
 message.value='Здравствуйте! Хочу записаться на '+date+' к '+hour.value+'.\nАвтомобиль — '+model.value.trim()+' ('+bodies[type][0].toLowerCase()+').\nУслуги — '+list().toLowerCase()+'.\nПодскажите, пожалуйста, свободно ли это время и сколько будут стоить работы?';
 step(true);$('#copy').focus();
};
$('#again').onclick=()=>step(false);
$('#copy').onclick=async()=>{
 let copied=false;
 try{await navigator.clipboard.writeText(message.value);copied=true}
 catch{message.focus();message.select();try{copied=document.execCommand('copy')}catch{}}
 $('#copy').textContent=copied?'Скопировано':'Выделено — скопируйте вручную';
};
const scenes=[
 ['Уход за кузовом','Смываем песок и дорожную соль, очищаем диски и сушим кузов. Для стойкой плёнки грязи подойдёт трёхфазная мойка.','Выбрать мойку',0],
 ['Химчистка салона','Очищаем обивку, швы сидений и пол. Для пятен на ткани и коже подбираем разные составы. Багажник можно добавить отдельно.','Добавить химчистку',2],
 ['Мойка двигателя','Очищаем кожухи и стыки, затем просушиваем моторный отсек. На чистой поверхности легче заметить свежие следы масла.','Добавить мойку двигателя',4]
];
const tour=$('#services'),sticky=$('.sticky'),bar=$('#header'),canvas=$('#car');
let active=-1,manual=0,progress=0,prevAngle=0,needsPaint=true;
const car=window.createCar(canvas);
function activate(i){
 if(active===i)return;
 active=i;
 const [name,desc,action]=scenes[i];
 $('#serviceName').textContent=name;
 $('#serviceDesc').textContent=desc;
 $('#choose').textContent=action;
 $$('.frames img').forEach((img,j)=>img.classList.toggle('on',i===j));
 $$('.choices button').forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
 if(!motion.matches&&$('.servicecopy').animate)$('.servicecopy').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'});
}
$('#choose').onclick=()=>{
 if(active!==0||!chosen.has(1))select(scenes[active][3],true);
 render();toCost()
};
const pinned=()=>getComputedStyle(sticky).position==='sticky';
$$('[data-tour]').forEach(b=>b.onclick=()=>{
 const i=+b.dataset.tour;
 manual=0;
 const start=scrollY+tour.getBoundingClientRect().top-bar.offsetHeight;
 if(!pinned()){activate(i);progress=[.06,.5,.95][i];paint(true);requestFrame()}
 window.scrollTo({top:start+(pinned()?(tour.offsetHeight-sticky.offsetHeight)*[.045,.50,.96][i]:0),behavior:motion.matches?'instant':'smooth'});
});
function paint(force=false){
 const angle=progress*Math.PI*2+manual;
 if(force||needsPaint||Math.abs(angle-prevAngle)>.0001){
  car.draw(angle,active);
  const deg=Math.round(angle*180/Math.PI);
  canvas.setAttribute('aria-valuenow',String((deg%360+360)%360));
  prevAngle=angle;needsPaint=false
 }
}
const opening=$('.opening'),hero=$('.hero');
let scheduled=false;
function refresh(){
 scheduled=false;
 const r=tour.getBoundingClientRect();
 const reduced=motion.matches;
 const extra=opening.offsetHeight-hero.offsetHeight;
 const t=extra>0&&!reduced?clamp(scrollY/(extra+hero.offsetHeight*.57)):0;
 car.spin(t,needsPaint);
 if(r.top>innerHeight+50||r.bottom<0)return;
 if(pinned()){
  progress=clamp((bar.offsetHeight-r.top)/Math.max(1,r.height-sticky.offsetHeight));
  activate(progress<.31?0:progress<.68?1:2);
 }else if(active<0){activate(0);progress=.06}
 $('#progressBar').style.transform='scaleX('+(pinned()?.06+.94*progress:(active+1)/3)+')';
 paint();
}
function requestFrame(){if(!scheduled){scheduled=true;requestAnimationFrame(refresh)}}
addEventListener('scroll',requestFrame,{passive:true});
addEventListener('resize',()=>{needsPaint=true;requestFrame()});
new ResizeObserver(()=>{needsPaint=true;requestFrame()}).observe(canvas);
motion.addEventListener('change',()=>{$('.beauty').style.transform='';needsPaint=true;requestFrame()});
let drag=null;
canvas.addEventListener('pointerdown',e=>{if(e.isPrimary){drag=[e.pointerId,e.clientX,manual];canvas.setPointerCapture(e.pointerId)}});
canvas.addEventListener('pointermove',e=>{if(drag&&drag[0]===e.pointerId){manual=drag[2]+(e.clientX-drag[1])*Math.PI*2/canvas.clientWidth;requestFrame()}});
canvas.addEventListener('lostpointercapture',()=>{drag=null});
canvas.addEventListener('keydown',e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();manual+=(e.key==='ArrowRight'?1:-1)*Math.PI/12;requestFrame()}
});
activate(0);refresh();
})();
