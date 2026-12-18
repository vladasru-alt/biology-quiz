// Общие схемы рисунков и касаний для глав III и IV.
function withInstruments(ui){
 const {art,btn,group,show,sheet}=ui,cream='#fff1cf';
 const pic=(alt,inner,h=132)=>art(`<svg viewBox="0 0 336 ${h}" role="img" aria-label="${alt}" stroke-linejoin="round" stroke-linecap="round">${inner}</svg>`);
 const text=(x,y,label,c=cream,size=15)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}" font-family="Arial,sans-serif" font-weight="bold">${label}</text>`;
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const dot=(x,y,r,c,stroke=cream)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${stroke}" stroke-width="1.8" fill="${c}"/>`;
 const option=(label,fn,on)=>btn(label,fn,on?'selected':'','aria-pressed="'+on+'"');
 const confirm=(label,fn,ready)=>group(btn(label,fn,'primary',ready?'':'disabled'));

 function panel(title,content,caption,symbol,keep=false){
   const top=sheet.scrollTop;
   show(title,content,caption,symbol);
   if(keep)sheet.scrollTop=top
 }
 // Схемы дублируют кнопки. Координаты учитывают масштаб и поворот экрана.
 function touch(f){
   const svg=sheet.querySelector('.illustration svg');
   svg.classList.add('interactive');
   svg.onclick=e=>{
    const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    f(point.x,point.y)
   }
 }
 return {...ui,pic,text,repeat,dot,option,confirm,panel,touch}
}
