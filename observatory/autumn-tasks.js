// Осенняя теплица. Показания приборов и журнал роста — данные учебной модели.
;(()=>{
'use strict';
const gold='#ffda91',ice='#a4d9ff',mint='#8aebc7',red='#ffa89b',cream='#fff2d7',deep='#19233a';
const text=(x,y,value,c=cream,size=17)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="600" fill="${c}">${value}</text>`;
// Спрайты рисуем по целочисленной сетке. Подписи и химические индексы остаются текстом.
function sprite(x,y,k,pattern,palette){
 const paths={};
 pattern.forEach((line,j)=>{
   for(let i=0;i<line.length;){
     const key=line[i],start=i;
     while(line[i]===key)i++;
     if(key!=='.')paths[key]=(paths[key]||'')+`M${start} ${j}h${i-start}v1H${start}Z`
   }
 });
 const body=Object.entries(paths).map(([key,d])=>`<path fill="${palette[key]}" d="${d}"/>`).join('');
 return `<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`
}
const tile=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const box=(x,y,w,h,c)=>tile(x,y+4,w,h-8,c)+tile(x+4,y,w-8,4,c)+tile(x+4,y+h-4,w-8,4,c);
const bar=(x,y,w,h,c,n=0)=>tile(x,y,w,h,c)+tile(x,y,w,3,'#ffffff55')+tile(x,y+h-3,w,3,'#12182c40')+
  Array.from({length:n-1},(_,i)=>tile(x+(i+1)*w/n-1,y,2,h,deep)).join('');
const dot=(x,y,r,c)=>sprite(x-r,y-r,r/5,[
  '...xxxx...','..xxxxxx..','.xhxxxxxx.','xxhxxxxxxx','xxxxxxxxxx',
  'xxxxxxxxxx','xxxxxxxxxx','.xxxxxxxs.','..xxxxss..','...xsss...'
],{x:c,h:cream,s:'#458794'});
const arrow=(x,y,c)=>sprite(x,y,4,['......x...','.......x..','xxxxxxxxx.','.......x..','......x...'],{x:c});
const at=(x,y,body)=>`<g transform="translate(${x} ${y})">${body}</g>`;
const diagram=(alt,body)=>`<svg class="at-chart" viewBox="0 0 324 120" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg" font-family="Arial,sans-serif" shape-rendering="crispEdges">${body}</svg>`;
const row=body=>`<div class="at-row">${body}</div>`;
const columns=body=>`<div class="at-columns">${body}</div>`;
function controls(ui,task){
 const key=(id,label,fn,style='',attr='')=>ui.btn(label,fn,style,`data-at="${id}" ${attr}`);
 const check=(id,label,fn,enabled=true)=>key(id,label,fn,'primary',enabled?'':'disabled');
 const toggle=(id,label,fn,on,alt='')=>key(id,label,fn,on?'selected':'',`aria-pressed="${on}" ${alt?'aria-label="'+alt+'"':''}`);
 function draw({alt,body},prompt,buttons,error){
   const before=window.document?.activeElement;
   const focus=before?.dataset?.at&&before.matches(':focus-visible');
   ui.show(task.title,()=>ui.art(diagram(alt,body))+ui.p(prompt)+
     '<div class="wt-panel at-panel">'+(error?ui.feedback(error):'')+buttons()+'</div>');
   if(focus){
     const next=document.querySelector('[data-at="'+before.dataset.at+'"]:enabled')||document.querySelector('[data-at]:enabled');
     next?.focus()
   }
 }
 // При исправлении сохраняем и порядок ответов, и уже пройденные части опыта.
 function choose(chart,prompt,rows,next=()=>ui.win()){
   const options=ui.mix(rows);
   function view(bad){
     draw(chart,prompt,()=>options.map(opt=>key(opt[0],opt[1],()=>{
       if(!opt[2])return next();
       ui.miss();view(opt)
     },bad===opt?'bad':'')).join(''),bad?.[2])
   }
   view()
 }
 function dial(name,id,values,active,select){
   return row('<span>'+name+'</span>'+values.map(n=>toggle(id+n,n,()=>select(n),active===n,name+' · '+n)).join(''))
 }
 return {key,check,toggle,draw,choose,dial}
}

const notes={
 title:'Две страницы осени',id:'scene:2:anotes',
 hint:'Для сравнения выбери две полки с одинаковой температурой и разной длиной дня. Прирост — на сколько удлинился побег.',
 why:'В записях Лины при 20 °C побеги на коротком дне выросли за неделю на 1 мм, на длинном — на 5 мм. Сокращение дня может служить для берёзы сигналом к завершению роста перед зимой.',
 run(ui){
   const {draw,toggle,check,choose}=controls(ui,notes);
   const shelves=[['a','А',16,20,5],['b','Б',10,12,0],['c','В',10,20,1]];
   let pair=[];
   function page(){
     return {
       alt:'Длина дня, температура, прирост за неделю. '+shelves.map(([,name,h,t,mm])=>name+' · '+h+' ч, '+t+' °C, '+mm+' мм.').join(' '),
       body:text(87,17,'Свет',gold,16)+text(188,17,'Воздух',ice,16)+text(270,17,'Прирост',mint,16)+
       shelves.map(([id,name,h,t,mm],i)=>at(0,24+i*32,
         box(3,0,318,28,pair.includes(id)?'#365451':'#26334a')+
         text(20,20,name)+tile(42,6,46,16,deep)+bar(42,6,h*2.75,16,gold,h/2)+
         text(119,20,h+' ч',gold)+text(188,20,t+' °C',ice)+text(270,20,mm+' мм',mint)
       )).join('')
     }
   }
   function compare(){
     if(pair.includes('b')){
       pair=pair.filter(x=>x!=='b');ui.miss();
       return view('На полке Б холоднее. Выбери вторую полку с такой же температурой, как на оставшейся.')
     }
     choose(page(),'Как при одинаковой температуре менялся рост побегов с сокращением дня?',[
       ['short','Побеги росли медленнее'],
       ['cold','Побеги росли как прежде','Сравни прирост в миллиметрах на полках А и В.'],
       ['fast','Побеги росли быстрее','Посмотри, где день короче. На сколько миллиметров вырос побег именно там?']
     ])
   }
   function view(error){
     draw(page(),'Лина вырастила одинаковые саженцы берёзы. Выбери две полки, где различалась <b>только длина дня</b>. Полив и яркость ламп одинаковы.',()=>
       row(shelves.map(([id,name])=>toggle(id,'Полка '+name,()=>{
         pair=pair.includes(id)?pair.filter(x=>x!==id):[...pair.slice(-1),id];view()
       },pair.includes(id))).join(''))+check('compare','Сверить записи',compare,pair.length===2),error)
   }
   view()
 }
};

const sample={
 title:'Ночная смена листа',id:'ch7-053',
 hint:'Прибор показывает, сколько O₂ прибавилось в камере. Часть образовавшегося кислорода лист успел потратить.',
 why:'Лист дышит и в темноте, и на свету. За час фотосинтез дал 11 единиц O₂, из них 3 ушли на дыхание. Прибор уловил разность 11 − 3 = 8.',
 run(ui){
   const {choose}=controls(ui,sample);
   const chart={
     alt:'Изменение количества O₂ за час в условных единицах. На свету плюс 8, в темноте минус 3.',
     body:text(162,18,'Изменение O₂ за час',cream,17)+
       box(7,28,310,85,deep)+tile(151,29,2,81,'#7386a6')+
       sprite(11,32,3,[
         '.....r.....','.r.......r.','....rrr....','...ryyyr...','..rywwyyr..',
         'r.ryyyyyr.r','..ryygggr..','...rgggr...','....rrr....','.r.......r.','.....r.....'
       ],{r:'#e69845',y:gold,w:cream,g:'#ffbb47'})+
       text(77,55,'Свет',gold)+bar(153,39,112,20,mint,8)+text(288,55,'+8',mint,19)+
       sprite(11,76,3,[
         '....mm....','..mmm...s.','.mhm......','.mmm......','mmim......',
         'mmimm.....','mmiiimm..m','.miiimmmm.','..mmiiim..','....mmm...'
       ],{m:ice,h:cream,i:'#68a5d6',s:gold})+
       text(77,97,'Тьма',ice)+bar(109,81,42,20,red,3)+text(176,97,'−3',red,19)
   };
   function calculate(){
     choose(chart,'Расход O₂ на дыхание в этой модели постоянен. Сколько единиц O₂ <b>образовалось</b> за час на свету?',[
       ['five','5 единиц','Восемь уже осталось после расхода на дыхание. Как восстановить исходное количество?'],
       ['eight','8 единиц','Прибор измерил прирост в камере. Добавь то, что лист израсходовал сам.'],
       ['eleven','11 единиц']
     ])
   }
   choose(chart,'В закрытой камере зелёный лист берёзы. Какие процессы в листе влияют на показания датчика кислорода <b>на свету</b>?',[
     ['both','Дыхание и фотосинтез'],
     ['photo','Фотосинтез без дыхания','Живым клеткам листа энергия для работы нужна и днём. Что ещё продолжается на свету?'],
     ['resp','Дыхание без фотосинтеза','При дыхании кислород расходуется. Как тогда объяснить прибавку O₂?']
   ],calculate)
 }
};

const chem={
 title:'Солнечные весы',id:'ch7-001',
 hint:'Сосчитай атомы C и H в одной молекуле глюкозы. Найди, сколько для них нужно CO₂ и H₂O. Оставшиеся атомы O распредели по парам.',
 why:'По суммарному уравнению для образования одной молекулы глюкозы нужно 6 CO₂ и 6 H₂O. В 6 молекулах CO₂ уже есть все 6 атомов углерода для глюкозы. Энергию для синтеза даёт свет.',
 run(ui){
   const {draw,dial,check}=controls(ui,chem);
   const n={c:1,h:1,o:1},rows=[['c','CO₂'],['h','H₂O'],['o','O₂']];
   const slots=ui.mix([0,1,2,3]);
   const choices=rows.map((_,i)=>{
     const a=ui.mix([1,3,12]);a.splice(slots[i],0,6);return a
   });
   function atoms(){
     return [['C',n.c,6,gold],['H',2*n.h,12,ice],['O',2*n.c+n.h,6+2*n.o,mint]]
   }
   function scales(){
     const f=k=>k===1?'':k;
     const eq=`${f(n.c)}CO₂ + ${f(n.h)}H₂O → C₆H₁₂O₆ + ${f(n.o)}O₂`;
     const data=atoms();
     const meters=data.map(([s,l,r,c],i)=>{
       const k=78/Math.max(12,l,r);
       return at(0,33+29*i,
         text(21,17,l)+tile(43,4,78,14,deep)+bar(121-l*k,4,l*k,14,c,k>=4?l:0)+
         text(139,17,s,c)+text(162,18,l===r?'=':'≠',l===r?mint:red,21)+text(185,17,s,c)+
         tile(203,4,78,14,deep)+bar(203,4,r*k,14,c,k>=4?r:0)+text(303,17,r))
     }).join('');
     return {alt:eq+'. '+data.map(([s,l,r])=>s+' слева '+l+', справа '+r).join('. '),body:text(162,22,eq,gold,20)+meters}
   }
   function verify(){
     const bad=atoms().find(([,l,r])=>l!==r);
     if(!bad)return ui.win();
     ui.miss();view({
       C:'В каждой молекуле CO₂ один атом углерода. Сколько молекул обеспечат глюкозу углеродом?',
       H:'В одной молекуле воды два атома водорода. Сколько пар атомов H нужно для глюкозы?',
       O:'Слева сложи кислород из CO₂ и воды. Справа учти шесть атомов O в глюкозе и по два в каждой молекуле O₂.'
     }[bad[0]])
   }
   function view(error){
     const chart=scales();
     draw(chart,'Уравняй суммарную реакцию <b>фотосинтеза</b> на свету. Меняй числа перед формулами, пока количество атомов каждого элемента не совпадёт.',()=>
       '<span class="at-reader" role="status">'+chart.alt+'</span>'+
       rows.map(([k,label],i)=>dial(label,k,choices[i],n[k],v=>{n[k]=v;view()})).join('')+
       check('balance','Проверить баланс',verify),error)
   }
   view()
 }
};

const fuel={
 title:'По следу углерода',id:'ch7-044',
 hint:'Лист образует сахара. Раствор сахарозы движется по флоэме. Вода с минеральными веществами идёт от корня по ксилеме.',
 why:'В листе углерод из CO₂ входит в состав сахаров. По флоэме сахароза поступает в запасающий корень батата, где из неё образуется крахмал. Крахмал запасается на месте.',
 run(ui){
   const {draw,key}=controls(ui,fuel);
   const places=ui.mix([['gas','CO₂ воздуха'],['leaf','Сахара листа'],['phloem','Флоэма стебля'],['root','Крахмал корня'],['xylem','Ксилема стебля']]);
   const order=['gas','leaf','phloem','root'];
   const clues=[
     'Начни с неорганического вещества. Из какого газа растение получает углерод?',
     'Углерод ещё в CO₂. Где он войдёт в состав органического вещества?',
     'Лист и корень связаны проводящей тканью. По какой её части идёт сахароза?',
     'Сахароза спустилась по стеблю. В каком виде сохранится запас углерода в корне?'
   ];
   let pos=0;
   function chart(){
     const tags=['Воздух','Лист','Стебель','Корень'];
     const track=tags.map((label,i)=>at(43+i*79,48,
       box(-29,-29,58,58,i<pos?mint:'#5c7494')+box(-25,-25,50,50,i<pos?'#225348':deep)+
       text(0,58,i<pos?label:'?',i<pos?mint:cream,16)+
       (i>=pos?text(0,7,i+1,gold,20):[
         text(0,6,'CO₂',ice,19),
         sprite(-20,-20,4,[
           '.....xxxxx','...xxhhggx','..xhhggxgx','.xhgggxggx','.xhggxgggx',
           'xhggxgggx.','xggxggggx.','xgxgggxx..','.xxxxxx...','x.........'
         ],{x:mint,h:'#95cf66',g:'#45835b'}),
         sprite(-18,-18,4,['x.......x','x...x...x','x...x...x','x...x...x','x...x...x','x.x.x.x.x','x..xxx..x','x...x...x','x.......x'],{x:gold}),
         sprite(-18,-20,4,['....x....','..xxxxx..','.xoooox..','.xhoooox.','.xhooobx.','..xoobx..','..xoobx..','...xbx...','....x....','....x....'],{x:gold,h:cream,o:'#d48857',b:'#a44f41'})
       ][i])
     )).join('');
     return {alt:'Путь углерода. Выбраны этапы '+pos+' из 4. '+tags.slice(0,pos).join(', '),body:
       tile(43,46,237,5,'#5c7494')+track}
   }
   function select(id){
     if(id===order[pos]){
       if(++pos===order.length)return ui.win();
       return view()
     }
     ui.miss();view(id==='xylem'?'Ксилема проводит воду с минеральными веществами от корня вверх. '+clues[pos]:clues[pos])
   }
   function view(error){
     draw(chart(),'Проследи путь атома углерода <b>из воздуха в запас батата</b>. Касайся этапов по порядку. Одна карточка лишняя.',()=>columns(places.map(([id,name])=>{
       const used=order.slice(0,pos).includes(id);
       return key(id,used?'✓ '+name:name,()=>select(id),used?'ok':'',used?'disabled':'')
     }).join('')),error)
   }
   view()
 }
};

const vent={
 title:'Тяжёлый кислород',id:'ch7-024',
 hint:'Числа 16 и 18 — массовые числа изотопов кислорода. ¹⁸O служит меткой. В O₂ два атома, поэтому сложи их массовые числа.',
 why:'При фотосинтезе выделяется кислород из воды. Это видно по метке ¹⁸O в первых пузырьках O₂ при меченой воде. Если оба атома кислорода тяжёлые, сумма их массовых чисел равна 36.',
 run(ui){
   const {choose}=controls(ui,vent);
   const chart={
     alt:'Опыт А. Метка в воде и в первых пузырьках O₂. Опыт Б. Метка в CO₂, в первых пузырьках её нет.',
     body:text(82,18,'А · Метка в H₂O',mint,16)+text(242,18,'Б · Метка в CO₂',gold,16)+
       [0,1].map(i=>at(82+i*160,26,
         sprite(-54,0,4,[
           'iii.....................iii','.i.....b.....bbbbb.......i.','.i....bhb....bhbbb.......i.',
           '.i.....b.....bbbb........i.','.i.......................i.','.i......wwwwww.....wwwwwwi.',
           '.iwwwwwwaaaaaawwwwwaaaaaai.','.iaaaaaaaaaaaaaaaabaaaaaai.','.iaggggaaaaaaaaaabbbwaaaai.',
           '.iaaggggaaagggaaaabaaaaaai.','.iaaagvggaggvgaaaaaaaaaaai.','.iaaaaggggggaaaaaaaaaaaaki.',
           '.iaaaaavvaaaaaaaaaaaaaaaki.','..ikkkkkggkkkkkkkkkkkkkki..','...iiiiiiiiiiiiiiiiiiiii...'
         ],{i:ice,a:'#29576c',w:'#80cdde',k:'#1c3c62',g:'#64c98e',v:'#37685f',b:i?ice:mint,h:cream})+
         text(0,84,i?'O₂ без метки':'O₂ с меткой',i?cream:mint,16)
       )).join('')
   };
   function predict(){
     choose({alt:'Вода содержит только кислород ¹⁸O. В CO₂ только ¹⁶O. На выходе молекула O₂.',
       body:text(66,25,'Вода',mint)+text(66,50,'H₂¹⁸O',cream,21)+text(66,82,'Углекислый газ',ice,15)+text(66,105,'C¹⁶O₂',cream,21)+
       arrow(140,48,gold)+
       dot(224,58,29,'#1f625f')+dot(268,58,29,'#1f625f')+text(224,65,'?',mint,22)+text(268,65,'?',mint,22)+text(246,112,'Молекула O₂',cream,16)},
       'Вся вода содержит ¹⁸O, а в CO₂ только ¹⁶O. Чему равна <b>сумма массовых чисел</b> двух атомов в первой молекуле O₂?',[
         ['plain','16 + 16 = 32','Проверь источник O₂. Изотоп ¹⁶O есть в углекислом газе.'],
         ['mixed','16 + 18 = 34','Оба атома для O₂ взяты из воды. Какие изотопы есть в этой воде?'],
         ['mark','18 + 18 = 36']
       ])
   }
   choose(chart,'Метка ¹⁸O позволяет проследить за атомами кислорода. Лина проверила <b>первые пузырьки</b> на свету. Из чего лист образовал O₂?',[
     ['water','Из молекул воды'],
     ['carbon','Из молекул CO₂','Когда метка была в CO₂, в первых пузырьках её не нашли. В каком опыте метка перешла в O₂?'],
     ['both','Из воды и из CO₂','Тогда кислород получил бы метку в обоих опытах. Сравни подписи под сосудами.']
   ],predict)
 }
};

const kit={
 title:'Соль для корней',id:'scene:2:akit',
 hint:'Каждый ион Mg²⁺ несёт заряд +2, каждый ион NO₃⁻ несёт заряд −1. Заряды ионов одной формульной единицы соли в сумме дают ноль.',
 why:'В растворе на каждый Mg²⁺ приходятся два NO₃⁻. Индекс 2 за скобкой в Mg(NO₃)₂ относится ко всей группе NO₃. Магний входит в состав хлорофилла, а нитраты снабжают растение азотом.',
 run(ui){
   const {draw,dial,check}=controls(ui,kit);
   let mg=0,n=0;
   function chart(){
     const charge=mg*2-n;
     const label=mg||n?(charge>0?'+'+charge:charge):'—';
     const ions=(count,x,value,c)=>Array.from({length:4},(_,i)=>
       at(x+50*(i%2),53+43*Math.floor(i/2),i<count?dot(0,0,20,c)+text(0,6,value,deep,17):
         box(-18,-18,36,36,'#394963')+box(-15,-15,30,30,deep))).join('');
     return {
       alt:`Mg(NO₃)₂. Выбрано Mg²⁺ ${mg}, NO₃⁻ ${n}. Сумма зарядов ${label}.`,
       body:text(162,23,'Mg(NO₃)₂',cream,23)+text(57,20,'Mg²⁺',gold)+text(267,20,'NO₃⁻',ice)+
         box(9,29,96,89,deep)+box(219,29,96,89,deep)+ions(mg,32,'+2',gold)+ions(n,242,'−1',ice)+
         text(162,59,'Заряд',cream,16)+text(162,95,label,charge?red:mint,28)
     }
   }
   function verify(){
     if(mg===1&&n===2)return ui.win();
     ui.miss();view(2*mg===n?'Заряд уравновешен, но нужны ионы одной формульной единицы. Посчитай, сколько раз в формуле встречается Mg.':
       2*mg>n?'Положительных зарядов больше. Сколько нитрат-ионов с зарядом −1 уравновесят один Mg²⁺?':
       'Отрицательных зарядов больше. Индекс 3 у кислорода показывает число атомов O в одном нитрат-ионе.')
   }
   function view(error){
     const fig=chart();
     draw(fig,'Раствор для корней содержит нитрат магния. Сколько ионов каждого вида даёт <b>одна формульная единица</b> этой соли?',()=>
       '<span class="at-reader" role="status">'+fig.alt+'</span>'+
       dial('Mg²⁺','mg',[1,2,3,4],mg,v=>{mg=v;view()})+dial('NO₃⁻','n',[1,2,3,4],n,v=>{n=v;view()})+
       check('neutral','Сверить этикетку',verify,mg>0&&n>0),error)
   }
   view()
 }
};

const enzyme={
 title:'Капля на исходе',id:'scene:2:aenzyme',
 hint:'Если из замыкающих клеток выходят ионы, то за ними выходит вода. Давление содержимого клетки на её стенку называется тургором.',
 why:'При засухе замыкающие клетки теряют ионы, в том числе K⁺. Вода выходит по осмосу, тургор падает и устьице закрывается. Лист теряет меньше воды, но и CO₂ получает меньше.',
 run(ui){
   const {choose}=controls(ui,enzyme);
   function chart(step){
     const message=['Замыкающие клетки','K⁺ вышел из клеток','Клетки теряют воду'][step];
     const cells=[1,-1].map(s=>`<g transform="translate(162 50) scale(${s} 1)">`+
       sprite(7,-49,4.8,[
         '..mmmmmmm.....','.mhggggggm....','mhggggccggmm..','mmgggcchcggm..','mmhgggccggggm.',
         '.mhgggggggggm.','.mmggggggggggm','..mhggggyygggm','..mhgggyyyyggm','...mhggyyhyggm',
         '...mhgggyygggm','...mhggggggggm','..mhggggggggsm','..mgggggcggssm','.mhggggcccgsm.',
         '.mgggggccgssm.','mggggggggssm..','mgggggggssm...','.msssssssm....','..mmmmmmm.....'
       ],{m:mint,h:cream,g:'#387861',c:'#97d866',s:'#224942',y:'#62bfa1'})+
       (step?arrow(79,-24,gold):'')+(step>1?arrow(79,4,ice):'')+'</g>').join('');
     return {alt:'Схема устьица. '+message+'.',body:cells+
       text(24,42,'K⁺',gold)+text(300,42,'K⁺',gold)+
       text(24,71,'H₂O',ice)+text(300,71,'H₂O',ice)+text(162,116,message,cream,15)}
   }
   function close(){
     choose(chart(2),'Тургор замыкающих клеток упал. Как изменится устьичная щель и поступление CO₂ из воздуха?',[
       ['open','Щель расширится, CO₂ поступит больше','Устьице открывается при высоком тургоре. Что изменилось в клетках сейчас?'],
       ['close','Щель сузится, CO₂ поступит меньше'],
       ['fast','Щель сузится, CO₂ поступит больше','Подумай, как сужение входа влияет на движение газа при том же перепаде концентраций.']
     ])
   }
   function water(){
     choose(chart(1),'Ионы вышли. В клетках осталось меньше растворённых частиц на единицу объёма, чем снаружи. Куда пойдёт вода по осмосу?',[
       ['leaves','Из клеток в окружающую среду'],
       ['enters','Из окружающей среды в клетки','Через мембрану при равном давлении вода идёт туда, где больше растворённых веществ. Сравни концентрации.'],
       ['stay','Движение воды уравновесится','Вода движется в обе стороны, но при такой разнице концентраций один поток будет сильнее.']
     ],close)
   }
   choose(chart(0),'Берёза экономит воду во время засухи. Как меняется распределение ионов K⁺ при снижении тургора замыкающих клеток?',[
     ['out','Ионы выходят из клеток'],
     ['in','Ионы поступают в клетки','При накоплении ионов клетка притягивает воду. Что нужно изменить для обратного эффекта?'],
     ['keep','Ионы остаются на месте','При неизменном составе растворов за счёт движения ионов тургор не снизится.']
   ],water)
 }
};

const glow={
 title:'Предел света',id:'ch7-046',
 hint:'Сравни две строки, где яркость одна и та же. Если меняется и подача CO₂, и выделение O₂, проверь, в какую сторону сдвинулись оба показателя.',
 why:'В режимах А и Б удвоение яркости не увеличило выделение O₂. Зато при той же яркости в режиме В добавка CO₂ ускорила фотосинтез. В режиме Б не хватало углекислого газа.',
 run(ui){
   const {choose}=controls(ui,glow);
   const data=[['А',2,1,4],['Б',4,1,4],['В',4,2,8]];
   const chart={
     alt:'Режим, яркость, подача CO₂, выделение O₂. '+data.map(a=>a.join(' · ')).join('. '),
     body:text(30,17,'Режим',cream,15)+text(104,17,'Свет',gold,16)+text(189,17,'CO₂',ice,17)+text(274,17,'O₂',mint,17)+
       data.map(([name,s,c,o],i)=>at(0,23+33*i,box(3,0,318,29,'#24344c')+
         text(30,21,name)+[s,c,o].map((v,j)=>tile(70+j*85,6,44,16,deep)+bar(70+j*85,6,v*5.5,16,[gold,ice,mint][j],v)+text(132+j*85,21,v)).join(''))).join('')
   };
   function limit(){
     choose(chart,'В режиме <b>Б</b> выделение O₂ не росло, хотя свет стал ярче. Что ограничивало фотосинтез в этом режиме?',[
       ['light','Слабый свет','Сравни А и Б. Лампа стала вдвое ярче, а число выделенных единиц O₂ осталось тем же.'],
       ['gas','Дефицит CO₂'],
       ['oxygen','Дефицит O₂','O₂ здесь измеряют на выходе. Какой газ добавили в режиме В при той же яркости?']
     ])
   }
   choose(chart,'Датчики измерили яркость, подачу CO₂ и выделение O₂ в условных единицах. Какие режимы показывают влияние <b>добавки CO₂</b> при одинаковом свете?',[
     ['same','Режимы А и Б','В этой паре подача CO₂ одинакова. Проверь, меняется ли она в других парах.'],
     ['pair','Режимы Б и В'],
     ['all','Режимы А и В','Здесь менялись и яркость, и подача CO₂. Чтобы отделить действие газа, оставь яркость неизменной.']
   ],limit)
 }
};

const seal={
 title:'Свидетель под фольгой',id:'ch7-043',
 hint:'Иод окрашивает крахмал в сине-чёрный цвет. Если в начале ночи крахмала не было, откуда он мог появиться на открытой части листа?',
 why:'При освещении в листе из продуктов фотосинтеза накапливается крахмал. В темноте под фольгой синего окрашивания нет. Результат опровергает запись о выключенной лампе, но не показывает, кто её включил.',
 run(ui){
   const {choose}=controls(ui,seal);
   function blade(x,left,right){
     return sprite(x-57,0,5,[
       '...........v...........','..........lvlr.........','.........llvrr.........','.......vlllvrrrv.......',
       '......llvllvrrvrr......','....lllllvlvrvrrrrr....','...lllllllvvvrrrrrrr...',
       '..vlllllllvvrrrrrrrrv..','..lvvllllllvrrrrrrvvr..','.llllvvllllvrrrrvvrrrr.','.llllllvvllvrrvvrrrrrr.',
       '.lvllllllvvvvvrrrrrrvr.','..lvvllllllvrrrrrrvvr..','..lllvvllllvrrrrvvrrr..','...llllvvvvvvvvvrrrr...',
       '.....llllllvrrrrrr.....','...........v...........','...........v...........'
     ],{l:left,r:right,v:cream})
   }
   const chart={
     alt:'Слева на листе была фольга. После пробы левая половина осталась бурой, правая стала сине-чёрной.',
     body:blade(77,'#939ba9','#43825e')+arrow(143,36,gold)+
       blade(244,'#ca713e','#242062')+text(77,111,'Слева фольга',cream,15)+text(244,111,'После пробы',ice,15)
   };
   function alibi(){
     choose(chart,'До ночи крахмала не было. Единственный источник света в камере — лампа. В журнале написано «Ночью лампа не горела». Что доказывает проба?',[
       ['lamp','Лампа светила хотя бы часть ночи'],
       ['dark','Лампа не работала ни разу за ночь','Без света в обеих половинах листа не шёл бы фотосинтез. Где появился крахмал?'],
       ['all','Лампа светила всю ночь без пауз','Проба показывает накопление крахмала к утру. Точное время работы по ней установить нельзя.']
     ])
   }
   choose(chart,'На ночь Лина закрыла левую половину зелёного листа фольгой с обеих сторон. Утром после пробы с иодом правая часть стала сине-чёрной. Что там нашли?',[
     ['starch','Крахмал'],
     ['sugar','Сахарозу','Сахароза не даёт с иодом такого окрашивания. Во что лист превращает избыток сахаров?'],
     ['green','Хлорофилл','До опыта обе половины были зелёными. Сине-чёрное окрашивание даёт запасное вещество листа.']
   ],alibi)
 }
};
window.AutumnTasks=Object.freeze({notes,sample,chem,fuel,vent,kit,enzyme,glow,seal});
})();
