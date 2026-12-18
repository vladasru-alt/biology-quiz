// Вход в тренажёр. Личные данные и сюжетные сохранения сюда не входят.
window.GardenGuest=(()=>{
  'use strict';
  const trove='zero-garden.trove.v1:', sky='zero-garden.sky.v1:';
  const pending='zero-garden.transfer.v1';
  function read(raw,key){
    if(raw===null)return null;
    const data=JSON.parse(raw);
    if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Повреждена коллекция');
    // Не сбрасываем испорченный инвентарь в пустой при нормализации.
    const lists=key===trove?['parts','built','charges','pets','placed','bag','finished','stars','relics','payments']
      :key===sky?['stars','today','history']:[];
    if(lists.some(k=>k in data&&!Array.isArray(data[k])))throw Error('Повреждены списки находок');
    return data;
  }
  function available(){
    try{return [trove,sky,pending].some(key=>localStorage.getItem(key)!==null)}
    catch{return false}
  }
  // Повтор после сбоя должен достаться тому же профилю и не прибавлять ресурсы дважды.
  function transfer(name){
    const store=window.localStorage;
    const get=key=>store.getItem(key);
    if(!name||name!==window.Trove?.user())return 'changed';
    const prior=get(pending),ticket=read(prior);
    if(ticket&&ticket.name!==name)return 'other';
    // Сначала объединяем звёзды. Ресурсы с накопительным счётчиком пишем последними.
    const sources=[sky,trove].map(key=>({key,raw:get(key),target:get(key+name)}))
      .filter(row=>row.raw!==null);
    if(!sources.length){
      if(ticket)store.removeItem(pending);
      return ticket?'moved':'empty';
    }
    if(!Trove.state('').persistent||!Trove.state(name).persistent)return 'failed';
    const id=ticket?.id||window.crypto?.randomUUID?.()||Date.now()+'-'+Math.random();
    // Проверяем обе пары до первой записи. Банк Атласа нужен и для текущей Кометы.
    for(const row of sources){
      const profile=read(row.target,row.key),guest=read(row.raw,row.key);
      if(row.key===trove){
        if(ticket&&profile?.guestBatch===id&&ticket.source!==row.raw)return 'failed';
        row.next=JSON.stringify(Trove.mergeGuest(profile,guest,id));
      }else row.next=JSON.stringify(window.SkyProgress.mergeGuest(profile,guest));
    }
    const journal=JSON.stringify({name,id,source:sources.find(r=>r.key===trove)?.raw??null});
    function unchanged(){
      return Trove.user()===name&&get(pending)===journal&&sources.every(r=>get(r.key)===r.raw);
    }
    if(get(pending)!==prior||Trove.user()!==name)return 'changed';
    if(prior!==journal)store.setItem(pending,journal);
    for(const r of sources){
      if(!unchanged()||get(r.key+name)!==r.target)return 'failed';
      if(r.target!==r.next)store.setItem(r.key+name,r.next);
      if(get(r.key+name)!==r.next)return 'failed';
    }
    // Гостевые записи удаляем только после чтения и сверки записанного результата.
    if(!unchanged()||sources.some(r=>get(r.key+name)!==r.next))return 'failed';
    for(const r of sources){
      if(get(pending)!==journal||get(r.key)!==r.raw)return 'failed';
      store.removeItem(r.key);
      if(get(r.key)!==null)return 'failed';
    }
    store.removeItem(pending);
    return 'moved';
  }
  async function claim(name){
    if(!available())return 'empty';
    try{
      // Два одновременных входа в соседних вкладках читают гостя по очереди.
      if(navigator.locks?.request)return await navigator.locks.request(pending,()=>transfer(name));
      return transfer(name);
    }catch{return 'failed'}
  }
  return Object.freeze({claim,available});
})();
