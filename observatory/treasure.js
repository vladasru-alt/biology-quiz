// Общая коллекция игры и тренажёра. В каждом профиле хранится только его прогресс.
window.Trove=(()=>{
  'use strict';
  const prefix='zero-garden.trove.v1:',memory=new Map();
  const cost=Object.freeze({part:10,feed:5});
  const index=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
  const need=i=>index(i,12)?5+i%4:0;
  const number=(n,max=1e9,fallback=0)=>Number.isSafeInteger(n)?Math.min(max,Math.max(fallback,n)):fallback;
  const list=x=>Array.isArray(x)?x:[];
  const range=n=>Array.from({length:n},(_,i)=>i);
  const pets=range(16),artifacts=range(12),chapters=range(4);
  const question=id=>(typeof id==='string'||Number.isSafeInteger(id))&&/^[A-Za-z0-9_.:/-]{1,128}$/.test(id)?String(id):'';
  const user=()=>{try{return window.localStorage.getItem('bio_current_user')||''}catch{return ''}};
  const day=86400000,historyLimit=2048;
  function recentPayments(x){
    const now=Date.now(),entries=new Map();
    function add(id,time){
      const key=question(id);
      if(key&&Number.isSafeInteger(time)&&time>=0&&time<=now&&now-time<day)
        entries.set(key,Math.max(entries.get(key)??0,time));
    }
    // В старых сохранениях оставался только последний оплаченный вопрос.
    add(x.paid,x.paidAt);
    for(const row of list(x.payments).slice(-historyLimit)){
      if(entries.size===historyLimit)break;
      if(Array.isArray(row))add(row[0],row[1]);
    }
    return [...entries];
  }
  function normalize(raw,persistent){
    const x=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
    const built=artifacts.map(i=>list(x.built)[i]===true);
    const finished=chapters.map(i=>list(x.finished)[i]===true);
    const stars=chapters.map(i=>list(x.stars)[i]===true);
    const relics=chapters.map(i=>finished[i]&&stars[i]&&list(x.relics)[i]===true);
    const stages=pets.map(i=>i<4&&!finished[i]?-1:number(list(x.pets)[i],3,i<4?0:-1));
    const correct=number(x.correct);
    return {
      // Сохраняем метку, даже если между переносом и очисткой гостя был ещё один ответ.
      ...(typeof x.guestBatch==='string'?{guestBatch:x.guestBatch}:{}),
      bag:[...new Set(list(x.bag).filter(id=>typeof id==='string'&&/^[1-4][.][a-z0-9]{1,32}$/.test(id)))],
      dust:number(x.dust),crystals:number(x.crystals),correct,streak:number(x.streak,correct),
      companion:index(x.companion,16)&&stages[x.companion]>0?x.companion:-1,
      placed:[...new Set(list(x.placed).filter(i=>index(i,12)&&built[i]))].slice(-3),
      pets:stages,parts:artifacts.map(i=>built[i]?need(i):number(list(x.parts)[i],need(i))),
      built,charges:artifacts.map(i=>i<8&&built[i]?number(list(x.charges)[i],3):0),
      finished,stars,relics,crown:x.crown===true&&relics.every(Boolean),
      sinceEgg:number(x.sinceEgg,12),sincePart:number(x.sincePart,4),
      paid:question(x.paid),paidAt:number(x.paidAt,Number.MAX_SAFE_INTEGER),payments:recentPayments(x),persistent
    };
  }
  // Объединяем снимки, не выдавая награды заново через answer/finish.
  function mergeGuest(profile,guest,batch){
    const a=normalize(profile,true),b=normalize(guest,true);
    if(batch&&a.guestBatch===batch)return profile;
    const payments=new Map(a.payments);
    for(const [id,time] of b.payments)payments.set(id,Math.max(time,payments.get(id)||0));
    if(payments.size>historyLimit)throw Error('Не помещается список выданных наград');
    const last=a.paidAt>=b.paidAt?a:b;
    const union=field=>a[field].map((v,i)=>v||b[field][i]);
    const sum=field=>a[field].map((v,i)=>v+b[field][i]);
    const higher=field=>Math.max(a[field],b[field]);
    const joined=normalize({
      dust:a.dust+b.dust,crystals:a.crystals+b.crystals,correct:a.correct+b.correct,
      streak:higher('streak'),sinceEgg:higher('sinceEgg'),sincePart:higher('sincePart'),
      pets:a.pets.map((v,i)=>Math.max(v,b.pets[i])),
      companion:a.companion>=0?a.companion:b.companion,
      placed:[...new Set([...a.placed,...b.placed])].slice(0,3),
      bag:[...a.bag,...b.bag],built:union('built'),parts:sum('parts'),charges:sum('charges'),
      finished:union('finished'),stars:union('stars'),relics:union('relics'),crown:a.crown||b.crown,
      paid:last.paid,paidAt:last.paidAt,payments:[...payments],guestBatch:batch
    },true);
    delete joined.persistent;
    return joined;
  }
  function state(name=user()){
    const key=prefix+(typeof name==='string'?name:'');
    // После отказа записи приоритет у более свежей копии в памяти.
    if(memory.has(key))return normalize(memory.get(key),false);
    let raw;
    try{raw=window.localStorage.getItem(key)}
    catch{return normalize(null,false)}
    try{return normalize(JSON.parse(raw),true)}
    catch{return normalize(null,true)}
  }
  function change(name,act){
    if(typeof name!=='string')return false;
    const s=state(name);
    if(!act(s))return false;
    const key=prefix+name;
    // Если чтение запрещено, не затираем неизвестное сохранение пустым профилем.
    if(!s.persistent){memory.set(key,s);return true}
    delete s.persistent;
    try{
      const json=JSON.stringify(s);
      window.localStorage.setItem(key,json);
      if(window.localStorage.getItem(key)===json){memory.delete(key);return true}
    }catch{}
    memory.set(key,s);
    return true;
  }
  // В профиле храним только найденные предметы. Они не открывают двери и не меняют сюжет.
  function collect(ids,name=user()){
    return change(name,s=>{
      const old=s.bag.length;
      s.bag=[...new Set([...s.bag,...ids])];
      return s.bag.length!==old;
    });
  }
  const pick=arr=>arr[Math.floor(Math.random()*arr.length)];
  function roll(s,delayed){
    const step=s.streak%10;
    const chest=step===3?'bronze':step===5?'silver':step===0?'gold':'';
    const reward={dust:3+({bronze:2,silver:4,gold:8}[chest]||0),crystals:0,chest,
      egg:-1,artifact:-1,duplicate:false,streak:s.streak};
    const duplicate=()=>{reward.duplicate=true;reward.dust+=5};
    const boost=delayed?2:1;
    s.sinceEgg=Math.min(12,s.sinceEgg+1);
    s.sincePart=Math.min(4,s.sincePart+1);
    // Первые четыре вида открываются исключительно в финалах.
    const pool=pets.slice(4),missing=pool.filter(i=>s.pets[i]<0);
    const newEgg=s.correct===1||s.sinceEgg===12&&missing.length>0;
    if(newEgg||Math.random()<.045*boost){
      const i=pick(newEgg&&missing.length?missing:pool);
      if(s.pets[i]===-1){reward.egg=i;s.pets[i]=0;s.sinceEgg=0}
      else duplicate();
    }
    const open=artifacts.filter(i=>s.parts[i]<need(i));
    const newPart=s.correct===1||!!chest||s.sincePart===4&&open.length>0;
    if(newPart||Math.random()<.12*boost){
      // Трёх первых находок и пыли за серию из пяти хватит для сборки.
      const i=s.parts[0]<3?0:pick(newPart&&open.length?open:artifacts);
      if(s.parts[i]<need(i)){reward.artifact=i;s.parts[i]++;s.sincePart=0}
      else duplicate();
    }
    return reward;
  }
  function answer({user:name=user(),id,correct,corrected=false,delayed=false}={}){
    // В течение суток уже оплаченный вопрос на обеих страницах не влияет даже на серию.
    const key=question(id);
    if(!key||typeof correct!=='boolean')return null;
    let reward=null;
    change(name,s=>{
      if(s.payments.some(([id])=>id===key))return false;
      if(!correct){
        if(!s.streak)return false;
        if(s.charges[1]>0){
          s.charges[1]--;
          reward={dust:0,crystals:0,chest:'',egg:-1,artifact:-1,duplicate:false,streak:s.streak,saved:true};
        }else s.streak=0;
        return true;
      }
      // Лимит превышает весь банк. Не вытесняем действующие записи при переполнении.
      if(s.payments.length>=historyLimit)return false;
      s.paid=key;s.paidAt=Date.now();s.payments.push([key,s.paidAt]);
      s.streak++;s.correct++;
      reward=roll(s,delayed===true);
      if(corrected===true)reward.crystals++;
      s.dust+=reward.dust;s.crystals+=reward.crystals;
      s.charges=s.charges.map((v,i)=>i<8&&s.built[i]?Math.min(3,v+1):0);
      return true;
    });
    return reward;
  }
  function finish(chapter,name=user()){
    if(!Number.isInteger(chapter)||!index(chapter-1,4))return false;
    return change(name,s=>{
      const i=chapter-1;
      if(s.finished[i])return false;
      s.finished[i]=true;s.pets[i]=0;return true;
    });
  }
  function seven(chapter,name=user()){
    if(!Number.isInteger(chapter)||!index(chapter-1,4))return false;
    return change(name,s=>{
      if(s.stars[chapter-1])return false;
      s.stars[chapter-1]=true;return true;
    });
  }
  const action=(size,act)=>(i,name=user())=>index(i,size)&&change(name,s=>act(s,i));
  const forge=action(12,(s,i)=>{
    if(s.parts[i]>=need(i)||s.dust<cost.part)return false;
    s.dust-=cost.part;s.parts[i]++;return true;
  });
  const build=action(12,(s,i)=>{
    if(s.built[i]||s.parts[i]!==need(i))return false;
    s.built[i]=true;
    if(i<8)s.charges[i]=3;
    if(i===10)s.dust+=10;
    return true;
  });
  const hatch=action(16,(s,i)=>{
    if(s.pets[i]!==0)return false;
    s.pets[i]=1;return true;
  });
  const feed=action(16,(s,i)=>{
    if(s.pets[i]<1||s.pets[i]>=3)return false;
    if(s.crystals)s.crystals--;
    else if(s.dust>=cost.feed)s.dust-=cost.feed;
    else return false;
    s.pets[i]++;return true;
  });
  function equip(i,name=user()){
    return change(name,s=>{
      if(s.companion===i||i!==-1&&(!index(i,16)||s.pets[i]<1))return false;
      s.companion=i;return true;
    });
  }
  const use=action(8,(s,i)=>{
    if(!s.charges[i])return false;
    s.charges[i]--;return true;
  });
  const relic=action(4,(s,i)=>{
    if(s.relics[i]||!s.finished[i]||!s.stars[i])return false;
    s.relics[i]=true;return true;
  });
  function crown(name=user()){
    return change(name,s=>{
      if(s.crown||!s.relics.every(Boolean))return false;
      s.crown=true;return true;
    });
  }
  const place=action(12,(s,i)=>{
    if(!s.built[i])return false;
    if(s.placed.includes(i))s.placed=s.placed.filter(n=>n!==i);
    else s.placed=s.placed.concat(i).slice(-3);
    return true;
  });
  return Object.freeze({user,state,mergeGuest,collect,cost,need,answer,finish,seven,forge,build,hatch,feed,equip,use,relic,crown,place});
})();
