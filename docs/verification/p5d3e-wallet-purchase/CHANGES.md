# 修改文件

- `h5/src/components/WalletPage.vue`：选包→保存审核→确认→系统等待→权威结果；所有取消/失败/未知/待批准/恢复、原账号和来源返回。
- `h5/src/components/PurchaseReview.vue`、`h5/src/styles/wallet.css`：本地金币和共用必要状态弹层、钱包紫色主按钮、SafeArea/滚动/焦点隔离与恢复，不把整稿截图当页面。
- `h5/src/services/purchases.ts`、`bridge.ts`：唯一Bridge的资格/付款系统能力，严格DTO、页面/账号/后台等待清理；不接受回传金额，不阻塞业务队列或取消已分发付款。
- `h5/src/business/purchases.ts`：导出同一稳定系统状态列表供DTO校验；业务归属、持久意图和终态派生仍在Vue。`runtime.ts`最终保持D3D语义，未增加占住串行队列的长SDK业务命令。
- `h5/src/locales/en.json`、`th.json`：确认、系统取消、待批准、未知、到账、停止等待、保存/检查与报价变化。审核取消与Apple取消文案分开，语言入口仍只在Settings。
- `NativePurchaseCoordinator.swift`：App级一次系统分发/合并等待、资格/预备截止、nonce防迟到清理、当前Scene和可信原账号结果；不编排选包或显示页面。
- `NativeStoreKitFoundation.swift`：当前Scene UIKit购买、实际已验证Xcode/构建资格；系统验签/原子到账/finish边界保持。
- `NativeStore.swift`：本人已确认SKU与内部“是否已分发”的受保护读取，后者可供原操作在换账号后安全判定，不是新的Bridge投影或业务数据库。
- `H5ContainerController.swift`、`SceneDelegate.swift`：26项同一handler，Scene绑定、错误映射、账号/删除边界恢复；不创建UIKit业务页。
- `h5/tests/purchase-client.spec.ts`、`wallet-purchase-ui.spec.ts`、`wallet-ui.spec.ts`、`fixtures/purchase-runtime-probe.ts`、`generate-purchase-intent-probe.mjs`、`platform.json`及`WemuaStoreTests.swift`：H5拥有的业务/UI/文案夹具、实际SDK/平台测试；其他11探针按当前Runtime重生成。
- `docs/h5-migration/contracts.json`、`h5/scripts/verify-wallet-catalog.py`、既有计划/AGENTS与本目录：当前契约、26项/原schema1审计、范围/证据/剩余事项。历史批次方法数不改写。
- `h5/dist`和原生`H5`：由生产构建与sync生成；7SKU/Coins、productionEnabled=false、本地资产及原数据兼容保持。
