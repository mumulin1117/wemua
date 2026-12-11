# P2-B 房间目录、搜索与最小承接

日期：2026-11-03。本轮仅覆盖 L11/L56 Room / Group 目录、L46/L45/L44 共用搜索和参考 L53 的只读房间承接。完整 P1、P2、P4 均不提前标记完成。

## 设计依据与实现边界

- 六张原图、图层回退 CSS、独立切图清单已逐张重新核对，详情保存在 [source-audit.json](verification/p2-b/source-audit.json)。完整 DDS Schema 仍鉴权失败；回退标注不等于完整 Schema。
- L11/L56 共用首页与 Room/Group 状态，L46/L45/L44 合并为一个搜索控制器的未输入、有结果、无结果状态。加载失败、重试和失效 roomID 是必要补充状态。
- L53 本轮仅借用头部、成员副标题、规则条和深色视觉规范。其聊天记录、发送器、AI 引导、媒体与通话不接入；承接页展示真实基础资料、话题和聊天未开放说明，更多入口有可关闭反馈。
- 按原稿 375pt / 原图 750px 换算，不使用清单 187.5 缩略宽度布局。水平边距 15pt、搜索栏高 46pt/圆角 23pt、搜索标题 17pt Bold、分区标题 16pt Bold；Room 卡最小 105pt，Group/结果卡最小 126pt，圆角 10pt。卡片用 Auto Layout 增高承接长英泰文；背景保持比例并裁切，不拉伸角色。
- 卡片标题 16pt Bold、人数 12pt、类型 11pt Medium；首页简介 13pt，搜索/承接简介 12pt。使用现有 Poppins 与 Noto Sans Thai；原字体版本和泰语母语审校仍未关闭。安全区、原生状态栏与键盘依实际设备变化，不绘制设计中的假系统控件。

## 素材核对

- 新增 15 个真实本地资源：4 个 Room 背景、3 个 Group 背景、4 个天气插画、声波、人数、返回和更多图标。背景经独立检查不含卡片标题、简介、人数等业务文字；文字、标签和人数均由原生控件渲染。原 URL、图层 ID、逻辑尺寸、哈希和本地路径见 [asset-manifest.json](verification/p2-b/asset-manifest.json)。
- 切图名称有误导：155:16987 的 Frame 是人数图标，203:44039 的 Back / Reference 实际为更多图标。真实返回使用 152:15411。既有 NavChevron 实为搜索图标，不复用于卡片。
- 右箭头无独立切图；使用真实返回 SVG 的 Vector 轮廓镜像，并按 L45 的 5.2×10.5pt、1pt 描边原生绘制，明确区别于已取得的独立 PNG。
- 房间深色渐变沿用已有近似参数；原首页动态卡渐变、认证 CTA/发布光效缺口继续登记，未将它们宣称为精确还原。新增表情、抽卡帧和完成视频继续保持待接入，不复制进 App Bundle。

## 数据与交互

- v1 状态新增可选 roomDirectory，缺失时一次原子迁移；已有空目录不重复填充，损坏/不支持版本不静默重置。7 个稳定 roomID、3 个稳定 topicID，4 Room / 3 Group；目录、搜索与承接读取同一份数据。
- 成员指向已有独立演示身份，人数按实际存在的成员去重计算，目前为 2 或 3。当前用户不会因浏览、搜索或进入房间被加入；不修改关注、消息、未读、天气、收藏和动态互动。
- 搜索仅匹配英泰标题、简介和目录话题，英语大小写与连续/首尾空白统一处理，保留泰语音调字符。推荐词来自目录，点击实际更新搜索；本地搜索即时执行，无伪网络请求和人为等待。
- 接通首页及广场入口；支持输入、提交、清空、推荐词、取消、返回、无结果及真实读取失败后的重试。读取失败保留关键词，不生成虚假结果；房间缺失显示可返回状态。
- 搜索词/位置、当前 roomID、二级路径按账号与来源 Tab 隔离保存；合法路径冷启动恢复。退出沿用既定策略清理该账号导航快照；资料、天气、收藏和公开帖子及个人互动保留。
- 修复返回根页时 TabBar 从隐藏到显示造成的滚动偏移：在最终根视口布局后恢复位置；Room/Group/Following 使用相符的独立 key。搜索与房间均隐藏 TabBar。
- 语言只从个人中心 Settings 切换，即时更新；输入原文不翻译。键盘遮挡通过滚动避让，原生导航和控件按 Reduce Motion 工作，无新增业务动画。

## 验收与证据

**编译：通过。** SE 第三代 / iOS 17.5 与 17 Pro Max / iOS 26.5 实际构建并运行 Debug；最终通用模拟器 Release 构建通过，Release 未另装运行。沿用 iOS 17.0 最低版本。既有 contentEdgeInsets 弃用、未来 Swift 6 并发和无 AppIntents 元数据提示不是编译失败，未在本轮额外改写旧组件。

**交互：通过。** 每台采纳 31 个模型/存储/控制器/资源用例，加认证、P2-A 回复失败重试与投票、目录搜索与重启、英泰/A-B/天气设置、目录失败及失效路由、最终可比视觉共 7 个 UI 场景；合计 76 项不同设备用例覆盖，不是 76 条独立业务流程。业务批次为 `se-final` / `max-verified`；最后行高、简介宽度、间距与空态按钮修正后，在 `se-visual-final` / `max-visual-final` 各重新通过 31 模型 + 2 UI（test10/test13）。没有宣称所有历史场景在同一二进制全量重跑。

目录失败/重试/缺少房间及退出流程的前后业务哈希一致（accounts、moodRecords、community、roomDirectory）；导航/会话允许变化，不生成成员、关注、消息或未读。验收覆盖大小写、连续/首尾空白、真实泰语粘贴、推荐/清空/空结果/取消、来源筛选/位置、房间与搜索冷恢复、当前账号与收藏 0/5。既有认证、天气、语言、点赞取消、回复失败保留及投票截止回归通过。

**视觉：已核对并修正，保留明确差异。** 每台 48 张归档截图（包含原生键盘截图），逐张对应蓝湖/必要补充状态。修正装饰图片固有尺寸、目录卡片和人数图标归属、徽标压缩、搜索输入框圆角、62pt 天气图、原生右箭头、273pt 简介区域、英语 1.5 倍行高、推荐区间距及空态按钮 22pt 边距。长泰语自然增高，返回以最终 SafeArea/TabBar 视口恢复。原始 Schema、字体文件版本、深色/CTA/动态卡渐变与系统键盘差异仍保留，不宣称逐像素完全通过。三张对照图保留原生 375/375/440pt 宽度并对齐各自安全区，实际人数、查询词和系统区域差异不伪造。

最后 15 分钟应用日志筛查未发现约束冲突、overflow 或 fatal error；日志工具自身的 getpwuid_r 提示不计作 App 错误。最终源码/资源哈希见 `verification/p2-b/source-snapshot.json`。

最终采纳批次、编译/交互/视觉结果及截图见 [results.json](verification/p2-b/results.json) 与 [截图索引](verification/p2-b/SCREENSHOTS.md)。早期探索失败不计入通过结论，保留独立归档说明。

复现（仅接受 Wemua P1 QA 专用模拟器；full 会重新安装该 QA App，visual 保留账号）：

```sh
scripts/verify-p2-rooms.sh 97431E12-0FF9-4ED5-8B31-C61085BBEC38 /absolute/new-se-results full
WEMUA_QA_DERIVED_DATA=/tmp/wemua-p2b-max scripts/verify-p2-rooms.sh 55DB7B41-4D50-49CF-8F1E-3ADC8266DB9A /absolute/new-max-results full
```

测试目录拒写仅临时修改专用 QA 容器权限并恢复。目录失败 fixture 只改该 QA 目录版本号，失效路由 fixture 只改该 QA 账号的 roomID；不更改系统时间，无生产故障开关，不操作其他模拟器的数据。

本轮未重跑完整旧 P1 UI 套件，也未在系统实际开启 Reduce Motion 后另跑新房间全流程（已检查新导航条件分支，保留此前 P1 系统实测记录）；尚未验证真机、iOS 17.0 边界及真实硬件性能；无完整原始 Schema、精确渐变和泰语设计稿。Mind Test、发布、完整聊天/加入与成员管理、表情、抽卡、支付、真实后端与通信均留后续阶段。

## 修改文件职责

- [RoomModels.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/RoomModels.swift)：稳定目录、双语种子、搜索范围、人数和按来源保存。
- [RoomUI.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/RoomUI.swift)：原生目录卡片、真实素材、长文适配与首页错误/空状态。
- [RoomControllers.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/RoomControllers.swift)：合并搜索状态、只读房间、键盘、重试及位置保存。
- [WemuaStore.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/WemuaStore.swift)、[MainModels.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MainModels.swift)：兼容迁移、实际读取失败、账号及路由快照。
- [MainHostController.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MainHostController.swift)、[MainControllers.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MainControllers.swift)：入口、四栈路由、TabBar 返回视口修复。
- [Assets.xcassets](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/Assets.xcassets)、[英语](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/en.lproj/Localizable.strings)、[泰语](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/th.lproj/Localizable.strings)：素材与双语状态。
- [模型测试](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift)、[UI 测试](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaAuthUITests/WemuaNavigationUITests.swift)、[执行脚本](/Users/linqian/Documents/wemua/scripts/verify-p2-rooms.sh)、[fixture 与原生键盘采集](/Users/linqian/Documents/wemua/scripts/run-registration-checks.py)：双机型实际验证与只读数据核对。
- [既有流程计划](/Users/linqian/Documents/wemua/docs/WEMUA_APP_FLOW.md)、[业务规则](/Users/linqian/Documents/wemua/docs/WEMUA_PRODUCT_RULES.md)、[86 张设计清单](/Users/linqian/Documents/wemua/docs/lanhu-design-inventory.json)：追加 P2-B 进度、目录/搜索边界和逐稿核对记录；纠正流程计划中仍停留在 P0 的认证/语言/设备状态，不重写旧验收事实。
- [本报告](/Users/linqian/Documents/wemua/docs/WEMUA_P2B_ROOMS_VERIFICATION.md)、[核对证据目录](/Users/linqian/Documents/wemua/docs/verification/p2-b)：原图/回退标注/素材来源、设备日志、结果、截图、对照、探索归档及源码哈希。
