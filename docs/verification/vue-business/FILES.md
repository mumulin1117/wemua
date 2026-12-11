# 本轮文件与职责

本清单针对本轮迁移，不覆盖工作区原先大量staged/untracked更改；没有自动提交或重置。

## Vue业务、规范与资源

- [h5/src/business/runtime.ts](/Users/linqian/Documents/wemua/h5/src/business/runtime.ts)
- [h5/src/business/rules.ts](/Users/linqian/Documents/wemua/h5/src/business/rules.ts)
- [h5/src/business/models.ts](/Users/linqian/Documents/wemua/h5/src/business/models.ts)
- [h5/src/data/demo.json](/Users/linqian/Documents/wemua/h5/src/data/demo.json)
- [h5/src/data/local-auth.json](/Users/linqian/Documents/wemua/h5/src/data/local-auth.json)
- [h5/src/data/mind-catalog.json](/Users/linqian/Documents/wemua/h5/src/data/mind-catalog.json)
- [h5/src/data/mind-dimensions.json](/Users/linqian/Documents/wemua/h5/src/data/mind-dimensions.json)
- [h5/src/locales/en.json](/Users/linqian/Documents/wemua/h5/src/locales/en.json)
- [h5/src/locales/th.json](/Users/linqian/Documents/wemua/h5/src/locales/th.json)

## Vue接线、触摸与构建

- [h5/src/services/state.ts](/Users/linqian/Documents/wemua/h5/src/services/state.ts)
- [h5/src/services/bridge.ts](/Users/linqian/Documents/wemua/h5/src/services/bridge.ts)
- [h5/src/components/TouchButton.vue](/Users/linqian/Documents/wemua/h5/src/components/TouchButton.vue)
- [h5/index.html](/Users/linqian/Documents/wemua/h5/index.html)
- [h5/scripts/prepare-resources.py](/Users/linqian/Documents/wemua/h5/scripts/prepare-resources.py)
- [h5/scripts/verify-dist.mjs](/Users/linqian/Documents/wemua/h5/scripts/verify-dist.mjs)
- [h5/scripts/sync-ios.mjs](/Users/linqian/Documents/wemua/h5/scripts/sync-ios.mjs)

## 原生平台与测试Target

- [WemuanoneBed/WemuanoneBed/NativeStore.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/NativeStore.swift)
- [WemuanoneBed/WemuanoneBed/H5ContainerController.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/H5ContainerController.swift)
- [WemuanoneBed/WemuanoneBed/SceneDelegate.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/SceneDelegate.swift)
- [WemuanoneBed/WemuanoneBed/en.lproj/Localizable.strings](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/en.lproj/Localizable.strings)
- [WemuanoneBed/WemuanoneBed/th.lproj/Localizable.strings](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/th.lproj/Localizable.strings)
- [WemuanoneBed/WemuanoneBed.xcodeproj/project.pbxproj](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed.xcodeproj/project.pbxproj)
- [WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift)
- [WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift)

## H5测试与统一数据

- [h5/tests/business.spec.ts](/Users/linqian/Documents/wemua/h5/tests/business.spec.ts)
- [h5/tests/memory-platform.ts](/Users/linqian/Documents/wemua/h5/tests/memory-platform.ts)
- [h5/tests/native-fixture.ts](/Users/linqian/Documents/wemua/h5/tests/native-fixture.ts)
- [h5/tests/layout.spec.ts](/Users/linqian/Documents/wemua/h5/tests/layout.spec.ts)
- [h5/tests/rooms.spec.ts](/Users/linqian/Documents/wemua/h5/tests/rooms.spec.ts)
- [h5/tests/fixtures/platform.json](/Users/linqian/Documents/wemua/h5/tests/fixtures/platform.json)
- [h5/tests/fixtures/legacy-seed.json](/Users/linqian/Documents/wemua/h5/tests/fixtures/legacy-seed.json)
- [h5/tests/fixtures/mind-score-oracle.json](/Users/linqian/Documents/wemua/h5/tests/fixtures/mind-score-oracle.json)
- [h5/tests/fixtures/room-oracle.json](/Users/linqian/Documents/wemua/h5/tests/fixtures/room-oracle.json)

## 当前计划和契约

- [AGENTS.md](/Users/linqian/Documents/wemua/AGENTS.md)
- [docs/WEMUA_APP_FLOW.md](/Users/linqian/Documents/wemua/docs/WEMUA_APP_FLOW.md)
- [docs/WEMUA_H5_MIGRATION_PLAN.md](/Users/linqian/Documents/wemua/docs/WEMUA_H5_MIGRATION_PLAN.md)
- [docs/WEMUA_VUE_BUSINESS_MIGRATION.md](/Users/linqian/Documents/wemua/docs/WEMUA_VUE_BUSINESS_MIGRATION.md)
- [docs/h5-migration/contracts.json](/Users/linqian/Documents/wemua/docs/h5-migration/contracts.json)

## 删除与生成产物

已移除主App的 `WemuaStore.swift`、`H5Models.swift`、`MainModels.swift`、`CommunityModels.swift`、`RoomModels.swift`、`RegistrationModels.swift`、`MindTestModels.swift` 和 `MindTestCatalog.json`；删除前源码在工程外 `/tmp/wemua-before-full-vue/Native`。旧 `h5/src/generated/en.json` / `th.json` 被正式 `locales` 字典替代。

生产构建更新 `h5/dist` 并同步 `WemuanoneBed/WemuanoneBed/H5`。原生Assets/Fonts保留为可追溯素材来源；生成资源不新增示例图片或远程依赖。验收日志、原实现导出对照、截图和结果在本目录；测试夹具不入生产App。

sync-ios.mjs沿用原脚本，仅执行同步；列出是构建依赖，不表示本轮改了脚本行为。AppDelegate、CSS页面布局、既有P2业务页面和真实素材文件没有修改。
