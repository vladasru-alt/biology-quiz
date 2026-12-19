// Координаты в мире 480 × 270. На узком экране камера следует за Вегой.
const Rooms = story?story.rooms:{
 hall: {name:'Звёздный зал', sym:'telescope', points:[
  ['lab','Лаборатория',48,128],['letter','Письмо',126,146],
  ['scope','Телескоп',242,105],['chair','Кресло',339,154],['garden','Оранжерея',431,135]
 ]},
 lab: {name:'Лаборатория',sym:'flask',points:[
  ['hall','Звёздный зал',48,118],['shelf','Реактивы',129,102],
  ['tube','Термостат',237,119],['gas','Газосборник',403,115]
 ]},
 garden:{name:'Оранжерея',sym:'leaf',points:[
  ['hall','Звёздный зал',42,138],['seeds','Проростки',124,140],
  ['bud','Лунный бутон',240,106],['lens','Микроскоп',398,148]
 ]},
 secret:{name:'Сад под куполом',sym:'stars',points:[
  ['hall','Звёздный зал',66,136],['console','Передатчик',119,151],
  ['tree','Древо света',240,119],['pond','Пруд',406,182]
 ]}
};
const Images=TIDE?{hall:'img/pier.webp',lab:'img/grove.webp',garden:'img/lagoon.webp',secret:'img/beacon.webp'}:TRAIN?{hall:'img/station.webp',lab:'img/bakery.webp',garden:'img/buffet.webp',secret:'img/engine.webp'}:DAY?{hall:'img/dial.webp',lab:'img/prism.webp',garden:'img/spring.webp',secret:'img/summit.webp'}:{hall:'img/hall.webp',lab:'img/lab.webp',garden:'img/garden.webp',secret:'img/secret.webp'};
const trip=window.SideTrip?.[chapterId-1];
if(trip){
  Images.annex=trip.img;
  Rooms.annex={name:trip.name,sym:trip.sym,points:[
    ['hall','Выход',...trip.door],
    ...trip.steps.map(({spot},i)=>['side'+i,spot,...trip.points[i]])
  ]};
}
const expedition=chapterId===1?window.WindStory:chapterId===2?window.AutumnStory:chapterId===3?window.PostStory:null;
if(trip&&expedition)expedition.install(Rooms,Images);
const islandPanorama='img/haven.webp';
const railPanorama='img/valley.webp';
function makeWorld(interact,talk){
  const el=id=>document.getElementById(id), view=el('view'),world=el('world'), layer=el('actors').getContext('2d');
  const min=Math.min,max=Math.max,clamp=(v,l,r)=>max(l,min(r,v));
  const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let initial=true,important=0,lit=false,sceneState=null;
  let room='hall', scale, offset=0, range=0, followed=true, dest=null, pan=null, drag=null, reduced=quiet;
  const hero={x:212,y:222,d:'front'},cat={x:246,y:223,d:'front'};
  const pressed=new Set(),keys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD'];
  const cabinetOpen=()=>el('collectionCabinet')?.open;
  function position(px){
    offset=clamp(px,0,range);
    world.style.transform=`translate3d(${-Math.round(offset)}px,0,0)`;
    el('left').hidden=offset<2;
    el('right').hidden=range-offset<2;
    const x=important*scale-offset;
    el('left').classList.toggle('hot',!!important&&x<22);
    el('right').classList.toggle('hot',!!important&&x>view.clientWidth-22);
  }
  function middle(x){return clamp(x*scale-view.clientWidth/2,0,range)}
  function resize(){
    // Нижняя точка кнопки кота — (244 + 2 − 9) / 270 высоты сцены плюс половина кнопки.
    // Учитываем высоту задания с переносами строк и безопасные поля экрана.
    const available=el('controls').getBoundingClientRect().top-view.getBoundingClientRect().top;
    const h=max(1,min(view.clientHeight,Math.floor((available-25)*270/237),Math.floor(available/.93)));
    const w=view.clientWidth,ww=max(w,min(w*2.93,Math.round(h*16/9)));
    world.style.width=ww+'px';world.style.height=h+'px';
    scale=ww/480;range=ww-w;
    position(middle(initial?opening():hero.x));pan=null;
  }
  function opening(){if(story)return Math.min(240,point(firstStep)[2]+view.clientWidth/scale*.23);return Math.min(240,180+Math.max(0,view.clientWidth/scale-180)*.32)}
  function change(name,focus,from){
    room=name;initial=room==='hall'&&!from;
    document.body.classList.toggle('post-scene',chapterId===3&&!!expedition?.inside(room));
    document.body.classList.toggle('autumn-scene',chapterId===2&&!!expedition?.inside(room));
    el('place').src=Images[room];
    el('room').textContent=Rooms[room].name;
    Ambience.scene(Rooms[room].music||(room==='annex'?trip.music:room));dest=pan=null;followed=false;
    const gate=name!=='annex'&&Rooms[name].points.find(([id])=>id===from);
    hero.x=gate?gate[2]:focus||(initial?Math.min(222,opening()+24):213); hero.y=Rooms[room].floor?Rooms[room].floor+4:room==='annex'?trip.floor+4:219; hero.d='front';
    cat.x=hero.x+(hero.x>350?-33:33);cat.y=hero.y+2;cat.d='front';
    position(middle(initial?opening():hero.x));
    if(!quiet&&from)world.animate([{opacity:.25},{opacity:1}],{duration:350});
  }
  function drawPoints(target,done){
    if(expedition?.inside(room)){
      sceneState=done;
      expedition.update(room,done,Rooms,Images,el('place'));
    }else sceneState=null;
    important=point(target)?.[2]||0;lit=room==='annex'?done.side2:done[lastStep];position(offset);
    el('points').innerHTML=Rooms[room].points.map(([id,title,x,y])=>{
      const main=target===id,door=!!Rooms[id],seen=!!done[id]&&!door;
      const kind=main?'star':seen?'check':door&&TIDE?(id==='lab'?'leaf':id==='garden'?'wave':'compass'):door?(id==='lab'?'flask':id==='garden'?'leaf':'moon'):'star';
      return `<button class="poi ${main?'active':seen?'done':''}" data-id="${id}" aria-label="${title}" style="left:${x/4.8}%;top:${y/2.7}%"><span class="tag">${title}</span><span class="mark">${icon(kind)}</span></button>`
    }).join('');
    el('points').querySelectorAll('button').forEach(b=>{b.onclick=()=>go(b.dataset.id);b.onfocus=()=>{if(b.matches(':focus-visible')){followed=false;pan=middle(point(b.dataset.id)[2])}}});
  }
  function point(id){return Rooms[room].points.find(p=>p[0]===id)}
  function floor(x){
    if(Rooms[room].floor)return Rooms[room].floor;
    if(room==='annex')return trip.floor;
    x=Math.round(x);
    if(TIDE)return room==='garden'?215:room==='lab'?222:230;
    if(TRAIN)return room==='garden'?220:229;
    if(DAY)return room==='secret'?211:room==='hall'?218:room==='lab'&&x>360?236:228;
    if(room==='lab')return x>365?215:x<70?201:186;
    if(room==='garden')return x>370?230:x<78?216:202;
    if(room==='secret')return x>330||x<150?222:205;
    if(x<95||x>390)return 221;
    return x>294?216:207;
  }
  function walk(x,y,id){
    initial=false;dest={x:clamp(x,33,446),y:clamp(y,floor(x),243),id};
    followed=true;pan=null;
  }
  function go(id){
    const p=point(id);if(!p)return;
    walk(p[2],floor(p[2])+3,id);
  }
  function cancel(){dest=pan=null;pressed.clear();drag=null}
  function shift(sign){followed=false;pan=clamp(offset+sign*view.clientWidth*.65,0,range)}
  el('left').onclick=()=>shift(-1);el('right').onclick=()=>shift(1);
  el('cat').onclick=talk;
  let prevent=false;
  world.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return;
    prevent=false;drag={id:e.pointerId,x:e.clientX,start:offset};
  });
  view.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId||!range)return;
    const diff=drag.x-e.clientX;
    if(Math.abs(diff)>8||prevent){
      prevent=true;followed=false;pan=null;position(drag.start+diff);
    }
  });
  for(const k of ['pointerup','pointercancel'])window.addEventListener(k,()=>{drag=null});
  world.addEventListener('click',e=>{
    if(prevent&&e.detail!==0){e.stopPropagation();prevent=false;return}
    if(e.target.closest('button'))return;
    const r=world.getBoundingClientRect(),x=480*(e.clientX-r.left)/r.width,y=270*(e.clientY-r.top)/r.height;
    const near=Rooms[room].points.find(p=>Math.abs(x-p[2])<28&&y>=p[3]-20&&y<=min(p[3]+54,floor(x)-26));
    if(near)go(near[0]);else walk(x,y);
  },true);
  function key(e){
    if(el('dialog').open||cabinetOpen()||e.altKey||e.ctrlKey||e.metaKey)return;
    if(keys.includes(e.code)){
      e.preventDefault();pressed.add(e.code);dest=pan=null;followed=true;
    }else if(e.code==='KeyE'||(e.code==='Space'&&!e.target.closest('button'))){
      e.preventDefault();
      const nearest=Rooms[room].points.slice().sort((a,b)=>Math.abs(a[2]-hero.x)-Math.abs(b[2]-hero.x))[0];
      go(nearest[0]);
    }
  }
  addEventListener('keydown',key);addEventListener('keyup',e=>pressed.delete(e.code));
  addEventListener('blur',()=>{pressed.clear();drag=null});
  const observer=new ResizeObserver(resize);
  observer.observe(view);
  observer.observe(el('controls'));
  resize();
  function dir(dx,dy){return Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'front':'back'}
  function move(dt){
    let dx=0,dy=0,walked=false;
    if(pressed.size){
      initial=false;
      dx=+(pressed.has('ArrowRight')||pressed.has('KeyD'))-+(pressed.has('ArrowLeft')||pressed.has('KeyA'));
      dy=+(pressed.has('ArrowDown')||pressed.has('KeyS'))-+(pressed.has('ArrowUp')||pressed.has('KeyW'));
    }else if(dest){
      dx=dest.x-hero.x;dy=dest.y-hero.y;
      if(Math.hypot(dx,dy)<2||reduced){
        hero.x=dest.x;hero.y=dest.y;hero.d='front';
        const id=dest.id;dest=null;dx=dy=0;
        if(id){position(middle(hero.x));interact(id)}
      }
    }
    const dist=Math.hypot(dx,dy);
    if(dist){
      const speed=min(dt*(dest?193:141),dest?dist:Infinity)/dist;
      const x=hero.x,y=hero.y;
      hero.x=clamp(x+dx*speed,33,446);
      // Иначе при подходе к уступу x может навсегда остаться чуть меньше границы.
      if(dest&&Math.abs(dest.x-hero.x)<.5)hero.x=dest.x;
      hero.y=clamp(y+dy*speed,floor(hero.x),244);
      walked=hero.x!==x||hero.y!==y;
      if(walked){hero.d=dir(dx,dy);Ambience.play('step')}
    }
    const target=pan??(followed?middle(hero.x):offset);
    if(Math.abs(target-offset)>.2)position(offset+(target-offset)*(reduced?1:min(1,dt*11)));
    else if(pan!==null){position(target);pan=null}
    return walked;
  }
  const dust=Array.from({length:65},(_,i)=>[Math.random()*480,Math.random()*195+24,i*.91]);
  let last=0,petX,petY;
  // Спутник держится у свободного плеча. Вблизи края комнаты оставляем его в кадре.
  function placePet(){
    const side=hero.x<48?1:hero.x>432?-1:cat.x>hero.x?-1:1;
    const x=Math.round(hero.x+28*side),y=Math.round(hero.y-37);
    if(x!==petX)world.style.setProperty('--pet-x',x/4.8+'%');
    if(y!==petY)world.style.setProperty('--pet-y',y/2.7+'%');
    petX=x;petY=y
  }
  function frame(ms){
    requestAnimationFrame(frame);
    const dt=min(.05,(ms-last)/1000);
    if(dt<.023)return;last=ms;
    if(cabinetOpen())return;
    const t=reduced?0:ms/1000;
    const walking=!el('dialog').open&&move(dt);
    const dx=hero.x-cat.x,dy=hero.y+2-cat.y,dist=Math.hypot(dx,dy),follows=dist>29;
    if(follows){
      const s=min(dist-29,dt*215)/dist;
      cat.x+=dx*s;cat.y+=dy*s;cat.d=dir(dx,dy)
    }else {
      cat.d='front';
      if(Math.abs(dx)<22&&Math.abs(dy)<19&&!walking){
        cat.x+=Math.sign(-dx||1)*Math.min(23-Math.abs(dx),dt*50);
        cat.x=clamp(cat.x,12,468)
      }
    }
    el('cat').style.left=(cat.x/4.8)+'%';el('cat').style.top=((cat.y-9)/2.7)+'%';
    placePet();
    layer.setTransform(2,0,0,2,0,0);layer.clearRect(0,0,480,270);
    for(const [x,y,p] of dust){
      const a=(1+Math.sin(p*2+t*1.7))*.41;
      const u=x+Math.cos(p+t*.7)*5,v=y+Math.sin(p+t*.42)*7;
      layer.fillStyle=`rgba(255,218,126,${a*.22})`;layer.fillRect(u-1,v-1,3,3);
      layer.fillStyle=`rgba(255,249,206,${a})`;layer.fillRect(u,v,1,1);
    }
    if(sceneState)expedition.paint(layer,room,sceneState,t,quiet);
    else if(room==='annex'&&lit)trip.paint(layer,t);
    if(TIDE&&room==='hall'&&lit){
      // После финала маяк остаётся видимым с берега, в том числе при повторном входе.
      layer.save();layer.translate(240,44);
      const shimmer=Math.cos(t*.9),side=shimmer<0?-1:1;
      layer.scale(side*(.25+.75*Math.abs(shimmer)),1);
      const beam=layer.createLinearGradient(0,0,195,0);
      beam.addColorStop(0,'#fff2bddd');beam.addColorStop(1,'#ffdeb100');
      layer.fillStyle=beam;layer.beginPath();layer.moveTo(0,-3);layer.lineTo(196,-26);layer.lineTo(196,34);layer.lineTo(0,3);layer.fill();
      layer.restore()
    }
    if(TIDE&&lit&&(room==='hall'||room==='secret')){
      const [x,y,r]=room==='hall'?[240,44,26]:[291,131,90];
      const light=layer.createRadialGradient(x,y,2,x,y,r);
      light.addColorStop(0,'#ffffd7');light.addColorStop(.34,'#ffe490ab');light.addColorStop(1,'#ffbd5a00');
      layer.fillStyle=light;layer.fillRect(x-r,y-r,r*2,r*2)
    }
    if(TRAIN&&room==='hall'&&!quiet){
      // Пар из трубы локомотива.
      layer.save();
      for(let i=0;i<12;i++){
        const a=(i/12+t*.24)%1;
        layer.globalAlpha=.22*(1-a);layer.fillStyle='#fffbee';
        layer.beginPath();layer.arc(231+30*a*a+3*Math.sin(t+i),107-62*a,3+10*a,0,Math.PI*2);layer.fill()
      }
      layer.restore()
    }
    if(room==='secret'&&lit){
      if(DAY){
        layer.save();
        layer.translate(323,99);
        const glow=layer.createRadialGradient(0,0,6,0,0,49);
        glow.addColorStop(0,'#fffdb5');glow.addColorStop(1,'#ffba3700');
        layer.fillStyle=glow;layer.fillRect(-49,-49,98,98);
        for(let j=0;j<12;j++){
          layer.rotate(Math.PI/6);
          layer.beginPath();
          layer.ellipse(0,-10,3.6,9+Math.cos(2*t+j)*.7,0,0,2*Math.PI);
          layer.fillStyle=j%2?'#ffb944':'#ffeb7a';layer.fill();
        }
        layer.beginPath();layer.arc(0,0,6,0,Math.PI*2);layer.fillStyle='#a3481f';layer.fill();
        layer.restore();
      }
      for(let i=0;i<35;i++){
        const a=i*2.4+t*.45,u=(story?point(lastStep)[2]:240)+Math.cos(a)*(53+32*Math.sin(i)),v=(TIDE?129:88)+Math.sin(a)*(38+12*Math.cos(i*4));
        const r=1.8+Math.sin(t*3+i);
        layer.fillStyle='#fff7b6';layer.fillRect(u-r,v,2*r,1);layer.fillRect(u,v-r,1,2*r)
      }
    }
    if(dest){
      layer.strokeStyle='#ffe3a9';layer.lineWidth=1;
      layer.beginPath();layer.ellipse(dest.x,dest.y,8,3,0,0,2*Math.PI);layer.stroke()
    }
    const drawCat=()=>Actors.cat(layer,Math.round(cat.x),Math.round(cat.y),t,follows,cat.d);
    if(cat.y<hero.y)drawCat();
    Actors.vega(layer,Math.round(hero.x),Math.round(hero.y),t,walking,hero.d);
    if(cat.y>=hero.y)drawCat();
  }
  requestAnimationFrame(frame);
  return {change,drawPoints,go,cancel,coord:()=>hero.x}
}
