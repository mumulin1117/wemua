export class BridgeError extends Error {
  constructor(
    public key: string,
    public uncertain = false,
  ) {
    super(key);
  }
}
let reconciliationRequired = false;
export function guardBusinessRequest(method: string) {
  if (reconciliationRequired && method !== "bootstrap")
    throw new BridgeError("h5.uncertain", true);
}
type Reply<T> =
  | { id: string; ok: true; data: T }
  | { id: string; ok: false; error: { code: string; messageKey: string } };
export function requestID(): string {
  // WKURLSchemeHandler origins may omit randomUUID; getRandomValues still supplies cryptographic bytes.
  if (crypto.randomUUID) return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const h = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
declare global {
  interface Window {
    webkit?: {
      messageHandlers?: {
        wemua?: { postMessage: (body: unknown) => Promise<unknown> };
      };
    };
  }
}
// The only production transport. There is no browser fake, localStorage database or network fallback.
export function bridgeCall<T>(
  method: string,
  params: unknown,
  accountID: string | null,
  signal?: AbortSignal,
): Promise<T> {
  const handler = window.webkit?.messageHandlers?.wemua;
  if (!handler) return Promise.reject(new BridgeError("h5.nativeRequired"));
  if (reconciliationRequired && !["storage.read", "media.cancel", "audio.status", "audio.cancel", "location.status", "location.cancel", "video.status", "video.cancel", "iap.cancel","iap.status","iap.recover"].includes(method))
    return Promise.reject(new BridgeError("h5.uncertain", true));
  if (signal?.aborted)
    return Promise.reject(new DOMException("Aborted", "AbortError"));
  const id = requestID();
  const location = ["location.status", "location.request", "location.cancel"].includes(method);
  const video = ["video.status", "video.request", "video.cancel"].includes(method);
  const catalog = ["iap.products", "iap.cancel"].includes(method);
  const purchaseRead=["iap.status","iap.recover"].includes(method);
  const purchaseWait=method==='iap.purchase';
  const ephemeral = location || video || catalog || purchaseRead || purchaseWait;
  const mutation = !ephemeral && !["storage.read", "vault.exists", "media.inspect", "media.cancel", "audio.status", "audio.cancel"].includes(method);
  return new Promise((resolve, reject) => {
    let settled = false,
      dispatched = false;
    let cleanupSent = false;
    const cancelLocationRead = () => {
      if (cleanupSent || !dispatched || !(["location.request","video.request","iap.products"].includes(method)) ||
        typeof params !== "object" || params === null ||
        (method !== "iap.products" && (!("contextID" in params) || typeof params.contextID !== "string")) ||
        !("operationID" in params) || typeof params.operationID !== "string") return;
      cleanupSent = true;
      // Same handler and owner. Aborting a JS wait must also stop the system job.
      // The native deadline remains a last bound if the WebContent process has gone away.
      void bridgeCall(catalog ? "iap.cancel" : video ? "video.cancel" : "location.cancel", catalog ? {operationID:params.operationID} : { contextID: "contextID" in params ? params.contextID : undefined, operationID: params.operationID }, accountID).catch(() => {});
    };
    const finish = (action: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      action();
    };
    const abort = () =>
      finish(() => {
        if (dispatched && mutation) reconciliationRequired = true;
        cancelLocationRead();
        reject(new DOMException("Aborted", "AbortError"));
      });
    const timer = setTimeout(
      () =>
        finish(() => {
          if (mutation) reconciliationRequired = true;
          cancelLocationRead();
          reject(new BridgeError(purchaseWait ? "purchase.unknown" : purchaseRead ? "purchase.loadFailed" : catalog ? "iap.timeout" : video ? "video.timeout" : location ? "location.timeout" : "h5.uncertain", purchaseWait||!ephemeral));
        }),
      purchaseWait ? 600000 : video && method === "video.request" ? 150000 : location && method === "location.request" ?
        (typeof params === "object" && params !== null && "action" in params && params.action === "current" ? 150000 : 35000) : method === "media.pick" ||
        (method === "audio.capture" && typeof params === "object" && params !== null &&
          "action" in params && params.action === "start") ? 600000 : 15000,
    );
    signal?.addEventListener("abort", abort, { once: true });
    Promise.resolve()
      .then(() => {
        if (settled) return;
        // WebKit accepts JSON values, not Vue reactive Proxy objects.
        const plainParams = JSON.parse(JSON.stringify(params));
        dispatched = true;
        return handler.postMessage({
          version: 1,
          id,
          method,
          params: plainParams,
          accountID,
        });
      })
      .then((raw) => {
        if (settled) return;
        const r = raw as Reply<T>;
        if (!r || r.id !== id || typeof r.ok !== "boolean")
          throw new BridgeError("h5.invalidResponse", !ephemeral);
        finish(() => {
          if (r.ok) {
            if (method === "storage.read") reconciliationRequired = false;
            resolve(r.data);
          } else reject(new BridgeError(r.error?.messageKey || (purchaseWait ? "purchase.unknown" : purchaseRead ? "purchase.loadFailed" : catalog ? "iap.loadFailed" : video ? "video.unavailable" : "save.failed")));
        });
      })
      .catch((error) =>
        finish(() => {
          if (mutation) reconciliationRequired = true;
          cancelLocationRead();
          reject(
            error instanceof BridgeError
              ? error
              : new BridgeError(purchaseWait ? "purchase.unknown" : purchaseRead ? "purchase.loadFailed" : catalog ? "iap.loadFailed" : video ? "video.unavailable" : location ? "location.unavailable" : "h5.uncertain", purchaseWait||!ephemeral),
          );
        }),
      );
  });
}
