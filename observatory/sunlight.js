'use strict';
// «Застывший рассвет». Значения датчиков условные, подбираются для сравнения опытов.
function createSunlight({s,show,close,travel,mark,notice,catTalk,starMap,finale,
 btn,main,p,art,group,grid,feedback,quote,note,miss,pick,reward,direct,mix,sheet}){
 const pic=(alt,body)=>art(`<svg viewBox="0 0 336 146" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${alt}" font-family="Arial,sans-serif" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`);
 const label=(x,y,t,c='#ffe0a1',size=15)=>`<text text-anchor="middle" x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="600">${t}</text>`;
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const light='#fff0c5',mint='#8ff4d4',gold='#ffca72';
 const choice=(text,fn,yes)=>btn(text,fn,yes?'selected':'','aria-pressed="'+yes+'"');
 const submit=(text,fn,ready)=>group(btn(text,fn,'primary',ready?'':'disabled'));
 // Сенсорные зоны на рисунке ведут к тем же кнопкам, что и управление с клавиатуры.
 function diagramInput(selector,zone){
   const svg=sheet.querySelector('.illustration svg');
   svg.classList.add('interactive');
   svg.onclick=e=>{
     const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
     const i=zone(point.x,point.y);
     if(i>=0)sheet.querySelectorAll(selector)[i]?.click()
   }
 }
 const panel=(title,body,caption,icon,keep=false)=>{
   const scroll=sheet.scrollTop;
   show(title,body,caption,icon);
   if(keep)sheet.scrollTop=scroll
 };
 const ticks=(x,y,r,n)=>repeat(n,i=>`<path transform="translate(${x} ${y}) rotate(${360*i/n})" d="M0 -${r}v${i%3?4:9}" stroke="${i%3?'#ac8260':gold}" stroke-width="2"/>`);
 function clock(open){
   return pic(open?'Часы открыли путь на террасу.':'Часы остановились в 06:12.',
    `<g transform="translate(168 73)">
     ${[-1,1].map(dir=>`<g transform="scale(${dir} 1)" fill="${open?gold:'#554867'}" stroke="#edbf75" stroke-width="1.6">
     <path d="M52-15Q105-8 149-56Q138-14 109-5L129-11Q111 22 76 18L91 26Q78 40 48 25Z"/>
     <path d="M61 1Q109 3 132-33M61 8Q98 18 119-4M69 15L98 12" fill="none" stroke="#ab7149"/></g>`).join('')}
     <circle r="67" fill="#714329" stroke="#efc377" stroke-width="2"/>
     <circle r="61" fill="#152339" stroke="#ca8a52" stroke-width="3"/>
     ${ticks(0,0,57,36)}
     <circle r="40" fill="#283b4b" stroke="#cb985d"/>
     ${label(0,7,open?'✦':'06:12',light,open?36:22)}</g>`)
 }
 function bird(){
   Ambience.play('pick');
    show('За дверью стучали',()=>clock(false)+p('На пороге медный стриж. Он пытается взлететь, но медные перья не шевелятся. За его спиной замерли часы. В циферблате две выемки в форме крыльев.')+
    quote('«Вега, я ждал завтрака целую минуту. Уже в тридцатый раз». Фосфор показывает на часы.')+
    p('Собери свет в левом зале и отыщи источник кислорода за правой дверью. Оба крыла нужны, чтобы утро продолжилось.')+
    group(main(s.done.bird?'К часам':'Взять стрижа',()=>{mark('bird');close();notice('Обе двери открыты. Начать можно с любой.')})),
    'Глава II · Фотосинтез','star')
 }
 // ch7-011, 014 и 016. Сравнение скоростей при одинаковом числе фотонов.
 function prism(){
   const colors=['Красный','Зелёный','Синий'],ink=['#ff846b','#88e29a','#84c7ff'],rates=[8,2,7];
   const chosen=new Set();
   function render(error='',keep=false){
    const diagram=pic('При равном числе падающих фотонов скорость выделения кислорода под красным светом 8, зелёным 2, синим 7.',`
     <path d="M4 69H76" stroke="${light}" stroke-width="7"/>
     <path d="M39 110L79 26 121 110Z" fill="#5cabcd66" stroke="#bce6ff" stroke-width="2"/>
     <path d="M62 103L80 41 75 99Z" fill="#fff9ce88"/>
     <path d="M80 69L165 25V115Z" fill="#e4f2ff15"/>
     ${repeat(3,i=>`<path d="M80 69L171 ${25+i*44}" stroke="${ink[i]}" stroke-width="${chosen.has(i)?9:3}"/>
        <rect x="170" y="${16+i*44}" width="${rates[i]*14}" height="19" rx="6" fill="${ink[i]}"/>
        ${label(159,30+i*44,colors[i][0],light,13)}${label(311,31+i*44,rates[i],ink[i],18)}`)}
     ${label(243,142,'Выделение O₂, усл. ед.',light,13)}`);
    panel('Два луча',()=>diagram+p('Один лист освещали по очереди тремя цветами. Число фотонов одинаково. Выбери два цвета, при которых лист выделял больше всего O₂.')+
     grid(colors.map((v,i)=>choice(`<i class="ray" style="background:${ink[i]}"></i>${v}`,()=>{
      if(chosen.has(i))chosen.delete(i);else if(chosen.size<2)chosen.add(i);else return render('Коснись выбранного луча, чтобы заменить его.',true);
      render('',true)
     },chosen.has(i))),'trio')+(error?feedback(error):'')+
     submit('Направить лучи',()=>{
       if(chosen.has(1)){miss();return render('Зелёный луч дал всего 2 единицы. Сравни длину столбиков.')}
       reward('prism','Двойная призма','Красный и синий лучи дали 8 и 7 единиц. Хлорофиллы особенно хорошо поглощают эти цвета. Часть зелёного света отражается или проходит сквозь лист.',diagram)
     },chosen.size===2),'Зал призм · Призма','stars',keep);
    diagramInput('.trio button',(x,y)=>x>=137&&y>3&&y<135?Math.floor((y-3)/44):-1)
   }
   render()
 }
 // ch7-043. Два независимых признака, четыре участка листа.
 function leaf(){
   const plant=after=>pic(after?'После обработки иодом только участок 3 стал синим.':'Слева зелёная половина листа, справа белая. Верхние участки 1 и 2 закрыты от света. Нижние 3 и 4 освещены.',
    `<path d="M169 121l-18 22" stroke="#9cce86" stroke-width="5"/>
    <path d="M168 125C49 125 22 41 168 7Z" fill="${after?'#d2a469':'#51b974'}"/>
    <path d="M168 125C287 125 314 41 168 7Z" fill="${after?'#d2a469':'#fff6d2'}"/>
    ${after?'<path d="M168 125Q87 124 79 70H168Z" fill="#3554bf"/>':''}
    <path d="M168 6V124M119 100L168 118 217 100M91 74L168 97 245 74M111 45L168 73 225 45" stroke="#254b4166" stroke-width="2.8" fill="none"/>
    ${after?'':'<rect x="69" y="6" width="198" height="61" rx="6" fill="#2c2c44dd" stroke="#d1ab76" stroke-dasharray="5 3"/>'}
    ${repeat(4,i=>`<circle cx="${i%2?205:131}" cy="${i<2?40:92}" r="14" fill="#191d37" stroke="${gold}"/>${label(i%2?205:131,i<2?46:98,i+1,light)}`)}
    ${after?'':label(32,44,'Тень','#beb5d9',13)+label(32,99,'Свет',gold,13)+label(86,141,'Зелёный',mint,13)+label(245,141,'Белый',light,13)}`);
   function choose(wrong=0){
    show('Тайный рисунок',()=>plant(false)+
     p('В листе не было крахмала. Участки 1 и 2 закрыли. В белой половине нет хлорофилла. Через несколько часов на свету лист обесцветили и добавили иод. Где появится синий цвет?')+
     (wrong?feedback(wrong<3?'Эта часть была закрыта от света. Для накопления крахмала нужны и свет, и хлорофилл.':'Свет попал сюда, но на белом участке нет хлорофилла.'):'')+
     grid([1,2,3,4].map(i=>btn('№ '+i,()=>{
      if(i!==3){miss();return choose(i)}
      reward('leaf','Отпечаток листа','Участок 3 получил свет и содержал хлорофилл. Здесь накопился крахмал. Иод окрасил его в синий цвет.',plant(true))
     },i===wrong?'bad':'')),'four'),'Альбом ботаника','leaf');
    diagramInput('.four button',(x,y)=>x>69&&x<267&&y>6&&y<124?(x<168?0:1)+(y<67?0:2):-1)
   }
   choose()
 }
 // ch7-045, 046. Скорость в условной модели равна меньшему из двух пределов.
 function lamp(){
   let lightLevel=3,gas=1;
   function control(name,n,move){
    return '<div class="reg">'+btn('−',()=>move(n-1),'',`aria-label="Уменьшить ${name}" ${n===1?'disabled':''}`)+
     `<b>${name} · ${n}</b>`+btn('+',()=>move(n+1),'',`aria-label="Увеличить ${name}" ${n===4?'disabled':''}`)+'</div>'
   }
   function render(msg='',keep=false){
    const speed=Math.min(lightLevel,gas);
    const screen=pic('Скорость фотосинтеза '+speed+' из 4. Нужна скорость 3 при сумме настроек не больше 6.',
      `<g transform="translate(4 5)">
      <path d="M23 31L6 110H131L80 31Z" fill="#ffd574" opacity="${lightLevel*.12}"/>
      <path d="M48 0V13M17 32Q17 8 48 8T81 32Z" fill="#cd9150" stroke="${gold}" stroke-width="3"/>
      <path d="M84 111Q75 82 97 55Q132 57 126 32Q81 28 95 55M83 85Q35 86 39 51Q77 52 83 85" fill="#449971" stroke="${mint}" stroke-width="3"/>
      <path d="M59 110H112L106 131H67Z" fill="#cd8751"/>
      ${repeat(gas,i=>`<circle cx="${125+16*(i%2)}" cy="${104-i*18}" r="6" fill="#69d5d8" stroke="#e2feff"/>`)}
      ${label(247,22,'Фотосинтез',light)}
      ${repeat(4,i=>`<rect x="${168+i*40}" y="${83-i*14}" height="${25+i*14}" width="30" rx="6" fill="${speed>i?mint:'#494968'}"/>`)}
      <path d="M160 55H330" stroke="${gold}" stroke-width="2" stroke-dasharray="5 3"/>${label(242,132,'Скорость · '+speed,gold)}
      </g>`);
    panel('Световой предел',()=>screen+p('Добейся скорости 3. На свет и подачу CO₂ вместе есть 6 делений. Что сейчас мешает ускориться?')+
     control('Свет',lightLevel,n=>{lightLevel=n;render('',true)})+control('CO₂',gas,n=>{gas=n;render('',true)})+
     note('Потрачено делений · '+(lightLevel+gas)+' из 6')+(msg?feedback(msg):'')+
     group(main('Запустить крыло',()=>{
       if(lightLevel+gas>6||speed!==3){
         miss();return render(lightLevel+gas>6?'Превышен запас. Снизь настройку, которая даёт избыток.':
          gas<lightLevel?'При нехватке CO₂ ярче светить бесполезно. Добавь газ.':gas>lightLevel?'Углекислого газа хватает. Сейчас не хватает света.':'Оба уровня равны. Увеличь их вместе.')
       }
       reward('lamp','Крыло света','Пока не хватало CO₂, усиление света не помогало. Оба регулятора на третьей отметке — и золотая стрелка взлетает. Фосфор едва успевает пригнуться.',screen,'spark')
     })),'Светильник · Модель','flask',keep)
   }
   render()
 }

 // ch7-004, 023, 024. От массы дерева к двум разным атомным меткам.
 function willow(){
   const picture=pic('За пять лет ива прибавила около 74 кг, а сухая почва потеряла около 57 г.',
    `<path d="M10 106H326" stroke="#bb9765" stroke-width="3"/>
    ${[70,257].map((x,i)=>`<g transform="translate(${x} 104)">
     <path d="M-36-26H36L28 0H-28Z" fill="#ab6552" stroke="${gold}" stroke-width="2"/>
     <path d="M0-26L0 -${i?85:50}" stroke="#be8d66" stroke-width="${i?10:4}"/>
     <g transform="translate(0 ${i?-68:-56}) scale(${i?1:.43})">
      ${repeat(7,j=>`<ellipse cx="${(j-3)*14}" cy="${(j-3)**2*2}" rx="14" ry="25" fill="${['#31917b','#7bd18a','#4aab72'][j%3]}"/>`)}
     </g></g>`).join('')}
     ${label(70,132,'До',light)}${label(257,132,'Через 5 лет',light)}
     ${label(146,57,'+74 кг',mint,18)}${label(146,88,'−57 г','#ffa985',16)}`);
   pick('Откуда взялась ива?',picture+p('За пять лет ива прибавила около 74 кг, а сухая почва потеряла около 57 г. Часть массы дерева — вода. Откуда пришёл <b>углерод</b> для новой древесины?'),
    ['Из CO₂ воздуха','Из воды H₂O','Из хлорида калия KCl'],0,
    ['','В молекуле H₂O есть водород и кислород. Ищи вещество с атомом C.','Корни поглощают соли, но в формуле KCl нет углерода.'],
    ()=>reward('willow','Угольная печать','Растение включает углерод из CO₂ в органические вещества. Из сахаров оно строит целлюлозу. А по одному взвешиванию нельзя определить, откуда взялся каждый атом.',picture),'Под стеклом','leaf')
 }
 function water(){
   const seen=new Set();
   function test(){
    const bottles=pic('Слева меченая вода, справа меченый углекислый газ. Красный кружок обозначает кислород с меткой.',
      [0,1].map(i=>`<g transform="translate(${85+i*166} 0)">
       <path d="M-17 11H17V44Q69 95 39 110H-39Q-69 95-17 44Z" fill="#1c4055" stroke="#acf1ec" stroke-width="2"/>
       <path d="M-40 73H40Q58 95 38 106H-38Q-58 95-40 73Z" fill="#248782"/>
       <path d="M-12 104Q-32 83-21 67Q5 78-12 104Q1 71 24 81Q22 105-12 104" fill="#78df84" stroke="#b5f29f"/>
       <rect x="-22" y="7" width="44" height="10" rx="3" fill="#c8864a" stroke="${gold}"/>
       ${seen.has(i)?repeat(3,j=>`<g fill="${i?'#ace6ff':'#fa887e'}" stroke="#ffe8cb"><circle cx="${j%2*11-11}" cy="${65-j*17}" r="5"/><circle cx="${j%2*11-2}" cy="${65-j*17}" r="5"/></g>`):''}
       ${label(0,137,i?'Метка в CO₂':'Метка в H₂O',light)}
      </g>`).join(''));
    const text=p('Атомы кислорода можно пометить и проследить их путь. Освети обе колбы с водорослями. Датчик покажет, попала ли метка в первые пузырьки O₂.');
    show('Куда ушла метка?',()=>bottles+text+
     grid(['Вода','CO₂'].map((v,i)=>btn(seen.has(i)?(i?'O₂ без метки':'O₂ с меткой'):'Осветить · '+v,()=>{
      seen.add(i);Ambience.play('bubble');test()
     },seen.has(i)?'ok':'',seen.has(i)?'disabled':'')))+
     submit('Сравнить результаты',()=>pick('Источник кислорода',bottles+
      p('Метка появилась в O₂ только при меченой воде. Из какого вещества образуется выделяемый кислород?'),
      ['Из воды','Из углекислого газа','Из хлорофилла'],0,
      ['','Во второй колбе метка CO₂ не перешла в первые пузырьки.','Хлорофилл помогает улавливать свет. Метка пришла из жидкости первой колбы.'],
      ()=>reward('water','Капля с меткой','Световые реакции приводят к расщеплению воды. Из её атомов кислорода образуется O₂. Углерод для сахаров, напротив, поступает из CO₂.',bottles),'Фонтан','flask'),seen.size===2),
     'Фонтан · Два опыта','flask')
   }
   test()
 }
 // ch7-050 и 052. Чистый газообмен, включая отрицательные показания.
 function tank(){
   let level=0;
   function render(error='',keep=false){
    const production=[0,1,3,5,6][level],net=production-3;
    const screen=pic('Фотосинтез выделяет '+production+' единиц кислорода, дыхание расходует 3. Итог '+net+'.',
     `<rect x="10" y="26" width="113" height="110" rx="12" fill="#135065" stroke="#94d4e8" stroke-width="3"/>
      <rect x="14" y="30" width="105" height="102" rx="10" fill="#ffdc72" opacity="${level*.08}"/>
      <rect x="18" y="9" width="97" height="11" rx="4" fill="${level?gold:'#596481'}"/>
      ${repeat(4,i=>`<path d="M${32+i*21} 133q13-14 1-38t8-${18+i*7}" fill="none" stroke="#4ba884" stroke-width="6"/>`)}
      ${repeat(11,i=>`<ellipse cx="${29+i*19%80}" cy="${81+i*23%49}" rx="9" ry="4" fill="${i%2?mint:'#8db950'}" transform="rotate(-30 ${29+i*19%80} ${81+i*23%49})"/>`)}
      ${repeat(production*2,i=>`<circle cx="${23+i*31%90}" cy="${40+i*17%43}" r="${3+i%3}" fill="none" stroke="#e5faff" stroke-width="1.5"/>`)}
      ${label(230,29,'Фотосинтез   +'+production,mint,16)}
      ${label(230,55,'Дыхание   −3','#ffaf8d',16)}
      <path d="M143 70H316" stroke="#877687"/>
      ${label(230,98,'Баланс O₂',light,14)}
      ${label(230,131,(net>0?'+':'')+net,gold,30)}`);
    panel('Ноль на датчике',()=>screen+p('Подбери освещение, при котором растение выделяет и расходует одинаковое количество кислорода за минуту. Датчик считает в условных единицах.')+
      grid([0,1,2,3,4].map(i=>choice(String(i),()=>{level=i;render('',true)},level===i)),'five')+
      note('0 — темнота, 4 — яркий свет.')+(error?feedback(error):'')+
      group(main('Проверить баланс',()=>{
        if(net!==0){miss();return render(net>0?'Растение выделяет больше, чем тратит. Убавь свет.':'Расход больше выделения. Прибавь свет.')}
        pick('Что означает ноль?',screen+p('В аквариуме не меняется количество кислорода. Что происходит в клетках растения?'),
        ['Оба процесса идут с равным обменом O₂','Оба процесса полностью остановились','Дыхание остановилось на свету'],0,
        ['','Посмотри на отдельные показания. Одно равно +3, другое −3.','Растение продолжает дышать. Датчик расхода показывает −3.'],
        ()=>reward('tank','Крыло воды','В точке компенсации кислород выделяется и расходуется с одинаковой скоростью. На стекле аквариума проступает серебряная стрелка.',screen,'spark'),'Аквариум','leaf')
      })),'Аквариум · Свет','flask',keep)
   }
   render()
 }

 // ch7-001 и 035. Детали свободно переставляются. Свет указан над стрелкой.
 function dial(){
   if(s.done.dial)return travel('secret');
   if(!s.done.lamp||!s.done.tank)return direct('Часы без крыльев',
     (s.done.lamp?'Крыло света уже на месте. ':'Крыло света ждёт в Зале призм. ')+
     (s.done.tank?'Крыло воды уже на месте.':'Крыло воды спрятано в Саду дождя.'));
   const pieces=mix(['6CO₂','6H₂O','C₆H₁₂O₆','6O₂']);
   let seq=[];
   function render(error=''){
    const slot=i=>btn(seq[i]||'···',()=>{seq.splice(i,1);render()},'slot',seq[i]?'aria-label="Убрать '+seq[i]+'"':'disabled');
    show('Запусти часы',()=>p('Фотосинтез. Сначала два исходных вещества, затем два продукта. Коснись плитки в часах, чтобы снять её.')+
     '<div class="sun-eq">'+slot(0)+'<b>+</b>'+slot(1)+'<em>Свет ↓</em>'+slot(2)+'<b>+</b>'+slot(3)+'</div>'+
     '<div class="dial-keys">'+grid(pieces.map(v=>btn(v,()=>{seq.push(v);Ambience.play('pick');render()},'',seq.includes(v)?'disabled':'')))+
     (error?feedback(error):'')+submit('Повернуть стрелки',()=>{
       if(!seq.slice(0,2).every(v=>['6CO₂','6H₂O'].includes(v))){
         miss();seq=[];return render('Ива получила углерод из CO₂, а вода дала кислород. Начни с этих двух источников.')
       }
       reward('dial','Винтовая лестница','Углерод шести молекул CO₂ вошёл в состав молекулы глюкозы. Энергия света запасена в органическом веществе. Часы дрогнули и открыли путь на террасу.',clock(true),'door')
     },seq.length===4)+'</div>','Циферблат','star')
   }
   render()
 }
 function orbit(){
   const organelle=pic('Хлоропласт. 1 — мембраны стопки тилакоидов. 2 — строма вокруг стопок.',
    `<ellipse cx="168" cy="72" rx="155" ry="62" fill="#246954" stroke="#80c89a" stroke-width="5"/>
    <ellipse cx="168" cy="72" rx="145" ry="53" fill="#34835f" stroke="#a1d67a" stroke-width="2"/>
    <path d="M55 70H278" stroke="#213e45" stroke-width="6"/>
    ${repeat(3,i=>repeat(5,j=>`<ellipse cx="${85+78*i}" cy="${93-9*j+(i===1?10:0)}" rx="31" ry="9" fill="#175347" stroke="#99d681" stroke-width="2"/>`))}
    <path d="M89 32V59M208 40L187 54" stroke="#fff7bd" stroke-width="3"/>
    ${[[89,27],[214,36]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="14" fill="#172439" stroke="${gold}"/>${label(x,y+5,i+1)}`).join('')}`);
   pick('Где ловят свет?',organelle+p('Сфера раскрылась, как хлоропласт. На схеме 1 — мембраны тилакоидов, 2 — жидкая строма. Куда поместить хлорофилл, чтобы запустить световые реакции?'),
    ['1 · Мембраны тилакоидов','2 · Строма'],0,
    ['','Пигменты входят в фотосистемы. Эти комплексы встроены в мембраны.'],
    ()=>pick('Где связывают CO₂?',organelle+p('Световые реакции дали АТФ и НАДФН. Где ферменты цикла Кальвина используют эти вещества для образования органических соединений из CO₂?'),
     ['1 · Мембраны тилакоидов','2 · Строма'],1,
      ['Здесь прошли световые реакции. Ферменты цикла Кальвина находятся в строме.',''],
     ()=>reward('orbit','Заводной ключ','В мембранах тилакоидов работают фотосистемы. В строме идёт цикл Кальвина. Его реакции используют продукты световой стадии и могут идти на свету.',organelle),
     'Сфера · 2 из 2','leaf'),'Сфера · 1 из 2','leaf')
 }
 function flower(){
   if(s.done.flower)return finale();
   pick('Последняя минута',p('Бутон надо снабжать сахаром даже ночью. Днём лист сделал больше сахаров, чем успел отправить. Что даст ему запас для ночной отправки?')+
    quote('«У меня под креслом осталась одна сухая рыбка. Если это поможет, я готов обсудить условия».'),
    ['Накопленный днём крахмал','Кислород из пузырьков','Ночной фотосинтез в темноте'],0,
    ['','В O₂ нет углерода для сборки сахаров. Вспомни синий рисунок на листе.','Без света прекратятся световые реакции. Что осталось в листе с прошлого дня?'],
    ()=>show('Утро на ладони',()=>pic('Солнечный бутон раскрывается над террасой.',`
     <g transform="translate(168 73)">${ticks(0,0,71,36)}
     ${repeat(12,i=>`<g transform="rotate(${i*30})"><path class="petal" d="M0 0Q-29-22 0-61Q29-22 0 0" fill="${i%2?'#f7a359':'#ffe18b'}" stroke="#ffdd86" stroke-width="1.8"/></g>`)}
     <circle r="23" fill="#853d38" stroke="${light}" stroke-width="3"/>${label(0,8,'✦',gold,24)}</g>`)+
     p('Днём лист запасает крахмал. Ночью из продуктов его расщепления образуется сахароза, которую растение переносит к бутону. Дыхание идёт круглые сутки.')+
     group(main('Завести сердце стрижа',()=>{mark('flower');Ambience.scene('dawn');Ambience.play('win');finale()})),'Терраса солнца','stars'),
    'Солнечный бутон','star')
 }
 const scenes={bird,prism,leaf,lamp,willow,water,tank,dial,orbit,flower,
  pool:()=>s.done.pool?catTalk():reward('pool','Перо облака','Фосфор умудрился поймать отражение тучи. Теперь в сумке иногда моросит.',quote('«Прошу считать это личным прогнозом погоды».')),
  album:()=>show('Атлас полётов',()=>p('Семь заметок на полях складываются в созвездие Стрижа. Каждая решённая загадка возвращает ему звезду.')+
   group(main('Открыть созвездие',starMap),btn('Закрыть атлас',close)),'Записки часовщика','book')
 };
 return id=>{
   const next=(Dawn.needs[id]||[]).find(k=>!s.done[k]);
   if(next&&id!=='dial')return direct('Сначала — '+Dawn.tasks[next][0].toLowerCase(),Dawn.hints[next]);
   scenes[id]()
 }
}
