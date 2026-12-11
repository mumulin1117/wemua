# P4-K Vue 本地预览页：变更与证据边界

## 生产文件

- `h5/src/components/VideoPreviewPage.vue`：共用 L19 本地预览页，明确启动/取消、三控件、切镜头、当前平台状态、失败/停止重试、来源返回、共用安全菜单、关系重查、心跳/布局/离页清理。冷启动恢复的是合法路由，不恢复采集。
- `h5/src/styles/video.css`：安全区、375×812 标注锚点、54 点真实控件、44 点触摸范围、中心内部滚动与透明本机窗口；圆角外的遮罩使用平面背景，避免把全部祖先背景透明直接当成页面底色。
- `h5/src/components/MainApp.vue`、`h5/src/main.ts`：导航与样式接入，二级页面无 TabBar；保留既有来源偏移。
- `h5/src/components/ProfilePage.vue`、`DirectChatPage.vue`：同一 `userID` 的预览入口，服务通过后导航，私信先等校验任务退出 busy 再由主导航保存独立文字草稿。
- `h5/src/business/connections.ts`：原 `connections.video` 改为新鲜资格校验；互关/双向限制/真实目标/本人检查不变。通过只允许进入本地页面，不创建连接、文件、消息或关系。
- `h5/src/business/rules.ts`：同一导航允许 `video`，要求合法 UUID；不存在目标由页面提供返回状态。
- `h5/src/services/video.ts`：关闭失败后可用同一已停用 context 重试停止；不能重新开启已关闭客户端。
- `h5/src/locales/en.json`、`th.json`：本地预览、明确未连接、状态和控制文案；语言入口仍仅 Settings。
- `h5/resources/local-images.json`、生成 assets/manifest、公用图片和生产 H5：L19 原始 Mic/Camera/End 三 PNG，216×216 / 54 点；构建产物由 212 增至 215 文件。

本批没有生产 Swift、NativeStore、Bridge 方法或 schema 变化，仍 20 项、schema 1。没有远端通信、视频人物替身、接通计时、交易或新数据库。

## 测试文件

- `h5/tests/video-ui.spec.ts`：英泰四宽、标注锚点、未连接、真实素材、失败/重试、明确启动、平台控件夹具、取消/迟到、停止失败、心跳 stopping、关系失效、安全菜单、冷路由和两种来源。
- `h5/tests/video-client.spec.ts`：新增失败停止重试，现 13 项；保留原 12 项边界。
- `h5/tests/connections-business.spec.ts`：资格成功不变更任何业务，替换旧未开放异常期待，不删互关/拉黑保护。
- `h5/tests/fixtures/generate-video-ui.mjs`、`platform.json`：H5 所有的标签与临时原生产品夹具；`generate-video-probe.mjs` 与 `generate-connections-probe.mjs` 重建当前依赖代码。
- `WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift`：新增当前生产 Vue 页面 → 原生圆角预览窗口 → 控件/停止的完整组件测试；仅临时数据和红色注入驱动。
- `WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift`：test63，专用 QA A/B 真实关注、英泰资料/私信入口、无摄像头、冷启动、安全菜单、来源返回及显式取消关注。
- `h5/scripts/verify-video-ui-qa.py`、`verify-video-ui-bundle.py`：只读比对两台固定 QA 的数据/原始备份/媒体和最终普通安装；不替换或恢复 JSON。

## 已知失败与修正

1. 首轮相关 Web 43 项：42 过/1 失败，测试访问了不存在的 `window.fixtureSnapshot`。改为在实际只读返回边界注入显式关系失效，不放宽生产资格校验；43 项通过后补更多用例，45/48/49 及最终 70 的范围分别留证。
2. 完整 Web 为 **879** 项，日志与实际报告一致。最初归档脚本误期待 880，断言中止，后续相关运行覆盖了原始 JSON reporter。保留完整 Playwright stdout 及其哈希/派生统计，不伪装保存了原始全量 JSON。
3. 全量后扩 44 点触摸范围、补 heartbeat 的 `stopping` 等待，随后发现并补齐私信视频的新路由。最终相关范围按实际结果登记；不能把此前 879 冒称最终源码的全量重跑。
4. 首次双机 test63 在进入预览前失败：脚本点私信标题仅收键盘，用同名 Video call 按钮误认资料页；关闭互关弹窗后找不到 Follow。原记录保留。改点实际作者头像，并用关注控件明确断言资料页；同时真正接通 Direct.video 的新路由，避免资格成功后无反馈。
5. 原生完整所选双机 166 项通过发生在后续 Vue heartbeat/Direct 修正前；最终专项 14 项另留 current 二进制证据，不将其相加称为完整 180 项。两个既有定位门槛继续明确排除。
6. 第二次双机 test63 已真实互关并进入预览，但将 aria-pressed 的开关只按 Button 查询而失败。改按 Switch/Button 的系统辅助功能表示查询，仍检查存在/禁用/尺寸；失败中两条 QA 关系不改文件，下一次明确通过实际界面撤销/重新建立后继续。
7. 最终双机 test63 各1/1完整通过：EN资料来源、TH私信来源、SDK无镜头/重试、冷启动不自动采集、安全菜单、返回、真实Reduce Motion及本轮双向取消关注。逐字节审计确认最终全部主/备份/媒体/回执与最初基线相同；不是通过恢复JSON达成。
8. 最后重新执行当前源码完整 Web **881/881**，0失败/跳过/flaky；脚本在进程完成后立即归档原始JSON和stdout，避免先前879归档时的覆盖问题。最终实际215资源与普通可执行文件均审计一致；旧版本边界继续保留。

实际触摸结论、最终数据和截图由本目录 README/SCREENSHOTS 及 native-* 结果给出；基础层红色测试面不能当真实摄像头正结果。
