# 当前源码 H2 收尾复核

日期：2026-11-11。仅验收 L10/L17/L18 和回复组件；工作区其他阶段代码不由本记录验收，不关闭完整 H2 或发布、聊天、抽卡、内购阶段。

## 修正与文件

- `h5/src/components/MainPage.vue`：导航、正文滚动区、回复栏分别布局；滚动保存/恢复指向正文，保留来源路由与账号隔离。
- `h5/src/styles/main.css`：详情限定 flex 与内部滚动，保留原组件尺寸；回复框单一紫色焦点，按钮保留键盘焦点。
- `h5/src/composables/viewport.ts`：contained 详情不再滚动外层；原生仍只调整一次可用高度。
- `h5/src/composables/blankTapDismiss.ts`：完成空白轻点才收键盘；拖动、取消和丢失捕获不触发，离页清理；输入保留编辑选择。
- `h5/tests/moment-keyboard.spec.ts`：四宽度英泰三类详情、滚动/焦点/取消手势、输入选择与失败重试。
- `WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift`、`h5/tests/fixtures/platform.json`：本次复测分开演示照片帖与选图草稿的文案，修正转场后过早绑定泰语 Settings 的测试定位。软件键盘 AX 几何断言仅辅助等待，以截图为最终可见证据。

上述详情实现差异见 `changes.diff`；最新源码指纹见 `current-source-hashes.json`。没有为本次 H2 新增原生业务或改变存储 schema。

## 构建

`current-build.log`：生产构建、类型检查与114项本地资源审计通过；`current-sync.log`：同步通过。`current-ios-build.log`、`current-final-test-build.log`：Debug/测试构建通过；`current-release-build.log`：Release编译通过。

包含manifest的115个文件在dist、iOS同步、Debug、Release与双机安装包一致，见 `current-bundle-consistency.json`。本记录接受当前包的H2回归，不据包内其他功能代码声明那些阶段已完成。

## 交互

299项WebKit全部通过，含24组四宽度×英泰×文字/照片/投票及2项回复失败重试；其余回归认证、注册、搜索和设置等既有状态。原始结果 `current-web/results.json`，日志 `current-web-tests.log`。模拟缩短视口不是实际系统键盘证据。

专用SE3/iOS17.5：`current-final-se-summary.json` 的 test05/test06 为2/2通过。Pro Max/iOS26.5：文字/投票及冷启动 test05 在 `current-final-max-fresh-runner` 通过，照片 test06 在独立 `current-photo-max-summary.json` 为1/1通过；不能写成同一批2/2通过。两台系统Reduce Motion保持开启，沿用实际Settings开启记录并读回系统值1。

失败记录保留：初次照片定位因夹具文案被后续选图测试覆盖而失败；SE另有Settings转场后的提前语言判断。修正夹具/定位后分别重跑。一个Max批次仍读取旧夹具，记录不计通过。最后Max重复照片用例遇到XCTest“App animations complete notification not received”，在已有独立照片专项通过后中断该重复运行；其summary为Failed，xcodebuild清理退出73，不能覆盖为成功。

## 视觉及仍待补验

已查看蓝湖三张原图、原始标注/切图记录及当前实际截图。导航与返回保持安全区，正文独立滚动，蓝环消失，输入/发送触摸区保留。原图目录仍86稿，实时目录复核见 `current-design-check.json`。

**Pro Max冷启动完整软件键盘仍待补验。** 部分截图仅显示输入工具栏，AX报告高度并不能证明可见按键。初次聚焦的完整键盘和SE冷启动完整键盘已取得截图；不能把Pro Max工具栏截图称为完整键盘通过。尝试手动检查时Mac锁屏且自动解锁失败，已请求用户手动解锁；解除后在专用Max模拟器补验此项，不改变其他设备设置。

截图见 [CURRENT_SCREENSHOTS.md](CURRENT_SCREENSHOTS.md)。完整DDS Schema、L17独立切图、精确字体版本/渐变与设计人物照片资源继续登记；不把必要焦点适配描述成蓝湖已有焦点标注。物理iPhone、iOS17.0边界、Release运行时和原生复制粘贴菜单本轮仍未验。

## 数据与复测步骤

`current-data-integrity.json` 确认旧账号、天气、Mind Test、目录、发布草稿、原帖及原回复保留，schema仍1。QA复测新增SE4条、Max8条回复；语言、当前会话及导航按实际操作变化。私人原始备份在工程外 `/tmp/wemua-h2-current-before-final`，没有复制凭证进证据目录。

1. 在h5执行 `npm run build`、`npm run sync:ios`，再运行 `npx playwright test tests/moment-keyboard.spec.ts tests/layout.spec.ts tests/rooms.spec.ts`。
2. 使用既有专用SE/Max保留安装升级，开系统Reduce Motion，登录→广场→文字、照片、投票详情。聚焦、滚动、空白轻点、重新聚焦，确认标题/返回及输入/发送位置。
3. 输入英泰草稿，等待保存后杀进程恢复，再发送及返回；图片查看/关闭后回到原帖，检查来源与滚动恢复。
4. Mac解锁后在专用Max补查冷启动后的软件键盘可见按键；截图须同时包含标题、输入、发送和完整键盘。工具栏或仅AX frame不计通过。

本记录只关闭已有截图和断言支持的两个明确视觉缺陷及相关子项；不标完整H2完成。
