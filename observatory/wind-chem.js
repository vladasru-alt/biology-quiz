// Две записи в журнале механика. Химия служит проверкой гипотез о дыхании.
(()=>{
 'use strict';
 const gold='#ffdb97',mint='#9bead7',ice='#a8d7ff',red='#ffad9c',cream='#fff4da';
 const label=(x,y,value,color=cream,size=16)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="middle" font-weight="600">${value}</text>`;
 const svg=(alt,body)=>`<svg class="wc-diagram" viewBox="0 0 338 138" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg" font-family="Arial,sans-serif">${body}</svg>`;
 const panel=body=>'<div class="wt-panel wc-panel">'+body+'</div>';
 function action(ui,id,caption,fn,style='',attrs=''){
   return ui.btn(caption,fn,style,`data-w="${id}" ${attrs}`)
 }
 const chem={
   title:'Баланс котельной',id:'ch9-012',
   hint:'Начни с шести атомов углерода. Сколько молекул CO₂ их унесут? Затем распредели водород по молекулам воды. Учти кислород в самой глюкозе.',
   why:'На одну молекулу глюкозы расходуется 6 молекул O₂ и образуется 6 молекул CO₂. Дыхательный коэффициент равен отношению выделенного CO₂ к поглощённому O₂. Для глюкозы это 6 ÷ 6 = 1.',
   run(ui){
     const {show,art,p,feedback}=ui;
     const values={o:1,c:1,h:1};
     const rows=[['o','O₂'],['c','CO₂'],['h','H₂O']];
     // У каждой ручки свой набор положений, шкала сохраняет порядок до конца опыта.
     const positions=ui.mix([0,1,2,3]);
     const options=rows.map((_,i)=>{
       const dial=ui.mix([1,3,12]);
       dial.splice(positions[i],0,6);return dial
     });
     function counts(){
       const {o,c,h}=values;
       return [['C',6,c,gold],['H',12,2*h,ice],['O',6+2*o,2*c+h,mint]]
     }
     function result(){
       const problem=counts().find(([,a,b])=>a!==b);
       if(!problem)return ui.win();
       const why={
         C:'Углерод теряется или возникает из ниоткуда. В одной молекуле CO₂ есть всего один атом C. Сколько их в глюкозе?',
         H:'Водород не сходится. Двенадцать атомов H из глюкозы должны разойтись по воде, по два в каждой молекуле.',
         O:'Сосчитай атомы O в воде и CO₂ вместе. Шесть уже есть в глюкозе. Сколько ещё молекул O₂ нужно подать?'
       };
       ui.miss();view(why[problem[0]])
     }
     function scale(data){
       const {o,c,h}=values;
       const f=n=>n===1?'':n;
       const eq=`C₆H₁₂O₆ + ${f(o)}O₂ → ${f(c)}CO₂ + ${f(h)}H₂O`;
       const caption=eq+'. '+data.map(([s,a,b])=>s+' слева '+a+', справа '+b).join('. ');
       const bars=data.map(([symbol,left,right,col],i)=>{
         const y=58+i*29,match=left===right;
         const k=83/Math.max(left,right,12),w=k*left;
         return `<g transform="translate(0 ${y})">
           <rect x="43" y="-8" width="83" height="12" rx="5" fill="#3e485f"/>
           <rect x="212" y="-8" width="83" height="12" rx="5" fill="#3e485f"/>
           <rect x="${126-w}" y="-8" width="${w}" height="12" rx="5" fill="${col}"/>
           <rect x="212" y="-8" width="${k*right}" height="12" rx="5" fill="${col}"/>
           ${label(22,4,left)}${label(147,4,symbol,col)}${label(169,5,match?'=':'≠',match?mint:red,20)}${label(191,4,symbol,col)}${label(317,4,right)}
         </g>`
       }).join('');
       return art(svg(caption,label(169,26,eq,gold,19)+bars))+
         `<span role="status" class="wc-sr">${caption}</span>`
     }
     function dial([id,gas],i){
       const keys=options[i].map(n=>action(ui,id+n,String(n),()=>{
         const ref=window.document?.activeElement;
         const keyboard=ref?.dataset?.w&&ref.matches(':focus-visible');
         values[id]=n;view();
         if(keyboard)document.querySelector('[data-w="'+id+n+'"]')?.focus()
       },values[id]===n?'selected':'',`aria-label="Коэффициент ${n} перед ${gas}" aria-pressed="${values[id]===n}"`));
       return `<div class="wc-dial" role="group" aria-label="${gas}"><strong>${gas}</strong>${keys.join('')}</div>`
     }
     function view(reason){
       show(chem.title,()=>scale(counts())+
         p('Настрой полное окисление одной молекулы глюкозы. Выставь коэффициенты так, чтобы <b>атомов каждого элемента</b> с обеих сторон было поровну.')+
         panel((reason?feedback(reason):'')+rows.map(dial).join('')+
           action(ui,'balance','Проверить баланс',result,'primary')))
     }
     view()
   }
 };
 const seal={
   title:'Печать смотрителя',id:'scene:1:wseal',
   hint:'В осадке есть углерод. Из какого газа он мог взяться? Затем сравни время на пломбах с записью об остановке дракона.',
   why:'Муть даёт осадок карбоната кальция CaCO₃. По пломбам А взяли в 17:45, а Б в 18:15. В рапорте Рена подписи «до» и «после» стоят наоборот.',
   run(ui){
     const {show,art,p,feedback}=ui;
     const evidence=[
       ['А','17:45','Труба','Прозрачно',ice],
       ['Б','18:15','Город','Быстрая муть',cream]
     ];
     function archive(){
       const alt='Пломбы архива. А, труба, 17:45, прозрачная. Б, город, 18:15, быстро помутнела. Дракон остановлен в 18:00.';
       const bottles=evidence.map(([id,time,where,reading,col],i)=>`<g transform="translate(${i?262:76} 0)">
         ${label(0,18,id+' · '+where,col)}
         <path d="M-12 31V51L-36 85Q-43 96 -30 96H30Q43 96 36 85L12 51V31" fill="#253958" stroke="${col}" stroke-width="2"/>
         <path d="M-17 64Q-7 61 2 64T17 64L33 87Q36 92 30 92H-30Q-36 92 -33 87Z" fill="${i?'#e4edf3':'#527997'}"/>
         <path d="M-25 81L-13 62" stroke="#eefbff" stroke-width="3" stroke-linecap="round"/>
         <rect x="-33" y="26" width="66" height="22" rx="5" fill="#763b40" stroke="#e6b673"/>
         ${label(0,42,time,cream,15)}${label(0,120,reading,col,15)}
       </g>`).join('');
       return art(svg(alt,bottles+'<circle cx="169" cy="62" r="35" fill="#332c38" stroke="#d6a86f" stroke-width="2"/>'+
         label(169,57,'СТОП',gold,13)+label(169,77,'18:00',cream,17)))
     }
     const gases=[
       ['o2','Кислород O₂','Кислород не даёт с известковой водой такой белый осадок. Ищи газ, в составе которого есть углерод.'],
       ['co2','Углекислый газ CO₂'],
       ['n2','Азот N₂','В обычной пробе воздуха азот не вызывает помутнения. В осадке нашли карбонат кальция.']
     ];
     const claims=[
       ['clear','В трубе точно не было CO₂','Прозрачность не исключает малой доли CO₂. Сравни время обеих проб с отметкой остановки.'],
       ['ledger','Подписи «до» и «после» перепутаны'],
       ['origin','Весь CO₂ в городе дал дракон','Две пробы из разных мест не доказывают происхождение всего газа. Что можно проверить по часам?']
     ];
     function stage(ledger){
       const options=ui.mix(ledger?claims:gases);
       const prompt=ledger?
         'Рен пишет, что CO₂ поступал из трубы. В его рапорте у пробы Б стоит «до остановки», у А — «после». Что доказывает время на пломбах?':
         'В архиве две пробы воздуха. Обе проверили известковой водой в одинаковых условиях. Какой газ мог вызвать муть в пробе Б?';
       function view(bad){
         show(seal.title,()=>archive()+p(prompt)+panel(
           (ledger?'<div class="wc-reaction"><b>CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O</b><br>Белая муть — осадок карбоната кальция.</div>':'')+
           (bad?feedback(bad[2]):'')+
           options.map(row=>action(ui,row[0],row[1],()=>{
             if(row[2]){ui.miss();return view(row)}
             if(!ledger)return stage(true);
             ui.win()
           },row===bad?'bad':'')).join('')))
       }
       view()
     }
     stage(false)
   }
 };
 window.WindChem=Object.freeze({chem,seal});
})();
