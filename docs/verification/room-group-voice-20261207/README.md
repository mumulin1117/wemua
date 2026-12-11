# 2026-12-07 Group 与 Audio Room 语音范围更正

## 用户确认的范围

- 首页 **Group** 下的群组详情：不提供语音输入。
- 首页 **Room** 下带 **Audio** 标记的房间详情：保留语音输入。
- 上一轮把移除范围扩大到共用详情，现按用户澄清纠正。上一轮记录保留为历史证据，不再作为当前全部禁用规则。

## 实现

`RoomChatPage.vue` 根据同一 roomID 读取的目录 `room.kind` 判断 `voiceAllowed`。当前首页 Audio 标记也使用 `kind=room`，两者一致；不按当前入口、Tab 显示文本、标题或翻译判断。

- `kind=room`：恢复真实本地麦克风图标、录音弹层、旧候选继续编辑、录音打开/取消及防迟到逻辑、文本草稿保存前置等待和媒体模态锁定。
- `kind=group`：不挂载麦克风或录音弹层，不显示继续编辑语音；文字框沿用扩宽后的现有布局。
- 打开录音前和等待草稿保存后均重查类型、页面存活与操作代次，防止迟到任务打开错误界面。
- 历史语音消息继续播放；Group 旧语音候选/编辑记录保留，不自动发送或删除。私信、发帖、业务存储和原生能力边界不变。
- 搜索、消息与首页打开相同 ID 时沿用同一类型判断，没有换入口绕过或错误禁用 Audio Room 的情况。

## 修改文件

- `h5/src/components/RoomChatPage.vue`：按类型恢复 Room 的录音能力并保留 Group 禁用。
- `h5/tests/room-voice-ui.spec.ts`：保留 Group 禁用与旧数据测试，增加英泰四宽 Audio Room 录音/候选/发送及失败重试。
- `docs/WEMUA_PRODUCT_RULES.md`、`docs/WEMUA_H5_MIGRATION_PLAN.md`：更正当前规则。
- `docs/verification/remove-room-voice-input-20261207/README.md`：给上一轮扩大范围的历史记录加后续澄清。
- 本目录：当前验收结果与临时 QA 测试源。生产构建产物已同步到 iOS H5 资源。

## Web 验证

最终 **61/61 通过，零跳过**，结果为 `web-results.json`，截图在 `web/`。覆盖：

- 英泰、320/375/390/430 宽度，Group 无麦克风、无语音恢复入口，文字附件可用。
- 同样八种组合下，真实 Vue 业务流程的 Audio Room 打开录音、开始/停止、确认、保留候选、继续、明确发送，生成一条实际本地语音消息；文字草稿独立保留，录音只启动一次。
- 375 英文 Audio Room 额外验证发送写入失败后候选和消息不变，重试后只发送一次。
- Group 历史语音真实浏览器音频播放及未发送候选保留。
- 原群聊文字/附件/草稿、私信语音及既有语音数据保护回归。下层兼容方法测试不是 Group 录音 UI 开放的证据。

录音平台在 Web 中使用既有原生边界夹具，Vue 执行实际业务与保存；不把夹具采集当成 iOS 真实麦克风录制。

```sh
cd /Users/linqian/Documents/wemua/h5
npx playwright test tests/chat-ui.spec.ts tests/room-voice-ui.spec.ts tests/direct-voice-ui.spec.ts tests/room-voices-business.spec.ts --output=/private/tmp/wemua-room-group-voice-web-new
```

## 构建与实际 WKWebView

- 生产 H5 构建、Vue/TypeScript、英泰文案及资源审计通过，332 个清单产物，保留既有主 JS 大于 500 kB 的体积提示。
- `sync:ios` 通过，无生产 Swift、Bridge、存储结构或支付开关改动。
- 只使用专用 SE3/17.5（375）和 15 Pro Max/17.5（430）隔离包 `com.lisBuatoia.WemuaP7Auth20261201`，不覆盖原 App，不清数据，不用实体机。
- `qa/P7JourneyTests.swift` 在临时工程内验证：英泰首页 Group → Small steps club 无语音入口；返回 Room → 带 Audio 标志的 A Little Bit of Sunshine → 麦克风存在 → 可打开空录音页 → 取消返回。只开关空编辑器，不申请麦克风权限、录音、发送或加入房间。结束恢复原英语。

双机各 **1/1 通过**，均含英泰上述完整入口流程，零跳过。SE Release 构建并测试，Pro Max 复用同一产物。日志为 `ios-se.log`、`ios-pro-max.log`；原始结果包在 `/private/tmp/wemua-room-group-voice-se.xcresult`、`/private/tmp/wemua-room-group-voice-max.xcresult`。

12张独立系统截图，稳定文件名副本不重复计数：

- SE 英文：[Group](se/en-group-no-voice.png)、[Audio Room](se/en-audio-room-microphone.png)、[空录音页](se/en-audio-room-recorder-idle.png)。
- SE 泰文：[Group](se/th-group-no-voice.png)、[Audio Room](se/th-audio-room-microphone.png)、[空录音页](se/th-audio-room-recorder-idle.png)。
- Pro Max 英文：[Group](pro-max/en-group-no-voice.png)、[Audio Room](pro-max/en-audio-room-microphone.png)、[空录音页](pro-max/en-audio-room-recorder-idle.png)。
- Pro Max 泰文：[Group](pro-max/th-group-no-voice.png)、[Audio Room](pro-max/th-audio-room-microphone.png)、[空录音页](pro-max/th-audio-room-recorder-idle.png)。

人工查看 SE 英文 Audio Room 与 Pro Max 泰文 Group 实际截图：前者保留原本地麦克风与原文字框位置，后者无麦克风且文字框扩宽；顶部、底部及其他组件保持现有布局。未重新取得蓝湖完整精确标注，不称全页视觉精确还原完成。

`data-audit.json`：双机完整 accounts 和所有其他顶层业务域保留，原英语恢复；只有导航偏好变化，以及当前QA账号新增 `drafts={}`、`readIDs={}`、`dismissedPrompts=[]` 的空聊天私有记录。空编辑器已通过实际界面取消，没有残留录音编辑器、音频采集、消息发送、加入房间或财务操作。旧消息、候选及其他账号未重置。本核对限两份被操作QA主JSON，不扩大成全设备字节审计。H5 与 iOS 产物已逐文件核对相同。

## 人工复验与限制

1. 首页点 Group，进入任意群组：底部无麦克风，文字/加号/发送保持可用。
2. 返回首页点 Room，选择带 Audio 的房间：底部有麦克风，点击打开录音页面，可取消返回。
3. 明确开始录音后按原流程预览、保留或发送；有候选时再次进入 Room 可继续，Group 不显示恢复入口。
4. 从搜索或消息打开同一房间应表现一致，切换泰语不改变类型。

本轮未重新进行实际 iOS 麦克风录音、权限、中断或发送媒体测试；实际模拟器只验证入口与空录音页。完整系统软键盘、实体机、iOS 17.0/26.5、蓝湖完整精确标注等旧门槛继续开放，不以此关闭整个 P4/P7。未改动键盘/安全区公共样式，Room 恢复原麦克风占位，Group 保留扩宽输入框。
