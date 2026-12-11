# P4-A Vue 房间文字页面与消息摘要

2026-11-12。承接[服务/存储依赖](../README.md)。本批接通并验证本地文字页面、摘要与账号隔离；**不代表完整聊天媒体、私信、通话、P4/H3/H2完成**。最终结果见[results.json](results.json)，截图见[SCREENSHOTS.md](SCREENSHOTS.md)。

## 实现与设计依据

- [RoomChatPage.vue](../../../../h5/src/components/RoomChatPage.vue)复用L53/L74一个容器：实际房间名/成员数、固定头部、内部消息滚动、本人/他人气泡、本地话题卡、输入栏和四图标附件面板。不绘制设计图系统状态栏或Home Indicator，不显示假在线人数。
- [chat.css](../../../../h5/src/styles/chat.css)沿375×812逻辑坐标还原17/13/12/11字号、颜色、气泡及阴影、46头像、45输入栏、44发送与附件按钮。返回图标落在x15，搜索/目录等页面不改变；麦克风44触摸框向15px页边距内扩展以保持输入框x56，不缩小点击区域。英泰长文允许增加高度和内部滚动。
- 12个已核对独立切图通过[本地资源清单](../../../../h5/resources/local-images.json)构建，不使用CSS画图标、远程设计地址或整图页面。L53/L74的13个去重PNG中未采用那张误名且与本批控件无关的audio-lines。完整Schema、原渐变/圆角及精确字体版本仍缺；采用现有背景规范和原图可核对的圆角，不能称像素完全还原。
- [L1原图](design/L1.png)及[图层属性](design/L1-annotations.txt)补核后，消息根页复用79高、46图标、14标题/13摘要/10时间与未读标记的视觉。当前只有真实已加入房间摘要，使用房间名/天气图标，不把原稿示例人物和未读1当作数据。没有已加入房间仍保持原空态。
- [MainApp.vue](../../../../h5/src/components/MainApp.vue)通过同roomID接首页/搜索/推荐/摘要；离开前等待已排队草稿与已读操作，失败保留来源页面。旧MainPage只读房间分支已移除，不保留两套房间业务页面。
- 实际发现并修正首页手势依赖：[main.css](../../../../h5/src/styles/main.css)中的横向动态区及卡片原`pan-x`阻断从此区域起手的纵向滚动。改为`auto`由WebKit仲裁，保留水平内容与滚动结构；SE房间卡中心由屏外移至可触达区域，大屏亦实际进入。未用JS强设实际设备滚动或轻点屏外坐标；原生横向卡片手势仍需独立补验。
- 消息发送使用同一BusinessRuntime和14项Bridge。首次发送确认加入，取消不改成员/消息；保存成功才清空输入，重试沿原submissionID。每次输入及时排队保存，导航快照不是草稿唯一来源；冷启动恢复草稿和合法路由。后台已读只记录实际可见消息ID。
- 消息头像读取真实角色资格的头像资源，不复用动态回复的小天气图标。当前用户信息从当前账号读取；举报/拉黑绑定可见消息真实作者，隐藏或本人消息不能新建用户举报上下文。
- 英泰字符串只在locales中；语言入口仍仅Settings。附件未开放能力有明确可关闭提示，草稿保留；没有伪造拍摄/发送/语音/位置成功或接入通信服务。
- 276px可用高度、多行输入及保存失败曾使编辑器超出边缘，保留[初次失败](short-viewport-initial.log)。规范提示移入内部内容滚动区，静止时L53坐标不变；错误、重试及超限说明在独立可滚动反馈区，主编辑器与发送留在其下。所有组件保留，后续用例通过，见[修复前](short-viewport-before.png)/[后](short-viewport-after.png)。这是Web可用视口测试，不伪造系统键盘。

## 验证范围

- **编译：** [最终生产构建](final-package-build.log)、[sync](final-package-sync.log)、[Release](final-package-release-build.log)、[测试构建](guarded-focus-test-build.log)通过；[147项文件比对](bundle-check.json)确认dist、同步目录、Release与两台实际安装H5一致，App可执行文件亦一致。产品Swift未增加，本批只修改原生UITest；仍14项Bridge。
- **Web交互：** [最终完整回归](final-full-web.log)541/541，无重试/跳过。早期11项、完整539及定向99项保留为各自版本历史，不累加为最终覆盖数。375基准下还实际断言返回x15、更多x326、麦克风x26、输入x56、发送x309；普通与TH、四宽度的控件全部可见且本地素材可读。
- Web覆盖320/375/390/430×英泰、素材可读/无水平溢出、取消加入、原子写入失败重试、稳定ID无重复、独立草稿冷恢复、500字符限制、举报真实目标/拉黑折叠、草稿保存失败阻止离开、缩小可用视口、拖离发送/空白轻点与拖动区分。缩小Web视口不等于系统完整键盘验收。
- **实际交互：** 专用SE/iOS17.5、17 Pro Max/iOS26.5，runner绑定实际Release。大屏[完整链路1/1](native-max-complete-summary.json)完成首次发送、取消加入、草稿冷启动、保存、摘要、TH与A/B；SE[原EN分段](native-se-scroll.log)验证到发送，随后[补验及最终页面2/2](native-se-delivery-summary.json)覆盖其余流程。保留失败的整批结果，不把SE原分段说成整条测试通过。最终两台[SE](native-se-focus-summary.json)/[Max](native-max-focus-summary.json)各1/1，分别英泰两轮聚焦→空白收起→再聚焦，输入/发送可触达、头部保持状态栏之下、草稿不变。未注入JS或夹具消息到实际设备。
- **键盘视觉：** 已亲自核对原始截图：本轮SE房间显示完整可见按键；Max仍只有输入工具栏，没有完整矩阵。最终focus测试故意只证明焦点/位置/收起，不含全矩阵或实际触摸字符键门槛；不能由绿色结果关闭Max软件键盘问题，也不关闭之前L7的独立失败。实际TH界面输入为原英文QA草稿；TH系统IME、输入复制粘贴、VoiceOver等尚未实际验。
- **视觉：** 真实图标、文字、英泰四宽度、Safe Area及静止坐标已分项核对；完整Schema、精确渐变/圆角、字体版本未取得，不能称逐像素完全通过。实际数据人数/角色/时间、QA文字与原稿示例不同，源图的假在线12人不进入产品。
- 实际流程使用保留的删除QA身份，没有重新注册或删除账号；原测试账号仅只读浏览公开消息/检查私有隔离后退出。新增测试数据/显示标签继续由[H5夹具](../../../../h5/tests/fixtures/platform.json)提供。两台系统Reduce Motion读取均为1，本批无依赖动画结束才保存的逻辑。
- 初次原生两台都停在聊天前：测试助手未提供Home映射；修正后又在卡片滚动的强可触达门槛失败。日志保留为native-*-initial.log和native-*-final.log，不删除失败、不当作通过。没有因此加入或发送。随后使用系统swipe继续诊断，仍要求卡片位于TabBar上方且真实可点击，不轻点屏外坐标。
- 后续修复了产品`pan-x`，SE已发送后才因测试助手缺Messages映射停下；补验又发现助手会把滚出屏幕的主页Me头像当作底部Tab。已修正测试标签/底部可触达选择，并重新实际验，不弱化业务或焦点断言。故失败批次、产品修复与测试修复分别记录。

## 构建、数据与未完成

[数据审计](data-check.json)确认账号仍4/6、所有账号字段/天气/社区/测试/安全/发布/注册及媒体文件12/8不变；原14条消息逐条保留。每台只新增1条QA本人确认发送，目录仅追加该QA成员，另一测试账号未加入；QA的独立草稿保留，他人私有聊天不变。最终正常退出、语言EN、EULA不变。旧schema1与文件路径保持；从未卸载、擦除或手改实际设备JSON。

本批暂不使用实体机，不要求蓝湖登录。系统软件键盘可见矩阵问题继续沿[独立记录](../../account-removal/keyboard/README.md)登记，不能由XCTest输入或Web测试推断通过。精确设计参数、实际语音/权限、iOS17.0、VoiceOver等缺口保留。后续聊天媒体须单独扩展受保护媒体公开引用和同一删除清单，不把已有发布媒体能力当作房间媒体已完成。

## 复验与修改文件

- [RoomChatPage.vue](../../../../h5/src/components/RoomChatPage.vue)、[chat.css](../../../../h5/src/styles/chat.css)、[MainApp.vue](../../../../h5/src/components/MainApp.vue)、[MainPage.vue](../../../../h5/src/components/MainPage.vue)、[SafetyPage.vue](../../../../h5/src/components/SafetyPage.vue)：页面、返回/草稿屏障、真实摘要和用户举报上下文；[main.css](../../../../h5/src/styles/main.css)/[main.ts](../../../../h5/src/main.ts)：方向仲裁与样式入口。
- [runtime.ts](../../../../h5/src/business/runtime.ts)：只改房间消息头像投影为真实角色头像；其他身份/状态不改。[en](../../../../h5/src/locales/en.json)/[th](../../../../h5/src/locales/th.json)：新增文字页面及反馈。[本地素材映射](../../../../h5/resources/local-images.json)：12个原切图。
- [chat-fixture.ts](../../../../h5/tests/chat-fixture.ts)、[chat-ui.spec.ts](../../../../h5/tests/chat-ui.spec.ts)、[platform.json](../../../../h5/tests/fixtures/platform.json)、[WemuaH5UITests.swift](../../../../WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift)：夹具、16项页面测试、实际系统测试与可重复安全校验。产品无QA注入开关。
- 现有AGENTS/流程/规则/迁移计划/迁移验收/设计清单/routes/contracts及本目录记录按证据更新；同步目录为脚本生成，不手改。生产源码指纹见[source-hashes.json](source-hashes.json)。

本地`h5`执行`npm run build`、`npm run sync:ios`、`npm test -- --workers=1`。本批最终完整541项包含16项chat-ui。使用`WemuaAuthQA` Debug构建测试runner、`WemuanoneBed` Release构建产品，再把xctestrun的`UITargetAppPath`绑定Release；只在上文两个专用UDID执行。本批实际日志含完整命令。当前test23可只读复验；test22要求已存在本批QA公开消息，输入若已是相同QA草稿则保留，不覆盖不同草稿。test21要求未加入且无草稿的新QA基线，**不能对当前已加入身份直接重复执行，也不能删成员/清文件来伪造首次状态**。

下一子项为既定P4媒体：先检查L72/L73等原稿，扩展同一房间数据、公开媒体授权/GC与删除归属，再接Vue入口并实际验；表情、位置、语音、私信/视频和真实通信分别保持各自依赖，不提前开放或标完成。
