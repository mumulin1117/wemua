// 从用户启动操作时计时，真实读取或草稿写入已经用掉的时间不再重复等待。
export function waitForPresentation(deadline: number, signal: AbortSignal): Promise<void> {
  const cancelled = () => new DOMException("Aborted", "AbortError");
  if (signal.aborted) return Promise.reject(cancelled());

  const remaining = deadline - performance.now();
  if (remaining <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", abort);
      resolve();
    }, remaining);
    function abort() {
      clearTimeout(timer);
      reject(cancelled());
    }
    signal.addEventListener("abort", abort, { once: true });
  });
}
