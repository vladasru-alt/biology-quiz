// Из biology-quiz запускайте node --test tools/post-check.js
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=name=>fs.readFileSync(path.resolve(__dirname,'../observatory',name),'utf8');
const key='zero-garden.episode3.v1',backup='zero-garden.backup3.v1';
const pathIds='pintro pnotes side0 side1 psample pchem pfuel side2 pvent pchoice pend'.split(' ');
const names=['annex','plab','pboiler','pcore'];
function load(history=[],room='annex',skip){
 const stored=new Map([[key,JSON.stringify({room,returnRoom:'hall',stars:[],attempts:0,epoch:'',history,
   done:Object.fromEntries(history.map(id=>[id,true]))})]]);
 const app=vm.createContext({chapterId:3,firstStep:'ticket',gateStep:'route',story:{needs:{ticket:[]}},adventure:{questions:[]},
   Rooms:{hall:{}},Images:{},localStorage:{getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,v)},addEventListener(){}});
 app.window=app;
 for(const f of ['mailvalley','investigation','post-tasks','post-story','progress']){
   if(f!==skip)vm.runInContext(source(f+'.js'),app,{filename:f+'.js'})
 }
 app.PostStory?.install(app.Rooms,app.Images);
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
 const art=source('post-story.js').match(/img\/post-[a-z]+\.webp/g);
 assert.equal(new Set(art).size,8);
 for(const a of art)assert.equal(source(a).slice(0,4),'RIFF')
});
test('Прежняя цепочка и каждый этап почтового рейса восстанавливаются без потерь',()=>{
 for(const ids of [[],['side0'],['side0','side1'],['side0','side1','side2'],...pathIds.map((_,i)=>pathIds.slice(0,i+1))]){
   const {t}=load(ids);
   assert.deepEqual([...t.state.history],ids);
   assert.equal(t.sideCount(3),ids.filter(k=>k.startsWith('side')).length);
   assert.equal(t.recovered,false)
 }
});
test('Ранний вход в узел связи и чужие записи из двух других историй отвергаются',()=>{
 const {t}=load(['pintro','wintro','wguard','aintro','aaux','pend','pseal','pproof','pvent'],'pcore');
 assert.deepEqual([...t.state.history],['pintro']);assert.equal(t.state.room,'annex')
});
test('При недоступном модуле прогресс на диске не стирается',()=>{
 for(const module of ['post-tasks','post-story','investigation']){
   const {stored,t}=load(pathIds,'pcore',module),before=stored.get(key);
   assert(!t.persistent);t.save('travel');assert.equal(stored.get(key),before);
   assert.equal(stored.has(backup),false)
 }
});
test('Обе развязки меняют вход в почтовый вагон, при перезапуске возвращается ночное освещение',()=>{
 const {app}=load(),place={};
 for(const [d,img] of [[{pend:true,pchoice:true},'dawn'],[{pend:true,pchoice:true,pguard:true},'night'],[{},'hall']]){
   app.PostStory.update('annex',d,app.Rooms,app.Images,place);
   assert.equal(place.src,'img/post-'+img+'.webp');
   assert.equal(app.Rooms.pcore.points[4][0],d.pchoice?'pend':'pchoice')
 }
});
test('Двенадцать учебных заданий имеют разные коды, подсказки и разборы',()=>{
 const {app}=load();
 const bank=new Function(source('../quiz-data.js')+';return QUIZ.ch8.questions')();
 const ids=new Set(bank.map(q=>q.id));
 const tasks=[...app.mailInfo[0],...Object.values(app.PostTasks)];
 assert.equal(new Set(tasks.map(t=>t.id)).size,12);
 for(const t of tasks)assert(t.hint&&t.why&&(ids.has(t.id)||t.id.startsWith('scene:3:')),t.id)
});
test('Новый маршрут допускает старые штемпели, но финал требует всех новых шагов',()=>{
 const old=['side0','side1','side2'];
 for(let i=0;i<=old.length;i++){
   const {app,t}=load(old.slice(0,i));
   const route=app.PostStory.create({s:t.state});
   assert.equal(route.target(),'pnotes');
   Object.assign(t.state.done,{pintro:true,pnotes:true});
   assert.equal(route.target(),i?'plab':'side0');
   if(i>=2){t.state.room='plab';assert.equal(route.target(),'psample')}
   if(i===3){
     Object.assign(t.state.done,{psample:true,pchem:true,pfuel:true});
     t.state.room='pcore';assert.equal(route.target(),'pvent');
     assert.equal(route.model('side2').id,'ch8-037')
   }
 }
});
test('Для каждой из двух развязок сохраняются тайники, помощник и четыре поручения',()=>{
 for(const branch of [[],['pguard']]){
   const history=[...pathIds.slice(0,-2),'ptrust','pkit','paux','penzyme','pglow','pseal','pproof',...branch,'pchoice','pend'];
   const {app,t}=load(history,'pcore');
   const route=app.PostStory.create({s:t.state});
   assert.deepEqual([...t.state.history],history);
   assert.equal(route.task()[0],branch.length?'Огни маяка':'Первый рейс');
   assert.equal(route.count(),4)
 }
});
