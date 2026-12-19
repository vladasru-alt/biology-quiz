// Четыре самостоятельные прогулки. Координаты даны в системе фона 480 × 270.
;(()=>{
'use strict';
const island='img/islet.webp';
const prize='Остров в часах';
const trips=window.SideTrip=[
 {name:'Мастерская ветра',quest:'Разбуди медного дракона',sym:'flask',music:'lab',
  img:'img/wind.webp',door:[40,139],points:[[132,120],[240,103],[350,127]],floor:218,
  steps:window.windInfo[0],run:window.windLeaf,
  item:['Золотая чешуйка','Тёплая даже зимой. Поднеси к уху, и услышишь дыхание медного дракона.'],
  paint(ctx,t){
    // Струйка тёплого пара при выдохе.
    ctx.save();
    for(let i=0;i<17;i++){
      const a=(t*.39+i/17)%1;
      ctx.fillStyle=i%3?'#ffb854':'#fffbd1';
      ctx.globalAlpha=(1-a)*(.56+.34*Math.sin((t-a*2)*2.45));
      ctx.beginPath();ctx.arc(310-48*a,208-31*a*a+Math.sin(i)*4*a,1+4*a,0,Math.PI*2);ctx.fill()
    }
    ctx.restore()
  }},
 {name:'Осенняя теплица',quest:'Узнай тайну жёлтых листьев',sym:'leaf',music:'garden',
  img:'img/autumn-hall.webp',door:[54,136],points:[[151,102],[259,121],[376,95]],floor:230,
  steps:window.windInfo[1],run:window.windLeaf,
  item:['Янтарный лист','Если посмотреть сквозь него на солнце, видны все краски лета.'],
  paint(ctx,t){
    ctx.save();
    for(let i=0;i<15;i++){
      const a=(t*.12+i/15)%1;
      ctx.fillStyle=i%2?'#fcbd4c':'#ffe88f';ctx.globalAlpha=Math.min(1,5*a,7*(1-a));
      ctx.beginPath();ctx.ellipse(383+48*Math.cos(i*7.8)+14*Math.sin(14*a)-38*a,
        52+187*a,3.2,1.5,t*2+i,0,Math.PI*2);ctx.fill()
    }
    ctx.restore()
  }},
 {name:'Почтовый вагон',quest:'Доставь три посылки',sym:'letter',music:'lab',
  img:'img/post-hall.webp',door:[44,139],points:[[122,99],[268,89],[410,121]],floor:222,
  steps:window.mailInfo[0],run:window.mailValley,
  item:['Крылатая марка','Её хватит на одно письмо в любое место и время. Даже на вчерашнее утро.'],
  paint(ctx,t){
    ctx.save();
    for(let i=0;i<4;i++){
      const a=(i*.37+t*.58)%1;
      ctx.globalAlpha=Math.min(1,6*a,6*(1-a));ctx.fillStyle='#ffffc3';
      ctx.shadowColor='#8affee';ctx.shadowBlur=12;
      ctx.fillRect(240+16*i,156-95*a,7,12)
    }
    ctx.restore()
  }},
 {name:'Долина времени',quest:'Верни лес в долину',sym:'leaf',music:'garden',
  img:'img/vale.webp',door:[42,155],points:[[140,157],[240,119],[403,126]],floor:222,
  steps:window.mailInfo[1],run:window.mailValley,
  item:['Песчинка времени','Внутри прозрачной песчинки растёт крошечная ель.'],
  paint(ctx,t){
    ctx.save();
    for(let i=0;i<15;i++){
      const x=327+8*i,y=216-22*Math.pow(i/14,2),h=10+9*Math.cos(i*1.4)**2;
      ctx.fillStyle='#312f3a';ctx.fillRect(x-1,y-h,2,h);
      for(let j=0;j<3;j++){
        ctx.fillStyle=['#123434','#22514b','#42806a'][j];
        ctx.beginPath();ctx.moveTo(x-6+j,y-3-j*4);ctx.lineTo(x+6-j,y-3-j*4);
        ctx.lineTo(x+Math.sin(t+i*.25)*.8,y-h-j*4);ctx.fill()
      }
    }
    ctx.restore()
  }}
];
window.createExcursion=({s,progress,travel,switchChapter,show,close,mark,recordAnswer,
    btn,main,group,p,grid,feedback,art,note,mix,entry,goal,enterStory} )=>{
 const n=chapterId,here=trips[n-1],count=()=>progress.sideCount(n);
 const total=()=>trips.filter((_,i)=>progress.sideCount(i+1)===3).length;
 const item=['side2',here.sym,...here.item];
 const target=()=>count()<3?'side'+count():'souvenir';
 const focus=()=>here.points[Math.min(2,count())][0]-30;
 const task=()=>count()===3?[here.item[0],'Открыть находки · '+total()+' из 4',here.sym]:
   [here.steps[count()].spot+' · '+(count()+1)+'/3',here.quest,here.sym];
 const back=()=>travel(s.returnRoom||'hall');
 function visit(number){
   if(number!==n)return switchChapter(number,true);
   if(expedition&&enterStory)return enterStory();
   if(s.room!=='annex')travel('annex');else close()
 }
 function card(number){
   const scene=trips[number-1],k=progress.sideCount(number);
   const caption=number===1&&window.WindStory?'Последний вдох дракона · 4 зала':
     number===2&&window.AutumnStory?'Кто украл осень? · 4 зала':
     number===3&&window.PostStory?'Посылка без адреса · 4 зала':scene.quest;
   const subtitle=k!==3?caption:number===3&&window.PostStory?'Посылка без адреса · '+scene.item[0]:scene.item[0];
   return btn(`<img src="${scene.img}" alt=""><span><b>${scene.name}</b><small>${subtitle}</small></span><em>${k===3?'✓':number<=3?'→':k+'/3'}</em>`,
     ()=>visit(number),'side-card',`data-side-room="${number}"`)
 }
 function button(){
   return btn(icon('map',25)+'<span>Четыре сцены<small>Находки · '+total()+' из 4</small></span>',album,'side-link','data-side-album')
 }
 function album(){
   const all=total()===4;
   show(all?prize:'Четыре сцены',()=>
    (all?`<img class="side-islet" width="1344" height="756" src="${island}" alt="Остров с медным драконом, берёзами и поездом у песочных часов" data-islet>`+
      p('Четыре находки сложились в маленький мир. За один оборот поезда здесь проходит целая осень. Дракон греет лапами стекло, чтобы последняя песчинка не замёрзла.')+
      '<div class="side-time" aria-live="polite" data-time>Рассвет. Дракон делает первый вдох, и с травы слетают капельки росы.</div>'+
      group(btn('Перевернуть часы',turn,'primary','data-turn')) :
      p('Разыщи механика в Мастерской ветра и узнай, кто украл осень в теплице. Найди адресата посылки в почтовом вагоне и верни лес в Долину времени. Собери четыре находки, чтобы открыть «Остров в часах».'))+
    '<div class="side-route">'+trips.map((_,i)=>card(i+1)).join('')+'</div>'+
    (s.room==='annex'?group(btn('Вернуться в главу',back,'','data-side-back')):'')+
    note(progress.persistent?'Находки хранятся вместе с главами в этом браузере.':'Хранилище недоступно. При смене главы находки пропадут.'),
    'Находки · '+total()+' из 4','stars')
 }
 function turn(){
   Ambience.play('spark');
   const img=document.querySelector('[data-islet]');
   const phases=[
     'Рассвет. Дракон делает первый вдох, и с травы слетают капельки росы.',
     'Полдень. На солнце янтарный лист светится зелёным. На миг снова лето.',
     'Закат. Из окна вагона вылетает письмо с крылатой маркой. На конверте твой почерк.',
     'Ночь. Последняя песчинка падает в чашу. В темноте загорается крошечная ель.'
   ];
   const next=((+img.dataset.phase||0)+1)%4;
   img.dataset.phase=next;
   document.querySelector('[data-time]').textContent=phases[next]
 }
 function journal(){
   const found=here.steps.slice(0,count());
   return found.length?'<h2>'+here.name+' · '+count()+' из 3</h2>'+found.map(a=>entry(a.title,a.why)).join(''):''
 }
 function hint(){
   const i=count();
   show('Фосфор',()=>p(i===3?'Эта находка уже в сумке. Посмотрим, что ещё можно собрать?':here.steps[i].hint)+
     group(main(i===3?'Посмотреть находки':'К заданию',()=>{close();goal()}),btn('Вернуться в главу',back,'','data-side-back')),
     here.name,'cat')
 }
 function placePrize(){
   const reward=document.querySelector('#dialog > .zc-toast');
   if(!reward)return;
   const label=document.querySelector('#sheet .feedback')||document.querySelector('#sheet');
   label.append(reward.cloneNode(true));
   reward.remove()
 }
 function play(key){
   const i=Number(key.slice(-1)),info=here.steps[i];
   if(i>count())return hint();
   if(s.done[key])return show(info.title,()=>p(info.why)+group(main('Повторить',run),btn('Назад',close)),here.name,'book');
   run();
   function run(){
     here.run(n,i,{show:(title,body)=>{
         show(title,body,here.name+' · '+(i+1)+'/3',here.sym);
         placePrize()
       },
       btn,main,group,p,grid,feedback,art,note,mix,close,
       miss(){Ambience.play('retry');recordAnswer(info.id,false)},
       win(){
         mark(key);
         if(!s.done[key])return;
         recordAnswer(info.id,true);
         Ambience.play(i===2?'win':'correct');
         show(i===2?here.item[0]:info.title,()=>p(info.story)+feedback(info.why,true)+
           (i===2?note('В сумке · '+here.item[0]+' · '+total()+' из 4 находок'):'')+
           group(btn('Осмотреться',close,'primary','data-side-next'),i===2?
             btn(total()===4?'Открыть «Остров в часах»':'К другим сценам',album,'','data-side-album'):
             btn('Дальше · '+here.steps[i+1].spot,()=>{close();goal()},'','data-side-go')),
           i===2?'Находка · '+here.name:'Запись в дневнике','check');
         placePrize()
       }
     })
   }
 }
 function start(){
   if(new URLSearchParams(location.search).get('scene')!=='1')return;
   const url=new URL(location.href);url.searchParams.delete('scene');
   try{history.replaceState(history.state,'',url.href)}catch{}
   visit(n)
 }
 return {start,target,task,focus,back,play,hint,journal,button,album,item,card:()=>card(n)}
};
})();
