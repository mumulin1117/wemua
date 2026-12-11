# P6-D 修改文件

- `h5/src/components/MeContent.vue`：L84真实账号根内容、实际余额/公开资料/三统计、关系只读名单、真实收藏/Use和本人动态；复用全部既有服务。
- `h5/src/styles/me.css`：原标注位置/字体/三列卡片、44触点、安全区/长泰语及必要空态；固定顶部背景阻止滚动业务文字透入系统状态栏。
- `h5/src/components/MainPage.vue`：Me组件接线、原栈/滚动/详情复用；当前本地图片与字体稳定后恢复，触摸优先、离页清理。
- `h5/src/styles/feedback.css`：只补Settings原Back的z-index，修复P6-C对齐标题后真实触点被覆盖；不改标题/按钮位置。
- `h5/src/main.ts`：Me样式导入。
- `h5/src/locales/en.json`、`th.json`：关系列表空态、卡片短Use及无障碍含义；不增加语言入口。
- `h5/resources/local-images.json`、`h5/src/generated/assets.json`：四项L84原PNG本地映射；既有四图标SHA相同直接复用。
- `h5/tests/me-ui.spec.ts`：原标注几何、真数据/空态、Use失败/取消、关系与本人帖子、四宽英泰、A/B/冷恢复和延迟图片/触摸优先。
- `h5/tests/chat-fixture.ts`：仅QA在首次布局前建立模拟Safe Area，避免goto后才设导致滚动被错误截断；不改生产视口/业务。
- `h5/tests/sky-secrets-ui.spec.ts`：Aurora原圆形头像取代全身图的预期；不改变抽卡行为。
- `h5/tests/fixtures/generate-purchase-touch-ui.mjs`及生成`platform.json`：H5拥有的当前文案/已知专用QA昵称，避免用根页不展示的邮箱识别账号。
- `h5/scripts/prepare-purchase-touch-run.py`：隔离QA唯一runner精确新增测试白名单。
- `WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift`：仅测试：实际Me流程、底部Tab选择、昵称Button、冷进程/A-B/英泰/Reduce Motion和SE底部可见性。
- `h5/dist`、`WemuanoneBed/WemuanoneBed/H5`：生产构建/sync产物。
- 本目录与计划/规则/流程/契约/设计清单/AGENTS：当前证据、失败纠正、进度与缺口。

没有生产Swift、NativeStore、Bridge/schema、权限或内购配置改动；Vue业务方法未增加，仍复用characters.use和既有读取/导航。
