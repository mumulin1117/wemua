# P1 欢迎、EULA 与登录验收记录

> 本文记录首个版本。欢迎协议按钮、登录底部协议区及语言入口已按用户后续要求修正；当前行为和新截图以 [P1 界面修正记录](WEMUA_P1_UI_REVISION.md) 为准。

日期：2026-11-02。范围仅 L86、L14、L15/L83，以及必需的语言、账号持久化和启动路由。本文件补充既有实施计划，不将整个 P1 标成完成。

## 设计关系与实现边界

- **L86 欢迎**：首次进入时显示 L14；取消/关闭不写入同意、不进入登录。已有账号链接进入登录，原 Sign in 保留注册入口含义；本轮只显示注册尚不可用提示，不假装完成注册。
- **L14 EULA**：同一个可复用弹层，覆盖欢迎或登录。Agree 原子保存同意状态与协议版本，再关闭、同步复选框；Cancel / Close 仅关闭。首次欢迎自动弹出；同意前杀进程，重启仍会弹出。
- **L15 / L83 登录**：合并为一个页面。两稿仅底部说明文字灰/白差异，本轮采用 L83 白字版。按 AGENTS 移除 Forgot password。空输入、邮箱格式、账号不存在、密码错误、保存失败均为当前页面状态，不另建页面。
- 欢迎复选框与 EULA 读取同一 `wemuaEULAAccepted`；手动勾选和取消均落盘。未同意时进入账号流程需再次同意。
- 登录成功只承接到本轮的 **AccountHandoffController**，显示当前账号昵称/邮箱、语言和可确认/取消的退出入口。它不是 L11 首页，也不是完整 Tab 导航。注册、验证码、资料/天气引导、未完成引导恢复与主导航继续按原计划的下一子任务实施。
- 为协议入口提供英泰本地长文阅读器；它们是本轮必要依赖，**未宣称完成 L20/L21 的独立深色卡片页面还原**。

本轮重新单独查看 L86、L14、L15、L83 原始预览与回退图层标注，并查询欢迎、Eula、登录切图；额外查看 L20、L21 作为阅读器依赖依据。完整 DDS Schema 仍不可取得，同名稿独立切图仍受连接器首个名称匹配限制；未将 L83 的切图接口结果登记成独立验证。可复核标注见 `docs/p0/lanhu-annotation-audit.json`。

## 修改文件及作用

- `WemuanoneBed/WemuanoneBed/WemuaStore.swift`：安装语言、EULA、账户、盐化 PBKDF2-SHA256 凭证和本地会话；JSON 原子写入、保护属性、稳定 UUID；种子只初始化一次，损坏/不可读数据不重置。退出只清会话。初始角色使用授权和抽卡获得记录分开，测试账户收藏为空。
- `WemuanoneBed/WemuanoneBed/AuthUI.swift`：源色值、真实字体、渐变、公共按钮/表单、SafeArea 滚动、键盘通知/inset、空白收键盘、语言即时刷新和通用协议入口。
- `WemuanoneBed/WemuanoneBed/AuthControllers.swift`：欢迎、同意弹层、单一登录状态页、协议阅读器、账号承接/退出；系统键盘操作条；默认按钮和弹层动效，Reduce Motion 降级。
- `WemuanoneBed/WemuanoneBed/SceneDelegate.swift`：从已保存会话决定欢迎/已登录承接；打开失败保留本地文件，提供重试。
- `WemuanoneBed/WemuanoneBed/Info.plist`：Wemua 名称、英泰声明、字体注册、移除空 Main storyboard 启动路由。Bundle ID 保持既有值。
- `WemuanoneBed/WemuanoneBed/Base.lproj/LaunchScreen.storyboard`：使用蓝湖独立渐变背景；无整页截图、无强制启动等待。
- `WemuanoneBed/WemuanoneBed/en.lproj/Localizable.strings`、`th.lproj/Localizable.strings`：本轮全部文案、错误、协议与语言切换。
- `WemuanoneBed/WemuanoneBed/Assets.xcassets/{WelcomeCharacter,AuthCloud,AuthBack,AuthLaunchBackground}.imageset`：蓝湖原始本地 PNG；只导入独立插画、徽章、返回和纯背景。
- `WemuanoneBed/WemuanoneBed/Fonts/`：Poppins Regular/Bold/SemiBold、Inter、Noto Sans Thai，随附各自 OFL。字体加载已用测试验证，无静默系统字体替代。
- `WemuanoneBed/WemuanoneBed.xcodeproj/project.pbxproj`：Project/Target Debug/Release 最低 17.0、英泰资源、测试 targets。
- `WemuanoneBed/WemuanoneBed.xcodeproj/xcshareddata/xcschemes/`：保留可直接运行的 WemuanoneBed，增加 WemuaAuthQA。
- `WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift`、`WemuaAuthUITests/WemuaAuthUITests.swift`：隔离存储/字体测试与实际 UI 流程。
- `scripts/verify-p1-auth.sh`、`scripts/capture-p1-keyboard.py`：仅允许重置名称以 Wemua P1 QA 开头的专用模拟器，运行测试、保留 xcresult 与截图。
- 本记录及 `docs/verification/p1-auth/`：资源来源/校验摘要、原生截图与验收证据。未提交或重置用户已有暂存更改。

## 数据与状态

主文件在 Application Support/Wemua/wemua-state-v1.json，包含版本化状态。它是唯一事实来源，没有文件与 UserDefaults 两份会话互相覆盖的问题。是否登录由有效会话、当前账号 ID 与 EULA 状态推导。语言属于安装，业务记录属于账号 UUID。密码不明文落盘、不输出日志；随机盐 16 字节，PBKDF2-HMAC-SHA256 100,000 轮。

所有操作先生成新状态，写入成功才发布内存状态和成功页面。写入失败保留输入/旧状态，可再次提交；模型与 UI 均不调用真实服务。缺失会话目标会清除失效会话，不把其他账号资料当成本人。已删除测试账户不会因下次读取被重新赠送。

固定本地测试凭证按 AGENTS 使用。注册的最少 8 位规则不用于把已有账号的错误密码伪装成长度提示；注册实现留待下一任务。安装级 EULA 同意与账号 18+ 声明分开。

## 视觉核对

参考标注画布 375×812，逻辑 px 对应 UIKit pt；187.5×406 目录缩略图不用于布局。375 宽度下按钮保留欢迎 x21/w331、登录 x23/w331，输入框 x24/w327。跨屏只伸缩容器及插画比例，不整体缩放字号。375×812 参考设备的 SafeArea 顶部为系统实际值，与设计的 44pt 参考状态栏存在差异，因此内容按安全区移动。

已核对并保留：

- 独立背景 SVG 原定义 #662EF7 → #A587F1，UIKit 原生渐变；LaunchScreen 采用同源独立背景 PNG。
- 欢迎原始角色与圆环装饰组合，登录 89pt 云朵徽章、28pt 返回图形/44pt 点击区域。切图没有文字，无需伪造泰语图片。
- Poppins 31/700 欢迎标题、26/700 登录标题、17/700 导航、16/700 主按钮；表单 12/700 与 14/400；EULA Inter 14/400。泰语按角色使用 Noto Sans Thai。
- 字色 rgba(243,241,255,1)、次色 rgba(165,166,185,1)、输入底 rgba(34,34,45,1)。L83 协议说明白色。
- EULA 0.5 黑遮罩、rgba(23,23,23,1) 面板、rgba(44,90,255,1) Agree；参考高度 429、按钮 50pt，长协议内部滚动，按钮避开安全区。
- 修正了原切图像素尺寸导致的返回图标放大，以及主按钮左右边距。系统状态栏/Home Indicator 交给 iOS 绘制。

仍有视觉差异/有意适配：

1. 欢迎额外协议勾选、两个协议入口和语言入口没有 L86 对应稿，沿用当前字体/颜色，放在原内容之后。小屏与长泰语需要滚动；不挤压插画或缩小全部文字来硬塞一屏。
2. L14 原稿覆盖登录；首次显示覆盖欢迎，是既定 MD 的流程要求。正文改成当前 Wemua 本地能力说明，长度、换行与旧稿不同。
3. 移除 Forgot password；新增错误提示、键盘操作条、保存失败反馈和语言操作，均为规则补全状态。错误提示出现时允许表单延长并滚动。
4. 本轮完整 Schema/精确圆角仍缺：输入 10、主按钮 12、弹层 24 是当前还原值，尚不能登记成设计源参数已确认。字体具体版本/字距未获设计源文件，无法宣称逐像素一致。
5. 无泰语设计稿，Noto Sans Thai 是已说明的实施选择；泰文经过布局与流程检查，未获母语审校。
6. 本地协议阅读器与登录后承接页只完成必要功能，未完成 L20/L21 和主首页的整页视觉交付。正式 AppIcon 和独立启动品牌稿仍缺。
7. 原动画文件未交付。按钮采用 80/120ms、弹层 280/220ms 默认时序；系统导航/键盘跟随系统，Reduce Motion 使用 150ms 淡入淡出。这是本地规范实现，不宣称原动画还原。

## 实际验收与证据

专用设备，均未重置或操作其他项目模拟器：

- SE 第三代 / iOS 17.5：97431E12-0FF9-4ED5-8B31-C61085BBEC38，375×667 pt。
- 13 mini / iOS 17.5：803165C8-526B-4B58-9C15-368E79620C3C，375×812 pt 参考画布。系统原生 framebuffer 与 XCTest 输出倍率不同，比较时按逻辑尺寸，不直接比较 PNG 像素数。
- 17 Pro Max / iOS 26.5：55DB7B41-4D50-49CF-8F1E-3ADC8266DB9A，440×956 pt。

自动 UI 操作顺序：

1. 专用 QA 新安装 → 自动 EULA → 关闭 → 留欢迎 → 杀进程重启再次弹出 → Cancel → 留欢迎。
2. Agree → 复选框为 1；取消勾选 → 为 0；杀进程重启仍要求 EULA。手动勾选 → 落盘；再次重启不弹。
3. 欢迎切泰语 → 本地隐私页 → 返回 → 切回英语；保留同意状态。
4. 进入登录，验证空邮箱、邮箱格式、空密码。
5. 不存在邮箱 → Account does not exist；正确邮箱错误密码 → Incorrect password。保留邮箱/密码，可重试。
6. 切泰语 → 当前错误立即翻译，已有输入不变。
7. 正确密码 → 当前账号承接页；杀进程重启 → 仍是当前账号，仍为泰语。
8. 退出取消 → 仍登录；退出确认 → 欢迎，语言/账号保留；大写邮箱再次登录 → 同一账号。
9. 单独键盘取证：通过 Next 进入密码，输入错误密码，实际显示系统键盘与登录操作条，用 simctl 获取系统合成截图，再点击操作条验证密码错误。

最终三台矩阵共 **24 项通过**：每台 6 个存储/字体测试及 2 个 UI 测试；另在 SE 实际复验交付脚本，8 项再次通过并自动捕获真实键盘。最终 Debug 三设备测试构建、Release 通用模拟器构建均通过；只有未依赖 AppIntents 的元数据跳过提示。

存储/字体测试覆盖会话/语言恢复、不同错误、原子写入失败、种子不复活、损坏文件保留、账号隔离与失效会话。测试只写临时目录，不清用户的真实数据。

截图目录：`docs/verification/p1-auth/{se,reference,max}/`。

- 01：首次 EULA；01a / 02：关闭/取消后的欢迎。
- 03：同意后的勾选；04 / 05：泰语欢迎和本地隐私。
- 06：登录默认稿，对照 L83。
- 07：XCTest 输入状态附件；安全键盘层未被 XCTest 合成，**不能把此图作为键盘显示的证据**。
- 08 / 09：账号不存在 / 密码错误；10：泰语错误。
- 11 / 12：成功 / 杀进程恢复；13 / 14：退出保留语言 / 同一账号再次登录。
- **se/15-native-keyboard.png**：simctl 原生合成截图，输入框、系统键盘与操作条实际可见，是键盘视觉验收依据。

最终测试路径、结果与文件校验详见同目录 `results.json`。编译、交互、视觉分别报告，不将一个结果替代另一个。

## 复验方法与未验证项

Xcode 打开原 xcodeproj，选择 WemuanoneBed 可直接运行；自动验收选择 WemuaAuthQA。可使用：

```sh
scripts/verify-p1-auth.sh 97431E12-0FF9-4ED5-8B31-C61085BBEC38 /tmp/wemua-auth-new-run
```

脚本会重装指定的专用 QA App；禁止传入日常设备。结果目录必须是新的绝对路径，生成原生 `native-keyboard.png`、XCTest 附件和 xcresult。测试流程内有 3 秒命名停留用于原生键盘截图，产品没有人为等待。

未验证：iOS 17.0 原始边界运行、真机、Reduce Motion 开关下的实际动效、VoiceOver 全流程、超大动态字体、系统实际磁盘写满后的 UI、泰文母语审校、真实服务/邮件/支付/审核。磁盘失败已用注入的实际抛错写入器验证模型不发布成功。系统日志查询未发现本轮 App 的约束冲突或 Fatal error，不代表已验证所有未来页面。

外部依赖：正式 AppIcon、设计字体版本/完整圆角标注、泰语稿及审校、正式上架 Bundle ID 选择、三个对外协议 URL。当前继续用既有 Bundle ID 和真实本地可读协议，不伪造线上地址。协议内容依据当前实际能力编写，参考 [Apple 用户生成内容规范](https://developer.apple.com/app-store/review/guidelines/#user-generated-content)，不把本地同意等同于完成线上治理或审核。
