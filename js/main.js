'use strict';
const CONFIG = { rsvpUrl: 'https://script.google.com/macros/s/AKfycbzLPIXjBYB2dGSinFC3nax5s-Xd7eUdBW3B_ZeBoAKVzPsoj2vC7ty7K8EUThcqtHop/exec' };

const $ = selector => document.querySelector(selector);
const greeting = new URLSearchParams(location.search).get('guest')?.trim();
if (greeting) {
  const title = $('#greeting');
  const address = greeting.replace(/\s+/g,' ').replace(/[,]+$/, '');
  title.textContent = /[!?.…]$/.test(address) ? address : address + '!';
  title.classList.toggle('long-greeting',address.length>26);
}

const menu = $('#nav');
const burger = $('#burger');
function setMenu(open) {
  menu.classList.toggle('open',open);
  burger.setAttribute('aria-expanded',open);
}
burger.onclick = () => setMenu(!menu.classList.contains('open'));
document.addEventListener('click',e => {if (!burger.contains(e.target)) setMenu(false)});
document.addEventListener('keydown',e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {setMenu(false); burger.focus()}
});

// The countdown marks the start of the calendar date in Yekaterinburg.
const start = new Date('2027-06-02T00:00:00+05:00');
const end = new Date('2027-06-03T00:00:00+05:00');
const stamp = new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/, 'Z');
const title = 'Свадьба Романа и Виолетты';
const city = 'Свердловская область, Каменский район, деревня Перебор, улица Советская, 1а';
$('#map').href='https://yandex.ru/maps/?text='+encodeURIComponent(city);
const campTitle='Вечер у костра с Романом и Виолеттой';
$('#google-next').href='https://calendar.google.com/calendar/render?'+new URLSearchParams({
  action:'TEMPLATE',text:campTitle,dates:'20270603/20270604',location:city,details:'Точное время сообщим позже. https://gellers.ru/'
});
const place='LOCATION:'+city.replaceAll(',', '\\,');
function foldLine(line){
  let count=0;
  let result='';
  for(const char of line){
    const bytes=new TextEncoder().encode(char).length;
    if(count+bytes>75){result+='\r\n ';count=1}
    count+=bytes;
    result+=char;
  }
  return result;
}
$('#google').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
  action:'TEMPLATE',text:title,dates:'20270602/20270603',location:city,details:'Точное время сообщим позже. https://gellers.ru/'
});
const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Gellers//Wedding//RU','BEGIN:VEVENT',
  'UID:wedding-20270602@gellers.ru','DTSTAMP:'+stamp,
  'DTSTART;VALUE=DATE:20270602','DTEND;VALUE=DATE:20270603','SUMMARY:'+title,place,'URL:https://gellers.ru/',
  'DESCRIPTION:Точное время сообщим позже.',
  'END:VEVENT','BEGIN:VEVENT','UID:wedding-20270603@gellers.ru','DTSTAMP:'+stamp,
  'DTSTART;VALUE=DATE:20270603','DTEND;VALUE=DATE:20270604','SUMMARY:'+campTitle,place,
  'DESCRIPTION:Точное время сообщим позже.','END:VEVENT','END:VCALENDAR',''].map(foldLine).join('\r\n');
$('#ics').href = URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}));
function countdown(){
  const s = Math.ceil((start-Date.now())/1000);
  if(s<=0){
    $('.time-note').hidden = true;
    $('.clock p').textContent = Date.now() < end ? 'Этот день настал!' : Date.now()<Date.parse('2027-06-04T00:00:00+05:00') ? 'Встречаемся у костра!' : 'Спасибо, что были с нами!';
    $('#timer').hidden = true;
    if(Date.now()<Date.parse('2027-06-04T00:00:00+05:00')) setTimeout(countdown,60000);
    return;
  }
  const nums = [Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60];
  const units = [['день','дня','дней'],['час','часа','часов'],['минута','минуты','минут'],['секунда','секунды','секунд']];
  $('#timer').innerHTML = nums.map((n,i)=>{
    const last = n%10;
    const form = n%100>=11 && n%100<=14 ? 2 : last===1 ? 0 : last>=2 && last<=4 ? 1 : 2;
    return '<span>'+String(n).padStart(2,'0')+'<small>'+units[i][form]+'</small></span>';
  }).join('');
  setTimeout(countdown,1000);
}
countdown();

const groups = [
  [['Сливочный','F5EEDF'],['Айвори','F2EADA'],['Шампань','EDE0C8'],['Масляный','F2DFA4'],['Светлая охра','E6CE96']],
  [['Матча','A8BC8F'],['Шалфей','AFBFA4'],['Фисташка','C2CFA8'],['Светлая олива','B5BD8E']],
  [['Карамель','A98A6B'],['Кофе с молоком','BFA186'],['Тауп','AB9A86'],['Песочный','D6C3A5']]
];
const header=$('header');
function updateHeader(){ header.classList.toggle('solid',window.scrollY>70) }
addEventListener('scroll',updateHeader,{passive:true});
updateHeader();
const reveal=new IntersectionObserver((entries,watch)=>{
  for(const entry of entries) if(entry.isIntersecting){
    entry.target.classList.add('in');
    watch.unobserve(entry.target);
  }
},{threshold:.12});
document.querySelectorAll('.prints,.together,.fashion').forEach(el=>reveal.observe(el));
