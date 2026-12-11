# P4-E 群聊语音：候选、发送和文件边界依赖

**同日Vue产品后续：** 录音editor、同context回执保护、共享录音/试听、明确确认发送与真实气泡/摘要已接通，后续证据见[UI记录](../ui/README.md)。本文件数字和“尚未开放”只描述本依赖批次；不将测试录音器当作真实麦克风或关闭完整阶段。

2026-11-13。接续既有P3-C录音平台与P4房间媒体，先完成可独立验收的业务/文件边界。**本批未开放房间麦克风、录音编辑、语音气泡或消息摘要；不是完整P4-E/P4/H3/H2完成。** 用户暂不登录蓝湖、暂不使用实体机的决定继续有效。

## 本批行为

- Vue `BusinessRuntime` 新增 `chat.voice.select/send/discard`，不是新增Bridge方法。仍同一17项 `wemua` handler、schema1和 `wemua-state-v1.json`，没有Web数据库、网页录音或第二套业务服务。
- 每账号/roomID可保存一份**已确认附件候选**：`voiceSelections[roomID]={submissionID,voice:{rawMediaID,processedMediaID?,mediaID,duration,disguise}}`。未操作时不初始化字段，不改变已有账号、演示目录或消息。此字段不是尚待接通的房间录音编辑器/采集进度。
- select严格校验参数与VoiceAttachment、稳定UUID、1–60秒、所选文件与变声开关关系；经真实 `media.inspect` 校验所有原音/处理文件的归属、AAC、实际时长/字节/采样率/声道后才提交。send再次检查文件，不能仅依赖按钮。`audioProof.ts`与原发布共用实际元数据校验，原发布资格结果保持不变。
- 替换须新submissionID并携带当前 `replacesSubmissionID`；同ID不同内容拒绝，失败保留旧候选。明确discard只移除对应候选；文件缺失仍可丢弃，失败不清空。关闭/普通取消不当作discard。
- 首次发送明确确认加入；成员、语音消息及该候选清理在同一原子提交完成。写入失败不出现成功状态；同ID同公开内容重试返回原消息，不重复加入/发送，也不清除后选的新候选。已成功回执只比较三字段公开内容，不收养重试中夹带的私有引用。
- 公开 `kind=voice` 消息仅含 `voice={mediaID,duration,disguise}`，以及共用id/roomID/authorID/createdAt。原音、未选处理文件、capture/process ID及editor不公开。文字、照片、表情和位置候选独立；语音发送只清本候选，ID与其他附件/房间双向互斥。
- A/B私有投影、EN/TH稳定ID、拉黑折叠沿用现有规则；隐藏消息剔除voice、作者名和头像，不进入可见未读。损坏候选/消息明确loadFailed并保留原数据，不静默重建。

## 最小原生改动

`NativeStore.swift`只增加类型白名单和文件访问保护：

- 公开voice精确投影三字段；duration必须有限数值，不能用Bool/嵌套对象；disguise必须实际JSON Bool。原生120秒仍是资源安全上限，1–60秒产品资格由Vue拥有。
- 只有voice-kind消息明确选用的实际AAC可获得公开读取授权；JPEG不能冒充语音，其他账号的私有/已公开文件不能被重新发布为当前账号的新所有物。首次演示表同样检查所有权与类型，不能用演示author绕过。
- 私有候选沿既有递归引用参与GC/释放保护，未新增引用仓库。删除使用同一H5归属清单，清本人原音/处理音/候选/公开消息、备份与他人已删消息已读引用，保留另一账号文件、消息、私有候选。
- 原未知私有字段可保留在受保护旧行中，公开投影不因此放行。没有添加原生加入、发送、时长产品规则或演示语音种子。

## 验证与范围

[完整Web 639/639](web-full-639.json)，0失败/跳过/重试；同源码单worker运行，包含既有认证、注册、天气、动态、房间、位置、发布、语音、安全、删除与多尺寸/触摸回归。此Web结果不当作实际iOS系统键盘/采集验收。

[定向Web 15/15](web-targeted-15.json)，0失败/跳过/重试：新增房间语音8项，原发布语音7项。覆盖冷Runtime重读、候选不加入/发送、独立附件、实际元数据/归属/格式/时长、1和60秒、显式替换/丢弃、写入失败/并发/旧请求、ID冲突、损坏数据、英泰、A/B、拉黑及删除。

- SE3 / iOS17.5 / 375pt：所选原生测试 [109/109](se-summary.json)，[原始日志](se.log)。
- Pro Max / iOS26.5 / **440pt**：所选原生测试 [109/109](max-summary.json)，[原始日志](max.log)。

本批新增7项（6项文件边界与1项实际Vue/Bridge集成），另102项相关原生回归。当前发现111项；命令显式排除 `testLocationSystemMapSearchReverseUseActualProviderAndLeaveBusinessUntouched`（此前实际正结果仍失败）及 `testLocationActualSimulatorOneShotWithExplicitSetup`（本批没有设置授权/模拟坐标）。没有删除断言，也没有称完整111项通过；这两项原门槛继续单独登记。未运行任何一次性向实际QA账号加入/发送/删除的产品UI用例。

### 实际 Vue → Bridge → 保护文件

`generate-room-voice-probe.mjs`从当前生产BusinessRuntime及bridgeCall构建测试IIFE，数据和脚本由h5/tests拥有；不是MemoryPlatform或复制规则。仅在XCTest临时Store/临时WK页面加载，沿生产CSP、H5ContainerController和同一handler运行：

1. select：真实inspect已解码QA AAC，存私有候选，新BusinessRuntime重新通过原生读取，消息数/成员不变。
2. send：未确认加入拒绝；确认后重复提交只一条公开消息，另选新候选后旧成功重试不清它；切泰语仍同ID/文件。
3. other：真实vault登录B，读不到A候选，只得所选三字段；拉黑后snapshot剔除音频及身份。原生直接读所选文件成功，读原音失败。

[SE结构化往返](se-Room-voice-actual-Vue-native-roundtrip.json)、[Max结构化往返](max-Room-voice-actual-Vue-native-roundtrip.json)。音频是明确标记的**测试AAC**，不是系统麦克风录制；本批两个不同文件不代表实际执行/验收了变声，真实离线DSP已有独立P3-C记录。新Runtime重读不等于产品杀进程与采集回执恢复。

[H5生产/资源](h5-build.log)、[sync](h5-sync.log)、[Release测试构建](native-build.log)、[普通生产Release](release-build.log)通过。测试构建ENABLE_TESTABILITY与普通生产构建分开，最后已装回普通Release。

## 数据与视觉

[产物/数据审计](bundle-data-check.json)：201个文件（200载荷+清单）在dist、同步资源、Release和双机安装逐项相同，可执行文件匹配普通Release。两台整份业务JSON与本批开始前完全相同，原媒体字节逐项不变：SE4账号/19消息/14媒体文件；Max6账号/19消息/10媒体文件；EN/已退出/schema1。所有测试写入和删除只在临时Store，原含凭证基线仅保存在工程外受保护路径，未进仓库或回写App。

[布局范围核对](layout-scope.json)：生产CSS与前一普通Release字节相同；已复看缓存L53/L74/L79原PNG并保留来源hash。蓝湖登录仍缺，未取得新fullSchema、精确字体/渐变/阴影参数或额外群聊录音状态稿。没有把共用发布录音图直接宣布为群聊原稿。

[双机当前启动截图及限制](SCREENSHOTS.md)仅证明普通Release实际启动，不作为群聊语音视觉验收。SE欢迎页截图是首屏，既有纵向内容在下方；不将首屏当作所有组件同时可见证据。没有新布局、键盘或语音触摸交付，不能用平台绿色代替320/375/390/430英泰、SafeArea/visualViewport和实际录音产品验收。

## 下一步

先补房间私有录音编辑状态与操作ID/回执对账，再接同一VoiceRecorder/HTMLAudio：录音→试听/变声→确认附件→保留/丢弃→明确加入/幂等发送→语音气泡与真实摘要。

- 房间editor须独立于主发布草稿、已有已确认附件、文字及其他附件；录制/处理未完成时，服务层禁止发送旧附件，不能仅禁用按钮。重录开始仍携带旧raw的共用VoiceSession行为必须先梳理，不能将旧文件误当成新录音完成。
- 先落盘私有文件引用再ack；ready保存失败恢复原回执，采集启动失败重新采集。离页/后台取消、已闭合文件及GC尊重现有规则，不能加新的Native业务方法。
- L53底部麦克风是入口依据；录制/试听复用L59/L69/L77/L78/L79必要状态，新增必要文案沿既有视觉且明确缺少精确群聊标注。
- 宿主无音频输入，真实讲话/暂停恢复/60秒停止/实际中断和听感仍待可用输入环境；不再重复请求用户已拒绝的实体机或蓝湖登录。可继续失败/拒绝、文件/业务、夹具集成和多尺寸UI等独立工作。
- 位置正结果、等待中真实取消、既有设备/辅助功能/键盘等未闭合项继续保留，不因推进语音改写旧记录。

复现：h5中 `npm run build` → `npm run sync:ios`；运行 `npx playwright test tests/room-voices-business.spec.ts tests/voice-business.spec.ts --workers=1`；根目录 `node h5/tests/fixtures/generate-room-voice-probe.mjs`，按[native-build.log](native-build.log)构建。复制xctestrun仅移除WemuaAuthUITests，再对本记录两UUID执行 `test-without-building -only-testing:WemuaStoreTests`，保留上述两项skip-testing。新增项也可只选 `testRoomVoice...` 六项与 `testInitialRoomVoiceDemoCannotGrantForeignAudioOrJPEG`。仅用专用模拟器，不清数据、不运行旧的一次性产品发送用例。
