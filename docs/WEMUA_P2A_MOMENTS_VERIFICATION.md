# P2-A 动态浏览、详情与基础互动

日期：2026-11-03。当前范围为首页动态横滑卡、广场列表、文字/图片/投票详情、点赞、文字回复及投票。本轮实现与分项证据如下；不将完整 P1/P2 或后续 P3–P6 标为完成。

## 来源、状态关系与视觉规范

- 本轮重新取得 L11、L56、L43、L10、L17、L18 原图与逐层回退标注。完整 DDS Schema 仍鉴权失败；回退标注不是完整 Schema。L17 与 L10 同名，切图接口即使带 image_id 仍返回 L10，未将其算作独立核实的 L17 切图。参见 [来源核对](verification/p2-a/source-audit.json)。
- L10 为照片详情，L17 为文字/话题详情，L18 为投票已选择结果稿；三者共用 MomentDetailController / MomentCard。未投、零票、结束、错误、缺少帖子等必要状态沿同一视觉规范补充，不单独建控制器。
- 以原稿 375pt / 原图 750px 为基准，不按清单缩略尺寸 187.5 布局。根页面延用 P1 的实际安全区；详情水平边距 15pt、标题 Poppins Bold 17pt、头像 53pt、昵称 Bold 14pt、时间/天气 10pt、正文 15pt、回复标题 Bold 16pt、回复正文 11pt、回复头像 33pt。广场正文 14pt、昵称 Bold 12pt、卡片背景 #22222D；长泰语自然增高。
- 首页卡宽 165pt、间隔 10pt、插画区高 162pt、下方文案至少 51pt；保留原始角色素材并按卡片裁切。背景和自定义图标真实本地加载，非整页截图 UI。详情背景取消其图片固有尺寸对卡片高度的影响，新增几何回归覆盖此问题。
- 底部输入区按 keyboardLayoutGuide / SafeArea 约束，正常高度 47pt，长输入可增高至 110pt并内部滚动。发送动作 44pt；不会用设计中的 Home Indicator 或状态栏图假冒系统控件。

## 数据与闭环

- WemuaState 新增可选 community 字段，兼容旧 v1 存储。缺失时一次原子初始化；已有空集合也不反复填充。初始化不更改已有账号、凭证、语言、天气、角色授权或收藏。
- 三个独立演示作者、四个稳定帖子 ID；含文字、天气插画图片、有效零票投票、已结束零票投票。每条两条演示回复均有真实记录，点赞/投票从零开始，不填设计的 24 个赞、8 条回复或 200 票。种子日期首次建立后固定，不在重启时延长投票。
- 首页与广场按相同 postID 读取。Following 仅读取持久化的关注边，未自动建立关注；无关注展示可回到 For you 的空状态。关注管理、作者完整资料、举报/拉黑、语音等入口明确告知后续开放。
- 点赞按 userID/postID 切换，取消和重启保持一致。回复按 commentID/提交 UUID 幂等保存，草稿按 userID/postID 隔离；原文保留，切语言不翻译。提交后原子增加回复并清理该草稿，失败保持界面与输入，可再次提交。
- 本轮必要输入限制：文字回复去首尾空白后 1–500 个用户可见字符，沿用正文的字符口径；这是本轮本地实现的限制，不是蓝湖原标注。输入期间不强制截断组合字符。
- 投票服务层检查两项范围、当前账号、每账号一次、截止时刻；选项未投时可点，已投与结束禁用，票数和占比来自记录。零票 0/0%，有票两项百分比相加 100%；24 小时截止不因登录/语言/设备时区变化延长。
- 列表与详情关注投票截止，前台恢复也重新读取。后台/退出前只保存当前显示页面的滚动状态，避免从详情触发隐藏根页的快照写入。失败不发布业务成功状态。
- 四栈保留；moment 路径另存稳定 postID，冷启动恢复详情。Root 列表纵向位置、首页横向位置、Room/Group 与 Following 状态分别保存；图片查看全屏支持缩放与关闭，返回同一详情。

## 本地素材及明确差异

- 新增 13 个本地图片资源：详情背景、点赞两态、回复图标、更多、麦克风、发送、返回、两个回复头像、投票选中/未选中及演示图片。原 URL、来源 ID 与 SHA-256 见 [素材清单](verification/p2-a/asset-manifest.json)。
- **设计示例照片未取得独立原图**。图片帖使用详情 SVG 内嵌的原始天空插画，文案明确为天气插画演示；没有从页面截图裁出人物照片。图片内容和比例不能标作与 L10/L43 示例照片完全一致。
- 首页外层卡片精确渐变仍未取得，当前使用明确记录的 #41D5F0 → #393194 近似原生渐变。详情深色背景延用 P1 的已记录近似值；中央发布按钮光效与字体版本缺口未自动关闭。
- 头像及昵称来自实际演示作者/账号，计数和日期实际计算，不能为匹配设计截图伪造。源图有数据 Room/Group、本轮仍空，差异属于阶段范围。照片帖子增加了可解释演示内容的文字，不能整图像素差计算为还原率。
- 无泰语源稿；使用已有 Noto Sans Thai，译文仍需母语审校。新增表情/抽卡动画未接入。

## 验收与证据

**编译：通过。** 两台实际运行 Debug；最终 Release 通用模拟器构建通过，Release 未另装运行。原最低 iOS 17.0 与 Bundle ID 保持。

**交互：通过。** SE 第三代 / iOS 17.5（375×667pt）与 17 Pro Max / iOS 26.5（440×956pt）各合并覆盖 24 项模型/控制器/资源用例及 6 个 UI 场景，共 **60 项不同设备用例覆盖**，不是 60 条独立业务流程。认证、浏览/回复失败重试、投票、英泰与 A/B 在 `se-verified` / `max-verified`；最新卡片布局、横向/纵向恢复、长输入在 `se-delivery` / `max-delivery`；空输入可比详情和最终单复数文案在 `se-comparable-final` / `max-comparable-final`。模型用例重复执行不累加。

**视觉：已对照并修正，保留明确差异。** 原图、回退标注、真实本地素材与截图逐项核对；修正装饰图片撑高卡片、顶部安全区间距、话题首字裁切、昵称标签内边距、Follow 宽度、投票内边距/百分比位置/选中态及英泰长输入。每台归档 44 张截图及原生键盘合成截图。照片源图、近似渐变和字体/泰语审校差异仍未关闭，不宣称逐像素完全通过。最近 15 分钟 App 日志筛查未发现约束冲突或 overflow；系统日志工具自身的 uid 提示不计为应用布局错误。

完整结果见 [results.json](verification/p2-a/results.json)，截图与设计对应见 [截图索引](verification/p2-a/SCREENSHOTS.md)。最终源码/资源哈希见 `source-snapshot.json`。业务采纳批次先于最后的视觉/文案调整，调整后另跑设备视觉及全部模型用例；没有宣称每个历史 UI 场景都在同一二进制上重新执行。早期失败或中断探索不计为通过，保留于 `exploration-archive.json` 指向的临时归档。

认证回归实际覆盖 EULA 取消/同意与勾选、账号不存在、密码错误、正确登录与重启；未完成注册在资料阶段杀进程后恢复，不能进入主导航。天气保存、语言、退出、账号收藏 0/5 及 A/B 独立投票同时验证。未完整重跑全部旧 P1 UI 脚本，不将本轮回归覆盖扩写成旧脚本全量重验。

复现全流程（会重装指定专用 QA 模拟器的 App）：

```sh
scripts/verify-p2-moments.sh 97431E12-0FF9-4ED5-8B31-C61085BBEC38 /absolute/new-se-results
WEMUA_QA_DERIVED_DATA=/tmp/wemua-p2-max scripts/verify-p2-moments.sh 55DB7B41-4D50-49CF-8F1E-3ADC8266DB9A /absolute/new-max-results
```

`visual` / `comparable` 模式仅在全流程已创建 A/B 账号和互动后补验最新视觉、横向/纵向位置恢复与长输入、空输入可比详情，不重装账号数据。脚本拒绝操作名称不以 Wemua P1 QA 开头的模拟器。拒写 fixture 仅暂改专用 QA App 数据目录权限并恢复；过期投票使用独立演示记录和模型注入时钟，不改设备时间，不增生产失败开关。

## 修改文件职责

- [CommunityModels.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/CommunityModels.swift)：稳定 ID、双语种子、关系/互动/草稿、迁移初始化、原子操作及幂等。
- [MomentUI.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MomentUI.swift)：列表/详情共用卡片、投票状态、首页横向卡、截止刷新与位置恢复。
- [MomentControllers.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MomentControllers.swift)：三类详情、文字输入/草稿/错误重试、截止计时与图片查看器。
- [WemuaStore.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/WemuaStore.swift)：可选 community 字段及一次初始化。
- [MainModels.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MainModels.swift) / [MainHostController.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MainHostController.swift)：moment 路由、postID 恢复、当前页面快照。
- [MainControllers.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MainControllers.swift) / [MainUI.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MainUI.swift)：首页/广场接入、筛选与即时互动刷新。
- [Assets.xcassets](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/Assets.xcassets) / [英语文案](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/en.lproj/Localizable.strings) / [泰语文案](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/th.lproj/Localizable.strings)：真实素材及双语状态文案。
- [WemuaStoreTests.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift) / [WemuaNavigationUITests.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaAuthUITests/WemuaNavigationUITests.swift)：业务、布局、认证及真实操作验证；没有引入生产测试模式。
- `scripts/verify-p2-moments.sh`：受限 QA 与复现。

未验证真机、iOS 17.0 边界和真实硬件性能；未接入真实网络、通信、支付或 AI。P1 既有不阻塞的视觉差异继续跟踪；P2 搜索/Mind Test 和 P3–P6 业务仍按原计划后续实施。
