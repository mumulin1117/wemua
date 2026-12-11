# 举报、拉黑与黑名单 UI 分项验收

2026-11-12。继续上一批[安全基础层](../foundation/README.md)，接通 L48/L85/L47/L22 与 L6 必要入口。Vue 仍为业务唯一所有者；本批没有修改原生生产代码、增加 Bridge 方法、Web 数据库或外部服务。完整 H2/H3/P4/P6、聊天和账号删除均未完成。

## 实现与修改文件

- [SafetyActions.vue](../../../../h5/src/components/SafetyActions.vue)：针对实际动态或回复作者的操作菜单；独立拉黑需确认，取消不改关系，失败可重试。房间不是用户，不从 roomID 伪造举报对象。
- [SafetyPage.vue](../../../../h5/src/components/SafetyPage.vue)：共用原因表单、保存回执与黑名单。原因单选、可选详情、独立 Also block；默认不勾选拉黑。回执来自当前账号已保存 reportID；仅举报不会显示“已拉黑”。解除只删当前账号边，不恢复关注。输入及选择在失败时保留；取消已发出的写入须 bootstrap 核实，不能当作已撤销。
- [MainApp.vue](../../../../h5/src/components/MainApp.vue)、[MainPage.vue](../../../../h5/src/components/MainPage.vue)、[MomentCard.vue](../../../../h5/src/components/MomentCard.vue)：接通入口与账号导航；当前作者本人不显示举报菜单，回复按 replyID/真实 authorID 绑定。独立 reportID 在进入时保存到账号导航；targetKind/targetID 独立保存，冷启动同一回执不再次举报。返回保留来源 Tab 与滚动；被屏蔽详情显示不可用。
- [state.ts](../../../../h5/src/services/state.ts)、[rules.ts](../../../../h5/src/business/rules.ts)：报告上下文类型及合法路由校验；拒绝把房间或损坏 ID 保存为举报路由。没有新增报告草稿数据库。未提交表单离开后不保留其临时详情，失败停留时保留。
- [modalIsolation.ts](../../../../h5/src/composables/modalIsolation.ts)：祖先路径的同级内容用 inert + aria-hidden 隔离，包括根页面 TabBar；新插入节点也隔离，关闭恢复原属性与焦点，键盘 Tab 限于弹窗。设置退出、主容器说明和安全弹窗复用。
- [ComposePage.vue](../../../../h5/src/components/ComposePage.vue)：完整回归暴露语音附件替换框的底层变声控件仍可被辅助功能查询；改用同一隔离组件，移除冲突的页面局部 inert 绑定。未改变发布、录音或变声业务规则。
- [containedInputScroll.ts](../../../../h5/src/composables/containedInputScroll.ts)、[safety.css](../../../../h5/src/styles/safety.css)、[main.ts](../../../../h5/src/main.ts)：举报页固定安全区标题与主要操作，只滚动内部正文；键盘变化不重复抬升。空白完成轻点才收键盘，拖动/取消不误触；输入保留选字。CSS 包含 L6 菜单、长名称与四宽度适配。
- [本地资源映射](../../../../h5/resources/local-images.json)：接入 12 个已取得切图，所有引用走构建清单。未使用设计整页截图作背景或组件。
- [英语](../../../../h5/src/locales/en.json)、[泰语](../../../../h5/src/locales/th.json)：新增显示文案与真实本地回执说明；协议不再说举报/拉黑完全不可用，同时明确没有远端审核。未增加语言，入口仍仅 Settings。
- [safety-ui.spec.ts](../../../../h5/tests/safety-ui.spec.ts)、[safety-navigation.spec.ts](../../../../h5/tests/safety-navigation.spec.ts)、[safety-fixture.ts](../../../../h5/tests/safety-fixture.ts)、[native-fixture.ts](../../../../h5/tests/native-fixture.ts)、[platform.json](../../../../h5/tests/fixtures/platform.json)、[WemuaH5UITests.swift](../../../../WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift)：H5 拥有测试数据；Swift 只操作实际 UI，实际案例不注入业务成功或直接改设备 JSON。

## 设计复核与视觉边界

重新读取当前 86 稿目录及 L6/L22/L47/L48/L85，逐张查看原 PNG、回退图层标注与已下载切图；[当次标注](design-annotations.txt)、[复核与缺口](design-preflight.json)。完整 DDS Schema 仍因登录校验不可用，用户已选择保留缺口，不继续索取登录。

375pt 对照使用 44pt 顶部和 34pt 底部安全区、@2 输出，源稿和截图均为 750×1624。原因行、详情框、标题及提交按钮的主要行框位置通过[实际测量](annotation-anchors.json)，见[同尺寸图](web/L85-375pt-at2.png)。实际 iOS 的状态栏、时间和 Home Indicator 由系统绘制，Web 对照不伪造。

尚存差异：完整渐变、圆角及字体版本缺失，背景/部分圆角沿用现有视觉；L48 的 TT Norms Pro 未取得，使用本地 Poppins，不能称为同字体。选中原因使用本地勾选切图裁成圆形，其紫色与原稿圆形标注有差别。L22 没有整张角色卡独立切图，使用真实角色与 HTML 名字/解除按钮，角色大小、裁切和底部渐变仍非精确还原。回执文字按实际本地保存改写，不承诺审核团队；未勾选拉黑时保留信息卡并显示真实状态。

L6 五个原有菜单均保留；Notifications/Feedback/删除账号仍有可关闭未开放说明。用户要求的语言控制追加在 Settings，页面可滚动，因此长页面与原稿底部按钮位置不同。L24 仍为现有深色最小确认框，尚未还原白色底部确认稿；不在本批标为完成。

## 编译、交互与视觉结果

- 构建与同步：[生产](anchor-build.log)、[同步](anchor-sync.log)、[测试工程](anchor-test-build.log)、[Release](anchor-release-build.log)通过。132 项本地 payload、含 manifest 的 133 文件在 dist/同步目录/Debug/Release/两台安装包一致；安装可执行文件为 Release。[包审计](bundle-check.json)不包含 QA 数据、音频夹具或测试包。
- 完整 H5 回归 **471/471**：[verified-web.json](verified-web.json)。此批之后只调整安全页标题/返回图标及勾选位置；最终产物再跑受影响范围 **45/45**：[anchor-web.json](anchor-web.json)，包括安全 UI 17、路由 2、退出弹窗 11、语音 UI 15。不把两个重叠批次相加，也不称为最终源码全量472项已执行。
- 最终实际 Release UI 两台各 **1/1**：[SE](anchor-se-summary.json)、[Max](anchor-max-summary.json)。专用 SE3/iOS17.5 与 17 Pro Max/iOS26.5：注册或恢复 QA 注册→菜单→原因→真实英语键盘输入/空白收起→Also block→保存→杀进程回执恢复→泰语黑名单→取消解除→确认解除→英语/退出。Reduce Motion 实际为 1。
- 英泰 320/375/390/430 Web 矩阵、真实保存失败夹具与重试、重复提交、输入选择、拖动取消、方向键单选和一次写入已发出后的核实均通过。Web 新视图恢复使用测试端保留文件快照，不能替代上述真实进程重启证据。
- 原生隐私/CAS/原子失败 51项沿用上一批基础层证据；本批未再次把它们计为新执行。A/B 数据隔离及双向限制沿用 BusinessRuntime 与基础层测试；实际安全页面换 A/B 登录的完整矩阵、泰语举报输入的真实系统键盘、VoiceOver 手工朗读和 iOS17.0 边界仍待验。

## 保留的失败记录

首轮完整 Web [469通过/1失败](full-web.json)：语音替换确认时底层 Voice disguise 仍可查询；修复隔离后完整471项与最终45项通过，未删除断言。

实际初轮 [SE](device-se-summary.json)在注册准备的18+勾选未生效；改为先收真实键盘、点复选区域并断言 value=1。初轮 [Max](device-max-summary.json)误按 RadioButton 查找，实际 iOS 将 ARIA radio 暴露为 Other；改查实际目标并断言 value=1，未改变单选语义。随后 SE 恢复到了验证成功步骤而非邮箱表单，保留[失败](verified-se-summary.json)，调整测试先恢复已存在的 QA 注册，不清数据。此类准备修正不代表认证页键盘打开时直接点提交的既有时序问题已修复。

## 数据影响

[data-check.json](data-check.json)：两台各原有两个账号及凭证、原账号私有导航/发布/安全记录、目录、社区、Mind Test、原天气记录、语言/EULA 均保留。测试通过真实注册新增 **SE 1 个、Max 3 个**专用 `safety-qa-…@example.com` 账号；重跑中的记录不自动删除。仅这些 QA 账号新增天气、验证码及安全记录；不是“整个文件无变化”。原媒体/元数据 SE12、Max8 项字节不变，无新媒体和采集回执。两台最终均退出登录。未清除模拟器、未改时间、未用实体机。

## 可执行复测

1. `h5` 中执行 `npm run build`、`npm run sync:ios`；运行 `npx playwright test safety-ui.spec.ts safety-navigation.spec.ts modal-ownership.spec.ts voice-ui.spec.ts`。Web 失败开关只存在于 H5 测试夹具，不在产品代码。
2. 构建 WemuaAuthQA 的 build-for-testing 与 WemuanoneBed Release；UI xctestrun 的 UITargetAppPath 和 DependentProductPaths 都指向 Release，避免测试装回 Debug。
3. 在上述专用模拟器运行 `test18SafetyReportColdReceiptAndThaiUnblock`。它新建或恢复专用 QA 账号，不删除旧账号。失败后先查看 xcresult 与当前页面，再继续合法步骤；不要清空设备来通过测试。
4. 手工补验：仅举报不勾选拉黑；失败保留详情后重试；独立拉黑取消；回复对象绑定；从黑名单返回原设置滚动位置。真实系统泰语键盘与双账号矩阵按待验项另留证。

下一项独立实施 L7：密码验证、明确二次确认、可恢复删除事务及媒体清理。随后接完整资料/关系、聊天与通话限制、抽卡和 StoreKit。只有具有对应证据的子项关闭，不将本批等同于全部社交安全或完整项目完成。
