# 修改文件与职责

- `WemuanoneBed/WemuanoneBed/NativePurchaseCoordinator.swift`：App 所有的系统更新/恢复生命周期，同一 SDK/文件，三个最小能力入口，不编排 Vue 钱包或抽卡。
- `NativeStoreKitFoundation.swift`：明确未分发终态、终态完整性与原生持久结果变化通知；仍不接受客户端成功回执。
- `NativeStore.swift`：本人只读结果投影、不可伪造 envelope、明确未分发放弃的原子竞争保护；已到账结果必须有对应 receipt/credit。
- `SceneDelegate.swift`、`H5ContainerController.swift`：启动/前台监听，25项同一 handler，owner/epoch 验证，弱引用无载荷刷新通知。付款方法尚未开放。
- `h5/src/business/purchases.ts`、`runtime.ts`、`models.ts`：从权威 envelope 派生结果、释放已结束请求、保留未知/待批准状态、历史不重写；恢复/放弃后的权威重读不追加额外业务写入。
- `h5/src/services/bridge.ts`：恢复等待可取消且不取消系统交易；放弃的未知回执仍要求重读。
- `h5/src/App.vue`、`services/state.ts`、`components/WalletPage.vue`：原生变化触发当前账号读取，合并并发通知，保留选包/导航，错误可见且可重试；未新增付款界面。
- `h5/tests/purchase-results.spec.ts`、`products-client.spec.ts`、`wallet-ui.spec.ts`：显式原生响应夹具、结果/防伪/等待/刷新验证；不把 Web 夹具当真实 SDK。
- `h5/tests/fixtures/purchase-results.json`、`purchase-runtime-probe.ts`、`generate-purchase-intent-probe.mjs`、`platform.json`：H5拥有的当前Vue探针/预期标志，原生业务测试不另建题库。
- `WemuaStoreTests.swift`：四个平台完整性用例、一个当前 Vue→Bridge→临时保护文件往返、一个真实本地SDK新协调器/原账号交付用例。既有失败测试未删除。
- `h5/scripts/verify-wallet-catalog.py`、`docs/h5-migration/contracts.json`、既有计划/规范：当前25项契约、生产构建与数据审计、已验证与后续边界。历史批次的22项记录不改写。
- `h5/dist`、原生 `H5`：生产构建和 sync:ios 生成；所有素材、字体与业务文案来源保持本地。

不引入 Web 业务数据库、HTTP 服务、第二 Bridge 或 UIKit 业务页面。不修改商品 ID/Coins、额外抽卡10Coins、动画时间或英语/泰语入口。
