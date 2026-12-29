'use strict';
const $$ = s => Array.from(document.querySelectorAll(s));
const eyes = $('#eyes');
$$('[data-from="eyes"]').forEach(img=>img.src=$('#eyes img').src);
const heartPath = $('.prints .heart').outerHTML;
const month = $('#calendar');
['Пн','Вт','Ср','Чт','Пт','Сб','Вс','',...Array.from({length:30},(_,i)=>i+1)].forEach(n=>{
  const day=document.createElement('span');
  day.textContent=n;
  if(n===2||n===3)day.insertAdjacentHTML('beforeend',heartPath);
  month.append(day);
});

const form=$('#form'), thanks=$('#thanks'), attending=$('#attending');
const sendButton=form.querySelector('[type=submit]');
const sendError=$('#send-error');
// These are the limits of the deployed Apps Script, including the main guest.
const maxGuests=10, maxComment=1000;
const party=$('#companion'), guests=$('#guests');
function addGuest(){
  const row=$('#guest-template').content.firstElementChild.cloneNode(true);
  guests.append(row);
  return row;
}
const plurals=new Intl.PluralRules('ru');
function partySize(total,children){
  const guests={one:'гость',few:'гостя',many:'гостей'};
  const kids={one:'ребёнок',few:'ребёнка',many:'детей'};
  if(!children)return total+' '+guests[plurals.select(total)];
  const adults=total-children;
  return adults+(plurals.select(adults)==='one'?' взрослый':' взрослых')+' и '+children+' '+kids[plurals.select(children)];
}
function syncGuests(company){
  const together=company==='pair'||company==='group';
  party.hidden=party.disabled=!together;
  if(!together)return;
  const minimum=company==='group'?2:1;
  while(guests.childElementCount<minimum)addGuest();
  const count=company==='group'?guests.childElementCount:1;
  let children=0;
  Array.from(guests.children).forEach((row,i)=>{
    row.hidden=row.disabled=i>=count;
    const name=row.querySelector('[name=companion]');
    const child=row.querySelector('[type=checkbox]');
    const title=row.querySelector('.guest-title');
    const remove=row.querySelector('.remove-guest');
    title.htmlFor=name.id='guest-name-'+i;
    title.textContent=count>1?'Спутник '+(i+1):child.checked?'Имя ребёнка':'Фамилия, имя, отчество';
    name.placeholder=child.checked?'Имя ребёнка':i?'Фамилия, имя, отчество':'Геллер Роман Григорьевич';
    child.name='child['+i+']';
    child.setAttribute('aria-label','Спутник '+(i+1)+' — ребёнок');
    remove.hidden=count===1;
    remove.setAttribute('aria-label','Убрать спутника '+(i+1));
    if(!row.hidden&&child.checked)children++;
  });
  $('#guest-count').textContent='Вместе с вами — '+partySize(count+1,children);
  $('#add-guest').hidden=count+1>=maxGuests;
  if(count+1>=maxGuests)$('#guest-count').textContent+=' Для остальных гостей заполните отдельную анкету.';
}
$('#add-guest').onclick=event=>{
  const pair=form.elements.company.value==='pair';
  form.elements.company.value='group';
  const target=pair&&guests.children[1]?guests.children[1]:addGuest();
  if(pair)form.querySelector('[name=company]:checked').dispatchEvent(new Event('change',{bubbles:true}));
  else updateQuestions();
  if(!event.detail)target.querySelector('[name=companion]').focus({preventScroll:true});
};
guests.addEventListener('click',event=>{
  const remove=event.target.closest('.remove-guest');
  if(!remove)return;
  const row=remove.closest('.guest-row');
  const next=row.nextElementSibling||row.previousElementSibling;
  row.remove();
  if(guests.childElementCount===1){
    form.elements.company.value='pair';
    form.querySelector('[name=company]:checked').dispatchEvent(new Event('change',{bubbles:true}));
  }else updateQuestions();
  if(!event.detail)next.querySelector('[name=companion]').focus({preventScroll:true});
});
const standardWines=['Сухое','Полусухое','Полусладкое','Сладкое'];
const wines=[
  ['Игристое','🥂','#e7bd55',['Экстра брют','Брют',...standardWines]],
  ['Белое вино','🍇','#c5bd6c',standardWines],
  ['Красное вино','🍷','#b04e60',standardWines],
  ['Розовое вино','🌷','#e68e9b',standardWines],
];
const alcoholFreeWine=['Безалкогольное вино','🍾','#b993ad',standardWines];
const cocktails={
  'Мохито':{mix:'Белый ром, лайм, мята, сахар и содовая',icon:'🌿'},
  'Джин-тоник':{mix:'Джин, тоник и лайм',icon:'🫧'},
  'Апероль шприц':{mix:'Апероль, игристое и содовая',icon:'🍊'},
  'Пина колада':{mix:'Ром, ананасовый сок и кокосовые сливки',icon:'🍍'},
  'Маргарита':{mix:'Текила, апельсиновый ликёр и лайм',icon:'🍋‍🟩'},
  'Ром с колой':{mix:'Ром, кола и лайм',icon:'🏝️'},
  'Виски с колой':{mix:'Виски и кола',icon:'🧊'},
  'Негрони':{mix:'Джин, красный вермут и Кампари',icon:'🥃'},
  'Эспрессо мартини':{mix:'Водка, кофейный ликёр, эспрессо и сироп',icon:'☕'},
  'Виски сауэр':{mix:'Виски, лимон и сахарный сироп',icon:'🍋'},
  'Белый русский':{mix:'Водка, кофейный ликёр и сливки',icon:'🥛'},
  'Мимоза':{mix:'Игристое и апельсиновый сок',icon:'🥂'},
  'Отвёртка':{mix:'Водка и апельсиновый сок',icon:'☀️'},
  'Чёрный русский':{mix:'Водка и кофейный ликёр',icon:'🌙'},
  'Сухой мартини':{mix:'Джин и сухой вермут',icon:'🫒'},
  'Б-52':{mix:'Кофейный, сливочный и апельсиновый ликёры',icon:'🍮'},
  'Беллини':{mix:'Игристое и персиковое пюре',icon:'🍑'},
};
const drinkGroups={
  'Вино, пиво и сидр':[
    ...wines,
    ['Вермут','🫒','#b7ad65',['Бьянко','Россо','Розато','Экстра драй']],
    ['Пиво','🍺','#e39d3c',['Светлый лагер','Тёмный лагер','Пшеничное','Индийский светлый эль','Стаут','Пилснер','Нефильтрованное','Бархатное','Вишнёвое']],
    ['Сидр','🍏','#acc363',['Яблочный','Грушевый','Вишнёвый','Ягодный']],
  ],
  'Крепкие напитки и коктейли':[
    ['Виски','🥃','#bd7e4e'],
    ['Коньяк','🟤','#b76d4f'],
    ['Водка','🧊','#85b3ce',['Классическая','Лимонная','Клюквенная','Смородиновая','Ванильная','Кедровая','Брусничная','На меду']],
    ['Джин','🌿','#6ea48c',['Лондонский сухой','Цитрусовый','Розовый','Олд Том','Грейпфрутовый','Клубничный','Голубой']],
    ['Ром','🏝️','#bd9154',['Белый','Золотой','Тёмный','Пряный','Выдержанный','С кокосом','С ананасом']],
    ['Текила','🌵','#85ac75',['Серебряная','Золотая','Репосадо','Аньехо']],
    ['Абсент','🧚','#79bb83',['Зелёный']],
    ['Коктейли','🍸','#bc8cc5',Object.keys(cocktails)],
  ],
  'Настойки и ликёры':[
    ['Настойки','🍒','#ca667a',['Вишнёвая','Клюквенная','Брусничная','Малиновая','На чёрной смородине','Облепиховая','Лимонная','Кедровая','Хреновуха','Перцовка','Медовая с перцем','Зубровка']],
    ['Ликёр','🍮','#d7a57d',['Сливочный','Кофейный','Шоколадный','Кокосовый','Апельсиновый','Ягодный','Амаретто','Лимончелло']],
    ['Ягермейстер','🦌','#74957a'],
    ['Самбука','⭐','#c5a1d4'],
  ],
  'Без алкоголя':[
    alcoholFreeWine,
    ['Безалкогольное пиво','🍻','#dda747',['Светлый лагер','Пшеничное','Тёмное','Индийский светлый эль','Нефильтрованное','Грейпфрут','Вишня','Малина']],
    ['Лимонад','🍋','#d6cb4e',['Лимонный','Тархун','Дюшес','Байкал','Ягодный','Имбирный','Буратино','Крем-сода','Барбарис','Фейхоа','Кола']],
    ['Сок','🍊','#f59856',['Яблочный','Апельсиновый','Вишнёвый','Ананасовый','Мультифрукт','Томатный']],
    ['Вода','💧','#70b7cd',['Без газа','Слабогазированная','Газированная']],
  ],
  'Кофе и чай':[
    ['Кофе','☕','#b98260'],
    ['Чай','🫖','#adbb72',['Чёрный','Зелёный','С бергамотом','С жасмином','Молочный улун','Травяной','С мятой','Ягодный','Облепиховый','Имбирный с лимоном']],
  ],
};
const drinks=Object.values(drinkGroups).flat();
const otherDrink=$('#other-drink'), commentInput=form.elements.comment;
let activeDrink;
function closeDrink(){
  if(!activeDrink)return;
  activeDrink.panel.hidden=true;
  activeDrink.button.setAttribute('aria-expanded','false');
  activeDrink=null;
}
function alignDrink(){
  if(!activeDrink)return;
  const {button,panel}=activeDrink;
  const bounds=$('#drinks').getBoundingClientRect();
  const rect=button.getBoundingClientRect();
  const viewport=window.visualViewport;
  const top=viewport?.offsetTop||0;
  const bottom=top+(viewport?.height||innerHeight);
  const above=rect.top-Math.max(top,$('header').getBoundingClientRect().bottom)-14;
  const below=bottom-rect.bottom-14;
  // Fit the list around its trigger. Only the list should scroll.
  const up=above>below&&below<panel.scrollHeight+2;
  panel.classList.toggle('opens-up',up);
  panel.style.maxHeight='min(65svh, '+Math.max(0,up?above:below)+'px)';
  panel.style.left=Math.min(0,bounds.right-rect.left-panel.offsetWidth)+'px';
}
function addDrink([name,symbol,color,options]){
  if(!options||options.length===1){
    const label=document.createElement('label');
    label.style.setProperty('--drink',color);
    const input=document.createElement('input');
    input.type='checkbox';
    input.name='drink:'+name;
    input.value=options?.[0]||name;
    const text=document.createElement('span');
    const icon=document.createElement('i');
    icon.setAttribute('aria-hidden','true');
    icon.textContent=symbol;
    text.append(icon,name==='Абсент'?'Зелёный абсент':name);
    label.append(input,text);
    $('#other-choice').before(label);
    return;
  }
  const box=document.createElement('div');
  box.className='drink-choice';
  box.style.setProperty('--drink',color);
  const button=document.createElement('button');
  button.type='button';
  button.innerHTML='<i aria-hidden="true"></i><b></b><em hidden></em>';
  button.querySelector('i').textContent=symbol;
  button.querySelector('b').textContent=name;
  const badge=button.querySelector('em');
  const panel=document.createElement('div');
  panel.id='drink-list-'+name.replaceAll(' ','-');
  panel.className='drink-list';
  if(name==='Коктейли')panel.classList.add('cocktails');
  panel.hidden=true;
  panel.setAttribute('role','group');
  panel.setAttribute('aria-label',name);
  button.setAttribute('aria-controls',panel.id);
  button.setAttribute('aria-expanded','false');
  const choices=options.map(option=>{
    const label=document.createElement('label');
    const input=document.createElement('input');
    input.type='checkbox';
    input.name='drink:'+name;
    input.value=option;
    const caption=document.createElement('div');
    caption.className='drink-caption';
    caption.textContent=option;
    if(name==='Коктейли'){
      const ingredients=document.createElement('small');
      ingredients.textContent=cocktails[option].mix;
      caption.append(ingredients);
    }
    label.append(input,caption);
    panel.append(label);
    return input;
  });
  const all=document.createElement('button');
  all.type='button';
  const done=document.createElement('button');
  done.type='button';
  done.textContent='Готово';
  const actions=document.createElement('div');
  actions.className='drink-actions';
  actions.append(all,done);
  panel.append(actions);
  box.append(button,panel);
  $('#other-choice').before(box);
  function sync(){
    const selected=choices.filter(input=>input.checked);
    badge.hidden=!selected.length;
    badge.textContent=selected.length;
    button.classList.toggle('picked',!!selected.length);
    button.setAttribute('aria-label',[name,...selected.map(input=>input.value)].join(', '));
    all.textContent=selected.length===options.length?'Снять все':'Выбрать все';
  }
  button.onclick=()=>{
    const open=panel.hidden;
    closeDrink();
    if(!open)return;
    activeDrink={button,panel};
    button.setAttribute('aria-expanded','true');
    panel.hidden=false;
    panel.scrollTop=0;
    alignDrink();
  };
  all.onclick=()=>{
    const checked=choices.some(input=>!input.checked);
    choices.forEach(input=>input.checked=checked);
    sync();
    if(checked)all.dispatchEvent(new Event('allflavours',{bubbles:true}));
  };
  function finish(){
    closeDrink();
    button.focus({preventScroll:true});
  }
  done.onclick=finish;
  box.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!panel.hidden){e.preventDefault();finish();}
  });
  panel.addEventListener('change',sync);
  window.addEventListener('pageshow',sync);
  sync();
}
for(const [title,group] of Object.entries(drinkGroups)){
  const heading=document.createElement('h4');
  heading.className='drink-heading';
  heading.textContent=title;
  $('#other-choice').before(heading);
  group.forEach(addDrink);
}
function outsideDrink(event){
  if(activeDrink&&!activeDrink.button.parentElement.contains(event.target))closeDrink();
}
document.addEventListener('click',outsideDrink);
document.addEventListener('focusin',outsideDrink);
window.addEventListener('resize',alignDrink);
window.visualViewport?.addEventListener('resize',alignDrink);
// Keep human-readable entries in Responses. Only compact long group replies
// to fit the 1000-character Apps Script field. Wine formulas require spaced slashes.
function chosenDrinks(data,compact=false){
  const selected=[];
  for(const drink of drinks){
    const [name,,,options]=drink;
    const variants=data.getAll('drink:'+name);
    if(!variants.length)continue;
    if(!options){
      selected.push(name);
      continue;
    }
    const divider=compact&&!wines.includes(drink)&&drink!==alcoholFreeWine?'/':' / ';
    const list=compact&&options.length>1&&variants.length===options.length?'Все варианты':variants.join(divider);
    selected.push(name+' ('+list+')');
  }
  if(data.has('otherDrink'))selected.push('Другое');
  const text=selected.join(', ');
  return !compact&&text.length>1000?chosenDrinks(data,true):text;
}
function syncOtherDrink(){
  const requested=form.elements.attend.value==='yes'&&otherDrink.checked;
  commentInput.required=requested;
  commentInput.setCustomValidity(requested&&!commentInput.value.trim()?'Напишите, какой напиток вы хотите.':'');
  $('#other-hint').hidden=!requested;
}
commentInput.addEventListener('input',syncOtherDrink);
otherDrink.addEventListener('change',syncOtherDrink);
function updateQuestions(){
  const yes=form.elements.attend.value==='yes';
  const company=yes?form.elements.company.value:'';
  attending.hidden=attending.disabled=!yes;
  syncGuests(company);
  syncOtherDrink();
  $('#drinks small').textContent=party.hidden?'Можно выбрать несколько напитков. Нажмите на стрелку, чтобы отметить любимые варианты.':'Выберите напитки для всей компании. В каждом списке можно отметить несколько вариантов.';
  $('#commentTip').textContent=form.elements.attend.value==='no'?'Если хотите, оставьте пару слов для нас.':
    'Расскажите об аллергиях, особенностях питания или продуктах, которых стоит избегать. '+(!party.hidden?'Укажите, к кому из вас это относится. ':'')+'Можно добавить любимый напиток или предложить песню для танцев.';
  commentInput.placeholder=!party.hidden?'Например, я не ем рыбу, а у Саши аллергия на орехи.':yes?'Например, у меня аллергия на орехи.':'Ваши пожелания';
}
form.addEventListener('change',event=>{
  if(event.target.matches('[name=attend],[name=company],.child-toggle input'))updateQuestions();
});
window.addEventListener('pageshow',updateQuestions);
updateQuestions();
function showSendError(message){
  sendError.textContent=message;
  sendError.hidden=false;
  sendError.scrollIntoView({block:'nearest'});
}
form.onsubmit=async e=>{
  e.preventDefault();
  if(sendButton.disabled||form.hidden)return;
  sendError.hidden=true;
  const data=new FormData(form);
  const yes=data.get('attend')==='yes';
  const companions=yes?data.getAll('companion').map(s=>s.trim()):[];
  const children=companions.filter((_,i)=>data.has('child['+i+']')).length;
  const when={both:'2 и 3 июня',ceremony:'2 июня',camp:'3 июня'}[data.get('days')];
  const notes=[];
  if(yes){
    notes.push('Дни: '+when);
    companions.forEach((name,i)=>notes.push((data.has('child['+i+']')?'Ребёнок: ':'Спутник: ')+name));
  }
  if(data.get('comment').trim())notes.push('Комментарий: '+data.get('comment').trim());
  const comment=notes.join('\n');
  if(comment.length>maxComment){
    showSendError('Имена и комментарий не помещаются в одну анкету. Сократите текст на '+(comment.length-maxComment)+' симв. или заполните отдельную анкету для части гостей.');
    return;
  }
  const drinkText=yes?chosenDrinks(data):'';
  if(drinkText.length>1000){
    showSendError('Список напитков слишком длинный. Уберите несколько вариантов или заполните отдельную анкету для части гостей.');
    return;
  }
  const body=new URLSearchParams({
    name:data.get('name').trim(),attend:data.get('attend'),
    guests:String(yes?1+companions.length:0),
    drinks:drinkText,comment
  });
  sendButton.disabled=true;
  sendButton.textContent='Отправляем…';
  form.inert=true;
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),30000);
  try{
    const response=await fetch(CONFIG.rsvpUrl,{method:'POST',body,signal:controller.signal});
    const result=await response.json();
    if(!response.ok||result.result!=='success')throw new Error('RSVP not confirmed');
  }catch{
    showSendError('Не удалось подтвердить отправку. Ваши ответы остались в форме. Проверьте интернет и попробуйте ещё раз или напишите нам лично.');
    return;
  }finally{
    clearTimeout(timeout);
    form.inert=false;
    sendButton.disabled=false;
    sendButton.textContent='Отправить ответ';
  }
  $('#thanks p').textContent=!yes?'Очень жаль, что вы не сможете прийти. Спасибо, что сообщили!':
    'Ждём вас '+(companions.length===1?'вдвоём ':'')+when+'!'+
    (companions.length>1||children?' Вместе с вами — '+partySize(companions.length+1,children)+'.':'');
  form.hidden=true;
  thanks.hidden=false;
  thanks.focus({preventScroll:true});
  $('#reply-form').scrollIntoView();
  if(!motionOff)scatter(thanks);
};
sendButton.disabled=false;

const fittingRoom=$('.atelier');
const lampClearance=$$('.day-switch, .afterparty, .save-dates');
const lamp=$('#lamp'), rsvp=$('#rsvp'), hero=$('.hero'), details=$('#details');
const motionPref=matchMedia('(prefers-reduced-motion: reduce)');
let motionOff=motionPref.matches;
const glow=$('#glow');
const backTop=$('#back-top');
const firefly=$('#firefly');
let flight;
let lightX=16, lightY=32;
// Sample a new curved path per flight. Only the transform animates between stops.
function drift(){
  const random=(low,high)=>low+Math.random()*(high-low);
  const side=lightX<50?1:-1;
  const hop=Math.random()<.35;
  const endX=hop?lightX+side*random(9,24):side>0?random(63,94):random(6,37);
  const endY=random(17,87);
  const bendX=random(7,93), bendY=random(14,90);
  const curl=hop?random(3,6):random(1,3);
  const frames=Array.from({length:49},(_,i)=>{
    const t=i/48, u=1-t, arc=Math.sin(Math.PI*t);
    const x=u*u*lightX+2*u*t*bendX+t*t*endX+curl*arc*Math.sin(3*Math.PI*t);
    const y=u*u*lightY+2*u*t*bendY+t*t*endY+curl*arc*Math.cos(3*Math.PI*t);
    const size=1+arc*.22*Math.sin(4*Math.PI*t);
    return {transform:'translate3d('+x+'vw,'+y+'svh,0) translate(-50%,-50%) scale('+size+')'};
  });
  lightX=endX;
  lightY=endY;
  flight=firefly.animate(frames,{
    duration:hop?random(2100,3400):random(4200,6700),
    easing:'cubic-bezier(.36,0,.58,1)',endDelay:random(80,480),fill:'forwards'
  });
  flight.onfinish=()=>{
    flight.cancel();
    flight=null;
    if(!motionOff&&!document.hidden)drift();
  };
}
function syncLight(){
  if(motionOff){
    if(flight){flight.onfinish=null;flight.cancel();flight=null}
    firefly.classList.remove('lit');
  }else if(document.hidden){
    flight?.pause();
  }else{
    if(flight)flight.play();
    else drift();
    firefly.classList.add('lit');
  }
}
document.addEventListener('visibilitychange',syncLight);
// Uneven pools of reflected candlelight on the edges of the frame.
for(const layer of [$('.light'),details]){
  const dust=document.createElement('div');
  dust.className='motes';
  dust.setAttribute('aria-hidden','true');
  for(let i=0;i<20;i++){
    const speck=document.createElement('i');
    const x=2+(i*13.4)%20;
    speck.style.left=(i%2?100-x:x)+'%';
    speck.style.top=(10+i*27%88)+'%';
    speck.style.width=(i%4===0?10:2+i%3)+'px';
    speck.style.animationDelay=(-i*2.4)+'s';
    speck.style.animationDuration=(6+i%6)+'s';
    dust.append(speck);
  }
  layer.append(dust);
}
function setMotion(off){
  motionOff=off;
  if(off)document.querySelectorAll('.choice-burst').forEach(el=>el.remove());
  syncLight();
  glow.setAttribute('aria-pressed',!off);
  document.documentElement.classList.toggle('still',off);
  draw();
}
function scatter(el){
  for(let i=0;i<18;i++){
    const h=document.createElement('b');
    h.textContent='♥';
    h.className='confetti';
    h.style.color=['#73202e','#8a985e','#bf9469','#e6bd55'][i%4];
    el.append(h);
    const a=h.animate([{opacity:0},{opacity:1,offset:.2},{opacity:0,transform:'translate('+((Math.random()-.5)*360)+'px, -'+(70+Math.random()*160)+'px) rotate('+(Math.random()*120-60)+'deg)'}],{duration:1500+Math.random()*1200,easing:'ease-out'});
    a.onfinish=()=>h.remove();
  }
}
const clamp=n=>Math.min(1,Math.max(0,n));
let queued=false;
function draw(){
  queued=false;
  const h=innerHeight;
  const box=rsvp.getBoundingClientRect();
  const e=eyes.getBoundingClientRect();
  const area=fittingRoom.getBoundingClientRect();
  lamp.classList.toggle('fitting-now',area.top<h && area.bottom>0);
  const d=details.getBoundingClientRect();
  const sh=hero.getBoundingClientRect().bottom;
  backTop.classList.toggle('show',scrollY>h*.65);
  firefly.classList.toggle('quiet',box.top<h*.8 || (area.top<h*.8 && area.bottom>h*.2));
  const progress=clamp((h-sh)/(rsvp.offsetTop-h*.25));
  const coversContent=innerWidth<=960 && lampClearance.some(el=>{
    const rect=el.getBoundingClientRect();
    const bottom=h-68-(motionOff?0:progress*Math.min(h*.32,260)*.65);
    return rect.top<bottom+24 && rect.bottom>bottom-105;
  });
  lamp.classList.toggle('show',sh<h*.7 && box.top>h*.54 && !coversContent);
  lamp.style.setProperty('--travel',motionOff?'0px':(progress*Math.min(h*.32,260))+'px');
  eyes.style.setProperty('--slide',motionOff?'0':String(2*clamp((h-e.top)/(h+e.height))-1));
  details.style.setProperty('--lift',motionOff?'0px':clamp(d.top/h)*Math.min(75,h*.07)+'px');
}
function invalidate(){if(!queued){queued=true;requestAnimationFrame(draw)}}
addEventListener('scroll',invalidate,{passive:true});
addEventListener('resize',invalidate);
addEventListener('load',invalidate);
new ResizeObserver(invalidate).observe(document.body);
glow.onclick=()=>setMotion(!motionOff);
motionPref.addEventListener('change',e=>setMotion(e.matches));
setMotion(motionOff);
