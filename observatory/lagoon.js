'use strict';
// Остров тишины. Пробы, аквариум и шлюз показывают один и тот же ручей после дождя.
function createLagoon({btn,main,p,group,grid,feedback,note,mix,miss,reward,
 pic,text,dot,repeat,touch,panel,option}){
 const gold='#ffce78',mint='#91efd0',blue='#90d5f9',coral='#ff9d88',cream='#fff2d7',ink='#192338';
 const row=(x,y,body)=>`<g transform="translate(${x} ${y})">${body}</g>`;
 const scene=(title,body,n,keep=false)=>panel(title,body,'Лагуна · '+n+' из 3',n===1?'flask':'leaf',keep);

 // Сравниваем соседние точки, а не абсолютные значения с нормативом.
 function sample(){
  const sites=['Лес','Поле','Сад'],letters=['А','Б','В','Г'],levels=[2,2,9,9];
  const seen=new Set();
  const trees=[
   '<path d="M-9 4V14M8 3V14" stroke="#b78566" stroke-width="4"/><path fill="#58bb95" d="M-9-16L-22 8H4ZM8-12L-2 9H18Z"/>',
   repeat(3,i=>row(i*12-12,i===1?-3:1,`<path d="M0 13V-9M0 2L-4-3M0 7L5 1" stroke="${gold}" stroke-width="3"/><ellipse cy="-9" rx="3" ry="6" fill="${gold}"/>`)),
   '<path d="M0 2V14" stroke="#b78566" stroke-width="5"/><ellipse cy="-3" rx="17" ry="12" fill="#549577"/>'+dot(-8,-2,3,coral,coral)+dot(5,-7,3,coral,coral)+dot(8,0,3,coral,coral)
  ];
  function probe(i){
   if(seen.has(i))return;
   seen.add(i);Ambience.play('pick');render()
  }
  function trace(i){
   if(i===1)return reward('sample','След ведёт на поле','Между буйками Б и В концентрация нитратов выросла с 2 до 9. На этом участке в ручей впадает только канава с поля. Дождь смыл в неё растворимые удобрения.');
   miss();render(i===0?'У буйков А и Б одинаковые показания. Сравни следующую пару.':'У буйка В концентрация уже высокая. Отойди на один приток вверх по течению.')
  }
  function render(msg=''){
   const ready=seen.size===4;
   const landscape=sites.map((name,i)=>row(73+95*i,19,trees[i]+text(0,34,name,cream,14)+
    `<path d="M0 43V69" stroke="#347993" stroke-width="9"/><path d="M-5 52l5 5 5-5" fill="none" stroke="${blue}" stroke-width="2"/>`)).join('');
   const measurements=letters.map((v,i)=>row(26+95*i,88,
    dot(0,0,17,seen.has(i)?'#234654':ink,seen.has(i)?mint:gold)+text(0,6,v,cream,17)+
    text(0,40,seen.has(i)?levels[i]:'?',seen.has(i)?mint:gold,18))).join('');
   const alt='Ручей течёт от А к Г. Между буйками по порядку впадают притоки из леса, с поля и из сада. '+
    letters.map((v,i)=>v+' — '+(seen.has(i)?levels[i]:'нет пробы')).join(', ');
   scene('След после ливня',()=>pic(alt,landscape+
    `<path d="M7 88H329" stroke="#25547c" stroke-width="23"/>`+
    repeat(3,i=>row(73+95*i,88,`<path d="M-13 0H13L6-6M13 0L6 6" stroke="${blue}" stroke-width="3" fill="none"/>`))+measurements,136)+
    p(ready?'У какого притока впервые выросла концентрация нитратов?':'Коснись всех четырёх буйков и сравни концентрацию нитратов после ливня.')+
    (ready?grid(sites.map((v,i)=>btn(v,()=>trace(i))),'trio'):
     grid(letters.map((v,i)=>btn(v,()=>probe(i),seen.has(i)?'ok':'',seen.has(i)?'disabled':'')),'four'))+
    (msg?feedback(msg):note('Течение слева направо. Показания в условных единицах.')),1);
   touch((x,y)=>{
    if(ready){if(y<76&&x>=26&&x<311)trace(Math.floor((x-26)/95))}
    else if(y>=60){
     const i=Math.round((x-26)/95);
     if(i>=0&&i<4&&Math.abs(x-26-i*95)<36)probe(i)
    }
   })
  }
  render()
 }

 function bloom(){
  const steps=['Бурный рост','Отмирание','Разложение','Нехватка O₂'];
  const clues=['В лагуну попали нитраты. Как отреагировали водоросли?',
   'Вода зацвела. Нижним слоям стало темно. Что случилось с частью водорослей?',
   'На дно осели остатки водорослей. Какой процесс усилили аэробные бактерии?',
   'Бактерии при дыхании расходуют больше кислорода, чем поступает в воду. Что грозит рыбам?'];
  const order=mix([0,1,2,3]);
  let frame=0;
  function aquarium(){
   const weeds=[3,28,15,12,8][frame],air=[7,8,7,4,1][frame];
   const fish=row(frame===4?82:193,frame===4?35:63,
    `<path d="M-18 0Q0-19 20 0Q0 19-18 0L-30 9V-9Z" fill="${gold}" stroke="#fb9b66" stroke-width="2"/>`+dot(10,-2,2,ink,ink));
   return pic('Аквариум. '+(frame?steps[frame-1]:'В воду попали нитраты.')+' Кислород, условных делений — '+air+' из 8.',
    `<rect x="4" y="9" width="248" height="107" rx="16" fill="${frame?'#275d58':'#225072'}" stroke="${blue}" stroke-width="2"/>
    <path d="M8 27Q35 20 62 27T116 27T170 27T224 27T248 27" fill="none" stroke="${blue}" stroke-width="2"/>
    <path d="M12 99Q45 89 99 99T244 98L241 109H16Z" fill="#886454"/>`+
    repeat(weeds,i=>`<ellipse cx="${20+(i*47)%220}" cy="${31+(i*7)%17}" rx="8" ry="4" fill="${i%2?'#94ce52':'#6ca841'}"/>`)+
    (frame>=2?repeat(12,i=>`<ellipse cx="${21+i*19}" cy="${95+i%3*3}" rx="7" ry="3" fill="#c69962"/>`):'')+
    (frame>=3?repeat(13,i=>row(20+i*18,83+i%4*3,`<path d="M-2 1l5-5" stroke="${coral}" stroke-width="4"/>`)):'')+
    fish+repeat(air,i=>dot(25+(i*23)%94,55+(i*13)%28,2+i%3,'none',blue))+
    text(294,19,'O₂',cream,18)+repeat(8,i=>`<rect x="273" y="${104-11*i}" width="42" height="8" rx="3" fill="${i<air?(air===1?coral:mint):'#42435d'}"/>`),122)
  }
  function advance(i){
   if(i!==frame){
    miss();return render(['Нитраты служат удобрением для водорослей. Начни с их реакции.','Чтобы остатки осели на дно, водоросли должны погибнуть.','Найди название процесса, при котором бактерии питаются мёртвой органикой.'][frame])
   }
   frame++;
   if(frame===4)return reward('bloom','Почему исчезла рыба','Бурный рост водорослей сменился отмиранием. Аэробные бактерии расходовали кислород на разложение остатков. Рыбам стало нечем дышать.',aquarium());
   Ambience.play('pick');render()
  }
  function render(msg=''){
   scene('Зелёный архив',()=>aquarium()+p(clues[frame])+
    grid(order.map(i=>btn((i<frame?(i+1)+' · ':'')+steps[i],()=>advance(i),i<frame?'ok':'',i<frame?'disabled':'')))+
    (msg?feedback(msg):note('Восстанови четыре кадра. Шкала O₂ условная.')),2)
  }
  render()
 }

 // Учебная модель. Вода и поступление нитратов за ход, не концентрация из сцены проб.
 function sluice(){
  let canal=2,reeds=false;
  const water=()=>4+canal;
  const load=()=>canal*(reeds?2:4);
  const gates=['Закрыть','Половина','Открыть'];
  function setGate(i){
   canal=i;Ambience.play('pick');render('',true)
  }
  function plant(){
   reeds=!reeds;Ambience.play('pick');render('',true)
  }
  function flow(){
   const meter=(x,label,value,good)=>row(x,14,
    text(0,3,label,cream,14)+text(0,31,value+(good?' ✓':''),good?mint:coral,21));
   const streams=`<path d="M10 76H137Q162 76 173 102H324" stroke="#235779" stroke-width="21" fill="none"/>
    <path d="M10 121H120L174 103" stroke="#5e4b44" stroke-width="17" fill="none"/>
    ${canal?`<path d="M10 121H120L174 103" stroke="#ba9250" stroke-width="${canal*7}" fill="none"/>`:''}
    <path d="M91 76H116L109 69M116 76L109 83M289 102H315L307 95M315 102L307 109" fill="none" stroke="${blue}" stroke-width="2.5"/>`+
    text(45,81,'Родник',cream,14)+text(42,126,'Поле',cream,14)+
    `<rect x="79" y="${103-9*canal}" rx="2" width="13" height="26" fill="#b26b44" stroke="${gold}" stroke-width="2"/>`;
   const marsh=repeat(6,i=>row(130+i*7,119-i*2,`<path d="M0 0q-3-15 0-29m0 26-5-13m5 9 5-12" stroke="${reeds?'#99df85':'#827993'}" fill="none" stroke-width="2"/><rect x="-2" y="-33" width="5" height="10" rx="2" fill="${reeds?gold:'#827993'}"/>`));
   const wheel=row(232,90,dot(0,0,30,'#693f36',gold)+dot(0,0,24,'#204362','#d6965e')+
    `<g transform="rotate(${canal*17})">`+repeat(8,i=>`<path d="M0 0V-31" stroke="#ebac65" stroke-width="4" transform="rotate(${45*i})"/>`)+
    '</g>'+dot(0,0,7,'#99624d',gold));
   return pic('Родник даёт 4, с поля приходит '+canal+'. '+(reeds?'С камышом.':'Без камыша.')+' Вода '+water()+', нитраты '+load()+'.',
    meter(80,'Вода ≥ 5',water(),water()>=5)+meter(249,'Нитраты ≤ 2',load(),load()<=2)+streams+marsh+wheel,138)
  }
  function check(){
   if(water()>=5&&load()<=2)return reward('sluice','Стекло прилива','Камыш задерживает часть нитратов, пока через шлюз течёт вода. Лагуна восстановится со временем. Колесо повернулось, и между лопастями блеснуло синее стекло маяка.',flow());
   miss();render(water()<5?'Родник даёт четыре доли воды. Нужна хотя бы ещё одна из канавы.':
    reeds?'Даже с камышом по открытой канаве приходит слишком много нитратов. Уменьши поток.':
    'Из канавы идут и вода, и нитраты. Попробуй пропустить воду через полосу камыша.')
  }
  function render(msg='',keep=false){
   scene('Водяное колесо',()=>flow()+
    p('Родник даёт 4 доли воды. Настрой шлюз на канаве с поля. В этой модели камыш задерживает половину нитратов. Все числа условные.')+
    grid(gates.map((v,i)=>option(v,()=>setGate(i),i===canal)),'trio')+
    grid([option(reeds?'Убрать камыш':'Посадить камыш',plant,reeds),main('Проверить шлюз',check)])+
    (msg?feedback(msg):note('За ход нужно ≥ 5 долей воды и ≤ 2 долей нитратов.')),3,keep);
   touch((x,y)=>{
    if(y<54)return;
    if(x>=115&&x<=187)plant();
    else if((x>50&&x<115&&y>82)||(x>193&&x<271))setGate((canal+1)%3)
   })
  }
  render()
 }
 return {sample,bloom,sluice}
}
