# P4-K Vue 本地预览：截图索引

## 可比设计状态

- [L19 原图](../foundation/design/L19-original.png)：750×1624，对应375×812逻辑尺寸；本轮重取 [24层回退属性](design/analysis.md)、[清单](design/catalog.json)、[切图](design/slices.json)。
- [375×812 英文页面](web/375-en-idle.png) / [泰文页面](web/375-th-idle.png)：同一逻辑画布，原生控件逐个渲染，非整张背景。原稿为接通双人状态，当前为明确本地未连接状态，不把内容差异计成已完成精确还原。
- 标注锚点由 Web 测试校验：106×154小窗x254/y132，54点控件x20/160.5/301、y709，标题x66/y58。字体版本、渐变、部分glyph/状态和精确圆角仍缺，见 [验收](README.md)。

## 专用设备实际触摸（最终 test63）

SE3 iOS17.5 为750×1334（375×667），17 Pro Max iOS26.5为1320×2868（440×956，不是430）。以下由真正产品 Vue / 唯一 Bridge / 默认系统驱动运行；SDK无摄像头，未伪造 ready。

- 空闲/未连接：[SE EN](native-se/VP01-local-idle-EN.png)、[SE TH](native-se/VP01-local-idle-TH.png)、[Max EN](native-max/VP01-local-idle-EN.png)、[Max TH](native-max/VP01-local-idle-TH.png)。
- 明确启动后的真实失败：[SE EN](native-se/VP02-actual-SDK-unavailable-EN.png)、[SE TH](native-se/VP02-actual-SDK-unavailable-TH.png)、[Max EN](native-max/VP02-actual-SDK-unavailable-EN.png)、[Max TH](native-max/VP02-actual-SDK-unavailable-TH.png)。
- 冷启动不自动采集：[SE EN](native-se/VP03-cold-no-auto-capture-EN.png)、[SE TH](native-se/VP03-cold-no-auto-capture-TH.png)、[Max EN](native-max/VP03-cold-no-auto-capture-EN.png)、[Max TH](native-max/VP03-cold-no-auto-capture-TH.png)。
- 同一目标安全菜单：[SE EN](native-se/VP04-shared-safety-menu-EN.png)、[SE TH](native-se/VP04-shared-safety-menu-TH.png)、[Max EN](native-max/VP04-shared-safety-menu-EN.png)、[Max TH](native-max/VP04-shared-safety-menu-TH.png)。
- 来源返回：英文回资料页 [SE](native-se/VP05-return-to-source-EN.png)/[Max](native-max/VP05-return-to-source-EN.png)；泰文回私信 [SE](native-se/VP05-return-to-source-TH.png)/[Max](native-max/VP05-return-to-source-TH.png)。用户昵称保持原输入，不因应用语言翻译。
- 实际系统 Reduce Motion：[SE 开启](native-se/Expression-system-Reduce-Motion-1.png)/[关闭](native-se/Expression-system-Reduce-Motion-0.png)、[Max 开启](native-max/Expression-system-Reduce-Motion-1.png)/[关闭](native-max/Expression-system-Reduce-Motion-0.png)。文件前缀沿旧公共 helper，不代表本批在验收表情。

双机原始建议名/用例映射分别见 `native-se/attachments.json`、`native-max/attachments.json`。首次两个失败版本没有进入完整验收；原始结果和日志保留在 platform-artifacts，不以最终截图覆盖失败。

## 平台夹具：不能当真实摄像头

- 当前生产 Vue 实际圆角透明窗口：[SE](platform-artifacts/se-direct-final-production-page-fixture.png)、[Max](platform-artifacts/max-direct-final-production-page-fixture.png)。红色来自注入平台驱动，仅验证 Vue/原生图层关系及控件。
- 对应证明：[SE](platform-artifacts/se-direct-final-production-page-proof.json)、[Max](platform-artifacts/max-direct-final-production-page-proof.json)，明确 `realCameraPositiveVerified:false`。
- 真实SDK无摄像头：[SE](platform-artifacts/se-direct-final-actual-sdk-no-camera.json)、[Max](platform-artifacts/max-direct-final-actual-sdk-no-camera.json)。

## Web补充与普通安装

- 四宽英泰分别以 `web/{320,375,390,430}-{en,th}-{idle,unavailable}.png` 保存；[320泰语](web/320-th-unavailable.png)保留完整内容并允许内部滚动，没有删除说明或控件。
- [320泰语Reduce Motion](web/320-th-reduce-motion.png)；[泰语ready夹具](web/375-th-ready-fixture-only.png)仅Web替身，无真实原生画面/权限验收含义。
- 普通Release真实启动：[SE](ordinary-release/se-welcome.png)、[Max](ordinary-release/max-welcome.png)，已退出登录；这是启动观察，不冒称重新完成所有认证/键盘矩阵。
- [215资源与普通可执行文件安装审计](ordinary-release/final-audit.json)、产品流程后 [SE数据](native-se/data-check.json)/[Max数据](native-max/data-check.json)。

没有真实相机/麦克风、远端人物、系统采集权限正结果或精确蓝湖DDS截图声明。历史Max完整软件键盘、标题/启动异常、字体/渐变、其他设备及实体能力门槛继续保留。
