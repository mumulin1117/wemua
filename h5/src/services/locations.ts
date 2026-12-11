import { bridgeCall, BridgeError, requestID } from "./bridge";
import type { SharedLocation } from "../business/models";
export type Coordinate = Pick<SharedLocation, "latitude" | "longitude">;
export type MapRect = { x: number; y: number; width: number; height: number };
export type MapImage = {
  image: string;
  width: number;
  height: number;
  pixelWidth: number;
  pixelHeight: number;
  scale: number;
  mapRect: MapRect;
  centerPoint: { x: number; y: number };
};
export type SystemPlace = SharedLocation & { placeID: string };
export type CurrentFix = Coordinate & {
  horizontalAccuracy: number;
  /** Unix epoch seconds from CLLocation, not the millisecond business clock. */
  capturedAt: number;
  accuracy: "full" | "reduced";
};
export type LocationAction = "map" | "current" | "search" | "reverse";
type Call = (
  method: string,
  params: any,
  account: string,
  signal?: AbortSignal,
) => Promise<any>;
const aborted = () => new DOMException("Aborted", "AbortError");
const finite = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v);
const coord = (v: any): boolean =>
  !!v &&
  finite(v.latitude) &&
  finite(v.longitude) &&
  Math.abs(v.latitude) <= 90 &&
  Math.abs(v.longitude) <= 180;
const mapValid = (v: any): v is MapImage =>
  !!v &&
  typeof v.image === "string" &&
  v.image.startsWith("data:image/png;base64,") &&
  v.image.length <= 5_400_100 &&
  [v.width, v.height, v.pixelWidth, v.pixelHeight, v.scale].every(
    (x) => finite(x) && x > 0,
  ) &&
  v.width <= 440 &&
  v.height <= 812 &&
  v.pixelWidth * v.pixelHeight <= 4_000_000 &&
  !!v.mapRect &&
  [v.mapRect.x, v.mapRect.y, v.mapRect.width, v.mapRect.height].every(finite) &&
  v.mapRect.width > 0 &&
  v.mapRect.height > 0 &&
  !!v.centerPoint &&
  finite(v.centerPoint.x) &&
  finite(v.centerPoint.y);

let mapsInFlight = 0;
const mapWaiters: Array<() => void> = [];
async function mapSlot(signal: AbortSignal): Promise<() => void> {
  if (signal.aborted) throw aborted();
  if (mapsInFlight >= 2)
    await new Promise<void>((resolve, reject) => {
      const ready = () => {
        mapsInFlight++;
        signal.removeEventListener("abort", cancel);
        resolve();
      };
      const cancel = () => {
        const i = mapWaiters.indexOf(ready);
        if (i >= 0) mapWaiters.splice(i, 1);
        reject(aborted());
      };
      mapWaiters.push(ready);
      signal.addEventListener("abort", cancel, { once: true });
    });
  else mapsInFlight++;
  if (signal.aborted) {
    mapsInFlight--;
    mapWaiters.shift()?.();
    throw aborted();
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    mapsInFlight--;
    mapWaiters.shift()?.();
  };
}

/** Ephemeral system jobs only; nothing in this session is a business database or GPS fallback. */
export class LocationSession {
  readonly contextID = requestID().toUpperCase();
  private active = new Map<
    LocationAction,
    { id: string; controller: AbortController }
  >();
  private closed = false;
  constructor(
    private accountID: string,
    private currentAccount: () => string | null,
    private call: Call = bridgeCall,
  ) {}
  private check() {
    if (this.closed) throw aborted();
    if (this.currentAccount() !== this.accountID)
      throw new BridgeError("h5.staleAccount");
  }
  async request<T>(
    action: LocationAction,
    values: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<T> {
    this.check();
    if (signal?.aborted) throw aborted();
    const old = this.active.get(action),
      entry = {
        id: requestID().toUpperCase(),
        controller: new AbortController(),
      };
    this.active.set(action, entry);
    old?.controller.abort();
    const abort = () => entry.controller.abort();
    signal?.addEventListener("abort", abort, { once: true });
    try {
      if (old)
        await this.call(
          "location.cancel",
          { contextID: this.contextID, operationID: old.id },
          this.accountID,
        );
      this.check();
      if (entry.controller.signal.aborted || this.active.get(action) !== entry)
        throw aborted();
      const release =
        action === "map" ? await mapSlot(entry.controller.signal) : () => {};
      let result: any;
      try {
        result = await this.call(
          "location.request",
          {
            ...values,
            contextID: this.contextID,
            operationID: entry.id,
            action,
          },
          this.accountID,
          entry.controller.signal,
        );
      } finally {
        release();
      }
      this.check();
      if (entry.controller.signal.aborted || this.active.get(action) !== entry)
        throw aborted();
      if (
        !result ||
        result.operationID !== entry.id ||
        result.contextID !== this.contextID ||
        result.action !== action
      )
        throw new BridgeError("h5.invalidResponse");
      if (action === "map" && !mapValid(result))
        throw new BridgeError("location.mapFailed");
      if (
        action === "current" &&
        (!coord(result) ||
          !finite(result.horizontalAccuracy) ||
          result.horizontalAccuracy < 0 ||
          !finite(result.capturedAt) ||
          !["full", "reduced"].includes(result.accuracy))
      )
        throw new BridgeError("location.unavailable");
      if (
        (action === "search" || action === "reverse") &&
        (!Array.isArray(result.places) ||
          result.places.length > 20 ||
          !result.places.every(
            (p: any) =>
              coord(p) &&
              typeof p.placeID === "string" &&
              typeof p.title === "string" &&
              typeof p.address === "string",
          ))
      )
        throw new BridgeError("location.searchFailed");
      return result;
    } finally {
      signal?.removeEventListener("abort", abort);
      if (this.active.get(action) === entry) this.active.delete(action);
    }
  }
  async cancel(action?: LocationAction) {
    const rows = action
      ? [...this.active].filter(([a]) => a === action)
      : [...this.active];
    for (const [a, e] of rows) {
      e.controller.abort();
      if (this.active.get(a) === e) this.active.delete(a);
    }
    await Promise.all(
      rows.map(([, e]) =>
        this.call(
          "location.cancel",
          { contextID: this.contextID, operationID: e.id },
          this.accountID,
        ),
      ),
    );
  }
  async close() {
    if (this.closed) return;
    this.closed = true;
    for (const e of this.active.values()) e.controller.abort();
    this.active.clear();
    await this.call(
      "location.cancel",
      { contextID: this.contextID },
      this.accountID,
    );
  }
}

export const mapWorld = 268435456;
export function mapPoint(c: Coordinate) {
  const lat =
    (Math.max(-85.05112878, Math.min(85.05112878, c.latitude)) * Math.PI) / 180;
  return {
    x: ((c.longitude + 180) / 360) * mapWorld,
    y:
      ((1 - Math.log(Math.tan(Math.PI / 4 + lat / 2)) / Math.PI) / 2) *
      mapWorld,
  };
}
export function coordinateAt(x: number, y: number): Coordinate {
  return {
    longitude: (((((x / mapWorld) * 360) % 360) + 360) % 360) - 180,
    latitude:
      (Math.atan(
        Math.sinh(
          Math.PI * (1 - (2 * Math.max(0, Math.min(mapWorld, y))) / mapWorld),
        ),
      ) *
        180) /
      Math.PI,
  };
}
export function projected(c: Coordinate, rect: MapRect) {
  const p = mapPoint(c),
    center = rect.x + rect.width / 2;
  p.x += Math.round((center - p.x) / mapWorld) * mapWorld;
  return { x: (p.x - rect.x) / rect.width, y: (p.y - rect.y) / rect.height };
}
export function cameraFor(
  c: Coordinate,
  span: number,
  width: number,
  height: number,
  anchor = { x: 0.5, y: 0.5 },
) {
  const point = mapPoint(c),
    safeSpan = Math.max(
      256,
      Math.min(span, Math.min(mapWorld, (mapWorld * width) / height) * (1-Number.EPSILON*8)),
    );
  return {
    coordinate: coordinateAt(
      point.x + (0.5 - anchor.x) * safeSpan,
      point.y + ((0.5 - anchor.y) * safeSpan * height) / width,
    ),
    mapPointWidth: safeSpan,
  };
}
