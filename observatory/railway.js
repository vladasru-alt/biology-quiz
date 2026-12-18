'use strict';
// Облачный экспресс. В билет пробиваются две печати, по одной за каждый вагон.
function railView(){
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const brass='#ffc776',ink='#31283a';
 return `<div class="skyride"><img alt="" src="${railPanorama}">
 <svg viewBox="0 -40 340 156" role="img" aria-label="Облачный экспресс тронулся по виадуку">
 <path d="M0 91H340" stroke="${ink}" stroke-width="8"/><path d="M0 87H340" stroke="#ffc582" stroke-width="2"/>
 ${repeat(7,i=>`<path d="M${i*52-10} 119q26-51 52 0" fill="none" stroke="${ink}" stroke-width="7"/>`)}
 <g transform="translate(0 21.75) scale(.75)"><g class="locomotive" fill="#126362" stroke="${ink}" stroke-width="2">
 ${repeat(2,i=>`<g transform="translate(${i*78},0)"><rect y="47" width="73" height="32" rx="5"/><path d="M-1 49h75M0 71h73" stroke="${brass}" stroke-width="3"/>
 ${repeat(4,j=>`<rect x="${7+j*16}" y="53" width="11" height="13" rx="3" fill="#ffe0a0"/>`)}</g>`)}
 <path d="M156 79V37H193V52H243L254 79Z"/><path d="M224 52L221 30H237L234 52ZM154 38H195V32H154Z" fill="#b7603d"/>
 <rect x="163" y="43" width="22" height="18" rx="3" fill="#ffdc94"/><path d="M192 53H243V75H192Z"/><path d="M203 53V75M234 53V75" stroke="${brass}" stroke-width="4"/>
 ${[12,61,90,139,173,204,231].map(x=>`<circle cx="${x}" cy="78" r="9" fill="#aa5233"/><circle cx="${x}" cy="78" r="4" fill="${brass}"/>`).join('')}
 <path d="M173 78H231" stroke="${brass}" stroke-width="3"/>
 ${repeat(4,i=>`<circle class="puff" style="animation-delay:-${i*.46}s" cx="229" cy="27" r="6" fill="#fffada" stroke="none"/>`)}</g></g></svg></div>`
}
function createRailway({s,show,close,travel,mark,catTalk,starMap,finale,
 btn,main,p,art,group,grid,feedback,quote,note,miss,pick,reward,direct,mix,sheet}){
 const mint='#88ead2',gold='#ffce78',cream='#fff1cf',coral='#ff998e',blue='#94caff';
 const pic=(alt,inner,h=132)=>art(`<svg viewBox="0 0 336 ${h}" role="img" aria-label="${alt}" stroke-linejoin="round" stroke-linecap="round">${inner}</svg>`);
 const text=(x,y,label,c=cream,size=15)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}" font-family="Arial,sans-serif" font-weight="bold">${label}</text>`;
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const dot=(x,y,r,c,stroke=cream)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${stroke}" stroke-width="1.8" fill="${c}"/>`;
 const option=(label,fn,on)=>btn(label,fn,on?'selected':'','aria-pressed="'+on+'"');
 const confirm=(label,fn,ready)=>group(btn(label,fn,'primary',ready?'':'disabled'));
 const asBook=id=>Express.notes[id][1];
 function panel(title,content,caption,symbol,keep=false){
   const top=sheet.scrollTop;
   show(title,content,caption,symbol);
   if(keep)sheet.scrollTop=top
 }
 // Схемы дублируют кнопки. Координаты учитывают масштаб и поворот экрана.
 function touch(f){
   const svg=sheet.querySelector('.illustration svg');
   svg.classList.add('interactive');
   svg.onclick=e=>{
    const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    f(point.x,point.y)
   }
 }
 function stub(extra){
   const stamp=(id,label)=>`<span class="${(s.done[id]||extra===id)?'stamped':''}">${(s.done[id]||extra===id)?'✓ ':''}${label}</span>`;
   return `<div class="rail-ticket"><div>НУЛЕВОЙ САД　 ✦　 06:13</div><strong>Облачный экспресс</strong><div class="stamps">${stamp('wave','Пекарня')}${stamp('mixer','Буфет')}</div></div>`
 }
 function ticket(){
   show('Билет на двоих',()=>stub()+p('Стриж нырнул в кассу, и на перрон выпал билет. За ним посыпались крошки. Поезд застрял. На билете проступила надпись «Восстановите путь завтрака по организму человека».')+
    quote('«А если я съем улики, мы поедем быстрее?»')+p('За каждой дверью есть печать. Собери обе и переведи красную стрелку.')+
    group(main(s.done.ticket?'Вернуться на перрон':'Взять билет',()=>{mark('ticket');Ambience.play('page');close()})),'Глава III · Пищеварение','ticket')
 }
 function mill(){
   let n=1;
   function render(msg='',keep=false){
    const edge=6/n,area=6*edge*edge*n**3;
    const side=73/n,step=side+5;
    // На схеме видны три грани куба. Площадь считаем по всем шести граням каждого кусочка.
    const cube=`<path fill="#f8cb79" d="M0 0l30 14 30-14-30-14Z"/><path fill="#b96640" d="M0 0v32l30 14V14Z"/><path fill="#884433" d="M60 0v32L30 46V14Z"/>`;
    const cubes=repeat(n**3,i=>{
     const a=i%n,b=Math.floor(i/n)%n,c=Math.floor(i/n/n);
     return `<g transform="translate(${78+(a-b)*step*.5} ${64+(a+b)*step*.23-c*step*.54}) scale(${side/68}) translate(-30,-13)" stroke="#482b37" stroke-width="2">${cube}</g>`
    });
    panel('Площадь крошек',()=>pic('Хлебный куб разделён на '+n**3+' частей. Площадь '+area+' квадратных сантиметров.',cubes+
      text(245,24,'Ребро · '+edge+' см',cream)+text(245,52,'Кубиков · '+n**3,gold)+text(245,87,area+' см²',mint,24)+text(245,108,'всего снаружи',cream,13))+
     p('У кубика хлеба ребро 6 см, площадь 216 см². Выбери, на сколько равных кубиков его разделить. Нужна <b>вдвое</b> большая площадь для работы ферментов.')+
     grid([1,2,3].map(i=>option(i===1?'Целиком':i**3+' частей',()=>{n=i;Ambience.play('pick');render('',true)},i===n)),'trio')+
     (msg?feedback(msg):'')+group(main('Проверить помол',()=>{
      if(area!==432){miss();return render(n===1?'Грани внутри ещё закрыты. Раздели куб.':'Площадь выросла втрое. Оставь более крупные кусочки.')}
      reward('mill','Секрет жернова','У каждого кубика шесть граней по 9 см². У восьми кубиков общая площадь 432 см². '+asBook('mill'))
     })),'Пекарня · 1 из 3','star',keep)
   }
   render()
 }
 function loaf(){
   const crumb=(x,y)=>`<path d="M${x} ${y}q-8-11 6-16q15-4 19 6l-3 23h-20Z" fill="${gold}" stroke="#c27548" stroke-width="3"/>`;
   const bread=pic('Хлеб и длинная цепь крахмала',crumb(24,44)+crumb(43,53)+
    `<path d="M104 46H304" stroke="${gold}" stroke-width="6"/>`+
    repeat(8,i=>dot(104+i*28,46,11,'#a45735',gold))+text(203,87,'Крахмал',gold),100);
   pick('Хлеб без сахара',bread+p('Вега долго жуёт корочку. Хлеб стал сладковатым. Какой фермент начал расщеплять крахмал?'),
    ['Пепсин','Амилаза','Липаза'],1,['Пепсин работает с белками в желудке.','','Липаза действует на жиры.'],
    ()=>pick('Что дало сладость?',pic('Среди продуктов появилась пара связанных звеньев',repeat(3,i=>`<path d="M${52+i*102} 35h29" stroke="${gold}" stroke-width="6"/>`+dot(52+i*102,35,12,'#ac6036',gold)+dot(81+i*102,35,12,'#ac6036',gold)),72)+
     p('В составе этого сахара два остатка глюкозы. Какой продукт действия амилазы мы нашли?'),
     ['Сахароза','Мальтоза','Лактоза'],1,['В сахарозе соединены глюкоза и фруктоза.','','В молочном сахаре соединены глюкоза и галактоза.'],
     ()=>reward('loaf','Сладкая улика',asBook('loaf')),'Пекарня · 2 из 3'),'Пекарня · 2 из 3')
 }
 function wave(){
  let pos=0;
  function squeeze(i){
    if(i!==pos){miss();return render(i>pos?'Это кольцо впереди. Оставь проход свободным и толкни шар сзади.':'Между этим кольцом и шаром есть зазор. Найди соседнее кольцо слева.')}
    Ambience.play('pick');
    if(++pos===3)return reward('wave','Шар на свободе',asBook('wave')+' Из трубы вылетела печать в форме колоса.',stub('wave'));
    render('',true)
  }
  function render(msg='',advance=false){
   const x=78+pos*70;
   const path=`<rect x="6" y="24" width="324" height="58" rx="26" fill="#233c53" stroke="#8adec8" stroke-width="2"/>`+
    repeat(4,i=>`<rect x="${32+70*i}" y="${i===pos-1?43:18}" width="22" height="${i===pos-1?20:69}" rx="9" fill="${i===pos-1?'#99646a':'#a34b62'}" stroke="${coral}" stroke-width="2"/>`+text(43+i*70,112,i+1))+
    `<g transform="translate(${x},53)"><g class="${advance?'rolling':''}">${dot(0,0,19,'#317fc5',blue)}${dot(-6,-7,5,'#b6eaff',blue)}</g></g><path d="M286 53h29l-9-9m9 9-9 9" stroke="${mint}" fill="none" stroke-width="4"/>`;
   panel('Мышечная волна',()=>pic('Шар между кольцами '+(pos+1)+' и '+(pos+2)+'. Цель справа.',path,120)+
    p('Это модель пищевода. Проведи шар вправо за три толчка. Касайся кольца, которое должно сжаться. Остальные расслабятся.')+
    grid([1,2,3,4].map(i=>btn('№ '+i,()=>squeeze(i-1))),'four')+(msg?feedback(msg):note('Толчков до выхода · '+(3-pos))),'Пекарня · 3 из 3','train');
   touch((x,y)=>{const i=Math.round((x-43)/70);if(i>=0&&i<4&&Math.abs(x-43-i*70)<28)squeeze(i)})
  }
  render()
 }
 function vat(){
   let ph=7,ingredient=-1;
   const foods=['Крахмал','Белок','Жир'];
   function test(){
    if(ph!==2||ingredient!==1){
      miss();
      return render(ph!==2?(ph===7?'Среда нейтральная. Проверь, при каком pH кривая активности выше.':'В щелочной среде пепсин теряет активность. Где вершина кривой?'):
       ingredient===0?'Крахмал расщепляют амилазы. Подбери субстрат для пепсина.':'На жиры действуют липазы. Пепсин относится к протеазам.')
    }
    reward('vat','В котле появились пептиды',asBook('vat'))
   }
   function render(msg='',keep=false){
    const at={2:95,7:225,10:303}[ph];
    panel('Кислый ключ',()=>pic('Активность пепсина максимальна при pH 2 и близка к нулю при 7 и 10.',
     text(168,16,'Активность пепсина',cream,14)+
     `<path d="M43 25V94H320" stroke="#7d8398" stroke-width="2" fill="none"/><path d="M43 84C67 80 68 31 95 31S129 60 142 74S173 93 224 93H312" fill="none" stroke="${coral}" stroke-width="4"/>
     <path d="M${at} 26V94" stroke="${gold}" stroke-dasharray="4 4" stroke-width="2"/>`+
     dot(at,ph===2?31:93,6,gold)+text(17,119,'pH',blue)+[2,7,10].map(v=>text(43+26*v,119,v,v===ph?gold:cream)).join(''))+
     p('Смоделируй работу желудка. Выбери среду, где пепсин наиболее активен, и пищу, которую он расщепит.')+
     grid([2,7,10].map(v=>option('pH '+v,()=>{ph=v;render('',true)},ph===v)),'trio')+
     grid(foods.map((v,i)=>option(v,()=>{ingredient=i;render('',true)},ingredient===i)),'trio')+
     (msg?feedback(msg):'')+confirm('Запустить котёл',test,ingredient>=0),'Вагон-буфет · 1 из 3','flask',keep);
    touch((x,y)=>{if(x<40||y<23)return;ph=x<160?2:x<265?7:10;render('',true)})
   }
   render()
 }
 function oil(){
  function sample(fine,x){
   return `<g transform="translate(${x},0)"><path d="M-20 10h40m-36 0v26l-32 44q-6 12 10 12h76q16 0 10-12L16 36V10" fill="#1d4052" stroke="${blue}" stroke-width="2.5"/>
    <path d="M-21 47h42l23 35q3 6-9 6h-70q-12 0-9-6Z" fill="#356c79"/>
    ${fine?repeat(12,i=>dot((i%4-1.5)*13+(i%3)*2,54+Math.floor(i/4)*13,4.3,gold,'#ffeba1')):dot(0,67,17,'#e28c3c',gold)}
    ${text(0,116,fine?'Б · с желчью':'А · без желчи',cream,15)}</g>`
  }
  const vision=pic('Равные порции жира. В колбе А одна крупная капля, в Б много мелких.',sample(false,87)+sample(true,246));
  function test(i){
    if(i!==1){miss();return render(i?'Объём один и тот же, но у множества мелких капель больше общая поверхность.':'Липаза действует на границе жира и воды. Где эта граница больше?')}
    pick('Что сделала желчь?',vision+p('До добавления липазы капли в колбе Б уже стали мелкими. Что произошло при перемешивании с желчью?'),
     ['Жир распался до жирных кислот','Жир разделился на мелкие капли','Жир превратился в раствор сахара'],1,
     ['Для расщепления молекул жира нужна липаза. Здесь её ещё нет.','','Мелкие капли по-прежнему содержат жир.'],
     ()=>reward('oil','Липазе есть где работать',asBook('oil')),'Вагон-буфет · 2 из 3')
  }
  function render(msg=''){
   show('Золотые капли',()=>vision+p('В колбах поровну жира. В обе добавили одинаковые порции активной липазы. Где в начале опыта жир будет расщепляться быстрее?')+
    grid(['В колбе А','В колбе Б','Поровну'].map((v,i)=>btn(v,()=>test(i))),'trio')+(msg?feedback(msg):''),'Вагон-буфет · 2 из 3','flask');
   touch((x,y)=>{if(Math.abs(x-168)>22)test(x<168?0:1)})
  }
  render()
 }
 function mixer(){
  const cargos=[
    ['Мальтоза','Мальтаза','Две молекулы глюкозы','Этот сахар состоит из двух остатков глюкозы. Название нужного фермента отличается от названия сахара одной буквой.'],
    ['Белок','Трипсин','Более короткие пептиды','Подумай, какой из ферментов расщепляет пептидные связи.'],
    ['Жир','Липаза','Жирные кислоты и моноглицерид','Вспомни колбы с маслом и фермент, который действует на поверхности жира.']
  ];
  const line=mix([0,1,2]),keys=mix([0,1,2]);
  let n=0;
  function deliver(i){
    if(i!==line[n]){miss();return render(cargos[line[n]][3])}
    if(++n===3)return reward('mixer','Три посылки доставлены',asBook('mixer')+' На билете блестит масляная печать.',stub('mixer'));
    Ambience.play('correct');render()
  }
  function render(msg=''){
   const shelf=pic('Три колбы. Сейчас выбрана '+cargos[line[n]][0].toLowerCase()+'.',
    line.map((v,i)=>`<g transform="translate(${58+i*110},0)">
    <rect x="-24" y="10" width="48" height="72" rx="15" stroke="${n===i?gold:'#797f94'}" stroke-width="3" fill="#303354"/>
    <rect x="-19" y="37" width="38" height="40" rx="11" fill="${[mint,coral,gold][v]}" opacity=".82"/>
    <rect x="-26" y="10" width="52" height="9" rx="4" fill="#b06d51" stroke="${gold}"/>
    ${text(0,66,n>i?'✓':i===n?'?':'·','#242137',24)}${text(0,105,cargos[v][0],i===n?gold:cream)}</g>`).join(''),116);
   const prev=cargos[line[n-1]];
   show('Три посылки',()=>shelf+p('Какой фермент расщепит этот груз в тонкой кишке? На ленте <b>'+cargos[line[n]][0].toLowerCase()+'</b>.')+
     grid(keys.map(i=>btn(cargos[i][1],()=>deliver(i),line.slice(0,n).includes(i)?'ok':'',line.slice(0,n).includes(i)?'disabled':'')),'trio')+
     (msg?feedback(msg):prev?feedback(prev[0]+' → '+prev[2].toLowerCase(),true):note('Каждой колбе нужен свой фермент.')),'Вагон-буфет · 3 из 3','flask')
  }
  render()
 }
 function route(){
   if(s.done.route)return travel('secret');
   if(!s.done.ticket)return direct('Стрелка заблокирована','Сначала нужен билет из крылатой кассы.');
   if(!s.done.wave||!s.done.mixer){
    return show('Проверка билета',()=>stub()+p('Стрелка откроется, когда на билете будут обе печати.')+
     group(...(!s.done.wave?[main('В пекарню',()=>travel('lab'))]:[]),...(!s.done.mixer?[main('В вагон-буфет',()=>travel('garden'))]:[]),btn('На перрон',close)),'Небесный вокзал','ticket')
   }
   const stations=['Глотка','Пищевод','Желудок','Тонкая кишка'],line=mix([...stations,'Печень','Поджелудочная железа']);
   let n=0;
   function stop(name){
     if(name!==stations[n]){
       miss();return render(name==='Печень'||name==='Поджелудочная железа'?'Эта железа выделяет секрет в кишку. Сам пищевой комок через неё не проходит.':
        ['На пути ко входу в пищевод комок проходит общий для пищи и воздуха отдел.','До желудка еду продвигает мышечная трубка.','Куда попадает пища из пищевода? Вспомни котёл.','Следующая остановка — отдел, куда поступает желчь.'][n])
     }
     if(++n===4)return reward('route','Зелёный сигнал',asBook('route')+' Коснись стрелки ещё раз, чтобы пройти в кабину.',stub(),'door');
     Ambience.play('pick');render()
   }
   function render(msg=''){
    const routeLine=pic('Пройдено остановок · '+n+' из четырёх',
      `<path d="M28 77H302" stroke="#6e718c" stroke-width="6"/><path d="M28 77H${28+68*n}" stroke="${mint}" stroke-width="6"/>
      <g transform="translate(${28+68*n},54)"><path d="M-18 0V-24H-2V-12H9V-20H15V0Z" fill="#319388" stroke="${gold}" stroke-width="2"/>${dot(-12,0,5,'#653440',gold)}${dot(9,0,5,'#653440',gold)}</g>`+
      repeat(5,i=>dot(28+68*i,77,9,i<=n?'#276e68':'#383450',i<=n?mint:'#777591')+text(28+68*i,105,i||'Рот')),114);
    show('Сбитый маршрут',()=>routeLine+p('Проложи путь пищи от рта до тонкой кишки. Какой отдел следующий?')+
     note(['Рот',...stations.slice(0,n)].join(' → '))+
     grid(line.map(name=>btn(name,()=>stop(name),stations.slice(0,n).includes(name)?'ok':'',stations.slice(0,n).includes(name)?'disabled':'')))+
     (msg?feedback(msg):''),'Перрон · Стрелка','train')
   }
   render()
 }
 function villus(){
   const loads=mix(['Глюкоза','Хиломикрон','Аминокислота']);
   let step=0;
   function send(toLymph){
     if(toLymph!==(loads[step]==='Хиломикрон')){
       miss();return render(toLymph?'Мелкие водорастворимые продукты всасывания поступают прямо в кровеносные капилляры.':'Частица с жирами слишком велика для входа в кровеносный капилляр ворсинки.')
     }
     if(++step===3)return reward('villus','Посылки в пути',asBook('villus'))
     Ambience.play('correct');render()
   }
   function render(msg=''){
    const diagram=pic('Ворсинка тонкой кишки. Слева красная сеть кровеносных капилляров, в центре зелёный лимфатический сосуд.',
     `<path d="M65 121H110V72C110-10 226-10 226 72V121H271" fill="#854c55" stroke="#f9c384" stroke-width="10"/>
     <path d="M131 127V76C131 11 205 11 205 76V127M131 83Q168 36 205 83M131 109Q168 68 205 109" fill="none" stroke="#ff887b" stroke-width="7"/>
     <path d="M168 128V67" stroke="#254f55" stroke-width="25"/><path d="M168 128V67" stroke="${mint}" stroke-width="15"/>
     <path d="M130 88H52V71M168 105H286V71" fill="none" stroke="${cream}" stroke-width="1.8"/>`+
     dot(130,88,4,coral)+dot(168,105,4,mint)+text(51,55,'Кровь',coral,17)+text(286,55,'Лимфа',mint,17));
    show('Развилка в ворсинке',()=>diagram+p('Куда из клеток ворсинки сначала попадёт этот груз?')+
      `<div class="cargo">${step+1} / 3　 ·　 ${loads[step]}</div>`+
      (loads[step]==='Хиломикрон'?note('Крупная частица с жирами, собранная в клетке кишечника.'):'')+
      grid([btn('В кровь',()=>send(false),'blood'),btn('В лимфу',()=>send(true),'lymph')])+
      (msg?feedback(msg):''),'Кабина · Микроскоп','flask');
    touch((x,y)=>{if(x<150||x>228)send(x>228);else if(Math.abs(x-168)<14&&y>60)send(true);else if(Math.abs(x-204)<13&&y>50)send(false)})
   }
   render()
 }
 function wheel(){
  if(s.done.wheel)return finale();
  const chain=(last=false)=>pic('Метка углерода от воздуха до зерна и обратно',
    `<path d="M50 63H292" stroke="#987d5d" stroke-width="3" stroke-dasharray="4 6"/>`+
    ['CO₂','Крахмал','Глюкоза',last?'CO₂':'?'].map((v,i)=>{
     const x=43+i*83;
     return dot(x,63,26,['#375277','#794d31','#73455c','#265954'][i],i===3?mint:gold)+
     text(x,70,i===3&&!last?'?':'C',cream,21)+text(x,21,['Лист','Зерно','Кровь','Выдох'][i],gold,14)+text(x,116,v,cream,14)
    }).join(''));
  pick('Пассажир из прошлого',chain()+p('Вчера лист поглотил CO₂. Мы отметили один атом углерода. Он попал в крахмал зерна, а после завтрака — в глюкозу. В какой молекуле мы найдём его в выдохе после полного окисления глюкозы?'),
   ['В молекуле воды H₂O','В молекуле кислорода O₂','В углекислом газе CO₂'],2,
   ['Вода образуется при дыхании, но в H₂O нет углерода.','В O₂ есть только атомы кислорода. Найди в формуле букву C.',''],
   ()=>show('Замкнутый круг',()=>chain(true)+p(asBook('wheel'))+
    quote('«Пассажир проехал весь путь по одному билету. А я, кажется, всё ещё голоден».')+
    group(main('Повернуть штурвал',()=>{mark('wheel');Ambience.scene('dawn');Ambience.play('win');finale()})),'Кабина · Штурвал','train'),
   'Кабина · Штурвал','train')
 }
 const scenes={ticket,mill,loaf,wave,vat,oil,mixer,route,villus,wheel,
  spyglass:()=>s.done.spyglass?catTalk():reward('spyglass','Звёздный ус','В объективе мелькнул медный стриж. Между стёклами застрял тонкий серебряный ус. Фосфор спрятал его в сумку.',quote('«Первая реликвия нашего железнодорожного музея».')),
  logbook:()=>show('Фонарь проводника',()=>p('Внутри не лампочка, а крошечная железная дорога. На ней семь станций. Каждая разгаданная загадка зажигает звезду.')+
    group(main('Открыть созвездие',starMap),btn('Вернуться на перрон',close)),'Небесный вокзал','stars')
 };
 return id=>{
  const next=Express.needs[id]?.find(k=>!s.done[k]);
  if(next&&id!=='route')return direct('Сначала — '+Express.tasks[next][0].toLowerCase(),Express.hints[next]);
  scenes[id]()
 }
}
