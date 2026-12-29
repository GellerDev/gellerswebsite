'use strict';
// The eight answers get their own acknowledgement, even with motion turned off.
const answers={
  yes:      ['🥂','#e9b25c','bubbles','Ура! Уже предвкушаем встречу!'],
  no:       ['💌','#d797a9','sway','Будем скучать. Спасибо, что предупредили!'],
  both:     ['✨','#90c8b1','orbit','Два дня вместе! От первого тоста до последнего уголька.'],
  ceremony: ['💐','#d79079','bloom','Встретимся под цветочной аркой!'],
  camp:     ['🔥','#e4974b','rise','Придержим для вас место у костра.'],
  solo:     ['🌟','#b6a2d4','spin','До встречи на танцполе!'],
  pair:     ['🕊️','#89b4c7','pair','Как здорово, что вы вдвоём!'],
  group:    ['🎉','#a6b871','fan','Чем больше компания, тем веселее!']
};

// Each row follows the order of the flavours within one drink.
const wineMarks='🌾 🍐 🍑 🍯';
const flavourMarks={
  'Игристое':'💎 🫧 '+wineMarks,
  'Белое вино':wineMarks, 'Красное вино':'🍂 🍒 🍇 🍫',
  'Розовое вино':'🌸 🍓 🍑 🍬','Безалкогольное вино':'🌱 🍏 🍐 🍯',
  'Вермут':'🤍 🌹 🌷 ❄️',
  'Пиво':'🌾 🌒 🌻 🌿 ☕ 🫧 ☁️ 🍫 🍒',
  'Сидр':'🍏 🍐 🍒 🫐',
  'Водка':'❄️ 🍋 🔴 🫐 🌼 🌲 🍂 🍯',
  'Джин':'🌲 🍊 🌹 🐈 🍋 🍓 💎',
  'Ром':'🐚 🌞 🌚 🌶️ 🪵 🥥 🍍',
  'Текила':'🌙 ☀️ 🌵 🪵',
  'Настойки':'🍒 🍁 🔴 🍓 🫐 🟠 🍋 🌲 🌱 🌶️ 🍯 🌾',
  'Ликёр':'🥛 ☕ 🍫 🥥 🍊 🍓 🌰 🍋',
  'Безалкогольное пиво':'☀️ 🌾 🌙 🌿 ☁️ 🍊 🍒 🍓',
  'Лимонад':'🍋 🌿 🍐 🌲 🍓 🫚 🍬 🍨 🔴 🍃 🥤',
  'Сок':'🍎 🍊 🍒 🍍 🥭 🍅',
  'Вода':'💧 🫧 🌊',
  'Кофе':'☕ ☁️ 🥛 🤎 🪶 🍦 🐄 🌙',
  'Чай':'🍂 🍃 🍊 🌼 🥛 🌿 🌱 🫐 ☀️ 🍋'
};
const paths=['bloom','spin','rise','fan','sway','pair','bubbles','orbit'];
const marks=new WeakMap();
function markChoice(input,icon,color,path,seed,companion='✦'){
  const label=input.closest('label');
  const badge=label.querySelector('span')||label;
  label.style.setProperty('--choice',color);
  if(!label.querySelector('i')){
    const mark=document.createElement('i');
    mark.className='choice-mark';
    mark.setAttribute('aria-hidden','true');
    mark.textContent=icon;
    if(badge===label)badge.append(mark);
    else badge.prepend(mark);
  }
  marks.set(input,{icon,path,seed,companion});
}
for(const [i,input] of $$('#form input[type=radio]').entries()){
  const [icon,color,path]=answers[input.value];
  markChoice(input,icon,color,path,i);
}
for(const [index,[name,icon,color]] of drinks.entries()){
  const flavours=flavourMarks[name]?.split(' ');
  for(const [i,input] of $$('[name="drink:'+name+'"]').entries()){
    const symbol=flavours?.[i]||cocktails[input.value]?.icon||icon;
    const seed=index*24+i+10;
    const kind=name==='Кофе'?'rise':name==='Чай'?'sway':paths[(index+i)%paths.length];
    const tone=flavours||name==='Коктейли'
      ?'color-mix(in srgb,'+color+' 54%,hsl('+((seed*137)%360)+' 65% 65%))':color;
    markChoice(input,symbol,tone,kind,seed,symbol===icon?'✦':icon);
  }
}
markChoice(otherDrink,'✨','#b59bda','orbit',900);

// Render above the scrolling menus. The particles cannot intercept clicks or move the form.
function playChoice(target,icon,path,seed,companion='✦'){
  if(motionOff||!target.animate)return;
  const box=target.getBoundingClientRect();
  document.querySelectorAll('.choice-burst').forEach(node=>node.remove());
  const burst=document.createElement('div');
  burst.className='choice-burst';
  burst.setAttribute('aria-hidden','true');
  burst.style.left=Math.max(28,Math.min(innerWidth-28,box.left+box.width*.7))+'px';
  burst.style.top=box.top+box.height*.4+'px';
  burst.style.color=getComputedStyle(target).getPropertyValue('--choice').trim()||'#ba8543';
  document.body.append(burst);
  const clear=()=>burst.remove();
  window.addEventListener('scroll',clear,{once:true,passive:true});
  const count=6+seed%3;
  for(let i=0;i<count;i++){
    const speck=document.createElement('i');
    speck.textContent=i===0?icon:i===1?companion:['✧','✦','·','✶','˚'][(seed+i)%5];
    burst.append(speck);
    const side=i%2?1:-1;
    const angle=i/count*2*Math.PI+seed*.35;
    const size=34+((seed*7+i*13)%35);
    const frames=[0,.28,.65,1].map(t=>{
      let x=0,y=-size*t,turn=side*t*22;
      switch(path){
        case 'bubbles':x=side*size*t*.48+9*Math.sin(t*7+i)*t;y*=1.45;break;
        case 'sway':x=side*size*t*.52+16*Math.sin(t*5+i)*t;turn=28*Math.sin(6*t+i);break;
        case 'bloom':x=size*t*Math.cos(angle);y+=size*t*Math.sin(angle)*.78;break;
        case 'spin':x=size*t*Math.sin(angle+t*3);turn=side*t*300;break;
        case 'pair':x=side*size*Math.sin(t*Math.PI)*.76;y*=1.4;break;
        case 'orbit':x=size*t*Math.cos(angle+t*4);y+=size*t*Math.sin(angle+t*4)*.64;break;
        case 'rise':x=side*(8+3*i)*t+10*t*Math.sin(t*7);y*=1.6;break;
        case 'fan':x=side*(i+1)*10*t;y-=size*Math.sin(Math.PI*t)*.7;break;
      }
      const scale=t===0 ? .15 : t===1 ? .5 : 1;
      return {transform:'translate('+x+'px,'+y+'px) rotate('+turn+'deg) scale('+scale+')',opacity:t===0||t===1?0:1,offset:t};
    });
    speck.animate(frames,{duration:690+(seed*19+i*23)%235,easing:'ease-out',fill:'both'});
  }
  setTimeout(()=>{
    window.removeEventListener('scroll',clear);
    clear();
  },960);
}
form.addEventListener('allflavours',event=>{
  const menu=event.target.closest('.drink-list');
  const index=drinks.findIndex(d=>d[0]===menu.getAttribute('aria-label'));
  if(index>=0)playChoice(event.target,drinks[index][1],paths[index%paths.length],index);
});
function showAnswer(input){
  const section=input.closest('fieldset');
  let note=section.querySelector('.choice-note');
  if(!note){
    note=document.createElement('output');
    note.className='choice-note';
    section.append(note);
  }
  note.textContent=answers[input.value][3];
}
form.addEventListener('change',event=>{
  const input=event.target;
  if(!input.checked)return;
  if(input.type==='radio')showAnswer(input);
  if(input.closest('.child-toggle')){
    const n=Array.from(guests.children).indexOf(input.closest('.guest-row'));
    markChoice(input,'🧸','#e4ae82','fan',920+n);
  }
  const mark=marks.get(input);
  if(mark)playChoice(input.closest('label'),mark.icon,mark.path,mark.seed,mark.companion);
});
window.addEventListener('pageshow',()=>$$('#form input[type=radio]:checked').forEach(showAnswer));
