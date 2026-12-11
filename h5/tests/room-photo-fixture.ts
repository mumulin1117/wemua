import type { Page } from "@playwright/test";
import fs from "node:fs";
import qa from "./fixtures/platform.json" with { type: "json" };
import { chatFixture } from "./chat-fixture";
const bytes = fs.readFileSync(
  new URL("./fixtures/photos-browser.jpg", import.meta.url),
);
export async function roomPhotoFixture(
  page: Page,
  width = 375,
  language = "en",
  saved?: any,
  files: any[] = [],
) {
  await page.route("**/media/*.jpg*", async (route) => {
    const id = new URL(route.request().url()).pathname
      .split("/")
      .at(-1)!
      .replace(".jpg", "");
    const missing = await page.evaluate(
      (id) =>
        (window as any).roomPhotoMissing?.includes(id) ||
        (window as any).roomPhotoImageMissing?.includes(id),
      id,
    );
    await route.fulfill(
      missing
        ? { status: 404, headers: {"Cache-Control":"no-store"}, body: "" }
        : { status: 200, contentType: "image/jpeg", headers: {"Cache-Control":"no-store"}, body: bytes },
    );
  });
  await chatFixture(page, width, language, saved, async () => {
    await page.addInitScript(
      ({ qa, files, size }) => {
        const w = window as any,
          low = w.webkit.messageHandlers.wemua.postMessage;
        w.roomPhotoFiles = structuredClone(files);
        w.roomPhotoPickCount = 0;
        w.roomPhotoCancelCount = 0;
        w.roomPhotoPickIDs = [qa.roomPhotoPlatform.photoID];
        const reply = (r: any, data: any) => ({
          id: r.id,
          ok: true,
          data: structuredClone(data),
        });
        const failure = (r: any, messageKey: string) => ({
          id: r.id,
          ok: false,
          error: { code: "fixture", messageKey },
        });
        w.webkit.messageHandlers.wemua.postMessage = async (r: any) => {
          if (r.method === "media.pick") {
            w.roomPhotoPickCount++;
            w.lastRoomPhotoParams = r.params;
            if (r.params.source === "camera" && !w.roomCameraAvailable)
              return failure(r, "media.cameraUnavailable");
            if (w.roomPhotoPickFailure) return failure(r, "media.readFailed");
            const complete = (selected = true) => {
              w.roomPickerActive = false;
              const items = selected
                ? w.roomPhotoPickIDs
                    .slice(0, r.params.limit)
                    .map((id: string) => ({
                      id,
                      ownerID: r.accountID,
                      operationID: r.params.operationID,
                      width: 2048,
                      height: 512,
                      bytes: size,
                      mime: "image/jpeg",
                    }))
                : [];
              for (const f of items) w.roomPhotoFiles.push(f);
              return reply(r, {
                status: selected ? "selected" : "cancelled",
                items,
              });
            };
            if (w.holdRoomPicker) {
              w.roomPickerActive = true;
              return new Promise((resolve) => {
                w.resolveRoomPicker = (selected = false) =>
                  resolve(complete(selected));
              });
            }
            return complete(!w.cancelRoomPicker);
          }
          if (r.method === "media.cancel") {
            w.roomPhotoCancelCount++;
            if (
              w.roomPickerActive &&
              r.params.operationID === w.lastRoomPhotoParams?.operationID
            )
              w.resolveRoomPicker(false);
            return reply(r, { cancelled: true });
          }
          if (r.method === "media.inspect") {
            const owned = w.roomPhotoFiles.filter(
              (f: any) => f.ownerID === r.accountID,
            );
            const matching = r.params.operationID
              ? owned
                  .filter((f: any) => f.operationID === r.params.operationID)
                  .sort((a: any, b: any) => a.id.localeCompare(b.id))
              : r.params.ids
                  .map((id: string) => owned.find((f: any) => f.id === id))
                  .filter(Boolean);
            const items = matching.filter(
              (f: any) => !w.roomPhotoMissing?.includes(f.id),
            );
            return reply(r, {
              items,
              ...(r.params.operationID
                ? {
                    missingIDs: matching
                      .filter((f: any) => !items.includes(f))
                      .map((f: any) => f.id),
                    status: w.roomPickerActive ? "picking" : "idle",
                  }
                : {}),
            });
          }
          if (r.method === "media.release") {
            const refs = new Set<string>(),
              ops = new Set<string>();
            const scan = (value: any) => {
              if (!value || typeof value !== "object") return;
              if (value.mediaID) refs.add(value.mediaID);
              if (value.photoMediaIDs)
                value.photoMediaIDs.forEach((id: string) => refs.add(id));
              if (value.mediaOperationID) ops.add(value.mediaOperationID);
              Object.values(value).forEach(scan);
            };
            scan(w.chatDocument);
            for (const id of r.params.ids) {
              const f = w.roomPhotoFiles.find((f: any) => f.id === id);
              if (refs.has(id) || (f && ops.has(f.operationID)))
                throw new Error("Releasing referenced room photo");
            }
            w.roomPhotoFiles = w.roomPhotoFiles.filter(
              (f: any) => !r.params.ids.includes(f.id),
            );
            return reply(r, { released: true });
          }
          if (r.method === "storage.commit" && w.roomPhotoWriteFail)
            return failure(r, "save.failed");
          const result = await low(r);
          if (
            r.method === "storage.read" &&
            w.breakRoomDirectory &&
            result.data?.document?.roomDirectory
          )
            result.data.document.roomDirectory.rooms = null;
          if (
            r.method === "storage.commit" &&
            w.holdRoomPhotoSend &&
            r.params.document.roomChats?.messages.some(
              (m: any) => m.kind === "photo" && m.authorID === qa.accountA,
            )
          ) {
            w.holdRoomPhotoSend = false;
            return new Promise((resolve) => {
              w.releaseRoomPhotoCommit = () => resolve(result);
            });
          }
          return result;
        };
      },
      { qa, files, size: bytes.length },
    );
  });
}
