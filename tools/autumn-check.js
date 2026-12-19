// Из biology-quiz запускайте node --test tools/autumn-check.js
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=name=>fs.readFileSync(path.resolve(__dirname,'../observatory',name),'utf8');
const key='zero-garden.episode2.v1',backup='zero-garden.backup2.v1';
const pathIds='aintro anotes side0 side1 asample achem afuel side2 avent achoice aend'.split(' ');
const names=['annex','alab','aboiler','acore'];
function load(history=[],room='annex',skip){
 const stored=new Map([[key,JSON.stringify({room,returnRoom:'hall',stars:[],attempts:0,epoch:'',history,
   done:Object.fromEntries(history.map(id=>[id,true]))})]]);
 const app=vm.createContext({chapterId:2,firstStep:'bird',gateStep:'dial',story:{needs:{bird:[]}},adventure:{questions:[]},
   Rooms:{hall:{}},Images:{},localStorage:{getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,v)},addEventListener(){}});
 app.window=app;
 for(const f of ['windleaf','investigation','autumn-tasks','autumn-story','progress']){
   if(f!==skip)vm.runInContext(source(f+'.js'),app,{filename:f+'.js'})
 }
 app.AutumnStory?.install(app.Rooms,app.Images);
 return {app,stored,t:app.createProgress(()=>{})}
}
test('В четырёх залах есть пути назад, восемь картинок доступны',()=>{
 const {app}=load();
 for(const [i,name] of names.entries()){
   const room=app.Rooms[name];
   assert.equal(room.points[0][0],names[i-1]||'hall');
   assert.equal(new Set(room.points.map(p=>p[0])).size,5);
   if(i<3)assert(room.points.some(p=>p[0]===names[i+1]))
 }
 const art=source('autumn-story.js').match(/img\/autumn-[a-z]+\.webp/g);
 assert.equal(new Set(art).size,8);
 for(const a of art)assert.equal(source(a).slice(0,4),'RIFF')
});
test('Прежняя цепочка и каждый этап теплицы восстанавливаются без потерь',()=>{
 for(const ids of [[],['side0'],['side0','side1'],['side0','side1','side2'],...pathIds.map((_,i)=>pathIds.slice(0,i+1))]){
   const {t}=load(ids);
   assert.deepEqual([...t.state.history],ids);
   assert.equal(t.sideCount(2),ids.filter(k=>k.startsWith('side')).length);
   assert.equal(t.recovered,false)
 }
});
test('Ранний вход в башню и чужие записи из ветра отвергаются',()=>{
 const {t}=load(['aintro','wintro','wguard','aend','aseal','aproof','avent'],'acore');
 assert.deepEqual([...t.state.history],['aintro']);assert.equal(t.state.room,'annex')
});
test('При недоступном модуле прогресс на диске не стирается',()=>{
 for(const module of ['autumn-tasks','autumn-story','investigation']){
   const {stored,t}=load(pathIds,'acore',module),before=stored.get(key);
   assert(!t.persistent);t.save('travel');assert.equal(stored.get(key),before);
   assert.equal(stored.has(backup),false)
 }
});
test('Обе развязки меняют вход в теплицу, при перезапуске возвращается ночное освещение',()=>{
 const {app}=load(),place={};
 for(const [d,img] of [[{aend:true,achoice:true},'dawn'],[{aend:true,achoice:true,aguard:true},'night'],[{},'hall']]){
   app.AutumnStory.update('annex',d,app.Rooms,app.Images,place);
   assert.equal(place.src,'img/autumn-'+img+'.webp');
   assert.equal(app.Rooms.acore.points[4][0],d.achoice?'aend':'achoice')
 }
});
test('Двенадцать учебных заданий имеют разные коды, подсказки и разборы',()=>{
 const {app}=load();
 const bank=new Function(source('../quiz-data.js')+';return QUIZ.ch7.questions')();
 const ids=new Set(bank.map(q=>q.id));
 const tasks=[...app.windInfo[1],...Object.values(app.AutumnTasks)];
 assert.equal(new Set(tasks.map(t=>t.id)).size,12);
 for(const t of tasks)assert(t.hint&&t.why&&(ids.has(t.id)||t.id.startsWith('scene:2:')),t.id)
});
