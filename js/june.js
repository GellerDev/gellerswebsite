'use strict';
// All points are positions on the uncropped square photograph.
// The image and its light reflections move as a single layer.
const highlights=[
  [[48.9,8.1,1],[79.5,14.6,.62],[49.75,8.2,.38]],
  [[45.4,46.7,.72],[46.7,50.1,.32]],
  [[49.5,81.6,1],[21.3,78.2,.73],[50.3,82.1,.46]]
];
$$('#eyes img').forEach((img,n)=>{
  const layer=document.createElement('div');
  layer.className='filmstrip';
  img.replaceWith(layer);
  layer.append(img);
  highlights[n].forEach(([x,y,scale],i)=>{
    const star=document.createElement('i');
    star.className='twinkle';
    star.style.cssText='left:'+x+'%;top:'+y+'%;--size:'+scale+';animation-delay:-'+(i*1.36+n*.6)+'s';
    star.setAttribute('aria-hidden','true');
    layer.append(star);
  });
});

$$('.scene').forEach((scene,num)=>{
  const light=document.createElement('div');
  light.className='embers';
  light.setAttribute('aria-hidden','true');
  for(let i=0;i<26;i++){
    const dot=document.createElement('i');
    const x=num?48+(i*13.5%9):5+(i*27.8%90);
    const y=num?72+i%6:10+i*7%85;
    dot.style.cssText='left:'+x+'%;top:'+y+'%;--side:'+(i%2?-1:1)*(10+i%7*6)+'px;animation-delay:-'+(i*.72)+'s;animation-duration:'+((num?2.5:4)+i%8*.35)+'s';
    light.append(dot);
  }
  scene.append(light);
});
const sceneObserver=new IntersectionObserver(entries=>{
  for(const item of entries) item.target.classList.toggle('playing',item.isIntersecting);
});
$$('.scene,#eyes').forEach(el=>sceneObserver.observe(el));

const copyPlace=$('#copy-place');
let resetCopy;
copyPlace.onclick=async()=>{
  try {
    await navigator.clipboard.writeText(city);
    copyPlace.textContent='Адрес скопирован';
  } catch {
    const range=document.createRange();
    range.selectNodeContents(document.querySelector('#location p:not(.label)'));
    const selection=window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyPlace.textContent='Адрес выделен для копирования';
  }
  clearTimeout(resetCopy);
  resetCopy=setTimeout(()=>copyPlace.textContent='Скопировать адрес',3000);
};
