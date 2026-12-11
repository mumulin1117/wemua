import { test, expect } from "@playwright/test";
import { BusinessRuntime } from "../src/business/runtime";
import { MemoryPlatform } from "./memory-platform";
import auth from "../src/data/local-auth.json" with { type: "json" };
import qa from "./fixtures/platform.json" with { type: "json" };
import type { PublishingDraft } from "../src/business/models";
async function setup() {
  const platform = new MemoryPlatform(auth),
    runtime = new BusinessRuntime(platform.call, auth, platform.clock);
  let state = await runtime.execute("bootstrap");
  const call = async (method: string, params: any = {}) =>
    (state = await runtime.execute(method, params, state.account?.id ?? null));
  await call("consent", { accepted: true });
  await call("login", auth);
  await call("publishing.open");
  const draft = () => state.publishing!.draft!;
  const save = (changes: any) => {
    const {
      body,
      mood,
      topicID,
      topicEditorID,
      poll,
      pollEditor,
      editorPage,
      topicQuery,
    } = draft();
    return call("publishing.save", {
      draftID: draft().id,
      revision: draft().revision,
      fields: {
        body,
        mood,
        topicID,
        topicEditorID,
        poll,
        pollEditor,
        editorPage,
        topicQuery,
        ...changes,
      },
    });
  };
  const submit = () => ({
    draftID: draft().id,
    submissionID: draft().submissionID,
    revision: draft().revision,
  });
  return { platform, runtime, call, state: () => state, draft, save, submit };
}
test("publishing draft persists working selections separately, uses today only and preserves old schema", async () => {
  const s = await setup();
  expect(s.draft().mood).toBeNull();
  await s.save({
    body: " 🌤️ วันนี้ ",
    mood: "quiet",
    topicID: "books",
    topicEditorID: "music",
    editorPage: "topic",
    topicQuery: "mu",
  });
  const cold = new BusinessRuntime(s.platform.call, auth, s.platform.clock);
  expect((await cold.execute("bootstrap")).publishing).toEqual(
    s.state().publishing,
  );
  await s.call("language", { language: "th" });
  await s.call("weather.save", { mood: "sunny" });
  expect(s.draft().mood).toBe("quiet");
  expect(s.draft().topicID).toBe("books");
  await s.save({ topicEditorID: null, editorPage: "main" });
  expect(s.draft().topicID).toBe("books");
  expect(s.platform.document.schemaVersion).toBe(1);
});
test("publishing rejects missing mood, blank topic-only body and over 500 graphemes", async () => {
  const s = await setup();
  await expect(s.call("publishing.submit", s.submit())).rejects.toThrow(
    "mood.required",
  );
  await s.save({ mood: "cloudy", body: " \n", topicID: "books" });
  await expect(s.call("publishing.submit", s.submit())).rejects.toThrow(
    "publishing.empty",
  );
  await s.save({ body: "👨‍👩‍👧‍👦".repeat(501) });
  await expect(s.call("publishing.submit", s.submit())).rejects.toThrow(
    "publishing.bodyLimit",
  );
  await s.save({ body: "👨‍👩‍👧‍👦".repeat(500) });
  await s.call("publishing.submit", s.submit());
  expect(s.state().posts[0]!.body.en).toBe("👨‍👩‍👧‍👦".repeat(500));
});
test("poll rules and failed publication are atomic; end time is commit plus 24 hours", async () => {
  const s = await setup();
  for (const poll of [
    { question: "?", options: ["x", " X "] },
    { question: "x".repeat(101), options: ["a", "b"] },
    { question: "?", options: ["a", "b".repeat(51)] },
  ]) {
    await s.save({ mood: "quiet", poll });
    await expect(s.call("publishing.submit", s.submit())).rejects.toThrow(
      "publishing.pollInvalid",
    );
  }
  await s.save({
    poll: { question: " Weekend? ", options: [" A walk ", "Read"] },
  });
  const input = s.submit(),
    before = structuredClone(s.platform.document);
  s.platform.failWrite = true;
  await expect(s.call("publishing.submit", input)).rejects.toThrow();
  expect(s.platform.document).toEqual(before);
  s.platform.failWrite = false;
  s.platform.time += 50000;
  await s.call("publishing.submit", input);
  const p = s.state().posts[0]!;
  expect(p.poll!.question.en).toBe("Weekend?");
  expect(p.poll!.closesAt).toBe(s.platform.time + 86400000);
  expect(p.counts).toEqual([0, 0]);
  expect(p.vote).toBeNull();
  await s.call("moment.vote", { postID: p.id, option: 0 });
  await expect(
    s.call("moment.vote", { postID: p.id, option: 1 }),
  ).rejects.toThrow();
});
test("parallel and cold submission creates one post; source/filter/offset and mine routes survive", async () => {
  const s = await setup();
  await s.call("publishing.leave", { draftID: s.draft().id, discard: true });
  await s.call("navigation.save", {
    selectedTab: "plaza",
    directory: "group",
    feed: "following",
    stacks: { plaza: [{ page: "compose" }] },
    offsets: { source: 173 },
    search: { plaza: "music" },
  });
  await s.call("publishing.open");
  await s.save({ body: "A small win.", mood: "sunny", topicID: "small_wins" });
  const input = s.submit(),
    n = s.state().posts.length;
  await Promise.all([
    s.call("publishing.submit", input),
    s.call("publishing.submit", input),
  ]);
  expect(s.state().posts).toHaveLength(n + 1);
  const cold = new BusinessRuntime(s.platform.call, auth, s.platform.clock);
  expect((await cold.execute("bootstrap")).publishing!.receipt).toEqual(
    s.state().publishing!.receipt,
  );
  await s.call("publishing.finish", { destination: "source" });
  expect(s.state().navigation).toMatchObject({
    selectedTab: "plaza",
    directory: "group",
    feed: "following",
    stacks: { plaza: [] },
    offsets: { source: 173 },
    search: { plaza: "music" },
  });
  await s.call("publishing.submit", input);
  expect(s.state().posts).toHaveLength(n + 1);
  await s.call("publishing.finish", { destination: "mine" });
  expect(s.state().navigation!.stacks.me).toEqual([{ page: "myMoments" }]);
  expect(s.state().posts[0]!.topic!.en).toBe("Small wins");
});
test("failed saves retain inputs, failed finish retains receipt; stale submission cannot delete newer draft", async () => {
  const s = await setup();
  await s.save({ body: "Keep this", mood: "quiet" });
  const stale = s.submit(),
    before = structuredClone(s.platform.document);
  s.platform.failWrite = true;
  await expect(s.save({ body: "Retry this" })).rejects.toThrow();
  expect(s.platform.document).toEqual(before);
  s.platform.failWrite = false;
  await s.save({ body: "Retry this" });
  await expect(s.call("publishing.submit", stale)).rejects.toThrow(
    "publishing.stale",
  );
  const input = s.submit();
  await s.call("publishing.submit", input);
  s.platform.failWrite = true;
  await expect(
    s.call("publishing.finish", { destination: "mine" }),
  ).rejects.toThrow();
  expect(
    s.platform.document.publishingByAccount![s.state().account!.id]!.receipt,
  ).toBeTruthy();
  s.platform.failWrite = false;
  await s.call("publishing.finish", { destination: "source" });
  await s.call("publishing.open");
  await expect(s.call("publishing.submit", input)).rejects.toThrow(
    "publishing.stale",
  );
  expect(s.draft()).toBeTruthy();
});
test("account A/B independent drafts, explicit discard and language do not reset unrelated data", async () => {
  const s = await setup();
  await s.save({ body: "Account A", mood: "quiet" });
  const a = structuredClone(s.draft());
  await s.call("publishing.leave", { draftID: a.id, discard: false });
  await s.call("logout");
  await s.call("registration.begin", {
    email: qa.newEmail,
    password: qa.password,
  });
  await s.call("registration.verify", { code: qa.verificationCode });
  await s.call("registration.profile", {
    nickname: qa.nickname,
    avatarID: "sunny",
    adult: true,
  });
  await s.call("registration.mood", { mood: "rainy" });
  await s.call("registration.finish");
  expect(s.state().publishing).toEqual({});
  await s.call("publishing.open");
  expect(s.draft().mood).toBe("rainy");
  await s.save({ body: "Account B" });
  await s.call("publishing.leave", { draftID: s.draft().id, discard: true });
  expect(s.state().publishing!.draft).toBeUndefined();
  await s.call("logout");
  await s.call("login", auth);
  expect(s.draft()).toEqual(a);
  expect(s.state().account!.collectedCharacters).toEqual({});
});

test("feed chronology is independent of native account-merge row order", async () => {
  const s = await setup();
  await s.save({ body: "Newest moment", mood: "quiet" });
  await s.call("publishing.submit", s.submit());
  const postID = s.state().publishing!.receipt!.postID;
  s.platform.document.community!.posts.sort(
    (a, b) => a.createdAt - b.createdAt,
  );
  const persistedOrder = s.platform.document.community!.posts.map((p) => p.id);
  const cold = new BusinessRuntime(s.platform.call, auth, s.platform.clock);
  expect((await cold.execute("bootstrap")).posts[0]!.id).toBe(postID);
  expect(s.platform.document.community!.posts.map((p) => p.id)).toEqual(
    persistedOrder,
  );
});
