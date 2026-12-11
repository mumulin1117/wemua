# P4-H 私信语音依赖验收

2026-11-16。承接[私信照片产品闭环](../../p4h-direct-photos/ui/README.md)，本批实现私信 AAC 的 Vue 编辑/候选/发送依赖与原生文件安全。唯一 BusinessRuntime、17项 wemua Bridge、原 schema1 JSON 和唯一删除清单保持。具体语义见 [契约](FOUNDATION.md)，文件与数据影响见 [CHANGES](CHANGES.md)。**私信录音产品入口、真实语音气泡与播放尚未开放，不标完整 P4-H/P4/H3/H2 完成。**

## 业务与安全

editor/候选/消息分别保存，文字与照片独立；版本、显式替换、同操作幂等、实际文件 proof 与失败保留均在 Vue。确认使用前校验1–60秒及采集/处理完成，先保存引用再ack；pending不能用旧原音伪装新采集完成。房间与私信共用回执转换校验，未复制原生产品规则。

已发送消息仅保存所选 voice{mediaID,duration,disguise}；原音、处理音轨及编辑状态仅发送者私有。NativeStore只授予已登录参与者读取已保存所选 AAC，不加入公开动态/房间白名单；接收方不能inspect/release发送者文件，第三方/匿名/仅验证凭证不授权。新写入限制发送者、实际文件所有权/类型、时长元数据一致性与不可变历史。

原始/所选/编辑器引用复用GC与NativeCaptureJournal保留。删除沿唯一H5归属清单清理本人创作与文件、失效会话候选/editor；主JSON及迁移备份同规则，保留对方创作、原音、其他附件及无关会话，实际删除后仍可读取对方保存历史。未引入Web数据库、HTTP服务、第二Bridge或真实通信。

## 编译与交互证据

- 最终 production resources/typecheck/build/产物校验、sync:ios、普通Release和QA Release测试构建通过；日志在本目录h5-build/h5-sync/release-build/native-final-build/native-fixture-final-build.log。
- 最终全量Web **779/779**，0失败/跳过/flaky，见 web-full-779-final.json。新增15项业务及2项英泰类型回退/摘要；既有认证、天气、动态、目录/Mind Test、发布、房间与安全回归继续覆盖。首轮55项定向通过；首次779全量在随后origin ID占用强化/共用editor形状整理前通过，另保留为web-full-779-before-ID-hardening.json，不冒充最终源码。
- 所选原生双机各 **142/142**（8项新增，0失败/跳过），明确排除两个已有定位门槛用例；不称144项全过。平台每次使用临时保护目录，实际App数据不参与注入。
- 最后只加强测试夹具：对方原音/所选文件使用两个不同AAC，并增加删除后仍可读取对方和无关会话附件；当前Vue探针pending旧原音改为与新ready回执不同的真实文件。双机两项定向补验各 **2/2**，见se/max-platform-fixture-final-summary.json。生产代码/产物没有变化，不将这两项再加成144个独立测试。
- 当前Vue→唯一Bridge→生产CSP/资源origin的17个结果标志每台全部为true，见 [SE](platform-artifacts/se-final-current-runtime.json)、[Max](platform-artifacts/max-final-current-runtime.json)。涵盖真实AAC读取/HTMLAudio元数据解码、冷editor、ready回执与ack、原操作使用/发送、文字保留、B仅所选文件、原音/候选私有、C拒绝及语言ID稳定。

探针使用真实AAC**测试文件**和明确构造的ready平台回执；没有启动实际系统麦克风或私信产品录音UI。本批所选文件与原音来自独立AAC夹具，不把它们称为本批真实变声生成或听感验收。既有DSP平台测试继续独立保留；HTMLAudio元数据解码也不等于实际播放、扬声器/耳机听感或系统采集通过。

首个新测试构建因测试把单ID release API传成数组失败，修正测试参数后通过，没有改动产品保护。首次typecheck两个可选selection窄化错误已修正；失败日志保留。Native运行中既有WebKit RBS/进程终止诊断保留，未添加私有系统entitlement。

## 数据与最终安装

[只读审计](bundle-data-check.json)检查212个dist/同步/普通Release/实际已装文件一致，可执行文件也一致；普通Release已在两台专用模拟器无参数正常启动，最终EN/退出登录。原4/6账号、每台19条房间消息与5条私信、18/14个保护文件全部保留，**整份主JSON/备份/媒体/回执与本批前逐字节相同**。未新增实际语音消息、音频文件、候选或账号。

该基线在上一照片批次天气顺序修正之后采集；不抹除或改写此前已经披露的顺序历史。原始含凭证基线只留/tmp下0700目录，未导出到仓库，审计文件仅含摘要/计数。

普通Release欢迎截图仅证明当前普通启动，不冒充私信录音/语音气泡产品图。受保护临时WK探针以JSON附件留证；本批不提供伪造产品录音截图。

## 设计核对与缺口

重新查询86张目录，查看L26/L59/L69/L77/L78/L79原图及42/41/62/56/60/56层回退标注，全部完整DDS仍因权限不可用。L77初始、L69/L78录音中、L79试听复用同一录音器；L59用于已选语音表现，不另建页面。L78同名切图返回另一个imageID，即使精确detailDetach仍错配，已明确拒绝作为L78素材依据。见 [设计核对](design/review.json)与[精确链接尝试](design/L78-targeted-slices.json)。本地Voice*/MomentMicrophone保留真实可追溯PNG，本批没有生成替代图标/整页图片页面。

完整字体版本/根渐变/专用glyph与精确参数继续缺失。用户暂不登录蓝湖、暂不使用实体机，不重复请求授权。未进行本批私信录音页面的320/375/390/430、键盘、触摸、Reduce Motion或视觉验收；既有Web页面回归不能代替它。

## 下一批与复验

先把RoomVoiceComposer与现有VoiceRecorder按目标复用，接私信麦克风、独立editor/候选、保留/丢弃、试听/重录/变声和明确发送；再接真实VoiceNote、摘要与可见已读。处理输入草稿flush、页面离开/取消、权限拒绝、账号切换与冷恢复，使用本批同一服务和文件通道，不直接公开房间音频。

复验时在h5执行build、sync:ios、direct-voices-business/direct-photos-business/direct-messages-business/room-voices-business及全量测试；按generate-direct-voice-probe.mjs重生H5-owned当前探针。构建WemuaAuthQA后只选WemuaStoreTests，明确排除 testLocationSystemMapSearchReverseUseActualProviderAndLeaveBusinessUntouched、testLocationActualSimulatorOneShotWithExplicitSetup。检查142项及末次2项的独立版本/输出，再普通Release安装专用SE/Max并执行verify-private-voice-qa.py。脚本只读，不能用来重置、恢复或写入用户数据。

既有Max完整软件键盘/间歇标题与本地页面启动失败、实际麦克风/60秒/中断/听感、地点正结果、Thai IME、iOS17.0、实体机及辅助功能门槛继续独立保留。只关闭本依赖层有证据的子项。
