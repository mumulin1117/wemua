# P5-D3H：未决提示与真实写入失败后的进程恢复

2026-11-17，承接D3G。生产变化仅为Vue英泰 `purchase.processing` 文案：尚无确认结果，先检查状态；不再把未取得回执断言成Apple仍在处理。没有修改支付资格、交易归属、金额、消费、退款策略、原生生产代码、26项唯一Bridge或schema1，正式开关false保持。

## 实现与验证方法

- Vue仍拥有请求与界面，NativeStore仍用受保护原子文件保存信用/回执/认领；不加原生业务、第二钱包、Web数据库或产品QA开关。
- UI测试只操作隔离Bundle `com.lisBuatoia.WemuaPurchaseQAHarness`。SE英文、430宽Max泰文，均在Settings实际选择语言，稳定SKU/账号/请求ID不因翻译变化。
- 先在临时NativeStore将文件设0400、目录设0500，真实CAS写入被拒绝，旧字节保持；恢复原权限后CAS成功。测试宿主也使用隔离Bundle，不安装原App的测试变体。测试框架/插件只在临时测试构建产物，不进入普通App。
- 真正的产品流程：Vue保存审核与确认→实际Xcode系统付款窗→控制器重新查询当前数据容器→验证当前B账号和唯一新claim→将**该隔离存储**文件/目录临时设0400/0500→实际OS写探针得到errno13→用户级系统触摸“购买”与成功OK。
- SDK已经出现一笔purchased，但主JSON的SHA与权限拒绝前完全相同、余额仍1000、没有成功状态。测试明确结束App，XCTest断言notRunning，外部launchctl再查无运行宿主；然后只恢复0644/0755权限，**不恢复或替换业务内容**。
- App真实重启后通过既有claimed-only/unfinished交付恢复，一次保存信用/回执/claim，余额1500；再次真实重启仍1500，SDK没有第二次购买。原生finish仍在原子保存之后，生产代码未改。

编排文件只位于QA runner的Documents，由外部控制器和测试代码读写；App不读取这些文件或环境变量，不添加Bridge能力或支付绕过。实际付款界面由本地StoreKitTest提供，无真实资金/Sandbox/正式支付。

## 结果与证据

- **编译：** H5生产构建、资源/英泰/本地引用审计、sync:ios、UI测试Release、隔离普通Release、普通原App Release通过。普通可执行文件与D3G逐字节相同，H5仅随文案更新。328产物在dist/同步/SDK QA/普通包/原App安装包一致，普通包无StoreKitTest/.storekit/.xctest。既有Vite大chunk提示不关闭。
- **Web：** 最终相关 **51/51**，不是全量；原43项与新增英泰320/375/390/430的8项claimed冷上下文/未确认/检查不重买/无加币/无横向裁切检查。首轮51与最终51不累加为102。
- **实际平台：** 两台临时存储权限测试各 **1/1**；主产品真实I/O/系统购买/进程恢复用例各 **1/1**（SE EN、Max TH），均无跳过。准备期间同存活宿主PID的实际系统取消清理各1/1，独立记录，不算额外产品全量。
- **原App数据：** 三台 **20/1/16** 保护文件（含整份主备JSON/媒体/回执）与本轮基线逐字节一致，仍EN/退出，账号和消息保持；无原App充值、扣币、抽卡或重置。
- **隔离数据：** 每台仍2账号。A旧1500及原财务记录保持；B本轮从1000增加一笔500到1500，共6条信用/6原生回执，抽卡0。初轮编排故障产生的未确认付款通过同活宿主的真实系统取消保存，取消认领从3增4；SE旧A的1个claimed未决仍保留，未伪造取消/到账。模式已实查恢复0644/0755。

见 final-original-data-install-audit.json、final-io-financial-audit.json、io-se/events.json、io-max17/events.json、测试summary与 [SCREENSHOTS.md](SCREENSHOTS.md)。本批不重跑完整原生核心，不将旧215/215/197算作新版本结果。

## 故障、修正与版本边界

1. 初轮控制器在安装普通隔离App之前缓存了数据容器路径；Xcode替换原测试宿主后迁移容器，付款窗已经出现，但旧路径不存在。错误发生在chmod/实际购买之前；权限和余额均未变化，宿主仍活着。控制器改为系统窗出现后重新查询并校验当前路径。
2. 清理时Mac桌面锁定，未使用桌面UI或实体机。Xcode的UseDestinationArtifacts在模拟器被拒（仅设备）；省略UITargetAppPath也被拒，均为启动验证错误，未操作业务。
3. 为保持原付款宿主PID，不重装它：复制普通包为临时QA部署anchor，仅改产物Bundle ID/显示名，未加工程Target；测试部署anchor，用显式Bundle代理关闭仍活着的原付款窗。前后PID相同、SDK取消保存、余额1000各1/1。随后仅卸载自建anchor。没有清交易、改claim或复制回业务文件。
4. 修正后的v2真实I/O两台完整通过。控制器有finally权限恢复及信号处理，实际付款不由客户端取消；若失去可信终态保留未决，不自动重买。
5. 首轮Web基础钱包截图沿旧默认D2目录输出；本批不新增那些图片的历史版本一致性结论，Native旧截图/审计不受此问题影响。现改默认输出到test-results，并统一支持显式本轮证据目录，最终51项与图片保存到web-final，避免继续覆写历史记录。

## 视觉与仍未完成的门槛

钱包仍按缓存L23版本3、原82/37pt金币、原紫色按钮/卡片规范；本批未改布局、图标或字体。新未决文案是必要状态延伸，SE与Max实际截图及四宽英泰Web检查未见新增水平溢出；系统付款沿Apple原生界面，不按蓝湖截图重画。DDS、字体版本、精确渐变缺口继续登记，不称精确还原完成。

只关闭有证据的“真实付款后保护文件写入失败、实际进程重启一次恢复”子项。完全无可信回执的SE旧请求仍保留，不把没有unfinished等同于取消；其终态核对没有闭合。Max旧Continue间歇禁用原因、26.5 SDK、Sandbox/正式商品归属/地区价格、已到账平台撤销、iOS17.0/实体、历史键盘/标题/启动与其他既有门槛保持。用户不登录蓝湖、不使用实体机有效，不关闭完整P5/H4/H3/H2或项目。

## 可执行复验

只用专用SE `7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F` 与430宽Max `7FFAAE90-E053-4A88-A6F1-BA6D8556BD40`。既有隔离B账号应存在；不要重注册、清库、改系统时间、手改账或清StoreKit交易。

1. 生成H5测试标签，生产构建并sync；构建普通隔离App与WemuaAuthQA Release测试。
2. 新UUID生成配置：`prepare-purchase-touch-run.py --source <AuthQA.xctestrun> --isolated-app <普通隔离App> --output <新路径> --test testLocalPaymentRealWriteDenialThenProcessRecoveryWithoutRepurchase --io-run <大写UUID> --io-language en`（Max用th）。UUID只传QA runner。
3. **由控制器运行** `run-purchase-io-qa.py --device se --xctestrun <配置> --output <不存在的新目录>`；Max用max17。不要单独跑需要编排的I/O用例。输出包括真实errno、拒写前后SHA、宿主结束、权限恢复及一次恢复交付。
4. `verify-purchase-io-qa.py --baseline <包含本批初始隔离财务文件的目录> --se-run <SE结果目录> --max17-run <Max目录> --output <新文件>`；原App另用verify-wallet-catalog.py对照原文件哈希。
5. 每次成功复验会经明确系统购买追加一笔500本地信用；基线应重新采集，旧账保留，不为匹配断言删除历史。对应系统弹层、拒写1000、恢复1500截图与ledger共同判断。

后续继续完整P5剩余交互/外部契约与P6已定范围，不以本批分项替代全项目完成审计。
