# P1-E 主导航与首页基础承接核对

日期：2026-11-03。当前范围为最小主导航、真实账号资料、每日天气与必要空状态；P2–P6 的完整业务仍按既有计划后续实施。

## 本轮来源与页面关系

在实现前分别重新取得 L11、L56、L43、L1、L84、L16 的原图、逐层回退 CSS 和独立切图清单；并检查必要的 L12 天气选择、L24 退出状态、L44 空状态。原始 Schema 请求仍有鉴权失败，未将回退标注描述为完整 Schema。证据见 `verification/p1-navigation/source-audit.json`、`references/manifest.json` 和 `asset-manifest.json`。

- L11 / L56：一个 HomeController，用 Room / Group 状态与各自滚动位置切换；不创建第二个首页。For You / Following 只保存当前容器选择，本轮没有实现帖子筛选。
- L11 / L43 / L1 / L84：四个保留的 UINavigationController，分别对应 Home、Plaza、Messages、Me；只有当前栈挂载到容器，切换不创建重复根页。中央发布动作只打开可关闭说明，不改变选中 Tab。
- L16：413pt 宽素材板，只用于核对天气背景、图标及 Tab 状态。未将它或任一页面截图作为运行时 UI。
- L12：首次天气与每日天气复用 WeatherSelectionGrid；每日页独立草稿、取消返回和保存事务，不显示首次引导的步骤编号。
- L24：退出确认沿用现有原生 UIAlertController，尚未重做源稿的白色底部确认面板，列为视觉差异。
- L44：复用其原始云太阳空状态插画、13pt 搜索图标；没有把搜索结果业务算作已实现。

## 原素材、字体与设计到 UIKit 的转换

设计页面基准为 375pt，下载的页面参考图为 750px（2 倍）；清单里的 187.5 等目录尺寸不是布局依据。L11 / L56 / L43 / L1 / L84 原页面内容高度分别为 1120 / 1065 / 1064 / 812 / 1157pt。UIKit 使用实际 SafeArea，加源稿顶部 6pt 内容起点；SE 与 Pro Max 的实际安全区不伪造成源稿 44pt 状态栏。

左右主体 15pt；广场、消息大标题左边 20pt；27pt Poppins Bold 大标题，个人中心 17pt 标题和 23pt 昵称；天气卡源尺寸 345×85、圆角 15，图标保持 75×75；卡宽按可用宽度伸缩，长文可自然增高。Tab 图标保持 29pt，点击区域至少 44pt，中央动作 52pt；底栏高度取 `max(64, 49 + safeArea.bottom)`，在 SE 保留足够点击空间，二级页面隐藏底栏。

- 首页和消息原背景 SVG 已取得，其色标为 #140B76 → #111118（0.32）→ #101017。以原内容高度绘制原生渐变，避免将整条长页渐变压缩成当前短屏高度；广场沿同一视觉背景规范。
- L16 天气卡四套原色标和位置已取回，使用原生可伸缩渐变；四个透明天气图标直接使用真实切图。灰天、雨天等颜色与图标按真实情绪配对，不沿用源稿“Cloudy 文案却配雨图”的示例冲突。
- 真实素材：8 份 Tab 选中 / 未选中图、铃铛、设置、搜索、四个账号角色圆头像、四个天气图标、空状态插画和两类横幅插画。Tab 的素材名称不能仅凭通用切图名判断，已逐张目视确认白色选中、灰色未选中的实际归属。
- 广场和消息横幅移除轮廓化主文案后，由 UILabel 提供英泰文字。部分 SVG 的内嵌图片 pattern 在 iOS CoreSVG 中错误裁切；已用静态 WebKit 将原插画转换为 4 倍 PNG，保留原图案，不用 AI 重绘或相似图替代。派生 SVG、原 URL、SHA256 和转换脚本均保留。消息黄卡底部高光按原 SVG 的 -5pt 位移、45% 白色和 15pt 圆角原生绘制。
- 新增官方 Poppins Medium（用于 12pt / 500 筛选标签）、Manrope、Lexend Deca 及相应许可证；Poppins Regular / Bold / SemiBold、Inter、Noto Sans Thai 沿用。运行时检查实际字体家族与图像加载。

尚缺原资料 / 天气选择页的深色背景和 CTA 精确渐变、中央发布圆形渐变及外光的完整源参数；个人中心深色背景沿用明确标记的现有近似值。Mind Test 标题原回退标注字体为 undefined，暂沿 Poppins Bold。蓝湖没有泰语稿，Noto Sans Thai 自然换行，译文尚未经泰语母语人员审校。不得据此宣称逐像素精确还原。

## 业务数据与恢复边界

1. 原账号承接页已替换。正常登录、完成注册和完整 session 冷启动进入 MainHostController；未完成验证、资料、18+ 或首次天气的账号仍按原阶段恢复，不能提前进入主导航。
2. UUID 关联账号、MoodRecord 和导航状态。首页问候、头像、Me 的昵称、邮箱、使用中头像、四初始使用权和收藏数量均读当前账号。初始使用权与抽卡收藏分开；无抽卡记录的账号仍为 0/5，不展示源稿示例金币、未读、成员或关注数字。
3. 每日天气按账号固定 IANA 时区的公历日键保存。同日修改保留记录 ID / createdAt，历史日不覆盖；firstMood / firstMoodAt 和 avatarID 均不因每日修改而变。新日没有记录时显示未打卡。
4. 兼容旧 v1 文件：缺少 moodRecords 时，只将有 firstMood 和 firstMoodAt 的已完成账号迁移到原始日期，保存一次。没有原始日期的测试账号不会被虚构打卡；不会重置任何旧账号或重复授予角色。
5. 首次注册完成时，当天日记录、首次天气、四头像权、完成标记和 session 在同一事务提交。每日选择页取消不写业务记录；失败留在原页保留选择，可重试；只有落盘成功后返回刷新。
6. 四栈、选中 Tab、Home Room / Group / feed 选择及滚动位置按账号持久化；Settings、天气及协议路径可恢复。退出清除当前账号的导航快照并替换根控制器，保留账号资料、历史天气、安装级语言和 EULA。重新登录从 Home 开始，不恢复上一账号的页面位置。
7. Settings 中英泰切换立即刷新已加载根页及 Tab 的可访问名称；退出、重启、账号切换仍保留安装偏好。认证和引导没有新增语言按钮或 By continuing 协议区；欢迎协议按钮修正保持。
8. 帖子流、推荐、搜索、房间详情、聊天、Mind Test、抽卡、编辑资料等未开放入口给出明确说明；本轮未创建虚假的帖子、会话、抽卡结果或发布成功。

## 修改文件与职责

- `MainModels.swift`：日记录、日键、导航快照与原子更新。
- `MainHostController.swift`：四栈持有、中央动作、二级隐藏栏、路径 / 冷启动恢复和退出清栈。
- `MainControllers.swift`：首页、广场、消息、个人中心基础区、必要空状态、每日天气编辑。
- `MainUI.swift`：原生背景、天气卡、公共头部 / 筛选 / 空态、滚动保存和源高光。
- `WeatherSelectionGrid.swift`：首次与每日天气共用四选一组件。
- `WemuaStore.swift`：可选字段迁移、注册最终事务日记录和退出快照清理；仍是原有受保护原子 JSON 文件。
- `SceneDelegate.swift`：主导航启动路由和退后台保存。
- `AuthControllers.swift`：去除旧承接页，Settings 的语言、协议和退出；返回遵守 Reduce Motion。
- `AuthUI.swift`：可复用的布局边距和协议转场设置，认证默认边距保持。
- `RegistrationControllers.swift`：首次天气接入共享组件，原注册阶段和校验保持。
- `Assets.xcassets`、`Fonts`、`Info.plist`、`en.lproj` / `th.lproj`：真实素材、本地字体和双语文案。
- `WemuaStoreTests.swift`：增加日界 / 夏令时 / 固定时区、首次记录不变、迁移、失败原子性、退出导航清理和资源运行时检查。
- `WemuaAuthUITests.swift` / `WemuaRegistrationUITests.swift`：原断言接到主导航的 Me；保留既有认证 / 注册验证，输入替换使用系统编辑菜单。
- `WemuaNavigationUITests.swift`、Xcode 工程：新增真实操作、A/B、磁盘拒写重试及系统 Reduce Motion 验收。
- `verify-p1-navigation.sh`、`run-registration-checks.py`、`render-lanhu-svg.swift`：可复现 QA、受限 fixture 和源素材转换；没有生产失败开关或真实服务接入。

## 验收记录

**编译：通过。** Xcode 26.6（17F113），iOS 最低 17.0，Bundle ID 保持 `com.lisBuatoia.WemuanoneBed`。两台实际运行 Debug；最终 Release 通用模拟器构建通过，Release 未另装运行。工程取证见 `verification/p1-navigation/build-settings.json` 和 `release-build.log`。

**交互：分批验证通过。** SE 第三代 / iOS 17.5（375×667pt）与 17 Pro Max / iOS 26.5（440×956pt）各覆盖 16 个模型、控制器与资源用例和 7 个 UI 场景，共 46 项设备用例覆盖，采纳批次及逐用例合并结果见 `verification/p1-navigation/results.json`。没有将重复执行次数累计成独立用例。认证、注册主回归保留在 `se-final` / `max-final`；最终天气与导航在 `se-delivery` / `max-verified`；午夜 / 夏令时、控制器重试、本人页滚动与最终视觉在 `se-complete` / `max-complete`；视觉结束退出与后续完整注册衔接另在 `se-integration` / `max-integration` 执行。探索轮次不计为通过，已归档并留摘要。

**视觉：已逐项核对并修正，仍有已列差异，未报逐像素完全通过。** 页面参考原图为 `references/L*.png`，最终截图统一整理至 `se/screenshots` / `max/screenshots`，见 [逐页截图索引](verification/p1-navigation/SCREENSHOTS.md)。SE 源图与实际截图均为 750px 宽，对照同为 375pt；Pro Max 按 3 倍像素读取为 440pt，保持字体和图标 pt 尺寸，不将大屏压缩至 375pt 冒充尺寸一致。比较主体时分别扣除源稿及设备实际安全区；源稿的有数据示例与本轮真实空态不作整图像素差值。

逐项范围：

- **L11 / L56**：核对 27pt 品牌字、15pt 内容边距、85pt 天气卡、75pt 天气图、12pt / 500 筛选、Room / Group 选中字号和位置、四 Tab 状态与返回。新增本人头像入口、未打卡态、真实昵称 / 天气、空列表均为本轮必要状态；不复制帖子 / 群组示例。首页两目录各自保存滚动位置。
- **L43**：还原 Find your circle. 及灰色副标题、46pt 搜索区域、原始两横幅插画和黑色双语主文案；修复 SVG 内嵌图片裁切。大屏仅伸缩背景及间距，插画不随卡宽拉伸；真实空列表取代示例帖子。
- **L1**：核对 Little connections.、Lexend Deca / Manrope 文案、黄色 93pt 横幅、原图人物、-5pt / 45% 底部高光、105pt Messages 筛选最小宽度；真实空会话取代示例用户和未读数字。
- **L84**：17pt 居中标题、20pt 原设置图、70pt 当前头像、24pt 资料区左距、23pt 真实昵称及当前邮箱；未开放统计显示可说明的 —，收藏读真实数量，四初始头像另列，不展示未拥有隐藏角色 / 假金币。源稿示例内容被真实资料和空态替换，段落高度与原稿有意不同。
- **L16**：四种原天气图与四套色标、8 份 Tab 状态图全部按实际身份核对；中央动作不参与 Tab 选中，资源板从未作为页面。
- **L12 复用**：首次和每日同一四选一组件；修正每日页误继承欢迎背景，现沿首次天气深色规范，选中边框、原 75pt 图、字体、卡圆角、自然换行和滚动可见 Save 均已核对；每日不显示 2/2，按钮为 Save。精确深色 / CTA 渐变仍有上述来源缺口。

午夜刷新按账号时区下一公历日的起点一次定时，并加入 common RunLoop 模式；前台恢复、系统重要时间变化时重算。没有 30 秒轮询窗口，也不自动生成当天记录。本轮没有独立动画文件；仅使用原生转场和按压反馈，Reduce Motion 开启时减少位移，不宣称已取得源动效。模型验证泰国午夜与纽约回拨日 25 小时，不把每日固定加 86400 秒。

SE/17.5 的安全密码输入曾出现 XCTest 等待动画完成延迟，认证用例最终通过；未将其耗时作为真机性能指标。小屏重试测试曾对只露少量区域的 Save 自动点击产生定位偏差，现先将动作完整滚入屏幕，并在点击前确认原选中值；额外控制器用例也验证失败后同一选择可重试。本人页补测使用实际 me.scroll，确认滚动、退出取消和切 Tab 返回不会改变选中 Tab。系统 Reduce Motion 实际开启后操作并恢复原设置，证据为 N20 / N21。

本轮应用日志筛查未发现应用约束冲突、overflow 或 SVG 渲染错误。真实午夜驻留、真机帧率 / 性能及 iOS 17.0 边界未做运行时验收，不据模型测试夸大这些结果。

复现（只允许名称以 Wemua P1 QA 开头的专用模拟器；会重装该 QA 设备上的 App，不操作其他设备）：

```sh
scripts/verify-p1-navigation.sh 97431E12-0FF9-4ED5-8B31-C61085BBEC38 /absolute/new-results-directory
WEMUA_QA_DERIVED_DATA=/tmp/wemua-p1-navigation-max scripts/verify-p1-navigation.sh 55DB7B41-4D50-49CF-8F1E-3ADC8266DB9A /absolute/another-new-results-directory
```

QA 的过期验证码 fixture 只修改已终止 App 中指定测试邮箱的 challenge；每日天气拒写 fixture 临时将专用 QA App 的数据目录设为只读，随后恢复，退出时也注册恢复。没有修改系统时间、其他账号密码或生产代码的时钟 / 失败开关。测试键盘截图取自 simctl 原生合成窗口。

## 尚存差异与后续依赖

- 首页数据为空，按要求显示空状态，源稿的帖子、房间和群组示例不复刻为真实数据；P2 / P4 再接完整列表及互动。
- 个人中心使用账号真实头像和邮箱，收藏为空，四初始头像另列只读使用资格；没有源稿虚构金币、统计或隐藏卡。暂未开放编辑资料；完整 P6 后续实施。
- Home 新增当前头像入口，以满足本轮真实账号承接需求；源稿没有这一入口。未读点和示例人数被移除。
- 原始渐变 / 光效 / 未定义字体缺项、原生退出确认、泰语自然行高与字体版本差异仍需后续视觉收敛；不标像素完全通过。
- 没有验证真机、iOS 17.0 边界、15 Pro 单独机型或真实邮件 / 网络 / 通信 / 支付 / AI。后三类服务本轮没有接入。完整全 P1 仅在全部既定验收满足后标完成，本轮不提前标记。

## 文件定位

- [WemuanoneBed/WemuanoneBed/MainModels.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MainModels.swift)
- [WemuanoneBed/WemuanoneBed/MainHostController.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MainHostController.swift)
- [WemuanoneBed/WemuanoneBed/MainControllers.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MainControllers.swift)
- [WemuanoneBed/WemuanoneBed/MainUI.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/MainUI.swift)
- [WemuanoneBed/WemuanoneBed/WeatherSelectionGrid.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/WeatherSelectionGrid.swift)
- [WemuanoneBed/WemuanoneBed/WemuaStore.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/WemuaStore.swift)
- [WemuanoneBed/WemuanoneBed/SceneDelegate.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/SceneDelegate.swift)
- [WemuanoneBed/WemuanoneBed/AuthControllers.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/AuthControllers.swift)
- [WemuanoneBed/WemuanoneBed/AuthUI.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/AuthUI.swift)
- [WemuanoneBed/WemuanoneBed/RegistrationControllers.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/RegistrationControllers.swift)
- [WemuanoneBed/WemuanoneBed/Info.plist](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/Info.plist)
- [WemuanoneBed/WemuanoneBed/en.lproj/Localizable.strings](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/en.lproj/Localizable.strings)
- [WemuanoneBed/WemuanoneBed/th.lproj/Localizable.strings](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/th.lproj/Localizable.strings)
- [WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift)
- [WemuanoneBed/WemuaAuthUITests/WemuaAuthUITests.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaAuthUITests/WemuaAuthUITests.swift)
- [WemuanoneBed/WemuaAuthUITests/WemuaRegistrationUITests.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaAuthUITests/WemuaRegistrationUITests.swift)
- [WemuanoneBed/WemuaAuthUITests/WemuaNavigationUITests.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaAuthUITests/WemuaNavigationUITests.swift)
- [WemuanoneBed/WemuanoneBed.xcodeproj/project.pbxproj](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed.xcodeproj/project.pbxproj)
- [scripts/verify-p1-navigation.sh](/Users/linqian/Documents/wemua/scripts/verify-p1-navigation.sh)
- [scripts/run-registration-checks.py](/Users/linqian/Documents/wemua/scripts/run-registration-checks.py)
- [scripts/render-lanhu-svg.swift](/Users/linqian/Documents/wemua/scripts/render-lanhu-svg.swift)
- [docs/WEMUA_APP_FLOW.md](/Users/linqian/Documents/wemua/docs/WEMUA_APP_FLOW.md)
- [docs/WEMUA_PRODUCT_RULES.md](/Users/linqian/Documents/wemua/docs/WEMUA_PRODUCT_RULES.md)
- [docs/lanhu-design-inventory.json](/Users/linqian/Documents/wemua/docs/lanhu-design-inventory.json)
