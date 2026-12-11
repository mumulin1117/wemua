# L7 删除事务依赖层

2026-11-12。本批实现数据归属清理、当前密码授权、原子删除及文件清理恢复，为 L7 页面接入提供必要依赖。**尚未开放产品删除入口**；Settings 仍显示明确的未开放说明。尚未接通 BusinessRuntime 删除操作、L7 表单/最终确认及恢复页面，不将平台测试当作完整账号删除 UI 验收。

## 修改文件与职责

- [ownership-schema-v1.json](../../../../h5/src/data/ownership-schema-v1.json)：唯一数据归属/关联清理清单。覆盖当前实际存在的账号、情绪、动态及其回复/点赞/投票、关系、主发布与回复草稿、测试结果、注册记录、举报/黑名单、目录成员和相关路由引用。
- [accountRemoval.ts](../../../../h5/src/business/accountRemoval.ts)：Vue 侧通用清理计划与纯函数执行器；稳定 ID 关联，输入不原地修改。主文件与旧迁移备份的依赖 ID 先合并，再删除引用。另一个账号的当前注册副本移至其私有草稿；清除全局激活指针，不能自动进入其他账号。
- [prepare-resources.py](../../../../h5/scripts/prepare-resources.py)：将上述同一 JSON 复制为包内只读权限描述。原生读取该文件，未再维护一套 Swift 社交业务清理表。
- [NativeOwnershipRemoval.swift](../../../../WemuanoneBed/WemuanoneBed/NativeOwnershipRemoval.swift)：受保护存储内的通用执行器，按同一不可由请求替换的清单处理其他账号私有引用。它不决定产品确认、文案、计分或统计，不导出其他账号的草稿、举报详情或凭证。
- [NativeStore.swift](../../../../WemuanoneBed/WemuanoneBed/NativeStore.swift)：同一 storage.commit 的 CAS 删除分支、当前密码证明、持久化任务/完成回执、原迁移备份重写、旧凭证句柄撤销和初始化标记保护。仍使用原文件、schema 1；没有 Web 数据库、第二 Bridge 或原生页面业务服务。
- [NativeMediaFiles.swift](../../../../WemuanoneBed/WemuanoneBed/NativeMediaFiles.swift)、[NativeCaptureJournal.swift](../../../../WemuanoneBed/WemuanoneBed/NativeCaptureJournal.swift)：按已验证所有权清单清理照片/AAC/元数据与采集回执，保护保留记录仍引用的共享媒体；部分文件删除后重试可恢复。
- [NativeCaptureCoordinator.swift](../../../../WemuanoneBed/WemuanoneBed/NativeCaptureCoordinator.swift)：原生文件生产者屏障。删除后撤销当前采集/处理，等待后台工作退出后再允许清理完成，防止晚到权限或 AAC 处理重新写出文件。
- [H5ContainerController.swift](../../../../WemuanoneBed/WemuanoneBed/H5ContainerController.swift)：复用现有 handler 与错误映射，未增加 Native Bridge 方法。当前 App 为 iPhone 单 Scene，容器重载复用同一 NativeStore；进程内屏障属于该服务，冷进程没有旧生产者。
- [英语](../../../../h5/src/locales/en.json)、[泰语](../../../../h5/src/locales/th.json)：新增中性校验/清理状态错误，未将协议或 Settings 提前改成删除已开放。
- [account-removal.spec.ts](../../../../h5/tests/account-removal.spec.ts)、[platform.json](../../../../h5/tests/fixtures/platform.json)、[WemuaStoreTests.swift](../../../../WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift)：全部模拟业务数据归 H5；原生测试只操作每个用例独立临时目录及实际受保护文件能力。
- [WemuaH5UITests.swift](../../../../WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift)：既有退出专项先滚动到真实按钮，再触摸，适配上一批增长的 Settings；不修改退出业务规则。

## 契约与事务

沿用 14 项原生方法，新增的是现有参数分支：

1. `vault.verify` 加 `purpose: removeOwnership` 与大写 UUID `operationID`。必须为当前已登录账号的准确密码，不能验证别人的密码来授权删除。证明留在原生内存，绑定账号、操作、revision 与 session epoch，有效 300 秒；该时长为实现参数，非蓝湖产品规则。不返回密码哈希、盐、登录 token 或新授权 token。
2. `storage.commit` 使用 `{revision, scopeID, ownershipRemoval:{action:begin, operationID, schemaVersion:1}}`。不接受 document、其他 owner、文件路径或请求传入的规则。原子写入已清理的主文件和 `storageRemovalJob`；首次写入失败时账号、备份及现有媒体都保留。
3. 任务阶段 `cleanup`。主记录已经删除，不能新登录、注册或执行普通业务写入。只允许读取状态和该任务的继续/确认操作；不能当成取消成功或恢复登录会话。
4. 同一 commit 的 `action:continue` 重写原 `wemua-state-v1.pre-vue.json`、清理当前账号采集与专属文件；其他账号独立数据和有效共享文件保留。活跃文件生产者未退出时不能发放完成回执。文件或备份失败保留任务，冷启动可重试。
5. 文件处理全部成功后原子移除任务，保存只有操作 UUID 的 `storageRemovalReceipt`。最后落盘失败仍是 cleanup，可重复处理已移除文件。`action:ack` 清除完成回执；只有此后恢复普通欢迎流程。

任务在同一受保护 JSON 内临时保留必要的所属 ID、邮箱及文件清单用于清理备份；完成后清除这些任务信息。它们从不进入 H5 document。Bridge 信封仅返回 `{operationID,phase:cleanup|complete}`，不含账号身份、别人的私有记录或文件路径。删除任务不会保存输入密码。

初始化标记保持 true；删除固定测试账号后，不靠重启重建它。Vue 数据图测试验证 bootstrap 不复活已删种子账号。以后同邮箱注册应生成新 userID，前端完整流程仍待下一子项验证。

本清单覆盖**当前真实持久化模型**。未实现的消息、通知、完整钱包、抽卡等不伪称已清理；这些模型落地时必须同步补齐归属与恢复验证。App 内置素材、系统相册原件、其他 App 中已分享副本与未接入的远端数据不在文件删除范围。

## 验证

- Vue 定向 **74/74**：[isolation-web.json](isolation-web.json)。其中删除图 13 项，另外认证/业务、安全及语音回归 61 项。覆盖 A/B 双向选择、依附回复/投票/草稿、私有引用、备份旧 ID、幂等、输入不变、损坏数据拒绝、另一个注册进度隔离和种子不复活。
- 原生两台各 **63/63**：[SE](isolation-native-se-summary.json)、[Max](isolation-native-max-summary.json)。原有 51 项加 12 项删除授权/隔离/IO/生产者用例。实际密码验证、真实 JSON 原子读写、JPEG/AAC 与旧元数据、备份清理及共享文件保留均在独立临时目录执行。
- 删除故障包含：首次主文件写入失败、备份重写失败、文件移除失败、文件已移除后的最终写入失败；均不把不完整状态当作完成。验证旧 credentialRef 不能复活账号，CAS/操作不匹配被拒绝，另一个账号私有注册进度不自动成为登录/引导账号。
- 采集权限测试用可控权限驱动；AAC 处理使用真实解码/变声，但输入来自 H5 测试音频。不是实际麦克风、实体相机或真实讲话验收。
- 构建/类型/133 项本地 payload 审计及同步：[build](isolation-build.log)、[sync](isolation-sync.log)；[测试工程](isolation-test-build.log)、[Release](isolation-release-build.log)通过。最终包、实际 UI 回归和现有数据审计由本目录对应结果文件单独记录，不能用本节单元测试替代。

最终 Release 的既有登录 → Me → Settings → 英泰退出取消/确认，在两台专用模拟器各 **1/1** 通过：[SE](final-ui-se-summary.json)、[Max](final-ui-max-summary.json)。它验证现有流程没有被本次事务基础层破坏，**不属于 L7 删除 UI 验收**。实际截图及来源见 [截图清单](SCREENSHOTS.md)；认证输入时键盘截图不代表已验证键盘保持展开时提交登录的时序。

[包核对](bundle-check.json)确认 dist、同步资源、Debug、Release 和两台已安装 App 的 134 项文件（含 manifest）一致，归属清单与 H5 源文件一致，安装二进制等于最终 Release；产品无 QA 夹具或探针标记。两台实际 Reduce Motion 均为开启。Pro Max 实机型逻辑宽度为 440pt，不能替代后续 430pt 的 Web 适配验收。

[数据审计](data-check.json)确认 SE 仍为 3 个、Pro Max 仍为 5 个账号，没有在实际 QA App 中删除账号或留下删除任务；已有媒体字节、账号字段及记录值保持。整体 JSON **并非字节一致**：既有 NativeStore 按账号合并会将当前账号的 moodRecords 放到数组末尾，因此跨账号数组顺序变化；逐稳定 ID 的全部字段、每账号记录内顺序和数量均一致。没有手工重排或还原用户文件。删除用例仅在各自随机临时目录执行。

## 可复验步骤

1. 在 `h5` 执行 `npx playwright test tests/account-removal.spec.ts`，验证纯函数清理、隔离、幂等及种子不复活。全部删除依赖回归的权威计数是上述 74 项定向运行，不将其称为全仓测试。
2. 使用 `WemuaAuthQA` Scheme，在上述专用 SE / Pro Max 上运行 `WemuaStoreTests`。故障注入仅作用于用例临时目录，验证密码、CAS、备份/文件失败恢复、生产者停止及其他账号保留；两台各 63 项，不累加早期重复批次。
3. 在 `h5` 执行 `npm run build && npm run sync:ios`；构建 iOS Release 后安装至专用模拟器。运行既有 `test17` 退出专项，真实触摸登录、Settings、英泰切换、取消和退出；本次最终每台各 1 项。
4. 对比 [截图清单](SCREENSHOTS.md)及[蓝湖原图](../../social-safety/design/L7.png)。目前只能核对既有流程回归和 L7 来源，不能操作尚未接通的删除页面；后续删除只使用明确创建的可删除 QA 账号。

原始失败保留：首轮 Native 59 项中一项因测试 pendingRegistration 缺少与账号对应的凭证而被正确拒绝；补齐 H5 夹具，没有放宽权限。早期 TS 访问联合类型与 JSON import attribute 构建/测试错误也保留；最终通过的是修正后的源码。

## 设计与未完成部分

重新核对蓝湖目录与 L7 原 PNG、回退标注、独立切图：[标注](design-annotations.txt)、[切图](design-slices.json)。已有本地 109pt 警示图和 28pt 返回图可复用。完整 DDS Schema 仍不可取，用户暂不登录的决定继续有效。没有将原图当成页面，也未开始声称新的 L7 视觉还原已通过。

下一子项直接接通：

1. BusinessRuntime 的删除开始、继续、确认与 bootstrap 恢复；Snapshot 明确区分 cleanup/complete，不把部分删除路由到登录页。
2. L7 四块说明、两个验证入口及 Keep my account；当前密码输入、独立最终确认、错误保留与键盘滚动。
3. 开始后不可撤销；取消前不改数据，已发出写入停止等待后须先核实同一操作，不能另起任务。
4. 实际恢复/完成页面、语言和 EULA 保留；同邮箱重新注册、旧账号不存在、其他账号仍可用。
5. 英泰四宽度、SE/Pro Max 实际删除专用 QA 账号、IO 失败恢复、图片/语音清理及来源返回；真实实体机仍按用户决定延期。

完整 L7、P6、H3 及项目均保持未完成。
