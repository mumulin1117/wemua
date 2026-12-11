import { onScopeDispose, ref } from 'vue';

/** 保留原生列表滚动；仅在顶部向下拉时接管触摸，鼠标和笔使用完整指针生命周期。 */
export function usePullRefresh(options: {
  element: () => HTMLElement | undefined;
  enabled: () => boolean;
  refresh: () => void;
}) {
  const distance = ref(0);
  const threshold = 56;
  let gesture: { source: 'pointer' | 'touch'; id: number; x: number; y: number; rejected: boolean } | undefined;

  function clear() {
    gesture = undefined;
    distance.value = 0;
    window.removeEventListener('pointermove', pointerMove);
    window.removeEventListener('pointerup', pointerUp);
    window.removeEventListener('pointercancel', pointerCancel);
    window.removeEventListener('lostpointercapture', lostCapture);
    window.removeEventListener('blur', clear);
  }
  function begin(source: 'pointer' | 'touch', id: number, x: number, y: number, target: EventTarget | null) {
    clear();
    const element = options.element();
    if (!options.enabled() || !element || element.scrollTop > 0) return;
    if (target instanceof Element && target.closest('input,textarea,select,[contenteditable="true"]')) return;
    gesture = { source, id, x, y, rejected: false };
    window.addEventListener('blur', clear);
  }
  function move(x: number, y: number, event: Event) {
    if (!gesture || gesture.rejected) return;
    const dx = x - gesture.x, dy = y - gesture.y;
    if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
    if (!distance.value && (dy < 0 || Math.abs(dx) > dy || (options.element()?.scrollTop ?? 1) > 0)) {
      gesture.rejected = true;
      return;
    }
    if (!options.enabled()) { clear(); return; }
    if (event.cancelable) event.preventDefault();
    distance.value = Math.min(88, Math.max(0, dy * 0.55));
  }
  function finish() {
    const refresh = distance.value >= threshold && options.enabled();
    clear();
    if (refresh) options.refresh();
  }
  function pointerDown(event: PointerEvent) {
    // WKWebView的触摸纵向平移会取消Pointer流，Touch流负责顶部下拉，避免双触发。
    if (event.pointerType === 'touch' || !event.isPrimary || event.button !== 0) return;
    begin('pointer', event.pointerId, event.clientX, event.clientY, event.target);
    if (!gesture) return;
    window.addEventListener('pointermove', pointerMove, { passive: false });
    window.addEventListener('pointerup', pointerUp);
    window.addEventListener('pointercancel', pointerCancel);
    window.addEventListener('lostpointercapture', lostCapture);
  }
  function pointerMove(event: PointerEvent) {
    if (gesture?.source === 'pointer' && gesture.id === event.pointerId) move(event.clientX, event.clientY, event);
  }
  function pointerUp(event: PointerEvent) {
    if (gesture?.source === 'pointer' && gesture.id === event.pointerId) finish();
  }
  function pointerCancel(event: PointerEvent) {
    if (gesture?.source === 'pointer' && gesture.id === event.pointerId) clear();
  }
  function lostCapture(event: PointerEvent) {
    // 子按钮释放自己的捕获不代表整个列表手势丢失。
    if (event.target === options.element()) pointerCancel(event);
  }
  function touchStart(event: TouchEvent) {
    if (event.touches.length !== 1) { clear(); return; }
    const touch = event.touches[0]!;
    begin('touch', touch.identifier, touch.clientX, touch.clientY, event.target);
  }
  function touchMove(event: TouchEvent) {
    if (gesture?.source !== 'touch') return;
    if (event.touches.length !== 1) { clear(); return; }
    const touch = [...event.touches].find(touch => touch.identifier === gesture?.id);
    if (touch) move(touch.clientX, touch.clientY, event);
  }
  function touchEnd(event: TouchEvent) {
    if (gesture?.source !== 'touch') return;
    if ([...event.changedTouches].some(touch => touch.identifier === gesture?.id)) finish();
  }
  onScopeDispose(clear);
  return { distance, threshold, pointerDown, touchStart, touchMove, touchEnd, cancel: clear };
}
