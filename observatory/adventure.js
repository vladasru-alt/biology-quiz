// Нулевой сад. Сохранение прототипа изолировано от истории основного тренажёра.
(() => {
'use strict';
const $=id=>document.getElementById(id), dlg=$('dialog'), sheet=$('sheet');
const {questions,subject}=adventure;
const chapters=adventures.map(a=>a.title);
const chapterName=n=>'Глава '+adventures[n-1].number;
const chapter=chapterName(chapterId);
// В автономном HTML все скрипты встроены, соседней страницы тренажёра нет.
const hasTrainer=!!document.currentScript?.src;
function rememberChapter(){
 try{localStorage.setItem('zero-garden.lastChapter',String(chapterId));return true}
 catch{return false}
}
if(hasTrainer){
 rememberChapter();
 addEventListener('pageshow',e=>{if(e.persisted)rememberChapter()})
}
if(story){
 document.title='Нулевой сад · '+story.title;
 $('game').setAttribute('aria-label',document.title+'. '+subject);
 document.body.classList.add('sunrise');
 if(TRAIN)document.body.classList.add('express');
 if(TIDE)document.body.classList.add('island')
}
function switchChapter(n,scene=false){
 const url=new URL(location.href);
 if(scene)url.searchParams.set('scene','1');else url.searchParams.delete('scene');
 if(n===1)url.searchParams.delete('chapter');else url.searchParams.set('chapter',String(n));
 location.assign(url.href)
}
function otherChapters(skip=0){
 return chapters.map((title,i)=>i+1===chapterId||i+1===skip?'':btn(chapterName(i+1)+' · '+title,()=>switchChapter(i+1),'chapter')).join('')
}
const progress=createProgress(restarted=>{
 if(restarted){
   close();world.cancel();world.change(s.room,arrival());
   notice('В другой вкладке началось новое приключение')
 }
 if(d()[lastStep])Ambience.scene('dawn');
 window.Cabinet?.sync(chapterId,s);
 refresh()
});
const {state:s,save,saveSound}=progress;
let audio=progress.sound;
const world=makeWorld(interact,catTalk);
const d=()=>s.done;
const labDone=()=>d().tube&&d().gas;
const gardenDone=()=>d().seeds&&d().lens;
const ready=()=>labDone()&&gardenDone();
const stars=()=>s.stars.length;
const baseItems=story?story.items:[
 ['letter','letter','Письмо Веги','На обороте две печати. Одна пахнет иодом, другая — мятой.'],
 ['shelf','flask','Раствор иода','Синеет в присутствии крахмала. Пригодится у термостата.'],
 ['tube','star','Янтарная линза','Хранит запись опыта с амилазой. Часть объектива телескопа.'],
 ['gas','flask','Капсула O₂','Образец кислорода из газосборника. Для сравнения газов у телескопа.'],
 ['seeds','leaf','Тепловой след','Запись температуры проростков. Её можно показать садовнику.'],
 ['bud','leaf','Лист лунника','Тонкий срез листа для микроскопа.'],
 ['lens','stars','Изумрудная линза','Хранит изображение митохондрии. Часть объектива телескопа.'],
 ['console','letter','Завтрашняя почта','Передатчик отправляет письмо на сутки назад.'],
 ['pond','moon','Лунная кувшинка','Фосфор поймал её отражение. Теперь оно всегда с тобой.']
];
const tasks=story?story.tasks:{
 letter:['Письмо из будущего','Прочитай письмо на столе','letter'],
 lab:['След из лаборатории','Открой дверь с голубым ромбом','flask'],
 shelf:['Шкаф с секретом','Подбери ферменты к веществам','flask'],
 tube:['Застывшая реакция','Проверь амилазу в термостате','flask'],
 gas:['Газовый замок','Запусти газосборник','flask'],
 garden:['Ночные огни','Загляни в оранжерею','leaf'],
 seeds:['Тёплый след','Сравни два термоса с семенами','leaf'],
 bud:['Спор с Фосфором','Осмотри лунный бутон','leaf'],
 lens:['Под микроскопом','Найди, где клетка использует O₂','leaf'],
 scope:['Звёздный шифр','Собери уравнение у телескопа','telescope'],
 secret:['Тайный проход','Спустись под телескоп','stars'],
 console:['Сигнал из завтра','Включи передатчик','stars'],
 tree:['Сердце сада','Зажги древо света','stars'],
 end:['Сад проснулся','Открой итоги приключения','stars']
};
const inWorkshop=()=>expedition?.inside(s.room);
function arrival(){
 if(inWorkshop())return workshop.focus();
 return s.room==='annex'?excursion.focus():undefined
}
function target(){
 if(inWorkshop())return workshop.target();
 if(s.room==='annex')return excursion.target();
 if(story)return story.target(s);
 if(d().tree)return 'end';
 if(!d().letter)return s.room==='hall'?'letter':'hall';
 if(s.room==='lab')return !d().shelf?'shelf':!d().tube?'tube':!d().gas?'gas':'hall';
 if(s.room==='garden')return !d().seeds?'seeds':!d().bud?'bud':!d().lens?'lens':'hall';
 if(s.room==='secret')return !d().console?'console':'tree';
 return !labDone()?'lab':!gardenDone()?'garden':!d().scope?'scope':'secret';
}
function nextText(){
 if(inWorkshop())return workshop.task();
 if(s.room==='annex')return excursion.task();
 const id=target();
 if(story||id!=='hall')return tasks[id];
 return ['В Звёздный зал',ready()?'Вернись к телескопу':'Выйди через деревянную дверь','moon'];
}
const musical=()=>!!story||Cast.current()?.terms?.sign==='♪';
const bars=story?story.bars:['shelf','tube','gas','seeds','lens','tree'];
const earned=()=>bars.flatMap((v,i)=>d()[v]?[i]:[]);
function refresh(){
 $('location').querySelector('small').textContent=inWorkshop()?workshop.header():story?adventure.number+' · '+story.title:musical()?Cast.current().title:'Нулевой сад';
 $('stars').innerHTML=icon(musical()?'flute':'stars',24)+'<span>'+(musical()?'Флейта':'Звёзды')+'</span>';
 const [title,desc,art]=nextText();
 $('cat').setAttribute('aria-label',Cast.text('Поговорить с Фосфором'));
 $('goal').textContent=Cast.text(title);$('hint').textContent=desc;
 $('seal').innerHTML=icon(art);$('quest').setAttribute('aria-label',Cast.text(title+'. '+desc));
 const targetID=target()==='secret'?gateStep:target();
 world.drawPoints(targetID,d());
 for(const id of ['bag','stars']){
   $(id).querySelector('i')?.remove();
   const n=id==='bag'?items.filter(([k])=>d()[k]).length:musical()?earned().length:stars();
   if(n)$(id).insertAdjacentHTML('beforeend',`<i>${n}</i>`)
 }
}
let clearMessage;
function notice(text){
 $('notice').textContent=Cast.text(text);$('notice').classList.add('show');clearTimeout(clearMessage);
 clearMessage=setTimeout(()=>$('notice').classList.remove('show'),3000)
}
function close(){if(dlg.open)dlg.close()}
function travel(room){
 close();world.cancel();
 const destWind=expedition?.inside(room);
 if(!d()[firstStep]&&room!=='hall'&&room!=='annex'&&!destWind)return direct(...adventure.enter);
 if(room==='secret'&&!d()[gateStep])return direct(...adventure.gate);
 const prev=s.room;
 if(room==='annex'&&prev!==room&&!inWorkshop())s.returnRoom=prev;
 if(room!=='annex'&&!destWind)delete s.returnRoom;
 s.room=room;world.change(room,arrival(),prev);refresh();save('travel');Ambience.play('door')
}
function goal(){
 const id=target();
 if(id==='souvenir')return excursion.album();
 if(id==='end')return finale();
 world.go(id==='secret'?gateStep:id)
}
function onward(){close();goal()}
// Награждаем за решение задачи целиком. Письма, переходы и осмотр секретов не считаем ответами.
let currentScene;
const sceneQuestion=k=>k!==firstStep&&notes[k]?'scene:'+chapterId+':'+k:null;
const mistakes=new Set();
function recordAnswer(id,correct){
 if(!id||!window.Cabinet)return;
 const key=JSON.stringify([window.Trove?.user?.(),id]);
 const corrected=correct&&mistakes.delete(key);
 if(!correct)mistakes.add(key);
 window.Cabinet.answer({source:'game',id,correct,corrected,chapter:chapterId})
}
function mark(k){
 const fresh=!d()[k];
 if(fresh){s.done[k]=true;s.history.push(k);save();refresh();if(musical()&&bars.includes(k))Ambience.flute([bars.indexOf(k)])}
 recordAnswer(sceneQuestion(k),true);
 if(fresh&&d()[k]&&items.some(([id])=>id===k))window.Trove?.collect?.([chapterId+'.'+(k==='wend'?'wheart':k==='aend'?'aclock':k==='pend'?'pcompass':k)]);
 if(fresh&&k===lastStep&&d()[k])window.Cabinet?.finish(chapterId)
}
let actions=[];
function btn(label,fn,cl='',attr=''){
 const index=actions.push(fn)-1;
 return `<button class="action ${cl}" type="button" data-do="${index}" ${attr}>${label}</button>`
}
function show(title,body,over='Нулевой сад',art='star'){
 stopPlayback();world.cancel();actions=[];
 const content=typeof body==='function'?body():body;
 sheet.innerHTML=`<div class="eyebrow">${icon(art,18)} ${over}</div><h1 id="heading">${title}</h1>${content}`;
 Cast.apply(sheet);
 if(!dlg.open)dlg.showModal();
 sheet.scrollTop=0;
}
const p=text=>`<p>${text}</p>`, note=text=>`<p class="muted">${text}</p>`;
const quote=text=>`<div class="quote">${text}</div>`;
const art=svg=>`<div class="illustration">${svg}</div>`;
const group=(...a)=>`<div class="buttons">${a.join('')}</div>`;
const feedback=(txt,ok=false)=>`<div class="feedback${ok?' good':''}" role="status">${txt}</div>`;
const grid=(arr,c='')=>`<div class="grid ${c}">${arr.join('')}</div>`;
const main=(label,fn)=>btn(label,fn,'primary');
const entry=(title,text)=>`<div class="entry"><strong>${title}</strong>${p(text)}</div>`;
function direct(title,msg){show(title,()=>p(msg)+group(main(nextText()[1],onward),btn('Осмотреться',close)),'Фосфор','cat')}
const escaped=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function speech(id){
 const txt=Cast.line(id);
 return txt?'<div class="quote" data-cast>'+escaped(txt)+'</div>':''
}
function reward(k,title,txt,visual='',sound='correct'){
 mark(k);Ambience.play(sound);
 const item=items.find(a=>a[0]===k);
 const report={gas:'after_t1-001',lens:'after_t1-019_ok',console:'after_t1-012_ok',shelf:'hub_lessonday'};
 show(title,()=>visual+p(txt)+speech(report[k])+scoreLine(k)+(item?feedback('В сумке · '+item[2],true):'')+group(main('Продолжить',close)), (k==='pond'||k==='pool'||k==='spyglass'||k==='shell')?'Секретная находка':'Запись в дневнике','check')
}
const mix=a=>{
 const b=a.slice();
 for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
 return b
};
function miss(id=sceneQuestion(currentScene)){
 save('miss');Ambience.play('retry');recordAnswer(id,false)
}
function pick(title,text,options,good,why,success,over='Наблюдение',sym='flask'){
 // После ошибки оставляем разбор рядом с ответами и даём сменить гипотезу.
 const order=mix(options.map((_,i)=>i));
 function ask(wrong=-1){
  show(title,()=>text+(wrong>=0?feedback(why[wrong]):'')+group(...order.map((id,n)=>btn(
    `<span class="num">${String.fromCharCode(1040+n)}</span><span>${options[id]}</span>`,
    ()=>{if(id===good)success();else{miss();ask(id)}},'row '+(wrong===id?'bad':'')))),over,sym)
 }
 ask()
}
function letter(){
 Ambience.play('page');
 show('Письмо из будущего',()=>`<div class="paper"><p>Вега, когда ты это прочтёшь, у нас с тобой останется одна ночь.</p><p>Я нашла Нулевой сад под Обсерваторией. Чтобы открыть проход, верни телескопу две линзы. Одну спрятали в лаборатории, вторую — в оранжерее.</p><p>Фосфор знает дорогу. Только не верь всему, что он говорит.</p><p>Вега · завтра, 06:12</p></div>`+
 (speech('topic_start')||quote('«Даже я знаю, что у тебя ужасный почерк. Это точно ты».'))+
 (musical()?p('Флейта стража света молчит. Шесть открытий вернут ей шесть тактов. Коснись флейты внизу, чтобы их сыграть.'):'')+group(main(d().letter?'Свернуть письмо':'Забрать письмо и ключ',()=>{mark('letter');Ambience.play('pick');close();if(s.room==='hall')notice('Ключ подошёл к обеим дверям')})), 'На имя Веги','letter')
}
function catTalk(){
 Ambience.play('cat');
 if(inWorkshop())return workshop.hint();
 if(s.room==='annex')return excursion.hint();
 const id=target(), lines=story?story.hints:{
  letter:'Конверт подписан твоим именем. Почерк тоже твой. Я уже дважды проверил лапой.',
  shelf:'На полях написано, что амилаза расщепляет крахмал, а пепсин — белки. Мне больше нравятся белки.',
  tube:'Синий цвет выдаёт крахмал. Попробуй вернуть амилазу в тепло. И не путай тепло с кипятком.',
  gas:'У меня есть веская причина считать, что варёная картошка хуже сырой. В ней не пенится перекись.',
  seeds:'За окном темно, а проростки всё равно тёплые. Может, у них внутри печка?',
  bud:'Днём растения фотосинтезируют, а дышат ночью. Я сам целый день следил за фикусом.',
  lens:'Ищи складки внутренней мембраны. Я люблю складки. В них удобно прятаться.',
  scope:'Посчитай атомы с обеих сторон. В воде нет углерода, и в тепло он не превращается.',
  console:'Огонь торопится. Клетка делает всё по шагам. Мы с ней похожи.',
  tree:'Там, наверху, у самых ветвей, я видел твою звезду.',
  end:'Я всегда знал, что между двумя завтраками вполне может поместиться целое приключение.'
 };
 show('Фосфор',()=>quote('«'+(lines[id]||'У меня четыре лапы и девять жизней, а открывать дверь почему-то всегда приходится тебе.')+'»')+
 entry(nextText()[0],nextText()[1])+group(main('Идём',onward),btn('Погладить кота',()=>{close();Ambience.play('cat');notice('Фосфор мурчит. Это останется между вами.')})),'Твой спутник','cat')
}
// Лаборатория. Применение t1-006, 020, 018, 022 и 001.
function shelf(){
 const pairs=[['Крахмал','Амилаза','Амилаза слюны разбирает длинные цепочки крахмала.'],['Белок','Пепсин','Пепсин расщепляет белки в кислой среде желудка.'],['Пероксид водорода','Каталаза','Каталаза ускоряет разложение пероксида на воду и кислород.']];
 const order=[2,0,1];let step=0;
 function render(msg=''){
  show('Три замка',()=>p('Подбери к каждому веществу фермент. Форма активного центра помогает ферменту узнавать своё вещество.')+
    gridOfLocks()+p('Какой фермент расщепляет <b>'+pairs[step][0].toLowerCase()+'</b>?')+(msg?feedback(msg):'')+
    group(...order.map(n=>btn(pairs[n][1],()=>{
      if(n!==step){miss();render(pairs[n][2]);return}
      if(++step===3)reward('shelf','Шкаф открыт','Три щелчка. За дверцей нашёлся флакон иода. Он покажет, остался ли крахмал после работы амилазы.');
      else {Ambience.play('pick');render()}
    },n<step?'ok':'',n<step?'disabled':''))),'Шкаф с реактивами','flask')
 }
 function gridOfLocks(){return pairs.map(([a,b],i)=>`<div class="count"><span class="${i<=step?'ok':''}">${a}　→　${i<step?b:'?'}</span></div>`).join('')}
 render()
}
function tube(temp=null){
 if(!d().shelf)return direct('Не хватает иода','В термостате три пробирки с крахмалом. Возьми раствор иода в шкафу слева, чтобы проверить реакцию.');
 const modes={ice:'Оставить на льду',warm:'Согреть до 37 °C',boil:'Кипятить и остудить'};
 const labels={ice:'Лёд',warm:'37 °C',boil:'Кипение'};
 const intro=art(Instruments.tubes(temp,false));
 show('Застывшая реакция',()=>p('Две пробы крахмала с амилазой слюны держали на льду 15 минут. В левую добавили иод. <b>Синий цвет означает, что крахмал остался.</b>')+intro+
 p('При 37 °C амилаза расщепляет крахмал в этой смеси примерно за 5 минут. Выбери режим на 15 минут, чтобы расщепить крахмал в средней пробе.')+
 grid(Object.keys(modes).map(m=>btn(labels[m],()=>tube(m),m===temp?'selected':'',`aria-pressed="${m===temp}"`)),'trio')+
 note('Справа — контроль с крахмалом без фермента при 37 °C, уже с иодом.')+
 group(btn(modes[temp]||'Выбери режим',predict,'primary',temp?'':'disabled')), 'Термостат · 1 из 2','flask');
 function predict(){
   show('Перед проверкой',()=>intro+p('Прошло 15 минут. '+({ice:'Проба осталась на льду.',warm:'Проба согрелась до 37 °C.',boil:'Пробу прокипятили и остудили.'})[temp]+' Какого цвета станет средняя проба после капли иода?')+
   grid([btn('Синего',()=>test(true)),btn('Янтарного',()=>test(false))])+group(btn('Сменить режим',()=>tube(temp))),'Термостат · 2 из 2','flask')
 }
 function test(blue){
  const worked=temp==='warm',hit=blue!==worked;
  if(!hit)miss();else Ambience.play('bubble');
  const explanation={warm:'Иод остался янтарным. После согревания амилаза расщепила крахмал. В контроле без фермента он сохранился.',ice:'Проба синяя. На холоде амилаза работает слишком медленно, за это время крахмал ещё остался.',boil:'Проба синяя. При кипячении амилаза потеряла рабочую форму. Это денатурация. После остывания активность не вернулась.'}[temp];
  const success=worked&&hit;
  if(success)mark('tube');
  show(success?'Янтарная линза':worked?'Иод остался янтарным':'Крахмал остался',()=>art(Instruments.tubes(temp,true))+
    feedback((hit?'Прогноз подтвердился. ':'Прогноз не совпал. ')+explanation,hit)+
    (success?p('Холод лишь замедлил реакцию. В оправе прибора вспыхнула янтарная линза. Она теперь в сумке.'):p(worked?'Повтори опыт на свежей пробе и предскажи цвет.':'Возьми свежую пробу и попробуй другой режим.'))+
    (success?scoreLine('tube'):'')+group(main(success?'Забрать линзу':'Свежая проба',success?()=>{Ambience.play('pick');close()}:()=>tube())),'Наблюдение','flask')
 }
}
function gas(sample=null,result=false){
 const active=sample==='raw'&&result;
 const image=art(Instruments.gas(sample,result?'added':'preview'));
 show('Газовый замок',()=>image+(result?
   (active?feedback('Пошли пузырьки. Датчик ждёт название газа.',true):feedback('Заметной пены нет. При варке каталаза картофеля потеряла рабочую форму. Измени образец.')) :
   p('В герметичном приборе — пероксид водорода H₂O₂. Выбери образец картофеля, чтобы получить газ.'))+
   (!result?grid([['raw','Сырой'],['boiled','Варёный']].map(([id,label])=>
     btn(label,()=>gas(id),sample===id?'selected':'','aria-pressed="'+(sample===id)+'"'))):'')+
   group(btn(!result?'Добавить образец':active?'Определить газ':'Сменить образец',()=>{
      if(!result){if(sample==='raw')Ambience.play('bubble');gas(sample,true)}
      else if(!active)gas();
      else identify()
   },'primary',sample?'':'disabled')) +note('Виртуальный опыт. Все реакции происходят внутри прибора.'),'Газосборник','flask');
 function identify(){
  pick('Что в пузырьках?',image+p('Каталаза ускорила разложение пероксида. Дострой уравнение, сохраняя число атомов.')+'<div class="eq">2H₂O₂ → 2H₂O + ?</div>',
   ['Водород H₂','Кислород O₂','Углекислый газ CO₂'],1,
   ['Все четыре атома водорода уже вошли в две молекулы воды.','','Слева нет ни одного атома углерода. Откуда тогда возьмётся CO₂?'],
   ()=>pick('Пузырьки кончились',art(Instruments.gas('raw','spent'))+p('Датчик показал, что пероксид закончился. Что добавить в тот же сосуд, чтобы каталаза снова дала кислород?'),
    ['Ещё одну порцию H₂O₂','Ещё сырого картофеля','Чистую воду'],0,['','Картофель добавит каталазы. Но ей уже нечего расщеплять.','В воде нет пероксида. Для этой реакции нужен H₂O₂.'],
    ()=>reward('gas','Капсула кислорода','2H₂O₂ → 2H₂O + O₂. Каталаза ускоряет реакцию и может работать снова. Запас пероксида пришлось пополнить.',image,'bubble'),'Газосборник'),'Газосборник')
 }
}

// Оранжерея. Опыт ch9-007 и перенос идей t1-002, 019, 013.
function seeds(){
 const lab=art(Instruments.seeds(false));
 show('Ночной опыт',()=>lab+p('В двух одинаковых термосах поровну семян гороха. Слева — прорастающие. Справа — прокипячённые и остывшие. Обе порции обеззаразили. В начале везде 20 °C.')+
 p('Доступ воздуха одинаковый. В каком термосе через сутки в темноте будет теплее?')+
 group(btn('С проростками',()=>check(0)),btn('С варёными семенами',()=>check(1)),btn('Температура будет одинаковой',()=>check(2))),'Стол садовника','leaf');
 function check(n){
  if(n)miss();else Ambience.play('spark');
  show('Сутки в темноте',()=>art(Instruments.seeds(true))+feedback([
   'Твой прогноз подтвердился. Дыхание живых проростков согрело термос.',
   'При варке семена погибли, а к началу опыта уже остыли. Теплее стало у живых проростков.',
   'В темноте фотосинтез не идёт. Но проростки продолжают дышать и выделять тепло.'
  ][n],n===0)+p('Проростки окисляют запасённые органические вещества. Часть энергии рассеивается в виде тепла.')+
  group(main('Сверить условия опыта',reason)),'Наблюдение','leaf')
 }
 function reason(){
  pick('Чей это тепловой след?',p('На записи два голоса. Садовница говорит, что без обеззараживания опыту нельзя доверять. Зачем она обработала обе порции?'),
    ['Исключить тепло от дыхания микробов','Для ускорения дыхания проростков','Чтобы семена не поглощали кислород'],0,
    ['','Обработка нужна для чистоты сравнения. На семенах могут жить и другие организмы.','Для кислородного дыхания нужен как раз доступ к кислороду. Подумай, кто ещё мог бы дышать.'],
    ()=>reward('seeds','Найден тепловой след','Микробы на семенах тоже могли бы выделять тепло. Теперь ясно, что нагрев связан с дыханием проростков. У лунника дрогнули листья.'),'Стол садовника','leaf')
 }
}
function bud(){
 if(!d().seeds)return direct('Садовница спит','Разбудить её можно теплом. Ищи запись на столе с проростками.');
 pick('Когда дышит лунник?',quote('«Днём растения заняты фотосинтезом. На дыхание у них остаётся только ночь». Фосфор явно ждёт похвалы.')+
 p('Садовница просит задать режим дыхания для модели живого листа. Днём в саду светло, ночью темно.'),
 ['Только в светлое время','Круглые сутки','Только в темноте'],1,
 ['Ночью свет не нужен для дыхания. Вспомни, что согрело проростки.','','Клеткам листа энергия нужна и днём. На свету дыхание продолжается одновременно с фотосинтезом.'],
 ()=>reward('bud','Лунный лист','Живые клетки листа дышат и днём, и ночью. На свету идёт ещё и фотосинтез. Садовница передала тебе срез листа для микроскопа.',speech('myth_yes')||quote('«У фикуса было столько возможностей меня поправить».')),'Спор с Фосфором','cat')
}
function lens(){
 if(!d().bud)return direct('Пустое стекло','Для микроскопа нужен лист лунника. Садовница оставила его у бутона.');
 const image=art(Instruments.cell());
 function examine(wrong=0){
   show('Внутри листа',()=>p('Выбери на модели органоид, в котором идёт кислородный этап клеточного дыхания.')+
     image+(wrong?feedback(wrong===1?'Это ядро. В нём хранится основная часть наследственной информации клетки.':'Это хлоропласт. Внутри видны стопки дисков. Здесь идёт фотосинтез. Ищи складки внутренней мембраны.'):'')+
     grid([1,2,3].map(n=>btn('№ '+n,()=>{if(n===3)reward('lens','Изумрудная линза','Это митохондрия. Складки её внутренней мембраны называют кристами. На этой мембране образуется большая часть АТФ при кислородном дыхании. Под стеклом проявилась изумрудная линза.',image);
       else {miss();examine(n)}},n===wrong?'bad':'')),'trio')+note('Увеличенная схема растительной клетки.'),'Микроскоп','leaf');
   sheet.querySelector('.illustration').onclick=e=>{
     const svg=e.currentTarget.querySelector('svg');
     const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
     // В координатах схемы учитываются и органоиды, и выноски с номерами.
     const zones=[[83,67,37,37,0],[240,46,48,25,1],[225,93,49,24,2],
       [18,29,23,23,0],[179,16,23,23,1],[313,110,23,23,2]];
     const hit=zones.find(([cx,cy,rx,ry])=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1);
     if(hit)sheet.querySelectorAll('.trio button')[hit[4]].click()
   }
 }
 examine()
}
// Телескоп. Материальный баланс для полного окисления одной глюкозы.
function scope(){
 if(d().scope){travel('secret');return}
 if(!ready())return direct('В объективе темно','Для открытия прохода нужны две линзы и капсула кислорода. В лаборатории ищи янтарную линзу, в оранжерее — изумрудную.');
 const formulas=['CO₂','C₆H₁₂O₆','H₂O','O₂'], chosen=new Set();
 function input(error=''){
   show('Запуск телескопа',()=>p('Линзы встали на место. Под ними — модель дыхания всей клетки. Какие <b>два вещества</b> нужны для полного окисления глюкозы кислородом?')+
    grid(formulas.map((v,i)=>btn(v,()=>{if(chosen.has(i))chosen.delete(i);else if(chosen.size<2)chosen.add(i);else return input('Сними выделение с одного вещества, чтобы выбрать другое.');input()},chosen.has(i)?'selected':'',`aria-pressed="${chosen.has(i)}"`)))+
    (error?feedback(error):'')+group(btn('Установить в объектив',()=>{
      if(chosen.has(1)&&chosen.has(3)){Ambience.play('pick');balance()}
      else{miss();input('Вода и углекислый газ появляются в итоге. Установи исходные вещества.')}
    },'primary',chosen.size!==2?'disabled':'')),'Звёздный шифр · 1 из 2','telescope')
 }
 input()
}
function balance(){
 const values=[1,1,1],names=['O₂','CO₂','H₂O'];
 function render(msg=''){
  const scroll=sheet.scrollTop;
  const [o,c,h]=values,counts=[['C',6,c],['H',12,2*h],['O',6+2*o,2*c+h]];
  function term(i){
    return `<span>${btnCoef(i)} ${names[i]}</span>`;
  }
  function btnCoef(i){
   return btn(String(values[i]),()=>{values[i]=values[i]%8+1;render();sheet.querySelectorAll('.coef')[i].focus({preventScroll:true})},'coef',`aria-label="Коэффициент ${names[i]} равен ${values[i]}, увеличить"`);

  }
  show('Сохрани каждый атом',()=>p('Нажимай на числа от 1 до 8. Подбери их так, чтобы атомов каждого элемента слева и справа стало поровну.')+
   `<div class="eq">C₆H₁₂O₆ + ${term(0)} → ${term(1)} + ${term(2)}</div>`+
   `<div class="count">${counts.map(([n,a,b])=>`<span class="${a===b?'ok':''}">${n}　${a} ${a===b?'=':'≠'} ${b}</span>`).join('')}</div>`+
   note('После 8 счёт снова начинается с 1. Сначала посмотри на углерод C.')+(msg?feedback(msg):'')+
   group(main('Свести лучи',()=>{
    const i=counts.findIndex(a=>a[1]!==a[2]);
    if(i!==-1){miss();render(['В молекуле глюкозы 6 атомов C, в каждой молекуле CO₂ всего один.','В глюкозе 12 атомов H. В одной молекуле воды их два.','Учти 6 атомов кислорода в глюкозе. Остальные должны прийти из O₂.'][i]);return}
    reward('scope','Под полом — лестница','C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O. Все шесть атомов углерода глюкозы оказались в углекислом газе. Лучи сошлись. У телескопа открылся проход в Нулевой сад.',quote('«Я же говорил, что этот ковёр подозрительный».'))
   })),'Звёздный шифр · 2 из 2','telescope');
  sheet.scrollTop=scroll;
 }
 render()
}
function terminal(){
 pick('Слишком много тепла',p('У передатчика сгорел предохранитель. Чтобы его починить, выбери, как в клетке высвобождается энергия при окислении глюкозы.'),
 ['Постепенно, с запасанием части энергии в АТФ','Быстро, с выделением тепла и света','При превращении атомов глюкозы в энергию'],0,
 ['','При горении энергия быстро выделяется в виде тепла и света. В клетке ферменты окисляют глюкозу поэтапно. Часть энергии запасается в АТФ.','Атомы на обеих сторонах уравнения сохранились. Энергия выделяется при их перегруппировке.'],
 ()=>reward('console','Кто прислал письмо?','Над устройством проступает знакомый почерк. Письмо в Звёздном зале отправила ты сама. Теперь тебе предстоит замкнуть петлю времени.',quote('«Дорогая Вега, напиши, пожалуйста, чтобы вчера ты взяла две порции ужина».')),'Передатчик','stars')
}
function tree(){
 if(!d().console)return direct('Шёпот корней','Из-под земли доносится чей-то голос. Включи передатчик слева от дерева.');
 if(d().tree)return finale();
 pick('Последний огонёк',p('В кроне спрятан фонарь. Его светящаяся смесь содержит все компоненты, кроме переносчика энергии. Какое вещество доставит энергию к реакции свечения?'),
 ['Кислород','Фермент каталаза','АТФ','Углекислый газ'],2,
 ['Кислород уже есть в смеси. Энергию для реакции свечения передаёт АТФ.','Каталаза ускоряет разложение пероксида. Ферменты сами по себе не снабжают клетку энергией.','','CO₂ — один из продуктов дыхания. Нужно вещество, в котором клетка запасла часть энергии.'],
 ()=>show('Почта накануне',()=>p('АТФ передала энергию реакции. Над золотыми ветвями проявилась первая звезда. Её свет падает на чистый лист бумаги.')+
  quote('«Вега, когда ты это прочтёшь, у нас с тобой останется одна ночь…»')+
  group(main('Отправить письмо в прошлое',()=>{mark('tree');Ambience.scene('dawn');Ambience.play('win');finale()})),'Древо света','stars'),'Древо света','stars')
}
function finale(){
 if(TIDE)return show('Остров запел',()=>`<div class="coast"><img alt="Маяк зажёгся над бухтой, вдали по мосту идёт экспресс" src="${islandPanorama}"></div>`+
   p('Через несколько недель Вега снова приехала на остров. У камышей мелькнула стайка рыб. С дуба донеслось короткое «ци-ци-фью». Компас сложил обе стрелки в одну и указал на дом.')+
   quote('«Я скучал по этому пению. Очень. Но в пять утра я ещё не готов в этом признаться».')+
   (d().shell?note('Среди голосов на записи слышен ещё один. На дне раковины кто-то выстукивает координаты подводной станции.'):'')+
   feedback('Глава IV пройдена. Экология · 10 записей. Созвездие Маяка · '+stars()+' из 7.',true)+
   group(main('Сыграть «Зов прилива»',musicBook),btn(stars()===7?'Открыть созвездие':'Собрать звёзды',starMap),trainerButton(),sceneButton(),atlasButton(),cabinetButton(),btn('Посмотреть дневник',journal),btn('Остаться на острове',close),otherChapters()),'Конец четвёртой главы','beacon');
 if(TRAIN)return show('Выше облаков',()=>railView()+
   p('Под колёсами запели рельсы. За окном проплыла Часовая башня. Стриж сел на штурвал и выдал пассажирам завтрак. На блюдце лежала одна булочка на двоих.')+
   quote('«Поровну? Конечно. Тебе половина снаружи, мне половина внутри».')+
   (d().spyglass?note('Звёздный ус дрогнул и вывел на запотевшем стекле очертания незнакомого острова.'):'')+
   feedback('Глава III пройдена. Пищеварение · 10 записей. Созвездие Экспресса · '+stars()+' из 7.',true)+
   group(main('Глава IV · Остров тишины',()=>switchChapter(4)),btn('Сыграть «Колёса в облаках»',musicBook),btn(stars()===7?'Открыть созвездие':'Собрать звёзды',starMap),trainerButton(),sceneButton(),atlasButton(),cabinetButton(),btn('Посмотреть дневник',journal),btn('Остаться в игре',close),otherChapters(4)),'Конец третьей главы','train');
 if(DAY)return show('06:13 · Первый луч',()=>`<img class="preview" alt="Солнечная терраса над облаками" src="${Images.secret}">`+
   p('Лепестки раскрылись. Стрелки сорвались с циферблата и стали крыльями стрижа. Он выбил клювом первую новую минуту и умчался в облака.')+
   quote('«Вега, я проследил за птицей. Она полетела в сторону завтрака».')+
   feedback('Глава II пройдена. Фотосинтез · 10 записей. Созвездие Стрижа · '+stars()+' из 7.',true)+
   group(main('Глава III · Облачный экспресс',()=>switchChapter(3)),btn('Сыграть мелодию рассвета',musicBook),btn(stars()===7?'Открыть созвездие':'Собрать звёзды',starMap),trainerButton(),sceneButton(),atlasButton(),cabinetButton(),btn('Посмотреть дневник',journal),btn('Остаться в игре',close),btn('К главе I',()=>switchChapter(1))),'Конец второй главы','stars');
 show('Сад проснулся',()=>`<img alt="Древо света под звёздным небом" class="preview" src="${Images.secret}">`+
 p('За сутки до рассвета в пустом зале на стол падает конверт. Фосфор спрыгивает с кресла. По ту сторону двери кто-то робко стучит.')+
 quote('«Ну наконец-то. Я уже начал изучать биологию самостоятельно».')+speech('lesson_end')+
 feedback('Пройдена глава «Ферменты и дыхание». '+(stars()===7?'Все семь звёзд зажжены. Вега назвала созвездие в честь Фосфора.':'Созвездие Фосфора · '+stars()+' из 7.'),true)+
 (musical()?scoreLine('tree')+speech('surprise'):'')+group(main('Глава II · Застывший рассвет',()=>switchChapter(2)),...(musical()?[main('Открыть книгу и сыграть',musicBook)]:[]),main(stars()===7?'Открыть созвездие':'Собрать звёзды',starMap),trainerButton(),sceneButton(),atlasButton(),cabinetButton(),btn('Остаться в игре',close),btn('Посмотреть дневник',journal)),'Конец первой главы','stars')
}
function interact(id){
 if(inWorkshop())return workshop.play(id);
 if(s.room==='annex')return id==='hall'?excursion.back():excursion.play(id);
 if(Rooms[id])return travel(id);
 currentScene=id;
 if(story){
   if(d()[id]&&notes[id]&&![firstStep,gateStep,lastStep].includes(id)){
     const [title,body]=notes[id];
     return show(title,()=>p(body)+group(main('Повторить',()=>playScene(id)),btn('Вернуться',close)),'Из дневника','book')
   }
   return playScene(id)
 }
 if(id==='chair')return show('Кошачья обсерватория',()=>quote('«Это не кресло. Это пункт долгосрочного наблюдения за неподвижными объектами».')+p('Под подушкой — карта из семи звёзд. На обороте нарисован кот с короной.')+group(main('Посмотреть карту звёзд',starMap),btn('Вернуться',close)),'Записка Фосфора','cat');
 if(id==='pond'){
  if(d().pond)return catTalk();
  return reward('pond','Кувшинка из света','Стоило Фосфору коснуться воды, как отражение кувшинки прыгнуло прямо в сумку. Небольшой секрет подземного сада.',quote('«Я вообще-то ловил рыбу».'))
 }
 const action={letter,shelf,tube:()=>tube(),gas:()=>gas(),seeds,bud,lens,scope,console:terminal,tree}[id];
 if(d()[id]&&!['tree','letter','scope'].includes(id)){
   const e=notes[id];
   return show(e[0],()=>p(e[1])+group(main('Повторить',action),btn('Вернуться',close)),'Из дневника','book')
 }
 action()
}

const notes=story?story.notes:{
 letter:['Письмо из будущего','Верни телескопу две линзы и капсулу с кислородом. Если потеряешься, нажми на задание внизу.'],
 shelf:['Свой фермент для каждого вещества','Амилаза расщепляет крахмал, пепсин — белки, каталаза помогает разложить пероксид водорода. Молекула должна подойти к активному центру фермента.'],
 tube:['Холод и перегрев','Холод замедляет амилазу слюны. При нагревании до 37 °C активность возвращается. Кипячение нарушает структуру этого фермента. Иод синеет, если остался крахмал.'],
 gas:['Каталаза','2H₂O₂ → 2H₂O + O₂. Каталаза ускоряет реакцию, после неё фермент может сработать снова.'],
 seeds:['Тёплые проростки','При дыхании часть энергии рассеивается в виде тепла. Обработка от микробов помогает исключить нагрев от их дыхания.'],
 bud:['Дыхание листа','Живые клетки листа дышат круглые сутки. На свету одновременно идёт фотосинтез.'],
 lens:['Митохондрия','Кислородный этап дыхания идёт в митохондриях. Складки их внутренней мембраны называются кристами.'],
 scope:['Итог дыхания','C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O. При полном окислении глюкозы все её атомы углерода переходят в CO₂.'],
 console:['Дыхание и горение','Ферменты помогают окислять глюкозу в несколько этапов. Часть энергии запасается в АТФ, остальная рассеивается в виде тепла.'],
 tree:['Фонарь','АТФ переносит энергию для работы клетки. Она нужна, например, для синтеза веществ или движения.']
};
function journal(){
 if(inWorkshop())return workshop.book();
 Ambience.play('page');
 show('Дневник Веги',()=>p(subject+' · '+s.history.filter(id=>notes[id]).length+' из 10 записей')+
 group(main(nextText()[1],onward))+
 (workshop?workshop.journal():(excursion?.journal()||''))+
 s.history.slice().reverse().filter(id=>notes[id]).map(k=>entry(...notes[k])).join('')+note(progress.persistent?'Записи сохраняются в этом браузере.':'Хранилище недоступно. Записи останутся до закрытия страницы.'),chapter,'book')
}
function bag(){
 const found=items.filter(([id])=>d()[id]);
 show('Сумка Веги',()=>p(found.length?'Вега сама достанет нужный предмет у прибора.':adventure.empty)+
 found.map(([,im,name,info])=>`<div class="item">${icon(im,34)}<div><b>${name}</b>${p(info)}</div></div>`).join('')+
 group(main(nextText()[1],onward),inWorkshop()?btn(chapterId===3?'Поручения в вагоне':chapterId===2?'Поручения теплицы':'Открыть дела мастерской',workshop.map):'',d().side2?sceneButton():''), 'Находки','bag')
}
function map(){
 if(inWorkshop())return workshop.map();
 show(TRAIN||TIDE?story.title:'Обсерватория',()=>p(TRAIN||TIDE?'Коснись места, чтобы перейти туда.':'Коснись комнаты, чтобы перейти туда.')+
 (excursion?.card()||'')+
 grid(Object.entries(Rooms).filter(([id])=>id!=='annex'&&!Rooms[id].expedition).map(([id,r])=>{
   const lock=id==='secret'?!d()[gateStep]:id!=='hall'&&!d()[firstStep];
   return btn(`<img alt="" src="${Images[id]}"><span>${lock?icon('lock',18):''}${id==='secret'&&lock?(TIDE?'Маяк закрыт':TRAIN?'Кабина заперта':'Тайный проход'):r.name}</span>`,
    ()=>{if(id===s.room)close();else travel(id)},'room '+(s.room===id?'here':''))
 })) + entry('Ты здесь · '+Rooms[s.room].name,nextText()[1])+group(main('К заданию',onward),sceneButton(),otherChapters()), 'Карта · '+chapter,'map')
}
const starNames=story?story.stars:['Желе из киви','Секрет ананаса','Капля фермента','Ныряльщица','Светлячки','Тайна дрожжей','Живой огонь'];
const hasStar=i=>s.stars.includes(questions[i].id);
function scoreLine(k){
 if(!musical()||!bars.includes(k))return '';
 return '<p class="score">♪　Тактов собрано · '+earned().length+' из 6</p>'
}
let playbackTimer;
function stopPlayback(){
 if(!playbackTimer)return;
 clearTimeout(playbackTimer);playbackTimer=null;
 Ambience.stopFlute();
 for(const chip of sheet.querySelectorAll('.track span')){
   for(const animation of chip.getAnimations?.()||[])animation.cancel()
 }
 $('playing').textContent=''
}
dlg.addEventListener('close',()=>{if(!dlg.open)stopPlayback()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPlayback()});
function enableSound(){
 if(!audio){audio=Ambience.enable(true);saveSound(audio);audioUI()}
 return audio
}
function musicBook(){
 const terms=Cast.current()?.terms||{}, ids=earned();
 const all=ids.length===6;
 show(escaped(terms.book||'Книга мелодий'),()=>p(all?'Все такты собраны. На странице проступает название «'+(adventure.tune||escaped(terms.bookItem||'Мелодия'))+'».':'Верни флейте шесть тактов. За каждый опыт открывается часть мелодии.')+
   '<div class="track">'+bars.map((id,i)=>'<span class="'+(d()[id]?'lit':'')+'">'+(d()[id]?'♪':i+1)+'</span>').join('')+'</div>'+
   note(adventure.barsHint)+
   group(...(ids.length?[main('Сыграть на флейте',()=>{
     if(!enableSound()){$('playing').textContent='Звук недоступен в этом браузере.';return}
     stopPlayback();Ambience.flute(ids);$('playing').textContent='Играет флейта…';
     ids.forEach((i,n)=>{
       const chip=sheet.querySelectorAll('.track span')[i];
       if(chip.animate)chip.animate([{background:'#f5cb78',color:'#201a36'},{background:'#343450',color:'#ffda95'}],{delay:n*1150,duration:1080});
     });
     playbackTimer=setTimeout(stopPlayback,ids.length*1150+150)
   })]:[main('К следующему открытию',onward)]),
    btn('Загадки · '+stars()+' из 7 звёзд',starMap),atlasButton())+
    '<p id="playing" class="score" role="status"></p>', 'Флейта · '+ids.length+' из 6','flute')
}
function starMap(){
 const pts=TIDE?[[25,60],[120,40],[150,15],[180,40],[276,60],[200,72],[106,72]]:TRAIN?[[29,66],[29,21],[92,21],[92,44],[183,44],[183,21],[285,66]]:DAY?[[16,21],[84,33],[134,70],[164,35],[190,70],[237,33],[304,21]]:[[32,67],[61,23],[107,51],[160,36],[206,62],[256,25],[286,66]];
 const line=pts.map(a=>a.join(',')).join(' ');
 show(TIDE?'Созвездие Маяка':TRAIN?'Созвездие Экспресса':DAY?'Созвездие Стрижа':'Созвездие Фосфора',()=>`<svg viewBox="0 0 320 89" width="100%" aria-hidden="true"><polyline fill="none" stroke="#9482ae" stroke-dasharray="4 4" points="${line}"/>${pts.map(([x,y],i)=>`<g transform="translate(${x},${y})"><circle r="13" fill="${hasStar(i)?'#c8884866':'#373555'}"/><path fill="${hasStar(i)?'#ffe394':'#85809d'}" d="M0-12 3-3 11 0 3 3 0 12-3 3-11 0-3-3Z"/></g>`).join('')}</svg>`+
   (stars()===7?quote(TIDE?'«На небе тоже есть маяк. Интересно, кому он показывает дорогу?»':TRAIN?'«Видишь огонёк над рельсами? Каждую ночь мы будем проезжать над чьей-то крышей».':DAY?'«Я узнал эти крылья. Теперь стриж найдёт дорогу даже ночью».':'«Официально заявляю, что это самое красивое созвездие на небе. И самое пушистое».'):p('Семь необязательных загадок из теста. Выбери любую, чтобы зажечь звезду.'))+
   group(atlasButton(),...starNames.map((v,i)=>btn(icon(hasStar(i)?'check':'star',21)+v,()=>starQuestion(i),'row '+(hasStar(i)?'ok':'')))),'Зажжено '+stars()+' из 7','stars')
}
// Один вопрос-наводка на звезду. Подсказки привязаны к ID, а не к порядку вариантов.
const starHints={
 't1-105':'Какое вещество расщепляет фермент киви? Сравни с ним желатин и агар.',
 't1-108':'Сравни замораживание и нагревание почти до кипения. Что могло измениться в самом ферменте?',
 't1-101':'Проследи судьбу одной молекулы протеазы после первого расщепления.',
 't1-121':'Где ещё в организме есть кислород в момент, когда ныряльщица перестаёт вдыхать?',
 't1-111':'Воздух по-прежнему доступен. Какой запас клетки обычно пополняют за счёт дыхания?',
 't1-116':'На деление клеток нужна энергия. Сравни, сколько её дрожжи могут получить из одной молекулы глюкозы в каждой колбе.',
 't1-012':'Представь, что одно и то же количество энергии можно высвободить с разной скоростью.',
 'ch7-005':'Представь хлоропласт плоским диском. Как меняется его освещённая площадь при повороте ребром к лучам?',
 'ch7-010':'Подумай, что произойдёт с избытком световой энергии, если растение не успеет использовать её для фотосинтеза.',
 'ch7-016':'Какой газ нужен бактериям для дыхания? Вспомни опыт с призмой и разными цветами света.',
 'ch7-024':'Проследи за атомом кислорода в молекуле воды во время световых реакций.',
 'ch7-044':'Вспомни опыт с иодом. Какой запас можно обнаружить в листе в конце солнечного дня?',
 'ch7-050':'В точке компенсации два процесса уравновешены. Какой из них замедлится, если убавить свет?',
 'ch7-056':'Через устьица проходят и углекислый газ, и водяной пар. Чем различаются день и ночь в пустыне?',
 'ch8-019':'Что поможет сухой крошке скользить и слипаться с другими крошками?',
 'ch8-028':'Какие вещества в желудке действуют на белки пищи? Из чего состоят клетки самой стенки?',
 'ch8-032':'На пути желчи есть железа и полый мешочек. Какую работу удобнее выполнять каждому?',
 'ch8-043':'Где окажется молекула глюкозы сразу после расщепления мальтозы? Далеко ли от неё белки-переносчики?',
 'ch8-047':'Нарисуй стенку кишки и отметь, с какой стороны стало больше растворённых частиц.',
 'ch8-048':'Массы одинаковы. Вспомни, сколько энергии при окислении даёт один грамм каждого питательного вещества.',
 'ch8-049':'Представь, что с пищей совсем не поступает одна из этих аминокислот. Сможет ли организм её получить?',
 'ch10-002':'Сравни целый лист и горсть его мелких кусочков. Какую работу выполняют животные, а какую — микроорганизмы?',
 'ch10-004':'Нарисуй все пищевые связи совы из условия и зачеркни только одну из них.',
 'ch10-016':'Какие условия нужны грибам и бактериям для разложения остатков? Представь слой мха под стоячей водой.',
 'ch10-025':'Люпин относится к бобовым. Вспомни, кто живёт в клубеньках на их корнях.',
 'ch10-031':'Раздели четыре числа на две группы. Какие события пополняют популяцию, а какие уменьшают её?',
 'ch10-041':'Сравни, что найдёт прорастающее семя под собой на каждом из двух участков.',
 'ch10-044':'Какие части луга при таком отборе совсем не могли попасть в рамку?'
};
function starQuestion(i){
 const q=questions[i], order=mix(q.options.map((_,j)=>j)), abc='АБВГ';
 let hidden=-1,hint='';
 function help(choice){
   const tip=hint?'<p class="star-tip" role="status">'+hint+'</p>':'';
   if(choice>=0||!window.Trove)return tip;
   const state=window.Trove.state();
   const options=[];
   function offer(n,name,label,apply){
     const charges=state.charges[n];
     if(!state.built[n]||!charges)return;
     const text='<span><strong>'+name+'</strong>'+label+' · ×'+charges+'</span>';
     options.push(btn(text,()=>{
       if(window.Trove.use(n))apply();
       render()
     },'','data-relic="'+n+'" title="Потратить один заряд" aria-label="'+name+'. '+label+'. Потратить один заряд. Осталось '+charges+'"'))
   }
   if(hidden<0&&order.length>2)offer(0,'Линза истины','Убрать вариант',()=>{
     const wrong=order.filter(j=>j!==q.correct);
     hidden=wrong[Math.floor(Math.random()*wrong.length)]
   });
   if(!hint&&starHints[q.id])offer(2,'Перо подсказок','Подсказка',()=>{hint=starHints[q.id]});
   return (options.length?'<div class="star-tools">'+options.join('')+'</div>':'')+tip
 }
 function choose(j){
   if(j!==q.correct)miss(q.id);
   else{
     recordAnswer(q.id,true);
     if(!hasStar(i)){
       s.stars.push(q.id);save();refresh();Ambience.play(stars()===7?'win':'spark');
       if(stars()===7)window.Cabinet?.seven(chapterId)
     }
   }
   render(j)
 }
 function render(choice=-1){
   const hit=choice===q.correct;
   show(starNames[i],()=>p(q.q)+help(choice)+group(...order.map((j,n)=>j===hidden?'':btn(
     `<span class="num">${abc[n]}</span><span>${q.options[j]}</span>`,()=>choose(j),
     'row '+(choice===j?(hit?'ok':'bad'):''),hit?'disabled':'')))+
   (choice<0?'':feedback(hit?q.why:q.whyWrong?.[choice]||'Сверь гипотезу с условием и попробуй ещё раз.',hit))+
   group(...(hit&&stars()<7?[main('Ещё одна звезда',()=>starQuestion(starNames.findIndex((_,n)=>!hasStar(n))))]:[]),btn('К созвездию',starMap)), 'Звезда '+(i+1)+' из 7','stars');
   if(choice>=0)sheet.querySelector('.feedback').scrollIntoView({block:'nearest'})
 }
 render()
}
// Меняем состав между сценами, чтобы открытый опыт и его ответы не прерывались.
let pendingCast=false;
function syncCast(){
 pendingCast=dlg.open;
 if(!pendingCast&&Cast.sync())refresh()
}
Cast.watch(syncCast);
dlg.addEventListener('close',()=>{if(pendingCast)syncCast()});
function castMenu(msg=''){
 const curr=Cast.current(),automatic=Cast.automatic();
 function select(pack){
   const saved=Cast.set(pack);refresh();castMenu(saved?'Выбор сохранён.':'Герои выбраны до закрытия страницы.')
 }
 const mode=automatic?(window.EpisodePack?'Подключён пакет этой сборки.':
   'Герои меняются автоматически вместе с выбором в разделе «Свет и герои» тренажёра в этом браузере.'):
   'Для этого приключения герои выбраны вручную.';
 show('Герои приключения',()=>'<div data-cast>'+entry(curr?escaped(curr.title):'Вега и Фосфор',curr?escaped(curr.about||curr.names.guide+' и '+curr.names.cat):'Ученица Обсерватории и её хвостатый спутник.')+'</div>'+
 (msg?p(msg):'')+p(mode)+note('Пакет меняет имена и реплики. Подходит JSON в формате bio-quiz-game-pack версии 1. Файл читается на устройстве.')+
 group(...(!automatic?[main(window.EpisodePack?'Вернуть героев сборки':'Как в тренажёре',()=>select())]:[]),
 btn('Загрузить пакет героев',()=>$('castFile').click(),automatic?'primary':''),
 ...(curr?[btn('Вернуть исходных героев',()=>select(null))]:[]),btn('Вернуться в игру',close))+
 '<input id="castFile" type="file" accept=".json,application/json" hidden>', 'Обсерватория','cat');
 $('castFile').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    if(file.size>512000)throw Error();
    select(JSON.parse(await file.text()))
  }catch{castMenu('Не удалось прочитать пакет. Проверь формат JSON и размер файла до 500 КБ.')}
 }
}
const cabinetIcon='<svg aria-hidden="true" width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+
 '<path d="M6 27V14a10 10 0 0 1 20 0v13M4 27h24M6 21h20M9 27v2m14-2v2M14 24h4"/>'+
 '<path d="m16 7.5 1.8 4.6 4.2 1.6-4.2 1.7L16 20l-1.8-4.6-4.2-1.7 4.2-1.6Z" fill="#9eebdc" stroke="#9eebdc" stroke-width=".8"/></svg>';
function openCabinet(){
 world.cancel();stopPlayback();window.Cabinet.open()
}
const cabinetButton=()=>window.Cabinet?btn(cabinetIcon+'Кабинет',openCabinet,'cabinet-link','data-cabinet aria-haspopup="dialog"'):'';
const trainerIcon='<svg aria-hidden="true" width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+
 '<path d="M11 6H7a2 2 0 0 0-2 2v19a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-4M11 24h10"/>'+
 '<rect x="11" y="3" width="10" height="6" rx="2"/><path d="m11 16 3.5 3.5 7-7" stroke="#adf4dd" stroke-width="2.5"/></svg>';
function openTrainer(fromAtlas){
 const saved=rememberChapter()&&progress.persistent&&window.SkyProgress?.state().persistent!==false&&window.Trove?.state().persistent!==false;
 if(!saved&&!window.confirm('Браузер не сохраняет часть данных. При переходе можно потерять прогресс игры. Всё равно открыть тренажёр?'))return;
 const path=location.protocol==='file:'?'../index.html':'../';
 location.assign(path+'?garden='+chapterId+(fromAtlas?'&atlas=1':inWorkshop()?'&'+expedition.theme+'=1':''))
}
const trainerButton=(fromAtlas=false)=>hasTrainer?btn(trainerIcon+'Тренажёр',()=>openTrainer(fromAtlas),'trainer-link','data-trainer'):'';
const excursion=window.createExcursion?.({s,progress,travel,switchChapter,show,close,mark,recordAnswer,
 btn,main,group,p,grid,feedback,art,note,mix,entry,goal,enterStory:()=>workshop?.enter()});
const workshop=excursion&&expedition?.create({s,travel,show,close,mark,recordAnswer,btn,main,group,p,grid,feedback,art,note,mix,entry,goal,quote,excursion,openCabinet,miss,trainerButton});
const sceneButton=()=>excursion?.button()||'';
const items=excursion?[...baseItems,excursion.item,...(workshop?.items||[])]:baseItems;
const atlas=window.createAtlas?.({show,btn,group,p,feedback,escaped,mix,recordAnswer,sheet,chapterId,menu,close,trainerButton});
const atlasButton=()=>atlas?atlas.entry():'';
function menu(){
 show('Нулевой сад',()=>p(chapter+' · '+subject)+
 group(main('Продолжить игру',close),trainerButton(),sceneButton(),atlasButton(),cabinetButton(),otherChapters())+
 entry('Как играть','Коснись сияющего ромба, чтобы Вега подошла к предмету. Проведи пальцем вбок, чтобы осмотреть комнату. Нажатие на пол перемещает Вегу. Кот даёт подсказки.')+
 entry('Если потеряешься','Нажми на панель задания внизу. В дневнике хранятся открытия. Карта позволяет быстро переходить между комнатами.')+
 note('На клавиатуре используй стрелки или WASD для ходьбы, E для действия, Esc для выхода из окна.')+
 (window.Cabinet?entry('Коллекции','Решай задачи и зажигай звёзды. В Кабинете можно вырастить спутника и собрать артефакты. '+(window.Trove?.user?.()?'В этом профиле игра и тренажёр пополняют одну коллекцию.':'Войди в тренажёр в этом браузере, чтобы забрать гостевые находки и звёзды в свой профиль.')):'')+
 note(progress.persistent?'Открытия и звёзды сохраняются на этом устройстве автоматически. Настройки основного тренажёра не меняются.':'Хранилище отключено. После закрытия страницы прогресс пропадёт.')+
 group(btn('Герои приключения',()=>castMenu()),btn('Начать заново',reset)),'Обсерватория','moon')
}
function reset(){
 show('Начать заново?',()=>p('Сбросить записи, предметы, звёзды и дополнительную сцену этой главы? Атлас, коллекции, остальные главы и тренажёр сохранят прогресс.')+group(main('Оставить как есть',close),btn('Сбросить приключение',()=>{
  save('reset');close();world.change('hall');refresh()
 })),'Нулевой сад','moon')
}
function audioUI(){
 $('audio').innerHTML=icon(audio?'sound':'silent',24);
 $('audio').setAttribute('aria-pressed',audio);
 $('audio').setAttribute('aria-label',audio?'Выключить звук':'Включить звук')
}
const handlers={map,bag,book:journal,stars:()=>musical()?musicBook():starMap(),location:map,quest:goal,close,menu,audio:()=>{
 const on=!audio;audio=Ambience.enable(on);audioUI();saveSound(audio);
 if(on&&!audio)notice('В этом браузере звук недоступен');
 else if(on)Ambience.play('spark')
}};
for(const [k,fn] of Object.entries(handlers))$(k).onclick=fn;
if(hasTrainer){
 $('quest').insertAdjacentHTML('afterend','<button id="trainer" type="button" class="trainer-link" data-trainer>'+trainerIcon+'<span>Тренажёр</span></button>');
 $('controls').classList.add('with-trainer');
 $('trainer').onclick=()=>openTrainer(false)
}
if(window.Cabinet){
 $('stars').insertAdjacentHTML('afterend','<button id="cabinet" type="button" aria-haspopup="dialog" title="Кабинет">'+cabinetIcon+'<span>Кабинет</span></button>');
 $('cabinet').onclick=openCabinet
}
for(const id of ['map','bag','book','stars','menu','close','left','right'])$(id).insertAdjacentHTML('afterbegin',icon(id,24));
$('emblem').innerHTML=icon(adventure.emblem,52);document.querySelector('.go').innerHTML=icon('right',20);
sheet.addEventListener('click',e=>{
 const button=e.target.closest('[data-do]');
 if(!button||button.disabled)return;
 Ambience.play('click');actions[+button.dataset.do]?.()
});
dlg.addEventListener('click',e=>{
 if(e.target!==dlg)return;
 const r=dlg.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
});
if(audio){
 const resume=()=>{if(audio)audio=Ambience.enable(true);audioUI();removeEventListener('keydown',resume);removeEventListener('pointerdown',resume)};
 addEventListener('pointerdown',resume);addEventListener('keydown',resume)
}
const playScene=story&&adventure.play(withInstruments({s,show,close,travel,mark,notice,catTalk,starMap,finale,
 btn,main,p,art,group,grid,feedback,quote,note,miss,pick,reward,direct,mix,sheet,enableSound}));
world.change(s.room,arrival());if(d()[lastStep])Ambience.scene('dawn');audioUI();refresh();
window.Cabinet?.sync(chapterId,s);
excursion?.start();
if(inWorkshop()&&!d()[expedition.intro]&&!dlg.open)workshop.enter();
if(atlas)atlas.start();
if(progress.recovered)notice(s.history.length||stars()?'Сохранение было повреждено. Доступные записи восстановлены.':'Сохранение повреждено. Начинаем главу заново.');
})();
