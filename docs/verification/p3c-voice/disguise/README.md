# 离线变声平台：验收记录

2026-11-12。实现及职责见[DISGUISE_PLATFORM.md](../DISGUISE_PLATFORM.md)，修改清单见[FILES.md](FILES.md)，最终机器证据见[results.json](results.json)。不是完整P3-C/H3/H2交付，产品录音页面尚未开放。

## 编译

生产构建/114项本地payload资源审计、sync:ios、最终Debug测试构建和Release通过：[build](actor-fixed-test-build.log)、[Release](actor-fixed-release-build.log)、[生产](production-build.log)、[同步](sync-ios.log)。新增只读预设的actor隔离警告已修正；既有PhotoPicker Swift6警告、AppIntents元数据跳过和WebKit/RBS诊断继续保留，不宣称控制台完全无诊断。

115份H5文件（114 payload加manifest）与前一采集批次逐字节一致，见[h5-unchanged-proof.json](h5-unchanged-proof.json)。所有生产、同步、构建包和最终安装副本/可执行文件核对以[bundle-check.json](bundle-check.json)为准。测试音频/JSON/probe不进入生产包。

## 平台和Web交互

- SE3/iOS17.5、17 Pro Max/iOS26.5，最终各 **44/44**，无失败或跳过：[SE](current-se-summary.json)、[Max](current-max-summary.json)。原35项加本批9项，不能将42/43/44或重复回归相加。
- 真实离线AAC解码测量：输入约438.82Hz，处理后349.41Hz，两者均1.5秒；输出RMS约0.084，源文件字节不变。不是改metadata或只改开关，测试实际读取处理后的PCM信号。
- 处理后的实际36975字节AAC经生产CSP和受保护同源路径加载；HTMLAudio实际推进、暂停、seek、ended并清理。账号B只能读取账号A明确公开的所选处理文件，不能读取原音。播放器探针关闭手势门槛只用于隔离通道，不能代替未来产品触摸播放/听感。
- 真实生产handler实际接收audio.process并返回处理结果；录音器为fixture driver，本批未实际请求系统麦克风或采集说话声音。
- 覆盖未知preset/错误类型/外来源、幂等、取消后迟到、源文件保留、冷恢复、ready保存失败重试与回滚、跨回执丢弃保护。取消不更改原音，失败不宣称新文件ready。
- WebKit业务/照片 **28/28**，无失败、跳过或重试：[business-web.json](business-web.json)。新增不确定写入期间禁止audio.process的断言，未扩大为虚假的全量UI测试计数。

## 实际UI和视觉

最终Release双机各 **1/1** 通过：[SE](release-ui-se-summary.json)、[Max](release-ui-max-summary.json)。两台最终安装可执行文件与Release相同；115份H5文件在所有构建/同步/安装副本一致且未含QA资源。两台业务JSON语义和全部原媒体字节均与本批前置备份一致，无新增生产媒体。

已实际查看最终双机英泰完整键盘、查看器和返回前详情截图：标题/返回避开系统状态区，紫色输入焦点单一，输入与发送在键盘之上，图片比例正常；返回保留来源及原草稿。英文用户草稿在泰语界面保持原文。既有日期单复数等文案和精确素材参数不因本批回归被宣称全部修复。

本批无Vue产品组件/CSS更改；实际Release回归与截图见[SCREENSHOTS.md](SCREENSHOTS.md)，其最终结果见results.json。流程为登录→照片详情→英泰完整键盘输入/收起→查看器/关闭→返回→Settings切换→退出，系统Reduce Motion开启。没有发送回复或发布。

录音/试听容器、变声开关和语音附件尚未接通，不能把上述截图称为录音UI还原。全套320/375/390/430布局测试未在本批重跑；H5字节未变，既有矩阵按原证据保留。完整Schema、字体版本、部分渐变/切图仍有缺口，用户已决定暂不登录蓝湖；实体设备暂不使用，iOS17.0边界未验。

## 数据与历史批次

本地业务仍为原schema1文件；新增字段只属于受保护的平台回执，原音/处理选用、业务有效性、草稿和发布由Vue后续实施。专用QA原账号及凭证、天气、目录、Mind Test、主草稿、帖子/回复和原媒体比对见[data-check.json](data-check.json)。私有原始备份留工程外/tmp/wemua-p3c-disguise-before；不导出凭证到文档。

初始42项、追加播放后的43项、补源文件引用保护后的44项均保留原日志；最终又修正纯常量隔离后运行current批次44项。前一实际SE Release回归使用隔离声明修正前的二进制，日志为pre-actor-release-ui-se.log，仅作为历史；最终以release-ui-se/max与可执行文件hash为准。

## 复测

1. 根目录以WemuaAuthQA Scheme build-for-testing，专用SE/Max仅运行WemuaStoreTests；检查44项以及current-*-attachments内信号/实际处理播放/Bridge附件。
2. h5执行 `npx playwright test tests/business.spec.ts tests/photos-business.spec.ts --workers=1`、`npm run build`、`npm run sync:ios`，再构建WemuanoneBed Scheme Release。
3. 使用/tmp/wemua-p3c-disguise-release-ui.xctestrun，仅运行 `WemuaAuthUITests/WemuaH5UITests/test06PhotoDetailKeyboardAndViewerEnglishThai`；UITargetAppPath和DependentProductPaths均须指向本轮Release，不能只改前者。
4. 新结果写入新的xcresult路径，保留历史。保留安装升级，禁止卸载/清数据/修改系统时间或操作其他设备。对比旧JSON和媒体字节，最终安装与Release须相同。

下一步接Vue录音/试听、真实系统权限/采集、1–60秒有效性、HTMLAudio触摸、开关选用、失败保持原选择、主草稿/语音发布及恢复；本批不提前关闭这些门槛。
