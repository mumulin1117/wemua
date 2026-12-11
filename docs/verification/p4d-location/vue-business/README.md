# P4-D Vue位置业务依赖验收

2026-11-13，接续[系统位置边界](../foundation/README.md)。本批实现候选/确认/消息/私有投影与删除归属，**未开放产品Location入口，未接L49/L50页面**。系统服务正常地点匹配仍未通过，不关闭完整P4-D/H3/H2或项目。

## 实现范围

- `h5/src/business/roomLocations.ts`：三个Vue业务方法`chat.location.select/send/discard`，严格四字段location DTO、稳定ID、明确替换/加入、原子保存、幂等、取消/失败与旧请求保护。
- `models.ts`、`roomChat.ts`、`runtime.ts`、`services/state.ts`：schema1可选的`locationSelections[roomID]`及kind=location消息，当前账号私有恢复、公共snapshot与拉黑剔除地点。没有新增原生业务方法、Web数据库、位置演示种子或默认定位。
- `roomPhotos.ts`、`roomExpressions.ts`与文字分支：防止其他消息/候选复用待发位置ID，保留不同附件和独立文字草稿。发送位置只清对应候选，不替换其他内容。
- `NativeStore.swift`：仅追加位置公开DTO的类型/字段投影与所有权合并；坐标资格、名称上限、候选、加入及发布仍在Vue。经纬度必须是有限数值，不能用Bool/嵌套对象夹带私有数据；位置引用不能授予媒体读取资格。原有未知私有字段可在受保护旧记录中保留，不因此对其他账号公开。
- `h5/src/locales/en.json/th.json`：五条业务错误/显示键，只支持EN/TH。输入/地点原文不随语言切换变化。

生效业务规则见[第16节](../../../WEMUA_PRODUCT_RULES.md)。同一`wemua` handler仍17项，新增的三个chat方法只在BusinessRuntime，不恢复原生H5Service/业务Models。数据仍落原wemua-state-v1.json、schema1；候选只在首次明确选择时出现，不重置旧账号。

### 数据形状与操作

```text
SharedLocation = { latitude:number, longitude:number, title:string, address:string }
private roomChatByAccount[userID].locationSelections[roomID] = { submissionID:UUID, location }
public roomChats.messages[] = { id:submissionID, roomID, authorID, kind:location, location, createdAt }
```

纬度[-90,90]/经度[-180,180]，0有效；名称200、地址500用户可见字符。允许空名称/地址保存真实坐标，不补示例名称或将它标为“认证当前定位”。后续UI保留标题/说明组件，以本地化所选位置/实际坐标呈现必要空状态；这不是蓝湖精确文案已取得。原生地图投影的Mercator边界与业务WGS84数据范围分别处理，极地/世界边缘UI仍待验。

- select参数：`{roomID,submissionID,location,replacesSubmissionID?}`。同ID同内容幂等；新ID替换旧候选必须指定当前旧ID，写入失败旧值不变。
- send参数：`{roomID,submissionID,location,confirmJoin}`。必须匹配候选；未加入时confirmJoin=true。成员、消息和候选清理同一commit；已成功同ID同内容重试返回原记录且不擦新候选。
- discard参数：`{roomID,submissionID}`。只删除该候选；旧ID不能删新选择，已发送ID不能冒充撤回。关闭/中性取消不调用discard。失败后的原有不确定提交按bootstrap对账。

公开四字段不含accuracy、采集timestamp、原始fix、query、context/operation、图片、路径或mediaID。只有message.createdAt表示发布时刻，不声称它是定位采集时刻。分享本身可能识别用户，不增加匿名保证。

## 编译与测试

- [生产构建/资源审计](h5-build.log)、[sync](h5-sync.log)、[Debug测试构建](native-build.log)、[Release](release-build.log)通过。旧PhotoPicker Swift6捕获警告及AppIntents提取提示仍在日志，不将它们写成新位置代码错误。
- [Web业务/删除/账号回归](web.log)：**92/92，0失败/跳过/重试**，结构化结果[JSON](web-results.json)。其中位置10项，覆盖私有持久化、独立附件、校验/空名称/零坐标、明确替换与失败、加入/发送原子性、并发/旧重试、ID冲突、损坏数据保留、EN/TH、A/B、拉黑及归属删除。此前44/56项重叠批次不累加为新通过数。
- SE3/iOS17.5/375pt：[102/102](se-summary.json)，见[日志](se.log)。
- iPhone17 Pro Max/iOS26.5/440pt：[102/102](max-summary.json)，见[日志](max.log)。

**范围必须分清：** 当前发现104个原生测试，本批命令明确排除2项：`testLocationSystemMapSearchReverseUseActualProviderAndLeaveBusinessUntouched`（上批正常地点匹配仍失败）、`testLocationActualSimulatorOneShotWithExplicitSetup`（本批未重复CLI授权/模拟坐标设置）。它们没有被删除或计作通过，XCTest只选择了102项；不能说完整104项通过。前批99项中的真实正结果失败继续见[原记录](../foundation/README.md)。

本批新增5项平台测试：公开字段/私有候选、他人不可改写、类型与媒体资格、原子写失败，以及实际Vue→Bridge→保护文件完整往返。其余97项是已选中的平台回归。没有修改设备时钟、权限、位置模拟、实体机或其他模拟器，也没有运行会一次性加入/发送的产品UI用例。

## 实际Vue与原生落盘往返

`generate-room-location-probe.mjs`以当前依赖构建**同一BusinessRuntime和生产bridgeCall**的测试IIFE，输入/脚本均由h5/tests拥有；不是复制一份业务实现，也不是MemoryPlatform。只加载在临时测试页，并经原生产CSP、同一H5ContainerController/handler操作每个XCTest独立的受保护NativeStore。临时页不进生产H5。

双机实际执行四阶段：

1. select：保留原文字draft ID、修改QA文字并保存位置候选；新建BusinessRuntime重新通过Bridge读取，候选/草稿在、仍未加入、原3条消息未增。
2. send：未确认加入实际拒绝；确认后保存一次，重复请求不新增；选下一候选后旧成功发送仍不擦它；切TH地点原文和ID保持。
3. other：真实vault登录B，读不到A私有候选，能读A已公开四字段；B明确确认发送自己的位置并保留下一候选；拉黑A后snapshot剔除A的坐标/名称/头像，A私有数据不被B操作重置。
4. remove：用A当前密码走实际BusinessRuntime删除开始/继续/ack；主文件和测试迁移备份中的A消息/候选及B的已删消息已读引用均被清理。B消息及B候选保留，即便其中坐标值与A相同，也不按数值误删。

真实运行JSON：SE[往返](se-Room-location-actual-Vue-native-roundtrip.json)、Max[往返](max-Room-location-actual-Vue-native-roundtrip.json)；[SE附件索引](se-roundtrip-attachments.json)、[Max附件索引](max-roundtrip-attachments.json)。位置名称与坐标是明确标记的**合成QA数据**，没有系统定位/反查冒充或发送真实消息。这里的新Runtime重读不等于产品杀进程测试。

## 数据与视觉影响

[最终审计](bundle-data-check.json)：当前H5、同步资源、Release、已装H5共195文件逐项相同，已装可执行文件匹配本批Release。重建JS包含新业务与翻译，不能称与前一Release二进制未变；CSS文件hash保持原值，未修改布局或素材。

两台App**整份**业务JSON与工程外原基线一致，原媒体逐文件SHA一致；SE4账号/18消息/14媒体文件，Max6账号/18消息/10媒体文件，schema1/EN/已退出保持。测试发布与删除只发生在临时Store，未向实际QA账号添加坐标、候选、成员或消息。原含凭证文件不进仓库，也未写回备份或卸载App。

本批没有产品页面视觉交付或新增产品截图。L49位置卡、L50地图/搜索/确认、L51实际系统授权、聊天摘要显示与触摸/键盘均未接入；当前普通入口仍明确未开放。上批地图诊断截图不拿来充当本批位置卡还原。完整Schema/字体/渐变、实体机/iOS17.0、旧键盘/辅助功能缺口继续保留。

## 下一步与复现

下一批接Vue位置会话和L50/L49：真实系统current/map/search/reverse DTO → 内存浏览/选择与取消 → 明确候选保存/保留/丢弃 → 首次加入确认与保存后位置卡/真实摘要。采用原始标记/控件切图，落实Safe Area、visualViewport单次避让、pointer全生命周期、EN/TH与320/375/390/430；恢复已有候选时不重新定位或自动发送。正常地点匹配失败只阻塞该正结果验收，继续真实空结果、坐标选择、失败/重试等独立部分，不用假地点替代。

复现按序：

1. h5下执行`npm run build`、`npm run sync:ios`；执行本批7个spec文件（原命令见web.log），位置单项可选`tests/room-locations-business.spec.ts`。
2. 项目根执行`node h5/tests/fixtures/generate-room-location-probe.mjs`；以WemuaAuthQA build-for-testing，见native-build.log。从xctestrun复制并只移除WemuaAuthUITests项。
3. 对本报告两UUID按日志`test-without-building`。复现102范围要显式保留那两项skip-testing参数；只跑新增依赖可逐项选择5个`testRoomLocation...`方法。不要将其改成生产测试写入或注册/删除实际QA账号。
4. install当前Release（不uninstall/erase），用`verify-location-map-probe-qa.py`指定本批Release/output/scope做只读整份JSON、媒体和产物审计。已有后续用户操作时停止旧基线比较，不回写原JSON。

修改文件和来源hash见[CHANGES](CHANGES.md)、[source-hashes](source-hashes.json)。只有有证据的依赖子项登记完成，不关闭完整P4-D/H3/H2。
