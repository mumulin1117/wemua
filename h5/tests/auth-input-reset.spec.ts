import { test, expect } from "@playwright/test";
import { BusinessRuntime } from "../src/business/runtime";
import { MemoryPlatform } from "./memory-platform";
import auth from "../src/data/local-auth.json" with { type: "json" };
import qa from "./fixtures/platform.json" with { type: "json" };

async function setup() {
  const platform = new MemoryPlatform(auth);
  const runtime = new BusinessRuntime(platform.call, auth, platform.clock);
  let state = await runtime.execute("bootstrap");
  const call = async (method: string, params = {}) => {
    state = await runtime.execute(method, params, state.account?.id ?? null);
    return state;
  };
  await call("consent", { accepted: true });
  await call("registration.begin", { email: qa.newEmail, password: qa.password });
  return { platform, call, state: () => state };
}

test("auth reset clears code and email while preserving verification deadlines and existing accounts", async () => {
  const s = await setup();
  await s.call("registration.codeDraft", { code: "123" });
  const challenge = structuredClone(s.platform.document.verificationChallenges);
  const accounts = structuredClone(s.platform.document.accounts);
  await s.call("registration.leave", { page: "code" });
  expect(s.state().pending!.codeDraft).toBe("");
  expect(s.state().route).toBe("form");
  await s.call("registration.leave", { page: "form" });
  expect(s.state().emailDraft).toBe("");
  expect(s.state().route).toBe("welcome");
  expect(s.platform.document.verificationChallenges).toEqual(challenge);
  expect(s.platform.document.accounts).toEqual(accounts);
});

test("auth profile reset preserves verified identity and clears only the unfinished profile", async () => {
  const s = await setup();
  await s.call("registration.verify", { code: qa.verificationCode });
  await s.call("registration.stage", { stage: "profile" });
  await s.call("registration.profileDraft", { nickname: "Unsubmitted nickname", avatarID: "sunny", adult: true, scrollOffset: 20 });
  const accounts = structuredClone(s.platform.document.accounts);
  await s.call("registration.leave", { page: "profile" });
  expect(s.state().pending).toMatchObject({ nickname: "", avatarID: "moon_dreamer", adult: false, characterScrollOffset: 0 });
  expect(s.state().route).toBe("verified");
  expect(s.platform.document.accounts).toEqual(accounts);
});

test("auth weather reset preserves saved profile and only clears unfinished first-weather choice", async () => {
  const s = await setup();
  await s.call("registration.verify", { code: qa.verificationCode });
  await s.call("registration.profile", { nickname: qa.nickname, avatarID: "sunny", adult: true });
  await s.call("registration.mood", { mood: "quiet" });
  const accounts = structuredClone(s.platform.document.accounts);
  await s.call("registration.leave", { page: "weather" });
  expect(s.state().pending!.mood).toBeNull();
  expect(s.state().route).toBe("profile");
  expect(s.platform.document.accounts).toEqual(accounts);
});

test("auth reset write failure retains input and can be retried", async () => {
  const s = await setup();
  await s.call("registration.codeDraft", { code: "123" });
  const before = structuredClone(s.platform.document);
  s.platform.failWrite = true;
  await expect(s.call("registration.leave", { page: "code" })).rejects.toThrow();
  expect(s.platform.document).toEqual(before);
  s.platform.failWrite = false;
  await s.call("registration.leave", { page: "code" });
  expect(s.state().pending!.codeDraft).toBe("");
});
