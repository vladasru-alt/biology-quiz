// Общая витрина игры и тренажёра. Все действия с инвентарём выполняет Trove.
(()=>{
 'use strict';
 const T=window.Trove, data=window.GardenCollection;
 if(!T||!data)return;
 const {pets,artifacts,relics,numbers,chapters,memories}=data;
 // До появления личной сумки история глав была общей. Снимаем её один раз,
 // до выбора имени в тренажёре. Новые находки добавляются в момент получения.
 function importBag(){
   const stamp='zero-garden.claim.bag.v1'+(window.EpisodePack?'.personal':'');
   try{
     if(localStorage.getItem(stamp))return;
     const ids=[];
     data.bag.forEach((items,i)=>{
       const key='zero-garden.episode'+(i+1)+'.v1'+(window.EpisodePack?'.personal':'');
       const raw=localStorage.getItem(key);
       if(!raw)return;
       let episode;
       try{episode=JSON.parse(raw)}catch{return}
       for(const id of Object.keys(items)){
         if(episode?.done?.[id]===true)ids.push((i+1)+'.'+id);
       }
     });
     if(ids.length){
       const name=localStorage.getItem('bio_current_user')||'';
       const raw=localStorage.getItem('zero-garden.trove.v1:'+name);
       if(raw!==null){
         const saved=JSON.parse(raw);
         if(!saved||typeof saved!=='object'||Array.isArray(saved))return;
       }
       T.collect(ids,name);
       const saved=T.state(name);
       if(!saved.persistent||!ids.every(id=>saved.bag.includes(id)))return;
     }
     localStorage.setItem(stamp,'1');
   }catch{}
 }
 importBag();
 const base=document.currentScript.src||location.href;
 const game=document.getElementById('world');
 const pictures=['img/beasts0.webp','img/beasts1.webp','img/beasts2.webp','img/beasts3.webp',
    'img/relics.webp','img/loot.webp','img/refuge.webp','img/heart.webp'];
 const skin=(node,i)=>node.style.setProperty('--zc'+i,'url("'+new URL(pictures[i],base).href+'")');
 const cabinet=document.createElement('dialog');
 cabinet.id='collectionCabinet';
 cabinet.setAttribute('aria-label','Кабинет коллекций');
 document.body.append(cabinet);
 const $=s=>cabinet.querySelector(s);
 const html=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const totals=a=>a.filter(Boolean).length;
 const paths={
   home:'M3 21V11a9 9 0 0 1 18 0v10H3M7 21V11a5 5 0 0 1 10 0v10M12 6v15M7 13h10',
   animals:'M8 13q4-6 8 0c8 9-1 7-4 6s-12 4-4-6ZM5 9c-1-4-5-3-3 1s4 3 3-1ZM11 5c0-5-5-4-4 1s4 4 4-1ZM17 6c1-5-4-6-4-1s3 6 4 1ZM22 10c2-4-2-5-3-1s1 5 3 1Z',
   items:'M2 9l5-6h10l5 6-10 13ZM2 9h20M12 22 8 9l4-6 4 6-4 13',
   legends:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z',
   close:'M6 6l12 12M18 6 6 18',back:'M14 5l-7 7 7 7',next:'M10 5l7 7-7 7',
   dust:'M9 4Q9 13 1 13Q9 13 9 22Q9 13 17 13Q9 13 9 4M18 1q0 5-4 5 4 0 4 5 0-5 4-5-4 0-4-5',
   crystal:'M11 2h2l6 7-3 10-5 3-6-5 1-9ZM11 2 9 12l2 10M6 8l3 4 10-3',
   fire:'M13 2c-1 7 10 9 6 16-4 7-17 4-14-6l3-4 1 5q4-5 4-11ZM12 13c2 4 5 6 0 9q-4-2 0-9Z',
   help:'M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0ZM9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3v.2'
 };
 const icon=k=>`<svg class="zc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
 const button=(action,label,cls='',i='',attr='')=>`<button type="button" class="zc-${cls}" data-z="${action}" data-i="${i}" ${attr}>${label}</button>`;
 const act=(action,label,i,enabled=true,cls='primary')=>button(action,label,cls,i,enabled?'':'disabled');
 const copy=t=>`<p>${t}</p>`;
 const title=(sub,t)=>`<div class="zc-kicker">${sub}</div><h2>${t}</h2>`;
 const row=(a,b,c,k,i)=>button(k,a+`<span><b>${b}</b><span>${c}</span></span>`+icon('next'),'row',i);
 const art=(sheet,col,r=0,cls='')=>{
   const rows=sheet===5?2:sheet===4?4:3;
   return `<span class="zc-sprite ${cls}" aria-hidden="true" style="background-image:var(--zc${sheet});background-size:400% ${rows*100}%;background-position:${col*100/3}% ${r*100/(rows-1)}%"></span>`
 };
 const item=(i,cls)=>art(4,i%4,Math.floor(i/4),cls);
 const egg=(i,cls)=>art(5,[0,1,0,2,2,0,3,0,2,1,1,2,1,3,3,3][i],0,cls);
 const animal=(i,stage,cls)=>stage===0?egg(i,cls):art(Math.floor(i/4),i%4,Math.max(0,stage-1),cls);
 const stages=['Яйцо','Малыш','Подросток','Хранитель'];
 const chest=(i,cls)=>art(5,i,1,cls);
 const chapter=i=>'Глава '+numbers[i]+' · '+chapters[i];
 const all=s=>s.relics.every(Boolean);
 const ready=(s,i)=>!s.relics[i]&&s.finished[i]&&s.stars[i];
 const tabs={home:'Кабинет',animals:'Существа',items:'Артефакты',legends:'Реликвии'};
 let name='',page='home',n=0,panel='',notes='',puzzle=0;
 const layer=()=>document.getElementById('dialog')?.open?document.getElementById('dialog'):document.body;
 let toast,hideTimer;
 function notify(message,sprite='',sheet=5){
   if(cabinet.open)return;
   if(!toast){
     toast=document.createElement('div');toast.className='zc-toast';toast.setAttribute('role','status')
   }
   if(sprite)skin(toast,sheet);
   layer().append(toast);
   toast.innerHTML=sprite+'<span>'+message+'</span>';
   clearTimeout(hideTimer);
   hideTimer=setTimeout(()=>toast.remove(),sprite?3300:1750)
 }
 function answer(opts){
   const r=T.answer(opts);
   if(!r)return null;
   if(r.saved){notify('Часы сохранили серию · '+r.streak,item(1),4);return r}
   const prizes=['+'+r.dust+' ✧'];
   if(r.crystals)prizes.push('+1 кристалл');
   if(r.egg>=0)prizes.push('Яйцо · '+pets[r.egg][0]);
   if(r.artifact>=0)prizes.push('Фрагмент · '+artifacts[r.artifact][0]);
   if(r.duplicate)prizes.push('Дубль в пыль');
   const c=['bronze','silver','gold'].indexOf(r.chest);
   if(c>=0)prizes.unshift(['Бронзовый','Серебряный','Золотой'][c]+' сундук');
   const pic=c>=0?chest(c):r.egg>=0?egg(r.egg):r.artifact>=0?item(r.artifact):'';
   notify(prizes.join(' · '),pic,c>=0||r.egg>=0?5:4);
   return r
 }
 function companion(){
   if(!game)return;
   const s=T.state(),i=s.companion;
   const old=game.querySelector('.zc-companion');
   if(i<0){old?.remove();return}
   const el=old||document.createElement('div');
   el.className='zc-companion';el.setAttribute('aria-hidden','true');
   el.innerHTML=animal(i,s.pets[i]);skin(el,Math.floor(i/4));
   if(!old)game.append(el)
 }
 // Старые сохранения приключений общие на этом устройстве. Каждую такую награду
 // переносим один раз. Новое прохождение явным образом выдаёт её текущему профилю.
 const stamp=(what,id)=>'zero-garden.claim.'+(window.EpisodePack?'personal.':'')+what+'.'+id;
 function award(what,id,legacy=false){
   const k=stamp(what,id);
   try{if(legacy&&localStorage.getItem(k))return false}catch{}
   const success=T[what](id);
   if(T.state().persistent)try{localStorage.setItem(k,'1')}catch{}
   if(success&&!legacy){
     if(what==='finish')notify('Яйцо хранителя · '+pets[id-1][0],egg(id-1));
     else notify('Семь звёзд · Печать главы '+numbers[id-1],item(id+11),4)
   }
   return success
 }
 function sync(current,state){
   if(!game)return;
   adventures.forEach(({steps,questions},i)=>{
     const id=i+1;
     let s=current===id?state:null;
     if(!s)try{s=JSON.parse(localStorage.getItem('zero-garden.episode'+id+'.v1'+(window.EpisodePack?'.personal':'')))}catch{}
     if(s?.done?.[steps[2]]===true&&Array.isArray(s.history)&&steps.every(k=>s.history.includes(k)))award('finish',id,true);
     if(Array.isArray(s?.stars)&&questions.length===7&&questions.every(q=>s.stars.includes(q.id)))award('seven',id,true)
   });
   companion()
 }
 function desk(s){
   const i=s.companion>=0?s.companion:s.pets.findIndex(v=>v>=0);
   const slots=[0,1,2].map(k=>{
     const j=s.placed[k],full=j!==undefined;
     return button(full?'artifact':'items',full?item(j):'+','slot',full?j:'',`aria-label="${full?artifacts[j][0]:'Поставить артефакт'}"`)
   }).join('');
   const pet=i<0?'':button('pet',animal(i,s.pets[i]),'friend',i,`aria-label="${pets[i][0]}"`);
   return `<div class="zc-scene">${pet}${slots}${button(all(s)?'secret':'legends',s.crown?chest(3):icon('legends'),'portal','', 'aria-label="Тайная комната"')}
     ${s.placed.includes(9)?'<span class="zc-leaves" aria-hidden="true">❧　 ❧　　　 ❧</span>':''}</div>`
 }
 // Один и тот же медальон в витрине и на странице награды.
 const dragonJewel=`<svg class="zc-dragon" viewBox="0 0 220 184" aria-hidden="true">
   <defs>
    <linearGradient id="zc-copper" x2=".3" y2="1">
     <stop stop-color="#fff6b9"/><stop offset=".21" stop-color="#f2a457"/>
     <stop offset=".47" stop-color="#904323"/><stop offset=".7" stop-color="#ffd698"/>
     <stop offset="1" stop-color="#9c4421"/>
    </linearGradient>
    <radialGradient id="zc-ember" cx=".49" cy=".38" r=".62">
     <stop stop-color="#fff5a7"/><stop offset=".36" stop-color="#ffb127"/>
     <stop offset=".69" stop-color="#e24023"/><stop offset="1" stop-color="#700e27"/>
    </radialGradient>
    <g id="zc-dwing" stroke="url(#zc-copper)" stroke-linejoin="round" stroke-linecap="round">
     <path d="M84 82Q71 42 48 34L6 23Q31 48 26 71Q52 75 48 99Q73 92 80 134L94 115Z" fill="#34203a" stroke-width="6"/>
     <path d="M78 79Q66 60 18 34Q43 53 52 88Q55 72 78 79ZM66 71L80 110" fill="#8b453d" stroke-width="3"/>
     <path d="M76 94Q62 78 59 92M27 48L34 66L42 68M19 31L53 43" fill="none" stroke-width="2"/>
     <circle cx="49" cy="43" r="5" stroke-width="3" fill="#64f2da"/>
    </g>
    <path id="zc-dcore" d="M110 151C87 127 59 111 59 82C59 54 89 43 110 67C131 43 161 54 161 82C161 111 133 127 110 151Z"/>
   </defs>
   <circle cx="110" cy="92" r="74" stroke="#ffce78" stroke-opacity=".32" fill="none"/>
   <circle cx="110" cy="92" r="70" stroke="#f9cd86" stroke-width="4" stroke-dasharray="1 8.16" fill="none"/>
   <g fill="#402031" stroke="url(#zc-copper)" stroke-width="5">
    <circle cx="110" cy="20" r="10"/><path d="M94 63L110 27L126 63ZM100 146L110 172L120 146Z"/>
   </g>
   <use href="#zc-dwing"/><use href="#zc-dwing" transform="translate(220) scale(-1 1)"/>
   <use href="#zc-dcore" fill="#582024" stroke="#3f1d2e" stroke-width="22"/>
   <use href="#zc-dcore" fill="url(#zc-ember)" stroke="url(#zc-copper)" stroke-width="14"/>
   <use href="#zc-dcore" fill="none" stroke="#ffe798" stroke-width="2"/>
   <path d="M110 67L82 84L59 82L89 56ZM110 67L138 84L161 82L131 56Z" fill="#fff3b2" opacity=".52"/>
   <path d="M82 84L110 151L138 84L110 108Z" fill="#c72613" opacity=".57"/>
   <path d="M59 82L82 84L110 151M161 82L138 84L110 151M82 84L110 108L138 84" stroke="#ffdb80" stroke-width="1.6" fill="none"/>
   <path d="M110 75Q112 95 130 96Q112 97 110 119Q108 97 90 96Q108 95 110 75" fill="#fffde8"/>
   <circle cx="110" cy="46" r="4" fill="#9ffce9"/>
   <path d="M72 77Q76 65 88 65" stroke="#fffce4" stroke-width="4" stroke-linecap="round" fill="none"/>
 </svg>`;
 const hasHeart=s=>data.wind&&s.bag.includes('1.wheart');
 function wheart(s){
   if(!hasHeart(s))return home(s);
   return title('Мастерская ветра · особая награда',data.wind['1.wheart'])+
     '<div class="zc-wind-beat"><div class="zc-dais">'+dragonJewel+'</div>'+
     copy('Внутри янтаря дрожит искра. Два удара, короткая пауза. За стеной расправляются меха.')+
     act('beat','Послушать сердцебиение')+
     '<p role="status" class="zc-rhythm"></p></div>'+
     '<div class="zc-sub"><b>Зачем сердцу кислород?</b>'+
     copy('Клетки сердечной мышцы расходуют АТФ при каждом сокращении. Кислород нужен им, чтобы пополнять запас АТФ при аэробном дыхании.')+'</div>'
 }
 const seasons=[
   ['Весна','Перевести часы на лето','Из почек раскрываются молодые листья. Для их роста берёза расходует запасы, которые сделала в прошлом году.'],
   ['Лето','Перевести часы на осень','Хлорофилл поглощает свет для фотосинтеза. Жёлтые каротиноиды в листьях уже есть, но зелёный цвет пока их скрывает.'],
   ['Осень','Перевести часы на зиму','Хлорофилл распадается быстрее каротиноидов. Теперь виден их золотой цвет. Часть азота из листьев берёза переносит в ветви и ствол.'],
   ['Зима','Перевести часы на весну','Без листьев берёза испаряет меньше воды. Живые клетки под корой продолжают дышать и понемногу расходуют запасы сахаров.']
 ];
 const hasClock=s=>data.autumn&&s.bag.includes('2.aclock');
 // Циферблат и берёза на сетке 72 × 72. Целые координаты сохраняют ступени пиксельного контура.
 function disk(radius,color,dy=0){
   let path='';
   for(let y=-radius;y<radius;y++){
     const half=Math.round(Math.sqrt(radius**2-(y+.5)**2));
     path+='M'+(36-half)+' '+(36+y+dy)+'h'+half*2+'v1H'+(36-half)+'Z'
   }
   return '<path d="'+path+'" fill="'+color+'"/>'
 }
 const dial=disk(35,'#27172e')+disk(34,'#713728')+disk(33,'#e58b40',1)+disk(33,'#ffcd6c',-1)+
   disk(32,'#fff1a6',-1)+disk(31,'#994f32')+disk(30,'#202039')+disk(26,'#c9713f')+
   disk(25,'#ffcf7f')+disk(24,'#132536')+disk(23,'var(--zc-sky)',1);
 const dialGlass=`<defs>
   <g id="zc-spray">
     <path fill="var(--zc-deep)" d="M-5 0h1v-2h2v-2h3v1h3v2h1v3H3v2H0v1h-3V3h-2Z"/>
     <path fill="var(--zc-shade)" d="M-5-1h1v-2h3v-1h2v1h3v1h1v2H3v2H1v2h-3V2h-3Z"/>
     <path fill="var(--zc-leaf)" d="M-4-2h2v-2h3v1h2v2H1v1h-2v1h-3ZM2 0h2v1H2ZM-1 2h1v1h-1Z"/>
     <path fill="var(--zc-glint)" d="M-2-4h3v1h-3ZM-4-2h1v1h-1Z"/>
   </g>
   <g id="zc-tip" fill="var(--zc-leaf)"><path d="M-2-1v-1h2v2H2v2H0V0h-2Z"/><path fill="#feff9b" d="M0-1v-2h2v2Z"/></g>
 </defs>`+dial+
   ['#b6f977','#37dea3','#ff8640','#7adfff'].map((color,i)=>`
    <g transform="rotate(${i*90} 36 36)">
     <path fill="#ffcb79" d="M42 7h1v3h-1ZM48 10h1v2h-1ZM54 13h1v1h1v1h-2ZM57 17h2v1h-2ZM60 23h2v1h-2ZM62 29h3v1h-3Z"/>
     <path fill="#6a382d" d="M34 0h4v2h2v2h2v4h-2v2h-2v2h-4v-2h-2V8h-2V4h2V2h2Z"/>
     <path fill="#ffcf79" d="M35 0h2v2h2v2h2v4h-2v2h-2v2h-2v-2h-2V8h-2V4h2V2h2Z"/>
     <path fill="${color}" d="M35 2h2v1h1v2h1v2h-1v2h-1v1h-2V9h-1V7h-1V5h1V3h1Z"/>
     <path fill="#fff9ce" d="M35 3h2v1h-2ZM34 4h1v2h-1Z"/>
     <path fill="#431834" opacity=".42" d="M38 6h1v1h-1v2h-1v1h-2V8h2V7h1Z"/>
    </g>`).join('')+`
   <path fill="var(--zc-glint)" d="M20 25h1v1h-1ZM45 20h1v1h-1ZM50 40h1v1h-1ZM18 42h1v1h-1ZM45 44h1v2h-1v-1h-1v-1Z"/>
   <path fill="var(--zc-shade)" d="M22 51h5v-1h5v-1h9v1h7v1h3v1h-4v1h-8v2h-8v-1h-4v-1h-5Z"/>
   <path fill="var(--zc-leaf)" d="M21 51h4v-1h2v-1h4v2h-4v1h-6ZM39 51v-2h5v1h5v1Z"/>
   <path fill="#8e7c7d" d="M30 51h2v-2h2V35h-1v-8h1v-6h2v10h1v9h1v8h2v2h2v2H30Z"/>
   <path fill="#ffeccd" d="M29 51h3v-2h2v-7h-3v-2h-3v-2h-2v-2h-5v-1h5v-3h1v4h2v1h2v2h3v-4h-1v-3h-3v-2h-3v-2h-3v-1h4v2h3v1h2v-8h1v4h1v-6h1v6h-1v5h1v-1h2v-2h2v-2h1v-4h1v4h3v1h-3v2h-2v2h-2v1h-2v6h2v-2h2v-1h2v-4h1v3h4v-1h3v2h-4v1h-3v1h-2v1h-2v1h-2v2h-1v7h1v2h2v1h-4v-2h-1v2h-5Z"/>
   <path fill="#312e46" d="M35 34h2v1h-2ZM34 38h1v1h-1ZM36 41h2v1h-2ZM34 44h2v1h-2ZM36 46h2v1h-2ZM33 48h1v1h-1Z"/>
   `+[[35,21],[28,23],[42,24],[23,28],[47,29],[37,29],[31,31],[20,35],[26,35],[51,34],[45,35],[40,34]]
     .map(([x,y])=>`<g transform="translate(${x} ${y})"><use class="zc-crown" href="#zc-spray"/><use class="zc-tip" href="#zc-tip"/></g>`).join('')+`
   <path class="zc-snow" d="M21 34h5v1h-5ZM43 33h4v1h-4ZM24 26h4v1h-4ZM42 25h3v1h-3ZM27 37h2v1h-2ZM29 20h1v1h-1ZM42 41h1v1h-1ZM24 43h1v1h-1ZM47 22h1v1h-1ZM37 27h1v1h-1Z" fill="#f4feff"/>
   <path class="zc-falling" d="M22 46h1v-1h2v1h1v-1h1v3h-1v1h-3v-1h-1Z" fill="#ffbc38"/>
   <g class="zc-cursor">
     <path fill="#fffcb6" d="M34 12h4v1h-1v2h-2v-2h-1ZM30 3h2v1h-1v4h1v1h-2ZM40 3h2v6h-2V8h1V4h-1Z"/>
   </g>`;
 const clockFace=step=>`<svg class="zc-clock" viewBox="0 0 72 72" data-season="${step%4}" style="--zc-angle:${step*90}deg" aria-hidden="true" shape-rendering="crispEdges">${dialGlass}</svg>`;

 function clockInfo(i){
   return '<b>'+seasons[i][0]+' · Берёза</b>'+copy(seasons[i][2])
 }
 function aclock(s){
   if(!hasClock(s))return home(s);
   const step=panel===''?1:panel,i=step%seasons.length;
   return title('Осенняя теплица · особая награда',data.autumn['2.aclock'])+
     '<div class="zc-almanac">'+clockFace(step)+act('turn',seasons[i][1])+
     '<section class="zc-sub" role="status" aria-atomic="true">'+clockInfo(i)+'</section></div>'
 }
 function turn(btn){
   const face=$('.zc-clock');
   panel=panel===''?2:panel+1;
   const i=panel%seasons.length;
   face.style.setProperty('--zc-angle',panel*90+'deg');
   face.dataset.season=i;
   btn.textContent=seasons[i][1];
   $('.zc-almanac .zc-sub').innerHTML=clockInfo(i)
 }
 const hasCompass=s=>data.post&&s.bag.includes('3.pcompass');
 const routes=[
   ['Хлеб','Глюкоза → кровь → печень','Ферменты расщепляют крахмал до глюкозы. Из капилляров ворсинок кровь несёт её по воротной вене в печень.'],
   ['Яйцо','Аминокислоты → кровь → печень','Расщепление белка начинается в желудке. Из тонкой кишки аминокислоты с кровью идут в печень. Из них клетки строят свои белки.'],
   ['Масло','Жиры → лимфа → кровь','Клетки ворсинок вновь собирают жиры и упаковывают их в частицы — хиломикроны. Те попадают в лимфу, затем в кровь.'],
   ['Вода','Вода → кровь','Вода проходит через стенку кишки за счёт осмоса. Большая часть всасывается в тонкой кишке. В толстой процесс продолжается.']
 ];
 // Латунный обод, четыре самоцвета, стрелка и конверт с печатью на сетке 72 × 72.
 const compassDial=disk(35,'#140f2b',1)+disk(34,'#733339',1)+disk(33,'#ffc460')+
   disk(31,'#bd6529')+disk(29,'#f6a349')+disk(27,'#693335')+disk(26,'#ffe68b')+
   disk(25,'#0c183e')+disk(23,'#16375c')+
   ['#ff7468','#73f9aa','#ffbf42','#56eaff'].map((gem,i)=>`
   <g transform="rotate(${90*i} 36 36)">
     <path fill="#ffec9f" d="M20 9h3v3h-3zM24 7h2v3h-2zM46 7h2v3h-2zM49 9h3v3h-3zM17 12h2v2h-2zM53 12h2v2h-2z"/>
     <path fill="#417592" d="M19 19h3v2h2v2h3v2h4v6h-6v-4h-2v-3h-2v-2h-2z"/>
     <path fill="#9ee7dd" d="M19 19h2v2h2v2h2v2h2v2h-2v-2h-2v-2h-2v-2h-2zM24 16h2v3h-2zM46 16h2v3h-2z"/>
     <path fill="#612931" d="M34 0h4v2h3v2h2v6h-2v2h-3v2h-4v-2h-3v-2h-2V4h2V2h3z"/>
     <path fill="#fff2a6" d="M34 1h4v2h2v2h2v3H30V5h2V3h2z"/>
     <path fill="#da7928" d="M30 7h12v2h-2v2h-2v2h-4v-2h-2V9h-2z"/>
     <path fill="#2f2447" d="M34 3h4v2h2v4h-2v2h-4V9h-2V5h2z"/>
     <path fill="${gem}" d="M35 4h2v1h1v1h1v2h-1v1h-1v1h-2V9h-1V8h-1V6h1V5h1z"/>
     <path fill="#fff" d="M34 5h2v2h-2z"/>
   </g>`).join('')+`
   <g class="zc-cursor">
     <path fill="#2478aa" d="M29 38h14v6h-2v4h-2v4h-2v4h-2v-4h-2v-4h-2v-4h-2z"/>
     <path fill="#89ecec" d="M29 38h7v18h-1v-4h-2v-4h-2v-4h-2z"/>
     <path fill="#e63845" d="M35 14h2v4h2v4h2v4h2v5h2v4H27v-4h2v-5h2v-4h2v-4h2z"/>
     <path fill="#ff9775" d="M35 14h1v20h-8v-3h1v-5h2v-4h2v-4h2z"/>
     <path fill="#fffbd6" d="M35 14h2v4h-2v4h-2v4h-2v4h-2v-4h2v-4h2v-4h2z"/>
   </g>
   <path fill="#281934" d="M25 28h22v2h2v13h-2v2H25v-2h-2V30h2z"/>
   <path fill="#cf702c" d="M25 30h22v13H25z"/>
   <path fill="#ffcf68" d="M25 32h22v9H25z"/>
   <path fill="#fff7cb" d="M25 30h22v2h-3v2h-3v2H31v-2h-3v-2h-3zM25 40h3v-2h3v-2h2v2h-2v2h-3v1h-3zM39 36h2v2h3v2h3v1h-3v-1h-3v-2h-2z"/>
   <path fill="#983140" d="M25 32h3v2h3v1h3v-1h4v1h3v-1h3v-2h3v2h-3v2h-3v1h-1v3h-2v2h-4v-2h-2v-3h-1v-1h-3v-2h-3z"/>
   <path fill="#ff5849" d="M34 35h4v1h1v3h-1v1h-4v-1h-1v-3h1z"/>
   <path fill="#fff7cb" d="M34 36h2v2h-2z"/>`;
 const compassFace=step=>`<svg class="zc-compass" viewBox="0 0 72 72" data-route="${step%routes.length}" style="--zc-angle:${step*90}deg" aria-hidden="true" shape-rendering="crispEdges">${compassDial}</svg>`;
 const nextParcel=i=>'Дальше · '+routes[(i+1)%routes.length][0];
 function routeInfo(i){
   const [parcel,path,detail]=routes[i];
   return '<b>'+parcel+' · '+(i+1)+' из '+routes.length+'</b><strong>'+path+'</strong>'+copy(detail)
 }
 function pcompass(s){
   if(!hasCompass(s))return home(s);
   const step=Number(panel),i=step%routes.length;
   return title('Почтовый вагон · особая награда',data.post['3.pcompass'])+
     '<div class="zc-almanac">'+compassFace(step)+act('dispatch',nextParcel(i))+
     '<section class="zc-sub" role="status" aria-atomic="true">'+routeInfo(i)+'</section></div>'
 }
 function dispatch(btn){
   const face=$('.zc-compass');
   panel=Number(panel)+1;
   const i=panel%routes.length;
   face.style.setProperty('--zc-angle',panel*90+'deg');
   face.dataset.route=i;
   btn.textContent=nextParcel(i);
   $('.zc-almanac .zc-sub').innerHTML=routeInfo(i)
 }
 function home(s){
   const i=s.pets.indexOf(0),a=s.built.findIndex((v,j)=>!v&&s.parts[j]===T.need(j)),r=s.relics.findIndex((v,j)=>ready(s,j));
   const step=s.streak%10,goal=step<3?3:step<5?5:10;
   const suggest=r>=0?row(item(12+r),'Печати собраны',relics[r][0],'relic',r):
     i>=0?row(egg(i),'Кто там стучит?',pets[i][0]+' · Вылупить яйцо','pet',i):
     a>=0?row(item(a),'Все фрагменты найдены','Собрать · '+artifacts[a][0],'artifact',a):
     all(s)?row(chest(3),'Сердце Нулевого сада',s.crown?'Вернуться в сад':'Открыть тайную комнату','secret'):
     !s.correct?row(egg(3),'Первое яйцо ждёт','Ответь верно в игре или тренажёре','guide'):
     s.companion<0&&s.pets.some(v=>v>0)?row(animal(s.pets.findIndex(v=>v>0),1),'Выбери спутника','Возьми малыша в приключение','animals'):
     row(item(0),'Мастерская','Собрано артефактов · '+totals(s.built)+' из 12','items');
   const onward=Math.max(0,s.finished.indexOf(false));
   const link=game?(document.getElementById('trainer')?act('trainer','Перейти в тренажёр',0,true,'outline'):''):
     act('go','В игру · '+chapters[onward],onward,true,'outline');
   return title('Нулевой сад · '+html(name||'Гость'),'Кабинет коллекций')+desk(s)+
     (hasCompass(s)?row(compassFace(0),data.post['3.pcompass'],'Почтовый вагон · Отправить посылку','pcompass'):'')+
     (hasClock(s)?row(clockFace(2),data.autumn['2.aclock'],'Осенняя теплица · Сменить сезон','aclock'):'')+
     (hasHeart(s)?row(dragonJewel,data.wind['1.wheart'],'Мастерская ветра · Послушать','wheart'):'')+suggest+
     button('guide',chest([3,5,10].indexOf(goal))+`<span><b>${['Бронзовый','Серебряный','Золотой'][[3,5,10].indexOf(goal)]} сундук · ${step}/${goal}</b>
     <span class="zc-meter"><i style="width:${100*step/goal}%"></i></span><span>Осталось верных подряд · ${goal-step}</span></span>`+icon('help'),'row')+
     `<div class="zc-stats">${[s.pets.filter(v=>v>=0).length,totals(s.built),totals(s.relics)].map((v,j)=>{
       const k=['animals','items','legends'][j];
       return button(k,icon(k)+`<b>${v}/${[16,12,4][j]}</b>${tabs[k]}`,'stat')
     }).join('')}</div>`+
     (s.bag.length?row(chest(1),'Сумка Веги','Находки из глав и прогулок · '+s.bag.length,'bag'):'')+
     copy(!name?'Сейчас ты играешь как гость. Войди в тренажёр в этом браузере, и находки со звёздами перейдут в твой профиль.':'Находки из игры и тренажёра хранятся вместе в этом браузере.')+link
 }
 function bag(s){
   const groups=data.bag.map((items,i)=>{
     const found=Object.keys(items).filter(id=>s.bag.includes((i+1)+'.'+id));
     if(!found.length)return '';
     return '<section class="zc-sub"><b>'+numbers[i]+' · '+chapters[i]+'</b>'+
       copy(found.map(id=>items[id]).join(' · '))+'</section>'
   });
   for(const [label,set] of [['Мастерская ветра',data.wind],['Осенняя теплица',data.autumn],['Почтовый вагон',data.post]]){
     const ids=Object.keys(set||{}),found=ids.filter(id=>s.bag.includes(id));
     if(found.length)groups.push('<section class="zc-sub"><b>'+label+' · '+found.length+' из '+ids.length+'</b>'+
       copy(found.map(id=>set[id]).join(' · '))+'</section>')
   }
   return title('Кабинет коллекций','Сумка Веги')+
     copy('Здесь остаются твои находки, даже если начать главу заново.')+groups.join('')
 }
 function grid(cells){return '<div class="zc-grid">'+cells.join('')+'</div>'}
 function tile(k,i,pic,label,sub,off=false){
   return button(k,pic+'<b>'+label+'</b><span>'+sub+'</span>','tile'+(off?' zc-locked':''),i)
 }
 function animals(s){
   const cells=pets.map(([label],i)=>{
     const stage=s.pets[i];
     return tile('pet',i,animal(i,stage),label,stage<0?(i<4?'Глава '+numbers[i]:'В поиске'):s.companion===i?'С тобой':stages[stage],stage<0)
   });
   return title('Найдено · '+s.pets.filter(v=>v>=0).length+' из 16','Существа')+
     copy('Четыре хранителя ждут в финалах глав. Остальные прячутся в яйцах за верные ответы.')+
     grid(cells.slice(0,4))+grid(cells.slice(4))
 }
 function pet(s){
   const [label,story]=pets[n],v=s.pets[n];
   return title((n<4?'Глава '+numbers[n]:'Существо сада')+' · '+(v<0?'В поиске':stages[v]),label)+
     `<div class="zc-show">${animal(n,v<0?0:v)}</div>`+
     `<div class="zc-stages">${[0,1,2,3].map(j=>' <span class="'+(j===v?'zc-chosen':j>v?'zc-future':'')+'">'+animal(n,j)+stages[j]+'</span>').join('')}</div>`+
     copy(v<0?(n<4?'Пройди до конца · '+chapter(n):'Ищи это яйцо среди наград. До гарантированного нового вида осталось верных ответов · '+(12-s.sinceEgg)):story)+
     (v<0?(n<4?act('go',chapter(n),n):act('guide','Как найти яйцо?')):v===0?act('hatch','Вылупить яйцо',n):
       (v<3?act('feed','Покормить · '+(s.crystals?'1 кристалл':T.cost.feed+' ✧'),n,s.crystals>0||s.dust>=T.cost.feed):'')+
       act('equip',s.companion===n?'Оставить в кабинете':'Взять с собой',s.companion===n?-1:n,true,v<3?'outline':'primary')+
       (s.companion===n?copy('Спутник путешествует с тобой во всех четырёх главах.'):'' ))
 }
 function items(s){
   return title('Собрано · '+totals(s.built)+' из 12','Мастерская')+
     copy('Собирай фрагменты за ответы или создавай их из пыли. На столе поместятся три артефакта.')+
     grid(artifacts.map(([label],i)=>tile('artifact',i,item(i),label,s.placed.includes(i)?'На столе':s.built[i]?'Собран':
       s.parts[i]===T.need(i)?'Собрать':s.parts[i]+' / '+T.need(i),s.parts[i]===0)))
 }
 function compass(s){
   const missed=[0,0,0,0];
   try{
     const h=JSON.parse(localStorage.getItem('bio_user_'+name))?.history;
     const last=new Set();
     if(Array.isArray(h))for(const r of h.slice(-150).reverse()){
       if(!r?.id||r.mode==='pre'||last.has(r.id))continue;
       last.add(r.id);
       const i=({ch4:0,ch9:0,t1:0,ch7:1,ch8:2,ch10:3})[String(r.id).split('-')[0]];
       if(Number.isInteger(i)&&r.correct===false)missed[i]++
     }
   }catch{}
   const v=Math.max(...missed),i=v?missed.indexOf(v):Math.max(0,s.relics.indexOf(false));
   return copy(v?'Здесь больше всего недавних ошибок в тренажёре. Осталось исправить · '+v:
      s.relics.every(Boolean)?'Все реликвии собраны. Вернёмся к началу?':'Здесь ещё можно найти реликвию.')+act('go',chapter(i),i)
 }
 function lab(){
   const colors=['#fb7e96','#b79af9','#69bbff'],values=['красный','фиолетовый','синий'];
   return title('Колба алхимика','Что покажет лакмус?')+
     `<div class="zc-test" style="background:${colors[panel.solution]}"></div>`+copy('Цвет индикатора · '+values[panel.solution])+
     ['Лимонный сок · кислая среда','Чистая вода · нейтральная среда','Раствор соды · щелочная среда'].map((v,i)=>act('mix',v,i,true,i===panel.solution?'primary':'outline')).join('')
 }
 function power(s){
   if(n===3)return compass(s);
   if(n===4)return s.finished.map((v,i)=>v?row(item(i+12),chapters[i],memories[i],'go',i):'').join('');
   if(n===5)return `<div class="zc-heart zc-peek"></div>`+copy('За дверью ждёт древо. Только четыре реликвии вместе могут пробудить его сердце.');
   if(n===6)return lab();
   return copy('Мелодия ветра · '+notes)
 }
 function artifact(s){
   const [label,story]=artifacts[n],v=s.parts[n],need=T.need(n),built=s.built[n],shown=s.placed.includes(n);
   const use=['Найти главу','Вспомнить финал','Заглянуть в сад','Провести опыт','Сыграть мелодию'][n-3];
   const charges=n<8?' · Заряды '+s.charges[n]+'/3':' · Украшение';
   return title(built?'Собран'+charges:'Фрагменты · '+v+' из '+need,label)+
     `<div class="zc-show">${item(n)}</div>`+copy(story)+
     (!built?`<div class="zc-meter"><i style="width:${100*v/need}%"></i></div>`+
       (v===need?act('build','Собрать артефакт',n):act('forge','Создать фрагмент · '+T.cost.part+' ✧',n,s.dust>=T.cost.part)+
       (s.dust<T.cost.part?copy('Для следующего фрагмента нужно ещё '+(T.cost.part-s.dust)+' ✧. Верный ответ приносит от 3 ✧.'):'')):
       (panel?'<div class="zc-sub">'+power(s)+'</div>':'')+
       (n===4&&!s.finished.some(Boolean)?copy('Пройди хотя бы одну главу, чтобы заглянуть в зеркало.'):
         use&&(!panel||n===7)?act('use',use+' · 1 заряд',n,s.charges[n]>0):'')+
       act('place',shown?'Убрать со стола':s.placed.length===3?'Заменить первый предмет на столе':'Поставить на стол',n,true,'outline')+
       (n<8?copy('Каждый новый верный ответ восстанавливает один заряд.'):'' ))
 }
 function legends(s){
   return title('Собрано · '+totals(s.relics)+' из 4','Реликвии глав')+
    copy('Пройди главу и зажги в ней семь звёзд. Из двух печатей получится одна реликвия.')+
    relics.map(([label],i)=>row(item(12+i,s.relics[i]||ready(s,i)?'':'zc-dim'),label,'Глава '+numbers[i]+' · '+
     (s.relics[i]?'Собрана':ready(s,i)?'Соединить печати':(Number(s.finished[i])+Number(s.stars[i]))+'/2 печатей'),'relic',i)).join('')+
    (all(s)?row(chest(3),'Сердце Нулевого сада',s.crown?'Вернуться':'Тайная комната открыта','secret'):copy('Четыре реликвии откроют тайную комнату.'))
 }
 function relic(s){
   const [label,story]=relics[n];
   return title(chapter(n),label)+`<div class="zc-show">${item(12+n)}</div>`+copy(story)+
     copy((s.finished[n]?'✓':'○')+' Финал главы　'+(s.stars[n]?'✓':'○')+' Семь звёзд')+
     (ready(s,n)?act('assemble','Соединить печати',n):s.relics[n]?(all(s)?act('secret','В тайную комнату'):act('legends','Реликвия собрана · К коллекции')):act('go','В главу '+numbers[n],n))
 }
 const sequence=[1,2,0,3];
 function secret(s){
   if(!all(s))return legends(s);
   return title('Тайная комната','Сердце Нулевого сада')+
     `<div class="zc-heart${s.crown?' zc-awake':''}">${s.crown?chest(3):''}</div>`+
     (s.crown?copy('Древо проснулось. Свет прошёл сквозь листву, и в ладони упало тёплое Сердце. Теперь оно сияет в окне твоего кабинета.')+act('home','Вернуться в кабинет'):
       copy('Коснись реликвий по порядку. Сначала свет падает на лист. Затем пища расщепляется. В клетках разгорается огонь дыхания. Последней засияет морская жемчужина.')+
       grid(relics.map(([label],i)=>tile('symbol',i,item(i),label,sequence.slice(0,puzzle).includes(i)?'✓':'',false)))+
       copy(notes||'Зажжено · '+puzzle+'/4'))
 }
 function guide(){
   return title('Кабинет','Как собирать')+[
    ['Пыль и кристаллы','Верный ответ даёт 3 ✧. Исправление ошибки добавляет кристалл. При повторении по расписанию случайные находки выпадают вдвое чаще. За один вопрос награда приходит раз в 24 часа, даже если встретишь его на обеих страницах.'],
    ['Сундуки за серию','После 3, 5 и 10 верных ответов подряд сундуки сами откроются. Внутри фрагмент и ещё 2, 4 или 8 ✧. После десятого начинается новый круг. Ошибка прерывает серию, но добыча остаётся.'],
    ['Существа','Первый верный ответ даёт яйцо и фрагмент линзы. Затем не реже чем за 12 верных ответов найдётся новое яйцо, пока не соберёшь все 12 обычных видов. Ещё четыре редких вида живут в финалах игры. Кормление стоит кристалл или 5 ✧.'],
    ['Мастерская','Фрагмент найдётся максимум за 4 верных ответа, пока остались свободные ячейки. За дубликат получишь 5 ✧. Создать нужный фрагмент можно за 10 ✧.'],
    ['Сохранения','При входе в тренажёр гостевые находки добавятся в выбранный профиль в этом браузере. Очистка данных сайта удалит коллекцию.']
   ].map(([h,t])=>'<div class="zc-sub"><b>'+h+'</b>'+copy(t)+'</div>').join('')+act('home','В кабинет')
 }
 const views={home,bag,animals,items,legends,pet,artifact,relic,guide,secret,wheart,aclock,pcompass};
 const parent={bag:'home',wheart:'home',aclock:'home',pcompass:'home',pet:'animals',artifact:'items',relic:'legends',secret:'legends',guide:'home'};
 function render(reset=true){
   stopBeat();
   const s=T.state(name);
   const tab=parent[page]||page;
   const scroll=$('.zc-content')?.scrollTop||0;
   cabinet.innerHTML=`<div class="zc-top">
     ${page==='home'?button('guide',icon('help'),'circle','','aria-label="Как собирать"'):button(parent[page]||'home',icon('back'),'circle','','aria-label="Назад"')}
     ${button('guide',icon('dust')+s.dust+icon('crystal')+s.crystals+icon('fire')+s.streak,'money','',`aria-label="Пыль ${s.dust}, кристаллы ${s.crystals}, серия ${s.streak}. Правила"`)}
     ${button('close',icon('close'),'circle','','aria-label="Закрыть кабинет"')}</div>
     <div class="zc-content" tabindex="-1"><div class="zc-pad">${s.persistent?'':'<div class="zc-warn">Браузер запретил сохранение. Находки останутся только до перезагрузки.</div>'}${views[page](s)}</div></div>
     <div class="zc-tabs">${Object.entries(tabs).map(([k,label])=>button(k,icon(k)+label,'tab','',k===tab?'aria-current="page"':'')).join('')}</div>`;
   const content=$('.zc-content');
   if(!reset)content.scrollTop=scroll;
   if(cabinet.open)content.focus({preventScroll:true})
 }
 function show(k,i=0){
   page=k;n=i;panel='';notes='';puzzle=0;
   render()
 }
 function open(user=T.user()){
   name=user;
   toast?.remove();
   pictures.forEach((_,i)=>skin(cabinet,i));
   show('home');
   if(!cabinet.open)cabinet.showModal();
   $('.zc-content').focus({preventScroll:true})
 }
 function go(i){
   const path=game?new URL(location.href):new URL(location.protocol==='file:'?'index.html':'./',base);
   path.searchParams.set('chapter',i+1);
   cabinet.close();
   if(game&&chapterId===i+1){document.getElementById('dialog')?.close();return}
   location.assign(path.href)
 }
 let audio;
 let beat;
 function stopBeat(){
   if(!beat)return;
   clearTimeout(beat.timer);
   beat.out?.disconnect();
   beat.btn.textContent='Послушать сердцебиение';
   $('.zc-dais')?.classList.remove('zc-pulse');
   beat=null
 }
 async function heartbeat(btn){
   const status=$('.zc-rhythm');
   if(beat){stopBeat();status.textContent='';return}
   const run=beat={btn};
   btn.textContent='Остановить';
   status.textContent='Тук-тук… Пауза. Тук-тук…';
   try{
     const A=window.AudioContext||window.webkitAudioContext;
     audio=audio||new A();
     if(audio.state==='suspended')await audio.resume();
     if(run!==beat)return;
     run.out=audio.createGain();
     run.out.connect(audio.destination);
     const start=audio.currentTime;
     for(let i=0;i<4;i++){
       // Вторая, более короткая доля звучит немного выше.
       for(const [delay,hz,volume] of [[0,156,.21],[.21,198,.14]]){
         const at=start+.9*i+delay;
         const osc=audio.createOscillator(),g=audio.createGain();
         osc.frequency.setValueAtTime(hz,at);
         osc.frequency.exponentialRampToValueAtTime(hz*.54,at+.14);
         g.gain.setValueAtTime(0,at);
         g.gain.linearRampToValueAtTime(volume,at+.016);
         g.gain.exponentialRampToValueAtTime(.0001,at+.17);
         osc.connect(g).connect(run.out);
         osc.start(at);osc.stop(at+.18)
       }
     }
   }catch{
     if(run!==beat)return;
     status.textContent='Звук недоступен. Тук-тук… Пауза. Тук-тук…'
   }
   $('.zc-dais').classList.add('zc-pulse');
   run.timer=setTimeout(stopBeat,3600)
 }
 function tune(){
   const A=window.AudioContext||window.webkitAudioContext;
   if(!A)return false;
   try{
     audio=audio||new A();if(audio.state==='suspended')audio.resume();
     const start=audio.currentTime;
     const offset=(Number(panel)||0)%3;
     const keys=[0,2,4,3,2,0].map(k=>k+offset);
     keys.forEach((k,i)=>{
       const osc=audio.createOscillator(),gain=audio.createGain(),at=start+i*.21;
       osc.type='sine';osc.frequency.value=[523,587,659,698,784,880,988][k];
       gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.10,at+.03);
       gain.gain.exponentialRampToValueAtTime(.0001,at+.44);
       osc.connect(gain).connect(audio.destination);osc.start(at);osc.stop(at+.48)
     });
     notes=keys.map(k=>['до','ре','ми','фа','соль','ля','си'][k]).join(' · ');
     panel=offset+1;return true
   }catch{return false}
 }
 cabinet.addEventListener('click',e=>{
   if(e.target.closest('.zc-almanac .zc-compass')){dispatch($('[data-z="dispatch"]'));return}
   if(e.target.closest('.zc-almanac .zc-clock')){turn($('[data-z="turn"]'));return}
   const b=e.target.closest('[data-z]');
   if(!b||b.disabled)return;
   const k=b.dataset.z,i=Number(b.dataset.i);
   if(k==='close'){cabinet.close();return}
   if(k==='beat'){heartbeat(b);return}
   if(k==='turn'){turn(b);return}
   if(k==='dispatch'){dispatch(b);return}
   if(Object.hasOwn(views,k)){show(k,i);return}
   if(k==='go'){go(i);return}
   if(k==='trainer'){document.getElementById('trainer')?.click();return}
   if(k==='symbol'){
     if(i===sequence[puzzle]){puzzle++;notes=''}
     else{puzzle=0;notes='Свет погас. Начни снова с солнечного диска.'}
     if(puzzle===4)T.crown(name);
     render(puzzle===4);return
   }
   if(k==='mix'){panel.solution=i;render(false);return}
   if(k==='use'){
     if(i===7){
       if(!T.state(name).charges[7]){render(false);return}
       if(!tune()){notes='Звук недоступен в этом браузере';panel=true;render(false);return}
     }
     if(T.use(i,name)){
       if(i!==7)panel=i===6?{solution:1}:true;
       render(false);
       $('.zc-sub')?.scrollIntoView({block:'nearest'})
     }
     return
   }
   if(k==='assemble'){if(T.relic(i,name))render();return}
   if(['forge','build','feed','hatch','equip','place'].includes(k)&&T[k](i,name)){
     if(k==='equip')companion();
     if(k==='place'){show('home');return}
     render(!['equip','forge'].includes(k))
   }
 });
 cabinet.addEventListener('keydown',e=>e.stopPropagation());
 cabinet.addEventListener('close',()=>{stopBeat();companion();if(!cabinet.open)cabinet.replaceChildren()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopBeat()});
 function refresh(){
   companion();
   if(!cabinet.open)return;
   if(game&&name!==T.user())cabinet.close();
   else render(false)
 }
 window.addEventListener('storage',e=>{
   if(!e.key||e.key==='bio_current_user'||e.key==='zero-garden.trove.v1:'+(game?T.user():name))refresh()
 });
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 window.Cabinet=Object.freeze({answer,open,sync,finish:id=>award('finish',id),seven:id=>award('seven',id)});
})();
