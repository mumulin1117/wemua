# P5-D3D：可信购买结果、确认请求收尾与 App 恢复依赖

2026-11-17。本批承接 D3C，不开启产品付款：钱包 Continue 和正式商品生产开关仍关闭，`iap.purchase` 尚未开放。没有退款入口、自动冲币、负债或回收角色。

## 实现边界

- 同一 `wemua` handler 增加 `iap.status/recover/abandon`，22→25项；请求必须匹配已登录账号及 epoch。状态和恢复结果不进入通用响应缓存。
- 同一 schema1 文件继续只持久化 Vue 意图和原生最小认领摘要，不增加数据库或文件。原生 `purchaseResults` 为 envelope 只读投影，不是业务文档字段；只含本人 intentID、SKU、状态，不暴露原生 token/digest/JWS、他人请求或由客户端指定的金额。
- Vue 按只读事实派生状态。cancelled、credited、revokedBeforeGrant、notDispatched 可结束本次请求；revocationPending 只表示已有到账的撤销未决，允许新的独立请求，不改账、不宣称退款完成。claimed/pending/unknown/notStarted 继续持有确认请求。
- 新请求使用新 ID；历史确认和报价不改写。同 ID 不会重新调用系统购买。部分/未知/重复或错 SKU 的结果失败保留，不降级为成功或空数据。
- `purchase.abandon` 是明确放弃**从未调用过系统购买**的请求。NativeStore 在同一次串行原子检查中确认没有签发 permit，才保存 notDispatched；如果分发先发生，直接返回已有状态，不能取消已发起购买/待批准交易。与系统 userCancelled 分开，不伪造用户取消。
- App 的 Scene 持有唯一购买协调器，启动/前台注册 claimed-only 更新和未完成交付；页面离开、JS等待取消不重开支付，不把交易转给新账号。苹果要求启动时尽早监听，并允许随时枚举未完成交易，见 [updates](https://developer.apple.com/documentation/storekit/transaction/updates) 和 [unfinished](https://developer.apple.com/documentation/storekit/transaction/unfinished)。
- 原生变化只发无业务载荷通知；Vue 再通过同一 Bridge 读当前账号的权威 envelope。刷新不重置导航版本、选包或滚动；失败在钱包给出原有可重试提示。账号变化清理旧刷新错误，页面卸载取消等待。
- 存储写入失败、SDK未知、应用取消等待不释放进行中的交易。恢复只处理系统交付，永不调用 purchase；明确放弃写入未知时要求重新读取。

## 验证记录

相关 Web 最终319项通过（非全部Web全量），包括业务、认证、删号、安全、动态/房间/私信、钱包英泰四宽及新结果/Bridge等待语义。首次318/1为测试修改了 `chatDocument` 的展示副本，未修改实际读取结果；修正为明确的原生响应夹具后通过，不改生产规则。首轮日志、trace 和 JSON 保留。

原生最终所选核心 SE17.5 **210/210**、430宽Max17.5 **210/210**、440宽Max26.5 **196/196** 通过。每台均排除两个旧定位门槛；17.5另排除已finish消耗品退款事件；26.5另排除既有4项、D3C10项及本批1项真实SDK场景（详见每台 exclusions.json），不称全部平台/SDK通过。首次分别209/1、209/1、195/1：新 Vue→Bridge 探针将字典 JSON 键顺序误作业务变化，原生历史完整性单测同时通过；改为递归排序对象键、保留数组顺序进行严格值比较，不删除历史检查，再完整重跑三台所选核心。iOS26.5 同轮另有 deinit InvalidTransition 次级报错，原始日志保留，最终未重现不自动解释或关闭既有启动门槛。

本批新增四项 NativeStore/协调器完整性测试、一项当前 Vue→唯一 Bridge→临时保护文件全链路，以及一项真实本地 SDK 冷协调器 Ask to Buy/跨账号交付测试。夹具、临时目录和本地 SDK 对话框关闭均与实际账号/付款触摸分开；App生命周期自动恢复不等同于已验证完整付款 UI 杀进程恢复。

三台当前Vue→唯一Bridge→临时保护文件的13个标志、主/备份删号与原生最小摘要保留均全真。两台17.5实际SDK新协调器冷读/待批准/跨账号交付的8个标志均全真；26.5未运行该SDK场景。普通Release重新安装并实际启动三台后，只读审计确认328个生产文件与dist/同步/QA/普通包/安装包一致、安装可执行文件为普通Release，普通包无StoreKitTest/.storekit/.xctest。实际20/1/16个保护文件（整份主JSON/备份/媒体/回执）逐字节与本批前一致，4/1/6账号、19/14/19房间消息、8/0/8私信及EN/退出状态保持，无实际购买意图、系统claim、充值、扣币或抽卡。见 final-data-install-audit.json。

编译、交互与视觉分别记录：生产构建/sync及原生构建通过；上述业务/平台闭环通过其明确所选范围；英泰四宽及实际SE/430宽Max只读钱包截图回归见 SCREENSHOTS.md，未将素材参数缺口或付款触摸门槛关闭。

## 后续

接通明确的系统购买入口、当前SDK报价变化重新确认、Vue确认/购买反馈/取消等待/来源返回与冷页面恢复后，才能开放 Continue。生产商品归属/Sandbox/真实付款 sheet、已finish消耗品退款事件、26.5 SDK、实体机、iOS17.0与历史精确视觉/键盘/启动等门槛继续保留。
