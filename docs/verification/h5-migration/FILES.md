# 本轮修改文件与用途

只说明本次迁移的修改；仓库原有 staged/untracked 基线不代表均由本轮创建。生成产物按目录列示，逐文件来源与 hash 见本目录 resource-manifest.json / bundle-manifest.json。

## 规范、计划与证据

- [AGENTS.md](/Users/linqian/Documents/wemua/AGENTS.md)：登记最新 Vue/WKWebView、两语言、唯一 Bridge 和数据所有权，更新已核对的部署基线。
- [迁移计划](/Users/linqian/Documents/wemua/docs/WEMUA_H5_MIGRATION_PLAN.md)：H0–H5 范围、依赖和门槛。
- [迁移验收](/Users/linqian/Documents/wemua/docs/WEMUA_H5_MIGRATION_VERIFICATION.md)：功能、视觉差异、未验项及复测。
- [原业务流程](/Users/linqian/Documents/wemua/docs/WEMUA_APP_FLOW.md)：保留原计划并追加技术迁移进度。
- [设计清单](/Users/linqian/Documents/wemua/docs/lanhu-design-inventory.json)：追加迁移元数据，保留86稿和P0历史。
- [页面映射](/Users/linqian/Documents/wemua/docs/h5-migration/routes.json)：86稿到阶段、Vue 容器和状态归属。
- [Bridge 契约](/Users/linqian/Documents/wemua/docs/h5-migration/contracts.json)：方法、来源及持久化所有权。
- [原生基线](/Users/linqian/Documents/wemua/docs/h5-migration/baseline.json)：原构建、范围与独立 QA 设备。
- docs/h5-migration/design-*.txt：本轮27稿原图/回退标注的工具返回归档。
- 本目录 results.json、se-summary.json、max-summary.json、web-results.json、source-hashes.json、SCREENSHOTS.md 及截图目录：最终通过批次与剩余限制。

## iOS 工程和服务

- [H5ContainerController.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/H5ContainerController.swift)：受信包内资源、唯一消息处理器、失败/恢复、键盘和原生容器。
- [H5Models.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/H5Models.swift)：最小 DTO、参数/账号校验及既有服务适配。
- [WemuaStore.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/WemuaStore.swift)：可选、按账号保存的 H5 导航，退出清理。
- [SceneDelegate.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/SceneDelegate.swift)：显式 H5 启动参数及后台导航保存。
- [英语文案](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/en.lproj/Localizable.strings)、[泰语文案](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/th.lproj/Localizable.strings)：新增 H5 状态提示。
- [project.pbxproj](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed.xcodeproj/project.pbxproj)：追加 H5 文件夹资源并保留层级；不将原有用户修改归因本轮。
- [WemuaH5.xcscheme](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed.xcodeproj/xcshareddata/xcschemes/WemuaH5.xcscheme)：迁移验收入口。
- [H5 产物目录](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/H5)：仅由同步脚本生成，不存业务数据库。

## Vue 源码

- [App.vue](/Users/linqian/Documents/wemua/h5/src/App.vue)、[main.ts](/Users/linqian/Documents/wemua/h5/src/main.ts)：初始化、bootstrap 与认证/主导航路由。
- [bridge.ts](/Users/linqian/Documents/wemua/h5/src/services/bridge.ts)：单一请求/响应、JSON、超时、取消和对账。
- [state.ts](/Users/linqian/Documents/wemua/h5/src/services/state.ts)：类型安全 DTO、本地化、素材与快照。
- [task.ts](/Users/linqian/Documents/wemua/h5/src/composables/task.ts)：busy/错误/取消/离页清理。
- [viewport.ts](/Users/linqian/Documents/wemua/h5/src/composables/viewport.ts)：visualViewport、内部焦点滚动与空白收键盘。
- [TouchButton.vue](/Users/linqian/Documents/wemua/h5/src/components/TouchButton.vue)：完整 pointer 生命周期、窗口重定向及清理。
- [AuthFlow.vue](/Users/linqian/Documents/wemua/h5/src/components/AuthFlow.vue)：欢迎、注册认证、持久化草稿、年龄声明和真实勾选素材。
- [LegalSheet.vue](/Users/linqian/Documents/wemua/h5/src/components/LegalSheet.vue)：EULA 同意/取消和焦点管理。
- [PageHeader.vue](/Users/linqian/Documents/wemua/h5/src/components/PageHeader.vue)：共用标题、返回和 EULA 入口。
- [TaskStatus.vue](/Users/linqian/Documents/wemua/h5/src/components/TaskStatus.vue)：错误、取消与对账反馈。
- [WeatherGrid.vue](/Users/linqian/Documents/wemua/h5/src/components/WeatherGrid.vue)：四选一天气控件。
- [MainApp.vue](/Users/linqian/Documents/wemua/h5/src/components/MainApp.vue)：四栈、发布动作、导航与滚动恢复。
- [MainPage.vue](/Users/linqian/Documents/wemua/h5/src/components/MainPage.vue)：主页面、设置、天气和动态详情的首批迁移。
- [MomentCard.vue](/Users/linqian/Documents/wemua/h5/src/components/MomentCard.vue)：文字/照片/投票、点赞和真实作者。
- [RoomCard.vue](/Users/linqian/Documents/wemua/h5/src/components/RoomCard.vue)：目录数据和本地背景。
- [RoomsPage.vue](/Users/linqian/Documents/wemua/h5/src/components/RoomsPage.vue)：搜索、推荐、失败重试和取消。
- [MindPage.vue](/Users/linqian/Documents/wemua/h5/src/components/MindPage.vue)：题库、进度、结果、推荐与纸张切图。
- [base.css](/Users/linqian/Documents/wemua/h5/src/styles/base.css)：字体、认证、公共组件、安全区与键盘。
- [main.css](/Users/linqian/Documents/wemua/h5/src/styles/main.css)：主业务布局、比例和滚动。

## 构建与测试

- [package.json](/Users/linqian/Documents/wemua/h5/package.json)、[package-lock.json](/Users/linqian/Documents/wemua/h5/package-lock.json)：命令和依赖锁定。
- [tsconfig.json](/Users/linqian/Documents/wemua/h5/tsconfig.json)、[vite.config.ts](/Users/linqian/Documents/wemua/h5/vite.config.ts)、[index.html](/Users/linqian/Documents/wemua/h5/index.html)：类型检查、Safari17 目标、相对路径、viewport 和本地 CSP。
- [README.md](/Users/linqian/Documents/wemua/h5/README.md)、[.gitignore](/Users/linqian/Documents/wemua/h5/.gitignore)：运行方式与生成目录边界。
- [prepare-resources.py](/Users/linqian/Documents/wemua/h5/scripts/prepare-resources.py)：从既有本地素材和文案生成带 hash 的资源。
- [verify-dist.mjs](/Users/linqian/Documents/wemua/h5/scripts/verify-dist.mjs)：生产引用与 hash 审计。
- [sync-ios.mjs](/Users/linqian/Documents/wemua/h5/scripts/sync-ios.mjs)：校验并同步唯一生成目录。
- [playwright.config.ts](/Users/linqian/Documents/wemua/h5/playwright.config.ts)、[layout.spec.ts](/Users/linqian/Documents/wemua/h5/tests/layout.spec.ts)：200 个布局状态及5项触摸/输入/Bridge 回归。
- [WemuaStoreTests.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift)：在原测试文件追加5项 H5 服务测试。
- [WemuaNavigationUITests.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaAuthUITests/WemuaNavigationUITests.swift)：追加两条真实 WKWebView UI 流程，保留旧测试。
- [verify-wemua-h5.sh](/Users/linqian/Documents/wemua/scripts/verify-wemua-h5.sh)：仅允许本次专用设备的构建、测试、截图导出。
