# P4-A 原始截图与可比状态

所有实际设备截图来自XCTest附件原始PNG，仅复制/重命名，没有拼接、拉伸、伪造键盘或覆盖状态栏。附件ID见同目录`*-screenshots.json`，原始xcresult路径见results.json。

## 原稿与375基准

- [L53文字/话题卡](../design/L53.png)、[L74附件面板](../design/L74.png)：750×1624，逻辑375×812。
- [L1摘要根](design/L1.png)：同一逻辑尺寸；本批仅使用其真实房间摘要区域，不照搬人物、Now或未读1。
- [375 EN静止空输入](chat-base-375-en.png)、[375 TH静止](chat-base-375-th.png)、[375 EN附件面板](chat-tray-375-en.png)：WebKit375×812，Safe Area44/34。此组用于同宽标注/组件核对，**不是iOS实际截图**，不绘制系统栏。
- [320 TH](chat-base-320-th.png)、[390 TH](chat-base-390-th.png)、[430 TH](chat-base-430-th.png)及对应EN/附件图在同目录，均为Web多尺寸证据。375下返回、更多、麦克风、输入、发送x坐标分别15/326/26/56/309，有实际断言。

## 最终实际WKWebView

SE第3代/iOS17.5：750×1334（375×667逻辑）。大屏17 Pro Max/iOS26.5：1320×2868（440×956逻辑），**不是430宽**。大屏430适配另由上方Web夹具验证。源图高度与这两台设备不同，按相同文字/素材尺寸、实际安全区及内容滚动核对，不把设备截图缩成源图冒充等尺寸。

- SE：[EN](se-focus-V01-final-room-en.png)、[TH](se-focus-V02-final-room-th.png)、[TH附件](se-focus-V03-final-room-tray-th.png)。保存后的QA草稿、消息及真实4成员均保留，不为了对齐源图清除数据。
- SE聚焦：[EN首次](se-focus-V04-final-focus-EN-1.png)、[EN再次](se-focus-V04-final-focus-EN-2.png)、[TH首次](se-focus-V04-final-focus-TH-1.png)、[TH再次](se-focus-V04-final-focus-TH-2.png)。本轮这些房间截图可见完整系统按键，输入/发送在键盘上方、标题在状态栏下；测试包含空白收起并再聚焦，未验证逐个字符键的真实点按，也不据此关闭旧L7密码页专项。
- Max：[EN](max-focus-V01-final-room-en.png)、[TH](max-focus-V02-final-room-th.png)、[TH附件](max-focus-V03-final-room-tray-th.png)。
- Max聚焦：[EN首次](max-focus-V04-final-focus-EN-1.png)、[EN再次](max-focus-V04-final-focus-EN-2.png)、[TH首次](max-focus-V04-final-focus-TH-1.png)、[TH再次](max-focus-V04-final-focus-TH-2.png)。**仍只有工具栏，没有完整按键矩阵**。测试1/1只证明头部/输入/发送位置及收起恢复，不能当作完整软件键盘视觉通过。

## 实际交互与修复前后

- 大屏完整链路（早于最终视觉微调的同业务版本）：[首次加入确认](max-flow-C03-room-first-join-confirm.png)、[取消后冷恢复](max-flow-C04-room-draft-cold-en.png)、[保存后消息](max-flow-C05-room-saved-message-en.png)、[摘要](max-flow-C06-room-inbox-en.png)、[TH冷恢复](max-flow-C09-room-draft-cold-th.png)、[未开放附件反馈](max-flow-C11-room-unsupported-explicit-feedback.png)。
- SE首次发送：[确认](se-scroll-C03-room-first-join-confirm.png)、[取消后冷恢复](se-scroll-C04-room-draft-cold-en.png)、[保存后](se-scroll-C05-room-saved-message-en.png)。该整批后来因测试助手Messages标签错误失败；只采用已执行分项，不改写为整批通过。
- SE补验：[摘要](se-C06-room-inbox-en.png)、[TH冷恢复](se-C09-room-draft-cold-th.png)、[B没有A的摘要](se-C12-other-account-no-joined-summary.png)、[B能读公开消息但看不到A私有草稿](se-C13-other-account-public-message-private-draft-empty.png)。该补验与最终页面2/2通过。
- 首页纵向手势：[原pan-x下卡片仍在屏外](C00b-after-room-card-scroll.png)、[修正后卡片实际可点击](se-scroll-C00b-after-room-card-scroll.png)。保留原强断言与系统swipe，未用脚本滚动实际设备。
- 小视口失败：[修复前](short-viewport-before.png)、[修复后](short-viewport-after.png)：320×276、TH、多行输入和保存失败。完整反馈及草稿保留，输入与发送不越过边缘；这是Web缩小可用高度，**不是系统键盘图片**。

## 尚存视觉限制

完整Schema、精确渐变/圆角/字体版本仍缺；使用本地真实Poppins/Noto Sans Thai/Inter与原切图，未声称所有参数像素精确。真实头像资格/人数/时间/QA文字与原稿示例不同；小屏内容可以滚动，不删除规范、消息、话题卡或附件按钮。Max软件键盘、TH系统IME/复制粘贴/VoiceOver、实体机与iOS17.0边界另验。
