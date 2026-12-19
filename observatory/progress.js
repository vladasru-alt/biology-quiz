// Хранилище одной главы. Личный и обычный варианты игры используют разные ключи.
function createProgress(onUpdate){
  'use strict';
  const suffix='.v1'+(window.EpisodePack?'.personal':'');
  const key='zero-garden.episode'+chapterId+suffix;
  const soundKey='zero-garden.audio'+suffix;
  const backupKey='zero-garden.backup'+(chapterId===1?'':chapterId)+suffix;
  const base=story?story.needs:{
    letter:[],shelf:['letter'],tube:['shelf'],gas:['letter'],
    seeds:['letter'],bud:['seeds'],lens:['bud'],scope:['tube','gas','lens'],
    console:['scope'],pond:['scope'],tree:['console']
  };
  const prerequisites={...base,side0:[],side1:['side0'],side2:['side1']};
  const prefix=chapterId===1?'w':chapterId===2?'a':chapterId===3?'p':'';
  const expanded=chapterId===1?!!window.WindStory:chapterId===2?!!window.AutumnStory:chapterId===3&&!!window.PostStory;
  const workshop={};
  // Сначала восстанавливаем прежнюю цепочку side0…side2, затем новые записи.
  // В зависимостях каждой главы префикс применяется только к новым ключам.
  if(expanded){
    const ids=keys=>keys.map(k=>k.startsWith('side')?k:prefix+k);
    const doors={lab:['notes','side0'],boiler:['sample'],core:['fuel']};
    const steps={intro:[],notes:['intro'],sample:['notes','side1'],chem:['sample'],
      fuel:['chem'],vent:['fuel','side2'],guard:['vent'],choice:['vent'],end:['choice'],
      kit:['intro'],enzyme:doors.lab,glow:doors.boiler,seal:doors.core,
      trust:['intro'],aux:['kit'],proof:['seal']};
    for(const [k,keys] of Object.entries(doors))workshop[prefix+k]=ids(keys);
    for(const [k,keys] of Object.entries(steps))prerequisites[prefix+k]=ids(keys);
  }
  const stars=new Set(adventure.questions.map(q=>q.id));
  const fresh=()=>({room:'hall',done:{},history:[],stars:[],attempts:0,epoch:''});
  const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const list=x=>Array.isArray(x)?x:[];
  const union=(a,b)=>[...new Set([...a,...b])];
  let persistent=true,recovered=false,sound=false;

  function parse(raw){
    try{return JSON.parse(raw)}catch{return null}
  }
  function clean(old){
    const s=fresh();
    if(!record(old))return s;
    if(typeof old.epoch==='string')s.epoch=old.epoch;
    const done=record(old.done)?old.done:{};
    const ids=union(list(old.history),Object.keys(done).filter(k=>done[k]===true))
      .filter(k=>typeof k==='string'&&Object.hasOwn(prerequisites,k));
    const unlocked=needs=>needs.every(k=>s.done[k]);
    for(const [id,needs] of Object.entries(prerequisites)){
      if(ids.includes(id)&&unlocked(needs))s.done[id]=true;
    }
    s.history=ids.filter(k=>s.done[k]);
    s.stars=union([],list(old.stars)).filter(k=>stars.has(k));
    if(Number.isSafeInteger(old.attempts)&&old.attempts>=0)s.attempts=old.attempts;
    const allowed=id=>typeof id==='string'&&Object.hasOwn(Rooms,id)&&id!=='annex'&&!Object.hasOwn(workshop,id)
      &&s.done[firstStep]&&(id!=='secret'||s.done[gateStep]);
    if(allowed(old.room))s.room=old.room;
    const inner=expanded&&typeof old.room==='string'&&Object.hasOwn(workshop,old.room);
    if((old.room==='annex'||inner)&&Rooms.annex){
      s.room=inner&&Rooms[old.room]&&unlocked(workshop[old.room])?old.room:'annex';
      s.returnRoom=allowed(old.returnRoom)?old.returnRoom:'hall';
    }
    return s;
  }
  function write(snapshot){
    const raw=JSON.stringify(snapshot);
    try{localStorage.setItem(key,raw)}catch{persistent=false;return}
    // Копию обновляем и при явном сбросе, чтобы не вернуть прежнюю игру.
    try{localStorage.setItem(backupKey,raw)}catch{ /* основная запись уже сохранена */ }
  }
  function valid(old,normalized){
    const sameList=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((id,i)=>id===b[i]);
    return record(old?.done)&&old.room===normalized.room
      &&sameList(old.history,normalized.history)&&sameList(old.stars,normalized.stars)
      &&Object.keys(old.done).length===normalized.history.length
      &&normalized.history.every(k=>old.done[k]===true);
  }
  function load(){
    const raw=localStorage.getItem(key);
    if(raw===null)return fresh();
    const old=parse(raw);
    const state=clean(old);
    if(valid(old,state))return state;
    const backup=parse(localStorage.getItem(backupKey));
    const copy=clean(backup);
    // Если сценарий расследования не загрузился, старая прогулка не умеет
    // прочесть новые этапы. Не записываем поверх них сокращённое прохождение.
    if(prefix&&!expanded&&[old,backup].some(x=>x?.done?.[prefix+'intro']===true||list(x?.history).includes(prefix+'intro'))){
      persistent=false;
      return record(old)?state:copy;
    }
    recovered=true;
    const restored=valid(backup,copy)&&(!record(old)||!old.epoch||state.epoch===copy.epoch)?copy:state;
    write(restored);
    return restored;
  }

  let state=fresh();
  try{
    const setting=localStorage.getItem(soundKey);
    sound=setting===null?parse(localStorage.getItem(key))?.audio===true:setting==='true';
    state=load();
    if(setting===null&&sound)saveSound(true);
  }catch{persistent=false}
  function saveSound(on){
    try{localStorage.setItem(soundKey,String(on))}catch{ /* звук доступен до закрытия страницы */ }
  }

  // Вкладки могут находиться в разных комнатах. Запоминаем место последнего перехода,
  // а открытия объединяем только в пределах одного прохождения.
  function sync(action){
    if(action==='reset'){
      delete state.returnRoom;
      Object.assign(state,fresh(),{epoch:Date.now()+'-'+Math.random()});
      if(persistent)write(state);
      return;
    }
    if(action==='miss')state.attempts++;
    if(!persistent)return;
    let latest;
    try{latest=load()}catch{persistent=false;return}
    if(!persistent)return;
    if(latest.epoch!==state.epoch){
      delete state.returnRoom;
      Object.assign(state,latest);
      queueMicrotask(()=>onUpdate(true));
      return;
    }
    const history=union(latest.history,state.history);
    const found=union(latest.stars,state.stars);
    const changed=history.length!==state.history.length||found.length!==state.stars.length;
    state.history=history;state.stars=found;
    Object.assign(state.done,latest.done);
    state.attempts=Math.max(state.attempts,latest.attempts+(action==='miss'?1:0));
    if(action||history.length!==latest.history.length||found.length!==latest.stars.length){
      const location=action==='travel'?state:latest;
      write({...state,room:location.room,returnRoom:location.returnRoom});
    }
    if(changed)onUpdate(false);
  }
  addEventListener('storage',event=>{if(event.key===key)sync()});
  addEventListener('pageshow',event=>{if(event.persisted)sync()});
  function sideCount(number){
    let snapshot=state;
    if(number!==chapterId){
      try{snapshot=parse(localStorage.getItem('zero-garden.episode'+number+suffix))}
      catch{return 0}
    }
    let count=0;
    while(count<3&&snapshot?.done?.['side'+count]===true)count++;
    return count
  }
  return {state,sideCount,sound,saveSound,save:(action='progress')=>sync(action),
    get recovered(){return recovered},get persistent(){return persistent}};
}
