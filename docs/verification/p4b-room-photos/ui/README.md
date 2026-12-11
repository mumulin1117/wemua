# P4-B Vue 房间照片页面与实际系统选图

2026-11-13。承接[服务/文件依赖](../README.md)。本批开放房间Photos/Camera入口、私有候选、确认发送、照片消息和查看器；仍不代表完整P4/H3/H2或全部设备/权限/精确视觉门槛通过。机器结果见[results.json](results.json)、[产物](bundle-check.json)、[数据](data-check.json)；[截图索引](SCREENSHOTS.md)区分Web、系统选择、私有候选与已发送状态。

## 实现与蓝湖依据

- 修改前再次检查[L72原图](../design/L72.png)、[L73原图](../design/L73.png)、[回退图层属性](../design/annotations.txt)及两份切图清单。原图750×1624按375×812逻辑基准；没有按187.5宽缩略图布局或把系统状态栏/整图放进H5。
- [RoomChatPage.vue](../../../../h5/src/components/RoomChatPage.vue)继续一个房间容器。照片消息同roomID/messageID/authorID展示，沿L72的116×150、本人头像46、头像与照片右缘间距10、姓名与照片间距9；头像与姓名仍读取实际身份。缩略图`object-fit:cover`保持比例，查看器`contain`显示完整图片。圆角10为沿现有规范及原图核对的近似值，不能称取得了精确Schema。
- [RoomPhotoComposer.vue](../../../../h5/src/components/RoomPhotoComposer.vue)为必要的原生选图后确认/失败/恢复状态，沿已有notice-dialog与按钮规范，不冒称蓝湖新增原稿。先等待文字保存，再持久化begin，才触发同一`media.pick`；系统选取完成后resolve使用真实文件证明，不自动发送。第一次发送按钮明确确认加入；本地规则和原子写入继续由BusinessRuntime执行，原生没有新增业务。
- 候选独立于文字：Keep for later关闭弹层但保留私有引用；Continue恢复同候选；Discard先取消生产/提交清引用，再尝试释放资源。失败可重试，取消未决提交须bootstrap对账。物理释放失败仍沿既有孤立文件GC兜底，不另建清理业务库。
- 冷启动或重新进入有候选的房间自动校验恢复；不存在候选/文件的取消状态返回房间，缺文件提示与再次读取保留操作入口。目录损坏时不能被不可见照片弹层锁住返回。公共文字草稿、稳定ID和来源导航不改变。
- pending入口位于已有可滚动反馈区，避免小视口时与长文本/错误说明一起扩大固定footer；输入与发送仍在其下。没有删除插图、文字或缩小44触摸区域。Web276高只是可用视口专项，不伪装系统键盘。
- [PhotoViewer.vue](../../../../h5/src/components/PhotoViewer.vue)复用到房间，增加祖先链inert隔离、焦点恢复与Escape关闭；关闭图标改用已有ChatTrayClose真实本地切图。与原发布器/动态图片共用，故回归相关页面。L73新下载的旋转切图带额外透明包围框，未直接压成44导致图标缩小；继续使用L74已核对的44逻辑切图，不用CSS生成图标。
- L73仅为系统权限参考。相册采用已有PHPicker，无额外全库授权或伪造Allow弹窗；相机走已有系统能力，在两台模拟器实际返回不可拍摄。没有声称验证实体权限拒绝、相机拍摄或视频附件。
- EN/TH文案仅在locales；语言入口仍仅Settings。全部操作使用TouchButton的pointer移动、取消/失去捕获语义。输入保留编辑/复制粘贴约束，图片禁止拖拽；系统能力仍沿唯一wemua Bridge，生产Swift本批未修改。

## 编译、交互与视觉分别记录

- **编译：** [最终H5构建](availability-build.log)、[sync](availability-sync.log)、[Release](availability-release-build.log)及[后续UITest构建](continuation-test-build.log)通过。147项产物含bundle-manifest；验证脚本打印146指负载文件。最终产物与实际已装包的H5/可执行文件比对另见清单，没有远程设计地址、开发机路径或测试夹具进入生产包。
- **Web交互：** [最终完整573项](availability-full-web.log)与[18项照片专项](availability-web.log)均通过，无重试/跳过；两批分开记录。先前[571项](delivery-full-web.log)、[572项](final-full-web.log)各为补充前版本，不与最终用例相加。包含英泰320/375/390/430、真实ID/规则、预览不加入、保存失败、候选冷恢复、未知提交对账、丢文件/图片读取失败、保留文字、取消/拖离/lostcapture、查看器底层隔离、短可用高度以及初始/恢复中目录不可用的可返回状态。失败由H5平台夹具提供，不把它说成实际系统拒绝/磁盘故障。原图所需照片框375宽时右缘304、宽116、高150有实际几何断言。
- **原生平台：** 本批未改生产Swift，沿[上一依赖批次双机各80项](../README.md)的JPEG/AAC读取、所有权、GC及删除保护证据；没有在本批把它们重复累加或称为实体相机通过。
- **系统选图/私有候选：** 专用SE3/iOS17.5与17 Pro Max/iOS26.5，test24各1/1，实际打开系统相册→取消→文字保留→相机不可用→再选一张真实QA照片→保留→杀进程恢复同候选→B账号不能看到私有候选。私有阶段前后消息仍各15，仅增加一份JPEG/侧车，见[分段审计](private-data-check.json)。这阶段在pending布局收尾前构建执行，其产物独立保存在[private-phase-package](private-phase-package.json)，不冒称与最终包完全相同。
- **发送与公开读取：** test25使用上述同一候选。Max完整链路1/1：Settings切泰语、确认保存、文字保留、查看/关闭、真实摘要、重启后同照片、切回EN、B账号只读查看公开照片后退出。SE完成发送、本人查看、摘要与冷恢复，随后B查看步骤失败，保留[失败批次](native-se-send-summary.json)，不把整批说成通过。
- **SE失败定位：** 通用reveal从x97%外侧15px空白起手，未滚动`.chat-scroll`；AX照片y535–685仍在正文可见区下，最终轻点中心落到输入栏、键盘出现。测试增加正文内x80%真实拖动，并要求整张照片在头部和composer之间才轻点；不注入JS滚动、不修改数据、不删除重发。后续只读test26与英泰焦点test23结果另列，不能覆盖原失败记录。
- **补验及最终包：** [SE](native-se-continuation-summary.json)实际2/2（test23焦点及test26只读查看），[Max](native-max-continuation-summary.json)实际1/1（仅test23被执行）；不能因命令筛选两个用例就把Max记成2项。之后补失败缩略图重读，双机只读test26各1/1；再补恢复中目录错误的可返回保护，最终包[SE](native-se-availability-summary.json)/[Max](native-max-availability-summary.json)各1/1通过，不冒称前批已覆盖之后改动。没有在已发送状态重跑test25，也没有新增第二张图片。
- **读图测试修正：** 新增公开图重试用例的初稿错误要求同一WebView已经解码的预览立即消失；其失败日志保留为thumbnail-full-web.log。改为无图像缓存的新WebView冷加载失败，才能验证真实错误→查看器重试→关闭后缩略图恢复；该版本17项专项通过，后续再增目录恢复专项。未因此放宽生产CSP或更换真实图片读取方式。
- **视觉：** 已查看Web可比375×812、原始SE与Max确认/消息/查看器截图。照片框比例、裁切、完整图片、真实本地图标、英泰文案和主要操作可见性分项核对。实际成员4、QA头像、文本、时间、天气全景照片与蓝湖示例人物不同，不能为截图冒充示例数据。文字草稿仍保留，所以输入框可能多行；实际滚动/较短SE高度下消息位置随内容变化。
- 完整Schema、精确字体版本/渐变/圆角仍缺，第二个文字气泡的原稿宽度/断行等P4-A既有差异保留；不能宣称逐像素全通过。当前照片功能不改变它们。Max完整可见软件键盘、旧L7独立专项、真实泰语IME、复制粘贴/VoiceOver、iOS17.0及实体相机/拒绝权限仍保留缺口。用户暂不登录蓝湖、暂不使用实体机的选择继续有效。

## 数据与阶段边界

仍为原wemua-state-v1.json/schema1，使用既有photoSelections和photo-kind消息；没有新增Web数据库、Bridge方法或原生演示数据。[审计](data-check.json)确认账号仍4/6、原15条消息不变，每台仅增加1条确认发送的QA照片。媒体文件12→14/8→10，仅新增该JPEG及侧车，冷恢复到发送后文件hash未变。文字、他人私有聊天、成员、动态/测试/安全/收藏/钱包等保留。情绪数组因既有账号合并可重排，但稳定ID、数量和每项内容均不变；不将数组顺序误报为丢数据或说成文件逐字节不变。最终已退出、EN、EULA保留，Reduce Motion实际为1。公开图像不等于泄露原音/其他候选。

相册/相机入口已接通不等于完整P4照片验收；本批实体能力缺口继续留账。表情、位置、房间语音、私信、关注/视频、抽卡与StoreKit未因照片接通而完成。下一可执行子项为L52/L75表情选择、发送/重播及实际资源播放，先按原图与资源接收记录核对，不接真实通信或AI。

## 修改文件与复验

- 页面：[RoomPhotoComposer.vue](../../../../h5/src/components/RoomPhotoComposer.vue)、[RoomChatPage.vue](../../../../h5/src/components/RoomChatPage.vue)、[PhotoViewer.vue](../../../../h5/src/components/PhotoViewer.vue)。没有新增原生业务页面或生产Swift职责。
- 样式：[chat.css](../../../../h5/src/styles/chat.css)、[main.css](../../../../h5/src/styles/main.css)；文案：[en](../../../../h5/src/locales/en.json)、[th](../../../../h5/src/locales/th.json)。
- 测试：[room-photo-fixture.ts](../../../../h5/tests/room-photo-fixture.ts)、[room-photos-ui.spec.ts](../../../../h5/tests/room-photos-ui.spec.ts)、[chat-fixture.ts](../../../../h5/tests/chat-fixture.ts)、[chat-ui.spec.ts](../../../../h5/tests/chat-ui.spec.ts)、[photos-ui.spec.ts](../../../../h5/tests/photos-ui.spec.ts)、[platform.json](../../../../h5/tests/fixtures/platform.json)、[WemuaH5UITests.swift](../../../../WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift)。旧test22的未开放提示转测Expression，不再假定Photos未实现。
- 记录：[AGENTS](../../../../AGENTS.md)、[业务流程](../../../WEMUA_APP_FLOW.md)、[业务规则](../../../WEMUA_PRODUCT_RULES.md)、[迁移计划](../../../WEMUA_H5_MIGRATION_PLAN.md)、[迁移验收](../../../WEMUA_H5_MIGRATION_VERIFICATION.md)、[全业务迁移](../../../WEMUA_VUE_BUSINESS_MIGRATION.md)、[contracts](../../../h5-migration/contracts.json)、[设计清单](../../../lanhu-design-inventory.json)及[前批记录](../README.md)仅按本子项更新；原生H5目录由脚本生成。[source-hashes.json](source-hashes.json)保存本批源码指纹。

在`h5`运行`npm run build`、`npm run sync:ios`、`npm test -- --workers=1`。生产仍用WemuanoneBed Release；WemuaAuthQA Debug只构建测试runner。UI专用xctestrun必须同时将UITargetAppPath/DependentProductPaths绑定Release且移除StoreTests目标，防止再安装Debug App。只在专用SE 7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F与Max 6238E15B-1AA1-4A31-8981-C743DD1F2791运行，不卸载/擦除/改系统时间。

黑盒：登录→已加入或可浏览房间→加号→Photos→系统取消/再次选取→保留→冷启动→候选恢复→明确加入/发送→同roomID照片/摘要→查看关闭→切语言/账号。首次加入、写失败/超时和缺文件由专用Web数据验证，实际系统流程与平台单元证据分开。当前test24/25各有明确前置（无候选/有候选且未发），**不能在现在已发送状态直接重跑**；test23/26可只读回归，必须保持QA文字，不覆盖无关输入。
