'use strict';
// Роща эха. Цепь питания, передача энергии и сдвиг пиков численности.
function createGrove({pic,text,dot,repeat,touch,panel,btn,p,grid,group,main,feedback,note,miss,mix,reward}){
 const mint='#8bead0',gold='#ffcf80',paper='#fff1d3',ink='#24233b';
 const names=['Лист дуба','Гусеница','Синица','Ястреб'];
 const emblems=[
  `<path d="M-13 16Q-26 11-17 4Q-28-5-14-8Q-15-19-5-16Q6-30 15-20Q25-14 16-5Q20 6 10 5Q12 17 2 13Q-2 25-13 16Z" fill="#4cab72" stroke="#a7eda6"/>
    <path d="M-20 23 11-14M-11 12-13 4M-6 7H4M-2 2-4-9M5-7H12" stroke="#d2ed98" fill="none"/>`,
  `<path d="M-25 16Q1 23 25 13" fill="none" stroke="#8fa963" stroke-width="4"/>
    <path d="M-9 12v5m9-8v8m12-15v13M11-9l-3-9m10 8 5-8" stroke="${gold}"/>
    ${repeat(5,i=>dot(-19+7*i,[10,8,4,7,6][i],5.6,i%2?'#8bc86b':'#428a60','#c0ef8c'))}
    ${dot(15,-3,9,'#91c459','#d5f492')+dot(19,-5,1.6,ink,ink)}`,
  `<path d="M-5 7-26 14l14-13" fill="#779ab9" stroke="#a9c8eb"/>
    <path d="M-15 6Q-8-8 5-8L16-3Q14 23-15 6" fill="#ffd677" stroke="#ffe3ad"/>
    <path d="M3-5Q11-25 19-10L18-4 8 1 7 14 3 4Z" fill="#20233c" stroke="#acc5d5"/>
    <path d="m18-8 8 3-8 1M7-6q7-3 9 1Q11 2 7-6" fill="#ffefdd" stroke="none"/>
    <path d="M2-5Q-9-8-19 6Q-1 10 2-5" stroke="#aed3e4" fill="#477fa4"/>
    ${dot(14,-10,.8,paper,paper)}<path d="M-6 0l3 4M-1 13v4m6-4 1 4" stroke="${paper}"/>`,
  `<path d="M-20 17Q-19-6-11-13Q-2-25 15-12L21-6 10-4 12 16Q-1 23-20 17Z" fill="#985e45" stroke="#ffc88a"/>
    <path d="M-7 19Q-3 6-7-6Q-3 0 13-8L11 3 16 15Q7 21-7 19" fill="#ffdfb2" stroke="none"/>
    <path d="M13-8Q26-9 22 4Q19 0 13 0Z" fill="#edaa46" stroke="#ffdc84"/>
    ${dot(7,-8,3,'#ffc359',ink)+dot(8,-8,.7,ink,ink)}
    <path d="M-7-13 13-11" stroke="#ffdcad" stroke-width="3"/>
    <path d="M-2 5l4 2 4-3M0 12l4 2 5-4" fill="none" stroke="#a06444"/>`
 ];
 function medals(order,placed){
  return pic('Цепь питания. '+(placed.length?placed.map(i=>names[i]).join(' → '):'Выбери первое звено.'),
    order.map((id,i)=>{
     const on=placed.includes(id),x=42+i*84;
     return `<g transform="translate(${x},42)" stroke-width="2">
       ${dot(0,0,34,on?'#204941':'#312e46',on?mint:'#877260')}
       ${emblems[id]}
       ${on?dot(23,-22,12,mint,ink)+text(23,-17,id+1,ink,15):''}
       ${text(0,54,names[id],on?mint:paper,14)}
     </g>`
    }).join(''),108)
 }
 function chain(){
  const order=mix([0,1,2,3]),placed=[];
  const hints=['Начни с части растения, в которой при фотосинтезе образуются органические вещества.',
   'На листе остались следы крошечных челюстей. Кто объел его края?',
   'Кто ловит гусениц, чтобы накормить птенцов?',
   'Остался хищник, который охотится на мелких птиц.'];
  function choose(id){
   if(placed.includes(id))return;
   if(id!==placed.length){miss();return render(hints[placed.length])}
   placed.push(id);
   if(placed.length===4){
    return reward('chain','Дуб зашептал','Лист дуба → гусеница → синица → ястреб. Каждая стрелка ведёт от пищи к тому, кто её съел. По этому пути от растения к хищникам переходит часть запасённой энергии.',medals(placed,placed))
   }
   Ambience.play('pick');render()
  }
  function render(msg=''){
   panel('Кто кого ест?',()=>medals(order,placed)+
    p('На коре дуба четыре печати. Коснись их по порядку от растения до последнего хищника.')+
    grid(order.map(id=>btn(placed.includes(id)?(id+1)+' · '+names[id]:names[id],()=>choose(id),
      placed.includes(id)?'ok':'',placed.includes(id)?'disabled':'')))+
    (msg?feedback(msg):note(placed.length?placed.map(i=>names[i]).join(' → ')+' → ?':'Начни с источника пищи для травоядного.')),
    'Роща эха · 1 из 3','leaf');
   touch((x,y)=>{if(x>=0&&x<336&&y>=0&&y<=108)choose(order[Math.floor(x/84)])})
  }
  render()
 }
 function pyramid(){
  const values=[10,100,1000,10000];
  const current=[10000,100,10,1000];
  const label=n=>n===10000?'10 000':n===1000?'1 000':String(n);
  function balance(done=false){
   const bars=repeat(4,i=>{
    const y=119-i*33,half=47+25*(3-i);
    return `<g transform="translate(162,${y})">
      <rect x="${-half}" y="-14" width="${2*half}" height="28" rx="7" fill="${i?'#784334':'#19504c'}" stroke="${i?gold:mint}" stroke-width="1.6"/>
      ${text(0,5,label(current[i])+' кДж',paper,15)}
      <g transform="translate(${-half-19},0) scale(.56)" stroke-width="2">${emblems[i]}</g>
      ${i?text(half+17,6,done?'✓':'↻',gold,20):''}
     </g>`
   });
   return pic(current.map((v,i)=>names[i]+' · '+v+' кДж').join('. '),bars,138)
  }
  function cycle(i){
   current[i]=values[(values.indexOf(current[i])+1)%values.length];
   Ambience.play('pick');render('',true)
  }
  function weigh(){
   const i=current.findIndex((v,i)=>i>0&&v*10!==current[i-1]);
   if(i>=1){
    miss();return render('Проверь переход «'+names[i-1]+' → '+names[i]+'». Раздели '+label(current[i-1])+' на 10. Сейчас на этой ступени '+label(current[i])+' кДж.')
   }
   reward('pyramid','Весы в равновесии','На каждой из трёх ступеней потребители получили с приростом биомассы по 10 % энергии предыдущего уровня. Для ястреба осталось 10 из 10 000 кДж. В природе доля передачи меняется.',balance(true))
  }
  function render(msg='',keep=false){
   panel('Весы энергии',()=>balance()+
    p('В модели на каждую следующую ступень переходит <b>10 %</b> энергии годового прироста. Касайся дощечек или кнопок, чтобы настроить числа снизу вверх.')+
    grid([1,2,3].map(i=>btn(names[i]+' ↻',()=>cycle(i),'','aria-label="'+names[i]+', '+current[i]+' кДж. Изменить"')),'trio')+
    (msg?feedback(msg):'')+group(main('Взвесить',weigh)),'Роща эха · 2 из 3','stars',keep);
   touch((x,y)=>{
    const i=Math.round((119-y)/33);
    if(i>0&&i<4&&Math.abs(x-162)<=74+25*(3-i))cycle(i)
   })
  }
  render()
 }
 function flock(){
  const series=[[40,100,60,20,40],[20,55,100,60,20]];
  const peaks=series.map(a=>a.indexOf(Math.max(...a)));
  const x=i=>52+i*62,y=n=>116-.78*n;
  let stage=0;
  function plot(){
   function curve(j){
    const list=series[j],color=j?gold:mint;
    return `<polyline fill="none" stroke="${color}" stroke-width="3" ${j?'stroke-dasharray="6 4"':''}
      points="${list.map((n,i)=>x(i)+','+y(n)).join(' ')}"/>`+
      list.map((n,i)=>j?`<rect x="${x(i)-5}" y="${y(n)-5}" width="10" height="10" rx="2" fill="${color}" stroke="${ink}" stroke-width="1.5"/>`:dot(x(i),y(n),5.5,color,ink)).join('')+
      (stage>j?dot(x(peaks[j]),y(100),10,'none',color):'')
   }
   return pic('Условные данные за пять лет в процентах от максимума каждого вида. Гусеницы '+series[0].join(', ')+'. Синицы '+series[1].join(', ')+'.',
    dot(64,13,5,mint,mint)+text(118,18,'Гусеницы',mint,15)+
    `<rect x="200" y="8" width="10" height="10" fill="${gold}"/>`+text(256,18,'Синицы',gold,15)+
    [0,50,100].map(n=>text(21,y(n)+4,n+'%',paper,12)+`<path d="M42 ${y(n)}H318" stroke="#555871"/>`).join('')+
    repeat(5,i=>`<path d="M${x(i)} 31V116" stroke="#41425a"/>`+text(x(i),135,i+1,paper,14))+
    curve(0)+curve(1),142)
  }
  function choose(i){
   if(i!==peaks[stage]){
    miss();return render(stage?'Ищи самую высокую точку линии с квадратами. Синиц в этот год было больше всего.':'Проследи линию с кружками. В какой год она достигает 100%?')
   }
   stage++;Ambience.play('pick');render()
  }
  function explain(ok){
   if(!ok){miss();return render('Если меньше птенцов доживает до весны, это уменьшает число синиц. Ищи причину роста.')}
   reward('flock','Голос рощи','В этой модели при обилии гусениц синицы выкормили больше птенцов. Следующей весной птиц стало больше. В скворечнике запела синица, и из летка выскользнуло зелёное стекло.',plot())
  }
  function render(msg=''){
   const prompts=['Отметь год, когда гусениц было больше всего.','Теперь отметь пик численности синиц.','В этой модели синицы кормят птенцов гусеницами. Почему пик численности птиц наступил на год позже?'];
   panel('Эхо в скворечнике',()=>plot()+p(prompts[stage])+
    (stage<2?grid(series[0].map((_,i)=>btn(''+(i+1),()=>choose(i),'','aria-label="Год '+(i+1)+'"')),'five'):
     grid([btn('Выжило больше птенцов',()=>explain(true)),btn('Выжило меньше птенцов',()=>explain(false))]))+
    (msg?feedback(msg):note('По горизонтали — годы, по вертикали — процент от максимума каждого вида.')),'Роща эха · 3 из 3','stars');
   if(stage<2)touch((a,b)=>{
    const index=Math.round((a-x(0))/62);
    if(b>24&&index>=0&&index<5)choose(index)
   })
  }
  render()
 }
 return {chain,pyramid,flock}
}
