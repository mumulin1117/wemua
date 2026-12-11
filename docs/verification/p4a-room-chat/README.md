# P4-A 房间文字讨论：服务与存储依赖

**后续页面进度：** 本文件保留依赖批次事实；Vue产品房间与摘要已在后续接通，当前分项验收见[UI记录](ui/README.md)，不能将下方历史“只读”描述当作最新产品入口状态。

2026-11-12。本批承接既定P4计划，**尚未开放产品聊天页面**。当前房间仍为只读承接，消息Tab仍无本批新入口。以下服务及平台测试不能当作实际发送页面、系统键盘、完整P4/H3/H2或项目完成。

## 原稿核对与计划纠正

- 已重新核对L53、L74原PNG、回退图层属性和切图清单，见[原图L53](design/L53.png)、[原图L74](design/L74.png)、[图层记录](design/annotations.txt)。二者为同一房间容器的本地话题卡与附件面板状态，后续复用一个Vue页面。
- **L71误归属已纠正**：[原图](design/L71.png)明确显示Search rooms、small搜索词、房间结果及系统搜索键盘。它属于搜索状态，不是群聊输入。设计清单、路由清单与流程计划同步修正；86个设计ID仍唯一完整，没有删稿。
- L53/L74合并去重后已下载并验证13个独立PNG，见[字节/尺寸清单](design/downloads.json)、[L53切图来源](design/L53-slices.json)、[L74来源](design/L74-slices.json)。这些目前是开发核对源文件，**未整页打包成产品页面**；后续接UI前逐一核对图标像素与名称。部分切图分组同名/误名，不能仅凭名称选用。
- 原稿基准375×812，原PNG为2倍栅格；清单187.5宽缩略图不能作布局基准。后续文字、头像、气泡和输入栏按逻辑尺寸、弹性宽度与Safe Area实现，不画原稿中的状态栏/Home Indicator。系统键盘由iOS承担。
- 关键回退参数：头像46；正文气泡约248宽、左右不同底色/描边；输入栏45高、发送与加号44；本地话题卡345.5×63。完整Schema、精确渐变/阴影/字体版本仍未取得，**不能称像素精确还原**。用户已选择不登录蓝湖，保留缺口，不重复索取。

## 已实现边界

- [roomChat.ts](../../../h5/src/business/roomChat.ts)是唯一文字业务服务，执行发送1–500个可见字符、明确加入确认、稳定提交ID、失败保留、旧草稿重放保护、已读及话题卡关闭规则。[规则第13节](../../WEMUA_PRODUCT_RULES.md)明确哪些属于补齐的实施决策，并非原图事实。
- 同一schema1 JSON增加可选`roomChats`和`roomChatByAccount`，不使用Web数据库。成员加入、消息保存与草稿清理一次提交；未加入时浏览/读操作不建立成员或会话。
- 14条独立英泰演示消息按实际演示成员关联，仅缺失时初始化；没有当前用户假消息、自动回复、虚假在线状态或网络请求。
- Snapshot仅暴露当前账号的草稿/已读/关闭状态。被任一方向拉黑的消息仅折叠ID与时间，不暴露正文、姓名、头像，不计入未读；不踢出成员。
- NativeStore只补当前账号私有投影与所有权合并：不能改其他成员、他人消息或私有字段；公开消息DTO使用字段白名单。原生未增加`chat.*`方法，不承担文字限额、加入确认或未读业务，Bridge仍14项。
- [同一删除归属清单](../../../h5/src/data/ownership-schema-v1.json)增加本人消息、私有状态与已删消息的跨账号已读引用清理。保留他人消息/草稿，备份按同清单处理，不增加第二个业务库。
- 损坏私有草稿/已读或消息表时返回可恢复失败，保留原数据，不静默重置或重新种子化。

## 验证证据

测试命令与最终结果见[汇总](results.json)：完整Web 522/522；最终补充损坏私有状态、消息表与目录恢复后定向74/74；两台原生各70/70，无跳过/重试。完整Web是最终目录保护前的版本，后续变更只由最终定向与生产构建覆盖，不声称又执行了一次完整回归。原始日志保留初次失败及修正过程，不把失败批次改写为通过：初次A/B测试误用了A已发送的全局消息ID作为B草稿ID，服务正确拒绝，随后修正测试身份ID，未削弱校验。

- [服务定向](service-web.log)：初版相关71项通过；后加损坏数据保护后的结果单列在最终汇总。
- [SE原生](native-se.log)、[Max原生](native-max.log)：各实际执行70项、0失败。新7项保护私有投影、其他账号消息、成员资格、冲突ID、种子身份伪装、原子失败与删除归属；使用随机临时目录，**不是用户聊天流程**。
- [完整Web回归](full-web.log)及[最终定向](final-web.log)分开记录，区分最终补充的损坏数据分支。
- [最终Release构建](final-release-build.log)、[生产构建](final-build.log)、[同步](final-sync.log)、[文件一致性](bundle-check.json)分别报告。135个文件在dist、原生同步目录、最终Release与两台已安装H5完全一致，实际可执行文件亦一致；覆盖安装不卸载/清除数据。[首次Release日志](release-build.log)中的既有Photos并发捕获警告与AppIntents元数据警告保留，不宣称零警告。
- [实际专用设备数据审计](data-check.json)：SE账号4、Max账号6；账号、社区、目录、天气逐ID值、测试、发布、安全、注册及原媒体字节不变。新增14条仅演示消息，无当前账号消息、无私有聊天状态、无自动加入。语言EN/EULA保持，正常退出状态保持。未使用实体机或其他模拟器。

## 下一项及未验证

下一批接通L53/L74共用Vue房间容器、草稿输入、首次发送加入确认、成功后回显、失败重试、消息摘要/已读及返回恢复；再实际操作英泰、四宽度、SE与Max的WKWebView流程。缺稿的必要状态沿用既有视觉，不能删控件省略。

本批无产品聊天运行截图，不用服务测试充当视觉证据。[SE启动截图](se-release-launch.png)、[Max启动截图](max-release-launch.png)只证明最终Release实际加载欢迎页，不能证明新聊天UI或键盘通过。320/375/390/430现有页面回归见Web结果；新聊天布局仍未实现。键盘既有失败见[独立专项](../account-removal/keyboard/README.md)，Mac未解锁前不重复重启设备或伪造键盘。实体机、iOS17.0、实际录音、精确素材参数继续留缺口。聊天照片/语音/表情/位置、私信、通话、抽卡及StoreKit不属于本依赖批次完成项。

## 修改文件

- 产品服务：[roomChat.ts](../../../h5/src/business/roomChat.ts)（文字规则/私有状态校验）、[runtime.ts](../../../h5/src/business/runtime.ts)（初始化/执行/投影）、[models.ts](../../../h5/src/business/models.ts)及[state.ts](../../../h5/src/services/state.ts)（稳定数据类型）。
- 数据：[room-chat-demo.json](../../../h5/src/data/room-chat-demo.json)（英泰独立演示身份）、[ownership-schema-v1.json](../../../h5/src/data/ownership-schema-v1.json)（删除范围）；文案[en](../../../h5/src/locales/en.json)、[th](../../../h5/src/locales/th.json)仅增加错误反馈。
- 平台：[NativeStore.swift](../../../WemuanoneBed/WemuanoneBed/NativeStore.swift)只增加存储保护，不增加原生业务方法。
- 测试：[room-chat-business.spec.ts](../../../h5/tests/room-chat-business.spec.ts)、[memory-platform.ts](../../../h5/tests/memory-platform.ts)、[platform.json](../../../h5/tests/fixtures/platform.json)、[WemuaStoreTests.swift](../../../WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift)；测试数据不放进产品包。
- 记录：[AGENTS](../../../AGENTS.md)、[流程](../../WEMUA_APP_FLOW.md)、[规则](../../WEMUA_PRODUCT_RULES.md)、[迁移计划](../../WEMUA_H5_MIGRATION_PLAN.md)、[迁移验收](../../WEMUA_H5_MIGRATION_VERIFICATION.md)、[设计清单](../../lanhu-design-inventory.json)、[路由](../../h5-migration/routes.json)、[契约](../../h5-migration/contracts.json)及本目录证据。同步生成的原生H5资源与同一删除清单由现有构建脚本更新，见文件一致性清单；不手改生成产物。

## 复验命令与步骤

1. `h5`内执行`npm run build`与`npm run sync:ios`；核对没有远端设计URL/开发机路径/测试数据进入生产资源。
2. `npx playwright test tests/account-removal-runtime.spec.ts tests/account-removal.spec.ts tests/business.spec.ts tests/room-chat-business.spec.ts tests/social-safety-business.spec.ts --workers=2`验证确认、取消/拒绝、失败不加入、同ID重试、草稿冷恢复、A/B隔离、拉黑与删除。完整页面回归命令为`npm test -- --workers=1`；新增损坏目录保护后定向结果另列，不将此前完整回归描述为覆盖之后所有源文件。
3. 用`WemuaAuthQA` Debug `build-for-testing`，分别在本记录两台专用模拟器执行`WemuaStoreTests`，实际用例数须为70且失败为0；不要运行账号删除产品UITest或擦除已有资料来验证平台临时目录测试。
4. 用`WemuanoneBed` Release构建、覆盖安装并启动；比对dist、原生同步目录、Release包和已装包H5的文件集合及每项SHA256。保持现有账号4/6与媒体12/8，不能卸载重置。
5. 本批产品仍只读。后续UI接通后，再执行房间列表→同roomID→输入→取消加入→再次确认→真实保存→返回摘要→冷启动→A/B切换的产品黑盒流程；本记录不提前勾选这些步骤。
