import { test, expect } from "@playwright/test";
import { BusinessRuntime } from "../src/business/runtime";
import { MemoryPlatform } from "./memory-platform";
import {
  planAccountRemoval,
  applyAccountRemoval,
} from "../src/business/accountRemoval";
import auth from "../src/data/local-auth.json" with { type: "json" };
import qa from "./fixtures/platform.json" with { type: "json" };
const roomID = "D2B00000-0000-4000-8000-000000000007",
  otherRoom = "D2B00000-0000-4000-8000-000000000001";
const messageID = "D4A11111-0000-4000-8000-000000000001",
  secondID = "D4A11111-0000-4000-8000-000000000002";
async function setup() {
  const platform = new MemoryPlatform(auth),
    runtime = new BusinessRuntime(platform.call, auth, platform.clock);
  let state = await runtime.execute("bootstrap");
  const call = async (m: string, p: any = {}) =>
    (state = await runtime.execute(m, p, state.account?.id ?? null));
  await call("consent", { accepted: true });
  await call("login", { email: auth.email, password: auth.password });
  const a = state.account!.id;
  return {
    platform,
    runtime,
    call,
    state: () => state,
    a,
    room: () =>
      platform.document.roomDirectory!.rooms.find((r) => r.id === roomID)!,
    draft: (text: string, id = messageID) =>
      call("chat.draft", { roomID, text, submissionID: id }),
    send: (text: string, confirmJoin = true, id = messageID) =>
      call("chat.send", { roomID, text, submissionID: id, confirmJoin }),
  };
}
test("room demo seeds once with independent real members, no auto join, messages or read state owned by current user", async () => {
  const s = await setup();
  expect(s.state().roomChat!.messages).toHaveLength(14);
  expect(s.state().roomChat!.conversations).toEqual([]);
  expect(
    s.platform.document.roomChats!.messages.every(
      (m) =>
        m.authorID !== s.a &&
        s.platform.document
          .roomDirectory!.rooms.find((r) => r.id === m.roomID)!
          .memberIDs.includes(m.authorID),
    ),
  ).toBe(true);
  const before = structuredClone(s.platform.document.roomChats);
  s.platform.time += 86400000;
  await s.call("bootstrap");
  expect(s.platform.document.roomChats).toEqual(before);
  expect(s.platform.document.roomChatByAccount?.[s.a]).toBeUndefined();
});
test("browsing an unjoined room does not join or mark messages read", async () => {
  const s = await setup(),
    before = structuredClone(s.platform.document);
  const ids = s
    .state()
    .roomChat!.messages.filter((m) => m.roomID === roomID)
    .map((m) => m.id);
  await s.call("chat.read", { roomID, messageIDs: ids });
  expect(s.platform.document).toEqual(before);
});
test("first send requires explicit membership confirmation and saves join/message/draft together", async () => {
  const s = await setup();
  await s.draft("  A little sky  ");
  const before = structuredClone(s.platform.document);
  await expect(s.send("  A little sky  ", false)).rejects.toThrow(
    "chat.joinRequired",
  );
  expect(s.platform.document).toEqual(before);
  await s.send("  A little sky  ");
  expect(s.room().memberIDs.filter((id) => id === s.a)).toHaveLength(1);
  expect(s.state().rooms.find((r) => r.id === roomID)!.joined).toBe(true);
  expect(s.state().roomChat!.drafts[roomID]).toBeUndefined();
  expect(
    s.state().roomChat!.messages.find((m) => m.id === messageID)!.body,
  ).toEqual({ en: "A little sky", th: "A little sky" });
});
test("send failure retains exact draft and does not join or create a message", async () => {
  const s = await setup();
  await s.draft("keep this input");
  const before = structuredClone(s.platform.document);
  s.platform.failWrite = true;
  await expect(s.send("keep this input")).rejects.toThrow();
  expect(s.platform.document).toEqual(before);
  s.platform.failWrite = false;
  await s.send("keep this input");
  expect(
    s.platform.document.roomChats!.messages.filter((m) => m.id === messageID),
  ).toHaveLength(1);
});
test("concurrent retries create one stable message, repeated same input is idempotent, conflicting input is rejected", async () => {
  const s = await setup();
  await Promise.all([s.send("one shared moment"), s.send("one shared moment")]);
  expect(
    s.platform.document.roomChats!.messages.filter((m) => m.id === messageID),
  ).toHaveLength(1);
  expect(s.room().memberIDs.filter((id) => id === s.a)).toHaveLength(1);
  await expect(s.send("changed text")).rejects.toThrow(
    "chat.conflictingSubmission",
  );
});
test("obsolete draft write after successful send cannot resurrect input or overwrite a newer draft", async () => {
  const s = await setup();
  await s.send("first");
  await s.draft("late old input");
  expect(s.state().roomChat!.drafts[roomID]).toBeUndefined();
  await s.draft("new input", secondID);
  await s.draft("late old input");
  await s.send("first");
  expect(s.state().roomChat!.drafts[roomID]).toEqual({
    text: "new input",
    submissionID: secondID,
  });
});
test("send uses grapheme count 1–500, whitespace cannot send, and a failed oversize draft stays available", async () => {
  const s = await setup();
  for (const value of ["", " \n\t ", "🌤️".repeat(501)])
    await expect(s.send(value)).rejects.toThrow("chat.textInvalid");
  await s.draft("🌤️".repeat(501));
  await expect(s.send("🌤️".repeat(501))).rejects.toThrow("chat.textInvalid");
  expect(s.state().roomChat!.drafts[roomID]!.text).toBe("🌤️".repeat(501));
  await s.send("🌤️".repeat(500));
  expect(
    s.state().roomChat!.messages.find((m) => m.id === messageID)!.body!.en,
  ).toBe("🌤️".repeat(500));
});
test("invalid IDs, nonboolean confirmation, stale draft and foreign message-ID reuse cannot mutate state", async () => {
  const s = await setup();
  await s.draft("input");
  const before = structuredClone(s.platform.document);
  const invalid = [
    { roomID: "none", text: "x", submissionID: messageID, confirmJoin: true },
    { roomID, text: "x", submissionID: "none", confirmJoin: true },
    { roomID, text: "x", submissionID: messageID, confirmJoin: "yes" },
    { roomID, text: "x", submissionID: secondID, confirmJoin: true },
    {
      roomID,
      text: "x",
      submissionID: s.state().roomChat!.messages[0]!.id,
      confirmJoin: true,
    },
  ];
  for (const p of invalid) {
    await expect(s.call("chat.send", p)).rejects.toThrow();
    expect(s.platform.document).toEqual(before);
  }
});
test("reads are per stable message ID, only displayed valid room records can be marked", async () => {
  const s = await setup();
  await s.send("first");
  const c = () =>
    s.state().roomChat!.conversations.find((c) => c.roomID === roomID)!;
  expect(c().unread).toBe(2);
  const ids = s
    .state()
    .roomChat!.messages.filter((m) => m.roomID === roomID)
    .map((m) => m.id);
  await s.call("chat.read", { roomID, messageIDs: ids });
  expect(c().unread).toBe(0);
  const before = structuredClone(s.platform.document);
  await s.call("chat.read", { roomID, messageIDs: ids });
  expect(s.platform.document).toEqual(before);
  await expect(
    s.call("chat.read", {
      roomID,
      messageIDs: [
        s.state().roomChat!.messages.find((m) => m.roomID === otherRoom)!.id,
      ],
    }),
  ).rejects.toThrow("chat.invalid");
});
test("draft, prompt dismissal and current read state survive fresh runtime and language switch without changing text or IDs", async () => {
  const s = await setup();
  await s.send("first");
  await s.draft("ข้อความจากฉัน", secondID);
  await s.call("chat.dismissPrompt", { roomID });
  await s.call("chat.dismissPrompt", { roomID });
  const before = structuredClone(s.platform.document.roomChatByAccount);
  await s.call("language", { language: "th" });
  expect(s.platform.document.roomChatByAccount).toEqual(before);
  const cold = await new BusinessRuntime(
    s.platform.call,
    auth,
    s.platform.clock,
  ).execute("bootstrap");
  expect(cold.roomChat!.drafts[roomID]!.text).toBe("ข้อความจากฉัน");
  expect(cold.roomChat!.dismissedPrompts).toEqual([roomID]);
});
test("A/B drafts and read cursors isolate, public messages share without automatic B membership", async () => {
  const s = await setup();
  await s.send("A public moment");
  await s.draft("A private input", secondID);
  const aPrivate = structuredClone(s.platform.document.roomChatByAccount![s.a]);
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
  const b = s.state().account!.id;
  expect(b).not.toBe(s.a);
  expect(s.state().roomChat!.messages.some((m) => m.id === messageID)).toBe(
    true,
  );
  expect(s.state().roomChat!.drafts).toEqual({});
  expect(s.state().roomChat!.conversations).toEqual([]);
  await s.draft("B private input", "D4A11111-0000-4000-8000-000000000003");
  expect(s.platform.document.roomChatByAccount![s.a]).toEqual(aPrivate);
  await s.call("logout");
  await s.call("login", { email: auth.email, password: auth.password });
  expect(s.state().roomChat!.drafts[roomID]!.text).toBe("A private input");
});
test("blocked room messages are omitted and do not count as unread; room membership stays", async () => {
  const s = await setup();
  await s.send("first");
  const author = s
      .state()
      .roomChat!.messages.find((m) => m.roomID === roomID && !m.own)!.authorID,
    members = structuredClone(s.room().memberIDs);
  await s.call("safety.block", { userID: author });
  const hidden = s
    .state()
    .roomChat!.messages.filter((m) => m.authorID === author);
  expect(hidden).toHaveLength(0);
  expect(
    s.state().roomChat!.conversations.find((c) => c.roomID === roomID)!.unread,
  ).toBe(1);
  expect(s.room().memberIDs).toEqual(members);
  await s.call("safety.unblock", { userID: author });
  expect(
    s
      .state()
      .roomChat!.messages.filter((m) => m.authorID === author)
      .every((m) => !m.hidden && !!m.body),
  ).toBe(true);
});
test("account deletion removes authored room messages, private state, membership and foreign read references only", async () => {
  const s = await setup();
  await s.send("erase this");
  const owner = s.platform.document.accounts.find((a) => a.id === s.a)!;
  const foreign = qa.accountB;
  s.platform.document.roomChatByAccount![foreign] = {
    drafts: {},
    readIDs: {
      [roomID]: [messageID, s.platform.document.roomChats!.messages[0]!.id],
    },
    dismissedPrompts: [],
  };
  const plan = planAccountRemoval([s.platform.document], owner),
    clean = applyAccountRemoval(s.platform.document, plan);
  expect(clean.roomChats!.messages.some((m) => m.authorID === s.a)).toBe(false);
  expect(clean.roomChats!.messages).toHaveLength(14);
  expect(clean.roomChatByAccount![s.a]).toBeUndefined();
  expect(clean.roomChatByAccount![foreign]!.readIDs[roomID]).toEqual([
    s.platform.document.roomChats!.messages[0]!.id,
  ]);
  expect(
    clean.roomDirectory!.rooms.find((r) => r.id === roomID)!.memberIDs,
  ).not.toContain(s.a);
  expect(applyAccountRemoval(clean, plan)).toEqual(clean);
});
test("malformed private chat state reports a recoverable failure without resetting drafts or other features", async () => {
  const s = await setup();
  await s.draft("preserve this");
  (s.platform.document.roomChatByAccount![s.a] as any).readIDs = [];
  const before = structuredClone(s.platform.document);
  await s.call("bootstrap");
  expect(s.state().roomChatError).toBe(true);
  expect(s.state().roomChat).toBeUndefined();
  expect(s.state().rooms).toHaveLength(7);
  for (const method of ["chat.draft", "chat.send", "chat.dismissPrompt"])
    await expect(
      s.call(method, {
        roomID,
        text: "retry",
        submissionID: messageID,
        confirmJoin: true,
      }),
    ).rejects.toThrow("chat.loadFailed");
  expect(s.platform.document).toEqual(before);
});
test("malformed message table is not reseeded or discarded on bootstrap", async () => {
  const s = await setup();
  (s.platform.document.roomChats!.messages[0] as any).body = null;
  const before = structuredClone(s.platform.document.roomChats);
  await s.call("bootstrap");
  expect(s.state().roomChatError).toBe(true);
  expect(s.platform.document.roomChats).toEqual(before);
});
test("a damaged directory does not crash startup or permanently seed an empty message table", async () => {
  const s = await setup(), directory = structuredClone(s.platform.document.roomDirectory);
  delete s.platform.document.roomChats;
  (s.platform.document as any).roomDirectory = { version: 1 };
  await s.call("bootstrap");
  expect(s.state().roomError).toBe(true);
  expect(s.state().roomChatError).toBe(true);
  expect(s.platform.document.roomChats).toBeUndefined();
  s.platform.document.roomDirectory = directory;
  await s.call("bootstrap");
  expect(s.state().roomChat!.messages).toHaveLength(14);
  expect(s.state().roomChatError).toBe(false);
});
