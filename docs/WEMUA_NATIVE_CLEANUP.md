# 旧 UIKit 页面清理与默认 H5 启动

日期：2026-11-11（Asia/Shanghai）。用户已明确选择：“移除旧 UIKit 业务页面，默认改为 H5；保留 Bridge、原生能力和数据服务”。该指令覆盖此前迁移计划中默认 UIKit、保留原生页面回退的安排；不代表全量 H5 视觉或后续业务验收完成。

## 结果与入口

- **编译通过**：Vue 类型检查/生产构建及同步、iOS Debug 测试构建、普通 App Scheme 的 Release 模拟器构建。MainActor 释放警告已修正；仅保留无 AppIntents 依赖时的 metadata extraction skipped 工具提示。
- **本轮交互通过**：两台专用设备各 47 项（45 项模型/服务 + 2 条 H5 UI 场景），无失败或跳过；WebKit 205 项通过，无失败或跳过。
- **视觉核对有保留项**：查看实际欢迎/登录、输入区域、注册与泰语设置截图；101 个 H5 文件与上一版验收产物逐文件一致，没有借清理重画界面，既有设计差异仍未关闭。
- 普通 `WemuanoneBed` Scheme 和兼容的 `WemuaH5` Scheme 均直接启动 `H5ContainerController`，不需要 `-wemua-h5`。
- 生产目录仅剩 10 个 Swift 文件：AppDelegate、SceneDelegate、H5ContainerController、H5Models，以及 WemuaStore / RegistrationModels / MainModels / CommunityModels / RoomModels / MindTestModels。
- 保留原生启动/读取失败/重试界面、WKWebView、唯一 `wemua` Bridge、来源与账号校验、键盘及前后台生命周期。系统权限、社交安全、抽卡和 StoreKit 尚未实现的部分继续按 H3/H4 计划推进，不能称为已有完整能力。
- Vue 源码、字体、真实图标/角色和资源生成源没有删除或改画。H5 生产构建、同步及四种宽度/双语言检查继续使用统一脚本。

## 删除范围

删除 30 个旧文件，原文件共 3,613 行（是归档文件的总行数，不是净代码减少量）：

1. 16 个原生 Swift 页面/组件文件：AuthControllers、AuthUI、MainControllers、MainHostController、MainUI、MindTestControllers、MindTestUI、MomentControllers、MomentUI、RegistrationControllers、RegistrationCoordinator、RegistrationUI、RoomControllers、RoomUI、WeatherSelectionGrid、模板 ViewController。
2. 无启动引用的 `Base.lproj/Main.storyboard`；保留实际使用的 LaunchScreen.storyboard。
3. 三个旧混合 UI 测试源文件。保留其中两条 H5 实际操作场景，迁入独立 `WemuaH5UITests.swift`，移除 H5 启动参数，验证普通启动。25 条只针对已删除原生控件的 UI 场景退役，不能再用旧通过记录宣称当前 H5 全量 UI 已验收。
4. 10 个仅驱动旧 UIKit 测试的脚本：旧 P1/P2 验证、键盘/初始视觉捕获及专用 fixture 驱动。保留 `verify-wemua-h5.sh` 和通用 `render-lanhu-svg.swift`。旧 P1/P2 文档与截图是历史证据，旧脚本命令不再适用于当前源码。

删除前已备份相关源文件和受影响的原生启动/桥接文件到工程外：`/tmp/wemua-native-cleanup-20261111/before-cleanup.tar.gz`。这是临时恢复材料，不打包进 App。逐文件路径、原始 hash 与行数见 [删除清单](verification/native-cleanup/removal-manifest.json)。没有 reset、清空索引或提交用户工作区。

## 共享依赖处理

- 旧 MainTheme 的头像资源映射移到 Foundation 模型 `StarterCharacter.avatarAsset(for:)`；当前账号和动态作者仍用同一稳定角色 ID，未知旧 ID 仍回退 AvatarCloud，映射不变。
- 原生加载失败背景取容器的同一颜色；移除整套旧 UIKit 主题/页面基类及其键盘监听，不重复保留页面渲染代码。
- WebKit 释放时的停止加载、消息处理器清理回到 MainActor，避免在 nonisolated deinit 中调用隔离 API。通知、计时任务、弱消息处理器清理保留。
- Xcode 测试编译引用改为唯一 H5 UI 测试文件；根目录为同步文件组，旧页面删除后自然不再进入 Sources。检查旧 Main storyboard 没有 Info.plist/工程启动配置引用。

## 数据影响

业务文件仍为 `Application Support/Wemua/wemua-state-v1.json`、schema 1；Bundle ID、凭证、账号 UUID、演示标记、天气历史、注册会话、帖子/回复/投票、房间、私人测试、收藏边界和安装级语言/EULA 均未重置。此次没有对真实账号余额、内购映射或交易规则做写入。

保留旧导航 Codable 结构及投影，已有安装可以继续读取历史快照，再恢复到 H5；不因原生页面被删而删业务字段或重新初始化账号。退出沿既定规则清理当前账号的 H5/旧导航与登录态，保留业务数据。

## 测试调整与证据

- 保留 45 项模型/服务测试。原生字体测试直接检查资源字体；原生天气控件失败测试改为 H5Service 的实际写入失败/重试；原生布局专用测试改为包内产物 SHA-256、房间 DTO 与真实人数/素材、Mind Test 双语题库及头像映射检查。
- 旧 UIKit 几何断言不适用于 Vue。H5 的几何、资源和触摸检查由现有 WebKit 的 200 个布局状态及 5 项交互/Bridge 检查承担；这不替代所有业务的真实 UI 验收。
- 本轮新建专用测试设备：SE / iOS 17.5 `7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F`，Pro Max / iOS 26.5 `6238E15B-1AA1-4A31-8981-C743DD1F2791`。只在这两台进行本轮安装、清理和运行，未修改以前的模拟器或其他项目设备。
- 原生 UI 不注入 H5 参数或业务 mock，实际操作 EULA、错误账号、正确登录、天气保存、冷启动、Mind Test/推荐、语言持久化、注册/验证码/年龄声明和 0/5 收藏。
- 首批非最终 UI 批次在 EULA 后的 AX 命中/滚动步骤失败，不计为通过。复测使用按钮中心坐标和空白边距拖动，仍通过真实触摸输入操作，不用 JS 点击或直接写状态替代流程。

最终编译、交互、视觉状态、命令和截图见 [results.json](verification/native-cleanup/results.json) 与 [截图索引](verification/native-cleanup/SCREENSHOTS.md)。仅把已结束的最终批次记为通过；原 2026-11-10 结果不作为本次新通过记录。

本次共归档 40 张原生容器截图。新设备首次输入包含系统 QuickPath 提示，部分快照只显示输入工具栏和键盘区域；已核对输入与主按钮的位置和可操作性，不把这些图称为完整软件键帽布局、复制菜单或真机键盘验收。Release 本轮构建通过，未另行安装运行。

## 复测步骤

1. 在 h5 运行 `npm run build`、`npm run sync:ios`、`npm test`；确认资源审计和双语言四种宽度检查。
2. Xcode 选择普通 **WemuanoneBed** Scheme，保持启动参数为空，运行 SE / Pro Max，确认直接显示 Vue 欢迎/EULA。
3. 按前述真实流程登录，保存天气，杀进程恢复；退出后注册新 QA 账号，检查验证码、年龄声明及资料，不得出现旧 UIKit 页面。
4. 对专用测试设备可运行 `WEMUA_H5_QA_FRESH=1 scripts/verify-wemua-h5.sh <专用UUID> <新绝对结果目录>`。该命令会替换该设备上的 QA App；保留安装数据的升级验证应直接安装运行，不能使用 fresh 模式。
5. 验证旧数据读取时使用临时目录的兼容测试；不要以清除真实沙盒或重新建立测试账号代替迁移。

## 尚未完成

已有 L54 插画、L55 渐变、字体版本、首页卡片和发布动作尺寸等视觉差异仍登记在迁移验收。H5 全量双账号/失败/路由 UI 矩阵、系统 Reduce Motion、17.0 边界、真机和权限、社交安全、StoreKit/Sandbox 仍需后续验证。当前移除旧原生页面是用户明确的技术切换，不将这些缺项抹除或标为完成。
