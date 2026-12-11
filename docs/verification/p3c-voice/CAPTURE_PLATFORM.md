# P3-C：录音采集平台与完成回执

**后续平台子项已追加：** 同日`audio.process`实现真实离线变声，输入/输出共同保留并增加跨回执丢弃保护，见[变声记录](DISGUISE_PLATFORM.md)。下方35项和“DSP未实现”为本采集批次当时状态，不能覆盖新批次44项平台证据；产品Vue录音/试听与语音发布仍未实施。

2026-11-12。本批实现系统采集的原生边界、唯一 Bridge 契约及受保护完成回执。**Vue 录音/试听页面、变声、语音草稿和发布尚未实现，Voice 产品入口仍未开放。** 平台代码实现与系统麦克风实际验收分别登记，不关闭整个 P3-C/H3/H2。

用户已选择暂不登录蓝湖、暂不使用实体机。沿用本地原图、回退标注及切图；不再把这两项作为等待回复，不轮询登录。完整 Schema、精确字体版本、部分渐变参数和缺失切图保持缺口。未安装或操作任何实体机，iOS 17.0 边界未验。

## 职责和文件

- `NativeCaptureCoordinator.swift`：AVAudioRecorder 系统驱动，权限请求、暂停/恢复/停止、真实采集时长/电平、生命周期中断与异步音频验证。默认使用 AVAudioApplication 请求权限，AAC/24 kHz/单声道；平台资源上限 120 秒，不能替代 Vue 产品 1–60 秒规则。
- `NativeCaptureJournal.swift`：平台操作 ID、账号所有者、不透明上下文、状态与文件 ID 的受保护原子回执。每账号最多 32 个未决平台回执，避免无限文件增长。这里没有题库、草稿内容、选用/发布规则或第二份业务数据库。
- `NativeStore.swift`：回执引用纳入媒体保留集合；损坏回执时跳过 GC，避免误删。ack 只认可已经写入原业务 JSON 的文件引用；普通 media.release 不能抢先删除未决录音。
- `H5ContainerController.swift`：仍只有 `wemua` handler，增加四项平台方法，复用来源、主框架、账号、epoch、请求幂等和缓存保护。与系统照片选择互斥；未开放 H5 Web 麦克风权限。构造器的依赖注入只用于平台测试，默认仍为系统驱动与 App 包内 H5。
- `PhotoPickerCoordinator.swift`：仅增加只读忙状态，供系统能力互斥。
- `Info.plist`、英泰 `InfoPlist.strings`：增加麦克风用途说明；没有将模拟器夹具测试算作权限弹窗已验。
- `h5/src/services/bridge.ts`：不确定写入期间允许查询/取消平台录音，但不能据此解除业务写入保护；开始采集允许等待系统授权，其他动作保留普通超时。
- `h5/src/locales/{en,th}.json`：新增平台错误翻译，仍只有 Settings 语言入口。
- `docs/h5-migration/contracts.json`：原生白名单由 9 增至 13 项。业务方法仍在 BusinessRuntime。
- `WemuaStoreTests.swift`、`h5/tests/fixtures/platform.json`、`h5/tests/business.spec.ts`：新增平台边界/真实 handler 测试与前端不确定结果保护测试；夹具不会进入生产包。

完整源码指纹见 [source-hashes.json](capture/source-hashes.json)。生成的 H5 产物同步于原工程 `H5` 目录，不增 Web 数据库或另一条通信链路。

## 唯一 Bridge 和保存语义

`audio.capture` 支持 start/pause/resume/stop/recover；`audio.status` 返回当前账号平台回执；`audio.cancel` 取消未完成操作；`audio.receipt` 对已完成结果执行 ack/discard。所有 ID 为 UUID，文件 DTO 不返回所有者、绝对路径或凭证。

开始请求重复时绑定同一操作/账号/上下文/时长参数，不重复启动；取消后迟到授权、账号切换或失效 epoch 不启动旧录音。权限拒绝提供错误回执，允许显式清理。离开活跃状态、后台、系统中断、设备路由移除或媒体服务重置时停止并尝试完成，不能自动恢复采集。

停止先关闭录音文件，持久化 processing，再在后台实际解码/验证 AAC、保存受保护 Media 文件，最后持久化 ready。ready 写入失败回滚新文件且保留原始采集源，显式 recover 可重试；冷启动中断不擅自声称容器可播放。结果 DTO 使用实际解码时长，不能用界面计时冒充。

Vue 后续须先提交语音草稿，再 ack；ack 没有业务引用时失败。未确认文件不按普通孤立媒体 GC 删除。discard 不得删除业务仍引用的文件；同一回执重复清理可安全完成。缺失媒体返回 failed，不展示虚假的 ready 文件。

## 当前验证证据

- 生产构建、资源审计、sync:ios、Debug 测试构建和 Release 构建通过，见 [production-build.log](capture/production-build.log)、[sync-ios.log](capture/sync-ios.log)、[current-test-build.log](capture/current-test-build.log)、[release-build.log](capture/release-build.log)。
- 专用 SE3/iOS17.5 和 17 Pro Max/iOS26.5 各 **35/35** 平台测试通过、无跳过：[SE](capture/current-se-summary.json)、[Max](capture/current-max-summary.json)。这是 35 个独立用例，不能与早期 31/33 或上一阶段 19 项累加。
- 新增 16 项覆盖拒绝/取消/迟到回调、暂停/恢复/稳定结果、冷启动 GC、ack 前置、写入失败与恢复、缺失文件、账号隔离/切换、后台停止、损坏回执、参数/资源配额与实际 WK handler。
- 两台真实 WKWebView handler 经受信源发送 audio.capture/status/receipt 并拒绝外来账号；audio.cancel 另在协调器及前端保护测试验证。附件明确标记使用 **fixture recorder，非系统麦克风**。实际解码 1.5 秒 AAC；它能证明 handler/存储/资源链路，不能证明权限弹窗、系统采集、声音质量或产品触摸页面。
- WebKit 定向业务/照片测试 **28/28**，无跳过、重试或失败：[business-web.json](capture/business-web.json)。未将上一 H2 的 401 项旧结果称为本版重新运行。

最终实际 UI、包一致性、数据比对及截图以 [capture/README.md](capture/README.md) 为准。最初 UITest 路径缺失和随后依赖路径误装 Debug 的批次单独保留，不能宣称 Release 验收；未解决失败不能因后续通过而删除。

已有 PhotoPicker Swift 6 并发捕获警告、AppIntents 元数据跳过及 WebKit/RBS 诊断保留。没有新增 entitlement 掩盖诊断，没有据构建成功声称所有系统能力通过。

## 复测步骤与后续门槛

1. 以 WemuaAuthQA 构建，仅运行 WemuaStoreTests；检查 35 项及 actualWKRequest/foreignAccountRejected 附件。测试音频和录音驱动只在测试目标，不打入产品。
2. `h5` 执行 `npx playwright test tests/business.spec.ts tests/photos-business.spec.ts --workers=1`、`npm run build`、`npm run sync:ios`，随后构建 Release。
3. 专用 SE/Max 升级保留数据，实际登录→照片详情→输入/收键盘→查看器→返回→Settings 英泰切换→退出；核对安装可执行文件与 Release 一致。禁止卸载、改系统时间或操作其他设备。
4. 对比旧账号/凭证、天气、Mind Test、目录、发布草稿、帖子/回复及已有媒体字节。运行记录只保存布尔/计数差异，原账号数据和凭证备份留工程外。
5. 下一批为真实离线变声、Vue 录音/试听容器与播放器，再接主草稿/互斥/发布。实际系统授权、采集时长、1 秒和 60 秒边界、后台中断、恢复、失败/取消、触摸播放及听感必须另验；本批不提前关闭这些条件。生产播放器走同源音频，CSP 不为 Blob 探针放宽。

Apple 依据：[AVAudioRecorder](https://developer.apple.com/documentation/avfaudio/avaudiorecorder)、[record(forDuration:)](https://developer.apple.com/documentation/avfaudio/avaudiorecorder/record(forduration:))、[录音权限](https://developer.apple.com/documentation/avfaudio/avaudiosession/requestrecordpermission(_:))、[系统中断](https://developer.apple.com/documentation/avfaudio/avaudiosession/interruptionnotification)。这些 API 文档不代替实际设备证据。
