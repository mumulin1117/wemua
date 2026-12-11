import { onScopeDispose, watch, type Ref } from "vue";

// Shared leases make nested modal teardown independent of component disposal order.
// A later dialog must not restore an earlier dialog's temporary inert=true as the base state.
const leases = new WeakMap<
  HTMLElement,
  { count: number; inert: boolean; hidden: string | null }
>();
function acquire(node: HTMLElement) {
  const lease = leases.get(node);
  if (lease) lease.count++;
  else
    leases.set(node, {
      count: 1,
      inert: node.inert,
      hidden: node.getAttribute("aria-hidden"),
    });
  node.inert = true;
  node.setAttribute("aria-hidden", "true");
}
function relinquish(node: HTMLElement) {
  const lease = leases.get(node);
  if (!lease || --lease.count) return;
  node.inert = lease.inert;
  if (lease.hidden === null) node.removeAttribute("aria-hidden");
  else node.setAttribute("aria-hidden", lease.hidden);
  leases.delete(node);
}

/** Isolate the full ancestor path, including a root page's sibling TabBar. */
export function useModalIsolation(root: Ref<HTMLElement | undefined>) {
  let release = () => {};
  watch(
    root,
    (element) => {
      release();
      if (!element) return;
      const previous =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : undefined;
      const changed = new Set<HTMLElement>();
      const isolate = () => {
        let branch: HTMLElement = element;
        while (branch.parentElement && branch !== document.body) {
          for (const sibling of branch.parentElement.children) {
            if (
              sibling === branch ||
              sibling.hasAttribute("data-feedback-host") ||
              !(sibling instanceof HTMLElement) ||
              changed.has(sibling)
            )
              continue;
            changed.add(sibling);
            acquire(sibling);
          }
          branch = branch.parentElement;
        }
      };
      isolate();
      const observer = new MutationObserver(isolate);
      observer.observe(document.body, { childList: true, subtree: true });
      const focusables = () =>
        [
          ...element.querySelectorAll<HTMLElement>(
            'button:not(:disabled),input:not(:disabled),textarea:not(:disabled),[tabindex="0"]',
          ),
        ].filter((e) => e.getClientRects().length && !e.closest("[inert]"));
      focusables()[0]?.focus({ preventScroll: true });
      const trap = (event: KeyboardEvent) => {
        if (event.key !== "Tab") return;
        const items = focusables(),
          index = items.indexOf(document.activeElement as HTMLElement);
        if (!items.length) {
          event.preventDefault();
          return;
        }
        if (
          event.shiftKey ? index <= 0 : index < 0 || index === items.length - 1
        ) {
          event.preventDefault();
          items[event.shiftKey ? items.length - 1 : 0]?.focus();
        }
      };
      element.addEventListener("keydown", trap);
      release = () => {
        element.removeEventListener("keydown", trap);
        observer.disconnect();
        for (const node of changed) relinquish(node);
        if (previous?.isConnected && !previous.closest("[inert]"))
          previous.focus({ preventScroll: true });
        release = () => {};
      };
    },
    { flush: "post" },
  );
  onScopeDispose(() => release());
}
