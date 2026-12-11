# 2026-12-07 移除群聊语音输入

> 后续用户澄清：仅 Group 详情移除语音输入，Room 下带 Audio 标记的房间保留。本文记录当时扩大到共用详情的实现和实际测试，属于历史状态；当前范围及实现以[更正记录](../room-group-voice-20261207/README.md)为准，不把本批“全部无入口”的断言作为新规则。

## 范围与实现

用户要求删除首页群聊详情中的语音输入。房间/群组通过同一 roomID 打开的共用详情统一应用此规则，避免换入口后仍能录音：

- 删除麦克风输入按钮、继续编辑语音入口、ChatVoiceComposer 挂载，以及本页不再使用的录音开启/取消/锁定状态。
- 文字框通过现有 Flex 布局使用空出的宽度，不保留麦克风占位；加号、发送、照片、表情、位置和文字草稿机制不变。
- 保留已有 VoiceNote 消息展示和播放；不删除历史语音消息、文件、未发送候选或编辑记录，不自动发送旧候选。
- 私信及发帖语音不变。共用录音组件、原生音频能力、数据兼容和归属删除逻辑继续保留，不为删除一个入口破坏其他模块。
- 无生产 Swift、Bridge、存储结构、账号或支付变更。

## 修改文件

- `h5/src/components/RoomChatPage.vue`：移除本页语音输入及其关联状态，保留语音消息渲染。
- `h5/tests/chat-ui.spec.ts`：更新移除麦克风后的布局断言，375 宽文字框左边由 56 变为 15，右侧发送图标位置不变。
- `h5/tests/room-voice-ui.spec.ts`：用新规则替换过时的群聊录音 UI 用例，验证无入口、文字附件、历史语音播放与旧候选保留。
- `docs/WEMUA_PRODUCT_RULES.md`、`docs/WEMUA_H5_MIGRATION_PLAN.md`：登记新规则，注明旧群聊语音输入 UI 验收属于历史实现。
- 本目录：测试证据与只用于临时隔离 QA 工程的 XCTest；构建产物已同步到 `WemuanoneBed/WemuanoneBed/H5`。

## Web 验证

最终 **53/53 通过，零跳过**。覆盖群聊 UI、英泰四宽 320/375/390/430、文字发送/取消/失败重试/草稿、语音入口不存在、附件操作、历史语音真实浏览器播放、旧候选保留，以及私信语音与已有房间语音数据兼容。

首次 52 通过/1 失败：新历史语音用例假设原夹具已落盘初始化 `roomChatByAccount`，读取不存在的可选域失败。只补齐专用测试文档的合法初始结构，没有改变生产数据迁移或校验；随后完整重跑 53 项通过。初轮结果为 `web-initial-results.json`，最终结果为 `web-final-results.json`；最终新用例截图位于 `web-final/`。不将保留的底层兼容方法测试解释为群聊录音 UI 仍开放。

从 h5 目录复验：

```sh
npx playwright test tests/chat-ui.spec.ts tests/room-voice-ui.spec.ts tests/direct-voice-ui.spec.ts tests/room-voices-business.spec.ts --output=/private/tmp/wemua-remove-room-voice-web-new
```

## 构建与资源

- `npm run build`：通过，含 Vue/TypeScript、英泰键及本地资源审计，332 个清单产物。
- `npm run sync:ios`：通过。保留既有主 JS 超过 500 kB 的体积提示，无构建错误。
- 没有修改 CSS 共用麦克风样式，因为私信仍使用同一真实本地图标和样式。

## 实际 WKWebView 验证范围

只使用专用 SE3/iOS 17.5（375）与 15 Pro Max/iOS 17.5（430）以及隔离 QA 包 `com.lisBuatoia.WemuaP7Auth20261201`，不覆盖原 App、不用实体机、不清数据。

测试源码 `qa/P7JourneyTests.swift`：英泰各从首页 Group 打开 Small steps club（`D2B00000-0000-4000-8000-000000000007`），确认输入框存在、麦克风和继续编辑语音入口不存在；实际聚焦输入，断言输入框在系统报告的键盘/输入附件区域上方；点击标题收起输入界面，再返回首页。结束恢复原英语偏好。不填写、不发送、不加入群组，不创建语音候选或申请麦克风权限。

最终双机各 **1/1 通过**，均含英泰上述流程，零跳过。SE Release 构建运行、Pro Max 复用同一产物。日志为 `ios-se.log`、`ios-pro-max.log`，结果包为 `/private/tmp/wemua-remove-room-voice-se.xcresult`、`/private/tmp/wemua-remove-room-voice-max.xcresult`。

共8张独立系统截图，稳定名称副本不重复计数：

- SE：[英文详情](se/en-no-voice-input.png)、[英文键盘](se/en-text-keyboard.png)、[泰文详情](se/th-no-voice-input.png)、[泰文键盘](se/th-text-keyboard.png)。
- Pro Max：[英文详情](pro-max/en-no-voice-input.png)、[英文键盘](pro-max/en-text-keyboard.png)、[泰文详情](pro-max/th-no-voice-input.png)、[泰文键盘](pro-max/th-text-keyboard.png)。

人工查看 SE 英文输入状态和 Pro Max 泰文详情：没有麦克风或空占位，输入框扩大，输入与加号/发送仍在可用区域，顶部和底部安全区保持。SE 实际截图只显示系统 Done 输入附件栏，没有完整软键盘字母区；不以 XCTest 的 `keyboards.exists` 断言冒称完整软键盘遮挡验证通过。没有修改可能影响其他正在使用模拟器的硬件键盘全局偏好；完整系统软键盘仍需另验。本轮浏览器已检查缩小可视高度后的布局，但不替代该系统门槛。未依据截图修改其他组件或页面视觉。

`data-audit.json` 对比两份QA主JSON：只有 `h5NavigationByAccount` 改变；账号、群成员、消息、草稿、媒体相关记录、钱包等其他所有顶层业务域一致，语言恢复原英语。此结论限本轮两份被操作的QA主JSON，不扩大成所有设备文件字节审计。当前 H5 与 iOS 同步文件亦已逐文件核对相同。

## 人工复验与限制

1. 首页切换 Group，进入群聊详情，底部应只有文字框、加号和发送按钮。
2. 聚焦文字框，确认键盘弹出时输入和操作可见；点空白收起，再返回首页。
3. 打开附件检查原有选项，历史语音消息仍可播放；私信仍有语音入口。
4. 在 Settings 切换泰语重复检查，最后恢复原偏好。

历史语音候选仅保留数据，本页不再提供继续录制、发送或丢弃入口；后续若用户要求清理这些旧候选，应单独明确数据删除范围。本轮不擅自删除。未重新验收所有实际媒体权限、真实录制、支付、实体机或 iOS 17.0/26.5；没有重新读取蓝湖完整标注，不宣称全页精确视觉或整个 P4/P7 完成。
