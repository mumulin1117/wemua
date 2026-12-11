# L7 Vue 删除与恢复闭环

**系统键盘后续：** 已补更强的真实按键专项，SE EN/TH按键触摸/收起/再聚焦通过但位图仍无矩阵，Max因键盘节点位于屏幕外而失败，零用例批次不计。产品代码未为此改动，详见[后续核查](../keyboard/README.md)。完整键盘视觉门槛继续保留，不覆盖本记录原有功能证据。

2026-11-12。承接[事务依赖层](../platform/README.md)，本批已开放 Settings → L7 → 当前密码/最终确认 → 清理 → 完成 → 欢迎页。业务与页面在 Vue，未增加原生方法或第二数据源。**功能分项已实现；完整软件键盘、精确视觉与实体机等门槛仍未通过，不关闭完整 L7/P6/H3/H2 或整个项目。**

## 实现文件与边界

- [runtime.ts](../../../../h5/src/business/runtime.ts)：同一 BusinessRuntime 的 `deletion.begin` / `deletion.continue` / `deletion.ack`。校验当前账号、准确密码、独立明确确认和稳定大写 UUID；Vue 先校验当前图，原生按同一不可替换清单处理受保护完整图。删除分支直接采用平台事务信封，不经普通业务 save 再写回旧文档。
- [models.ts](../../../../h5/src/business/models.ts)、[state.ts](../../../../h5/src/services/state.ts)、[App.vue](../../../../h5/src/App.vue)：Snapshot 只投影操作 ID 与 cleanup/complete。bootstrap 先恢复任务，再考虑普通初始化；有任务时 account/pending/navigation/posts 均不承接旧会话，不初始化演示数据、不自动进入另一个账号。
- [AccountRemovalPage.vue](../../../../h5/src/components/AccountRemovalPage.vue)：四块 L7 说明、两个验证入口、Keep my account、密码/显隐/最终删除、停止等待、失败重试、清理恢复和完成回执。密码取消/离页清空，错误密码与开始写入失败保留可编辑输入；任务开始后不能当作取消成功。原生全部清理成功才显示完成；完成后用户确认返回欢迎，ack 失败仍保留完成回执并可重试。
- [MainApp.vue](../../../../h5/src/components/MainApp.vue)、[MainPage.vue](../../../../h5/src/components/MainPage.vue)、[rules.ts](../../../../h5/src/business/rules.ts)：接通 Settings 入口和合法路由，二级页隐藏 Tab，保存来源及滚动。返回不删账号；实际删除后卸载当前导航栈。
- [account-removal.css](../../../../h5/src/styles/account-removal.css)、[main.ts](../../../../h5/src/main.ts)：局部样式、375 基准尺寸与柔性滚动、Safe Area、单次键盘避让、主题焦点。复用现有 TouchButton 的完整 pointer 生命周期、输入选字与 modal isolation，不影响普通页面公共样式。
- [本地素材登记](../../../../h5/resources/local-images.json)、生成的 assets.json/public 资源及同步 H5：复用真实 109pt 警示切图，4x 像素不参与布局放大；返回沿用 28pt 原切图。没有重新绘制图标、整页截图或远端设计链接。
- [英语](../../../../h5/src/locales/en.json)、[泰语](../../../../h5/src/locales/th.json)：本轮文案、错误与本地 Terms/Privacy 的删除可用性说明，移除旧未开放提示；语言入口仍仅 Settings，没有新增语言。
- [服务测试](../../../../h5/tests/account-removal-runtime.spec.ts)、[界面测试](../../../../h5/tests/account-removal-ui.spec.ts)、[平台夹具](../../../../h5/tests/removal-fixture.ts)、[MemoryPlatform](../../../../h5/tests/memory-platform.ts)、[platform.json](../../../../h5/tests/fixtures/platform.json)：业务与 QA 数据留在 H5。浏览器平台双用于验证 Vue 行为，不替代真实原生文件/密码边界。
- [WemuaH5UITests.swift](../../../../WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift)：仅扩展测试，生产 Swift 未变。A/B/C 三段通过真实触摸操作注册、系统相册、L7、密码、删除、冷启动、其他账号及重新注册。夹具标签/专用身份由 H5 提供。

现有 14 项原生方法、唯一 wemua handler、schema 1 与原 JSON 保持。密码不裁剪、不落盘到草稿；不导出密码哈希、盐、token、文件清单或其他账号私有引用。取消/超时后先 bootstrap 核实同一 operationID；不能另起删除任务，也不能向用户表示已撤销提交。

## 业务与数据证据

实际操作只发生在专用 SE3/iOS17.5（`7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F`）和 17 Pro Max/iOS26.5（`6238E15B-1AA1-4A31-8981-C743DD1F2791`）。没有卸载、重置或操作其他模拟器/实体机。

1. 新建明确可删除的 `wemua-removal-20261112@example.com`，完成注册、年龄、首次天气与真实系统相册选择，将一张照片保存为该账号草稿；原有账号未作为删除对象。
2. 原图两个入口均进入同一验证弹层；错误密码不删数据，取消和 Keep 返回可操作的 Settings。切泰语后输入当前密码并最终删除；照片草稿和账号清理后才显示完成。
3. 完成回执杀进程保留，确认后回泰语欢迎页，EULA 仍同意。旧邮箱登录显示账号不存在；原固定测试账号仍可登录，界面读取其原资料。
4. 同一邮箱重新注册，实际产生新的 userID、新昵称、四头像使用权与 0/5 收藏，不能恢复旧资料或草稿。最后正常退出，保留这个新的 QA 账号供后续使用。

删除后与重新注册后的只读审计分别见 [SE 删除后](B-se-data.json)、[Max 删除后](B-max-data.json)、[最终数据](data-check.json)。SE 原有 3 个、Max 原有 5 个账号在删除后全部保留且字段完全一致；重新注册后分别为 **4/6 个**，其中增加的是刻意保留的新 QA 账号。原有情绪逐 ID 字段、社区、目录、Mind Test、发布与安全记录保持，原有媒体字节不变；两台旧 QA 照片 JPEG/元数据消失，旧 QA UUID 不再出现在 App 管理 JSON 内，无删除任务或完成回执残留。

不宣称原 JSON 字节完全不变：新增/删除/重新注册是本次预期数据变化，登录原账号也会触发既有按账号合并造成的跨账号 moodRecords 数组重排。没有为匹配审计手工改写或还原文件。涉及凭证的前后原始副本仅保存在权限受限的 `/tmp/wemua-removal-ui-before`，仓库只登记断言与 QA ID，不复制真实受保护文件。

真实照片副本清理已验；实际麦克风采集仍受宿主环境限制，AAC 故障清理沿用前批受保护临时目录测试，不能称本轮录音删除 UI 全部通过。当前尚不存在的消息/通知/钱包/抽卡持久化模型未假称完成清理；新增模型时仍必须扩展同一归属清单。

## 测试、构建和包

- [全量 WebKit](full-web.json) **508/508**，包括认证、业务、发布、照片、语音、安全、导航及本批删除服务/页面；本次按钮颜色最终修正和新增几何断言之前运行，不冒称最终每个像素版本都跑了全仓。
- 最终纯白按钮修正后，[相关测试](final-web.json) **37/37**：13 项数据图、11 项 Runtime、13 项 L7 界面/几何。覆盖 EN/TH 的 320/375/390/430、缩短可用视口、输入选字、拖动/取消、错误/首次写入失败、未决开始响应对账、清理失败/重试、冷恢复与完成回执；夹具模拟失败不等于实际设备磁盘已发生故障。
- 原生事务依赖前批两台各 63 项，见[平台记录](../platform/README.md)；本批生产 Swift 和归属清单未变，未重复运行或将旧结果累加成本批测试数。
- 实际 Release A/B/C 每台三个场景分段通过：[SE A](A-resumed-se-summary.json)、[B](B-se-summary.json)、[C](C-se-summary.json)，[Max A](A-max-summary.json)、[B](B-max-summary.json)、[C](C-max-summary.json)。Max A 的照片准备运行在最后纯白按钮修正前；最终 B/C 及 SE 恢复 A 均使用最终生产资源。完整流程有前后真实状态审计，不以 Web 夹具代替。
- [最终生产构建](final-production-build.log)、[同步](final-sync.log)、[测试构建](resume-test-build.log)、[App Release](final-app-release-build.log)通过。[包审计](bundle-check.json)逐文件确认 dist、同步目录、Debug、Release、两台已安装 H5 的 **135 项（含 manifest）** 一致，安装二进制等于 Release，产品无 QA 夹具/标记。两台系统 Reduce Motion 实际为开启；非动画的 L7 主流程已操作。

首轮 Web 缩短视口有两项在双帧滚动完成前取样失败，改为等待可见性稳定后通过；原日志/JSON保留。SE 前置注册误点头像区域未收键盘、照片按钮坐标被 footer 遮挡导致两次 QA 失败，均修正测试触摸目标并沿真实保存进度恢复，没有重建或清除账号。错误用 AuthQA Scheme 构建 Release 测试目标曾因 @testable 模块配置失败，随后改用 App Scheme 正常构建，未为此放宽生产 Testability。

## 视觉核对与未验门槛

当前蓝湖仍为 86 稿、L7 删除账户，切图版本3；重新读取原图、[回退标注](design-annotations.txt)、[切图](design-slices.json)，完整 DDS 因权限校验不可取。遵守用户暂不登录决定，没有反复要求登录。375 原逻辑尺寸依据标注而非187.5缩略图；[几何结果](geometry-375.json)验证标题 y52/17px、返回 x15/y53/28pt、警示 x133/y92/109pt、四标题 y228/343/441/522、确认 x22/y646/331×54 及纯白文字。原系统栏与 Home Indicator 不重复绘制。

[截图清单](SCREENSHOTS.md)提供原图、同基准 Web、两台实际 L7/密码/完成/恢复/重注册截图。SE 375×667 与 Max 440×956 不是设计375×812的整屏像素等价；小屏通过内部滚动保留所有组件，大屏按边距伸展，字号不整页缩放。泰语采用已有本地 Noto Sans Thai，允许自然换行。

**完整软件键盘门槛仍未通过：** 两台 D04/D07 密码截图均显示系统输入工具栏及留空键区，未显示完整按键矩阵；虽然实际输入、可用区域、按钮触摸和系统 keyboard frame 断言通过，不能将它们宣称完整软件键盘已验。此前 SE 注册昵称截图显示完整键盘，不替代本轮密码状态。后续须在同专用设备恢复完整软件键盘并实际触摸字符、空白收起/再聚焦、长泰语与发送/删除动作。

其余保留：精确字体文件版本、背景/主按钮渐变停点、未暴露的圆角/阴影标注；必要密码/恢复状态无原稿，沿用现有规范，不能声称设计精确一致；iOS17.0、VoiceOver/系统复制粘贴专项、实体机延期。既有注册昵称系统蓝色焦点也不因本轮局部主题焦点实现而声称已修复。

## 可复验步骤

1. 在 `h5` 运行 `npm run build && npm run sync:ios`，再运行 `npx playwright test tests/account-removal.spec.ts tests/account-removal-runtime.spec.ts tests/account-removal-ui.spec.ts`；检查37项结果、几何和8组语言/宽度截图。
2. 使用 `WemuaAuthQA` 的 Debug `build-for-testing`；使用 `WemuanoneBed` Scheme 构建 Release App。实际 UI 使用现有测试 runner 指向最终 Release，不在 Release App 中开放测试后门。
3. **先只读确认当前可删除 QA 身份**。A/B/C 是依赖同一专用账号的三段：A 创建账号/照片草稿，B 只删除 A 已确认的身份，C 证明旧邮箱不存在并重新注册。当前 fixture 邮箱已被 C 重新注册；重新从 A 跑应在 H5 夹具换一个尚未存在的专用邮箱并重建测试 runner，不能覆盖旧账号、手改凭证或卸载 App 来取得空状态。
4. 正常产品黑盒：登录专用账号 → Me/Settings/Delete Account；逐一试 Keep、两个入口、密码错误与取消；英泰各查看完整四块说明及当前密码；正确最终确认后观察真实完成、杀进程、返回欢迎；验证旧账号不存在、其他账号可登录及同邮箱全新注册。
5. 继续补完整软件键盘、系统选字/复制粘贴、失败恢复的设备界面证据；这些未验项不能被编译、工具栏截图或浏览器缩短视口代替。用户暂不使用实体机的决定保持。

下一轮先收尾上述实际软件键盘门槛，再按现有阶段推进其他可执行 H3/P4/P6 业务；不回退原生业务、不提前标完整阶段完成。
