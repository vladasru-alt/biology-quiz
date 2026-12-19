// Из biology-quiz запускайте node --test tools/wind-check.js
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const {test}=require('node:test');
const key='zero-garden.episode1.v1',backup='zero-garden.backup.v1';
const script=new vm.Script(fs.readFileSync(path.join(__dirname,'../observatory/progress.js'),'utf8'));
const roomNames=['hall','lab','garden','secret','annex','wlab','wboiler','wcore'];
const plain=obj=>JSON.parse(JSON.stringify(obj));
function sample(n){
 const history=['side0','side1','side2'].slice(0,n);
 const raw=JSON.stringify({room:'annex',returnRoom:'hall',history,
   done:Object.fromEntries(history.map(k=>[k,true])),stars:[],attempts:0,epoch:''});
 return new Map([[key,raw],[backup,raw]]);
}
const sampleFull=(room='wcore')=>{
 const history='letter shelf tube gas seeds bud lens scope console pond tree wintro wnotes side0 wkit wsample side1 wenzyme wchem wfuel wglow side2 wvent wseal wchoice wend'.split(' ');
 return {history,done:Object.fromEntries(history.map(k=>[k,true])),epoch:'abc',room,returnRoom:'secret',stars:['a','b'],attempts:2};
};
function tab(data,{personal=false,readable=true,writable=true,wind=true}={}){
 const events={},updates=[];
 const localStorage={
   getItem:k=>{if(!readable)throw Error('denied');return data.get(k)??null},
   setItem:(k,v)=>{if(!writable)throw Error('quota');data.set(k,v)}
 };
 const w=vm.createContext({
   chapterId:1,story:undefined,WindStory:wind?{}:null,EpisodePack:personal?{}:null,localStorage,queueMicrotask,
   firstStep:'letter',gateStep:'scope',Rooms:Object.fromEntries(roomNames.map(k=>[k,{}])),
   adventure:{questions:[{id:'a'},{id:'b'}]},addEventListener:(k,v)=>events[k]=v
 });
 w.window=w;
 script.runInContext(w);
 const t=w.createProgress(v=>updates.push(v));
 const mark=k=>{t.state.done[k]=true;t.state.history.push(k);t.save()};
 const travel=room=>{t.state.room=room;t.save('travel')};
 return {t,events,updates,mark,travel};
}
test('Сохранения прежних трёх опытов не переписываются и не теряют прогресс',()=>{
 for(const n of [1,2,3]){
   const data=sample(n),initial=new Map(data);
   const {t}=tab(data);
   assert(!t.recovered&&t.persistent);
   assert.equal(t.sideCount(1),n);
   assert.deepEqual(plain(t.state),JSON.parse(initial.get(key)));
   assert.deepEqual(data,initial);
 }
});
test('Сюжет, звёзды, подвиги и возврат к прошлой комнате не теряются при восстановлении любого зала',()=>{
 for(const room of ['annex','wlab','wboiler','wcore']){
   const state=sampleFull(room);
   const data=new Map([[key,JSON.stringify(state)]]);
   const {t}=tab(data);
   assert.deepEqual(plain(t.state),state);
   assert.equal(t.sideCount(1),3);
   assert(!t.recovered);
   t.save('miss');
   assert.equal(JSON.parse(data.get(backup)).attempts,3);
   assert.equal(data.get(key),data.get(backup));
   data.set(key,'{broken');
   const restored=tab(data).t;
   assert(restored.recovered);
   assert.deepEqual(plain(restored.state),{...state,attempts:3});
   assert.equal(data.get(key),data.get(backup));
 }
});
test('Повреждённые данные не переносят в закрытый зал и не открывают финал или недоступную награду',()=>{
 const state={room:'wcore',history:['wintro','wseal','wfuel','wend','wproof','bad','wguard','wintro'],done:{},stars:['a','invalid','a']};
 const data=new Map([[key,JSON.stringify(state)]]);
 const {t}=tab(data);
 assert(t.recovered);
 assert.equal(t.state.room,'annex');
 assert.deepEqual(plain(t.state.history),['wintro']);
 assert.deepEqual(plain(t.state.stars),['a']);
});
test('Две вкладки суммируют находки, удерживают место последнего перехода и учитывают перезапуск',async()=>{
 const data=sample(1),left=tab(data),right=tab(data);
 left.mark('wintro');left.mark('wnotes');left.travel('wlab');
 right.mark('wkit');
 left.events.storage({key});
 assert(left.t.state.done.wkit);
 assert(right.t.state.done.wnotes);
 assert.equal(right.t.state.room,'annex');
 assert.equal(tab(data).t.state.room,'wlab');
 left.mark('side1');left.mark('wsample');left.travel('wboiler');
 right.events.pageshow({persisted:true});
 assert(right.t.state.done.wsample);
 right.t.save('reset');
 left.mark('wglow');
 await new Promise(resolve=>queueMicrotask(resolve));
 assert.equal(left.t.state.room,'hall');
 assert.equal(left.t.state.returnRoom,undefined);
 assert.equal(left.updates.at(-1),true);
 assert.deepEqual(plain(tab(data).t.state.history),[]);
 assert.equal(data.get(key),data.get(backup));
});
test('Личная версия изолирована от публичного сюжета',()=>{
 const data=sample(3),initial=new Map(data);
 const {t,mark}=tab(data,{personal:true});
 assert.equal(t.sideCount(1),0);
 mark('wintro');mark('wnotes');
 assert.equal(data.get(key),initial.get(key));
 assert.equal(data.get(backup),initial.get(backup));
 assert.equal(tab(data,{personal:true}).t.state.done.wnotes,true);
 assert.equal(tab(data).t.state.done.wnotes,undefined);
});
test('При отказе доступа или записи прогресс сохраняется в памяти текущей вкладки',()=>{
 for(const limits of [{readable:false},{writable:false}]){
   const data=sample(2),initial=new Map(data),{t,mark}=tab(data,limits);
   mark('wintro');mark('wnotes');
   assert.equal(t.persistent,false);
   assert.deepEqual(data,initial);
   assert(t.state.done.wnotes);
 }
});
test('При отказе модуля сюжета не перезаписываются расширенные записи',()=>{
 const source=sampleFull(),data=new Map([[key,JSON.stringify(source)],[backup,JSON.stringify(source)]]),before=new Map(data);
 const {t,travel}=tab(data,{wind:false});
 assert(!t.persistent);
 travel('hall');
 assert.deepEqual(data,before);
 assert.deepEqual(plain(tab(data).t.state),source);
});
test('Сюжет использует исходные вопросы и содержит четыре проходимых зала',()=>{
 const base=path.join(__dirname,'..');
 const read=file=>fs.readFileSync(path.join(base,file),'utf8');
 const ctx=vm.createContext({});
 ctx.window=ctx;
 for(const name of ['windleaf','wind-tasks','wind-chem','investigation','wind-story']){
   vm.runInContext(read('observatory/'+name+'.js'),ctx);
 }
 const bank=new Function(read('quiz-data.js')+';return QUIZ')();
 const lookup=new Set(Object.values(bank).flatMap(c=>c.questions.map(q=>q.id)));
 const tasks=[...ctx.windInfo[0],...Object.values(ctx.WindTasks),ctx.WindChem.chem];
 assert.equal(new Set(tasks.map(t=>t.id)).size,10);
 for(const t of tasks)assert.ok(lookup.has(t.id)&&t.hint&&t.why,t.id);
 const table={},imgs={};
 ctx.WindStory.install(table,imgs);
 assert.deepEqual(Object.keys(table),['annex','wlab','wboiler','wcore']);
 const exits={annex:'hall',wlab:'annex',wboiler:'wlab',wcore:'wboiler'};
 for(const key of Object.keys(table)){
   assert(fs.existsSync(path.join(base,'observatory',imgs[key])));
   const ids=table[key].points.map(p=>p[0]);
   assert.equal(ids.length,new Set(ids).size);
   assert.equal(ids[0],exits[key]);
 }
});
