# 修改文件

- `h5/src/business/notificationPreferences.ts`：五项稳定偏好、只读默认、目标状态写入、总开关校验；不承担系统授权。
- `h5/src/business/models.ts`、`h5/src/services/state.ts`：账号私有可选字段和当前账号快照。
- `h5/src/business/runtime.ts`：Vue保存命令、损坏记录读取反馈。
- `h5/src/components/NotificationSettingsPage.vue`、`h5/src/styles/notifications.css`：同一L5容器、真实切图Back、开关、busy/失败/未知重读、滚动及英泰。
- `h5/src/components/MainPage.vue`、`MainApp.vue`、`h5/src/business/rules.ts`、`h5/src/main.ts`：Settings入口、合法冷路由、独立容器与滚动恢复、样式导入。
- `h5/src/locales/en.json`、`th.json`：本地通知偏好文案及真实能力说明，不增加语言入口。
- `h5/tests/notification-preferences.spec.ts`、`notification-settings-ui.spec.ts`：数据、失败/冷恢复/隔离/指针与四宽样式验证。
- `h5/tests/fixtures/notification-runtime-probe.ts`、`generate-notification-probe.mjs`、生成`platform.json`：当前Vue→真实Bridge→临时保护文件及删除主/备份验证，所有业务测试数据继续由H5拥有。
- `h5/tests/fixtures/generate-purchase-touch-ui.mjs`、`h5/scripts/prepare-purchase-touch-run.py`：复用独立QA runner文案与测试白名单。
- `WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift`：仅新增测试，不是生产Swift；实际保护文件/隐私/删号。
- `WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift`：实际触摸、进程重启、A/B登录、英泰与系统Reduce Motion；保留旧测试和失败记录。
- `h5/dist`、`WemuanoneBed/WemuanoneBed/H5`：生产构建与同步产物。
- `docs/h5-migration/contracts.json`、设计清单、产品规则、流程、迁移计划、AGENTS及本目录：边界、进度、证据与缺口。

生产Swift和NativeStore与P6-A相同，普通原生可执行SHA相同。没有新Bridge/权限/数据库/后端/支付修改。实际原App三台保护文件不变；隔离QA只记录本批明确偏好、导航和登录动作。
