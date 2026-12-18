// Дополнительные маршруты открываются поверх игры и не меняют её сюжетные звёзды.
window.createAtlas=({show,btn,group,p,feedback,escaped,mix,recordAnswer,sheet,chapterId,menu,close,trainerButton})=>{
 const model=window.SkyProgress,bank=window.SkyBank;
 if(!bank||!model)return null;
 const user=()=>window.Trove?.user()||'';
 const daily=8;
 const names=['Рубиновый ключ','Крылатый звон','Призма рассвета','Лунный папоротник',
   'Летучий парус','Грибной фонарь','Ледяная вершина','Золотой олень','Комета дня'];
 const subjects=['Ферменты','Дыхание','Световые реакции','Жизнь листа','Пищеварение','Способы питания','Среда обитания','Экосистемы'];
 const chapters=['I','II','III','IV'];
 const intros=[
   'Замок меняет форму при каждом касании. Найди ключ, который подойдёт к нему.',
   'Колокольчик затих. Проследи путь кислорода до клетки, чтобы вновь услышать звон.',
   'В башню пробрался бесцветный луч. Верни ему все семь цветов.',
   'Папоротник прячет карту в свёрнутом листе. Разберись, как листу хватает света и воды.',
   'У причала покачивается крошечный корабль. Пройди с ним весь путь по пищеварительной системе.',
   'Лес под облаками гаснет. Узнай, как обитатели леса добывают пищу.',
   'На склоне одна сторона утопает в зелени, другая голая. Проложи путь на вершину.',
   'Следы у озера обрываются. Разберись, как менялась экосистема, и отыщи оленя.',
   'Каждый день на небе новая пятёрка. Зажги её, чтобы до полуночи получать подсказки в атласе без заряда пера.'
 ];
 const endings=[
   'В замке повернулся ключ. За дверцей остался тонкий контур, точь-в-точь как у его бородки.',
   'С первым звоном над башней поднялись тысячи крохотных пузырьков. Ветер унёс их к востоку.',
   'Белый луч рассыпался на цвета. На полу башни проявилась зелёная тропа.',
   'Лист развернулся. На его изнанке серебристые жилки сложились в карту облачных дорог.',
   'Едва корабль пришвартовался, на палубе раскрылись ящики с крошечными молекулами.',
   'Гриб вспыхнул янтарным светом. Из-под опавших листьев потянулись светящиеся нити.',
   'У вершины ветер разогнал облака. Внизу, у самого озера, мелькнули золотые рога.',
   'Олень вышел к воде. Все звёзды с твоей карты отразились в озере.'
 ];
 // Координаты в поле 300 × 200. Активные области звёзд не зависят от размера рисунка.
 const tracks=[
   [[31,163],[86,117],[139,170],[192,117],[139,64],[192,35],[257,79]],
   [[32,52],[89,90],[104,158],[154,64],[202,158],[217,91],[269,48]],
   [[28,85],[82,99],[145,28],[192,89],[235,165],[130,161],[69,153]],
   [[37,167],[94,131],[148,81],[207,32],[264,86],[219,144],[160,141]],
   [[31,119],[83,164],[208,164],[269,109],[153,107],[150,30],[87,79]],
   [[98,169],[114,107],[32,108],[78,52],[151,27],[252,98],[190,164]],
   [[30,167],[72,97],[130,124],[170,29],[210,109],[263,81],[266,165]],
   [[29,34],[81,96],[106,35],[147,155],[204,34],[224,98],[270,36]],
   [[31,166],[90,136],[141,81],[207,94],[257,32]]
 ];
 const icon=`<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="m5 21 5-13 12 5 4 12-14-1z" stroke-dasharray="3 2"/><circle cx="10" cy="8" r="2" fill="currentColor"/><circle cx="5" cy="21" r="2"/><circle cx="26" cy="25" r="2"/><path fill="currentColor" d="m22 4 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/></svg>`;
 const star=`<svg viewBox="0 0 32 32" aria-hidden="true" width="24" height="24"><path fill="currentColor" d="M16 0 20 12 32 16 20 20 16 32 12 20 0 16 12 12Z"/></svg>`;
 const symbol=i=>`<span aria-hidden="true" class="sky-symbol" style="background-position:${i%3*50}% ${Math.floor(i/3)*50}%"></span>`;
 const count=s=>s.stars.filter(x=>x.length===7).length;
 const badge=(s,i)=>i===daily?s.today:s.stars[i];
 const finished=(s,i)=>badge(s,i).length===(i===daily?5:7);
 const chartName=i=>i===daily?'Задание дня':'Глава '+chapters[Math.floor(i/2)]+' · '+subjects[i];
 const dateLabel=key=>key.split('-').reverse().join('.');
 const back=()=>btn('В атлас',atlas,'','data-to-atlas');
 const warning=s=>s.persistent?'':p('Хранилище недоступно. Звёзды останутся только до перезагрузки вкладки.');
 const link=(label,fn,attr)=>btn(label,fn,'primary',attr);
 const art=['img/starmap.webp','img/celestials.webp','img/astrolabe.webp'];
 let loaded=false;
 function loadArt(){
   if(loaded)return;
   ['--sky-night','--sky-icons','--sky-reward'].forEach((css,i)=>sheet.style.setProperty(css,'url("'+new URL(art[i],document.baseURI).href+'")'));
   loaded=true
 }
 function entry(){
   const s=model.state();
   return btn(icon+'<span>Звёздный атлас<small>Комета дня · '+s.today.length+'/5　 Созвездия · '+count(s)+'/8</small></span>',atlas,'sky-entry','data-atlas')
 }
 function atlas(){
   loadArt();
   const s=model.state(),n=count(s),total=s.stars.flat().length;
   const tile=i=>btn(symbol(i)+`<span>${names[i]}<small>${subjects[i]}</small></span><b>${finished(s,i)?'✓':s.stars[i].length+'/7'}</b>`,()=>map(i),
     'sky-tile'+(finished(s,i)?' sky-earned':''),`data-orbit="${i}"`);
   const section=i=>`<section class="sky-pair"><h2>${['I · Ферменты и дыхание','II · Застывший рассвет','III · Облачный экспресс','IV · Остров тишины'][i]}</h2><div>${tile(i*2)}${tile(i*2+1)}</div></section>`;
   const order=[chapterId-1,...[0,1,2,3].filter(i=>i!==chapterId-1)];
   show('Звёздный атлас',()=>`<div class="sky-atlas" data-skypage>
     <div class="sky-night sky-banner"><div><b>${total} из 56 звёзд</b><span>${n===8?'Астролябия собрана':'Собери 8 знаков для астролябии'}</span></div>
     ${btn(n===8?'Открыть':'Знаки · '+n+'/8',collection,'sky-glass','data-signs')}</div>
     ${warning(s)}
     ${btn(symbol(8)+`<span><strong>Комета дня · ${s.today.length}/5</strong><small>${finished(s,daily)?'Сегодня подсказки бесплатны':'Пять вопросов на сегодня'}${s.streak?' · Дней подряд '+s.streak:''}</small></span><b>›</b>`,()=>map(8),'sky-day','data-orbit="8"')}
     ${order.map(section).join('')}
     ${p('Выбери любое созвездие. Звёзды атласа и звёзды сюжета собираются отдельно.')}
     ${group(trainerButton(true),btn('В меню',menu),btn('Вернуться в игру',close))}
   </div>`,'Нулевой сад · '+escaped(user()||'Гость'),'stars')
 }
 function collection(){
   const s=model.state(),n=count(s);
   show(n===8?'Звёздная астролябия':'Восемь знаков',()=>`<div data-skypage class="sky-gallery">
     ${n===8?'<div class="sky-astrolabe" role="img" aria-label="Золотая астролябия с галактикой под северным сиянием"></div>':''}
     ${p(n===8?'Все кольца пришли в движение. Теперь астролябия бесплатно убирает один неверный вариант в каждом вопросе атласа, включая Комету дня.':'Семь звёзд дают один знак. Восемь знаков превратятся в астролябию. Она поможет исключать неверные варианты без расхода зарядов.')}
     <div class="sky-stamps">${names.slice(0,8).map((label,i)=>btn(symbol(i)+label,()=>finished(s,i)?prize(i):map(i),'sky-stamp'+(finished(s,i)?' sky-earned':''),`data-sign="${i}"`)).join('')}</div>
     ${p('Комет · '+s.days+'　 Дней подряд · '+s.streak)}
     ${group(back())}
   </div>`,'Собрано · '+n+' из 8','stars')
 }
 function map(i){
   const day=model.daily(),s=model.state(),route=i===daily?day.questions:bank.routes[i],ids=badge(s,i);
   const lit=j=>ids.includes(route[j].id),next=route.findIndex((q,j)=>!lit(j));
   const open=j=>question(i,j,day);
   const lines=tracks[i].slice(1).map(([x,y],j)=>{
     const [a,b]=tracks[i][j];
     return `<line x1="${a}" y1="${b}" x2="${x}" y2="${y}" class="${lit(j)&&lit(j+1)?'lit':''}"/>`
   }).join('');
   const dots=()=>tracks[i].map(([x,y],j)=>btn(star+`<span>${j+1}</span>`,()=>open(j),
     'sky-node'+(lit(j)?' sky-lit':j===next?' sky-target':''),
     `data-planet="${j}" style="left:${x/3}%;top:${y/2}%" aria-label="${j+1}. ${escaped(route[j].title)}${lit(j)?'. Зажжена':''}"`)).join('');
   show(names[i],()=>`<div class="sky-chart" data-skypage>
     <div class="sky-night sky-field"><svg viewBox="0 0 300 200" aria-hidden="true" preserveAspectRatio="none">${lines}</svg>${dots()}</div>
     <div class="sky-caption">${i===daily?dateLabel(day.key):subjects[i]} · ${ids.length} из ${route.length} звёзд</div>
     ${p(next===-1?'Все звёзды горят. Коснись любой, чтобы повторить вопрос.':intros[i])}
     ${group(next===-1?link('Посмотреть награду',()=>prize(i),'data-view-prize'):
       link('★ '+(next+1)+' · '+escaped(route[next].title),()=>open(next),'data-resume'),back())}
   </div>`,chartName(i),'stars')
 }
 function prize(i){
   const s=model.state(),n=count(s);
   if(!finished(s,i))return map(i);
   show(i===daily?'Комета поймана':names[i],()=>`<div class="sky-prize" data-sky-prize data-skypage>
     <div class="sky-night sky-glow">${symbol(i)}</div>
     ${i===daily?feedback('До полуночи все подсказки в атласе бесплатны.',true)+p('Комет · '+s.days+'　 Дней подряд · '+s.streak):
        p(endings[i])+feedback('Знаки в атласе · '+n+' из 8',true)}
     ${group(...(i===daily?[]:[link(n===8?'Открыть астролябию':'Посмотреть знаки',collection,'data-signs')]),back())}
   </div>`,i===daily?'Задание дня · 5 из 5':'Созвездие · 7 из 7','stars')
 }
 function question(i,j,day){
   const owner=user(),route=i===daily?day.questions:bank.routes[i],q=route[j];
   const order=mix(q.options.map((_,k)=>k)),wrong=new Set();
   let hidden=-1,hint=false,won=false,selected=-1;
   function valid(){
     if(user()!==owner){atlas();return false}
     if(i===daily&&model.daily().key!==day.key){map(i);return false}
     return true
   }
   if(!valid())return;
   function help(){
     if(won)return '';
     const s=model.state(),charges=window.Trove?.state().charges||[],offers=[];
     function offer(id,label,free,apply){
       if(!free&&!charges[id])return;
       offers.push(btn(label+' · '+(free?'бесплатно':'×'+charges[id]),()=>{
         if(!valid())return;
         const latest=model.state(),unlocked=id===0?count(latest)===8:finished(latest,daily);
         if(unlocked||(!free&&window.Trove?.use(id)))apply();
         draw()
       },'','data-relic="'+id+'"'))
     }
     const rest=order.filter(k=>k!==q.correct&&!wrong.has(k));
     if(hidden===-1&&rest.length>1)offer(0,'Убрать вариант',count(s)===8,()=>{
       hidden=rest[Math.floor(Math.random()*rest.length)]
     });
     if(!hint)offer(2,'Подсказка',finished(s,daily),()=>{hint=true});
     return (offers.length?'<div class="star-tools">'+offers.join('')+'</div>':'')+
       (hint?'<p class="star-tip" role="status">'+escaped(q.hint)+'</p>':'')
   }
   function choose(k){
     if(won||wrong.has(k)||!valid())return;
     selected=k;
     won=k===q.correct;
     if(won){
       const result=model.answer(i,q.id,day.key);
       if(result.expired){map(i);return}
       Ambience.play(result.completed?'win':'spark')
     }else{
       wrong.add(k);Ambience.play('retry')
     }
     recordAnswer(q.id,won);
     // В узком окне закрепляем награду рядом с разбором, чтобы она не закрывала следующий вопрос.
     const reward=sheet.parentElement.querySelector(':scope > .zc-toast');
     draw();
     if(reward){
       sheet.querySelector('.feedback').append(reward.cloneNode(true));
       reward.remove();
       if(won)sheet.scrollTop=sheet.scrollHeight
     }
   }
   function more(){
     const lit=badge(model.state(),i);
     for(let d=1;d<=route.length;d++){
       const pos=(j+d)%route.length;
       if(!lit.includes(route[pos].id))return pos
     }
     return -1
   }
   function advance(){
     if(!valid())return;
     const k=more();if(k===-1)prize(i);else question(i,k,day)
   }
   function option(k,pos){
     if(k===hidden)return '';
     const letter=wrong.has(k)?'×':won&&k===q.correct?'✓':'АБВГ'[pos];
     return btn(`<span class="num">${letter}</span><span>${escaped(q.options[k])}</span>`,
       ()=>choose(k),'row'+(wrong.has(k)?' bad':won&&k===q.correct?' ok':''),
       'data-sky-option="'+k+'"'+(won||wrong.has(k)?' disabled':''))
   }
   function draw(){
     const comment=won?escaped(q.why):escaped(q.whyWrong?.[selected]||q.hint);
     const reference=q.id==='ch9-042'?'<div class="sky-note">Для расчёта по модели учебника возьми 38 АТФ при аэробном дыхании и 2 АТФ при брожении на молекулу глюкозы.</div>':'';
     show(escaped(q.title),()=>`<div class="sky-question" data-skypage data-cast>
       ${p(escaped(q.q))}${reference}${help()}
       ${group(...order.map(option))}
       ${selected<0?'':feedback((won?'Верно. ':'Попробуй ещё раз. ')+comment,won)}
       ${group(...(won?[link(more()===-1?'Открыть награду':'Следующая звезда',advance,'data-sky-next')]:[]),
         btn('К созвездию',()=>map(i),'','data-sky-back'))}
     </div>`,names[i]+' · '+(j+1)+' из '+route.length,'stars');
     if(won)sheet.scrollTop=sheet.scrollHeight;
     else if(selected>=0)sheet.querySelector('.feedback').scrollIntoView({block:'nearest'})
   }
   draw()
 }
 function start(){
   const launch=document.createElement('button');
   launch.id='sky-launch';launch.type='button';launch.title='Звёздный атлас';
   launch.setAttribute('aria-label','Звёздный атлас');launch.setAttribute('aria-haspopup','dialog');
   launch.innerHTML=icon+'<span>Атлас</span>';launch.onclick=atlas;
   document.getElementById('audio').before(launch);
   function synchronize(){
     if(sheet.closest('dialog')?.open&&sheet.querySelector('[data-skypage]'))atlas()
   }
   window.addEventListener('storage',e=>{
     if(!e.key||e.key==='bio_current_user')synchronize();
     else if(e.key==='zero-garden.sky.v1:'+user()&&sheet.querySelector('.sky-atlas'))synchronize()
   });
   let day=model.daily().key,owner=user();
   const check=()=>{
     const now=model.daily().key;
     if(owner!==user()||day!==now){owner=user();day=now;synchronize()}
   };
   window.addEventListener('pageshow',check);
   document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
   if(new URLSearchParams(location.search).get('atlas')==='1'){
     const url=new URL(location.href);url.searchParams.delete('atlas');
     try{history.replaceState(history.state,'',url.href)}catch{}
     atlas()
   }
 }
 return {entry,start}
};
