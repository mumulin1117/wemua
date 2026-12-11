# P5-D1 StoreKit 安全基础：双尺寸17.5已验证，完整内购仍开放

2026-11-17。本批继续实际开发与验证，没有开放钱包购买页面或新增Bridge。上一批序列已完成4秒单次；本批不改该时序。首轮检查点保存在[历史记录](before-sdk-verification/README.md)，以下为当前结论。

## 实现与安全边界

- 7档商品使用用户确认的同一映射；NativeStoreKitFoundation从不可由Web修改的本地iap-products.json读取，金额不接受H5自报。Product.products和Product.purchase使用真实Apple SDK；本地测试的美元价格来自显式USD/USA夹具，不推定正式地区价格。
- 只有verified、当前App bundle、consumable、合法数量、购买所有权及原始appAccountToken一致的系统交易可构造到账能力。允许回调在另一个账号登录时仍归原账号，未知/缺失token不发放、不finish。
- NativeStore在同一次受保护原子写入中保存CoinCredit与交易摘要；保存失败不finish。SDK重放、冷NativeStore/unfinished恢复、删除账号中/删除后均分开处理。发现相同交易但商品或数量对应金额冲突时拒绝确认，不能假作已处理。
- 已撤销且尚未发放的交易只保存最小防重放摘要，不发Coins；落盘后才finish。冷启动后再收到该交易原本的verified旧回调也不能发放。已到账后的退款不会在此假装处理成功，当前仍抛出未决状态，等待退款产品规则与后续编排。
- nativePurchaseProtection只含version、receipts和retiredTokens，后两者为SHA256摘要到true的映射，不含邮箱、原账号UUID、JWS或金额。账号删除仍通过同一H5归属清单执行，主文件与迁移备份删除本人金融记录，保留最小摘要阻止重放与旧UUID重建；新UUID注册不受影响。
- 私有摘要不投影到Vue，H5不能提交/修改，即使空对象也拒绝。版本布尔值等损坏输入失败关闭。仍同一受保护JSON、schema1、20项唯一wemua Bridge，无第二数据库。
- 最后复查补齐UUID大小写保护：退休摘要先规范化UUID，新建账号只接受与Vue及appAccountToken一致的规范形式。旧ID的小写变体不能重建，新的小写ID也拒绝；新规范ID可正常创建。未重写既有账号ID或数据。

## 实际验证

- SE第3代/iOS17.5：最终4项内购专项通过，且纳入最终核心181/181。四项不与181相加。真实SDK读取七档displayPrice、七笔默认数量到账、重复回调、原子失败/unfinished/冷恢复、A到账/B登录不串号、删除前后、私有投影/伪造拒绝/旧UUID重建拒绝均通过。
- 同一SDK还实际验证读取失败及重试、userCancelled、Ask to Buy pending无发放、Transaction.updates批准后一次到账、拒绝无到账；真实SDK验签失败、quantity2、错误bundle/未知商品、冲突账目拒绝、到账前退款撤销及冷启动旧verified重放拒绝。
- 新增专用iPhone 15 Pro Max/iOS17.5，UDID 7FFAAE90-E053-4A88-A6F1-BA6D8556BD40，实际430×932，当前同一核心181/181通过，含以上4项真实SDK场景及原抽卡/四片完成动画等实际WK渲染。[核心日志](native-max17/core.log)、[七商品](native-max17/seven-products-proof.json)、[pending/updates](native-max17/pending-updates-proof.json)、[验签/撤销](native-max17/verification-revocation-proof.json)。新增设备用于补足真实430宽证据，不替代26.5失败门槛，也不改已有设备数据。
- [SE四项原始证据](native-se/final-revocation/SDK.log)及其attachments含实际SDK返回的七商品/售价和各项断言后证明；[SE核心](native-se/core-final.log)为当前源码181项。
- Max/iOS26.5：最终所选核心178/178通过。实际SDK环境仍报SKInternalErrorDomain Code3并返回空商品。只有七商品用例实际失败；另两项SDK场景因同一环境门槛未纳入本机回归，不能写成通过或已执行失败。[修正引用后的CLI原失败](native-max/correct-reference-failed.log)、[所选核心](native-max/core-final.log)保留。
- 两机都显式排除历史定位门槛testLocationActualSimulatorOneShotWithExplicitSetup及testLocationSystemMapSearchReverseUseActualProviderAndLeaveBusinessUntouched；Max另外排除三项StoreKit SDK用例。没有修改断言、用Web mock替换SDK或把SE通过扩展为Max/Sandbox/真机通过。
- 当前工具链Xcode26.6 build17F113，运行时17.5/26.5。Apple记录过相关StoreKitTest问题，但官方信息不是本机根因证明；本机CLI失败仍保留，IDE预热验证未完成。
- 全部到账/删除/恢复测试仅使用临时受保护目录与显式本地SDK配置。只清理测试创建的mock交易ID，不clear所有SDK交易，不改变设备时钟、不登录真实Apple付款账号、不发真实充值、不清已有业务数据。

## 失败与修正

1. 首轮Max空商品与Code3留在native-max/first；独立配置Scheme后仍失败，不能略去。
2. SE第一轮已完成七商品与到账，但故意保留的无token/未知token未完成交易被SDK再次返回，后续删除场景误把它当新交易；详见native-se/configured-first与phase-first。修正为先证明异常交易仍unfinished，再仅删除本场景新建的mock ID以隔离下一场景；原生严格token校验未放宽。
3. 最初4项SE通过留在native-se/final-four；随后补已撤销交易的旧verified重放保护，最终4项与181项均重新通过。
4. 测试Scheme路径曾被Xcode实际解析到错误目录，已按观察结果改为../../../h5/tests/fixtures/WemuaIAP.storekit，并添加仅项目引用，无资源构建成员。Max修正后的xcodebuild test仍Code3。IDE切到用户其他工程后停止GUI操作，没有干预其他工程。
5. 包检查首轮误要求尚无普通App调用入口的StoreKit动态依赖；普通Release会剥离未使用调用。修正检查依据为不含StoreKitTest、.storekit或.xctest，不强行链接来伪装功能接通，见[包检查](ordinary-packaging.json)。
6. 新Max17结果首次并发导出附件触发xcresulttool懒解包database.sqlite3冲突；改为串行后各附件正常导出。此为证据工具错误，非产品或用例失败；原导出错误在/tmp/wemua-p5d-max17-*-export.log。
7. 最后安全复查发现UUID大小写变体可能绕过退休ID保护，已修复并增加严格负例。修复前181/181/178及源码边界保存在before-owner-normalization；修复后同一三台设备重新完成全部所选核心，仍分别181/181/178，无失败，不能把前后运行相加。当前核心日志、构建、安装与源码边界均对应最终修复；早期独立SDK附件按各自历史版本保留。

## 构建、数据与视觉

生产H5构建、英泰资源校验、sync:ios及普通iOS Release构建通过。326产物与前一序列批次一致；最终UUID修复后的普通App已装到三台专用模拟器并实际启动。原有[SE数据/安装审计](native-se/final-owner-audit.json)与[Max26审计](native-max/final-owner-audit.json)证明业务存储20/16文件逐字节不变，原4/6账号、各19房间/8私信保留。新[Max17审计](native-max17/final-owner-audit.json)明确没有原数据集可比较，既有Vue缺失初始化规则生成1个测试账号，默认库credit为空、抽卡0、无购买安全行；最终保护文件与UUID修复前检查点字节相同。三台326产物及安装的普通Release可执行文件分别一致。审计范围为应用受保护业务存储；SDK自己的本地测试环境配置/收据不冒充完全未变化的设备状态。

当前源码对应的SDK附件已分别导出到[native-se/final-owner](native-se/final-owner)与[native-max17/final-owner](native-max17/final-owner)，历史SDK附件未替换；[最终序列指标](final-sequence-metrics.json)及三台final-owner/sequence中的实际英泰截图也来自本次181/181/178同一运行。实际430宽截图为[native-max17/final-owner/sequence-th.png](native-max17/final-owner/sequence-th.png)。

钱包UI本批未开放，因此没有钱包产品视觉或实际触摸付款通过结论。L23版本3原图、回退标注及4项切图清单已复核；真实82pt/37pt金币PNG、SVG已取得并核对尺寸/SHA，暂存design，尚未注册产品。7档业务数值覆盖原图6档，布局/字体/渐变等后续仍逐项核对；DDS、精确字体/渐变缺口保持。新增[430宽泰语抽卡回归图](native-max17/sequence-th.png)为实际WK渲染，可证明该容器/选卡前动画状态，不当作钱包图或输入键盘验收。历史认证/键盘和设备门槛不因本批关闭。

## 下一批与保留门槛

1. 继续建立同一Bridge的只读商品目录能力及Vue钱包。页面、选择、文案、busy/取消/失败/返回均由Vue负责；价格只用SDK displayPrice，缺失不套用参考价格。
2. 继续实现原账号绑定的持久购买意图、同操作防重、系统sheet/取消/pending、后台Transaction.updates及启动unfinished补偿。保存成功后才完成发放；离开Vue页不能抛弃已发生交易。当前基础类尚未自动监听或接入普通App入口。
3. 已到账退款/撤销的余额冲回、差额和角色处理规则已向用户提问，未收到答案前不默认采用。只阻塞相关退款处理，目录、UI及其他独立依赖继续。
4. Max本地SDK环境、App Store Connect归属/商品状态、Sandbox、真实系统付款UI、iOS17.0与实体设备分别待验。用户暂不使用实体机、不登录蓝湖的决定继续有效。
5. 未实现跨设备/跨安装钱包同步或服务器验单；不接真实后端，不把本地SDK交易当正式付款。productionEnabled仍false。不关闭完整P5-D/P5/H4或项目。

## 可执行复验

使用WemuaStoreKitQA Scheme及专用SE，Release并ENABLE_TESTABILITY=YES构建测试。选择WemuaStoreTests核心类，排除上文两个历史定位用例，可重现181项；只选名称以testStoreKit开头的三个用例及testIAPNativeSecurityProjectionWebForgeryAndRetiredIDCannotBeRecreated可重现四项专项。每台设备串行运行会修改SDK环境的测试，不与同设备其他StoreKit测试并发。

官方依据：[SKTestSession](https://developer.apple.com/documentation/storekittest/sktestsession)、[appAccountToken](https://developer.apple.com/documentation/storekit/transaction/appaccounttoken)、[unfinished](https://developer.apple.com/documentation/storekit/transaction/unfinished)、[Xcode本地配置](https://developer.apple.com/documentation/xcode/setting-up-storekit-testing-in-xcode)、[Apple论坛相关问题](https://developer.apple.com/forums/thread/826971)。这些来源解释API/相关环境问题，完成结论仍以本机结果为准。
