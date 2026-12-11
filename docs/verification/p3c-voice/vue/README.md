# Vue 语音产品流程：验收记录

2026-11-12。范围与实现见 [VUE_IMPLEMENTATION.md](../VUE_IMPLEMENTATION.md)，文件职责见 [FILES.md](FILES.md)。本批接通中央发布的 Voice，不代表完整 P3-C/H3/H2 或项目完成。

## 编译与产物

生产构建、类型检查、120 项本地 payload 资源审计及 sync:ios 通过：[生产日志](modal-production-build.log)、[同步日志](modal-sync-ios.log)。iOS 最终 [Debug 测试构建](denial-fixed-test-build.log) 和 [Release 构建](denial-fixed-release-build.log) 通过；后续仅加强 UI 测试可见性断言的 [测试构建](visible-feedback-test-build.log) 与 [QA恢复构建](cleanup-test-build.log) 单独保留，产品代码未再变化。

[包审计](bundle-check.json) 对照 dist、同步目录、Debug、Release 和两台实际安装副本，均为 121 文件（120 payload + manifest），H5 字节一致；安装可执行文件匹配 Release。生产包不含平台/语音夹具、测试音频或 xctest。唯一 wemua Bridge 保持 14 个系统/存储方法，普通产品业务由 BusinessRuntime 处理。

既有 PhotoPicker Swift 6 捕获警告及 AppIntents 元数据跳过仍有记录；WebKit/RBS/AX 与调试器诊断保留，未宣称零控制台诊断，也未加不适用 entitlement 掩盖它们。

## WebKit 交互

最终 [modal-web.json](modal-web.json) 为 **90/90**，无失败、跳过或 flaky。包含现有基础业务、照片/发布业务及 UI、语音业务、异步会话和 15 项语音 UI；具体分组以 JSON 为准。先前 35/41/54/57/64/65 等批次不能相加。Web 中采集/时钟来自明确的测试驱动，不代表系统录音成功。

覆盖：

- 1 秒与 60 秒资格，越界/伪造时长、错误类型、缺失/外来文件拒绝；实际文件由 media.inspect 校验。
- 语音独立发布、所选处理文件公开、原音不随帖子导出、稳定提交 ID、防重复与冷重读。
- 保存 ready 引用先于 ack；写入失败重试不重新录制；迟到授权/取消、不同草稿回执隔离。
- 开关失败保留原音，关闭后可回到原选择；照片/投票互斥确认与取消，候选未完成不发布。
- 采集设备/编码器开始失败重新获取采集；已完成文件保存失败继续恢复原回执。
- 320/375/390/430 × EN/TH，录音/暂停/预览/选用附件，短屏滚动、无水平溢出。
- 375×812 原稿锚点、44px 返回触摸区域、拖离按钮取消；弹窗期间底层开关不在可访问控件中。

## 原生平台与真实 Vue 集成

最终两台各 **48/48**，无失败/跳过：[SE](denial-fixed-platform-se-summary.json)、[Max](denial-fixed-platform-max-summary.json)。原 44 项新增输入不可用、授权后前台等待、生产 Vue 集成、采集准备错误；权限拒绝原用例另加强“回调时仍 inactive”断言。重复回归不累计测试数量。

其中生产 Vue 集成从空安装状态实际走 EULA→登录→发布→Voice→停止→真实离线变声→使用→发布；使用实际 WKWebView、唯一 Bridge、NativeStore、受保护文件和真实 DSP。录音输入是 fixture driver；DOM 激活不代替手指触摸。验证私有引用先保存再 ack、处理文件确实不同、帖子只含所选文件以及冷重读后的文件保留。附件保存在 `denial-fixed-platform-*-attachments/`，查对应 manifest 的 `product-Vue-voice-real-storage-fixture-input`。

现有实际 AAC 信号测量、生产 CSP 同源 HTMLAudio 进度/暂停/seek/ended 和账号 B 仅能读取选用文件的测试继续通过；测试音调和关闭手势门槛的传输探针不得称为产品讲话/触摸试听验收。

## 实际 Release UI

只使用专用 SE3/iOS17.5 与 17 Pro Max/iOS26.5；未安装/操作实体机。系统 Reduce Motion 读取为 1，两台安装的可执行文件和 H5 均匹配最终 Release，见包审计。

- 无输入设备：两台各 **1/1**，见 [SE](modal-noinput-se-summary.json)、[Max](modal-noinput-max-summary.json)。真实触摸启动后失败，无 Use recording，不生成有效附件；实际重试、返回、保留正文、丢弃未完成候选并退出。该批在权限拒绝检查顺序修正前运行；对应代码差异只影响拒绝分支，不能混称与最终二进制完全相同。
- 拒绝权限：英文和泰语、实际系统 Don't Allow/不允许、返回及清理，两台各 **1/1**。SE最终采用更强的“错误文案实际可见且在固定按钮上方”断言：[SE](visible-feedback-se-summary.json)；Max采用已完成且错误文案可见的 [Max](denial-fixed-ui-max-summary.json)。图像见 [SCREENSHOTS.md](SCREENSHOTS.md)。SE先前 `denial-fixed-ui-se` 虽完成业务流程，错误截图仍在首屏下方，不能作为其错误文案已展示的视觉证明。
- `visible-feedback-max` 是相同产品二进制的重复运行；XCTest反复每步等待约60秒动画空闲，主动中止且不计为通过。日志保留，包括取消时Xcode输出的诊断；不把它描述为已证实的产品崩溃。随后用独立 `test16ReturnToEnglishWelcomePreservingExistingDraft` 通过真实界面恢复英语欢迎页；清理场景不累加到产品验收数量。
- 这些 UI 场景通过真实页面操作测试账号登录及 Settings 英泰切换，测试后恢复英语和退出。没有发布模拟录音或生成虚假语音帖子。

实际 SE 宽 375、Max 宽 440；要求的 320/375/390/430 为 WebKit 矩阵，不将浏览器尺寸称为对应实体/模拟器硬件尺寸。录音页内部滚动，初始 SE 首屏无法同时容纳整张设置卡时保留可滚动内容；顶部返回与固定底部按钮不随内容进入系统区域。

## 数据影响

[data-check.json](data-check.json)：两台账号、凭证、天气、社区内容、Mind Test、目录、原发布字典及安装级语言/EULA 与本批前置备份语义完全一致；各 2 个账号。SE 原 12 个、Max 原 8 个媒体文件/元数据条目全部字节不变；无新增媒体，未决采集回执 0。原 schema 1 不变，没有重置账号、初始化收藏或新建 Web 数据库。

测试的发布成功只发生在临时 NativeStore 或 Web 测试平台；专用 QA 账号没有增加语音帖子。原始数据备份留工程外受限临时目录，不把密码散列、盐或其他账号私有记录导出到报告。系统麦克风权限测试后仅对这两台 Wemua App 恢复未决定状态，未重置设备或业务数据。

## 失败批次与剩余门槛

- `ui-initial.json` 记录未绑定 class 方法的失败，修正模板调用后通过；`ui-feedback-and-anchor.json` 的失败是测试文案预期写错，修正为现有本地化文案。
- 初版生产 Vue 集成错误使用不完整低层 legacy 导航夹具而失败；改为从生产 Vue 空安装 bootstrap/EULA/登录开始，最终两台通过。保留 `vue-platform-*` 及 `product-fixed-se` 记录。
- `actual-initial-se` 的原生本地页面加载失败保留；根因未证实。`actual-recovery-se` 是测试点击被 footer 遮挡；`actual-visible-se` 实际触发 Allow 后系统 0 通道到 AAC 转换失败。没有把真实录音成功用例替换为夹具通过。
- 早期 noinput 测试暴露采集开始失败被当作待恢复文件、同名继续编辑误选、在留白/键盘上拖动；分别修正产品错误分类、弹窗背景 inert 和真实触摸脚本。`modal-denial-*` 进一步暴露真实拒绝被误报中断，已修正检查顺序并加强平台回归。
- 完整 Schema、精确字体版本/渐变和 L69 灰色麦克风切图仍缺；真实讲话、60 秒自动停止、实际暂停/系统中断/冷恢复及产品触摸试听/听感尚未通过。宿主无音频输入，不能用平台夹具替代；实体机和 iOS17.0 边界继续未验。

下一步可在已授权范围推进独立 Vue 社交安全子项；真实采集成功保留硬件门槛。不提前标完整 P3-C/H3/H2 完成。

## 复测步骤

1. `h5` 执行 `npm run build`、`npm run sync:ios`。WebKit 定向执行 `npx playwright test business.spec.ts photos-business.spec.ts publishing-ui.spec.ts photos-ui.spec.ts voice-business.spec.ts voice-session.spec.ts voice-ui.spec.ts --workers=1`，注意 Playwright 文件正则会同时命中 publishing-business。
2. `WemuaAuthQA` build-for-testing，专用 SE/Max 分别只运行 `WemuaStoreTests`，检查 48 项和真实 Vue 集成附件。各测试使用独立临时文件夹。
3. Release 构建后 UI xctestrun 同时把 UITargetAppPath 和 DependentProductPaths 的目标 App 指向 Release，移除原生测试目标。只运行 `test14ActualUnavailableMicrophoneRetryCancelAndDraftPreservation` 或 `test15ActualMicrophonePermissionDenialAndDraftPreservation`。后者先对专用 QA 的 Wemua 执行 `simctl privacy <id> reset microphone <bundle>`，不能重置其他设备。
4. 在有实际音频输入的专用环境运行保留的 `test13ActualMicrophonePauseBackgroundRecoveryDisguiseAndVoicePublish`，实际录制/暂停/后台/杀进程/试听/变声/发布后再补证。当前环境预期无法通过，不能改成生成音频绕过。
5. 对照 [截图索引](SCREENSHOTS.md) 的同尺寸原稿与运行状态；最后比对原账号/媒体、schema、安装包及测试资源排除结果。
