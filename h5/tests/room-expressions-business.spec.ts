import { test, expect } from "@playwright/test";
import { BusinessRuntime } from "../src/business/runtime";
import { MemoryPlatform } from "./memory-platform";
import auth from "../src/data/local-auth.json" with { type: "json" };
import { expressions } from "../src/business/roomExpressions";
import {
  planAccountRemoval,
  applyAccountRemoval,
} from "../src/business/accountRemoval";
const roomID = "D2B00000-0000-4000-8000-000000000007",
  submissionID = "D4E11111-0000-4000-8000-000000000001",
  secondID = "D4E11111-0000-4000-8000-000000000002",
  emojiID = "weather-expression-06";
async function setup() {
  const p = new MemoryPlatform(auth),
    r = new BusinessRuntime(p.call, auth, p.clock);
  let state = await r.execute("bootstrap");
  const call = async (m: string, v: any = {}) =>
    (state = await r.execute(m, v, state.account?.id ?? null));
  await call("consent", { accepted: true });
  await call("login", { email: auth.email, password: auth.password });
  const a = state.account!.id,
    params = { roomID, submissionID, emojiID };
  return {
    p,
    r,
    call,
    a,
    params,
    state: () => state,
    select: () => call("chat.expression.select", params),
    send: (confirmJoin = true) =>
      call("chat.expression.send", { ...params, confirmJoin }),
    row: () => p.document.roomChatByAccount?.[a],
  };
}
test("twelve stable local resources use the actual packed rectangles and no display text IDs", () => {
  expect(expressions).toHaveLength(12);
  expect(new Set(expressions.map((x) => x.id)).size).toBe(12);
  for (const e of expressions) {
    expect(e.video).toBe("./expressions/" + e.id + ".mp4");
    expect(e.info.aFrame).toEqual([754, 0, 375, 667]);
    expect(e.info.rgbFrame).toEqual([0, 0, 750, 1334]);
  }
});
test("select alone never joins or sends, cold restore keeps candidate and independent text/photo drafts", async () => {
  const s = await setup();
  await s.call("chat.draft", { roomID, text: "keep", submissionID: secondID });
  await s.call("chat.photo.begin", {
    roomID,
    mediaOperationID: "D4E11111-0000-4000-8000-000000000003",
  });
  const before = structuredClone(s.p.document);
  await s.select();
  expect(s.p.document.roomChats).toEqual(before.roomChats);
  expect(s.p.document.roomDirectory).toEqual(before.roomDirectory);
  const restored = await new BusinessRuntime(s.p.call, auth, s.p.clock).execute(
    "bootstrap",
  );
  expect(restored.roomChat!.expressionSelections![roomID]).toEqual({
    emojiID,
    submissionID,
  });
  expect(restored.roomChat!.drafts[roomID]!.text).toBe("keep");
  expect(restored.roomChat!.photoSelections![roomID]).toBeTruthy();
});
test("first send requires join, atomic failure preserves candidate, retry and old retry each create only one message", async () => {
  const s = await setup();
  await s.select();
  await expect(s.send(false)).rejects.toThrow("chat.joinRequired");
  const before = structuredClone(s.p.document);
  s.p.failWrite = true;
  await expect(s.send()).rejects.toThrow();
  expect(s.p.document).toEqual(before);
  s.p.failWrite = false;
  await Promise.all([s.send(), s.send()]);
  expect(s.row()?.expressionSelections?.[roomID]).toBeUndefined();
  expect(
    s.p.document.roomChats!.messages.filter((m) => m.id === submissionID),
  ).toHaveLength(1);
  const msg = s.state().roomChat!.messages.find((m) => m.id === submissionID)!;
  expect(msg.emojiID).toBe(emojiID);
  expect(s.state().rooms.find((r) => r.id === roomID)!.joined).toBe(true);
  await s.call("chat.expression.select", {
    roomID,
    emojiID: "weather-expression-01",
    submissionID: secondID,
  });
  await s.send();
  expect(s.row()!.expressionSelections![roomID]!.submissionID).toBe(secondID);
  await expect(
    s.call("chat.expression.send", {
      ...s.params,
      emojiID: "weather-expression-02",
      confirmJoin: true,
    }),
  ).rejects.toThrow("chat.conflictingSubmission");
});
test("discard is explicit, no send without candidate, invalid resource and conflicting IDs cannot change state", async () => {
  const s = await setup(),
    before = structuredClone(s.p.document);
  await expect(s.send()).rejects.toThrow("expression.stale");
  for (const emojiID of [
    "../media/private",
    "https://example.com/a",
    "weather-expression-99",
    "ง่วงนอน",
  ])
    await expect(
      s.call("chat.expression.select", { ...s.params, emojiID }),
    ).rejects.toThrow("expression.invalid");
  expect(s.p.document).toEqual(before);
  await s.select();
  await s.call("chat.expression.discard", s.params);
  expect(s.row()!.expressionSelections![roomID]).toBeUndefined();
  expect(s.p.document.roomChats).toEqual(before.roomChats);
  await s.call("chat.draft", { roomID, text: "draft", submissionID });
  await expect(s.select()).rejects.toThrow("chat.conflictingSubmission");
});
test("EN/TH keeps identical message IDs, hidden expression strips payload, removal deletes only own messages and candidates", async () => {
  const s = await setup();
  await s.select();
  await s.send();
  const message = s
    .state()
    .roomChat!.messages.find((m) => m.id === submissionID)!;
  await s.call("language", { language: "th" });
  expect(
    s.state().roomChat!.messages.find((m) => m.id === submissionID),
  ).toEqual(message);
  await s.call("chat.expression.select", {
    roomID,
    submissionID: secondID,
    emojiID: "weather-expression-01",
  });
  const privateA = structuredClone(s.row());
  await s.call("logout");
  await s.call("registration.begin", {
    email: "expression-b@example.com",
    password: auth.password,
  });
  await s.call("registration.verify", { code: auth.verificationCode });
  await s.call("registration.profile", {
    nickname: "Another Sky",
    avatarID: "rain",
    adult: true,
  });
  await s.call("registration.mood", { mood: "quiet" });
  await s.call("registration.finish");
  const b = s.state().account!.id;
  expect(s.state().roomChat!.expressionSelections).toEqual({});
  expect(
    s.state().roomChat!.messages.find((m) => m.id === submissionID)?.emojiID,
  ).toBe(emojiID);
  expect(s.state().roomChat!.conversations).toEqual([]);
  await expect(s.call("chat.expression.select", s.params)).rejects.toThrow(
    "chat.conflictingSubmission",
  );
  await s.call("safety.block", { userID: s.a });
  expect(s.state().roomChat!.messages.find(m => m.id === submissionID)).toBeUndefined();
  await s.call("chat.expression.select", {
    roomID,
    submissionID: "D4E11111-0000-4000-8000-000000000003",
    emojiID: "weather-expression-02",
  });
  expect(s.p.document.roomChatByAccount![s.a]).toEqual(privateA);
  const privateB = structuredClone(s.p.document.roomChatByAccount![b]);
  const original = structuredClone(
    s.p.document.roomChats!.messages.filter((m) => m.authorID !== s.a),
  );
  const removed = applyAccountRemoval(
    s.p.document,
    planAccountRemoval(
      [s.p.document],
      s.p.document.accounts.find((a) => a.id === s.a)!,
    ),
  );
  expect(removed.roomChats!.messages).toEqual(original);
  expect(removed.roomChatByAccount?.[s.a]).toBeUndefined();
  expect(removed.roomChatByAccount?.[b]).toEqual(privateB);
});

test('直接点选时加入与发帖同次保存，重复请求不重发且保留其他候选',async()=>{
  const s = await setup();
  await s.select();
  const params = {...s.params, emojiID:'weather-expression-02', submissionID:secondID, confirmJoin:true};
  const before = structuredClone(s.p.document);
  s.p.failWrite = true;
  await expect(s.call('chat.expression.post',params)).rejects.toThrow();
  expect(s.p.document).toEqual(before);
  s.p.failWrite = false;
  for (let i=0;i<2;i++) await s.call('chat.expression.post',params);
  expect(s.p.document.roomChats!.messages.filter(m=>m.id===secondID)).toHaveLength(1);
  expect(s.p.document.roomDirectory!.rooms.find(r=>r.id===roomID)!.memberIDs.filter(id=>id===s.a)).toHaveLength(1);
  expect(s.row()?.expressionSelections?.[roomID]?.submissionID).toBe(submissionID);
});
