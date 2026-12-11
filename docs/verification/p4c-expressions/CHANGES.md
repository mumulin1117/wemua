# 本批修改文件与目的

本文件按P4-C功能批次列出相关文件，不代表全部工作区修改均由本批产生。原有staged/untracked文件未清理、未重置、未自动提交。

- [h5/src/business/roomExpressions.ts](/Users/linqian/Documents/wemua/h5/src/business/roomExpressions.ts)：表情目录、私有候选、确认加入、原子幂等发送与丢弃。
- [h5/src/business/models.ts](/Users/linqian/Documents/wemua/h5/src/business/models.ts)：schema1兼容的表情消息和私有候选类型。
- [h5/src/business/roomChat.ts](/Users/linqian/Documents/wemua/h5/src/business/roomChat.ts)：房间服务复用与候选校验。
- [h5/src/business/runtime.ts](/Users/linqian/Documents/wemua/h5/src/business/runtime.ts)：统一服务路由、公开快照和安全折叠字段。
- [h5/src/services/state.ts](/Users/linqian/Documents/wemua/h5/src/services/state.ts)：页面DTO。
- [h5/src/services/vapPlayer.ts](/Users/linqian/Documents/wemua/h5/src/services/vapPlayer.ts)：本地单视频/WebGL透明合成、结束和资源清理。
- [h5/src/components/RoomChatPage.vue](/Users/linqian/Documents/wemua/h5/src/components/RoomChatPage.vue)：真实表情入口、候选继续、消息气泡和重播。
- [h5/src/components/RoomExpressionDrawer.vue](/Users/linqian/Documents/wemua/h5/src/components/RoomExpressionDrawer.vue)：4×3真实切图、确认/保留/丢弃及失败状态。
- [h5/src/components/ExpressionPlayback.vue](/Users/linqian/Documents/wemua/h5/src/components/ExpressionPlayback.vue)：动态/静态、明确图层、失败重试和离页清理。
- [h5/src/components/MainPage.vue](/Users/linqian/Documents/wemua/h5/src/components/MainPage.vue)：同消息源的表情摘要。
- [h5/src/components/TouchButton.vue](/Users/linqian/Documents/wemua/h5/src/components/TouchButton.vue)：捕获不可用追踪、匹配pointer取消和完整手势清理。
- [h5/src/styles/chat.css](/Users/linqian/Documents/wemua/h5/src/styles/chat.css)：网格、Safe Area、画布/静态前景/关闭控件图层。
- [h5/src/locales/en.json](/Users/linqian/Documents/wemua/h5/src/locales/en.json)：英语表情名称、状态和未开放附件反馈。
- [h5/src/locales/th.json](/Users/linqian/Documents/wemua/h5/src/locales/th.json)：对应泰语文案。
- [h5/resources/expressions.json](/Users/linqian/Documents/wemua/h5/resources/expressions.json)：12套本地原片/配置/真实切图/前景的可追溯映射。
- [h5/scripts/prepare-resources.py](/Users/linqian/Documents/wemua/h5/scripts/prepare-resources.py)：打包本地48项表情资源，校验配置和前景。
- [h5/scripts/extract-expression-posters.py](/Users/linqian/Documents/wemua/h5/scripts/extract-expression-posters.py)：离线原样提取蓝湖SVG内嵌PNG。
- [h5/tests/room-expressions-business.spec.ts](/Users/linqian/Documents/wemua/h5/tests/room-expressions-business.spec.ts)：真实Runtime的候选/保存失败/幂等/A-B/拉黑/删除。
- [h5/tests/room-expressions-ui.spec.ts](/Users/linqian/Documents/wemua/h5/tests/room-expressions-ui.spec.ts)：四宽英泰、真实视频、图片/GPU失败和动态偏好模拟。
- [h5/tests/touch-capture.spec.ts](/Users/linqian/Documents/wemua/h5/tests/touch-capture.spec.ts)：捕获异常、丢失/取消和旧pointer事件回归。
- [h5/tests/chat-ui.spec.ts](/Users/linqian/Documents/wemua/h5/tests/chat-ui.spec.ts)：未开放入口清单更新，不再把表情当作未开放。
- [h5/tests/fixtures/platform.json](/Users/linqian/Documents/wemua/h5/tests/fixtures/platform.json)：H5统一拥有的专用UI/平台测试数据。
- [h5/tests/fixtures/expression-probe.js](/Users/linqian/Documents/wemua/h5/tests/fixtures/expression-probe.js)：实际资源加载、解码、透明度和清理探针。
- [h5/tests/fixtures/generate-expression-probe.mjs](/Users/linqian/Documents/wemua/h5/tests/fixtures/generate-expression-probe.mjs)：从生产TS及H5目录生成探针，避免原生重复业务目录。
- [WemuanoneBed/WemuanoneBed/H5ContainerController.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/H5ContainerController.swift)：允许必要inline媒体，不放宽生产CSP或增加Bridge。
- [WemuanoneBed/WemuanoneBed/NativeStore.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/NativeStore.swift)：公开表情字段白名单，继续保护私有候选。
- [WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift)：存储投影/真实WK资源播放及只读布局诊断。
- [WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift)：专用双机实际发送/只读播放、认证搜索回归和截图；记录坐标后真实触摸，避免重解析目标。
- [AGENTS.md](/Users/linqian/Documents/wemua/AGENTS.md)：只登记本批证据与门槛。
- [docs/WEMUA_APP_FLOW.md](/Users/linqian/Documents/wemua/docs/WEMUA_APP_FLOW.md)：沿既定P4登记表情子项。
- [docs/WEMUA_PRODUCT_RULES.md](/Users/linqian/Documents/wemua/docs/WEMUA_PRODUCT_RULES.md)：明确本地候选/幂等/重播语义。
- [docs/WEMUA_H5_MIGRATION_PLAN.md](/Users/linqian/Documents/wemua/docs/WEMUA_H5_MIGRATION_PLAN.md)：记录Vue优先与仍未完成的阶段。
- [docs/WEMUA_H5_MIGRATION_VERIFICATION.md](/Users/linqian/Documents/wemua/docs/WEMUA_H5_MIGRATION_VERIFICATION.md)：关联本批验收。
- [docs/WEMUA_VUE_BUSINESS_MIGRATION.md](/Users/linqian/Documents/wemua/docs/WEMUA_VUE_BUSINESS_MIGRATION.md)：记录唯一业务层归属。
- [docs/h5-migration/contracts.json](/Users/linqian/Documents/wemua/docs/h5-migration/contracts.json)：只新增Vue业务方法/安全DTO，不增加原生方法。
- [docs/lanhu-design-inventory.json](/Users/linqian/Documents/wemua/docs/lanhu-design-inventory.json)：L52/L75实际核对与素材/Schema缺口。

生成物：`h5/src/generated/expressions.json`、本地public资源、`h5/dist`、iOS `H5`同步目录、探针JSON和本目录证据。生产包源哈希及已装产物见source-hashes.json和bundle-check.json。

未新增Web数据库、HTTP服务、第二Bridge、原生业务目录或业务演示账号。实际设备仅专用模拟器，用户已选择不使用实体机。
