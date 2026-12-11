import { onMounted, onScopeDispose, ref } from "vue";
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
export const reducedMotion = ref(motionPreference.matches);
export function useViewport() {
  let maximumHeight = innerHeight;
  let frame = 0,
    focusTimer: ReturnType<typeof setTimeout> | undefined;
  const update = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const viewport = window.visualViewport;
      maximumHeight = Math.max(
        maximumHeight,
        innerHeight,
        viewport?.height ?? 0,
      );
      document.documentElement.style.setProperty(
        "--visible-height",
        `${viewport?.height ?? innerHeight}px`,
      );
      document.documentElement.style.setProperty(
        "--visible-top",
        `${viewport?.offsetTop ?? 0}px`,
      );
      document.documentElement.dataset.keyboard = String(
        maximumHeight - (viewport?.height ?? innerHeight) > 100,
      );
      const focused = document.activeElement;
      if (
        focused instanceof HTMLElement &&
        focused.matches('input,textarea,[contenteditable="true"]')
      ) {
        // Its header/editor are outside the inner scroller. Scrolling the outer
        // overflow-hidden page here moves the navigation into the status area.
        if (focused.closest("[data-keyboard-contained]")) return;
        const box = focused.getBoundingClientRect(),
          top = viewport?.offsetTop ?? 0,
          bottom = top + (viewport?.height ?? innerHeight);
        const scrolling = focused.closest<HTMLElement>(".page");
        const fields = focused.closest<HTMLElement>(".fields,.code-input");
        const safe =
          parseFloat(
            getComputedStyle(document.documentElement).getPropertyValue(
              "--safe-top",
            ),
          ) || 20;
        if (
          scrolling &&
          fields &&
          document.documentElement.dataset.keyboard === "true" &&
          fields.getBoundingClientRect().height < bottom - top - safe - 92
        ) {
          scrolling.scrollTop +=
            fields.getBoundingClientRect().top - (top + safe + 12);
          return;
        }
        // Scroll only our inner page. scrollIntoView also pans WebKit's outer document under the keyboard.
        if (scrolling && box.bottom > bottom - 80)
          scrolling.scrollTop += box.bottom - (bottom - 80);
        else if (scrolling && box.top < top + 12)
          scrolling.scrollTop -= top + 12 - box.top;
      }
    });
  };
  const focus = () => {
    clearTimeout(focusTimer);
    focusTimer = setTimeout(update, 0);
  };
  const dismiss = (event: PointerEvent) => {
    if (
      !(event.target instanceof Element) ||
      event.target.closest(
        'input,textarea,select,button,a,[role="button"],label,[contenteditable="true"]',
      )
    )
      return;
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();
  };
  const updateMotion = () => { reducedMotion.value = motionPreference.matches; };
  onMounted(() => {
    updateMotion();
    motionPreference.addEventListener("change", updateMotion);
    update();
    visualViewport?.addEventListener("resize", update);
    visualViewport?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    document.addEventListener("focusin", focus);
    document.addEventListener("pointerdown", dismiss);
  });
  onScopeDispose(() => {
    motionPreference.removeEventListener("change", updateMotion);
    clearTimeout(focusTimer);
    cancelAnimationFrame(frame);
    visualViewport?.removeEventListener("resize", update);
    visualViewport?.removeEventListener("scroll", update);
    window.removeEventListener("resize", update);
    document.removeEventListener("focusin", focus);
    document.removeEventListener("pointerdown", dismiss);
  });
}
