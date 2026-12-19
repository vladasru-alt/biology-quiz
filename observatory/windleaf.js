'use strict';
(() => {
 const windInfo = window.windInfo = [[
  {id:'ch9-051',spot:'Меха',title:'Первый вдох',
   hint:'Можно я подую? Или сначала нужно, чтобы давление внутри стало ниже?',
   why:'Дыхательный центр даёт сигнал мышцам. Диафрагма и наружные межрёберные мышцы сокращаются, грудная полость расширяется. Лёгкие растягиваются, давление в них падает, и воздух входит.',
   story:'Меха расправились. В груди дракона впервые за сто лет свистнул воздух.'},
  {id:'ch9-047',spot:'Стеклянная мембрана',title:'По ту сторону стекла',
   hint:'Сколько молекул пройдёт за минуту? Посмотри на площадь, длину пути и разницу концентраций.',
   why:'Чем больше площадь и разница концентраций, тем быстрее идёт газообмен. Тонкий барьер сокращает путь молекулы. Поток крови помогает сохранять разницу концентраций.',
   story:'В стекле зажглись синие искры. Поток кислорода добрался до сердца машины.'},
  {id:'ch9-006',spot:'Спящий дракон',title:'Четыре искры АТФ',
   hint:'У каждой искры своя работа. Если частица движется туда, где таких частиц уже много, нужен насос.',
   why:'Энергия АТФ нужна для движения жгутика, переноса ионов против градиента и сборки гликогена. У светлячка АТФ участвует в реакции свечения.',
   story:'Дракон встряхнул крыльями. С его носа сорвался тёплый вихрь и поднял под потолок все чертежи.'}
 ],[
  {id:'ch7-059',spot:'Шкаф минералов',title:'Рассыпанные этикетки',
   hint:'У хлорофилла два помощника. Один сидит в центре молекулы, другой помогает её собрать.',
   why:'Магний находится в центре молекулы хлорофилла, железо нужно для его синтеза. Азот входит в состав аминокислот, а ионы калия помогают устьицам открываться и закрываться.',
   story:'На дне шкафа щёлкнул замок. По медным трубкам к корням пошла вода с минеральными солями.'},
  {id:'ch7-063',spot:'Оптический стол',title:'Лист на просвет',
   hint:'Через какую дверцу газ входит в лист? А по каким коридорам он добирается до клеток?',
   why:'Палисадные клетки перехватывают свет. Устьица регулируют приток CO₂, а по межклетникам он доходит до клеток. Жилки подводят воду и отводят сахара.',
   story:'Линза поймала последний луч. На столе проступили два отпечатка одного листа, летний и осенний.'},
  {id:'ch7-013',spot:'Жёлтая берёза',title:'Золото под зеленью',
   hint:'Жёлтый пигмент мог прятаться на виду всё лето. Проверь, что останется, если убрать зелёный.',
   why:'Каротиноиды были в листе ещё летом. Их скрывал зелёный хлорофилл. Осенью хлорофилл разрушается быстрее, и становится видна жёлтая окраска каротиноидов.',
   story:'В теплицу вернулась смена сезонов. Берёза сбрасывает листья, а под чешуйками почек уже ждёт весна.'}
 ]];

 window.windLeaf = (chapter,step,ui) => {
  const {show,btn,p,group,grid,feedback,art,mix,miss,win}=ui;
  const info=windInfo[chapter-1][step];
  const gold='#ffd484',mint='#8ef3d7',ice='#9accff',rose='#ff9b98',dim='#454762';
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const dot=(x,y,r,c)=>chapter===2?`<path fill="${c}" d="M${x-r} ${y-r/2}h${r/2}v${-r/2}h${r}v${r/2}h${r/2}v${r}h${-r/2}v${r/2}h${-r}v${-r/2}h${-r/2}Z"/>`:`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const line=(d,c,w=2,f='none')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${f}"/>`;
  const label=(x,y,t,c=gold,s=15)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-size="${s}" font-weight="600">${t}</text>`;
  const pic=(alt,body)=>art(`<svg viewBox="0 0 336 135" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg" font-family="Arial,sans-serif" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`);
  const choices=n=>mix(Array.from({length:n},(_,i)=>i));
  const choice=(i,text,fn,css='',attr='')=>btn(text,fn,css,`data-wind-choice="${i}" style="min-width:0;overflow-wrap:anywhere;hyphens:auto" ${attr}`);
  const check=(text,fn,enabled=true)=>group(btn(text,fn,'primary','data-wind-check'+(enabled?'':' disabled')));

  // По одному действию на звено цепи или на разъём. Готовые пары остаются на схеме.
  function circuit({lead,draw,keys,names,task,hints,order=false}){
   const slots=choices(names.length), done=[];
   let bad=-1;
   function choose(i){
    if(done.includes(i))return;
    if(i!==keys[done.length]){bad=i;miss()}
    else{
     bad=-1;done.push(i);
     if(done.length===keys.length)return win()
    }
    render()
   }
   function render(){
    const k=done.length;
    show(info.title,()=>p(lead)+draw(done,k)+p(`<b>${k+1} из ${keys.length} · ${task[k]}</b>`)+
     (bad===-1?'':feedback(hints[k]))+
     grid(slots.map(i=>{
      const n=done.indexOf(i);
      return choice(i,(n<0?'':order?`${n+1}. `:'✓ ')+names[i],()=>choose(i),n>=0?'ok':i===bad?'bad':'',n<0?'':'disabled')
     })))
   }
   render()
  }

  function bellows(){
   circuit({
    lead:'Настрой меха дракона по образцу спокойного вдоха человека. Выбери события по порядку.',
    keys:[0,1,2,3,4],order:true,
    names:['Сигнал от дыхательного центра','Сокращение дыхательных мышц','Рост объёма грудной полости','Давление в лёгких ниже наружного','Вход воздуха в лёгкие'],
    task:['С чего начать?','Сигнал пришёл. Что дальше?','Диафрагма опускается. А дальше?','Лёгкие растягиваются. Что меняется?','Как закончится вдох?'],
    hints:['Мышцам нужна команда от нервной системы.','Импульсы поступили к диафрагме и наружным межрёберным мышцам.','Диафрагма опускается, а рёбра приподнимаются.','Лёгкие растянулись. Пока воздух не вошёл, давление внутри снижается.','Воздух движется в сторону меньшего давления.'],
    draw(_,k){
     const open=k>=3,low=k>=4;
     const lungs=[-1,1].map(d=>`<g transform="translate(100 40) scale(${d*(open?1.18:1)} ${open?1.23:1})">`+
      line('M8 12Q24 -10 42 17T45 49Q27 55 8 42Z',rose,2,'#8e4056')+
      line('M0 -12V4L27 24L34 40M27 24L20 34M27 24L37 23','#ffd4bc',3)+'</g>').join('');
     return pic(`Модель грудной клетки. Объём ${open?'вырос':'исходный'}, давление ${low?'пониженное':'как снаружи'}.`,
      line('M100 9V38',ice,8)+lungs+
      line(open?'M34 103Q100 97 166 103':'M47 99Q100 77 153 99',k>=2?gold:dim,6)+
      line('M46 14L36 30L47 37L35 52',k?gold:dim,4)+
      dot(252,53,42,'#a7784e')+dot(252,53,38,'#1e263c')+
      line('M224 53A28 28 0 0 1 280 53',ice,3)+
      line(low?'M252 53L228 40':'M252 53V24',gold,4)+dot(252,53,5,gold)+
      label(252,79,low?'Ниже':'Равно',mint)+label(252,125,'Давление')+label(100,125,'Диафрагма'))
    }
   })
  }

  // Обратимые переключатели. Проба конфигурации засчитывается только по кнопке запуска.
  function switches({lead,draw,names,accept,launch}){
   const set=new Set();
   const on=i=>set.has(i);
   let error='';
   function toggle(i){
    if(on(i))set.delete(i);else set.add(i);
    error='';render()
   }
   function start(){
    error=accept(on);
    if(!error)return win();
    miss();render()
   }
   function render(){
    show(info.title,()=>p(lead)+draw(on)+(error?feedback(error):'')+
     grid(names.map((name,i)=>choice(i,(on(i)?'✓ ':'')+name,()=>toggle(i),on(i)?'selected':'',`aria-pressed="${on(i)}"`)))+
     check(launch,start,set.size>0))
   }
   render()
  }

  function membrane(){
   switches({
    lead:'Дракон вдохнул, но кислорода в крови мало. Включи все изменения, которые ускорят газообмен.',
    names:['Расширить поверхность','Добавить слой хитина','Сделать стенку тоньше','Увеличить перепад концентраций','Оставить мало капилляров'],
    launch:'Пустить кислород',
    accept:on=>on(1)?'Защитный слой хитина удлиняет путь молекулы.':
     on(4)?'Редкие капилляры хуже отводят кислород. Перепад будет труднее поддерживать.':
     !on(0)?'Через большую площадь за то же время пройдёт больше молекул.':
     !on(2)?'Укороти путь кислорода от воздуха до крови.':
     !on(3)?'Подумай, как усилить поток за счёт разницы концентраций.':'',
    draw(on){
     const w=on(2)?3:13,h=on(0)?101:63,top=(135-h)/2;
     const cap=on(4)?1:4,gas=on(3)?18:8;
     return pic(`Мембрана ${on(0)?'широкая':'узкая'}, ${on(2)?'тонкая':'толстая'}${on(1)?', с хитином':''}. Капилляров ${cap}.`,
      label(76,21,'Воздух',ice)+label(256,21,'Кровь',rose)+
      line(`M168 ${top}v${h}`,mint,w)+
      (on(1)?line(`M${156-w/2} ${top}v${h}`,gold,12):'')+
      repeat(gas,i=>dot(26+i%6*17,43+Math.floor(i/6)*22+8*(i%2),5,ice))+
      repeat(cap,i=>line(`M205 ${cap===1?65:35+i*20}q28 11 55 1t44 0`,'#b14f6b',10))+
      repeat(4,i=>dot(214+i*23,cap===1?46:49+i*20,4,ice))+
      label(76,124,'O₂',ice)+label(252,128,'Капилляры',rose))
    }
   })
  }

  function spark(){
   circuit({
    lead:'Зажги четыре искры в сердце дракона. Какая работа требует энергии АТФ в каждом примере?',
    keys:[1,3,0,2],
    names:['Сборка молекул','Механическая работа','Биолюминесценция','Активный транспорт'],
    task:['Биение жгутика сперматозоида','Накопление ионов в клетке корня против градиента','Образование гликогена в печени','Свечение светлячка'],
    hints:['Жгутик изгибается и толкает клетку вперёд.','Ионы приходится перекачивать через мембрану.','Из множества остатков глюкозы получается одна крупная молекула.','Часть энергии реакции выделяется в виде света.'],
    draw(_,k){
     const icons=[
      dot(-16,0,6,mint)+line('M-10 0Q-4 -14 6 0T22 0',mint,3),
      line('M-4 -17V17M2 -17V17',rose,3)+line('M-19 0H14L8 -6M14 0L8 6',gold,3)+dot(17,-11,3,ice)+dot(17,11,3,ice),
      line('M-16 0H16M0 0V-14',gold,4)+repeat(3,i=>dot(16*i-16,0,6,mint))+dot(0,-14,6,rose),
      dot(0,0,9,gold)+repeat(8,i=>`<path d="M0 -14V-21" transform="rotate(${i*45})" stroke="${gold}" stroke-width="3"/>`)
     ];
     return pic(`В сердце горит искр АТФ — ${k} из четырёх.`,
      line('M44 53H292',dim,6)+line(`M44 53H${44+82*k}`,gold,4)+repeat(4,i=>
       `<g transform="translate(${44+i*82} 53)">`+dot(0,0,35,i<k?mint:i===k?gold:dim)+dot(0,0,31,'#202035')+icons[i]+label(0,58,i<k?'✓':i===k?'АТФ':'○',i<k?mint:gold,19)+'</g>'))
    }
   })
  }

  function minerals(){
   circuit({
    lead:'Сквозняк сорвал со склянок все этикетки. Верни каждой склянке название элемента по его роли в растении.',
    keys:[2,0,3,1],
    names:['Магний · Mg','Азот · N','Железо · Fe','Калий · K'],
    task:['Помогает синтезировать хлорофилл, но в его состав не входит','Занимает центр молекулы хлорофилла','Регулирует работу устьиц и осмос в клетке','Входит в состав всех аминокислот и белков'],
    hints:['Этот металл нужен для работы ферментов. При его нехватке молодые листья бледнеют.','Вместе с ионами кальция ионы этого металла придают воде жёсткость.','Ионы этого элемента меняют тургор замыкающих клеток.','Этот элемент входит в аминогруппу.'],
    draw(done,k){
     const symbols=['Mg','N','Fe','K'];
     return pic('Подписаны склянки '+(done.map(i=>symbols[i]).join(', ')||'— пока ни одной')+'.',
      line('M9 113H327','#a7784e',9)+repeat(4,i=>{
       const c=[mint,rose,gold,ice][i];
       return `<g transform="translate(${48+80*i} 0)">`+
        line('M-9 23V50H-13V55H-17V61H-21V68H-25V76H-29V97H-25V105H25V97H29V76H25V68H21V61H17V55H13V50H9V23Z',i===k?gold:'#afbad6',i===k?4:2,'#232e47')+
        line('M-24 78H-18V74H-3V77H8V74H24V94H20V100H-20V94H-24Z',c,1,c)+
        line('M-10 18H10','#c7976b',10)+label(0,95,i<k?symbols[done[i]]:i===k?'?':'·','#202035',20)+'</g>'
      }))
    }
   })
  }

  function optics(){
   circuit({
    lead:'Какая часть листа выполняет эту работу? Линза подсветит твои находки на срезе.',
    keys:[2,1,3,0],
    names:['Жилки','Устьица','Палисадные клетки','Межклетники губчатого слоя'],
    task:['Улавливают основную часть света','Регулируют вход CO₂ в лист','По ним CO₂ расходится к клеткам мякоти листа','Подводят воду и отводят сахара'],
    hints:['Поищи плотно стоящие клетки с хлоропластами под верхней кожицей.','Нужна щель, которая открывается и закрывается.','Вспомни о заполненных воздухом промежутках между клетками.','В листе есть разветвлённая сеть проводящих тканей.'],
    draw(done,k){
     const has=i=>done.includes(i);
     return pic(`Поперечный срез листа. Участков найдено — ${k} из четырёх.`,
      repeat(5,i=>line(`M${55+i*47} 4l-10 17m-1 -7l1 7 7 -2`,has(2)?gold:dim,3))+
      line('M18 29H318M18 103H125M210 103H318',mint,7)+
      repeat(14,i=>line(`M${25+i*22} 43v14`,has(2)?'#99e67d':'#49795e',15))+
      repeat(8,i=>dot(29+39*i,i%2?85:77,10,'#5db589'))+
      line('M18 82H74V77H81V72H95V77H103V82H145',has(0)?ice:dim,6)+
      line('M18 90H80V85H87V80H90V85H97V90H145',has(0)?gold:dim,5)+
      line('M124 104H131V99H145V104H151M185 104H191V99H205V104H210',has(1)?gold:'#65996f',10)+
      (has(1)?line('M168 127V104M162 110L168 104L174 110',ice,3):'')+
      (has(3)?repeat(5,i=>dot(168+i*30,92-i%2*22,4,ice)):'')+
      label(204,130,'CO₂',ice))
    }
   })
  }

  function birch(){
   const summer=new Set();
   const pigments=['Хлорофилл','Каротиноиды'];
   let fades=-1,error='';
   function leaf(x,season,green,yellow){
    const ink=green?'#6ebf6b':yellow?'#f5bf47':dim;
    return `<g transform="translate(${x} 4)">`+
     line('M-4 2H4V10H10V16H17V21H25V27H33V32H40V43H36V48H44V55H39V61H45V68H39V75H32V81H23V86H14V90H-14V86H-23V81H-32V75H-39V68H-45V61H-39V55H-44V48H-36V43H-40V32H-33V27H-25V21H-17V16H-10V10H-4Z',green?mint:yellow?gold:'#8689a0',2,ink)+
     line('M0 102V15M-24 40H-17V46H-8V52H8V46H17V40H24M-32 59H-21V65H-11V71H11V65H21V59H32',green?'#215942':yellow?'#b86124':'#75748e')+
     dot(-57,39,8,green?'#6ebf6b':dim)+dot(-57,64,8,yellow?'#f5bf47':dim)+label(0,124,season)+'</g>'
   }
   function launch(){
    if(!summer.has(0))error='Какой пигмент придаёт листу зелёный цвет летом?';
    else if(!summer.has(1))error='Жёлтые пигменты тоже участвовали в фотосинтезе летом. Другой цвет их скрывал.';
    else if(fades===1)error='Посмотри на правый лист. Если первыми исчезнут жёлтые пигменты, лист останется зелёным.';
    else return win();
    miss();render()
   }
   function choose(i){
    if(i>1)fades=i-2;
    else if(summer.has(i))summer.delete(i);else summer.add(i);
    error='';render()
   }
   function pair(offset){
    return grid(pigments.map((name,i)=>{
     const selected=offset?fades===i:summer.has(i);
     return choice(i+offset,(selected?'✓ ':'')+name,()=>choose(i+offset),selected?'selected':'',`aria-pressed="${selected}"`)
    }))
   }
   function render(){
    const g=summer.has(0),y=summer.has(1);
    const color=(a,b)=>a?'зелёный':b?'жёлтый':'без пигментов';
    show(info.title,()=>p('Берёза пожелтела. Восстанови по памяти летний лист и выясни, куда делась зелень.')+
     pic(`Летний лист ${color(g,y)}, осенний ${color(g&&fades!==0,y&&fades!==1)}.`,
      leaf(84,'Лето',g,y)+line('M145 55H186L176 45M186 55L176 65',gold,3)+leaf(257,'Осень',g&&fades!==0,y&&fades!==1))+
     (error?feedback(error):'')+
     p('Какие пигменты уже были в листе летом?')+pair(0)+
     p('Что осенью разрушается быстрее?')+pair(2)+check('Сверить отпечатки',launch,summer.size>0&&fades!==-1))
   }
   render()
  }

  [[bellows,membrane,spark],[minerals,optics,birch]][chapter-1][step]()
 };
})();
