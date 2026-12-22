const pointer = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
let frame;
window.addEventListener('pointermove', ({clientX,clientY,pointerType})=>{
  if (!pointer.matches || pointerType==='touch') return;
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{
    const eye=document.querySelector('.vp-eye');
    if (!eye) return;
    const r=eye.getBoundingClientRect();
    if(r.bottom<0 || r.top>innerHeight) return;
    const x=clientX-r.left-r.width*.459, y=clientY-r.top-r.height*.525;
    const d=Math.max(280,Math.hypot(x,y));
    eye.style.setProperty('--x',x/d*.85+'%');
    eye.style.setProperty('--y',y/d*1.12+'%');
  });
},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{
  cancelAnimationFrame(frame);
  document.querySelector('.vp-eye')?.removeAttribute('style');
});
