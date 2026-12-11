# 修改文件

- `WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift`：独立QA第二账号真实注册、系统窗口/成功OK触摸、取消/一次到账/实际进程重启、本人身份前置检查及只读就绪诊断。未修改生产App控制器或业务。
- `h5/tests/fixtures/generate-purchase-touch-ui.mjs`、`platform.json`：从英泰唯一文案源生成新增注册/付款状态标签，第二QA邮箱/昵称/验证码由H5测试夹具拥有。
- `h5/scripts/prepare-purchase-touch-run.py`：显式白名单选择隔离UI用例，默认仍为D3F原用例；不启动原App存储测试。
- `h5/scripts/verify-purchase-dialog-qa.py`：只读检查两账号余额、唯一信用/回执、旧财务摘要、取消与保留的未决认领。
- `AGENTS.md`、`docs/WEMUA_H5_MIGRATION_PLAN.md`：补分项证据与未完门槛。
- 本目录：最终/历史截图、Web及XCTest摘要、源码版本界限、原App与隔离账本审计、原始日志。

构建复用 `/tmp/wemua-p5d3f-ui`、`/tmp/wemua-p5d3f-isolated`、`/tmp/wemua-p5d-production`；新结果均独立 `/tmp/wemua-p5d3g-*.xcresult`，无覆盖/清理旧测试或真实数据。
