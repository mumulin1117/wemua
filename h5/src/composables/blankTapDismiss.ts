import { onScopeDispose } from "vue";

/** 只响应完整的空白轻点；没有指定动作时，沿用收起键盘的行为。 */
export function useBlankTapDismiss(onTap?: (event: PointerEvent) => void) {
  let pointer: { id: number; x: number; y: number; moved: boolean } | undefined;
  function clear() {
    pointer = undefined;
    window.removeEventListener("pointermove", move, true);
    window.removeEventListener("pointerup", up, true);
    window.removeEventListener("pointercancel", clear, true);
    window.removeEventListener("lostpointercapture", clear, true);
    window.removeEventListener("blur", clear);
  }
  function move(event: PointerEvent) {
    if (
      event.pointerId === pointer?.id &&
      Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > 9
    )
      pointer.moved = true;
  }
  function up(event: PointerEvent) {
    if (event.pointerId !== pointer?.id) return;
    move(event);
    const dismiss = !pointer.moved;
    clear();
    if (!dismiss) return;
    if (onTap) onTap(event);
    else if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();
  }
  onScopeDispose(clear);
  return (event: PointerEvent) => {
    clear();
    if (
      !event.isPrimary ||
      event.button !== 0 ||
      !(event.target instanceof Element) ||
      event.target.closest(
        'input,textarea,select,button,a,[role="button"],label,[contenteditable="true"]',
      )
    )
      return;
    // 避免鼠标按下时提前移走输入焦点，触屏仍可原生滚动。
    if (event.pointerType === "mouse" && document.activeElement?.matches('input,textarea,[contenteditable="true"]'))
      event.preventDefault();
    pointer = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: false,
    };
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", clear, true);
    window.addEventListener("lostpointercapture", clear, true);
    window.addEventListener("blur", clear);
  };
}
