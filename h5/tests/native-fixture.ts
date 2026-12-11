// Browser-only platform double. It stores bytes and credential capabilities;
// production BusinessRuntime still executes every rule and DTO calculation.
export function installNativeFixture() {
  const qa = window as any;
  qa.installNativeFixture = (s: any) => {
    const date = (ms: number) => (ms - 978307200000) / 1000;
    const now = date(Date.now());
    const id = s.account?.id ?? "00000000-0000-4000-8000-000000000001";
    const verified = ["verified", "profile", "weather"].includes(s.route);
    const account = {
      ...(s.account ?? {}),
      id,
      email: s.account?.email ?? s.pending?.email ?? "layout@example.com",
      nickname: s.account?.nickname ?? s.pending?.nickname ?? "",
      avatarID: s.account?.avatarID ?? s.pending?.avatarID ?? "cloud_friend",
      credentialRef: "fixture-secret-ref",
      starterCharacterIDs: s.account?.starterCharacterIDs ?? [],
      collectedCharacters: s.account?.collectedCharacters ?? {},
      timeZoneID: "Asia/Bangkok",
      profileCompleted: !!s.account || s.route === "weather",
      firstMoodCompleted: !!s.account,
      adultDeclaration: !!s.account,
      interestIDs: s.account?.interestIDs ?? [],
    };
    const authors = new Map<string, any>();
    const members = Array.from(
      { length: Math.max(0, ...s.rooms.map((r: any) => r.members ?? 0)) },
      (_, i) => "fixture-member-" + i,
    );
    for (const member of members)
      authors.set(member, {
        id: member,
        name: { en: "Member", th: "สมาชิก" },
        avatarAsset: "AvatarCloud",
        characterID: "cloud_friend",
      });
    const community: any = {
      authors: [],
      posts: [],
      replies: [],
      likes: [],
      votes: [],
      follows: [],
      replyDrafts: {},
    };
    for (const post of s.posts) {
      authors.set(post.authorID, {
        id: post.authorID,
        name: { en: post.authorName, th: post.authorName },
        avatarAsset: post.avatar,
        characterID: "cloud_friend",
      });
      community.posts.push({
        ...post,
        createdAt: date(post.createdAt),
        poll: post.poll
          ? { ...post.poll, closesAt: date(post.poll.closesAt) }
          : undefined,
      });
      for (const reply of post.replies ?? []) {
        community.replies.push({
          ...reply,
          postID: post.id,
          createdAt: date(reply.createdAt),
        });
        authors.set(reply.authorID, {
          id: reply.authorID,
          name: { en: reply.authorName, th: reply.authorName },
          avatarAsset: reply.avatar,
          characterID: "cloud_friend",
        });
      }
      if (post.liked) community.likes.push({ userID: id, postID: post.id });
      if (post.following)
        community.follows.push({ userID: id, authorID: post.authorID });
      if (post.draft) community.replyDrafts[id + ":" + post.id] = post.draft;
    }
    community.authors = [...authors.values()];
    const pending = s.pending
      ? {
          ...s.pending,
          credentialRef: "fixture-secret-ref",
          resumeOnLaunch: !["welcome", "login", "eula", "form"].includes(
            s.route,
          ),
          verifiedUserID: verified ? id : undefined,
          adultDeclaration: s.pending.adult,
          selectedMood: s.pending.mood ?? undefined,
          characterScrollOffset: 0,
        }
      : undefined;
    const records: any = {};
    for (const [key, value] of Object.entries(s.mindRecords ?? {}) as [
      string,
      any,
    ][])
      records[key] = {
        active: value.active
          ? { ...value.active, userID: id, createdAt: now, updatedAt: now }
          : undefined,
        latest: value.latest
          ? {
              ...value.latest,
              userID: id,
              testID: key,
              version: "mind-test-v1",
              completedAt: date(value.latest.completedAt),
            }
          : undefined,
      };
    let document: any = {
      schemaVersion: 1,
      seedInitialized: true,
      wemuaEULAAccepted: s.consent,
      wemuaPreferredLanguage: s.language,
      accounts: [account],
      session: s.account ? { userID: id } : undefined,
      pendingRegistration: pending,
      registrationFormActive: s.route === "form",
      registrationEmailDraft: s.emailDraft,
      verificationChallenges: pending
        ? {
            [pending.email]: {
              id: "fixture-challenge",
              issuedAt: now,
              expiresAt: date(s.pending.expiresAt),
              resendAvailableAt: date(s.pending.resendAt),
            },
          }
        : {},
      community,
      moodRecords: [],
      roomDirectory: {
        version: 1,
        topics: s.topics ?? [],
        rooms: s.rooms.map((r: any) => ({
          ...r,
          memberIDs: members.slice(0, r.members),
        })),
      },
      mindRoomMetadata: s.recommendationMetadata,
      mindTests: { recordsByAccount: { [id]: records } },
      h5NavigationByAccount: s.navigation ? { [id]: s.navigation } : {},
    };
    // Optional protected-file snapshot supplied by H5 QA for cold-view tests.
    // This is test-only transport state, never browser business persistence.
    if(s.document) document=structuredClone(s.document);
    // 指定页面的界面夹具表示该窗口已经打开过；appLaunch 用于专门验证全新窗口。
    if (!s.appLaunch && document.h5NavigationByAccount?.[document.session?.userID]) {
      qa.sessionStorage?.setItem("wemua.window.ready", "1");
    }
    let revision = 0,
      reads = 0;
    qa.roomMessages ??= [];
    qa.webkit = {
      messageHandlers: {
        wemua: {
          postMessage: async (input: any) => {
            const r = structuredClone(input);
            qa.roomMessages.push(r.method);
            const response = (data: any) => ({
              id: r.id,
              ok: true,
              data: structuredClone(data),
            });
            if (r.method === "storage.read") {
              reads++;
              if (qa.roomDelay && reads === 2)
                await new Promise<void>((resolve) => {
                  qa.releaseRoomRead = resolve;
                });
              if (qa.roomFail && reads > 1)
                return {
                  id: r.id,
                  ok: false,
                  error: { code: "read", messageKey: "rooms.loadFailed" },
                };
            } else if (r.method === "storage.commit") {
              if (r.params.revision !== String(revision))
                throw new Error("Stale fixture revision");
              document = r.params.document;
              revision++;
            } else if (r.method === "vault.exists")
              return response({
                exists: document.accounts.some(
                  (a: any) => a.email === r.params.key,
                ),
              });
            else if (r.method === "vault.prepare")
              return response({ credentialRef: "fixture-secret-ref" });
            else
              throw new Error(
                "Retired native business method invoked: " + r.method,
              );
            return response({
              document,
              revision: String(revision),
              scopeID:
                document.session?.userID ??
                document.pendingRegistration?.verifiedUserID ??
                null,
              environment: {
                languages: [s.language],
                timeZoneID: "Asia/Bangkok",
                now: Date.now(),
              },
            });
          },
        },
      },
    };
  };
}
