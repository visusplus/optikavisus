export function createWheel(React, useLocale, Desktop) {
  const h = React.createElement;
  const mobile = matchMedia('(max-width:1023px), (pointer:coarse)');
  function subscribe(callback) {
    mobile.addEventListener('change',callback);
    return () => mobile.removeEventListener('change',callback);
  }
  return function Picker({choices,...props}) {
    const compact = React.useSyncExternalStore(subscribe,()=>mobile.matches);
    const {lang,t} = useLocale();
    const dialog = React.useRef(null), reel = React.useRef(null);
    const [index,setIndex] = React.useState(0);
    if (!compact) return h(Desktop,props);
    const {id,'aria-label':label} = props.children[0].props;
    const ua = lang==='ua';
    const last = choices.length-1;
    const clamp = i => Math.max(0,Math.min(last,i));
    const row = () => reel.current.firstElementChild.getBoundingClientRect().height;
    const current = () => clamp(Math.round(reel.current.scrollTop/row()));
    function move(i) {
      const target = clamp(i);
      reel.current.scrollTop = target*row();
      setIndex(target);
    }
    function open(){
      dialog.current.showModal();
      move(choices.findIndex(v=>String(v)===props.value));
      reel.current.focus({preventScroll:true});
    }
    function done(){
      const selected=String(choices[current()]);
      dialog.current.close();
      props.onValueChange(selected);
    }
    function keys(e){
      const i=current();
      const jumps={ArrowUp:i-1,ArrowDown:i+1,PageUp:i-5,PageDown:i+5,Home:0,End:last};
      if(Object.hasOwn(jumps,e.key)){e.preventDefault();move(jumps[e.key]);}
      if(e.key==='Enter'||e.key===' '){e.preventDefault();done();}
    }
    return h(React.Fragment,null,
      h('button',{id,type:'button',className:'vp-picker','aria-haspopup':'dialog',
        'aria-label':label+' — '+(props.value||t.order.selectPlaceholder),onClick:open},
        props.value||t.order.selectPlaceholder),
      h('dialog',{ref:dialog,className:'vp-sheet','aria-labelledby':id+'-title',
        onClick:e=>{if(e.target===dialog.current)dialog.current.close();}},
        h('div',{className:'vp-sheet-body'},
          h('div',{className:'vp-sheet-actions'},
            h('button',{type:'button',onClick:()=>dialog.current.close()},ua?'Скасувати':'Cancel'),
            h('button',{type:'button',onClick:done},ua?'Готово':'Done')),
          h('h3',{id:id+'-title'},label),
          h('div',{className:'vp-drum'},
            h('div',{className:'vp-reel',ref:reel,tabIndex:0,role:'spinbutton',
              'aria-labelledby':id+'-title','aria-valuemin':0,'aria-valuemax':last,
              'aria-valuenow':index,'aria-valuetext':String(choices[index]),
              onKeyDown:keys,onScroll:()=>setIndex(current())},
              choices.map((v,i)=>h('div',{key:v,'aria-hidden':true,
                className:i===index?'vp-current':'',onClick:()=>move(i)},v)))))));
  };
}
