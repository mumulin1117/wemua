import { onMounted, onScopeDispose, type Ref } from 'vue';

/** Keyboard changes only scroll this content; never pan the page or lift twice. */
export function useContainedInputScroll(scroll:Ref<HTMLElement|undefined>) {
  let outer=0,inner=0;
  const ensure=()=>{
    const focused=document.activeElement,container=scroll.value;
    if(!container||!(focused instanceof HTMLElement)||!container.contains(focused)||!focused.matches('input,textarea,[contenteditable="true"]'))return;
    const field=focused.getBoundingClientRect(),box=container.getBoundingClientRect();
    if(field.bottom>box.bottom-12)container.scrollTop+=field.bottom-(box.bottom-12);
    else if(field.top<box.top+12)container.scrollTop-=box.top+12-field.top;
  };
  const update=()=>{cancelAnimationFrame(outer);cancelAnimationFrame(inner);outer=requestAnimationFrame(()=>{inner=requestAnimationFrame(ensure);});};
  onMounted(()=>{
    visualViewport?.addEventListener('resize',update);window.addEventListener('resize',update);document.addEventListener('focusin',update);document.addEventListener('input',update);
  });
  onScopeDispose(()=>{cancelAnimationFrame(outer);cancelAnimationFrame(inner);visualViewport?.removeEventListener('resize',update);window.removeEventListener('resize',update);document.removeEventListener('focusin',update);document.removeEventListener('input',update);});
}
