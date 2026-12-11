# P2-C Mind Test 开发与验收记录

日期：2026-11-03。范围仅限测试列表、三套题共用答题、私人结果弹层、推荐/全部目录及既有房间承接。本记录与 P2-A / P2-B 并存，不覆盖历史验收。

## 设计核对与资源

已阅读 AGENTS、流程计划、产品规则第 5 节、P0 / P2-A / P2-B 验收及 86 稿清单。本轮重新取得蓝湖当前清单，逐张检查 L70 / L55 / L54 原图、回退图层标注与全部独立切图；重新核对 L45 / L44。完整 Schema 仍不可用，回退标注不能被描述成完整原始 Schema。

- [原图、标注及 SVG/PNG](verification/p2-c/references/)；[逐稿核对与尺寸依据](verification/p2-c/source-audit.json)；[资源来源与 SHA256](verification/p2-c/asset-manifest.json)。
- 原标注 375×812 → UIKit pt；原图 750×1624；清单缩略图 187.5×406 不作布局依据。系统 SafeArea 替代稿内状态栏与 Home Indicator，宽度弹性拉伸；题目、选项、泰语和结果根据原生文字高度向下增长并可滚动。
- L70 三张笔记本共用真实 SVG；只移除 SVG 中的英文 Text 轮廓，再由原生标签显示英语/泰语。L55 选项徽章只移除 A 字轮廓，保留真实路径/渐变，原生显示 A/B/C/D。没有整张设计截图作为页面。
- 原稿第三标题重复、第四项重复 C、准确率宣传按产品规则修正。题库 JSON 从规则第 5.3 节提取，3 套、12 题、48 个双语选项，不临时编写替代题。
- L54 金色 `image 1535`（178×154）和小叶片没有独立导出；已补查 L16 与 L64，未取得对应素材。当前结果共用真实 L70 问号图标，**并非原金色插画的精确还原**。
- L55 全页渐变及各云朵渐变遮罩缺参数；当前原生渐变为近似，云朵使用真实 L70 切图。公共 CTA 沿用既有近似渐变。Poppins / Noto Sans Thai 已本地打包，原设计确切字体版本仍缺。

## 实现与数据边界

- `MindTestCatalog.json`、`MindTestModels.swift`：稳定 testID / questionID / optionID / UUID attemptID；`mind-test-v1`。A/B/C/D→L/Q/S/P；重新计算四维分数，最高维度并列时 Q4→Q1 取第一个并列领先维度。没有随机或准确率。
- `MindTestData.recordsByAccount[userID][testID]` 保存活动作答与最新完成结果。每次选择及翻题写入既有受保护原子 JSON；退出清除导航时不清除作答。完成完整性/版本/归属校验，先保存后展示，相同 attemptID 重复完成无二次写入。
- 完成保存失败不发布结果；答案保留，可重试。重新开始必须确认，取消不改作答；确认创建新 attemptID，上次结果保留到新结果成功保存。关闭弹层只关闭展示。
- `MindRoomMetadata` 是独立持久化的推荐元数据，首次字段缺失才补齐；不改 7 个既有 roomID、标题、成员、搜索话题或目录版本。`thoughtful_talk` 对应分享故事/下班后交流（4/6）；`at_your_pace` 对应安静梦想/小步前行（3/7）；另外两类沿用安静时刻与小胜利房间。搜索不检索这份新标签。
- 按结果标签筛选，然后真实用户兴趣与房间既有 topicID 的交集数量降序、roomID 升序。账号新增可选 `interestIDs` 兼容未来真实资料；现有账号没有兴趣时为 0，不初始化虚假兴趣、匹配率或人数。
- 推荐和 Browse all rooms 从同一目录读取，同一 RoomCard / roomID 打开同一 RoomContainer；推荐→房间→返回恢复位置，推荐返回测试列表；已提交末题不残留在返回栈。
- 导航在原生过渡结束后执行并重新校验来源与账号，快速点击不重复压栈。冷启动可恢复合法答题、结果或推荐/房间路由；推荐目标先保存并安装导航栈，再关闭结果弹层，避免在关闭动画中杀进程退回列表；业务结果先提交、导航尚未来得及更新的中断，以已落盘结果恢复。失效 ID 有可返回状态。
- 当前资料、天气、头像、四头像授权/0/5、互动及目录均不重置；不加入群组、不关注、不生成消息或未读。未接入网络、真实 AI、支付或新动画。

## 构建、交互及视觉证据

**编译：通过。** 两台专用模拟器均实际构建运行 Debug；最终原生源码通过 generic iOS Simulator Release（arm64 / x86_64）构建。[Release 日志](verification/p2-c/release-build.log)。部署下限保持 iOS 17.0，实际运行 SE 第三代 / iOS 17.5 与 17 Pro Max / iOS 26.5；未将部署值当作 iOS 17.0 真正运行证据。

**交互：本轮闭环通过。** 两机主批次各 47 项全部通过（40 模型 + 7 Mind Test 界面场景）。另有每机 6 项既有 UI 回归，以及目录异常、最终双语视觉、无历史默认态的定向补验。按设备和测试方法去重共 **108 项独立设备用例**，不把反复执行的模型测试叠加为独立覆盖。计分模型遍历三套题各 256 种答案，共 768 组合，另实际操作全 A/B/C/D、两维及四维平局。[结果与逐用例清单](verification/p2-c/results.json)。

- 已实际验证：三套测试完成、未选禁用/回显/上一题修改；返回、切 Tab、中途杀进程、退出再登录继续；切英泰保留 ID 和结果；写入失败保留四题答案并重试；关闭/查看旧结果、取消及确认重测、未完成新作答仍可查看旧结果。
- 完成后强制保留旧末题导航快照，再冷启动，恢复已保存结果；点击 Meet 后立即终止进程，恢复推荐列表。修复了结果弹层关闭动画期间尚未保存推荐目标的问题。
- 四类推荐均进入实际 roomID，返回恢复列表位置；已验证无匹配、真实 Browse all、推荐元数据失败和实际 roomDirectory.version 无效的读取失败/重试，及失效 roomID / testID 返回。没有伪造人数、兴趣、匹配率或加入记录。
- A/B 答案与结果隔离；原有认证、天气、语言、目录搜索、点赞/回复/投票回归有通过证据。`accounts / moodRecords / community / roomDirectory` 前后摘要相同，见各设备的 `*-mind-read-only-check.json` 及原有房间只读检查。
- 两台设备均从系统 Settings 实际开启 Reduce Motion（截图 M26），在开启状态下完成答题、结果、推荐、房间及返回，随后恢复原设置；另验证五轮快速进入/返回，未重复压栈。

最终运行日志按 App 进程筛选，未观察到 Auto Layout 冲突、overflow、失衡 appearance 或重复 presentation 警告；见两设备 `runtime-layout.log`。编译保留既有 UIButton contentEdgeInsets / Swift 6 Timer 捕获提示和无 AppIntents 元数据提示，未将这些非阻塞提示计作业务失败。

**视觉：已逐项比较，仍为部分对齐。** 共保留 **150 张真实截图**、8 张原稿并排对照；最终推荐截图明确断言真实 room 4 存在，默认状态截图通过专用 QA 数据准备生成。两类拍摄都在结束时恢复整个原始 QA 文件，SHA256 完全一致。[截图索引与对照](verification/p2-c/SCREENSHOTS.md)、[全部截图来源/hash](verification/p2-c/screenshots.json)。

- 已按标注调整：375pt 下笔记本装饰宽度、箭头、胶囊字重、13pt 选项文字行盒、选项行间隔、CTA 间距、紫白文字及选中/未选素材。通用问号使用 SVG 内嵌的原始 480px 位图，避免把小尺寸导出放大模糊。
- **保留差异 1：** L54 金色完成插画和叶片未取得；当前使用真实通用问号，结果上半部、说明框及按钮位置也与稿不同，不能认定 L54 精确还原。
- **保留差异 2：** L55 背景渐变和云朵遮罩参数不全；当前紫色倾向、云朵表现与原稿存在差异。L70 / L55 的背景装饰随屏幕与安全区适配，也不作逐像素一致承诺。
- **保留差异 3：** 原字体确切版本缺失；UIKit 行盒使部分英文笔记本比稿约高 4–6pt，后续卡片出现累计偏移。保留自然文字高度，未用固定高度截断来掩盖差异。长泰语卡片增高、装饰伸缩及无独立宽屏/泰语原稿的状态按现有规范适配。
- **有意修正：** 第三题库标题、D 字母、无准确率宣称；统一 Text 角标；题页标题使用测试名；结果关闭回测试列表，因此遮罩底层为列表；补充明确关闭、重测及保存返回入口。推荐页复用 L45 卡片，省去搜索输入/关键词，标题、说明和人数来自实际数据。

## 验收批次的接受规则

- `accepted`：两机各 47 项，整个批次绿色，作为本轮完整业务依据。
- `catalogue`：两机各 41 项，整个批次绿色，注入的是实际房间目录版本错误，不与推荐元数据错误混称。
- `initial`：两机各 41 项，整个批次绿色，默认态截图；完整 QA 文件随后逐字节恢复。
- `visual`：两机各 41 项，整个批次绿色，保留已有结果且保证非空推荐后重拍最终英泰状态；完整 QA 文件随后逐字节恢复。
- `regression`：原先整轮包含当时尚未修复的新模块失败，只接受其中**逐项通过且未改动业务的 6 个既有 UI 场景**；原模型重复及早期 Mind 场景不计入这 6 项。原始整批日志及失败状态保留，未伪称该旧批次整体成功。
- 早期未接受的记录见 [exploration-archive.json](verification/p2-c/exploration-archive.json)。主要问题包括 QA 类顺序/账号前置、视口外定位、系统操作表 AX 类型、恢复作答后应走“查看旧结果”而非“继续答题”、失败注入后的空推荐状态，以及推荐目标保存时机。应用路由已修复；QA 定位/前置、失败清理及最终非空截图已修正。旧失败不计作通过。

后续 UI 字色/间距/高清位图调整没有修改计分、持久化或导航业务；最终模型与界面状态重新验证。各批次对应源码快照在 `results.json` 标明；原生业务源码、测试和工具变化分开记录。

## 完整 P2 条件逐项核对

- 首页动态、广场、同一帖子详情与返回：通过：P2-A 三项 UI 场景和当前模型回归，见 regression 及 accepted 记录。
- 天气修改与 For you / Following：通过：天气保存、语言/账号回归；Following 读取真实关系，无关注为空，完整关注管理仍属 P4。
- 点赞、文字回复及保存失败/重试：通过：实际点赞/取消、回复、权限拒写、输入保留及恢复，见 regression。
- 投票单账号一次、24 小时结束、零票与过期：通过：实际投票/重复/过期与当前模型，见 regression / accepted；未修改系统时间。
- Room / Group 目录、搜索/空结果/失败重试、同 roomID、冷启动/失效 ID：通过：P2-B 三项实际 UI 回归与本轮目录/推荐补验。
- 三套测试、确定性计分和平局：通过：两机三套实际完成、全选及平局；模型 768 组合。
- 作答恢复、旧结果保留与四类真实房间推荐：通过：两机中断/语言/账号、旧结果及四类房间闭环，见 accepted / catalogue。
- 视觉与边界：素材/渐变/字体版本差异如上；iOS 17.0 边界、真机和母语泰语校对尚待验证。因此不因本轮有功能进度就提前宣称整个 P1、P2 或 P4 完成。

## 修改文件

- [MindTestCatalog.json](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MindTestCatalog.json)：规则原文的 3 套双语题库。
- [MindTestModels.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MindTestModels.swift)：稳定 ID、作答/结果、确定性计分、原子事务与真实推荐排序。
- [MindTestUI.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MindTestUI.swift)：原生笔记本、单选项、公共字号/行盒与真实独立素材。
- [MindTestControllers.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MindTestControllers.swift)：列表、答题、结果、推荐/全部目录和失败状态。
- [WemuaStore.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/WemuaStore.swift)：兼容旧 JSON 的可选字段、推荐元数据首次补齐、真实磁盘读取校验；账号可选兴趣不填假数据。
- [MainModels.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MainModels.swift)：新模块路由与结果弹层恢复标识，业务作答不依赖这些导航字段。
- [MainHostController.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MainHostController.swift)：入口、稳定路由、结果先提交后恢复、推荐目标先保存后关闭弹层、原生过渡排队及账号/来源校验；仅 Debug 记录控制器类型和 testID，不输出答案/结果。
- [MainControllers.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MainControllers.swift)：广场 Mind Test 入口替换未开放提示；其他业务边界保持。
- [RoomUI.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/RoomUI.swift)：原有无固有像素尺寸的装饰图片组件开放给本模块复用。
- [英语资源](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/en.lproj/Localizable.strings)、[泰语资源](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/th.lproj/Localizable.strings)：流程、校验、错误及趣味测试定位文案。
- `Assets.xcassets` 新增 MindClouds、MindNotebook、MindOptionBadge、MindInfo、MindArrow、MindSelected、MindUnselected、MindRestart 八组资源；具体文件/来源/hash 见上方资源清单。没有使用完整设计页或接入新增 MP4/序列帧。
- [WemuaStoreTests.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift)、[WemuaNavigationUITests.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaAuthUITests/WemuaNavigationUITests.swift)：模型、真实界面、双语、失败、私密结果隔离、真实系统 Reduce Motion 和快速导航验收。
- [verify-p2-mind-tests.sh](/Users/linqian/Documents/wemua/scripts/verify-p2-mind-tests.sh)、[prepare-mind-test-qa.py](/Users/linqian/Documents/wemua/scripts/prepare-mind-test-qa.py)、[run-registration-checks.py](/Users/linqian/Documents/wemua/scripts/run-registration-checks.py)、[capture-mind-test-initial-visual.py](/Users/linqian/Documents/wemua/scripts/capture-mind-test-initial-visual.py)：专用设备校验、可重放的 QA 数据、目录权限/版本与合法/失效路由注入、业务数据前后摘要。
- 本验收记录、[流程计划](/Users/linqian/Documents/wemua/docs/WEMUA_APP_FLOW.md)、[设计清单](/Users/linqian/Documents/wemua/docs/lanhu-design-inventory.json) 和 `verification/p2-c`：来源、进度、截图、比较及分项证据。

## 复验方式

使用专用 QA SE（97431E12-0FF9-4ED5-8B31-C61085BBEC38，iOS 17.5）和 Pro Max（55DB7B41-4D50-49CF-8F1E-3ADC8266DB9A，iOS 26.5）。以下 `full` 会重装该专用设备上的 QA App，不能对用户日常设备执行。

```sh
WEMUA_QA_DERIVED_DATA=/tmp/wemua-p2c-recheck-se /Users/linqian/Documents/wemua/scripts/verify-p2-mind-tests.sh 97431E12-0FF9-4ED5-8B31-C61085BBEC38 /tmp/wemua-p2c-recheck-se-results full
WEMUA_QA_DERIVED_DATA=/tmp/wemua-p2c-recheck-max /Users/linqian/Documents/wemua/scripts/verify-p2-mind-tests.sh 55DB7B41-4D50-49CF-8F1E-3ADC8266DB9A /tmp/wemua-p2c-recheck-max-results full
```

`mind` 仅用于已经完成上述房间回归、包含指定两名 QA 账号的这两台自有模拟器：备份并重置专用 Mind Test 状态，保留账号、天气、互动、目录和安装偏好，校验前后摘要相同。`retain` 不重置数据，用于有明确前置状态的定向补验。生产代码没有失败开关，不修改设备系统时间，不执行真实邮件/通信/支付/AI 请求。


## 后续依赖与未验证事项

- 需要 L54 金色完成插画/叶片、L55 原始背景与遮罩渐变参数、原字体文件/版本，才能继续缩小上述视觉差异；本轮不将近似实现宣称精确还原。
- 未验证真机、iOS 17.0 边界、VoiceOver / 极端系统字号；未进行泰语母语文案校对。已验证的是两台指定模拟器上的英泰排版、滚动和实际系统 Reduce Motion。
- P6 真实兴趣编辑需写入稳定 `interestIDs`，与房间已有 topicID 对齐；当前缺失按 0。删除账号事务需清理 `mindTests.recordsByAccount[userID]` 及导航，不能用退出替代删除。
- P4 若加入目录编辑/删除，要维护独立推荐元数据或显示真实无匹配，不能重建目录、伪造成员或污染搜索话题。发布、完整聊天、抽卡、支付、AI 及新增动画仍按原阶段实施。
- 本轮仅标记有证据的 P2 子项；完整 P1、P2、P4 保持未完成。


默认态/保留结果态截图可单独复验（都会恢复完整 QA 文件；选新输出目录）：

```sh
python3 /Users/linqian/Documents/wemua/scripts/capture-mind-test-initial-visual.py --device 97431E12-0FF9-4ED5-8B31-C61085BBEC38 --results /tmp/wemua-p2c-default-capture --derived-data /tmp/wemua-p2c-recheck-se
python3 /Users/linqian/Documents/wemua/scripts/capture-mind-test-initial-visual.py --device 97431E12-0FF9-4ED5-8B31-C61085BBEC38 --results /tmp/wemua-p2c-retained-capture --derived-data /tmp/wemua-p2c-recheck-se --test-case test25ComparableEnglishThaiStates
```

保留结果态要求已经完成主验收并有 L 结果及真实非空推荐元数据；保护性截图 test27 从普通 full / mind 套件排除，只由上述包装脚本准备并恢复数据后执行。
