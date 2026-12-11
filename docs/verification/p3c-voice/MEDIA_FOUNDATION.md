# P3-C 受保护音频文件与现有资源通道

日期：2026-11-11。本批实施原生平台文件基础层，不实施麦克风采集、真实变声、Vue录音页面或语音发布。Voice入口继续明确未开放；本记录不关闭完整P3-C/H3/H2。

## 实现与兼容

`NativeMediaFiles.swift`沿用原Media目录、受保护原子写入和UUID文件身份，增加AAC音频。旧JPEG的无kind元数据继续解码为照片；旧文件不迁移、不改写。照片DTO保留id/width/height/bytes/mime，音频DTO仅增加duration（秒）、sampleRate、channels与audio/mp4，不导出owner、沙盒路径或账号秘密。

音频准备使用AVAudioFile读取实际编码、采样率、声道和帧数，并分块完整解码后确认AAC容器与实际字节。空文件、伪装JPEG、无效格式和资源越界拒绝；每块检查取消。函数可在非主actor调用，后续采集/处理协调器仍须显式调度后台工作，不能据nonisolated声称已自动异步。文件与元数据保存失败回滚；读取校验长度；当前账号未引用文件可重试释放，仍被引用或外来文件拒绝。

120秒、20MiB、最多双声道是原生资源安全上限，**不是**产品语音1–60秒规则。后者及附件互斥、草稿和发布仍由Vue实施，尚未因本批完成而开放。参考[Apple AVAudioFile](https://developer.apple.com/documentation/avfaudio/avaudiofile)及[帧长度](https://developer.apple.com/documentation/avfaudio/avaudiofile/length)。没有引入AVAudioPlayer或原生产品播放器。

`NativeStore.swift`将mediaID/rawMediaID/processedMediaID纳入现有文件引用及所有权边界。公开读取只认可photoMediaIDs或voice.mediaID，不能递归把原音当作公开资源。即使异常公开记录夹带原音/处理过程字段，其他账号DTO也移除这些私有引用；只有明确选用的音频可公开读取。格式异常的帖子数据保持原样交给既有业务校验，不静默转换为空列表或覆盖磁盘。

`H5ContainerController.swift`保留唯一wemua handler、原wemua-app://bundle源与同一scheme handler，增加严格UUID.m4a资源读取。请求后缀须与保护元数据类型一致，audio/mp4与image/jpeg分别返回；错误后缀或额外路径拒绝。所有请求重新检查实际账号访问，没有本地HTTP服务、第二业务库、外部地址、任意文件路径或新的播放Bridge。

media.inspect/release共用原方法，白名单仍9项。没有可供H5任意上传或自报时长的音频写入RPC；PreparedAudio只由原生实际文件验证构造，后续原生采集器复用。公开帖最终只保存所选文件，草稿原音/处理文件留私有区。

## 真实播放与生产策略

初版受保护路径已双机通过直接/Blob两种探针，但该批未加载生产CSP，不能当作生产Blob支持。最终测试使用实际App包中H5/index.html的原始CSP、外部同源probe.js、真实NativeStore和资源handler，在SE3/iOS17.5、17 Pro Max/iOS26.5验证受保护UUID.m4a的**直接同源播放**。

两台均实际读取9747字节AAC、audio/mp4、1.5秒时长，currentTime推进，暂停后稳定，跳转0.4秒后续播并ended，最终移除元素/src。错误jpg后缀与额外路径fetch被拒绝。生产CSP仍为media-src 'self'，没有为Blob探针放宽；后续Vue播放器使用同源路径。

测试配置仍仅为隔离传输问题关闭播放手势门槛，**不代表**实际录音页面的触摸播放、麦克风权限、后台中断或听感已通过。真实触摸和生产录音文件另验，不能从本批QA音频推导完整功能完成。

## 构建、交互与视觉

- [最终测试构建](media-privacy-final-test-build.log)、[Release构建](media-privacy-final-release-build.log)通过；[生产构建/资源审计](media-production-build.log)、[sync](media-sync-ios.log)通过。115个H5文件在dist/同步/Debug/Release一致，最终双机安装可执行文件与Release相同，Release不包含platform.json或探针资源。
- 原生最终双机各19/19：[SE](media-final-se-summary.json)、[Max](media-final-max-summary.json)。原15项加音频/旧JPEG兼容及回滚、账号/所选公开资源和冷读、受保护路径与MIME边界、异常业务结构不修复。初始18项及各构建批次保留，不累加为更多独立用例。
- [照片WebKit20项](media-photo-web/results.json)通过，包含四宽度英泰、旧照片发布/草稿/重试等。Vue产品源码未变，不把这20项加进旧359项声称新增379项。
- 实际系统选图→顺序/删除/冷启动/A-B→泰语发布→详情/查看器，Debug双机各1/1。该批之后又补私有DTO过滤与异常结构保护；最终Release另跑英泰照片详情/输入/收起/查看器/返回，双机各1/1。批次和源码差异分开登记，不把较早UI结果冒充最终全部流程重跑。
- 本批没有调整产品页面、字体、图片或CSS。已查看[本批截图](MEDIA_SCREENSHOTS.md)中的最终SE/Max详情及实际选图发布回归，视觉属于原页面回归，不是录音UI验收。Max完整软件键盘仍只有工具栏，沿用H2待补验项；SE完整键盘、安全区与紫色焦点正常。

机器结果/源码指纹/逐批设备信息与包核对见[media-foundation-results.json](media-foundation-results.json)。测试结束出现的WebKit进程撤销诊断、早期新actor警告修正及原PhotoPicker的Swift6捕获警告均保留；不宣称所有诊断为空。没有通过新增不适用entitlement掩盖日志。

## 数据影响与复测

本地业务文件仍schema1，账号/天气/Mind/目录/主发布草稿保留；原帖、原回复与已存在媒体字节保留。平台音频测试仅使用隔离临时目录；真实选图QA每台新增1条照片帖，回复草稿/导航/会话/语言按实际UI操作变化。没有向真实账号注入测试录音或新音频业务字段。私有基线在工程外/tmp/wemua-p3c-media-before，凭证不入仓库。

1. 构建WemuaAuthQA，仅运行WemuaStoreTests，核对19项和protected-media JSON附件；测试fixture由h5/tests/fixtures提供，禁止打入生产包。
2. h5执行npm run build、npm run sync:ios；照片专项运行photos-business.spec.ts及photos-ui.spec.ts，保存结果后再运行其他专项。
3. 专用SE/Max保留安装升级，实际系统选图及照片发布、A/B/杀进程恢复；英泰详情、键盘、查看器和返回。不能卸载或触碰其他设备。
4. 核对同一JPEG旧元数据、旧账号与mediaID；外来/错误类型/私有原音不能被公开读取，公开所选文件可读取；异常业务数据不能静默清空。

## 下一项：采集及完成回执

基础层已就绪，继续实现唯一Bridge上的最小录音采集/暂停/恢复/停止/取消/状态、实际麦克风权限、后台/系统中断及原生完成回执。Vue继续拥有1–60秒有效性、互斥、选用、草稿及发布。计时必须来自实际采集时长，不用界面秒表假装录制。

完成回执只记录平台操作ID、owner、不透明draft上下文及已生成文件，用于原生完成但Vue提交前中断的恢复；不是第二份业务数据库。未确认回执所引用媒体必须计入GC保留集合，不能沿用24小时孤立导入清理而丢失有效片段。Vue落盘成功后才确认回执；账号/epoch隔离、取消后迟到结果、后台停止、异常退出文件可读性须实际验证。变声处理及录音UI仍独立实施，不以本批测试代替。
