// Запуск из любой папки проекта: node observatory/make-sky.cjs [--check]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const {QUIZ,TOPICS}=new Function(read('../quiz-data.js')+'\nreturn {QUIZ,TOPICS}')();
const source=new Map([...Object.values(QUIZ).flatMap(ch=>ch.questions),...TOPICS.t1.questions].map(q=>[q.id,q]));
const used=[read('README.md').split('## Учебный материал')[1],...['bank','daybank','railbank','tidebank'].map(s=>read(s+'.js'))];
const ids=new Set(used.join('\n').match(/(?:t1|ch\d+)-\d+/g));
const routes=JSON.parse(read('sky-routes.json')),pool=JSON.parse(read('sky-daily.json'));
assert.equal(routes.length,8);
assert.equal(pool.length,60);
function question({id,title,hint}){
  assert(!ids.has(id),'Повтор ID '+id);ids.add(id);
  const task=source.get(id);
  assert(task?.type==='single'&&!task.fig&&!task.pre,id);
  const {q,options,correct,why,whyWrong}=task;
  assert(q&&title&&hint&&why&&new Set(options).size===4&&options[correct],id);
  return {id,title,hint,q,options,correct,why,whyWrong}
}
const sky={routes:routes.map((route,i)=>{
  assert.equal(route.length,7);
  const prefix=['ch4','ch9','ch7','ch7','ch8','ch8','ch10','ch10'][i];
  assert(route.every(r=>r.id.startsWith(prefix+'-')),prefix);
  return route.map(question)
}),pool:pool.map(question)};
const out='// Собрано make-sky.cjs из quiz-data.js и маршрутов.\nwindow.SkyBank='+JSON.stringify(sky,null,1)+';\n';
if(process.argv.includes('--check'))assert.equal(read('sky-bank.js'),out,'Пересоберите задания атласа');
else fs.writeFileSync(path.join(__dirname,'sky-bank.js'),out);
console.log('8 × 7 звёзд и 60 вопросов дня. Все 116 ID уникальны, без пересечений с сюжетом и первыми созвездиями.');
