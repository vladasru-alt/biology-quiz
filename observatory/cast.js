// Пакеты героев тренажёра. Никакой разметки и исполняемого кода из файла.
window.Cast=(()=>{
 const key='zero-garden.cast.v1'+(window.EpisodePack?'.personal':'');
 const valid=t=>typeof t==='string'&&t.trim().length>0&&t.length<=400;
 function parse(p){
   if(p?.app!=='bio-quiz-game-pack'||p.v!==1||!valid(p.names?.guide)||!valid(p.names.cat))throw Error('pack');
   const names={};
   for(const k of ['guide','guideGen','guideAcc','guideDat','cat','catGen','catDat','catIns']){
     if(valid(p.names[k]))names[k]=p.names[k].trim().slice(0,40)
   }
   const out={app:p.app,v:1,names,title:valid(p.title)?p.title.slice(0,80):names.guide+' и '+names.cat,about:valid(p.about)?p.about:'',guide:{},cat:{}};
   out.terms={};
   for(const k of ['book','bookItem','lesson','lessonDone','light','sign'])if(valid(p.terms?.[k]))out.terms[k]=p.terms[k];
   for(const part of ['guide','cat']){
    for(const [k,v] of Object.entries(p[part]||{}).slice(0,300)){
      if(!/^[a-z][\w-]{0,40}$/.test(k))continue;
      if(valid(v))out[part][k]=v;
      else if(Array.isArray(v)&&v.length&&v.length<13&&v.every(valid))out[part][k]=v
    }
   }
   return out;
 }
 function read(k){
  try{return parse(JSON.parse(localStorage.getItem(k)))}catch{return null}
 }
 let pack=read(key);
 if(!pack&&window.EpisodePack){
   try{if(localStorage.getItem(key)!=='off')pack=parse(window.EpisodePack)}catch{pack=parse(window.EpisodePack)}
 }
 function set(p){
   pack=p?parse(p):null;
   try{if(pack)localStorage.setItem(key,JSON.stringify(pack));else localStorage.setItem(key,'off')}catch{return false}
   return true;
 }
 function text(str){
   if(!pack)return str;
   const n=pack.names,g=n.guide,c=n.cat;
   const endings={'Вега':g,'Вегу':n.guideAcc||g.replace(/а$/,'у').replace(/я$/,'ю'),'Веги':n.guideGen||g.replace(/([гкхжшчщ])а$/,'$1и').replace(/а$/,'ы').replace(/я$/,'и'),
   'Фосфор':c,'Фосфора':n.catGen||c+'а','Фосфору':n.catDat||c+'у','Фосфором':n.catIns||c+'ом'};
   return str.replace(/Вег[ауи]|Фосфор(?:ом|а|у)?/g,k=>endings[k])
 }
 function line(id){
   if(!pack||!id)return null;
   for(const who of ['guide','cat']){
     let value=pack[who][id];if(!value)continue;
     if(Array.isArray(value))value=value[Math.floor(Math.random()*value.length)];
     return pack.names[who]+' · '+value.replace(/\{(\w+)\}/g,(_,k)=>Object.hasOwn(pack.names,k)?pack.names[k]:'')
   }
 }
 function apply(root){
   if(!pack)return;
   const nodes=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
   while(nodes.nextNode()){
     const node=nodes.currentNode;
     if(!node.parentElement.closest('[data-cast]'))node.nodeValue=text(node.nodeValue);
   }
 }
 return {set,apply,line,text,current:()=>pack,fromQuiz:()=>window.EpisodePack||read('bio_game_pack')}
})();
