export function prescriptionError(t,left,right){
  for(const [eye,label] of [[left,t.leftEye],[right,t.rightEye]]){
    if(eye.qty==='0'||(!eye.qty&&!eye.sph))continue;
    if(!eye.sph||!eye.qty)return label+' — '+(!eye.sph?t.sph:t.qty)+'. '+t.errors.required;
  }
  return Number(left.qty)+Number(right.qty)>0?'':t.errors.qtyAtLeastOne;
}

export function createSteps(React,useLocale) {
  const h=React.createElement;
  return function OrderSteps({children,brand,left,right,total,validate}){
    const {lang,t:{order:t}}=useLocale(), ua=lang==='ua';
    const [step,setStep]=React.useState(0), [error,setError]=React.useState('');
    const panel=React.useRef(null), direction=React.useRef(1), touch=React.useRef(null);
    const titles=[t.step1,t.step2,t.step3];
    const message=ua?'Онлайн-замовлення ще не підключено. Щоб замовити лінзи, зателефонуйте до салону.':'Online orders are not available yet. Please call the store to order lenses.';
    const eyeLine=({sph,qty},name)=>Number(qty)>0 && h('div',null,h('span',null,name),h('strong',null,sph+' D × '+qty+(ua?' шт.':' pcs')));
    function go(next){
      if(next===step)return;
      direction.current=next>step?1:-1;
      setError('');setStep(next);
    }
    React.useLayoutEffect(()=>{
      if(!panel.current || !panel.current.dataset.move)return;
      const title=panel.current.querySelector('h3');
      title.focus({preventScroll:true});
      panel.current.scrollIntoView({block:'start',behavior:'instant'});
    },[step]);
    function change(next){
      panel.current.dataset.move='true';
      go(next);
    }
    function advance(){
      if(panel.current.querySelector('dialog[open]'))return;
      if(step===0 && !brand){setError(t.errors.brand);return;}
      if(step===1){
        const issue=prescriptionError(t,left,right);
        if(issue){setError(issue);return;}
      }
      if(step<2)change(step+1);
      else{
        const check=validate();
        setError(check.success?(ua?'Дані перевірено. Замовлення не надіслано.':'Details checked. Order not sent.'):check.error.errors[0].message);
      }
    }
    const start=e=>{
      touch.current=null;
      if(e.touches.length!==1 || e.target.closest('input,dialog,[role=combobox],.vp-picker,.step-actions'))return;
      touch.current=e.touches[0];
    };
    const end=e=>{
      const first=touch.current;touch.current=null;
      if(!first || e.touches.length || e.target.closest('dialog'))return;
      const dx=e.changedTouches[0].clientX-first.clientX,dy=e.changedTouches[0].clientY-first.clientY;
      if(Math.abs(dx)<75 || Math.abs(dx)<2*Math.abs(dy))return;
      if(dx>0 && step>0)change(step-1);
      if(dx<0 && step<2)advance();
    };
    return h('div',{className:'order-flow max-w-6xl mx-auto',ref:panel},
      h('div',{className:'step-meter','aria-hidden':true},titles.map((label,i)=>h('span',{key:i,className:i<=step?'filled':''}))),
      h('h3',{tabIndex:-1,className:'step-heading'},h('span',null,ua?'Крок '+(step+1)+' з 3':'Step '+(step+1)+' of 3'),titles[step]),
      h('form',{noValidate:true,onSubmit:e=>{e.preventDefault();advance()},onTouchStart:start,onTouchEnd:end,onTouchCancel:()=>touch.current=null,
        onChange:()=>setError(''),onClick:e=>{if(e.target.closest('[aria-pressed],.vp-picker,[role=combobox]'))setError('')}},
        children.slice(0,3).map((child,i)=>React.cloneElement(child,{key:i,hidden:step!==i,
          className:'space-y-5 step-panel '+(direction.current===1?'forward':'reverse')},
          i===1&&brand?h('div',{className:'step-brand'},brand.name+' · '+brand.price+(ua?' ₴/шт.':' ₴ each'),h('p',{className:'step-hint'},ua?'Можна замовити одну лінзу. Для другого ока залиште поля порожніми або виберіть кількість 0.':'You can order a single lens. Leave the other eye blank or set its quantity to 0.')):null,
          i===2&&brand?h('div',{className:'step-review'},
            h('strong',null,brand.name),eyeLine(left,t.leftEye),eyeLine(right,t.rightEye),
            h('div',null,t.total,h('strong',null,total.toLocaleString('uk-UA')+' ₴'))):null,
          ...child.props.children.slice(1))),
        step===2?h('p',{className:'step-note'},message,' ',h('a',{href:'tel:+380988585817'},'+380 98 858 58 17')):null,
        error?h('p',{role:'alert',className:'step-error'},error):null,
        h('div',{className:'step-actions'},
          step>0?h('button',{type:'button',onClick:()=>change(step-1)},ua?'Назад':'Back'):null,
          h('button',{key:step,type:step===2?'submit':'button',onClick:step===2?undefined:advance,className:'step-next'},
            step===2?(ua?'Перевірити дані':'Check details'):(ua?'Далі →':'Next →')))));
  }
}
