// Последний вдох дракона. Идентификаторы трёх прежних опытов остаются прежними.
;(()=>{
'use strict';
if(!window.WindTasks||!window.WindChem||!window.windInfo)return;
const scenes={
 annex:{name:'Мастерская ветра',floor:218,music:'lab',sym:'compass',img:'img/wind.webp',
   points:[['hall','Выход',42,133],['side0','Меха',134,123],['wnotes','Дневник',239,102],['wkit','Инструменты',347,139],['wlab','Лаборатория',438,98]]},
 wlab:{name:'Лаборатория',floor:224,music:'lab',sym:'flask',img:'img/wind-lab.webp',
   points:[['annex','Мастерская',45,131],['side1','Мембрана',134,112],['wsample','Пробы крови',241,139],['wenzyme','Тайный шкаф',340,100],['wboiler','Котельная',432,130]]},
 wboiler:{name:'Котельная',floor:227,music:'garden',sym:'star',img:'img/wind-boiler.webp',
   points:[['wlab','Лаборатория',58,136],['wglow','Светлячок',148,95],['wfuel','Турбина',250,120],['wchem','Чертёж',350,132],['wcore','Сердце',437,117]]},
 wcore:{name:'Сердце дракона',floor:226,music:'secret',sym:'stars',img:'img/wind-core.webp',
   points:[['wboiler','Котельная',43,143],['wseal','Архив',137,114],['side2','Сердце',233,89],['wvent','Клапаны',355,128],['wchoice','Связь',435,105]]}
};
const daylight='img/wind-dawn.webp';
const mira='img/wind-mira.webp',ren='img/wind-ren.webp';
const rooms=Object.keys(scenes);
const inside=k=>Object.hasOwn(scenes,k);
function install(table,images){
 for(const [key,room] of Object.entries(scenes)){
   table[key]={...room,wind:true};images[key]=room.img;
 }
}
function update(key,d,table,imgs,place){
 if(key==='wcore'){
   const points=scenes.wcore.points.slice();
   if(d.wchoice)points[4]=['wend','Почта',435,105];
   table.wcore.points=points
 }
 if(key==='annex'){
   const src=d.wend&&!d.wguard?daylight:scenes.annex.img;
   if(imgs.annex!==src){imgs.annex=src;place.src=src}
 }
}
// Свет приборов служит ещё одним признаком ремонта.
function paint(ctx,room,d,t,quiet){
 if(quiet)t=1;
 ctx.save();
 function light(x,y,r,color){
   const a=ctx.createRadialGradient(x,y,0,x,y,r);
   a.addColorStop(0,color);a.addColorStop(1,'rgba(0,0,0,0)');
   ctx.globalCompositeOperation='lighter';ctx.fillStyle=a;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 if(room==='annex'){
   if(d.side0&&!d.wend)light(238,156,60+6*Math.sin(t*2),'#7cffff59');
   if(d.wend&&!d.wguard)light(309,125,95,'#7feaff4a')
 }else if(room==='wlab'&&d.side1){
   light(133,146,63,'#56efff45');
   for(let i=0;i<9;i++){const u=(i/9+t*.18)%1;light(133+23*Math.sin(9*u+i),171-u*58,4,'#c6ffffa0')}
 }else if(room==='wboiler'){
   if(d.wfuel)light(242,178,88+Math.sin(8*t)*4,'#ff9d3163');
   if(d.wglow)for(let i=0;i<10;i++){
     const x=145+Math.sin(t+i*22)*43,y=128+Math.cos(t*.69+i*7)*52;
     light(x,y,3+2*Math.cos(t+i),'#f6ff85ea')
   }
 }else if(room==='wcore'&&d.side2){
   const beat=(t*1.08)%1;
   light(238,128,65+Math.max(0,1-8*Math.min(beat,Math.abs(.22-beat)))*39,'#fa354e7c');
   if(d.wvent)for(let i=0;i<14;i++)light(320+(i*11+t*44)%100,132+8*Math.cos(t*3+i),4,'#86fffd9e')
 }
 ctx.restore()
}
const path=['wnotes','side0','side1','wsample','wchem','wfuel','side2','wvent','wchoice','wend'];
const extra=['wkit','wenzyme','wglow','wseal'];
const hubs={wnotes:'annex',side0:'annex',side1:'wlab',wsample:'wlab',wchem:'wboiler',wfuel:'wboiler',side2:'wcore',wvent:'wcore',wchoice:'wcore',wend:'wcore',
 wkit:'annex',wenzyme:'wlab',wglow:'wboiler',wseal:'wcore'};
const gifts=[
 ['wkit','bag','Набор механика','Трещотка, ключ и маслёнка. Открой набор в мастерской и проверь двойное дно.'],
 ['wenzyme','flask','Хрустальный фермент','На грани кристалла выгравирован знак механика. В косом свете он открывает тайные строки.'],
 ['wglow','star','Фонарь светлячка','Светлячок подсвечивает следы старых чернил на бумаге.'],
 ['wseal','ticket','Печать смотрителя','На сургуче две отметки времени. Загляни в тайник архива.'],
 ['wend','stars','Сердце медного дракона','Сохраняет первый ритм ожившего города. Послушай его в кабинете коллекций.']
];
const files={
 wnotes:['Дневник механика','Собери обрывки страниц','book',
 'На полу четыре клочка. Механик Мира записывала секреты между строк учебника. На полях уцелели слова «Прочти в порядке выдоха».',
 'В складке спрятан план. Из мастерской труба идёт прямо под городскую площадь. Рядом детским почерком выведено «Папа, не запирай его».'],
 side0:['Первый вдох','Распусти меха','flask',
 'К крылу дракона подлетает заводная птица. «Я Клёпка. Мира велела охранять его сон. Докажи, что умеешь дышать за него».',
 'Меха расправились. Из груди дракона донёсся тонкий свист. В стене отодвинулась панель, за ней горит свет лаборатории.'],
 side1:['Стеклянная мембрана','Ускорь обмен газов','flask',
 'В колбе плавает модель лёгочного пузырька. Меха исправны, а за стеклом почти нет кислорода. Измени условия обмена.',
 'На стекле выступили синие искры. Теперь кислород проходит через мембрану. Почему же от крыла доносится тревожный звон?'],
 wsample:['Красный курьер','Сравни пробы у крыла','flask',
 'На столе Мира оставила модель кровотока. Одну трубку кто-то переставил. Клёпка ворчит «Кислород в крови есть, а крыло даже не вздрогнет».',
 'После замены курьера крыло приподнялось. Под ним открылся обрывок записки. «Я ушла вниз, к котлу. Ищи меня по тёплым трубам. Мира».'],
 wchem:['Чертёж котла','Уравняй реакцию дыхания','book',
 'На чертеже котёл назван «моделью клетки». Внутри клетки глюкоза окисляется поэтапно, без пламени. Мира рассчитывала расход кислорода для полного окисления глюкозы.',
 'Шесть молекул O₂ на одну молекулу глюкозы. Котёл подаёт ровно столько воздуха, сколько нужно модели. Осталось передать энергию турбине.'],
 wfuel:['Турбина АТФ','Собери дыхательную цепь','star',
 'У котла сидит седая женщина в рабочих очках. «Я Мира. Слежу, чтобы не встала последняя турбина. Город думает, что дракон крадёт воздух. Загляни в его сердце и проверь сам».',
 'Удар. Ещё один. По трубам побежали огни. Мира отпустила ручной привод и впервые за долгую смену села пить чай.'],
 side2:['Четыре искры АТФ','Верни энергию сердцу','stars',
 'Под куполом сияет сердце. Клёпка принесла золотую чешуйку, но отдаст её, только когда загорятся все четыре искры.',
 'От груди дракона к домам ведёт целая сеть труб. Золотая чешуйка затрепетала, как стрелка компаса. Она указывает на пульт вентиляции.'],
 wvent:['Клапаны города','Проверь путь воздуха','compass',
 'Флюгеры на крышах замерли. Воздух из жилых домов всё время возвращается в те же трубы. Переключи каналы и проверь показания датчика.',
 'Ленты на башнях расправились. Дракон приводит в движение вентиляторы. Сто лет назад, когда его усыпили, свежий воздух перестал поступать в город.'],
 wchoice:['Цена пробуждения','Ответь смотрителю','moon',
 'В переговорной трубке голос. «Это смотритель Рен. Дочь моя, уходи оттуда. В ту ночь дракон чуть не сорвал крышу больницы». Мира качает головой. «Тогда не работал регулятор. Сейчас мы его починили».',
 ''],
 wend:['Письмо во вчера','Отправь предупреждение','letter',
 'Часы на почтовой трубе показывают вчерашнюю дату. В окошке лежит точно такой же конверт, какой ты нашёл в мастерской.',
 ''],
 wkit:['Пропавшие инструменты','Найди три инструмента','bag',
 '«Они сами сюда залезли», — говорит Клёпка, прикрывая крылом гнездо из блестящих вещей. Мира попросила вернуть всё, чем можно починить привод.',
 'Под трещоткой нашёлся тонкий ключ. На его бородке выгравирован скрытый ящик. Загляни под двойное дно набора.'],
 wenzyme:['Шкаф ферментов','Разгадай кислотный замок','flask',
 'В шкафу спрятана стеклянная модель фермента. Замок откликается на изменение кислотности. Мира просит проверить, что дело именно в pH.',
 'На хрустальной грани проступил второй оттиск. В архиве этим кристаллом можно прочесть стёртую подпись.'],
 wglow:['Погасший фонарь','Верни свет светлячку','star',
 'Во время остановки котла светлячок замёрз. Клёпка укрыла его шарфом. На пульте можно проверить, вернётся ли свет, если согреть остывшую пробу.',
 'Светлячок выбрался из шарфа и сам залетел в фонарь. Теперь под его светом на бумаге видны следы старых чернил.'],
 wseal:['Подмена в архиве','Сверь пробы и записи','ticket',
 'В рапорте Рена сказано, что до остановки дракона из трубы шёл опасный газ. На пробах есть штампы времени. Проверь, совпадает ли рапорт с записями прибора.',
 'В рапорте Рен поменял подписи местами. Под его печатью спрятан тайник с настоящим приказом.']
};
const tasks={...window.WindTasks,...window.WindChem};
const model=id=>id.startsWith('side')?window.windInfo[0][+id.slice(-1)]:tasks[id.slice(1)];
const doneCount=(d,list)=>list.filter(k=>d[k]).length;
const permitted=(d,r)=>r==='annex'||r==='wlab'&&d.wnotes&&d.side0||r==='wboiler'&&d.wsample||r==='wcore'&&d.wfuel;

function create(ui){
 const {s,travel,show,close,mark,recordAnswer,btn,main,group,p,grid,feedback,art,note,mix,entry,goal,quote,excursion,openCabinet,miss,trainerButton}=ui;
 const d=()=>s.done,owner=()=>window.Trove?.user()||'';
 const act=(id,label,fn,style='',attrs='')=>btn(label,fn,style,`data-w="${id}" ${attrs}`);
 const primary=(id,label,fn)=>act(id,label,fn,'primary');
 const visitor=()=>d().wguard?'Дежурная смена':'Город на крыльях';
 const next=()=>path.find(k=>!d()[k])||'wend';
 function target(){
   const key=next(),here=rooms.indexOf(s.room),need=rooms.indexOf(hubs[key]);
   return here===need?key:rooms[here+Math.sign(need-here)]
 }
 function focus(){
   const id=target();
   return scenes[s.room].points.find(pt=>pt[0]===id)?.[2]||240
 }
 function header(){return 'Ветер · '+(rooms.indexOf(s.room)+1)+' из 4'}
 function task(){
   const id=target();
   if(!d().wintro)return ['Таинственное письмо','Прочти послание','letter'];
   if(inside(id))return [scenes[id].name,'Перейди в следующий зал',scenes[id].sym];
   if(d().wend)return [visitor(),'Итоги и побочные дела','stars'];
   return files[id]
 }
 const count=()=>doneCount(d(),extra);
 function meter(){
   const steps=doneCount(d(),path);
   return `<div class="ws-progress"><span>Пройдено ${steps}/10</span><span>Поручения ${count()}/4</span></div><div class="ws-line" aria-hidden="true">${path.map(k=>'<i class="'+(d()[k]?'lit':'')+'"></i>').join('')}</div>`
 }
 const image=(src,alt)=>`<img class="ws-scene" src="${src}" alt="${alt}">`;
 const mail=msg=>`<blockquote class="ws-mail">${msg}</blockquote>`;
 function enter(){
   if(!inside(s.room))travel('annex');else close();
   if(d().wintro)return;
   function begin(trust){
     mark('wintro');if(trust)mark('wtrust');close()
   }
   function listen(){
     show('Голос в конверте',()=>quote('«Я Клёпка, заводной крапивник. Мира спрятала меня в этом письме. Погоди… Ты тоже видишь на конверте завтрашнее число?»')+
       p('Клёпка отстукивает на стекле три удара. «Запомни этот стук. Так Мира открывает тайники».')+
       group(primary('promise','Обещаю её найти',()=>begin(true)),act('alone','Пока осмотрюсь сам',()=>begin(false))),'Мастерская ветра','letter')
   }
   show('Последний вдох дракона',()=>image(scenes.annex.img,'Спящий медный дракон у стеклянного шара')+
     mail('«Не выгоняй дракона. Я уже пробовал. К утру воздуха всё равно не хватит».')+
     p('Почерк твой. Дата завтрашняя. Горожане винят дракона в том, что им нечем дышать. Механик Мира исчезла. Из конверта доносится стук.')+
     (d().side0?feedback('Прежние опыты зачтены. Открой дневник, чтобы продолжить историю.',true):'')+
     group(primary('begin','Найти дневник Миры',()=>begin(false)),act('listen','Ответить на стук',listen))+
     note('4 зала · 10 сюжетных шагов · 4 поручения. После каждого задания можно сделать перерыв.'),'Мастерская ветра','letter')
 }
 function onward(){close();goal()}
 function goTo(id){
   if(!d().wintro)return enter();
   if(inside(id))return play(id);
   if(s.room!==hubs[id])travel(hubs[id]);
   close();play(id)
 }
 function map(){
   const subs=()=>extra.map((key,i)=>{
     const enabled=permitted(d(),rooms[i]);
     const status=d()[key]?'check':enabled?'star':'lock';
     return act(key,icon(status,23)+'<span><b>'+files[key][0]+'</b><small>'+scenes[rooms[i]].name+(d()[key]?' · Готово':'')+'</small></span>',()=>goTo(key),'ws-case',enabled?'':'disabled')
   });
   show('Карта мастерской',()=>meter()+
    group(primary('main',d().wend?'Вернуться к финалу':task()[1],onward))+
    '<div class="ws-map">'+rooms.map((k,i)=>{
      const open=permitted(d(),k),room=scenes[k];
      return act(k,image(Images[k],'')+'<span>'+icon(open?k===s.room?'check':'right':'lock',19)+room.name+'</span>',()=>k===s.room?close():play(k),k===s.room?'ws-room here':'ws-room',open?'':'disabled')
    }).join('')+'</div>'+
    '<h2>Поручения</h2><div class="ws-cases">'+subs().join('')+'</div>'+
    group(act('book','Улики и тайники',book),act('album','К четырём сценам',excursion.album),act('back','Вернуться в главу',excursion.back)),'Последний вдох дракона','map')
 }
 function journal(){
   if(!d().wintro)return '';
   return '<h2>Мастерская ветра</h2>'+meter()+group(act('resume','Вернуться в мастерскую',enter))
 }
 function book(){
   const pages=s.history.filter(k=>files[k]).reverse();
   show('Дело о пропавшем ветре',()=>meter()+
     (d().wintro?mail(d().wend?'Конверт вернулся к началу дня. Почерк твой, и теперь ты знаешь почему.':'«Не выгоняй дракона. Я уже пробовал». Кто мог отправить это письмо?'):'')+
     group(primary('next',task()[1],onward),act('cases','Карта и поручения',map),
       d().wfuel?act('mira','Поговорить с Мирой',()=>talk('mira')):'',
       d().wvent?act('ren','Расспросить Рена',()=>talk('ren')):'',
       d().wkit?act('drawer',(d().waux?'✓ ':'')+'Двойное дно набора',()=>secret('waux')):'',
       d().wseal?act('archive',(d().wproof?'✓ ':'')+'Тайник в архиве',()=>secret('wproof')):'')+
     (d().wproof?entry('Снятая печать','Рен подменил подписи. Он испугался, что неисправный регулятор снова сорвёт крышу, и скрыл правду от города.'):'')+
     (d().waux?entry('Труба с белой меткой','Из мастерской в город идёт свежий воздух. Отработанный воздух уходит по второй трубе на крышу.'):'')+
     pages.map(k=>entry(files[k][0],model(k)?.why||outcome(k))).join('')+
     note('В главе останутся доступны и прежние записи. В кабинете хранятся твои предметы.'),'Записная книжка Миры','book')
 }
 function hint(){
   const k=next(),info=model(k);
   show('Шёпот у трубы',()=>quote(d().wend?'«Хочешь ещё поискать? На карте остались поручения. А у каждого набора инструментов есть дно. Иногда даже два».':
     '«'+(info?.hint||'Мира проверила регулятор. Теперь выбери, кто будет следить за вентиляцией.')+'»')+
     p(task()[1]+'.')+group(primary('help','К заданию',onward),act('map','Открыть карту',map),act('exit','Вернуться в главу',excursion.back)),'Фосфор','cat')
 }
 function secret(key){
   const first=key==='waux',found=!!d()[key];
   const title=first?'Двойное дно':'Сургучная печать';
   const result=first?'Под крышкой гравировка с двумя каналами. Буквы «В» и «К» означают вход из сада и выход на крышу. Кто-то соединил их в кольцо.':
     '«Простите меня. Я перепутал подписи нарочно. После аварии мне казалось, что так я спасу больницу. Рен». Теперь у Миры есть признание.';
   const s=window.Trove?.state(),pet=window.GardenCollection?.pets[s?.companion]?.[0];
   const aids=[];
   if(first&&d().wtrust)aids.push(['knock','Повторить стук Клёпки']);
   if(!first&&d().wglow)aids.push(['light','Прочесть при свете фонаря']);
   if(!first&&d().wenzyme)aids.push(['crystal','Приложить кристалл']);
   if(pet)aids.push(['pet','Позвать спутника · '+pet]);
   if(s?.built[0])aids.push(['glass','Осмотреть Линзой истины']);
   const unlock=()=>{if(!d()[key])mark(key);Ambience.play('spark');secret(key)};
   const options=first?['Кислород','Углекислый газ','Азот']:['CO₂','O₂','H₂O'];
   const order=mix([0,1,2]);
   function view(wrong){
     show(title,()=>found?feedback(result,true)+group(primary('book','Записи расследования',book),act('stay','Осмотреться',close)):
      p(first?'У замка три символа. Каким простым веществом клетка пользуется как конечным приёмником электронов в дыхательной цепи?':
      'Над замком короткая надпись. «Откроет тот, кто узнает кислотный оксид. В воде он образует слабую угольную кислоту».')+
      (wrong?feedback(first?'Подсказка на крышке изображает две одинаковые буквы O.':'В искомом оксиде есть углерод. Кислород O₂ — простое вещество.'):'')+
      group(...order.map(i=>act('lock'+i,options[i],i===0?unlock:()=>view(true))))+
      (aids.length?note('Или воспользуйся находкой')+group(...aids.map(([id,label])=>act(id,label,unlock,'ok'))):''),'Тайник','lock')
   }
   view(false)
 }
 function toolbox(win){
   const parts=[
    ['Ключ','M26 8a10 10 0 0 0-12 13L4 31l5 5 10-11A10 10 0 0 0 32 13l-6 6-6-6Z'],
    ['Маслёнка','M6 19h20l-3 15H7ZM26 20l10-11M10 19v-7h8v7M7 26Q0 25 5 20'],
    ['Трещотка','M16 17a9 9 0 1 1 9 0l-1 18h-7ZM17 9h6v4h-6Z'],
    ['Напёрсток','M9 31l3-21q8-4 16 0l3 21ZM14 23h12M16 17h8'],
    ['Ложка','M17 20a8 10 0 1 1 6 0v16h-6Z'],
    ['Бубенец','M16 9a4 4 0 1 1 8 0Q31 13 31 24l4 5H5l4-5Q9 13 16 9M16 32q4 6 8 0']
   ];
   const order=mix([0,1,2,3,4,5]),picked=new Set();
   function view(message){
     show('Гнездо Клёпки',()=>p('Найди три вещи, чтобы затянуть гайку, смазать ось и повернуть болт там, где ключом не размахнуться.')+
       '<div class="ws-tools">'+order.map(i=>act('tool'+i,`<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${parts[i][1]}"/></svg>${parts[i][0]}`,()=>{
         if(i>2)return view('«Это моё! Для привода поищи кое-что другое».');
         picked.add(i);if(picked.size===3)win();else view(['Гайка затянута.','Ось больше не скрипит.','Щёлк! Болт поддался.'][i])
       },picked.has(i)?'ok':'',picked.has(i)?'disabled':'')).join('')+'</div>'+
       note('Найдено '+picked.size+' из 3. '+(message||'')),'Поручение Клёпки','bag')
   }
   view()
 }

 function outcome(id){
   if(id==='wchoice')return d().wguard?'Мира включает запасной привод. Горожане будут по очереди вращать колесо, пока дракон спит. Клёпка записалась в первую смену.':
     'Клёпка трижды стучит по стеклу. Дракон открывает глаза и делает первый самостоятельный вдох. На площади один за другим поворачиваются флюгеры.';
   if(id==='wend')return d().wguard?'Ночная смена подошла к концу. Под сводом дремлет дракон. Утренний ветер пахнет садом. И впервые за сто лет на площади никто не боится завтрашнего дня.':
     'Дракон выбирается на балкон. С каждым взмахом крыльев в дома приходит свежий воздух. На крыше больницы дети запускают первого бумажного змея.';
   return files[id][4]
 }
 // Разговоры используют те же ID, что и вопросы в тренажёре.
 function talk(who){
   const isMira=who==='mira',key=isMira?'ch9-011':'ch9-046',name=owner();
   const title=isMira?'Спор у котла':'Свидетель под дождём';
   const options=mix(isMira?[
     ['chain','Часть энергии улавливается в АТФ'],
     ['fire','Вся энергия уходит в виде тепла и света','Так было бы в пламени. В клетке нужно обеспечить энергией, например, сокращение мышц.'],
     ['instant','Клетка окисляет всю глюкозу за один шаг','Каждую стадию ускоряет свой фермент. Как клетка сможет использовать высвободившуюся энергию?']
   ]:[
     ['exhale','16 % O₂ и 4 % CO₂'],
     ['outside','21 % O₂ и 0,04 % CO₂','Это почти обычный наружный воздух. При выдохе кислорода будет меньше, а углекислого газа больше.'],
     ['empty','0 % O₂ и 21 % CO₂','Лишь часть кислорода переходит из альвеол в кровь. В выдохе тоже есть кислород.']
   ]);
   const why=isMira?'Ферменты проводят окисление глюкозы в несколько стадий. Часть энергии клетка запасает в АТФ, часть рассеивается в виде тепла.':
     'Кровь забирает часть кислорода в лёгких и отдаёт углекислый газ. В среднем доля O₂ падает с 21 до 16 %, а доля CO₂ вырастает с 0,04 до 4 %.';
   function view(wrong){
     show(title,()=>image(isMira?mira:ren,isMira?'Мира с Клёпкой':'Рен на посту')+
       quote(isMira?'«Зачем клетке окислять глюкозу поэтапно, если её можно просто сжечь?»':
         '«Клёпка клянётся, что я сам выдохнул прямо в трубку датчика. По какой паре показаний можно узнать обычный выдох человека?»')+
       (wrong?feedback(wrong):'')+
       group(...options.map(([id,label,reason])=>act(id,label,()=>{
         if(owner()!==name)return close();
         if(reason){miss(key);return view(reason)}
         recordAnswer(key,true);
         show(isMira?'Тепло и движение':'Дело в долях',()=>feedback(why,true)+
           p(isMira?'Клёпка важно кивает. «Выходит, от пирожка я могу согреться и взлететь!»':
             'Рен снимает фуражку. «Значит, одной пробы у моего лица для обвинения было мало. Надо проверить пломбы в архиве».')+
           group(primary('stay','Вернуться в зал',close),act('book','К записям Миры',book)),'Разговор у башни','check')
       }))),isMira?'Мира · Ферменты':'Рен · Состав воздуха',isMira?'flask':'compass')
   }
   view()
 }
 function decision(win){
   show('Кому доверить ветер?',()=>image(scenes.wcore.img,'Механизм городских вентиляторов')+
     p('Мира показывает на два рычага. Клапаны исправны. Ветер можно вернуть двумя способами.')+
     (d().wproof?feedback('Рен признался в подлоге. Он согласен открыть башню для всего города.',true):d().wseal?note('Печать смотрителя у тебя. В дневнике есть ещё одна зацепка.'):'')+
     (d().waux?note('На чертеже из набора оба канала отмечены верно. Воздух пойдёт из сада к домам.'):'')+
     group(primary('wake','Разбудить дракона',()=>win()),act('guard','Оставить спать и собрать смену',()=>win(true)),
       act('cases','Сначала проверить улики',map))+
     note('Выбор сохранится. После финала можно посмотреть второй исход.'),'Развязка','compass')
 }
 function post(win){
   show('Твой почерк',()=>p('В конверте чистый лист. Клёпка ставит на нём оттиск твоего пальца. Теперь понятно, кто написал письмо во вчерашний день.')+
     mail('«Не выгоняй дракона. Я уже пробовал. К утру воздуха всё равно не хватит».')+
     p('На обороте виден водяной знак. В крошечных песочных часах растёт ель. А на одной ветке блестит янтарный лист.')+
     group(primary('send','Отправить письмо во вчера',win)),'Остров в часах','letter')
 }
 function replay(){
   show(d().wguard?'Город на крыльях':'Дежурная смена',()=>image(d().wguard?daylight:scenes.annex.img,d().wguard?'Пробуждение дракона':'Дракон отдыхает')+
     p(d().wguard?'Под бой часов дракон взмахнул крыльями. Первый ветер унёс с площади сотни бумажных самолётиков. Мира смеётся, отцепляя один из них от уха.':
       'Дракон делает тихий вдох во сне. Клёпка приносит список дежурных. Впервые за сто лет Рен и Мира вызвались вместе крутить колесо.')+
     note('Так могло быть. Твой выбор и награды сохранены.')+group(primary('done','К своему финалу',end)),'Другой исход','moon')
 }
 function end(){
   show(visitor(),()=>image(d().wguard?scenes.annex.img:daylight,d().wguard?'Сон дракона':'Медный дракон встречает рассвет')+
     p(outcome('wend'))+
     (d().wproof?quote('Рен вывесил на площади настоящий отчёт. «Лучше исправить ошибку сегодня, чем прятать её ещё сто лет».'):'')+
     (count()===4?feedback('Все поручения выполнены. Клёпка забралась в твой карман, будто так и было задумано.',true):'')+
     meter()+feedback('В сумке · Сердце медного дракона',true)+
     group(primary('stay','Остаться в зале',close),window.Cabinet?act('heart','Послушать сердце в кабинете',openCabinet):'',
       trainerButton(),act('cases','Карта и поручения',map),act('alternate','Посмотреть другой исход',replay),
       act('album','К другим приключениям',excursion.album),act('back','Вернуться в главу',excursion.back)),'Письмо отправлено','stars')
 }
 function won(id){
   if(id==='wend')return end();
   const gift=id==='side2'?excursion.item:gifts.find(a=>a[0]===id);
   const side=extra[rooms.indexOf(s.room)];
   show(id==='wchoice'?visitor():files[id][0],()=>p(outcome(id))+
     (model(id)?.why?feedback(model(id).why,true):'')+
     (gift?note('В сумке · '+gift[2]):'')+
     group(primary('next',task()[1],onward),
       !d()[side]&&!extra.includes(id)?act('offer','Поручение · '+files[side][0],()=>play(side),'ws-offer'):'',
       act('stay','Осмотреться',close),
       id==='wfuel'?act('mira','Поспорить с Мирой',()=>talk('mira')):'',
       id==='wvent'?act('ren','Расспросить Рена',()=>talk('ren')):'',
       id==='wkit'?act('drawer','Проверить двойное дно',()=>secret('waux')):'',
       id==='wseal'?act('archive','Открыть тайник под печатью',()=>secret('wproof')):'',
       extra.includes(id)?act('map','Все поручения',map):'')+meter(),'Запись в дневнике','check');
   const toast=document.querySelector('#dialog > .zc-toast');
   if(toast){
     const dest=document.querySelector('#sheet .feedback');
     if(dest){dest.append(toast.cloneNode(true));toast.remove()}
   }
 }
 function run(id){
   const info=model(id),who=owner(),epoch=s.epoch;
   function valid(){
     if(owner()===who&&epoch===s.epoch)return true;
     show('Сохранение изменилось',()=>p('В другой вкладке сменился ученик или началась новая игра. Вернись к заданию.')+group(main('На карту',map)));
     return false
   }
   const win=guard=>{
     if(!valid())return;
     if(id==='wchoice'&&guard===true&&!d().wchoice)mark('wguard');
     mark(id);
     if(!d()[id])return;
     if(info?.id)recordAnswer(info.id,true);
     Ambience.play(id==='wend'||id==='side2'?'win':'correct');won(id)
   };
   if(id==='wkit')return toolbox(win);
   if(id==='wchoice')return decision(win);
   if(id==='wend')return post(win);
   const controls={...ui,win,miss(){if(valid())miss(info.id)},
     show(title,body){show(title,body,scenes[s.room].name+' · '+(extra.includes(id)?'Поручение':(path.indexOf(id)+1)+'/10'),files[id][2])}};
   if(id.startsWith('side'))window.windLeaf(1,+id.slice(-1),controls);
   else info.run(controls)
 }
 function play(id){
   if(id==='hall')return excursion.back();
   if(!d().wintro)return enter();
   if(inside(id)&&permitted(d(),id))return travel(id);
   if(!files[id]||(!extra.includes(id)&&id!==next()&&!d()[id])){
     return show('Сначала нужна зацепка',()=>p('Подойди к следующей точке расследования. Она отмечена золотым ромбом.')+
       group(primary('next',task()[1],onward),act('map','Карта мастерской',map)),scenes[s.room].name,'lock')
   }
   if(d()[id]){
     if(id==='wend')return end();
     return show(files[id][0],()=>p(outcome(id))+(model(id)?.why?feedback(model(id).why,true):'')+
       group(model(id)?primary('run','Повторить опыт',()=>run(id)):'',
         id==='wfuel'?act('mira','Поспорить с Мирой',()=>talk('mira')):'',
       id==='wvent'?act('ren','Расспросить Рена',()=>talk('ren')):'',
       id==='wkit'?act('drawer','Проверить двойное дно',()=>secret('waux')):'',
         id==='wseal'?act('archive','Открыть тайник',()=>secret('wproof')):'',
         act('next',task()[1],onward),act('stay','Осмотреться',close)),'Из дневника',files[id][2])
   }
   const step=files[id],info=model(id),side=extra.includes(id);
   function intro(help=false){
     show(step[0],()=>meter()+
       (id==='wfuel'?image(mira,'Мира и заводной крапивник Клёпка'):id==='wchoice'?image(ren,'Рен у переговорного окна'):'')+
       p(step[3])+(help?quote(info.hint)+
         (id==='wfuel'?note('НАДН приносит электроны. H⁺ — ион водорода. АДФ присоединяет фосфат, и получается АТФ. Матрикс — внутреннее пространство митохондрии.'):''):'')+
       group(primary('run',step[1],()=>run(id)),info?.hint&&!help?act('hint','Подсказка',()=>intro(true)):'',
         side?act('later','Оставить на потом',close):''),
       side?'Поручение · '+scenes[s.room].name:'История · '+(path.indexOf(id)+1)+' из 10',step[2])
   }
   intro()
 }
 return {enter,target,task,focus,header,play,hint,book,journal,map,items:gifts}
}
window.WindStory=Object.freeze({install,inside,create,update,paint})
})();
