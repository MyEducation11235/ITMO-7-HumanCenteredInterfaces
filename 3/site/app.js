const get = id => document.getElementById(id);
const form = get('filters');
const card = get('card');
const counterId = 115918239;
const debugEvents = new URLSearchParams(location.search).get('debug') === '1';
const sendEvents = counterId > 0 && !debugEvents &&
  location.hostname === 'myeducation11235.github.io';
let searchId = 0;
let sequence = 0;
if(sendEvents){
  window.ym = window.ym || function(){ (window.ym.a ||= []).push(arguments); };
  window.ym.l = Date.now();
  const src = 'https://mc.yandex.ru/metrika/tag.js?id=' + counterId;
  if(!Array.from(document.scripts).some(script => script.src === src)){
    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    document.head.append(script);
  }
  window.ym(counterId,'init',{
    ssr:true, webvisor:true, clickmap:true, ecommerce:'dataLayer',
    referrer:document.referrer, url:location.href, accurateTrackBounce:true, trackLinks:true
  });
}
function track(event,params = {}){
  const data = {step_no:++sequence,...params};
  if(debugEvents) console.log(event,data);
  if(sendEvents){
    try { window.ym(counterId,'reachGoal',event,data); }
    catch(error){ console.warn('Ошибка Метрики',error); }
  }
}
const cafe = 'Кафе', restaurant = 'Ресторан', bar = 'Бар', bakery = 'Пекарня';
// Название, тип, дом, часы по будням и выходным. Запятая разделяет смены.
const streets = {
  'Арбат': [
    ['Зёрна', cafe, 6, '08:00-20:00', '09:00-21:00'],
    ['Тёплый двор', restaurant, 18, '12:00-23:00', '12:00-23:30'],
    ['Булочная № 21', bakery, 21, '07:00-19:00', '08:00-20:00'],
    ['Пломбир', cafe, 32, '09:00-18:00', '10:00-19:00'],
    ['Винил', bar, 38, '17:00-23:30', '16:00-23:30'],
    ['Соль и дым', restaurant, 46, '13:00-22:00', '12:00-18:00,18:30-23:00'],
    ['Базилик', restaurant, 52, '11:00-22:00', '12:00-22:00']
  ],
  'Новый Арбат': [
    ['Миндаль', cafe, 7, '08:00-21:00', '10:00-22:00'],
    ['Лампа', bar, 11, '18:00-23:30', '16:00-23:30'],
    ['Полдень', restaurant, 15, '11:00-21:00', '12:00-23:00'],
    ['Слойка', bakery, 25, '08:00-17:00', '09:00-20:00'],
    ['Фасоль', cafe, 29, '09:00-18:00', '10:00-19:00']
  ],
  'Тверская': [
    ['Клевер', cafe, 3, '08:00-22:00', '10:00-21:00'],
    ['Корица', bakery, 8, '07:00-19:00', '09:00-17:00'],
    ['Розмарин', restaurant, 12, '12:00-22:00', '11:00-23:00'],
    ['Север', bar, 17, '18:00-23:00', '15:00-23:30']
  ],
  'Никольская': [
    ['Финик', cafe, 1, '08:00-18:00', '09:00-20:00'],
    ['Вечер', bar, 6, '17:00-23:00', '18:00-23:30'],
    ['Печь', bakery, 10, '07:00-17:00', '09:00-19:00'],
    ['Листва', restaurant, 21, '11:00-22:00', '12:00-23:00']
  ],
  'Пятницкая': [
    ['Сад', restaurant, 8, '11:00-21:00', '12:00-22:00'],
    ['Крендель', bakery, 13, '08:00-20:00', '09:00-18:00'],
    ['Исток', bar, 22, '17:00-23:00', '16:00-23:00'],
    ['Манго', cafe, 32, '09:00-20:00', '10:00-21:00']
  ],
  'Покровка': [
    ['Маяк', bar, 5, '18:00-23:00', '17:00-23:00'],
    ['Лён', cafe, 9, '08:00-19:00', '10:00-20:00'],
    ['Пирог', bakery, 16, '08:00-20:00', '09:00-19:00'],
    ['Терраса', restaurant, 28, '12:00-22:00', '13:00-23:00']
  ]
};

function normalizeStreet(value){
  return value.toLowerCase().replace(/[.,]/g,' ').trim().replace(/\s+/g,' ')
    .replace(/^москва /,'').replace(/^(улица|ул) /,'').replace(/ (улица|ул)$/,'');
}

function readFilters(){
  const input = normalizeStreet(get('street').value);
  const street = Object.keys(streets).find(name => normalizeStreet(name) === input);
  const types = Array.from(form.querySelectorAll('input:checked'), box => box.value);
  return {street, day:get('day').value, weekend:get('day').selectedIndex >= 6,
    start:get('start').value, end:get('end').value, types};
}

function matchesTime(hours, {start,end}){
  if(!start && !end) return true;
  return hours.split(',').some(range => {
    const [open,close] = range.split('-');
    return (!start || (open <= start && start < close)) &&
           (!end || (open < end && end <= close));
  });
}

function search(query){
  const rows = streets[query.street];
  return rows.map(([name,type,house,weekday,weekend],index) => ({
    name,type,house,street:query.street, weekday,weekend,
    hours:query.day ? (query.weekend ? weekend : weekday) : null,
    x:8 + 84 * index / (rows.length-1)
  })).filter(p => !query.types.length || query.types.includes(p.type))
    .filter(p => p.hours ? matchesTime(p.hours,query) :
      matchesTime(p.weekday,query) || matchesTime(p.weekend,query));
}

function address(p){ return 'ул. ' + p.street + ', ' + p.house; }
function schedule(p){
  const format = hours => hours.replaceAll('-', '–').replaceAll(',', ', ');
  return p.hours ? format(p.hours) :
    'Пн–Пт ' + format(p.weekday) + ' · Сб–Вс ' + format(p.weekend);
}

function meeting(q){
  const time = q.start && q.end ? q.start + '–' + q.end :
    q.start ? 'с ' + q.start : q.end ? 'до ' + q.end : '';
  return [q.day,time].filter(Boolean).join(' · ');
}
// Условия задания неизменны, даже если пользователь пропустил фильтры.
function fitsTask(p){
  return p.street === 'Арбат' && [cafe,restaurant].includes(p.type) &&
    matchesTime(p.weekend,{start:'17:00',end:'19:00'});
}
function showCard(p,q,source){
  const details = {search_id:q.id,place:p.name,source,match:Number(fitsTask(p))};
  get('kind').textContent = p.type;
  get('name').textContent = p.name;
  get('address').textContent = 'Москва, ' + address(p);
  get('hours').textContent = (q.day ? q.day + ' · ' : '') + schedule(p);
  get('details').textContent = q.day && q.start && q.end
    ? 'Открыто всё время встречи с ' + q.start + ' до ' + q.end + '.'
    : 'Проверьте часы работы на день и время встречи.';
  get('details').hidden = false;
  get('choose').hidden = false;
  get('choose').onclick = () => {
    get('kind').textContent = '✓ Место встречи выбрано';
    get('details').hidden = !meeting(q);
    get('details').textContent = meeting(q);
    get('choose').hidden = true;
    get('back').focus();
    track('place_confirm',details);
  };
  card.showModal();
  track('card_open',details);
}
get('close').onclick = get('back').onclick = () => card.close();

function render(q){
  const found = search(q);
  const list = get('list'), pins = get('pins');
  list.replaceChildren();
  pins.replaceChildren();
  get('results').hidden = false;
  get('summary').textContent = found.length ? 'Найдено мест (' + found.length + ')' : 'Подходящих мест нет';
  get('criteria').textContent = ['ул. ' + q.street, meeting(q)].filter(Boolean).join(' · ');
  const y = 210;
  get('streetLabel').textContent = q.street;
  if(!found.length){
    list.innerHTML = '<p>Попробуйте другой интервал. Улица и типы заведений сохранятся.</p><br><button type="button">Изменить время</button>';
    list.querySelector('button').onclick = () => get('start').focus();
  }
  found.forEach((p,i) => {
    const item = document.createElement('button');
    item.className = 'item';
    item.innerHTML = `<span class="num">${i+1}</span><span><b>${p.name}</b><small>${p.type} · ${address(p)}</small><em>${schedule(p)}</em></span>`;
    const pin = document.createElement('button');
    pin.className = 'pin';
    pin.textContent = i+1;
    pin.setAttribute('aria-label',p.name + ', ' + address(p));
    pin.style.left = p.x + '%';
    pin.style.top = (y-13)/420*100 + '%';
    item.onclick = () => showCard(p,q,'list');
    pin.onclick = () => showCard(p,q,'map');
    list.append(item);
    pins.append(pin);
  });
  track('search_results',{search_id:q.id,total:found.length,matched:found.filter(fitsTask).length});
}

form.oninput = () => {
  get('error').textContent = '';
  get('results').hidden = true;
};
form.onsubmit = event => {
  event.preventDefault();
  const q = readFilters();
  q.id = ++searchId;
  const invalidTime = q.start && q.end && q.start >= q.end;
  track('search_submit',{search_id:q.id,street:q.street || 'unknown',
    day:q.day || 'any',start:q.start || 'any',end:q.end || 'any',
    types:q.types.join(', ') || 'all',
    status:!q.street ? 'unknown_street' : invalidTime ? 'invalid_time' : 'ok'});
  if(!q.street){
    get('error').textContent = 'Улица не найдена. Доступные улицы в Москве — ' + Object.keys(streets).join(', ') + '.';
    get('street').focus();
    return;
  }
  if(invalidTime){
    get('error').textContent = 
      'Время окончания должно быть позже начала в пределах одного дня.';
    return;
  }
  render(q);
  get('summary').focus();
};
track('site_open');



