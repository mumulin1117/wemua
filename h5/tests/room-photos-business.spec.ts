import { test, expect } from "@playwright/test";
import { BusinessRuntime } from "../src/business/runtime";
import { MemoryPlatform } from "./memory-platform";
import {
  planAccountRemoval,
  applyAccountRemoval,
} from "../src/business/accountRemoval";
import auth from "../src/data/local-auth.json" with { type: "json" };
import qa from "./fixtures/platform.json" with { type: "json" };
const f = qa.roomPhotoPlatform,
  roomID = qa.roomChatPlatform.roomID,
  otherRoom = "D2B00000-0000-4000-8000-000000000001";
async function setup() {
  const platform = new MemoryPlatform(auth),
    runtime = new BusinessRuntime(platform.call, auth, platform.clock);
  let state = await runtime.execute("bootstrap");
  const call = async (method: string, p: any = {}) =>
    (state = await runtime.execute(method, p, state.account?.id ?? null));
  await call("consent", { accepted: true });
  await call("login", { email: auth.email, password: auth.password });
  const a = state.account!.id;
  const params = { roomID, mediaOperationID: f.operationID };
  return {
    platform,
    runtime,
    call,
    a,
    state: () => state,
    params,
    selection: () => state.roomChat?.photoSelections?.[roomID],
    room: () =>
      platform.document.roomDirectory!.rooms.find((r) => r.id === roomID)!,
    begin: () => call("chat.photo.begin", params),
    resolve: () => call("chat.photo.resolve", params),
    cancel: () => call("chat.photo.cancel", params),
    send: (confirmJoin = true) =>
      call("chat.photo.send", { ...params, mediaID: f.photoID, confirmJoin }),
    file: (patch: any = {}) =>
      platform.media.set(f.photoID, {
        id: f.photoID,
        ownerID: a,
        operationID: f.operationID,
        width: 1160,
        height: 1500,
        bytes: 12345,
        mime: "image/jpeg",
        ...patch,
      }),
  };
}
test("selected photo validates the operation and atomically joins once without saving a candidate", async () => {
  const s = await setup();
  const send = (confirmJoin: boolean) =>
    s.call("chat.photo.sendSelected", {...s.params, mediaID:f.photoID, confirmJoin});
  s.file({operationID:f.textSubmissionID});
  await expect(send(true)).rejects.toThrow("media.missing");
  s.file();
  await expect(send(false)).rejects.toThrow("chat.joinRequired");
  expect(s.room().memberIDs).not.toContain(s.a);

  const before = structuredClone(s.platform.document);
  s.platform.failWrite = true;
  await expect(send(true)).rejects.toThrow();
  expect(s.platform.document).toEqual(before);
  s.platform.failWrite = false;

  await Promise.all([send(true), send(true)]);
  expect(s.room().memberIDs.filter(id => id === s.a)).toHaveLength(1);
  expect(s.platform.document.roomChats!.messages.filter(message => message.id === f.operationID)).toHaveLength(1);
  expect(s.platform.document.roomChatByAccount?.[s.a]?.photoSelections).toBeUndefined();
});
test("starting photo import saves a private operation without membership, message or text-draft changes", async () => {
  const s = await setup();
  await s.call("chat.draft", {
    roomID,
    text: f.text,
    submissionID: f.textSubmissionID,
  });
  const text = structuredClone(s.state().roomChat!.drafts[roomID]),
    members = structuredClone(s.room().memberIDs);
  await s.begin();
  expect(s.selection()).toEqual({ mediaOperationID: f.operationID });
  expect(s.state().roomChat!.drafts[roomID]).toEqual(text);
  expect(s.room().memberIDs).toEqual(members);
  expect(s.state().roomChat!.messages).toHaveLength(14);
  const before = structuredClone(s.platform.document);
  await s.begin();
  expect(s.platform.document).toEqual(before);
});
test("system-picker cancellation or cold interruption with no file clears only the pending operation", async () => {
  const s = await setup();
  await s.begin();
  const members = structuredClone(s.room().memberIDs);
  await s.resolve();
  expect(s.selection()).toBeUndefined();
  expect(s.room().memberIDs).toEqual(members);
  expect(s.state().roomChat!.messages).toHaveLength(14);
  const before = structuredClone(s.platform.document);
  await s.cancel();
  expect(s.platform.document).toEqual(before);
});
test("active picker cannot resolve early; explicit cancel stops its operation and is idempotent", async () => {
  const s = await setup();
  await s.begin();
  s.platform.pickingOperations.set(f.operationID, s.a);
  const before = structuredClone(s.platform.document);
  await expect(s.resolve()).rejects.toThrow("chat.photo.picking");
  expect(s.platform.document).toEqual(before);
  await s.cancel();
  expect(s.platform.pickingOperations.has(f.operationID)).toBe(false);
  expect(s.selection()).toBeUndefined();
  await s.cancel();
});
test("failed adoption retains durable operation, cold runtime recovers the same native-owned photo", async () => {
  const s = await setup();
  await s.begin();
  s.file();
  s.platform.failWrite = true;
  await expect(s.resolve()).rejects.toThrow();
  expect(
    s.platform.document.roomChatByAccount![s.a]!.photoSelections![roomID],
  ).toEqual({ mediaOperationID: f.operationID });
  s.platform.failWrite = false;
  const cold = new BusinessRuntime(s.platform.call, auth, s.platform.clock);
  await cold.execute("bootstrap");
  const recovered = await cold.execute("chat.photo.resolve", s.params, s.a);
  expect(recovered.roomChat!.photoSelections![roomID]).toEqual({
    mediaOperationID: f.operationID,
    mediaID: f.photoID,
  });
});
test("photo publication requires confirmation and commits member, one image message and candidate clear together, keeping text", async () => {
  const s = await setup();
  await s.call("chat.draft", {
    roomID,
    text: f.text,
    submissionID: f.textSubmissionID,
  });
  await s.begin();
  s.file();
  await s.resolve();
  const before = structuredClone(s.platform.document);
  await expect(s.send(false)).rejects.toThrow("chat.joinRequired");
  expect(s.platform.document).toEqual(before);
  await s.send();
  expect(s.room().memberIDs.filter((id) => id === s.a)).toHaveLength(1);
  expect(s.selection()).toBeUndefined();
  const message = s
    .state()
    .roomChat!.messages.find((m) => m.id === f.operationID)!;
  expect(message.kind).toBe("photo");
  expect(message.photoMediaIDs).toEqual([f.photoID]);
  expect(message.body).toBeUndefined();
  expect(s.state().roomChat!.drafts[roomID]).toEqual({
    text: f.text,
    submissionID: f.textSubmissionID,
  });
});
test("failed send keeps candidate and membership; concurrent retries publish exactly once", async () => {
  const s = await setup();
  await s.begin();
  s.file();
  await s.resolve();
  const before = structuredClone(s.platform.document);
  s.platform.failWrite = true;
  await expect(s.send()).rejects.toThrow();
  expect(s.platform.document).toEqual(before);
  s.platform.failWrite = false;
  await Promise.all([s.send(), s.send()]);
  expect(
    s.platform.document.roomChats!.messages.filter(
      (m) => m.id === f.operationID,
    ),
  ).toHaveLength(1);
  expect(s.room().memberIDs.filter((id) => id === s.a)).toHaveLength(1);
});
test("actual platform proof enforces size, format, dimensions, missing files and one photo, never caller metadata", async () => {
  for (const patch of [{ width: 2049 }, { bytes: 10000001 }, { width: 0 }]) {
    const s = await setup();
    await s.begin();
    s.file(patch);
    await expect(s.resolve()).rejects.toThrow();
    expect(s.selection()!.mediaID).toBeUndefined();
  }
  const s = await setup();
  await s.begin();
  s.file();
  s.platform.media.set(f.secondPhotoID, {
    ...s.platform.media.get(f.photoID)!,
    id: f.secondPhotoID,
  });
  await expect(s.resolve()).rejects.toThrow("chat.photo.single");
  s.platform.media.delete(f.secondPhotoID);
  s.platform.unavailableMedia.add(f.photoID);
  await expect(s.resolve()).rejects.toThrow("media.missing");
  s.platform.unavailableMedia.clear();
  await s.resolve();
  s.platform.media.get(f.photoID)!.mime = "audio/mp4";
  await expect(s.send()).rejects.toThrow("media.missing");
  expect(s.selection()!.mediaID).toBe(f.photoID);
});
test("a foreign operation or caller-supplied fake image cannot create a photo candidate or message", async () => {
  const s = await setup();
  await s.begin();
  s.file({ ownerID: qa.accountB });
  await s.call("chat.photo.resolve", {
    ...s.params,
    items: [
      { id: f.photoID, width: 1, height: 1, bytes: 1, mime: "image/jpeg" },
    ],
  });
  expect(s.selection()).toBeUndefined();
  await expect(s.send()).rejects.toThrow("chat.photo.stale");
  expect(s.state().roomChat!.messages).toHaveLength(14);
});
test("late begin/resolve retries cannot resurrect a sent candidate; cancellation cannot remove a sent photo", async () => {
  const s = await setup();
  await s.begin();
  s.file();
  await s.resolve();
  await s.send();
  const before = structuredClone(s.platform.document);
  await s.begin();
  await s.resolve();
  await s.send(false);
  expect(s.platform.document).toEqual(before);
  await s.call("chat.photo.begin", {
    roomID,
    mediaOperationID: f.secondOperationID,
  });
  const withNextCandidate = structuredClone(s.platform.document);
  await s.begin();
  await s.resolve();
  await s.send(false);
  expect(s.platform.document).toEqual(withNextCandidate);
  await expect(s.cancel()).rejects.toThrow("chat.photo.alreadySent");
  await expect(
    s.call("chat.photo.send", {
      ...s.params,
      mediaID: f.secondPhotoID,
      confirmJoin: true,
    }),
  ).rejects.toThrow("chat.conflictingSubmission");
});
test("stable operation IDs cannot be reused for a text draft, another room or an existing text message", async () => {
  const s = await setup();
  await s.call("chat.draft", {
    roomID,
    text: f.text,
    submissionID: f.operationID,
  });
  await expect(s.begin()).rejects.toThrow("chat.conflictingSubmission");
  const t = await setup();
  await t.begin();
  t.platform.pickingOperations.set(f.operationID, t.a);
  await expect(
    t.call("chat.photo.cancel", { ...t.params, roomID: otherRoom }),
  ).rejects.toThrow("chat.photo.stale");
  expect(t.platform.pickingOperations.has(f.operationID)).toBe(true);
  await t.call("chat.photo.cancel", t.params);
  await expect(
    t.call("chat.photo.begin", {
      roomID,
      mediaOperationID: t.state().roomChat!.messages[0]!.id,
    }),
  ).rejects.toThrow("chat.conflictingSubmission");
});
test("public photo IDs share while private selection and text remain account-scoped across language and login changes", async () => {
  const s = await setup();
  await s.begin();
  s.file();
  await s.resolve();
  await s.send();
  await s.call("chat.photo.begin", {
    roomID,
    mediaOperationID: f.secondOperationID,
  });
  const privateA = structuredClone(s.platform.document.roomChatByAccount![s.a]);
  await s.call("language", { language: "th" });
  expect(s.platform.document.roomChatByAccount![s.a]).toEqual(privateA);
  await s.call("logout");
  await s.call("registration.begin", {
    email: qa.newEmail,
    password: qa.password,
  });
  await s.call("registration.verify", { code: qa.verificationCode });
  await s.call("registration.profile", {
    nickname: qa.nickname,
    avatarID: "rain",
    adult: true,
  });
  await s.call("registration.mood", { mood: "quiet" });
  await s.call("registration.finish");
  expect(s.state().roomChat!.photoSelections).toEqual({});
  expect(
    s.state().roomChat!.messages.find((m) => m.id === f.operationID)!
      .photoMediaIDs,
  ).toEqual([f.photoID]);
  expect(s.state().roomChat!.conversations).toEqual([]);
  expect(s.platform.document.roomChatByAccount![s.a]).toEqual(privateA);
});
test("blocked photo messages omit content, identity and media IDs, retain membership and do not count as unread", async () => {
  const s = await setup();
  await s.begin();
  s.file();
  await s.resolve();
  await s.send();
  const author = s.platform.document.community!.authors[0]!.id;
  s.platform.document.roomChats!.messages.push({
    id: f.secondOperationID,
    roomID,
    authorID: author,
    kind: "photo",
    photoMediaIDs: [f.secondPhotoID],
    createdAt: s.platform.document.roomChats!.messages.at(-1)!.createdAt,
  });
  const members = structuredClone(s.room().memberIDs);
  await s.call("safety.block", { userID: author });
  expect(s.state().roomChat!.messages.find(m => m.id === f.secondOperationID)).toBeUndefined();
  expect(s.room().memberIDs).toEqual(members);
});
test("account-removal policy drops pending operation and authored photos while retaining foreign selections", async () => {
  const s = await setup();
  await s.begin();
  s.file();
  await s.resolve();
  await s.send();
  await s.call("chat.photo.begin", {
    roomID,
    mediaOperationID: f.secondOperationID,
  });
  const b = qa.accountB;
  s.platform.document.roomChatByAccount![b] = {
    drafts: {},
    readIDs: { [roomID]: [f.operationID] },
    dismissedPrompts: [],
    photoSelections: {
      [roomID]: {
        mediaOperationID: f.textSubmissionID,
        mediaID: f.secondPhotoID,
      },
    },
  };
  const foreign = structuredClone(
    s.platform.document.roomChatByAccount![b]!.photoSelections,
  );
  const owner = s.platform.document.accounts.find((a) => a.id === s.a)!;
  const clean = applyAccountRemoval(
    s.platform.document,
    planAccountRemoval([s.platform.document], owner),
  );
  expect(clean.roomChats!.messages.some((m) => m.authorID === s.a)).toBe(false);
  expect(clean.roomChatByAccount![s.a]).toBeUndefined();
  expect(clean.roomChatByAccount![b]!.photoSelections).toEqual(foreign);
  expect(clean.roomChatByAccount![b]!.readIDs[roomID]).toEqual([]);
});
test("malformed private selection fails closed without resetting the saved operation", async () => {
  const s = await setup();
  await s.begin();
  (
    s.platform.document.roomChatByAccount![s.a]!.photoSelections![roomID] as any
  ).mediaOperationID = "broken";
  const before = structuredClone(s.platform.document);
  await s.call("bootstrap");
  expect(s.state().roomChatError).toBe(true);
  await expect(s.resolve()).rejects.toThrow("chat.loadFailed");
  expect(s.platform.document).toEqual(before);
});
