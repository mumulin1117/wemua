import { expect, test } from "@playwright/test";
import { BusinessRuntime } from "../src/business/runtime";
import { canPublish } from "../src/business/publishing";
import auth from "../src/data/local-auth.json" with { type: "json" };
import { MemoryPlatform } from "./memory-platform";
import fixture from "./fixtures/voice.json" with { type: "json" };

const voice = {
  rawMediaID: fixture.rawID,
  mediaID: fixture.rawID,
  duration: fixture.duration,
  disguise: false,
};

async function setup() {
  const platform = new MemoryPlatform(auth);
  const runtime = new BusinessRuntime(platform.call, auth, platform.clock);
  await runtime.execute("bootstrap");
  await runtime.execute("consent", { accepted: true });
  const signedIn = await runtime.execute("login", auth);
  const owner = signedIn.account!.id;
  const call = (method: string, params: unknown = {}) => runtime.execute(method, params, owner);
  const started = await call("publishing.open");
  const draft = started.publishing!.draft!;
  const save = (changes: Record<string, unknown>) => call("publishing.save", {
    draftID: draft.id,
    revision: draft.revision,
    fields: {
      body: fixture.body,
      mood: "quiet",
      topicID: null,
      topicEditorID: null,
      poll: null,
      pollEditor: null,
      editorPage: "main",
      topicQuery: "",
      ...changes,
    },
  });
  return { platform, owner, draft, call, save };
}

test("发帖草稿拒绝新增语音或进入语音编辑", async () => {
  const { platform, save } = await setup();
  const before = structuredClone(platform.document);
  await expect(save({ voiceDraft: voice })).rejects.toThrow("publishing.invalidDraft");
  await expect(save({ voiceEditor: { captureID: fixture.contextID } })).rejects.toThrow("publishing.invalidDraft");
  await expect(save({ editorPage: "voice" })).rejects.toThrow("publishing.invalidDraft");
  expect(platform.document).toEqual(before);
});

test("旧草稿保留文字、话题和历史附件，提交后只生成一条文字动态", async () => {
  const { platform, owner, draft, call, save } = await setup();
  const legacy = platform.document.publishingByAccount![owner]!.draft!;
  Object.assign(legacy, { editorPage: "voice", voiceDraft: voice, mood: "quiet" });
  const cold = await call("bootstrap");
  expect(canPublish(cold.publishing!.draft!)).toBe(false);
  await expect(call("publishing.submit", {
    draftID: draft.id, submissionID: draft.submissionID, revision: draft.revision,
  })).rejects.toThrow("publishing.empty");
  const revised = (await save({ topicID: "books" })).publishing!.draft!;
  expect(revised.voiceDraft).toEqual(voice);
  expect(canPublish(revised)).toBe(true);

  const params = { draftID: revised.id, submissionID: revised.submissionID, revision: revised.revision };
  platform.failWrite = true;
  await expect(call("publishing.submit", params)).rejects.toThrow();
  expect(platform.document.publishingByAccount![owner]!.draft!.voiceDraft).toEqual(voice);
  platform.failWrite = false;
  await call("publishing.submit", params);
  await call("publishing.submit", params);

  const rows = platform.document.community!.posts.filter(post => post.id === draft.submissionID);
  expect(rows).toHaveLength(1);
  expect(rows[0]!.body.en).toBe(fixture.body);
  expect(rows[0]!.topicID).toBe("books");
  expect(rows[0]).not.toHaveProperty("voice");
});
