# P1 新用户注册闭环验收

日期：2026-11-02。范围为 L65、L13/L82、L64、L62/L63、L12，及欢迎/登录注册入口、启动恢复与现有账号承接页。沿用既有 UIKit 工程及本地版本边界；未扩展完整首页、Tab、消息、真实邮件、通信或支付。**本子任务完成不代表整个 P1 完成。** 最终设备结果见 [results.json](verification/p1-registration/results.json)。

## 1 设计与状态核对

本轮开始实现前逐张读取了上述 7 张设计的原始预览和回退图层 CSS，重新查询注册、验证码、验证成功、设置资料、选天气的切图。完整 DDS Schema 仍返回权限失败，不能把回退代码中的整张底图当原生页面。本轮逐张返回的 CSS 已另存 [source-annotations.json](verification/p1-registration/source-annotations.json)，并参照 [P0 标注归档](p0/lanhu-annotation-audit.json)，本轮状态与检查记录见 [design-state-map.json](verification/p1-registration/design-state-map.json)。

- **L65 → RegisterController**：邮箱/密码、空值、非法邮箱、重复邮箱、少于 8 位、提交失败与成功。取消返回保留邮箱草稿；密码不以明文落盘，已提交的注册密码仅保存盐及 PBKDF2 摘要。
- **L13/L82 → VerifyRegistrationController**：一个页面的空输入/输入中/错误/过期/冷却/可重发状态。示例数字不预填；重进只恢复用户亲自输入的数字。L82 的独立切图仍受同名解析限制，未将返回 L13 的清单冒记为 L82 导出成功。
- **L64 → RegistrationVerifiedController**：只代表本地验证码通过，资料/天气/完整登录态仍未完成。继续设置资料；Back to log in 可用，登录该未完成账号后恢复引导。为符合本地边界，文案明确未发送邮件，不声称已验证真实邮箱所有权。
- **L62/L63 → RegistrationProfileController**：同一横向角色列表的 Cloud / Moon 选中及滚动位置，不是两步。默认 Moon，四角色均可选；昵称与独立 18+ 声明、法律阅读入口、未确认/无效/保存失败状态。L63 独立切图仍未验证；角色原 PNG 来自先前完整解析的源 SVG，L62 蓝底卡原 SVG 再核对。
- **L12 → RegistrationMoodController**：四选一，未选择拦截、选中与保存失败；最终写入成功才进入既有账号承接页。

## 2 素材、规范和布局依据

新增的 4 个角色、4 个天气图标及已勾选复选框均为真实本地原素材，来源和 SHA-256 见 [asset-manifest.json](verification/p1-registration/asset-manifest.json)。四角色 PNG 为 1024×1536、带透明度的原图，不是截图裁切。天气图标逐张查看后匹配 Sunny / Cloudy / Rainy / Quiet；返回和云徽章复用已核对的素材。字体继续使用随工程的 Poppins / Inter / Noto Sans Thai 与许可证；没有新造字体资源。

设计逻辑画布为 **375×812**，目录缩略图 187.5×406 不参与布局。图层 CSS 的逻辑 px 对应 UIKit pt；原始高分辨率 PNG 保留原文件；使用明确的逻辑控件尺寸和 contentMode 显示，不将位图像素宽度或 UIImage 默认 intrinsicSize 作为布局宽度。基准画布在顶部安全区 44pt 时按标注位置排列；其他设备使用实际 SafeArea。因此 SE 顶部 20pt 与稿件相差 24pt、大屏安全区不同，均为适配差异。内容宽度随屏幕伸缩，角色卡保持 99×139.7pt 横向滚动；长文自然增高，小屏纵向滚动，按钮避开底部安全区。

关键标注：

- 主文 #F3F1FF / 白色、次文 #A5A6B9；表面 #22222D；选中 1pt #AF9CFF；角色底 #3743A0。
- 导航 17/700、注册标题 26/700、资料/天气标题 28/700、CTA 16/700；辅助文按各层保留 10/11/12/13/14pt。
- 验证码 6 格，高 54pt、基准宽 46pt、间距 10pt；一个真实 UITextField 支持系统粘贴、退格、选择和数字键盘，视觉格子不叠加伪输入框。
- 资料输入框基准 335×56pt、x20；头像卡间距 7.7pt、圆角 11pt，人物区域 75.9×113.3pt、x11/y13.2；选 Cloud 时基准横向偏移约 78.1pt，选择和偏移一起持久化。
- 天气网格基准 156×155pt，横向间距 15pt、纵向 20pt，原图标 75×75pt。卡片内容使用约束布局，泰语可增高。
- 18+ 复选框保留 22pt 视觉和 44pt 点击区域，分别对齐原 x21 与文字 x55；顶部步骤标记仅展示 1/2 或 2/2，不是语言入口。

### 尚存视觉差异与素材依赖

1. **深色背景的独立原渐变参数、资料/天气 CTA 原渐变参数仍未取得。** 现以原生渐变补足必要页面：背景 #1F1931 → #101016（位置 0/0.4/1）；按钮复用此前核实的 Wemua 紫蓝色板 #9589FF → #8A58FF → #325BFF（位置 0/0.418269/1）。后者来自已有色板，不声称是 L62 的原按钮参数。仍需源 SVG/完整标注后精修，不能报“像素完全一致”。
2. 选中边框按可取得 CSS 1pt；没有标注的圆角采用同项目视觉规则。截图缩放/抗锯齿及当前可取得字体版本可能造成细小字形差异，尚无设计字体版本校验依据。
3. 英文注册页按用户修正移除 By continuing/关联协议区；所有认证/引导页移除语言按钮。验证页为本地事实改写提示，按钮禁用态增加透明度，错误/空态沿用视觉规范。这些是有意行为差异。
4. 蓝湖没有泰语设计，使用 Noto Sans Thai 与双语文案自然排版；长泰语或小屏滚动后的截图不能与未滚动英文稿直接作整图像素判断。泰语译文尚未经母语人员审校。
5. 不绘制假的状态栏、键盘或 Home Indicator。SE 键盘/底部 CTA 需滚动时提供系统工具条，正常页面无键盘时仍可滑至 CTA。

### 逐页视觉核对记录

已逐项查看最终大小屏截图中的字体、素材、输入框、选中/禁用态与安全区；以逻辑 pt 及各设备实际安全区对比，不把 Pro Max 整图压至 375pt 后比较字体。

- **L65**：核对两行 26pt 标题、14pt 原色占位、54pt 输入/按钮、密码提示 x30；无 footer/语言按钮。保留固定内容节奏，大屏底部有余白，SE 可滚动。字体行框和累计间距仍可能产生数 pt 的纵向差异。
- **L13/L82**：核对 6 格、10pt 间距、输入/退格/粘贴、冷却透明禁用与可重发。R03 对应空/冷却，R05 对应已输入/可重发；文案刻意按本地事实改写。格宽随宽度伸缩，字号/高度保持。
- **L64**：核对真实 89pt 云徽章、标题/正文/两个动作。没有伪造发信成功或提前进入完整登录态；SE 和大屏使用安全区偏移及长文本自然高度。
- **L62/L63**：核对四原角色、卡尺寸/裁切、Cloud 与 Moon 选中、昵称输入和原勾选图。已修正横向恢复、复选框与文字左距，Cloud 重启后完整可见。声明作为一段可点击长文自然换行，因此与源稿两段固定行的折行不同；下划线为法律阅读的可操作提示。角色区受字体自然行高影响，相对源稿可有约数 pt 的纵向差异。原深色背景及 CTA 渐变缺口如上。
- **L12**：使用 R10a 的 Cloudy 选中状态与源稿对照，另核对 R10/R16 的 Rainy/Quiet。两列伸缩、75pt 原图标和选中描边正确；SE 的 Enter 需向下滚动，大屏完整显示。深色背景/CTA 原渐变参数仍待补齐，未宣称像素一致。

## 3 本地数据和业务闭环

- 邮箱去首尾空白、小写化后校验和查重；密码原样参与 PBKDF2，不裁剪，也不增加强制数字/大小写等条件。至少 8 个 Swift Character。注册密码使用系统安全密码输入语义；本地流程不启用新密码自动生成浮层，避免遮住手动输入。
- 初次提交创建待注册记录及绝对日期 `issuedAt / expiresAt / resendAvailableAt`。有效期 600 秒、重发 60 秒；返回、修改密码、换邮箱再回来或杀进程不会生成新期限。只有可用的重发动作生成新 challenge 并清空旧输入。
- 验证通过一次创建稳定 UUID 的**未完成账号**，保存本地验证时间及当时账号固定 IANA 时区；不生成完整 session。资料完成、首次天气完成、18+ 声明独立记录。
- 账号未完成草稿按规范化邮箱归档，验证后绑定 userID。换到测试账号或另一注册账号，不覆盖原账号的昵称/角色/声明/天气草稿。完成的账号重新登录不会恢复其他账号的注册草稿。
- 最终 Enter 一次原子写入天气、完成标记、四初始头像使用权和本地 session，再显示成功。`collectedCharacters` 不增加，**收藏为 0/5**；头像与天气是独立字段。重进/重新登录不重复初始化，不修改旧账号。
- 写入失败不发布新业务状态；留在原步骤，输入可重试；验证码/资料/完成提交均防重复。损坏的旧文件不会被演示默认数据覆盖。
- 欢迎 EULA 保持原双向持久化；资料的 18+ 是账号级独立确认。协议阅读返回保留引导状态；取消注册仅停止自动恢复，不删除已保存进度或注册账号。
- 语言只有账号承接页 → Settings 能切换，安装级持久化；用户输入保持原文，退出/重启/切换账号不重置语言。

**昵称规则已确认（2026-11-03 补记）：** 用户确认去首尾空白后 2–20 个用户可见字符、允许重名。原 P0 建议现转为已确认业务规则，不再标为实施假设；它不是蓝湖原有标注。现有代码已符合，控制字符校验保持不变。本次确认仅更新文档，不修改代码或用户数据，不重新执行构建或运行时验收；上文测试与截图仍为 2026-11-02 的记录。

## 4 修改文件与职责

- `WemuanoneBed/WemuanoneBed/RegistrationModels.swift`：注册阶段、challenge、四角色与天气类型。
- `WemuanoneBed/WemuanoneBed/WemuaStore.swift`：可兼容旧文件的可选字段、期限、注册验证、账号草稿隔离、资料/天气事务、会话恢复。
- `WemuanoneBed/WemuanoneBed/RegistrationUI.swift`：注册公共字段/按钮、六格原生输入、错误反馈与明确标记的渐变补足。
- `WemuanoneBed/WemuanoneBed/RegistrationControllers.swift`：五个原生页面及合并状态、角色横向恢复、独立声明、单选与英泰/键盘布局。
- `WemuanoneBed/WemuanoneBed/RegistrationCoordinator.swift`：持久化阶段驱动的导航、返回、法律阅读和登录承接。
- `WemuanoneBed/WemuanoneBed/{SceneDelegate,AuthUI,AuthControllers}.swift`：启动分流、两个注册入口、共享组件、当前账号真实资料/角色与库存展示。
- `WemuanoneBed/WemuanoneBed/{en,th}.lproj/Localizable.strings`、`Assets.xcassets`：新增双语文案与上述 9 份原素材，清理注册不可用残留。
- `WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift`：补 5 项存储测试；旧 6 项保留。
- `WemuanoneBed/WemuaAuthUITests/{WemuaRegistrationUITests,WemuaAuthUITests}.swift`、`WemuanoneBed/WemuanoneBed.xcodeproj/project.pbxproj`：新增完整操作测试、适配承接页滚动、纳入现有 QA target。
- `scripts/verify-p1-registration.sh`、`scripts/run-registration-checks.py`：限制专用 QA 模拟器、完整构建运行、实际键盘取证及过期 fixture。原 `verify-p1-auth.sh` 限定旧登录回归，避免无过期 fixture 误跑新套件。
- 本文、既有流程计划与设计清单、`docs/verification/p1-registration/`：本轮范围、可复现结果、截图、差异与进度。

## 5 实际验收与复现

### 构建、运行及视觉结果

**编译：通过。** Debug 由实际测试构建并运行，Release 通用模拟器构建也通过（未安装运行 Release）。**交互：通过。** 两台共 28 个 XCTest 用例，0 失败；每台 11 个模型/字体用例、2 个旧认证 UI 用例、1 个完整注册 UI 场景。SE 额外在该完整场景内实际接受恰好 8 位密码。**视觉：核对完成，仍有上述已列差异与原渐变参数缺口，不报像素完全通过。**

最终结果与截图索引见 [results.json](verification/p1-registration/results.json)；设备覆盖 SE 第三代/iOS 17.5（375×667）、17 Pro Max/iOS 26.5（440×956）。编译、交互、视觉分别记录，截图核对不等于全部原资源已补齐。

每台完整执行 11 项模型/字体测试 + 2 项既有欢迎登录 UI 测试 + 1 项完整注册 UI 场景。注册 UI 场景实际创建两个账号，覆盖：重复邮箱、密码不足、空验证码、退格、错码、重进期限保持、返回换邮箱再切回时的邮箱/输入/期限归属、真实等待重发可用、系统六位粘贴、过期拦截、已验证账号登录恢复、资料重启、四角色选择状态、18+ 未确认、天气必选/切换/重启、完成/退出/重新登录、英泰切换，以及原测试账号资料与 ID 不变。模型测试另覆盖邮箱格式、密码空白不裁剪、600 秒边界、账号固定时区、同账号切换邮箱不重置计时、草稿隔离和落盘失败后重试。

**期限验证方式：** 60 秒冷却在 UI 真正等待到可重发。10 分钟过期在模型通过注入时钟验证边界，UI 通过专用 QA 沙盒 fixture 把该 challenge 的日期置为已过期：App 先终止，再只改 `new.sky@example.com` 的 challenge 日期，记录前后值到 fixtures.json。没有改系统时钟，没有生产环境调试入口，没有实际等待 10 分钟；其他账号不受影响。

QA 宿主先通过 simctl 备份模拟器剪贴板并在结束时恢复，内容不输出到日志；测试不在启动前读取剪贴板，以免系统读取授权阻塞。App 的实际粘贴授权仍由 UI 流程操作。

原生键盘截图由 `simctl io screenshot` 抓取，区别于 XCTest 在安全输入下可能省略的键盘层。`profile-native-keyboard.png` 为本轮资料输入实际键盘；普通 R 系列为 XCTest 流程截图。

### 截图索引

最终截图为 `docs/verification/p1-registration/{se,max}/`，每台 36 张，含既有欢迎/登录回归。原始 xcresult、日志位置见 results.json。

- [SE 注册](verification/p1-registration/se/R01-register.png)、[Pro Max 注册](verification/p1-registration/max/R01-register.png)。
- [验证码冷却](verification/p1-registration/se/R03-code-empty-cooldown.png)、[可重发](verification/p1-registration/se/R05-resend-ready-after-real-wait.png)、[过期与粘贴](verification/p1-registration/se/R06-expired-pasted-code.png)。
- [验证成功](verification/p1-registration/se/R07-verified.png)、[Cloud 角色恢复](verification/p1-registration/max/R09-profile-cloud.png)、[Cloudy 与源稿同选中状态](verification/p1-registration/max/R10a-cloudy-source-state.png)。
- [SE 泰语资料与可达 CTA](verification/p1-registration/se/R15-thai-profile-moon.png)、[Pro Max 泰语天气](verification/p1-registration/max/R16-thai-quiet.png)。
- [注册完成/0 of 5](verification/p1-registration/se/R11-registration-complete.png)、[恢复新账号](verification/p1-registration/se/R12-new-account-restored.png)、[原测试账号](verification/p1-registration/se/R18-original-test-account.png)。
- [SE 真实资料键盘](verification/p1-registration/se/profile-native-keyboard.png)、[Pro Max 真实资料键盘](verification/p1-registration/max/profile-native-keyboard.png)。

### 可执行验收

仅以下专用 QA 模拟器会卸载重装 App；不会抹除其他设备。输出目录必须为不存在的绝对路径：

```sh
scripts/verify-p1-registration.sh 97431E12-0FF9-4ED5-8B31-C61085BBEC38 /tmp/wemua-registration-se-check
scripts/verify-p1-registration.sh 55DB7B41-4D50-49CF-8F1E-3ADC8266DB9A /tmp/wemua-registration-max-check
```

手工操作顺序：

1. 首次启动取消 EULA 留欢迎；同意后点创建账号；输入测试账号邮箱看重复提示，换新邮箱并输入 7 位密码看校验。
2. 输入至少 8 位密码进入验证码，空值不能提交；输入错码/退格/粘贴六位，确认提示。返回、重启后倒计时继续；等冷却结束后重发，旧输入清空。
3. 正确本地码通过后重启仍在验证成功；返回登录并登录该账号，继续设置资料。未输入昵称、未确认 18+ 均拦截；切换四个角色并重启，昵称与已选角色恢复。
4. 选天气后重启保持单选；返回资料后继续仍保持。Enter 后显示当前昵称/邮箱/角色、四使用权和 0/5 收藏；重启与退出再登录保持同一个 ID。
5. 从 Settings 切泰语，退出后新建第二账号；回登第一账号及原测试账号，检查资料/天气/ID 不串号，语言偏好保持。

构建日志只见 Xcode 的无 AppIntents metadata 提取提示及 LLDB 版本信息提示；最终流程未出现 Auto Layout 约束冲突、渲染溢出或业务崩溃。

### 未验证事项

真机、iOS 17.0 恰好边界版本、VoiceOver 全流程与超大辅助字号、原设计字体版本逐字一致性、缺失渐变原参数、泰语母语审校未验收。磁盘写入失败由模型注入故障验证，未在系统层制造真实磁盘耗尽。此范围无相机/麦克风/定位入口，不新增无用途的权限申请；后续媒体硬件权限按所属阶段验证。
