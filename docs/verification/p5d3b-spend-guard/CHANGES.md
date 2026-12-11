# 本批修改文件

- `h5/src/business/skySecrets.ts`：收费选卡前余额校验，保留最终确认校验。
- `h5/src/components/SkySecretsPage.vue`：首页/旧选择/收费预览/最终错误接入充值提示，保留原选择与来源路由。
- `h5/src/components/CoinRechargePrompt.vue`：复用真实37pt金币、充值/取消、背景隔离及明确焦点返回。
- `h5/src/styles/sky-secrets.css`：必要弹窗样式和Safe Area/长文/短屏适配，不删原L30组件。
- `h5/tests/sky-recharge.spec.ts`：12项WebKit弹窗与来源返回、冷恢复、失败、真实指针生命周期和四宽双语。
- `h5/tests/sky-secrets-business.spec.ts`：新增低余额预检及保留最终校验；显式低余额夹具不代表生产退款。
- `h5/tests/sky-secrets-ui.spec.ts`：更新最新弹窗路径，增加证据目录参数，避免覆盖旧批截图。
- `WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift`：仅新增临时目录实际WK产品/像素专项，无生产Swift新增。
- `h5/tests/fixtures/platform.json`：重生成11个依赖当前BusinessRuntime的测试探针，不修改实际账号。
- `AGENTS.md`、`docs/WEMUA_PRODUCT_RULES.md`、`docs/WEMUA_IAP_CONFIGURATION.md`、`docs/WEMUA_H5_MIGRATION_PLAN.md`、`docs/WEMUA_APP_FLOW.md`、`docs/h5-migration/contracts.json`：登记用户最新消费/无退款入口约束和阶段边界。
- `h5/dist`、`h5/public`、`h5/src/generated`及`WemuanoneBed/WemuanoneBed/H5`：由资源校验/生产构建/sync生成或校验，不能手写第二份业务逻辑。

修改不改变登录注册契约，不迁移或重置schema1数据，不增加媒体文件、真实充值、实际抽卡或生产测试Coins。最终具体源码SHA、构建文件和实际目录审计见SOURCE_BOUNDARIES.json及数据审计。
