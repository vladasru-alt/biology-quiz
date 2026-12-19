// Опыты из журнала механика. ID связывают каждый опыт с наградой исходного вопроса.
// Числа на шкалах тренажёров — условные показания механических моделей.
(()=>{
 'use strict';
 const gold='#ffda93',cream='#fff2d7',mint='#8de9d2',ice='#95ceff',rose='#ffa090',dusk='#4d5a77';
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const path=(d,c,width=2,fill='none')=>`<path d="${d}" stroke="${c}" stroke-width="${width}" fill="${fill}"/>`;
 const text=(x,y,t,c=cream,size=16)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="600" fill="${c}">${t}</text>`;
 const at=(x,y,body)=>`<g transform="translate(${x} ${y})">${body}</g>`;
 const diagram=(label,body)=>`<svg class="wt-chart" viewBox="0 0 336 124" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg" font-family="Arial,sans-serif" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
 // Кнопки создаём внутри show. В начале каждого показа движок сбрасывает список действий.
 const panel=(...parts)=>'<div class="wt-panel">'+parts.map(x=>typeof x==='function'?x():x).join('')+'</div>';
 const keys=(a,style='')=>()=>`<div class="wt-keys ${style}">${a.map(button=>button()).join('')}</div>`;
 const pin=x=>`<span class="wt-pin" aria-hidden="true">${x}</span>`;
 const log=s=>`<div class="wt-log" role="status">${s}</div>`;
 function kit(ui,task){
   const {show,p,feedback,btn,mix,art}=ui;
   const key=(id,label,fn,style='',attr='')=>()=>btn(label,fn,style,`data-wt="${id}" ${attr}`);
   const check=(id,label,fn,enabled=true)=>key(id,label,fn,'primary',enabled?'':'disabled');
   const toggle=(id,label,fn,on)=>key(id,(on?'✓ ':'')+label,fn,on?'selected':'',`aria-pressed="${on}"`);
   function draw(logic,alt,img,...tools){
     const before=window.document?.activeElement;
     const focus=before?.dataset?.wt&&before.matches(':focus-visible');
     show(task.title,()=>art(diagram(alt,img))+p(logic)+panel(...tools));
     if(focus){
       const next=document.querySelector('[data-wt="'+before.dataset.wt+'"]:enabled')||document.querySelector('[data-wt]:enabled');
       next?.focus()
     }
   }
   // Настройку прибора разрешаем менять. Результат записываем при проверке вывода.
   function conclude(prompt,alt,img,rows){
     const choices=mix(rows);
     function view(wrong){
       draw(prompt,alt,img,wrong?feedback(wrong[2]):'',
         keys(choices.map(row=>key(row[0],row[1],()=>{
           if(!row[2])return ui.win();
           ui.miss();view(row)
         },row===wrong?'bad':'')),'wt-col'))
     }
     view()
   }
   return {key,check,toggle,draw,conclude}
 }
 const notes={
   title:'Дневник механика',id:'ch9-053',
   hint:'Вспомни, что происходит с растянутой резинкой, когда её отпускают. При спокойном выдохе мышцы вдоха отдыхают.',
   why:'При спокойном выдохе дыхательные мышцы расслабляются. Упругие лёгкие уменьшаются в объёме, давление в них становится выше атмосферного, и воздух выходит.',
   run(ui){
     const {key,check,draw}=kit(ui,notes);
     const pages=['Мышцы вдоха расслабляются','Упругие лёгкие сжимаются','Давление в лёгких выше наружного','Воздух уходит из лёгких'];
     const hints=['Начни с мышц. После вдоха диафрагма перестаёт тянуться вниз.','Что упругие лёгкие сделают сами, как только мышцы расслабятся?','Пока воздух не успел выйти, его сжимают. Как изменится давление?'];
     let order=[],error='';
     const mix=ui.mix([0,1,2,3]);
     if(mix.every((v,i)=>v===i))mix.reverse();
     function press(i){
       if(order.includes(i))order.splice(order.indexOf(i),1);
       else order.push(i);
       error='';view()
     }
     function bind(){
       const bad=order.findIndex((id,i)=>i!==id);
       if(bad<0)return ui.win();
       ui.miss();error='Клапан заело. '+hints[bad];view()
     }
     function view(){
       const paper=repeat(4,i=>{
         const full=i<order.length;
         return at(12+79*i,16,path('M0 0H50L64 14V86L54 90L44 86L33 90L22 86L12 90L0 86Z',full?gold:dusk,1.6,full?'#47364a':'#202740')+
           path('M50 0V14H64',full?gold:dusk)+repeat(3,j=>path('M10 '+(52+j*11)+'h'+[43,32,39][j],full?'#c69567':dusk))+
           (full?dot(31,29,15,'#884637')+text(31,35,['А','Б','В','Г'][mix.indexOf(order[i])],cream,18):text(31,34,i+1,dusk,20)))
       });
       draw('Ветер разорвал страницу о <b>спокойном выдохе</b> у человека. Касайся обрывков по порядку. Ещё одно касание снимет обрывок.',
         'Обрывки по порядку. '+order.map(i=>pages[i]).join('. '),paper,
         error?ui.feedback(error):'',
         keys(mix.map((v,i)=>{
           const j=order.indexOf(v);
           return key('page'+v,pin(j<0?['А','Б','В','Г'][i]:j+1)+pages[v],()=>press(v),'wt-line wt-page'+(j<0?'':' selected'),`aria-pressed="${j>=0}" aria-label="${j<0?'Обрывок '+['А','Б','В','Г'][i]:'Шаг '+(j+1)}. ${pages[v]}"`)
         }),'wt-col'),
         keys([key('reset','Снять все',()=>{order=[];error='';view()},'wt-muted',order.length?'':'disabled'),check('bind','Сшить лист',bind,order.length===4)]))
     }
     view()
   }
 };
 function pair(){
   const picked=new Set();
   return {
     has:id=>picked.has(id),
     ready:()=>picked.size===2,
     toggle(id){
       if(picked.has(id))return picked.delete(id);
       if(picked.size===2)picked.delete(picked.values().next().value);
       picked.add(id)
     }
   }
 }
 const sample={
   title:'Красный курьер',id:'ch4-043',
   hint:'Сравни два пути с одинаковой подачей кислорода. Если после крыла кислорода столько же, сколько до него, груз остался у курьера.',
   why:'В составе гема есть ион железа Fe²⁺. Он обратимо связывает молекулу O₂. Поэтому гемоглобин может забрать кислород в лёгких и отдать его тканям.',
   run(ui){
     const {draw,toggle,check,conclude}=kit(ui,sample);
     const tubes=[['Хвост',3,1],['Левое крыло',9,2],['Правое крыло',9,9]];
     const alt=tubes.map(([n,a,b])=>n+' от '+a+' до '+b).join('. ');
     const picked=pair();
     function pipes(inspect){
       return repeat(3,i=>{
         const [name,a,b]=tubes[i],c=inspect&&i===2?rose:picked.has(i)?mint:ice;
         return at(57+i*111,0,text(0,19,name,c,14)+
           path('M-35 32V83Q-35 101 -17 101H17Q35 101 35 83V32',dusk,8)+
           path('M-35 32V83Q-35 101 -17 101H17Q35 101 35 83V32',c,3)+
           path('M-41 58L-35 65L-29 58M29 60L35 53L41 60',c,3)+
           dot(0,59,23,'#613045')+dot(0,59,16,'#853947')+text(0,65,a+'→'+b,cream,17)+
           repeat(a-b,j=>dot((j-(a-b-1)/2)*10,111,3,mint)))
       })
     }
     function read(){
       if(picked.has(0))return view('У хвоста на входе всего три деления. Сравни пути, куда приходит одинаковая порция кислорода.');
       conclude('Справа кровь уходит со всем запасом O₂. В модели заклинило переносчик. Какое свойство гемоглобина нужно восстановить?',alt,pipes(true),[
         ['heme','Железо гема связывает и отдаёт O₂'],
         ['iron','Железо гема переносит электроны','Так передают электроны цитохромы. Для доставки кислорода нужно освободить саму молекулу O₂.'],
         ['split','Железо гема расщепляет пероксид','Так действует каталаза. В нашем приборе кислорода и так достаточно, но он не покидает кровь.']
       ])
     }
     function view(reason=''){
       draw('Прибор показывает запас O₂ в крови <b>до и после</b> каждого участка. Найди два пути с одинаковой подачей, но разной отдачей кислорода.',alt,pipes(false),
         reason?ui.feedback(reason):'',
         keys(tubes.map(([name,a,b],i)=>toggle('tube'+i,name+' · '+a+' → '+b,()=>{
           picked.toggle(i);view()
         },picked.has(i))),'wt-col'),check('read','Сравнить пути',read,picked.ready()))
     }
     view()
   }
 };
 const enzyme={
   title:'Кислотный замок',id:'ch4-025',
   hint:'Для проверки pH оставь температуру прежней. Группы белка могут присоединять или отдавать ионы водорода. Вспомни, как это влияет на заряд.',
   why:'Чем ниже pH, тем выше концентрация ионов водорода H⁺ в растворе. Присоединяя или отдавая H⁺, группы белка меняют заряд. Из-за этого может измениться форма активного центра и упасть скорость реакции.',
   run(ui){
     const {draw,toggle,check,conclude}=kit(ui,enzyme);
     const vials=[[2,37,9],[4,8,3],[7,37,1]],picked=pair();
     const desc=read=>vials.map(([ph,t,n],i)=>'pH '+ph+', '+t+' градусов'+(read&&picked.has(i)?', скорость '+n:'')).join('. ');
     const glass=read=>repeat(3,i=>{
       const [ph,t,n]=vials[i],on=picked.has(i),c=on?gold:dusk,liquid=[rose,ice,mint][i];
       return at(56+112*i,0,text(0,17,'pH '+ph,on?gold:cream)+
         path('M-15 29V77A15 15 0 0 0 15 77V29M-19 28H19',c,2.5,'#273149')+
         path('M-11 55Q-6 49 0 55T11 55V77A11 11 0 0 1 -11 77Z',liquid,1,liquid)+
         repeat(4,j=>path('M-15 '+(39+j*11)+'h7',cream,1.3))+
         (on&&read?text(1,76,n,'#142030',18):dot(3,64,3,cream)+dot(3,73,2,cream))+
         text(0,113,t+' °C',t===8?ice:cream))
     });
     function compare(){
       if(picked.has(1))return view('У средней пробы другая температура. Холод мог сам замедлить реакцию. Поставь в замок другую пару.');
       conclude('В кислой среде при pH 2 прибор показал 9 делений. При pH 7 осталось одно. Активный центр изменил форму. С чего могла начаться перестройка белка?',
         desc(true),glass(true),[
           ['charge','Изменился заряд групп белка'],
           ['links','Изменился порядок аминокислот','Порядок аминокислот задан при синтезе белка. Даже при той же последовательности белок может по-другому свернуться.'],
           ['heat','Усилилось тепловое движение','Обе пробы оставались при 37 °C. Вспомни, что происходит с группами белка, когда меняется количество ионов H⁺.']
         ])
     }
     function view(reason=''){
       draw('На дверце шкафа три пробы с одинаковым количеством фермента и субстрата. Какие две покажут влияние <b>одного лишь pH</b> на скорость реакции?',
         desc(false),glass(false),reason?ui.feedback(reason):'',
         keys(vials.map(([ph,t],i)=>toggle('ph'+ph,'pH '+ph+' · '+t+' °C',()=>{
           picked.toggle(i);view()
         },picked.has(i))),'wt-col'),check('compare','Измерить скорость',compare,picked.ready()))
     }
     view()
   }
 };
 const fuel={
   title:'Турбина АТФ',id:'ch9-026',
   hint:'НАДН отдаёт электроны. Их энергия нужна, чтобы перекачать H⁺. Прежде чем запустить турбину, накопи протоны снаружи внутренней мембраны.',
   why:'При переносе электронов от НАДН к кислороду часть энергии идёт на перекачку H⁺ через внутреннюю мембрану митохондрии. Протоны возвращаются через АТФ-синтазу. Она соединяет АДФ и фосфат в АТФ.',
   run(ui){
     const {draw,key}=kit(ui,fuel);
     const wires=['НАДН отдаёт электроны в цепь','Перенос электронов питает насосы H⁺','H⁺ копятся между мембранами','H⁺ идут в матрикс через АТФ-синтазу','Из АДФ и фосфата получается АТФ'];
     const clues=['Насосы стоят. Найди молекулу, которая принесла электроны от распада питательных веществ.','Электроны уже есть. Их энергия запустит насосы во внутренней мембране.','Насосы выносят протоны из матрикса. По какую сторону мембраны их станет больше?','Протоны накопились, но турбина ещё стоит. Нужно дать им путь обратно.'];
     const deck=ui.mix([0,1,2,3,4]);
     if(deck.every((v,i)=>v===i))deck.reverse();
     let step=0;
     function turbine(){
       const feed=step>=1?ice:dusk,pump=step>=2?mint:dusk,spin=step>=4?gold:dusk;
       return path('M6 47H330M6 66H330',dusk,3)+repeat(28,i=>dot(7+i*12,47,3,dusk)+dot(7+i*12,66,3,dusk))+
         text(42,92,'НАДН',feed)+path('M42 76V56H173M164 51L173 56L164 61',feed,3)+text(185,78,'O₂',feed)+
         at(110,56,path('M-18 -19H18V19H-18Z',pump,2,'#1d363d')+path('M0 27V-29M-6 -21L0 -29L6 -21',pump,3))+
         repeat(step>=3?6:1,i=>dot(54+i*41,14,11,step>=3?mint:dusk)+text(54+i*41,19,'H⁺','#142339',13))+
         at(275,55,dot(0,0,25,spin)+dot(0,0,22,'#2e303a')+
            repeat(6,i=>`<g transform="rotate(${i*60+step*22})">${path('M0 -4L10 -16L1 -20Z',spin,1,spin)}</g>`)+dot(0,0,5,cream))+
         path('M303 15H316V86M310 78L316 86L322 78',spin,3)+
         text(275,105,'АТФ',spin)+text(116,115,'Матрикс',cream,14)
     }
     function view(bad){
       draw('Собери рабочую модель митохондрии. Подключай события по порядку, от донора электронов до синтеза АТФ.',
         'Подключено '+step+' из 5. '+wires.slice(0,step).join('. '),turbine(),
         log('Шаг '+(step+1)+' из 5'+(step?' · '+wires[step-1]:' · Цепь обесточена')),
         bad===undefined?'':ui.feedback(clues[step]),
         keys(deck.filter(v=>v>=step).map(v=>key('wire'+v,wires[v],()=>{
           if(step!==v){ui.miss();return view(v)}
           if(++step===5)return ui.win();
           view()
         },bad===v?'bad':'wt-line wt-wire')),'wt-col'))
     }
     view()
   }
 };
 const glow={
   title:'Погасший фонарь',id:'ch4-051',
   hint:'У тебя есть запись прежней яркости. Верни пробе прежние условия и сравни результат. Нужно проверить, обратим ли эффект холода.',
   why:'Охлаждение замедлило работу люциферазы. При прежней температуре свечение вернулось. Значит, в этой пробе фермент сохранил способность работать.',
   run(ui){
     const {draw,toggle,check,conclude}=kit(ui,glow);
     let mode='';
     function lamp(warm){
       const light=warm?gold:dusk;
       return at(79,61,
         dot(0,0,55,warm?'#55413a':'#25314a')+
         repeat(12,i=>`<g transform="rotate(${i*30})">${path('M0 -47v-6',light,2)}</g>`)+
         path('M-9 -12C-51 -45 -53 19 -7 5M9 -12C51 -45 53 19 7 5',ice,2,'#3b5b75')+
         path('M-4 -22Q-8 -35 -17 -33M4 -22Q8 -35 17 -33',gold)+
         dot(0,-17,10,gold)+path('M-11 -6Q-18 20 0 32Q18 20 11 -6Z',gold,2,'#392f37')+
         path('M-9 11Q-8 22 0 29Q8 22 9 11Z',light,2,light)+
         path('M-10 1H10',gold))+
         text(228,23,'Яркость фонаря',cream)+
         repeat(2,i=>{
           const cold=i===1&&!warm,level=cold?1:8,ink=cold?ice:gold;
           return at(155,54+i*46,
             text(24,4,cold?'5 °C':'25 °C',ink,15)+
             repeat(8,j=>path('M'+(58+j*14)+' -8v16',j<level?ink:dusk,9))+
             text(173,5,level,cream))
         })
     }
     const options=[['extra','Добавить АТФ при 5 °C'],['warm','Вернуть пробу к 25 °C'],['cool','Охладить ещё до 1 °C']];
     function test(){
       if(mode!=='warm'){
         ui.miss();return view(mode==='extra'?'Вспышки нет. АТФ и так в избытке. Проба осталась холодной, так что причина всё ещё неясна.':'Стало темнее. При дальнейшем охлаждении даже исправный фермент может почти остановиться. Чем проверить обратимость?')
       }
       conclude('При 25 °C яркость вернулась к восьми делениям. Больше в пробе ничего не меняли. Что случилось с люциферазой на холоде?',
         'Сначала и после повторного нагрева яркость 8 делений.',lamp(true),[
           ['active','Её работа временно замедлилась'],
           ['new','Её заменили новые молекулы','В фонаре раствор фермента без живых клеток. Выработать новые молекулы люциферазы там некому.'],
           ['dead','Её структура разрушилась навсегда','При необратимом разрушении возвращение к прежней температуре не вернуло бы яркость.']
         ])
     }
     function view(reason=''){
       draw('В фонаре светлячка раствор фермента люциферазы. На холоде свет померк. АТФ, кислорода и люциферина хватает. Как узнать, навсегда ли фермент утратил активность?',
         'При 25 градусах яркость 8 делений, при 5 градусах 1 деление.',lamp(false),
         reason?ui.feedback(reason):'',
         keys(options.map(([id,label])=>toggle(id,label,()=>{mode=id;view()},mode===id)),'wt-col'),
         check('test','Проверить пробу',test,!!mode))
     }
     view()
   }
 };
 const vent={
   title:'Клапаны города',id:'ch1-036',
   hint:'На входе нужен свежий воздух, на выходе — отвод отработанного. Если CO₂ растёт, автоматика должна противодействовать росту.',
   why:'Датчик усиливает приток свежего воздуха при избытке CO₂. Когда содержание газа падает до нужного уровня, поток снова ослабевает. Так работает отрицательная обратная связь.',
   run(ui){
     const {draw,toggle,check,conclude}=kit(ui,vent);
     let out=false,inlet=false,loop=false;
     function duct(running){
       const c=out?gold:dusk,k=inlet?mint:dusk;
       return text(58,19,'Крыша',c,15)+text(280,19,'Сад',k,15)+
         path('M107 54H32V31M229 54H304V31',dusk,14)+
         path('M107 54H32V31M24 39L32 31L40 39',c,3)+
         path('M304 31V54H229M237 46L229 54L237 62',k,3)+
         path('M100 84V44L119 32L138 44V24L155 12L173 24V56H191V41L211 25L230 41V84Z',ice,2,'#283957')+
         repeat(5,i=>path('M'+(114+i*25)+' 70v5',running?gold:dusk,7))+
         (loop?path('M117 51H192L185 44M192 51L185 58',rose,3):'')+
         text(168,109,running?'CO₂   8 → 5 → 3':'CO₂   3 → 5 → 8',running?mint:rose,20)
     }
     function start(){
       if(loop){
         ui.miss();return view('Внутри шумит ветер, но датчик не сдвинулся. Обходная труба гоняет по кругу тот же воздух. Перекрой её, чтобы тяга шла через сад и крышу.')
       }
       if(!(out&&inlet)){
         ui.miss();return view(!inlet?'Датчик всё ещё показывает восемь делений. Открой приток из сада.':'Без выхода для отработанного воздуха поток остановился. Теперь открой трубу на крышу.')
       }
       conclude('CO₂ упал с 8 до 3 делений. Три — норма. Выбери правило для автомата, чтобы при следующем скоплении газа город сам вернулся к норме.',
         'После проветривания датчик CO₂ показывает 8, затем 5, затем 3 деления.',duct(true),[
           ['auto','При избытке усилить поток, при норме ослабить'],
           ['reverse','При избытке ослабить поток, при норме усилить','При избытке CO₂ свежего воздуха станет ещё меньше. Автомат усугубит отклонение.'],
           ['hold','При любом уровне газа держать слабый поток','Вентиляции на слабом ходу уже не хватало. Прибор должен реагировать на показания.']
         ])
     }
     function view(reason=''){
       draw('На малом ходу CO₂ растёт. Выбери <b>два канала</b> для мотора. Как пустить в город свежий воздух и вывести отработанный?',
         'CO₂ растёт с 3 до 8 делений. Клапан на крышу '+(out?'открыт':'закрыт')+', из сада '+(inlet?'открыт':'закрыт')+'.',duct(false),
         reason?ui.feedback(reason):'',
         keys([toggle('out','Город → Крыша',()=>{out=!out;view()},out),
               toggle('loop','Город → Город',()=>{loop=!loop;view()},loop),
               toggle('in','Сад → Город',()=>{inlet=!inlet;view()},inlet)],'wt-col'),
         check('start','Запустить на полную мощность',start,out||inlet||loop))
     }
     view()
   }
 };
 window.WindTasks=Object.freeze({notes,sample,enzyme,fuel,glow,vent});
})();
