// node --test tools/guest-check.js — перенос наград в изолированном хранилище.
'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const bag='zero-garden.trove.v1:',sky='zero-garden.sky.v1:',ticket='zero-garden.transfer.v1';
const current='bio_current_user',player='Ученик';
function app(){
  const data=new Map([[current,player]]);
  const disk={
    getItem:k=>data.get(k)??null,
    setItem:(k,v)=>data.set(k,v),
    removeItem:k=>data.delete(k)
  };
  const w=vm.createContext({localStorage:disk,navigator:{}});
  w.window=w;
  for(const name of ['treasure','collection-data','sky-bank','sky-progress','guest']){
    const file=path.join(__dirname,'../observatory',name+'.js');
    vm.runInContext(fs.readFileSync(file,'utf8'),w,{filename:file});
  }
  return {w,disk,data,put:(key,x)=>data.set(key,JSON.stringify(x)),
    read:key=>JSON.parse(disk.getItem(key)),claim:()=>w.GardenGuest.claim(disk.getItem(current))};
}
test('Существующий профиль сохраняет спутника и стол, объединяет достижения и награды',async()=>{
  const {data,w,put,read,claim}=app(),now=Date.now()-1000;
  const keep=['zero-garden.claim.finish.1','zero-garden.episode1.v1','bio_user_'+player,'bio_session_'+player,bag+'Ещё один'];
  keep.forEach(k=>data.set(k,'unchanged'));
  const all=[true,true,true,true];
  put(bag+player,{dust:5,crystals:1,correct:8,streak:6,built:[true,true],parts:[5,6,3,2],charges:[1,2],
    placed:[1,0],companion:4,pets:[-1,-1,-1,-1,1,3],payments:[['old',now],['both',now-500]]});
  put(bag,{dust:17,crystals:2,correct:4,streak:2,built:[true,false,false,false,true],charges:[3,0,0,0,2],
    parts:[5,0,4,3,5],placed:[4,0],pets:[3,1,0,2,2,1,0],companion:0,
    finished:all,stars:all,relics:all,crown:true,paid:'new',paidAt:now,payments:[['both',now]]});
  assert.equal(await claim(),'moved');
  const s=read(bag+player);
  assert.deepEqual([s.dust,s.crystals,s.correct,s.streak],[22,3,12,6]);
  assert.deepEqual(s.placed,[1,0,4]);
  assert.deepEqual(s.pets.slice(0,7),[3,1,0,2,2,3,0]);
  assert.equal(s.companion,4);
  assert.deepEqual(s.parts.slice(0,5),[5,6,7,5,5]);
  assert.deepEqual(s.charges.slice(0,5),[3,2,0,0,2]);
  for(const key of ['finished','stars','relics'])assert.deepEqual(s[key],all);
  assert.equal(s.crown,true);
  assert.deepEqual(Object.fromEntries(s.payments),{new:now,both:now,old:now});
  for(const id of ['new','old','both'])assert.equal(w.Trove.answer({id,correct:true}),null);
  assert.equal(await claim(),'empty');
  data.set(current,'Другой');
  assert.equal(await claim(),'empty');
  assert.equal(data.has(bag+'Другой'),false);
  assert.deepEqual(read(bag+player),s);
  for(const k of keep)assert.equal(data.get(k),'unchanged');
  data.delete(current);
  w.Trove.answer({id:'another',correct:true});
  const extra=read(bag).dust;
  data.set(current,player);
  assert.equal(await claim(),'moved');
  assert.equal(read(bag+player).dust,22+extra);
});
test('Атлас объединяет разные звёзды, Комету и историю завершённых дней',async()=>{
  const {w,data,claim,put,read}=app();
  const daily=w.SkyProgress.daily(),ids=daily.questions.map(q=>q.id);
  const route=w.SkyBank.routes[0].map(q=>q.id);
  const day=Date.parse(daily.key)/86400000;
  put(sky,{date:daily.key,today:ids.slice(2),stars:[route.slice(2)],history:[day-1,day-2]});
  put(sky+player,{date:daily.key,today:ids.slice(0,3),stars:[route.slice(0,3)],history:[day-2,day-3]});
  assert.equal(await claim(),'moved');
  assert.deepEqual(read(sky+player).stars[0],Array.from(route));
  assert.deepEqual(read(sky+player).history,[day-3,day-2,day-1,day]);
  assert.equal(w.SkyProgress.state().streak,4);
  assert.equal(data.has(sky)||data.has(bag+player)||data.has(ticket),false);
});
for(const fault of ['запрет записи','тихий отказ','сбой записи Атласа','сбой удаления гостя']){
  test(fault+' — возобновление только для того же ученика и без удвоения',async()=>{
    const {w,data,claim,put,read,disk}=app(),normal={...disk};
    put(bag,{dust:9});put(bag+player,{dust:7});
    put(sky,{stars:[[w.SkyBank.routes[0][0].id]]});
    disk.setItem=(k,v)=>{
      if(k===bag+player&&fault==='тихий отказ')return;
      if(k===bag+player&&fault==='запрет записи'||k===sky+player&&fault==='сбой записи Атласа')throw Error('quota');
      normal.setItem(k,v);
    };
    if(fault==='сбой удаления гостя')disk.removeItem=()=>{throw Error('quota')};
    assert.equal(await claim(),'failed');
    assert.ok(data.has(ticket)&&data.has(bag)&&data.has(sky));
    Object.assign(disk,normal);
    data.set(current,'Второй');
    assert.equal(await claim(),'other');
    assert.equal(data.has(bag+'Второй'),false);
    data.set(current,player);
    const extra=w.Trove.answer({id:'after-failure',correct:true}).dust;
    assert.equal(await claim(),'moved');
    assert.equal(read(bag+player).dust,16+extra);
    assert.equal(read(sky+player).stars[0].length,1);
    assert.ok(!data.has(bag)&&!data.has(sky)&&!data.has(ticket));
  });
}
test('Ошибка чтения, повреждённые данные или чужое имя не меняют сохранения',async()=>{
  const {w,data,claim,put,disk}=app();
  put(bag,{dust:4});put(bag+player,{dust:6});
  const before=new Map(data);
  assert.equal(await w.GardenGuest.claim('Другой'),'changed');
  const get=disk.getItem;
  disk.getItem=k=>{if(k===bag+player)throw Error('disabled');return get(k)};
  assert.equal(await claim(),'failed');
  disk.getItem=get;
  assert.deepEqual(data,before);
  for(const k of [bag,bag+player,sky,sky+player]){
    put(sky,{stars:[]});
    const original=data.get(k);
    data.set(k,'{');
    const copy=new Map(data);
    assert.equal(await claim(),'failed');
    assert.deepEqual(data,copy);
    if(original===undefined)data.delete(k);else data.set(k,original);
  }
});
test('Сумка включает каждый сюжетный предмет и все четыре сувенира ровно один раз',async()=>{
  const {w,claim,read}=app(),ids=[];
  const source=file=>fs.readFileSync(path.join(__dirname,'../observatory',file+'.js'),'utf8');
  const trips=[...source('side').matchAll(/item:\['([^']+)'/g)];
  ['adventure','dawn','express','island'].forEach((file,i)=>{
    const block=source(file).split(i?' items:[':'story?story.items:[')[1].split(i?'\n ],':'\n];')[0];
    const items=Object.fromEntries([...block.matchAll(/\['(\w+)','\w+','([^']+)'/g)].map(m=>[m[1],m[2]]));
    items.side2=trips[i][1];
    assert.deepEqual({...w.GardenCollection.bag[i]},items);
    for(const id of Object.keys(items))ids.push((i+1)+'.'+id);
  });
  w.Trove.collect(ids.slice(0,3),player);
  w.Trove.collect(ids,'');
  assert.equal(await claim(),'moved');
  assert.deepEqual(read(bag+player).bag,ids);
  assert.equal(ids.length,41);
});
