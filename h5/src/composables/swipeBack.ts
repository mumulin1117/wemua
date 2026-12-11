import { onMounted, onScopeDispose, type Ref } from "vue";

const edgeWidth = 28;
const directionThreshold = 10;
const returnDistance = 64;
const horizontalRatio = 1.4;
const inactive = '[inert],[aria-hidden="true"]';

function isVisible(element: HTMLElement) {
  return !element.closest(inactive) &&
    element.getClientRects().length > 0 &&
    getComputedStyle(element).visibility === "visible";
}

function backButton(viewport: HTMLElement) {
  const dialogs = viewport.querySelectorAll<HTMLElement>('[aria-modal="true"]');
  if (Array.from(dialogs).some(isVisible)) return;

  const buttons = Array.from(viewport.querySelectorAll<HTMLButtonElement>("button[data-swipe-back]"))
    .filter(button => !button.disabled && button.getAttribute("aria-disabled") !== "true" && isVisible(button));
  if (buttons.length === 1) return buttons[0];
}

function usesHorizontalGestures(target: Element, viewport: HTMLElement) {
  for (let element: Element | null = target; element && element !== viewport; element = element.parentElement) {
    const { touchAction, overflowX } = getComputedStyle(element);
    if (
      touchAction === "none" || touchAction.includes("pan-x") ||
      ((overflowX === "auto" || overflowX === "scroll") && element.scrollWidth > element.clientWidth + 1)
    ) return true;
  }
  return false;
}

export function useSwipeBack(viewport: Ref<HTMLElement | undefined>) {
  let gesture: { id: number; x: number; y: number; horizontal: boolean; button: HTMLButtonElement } | undefined;

  function clear() {
    if (!gesture) return;
    gesture = undefined;
    document.removeEventListener("touchmove", move, true);
  }

  function start(event: TouchEvent) {
    clear();
    const root = viewport.value;
    const target = event.target;
    const point = event.touches[0];
    if (!root || event.touches.length !== 1 || !point || point.clientX < 0 || point.clientX > edgeWidth) return;
    if (!(target instanceof Element) || !root.contains(target) ||
        target.closest(`${inactive},input,textarea,select,[contenteditable="true"]`)) return;
    const button = backButton(root);
    if (!button || usesHorizontalGestures(target, root)) return;
    gesture = { id: point.identifier, x: point.clientX, y: point.clientY, horizontal: false, button };
    document.addEventListener("touchmove", move, { capture: true, passive: false });
  }

  function move(event: TouchEvent) {
    if (!gesture) return;
    const point = event.touches[0];
    if (event.touches.length !== 1 || point?.identifier !== gesture.id) {
      clear();
      return;
    }
    if (!gesture.horizontal) {
      const dx = point.clientX - gesture.x;
      const dy = Math.abs(point.clientY - gesture.y);
      if (Math.max(Math.abs(dx), dy) < directionThreshold) return;
      if (dx <= dy * horizontalRatio) {
        clear();
        return;
      }
      gesture.horizontal = true;
    }
    if (event.cancelable) event.preventDefault();
  }

  function finish(event: TouchEvent) {
    const current = gesture;
    clear();
    if (!current?.horizontal || event.touches.length || !viewport.value) return;
    const point = event.changedTouches[0];
    if (point?.identifier !== current.id) return;
    const dx = point.clientX - current.x;
    const dy = Math.abs(point.clientY - current.y);
    if (dx < returnDistance || dx <= dy * horizontalRatio || backButton(viewport.value) !== current.button) return;

    // 沿用当前页面的返回按钮，统一处理草稿、弹层和导航保存。
    if (event.cancelable) event.preventDefault();
    current.button.click();
  }

  onMounted(() => {
    document.addEventListener("touchstart", start, { capture: true, passive: true });
    document.addEventListener("touchend", finish, { capture: true, passive: false });
    document.addEventListener("touchcancel", clear, true);
    window.addEventListener("pagehide", clear);
    window.addEventListener("blur", clear);
  });
  onScopeDispose(() => {
    document.removeEventListener("touchstart", start, true);
    document.removeEventListener("touchend", finish, true);
    document.removeEventListener("touchcancel", clear, true);
    window.removeEventListener("pagehide", clear);
    window.removeEventListener("blur", clear);
    clear();
  });
}
