# P5-D3A：Vue 购买意图与持久化依赖

2026-11-17。上一批提供钱包与只读商品目录；本批先完成系统购买必须依赖的稳定意图和保护文件边界。没有接通付款、系统结果处理或重启补偿，不把这些未实现项写成完成。钱包 Continue 继续禁用。

## 本批实现

- Vue BusinessRuntime 提供 purchase.begin / confirm / cancel / observe；它们是Vue业务方法，不是新增原生接口。沿同一22项wemua Bridge的storage.read/commit、同一受保护JSON与schema1持久化，无第二数据库。
- 当前账号的purchaseIntentsByAccount记录稳定UUID、productID、当前展示报价文本的副本、创建时间和一次性的App确认/取消时间。此字段不证明报价来自SDK，不能决定发币，也不是StoreKit回执；后续进入付款前须原生重新读取SDK商品/售价并核对。
- 开始后先保存review；同ID、同商品/报价重试返回同一记录，冲突复用失败。确认只进入awaitingSystem，不增加余额、角色、抽卡或伪造付款成功。未确认可明确取消，取消后不复活旧ID。已确认意图保留等待系统事实，当前不允许客户端把它取消、抹除或开启另一个未决购买。
- 普通观察不初始化记录、不生成演示购买、不自动过期。返回、重登、冷Runtime和英泰切换保留相同业务ID及报价。写入失败保留旧权威状态；未知回执先重读，不能凭报错生成第二个请求。
- 原生仅补当前已登录账号投影、保留其他账号、字段类型/历史不可变/单向决定/跨账号请求ID唯一性。没有增加Swift的商品选择、报价业务、购买按钮、金额发放规则或新的NativeStore业务方法；旧密码与系统验签能力保持。
- 删除沿唯一H5 ownership-schema-v1.json增加owner-key规则，清理主文件和迁移备份的本人意图，保留他人记录。普通保存不能删除金融请求历史；只有密码确认后的账号删除执行器可以按同一归属清单清理。

## 蓝湖与界面边界

重新查看86稿目录及L23版本3原图/回退标注，本批未增加或改动画面、图标、字体、间距、渐变与键盘逻辑。现有真实82/37pt金币和钱包Vue页面继续使用。精确DDS、字体版本、根/按钮渐变、部分卡片参数以及实际iOS触摸矩阵仍待验；不能将依赖服务或探针当作钱包付款UI通过。

现有产品页没有调用这些新增购买意图方法，实际账号不会因启动、打开钱包或读商品而产生购买记录。后续必须把当前SDK价格重查、原生持久claim、系统sheet、真实结果和补偿一起接通后才能开放Continue。

## 本批验证

- Vue首轮11项通过；相关79项和最终跨业务[262项通过](web-domain-262.log)，覆盖购买意图、认证/注册、动态、发布、房间/私信各媒体、关系、安全、删除、抽卡和钱包四宽英泰。262是相关测试范围，不称全量Web；不与早期11/79相加。
- 三台新增4项先分别通过；随后原生核心使用重新生成的11个相关嵌入探针回归。生成器的精确名称与源码边界在SOURCE_BOUNDARIES.json；单独的历史私信语音实际QA准备脚本未调用、未用于本批产品UI结论，不执行该会修改实际账号的手动类。
- 新增实际Vue→唯一Bridge→临时NativeStore探针验证15个布尔门槛：保存后确认、同ID防重、明确取消、确认不等于付款、A/B私有投影、B无关保存保留A、冷Runtime、语言、原头像天气，以及零credit/抽卡。主文件/迁移备份删除和新NativeStore冷重读分别验证，不把Web内存夹具当原生落盘证据。
- 最终原生完整所选核心：[SE17.5 190/190](native-se/core.log)、[430×932 Max17.5 190/190](native-max17/core.log)、[440×956 Max26.5 186/186](native-max26/core.log)通过；新增4项是其子集，不与首轮另加。2项历史定位和26.5的4项StoreKit SDK门槛继续明确排除，不借此标全平台或H4完成。精确排除名和临时xcresult路径见SOURCE_BOUNDARIES.json。

最终生产H5构建、英泰/本地资源校验、sync:ios和普通Release通过，328文件在dist/同步/QA/普通Release/三台安装包一致，可执行文件与普通Release一致。三台[只读数据审计](final-data-install-audit.json)确认业务目录逐字节不变：原SE4账号/19房间消息/8私信/20文件，原Max26为6/19/8/16，新Max17既有1/14/0/1保持；实际账号没有新增购买意图、Coins、抽卡、媒体或回执。只审计应用业务目录，不扩展为SDK测试环境完全不变。

本批没有新增产品视觉。[SE钱包回归图](native-se/wallet-en.png)、[430宽泰语回归图](native-max17/wallet-th.png)来自当前核心中的实际WK/本地SDK目录用例，不是付款图。26.5的空目录图为注入结果，不能当SDK正向证据。没有执行新的iOS实际触摸/键盘或系统Reduce Motion矩阵；相关旧门槛保持。

## 下一依赖与未完成项

1. 原生在调用StoreKit前必须原子claim已确认的同一请求，绑定原账号appAccountToken，拒绝客户端金额；重新获取当前SDK商品/价格，价格变化须重新确认。
2. 用可信系统事实关联请求并区分取消、pending、验证/保存失败、已完成和未知。只有匹配的可信系统终态才能释放confirmed hold；当前confirmedAt不是该事实，也没有用它发币。
3. 启动恢复及Transaction.updates只能处理真实交易，不能自动重放一次未知系统购买。已有基础类遵循保存后finish；Apple的[unfinished说明](https://developer.apple.com/documentation/storekit/transaction/unfinished)用于后续系统补偿，不作为本批已实现的证明。
4. 已到账退款/差额/角色策略仍等待用户答复；正式商品归属、Sandbox、真实付款sheet、实体设备、17.0及旧Max启动/标题/键盘门槛均继续开放。用户暂不登录蓝湖、不用实体机的决定不变。

## 可执行复验

Web运行purchase-intents.spec.ts；原生使用WemuaStoreKitQA，仅选择WemuaStoreTests中的4个testPurchaseIntents开头方法。它们全使用临时目录，不要启用WemuaDedicatedQADataOperations。验证观察不创建记录，保存后review，同ID重试，确认后awaitingSystem且无发币，写入失败/冷恢复、账号切换及主/备份删除后仅对方意图仍可读。最终实际QA目录用只读哈希审计；严禁恢复基线、清设备、改变系统时间或向实际账号注入测试Coins。
