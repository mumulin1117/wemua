# 测试账号好友、私信与关系列表

固定测试账号登录或恢复后，Sunny Side 和 Night Owl 各发来一条本地问候。每人有一条会话、两条方向相反的关注记录。打开私信后按现有规则标记已读。界面切换语言时，两条样例显示对应译文，用户自己发送的文字保留原文。

个人中心有三个关系入口。Following 展示自己关注的人，Followers 展示关注自己的人，Friends 展示双方都关注的人。点击头像或昵称打开资料页，返回时仍在来源列表。在 Followers 取消关注后，对方还在这张列表，按钮变成 Follow back。跟随状态和计数在保存成功后更新。

## 实现文件

| 文件 | 作用 |
| --- | --- |
| [PeopleList.vue](../../../h5/src/components/PeopleList.vue)、[MeContent.vue](../../../h5/src/components/MeContent.vue)、[MainPage.vue](../../../h5/src/components/MainPage.vue) | 关系列表、统计入口、导航、独立滚动和来源恢复 |
| [me.css](../../../h5/src/styles/me.css)、[en.json](../../../h5/src/locales/en.json)、[th.json](../../../h5/src/locales/th.json) | 沿用个人中心的深色、头像和字体，适配两种语言 |
| [test-friends.json](../../../h5/src/data/test-friends.json)、[prepare-resources.py](../../../h5/scripts/prepare-resources.py) | 包内样例身份、稳定消息 ID、双语问候与资源校验 |
| [runtime.ts](../../../h5/src/business/runtime.ts)、[models.ts](../../../h5/src/business/models.ts)、[rules.ts](../../../h5/src/business/rules.ts)、[directMessages.ts](../../../h5/src/business/directMessages.ts) | 根据固定身份请求一次性初始化、验证列表路由、按消息 ID 显示译文 |
| [NativeStore.swift](../../../WemuanoneBed/WemuanoneBed/NativeStore.swift) | 在一次原子写入中从包内导入受保护的反向关注和来信。兼容旧会话 ID，先检查发送人身份及拉黑关系 |
| [me-ui.spec.ts](../../../h5/tests/me-ui.spec.ts)、[direct-messages-business.spec.ts](../../../h5/tests/direct-messages-business.spec.ts)、[direct-ui.spec.ts](../../../h5/tests/direct-ui.spec.ts)、[safety-ui.spec.ts](../../../h5/tests/safety-ui.spec.ts)、[存储专项](qa/TestFriendImportTests.swift) | 英泰、按方向筛选、回关、取关、旧会话复用、写入失败和账号隔离 |

## 验证结果

- WebKit 最终相关回归 87/87 通过，涵盖 320、375、390、430 四种宽度，逐一检查粉丝首行中心可点及页面宽度。[320 点泰文截图](web-320-th-followers.png)。检查跳转期间的返回按钮时，按实际来源页定位并等待其可点击。
- 使用真实 NativeStore 和隔离临时文件的 3/3 项通过。覆盖旧 ID 和历史预览保留、跳过已拉黑对象、写入失败保持原文件、重试与冷读不重复，以及其他账号和未登录状态无法导入。
- SE 升级前后，测试账号从 0 条关系和 0 条私信变为 4 条方向记录、2 条会话和 2 条来信。按字段比对，变动限于关注、两张私信相关表、初始化标记及 QA 页面导航。账号、天气、举报、钱包和其他既有数据均通过比对。
- 生产构建与 iOS Release 模拟器构建通过。342 项 H5 产物加清单文件，与同步目录及 Release 包逐文件哈希一致。输入密码使用原有登录入口，关系列表本身无需键盘。

## 快速复验

1. 用固定测试账号登录，从个人中心分别进入 Following、Followers 与 Friends。
2. 在 Followers 对 Sunny Side 取消关注，结束进程再启动，验证可回关。点回关后进入对方资料，再点 Chat，应进入同一条私信。
3. 从消息页分别查看两位好友及消息正文，返回、刷新、重启后核对会话数量和已读状态。

## 实际 WKWebView

iOS 17.5 专用 SE 使用英语，Pro Max 使用泰语，各自通过一次完整的系统触摸流程。SE 测了旧安装带数据升级，Pro Max 使用隔离 QA 账号从欢迎、EULA 和凭据登录进入主导航。最终两台均逐一打开三种名单、取关后杀进程、回关、从资料进入已有会话、从消息页打开两条来信。Pro Max 的新安装登录与最终完整交互分次执行。实体机沿用用户约定未使用。

| 设备 | 关系列表 | 消息 |
| --- | --- | --- |
| SE / 英语 | [我关注的](se-following.png) · [关注我的](se-followers.png) · [互关好友](se-friends.png) | [消息列表](se-inbox.png) · [Sunny Side](se-message-0.png) · [Night Owl](se-message-1.png) |
| Pro Max / 泰语 | [我关注的](max-following.png) · [关注我的](max-followers.png) · [互关好友](max-friends.png) | [消息列表](max-inbox.png) · [Sunny Side](max-message-0.png) · [Night Owl](max-message-1.png) |

初轮大屏 WebKit 检出粘性标题遮住首行，修为标题独立、名单内部滚动，四宽补测行中心可点。Pro Max 的一次坐标点击未返回，后续使用系统控件点按，另一次模糊泰语匹配点到含「好友」的头像入口；改用完整统计按钮名称后整条流程通过。测试数据均在本地，未调用远程消息服务。
