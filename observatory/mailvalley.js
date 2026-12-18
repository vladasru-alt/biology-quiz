// Боковые маршруты глав III и IV. Ключи соответствуют парам и порядку в quiz-data.js.
;(()=>{
'use strict';
const info=window.mailInfo=[
 [
  {spot:'Сортировщик',title:'Четыре шестерни',id:'ch8-020',
   hint:'У овцы сверху вместо резцов упругая подушка. А что у неё между зубами?',
   why:'У овцы нижние резцы прижимают траву к роговой подушке, а в беззубом промежутке (диастеме) язык перемешивает пищу. У собаки клыки удерживают добычу, мелкие резцы скоблят кость.',
   story:'Автомат выбил на первой посылке адрес «Ротовая полость» и отправил её по ленте.'},
  {spot:'Пневмопочта',title:'Путаница в трубах',id:'ch8-031',
   hint:'Главные клетки отправляют будущий фермент. Кто позаботится о защите стенки желудка?',
   why:'Обкладочные клетки выделяют ионы, из которых в просвете железы образуется соляная кислота. Главные выделяют пепсиноген, а добавочные — защитную слизь.',
   story:'Три капсулы со свистом нырнули в посылку для желудка. На телеграфе замигала лампа.'},
  {spot:'Телеграф',title:'Срочные депеши',id:'ch8-037',
   hint:'Когда из желудка приходит кислое содержимое, секретин зовёт на помощь поджелудочную железу.',
   why:'Гастрин усиливает выделение желудочного сока. Секретин стимулирует выделение щелочного сока поджелудочной железы, а холецистокинин вызывает сокращение жёлчного пузыря.',
   story:'Телеграф отстучал три подтверждения. Последняя посылка доставлена, и вагон снова в пути.'}
 ],[
  {spot:'Скала',title:'Сад на камне',id:'ch10-040',
   hint:'Семена тут уже есть. Куда пускать корни, когда под тобой один камень?',
   why:'Травам нужна почва, чтобы укорениться и получать воду. Лишайники постепенно разрушают породу, а отмирая, добавляют к минеральным частицам органическое вещество.',
   story:'Из трещины выглянула первая травинка. Её тень легла на циферблат старых часов.'},
  {spot:'Часы',title:'Пять оборотов',id:'ch10-039',
   hint:'Под берёзами темно. Молодой берёзе там трудно, зато ель переносит тень.',
   why:'На заброшенной пашне многолетние травы образуют дернину и вытесняют однолетники. Затем кустарники и деревья затеняют травы. Под берёзами и осинами может вырасти теневыносливая ель.',
   story:'Часы пробили пять раз. На старом поле шумят ели. У ручья ещё голый склон.'},
  {spot:'Ручей',title:'Ливень над долиной',id:'ch10-054',
   hint:'Кроны перехватывают дождь, подстилка впитывает воду, корни удерживают почву.',
   why:'После сплошной вырубки вода быстрее стекает с крутого склона и смывает почву. У подножия паводки обычно становятся чаще и сильнее.',
   story:'Вдоль ручья поднялся лес. Вода вернулась в русло, и в долину снова ведёт тропа.'}
 ]
];
const gold='#ffd389',mint='#91f1cc',rose='#ffa88e',blue='#80dfff',ivory='#fff1d9';
const line=(d,color,w=2,fill='none')=>`<path d="${d}" stroke="${color}" stroke-width="${w}" fill="${fill}"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const text=(x,y,t,c=ivory,size=14,a='middle')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="${a}">${t}</text>`;
const draw=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const place=(x,y,art,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
function envelope(x,y) {
 return place(x,y,'<rect x="-17" y="-11" width="34" height="22" rx="3" fill="#ffe4a3" stroke="#995636"/>'+
  line('M-16 -10L0 2 16 -10','#aa5932')+dot(0,1,4,'#ac4844'));
}
function gear(x,y,active,phase,part) {
 const c=active?mint:gold;
 return place(x,y,`<g transform="rotate(${phase})">${draw(10,i=>`<rect x="-5" y="-33" width="10" height="11" rx="2" fill="${c}" transform="rotate(${i*36})"/>`)}
   ${dot(0,0,27,c)}${dot(0,0,23,'#6c5247')}${dot(0,0,21,'#292945')}</g>`+part);
}
function sort({ui,panel,art,key,fail}) {
 const names=['Роговая подушка овцы','Клык собаки','Диастема овцы','Резцы собаки'];
 const jobs=['Дать нижним резцам упор, чтобы срезать траву','Проколоть и удержать добычу','Оставить языку место для перемешивания травы','Соскоблить мясо с кости'];
 const icons=[
   line('M-13 -6Q0 -13 13 -6L11 0H-11Z',rose,2,'#aa625c')+line('M-5 13V3H4V13',ivory,3),
   line('M-10 -12Q-4 -17 7 -12Q11 7 -4 15Q-1 1 -10 -12Z',ivory,1,'#e7cfac'),
   line('M-14 -6V4H-8V-6M8 -6V4H14V-6',ivory,3)+line('M-13 9H0Q5 7 1 -3',rose,4),
   draw(3,i=>place(9*i-9,0,line('M-2 10L-4 -9H4L2 10',ivory,1,'#ddc5a1')))
 ];
 const order=ui.mix([0,1,2,3]),tasks=[2,1,0,3];
 let n=0,wrong=-1;
 function view() {
  const task=tasks[n];
  panel(()=>art(123,`Лента, установлено шестерёнок ${n} из 4`,
   line('M16 36H304','#95765c',9)+line('M16 36H304','#412d35',5)+envelope(43+78*n,21)+
   draw(4,i=>gear(43+i*78,79,i<n,n*(i%2?9:-9),i<n?icons[tasks[i]]:text(0,6,i+1,i===n?gold:'#a498ba',18))))+
   ui.p(`Посылка застряла. Подбери детали по их работе.<br><b>${n+1}/4 · ${jobs[task]}</b>`)+
   ui.grid(order.map(i=>{
    const done=tasks.indexOf(i)<n;
    return key((done?'✓ ':'')+names[i],'gear-'+i,()=>{
     if(i===task) {wrong=-1; if(++n===4)return ui.win()}
     else {wrong=i; fail()}
     view();
    },done?'ok':wrong===i?'bad':'',done);
   }))+(wrong<0?'':ui.feedback(`Эта деталь нужна для другой работы — ${jobs[wrong].toLowerCase()}.`)));
 }
 view();
}
function pipes({ui,panel,art,key,fail}) {
 const cells=['Обкладочные','Главные','Добавочные'], cargo=['Кислота','Пепсиноген','Слизь'];
 const links=[1,2,0],outlets=[1,0,2],colors=[rose,blue,mint];
 const tips=['Обкладочные клетки выделяют ионы H⁺ и Cl⁻.','Главные клетки выделяют будущий фермент.','Добавочные клетки защищают стенку желудка от кислоты.'];
 let checked=false;
 function swap(i) {
  const a=links.indexOf(i),b=links.indexOf(i+1);
  [links[a],links[b]]=[links[b],links[a]];
  checked=false; view();
 }
 function view() {
  const y=i=>29+38*i;
  const description=cells.map((c,i)=>c+' — '+cargo[links[i]]).join('. ');
  const fault=links.findIndex((v,i)=>v!==i);
  panel(()=>ui.p('У желудочных желёз перепутаны трубы. Меняй выходы местами, чтобы каждая клетка отправила свой секрет.')+
   art(126,description,draw(3,i=>{
    const row=links.indexOf(i), a=y(row),b=y(outlets[i]),d=`M112 ${a}C163 ${a} 167 ${b} 225 ${b}`;
    return line(d,'#0e1023',14)+line(d,'#6f6272',10)+line(d,colors[i],5)+dot(112,a,6,colors[i])+dot(225,b,6,colors[i]);
   })+draw(3,i=>text(2,y(i)+5,cells[i],checked?links[i]===i?mint:rose:ivory,14,'start')+text(236,y(outlets[i])+5,cargo[i],colors[i],14,'start')))+
   ui.grid([key('Кислота ↕ Пепсиноген','swap-0',()=>swap(0)),key('Пепсиноген ↕ Слизь','swap-1',()=>swap(1))])+
   (checked?ui.feedback('Капсула пошла не по той трубе. '+tips[fault]):'')+
   ui.group(key('Пустить капсулы','send',()=>{
    if(links.every((v,i)=>v===i))return ui.win();
    checked=true;fail();view();
   },'primary')));
 }
 view();
}

function telegraph({ui,panel,art,key,fail}) {
 const names=['Гастрин','Секретин','Холецистокинин'];
 const messages=['В желудке пища. Усиль выделение желудочного сока.','В двенадцатиперстную кишку из желудка поступило кислое содержимое. Нужен щелочной сок поджелудочной железы.','В кишечник поступили жиры. Дай жёлчному пузырю сигнал сократиться.'];
 const effects=['Усилилось выделение желудочного сока.','Поджелудочная железа выделила щелочной сок.','Жёлчный пузырь сократился.'];
 const organs=[
  line('M-9 -23V-10Q8 -26 15 -10Q23 14 -6 14Q-16 10 -19 19L-24 16Q-19 5 -12 4Q1 3 -15 -8V-23',rose,2,'#974f68'),
  line('M-24 2Q-27 -10 -13 -9Q-10 -17 1 -11Q8 -15 12 -11Q26 -13 24 -6Q12 -1 6 4Q2 11 -7 8Q-16 20 -24 9Z',gold,2,'#b37745')+
   line('M-19 6L-3 -2 13 -6M-13 3L-15 -4M-4 -1V-8',ivory,1.6),
  line('M0 -22V-10C-3 -4 -21 13 -7 17C13 24 14 5 6 -7V-22',mint,2,'#29766d')
 ];
 const tasks=[1,2,0],order=ui.mix([0,1,2]);
 let n=0,last=-1,wrong=false;
 function view() {
  const target=tasks[n];
  panel(()=>art(122,'Адресаты телеграфа. Доставлено сигналов '+n+' из 3',draw(3,i=>{
   const on=i===last, c=on?(wrong?rose:mint):i===target?gold:'#6f6a89';
   return place(55+105*i,35,dot(0,0,32,c)+dot(0,0,30,'#181930')+organs[i]+
    line('M0 32V57',c,3)+line('M-20 70H20','#ab7554',7)+
    line('M0 69L'+(on?-13:13)+' 45',gold,5)+dot(on?-13:13,44,7,c)+dot(0,69,5,c)+
    (tasks.indexOf(i)<n?text(27,-14,'✓',mint,19):''));
  }))+
   ui.p(`<b>Депеша ${n+1} из 3</b> · ${messages[target]} Какой гормон передаст сигнал?`)+
   (last>=0?ui.feedback(effects[last]+(wrong?' Выбери другой рычаг.':''),!wrong):'')+
   ui.group(...order.map(i=>key(names[i],'lever-'+i,()=>{
    last=i; wrong=i!==target;
    if(wrong)fail();
    else if(++n===3)return ui.win();
    view();
   },last===i?(wrong?'bad':'ok'):''))));
 }
 view();
}

// В долине меняется сам пейзаж. Начало координат растения находится на уровне почвы.
function pine(x,y,s) {
 return place(x,y,line('M0 0V-11','#cc9060',4)+
  line('M0 -54L-13 -31H-8L-17 -20H-11L-20 -7H20L11 -20H17L8 -31H13Z',mint,1.3,'#247271')+
  line('M0 -45L-9 -32M-2 -26L-10 -20M-5 -15L-13 -9','#79c99d',2),s);
}
function grass(x,y,s) {
 return place(x,y,line('M0 0Q-1 -12 -10 -13M0 0L2 -21M0 0Q3 -9 11 -10','#afe2a0',2.5),s);
}
function land() {
 return dot(264,24,17,'#f3c97e')+draw(6,i=>dot(57+i*37,13+(i*23)%33,1.3,gold))+
 line('M0 76L54 29 83 53 136 17 162 44 192 29 236 56 288 30 320 48V130H0Z','#534f83',1,'#39385e')+
 line('M0 88Q80 38 175 78T320 64V130H0Z','#597d89',2,'#23485a');
}
function lichen({ui,panel,art,key,fail}) {
 let stage=0,error='',grown=false;
 const labels=['Голая порода. Семя застряло в щели.','Камень оброс лишайниками.','Под лишайниками накопилась почва.','Корни закрепились в почве.'];
 const tips=['Ветер уже принёс семена. Как вырастить траву на голой скале?','Лишайники выделяют кислоты, которые разрушают камень. Дай им время.','Частицы породы смешались с остатками лишайников. Что теперь здесь приживётся?','Новая почва удерживает воду, а корни травы теперь могут закрепиться.'];
 function act(i) {
  if(i===[1,2,0][stage]) {
   stage++;error='';grown=stage===3;
  } else {
   fail();
   error=i===0?'Семена прилетают, но без почвы корням не закрепиться.':
    i===1?'Лишайники здесь уже есть. Какие изменения они вызовут со временем?':
    i===2?'Семена на камне всё ещё не укоренились. Подумай, кто может начать образование почвы.':
    'Солнечного света достаточно. Проверь, за что могут зацепиться корни.';
  }
  view();
 }
 function view() {
  const choices=['Посеять траву','Поселить лишайники','Пропустить годы','Добавить света'];
  panel(()=>art(126,labels[stage],land()+
   line('M10 126L39 74 124 63 175 72 277 60 316 126','#bcb8cc',2,'#68677e')+
   line('M125 65L157 88 143 102 163 126M155 89L190 93 208 116M50 99L89 91 119 110M279 76L253 108 268 125','#444356',3)+
   (stage>=2?line('M40 74Q82 54 118 57T197 59L269 55Q211 72 169 79L157 91 130 71 80 76Z','#d7ae72',2,'#97664d'):'')+
   (stage?draw(23,i=>dot(50+i*9,68-i*.36+Math.sin(i)*4,3+i%4,['#bcc86f','#e6b955','#afda92'][i%3])):'')+
   (grown?line('M151 61L157 68 145 74M157 68L165 76',ivory,1.7)+grass(151,61,1.8)+grass(130,60,.9)+grass(193,58,1.2):
    place(153,stage>=2?57:69,line('M0 0L-10 -21M-16 -16Q-10 -26 -4 -21',ivory,1.5)+dot(0,0,4,gold))))+
   ui.p(tips[stage])+(error?ui.feedback(error):'')+
   (grown?ui.group(key('Завести часы','grow',ui.win,'primary')):
    ui.grid(choices.map((c,i)=>key(c,'rock-'+i,()=>act(i),'',i===1&&stage>0||i===2&&stage===2)))));
 }
 view();
}

function succession({ui,panel,art,key,fail}) {
 const names=['Однолетние сорняки','Многолетние травы','Кустарники','Берёзы и осины','Ели'];
 const clues=['Начни с тех, кто за один сезон успевает дать семена.','Чьи корни сплетутся в плотную дернину?','До леса далеко, но среди трав уже видны первые древесные побеги с несколькими стволиками.','Пока место светлое, здесь быстро растут лиственные деревья.','Какому дереву хватит света под пологом леса?'];
 const order=ui.mix([0,1,2,3,4]);
 let n=0,error=-1;
 function shrub(x,y,s) {
  return place(x,y,line('M0 0V-19M0 0L-12 -16M0 0L12 -16','#d49965',3)+
    dot(-11,-16,10,'#609c67')+dot(11,-18,12,'#67af74')+dot(0,-24,12,'#88c26b')+dot(-6,-21,2,gold)+dot(7,-12,2,gold),s);
 }
 function birch(x,y,s) {
  return place(x,y,line('M0 0V-36M0 -15L-8 -26','#fff2cd',5)+line('M-3 -6H0M0 -12H3','#534853',2)+
    dot(-7,-34,12,'#799657')+dot(6,-39,13,'#9cc65f')+dot(-3,-47,11,'#c6cf67'),s);
 }
 function view() {
  const face=place(45,43,dot(0,0,38,'#9f7754')+dot(0,0,35,'#272745')+
   draw(5,i=>`<g transform="rotate(${72*i})">${dot(0,-28,3,i<n?mint:gold)}</g>`)+
   `<g transform="rotate(${n*72})">${line('M0 3V-21M-4 -14L0 -21 4 -14',gold,3)}</g>`+
   dot(0,0,4,gold)+text(0,17,n+'/5',ivory,12));
  const landscape=['Заброшенная пашня',...names][n];
  panel(()=>art(132,`Поворот ${n} из 5. ${landscape}`,land()+
   line('M0 94Q120 84 320 93V132H0Z','#c6946b',2,n<2?'#835849':'#355747')+
   (n===0?draw(7,i=>line(`M${40+i*40} 92l-24 33`,'#564141',3)):'')+
   (n===1?draw(7,i=>grass(94+i*34,94,.9)+dot(96+i*34,76,3,gold)):'')+
   (n===2?draw(23,i=>grass(85+i*10,92,.8+i%3*.28)):'')+
   (n===3?draw(6,i=>shrub(103+i*38,93,.85+i%3*.22)):'')+
   (n===4?draw(7,i=>birch(107+i*32,92,.86+i%3*.25))+pine(160,94,.5)+pine(255,94,.42):'')+
   (n===5?draw(8,i=>pine(93+i*29,95,.88+i%3*.28)):'')+face+
   line('M0 116H320','#171e30',28)+text(160,122,landscape,mint,16))+
   (n===5?ui.group(key('Остановить часы','forest',ui.win,'primary')):
    ui.p('Заброшенная пашня в средней полосе превращается в ельник. Кто займёт поле '+(n?'следом':'первым')+'?')+
    (error<0?'':ui.feedback(clues[n]))+
    ui.grid(order.map(i=>key((i<n?i+1+' · ':'')+names[i],'clock-'+i,()=>{
      if(n===i){n++;error=-1}
      else {error=i;fail()}
      view();
    },i<n?'ok':i===error?'bad':'',i<n)))));
 }
 view();
}
function storm({ui,panel,art,key,fail}) {
 // Параллельные склоны получают одинаковый дождь. Высота воды на схеме условная.
 let flow=0,flood=0,launched=false,restored=false;
 function slope(x,forest) {
  const high=launched&&!forest;
  const water=high?81:launched?110:121;
  const bank=high?41:launched?89:103;
  return place(x,0,text(75,14,forest?'Лес':'Вырубка',forest?mint:gold)+
   line('M1 56L102 118H155V140H1Z','#d2a56b',2,'#815444')+
   draw(3,i=>{
    const x=16+i*27,y=65+i*16;
    return forest?pine(x,y,.75)+place(x,y,line('M0 0L-10 6M0 0V12M0 0L7 11',gold,1.4)):
     place(x,y,line('M-5 -4V-10H5V2Z','#d9b487',2,'#956541'));
   })+
   line(`M${bank} ${water}q7 -3 14 0t14 0t14 0H155V140H103Z`,blue,2,'#297a99')+
   (launched?draw(14,i=>line(`M${4+i*11} ${21+(i*17)%39}l-3 10`,blue,1.5))+
    (forest?draw(3,i=>line(`M${24+i*27} ${74+i*16}v14m-3 -3l3 3 3 -3`,blue,1.6)):
     line('M7 51L46 74M34 74L46 74 42 63',blue,3)):'')+
   line('M136 68V129M131 80H141M131 94H141M131 108H141M131 122H141',ivory,2));
 }
 function view() {
  const good=flow===1&&flood===-1;
  const row=(choices,value,id,set)=>ui.grid(choices.map((label,i)=>{
   const v=i===0?-1:1;
   return key(label,id+'-'+i,()=>{set(v);launched=false;view()},value===v?'selected':'',false,`aria-pressed="${value===v}"`);
  }));
  const caption=restored?'Вода у обоих лесистых склонов вернулась в русло.':launched?'У вырубки ручей вышел из берегов. Под лесом часть воды ушла в почву.':'Слева лес, справа голый склон. У подножия ручей.';
  panel(()=>art(142,caption,slope(0,true)+line('M160 5V138','#514d69')+slope(164,restored))+
   (restored?ui.feedback(caption,true)+ui.group(key('Пройти по тропе','trail',ui.win,'primary')):
    launched&&good?ui.feedback(caption,true)+ui.group(key('Вернуть лес на склон','restore',()=>{restored=true;view()},'primary')):
    ui.p('Одинаковый ливень на двух крутых склонах. Что обычно меняется после вырубки леса справа?')+
    (launched?ui.feedback(caption+' Исправь прогноз.'):'')+
    row(['Сток медленнее','Сток быстрее'],flow,'flow',v=>flow=v)+
    row(['Паводки чаще','Паводки реже'],flood,'flood',v=>flood=v)+
    ui.group(key('Вызвать ливень','rain',()=>{
     launched=true;if(!good)fail();view();
    },'primary',!flow||!flood))));
 }
 view();
}
const jobs=[[sort,pipes,telegraph],[lichen,succession,storm]];
window.mailValley=(chapter,step,ui)=>{
 const title=info[chapter-3][step].title;
 const panel=body=>ui.show(title,body);
 const art=(h,alt,body)=>ui.art(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 ${h}" role="img" aria-label="${alt}" stroke-linecap="round" stroke-linejoin="round" font-family="Arial,sans-serif">${body}</svg>`);
 const key=(label,id,fn,cls='',disabled=false,attr='')=>ui.btn(label,fn,cls,`data-mv="${id}" ${disabled?'disabled':''} ${attr}`);
 jobs[chapter-3][step]({ui,panel,art,key,fail:()=>ui.miss()});
};
})();
