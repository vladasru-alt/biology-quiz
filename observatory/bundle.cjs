// Автономная сборка для браузера. Пакет по выбору хранится только в private/.
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.resolve(__dirname,f),'utf8');
const pack=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):null;
if(pack&&(pack.app!=='bio-quiz-game-pack'||pack.v!==1||!pack.names?.guide||!pack.names?.cat))throw Error('Неверный пакет героев');
const target=path.join(__dirname,'../private',pack?'Нулевой сад.html':'Обсерватория.html');
fs.mkdirSync(path.dirname(target),{recursive:true});
// Файлы рисунков перечислены один раз в rooms.js. В автономной версии подставляем их содержимое.
const inlineImages=script=>script.replace(/'img\/([a-z]+\.webp)'/g,(_,file)=>{
  const data=fs.readFileSync(path.join(__dirname,'img',file));
  return "'data:image/webp;base64,"+data.toString('base64')+"'"
});
const safeJson=o=>JSON.stringify(o).replaceAll('<','\\u003c');
const page=read('index.html')
 .replace(/<link href="style[.]css[?]v=\d+" rel="stylesheet">/,()=>'<style>'+read('style.css')+'</style>')
 .replace(/<script src="([\w.-]+)(?:\?v=\d+)?"><\/script>/g,(_,file)=>{
   let script=read(file);
   if(file==='rooms.js')script=inlineImages(script);
   if(file==='cast.js'&&pack)script='window.EpisodePack='+safeJson(pack)+';\n'+script;
   return '<script>\n'+script+'\n</script>';
 });
fs.writeFileSync(target,page);
console.log(target,Buffer.byteLength(page),'bytes');
