# P4-B 房间照片：Vue服务与受保护文件依赖

**后续产品UI已接通，见[UI验收](ui/README.md)。以下保留本依赖批次当时的范围与证据，未接UI的描述不代表后续当前状态。**

2026-11-13。承接[P4-A文字页面](../p4a-room-chat/ui/README.md)。本批实现单图候选、恢复、确认发送和资源权限/清理前置；**Photos/Camera产品入口、照片气泡和查看器尚未接通，不代表完整P4-B/P4/H3/H2完成**。生产房间仍保留明确的未开放反馈，没有自动选图、加入或发布照片。

## 设计复核

- 重新获取86稿目录并详细检查[L72原图](design/L72.png)、[L73原图](design/L73.png)、[回退图层属性](design/annotations.txt)及[L72](design/L72-slices.json)/[L73切图清单](design/L73-slices.json)。原图750×1624，对应375×812逻辑参考；清单187.5×406为缩略尺寸，不能用于布局。
- L72是L53同一聊天容器的照片消息状态：右侧照片参考x188/y430、116×150，头像x314、宽46，照片右缘304。后续渲染须保持图像比例并在单图查看器显示原图，不拉伸或将整张设计图当页面。该批未实现照片布局，不能据此勾选视觉通过。
- L73是系统照片权限参考；系统PHPicker不要求全库访问，不能为了复刻稿件自行画Allow/Don't Allow或额外请求不需要的权限。相机权限仍按iOS实际能力处理，实体设备权限尚未验。
- L72两项切图、L73八项含重复；已核对现有ChatBack/ChatAdd/Photos/Camera/Location等本地资源。新取得[打开附件后的关闭图标](design/slices/FigmaSlicePNGa1c12b7d3f03fef7b283ff04aacd2570.png)已查看，留待UI批次映射，尚未打入生产包。没有把原稿示例照片当作演示消息。
- 完整Schema、精确渐变/圆角、字体版本仍无法取得。遵守用户“暂不登录、保留素材缺口”，不再要求登录，也不把回退属性称作完整原始Schema。

## 职责与事务

- [roomPhotos.ts](../../../h5/src/business/roomPhotos.ts)由同一个BusinessRuntime执行`chat.photo.begin/resolve/cancel/send`。本地规则：一条消息一张JPEG，沿已有2048最长边/10,000,000字节（10MB）规范；这是按L72补齐的实现决策，不是蓝湖隐藏规则。帖子六张上限不套用到聊天。
- 操作前保存`roomChatByAccount[userID].photoSelections[roomID] = {mediaOperationID, mediaID?}`，仍是原JSON/schema1可选字段。文字草稿及submissionID独立，选图/取消/发送照片均不清空文字。
- 原生选择器返回后由服务通过真实`media.inspect`证明采用文件；调用者自报尺寸/文件不会成为依据。冷恢复按操作ID查询所属账号已准备的JPEG，区分`picking`、空闲无文件和文件丢失；不再次自动弹选择器或发送。保存候选失败可用原操作恢复。
- 首次发送要求明确加入，成员变更、照片消息和候选清除同一原子提交成功才反馈。照片messageID使用同操作ID；同ID/同照片重试返回旧结果，冲突拒绝。即使已开始下一张候选，旧成功请求也不覆盖它。不同房间候选、文字草稿/消息不能复用此ID。
- 取消先执行同一原生取消，再原子移除私有操作；随后UI批次可用既有`media.release`清未引用资源。取消或写入失败不动成员、消息和文字。该批没有另建资源清理队列或业务库，未引用孤立文件仍沿现有TTL回收。

## 最少原生边界

- [NativeMediaFiles.swift](../../../WemuanoneBed/WemuanoneBed/NativeMediaFiles.swift)：JPEG侧车可选operationID仅作资源来源。旧无kind/无operationID的JPEG继续读取且不改写；安全DTO不导出ownerID/operationID或文件路径。
- [PhotoPickerCoordinator.swift](../../../WemuanoneBed/WemuanoneBed/PhotoPickerCoordinator.swift)：规范化操作UUID、标记所属来源并提供活动状态；继续只负责系统选取/拍摄、真实编码、会话及资源清理。没有原生加入/照片发布业务。
- [NativeStore.swift](../../../WemuanoneBed/WemuanoneBed/NativeStore.swift)：同`media.inspect`接受互斥的ids或operationID选择器；后者仅查询当前账号。私有待决操作在未写mediaID时仍保留该账号匹配文件。复制另一账号operationID不会跨账号保留或读取资源；含损坏mediaOperationID的声明保留所属资源，资源元数据读取失败时不执行猜测性GC。
- 只有显式photo-kind房间消息中的JPEG成为公开读取引用；候选/私有字段不公开。首次初始化演示消息表同样不得把他人私有文件授权为公开。已有帖子photo/voice公开引用亦按实际JPEG/AAC类型限定，原音不能伪装照片公开。
- 新增/更换媒体引用校验所有权，其他账号消息不可改写；DTO只投影kind对应公开字段。原生100项为文件资源安全上限，Vue才决定一条消息一张。
- 复用同一[ownership-schema-v1.json](../../../h5/src/data/ownership-schema-v1.json)的既有roomMessages/private-map策略，删除账号清本人照片消息、候选、已读引用、所有权文件与迁移备份，保留其他账号资料/私有文件。没有第二套删除归属表。
- [H5ContainerController.swift](../../../WemuanoneBed/WemuanoneBed/H5ContainerController.swift)仅在同一handler的operation查询补充活动状态。仍14项原生方法、唯一`wemua` Bridge、同一媒体scheme，不新增Web数据库/HTTP服务/后端。

## 验证及限制

具体数量、最终产物和数据比对见[results.json](results.json)、[bundle-check.json](bundle-check.json)、[data-check.json](data-check.json)；截图见[索引](SCREENSHOTS.md)。

- 编译：[最终生产H5构建](final-build.log)与[sync](final-sync.log)通过；[Debug测试构建](final-test-build.log)、[最终Release](delivery-release-build.log)通过。产物147项含bundle-manifest；校验脚本打印146项指清单所列负载文件，并非缺文件。生产无设计平台远程地址、开发机路径或QA夹具。
- Web：[最终完整555项](final-full-web.log)通过，包含14项新增照片服务测试、既有英泰320/375/390/430页面、文字聊天、认证、注册、动态、搜索、测试、安全与删除等回归。Web活动选择/文件失败用MemoryPlatform验证，不是系统相册权限验收。
- 原生：[SE](native-se-final-summary.json)/[Max](native-max-final-summary.json)最终各80项通过，新增10项验证真实JPEG/AAC字节、旧元数据兼容、所属操作查询、GC保留/释放、跨账号隔离、首次种子授权拒绝、文件丢失、写入失败及账号删除/备份。测试写临时目录，未向真实QA账号注入照片消息。此后只修改Vue迟到请求幂等及文档；最终Vue完整回归与Release复验单独列证，不声称原生平台批次覆盖之后的业务改动。
- 最终源码的实际Release回归双机各1/1，只覆盖原有房间英泰、输入聚焦/空白收起/再聚焦、安全区、附件面板、返回及退出；不将其称为完整照片流程。[SE最终结果](native-ui-se-delivery-summary.json)、[Max最终结果](native-ui-max-delivery-summary.json)对应delivery截图和最终产物比对。两台系统Reduce Motion均实际读取为1。
- 已查看最终原始EN/TH截图：SE两种App语言下可见完整英文按键，Max仍只有工具栏；标题在系统状态栏下，输入/发送可触达，无蓝环叠加。TH正文、标签与附件文案未见水平裁切；用户原英文QA文字保留原文。未操作真实泰语IME或字符键，不能由聚焦专项关闭Max矩阵/旧L7门槛。照片UI尚无可比运行截图；精确字体/渐变等差异继续登记。
- 初次48项定向Web有一项测试把待决操作不匹配与已有文字消息ID冲突叠加，得到合法stale提示；隔离两个场景后48项通过。之后补迟到请求与新候选共存测试，最终完整回归另列，不混用版本。
- 首轮原生79项是补首次种子授权防护前版本；最终80项替代，不能相加。初次UI配置只改UITargetAppPath，仍被DependentProductPaths装入Debug。该批结果保留为`native-ui-*.log`及screenshots/se、max；修正两处依赖并移除非UI测试目标后重新验，实际Release证据另列，按可执行文件hash确认。
- 不接真实通信，不重复初始化，不卸载或擦除设备；[数据比对](data-check.json)确认两台原有账号4/6、房间消息各15、媒体文件12/8与其他业务数据保持，前后完整业务JSON结构相同、媒体含侧车逐文件hash相同。最终正常退出、语言EN、EULA不变。所有新测试数据集中于H5夹具，原生仅读取夹具，不增加原生演示题库/消息。
- 照片实际入口、预览/确认/取消/恢复、发送/查看和系统相册生命周期未验。实体机暂不使用；相机、实际授权拒绝、iOS17.0、VoiceOver、泰语系统IME等缺口保留。Max完整可见软件键盘与旧L7专项不因焦点测试通过而关闭。

## 修改文件

- Vue服务/类型：[roomPhotos.ts](../../../h5/src/business/roomPhotos.ts)、[roomChat.ts](../../../h5/src/business/roomChat.ts)、[runtime.ts](../../../h5/src/business/runtime.ts)、[models.ts](../../../h5/src/business/models.ts)、[state.ts](../../../h5/src/services/state.ts)、[photos.ts](../../../h5/src/services/photos.ts)。[MainPage.vue](../../../h5/src/components/MainPage.vue)仅补未来照片消息的真实摘要标签；[en](../../../h5/src/locales/en.json)/[th](../../../h5/src/locales/th.json)增加对应反馈，没有语言入口变化。
- 原生文件边界为上列四个Swift文件，没有恢复旧UIKit业务页面。
- 测试：[room-photos-business.spec.ts](../../../h5/tests/room-photos-business.spec.ts)、[memory-platform.ts](../../../h5/tests/memory-platform.ts)、[platform.json](../../../h5/tests/fixtures/platform.json)、[WemuaStoreTests.swift](../../../WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift)。
- 记录：[AGENTS](../../../AGENTS.md)、[业务流程](../../WEMUA_APP_FLOW.md)、[业务规则](../../WEMUA_PRODUCT_RULES.md)、[迁移计划](../../WEMUA_H5_MIGRATION_PLAN.md)、[迁移验收](../../WEMUA_H5_MIGRATION_VERIFICATION.md)、[全业务迁移](../../WEMUA_VUE_BUSINESS_MIGRATION.md)、[contracts](../../h5-migration/contracts.json)、[设计清单](../../lanhu-design-inventory.json)及本目录按分项更新；iOS H5目录是生产脚本同步产物。源码hash见[source-hashes.json](source-hashes.json)。

## 可执行复验与下一子批

1. `h5`目录执行`npm run build`、`npm run sync:ios`及`npm test -- --workers=1`，检查最终555项、无跳过/重试、英泰四宽度现有页面正常。
2. `WemuaAuthQA` Debug `build-for-testing`，只在本记录SE3/iOS17.5（7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F）和17 Pro Max/iOS26.5（6238E15B-1AA1-4A31-8981-C743DD1F2791，440pt）跑WemuaStoreTests，要求实际80项/0失败。不要借机运行会删除/重注册旧QA账号的UI场景。
3. 用`WemuanoneBed`构建Release。UI专用xctestrun的UITargetAppPath和DependentProductPaths都绑定Release，移除StoreTests目标；仅运行test23既有文字焦点/返回回归。比对dist、同步目录、Release与已装包H5以及App可执行文件。原始命令保留在本目录日志。
4. 后续继续同RoomChatPage接Photos/Camera：先持久化begin→系统pick（用同操作ID）→resolve→候选预览→明确发送/首次加入确认；失败重试不换ID，返回/冷启动恢复候选。加入取消、换账号和页面离开须清系统请求，文字草稿保留。
5. 接L72照片气泡与现有单图查看器，处理加载失败/关闭、触摸取消、消息折叠不泄露照片ID和真实摘要。实际操作相册取消/选取、保存失败恢复、重启、A/B及删除，再补英泰四宽度和双机照片截图。L73只作为系统行为参考，不画伪权限窗。表情/位置/语音/私信/通话、抽卡/StoreKit各有独立依赖，不提前勾选。
