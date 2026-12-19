// Общая навигация расследований. Сценарии задают персонажей, комнаты и развязку.
;(()=>{
'use strict';
window.createInvestigation=function(ui,config,story){
 const {prefix,chapter,scenes,files,gifts,tasks,title,mapName,caption,start,returnText}=config;
 const {s,travel,show,close,mark,recordAnswer,btn,main,group,p,feedback,note,goal,quote,excursion,miss}=ui;
 const rooms=Object.keys(scenes);
 const inside=id=>Object.hasOwn(scenes,id);
 const key=k=>prefix+k;
 const path=['notes','side0','side1','sample','chem','fuel','side2','vent','choice','end'].map(k=>k.startsWith('side')?k:key(k));
 const extra=['kit','enzyme','glow','seal'].map(key);
 const hubs={};
 for(const [r,room] of Object.entries(scenes))for(const [id] of room.points)hubs[id]=r;
 const introId=key('intro'),decisionId=key('choice'),last=key('end');
 hubs[last]=hubs[decisionId];
 const legacy=chapter<=2?window.windInfo[chapter-1]:window.mailInfo[chapter-3];
 const runLegacy=chapter<=2?window.windLeaf:window.mailValley;
 const model=id=>id.startsWith('side')?legacy[+id.slice(-1)]:tasks[id.slice(1)];
 const permitted=(state,r)=>r==='annex'||(r===rooms[1]&&state[key('notes')]&&state.side0)||
   (r===rooms[2]&&state[key('sample')])||(r===rooms[3]&&state[key('fuel')]);
 const doneCount=(state,list)=>list.filter(k=>state[k]).length;
 const d=()=>s.done,owner=()=>window.Trove?.user()||'';
 const act=(id,label,fn,style='',attrs='')=>btn(label,fn,style,`data-w="${id}" ${attrs}`);
 const primary=(id,label,fn)=>act(id,label,fn,'primary');

 const next=()=>path.find(k=>!d()[k])||last;
 function target(){
   const key=next(),here=rooms.indexOf(s.room),need=rooms.indexOf(hubs[key]);
   return here===need?key:rooms[here+Math.sign(need-here)]
 }
 function focus(){
   const id=target();
   return scenes[s.room].points.find(pt=>pt[0]===id)?.[2]||240
 }
 function header(){return caption+' · '+(rooms.indexOf(s.room)+1)+' из '+rooms.length}
 function task(){
   const id=target();
   if(!d()[introId])return start;
   if(inside(id))return [scenes[id].name,'Перейди в следующий зал',scenes[id].sym];
   if(d()[last])return [story.visitor(),'Итоги и побочные дела','stars'];
   return files[id]
 }
 const count=()=>doneCount(d(),extra);
 function meter(){
   const steps=doneCount(d(),path);
   return `<div class="ws-progress"><span>Пройдено ${steps}/10</span><span>Поручения ${count()}/4</span></div><div class="ws-line" aria-hidden="true">${path.map(k=>'<i class="'+(d()[k]?'lit':'')+'"></i>').join('')}</div>`
 }
 const image=(src,alt)=>`<img class="ws-scene" src="${src}" alt="${alt}">`;
 const mail=msg=>`<blockquote class="ws-mail">${msg}</blockquote>`;

 const enter=()=>story.enter(),book=()=>story.book();
 function onward(){close();goal()}
 function goTo(id){
   if(!d()[introId])return enter();
   if(inside(id))return play(id);
   if(s.room!==hubs[id])travel(hubs[id]);
   close();play(id)
 }
 function map(){
   const subs=()=>extra.map((key,i)=>{
     const enabled=permitted(d(),rooms[i]);
     const status=d()[key]?'check':enabled?'star':'lock';
     return act(key,icon(status,23)+'<span><b>'+files[key][0]+'</b><small>'+scenes[rooms[i]].name+(d()[key]?' · Готово':'')+'</small></span>',()=>goTo(key),'ws-case',enabled?'':'disabled')
   });
   show(mapName,()=>meter()+
    group(d()[last]?primary('main','Вернуться к финалу',()=>goTo(last)):primary('main',task()[1],onward))+
    '<div class="ws-map">'+rooms.map((k,i)=>{
      const open=permitted(d(),k),room=scenes[k];
      return act(k,image(Images[k],'')+'<span>'+icon(open?k===s.room?'check':'right':'lock',19)+room.name+'</span>',()=>k===s.room?close():play(k),k===s.room?'ws-room here':'ws-room',open?'':'disabled')
    }).join('')+'</div>'+
    '<h2>Поручения</h2><div class="ws-cases">'+subs().join('')+'</div>'+
    group(act('book','Улики и тайники',book),act('album','К четырём сценам',excursion.album),act('back','Вернуться в главу',excursion.back)),title,'map')
 }
 function journal(){
   if(!d()[introId])return '';
   return '<h2>'+scenes.annex.name+'</h2>'+meter()+group(act('resume',returnText,enter))
 }

 function won(id){
   if(id===last)return story.end();
   const gift=id==='side2'?excursion.item:gifts.find(a=>a[0]===id);
   const side=extra[rooms.indexOf(s.room)];
   show(id===decisionId?story.visitor():files[id][0],()=>p(story.outcome(id))+
     (model(id)?.why?feedback(model(id).why,true):'')+
     (gift?note('В сумке · '+gift[2]):'')+
     group(primary('next',task()[1],onward),
       !d()[side]&&!extra.includes(id)?act('offer','Поручение · '+files[side][0],()=>play(side),'ws-offer'):'',
       act('stay','Осмотреться',close),story.more(id),
       extra.includes(id)?act('map','Все поручения',map):'')+meter(),'Запись в дневнике','check');
   const toast=document.querySelector('#dialog > .zc-toast');
   if(toast){
     const dest=document.querySelector('#sheet .feedback');
     if(dest){dest.append(toast.cloneNode(true));toast.remove()}
   }
 }
 function run(id){
   const info=model(id),who=owner(),epoch=s.epoch;
   function valid(){
     if(owner()===who&&epoch===s.epoch)return true;
     show('Сохранение изменилось',()=>p('В другой вкладке сменился ученик или началась новая игра. Вернись к заданию.')+group(main('На карту',map)));
     return false
   }
   const win=guard=>{
     if(!valid())return;
     if(id===decisionId&&guard===true&&!d()[decisionId])mark(key('guard'));
     mark(id);
     if(!d()[id])return;
     if(info?.id)recordAnswer(info.id,true);
     Ambience.play(id===last||id==='side2'?'win':'correct');won(id)
   };

   if(id===decisionId)return story.decision(win);
   if(id===last)return story.post(win);
   if(id===key('kit')&&story.toolbox)return story.toolbox(win);
   const controls={...ui,win,miss(){if(valid())miss(info.id)},
     show(title,body){show(title,body,scenes[s.room].name+' · '+(extra.includes(id)?'Поручение':(path.indexOf(id)+1)+'/10'),files[id][2])}};
   if(id.startsWith('side'))runLegacy(chapter,+id.slice(-1),controls);
   else info.run(controls)
 }
 function play(id){
   if(id==='hall')return excursion.back();
   if(!d()[introId])return enter();
   if(inside(id)&&permitted(d(),id))return travel(id);
   if(!files[id]||(!extra.includes(id)&&id!==next()&&!d()[id])){
     return show('Сначала нужна зацепка',()=>p('Подойди к следующей точке расследования. Она отмечена золотым ромбом.')+
       group(primary('next',task()[1],onward),act('map',mapName,map)),scenes[s.room].name,'lock')
   }
   if(d()[id]){
     if(id===last)return story.end();
     return show(files[id][0],()=>p(story.outcome(id))+(model(id)?.why?feedback(model(id).why,true):'')+
       group(model(id)?primary('run','Повторить опыт',()=>run(id)):'',story.more(id),
         act('next',task()[1],onward),act('stay','Осмотреться',close)),'Из дневника',files[id][2])
   }
   const step=files[id],info=model(id),side=extra.includes(id);
   function intro(help=false){
     show(step[0],()=>meter()+story.portrait(id)+p(step[3])+
       (help?quote(info.hint)+(story.help?.(id)||''):'')+
       group(primary('run',step[1],()=>run(id)),info?.hint&&!help?act('hint','Подсказка',()=>intro(true)):'',
         side?act('later','Оставить на потом',close):''),
       side?'Поручение · '+scenes[s.room].name:'История · '+(path.indexOf(id)+1)+' из 10',step[2])
   }
   intro()
 }

 return {enter,target,task,focus,header,play,hint:story.hint,book,journal,map,items:gifts,
   d,owner,act,primary,next,count,meter,image,mail,onward,model}
}
})();
