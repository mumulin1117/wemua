import fs from "node:fs";
import type { Page } from "@playwright/test";
import { chatFixture } from "./chat-fixture";
// Original real MapKit probe PNG; browser geometry/cancellation QA only, never a production map transport.
const png = fs
  .readFileSync(
    "../docs/verification/p4d-location/platform/se/map-alpha-actual-MapKit.png",
  )
  .toString("base64");
export async function locationFixture(
  page: Page,
  width = 375,
  language = "en",
  saved?: any,
) {
  await chatFixture(page, width, language, saved, async () => {
    await page.addInitScript(
      ({ png }) => {
        const w = window as any,
          base = w.webkit.messageHandlers.wemua.postMessage;
        w.locationCalls = [];
        w.locationMode = "denied";
        w.mapFail = false;
        w.placesMode = "result";
        w.webkit.messageHandlers.wemua.postMessage = async (r: any) => {
          if (r.method === "storage.commit" && w.locationHoldCommit) {
            w.locationHoldCommit = false;
            const result = await base(r);
            w.locationCommitHeld = true;
            return new Promise((resolve) => {
              w.locationReleaseCommit = () => {
                w.locationCommitHeld = false;
                resolve(result);
              };
            });
          }
          if (!r.method.startsWith("location.")) return base(r);
          w.locationCalls.push({ ...r.params, method: r.method });
          const p = r.params,
            ok = (d: any) => ({ id: r.id, ok: true, data: { ...p, ...d } }),
            error = (key: string) => ({
              id: r.id,
              ok: false,
              error: { code: "fixture", messageKey: key },
            });
          if (r.method === "location.cancel") return ok({ cancelled: true });
          if (
            ["map", "search", "reverse"].includes(p.action) &&
            Object.keys(p.coordinate ?? {})
              .sort()
              .join(",") !== "latitude,longitude"
          )
            return error("h5.invalidRequest");
          if(p.action==="current" && w.locationDeferredCurrent) return new Promise(resolve=>{w.locationResolveFix=()=>resolve(ok({latitude:37.3349,longitude:-122.009,horizontalAccuracy:10,capturedAt:Date.now()/1000,accuracy:"full"}));});
          if (p.action === "current")
            return w.locationMode === "denied"
              ? error("location.permissionDenied")
              : ok({
                  latitude: 37.3349,
                  longitude: -122.009,
                  horizontalAccuracy: 10,
                  capturedAt: Date.now() / 1000,
                  accuracy: "full",
                });
          if (p.action === "map") {
            if (w.mapFail) return error("location.mapFailed");
            const im = new Image();
            im.src = "data:image/png;base64," + png;
            await im.decode();
            const canvas = document.createElement("canvas");
            canvas.width = p.width;
            canvas.height = p.height;
            canvas.getContext("2d")!.drawImage(im, 0, 0, p.width, p.height);
            const world = 268435456,
              lat = (p.coordinate.latitude * Math.PI) / 180,
              x = ((p.coordinate.longitude + 180) / 360) * world,
              y =
                ((1 - Math.log(Math.tan(Math.PI / 4 + lat / 2)) / Math.PI) /
                  2) *
                world,
              h = (p.mapPointWidth * p.height) / p.width;
            return ok({
              image: canvas.toDataURL("image/png"),
              width: p.width,
              height: p.height,
              pixelWidth: p.width,
              pixelHeight: p.height,
              scale: 1,
              mapRect: {
                x: x - p.mapPointWidth / 2,
                y: y - h / 2,
                width: p.mapPointWidth,
                height: h,
              },
              centerPoint: { x: p.width / 2, y: p.height / 2 },
            });
          }
          if (p.action === "search")
            return w.placesMode === "error"
              ? error("location.searchFailed")
              : ok({
                  places:
                    w.placesMode === "empty"
                      ? []
                      : [
                          {
                            placeID: "qa-point",
                            latitude: 37.3349,
                            longitude: -122.009,
                            title: w.locationPlaceTitle ?? "QA selected place",
                            address:
                              w.locationPlaceAddress ?? "QA fixture only; not a real provider address",
                          },
                        ],
                });
          return ok({ places: [] });
        };
      },
      { png },
    );
  });
}
