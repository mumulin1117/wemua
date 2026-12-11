# P5-C 文件与职责

- `h5/src/components/SkyCompletionPlayback.vue`：Vue单次完成动画、busy/失败/重试/跳过、无障碍隔离、离页/后台/减少动态清理，名称复用统一英泰角色目录。
- `h5/src/components/SkySecretsPage.vue`：保存confirm/reveal之后才进入动画，结束仅导航；无资源角色仍保持真实静态结果，冷启动不自动重播。
- `h5/src/services/skyCompletion.ts`、`h5/resources/sky-completions.json`、`h5/src/generated/sky-completions.json`：稳定角色到真实本地电影的映射。复用未修改的`vapPlayer.ts`。
- `h5/scripts/prepare-resources.py`：验证四原配置，复制MP4/JSON并生成可追溯清单。`h5/public/sky-completions`与iOS的H5为同一生产产物；不打包未知帧率的90PNG。
- `h5/src/styles/sky-secrets.css`：安全区、等比影片、可触达44点控件、长泰语与不透底反馈。沿现有颜色，精确渐变缺口继续登记。
- `h5/src/locales/en.json`、`th.json`：本地化保存/静音/失败/跳过说明，不更改稳定ID或账号语言入口。
- `h5/tests/sky-completion-ui.spec.ts`：21项真实WebKit播放与失败/恢复测试；`sky-secrets-ui.spec.ts`明确以Reduce Motion验证静态页面，动画由新专项负责。
- `h5/tests/fixtures/generate-sky-completion-probe.mjs`、`platform.json`：H5拥有四种票/语言/原片配置和源哈希，只有临时存储测试，未新增实际账号/Coins。
- `WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift`：实际当前生产Vue的四片WK解码/透明像素/原时长/实际截图/自然结束/冷恢复，以及真实系统Reduce Motion环境断言。仅测试Swift；无生产Swift、Bridge、schema或凭证改动。
- 既有流程、迁移计划、契约、设计清单与动画资源记录：仅登记有证据的本批子项，不关闭完整P5/H4/P4/H3/H2。
