// Автономная сборка для браузера. Пакет по выбору хранится только в private/.
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.resolve(__dirname,f),'utf8');
const pack=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):null;
if(pack&&(pack.app!=='bio-quiz-game-pack'||pack.v!==1||!pack.names?.guide||!pack.names?.cat))throw Error('Неверный пакет героев');
const target=path.join(__dirname,'../private',pack?'Нулевой сад.html':'Обсерватория.html');
fs.mkdirSync(path.dirname(target),{recursive:true});
const images={};
for(const room of ['hall','lab','garden','secret']){
  const image=fs.readFileSync(path.join(__dirname,'img',room+'.webp'));
  images[room]='data:image/webp;base64,'+image.toString('base64')
}
const safeJson=o=>JSON.stringify(o).replaceAll('<','\\u003c');
const page=read('index.html')
 .replace(' src="img/hall.webp"','')
 .replace('<link href="style.css" rel="stylesheet">',()=>'<style>'+read('style.css')+'</style>')
 .replace(/<script src="([\w.-]+)(?:\?v=\d+)?"><\/script>/g,(_,file)=>{
   let script=read(file);
   if(file==='rooms.js')script=script.replace(/^const Images=.*$/m,()=> 'const Images='+safeJson(images)+';');
   if(file==='cast.js'&&pack)script='window.EpisodePack='+safeJson(pack)+';\n'+script;
   return '<script>\n'+script+'\n</script>';
 });
fs.writeFileSync(target,page);
console.log(target,Buffer.byteLength(page),'bytes');
