# Wemua Vue / WKWebView

This is the staged migration of the existing Wemua UIKit implementation. The native protected `WemuaStore` remains the only business database. There is no production browser account simulator, network backend, localStorage/IndexedDB account copy or external asset CDN.

## Build and run

Use the repository's current Node 24 environment:

```sh
cd /Users/linqian/Documents/wemua/h5
npm ci
npm run build
npm run sync:ios
```

Open the existing Xcode project and select **WemuanoneBed** or the compatible **WemuaH5** scheme, then an iPhone simulator. Every ordinary launch now loads bundled Vue without a feature flag. On 2026-11-11 the user explicitly requested removal of the old UIKit business pages; those controllers, their obsolete UI tests and scripts have been removed. Native startup/load-failure views, the single Bridge and protected data services remain. This cutover does not imply that all staged business and visual acceptance work is complete. See `docs/WEMUA_NATIVE_CLEANUP.md`.

`npm run sync:ios` 生成 `WemuanoneBed/WemuanoneBed/IntrospectionJournalSeed/IntrospectionJournalSeed.png`。构建脚本逐文件核对 SHA-256，使用 DEFLATE 压缩可缩小的文件，并用 AES-256-GCM 封装文件与索引。Xcode 按目录复制 PNG 原始字节。这个 PNG 是生成产物，更新方式是重新执行构建与同步命令。

App 启动时在后台校验并解包到 `Library/Caches/IntrospectionJournalSeed/unpacked/`，保留 JS、CSS、字体和图片的相对路径，继续通过 `wemua-app://bundle/` 加载。解包失败进入现有的原生重试页。此缓存独立于账号业务文件。

包密钥由 `IntrospectionJournalSeed.swift` 中的 Base64 常量提供，随机长度为 32 字节，Base64 表示为 44 个字符。更换密钥后须重新执行 `npm run sync:ios` 并编译 App。离线解包需要随 App 分发密钥，资源封装不适合作为机密数据的保护边界。

Vue 页面的图片、字体、演示音频、表情和抽卡动画维护在 `h5/resources/`，组件直接导入的 SVG 位于 `h5/src/assets/`。图片文件名或清单中的 `id` 是稳定的业务引用。蓝湖切图的来源可在 `local-images.json` 中追溯。系统 App 图标、启动屏背景及系统强调色由原生 `Assets.xcassets` 管理。

`npm run resources` 从 H5 源文件生成 `public/` 和资源索引。英泰文案在 `src/locales/`。更新素材时修改 H5 源文件，然后重新构建并同步。


## Boundary

As requested on 2026-11-11, prefer Vue/TypeScript for anything that can preserve the same behavior and visual result: pages, routing, interaction, animation, localization, responsive layout, immediate form feedback, and pure search/filter/sort/recommendation logic over safe DTOs. Keep reusable logic in H5 services/composables. Native code is limited to the host, the existing Bridge, required iOS APIs, and protected persistence/credential/commit integrity. StoreKit transactions remain native; their product and result UI belongs in Vue. Room search and recommendation ranking now live in `src/services/rooms.ts`; the former Swift computations and `rooms.search` / `mind.recommend` messages are removed. Other business calculations, including authoritative Mind Test completion, still need individual assessment. See `docs/WEMUA_VUE_ROOMS_MIGRATION.md` and the migration plan.

The only transport is `window.webkit.messageHandlers.wemua.postMessage`, backed by `WKScriptMessageHandlerWithReply`, version 1, trusted local main frame only. Native code validates the active account again, projects safe DTOs, performs existing service calls, and replies after atomic writes. Password verifiers, salts, session tokens and other accounts' private state are never projected.

Cancelled/timed-out mutations may already have committed. The front end requires a fresh bootstrap before another write, and does not claim cancellation rolled back saved data. Reply submission IDs and native Mind Test completion remain idempotent. Room catalogue refresh is read-only from the user's perspective; cancellation preserves the query, offers retry, and does not mark unrelated writes uncertain. Search and ranking use safe in-memory DTOs without per-query Bridge computation. `rooms.reload` still validates persisted data, with optional `recommendations: true` to refresh catalogue and recommendation metadata together.

H5 navigation is stored separately by account. Legacy installation snapshots can still be projected into the first H5 snapshot without changing business data. The legacy Codable structures remain for compatibility; there is no UIKit page renderer. Logout clears the current account's H5 and legacy navigation snapshots, preserving its business data.

## Layout and input

The original design coordinate system is 375 logical pixels, not the 187.5px thumbnails. System status/navigation indicators are not drawn into the page. CSS uses local fonts, safe-area environment values, dynamic viewport height and visualViewport listeners. The native container resizes to the real keyboard overlap once; H5 scrolls its internal page rather than panning the outer WebView. The primary action remains in the visible viewport; secondary authentication links are available after keyboard dismissal. `maximum-scale=1` prevents focus-driven zoom while preserving the source input font size.

`TouchButton` handles pointer down/move/up/cancel/lost capture, drag threshold, keyboard/accessibility clicks, duplicate click suppression and disposal. Image drag/callout and ordinary text selection are disabled; editable fields retain normal selection and clipboard behavior. Reduced Motion removes button transforms/transitions.

## Tests

```sh
npm run test
```

These WebKit tests use **test-only injected layout fixtures**, separately from real Swift service and iOS UI tests. They cover 320/375/390/430 widths, both languages, local image loading, horizontal overflow, selection and touch cancellation. They do not prove real iOS keyboard, camera, StoreKit or business persistence. See the migration verification record for accepted native evidence and remaining work.

## Still staged

Original unimplemented publishing/chat/collection/payment/safety flows are not made real by the migration. Their existing unavailable feedback stays explicit. No camera/microphone authorization or real transaction is silently enabled. See `docs/WEMUA_H5_MIGRATION_PLAN.md`, `docs/h5-migration/routes.json` and `docs/h5-migration/contracts.json` for scope and gates.
