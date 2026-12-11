# 修改文件与用途

- [h5/src/styles/chat.css](/Users/linqian/Documents/wemua/h5/src/styles/chat.css)：限定房间确认弹层居中、顶部高度和底部安全区，不改业务。
- [h5/tests/room-expressions-ui.spec.ts](/Users/linqian/Documents/wemua/h5/tests/room-expressions-ui.spec.ts)：补居中/安全区/88pt图像/44pt触摸断言。
- [h5/tests/fixtures/generate-expression-recovery.mjs](/Users/linqian/Documents/wemua/h5/tests/fixtures/generate-expression-recovery.mjs)：从现有目录与英泰locales生成唯一测试数据。
- [h5/tests/fixtures/platform.json](/Users/linqian/Documents/wemua/h5/tests/fixtures/platform.json)：本批实际UI数据；不进入生产包。
- [h5/scripts/verify-expression-recovery-qa.py](/Users/linqian/Documents/wemua/h5/scripts/verify-expression-recovery-qa.py)：只读真实数据审计及受保护快照复验，避免导出凭证。
- [WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift)：34A–D实际四阶段、35双语视觉；长文案用谓词，保留真实候选，不造成功。
- [docs/verification/p4d-location/PREFLIGHT.md](/Users/linqian/Documents/wemua/docs/verification/p4d-location/PREFLIGHT.md)：核对Apple单次定位/取消/地图图像接口，未实现定位生产业务。

同步更新AGENTS、既有流程/迁移计划、契约和设计清单，仅补本批证据。未自动提交、重置或删除其他工作区改动。
