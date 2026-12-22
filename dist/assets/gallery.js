export function createGallery(React,useLocale,Heading,images) {
  const h=React.createElement;
  return function Gallery(){
    const {lang,t}=useLocale(), ua=lang==='ua';
    const labels=ua?['Темна оправа','Круглі окуляри','Оправа з черепаховим візерунком','Обладнання для перевірки зору','Контактна лінза','Окуляри-авіатори']:['Dark frames','Round glasses','Tortoiseshell frames','Eye examination equipment','Contact lens','Aviator glasses'];
    const [pos,setPos]=React.useState(0),viewer=React.useRef(null),touch=React.useRef(null);
    const shift=dir=>setPos(i=>(i+images.length+dir)%images.length);
    const close=()=>viewer.current.close();
    const control=(label,icon,action)=>h('button',{type:'button','aria-label':label,onClick:action},icon);
    const key=e=>{
      if(e.key==='ArrowLeft')shift(-1);
      if(e.key==='ArrowRight')shift(1);
    };
    return h('section',{id:'gallery',className:'py-28 sm:py-36'},
      h('div',{className:'container'},
        h(Heading,{title:t.gallery.title,subtitle:t.gallery.subtitle}),
        h('div',{className:'grid gap-3 mt-16'},images.map((url,i)=>
          h('button',{key:url,type:'button',className:'group relative overflow-hidden rounded-sm border border-border',
            'aria-label':(ua?'Збільшити фото — ':'Enlarge photo — ')+labels[i],
            'aria-haspopup':'dialog',onClick:()=>{setPos(i);viewer.current.showModal()}},
            h('img',{src:url,alt:labels[i],loading:'lazy',className:'w-full h-full object-cover'}),
            h('span',{className:'vp-zoom','aria-hidden':true},'⤢')))),
        h('a',{className:'vp-instagram',href:'https://www.instagram.com/optika.visus.plus/',target:'_blank',rel:'noopener noreferrer'},ua?'Більше фото в Instagram ↗':'More photos on Instagram ↗'),
        h('dialog',{ref:viewer,className:'vp-lightbox','aria-label':ua?'Перегляд фото':'Photo viewer',onKeyDown:key,onClick:e=>{if(e.target===viewer.current)close()}},
          h('div',{className:'vp-photo-head'},h('span',{'aria-live':'polite'},(pos+1)+' / '+images.length),control(ua?'Закрити':'Close','×',close)),
          h('img',{key:pos,src:images[pos],alt:labels[pos],draggable:false,
            onTouchStart:e=>{touch.current=e.touches.length===1?e.touches[0]:null},
            onTouchCancel:()=>touch.current=null,
            onTouchEnd:e=>{
              const start=touch.current;touch.current=null;if(!start||e.touches.length)return;
              const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
              if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)shift(dx>0?-1:1);
            }}),
          h('div',{className:'vp-photo-foot'},control(ua?'Попереднє фото':'Previous photo','‹',()=>shift(-1)),
            h('span',{'aria-live':'polite'},labels[pos]),control(ua?'Наступне фото':'Next photo','›',()=>shift(1))))));
  };
}
