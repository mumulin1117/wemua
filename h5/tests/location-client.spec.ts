import { test, expect } from "@playwright/test";
import {
  LocationSession,
  mapPoint,
  coordinateAt,
  cameraFor,
  projected,
  mapWorld,
} from "../src/services/locations";
import { transformMap } from "../src/composables/mapGesture";
const owner = "D4D11111-0000-4000-8000-000000000001";
const reply = (p: any, data: any) => ({ ...p, ...data });
test("Mercator roundtrip, dateline continuity and card anchor preserve the selected coordinate", () => {
  for (const c of [
    { latitude: 0, longitude: 0 },
    { latitude: 13.7563, longitude: 100.5018 },
    { latitude: 37.3349, longitude: -122.009 },
    { latitude: -85, longitude: 179.99 },
  ]) {
    const p = mapPoint(c),
      back = coordinateAt(p.x, p.y);
    expect(back.latitude).toBeCloseTo(c.latitude, 7);
    expect(back.longitude).toBeCloseTo(c.longitude, 7);
    const camera = cameraFor(c, 32768, 266, 150, { x: 139 / 266, y: 99 / 150 }),
      center = mapPoint(camera.coordinate);
    const pin = projected(c, {
      x: center.x - camera.mapPointWidth / 2,
      y: center.y - (camera.mapPointWidth * 150) / 266 / 2,
      width: camera.mapPointWidth,
      height: (camera.mapPointWidth * 150) / 266,
    });
    expect(pin.x).toBeCloseTo(139 / 266, 7);
    expect(pin.y).toBeCloseTo(99 / 150, 7);
  }
  expect(
    projected(
      { latitude: 0, longitude: -179.99 },
      {
        x: mapWorld - 10000,
        y: mapWorld / 2 - 5000,
        width: 20000,
        height: 10000,
      },
    ).x,
  ).toBeGreaterThan(0.5);
});
test("pinch and pan retain their actual map anchor rather than adding pixels to coordinates", () => {
  const rect = { x: 100, y: 200, width: 4000, height: 2000 };
  const next = transformMap(
    rect,
    { width: 400, height: 200 },
    { x: 100, y: 50 },
    { x: 140, y: 60 },
    2,
  );
  expect(next).toEqual({ x: 400, y: 400, width: 2000, height: 1000 });
  expect(next.x + (140 / 400) * next.width).toBe(
    rect.x + (100 / 400) * rect.width,
  );
});
test("stale account and malformed current/map/place responses cannot enter UI state", async () => {
  let current: string | null = owner;
  const bad = new LocationSession(
    owner,
    () => current,
    async (_m, p) => reply(p, { latitude: NaN, longitude: 0 }),
  );
  await expect(bad.request("current", {})).rejects.toThrow(
    "location.unavailable",
  );
  await expect(bad.request("map", {})).rejects.toThrow("location.mapFailed");
  await expect(bad.request("search", {})).rejects.toThrow(
    "location.searchFailed",
  );
  current = "other";
  await expect(bad.request("current", {})).rejects.toThrow("h5.staleAccount");
});
test("replacing same action cancels before a new request; late results and close are rejected", async () => {
  const log: string[] = [],
    pending: Array<{ p: any; resolve: (v: any) => void }> = [];
  const session = new LocationSession(
    owner,
    () => owner,
    async (m, p) => {
      log.push(m);
      if (m === "location.cancel") return {};
      return new Promise((resolve) => pending.push({ p, resolve }));
    },
  );
  const old = session.request("search", {}).catch((e) => e);
  await Promise.resolve();
  const fresh = session.request<{ places: any[] }>("search", {});
  await Promise.resolve();
  await Promise.resolve();
  expect(log.slice(0, 3)).toEqual([
    "location.request",
    "location.cancel",
    "location.request",
  ]);
  pending[0]!.resolve(reply(pending[0]!.p, { places: [] }));
  expect((await old).name).toBe("AbortError");
  pending[1]!.resolve(reply(pending[1]!.p, { places: [] }));
  expect((await fresh).places).toEqual([]);
  await session.close();
  await expect(session.request("search", {})).rejects.toThrow("Aborted");
});
test("map queue bounds concurrent native snapshots and removes abandoned queued jobs", async () => {
  const pending: Array<{ p: any; resolve: (v: any) => void }> = [];
  let inFlight = 0,
    max = 0;
  const call = async (m: string, p: any) => {
    if (m === "location.cancel") return {};
    inFlight++;
    max = Math.max(max, inFlight);
    return new Promise((resolve) =>
      pending.push({
        p,
        resolve: (v) => {
          inFlight--;
          resolve(v);
        },
      }),
    );
  };
  const sessions = Array.from(
    { length: 4 },
    () => new LocationSession(owner, () => owner, call),
  );
  const stop = new AbortController();
  const jobs = sessions.map((s, i) =>
    s.request("map", {}, i === 2 ? stop.signal : undefined).catch((e) => e),
  );
  await Promise.resolve();
  await Promise.resolve();
  expect(pending).toHaveLength(2);
  stop.abort();
  const map = {
    image: "data:image/png;base64,AA==",
    width: 100,
    height: 100,
    pixelWidth: 100,
    pixelHeight: 100,
    scale: 1,
    mapRect: { x: 0, y: 0, width: 10, height: 10 },
    centerPoint: { x: 50, y: 50 },
  };
  pending[0]!.resolve(reply(pending[0]!.p, map));
  pending[1]!.resolve(reply(pending[1]!.p, map));
  await new Promise((r) => setTimeout(r, 0));
  expect(pending).toHaveLength(3);
  pending[2]!.resolve(reply(pending[2]!.p, map));
  const results = await Promise.all(jobs);
  expect(results[2].name).toBe("AbortError");
  expect(max).toBe(2);
});
test('every native-size aspect ratio stays strictly inside the world height after JSON roundtrip',()=>{
 for(const width of [64,320,375,390,430,440])for(let height=64;height<=812;height++){
  const raw=cameraFor({latitude:0,longitude:0},mapWorld,width,height),c=JSON.parse(JSON.stringify(raw));
  expect(c.mapPointWidth).toBeGreaterThanOrEqual(256);expect(c.mapPointWidth).toBeLessThanOrEqual(mapWorld);expect(c.mapPointWidth*height/width).toBeLessThanOrEqual(mapWorld);
 }
});
