# P5-D3C：原生系统购买认领与交易结果依赖

2026-11-17。本批继续已确认的购买意图与消费保护，提供调用StoreKit之前的持久认领、原账号关联和真实SDK结果处理。它仍是系统/受保护存储依赖：没有新增付款Bridge方法、Vue付款按钮、购买成功页面或自动启动恢复入口。钱包Continue仍禁用，不把原生内部测试当完整产品购买流程。

## 原生安全边界

- Vue继续拥有选包、展示报价、确认、页面、语言和业务购买意图。原生只核对当前账号已确认的同一请求、重新读取SDK当前商品/价格、执行系统购买/验签、保护原子到账及处理系统结果。没有把抽卡概率、10 Coins或收藏规则搬回Swift。
- 唯一受保护JSON/schema1增加可选私有`nativePurchaseClaims`；不新增数据库、文件、HTTP服务或第二Bridge。普通读取和启动不初始化该表。仍为22项`wemua`方法，产品UI没有调用新增内部系统入口。
- 每请求只签发一次原生dispatch permit。调用SDK之前先原子保存记录；保存失败不得得到permit或打开购买。重入、冷读和同ID重试只读原状态，不再次调用`purchase(options:)`。
- SDK appAccountToken为每请求独立原生UUID，在本地关联原账号。文件只保存请求ID/token/原账号的SHA256摘要、SKU、必要状态和已验证交易摘要；不保存原始UUID/token、报价副本或JWS，不向H5暴露这些安全记录。Apple允许开发者提供关联账号的[UUID](https://developer.apple.com/documentation/storekit/product/purchaseoption/appaccounttoken(_:))；这里的关联仍固定原账号，不改为当前登录用户。
- 同一请求只能对应同一SKU、一份数量为1的可信交易；交易摘要和token摘要在记录内唯一。已保存的credit、全局去重receipt和请求结果共享一次原子文件写入，成功后才能finish。中途退出、换账号和删号不能把交易重新分配。
- 删除沿既有唯一H5归属清单清理本人业务意图；主文件/迁移备份保留的仅是私有最小防重摘要，并退休原账号摘要。迟到交易对已删账号不发币、不复活账号、不转到其他账号；其他账号也不能复用该请求ID认领交易。
- 普通处理、更新监听和恢复默认严格要求本地已认领记录；未认领交易不处理、不finish。旧D1的原账号UUID兼容场景仅由历史平台测试显式选择`claimedOnly:false`，实际普通路径不使用该模式。

## 系统事实与未知结果

- SDK明确`userCancelled`或对应StoreKit错误才保存cancelled；pending只表示待批准，不发币。等待者取消、异常或写入失败不能伪装用户取消；保存失败保留先前claimed/pending/unknown记录。已知pending不被一般失败或应用取消覆盖。
- 原生提供可释放的claimed-only Transaction.updates监听。实际SDK批准可在已切到B账号时到账原A账号，重复回执不重复到账；未识别、未验证和保存失败均不finish。该监听目前由内部系统入口持有，App启动/前台统一生命周期及Vue状态刷新仍下一依赖。
- 未完成交易恢复只重读真实SDK交易，不重放系统购买。新的NativeStore实例可从同一文件恢复认领、原账号和去重结果。该证据是存储/系统层冷读，不冒称杀进程后完整Vue购买页面恢复。
- 验签失败不发币；清除Xcode模拟错误不是有效回执。最终验签契约测试按SDK实际VerificationResult严格判断：有效才允许到账，无效/没有新有效结果继续unknown且不重买。当前两台17.5该专项实际观察到新的有效恢复为false，不能称无效签名已恢复成功，见各设备verification-verdict.json。
- 到账前可信撤销只存去重摘要，不发币。到账后撤销记录revocationPending，保留余额/角色、不自动负债或冲回；旧未撤销成功回执不能清掉该未决状态或虚假finish。App内不增加退款入口。

## 配置与正式付款开关

资源构建从同一用户商品配置额外输出`productionEnabled`布尔策略，7个ID/Coins与参考金额不变，参考金额仍不进入生产商品Map。当前为false；内部购买必须通过实际已验证AppTransaction、当前Bundle及Xcode环境检查，不能用Debug变量、H5参数或客户端金额绕过。SDK商品与价格在dispatch前重新获取并对照已保存确认；不匹配不付款、不签发permit。

没有新增`SKIncludeConsumableInAppPurchaseHistory`配置。该键从iOS18起可用，且Apple明确要求开启前具备服务端消耗交易对账；本项目没有授权后端，不为跑绿测试擅自开启。[官方说明](https://developer.apple.com/documentation/bundleresources/information-property-list/skincludeconsumableinapppurchasehistory)

## 真实失败与SDK门槛

1. 首轮两台17.5各12项中4项失败，26.5的4个非SDK认领用例通过。部分断言错误地从latest读取已finish消耗品、认为取消不会留下失败行、或把清除模拟验签错误当成新有效回执；原始日志保留。
2. 后续修正中已区分实际SDK事件/查询、未知状态与有效验签，保留second/third/fourth及selected-before-verdict-contract日志，不用最后通过覆盖之前失败。
3. 两台17.5严格执行已finish消耗品退款，均没有收到对应updates或latest结果；诊断为callbackCount=0、latestReturned=false、原状态credited。原测试`testStoreKitClaimSDKPostCreditRevocationRemainsUnresolvedWithoutClawbackOrFalseFinish`保留失败断言，本批不关闭该门槛。后续所选回归明确排除此已知提供方门槛，不称完整全部通过。
4. 额外加入实际“已原子到账但尚未finish”的中断窗口测试，SDK能返回真实撤销；验证账目不变、revocationPending和旧成功回执拒绝。它不替代上述已finish退款事件门槛。
5. 原26.5的商品SDK Code3/空目录门槛未修复，本批不无因复跑十个新增SDK场景并假装通过；4个新增纯原生完整性用例照常验证。两个历史定位与原26.5四SDK门槛继续保留。
6. 首轮所选完整核心中430宽Max204项、26.5 Max191项通过，SE204项出现16条失败断言（9个异常）；SDK连续返回前一用例的未知token，而没有创建本用例预期交易。生产绑定保护正确拒绝到账。原日志保存为core-before-owned-sdk-cleanup.log。修正仅在测试目标：先断言原生拒绝/尚未finish，再结束该用例已知token、同Bundle、Xcode环境的模拟交易；单独删除SKTestTransaction不足以可靠清掉SDK排队投递。没有让应用finish未知/未验证交易，没有清空其他交易或业务数据。仅重启SE以排除已观察到的缓存，未erase/restore，重启后20保护文件逐字节不变，见se-reboot-readonly-audit.json。

## 验证与数据

最终相关 Web **291项通过**（不是完整 Web 全量）；所选原生核心 SE17.5 **204/204**、430宽 Max17.5 **204/204**、440宽 Max26.5 **191/191** 通过。两个定位门槛均明确排除；17.5另排除已finish退款事件失败项；26.5另排除旧4个及本批10个SDK场景，未以纯存储用例替代真实SDK。完整排除名单与结果路径在 SOURCE_BOUNDARIES.json。Max两台完整核心发生在最后新增测试专用维护方法之前，生产原生源码一致；SE最终核心使用含维护方法的最后测试包，正常核心并不选择维护类。

SE历史失败进一步独立诊断为本批创建的Xcode模拟交易216持续投递，单独finish返回后仍未清队列。仅在显式环境开关下，逐项匹配已记录设备/Bundle/SKU/交易ID/token、且全部未完成和模拟历史均属于本批后，执行本App本地StoreKit Test清理。保护条件、清理前216/清理后空队列及下一独立进程空队列均有附件。没有清除模拟器、App数据或其他交易；主业务目录在维护后和最终审计均逐字节不变。随后SE完整所选204项通过。此前18断言失败及finish未清队列记录均保留，不把维护成功冒称产品可处理未知交易。

生产构建、资源校验、sync:ios、普通Release构建和三台普通包重装启动已完成。最终审计证明 **328个产物** 在dist/原生H5/QA包/普通包/已安装包一致，可执行文件与普通Release一致，普通App不含StoreKitTest、.storekit或.xctest。三台分别 **20/1/16个保护文件** 与本批前完整目录逐字节一致（含主JSON/迁移备份/媒体/回执），仍4/1/6账号、19/14/19房间消息、8/0/8私信；EN/退出状态，未新增实际意图、认领、Coins或抽卡。详见 final-data-install-audit.json。

Web验证既有认证、业务、钱包/抽卡与英泰四宽，不是原生系统购买的Web模拟证明。Native业务夹具及商品参考来自H5所有的purchase-intents.json/platform.json，新Swift测试不另建原生业务题库或SKU映射。实际WK英泰只读钱包截图与SDK显示价格证明见 SCREENSHOTS.md；购买对话框在SDK测试中禁用，不代表真实付款触摸。

本批没有修改页面、字体、间距、图标、动画、安全区或键盘策略。L23继续沿用既有版本3原图/回退和82/37pt本地素材记录；精确DDS/字体/渐变与独立设备/键盘等门槛不关闭。SKTestSession禁用系统购买对话框，不把SDK返回成功当系统sheet的实际触摸验收。用户不登录蓝湖、不使用实体机的决定保持。

## 下一依赖

- 同一Bridge连接请求认领、SDK结果与status/recover；保持产品开关关闭，直到Vue闭环一起通过。
- Vue只接受原生可信的本人结果，释放已确认hold；不能让客户端自报成功、取消或增加Coins。明确处理价格变化/未分发取消的可信终态，避免已确认意图无返回路径。
- App持有系统操作与监听，购买等待不随Vue页面离开取消；前台/启动恢复不重开系统购买，结果按原账号处理，并让当前Vue视图正确刷新。
- 钱包保存后确认、真实busy/取消/失败/pending/unknown/完成反馈，价格变化重新确认、页面离开清理、来源返回及账号隔离。没有这些不能开放Continue。
- 已finish消耗品退款事件、到账后撤销策略、26.5 SDK、正式商品归属/Sandbox、真实付款sheet、实体机与iOS17.0等各自继续验收，不关闭完整P5/H4。
