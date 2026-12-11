# P6-C 修改文件

- `h5/src/business/feedback.ts`：私有草稿、版本与稳定提交ID、正文/邮箱校验、原子幂等收据、确认及读取保护。
- `h5/src/business/models.ts`、`h5/src/services/state.ts`：私有账号可选字段与当前账号快照/读取错误。
- `h5/src/business/runtime.ts`：三个Vue业务方法、本人快照，不增加原生Bridge方法。
- `h5/src/components/FeedbackSheet.vue`、`h5/src/styles/feedback.css`：L3/L4共用底部表单、字段与固定动作、收据、保存队列/失败/取消/未知重读、键盘/隔离/滚动与局部焦点；同时按L3修正Settings共用标题位置。
- `h5/src/components/MainPage.vue`、`MainApp.vue`、`h5/src/business/rules.ts`、`h5/src/main.ts`：入口、合法冷路由、导航失败回传、独立滚动/离页flush及样式导入。
- `h5/src/locales/en.json`、`th.json`：通用反馈、输入校验、本地保存/未发客服事实；语言入口仍仅Settings。
- `h5/tests/feedback-business.spec.ts`、`feedback-ui.spec.ts`：业务/四宽英泰、取消/失败/迟到/导航与隔离验证。
- `h5/tests/fixtures/feedback.json`、`feedback-runtime-probe.ts`、`generate-feedback-probe.mjs`及生成`platform.json`：业务与平台QA数据仍归H5，不把它放入生产原生题库或演示服务。
- `h5/tests/fixtures/generate-purchase-touch-ui.mjs`、`h5/scripts/prepare-purchase-touch-run.py`：复用唯一隔离测试runner的H5文案与精确测试白名单。
- `WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift`：临时保护文件实际Vue/Bridge往返、私有边界、主备删除与冷重读，仅测试Swift。
- `WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift`：真实键盘/触摸/草稿及收据进程重启/A-B登录/泰语/系统Reduce Motion，仅UI测试。
- `h5/dist`、`WemuanoneBed/WemuanoneBed/H5`：生产构建与同步331产物。
- `docs/h5-migration/contracts.json`、设计清单、流程/规则/迁移记录、`AGENTS.md`及本目录：当前边界、证据、缺口与进度，不覆盖历史失败。

没有生产Swift、NativeStore、Bridge/schema、权限、Target、StoreKit配置或SKU修改。原App全部保护文件保持；隔离QA每台仅一条B本地反馈和实际登录/导航变化。
