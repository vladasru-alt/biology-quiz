// Небесный атлас. Основные созвездия и коллекции живут в своих хранилищах.
window.SkyProgress=(()=>{
  'use strict';
  const prefix='zero-garden.sky.v1:',local=new Map();
  const routes=8,size=5;
  const list=x=>Array.isArray(x)?x:[];
  function profile(){
    const name=window.Trove?.user?.();
    return prefix+(typeof name==='string'?name:'')
  }
  function calendar(){
    const date=new Date(Date.now());
    const y=date.getFullYear(),m=date.getMonth(),d=date.getDate();
    const pad=n=>String(n).padStart(2,'0');
    // Считаем календарные дни по местной дате. Интервал между полуночами бывает 23 или 25 часов.
    return {key:y+'-'+pad(m+1)+'-'+pad(d),number:Date.UTC(y,m,d)/86400000}
  }
  function questionsFor(day){
    // Одна и та же колода во всех вкладках. Каждое утро сдвигаем окно на пять
    // вопросов, в том числе на границе круга. При 10+ карточках соседние дни не пересекаются.
    const deck=Array.from(new Map(list(window.SkyBank?.pool).filter(q=>q?.id).map(q=>[q.id,q])).values());
    if(!deck.length)return [];
    let seed=42;
    for(let i=deck.length-1;i>0;i--){
      seed=seed*16807%2147483647;
      const j=seed%(i+1);
      [deck[i],deck[j]]=[deck[j],deck[i]]
    }
    // Раздаём вопросы каждой темы по разным дням, начиная с самых коротких пятёрок.
    if(deck.length%size===0){
      const groups=new Map(),days=Array.from({length:deck.length/size},()=>[]);
      for(const q of deck){
        const topic=String(q.id).split('-')[0];
        if(!groups.has(topic))groups.set(topic,[]);
        groups.get(topic).push(q)
      }
      for(const group of [...groups.values()].sort((a,b)=>b.length-a.length)){
        days.sort((a,b)=>a.length-b.length);
        group.forEach((q,i)=>days[i%days.length].push(q))
      }
      const selected=days[day.number%days.length];
      return deck.filter(q=>selected.includes(q))
    }
    const start=day.number*size%deck.length;
    return deck.slice(start).concat(deck.slice(0,start)).slice(0,size)
  }
  function daily(){
    const day=calendar();
    return {key:day.key,questions:questionsFor(day)}
  }
  function current(){
    const day=calendar();
    day.ids=questionsFor(day).map(q=>q.id);
    day.groups=Array.from({length:routes},(_,i)=>list(window.SkyBank?.routes?.[i]).map(q=>q.id));
    return day
  }
  function combine(day,...rows){
    // Сохраняем только знакомые банку ID. Порядок из банка исключает бесконечный
    // обмен между вкладками, решившими один набор в разном порядке.
    const stars=day.groups.map((ids,i)=>ids.filter(id=>rows.some(r=>list(r?.stars?.[i]).includes(id))));
    const history=new Set(rows.flatMap(r=>list(r?.history)).filter(n=>Number.isInteger(n)&&n>=0&&n<3000000));
    const today=day.ids.filter(id=>history.has(day.number)||rows.some(r=>r?.date===day.key&&list(r.today).includes(id)));
    if(today.length===size)history.add(day.number);
    return {stars,date:day.key,today,history:[...history].sort((a,b)=>a-b)}
  }
  function load(key,day){
    const previous=local.get(key);
    if(previous?.persistent===false)return {data:combine(day,previous.data),persistent:false};
    let raw;
    try{raw=window.localStorage.getItem(key)}
    catch{return {data:combine(day,previous?.data),persistent:false}}
    let disk;
    try{disk=JSON.parse(raw)}catch{}
    const data=combine(day,disk,raw===null?null:previous?.data);
    return {data,persistent:true,raw,date:disk?.date}
  }
  function save(key,entry){
    const {data}=entry;
    let persistent=false;
    if(entry.persistent)try{
      const json=JSON.stringify(data);
      window.localStorage.setItem(key,json);
      const actual=window.localStorage.getItem(key);
      // Новая запись другой вкладки между setItem и getItem придёт в событии storage.
      persistent=actual===json||(actual!==null&&actual!==entry.raw)
    }catch{}
    // После отказа чтения или записи работаем только в памяти этой вкладки.
    local.set(key,{data,persistent})
  }
  function state(){
    const day=current();
    const {data,persistent}=load(profile(),day);
    const {stars,today,history}=data;
    const done=new Set(history);
    let n=day.number,streak=0;
    if(!done.has(n))n--;
    while(done.has(n--))streak++;
    return {stars,today,days:done.size,streak,persistent}
  }
  function answer(index,id,dayKey){
    const day=current(),isDaily=index===routes;
    const expired=isDaily&&dayKey!==day.key;
    const skip={fresh:false,completed:false,expired};
    if(expired||!Number.isInteger(index)||index<0||index>routes)return skip;
    const ids=isDaily?day.ids:day.groups[index];
    if(!ids.includes(id))return skip;
    const key=profile(),entry=load(key,day);
    const solved=isDaily?entry.data.today:entry.data.stars[index];
    if(solved.includes(id))return skip;
    solved.push(id);
    entry.data=combine(day,entry.data);
    save(key,entry);
    return {fresh:true,completed:solved.length===(isDaily?size:ids.length),expired:false}
  }
  // Если вкладки одновременно прочитали одну версию и записали разные ответы,
  // восстановим объединение из последней локальной и фактической записей.
  window.addEventListener?.('storage',({key,newValue})=>{
    if(key===null){local.clear();return}
    if(!local.has(key))return;
    if(newValue===null){local.delete(key);return}
    const day=current(),entry=load(key,day);
    if(entry.persistent&&entry.date===day.key&&JSON.stringify(entry.data)!==entry.raw)save(key,entry)
  });
  function mergeGuest(profile,guest){
    const day=current();
    // Без банка combine не может отличить старую звезду от неизвестной.
    if(day.groups.some(ids=>ids.length!==7)||day.ids.length!==size)throw Error('Недоступен банк Атласа');
    return combine(day,profile,guest)
  }
  return Object.freeze({daily,state,answer,mergeGuest})
})();
