// Each preset stores the two outfits together. A negative index hides an optional piece.
function initAtelier() {
  const colours = [...groups.flat(), ['Какао','76553F'],['Шоколад','4C322A'],['Бургунди','73202E']];
  const items = ['Платье','Накидка','Бант','Шарф','Туфли','Клатч','Пиджак','Брюки','Рубашка','Галстук','Туфли','Носки'];
  const presets = [
    ['Матча и крем', 5,0,15,-1,10,2, 10,10,0,15,14,11],
    ['Лимонный сад', 3,-1,-1,6,12,15, 5,12,1,2,13,15],
    ['Шампань', 2,11,-1,-1,15,13, 12,9,0,15,14,9],
    ['Шалфей', 6,-1,0,-1,13,15, 11,11,2,5,15,14],
    ['Карамель', 9,2,3,-1,12,15, 2,10,0,-1,14,15],
    ['Фисташка', 7,-1,-1,15,0,12, 8,8,0,9,13,15],
    ['Мёд и кофе', 4,0,-1,-1,9,15, 9,12,1,15,14,13],
    ['Олива и лён', 8,-1,15,-1,13,2, 12,5,0,-1,15,11]
  ];
  const optional = [1,2,3,5,9], accents = [2,3,4,5,9,10,11];
  const shapes = items.map((_,i)=>$('#tailor [data-item="'+i+'"]'));
  const history = [];
  let person=0, selected=[0,6], preset=0, custom=false;
  let coloursOn=presets[0].slice(1), base=coloursOn.map(c=>c===15?9:c);
  const button=(parent,text)=>{
    const b=document.createElement('button');
    b.type='button'; b.textContent=text;
    $(parent).append(b); return b;
  };
  function remember(){
    if(history.length===48) history.shift();
    history.push({person,selected:[...selected],preset,custom,coloursOn:[...coloursOn],base:[...base]});
  }
  function choose(i){
    person=i<6?0:1; selected[person]=i; render();
  }
  function paint(i){
    const shade=coloursOn[i], shape=shapes[i];
    shape.style.display=shade<0?'none':'';
    if(shade<0)return;
    const hex=colours[shade][1];
    shape.setAttribute('fill','#'+hex);
    if(![0,6,7,8].includes(i))return;
    // Keep the original satin highlights and the weave of the suit.
    const values=hex.match(/../g).map(v=>parseInt(v,16)/255);
    const matrix=values.flatMap(c=>[.27,.91,.09,0,c-1.14]);
    $('#tailor #tone'+i+' feColorMatrix').setAttribute('values',[...matrix,0,0,0,1,0].join(' '));
    shape.setAttribute('filter','url(#tone'+i+')');
  }
  function change(shade){
    const i=selected[person];
    if(coloursOn[i]===shade)return;
    remember();
    if(shade===15){
      const prev=coloursOn.indexOf(15,person*6);
      if(prev!==-1 && prev<(person+1)*6)coloursOn[prev]=base[prev];
    }
    if(shade!==15)base[i]=shade;
    coloursOn[i]=shade;
    custom=true;
    render();
  }
  const pieces=items.map((name,i)=>{
    const b=button('#pieces',name);
    b.onclick=()=>choose(i);
    shapes[i].onclick=()=>choose(i);
    if([0,6,7,8].includes(i))$('#tailor defs').insertAdjacentHTML('beforeend','<filter id="tone'+i+'" color-interpolation-filters="sRGB"><feColorMatrix type="matrix"/></filter>');
    return b;
  });
  const swatches=colours.map(([name,hex],n)=>{
    const b=button('#tones','');
    b.style.setProperty('--tone','#'+hex);
    b.title=name; b.setAttribute('aria-label',name);
    b.onclick=()=>change(n);
    return b;
  });
  function render(){
    const i=selected[person], shade=coloursOn[i];
    $$('[data-look]').forEach((b,j)=>b.setAttribute('aria-pressed',j===person));
    pieces.forEach((b,j)=>{
      paint(j);
      b.hidden=Math.floor(j/6)!==person;
      b.setAttribute('aria-pressed',i===j);
      b.setAttribute('aria-label',items[j]+', '+(coloursOn[j]<0?'снято':colours[coloursOn[j]][0]));
      b.classList.toggle('off',coloursOn[j]<0);
      b.style.setProperty('--tone',coloursOn[j]<0?'transparent':'#'+colours[coloursOn[j]][1]);
    });
    swatches.forEach((b,n)=>{
      b.setAttribute('aria-pressed',n===shade);
      b.disabled=(n===15&&!accents.includes(i))||(n===14&&[0,6,7,8].includes(i));
      b.title=b.disabled?colours[n][0]+' · только для деталей':colours[n][0];
    });
    $('#wear').checked=shade>=0;
    $('#optional').hidden=!optional.includes(i);
    $('#choice').textContent=items[i]+' · '+(shade<0?'Без аксессуара':colours[shade][0]);
    $('#variant').textContent=custom?'Ваш вариант':'Сочетание '+(preset+1)+' из '+presets.length;
    $('#pair-name').textContent=presets[preset][0];
    $('#back-look').disabled=!history.length;
  }
  $('#wear').onchange=()=>{const i=selected[person];change($('#wear').checked?(base[i]>=0?base[i]:2):-1)};
  $('#next-look').onclick=()=>{
    remember();
    preset=(preset+1)%presets.length;
    coloursOn=presets[preset].slice(1);
    base=coloursOn.map(c=>c===15?9:c);
    custom=false;render();
    if(!motionOff)$('#next-look svg').animate({transform:['rotate(0)','rotate(360deg)']},{duration:520,easing:'ease-out'});
  };
  $('#back-look').onclick=()=>{
    if(!history.length)return;
    ({person,selected,preset,custom,coloursOn,base}=history.pop());
    render();
  };
  $$('[data-look]').forEach((b,n)=>b.onclick=()=>choose(selected[n]));
  render();
}
initAtelier();
