# 2026-12-10 拉黑后的列表、会话和返回

## 行为

拉黑保存成功后，菜单和对方的详情立即关闭。当前 Tab 返回最近仍可查看的上一级，首页或 Circle 上直接操作则留在原列表。其他 Tab 的导航栈也移除该用户的私聊、资料和相关动态详情。当前筛选、分页及来源滚动位置保留；写入失败可在原处重试。勾选 Also block 并提交举报采用同一规则，单独举报继续显示本地回执。

双方都看不到彼此的动态、评论和私信会话。共享房间隐藏对方的所有类型消息，其他成员的发言继续显示。房间摘要和未读使用可见消息重新计算，成员资格及人数保留。已知文件地址在读取时重新检查媒体所有者与当前账号的双向拉黑关系。

拉黑关系、既有双向关注的移除和返回位置一起保存。历史消息、草稿、帖子、旧点赞和投票保留。双方都解除后可再次看到历史，关注关系需要重新建立。

## 验证结果

- Vue 生产构建、英泰语言校验、341 项本地资源审计及 iOS 同步通过。普通 iOS 模拟器 Release 构建通过。逐文件 SHA-256 对比了 dist、iOS 源资源、普通包及两台 QA 安装用包，342 个文件含构建清单全部一致。
- 最终 WebKit 专项回归 325/325。涵盖英泰和 320/375/390/430 宽度、首页和 Circle、群聊头像进入资料后返回、私聊进入资料后连续跳过受限会话、其他 Tab 的旧路由、取消和写入失败、重复提交、举报和拉黑组合、双向过滤、私信与群聊的媒体及未读。首轮两条断言仍期待拉黑后停留在旧页面或读取旧会话，已按新规则修订并随最终批次复验。
- 专用 iOS 17.5 WKWebView 模拟器最终各 1/1，SE 使用英语，430 pt Pro Max 使用泰语。在独立 QA 包查看两条好友会话，打开 Sunny Side 私聊并拉黑，直接返回，确认列表只余 Night Owl。终止并重启后再次进入消息列表，结果一致；从设置解除后能重新看到原会话。本次操作仅涉及独立 QA 账号，解除后的旧关注边仍已移除。中间复测遇到测试定位符与语言占位符不符，以及运行器执行旧步骤，最终使用实际标签和独立测试运行器重验。
- 原生媒体边界专项在 SE 临时存储通过 1/1。保存一张有公开动态引用的 JPEG，分别验证主动与被动拉黑均阻止用原地址读取，解除后读回原字节。
- 截图核对覆盖两种语言的消息列表、确认层、返回和进程重启后的可见内容。未使用实体机，未重新做蓝湖逐像素核对。本次为相关功能回归。

## 修改位置

Vue 业务和页面变更集中在 h5/src/business 下的 socialSafety.ts、directMessages.ts、runtime.ts，services/state.ts，components 下的 MainApp.vue、RoomChatPage.vue、SafetyPage.vue，以及 locales/en.json 和 th.json。原生媒体读取保护在 WemuanoneBed/WemuanoneBed/NativeStore.swift。相关测试在 h5/tests，业务和流程说明在 docs/WEMUA_PRODUCT_RULES.md、docs/WEMUA_APP_FLOW.md 和 AGENTS.md。

## 复核步骤与截图

1. 用测试账号打开消息列表，确认 Sunny Side、Night Owl 两条好友会话均可见。
2. 进入 Sunny Side，打开更多并确认拉黑。检查消息列表立即可操作，Night Owl 的预览和原未读仍在。
3. 停止并重启 App，从 Home 进入消息。核对过滤结果，再从个人中心设置解除拉黑，回到消息检查历史会话。
4. 从群聊中的头像进入他人主页并拉黑，检查返回该群聊、对方消息整行消失、其他成员内容保留。
5. 从 Circle 动态详情拉黑作者，并检查首页和 Circle 的动态、回复计数及关注筛选。已有私聊、个人页或同作者动态所在的其他 Tab 也应能够正常返回。

| 设备 | 操作前 | 确认 | 自动返回 | 重启后 |
| --- | --- | --- | --- | --- |
| SE 英语 | [操作前](screenshots/se-en-before.png) | [确认](screenshots/se-en-confirm.png) | [返回](screenshots/se-en-returned.png) | [重启](screenshots/se-en-restart.png) |
| Pro Max 泰语 | [操作前](screenshots/max-th-before.png) | [确认](screenshots/max-th-confirm.png) | [返回](screenshots/max-th-returned.png) | [重启](screenshots/max-th-restart.png) |

本目录保留专用 UI 测试和临时文件媒体边界测试源。
