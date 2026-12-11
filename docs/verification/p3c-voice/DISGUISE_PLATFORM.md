# P3-C：实际离线变声平台

2026-11-12。本批在既有采集/媒体边界追加离线 DSP；不新增原生业务页面，不接真实后端。**Vue录音/试听、开关选用、语音主草稿和发布仍待下一批，产品Voice入口尚未开放。** 原生系统麦克风、实体权限和听感未因本批完成；不得把测试音调当作实际讲话验收。

## 实现与职责

`NativeVoiceProcessor.swift`使用 AVAudioEngine 的 offline manual rendering、AVAudioUnitTimePitch 和 AAC 编码生成独立文件。固定预设 `weather-low-v1` 为 -400 cents、rate 1、overlap 8；这是本地实现参数，蓝湖未提供声音参数，也不代表匿名保证。只允许白名单预设，不接受Web传入任意路径、音频字节或自报时长。

处理前、处理后均经 NativeMediaFiles 实际 AAC 解码校验；按小块渲染、检查取消，渲染无进展有上限。原音不覆盖，失败/取消清理当前输出，保护文件已关闭并验证后才供后续保存。保持实际时长；120秒/20MiB/双声道仅是平台资源上限，Vue产品仍须落实1–60秒。

AAC系统编码、原生媒体文件保护需要iOS API；选用哪个文件、附件互斥、草稿、发布、开关和播放器界面仍属于Vue，不在Swift复制业务规则。生产CSP继续只允许同源音频，未放宽Blob、Web麦克风、远程媒体或导航。

## 同一Bridge与回执

唯一 `wemua` handler 追加 `audio.process`，总计14项原生方法。请求为 `{captureID,contextID,sourceMediaID,preset}`，操作ID/上下文/源文件为UUID；结果沿用原采集DTO。现有 `audio.status` 查询、`audio.cancel` 取消、`audio.capture action:recover` 恢复、`audio.receipt ack/discard` 处理完成结果；没有新的通信方式或业务数据库。

相同操作ID绑定相同账号、上下文、原音与预设；重复请求返回同一结果，冲突拒绝。源文件须是当前账号拥有的实际音频；照片、外来账号、缺失文件及未知预设在启动前拒绝。处理和系统选图/录音互斥；异步结果仍受当前账号/epoch保护。

`NativeCaptureJournal`只追加可选sourceMediaID/preset；旧录音回执缺失字段仍可读取。未决回执同时保留输入/输出媒体，冷启动GC和普通media.release不得删除。**丢弃另一回执也不能删除本次处理仍引用的原音**：先检查业务引用和其他回执，再释放自身结果。存在引用时明确失败，不假装已删除。

完成ready写入失败，回滚新Media文件，保留原音并允许显式recover；成功后也须Vue业务引用落盘才ack。关闭/取消不能替用户切换草稿、选中处理文件或发布。私有原音不会随所选公开文件开放给其他账号。

## 验证依据和限制

SE首批42项通过，其中实际信号测试将1.5秒440Hz AAC解码测得约438.82Hz，变声后约349.41Hz；输出仍1.5秒，RMS约0.084且源字节相同。这证明实际处理而非只改开关/文件名；不是语音可懂度、身份隐藏或真实麦克风测试。输入、预设标识和期望测量值由 `h5/tests/fixtures/platform.json` 提供，Swift测试不另存业务题库/测试账号。

随后追加实际处理文件的生产CSP/同源资源播放、外来账号仅访问公开所选音频测试，双机各43项通过。再补跨回执原音保留保护和回归；最终版本的计数、日志、产物与数据核对以 [disguise/README.md](disguise/README.md) 和 [results.json](disguise/results.json) 为准。批次不累加为更多独立用例。

早期构建对后台测试读取预设常量产生新的actor隔离警告，已将只读字符串明确标记nonisolated并重新构建/回归；不以关闭警告代替修正。既有PhotoPicker Swift6捕获警告、AppIntents元数据跳过和WebKit/RBS诊断继续保留，未添加不适用entitlement掩盖。

实际WKWebView通过生产handler发送audio.process并读取真实处理结果；处理音频还需实际HTMLAudio加载、时间推进、暂停、跳转、结束和释放。测试配置关闭播放手势门槛只为隔离传输，不能替代未来Vue按钮触摸播放。录音器仍为平台夹具，不计系统麦克风授权/采集通过。

本批无Vue产品组件/CSS调整。现有英泰照片详情/完整键盘/查看器属于回归证据，不能作为尚未实现录音页面的视觉还原证明。用户已选择暂不登录蓝湖、暂不使用实体机；完整Schema、字体/渐变及切图缺口保持，iOS17.0边界未验。

## 修改文件与复测

- `NativeVoiceProcessor.swift`：真实离线DSP、编码、取消和输出清理。
- `NativeMediaFiles.swift`：只在原生内部返回经过所有权/类型检查的源音频URL，不导出沙盒路径。
- `NativeCaptureJournal.swift`：向后兼容的处理来源/预设以及输入文件保留。
- `NativeCaptureCoordinator.swift`：处理幂等、恢复/错误及跨回执引用保护。
- `H5ContainerController.swift`：同handler处理白名单、账号/epoch与系统能力互斥。
- `WemuaStoreTests.swift`：真实信号、取消/回滚/隔离、冷恢复、生产CSP播放与真实Bridge验证。
- `h5/tests/fixtures/platform.json`：平台测试音频/预设/信号阈值；不进生产。
- `h5/tests/business.spec.ts`：不确定业务写入时也禁止启动音频处理，状态/取消不解除业务写入保护。
- `docs/h5-migration/contracts.json`及进度文档：记录新方法、实现边界及尚未完成的产品流程。

1. 使用WemuaAuthQA构建并运行WemuaStoreTests，核对实际解码信号JSON、真实handler结果和processed-public-selection附件；测试源/输出为测试音调，不是用户语音。
2. h5运行定向business.spec.ts/photos-business.spec.ts，再生产构建、资源校验与sync:ios；构建实际Release，核对安装的可执行文件和115份H5文件。
3. 专用SE/Max保留安装升级，回归英泰登录、照片详情输入/收起键盘、查看器与返回、Settings及退出。两台开启Reduce Motion；不卸载、不重置、不改其他设备或系统时间。
4. 原JSON账号/凭证、天气/Mind/目录/主草稿/帖子/回复及原媒体字节须保留。平台临时目录的处理输出不能写入实际用户业务文件。

Apple依据：[offline processing](https://developer.apple.com/documentation/avfaudio/performing-offline-audio-processing)、[renderOffline](https://developer.apple.com/documentation/avfaudio/avaudioengine/renderoffline(_:to:))、[AVAudioUnitTimePitch](https://developer.apple.com/documentation/avfaudio/avaudiounittimepitch)。API文档不替代本项目实际测试。

下一批接Vue共用录音/试听容器：真实采集时长、1–60秒有效性、所选文件HTMLAudio触摸播放、开关失败保留原选择、重录/移除/确认、回执到主草稿的原子承接。完整P3-C/H3/H2仍未完成。
