# P4-E：Vue群聊录音、试听、确认与语音展示

2026-11-13，接续[附件/文件依赖](../foundation/README.md)。本批已接产品页面与录音editor；最后固定版本的验证、产物和原数据审计在本目录分项记录。**不标完整P4-E/P4/H3/H2或项目完成。** 用户暂不登录蓝湖、不使用实体机的决定继续有效。

## 实现与边界

- RoomChatPage麦克风和私有候选继续入口接RoomVoiceComposer，复用原VoiceRecorder、VoiceSession及HTMLAudio。录音/暂停/试听/变声/重录、确认附件、保留/丢弃、明确加入/发送、消息气泡和L1真实摘要均由Vue拥有。使用现有本地图片/字体/图标，语言仅EN/TH、入口仅Settings。
- `roomChatByAccount[userID].voiceEditors[roomID]={id,revision,editor}`与已确认voiceSelections、文字/其他附件及主发布草稿独立。保存操作ID和实际私有文件，先落盘后ack；useEditor从业务服务当前editor派生附件，不相信页面自报结果；有当前未决原生回执时不能确认。capture/process回执仍在既有受保护平台日志，不是新业务库。
- BusinessRuntime新四方法`chat.voice.openEditor/saveEditor/useEditor/discardEditor`只属于Vue。使用原media.inspect、audio.status/cancel/receipt及storage.commit，不增17项Bridge、不恢复原生业务。原wemua-state-v1.json/schema1和唯一删除归属清单继续使用。pending→ready必须有同context/capture的真实原生ready回执，且新rawMediaID与回执文件相符；不能用旧原音或删除操作ID绕过。确认同时检查该context下全部未决回执。
- 录音editor加可选capturePending，开始重录先保存true，真实ready保存后才false。旧原音可保留作取消恢复，但不能被当成新录音完成。selectedVoice和服务层都拒绝未完成状态；只要房间editor还在，原已确认附件也不能发送。原发布复用同一修正，没有另写一套录音规则。
- editor写入按本地队列串行，用当前revision提交，防止开始保存尚未回执就取消引发旧revision覆盖。不确定写入必须先bootstrap对账，不能盲目继续。候选失败保留原音/旧选择，ready保存失败重试同文件，采集启动失败重新获取。
- 关闭保留有意义进度；取消无内容的录音会移除空editor。明确丢弃先停止生产者/处理回执，再原子清私有claim；文件释放尊重其他引用，失败由既有GC保留处理，不承诺未实际完成的立即删字节。原附件与其他文字/照片/表情/位置不被误清。
- 正文草稿先保存才进入录音；入口等待时busy/禁用并支持取消，取消不清文字，也不会在迟到保存后打开录音器。发送明确确认首次加入，同submissionID原子幂等，不提前清输入或显示成功。未知结果按相同ID重新读取；新选择不被旧成功请求清掉。公开消息只含所选mediaID/duration/disguise，原音/未选文件/editor不公开；拉黑折叠不显示音频/身份。
- VoiceNote使用实际HTMLAudio事件控制播放与失败重试，其他播放开始、后台、禁用或离页暂停。对话/摘要读同一消息ID，收藏、钱包、天气、关注等数据不变。没有真实通信/AI/支付。

本批**没有生产Swift修改**；NativeStore/采集/DSP/资源权限延续前批边界，只新增测试Swift。编辑器私有引用沿既有递归GC和删除清单处理，不添加另一套文件拥有者规则。

## 设计与适配

已复看缓存L53/L74及L59/L69/L77/L78/L79原图与既有切图记录。L53提供房间麦克风入口，L77/L78/L69/L79复用共用录音状态；L59提供语音卡基础。群聊确认/进度页是必要状态，沿现有确认弹层；**没有取得单独群聊录音/气泡的精确原稿，不宣称这些必要状态是蓝湖新增原稿。**

375×812共用录音逻辑尺寸保留：圆钮148、波形285×48、设置卡/按钮/标题沿P3-C既有测量。SE内部滚动保留全部控件，SafeArea/100dvh和原生单次键盘区域保持；确认区在小屏可纵向滚动，不删图/文案/操作。输入框保留编辑能力，普通内容沿既有选择/拖拽拦截，动作复用完整pointer生命周期的TouchButton。

新视觉修正：语音卡标题在聊天容器内明确保留L59共用14px/21px，防止作者文本12px样式污染；公开音频使用Tap to listen，草稿保留ready。SE新增内部错误反馈滚动，保留全部控件并检查实际几何可见性；不是只依赖AX存在。恢复的61秒原生安全片段明确提示1–60秒资格，禁用使用但保留重录/丢弃。弹层隔离覆盖底层房间及外层Tab。Room/Group保存切换时禁用，避免快速点击在导航busy期间被忽略；未改其持久化结果。

精确字体版本、完整Schema、渐变/阴影、L69灰色麦克风独立素材和群聊专用状态标注继续保留缺口，不用登录失败重复索取用户。Web截图是实际渲染加明确夹具输入，Native产品集成使用临时Store/测试录音器；都不冒充实际系统讲话。

## 验证口径与历史失败

Web覆盖320/375/390/430×EN/TH、独立文字、候选不加入/发送、真实metadata校验、ready保存/确认/发送失败、取消保存竞态、权限拒绝、冷视图重读、摘要及普通发布回归。Web冷视图不冒充实际杀进程；实际冷恢复另用专用设备触摸验证。

原生只选择WemuaStoreTests，显式排除`testLocationSystemMapSearchReverseUseActualProviderAndLeaveBusinessUntouched`（既有系统正结果失败）和`testLocationActualSimulatorOneShotWithExplicitSetup`（本批未配置单次定位环境）。这两项没有被删除或计作通过。QA录音器输出真实可解码AAC，原生DSP和HTMLAudio实际执行，但录音器输入不是系统麦克风。

必须保留这些先前失败：

1. Web首轮18通过/8失败是新增字段键排序断言错误；次轮44通过/4失败是测试猜测泰语摘要，实际已用locales的voice.note。测试已更正，未改变翻译来迎合断言。
2. 中间全量655通过/1失败为既有en poll回复布局入口未出现；该运行跨构建变更，原因未证实，原JSON保留，不把它写成产品已修根因或完整通过。后续固定产物结果另报，不覆盖它；先前trace已被后续Playwright覆盖，不声称仍有该trace。
3. 新Native产品首轮缺房间渲染等待；后轮SE在reload仍旧文档时点击Continue、Max在Room/Group切换未落定时找卡片。补新文档标记/状态等待，并给真实切换按钮busy禁用；原失败日志保留。
4. 首轮实际触摸SE丢弃后按钮已为Close，测试仍找Keep；Max一次冷恢复Continue点击未进入录音页。SE期望已修正，Max失败**仍未解释**。之后双机完整触摸已各通过一次（第二批），不能据此宣称偶发原因完全解决；最后固定版再次验证也单独记录。
5. AX通过后的SE旧拒绝截图实际看不到反馈，人工核图发现并修正内部滚动；旧图保留于`before-error-reveal`，新Web与实际触摸检查错误位于导航/主操作之间。测试Swift几何查询曾有类型推断/查询API编译错误，已修正；不以测试无法编译的批次记作运行通过。

## 当前固定版本结果

本次最终运行固定138个源/测试输入文件，运行后hash无漂移；文档更新后另记完整source-hashes。各轮存在重叠，数字不能相加成为用例总数。

- **编译/产物通过**：H5 resources/typecheck/生产构建/verify-dist/sync:ios；普通Release及QA test build均成功。201文件（200载荷+清单）dist、同步目录、普通Release与两台最终安装逐字节相同，普通可执行文件也相同。见`h5-build.log`、`h5-sync.log`、`native-build.log`、`release-build.log`及`bundle-data-check.json`。
- **Web交互通过**：最终完整661/661、0失败/跳过/重试漂移；相关范围60/60。见`web-delivery-661.json`、`web-targeted-60.json`。320/375/390/430×EN/TH截图40张，另有SE375×667错误反馈专项1张；不是系统键盘或真实麦克风验收。
- **原生集成分项通过**：`se/max-delivery-platform-summary.json`各110/110；共发现112项，只选择110项，上文两个定位用例明确排除，未计通过。包含实际生产Vue→同Bridge→临时保护文件→真实原生DSP/HTMLAudio→冷文件读取；测试录音器AAC输入，不是系统采集。RV01–RV07各7张和安全JSON见对应附件清单。
- **实际系统触摸专项通过**：`se/max-delivery-touch-summary.json`各1/1；真实授权拒绝、反馈几何可见、保留、terminate/launch、同房间继续、丢弃、EN/TH及系统Reduce Motion。RUI各9张。最终人工核查SE泰语与Max英文拒绝图，错误、Retry及底部按钮可见。未发送实际QA消息。
- **原数据审计通过**：SE4/Max6账号，各19条房间消息，原Media目录14/10文件（包含sidecar，不等于14/10张照片）逐字节不变，Capture仍0。除QA A导航外全部业务域及其他账号导航与本批前相同；没有音频私有字段进入导航。最后均EN、退出登录、仅本App麦克风授权恢复未决定，已装普通生产Release；未卸载/清除其他设备数据。
- **视觉分项核对，未关闭精确还原**：共享本地素材、375×812对应锚点、双机安全区/长泰语/反馈可达已查；时间/变声开关按实际状态不同。全Schema/字体版本/渐变/阴影/独立灰麦克风和群聊专用状态仍缺，见SCREENSHOTS。四个最终日志所查约束/ResizeObserver/horizontal-overflow模式均0；仍有系统MapKit资源/地理内存、WebKit RBS与退出服务警告，不能声称控制台零警告。

历史结果保留，最终批次用delivery命名，不用旧frozen/verified批次冒充当前源。实际麦克风、实体机、iOS17.0边界、泰语IME/旧键盘、系统地点正结果及Max早期偶发入口失败仍单独登记。

## 下一步

先复核上述Max偶发冷恢复入口，再补独立的播放/重录/中断恢复产品触摸，能取得输入设备时验证真实讲话、暂停/恢复、60秒自动停止及听感。位置正结果等外部缺口继续登记，后续私信/资料关注/互关本地通话等P4剩余范围按既定计划分批推进，不将本批群聊语音当作完整P4完成。

## 可重复执行的验收

1. 在`h5`运行`npm run build`、`npm run sync:ios`；资源校验为构建的一部分。定向运行`npm test -- tests/room-voice-ui.spec.ts tests/room-voices-business.spec.ts tests/voice-session.spec.ts tests/voice-ui.spec.ts tests/voice-business.spec.ts`，再全量`npm test`。仅测试夹具提供录音输入、失败及61秒数据，生产代码无测试数据捷径。
2. Release `build-for-testing`使用`WemuaAuthQA`、`CODE_SIGNING_ALLOWED=NO ENABLE_TESTABILITY=YES ONLY_ACTIVE_ARCH=YES`；仅专用SE/Max执行WemuaStoreTests，并显式排除上文两个定位用例，不能称全部原生用例通过。
3. 系统触摸用`test41RoomVoiceRealPermissionRefusalKeepColdDiscardEnglishThai`。只重置本App在该专用设备的麦克风权限：登录既有QA A→Room7→麦克风→系统拒绝→反馈/Retry可见→保留→terminate/launch→继续→丢弃；EN/TH均执行、实际开启并恢复系统Reduce Motion。无实际消息发送、不创建账号。
4. 具备音频输入设备后另验系统允许/讲话、试听听感、暂停/恢复、60秒自动结束、来电/后台中断与杀进程后试听；这部分目前未通过，不使用测试AAC代替。
5. 普通`WemuanoneBed` Release重建并安装回同两台专用设备，不卸载/清数据。运行`h5/scripts/verify-room-voice-ui-qa.py --release-app <普通Release.app> --output docs/verification/p4e-room-voice/ui/bundle-data-check.json`，核对原业务域/媒体、其他账号导航以及dist/同步/Release/安装文件和可执行文件一致。受保护原始基线留在`/tmp/wemua-p4e-ui-before`，不入库、不恢复覆盖用户数据；没有这份基线时不能声称重跑了“原数据不变”审计。

图像对照见[SCREENSHOTS.md](SCREENSHOTS.md)，代码归属见[CHANGES.md](CHANGES.md)。
