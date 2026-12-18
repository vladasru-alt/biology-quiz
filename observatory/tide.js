'use strict';
function createTide(ui){
 const {s,show,close,travel,mark,starMap,finale,btn,main,p,group,grid,feedback,quote,note,
  miss,pick,reward,direct,mix,pic,text,dot,repeat,touch,panel,option,confirm}=ui;
 const gold='#ffd684',mint='#8be4c0',sky='#8ed9ff',ivory='#fff4d7',ink='#192239';
 const glass=(key,label)=>`<span class="glass ${s.done[key]?'found':''}">${s.done[key]?'✓':'◇'} ${label}</span>`;
 const glasses=()=>`<div class="two-glasses">${glass('flock','Роща')}${glass('sluice','Лагуна')}</div>`;
 function compass(){
  show('Сигнал в тумане',()=>pic('Компас смотрителя. Одна стрелка указывает на рощу, другая на лагуну.',
    `<g transform="translate(168 67)">${dot(0,0,60,'#7d473b',gold)}${dot(0,0,53,'#183445',gold)}
     ${repeat(24,i=>`<path transform="rotate(${15*i})" d="M0-50V${i%3?-47:-42}" stroke="${gold}" stroke-width="2"/>`)}
     <g class="needles"><path d="M5 5-42-23-8 7Z" fill="${mint}"/><path d="M-5 2 40-28 9 7Z" fill="${sky}"/></g>
     ${dot(0,0,7,'#af673e',gold)}</g>
     <path d="M35 64Q27 22 74 27Q81 62 35 64M32 69 64 37" stroke="${mint}" stroke-width="3" fill="#2a7459"/>
     <path d="M255 42q11-13 22 0t22 0t22 0M255 57q11-13 22 0t22 0t22 0" stroke="${sky}" stroke-width="4" fill="none"/>`+
     text(52,95,'Роща',mint)+text(286,95,'Лагуна',sky))+
    p('Экспресс высадил Вегу у моря. После ливня маяк погас. У воды не видно рыбы, а в роще не слышно птиц.')+
    quote('«У компаса две стрелки. Похоже, он тоже не может выбрать, куда идти».')+
    p('Найди два стекла для маяка. Начни с лесной арки или с лодки, потом позвони в колокол.')+
    group(main(s.done.compass?'Вернуться на пристань':'Взять компас',()=>{mark('compass');Ambience.play('harbour');close()})),'Глава IV · Экология','compass')
 }
 function bell(){
  if(s.done.bell)return travel('secret');
  if(!s.done.compass)return direct(...adventure.enter);
  if(!s.done.flock||!s.done.sluice)return show('Колокол молчит',()=>glasses()+
   p('Под колоколом две выемки для стёкол. Пора идти за тем, чего не хватает.')+
   group(...(!s.done.flock?[main('Пройти в рощу',()=>travel('lab'))]:[]),...(!s.done.sluice?[main('Плыть в лагуну',()=>travel('garden'))]:[]),btn('Закрыть',close)),'Пристань','beacon');
  Ambience.play('harbour');
  const marked=new Set(mix([0,1,2,3,4,5,6,7]).slice(0,3)),found=new Set();
  function shoal(){
   const fish=repeat(8,i=>{
    const x=43+i%4*83,y=32+Math.floor(i/4)*59;
    const tagged=marked.has(i),on=found.has(i);
    return `<g transform="translate(${x} ${y})" data-fish="${i}">
     <rect x="-38" y="-26" width="76" height="52" rx="13" stroke="${on?mint:'#385471'}" fill="${on?'#22564e':'#182d44'}"/>
     <path d="M-16 0-30-12V12ZM-6-7-3-17 11-7" fill="#6798ca" stroke="#aad7ff" stroke-width="1.6"/>
     <path d="M-20 0Q0-24 24 0Q1 23-20 0Z" fill="${on?mint:'#78b5db'}" stroke="#e3f9ff" stroke-width="1.4"/>
     ${dot(12,-2,2.5,ink)}${tagged?`<ellipse cx="-13" rx="4" ry="10" stroke="${gold}" stroke-width="3.5" fill="none"/>`:''}
     ${text(-29,-11,i+1,on?mint:ivory,12)}${on?text(28,19,'✓',mint,17):''}</g>`
   });
   return pic('В улове восемь рыб. Кольца у рыб № '+[...marked].sort().map(i=>i+1).join(', ')+'. Выбрано '+found.size+'.',fish,122)
  }
  function choose(i){
   if(i<0||i>=8)return;
   if(!marked.has(i)){miss();return render('У этой рыбы нет золотого кольца. Посмотри ближе к хвосту.')}
   if(found.has(i))found.delete(i);else found.add(i);
   Ambience.play('pick');render()
  }
  function render(msg=''){
   show('Перепись у причала',()=>shoal()+p('Вчера смотритель пометил <b>12 рыб</b> и выпустил их. На рисунке второй улов. Коснись каждой рыбки с золотым кольцом.')+
    grid(Array.from({length:8},(_,i)=>option(String(i+1),()=>choose(i),found.has(i))),'four')+
    (msg?feedback(msg):'')+confirm('Сравнить уловы',estimate,found.size===3),'Дневник смотрителя · 1 из 2','wave');
   touch((x,y)=>{if(x>=2&&x<334&&y>=5&&y<118)choose(Math.floor((x-2)/83)+(y>=62?4:0))})
  }
  function estimate(){
   pick('Сколько рыб в бухте?',shoal()+p('Из 8 рыб в новом улове 3 с кольцом. Сколько рыб было в бухте, если всего помечено 12?')+
    note('Стая не изменилась, рыбы хорошо перемешались и ловятся с равной вероятностью. Считай доли в улове и в бухте одинаковыми.'),
    ['Около 20','Около 32','Около 96'],1,
    ['В новом улове уже есть меченые рыбы. Просто сложить 12 и 8 нельзя. Во сколько раз 12 больше трёх?','','Ты умножил 12 на 8. Учти, что в восьмёрке сразу три меченые рыбы.'],
    ()=>reward('bell','Колокол ответил','Меченых рыб во всей бухте вчетверо больше, чем в улове. Значит, оценка для всей стаи — 8 × 4 = 32 рыбы. Теперь есть с чем сравнить будущие наблюдения. В колоколе звякнул ключ.',glasses(),'harbour'),'Дневник смотрителя · 2 из 2','wave')
  }
  render()
 }
 function cycles(){
  const cards=mix([
   ['Лист поглотил CO₂',0,'Атом углерода из воздуха оказался в органическом веществе.'],
   ['При дыхании выделился CO₂',0,'Углерод вернулся в воздух. Его снова может поглотить лист.'],
   ['Лист поймал свет',1,'Растение использует энергию света при фотосинтезе.'],
   ['Тепло рассеялось',1,'Организмы отдают тепло в окружающую среду.']
  ]);
  let i=0;
  function place(k){
   const [line,side,why]=cards[i];
   if(side!==k){miss();return render(why+' Посмотри, что именно мы отслеживаем.')}
   if(++i===cards.length)return reward('cycles','Сфера пришла в движение',Island.notes.cycles[1]+' Проверь, куда направлены стрелки на линзе.');
   Ambience.play('pick');render(why,true)
  }
  function render(msg='',ok=false){
   const symbol=`<path d="M106 30A35 35 0 1 0 111 74M106 30l-18-1m18 1-2-16" stroke="${mint}" stroke-width="5" fill="none"/>
    <path d="M206 53H304l-18-14m18 14-18 14" stroke="${gold}" stroke-width="5" fill="none"/>`+
    [0,1].map(k=>text(80+k*175,117,['Круговорот','Поток'][k],k?gold:mint,16)+
      repeat(2,n=>dot(68+k*175+n*24,k?30:55,7,cards.slice(0,i).filter(card=>card[1]===k).length>n?(k?gold:mint):ink,k?gold:mint))).join('');
   panel('Круг и луч',()=>pic('Круговорот углерода и поток энергии. Событие '+(i+1)+' из четырёх.',symbol,127)+
    p('За чем мы следим в этой записи? Выбери круговорот углерода или поток энергии.')+
    `<div class="cargo">${i+1} / 4　·　${cards[i][0]}</div>`+
    grid([btn('Углерод',()=>place(0),'lymph'),btn('Энергия',()=>place(1),'light-ray')])+
    (msg?feedback(msg,ok):''),'Маяк · Медная сфера','compass');
   touch((x,y)=>{if(Math.abs(x-168)>14)place(x<168?0:1)})
  }
  render()
 }
 function beam(){
  if(s.done.beam)return finale();
  pick('Следующий прилив',p('После установки шлюза вода стала прозрачнее. Смотритель хочет узнать, восстанавливается ли лагуна. Какие наблюдения повторять каждую неделю?'),
   ['Сравнивать цвет воды по снимкам в разную погоду','В один час измерять O₂ и считать рыб в тех же местах','Считать рыб в самой чистой на этот день заводи'],1,
   ['Освещение и погода меняют цвет воды. Цвет сам по себе не покажет, хватает ли рыбам кислорода.','','Если каждый раз искать самое чистое место, выборка будет смещена. Сравнивай одни и те же участки.'],
   focus,'Маяк · Линза','beacon')
 }
 function focus(){
  const turn=[0,2],dest=[2,5],tones=[mint,sky],names=['Роща','Лагуна'];
  const angle=n=>n*Math.PI/3-Math.PI/2;
  const coord=(n,r)=>[Math.cos(angle(n))*r,Math.sin(angle(n))*r];
  function lens(k){
   const cx=83+k*170,pos=turn[k],c=tones[k];
   const [a,b]=coord(pos,40),[x,y]=coord(dest[k],48);
   return `<g transform="translate(${cx} 60)">${dot(0,0,52,'#263449',c)}
    ${repeat(6,i=>{const [u,v]=coord(i,40);return dot(u,v,3.5,c,c)})}
    <path d="M0 0L${a} ${b}" stroke="${c}" stroke-width="5"/>
    ${dot(0,0,14,'#1f263d',c)}${text(0,6,pos===dest[k]?'✓':'↻',c,19)}
    <path d="M${x} ${y-8}l8 8-8 8-8-8Z" fill="${gold}" stroke="#fff4cc" stroke-width="2"/>
    ${text(0,73,names[k],c,15)}</g>`
  }
  function twist(k){
   turn[k]=(turn[k]+1)%6;Ambience.play(turn[k]===dest[k]?'spark':'pick');render(true)
  }
  function render(keep=false){
   const ready=turn.every((v,i)=>v===dest[i]);
   const desc=turn.map((v,k)=>names[k]+' — до метки '+((dest[k]-v+6)%6)).join('. ');
   panel('Два стекла',()=>pic(desc,lens(0)+lens(1),142)+
    p('Касайся стёкол, пока оба луча не попадут на золотые ромбы. Каждый щелчок поворачивает луч на одну риску.')+
    grid(names.map((v,k)=>btn('↻ '+v,()=>twist(k),turn[k]===dest[k]?'ok':'')))+
    confirm('Зажечь маяк',()=>{mark('beam');Ambience.scene('dawn');Ambience.play('win');finale()},ready),'Маяк · Последний поворот','beacon',keep);
   touch((x,y)=>{if(Math.abs(x-168)>10)twist(x<168?0:1)})
  }
  render()
 }
 function shell(){
  const notes=['До','Ми','Ля'],tune=[0,2,1,0];
  if(s.done.shell)return show('Певчая раковина',()=>quote('«Теперь эту мелодию напевают все чайки».')+
    group(main('Сыграть ещё раз',()=>{Ambience.play('shell');close()}),btn('Закрыть',close)),'Секретная находка','stars');
  let n=0;
  function enter(i){
    if(i!==tune[n]){miss();n=0;return render('Замок тихо щёлкнул. Начни с первой ноты.')}
    Ambience.play('echo'+(i+1));
    if(++n===4)return reward('shell','Певчая раковина','В сундуке на бархате лежит раковина. Из глубины доносится тихий стук. Забери её с собой и послушай после запуска маяка.','','shell');
    render()
  }
  function render(msg=''){
   show('Песня под замком',()=>p('У сундука три клавиши. Повтори позывной смотрителя по нотам на крышке.')+
    `<div class="track">${tune.map((v,i)=>`<span class="${i<n?'lit':''}">${notes[v]}</span>`).join('')}</div>`+
    grid(notes.map((v,i)=>btn(v,()=>enter(i))),'trio')+(msg?feedback(msg):'')+
    group(btn('Послушать позывной',()=>{if(!ui.enableSound())return render('Звук недоступен. Сыграй по нотам на крышке.');Ambience.play('shell')})),'Секрет маяка','flute')
  }
  render()
 }
 const scenes={compass,bell,cycles,beam,shell,...createGrove(ui),...createLagoon(ui),
  atlas:()=>show('Карта смотрителя',()=>p('Семь точек света над островом образуют созвездие Маяка. За каждой из них скрыта задача из журнала наблюдений.')+group(main('Открыть созвездие',starMap),btn('Отложить карту',close)),'Пристань','stars')
 };
 return id=>{
   const required=Island.needs[id]?.find(k=>!s.done[k]);
   if(required&&id!=='bell')return direct('Сначала — '+Island.tasks[required][0].toLowerCase(),Island.hints[required]);
   scenes[id]()
 }
}
