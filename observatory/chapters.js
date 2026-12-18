// Порядок определяет номера в ссылках и ключах сохранений. Новые главы добавляем в конец.
const adventures=[
 {number:'I',title:'Ферменты и дыхание',subject:'Ферменты и дыхание',steps:['letter','scope','tree'],questions:NightBank,emblem:'moon',
  enter:['Сначала письмо','На столе в Звёздном зале светится конверт. Фосфор сидит на ключе и ждёт, когда ты его откроешь.'],
  gate:['Скрытая дверь','За телескопом что-то есть. Сначала нужно восстановить прибор.'],
  empty:'Пока пусто. На столе лежит письмо.',barsHint:'Три такта в лаборатории, два в оранжерее и один у древа света.'},
 {number:'II',title:Dawn.title,subject:'Фотосинтез',steps:['bird','dial','flower'],questions:DawnBank,emblem:'moon',story:Dawn,play:createSunlight,
  enter:['Заперто','Сначала подойди к медному стрижу слева от часов.'],gate:['Нет лестницы','Верни часам обе стрелки и реши задачу циферблата.'],
  empty:'Пока пусто. У часов ждёт медный стриж.',tune:'Мелодия рассвета',barsHint:'Три такта в Зале призм и три в Саду дождя.'},
 {number:'III',title:Express.title,subject:'Пищеварение',steps:['ticket','route','wheel'],questions:RailBank,emblem:'train',story:Express,play:createRailway,
  enter:['Нужен билет','Крылатая касса на перроне ждёт пассажиров.'],gate:['Кабина заперта','Собери печати пекарни и буфета, а затем переведи стрелку на перроне.'],
  empty:'Сначала получи билет в крылатой кассе.',tune:'Колёса в облаках',barsHint:'Три такта в пекарне и три в вагоне-буфете.'},
 {number:'IV',title:Island.title,subject:'Экология',steps:['compass','bell','beam'],questions:TideBank,emblem:'beacon',story:Island,play:createTide,
  enter:['Сначала компас','На пристани у воды стоит компас с двумя стрелками. Загляни под крышку.'],
  gate:['Маяк закрыт','Найди два цветных стекла и позвони в колокол на пристани.'],
  empty:'Пока пусто. Проверь компас у воды.',tune:'Зов прилива',barsHint:'Три такта в Роще эха и три в лагуне.'}
];
const chapterParam=new URLSearchParams(location.search).get('chapter');
const chapterId=adventures.findIndex((_,i)=>String(i+1)===chapterParam)+1||1;
const adventure=adventures[chapterId-1],story=adventure.story;
const [firstStep,gateStep,lastStep]=adventure.steps;
const DAY=chapterId===2,TRAIN=chapterId===3,TIDE=chapterId===4;
