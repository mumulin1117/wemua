# AGENTS.md

**聊天室语音。** Audio Room 与私信在点 Use recording 时提交选定录音。首次入房与语音消息一起保存，失败保留录音。旧候选可手动恢复。发帖录音沿用附件流程。见[语音发送验收](docs/verification/chat-voice-send/README.md)。

**H5 资源归属。** Vue 页面图片、字体、音频与动画维护在 `h5/resources/`，组件直接导入的 SVG 位于 `h5/src/assets/`。生产构建同步生成 iOS 的 `IntrospectionJournalSeed/IntrospectionJournalSeed.png`，原生校验解密后从沙盒缓存加载。原生 `Assets.xcassets` 只维护 App 图标、系统启动背景及强调色。详见[构建说明](h5/README.md)。

**2026-12-10 昵称与作者分布。** 用户使用自己的昵称，界面语言切换保留原名。首页横卡顶部继续展示发帖天气。首页与 Circle 在各自可见范围内交错不同作者，Circle 在排序后按八条分页。旧帖子保留作者与互动。见[业务规则](docs/WEMUA_PRODUCT_RULES.md)与[验收记录](docs/verification/author-variety/README.md)。

**2026-12-10 拉黑后的可见性。** 拉黑保存成功即返回最近可见来源并刷新列表。双方动态、评论、私信会话及对方在共享房间的发言从界面隐藏，摘要与未读使用相同规则；保存失败保留当前页。历史记录保留，解除后可恢复可见，已移除的关注关系须重新建立。[验收记录](docs/verification/block-visibility/README.md)。

**2026-12-10 启动入口。** 新启动的 App 在确认有效登录后从 Home 顶部进入，各 Tab 从根页开始。后台切回原窗口保留页面与输入，未登录、注册未完成和删号恢复沿用各自入口。历史记录中的“冷启动恢复原页面”只适用于旧版本。业务草稿及进度继续按账号保存。见[启动流程](docs/WEMUA_APP_FLOW.md)。

**2026-12-07 Circle分页/刷新与Chat互关：** Circle首批8、滚动每批8、下拉成功重置8，消息根页同样下拉；失败保留/重试/禁用/离页取消，scope内circleLimit随导航冷恢复，注销按旧规则清理。Vue direct.profileOpen每次重查双向关注及限制，非互关用既有Mutual Follow Required框的聊天英泰文案，历史direct.open/消息保留、视频规则不变。最终相关Web176及补充22分批全过，专用SE/430Max17.5各1/1含英泰真实手势，20系统图；22帖/关系/消息/未读/草稿/财务等业务与保护文件不变，仅H5导航变化。build/sync/普通Release/341资源匹配，无生产Swift/26项Bridge/schema1/正式支付false变化。是本地快照分页展示，未伪装服务端分页；实际QA未造正向关系，正向场景在Web双账号覆盖。见[记录](docs/verification/lists-refresh-chat-20261207/README.md)，历史视觉/设备门槛不关闭。

**2026-12-07 首页卡片按新参考图修正：** 用户提供750×2240首页图，取代旧8/162/15封面规则：外165×236/r15，内155×162/r10、左右5上8，文字155×51/r10、间隔7底8。移除横向天气卡PNG双层叠放导致的烘焙弧边，蓝紫实色封面独立裁切，角色cover、正文400、作者及右上类型标记按参考定位。仅Vue/CSS，无生产Swift/业务变更；补详情Back高于透明h1以保证真实中心返回。最终Web59、专用SE/Max17.5各1/1（均英泰）、8系统图；22帖及所有业务/保护文件不变，仅导航变化。生产构建/sync/普通Release与341资源一致。渐变原参数、字体版本、播放切图圆底及历史根安全区仍有差异，不称精确全量还原。见[记录](docs/verification/home-card-layers-20261207/README.md)。

**2026-12-07 动态推荐与演示内容：** 用户确认两个For you的演示池互斥，真实动态共享，Following按真实关注。新增16条固定英泰样例（两个新池各8、四类型/四心情），旧4帖只在Circle继续可访问，稳定ID和互动不重置。8段真实本地配音、图片封面和既有切图类型标记保留8/162/15及两行标题。业务在Vue，NativeStore仅补原包精确行白名单；26项Bridge/schema1/正式支付false。最终相关80项通过，全量1263通过/1旧索引断言失败；改按postID后33项复测通过，不混称一次全量全绿。专用SE/430Max17.5最终各2/2、临时存储边界各5/5，24系统图；每台原6帖保留、仅加16样例，账号/天气/钱包/媒体等其他域和原App/旧QA保护文件不变。341资源/build/sync/普通Release一致，根列表滚动穿状态栏、DDS/精确视觉和既有设备门槛仍开；不登录蓝湖/不用实体机决定保持。[记录](docs/verification/feed-diversity-20261207/README.md)。

**2026-12-01 P7-A 最新规则回归：** 认证离页清空仅限登录/注册；非认证草稿/来源状态保留。欢迎底部无同意区；未同意启动及入口75% EULA，双链接分居Cancel/Agree上方，阅读隐藏X；登录无EULA；全局2秒无按钮Toast/Loading无Cancel保持。生产仅AccountRemovalPage/FeedbackSheet去重复提示及photos异常等待单次清理，Swift不变，仍26项Bridge/schema1/正式支付false。最终Web1200/1200零跳过；专用SE375/430 Max17.5六类流程分别通过，104系统图，跨批次不将失败suite整体说成通过。首次注册、英泰冷恢复、天气搜索、动态/回复草稿/文字发布/房间消息、安全与免费抽卡、A/B认证及实际系统Reduce Motion均有新证据，原系统开关最终0已验。332资源一致/普通Release通过；原App与旧QA四目录25文件逐字节保留。新QA每台3创作/2消息/1免费，SE1/Max2本地举报保留且解除，未充值/扣费/永久删号。历史Native边界测试源/Target缺失未复跑，实体/17.0/26.5/精确视觉/正式支付撤销与未验媒体等继续开放，不关闭完整P7/H2/H3/H4/P5/P6。用户不登录蓝湖、不用实体机继续有效。[最终记录](docs/verification/p7a-20261201/README.md)。

**2026-11-18 P6-D Vue个人中心：** L84已换真实资料/公开兴趣简介、本人余额/三统计、只读关注互关名单、按实际抽得角色的收藏/既有Use及本人动态；四头像权利与0/5分开，原临时调试区收回既有入口。无生产Swift/NativeStore/新业务方法，26项Bridge/schema1/正式支付false保持，普通原生可执行同P6-C。8原切图v2重查，4图标原字节复用、3卡面及Aurora圆头像原PNG入本地，375关键原坐标通过；完整DDS/根渐变/部分圆角/字体版本及另两隐藏圆头像仍缺。最终相关Web98；最终SE375/430 Max17.5 v6各1/1，真实账号/旧1500/0/5、关系空态、底部文字、二级页实际重启、英泰/A-B与系统Reduce Motion恢复，24系统截图。335产物/普通Release/原App三台安装启动一致，20/1/16保护文件逐字节不变；隔离两账号整行/其他域/五财务Sky/非主文件全保留，仅session/H5导航改变，无抽卡充值扣费或新增反馈。v2真实Back失败揭露P6-C透明h1覆盖按钮，补z-index及elementFromPoint/真实根页断言，旧仅点按不算返回通过；v5绿但SE滚动透状态栏被视觉否定，v13补安全区固定背景后v6重验。Web重试/金币位置、夹具晚设SafeArea、图片/字体稳定时机及UI静态名/Tab误匹配/测试编译失败均分版保留，延迟图片恢复/触摸优先/离页清理和滚动安全区像素门槛已验。非空关系/正向Use仅H5专用夹具，实际QA无收藏不造资产。实体/17.0/26.5产品、精确视觉、正式支付撤销及历史门槛仍开，不关闭完整L84/P6/P7/H2/H3/H4/P5。用户暂不登录蓝湖、不用实体机继续有效。[记录](docs/verification/p6d-me/README.md)。

**2026-11-17 P6-C Vue本地反馈：** L3填写/L4空态合并Settings同一底部表单，Vue拥有feedback.draft/submit/ack、私有持久草稿/稳定ID与版本/明确保存后的本地收据/幂等/失败取消和未知重读；通用文案明确未发客服，不接邮件或后台。无生产Swift变化，仍26项Bridge/schema1、331产物，普通可执行同P6-B。最终相关Web112通过，当前Vue→唯一Bridge→临时主/备份删号与冷读16标志双机各1/1；实际SE375/430 Max17.5各1/1，真实邮箱/正文键盘、空白收起、草稿/收据进程重启、A/B凭证登录、TH及系统Reduce Motion恢复，22系统截图。原App三台安装并启动后20/1/16保护文件逐字节不变；隔离每台仅B一条本地收据与session/H5导航，A整行/两账号其余字段/其他域/五财务Sky域及非主文件保留。首次审计ensure_ascii不同造成非ASCII域伪差异，修核对方式、不改数据且保留失败。单张读取L3/L4原图/回退、L3v2切图已复查，共用Settings标题位置修正并回归；DDS/字体/渐变/部分圆角和L4独立切图仍缺。正文1–500/可选邮箱上限为实现补充规则，不记作蓝湖原规则。实体/17.0/26.5产品触摸、正式支付/平台撤销及历史门槛不关闭；用户暂不登录蓝湖、不用实体机继续有效，不关闭完整L84/P6/H2/H3/H4/P5。[记录](docs/verification/p6c-feedback/README.md)。

**2026-11-17 P6-B Vue通知偏好：** L5接Settings五项私有偏好/只读默认/明确目标幂等/总开关保留分类/保存后选中/失败重试取消与未知重读，说明本机账号偏好不等于系统授权/远程推送；首页铃铛独立。没有生产Swift变化/新Bridge/数据库/权限，仍26项/schema1/原生普通可执行同P6-A。最终相关Web87，当前Vue→唯一Bridge→临时主文件/含双方偏好备份/原生删号与冷读15标志双机各1/1；实际SE17.5 v3/430 Max17.5 v2各1/1，EN/真实开关/冷进程/A-B真实登录/TH及系统Reduce Motion开启恢复。v1说明误作按钮、SEv2屏外Back禁滚动的测试失败留证，v3只修测试初始滚动不改产品导航。331产物/普通Release/原App三台一致，原20/1/16保护文件逐字节不变；隔离QA仅B新增全开偏好与session/h5导航，A整行/两账号其他字段/其他域/五财务Sky域/非主文件均保留。原图L5v2/回退/Back原PNG同SHA、375thumb位置与sRGB卡片紫轨白点已核；完整DDS/根渐变/圆角/字体版本继续缺，系统许可/远推/26.5产品页/实体/历史门槛不关闭。L3填写/L4空态用目录各原图纠正连接器重复图，反馈下批，完整L84/P6/H3/H2/P5不关闭。用户暂不登录蓝湖、不用实体机继续有效。[记录](docs/verification/p6b-notifications/README.md)。

**2026-11-17 P6-A Vue资料编辑：** L8接Me编辑入口及昵称/简介/兴趣/授权头像本地候选、明确保存/取消/失败/未知重读；Vue操作ID/版本与原昵称头像基线防重复及旧表单覆盖。NativeStore仅公开bio/interestIDs叶，不导出owner版本/操作ID、不推断旧私有兴趣/天气/测试，仍26项Bridge/schema1。昵称沿既定2–20；简介200/兴趣5为已说明建议默认、未获明确答复，当前实际目录3选项。最终Web相关93，临时原生边界SE/430 Max各3（样本迁H5后投影专项各1另验）、实际产品各1/1：EN真实键盘/保存/实际进程冷恢复/TH/取消及系统Reduce Motion开启恢复；不是泰文IME/实体/全核心或26.5资料通过。331产物及普通Release/三台原App一致，原20/1/16保护文件逐字节保留。独立QA B明确两次保存恢复姓名/空简介，保留publicProfile revision2；四财务域SHA不变/无抽卡加扣币，既有secrets.observe更新时钟导致Sky整域SHA不同，初审计失败与未采集整域旧快照保留。原生测试构建设置、AX标签/旧冷路由夹具、Web导航提交误计/旧截图目录失败均留证。L8版本3原图/38回退层/6切图已取，DDS/字体/渐变/圆角仍缺；未保存表单不跨进程保存，只恢复已保存资料。用户暂不登录蓝湖、不用实体机继续有效；完整L84/P6/H3/H2/P5及平台撤销/正式支付/历史设备门槛不关闭。[本批记录](docs/verification/p6a-profile-edit/README.md)。

**2026-11-17 P5-D3H实际写失败进程恢复：** 生产仅改Vue英泰claimed提示为尚无确认结果，不断言Apple仍处理；原生生产代码/可执行同D3G，仍26项Bridge/schema1/正式false。相关Web最终51通过（新增8英泰四宽claimed冷读/不加币/不重买），临时真实权限/CAS平台双机各1/1。当前SE EN/430宽Max TH真实系统购买→文件0400/目录0500→实际errno13且原JSON SHA/余额1000不变→真实进程停止→只恢复0644/0755→原交付一次到1500→再重启不重买，各1/1，12系统截图，未加产品QA参数/Bridge/库。原App三台20/1/16保护文件逐字节不变，328产物/普通Release/安装一致；隔离A旧1500保留、B新一笔500至1500，共6信用/回执，抽卡0，SE旧1 claimed保留。初轮控制器缓存被重装迁移的旧容器路径，在chmod/购买前失败；修为付款窗后重查；同存活PID的真实取消各1/1保存，未改账。UseDestinationArtifacts模拟器拒绝/无目标路径拒绝、桌面锁定等保留；临时部署anchor仅QA产物不加Target且已卸载。初轮Web旧默认目录问题登记，默认改test-results、最终独立web-final重验。只关闭真实写失败/实际OS重启一次补交付子项，无可信终态/Max间歇/正式SDK/设备/精确视觉等仍开，不关闭完整P5/H4。[记录](docs/verification/p5d3h-purchase-recovery/README.md)。

**2026-11-17 P5-D3G真实本地系统付款UI：** 仅测试/夹具/审计/记录，无生产Vue/Swift变化，26项Bridge/schema1/productionEnabled=false，普通可执行与328 H5产物同D3F。隔离QA新增B经真实注册初始0，真实SpringBoard Xcode购买窗关闭/购买/成功OK，最终SE17.5 v5与430宽Max17.5 v7各2/2，实际进程重启不重买；相关Web43、构建/sync/普通Release通过。原App三台20/1/16保护文件逐字节不变；隔离每台A旧1500保留、B两次明确SDK购买各500共1000，5信用/回执、3取消、抽卡0。SE v1误查Alert导致宿主结束，系统窗仍在，关闭后无可信终回调，1 claimed保留不伪造取消/到账，不能称恢复闭合。v4绿但截图原生OK遮挡被否定，v5明确确认并补无遮挡/可操作；Max v5两次Continue未就绪失败，v6只读1/1恢复true/true/true且无新请求，v7再验通过但原因不关闭。51历史/最终截图及版本边界保留。无回执提示/恢复、实际写失败unfinished进程补偿、正式/Sandbox、平台撤销、26.5 SDK及原设计/设备/键盘门槛保持，不关闭完整P5/H4。[记录](docs/verification/p5d3g-system-payment/README.md)。

**2026-11-17 P5-D3F钱包触摸与进程恢复：** 仅测试/夹具/审计/记录，无生产Vue/Swift变化，仍26项Bridge/schema1/productionEnabled=false。相同生产代码以独立QA Bundle/容器运行，XCUITest系统触摸接真实本地SDK（关闭对话框、SDK批准Ask to Buy）；最终SE/430宽Max17.5各完整1/1，四次实际进程重启、EN/TH审核取消、pending/到账不重买、Settings语言与系统Reduce Motion开启/恢复通过，22系统截图。相关Web43及生产构建/sync/普通Release/328产物审计通过，原App三台20/1/16保护文件逐字节不变。隔离每台保留v5/v6/v7三笔各500信用/回执/claim共1500，无抽卡/原App充值；v7由1000增500且重启不增第四笔。编译API、滚动/换行、自动到账旧按钮、SE Settings返回等测试失败保留，最终修测试重验不改生产设计。付款sheet、Sandbox/正式商品、平台撤销、17.0/实体/26.5 SDK及旧设计/键盘/标题/启动门槛保留，不关闭完整P5/H4。[记录](docs/verification/p5d3f-purchase-touch/README.md)。

**2026-11-17 P5-D3E Vue钱包与本地SDK产品联调：** Vue已接选包/保存review/取消/确认/等待/报价变化重审/失败与迟到回执/检查恢复/离页，长SDK等待不占BusinessRuntime队列。唯一handler追加iap.purchase（26项），仅intentID；App持有一次SDK任务、当前Scene的iOS17 purchase(confirmIn:)、真实签名Xcode/构建资格及12秒资格/未分发准备截止，已分发不被截止取消，nonce防旧worker清新任务。NativeRoot/schema1、7SKU/Coins/10Coins及productionEnabled=false保持；Continue仅原生可信资格允许时启用，非正式支付开放。相关Web348、所选SE/430宽Max17.5各215及440宽Max26.5 197通过，定位/已finish退款/26.5 SDK全部明确排除，26.5新增4SDKUI未跑不虚报。生产Vue→唯一Bridge→临时NativeStore→真实本地SDK已验英泰一次到账、系统取消、pending重建容器、到账写入失败unknown后unfinished恢复、不重买；DOM驱动/关系统对话框，不是实际触摸/sheet/OS杀进程。完整核心后仅加测试等待/合成门槛，最终4SDK专项双机各通过，14真实UIKit像素门槛全真；DOM idle旧检查中帧与早期金色按钮图保留，最终主按钮沿L23紫色。328产物/普通Release/安装和可执行一致，实际20/1/16保护文件含主备JSON逐字节不变，无实际充值/扣币/抽卡/意图。L23版本3原图与旧稿SHA完全相同，DDS仍权限失败；字体/渐变、触摸/冷进程/Reduce Motion、正式商品/Sandbox/退款及原设备/键盘门槛保留，不关闭完整P5/H4。[记录](docs/verification/p5d3e-wallet-purchase/README.md)。

**2026-11-17 P5-D3D可信结果与恢复依赖：** 同一wemua handler追加iap.status/recover/abandon（22→25项），Scene持有claimed-only启动/前台交付，唯一schema1不变。Native只投影本人intentID/SKU/状态；Vue据此释放已结束请求/保留未知与待批准，不写回成功或Coins。明确abandon仅在原子检查从未签发permit时记notDispatched，分发先赢则不可客户端取消；恢复等待离页不取消SDK或自动重买。最终相关Web319、所选SE/430宽Max17.5各210及440宽Max26.5 196通过；定位/已finish退款/26.5 SDK原门槛及本批新SDK在26.5继续明确排除。首轮Web318/1为修改展示副本夹具错误；三台原生首次209/1、209/1、195/1为探针JSON字典顺序错误，严格值比较后完整重验，26.5次级deinit报错未解释但保留。三台当前Vue→Bridge→临时保护文件13标志/主备删号全真；两台17.5新SDK冷协调器/跨账号获批原A一次到账8标志全真，非付款sheet触摸。328产物/普通Release安装及可执行一致，实际20/1/16保护文件含整份主备JSON逐字节不变，无实际意图/claim/充值/扣币/抽卡。付款方法/报价变化确认/完整Vue反馈与冷页面恢复仍下一子项，Continue和productionEnabled仍关闭；不关闭P5/H4、精确视觉/键盘/SDK/设备等门槛。[记录](docs/verification/p5d3d-purchase-results/README.md)。

**2026-11-17 P5-D3C系统购买认领依赖：** 原生同JSON/schema1可选私有nativePurchaseClaims持久认领、独立SDK token摘要/原账号、重查真实价格、先保存后一次dispatch、真实cancel/pending/unknown/验签/原子credit+receipt+claim及finish、claimed-only更新/冷存储恢复；未新增22项Bridge或Vue购买入口，Continue和productionEnabled仍关闭。相关Web291、所选SE/430宽Max17.5各204及440宽Max26.5 191通过，两个旧定位、已finish消耗品退款事件及26.5 SDK门槛明确排除。严格退款测试原失败保留；未完成窗口撤销可验，不替代已finish事件。SE本批模拟交易216持续投递导致18断言失败，精确finish后仍未清队列；显式维护开关仅在全部匹配本批已记录Xcode交易后清理当前App本地模拟历史，独立重读队列空后204全验通过。未清App/模拟器数据，全部失败/维护证据保留。328产物/普通Release/三台安装与可执行一致，实际20/1/16保护文件含主备JSON逐字节不变，无实际购买/Coins/抽卡。App无退款入口，不实施未经授权冲币/负债/收角色。启动生命周期/Bridge状态与恢复/Vue可信结果释放hold/付款UI仍下一批；用户暂不登录蓝湖、不用实体机与精确视觉/键盘/设备门槛保持，不关闭P5/H4。[本批记录](docs/verification/p5d3c-native-claims/README.md)。

**2026-11-17 P5-D3B消费提示：** Vue已补收费选卡前余额预检和共用可取消充值弹窗，保留最终确认校验、旧选卡和L30完整页面；用L23原37pt金币，不新增生产Swift/22项Bridge/schema1。最终相关Web291通过；所选原生SE17.5/430宽Max17.5/440宽Max26.5各191/191/187通过，两个定位及26.5四SDK旧门槛仍明确排除。真实WK英泰/安全区/原素材像素与取消/钱包/返回经临时存储验证，DOM驱动不冒称物理触摸/系统支付；首轮焦点失败和中间修正均保留。328产物/普通Release/三台安装一致，实际20/1/16保护文件与整份业务目录逐字节不变，无实际选择/Coins/抽卡/购买意图。独立弹窗无专用原稿，DDS/字体/渐变及旧设备门槛继续开放。系统claim/SDK结果关联/冷补偿仍下一依赖，Continue禁用，不关闭P5/H4。见[本批记录](docs/verification/p5d3b-spend-guard/README.md)。

**2026-11-17 用户补充 Coins 消费与退款入口：** App 内不提供退款入口。所有 Coins 消费必须在进入付费操作和最终执行时检查余额；不足先显示可取消的充值提示，明确进入钱包，不自动充值或自动重试消费。当前仅额外抽卡每次10 Coins，免费功能不新增收费。用户未授权自动冲回已到账 Coins、负余额/差额抵扣或回收角色；这些方案不实施。App 无退款入口不等于可以禁止 Apple 侧退款/撤销；可信系统撤销仍须单独识别，已到账处理不得伪装完成或未经授权改账。此说明覆盖上方/下方历史“退款待答”的入口与自动负债提案，系统撤销业务策略仍单列门槛。当前实现与证据见[消费保护](docs/verification/p5d3b-spend-guard/README.md)。

**2026-11-17 P5-D3A Vue 购买意图依赖：** BusinessRuntime 已有 purchase.begin/confirm/cancel/observe，同22项 Bridge/schema1落盘。稳定ID、SKU/展示报价文本、先保存review、一次确认、确认前取消、幂等/失败/未知回执/冷读/英泰和账号隔离已验；确认只表示 awaitingSystem，不是SDK支付或发币。NativeStore仅补本人投影、他人保留、类型/不可变历史及请求ID完整性，删除沿同一H5清单清主/备份。相关Web262通过；11个相关探针重生成后，所选核心SE/430宽Max17.5/Max26.5分别190/190/186通过，原定位及26.5四SDK门槛明确排除。三台当前Vue→唯一Bridge→临时文件15标志及主/备份删除/冷重读全真。328产物/普通Release安装一致，实际业务目录逐字节不变，没有实际购买意图、credit或抽卡。系统claim、SDK结果关联/更新监听/重启补偿尚未接通，Continue仍禁用；退款、真实付款/设备/精确视觉与历史门槛保留，不关闭P5/H4。 [Evidence](docs/verification/p5d3a-purchase-intents/README.md).

**2026-11-17 P5-D2 Vue 钱包与只读商品目录：** L23 已接真实账号余额、七档商品、原82/37pt金币和 SDK displayPrice。唯一 wemua handler 20→22 项，仅新增 iap.products/cancel；schema1、Vue业务归属和 NativeStore 写入边界不变。原生处理账号/epoch、12秒截止、取消先到保护及迟到回调，Continue 明确禁用，未发起购买或发币。完整Web973通过，追加非零余额断言后相关23通过；最终所选原生SE17.5/430宽Max17.5/Max26.5分别186/186/182通过，两个旧定位及26.5四项SDK门槛明确排除。一次Max17旧启动帧0金币像素失败保留，补有界实际合成等待且不降门槛后全量重验；不关闭旧启动问题。328产物/普通Release安装一致，三台业务目录逐字节不变。退款、真实触摸/付款/Sandbox/实体/精确视觉继续开放，不关闭完整P5/H4。 [Evidence](docs/verification/p5d2-wallet-catalog/README.md).

**2026-11-17 P5-D1 StoreKit安全依赖：** 原生仅系统验签/受保护原子到账，商品映射来自同一H5构建配置；Vue业务与20项Bridge/schema1不变，未开放钱包/购买入口或自动交易监听。SE17.5与新增专用430×932 ProMax17.5当前核心各181通过（4项真实本地SDK内购是子集），仍排除两个旧定位门槛；原26.5 Max所选178通过，七商品SDK仍Code3/空商品，另外两项SDK未验，三项均明确排除，不以新设备替代26.5门槛。覆盖7商品/原账号token/一次到账/重复/保存失败unfinished冷恢复/跨账号/删号、真实取消/pending/updates批准拒绝/SDK验签失败/数量2/冲突账目；到账前撤销先存最小摘要，再finish，冷旧verified回调不能发币。最终补齐UUID规范化及旧ID大小写绕过保护后，三台所选核心重新各181/181/178通过，修复前记录独立保留；不重写旧账号数据。已到账退款策略已询问待答，仅阻塞相关处理。326产物/普通Release安装与可执行一致，原4/6账号和20/16保护文件逐字节不变、无实际充值抽卡；新QA仅缺失初始化1测试账号，默认库credit空/抽卡0。独立WemuaStoreKitQA及项目文件引用不进入普通App资源；普通包无StoreKitTest/.storekit/.xctest，未接入口的SDK代码可被剥离。L23原图/回退/4切图已复核并补原金币PNG/SVG，未接产品，视觉不称通过。下一批继续同Bridge价格能力/Vue钱包及持久购买编排；退款、Max SDK环境、Sandbox/实体/精确素材等各自保留，不关闭P5/H4或项目。见[本批记录](docs/verification/p5d-storekit-foundation/README.md)。

**2026-11-17 P5-C2 用户4秒序列：** Vue已接90张原PNG，保存选卡意图后播放一次4000ms，按时钟追帧、至多3解码槽、失败/明确重试/跳过、返回取消、离页后台清理和冷恢复不重播；不提前扣免费或Coins，四完成视频参数不改。最终Web13通过（四宽英泰实际90解码/3峰值槽/零残留）；补光晕前Web70和原生核心双机各178通过，明确排除两个历史定位及未通过StoreKit七商品SDK，另误包含手动QA类1项skip不计核心通过。光晕后双机两专项各通过，真实Settings开启/关闭与实际Reduce Motion零解码另留证，不合并计数。326产物、90原帧SHA和最终安装/数据审计见[本批记录](docs/verification/p5c-sky-shuffle/README.md)。构图/视觉尺寸、精确渐变/字体、泰语烘焙卡背和全进程峰值仍缺；当前P5-D1安全草稿另有NativeStore变化及SDK环境失败，[独立记录](docs/verification/p5d-storekit-foundation/README.md)，未接购买页/Bridge。不关闭完整P5/H4/P4/H3/H2；不登录蓝湖/不用实体机决定继续有效。

**2026-11-17 用户确认抽卡序列时长：** 90张PNG播放一次，总时长4秒，不循环、不自动重播。平均22.5fps仅是用户时长的推导，不是原始导出fps，不套用完成视频20fps。该确认解除时序实现阻塞；Vue接入与分项验收见[序列记录](docs/verification/p5c-sky-shuffle/README.md)，不关闭整个P5。

**2026-11-17 P5-C 已有完成视频：** Vue在confirm/reveal保存成功后，按稳定角色ID播放Cloud/Moon/Aurora/Eclipse四套原MP4/JSON；复用单静音VapPlayer，原20fps/125帧/6.25秒、透明合成、跳过/失败重试/自然结束/离页后台清理、冷启动静态恢复及Reduce Motion，无生产Swift/NativeStore新增，仍20项Bridge/schema1。最终固定Web938通过；当前完整所选原生双机各176通过（继续明确排除两个旧定位门槛，包含四片实际WK解码/alpha/合成截图/释放/冷恢复）。系统Settings实际开启/关闭和同一专项reduced环境各1/1，四角色均真实matchMedia开启、零play、先保存后静态；分项不相加为177。235产物/同步/QA/普通Release/安装及普通可执行一致；原4/6账号、各19房间/8私信、20/16受保护文件连同主JSON/备份/媒体/回执全部逐字节与本批基线相同，无实际新增抽卡/credit。首轮15测试失败为观察时间及短于原片时长的断言，原记录保留；人工发现透底及隐藏角色名称键名后，改用不透底背景与统一英泰目录，并纳入最终全量。90帧fps/循环已询问待答、Frost完成视频/无字泰语卡面、声音/峰值内存/实际用户触摸动画仍缺；旧精确素材与设备/Max键盘标题启动门槛不关闭。用户暂不登录蓝湖、不用实体机，分享目标仍待答；不关闭完整P5/H4/P4/H3/H2。 [P5-C](docs/verification/p5c-sky-completions/README.md).

**2026-11-17 P5-B Vue静态产品闭环：** 同一SkySecretsPage/SkyCard接通广场与Me入口、免费/收费选择/最终确认、不足/已存恢复/结果、收藏筛选/详情及四starter+已抽得角色使用；characters.use在Vue重查并保存，真实头像DTO统一，未新增生产Swift/20项Bridge/schema1。原卡背/卡组SVG保留图层与渐变，仅分离英泰说明；首页直接用原组合切图，3隐藏原PNG及L25四starter原字节已注册。最终固定Web917通过；原生完整所选双机各175通过（仍明确排除两旧定位门槛），175后发现Max DOM绿但渲染附件仍是旧加载帧，保留并加强实际角色像素门槛，最终175项在双机全量重验通过，早期独立1/1另留证不相加为176项。64双机泰语/取消冷恢复/实际Reduce Motion通过；65 SE完整在最后视觉修正前、Max当前完整通过；最终66/67英泰只读各1/1，不重抽。首轮AX换行/Max登录后Tab等待、重复导航/错误覆盖重试/未知回执误用写重读/测试错认Current/分享目标宽度不足等失败与修正分开留证；中断全量及遗留预览端口零用例不计通过。227产物/同步/QA/普通Release/双机安装及普通可执行一致；原4/6账号、各19房间/8私信、20/16保护文件保持，每台仅QA A于11-16新增1次免费结果，B为0，无实际credit/收费，原头像经UI恢复，原备份/媒体/回执及其他业务不变，主JSON因本批账本/收藏/导航而变化。普通角色P5姿态/隐藏小头像、DDS/字体/根与按钮渐变/分享glyph、动画/钱包/StoreKit及旧设备/键盘/启动门槛仍缺；L66分享目标已询问待答，用户不登录蓝湖/不用实体机继续，不关闭完整P5/H4/P4/H3/H2。 [P5-B记录](docs/verification/p5b-sky-secrets-ui/README.md).

**2026-11-16 P5-A 抽卡事务依赖：** Vue已拥有secrets.observe/begin/select/cancel/requote/confirm/reveal/characterViewed，稳定五角色/60票权重、固定账号时区每日免费/10Coins、明确选择与报价、保存后揭晓、幂等/未知回执/冷恢复、重复计数/NEW和独立四头像权限。NativeStore只补本人财务投影、credits只读、历史/收藏增量/余额完整性；仍20项Bridge/schema1，删号复用唯一H5清单。最终完整Web899通过，当前所选原生双机各174通过（明确排除两个旧定位门槛），当前Vue→唯一Bridge→临时保护文件16标志及主/备份删号/冷重读全真。首轮Web12/2为测试错认既有头像/天气，修为实际基线比较，失败保留。215产物/普通Release/实际安装/可执行文件一致；原4/6账号、各19房间/8私信及20/16保护文件逐字节不变，没有实际抽卡、初始化钱包或发放测试Coins。17稿原图/回退/切图已复查，从L67原SVG提取3隐藏角色原PNG并验证alpha，但尚未入产品；DDS/字体/渐变、90帧fps/循环、Frost完成动画/泰语卡面等缺口保留。用户暂不登录蓝湖、不用实体机；本批未接产品抽卡/Use/动画/分享/钱包/StoreKit，20Coins仅临时原生夹具，离线向未来改时钟防护与后续交易重放账目未闭合，不关闭完整P5/H4/P4/H3/H2。 [P5-A记录](docs/verification/p5a-sky-secrets/foundation/README.md).

**2026-11-16 P4-K Vue页面后续：** L19共用本地预览页已接资料/私信入口，Vue负责新鲜互关/双向限制重查、明确启动、控件/切镜头、busy/取消/失败/停止重试、冷路由不自动采集、安全菜单与来源返回，保留私信文字草稿。三项54点控件用原切图，44点触摸范围；圆角透明本机窗口实际透出原生，其他区域平面遮罩。无生产Swift/NativeStore新增，仍20项Bridge/schema1，无远端/接通计时/通话行/媒体文件。最终完整Web881通过，相关70另留证；原生完整所选双机各166通过在最后Vue修正前，最终14专项各通过（仍明确排除两个旧定位门槛）。实际双机test63最终各1/1：EN资料/TH私信来源、真实SDK无镜头/重试、冷启动、安全菜单、返回和系统Reduce Motion；首次误点标题冒认资料、第二次将aria-pressed开关仅查Button而失败均保留，同时补齐Direct.video新路由。QA两方向关注通过实际UI新增/撤销后，主JSON/备份/20与16保护文件逐字节与基线相同，原4/6账号、各19房间/8私信不变；215产物/普通Release/安装及可执行文件一致。测试红面只代表注入驱动，不当真实采集；用户暂不登录蓝湖、不用实体机继续有效。精确DDS/字体/渐变/专用glyph、真实镜头/麦克风/系统权限、历史Max键盘/标题/启动及其他设备门槛保留，不关闭完整P4-K/P4/H3/H2。 [P4-K UI](docs/verification/p4k-local-video/ui/README.md).

**2026-11-16 P4-K本地视频预览依赖：** 同一wemua handler追加video.status/request/cancel（17→20项），原生仅负责AVCaptureSession/PreviewLayer/权限/串行配置与实际停止，Vue拥有临时VideoSession，未接产品通话页/远端通信/接通计时。owner+epoch、离页/后台/中断/租期/媒体互斥、并发cancel及退出/启动重读等待真实stop已覆盖；无新文件、业务行或数据库，schema1不变。完整Web861通过；原生完整所选双机各165/165（显式排除两个旧定位门槛）发生在最终原生清理等待/输入构造调整前，最终13专项双机各通过，分开留证；首次双机12/1为测试越界矩形先于closed校验的期待错误，修夹具不放松保护。实际SDK双机无摄像头，不伪造ready；当前Vue→唯一Bridge→原生/H5像素合成八标志全真，但色块为注入驱动，非真实相机/产品视觉。212产物/普通Release/双机安装一致，原4/6账号、各19房间/8私信及主JSON/备份/20与16保护文件逐字节不变。L19版本1原图/24层回退及三项独立54逻辑尺寸控件已补取，完整DDS/字体/渐变/其他glyph仍缺；用户暂不登录蓝湖、不用实体机继续有效。下一批接Vue L19/互关重查/本地预览与明确失败及关闭，不以静态人物/在线/时长伪装远端通话；真实采集、产品英泰四宽/触摸、历史Max键盘/标题/启动及其他设备门槛保留，不关闭完整P4-K/P4/H3/H2。 [P4-K](docs/verification/p4k-local-video/foundation/README.md).

**2026-11-16 P4-J Vue私信位置：** L26复用L49/L50/L51同一选择器/真实MapKit，Vue拥有独立候选、明确替换/保留/丢弃/幂等发送、真实卡片/摘要/可见已读；不加入房间、不清其他草稿。NativeStore仅补六字段类型及所选四字段保护，仍17项Bridge/schema1/唯一删除清单，无新增媒体或公开授权。完整Web849通过于收尾前；最终修继续入口翻译键、复位按钮补偿20px面板上叠，并增加EN/TH构建键校验，相关78通过，版本边界分别留证。原生全量所选Max152/152、SE151/152（表情09单次像素采样失败）；最终双机位置五项各通过，当前Vue→唯一Bridge→临时存储14标志全真，SE原表情专项独立通过但间歇原因未关闭。首轮探针键顺序失败、test60双机翻译夹具强解包失败保留；原候选跨版本test62各1/1恢复/A-B/泰语丢弃，最终test61各1/1明确发送/冷启动/接收方只读地图/真实Reduce Motion。212产物/普通Release/安装及可执行文件一致，原4/6账号、19/19房间消息及其他业务保留，每台仅刻意新增1条QA位置私信7→8；保护文件仍20/16，原备份/媒体/回执及前7私信内容/顺序保持，主JSON因消息/候选/已读/空草稿/导航变化而不同。见[本批验收](docs/verification/p4j-direct-locations/README.md)。用户暂不登录蓝湖、不用实体机继续有效，精确DDS/字体/渐变、真实搜索/反查、Max旧键盘/标题/启动及设备等门槛保留；通话及P5/P6仍后续，不关闭完整P4-J/P4/H3/H2。

**2026-11-16 P4-I Vue私信表情：** L26复用L52本地12表情网格与L75同一VAP/静态播放器，Vue拥有独立候选/保留/丢弃/明确幂等发送、真实消息/摘要/可见已读；私信不加入房间，不清其他草稿。NativeStore只补六字段类型投影与既有参与者/发送者/不可变保护，仍17项Bridge/schema1/唯一删除清单，未新增媒体授权或文件。最终Web821全量、所选原生双机各147通过（新增5，仍明确排除两个定位用例）；每台当前Vue→唯一Bridge→临时存储14标志全真。实际双机57/58/59各1/1完成英泰、候选冷恢复/A-B/丢弃、明确发送/静态重播/接收方已读、真实本地动画自动结束；最后只修遗留ID冲突的本人丢弃校验，当前产物59只读各1/1补验，不重复发送。原生首轮146/1为在旧夹具首次Vue初始化前取nil目录基线，修为真实bootstrap后严格比较完整目录，失败保留；Web夹具/旧断言/取消响应等失败与修正分开记录。212产物/普通Release/安装及可执行文件一致，原4/6账号、19/19房间消息及其他业务保留，每台仅刻意新增1条QA表情私信6→7；保护文件数量仍20/16，原备份/照片/语音/回执逐字节不变；主JSON因本批消息及私有/已读/导航元数据而变化，无新增媒体。见[本批验收](docs/verification/p4i-direct-expressions/README.md)。精确DDS/字体/渐变/L75运动与原Max键盘/标题/启动、设备/麦克风/位置门槛继续开放；用户暂不登录蓝湖、不用实体机。私信位置与通话仍后续，不关闭完整P4-I/P4/H3/H2。

**2026-11-16 P4-H Vue私信语音产品后续：** 共用ChatVoiceComposer已接L26麦克风、独立editor/候选、试听/实际离线变声、保留/丢弃、明确幂等发送、真实VoiceNote和摘要，文字独立；未增生产Swift、17项Bridge/schema1。最终Web794全量及77定向通过，双机所选原生核心各142通过（仍排除两个旧定位用例）。双机实际权限拒绝/保留/冷恢复/A-B/泰语丢弃各最终1/1，Max首次系统Reduce Motion触摸未生效失败保留；显式9秒QA AAC导入各1/1不代表麦克风。Max完整试听/真实DSP/泰语发送/冷恢复/接收方播放1/1；SE相同链路在接收方旧列表外沿触摸失败，原记录保留，改严格列表内几何后的接收方单独1/1补验且未再次发送，不将原test55标绿。212产物/普通Release/已装可执行文件一致，原4/6账号、19/19房间消息及其他业务保留，每台仅刻意新增1条QA语音私信5→6和所选AAC/sidecar，最终保护文件20/16；原备份/媒体/回执逐字节相同，主JSON因消息/已读/空草稿/导航变化而不同。见[本批UI验收](docs/verification/p4h-direct-voice/ui/README.md)。真实麦克风/60秒/中断/听感、精确素材/字体/渐变、Max旧启动/键盘/标题及设备门槛继续保留。用户暂不登录蓝湖、不使用实体机；不关闭完整P4-H/P4/H3/H2。下段产品UI未开放为前批依赖历史。

**2026-11-16 P4-H私信语音依赖：** Vue已拥有独立editor/候选、版本/显式替换、同操作幂等发送及真实AAC proof，和房间共用pending/ready/ack边界；原音/处理状态仅发送者私有。NativeStore仅补所选AAC会话参与者读取、类型/所有权/元数据一致与不可变行保护，未增17项Bridge/schema1。H5同一删除清单补失效会话语音候选/editor，保留对方创作与原音/无关附件。完整Web779、定向55及专用双机所选原生各142通过（8项新用例，仍排除两个旧定位门槛）；末次仅加强旧/新音轨与删除后读取的测试夹具，双机2项补验各通过，不合并成144独立用例。当前Vue→唯一Bridge→临时保护文件/生产origin真实AAC读取与HTMLAudio元数据解码，各17个标志全真；不是实际系统采集、私信UI或听感验收。212产物/普通Release/安装一致，原4/6账号、19/19房间消息、各5条私信及全部主JSON/备份/媒体/回执逐字节保持，未新增实际语音消息。见[本批依赖验收](docs/verification/p4h-direct-voice/foundation/README.md)。产品麦克风/editor/试听/语音气泡仍下一批，现仅Voice note类型回退及摘要；L78同名切图错配/完整Schema等缺口保留。用户暂不登录蓝湖、不用实体机继续有效；真实麦克风、Max启动/键盘与原设备门槛仍开放，不关闭完整P4-H/P4/H3/H2。

**2026-11-16 P4-H Vue私信照片后续：** 共用ChatPhotoComposer已接Photos/Camera、私有候选保留/冷恢复/丢弃、明确发送、真实照片气泡/查看器和接收方读取；文字草稿独立，私信不执行房间加入。最终Web762全量通过，所选原生双机各134通过（仍排除两个旧定位用例）；最终28色值版英泰/A-B只读页面各1/1及落盘审计通过。NativeStore仅修无变化天气投影重排顺序，不增加17项Bridge/schema1；首次顺序变化与失败记录保留，不称整份主JSON逐字节不变。原4/6账号、19/19房间消息保留，每台仅刻意新增1条QA照片私信（4→5）及所选JPEG/sidecar；原备份/媒体/回执字节保持。212产物与普通Release及最终安装一致。原图/实际截图在ImageIO同一sRGB中均为28，先前AppKit推导37已撤销并留证；完整Schema/字体/渐变仍缺。Max首次安装等待取消、随后本地页启动失败独立保留，最终成功不解释或关闭启动/完整键盘旧门槛。详见[本批产品验收](docs/verification/p4h-direct-photos/ui/README.md)。用户暂不登录蓝湖、不用实体机继续有效；私信语音授权/GC/删号归属及Vue录音另分批，不把公开房间音频直接放行。不关闭完整P4-H/P4/H3/H2。下方“产品UI未开放”为依赖批次历史。

**2026-11-13 P4-H私信照片依赖：** Vue已拥有direct.photo.begin/resolve/cancel/send、私有操作恢复、实际proof校验、独立文字草稿和明确幂等发送；NativeStore只补已登录会话参与者的所选JPEG读取、发送者/不可变字段保护、GC与归属扫描，未增加17项Bridge/schema1或Web库。私信文件不加入公开房间/动态白名单，接收方不能inspect/release发送者文件；H5唯一删号清单清理失效会话照片候选，主/备份清本人创作并保留他人附件。最终Web749全量、独立Photo类型回退/摘要1项及定向41项通过，专用双机所选原生各133通过（8项新用例，仍排除两个旧定位用例）；首轮132/1错误释放断言保留，修测试不放松保护。当前Vue→唯一Bridge→生产resource origin实际读取JPEG/第三方拒绝有双机证据，见[本批依赖验收](docs/verification/p4h-direct-photos/foundation/README.md)。212产物/普通Release/安装包一致，原4/6账号、19/19房间消息、各4条私信、整份JSON/备份/媒体/回执逐字节保持；未新增实际照片消息。产品Photos/Camera、图片气泡/查看器尚未接通，现仅有类型回退，不把平台探针当系统权限或视觉验收。下一批接Vue选图/候选/确认发送/真实照片展示；语音另分批。用户暂不登录蓝湖、不用实体机，Max完整键盘、旧标题间歇异常、精确素材/字体/渐变及其他设备/麦克风/位置门槛保留，不关闭完整P4-H/P4/H3/H2。


**2026-11-13 P4-G Vue私信文字后续：** Profile Chat、L1真实私信摘要与L26文字/草稿/发送/可见消息已读/只读/安全菜单已接通，同一Vue服务、17项Bridge/schema1；本批无生产Swift新增，媒体/真实通信未开放。最终Web737全量及独立长泰语1项、定向45项、专用双机所选存储各125通过（排除两个既有定位用例）；SE英泰严格链路及当前键盘补验、双机举报返回/Release聚焦几何/空草稿冷恢复分项留证，Max英泰A/B真实业务另验，不能当键盘通过。Max冷恢复完整软件矩阵仍失败，旧标题上移截图补测未复现且未解释，均保留；系统Select All清理探针失败与后续末行退格成功分开记。212产物/普通Release/已装可执行文件及只读审计一致，原4/6账号、19/19房间消息、其他业务/备份/媒体/回执保留；每台仅新增1个QA会话、4条真实私信及已读/空草稿元数据/A-B导航，最终EN/退出登录。见[本批UI验收](docs/verification/p4g-direct-messages/ui/README.md)。用户暂不登录蓝湖、不用实体机，精确字体/渐变/专用glyph及独立设备等缺口继续保留；不关闭完整P4/H3/H2。下一业务依赖为私信媒体的参与者授权/GC/删除归属，再接Vue照片/语音，不直接放行公开房间媒体。下段“UI未开放”是依赖批次历史。


**2026-11-13 P4-G私信依赖：** Vue已拥有direct.open/draft/send/read/dismissPrompt、稳定双人会话、幂等文字发送、独立草稿、明确消息范围已读及双向限制。NativeStore只补已登录参与者投影、不可变历史/发送方权限和保留隐藏会话的原子合并，未增17项Bridge/schema1。H5唯一删除清单清理删号者发送的私信、其私有记录、无效对方草稿/已读引用，保留对方创作历史和无关会话；归档保留最小UUID会话头，不复活已删账号。最终Web718与专用双机所选原生各125通过（明确排除两个定位门槛），含当前Vue→唯一Bridge→临时保护文件/换账号/新Runtime及冷NativeStore往返，见[依赖验收](docs/verification/p4g-direct-messages/foundation/README.md)。212产物与普通Release及最终安装一致，原4/6账号、19/19房间消息、全部主JSON/备份/媒体/回执逐字节不变。L26/L1原图、42/68层回退属性及L26三切图已复查；完整Schema仍缺。Profile Chat、L1私信摘要和L26输入/键盘/触摸尚未开放，不把依赖层当产品UI/视觉或完整P4/H3/H2通过；下一批接这些Vue页面，不将公开房间媒体直接用于私信授权。

**2026-11-13 P4-F Vue资料后续：** L2/L27/L28共用资料页、动态/回复真实作者入口、保存后关注/取消、真实Me计数及服务层重查的互关提示已接通；安全菜单绑定同userID。独立演示简介/兴趣由H5提供，真实账号缺少公开资料时显示未分享，不读取私有天气/测试或套用示例身份。四角色使用L25原装饰及SVG渐变背景，未互关弹窗分离铃铛/背景与英泰HTML，局部紫色焦点保留可辨识性；专用glyph、完整Schema、根渐变及字体版本仍缺。最终Web702、专用双机所选原生各114（明确排除两个定位用例）及当前生产H5英泰真实触摸/冷启动各1/1通过，见[本批UI验收](docs/verification/p4f-connections/ui/README.md)。212产物与普通Release及安装一致，原4/6账号、19/19消息、14/10媒体文件、关系及全部业务/备份/回执保持。未新增生产Swift/17项Bridge/schema1；L8公开资料编辑、房间资料入口协调、L26私信及实际通话继续后续，A/B实际页面矩阵、设备/麦克风/键盘/位置正结果等独立门槛保留。下段“产品UI待接”为前批历史，不标完整P4/P6/H3/H2完成。

**2026-11-13 P4-F关系依赖：** Vue已拥有connections.follow期望状态、单向/互关/去重计数及不含私有资料的profiles DTO，Following读取同一关系；NativeStore仅补首次关系表发送方/字段权限，不增17项Bridge/schema1。实际往返发现并修复旧空作者目录初始化未知房间发言的兼容问题，只初始化现存独立演示身份，不冒充真实账号。固定Web674、定向24及专用双机所选原生各114通过（仍明确排除两个定位门槛），见[依赖验收](docs/verification/p4f-connections/foundation/README.md)；首次113/1失败及键顺序断言失败保留。两台整份JSON/备份/媒体/回执逐字节不变，201产物及普通Release安装一致。L2取得45层回退属性，L27/L28同名切图返回L2的歧义登记；完整Schema仍缺。资料/关注产品UI、公开简介/兴趣/天气路径、私信和通话继续下一批，不把服务层或探针当页面/键盘/完整P4/H3/H2通过。

**2026-11-13 P4-E Vue录音后续：** 房间麦克风/独立录音editor已接共用录音、试听、变声、保留/丢弃、明确附件/加入/幂等发送、真实语音气泡与摘要；Vue校验未完成与同context原生ready回执，不能用旧原音伪装重录完成。等待正文保存可取消，SE错误反馈改为内部滚动并检查实际几何可见。未增生产Swift、17项Bridge或schema1版本。固定全量Web661、定向60、专用双机所选原生各110（显式排除两个既有定位用例）及真实触摸各1/1通过，见[本批UI验收](docs/verification/p4e-room-voice/ui/README.md)。正向文件/DSP/HTMLAudio使用测试AAC录音器，不代表实际系统讲话；真实触摸覆盖权限拒绝、英泰、保留、杀进程继续、丢弃与系统Reduce Motion。原4/6账号、19/19消息、14/10媒体文件及全部业务域不变，仅QA A导航可变；201产物和普通生产Release安装一致。精确素材/字体、真实麦克风/60秒/中断/听感、早期Max冷Continue一次未解释失败及既有位置/设备/键盘门槛继续保留，不关闭完整P4-E/P4/H3/H2。下段“UI尚未接通”为依赖批次历史。

**2026-11-13 P4-E语音附件依赖：** Vue已增加独立已确认语音候选、明确替换/丢弃、真实AAC元数据校验、确认加入与原子幂等发送；公开消息仅选用mediaID/duration/disguise。NativeStore只补公开字段/音频归属读取边界，复用GC与唯一删除清单，不增17项Bridge/schema1。完整Web639、定向15及专用双机所选原生各109项通过（明确排除此前位置正结果失败及未设环境的单次定位用例），含实际Vue→同Bridge→临时保护文件往返，见[依赖记录](docs/verification/p4e-room-voice/foundation/README.md)。双机原4/6账号、19/19消息、14/10媒体和整份JSON不变，201产物与普通生产Release一致。房间麦克风/录音editor、语音气泡/摘要尚未接通；新Runtime重读及QA AAC不等于产品冷启动或真实系统采集。下一批先补房间录音进度/回执与服务层未完成保护再接UI，精确素材、真实麦克风、既有位置/设备门槛继续保留，不关闭完整P4-E/P4/H3/H2。

**2026-11-13 P4-D来源补验：** Vue增加可见性版本与时钟刷新，后台清除Current元数据，保留所选地点并丢弃迟到结果。Web631全量及23定向通过；严格版专用双机Release各1/1完成真实系统允许、CLLocationManager读取显式模拟坐标、真实30秒降级/再采集、Home后台返回与冷启动，见[记录](docs/verification/p4d-location/current/README.md)。不是实体GPS；首轮Max额外重试有AX歧义，保留但不称真实失败证据。全部业务域/媒体与本批前相同，仅QA A导航变化，仍17项Bridge/schema1/201文件。等待中真实取消、正结果服务、精确素材与原设备等门槛保留，不关闭完整P4-D/H3/H2。

**2026-11-13 P4-D Vue页面后续：** L50选择/地点搜索、私有候选继续、明确加入/幂等发送、L49卡片/只读地图及L1真实摘要已接Vue，仍17项Bridge/schema1，无新增生产Swift。修正嵌套弹窗隔离、可访问重载按钮、世界边界浮点值及CLLocation秒单位。最终全量Web629项通过，专用双机A/B/C/D分批各4项最终通过；Release英泰搜索/空白收起/再聚焦、真实无结果、摘要/卡片/只读回读均实操，完整英文软件键矩阵在两种应用语言下各见29/35键；未称泰文IME已验。见[本批验收](docs/verification/p4d-location/ui/README.md)。每台仅QA A加入并新增同候选一条位置消息18→19，原4/6账号与14/10媒体字节保留；201产物（200载荷+清单）和普通生产Release安装一致。真实地点正结果、允许定位后的产品新鲜度/后台、精确素材及既有设备门槛保留，不关闭完整P4-D/H3/H2。下方未开放描述为先前依赖批次历史。

## 业务层全量迁移基线（2026-11-11 用户最新要求）

现有认证/注册、天气、动态互动、房间、Mind Test、导航、演示数据及业务测试由 `h5/src/business`、`h5/src/data`、`h5/tests` 统一拥有。所有 Vue 页面通过同一个 `BusinessRuntime` 服务执行校验与状态变化。业务文案以 `h5/src/locales` 为唯一来源，语言入口仍仅 Settings。

原生保留 `NativeStore` 的受保护原子文件读写、CAS、账号访问隔离和凭证能力，以及 WKWebView/唯一 `wemua` Bridge/iOS 必要能力。持久化仍使用原 `wemua-state-v1.json`、schema 1；不引入 Web localStorage/IndexedDB 业务库，不导出密码哈希、盐、token 或其他账号私有记录。密码校验与 StoreKit 系统验签属于原生安全边界，不能为减少行数而删除。

旧 `WemuaStore`、业务 Models、H5Service 和原生题库已移除。原 `login`、`weather.save` 等方法只属于 Vue 服务。存储/凭证边界接受 `storage.read` / `storage.commit` / `vault.prepare` / `vault.verify` / `vault.exists`；P3-B照片能力另通过同一 `wemua` handler 接受 `media.pick` / `media.cancel` / `media.inspect` / `media.release`，不得恢复原生发布业务。以下旧职责描述被本节覆盖；业务规则、既有 UI、稳定 ID 与数据兼容继续有效。详见 [迁移计划](docs/WEMUA_H5_MIGRATION_PLAN.md)、[全业务迁移验收](docs/WEMUA_VUE_BUSINESS_MIGRATION.md)。

照片数量、组合、顺序、草稿及发布由 Vue 拥有；原生只执行系统选择/拍摄、按参数规范图片和保护文件所有权。媒体使用同一 `wemua-app://bundle/media/<UUID>.jpg` 或 `.m4a` 资源通道，业务JSON只保存稳定mediaID，不增加Web数据库、HTTP服务或第二套Bridge。私有媒体只允许所属已登录账号读取；公开帖子只放行photoMediaIDs及明确选用的voice.mediaID，其他账号不读取/接收原音和处理过程的私有引用。新媒体引用提交必须校验文件所有权；原生能力实现、模拟器证据与实体权限验收分开登记，不把编译或Web夹具视为系统能力全部通过。

P3-C音频文件基础层保留无kind的旧JPEG元数据，使用现有media.inspect/release；音频时长/格式取自实际AAC解码。120秒/20MiB/双声道仅为原生资源安全上限，不替代Vue的1–60秒产品规则。录音采集、变声和语音发布尚未因基础层实现而完成；生产CSP保留同源音频，不因QA的Blob探针放宽。详见 [音频基础层](docs/verification/p3c-voice/MEDIA_FOUNDATION.md)。

**2026-11-12平台进度：** 同一`wemua` handler已追加`audio.capture/status/cancel/receipt`，`NativeCaptureCoordinator`与受保护`NativeCaptureJournal`负责系统采集边界和未决文件回执。Vue落盘引用成功后才能ack；未决回执参与GC保留，不是第二业务库。双机35项平台测试使用夹具录音器，不能当作实际系统麦克风已验；Vue录音/试听、变声、语音草稿及发布仍待后续实施。详见[采集平台记录](docs/verification/p3c-voice/CAPTURE_PLATFORM.md)。用户已选择暂不登录蓝湖、暂不使用实体机，相关素材和设备缺口保持登记。

**同日后续：** `audio.process`已复用同handler及回执，提供真实离线AAC变声；预设`weather-low-v1`属于实现参数，不能称为蓝湖原参数或匿名保证。回执同时保留输入/输出，普通释放和其他回执的丢弃均须尊重引用。双机44项平台测试含实际解码信号/同源播放；Vue选用、开关、录音/试听页面、草稿/语音发布及实际系统采集仍待后续，详见[变声平台记录](docs/verification/p3c-voice/DISGUISE_PLATFORM.md)。原生不承担1–60秒资格和发布业务。

**2026-11-12 Vue后续：** L59/L69/L77/L78/L79已由Vue共用录音/试听组件、HTMLAudio、私有候选/确认附件和主草稿/发布服务承接；1–60秒及附件互斥仍在BusinessRuntime。公开帖子只保存所选voice.mediaID/duration/disguise，NativeStore继续剔除voiceEditor等私有引用。录音启动失败须重新采集，已闭合片段保存失败须恢复回执；不能混用。弹窗期间底层内容inert，避免辅助功能误选同名操作。详见[本批实现](docs/verification/p3c-voice/VUE_IMPLEMENTATION.md)及[验收记录](docs/verification/p3c-voice/vue/README.md)。宿主Mac无音频输入，系统授权实际出现后AAC采集启动失败；测试音频驱动不代表系统录音成功，实际讲话、60秒/中断/冷恢复后的产品试听仍待验。不提前标完整P3-C/H3/H2完成。上方“Vue待实施”为历史批次状态。

**2026-11-12社交安全依赖进度：** Vue拥有举报/拉黑/解除拉黑、稳定目标绑定、幂等和双向限制；NativeStore仅增加当前账号私有安全记录投影/合并、中性不可用ID信封与关系参与方删除权限，不恢复原生业务方法。产品举报/黑名单/删除入口尚未开放，后续接L48/L85/L47/L22/L6，再独立做L7。Settings退出确认隔离及失败反馈已分项回归；根Me外层Tab隔离仍待核对。详见[安全基础验收](docs/verification/social-safety/foundation/README.md)，不得将该依赖层等同于完整安全或H3/P4/P6完成。

## 最新技术迁移基线（2026-11-10）

**2026-11-13 P4-D Vue业务依赖：** BusinessRuntime已拥有位置选择/明确替换/丢弃、首次加入/原子幂等发送、四字段公开location、私有候选与拉黑剔除。NativeStore仅追加公开类型白名单/所有权合并；删除复用同一归属清单处理主文件/迁移备份、他人已删消息已读引用，保留其他人同坐标内容。Web92及专用双机已选102项各通过，含实际Vue→生产Bridge→临时保护文件的四阶段往返，见[验收](docs/verification/p4d-location/vue-business/README.md)。明确排除上轮地点正结果仍失败用例和本轮未设置的系统单次采集用例，不称完整104项通过。仍17项Bridge/schema1，195产物一致，实际QA账号4/6、消息18/18、原媒体与整份JSON不变。没有开放Location产品入口/卡片/摘要，不把服务测试当L49/L50或权限/触摸/键盘通过；下一批在开放前同时接完整Vue页面与显示。系统正结果、精确素材及既有设备缺口保留，不关闭完整P4-D/H3/H2。

**2026-11-13 P4-D系统依赖后续：** 同一handler追加location.status/request/cancel共17项，NativeLocationCoordinator只负责一次定位/MapKit/权限/取消与owner-epoch保护，Vue仍拥有候选/业务；原schema1无位置字段写入。双机最终99项各98通过/1失败/0跳过，失败为真实搜索/反查正结果门槛（实际均空），没有删断言或编造地点。实际CLLocationManager用明确simctl坐标/CLI预授权通过，不等于L51/实体GPS；实际地图经生产Bridge进入WK专项双机各1/1，见[依赖验收](docs/verification/p4d-location/foundation/README.md)与[契约](docs/verification/p4d-location/FOUNDATION.md)。Web26、生产/同步/Release及195文件审计通过，整份JSON/原媒体不变，模拟位置/本App位置授权已清理。下一批Vue候选、原子消息、公开字段/删除归属和L50/L49仍待，正常地点匹配、权限UI/语言、精确Schema及既有设备/键盘门槛不关闭。下段14项为探针前历史。

**2026-11-13 P4-D地图探针：** 已重查L49/L50/L51版本2清单及原图，取得原始标记/光环；真实MapKit→同源/Data URI的实际WK位图、投影、缺图失败及SDK取消在专用SE/Max各2/2通过。首批DOM绿色但实际位图空白保留，补绘制/位图门槛后再验，见[探针](docs/verification/p4d-location/PLATFORM_PROBE.md)。仅测试/证据变更，未增生产方法/权限键/位置业务，仍14项Bridge/schema1；195产物一致，整份JSON与原媒体不变。真实单次定位授权、搜索/反查、账号/离页迟到结果、Vue候选/消息/UI和320–430英泰/键盘等仍待后续，不把探针当作L49/L50/L51或完整P4/H3/H2完成。用户不登录蓝湖、不使用实体机的决定继续有效。

**2026-11-13 P4-C确认恢复补验：** 双机四阶段各4/4及落盘审计、最终弹层视觉各1/1通过，Web范围38项/补充14项。候选冷恢复、英泰、取消/丢弃、A/B隔离、确认后同ID加入/发送与公开重播已实际验；仅修正Vue房间确认弹层居中/安全区，不增加业务或原生方法。每台本轮17→18消息、目标成员2→3仅QA A加入，账号4/6、草稿和原媒体/其他账号保留。首批XCTest长文查询失败及恢复过程保留，详见[补验](docs/verification/p4c-expressions/recovery/README.md)。旧视觉/系统偏好实时更新/键盘/设备等缺口继续保留，不关闭完整P4/H3/H2。

**2026-11-13 P4-C表情后续：** L52/L75已接Vue表情选择、私有候选、确认加入/幂等发送、真实摘要和不新增消息/消费的重播；单视频/WebGL按本地VAP矩形合成透明度，Reduce Motion使用原始SVG内嵌前景PNG。NativeStore仅扩展公开emojiID白名单，容器开启inline media，仍14项Bridge/schema1。完整Web595项及最终22项（触摸/前景/GPU/面板恢复）、双机各84项平台及分段Release操作证据见[本批记录](docs/verification/p4c-expressions/README.md)。初次导航未响应和动态偏好/短片关闭测试失败保留，不以复跑覆盖。精确L75图层/运动、运行中系统偏好更新和既有设备/键盘缺口继续登记；不关闭完整P4/H3/H2。

**2026-11-13 P4-B Vue后续：** 房间Photos/Camera已接同一选择能力，Vue拥有候选确认/保留/恢复/丢弃、实际保存后照片气泡与真实摘要；文字草稿独立。PhotoViewer复用本地切图及祖先链隔离，不增生产Swift或Bridge方法。相册取消/实际选取、同候选冷恢复及A/B私有隔离已有专用双机证据；发送与读图补验按分段记录，SE原批失败不抹除。详见[UI验收](docs/verification/p4b-room-photos/ui/README.md)。下段“未接通”为前一依赖批次历史；精确Schema、完整Max键盘、实体相机/权限、iOS17.0等缺口仍保留，不关闭完整P4/H3/H2。

**2026-11-13 P4-B照片依赖：** Vue已增加单图候选操作、原生真实文件校验、明确加入/发送原子幂等及独立文字草稿保护；NativeStore沿同14项Bridge扩展media.inspect按所属operation查询、私有候选GC保留与photo-kind JPEG公开授权。旧无kind JPEG不改写，原schema1和唯一删除归属清单继续有效。首次演示消息表也不得放行他人私有文件，AAC不能伪装照片。详见[本批依赖记录](docs/verification/p4b-room-photos/README.md)。Photos/Camera产品入口、照片气泡及查看器尚未接通；依赖层不等于完整P4-B/H3/H2，实际系统选择/权限与视觉另验。

**P4-A Vue页面后续（2026-11-12）：** L53/L74共用房间文字容器、草稿、确认加入、保存后清空、附件明确反馈、可见消息已读和L1真实房间摘要已接通；真实消息头像的举报/拉黑复用同一安全服务。旧MainPage只读房间分支已移除，原生业务未增加。大屏完整链路1/1，SE发送分段及后续2/2已留证；最终双机聚焦专项各1/1、完整Web541项通过。147项最终H5与已装Release一致，账号4/6及媒体12/8保留，每台仅一次QA确认加入/发送。首页pan-x阻断纵向滚动及276px高度失败反馈遮挡已修正。SE房间原始截图现可见完整按键，Max仍只有工具栏，不能用focus绿色结果关闭矩阵问题，也不关闭旧L7专项。详见[本批UI记录](docs/verification/p4a-room-chat/ui/README.md)。精确参数及其他既有缺口保留，不关闭完整P4/H3/H2；下段只读状态为依赖批次历史。

**2026-11-12 P4-A依赖：** Vue已拥有房间文字发送/草稿/已读/本地话题关闭及独立演示消息；NativeStore只补当前账号私有投影、公开字段白名单和自有成员/消息写权限。原schema1可选字段与同一删除归属清单承接，不新增Bridge方法。产品房间页仍只读，尚未接发送/摘要，不把平台和服务测试当作产品UI验收。L71原图实际是Search rooms键盘状态，已纠正清单和路由；L53/L74为聊天依据。详见[本批依赖记录](docs/verification/p4a-room-chat/README.md)，完整P4/H3/H2保持未完成。

**2026-11-12系统键盘核查：** 新增仅测试的强按键专项；SE两种应用语言实际触摸字符、空白收起、再聚焦/取消通过，但截图仍无可见键矩阵，不能关闭视觉门槛。Max键盘AX节点位于屏外且不可触达，专项失败；0用例批次排除。产品代码未改，两台账号4/6及原数据保留，已正常退出。Mac桌面控制因锁屏未能执行菜单核查，用户解锁请求已发出；期间推进其他已满足依赖的计划，不反复重启或伪造键盘。详见[核查记录](docs/verification/account-removal/keyboard/README.md)。

**2026-11-12 L7 Vue后续：** BusinessRuntime删除开始/继续/ack、bootstrap任务优先、L7四块说明/两个入口、密码最终确认和恢复完成页已接通。仍使用既有14项原生方法，无生产Swift新增。508项完整Web与最终按钮修正后的37项相关测试、专用双机A/B/C注册照片草稿→删除→旧账号不存在/其他账号登录→同邮箱新ID证据见[本批验收](docs/verification/account-removal/ui/README.md)。两台原有3/5账号及媒体保留，重注册后为4/6，新增仅为刻意保留的新QA账号。两台密码截图仍只有输入工具栏/空白键区，不能称完整软件键盘通过；素材参数、17.0、辅助功能和实体机等缺口保留，不标完整L7/P6/H3/H2完成。下段“尚未接通”为前一依赖批次状态。

**2026-11-12 L7事务依赖：** 已实现H5唯一数据归属清单/纯函数计划、同storage.commit受密码与CAS约束的所有权删除、私有引用与迁移备份清理、文件生产者屏障及可恢复清理回执。仍schema1、14项原生方法，无第二Bridge/业务库；原生通用执行器读取H5同一清单以保护其他账号私有数据。定向Web74项、双机各63项原生测试见[事务验收](docs/verification/account-removal/platform/README.md)。另一账号的激活注册副本改存私有草稿，不自动承接其会话。BusinessRuntime删除入口、Snapshot恢复页面和L7最终确认尚未接通，Settings删除仍未开放，不将依赖层标为完整L7/P6/H3。

**2026-11-12安全UI后续：** L48针对动态/回复真实作者、L85原因与可选拉黑、L47真实本地保存回执、L22黑名单及L6入口已接Vue；导航独立保存reportID与目标，写入成功才能显示回执，实际杀进程可恢复。完整回归471项、最终样式受影响45项及双机实际主流程见[UI验收](docs/verification/social-safety/ui/README.md)。弹窗隔离复用到外层Tab与发布附件确认。未开放用户资料卡/消息举报、账号删除和远端审核；精确素材参数、泰语举报真实键盘、A/B安全页面登录矩阵、L24确认稿仍待验，不标完整H3/P4/P6。上方“产品入口未开放”为上一基础批次状态。

用户已要求将现有页面迁移为 Vue 3 构建的本地 H5，由现有 UIKit 工程的 WKWebView 加载。执行前同时阅读 [H5 迁移计划](docs/WEMUA_H5_MIGRATION_PLAN.md) 与 [迁移验收记录](docs/WEMUA_H5_MIGRATION_VERIFICATION.md)。本节适用于本仓库后续开发，并优先于下文“所有页面采用 UIKit / Auto Layout”的旧技术约束；业务规则、稳定 ID、账号隔离、蓝湖还原和本地落盘要求继续有效。

- 仅支持英语、泰语；语言入口仅个人中心 Settings。用户已授权创建唯一的 `wemua` Native Bridge；现有契约见 `docs/h5-migration/contracts.json`，不得另建通信链路。
- Vue `BusinessRuntime` 为唯一业务规则服务；原生 `NativeStore` 为唯一受保护文件/凭证边界。不得增建 Web localStorage/IndexedDB 业务库，不导出凭证哈希或 token；业务状态经同一 Bridge 原子提交。
- 原生容器使用 Auto Layout；H5 使用 CSS 伸缩布局、`viewport-fit=cover`、Safe Area、`100dvh` 与 `visualViewport`。键盘可用区域由容器调整一次，H5 只滚动内部内容，避免双重抬升。
- 所有图标、字体、图片来自本地可追溯资源；构建并校验后运行 `h5` 中的 `npm run sync:ios`。不能用设计平台地址、开发机路径或整页截图代替页面实现。
- **2026-11-11 用户明确调整**：移除旧 UIKit 业务页面，默认改为 H5，保留 Bridge、原生能力边界和数据服务；本指令覆盖此前“默认 UIKit / 保留旧页面回退”的安排。所有普通启动均进入 WKWebView，不再依赖 `-wemua-h5`。详见 [原生清理记录](docs/WEMUA_NATIVE_CLEANUP.md)。默认入口切换不代表 H2–H5 或原 P1/P2/P4 的全部验收完成。

### Vue 优先、最小原生职责（2026-11-11 用户补充）

- 能在 Vue / TypeScript 中实现且效果、结果不变的功能，优先放在 H5：页面、组件、导航、弹层、动画、触摸、表单即时提示、英泰展示、多尺寸适配，以及可基于安全 DTO 完成的搜索、筛选、排序与推荐计算。共用逻辑放在 H5 service/composable 中，避免在 Swift 和 Vue 各写一套页面业务。
- 原生仅保留必要职责：App/WKWebView 生命周期、本地资源加载与安全策略、唯一 `wemua` Bridge、必须通过 iOS API 使用的系统能力，以及既有数据服务的持久化、凭证与提交完整性保护。StoreKit 系统交易及验签仍由原生处理；购买页面、状态反馈、收藏与抽卡动画优先由 Vue 实现。
- 现有 JSON 文件继续为唯一持久化来源，NativeStore 只提供账号隔离、凭证与提交保护；有效期/投票唯一性等业务校验统一在 Vue 服务，不只依赖按钮禁用。不得导出密码哈希、token 或其他账号私有记录。后续 StoreKit 交易真实性与原生发放凭证不能由 H5 自报金额替代。
- 后续按功能逐项迁移：先记录旧结果与失败行为，迁移至 Vue，再核对相同输入、时间及账号下的输出、排序、返回恢复和重启结果；验证后删除已无调用的原生实现。不能只压缩 Swift 行数或删必要校验来声称原生已最小化。
- 效果和结果保持不变，包括蓝湖图层与本地素材、业务规则、英泰文案、稳定 ID、账号隔离、原子保存、取消与失败语义、Safe Area 和键盘行为。职责约束本身不等于迁移完成；房间搜索与推荐排序的后续迁移见 [验收记录](docs/WEMUA_VUE_ROOMS_MIGRATION.md)，计分等既有业务已由本文件首节的全业务迁移记录承接，不恢复已删除的原生规则。

## 📌 项目开发规范与技术指南 (Project Development Specification)

本文件是 Wemua（天气情绪匿名社交）的核心开发规范指南。Codex 在执行代码修改、UI 还原、逻辑重构或功能迭代时，必须遵守本指南，并与 Wemua 的标题、应用描述和蓝湖设计保持一致。

**业务实施基线（2026-11-02）：** 同时阅读 [WEMUA_PRODUCT_RULES.md](docs/WEMUA_PRODUCT_RULES.md) 和 [业务流程与实施计划](docs/WEMUA_APP_FLOW.md)。用户已明确注册密码至少 8 位，并委托补齐其余业务缺口；规则文档中的具体决策用于后续本地版本实现，不将新制定的规则或动效时序描述成蓝湖原有事实。

**P0 证据与 P1 交接：** 开始实现前同时查看 [WEMUA_P0_AUDIT.md](docs/WEMUA_P0_AUDIT.md) 和设计清单的 `p0Audit`。资源清单可访问不代表已取得独立素材，回退标注不等于完整 Schema；L78 实为录音中、L79 为录音试听，不能按原文件名误建发布页面。P0 不改工程配置，最低版本调整在 P1 实施。

## ⚙️ 0. App 数据设计和总体流程设计

项目采用本地数据方案，围绕天气情绪、生活动态、兴趣群组、消息互动和天气角色收藏构建完整的交互闭环。

* **数据关联：** 本地用户、情绪记录、帖子、话题、投票、群组、消息、关注关系、举报、黑名单、角色收藏和金币记录通过稳定的业务 ID 关联。各页面读取同一份数据，避免页面间状态不一致。
* **数据持久化：** 注册资料、发布内容、互动结果、关注关系和收藏等用户操作需要落盘，不能只修改界面显示。演示数据应符合 Wemua 主题，不能每次进入页面都重置用户操作。
* **首次进入：** 启动页 → 欢迎页与首次 EULA 确认 → 登录或注册 → 完善资料 → 主 Tab 页面；已登录用户按持久化状态恢复流程。
* **登录页面：** 移除“忘记密码”入口，其余登录、注册页面与步骤按蓝湖设计实现。
* **注册验证码：** 使用固定验证码 `987899` 模拟验证，仅用于本地逻辑，不在 UI 中展示答案，不实际发送邮件。

### 0.1 英语、泰语与语言切换

1. 支持英语和泰语。首次安装根据系统首选语言选择支持的语言；系统语言不在支持范围时回退为英语。
2. 品牌名保持 `Wemua`。启动页、含文字的背景资源、界面文案、演示数据、提示、权限说明、协议和设置页均按所选语言提供相应内容。
3. 用户在设置中切换语言后，立即更新界面并保存偏好；重新启动、退出登录或再次登录后继续使用该偏好。
4. 删除 App 后重新安装，按首次安装重新选择语言，不沿用已删除安装的本地偏好。
5. 不因切换语言清除用户资料、帖子、消息、关注关系或角色收藏；用户自己输入的内容保留原文。


## ⚙️ 1. App 基础信息 (App Identity)

* **App 本地名称：** Wemua（天气情绪匿名社交）
* **App ID / Bundle Identifier：** 现工程为 `com.lisBuatoia.WemuanoneBed`，正式上架标识待确认；不在文档完善时自动修改工程。
* **App 标题：** Wemua: Moods Under One Sky
* **App 副标题：** Weather Pals & Shared Moments
* **客服邮箱：** wemua_support@gmail.com
* **蓝湖设计链接：** https://lanhuapp.com/web/#/item/project/stage?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&see=all
* **隐私政策、使用条款与 EULA 对外链接：** 待提供，不自行编造域名或线上地址。


**App Store 描述：**

Sunny days, cloudy thoughts, and everything in between — your feelings have a little sky of their own on Wemua. Share your mood, join conversations, and meet people through everyday moments and shared interests.

Start with a nickname and choose from four included weather character avatars. Post a thought, share a photo, or let a voice note tell your story. Whether you are celebrating a small win or having a quiet day, there is room to express yourself in your own way.

Wemua brings mood sharing, community conversations, and weather character collecting together. Explore groups, find something in common, and keep in touch with people you enjoy talking to. When you follow each other, you can also connect through video calls.

Help make Wemua a welcoming place. Respect other members, be thoughtful about what you share, and use reporting and blocking tools when needed.

Your Weather - Your Mood
How is your inner sky today? Choose a sunny, cloudy, rainy, or quiet mood to express how you feel. Check in with yourself and give others a starting point for conversation.

Share Moments - Start Conversations
Some feelings come out as words. Others sound better in a voice note. Share text, photos, and voice posts, add a topic, or create a poll to invite different perspectives.

Community Rooms - Find Your Circle
Explore rooms and groups around moods, interests, and everyday experiences. Join a discussion, share a small victory, or try a conversation starter when you need a little inspiration.

Messages and Video Calls - Stay Connected
Follow people you would like to hear from again and keep the conversation going through messages. Video calls are available when you follow each other, so you can choose to connect face to face.

Weather Friends - A Little More You
Choose from four starter weather avatars included with your account. Personalize your profile with a nickname, bio, and interests, and use your collected characters to express your style.

Sky Secrets - Discover Hidden Weather Friends
Enjoy one free card draw every day. Reveal a weather character, grow your collection, and get a chance to discover a hidden edition.

Additional draws require coins, available through in-app purchases. Results are random, duplicate characters may occur, and hidden editions are not guaranteed.

Features to explore

- Express your mood with weather-themed daily check-ins.
- Start with four included weather character avatars.
- Share text, photos, voice notes, and polls.
- Discover community rooms and group conversations.
- Connect through messages and mutual-follow video calls.
- Enjoy one free card draw each day.
- Collect weather characters, including hidden editions.
- Personalize your profile with your interests and story.
- Manage unwanted interactions with reporting and blocking tools.

Your Privacy and Choices
Choose what you share and be mindful of personal information in posts, photos, voice notes, messages, and video calls. A nickname or character avatar does not make everything you share anonymous. Please read our Privacy Policy for details about how your information is collected, used, and handled.

Need help? Contact us at [wemua_support@gmail.com]

More details:
Privacy Policy: [PRIVACY POLICY URL]
Terms of Use: [TERMS OF USE URL]
EULA: [EULA URL]

A little lighter. A little closer. Find your sky on Wemua.

---


## 🎯 2. App 定位与边界限制 (App Positioning)

* **项目属性：** UIKit 原生壳与 WKWebView 加载 Vue 本地 H5 的 iOS App。业务页面使用 Vue，原生保留启动/加载失败界面、Bridge、系统能力边界和数据服务。
* **产品主题：** 以天气表达情绪，通过生活分享、共同兴趣和社区对话建立联系，并通过天气角色收藏表达个人风格。
* **开发核心约束：** Codex 必须围绕 **App 标题**、**App 描述**、**蓝湖设计图**和下文的**命名词汇范围**开发。功能、文案、命名和 UI 元素均须符合天气情绪匿名社交主题，不自行扩展无关业务。
* **匿名表达边界：** 支持昵称与天气角色头像，不承诺所有内容完全匿名。用户分享的文字、照片、语音、位置或视频可能包含个人信息，隐私文案应与实际行为一致。
* **已定业务规则：** 用户最新明确指令，以及本次委托补全并写入 `docs/WEMUA_PRODUCT_RULES.md` 的具体业务决策，优先于旧文档中的待确认描述；视觉仍按蓝湖精确标注还原。
* **冲突解决优先级：** 如果设计图、App 描述、现有代码之间存在冲突，严格遵循以下优先级：

1. **蓝湖设计图**
2. **App 标题和 App 描述**
3. **本文件 AGENTS.md**
4. **现有代码实现**


* **不确定业务处理：** 如遇到不确定的业务含义，优先根据 App 描述进行判断，**严禁自行扩展无关功能**。

## 🌤️ 3. Wemua 核心功能与业务规则

### 3.1 天气情绪与生活分享

* **天气情绪：** 支持用 sunny、cloudy、rainy、quiet 表达当下情绪；具体名称、图标和交互以蓝湖为准。
* **发帖形式：** 支持文字、照片、语音、话题和投票，包含对应的编辑、预览、发布、详情和结果状态。
* **发帖限制：** 正文至多 500 个用户可见字符。照片至多 6 张，照片与二选一投票互斥，话题可选 1 个。旧语音动态按文字展示，聊天继续支持语音。每账号保存一份主发布草稿，取消及失败保留有效输入。见业务规则第 4 节。
* **状态同步：** 发帖、投票等操作应同步到相关列表、详情与个人页面，并在重启后保留结果。

### 3.2 社区房间与群组

* 围绕情绪、兴趣和日常经历展示房间与群组，支持浏览、搜索和进入讨论。
* 对话引导围绕共同兴趣和日常分享；未接入真实 AI 服务时，使用本地话题数据，不擅自调用外部服务。
* 具体页面入口和消息类型遵循蓝湖设计，保持房间列表与房间内数据一致。

### 3.3 消息、关注与视频通话

* 支持关注用户、查看个人资料和消息交流，关注关系需持久化。
* **视频通话仅在双方互相关注时开放。** 在发起入口和执行逻辑中均检查互关状态，不能仅依赖按钮外观限制。
* 当前按本地数据方案实现消息及通话相关演示状态；接入真实通信服务需要用户明确指示。

### 3.4 天气角色与个人资料

* **初始角色：** 每个账户包含 4 个初始天气角色头像，具体造型与名称从蓝湖获取。
* **资料编辑：** 支持昵称、简介、兴趣和头像；可使用已拥有的天气角色表达个人风格。
* **收藏关联：** 同一角色使用统一 ID，分别记录初始使用授权和抽卡获得数量；新账号可用 4 个初始头像而抽卡收藏为 0/5，重复抽中只增加张数。收藏、头像与个人资料共享该资格判断，不能把初始授权计作抽卡发现。
* **头像编辑：** 本版相机图标打开天气角色选择，不新增真人照片头像；未取得的隐藏角色不能使用。

### 3.5 Sky Secrets 抽卡与金币

* 每位用户每天享有 **1 次免费抽卡**，使用记录按用户持久化，重启或重新登录不能重复领取当天次数。
* 账号首次建立时保存固定 IANA 时区，按该时区每日 00:00 重置；语言、设备时区变化不改账号时区。规则页显示时区，详情见业务规则第 8 节。
* 额外抽卡消耗金币；应用描述中金币的获取方式为应用内购买。当前本地版本仅模拟余额与消费结果，真实购买接入需另行明确。
* 抽卡结果随机，允许获得重复角色，隐藏款不保证获得。展示文案和结果逻辑必须一致。
* 余额不足时不得完成扣币抽卡；扣币、抽卡记录与收藏更新需要一致，避免重复点击导致重复扣费或重复发放。
* 额外抽卡每次 10 金币；普通款 Cloud Friend、Moon Dreamer 各 45%，3 个隐藏款各 3⅓%。最终确认前不消耗；确认时结果、扣费及收藏作为一个可恢复事务保存，动画中断不重新抽取或收费。
* **内购配置（2026-11-11）**：用户已提供 7 个商品 ID、数量与参考金额，并确认“钻石数”按 1:1 计入 Coins，额外抽卡仍消耗 10 Coins。见 [配置接收记录](docs/WEMUA_IAP_CONFIGURATION.md)；不新增 Diamonds 钱包。ID 在 App Store 的归属、可用性、商品类型及地区价格仍待 StoreKit 核验，展示售价取 `Product.displayPrice`，不将参考金额或蓝湖示例价格当作真实返回。

### 3.6 举报、拉黑与隐私选择

* 举报与拉黑入口必须可操作，并保存举报记录或黑名单状态，按蓝湖呈现处理反馈。
* 黑名单管理页与相关互动页面共享拉黑状态；权限提示与实际使用的相机、相册、麦克风、定位等能力对应。
* 隐私政策、使用条款和 EULA 页面内容应与 Wemua 的实际功能及本地数据方案一致。
* 任一方向拉黑即限制双方的新互动，移除双向关注并屏蔽相关公开内容；历史私信只读、房间消息折叠。解除拉黑不恢复关注，详见业务规则第 6 节。
* 删除账号须验证当前密码并明确确认，清理其账号、创作内容、关系、草稿、媒体、收藏、模拟钱包等关联数据；保留其他账号和安装级语言/EULA。不得以退出登录代替删除，不得自动复活已删测试账号，详见业务规则第 7 节。

### 3.7 Mind Test

* 采用业务规则第 5 节的三套英泰题库，每套 4 题、四选一；修正重复标题和第四选项字母。
* 按固定维度累计与确定性平局规则得出四类交流偏好结果，不随机返回结果、不宣称诊断或准确率。
* 作答可恢复，完成结果默认仅本人可见；Meet kindred people 进入真实可进入的推荐房间列表，不自动关注、私信或加入房间。

## 📝 4. 命名词汇与演示内容

* **品牌词：** `Wemua`、`Moods Under One Sky`、`Weather Pals`、`Shared Moments`、`Sky Secrets`。
* **业务词：** `Mood`（情绪）、`Weather`（天气角色主题）、`Moment`（生活动态）、`Topic`（话题）、`Poll`（投票）、`Room`（房间）、`Group`（群组）、`Message`（消息）、`Follow`（关注）、`WeatherCharacter`（天气角色）、`CardDraw`（抽卡）、`Coin`（金币）、`Collection`（收藏）。
* **实现命名：** 类型、属性、持久化键和演示数据使用清晰的 Wemua 业务语义，沿用项目已有一致约定，不混入其他 App 的名称或前缀。
* **内容风格：** 使用天气、心情、日常小事、共同兴趣和友善交流相关文案；英语、泰语内容含义保持一致，不复制其他 App 的示例故事或宣传文案。
* **持久化键示例：** `wemuaIsLoggedIn`、`wemuaCurrentEmail`、`wemuaCurrentUserID`、`wemuaEULAAccepted`、`wemuaPreferredLanguage`；账号业务数据按 `userID` 隔离。

## 🎨 5. UI & UX 整体适配要求 (UI Standards)

* **设计还原度：** 必须严格参考蓝湖设计图还原页面，不得为了图省事擅自更改布局、删减图层或替换核心组件。
* **视觉一致性：** 维持整体视觉规范，禁止私自更换主色调、字体家族、圆角阶梯以及按钮样式。
* **跨机型屏幕适配：** 界面必须完美适配大至 iPhone Pro Max、小至 SE 的各类尺寸屏幕。
* **安全区域约束 (SafeArea)：** 顶部布局必须动态避开刘海、灵动岛、系统状态栏；底部布局必须完整避开 Home Indicator 边缘。
* **键盘交互拦截：** 严禁出现键盘弹出时输入框或核心动作按钮被遮挡的体验问题。内容较多时必须支持滑动（ScrollView），且点击空白处能自动收起键盘。
* **控制台警报控制：** 修改或调试后，Xcode 控制台绝不能高频抛出 `overflow`、`constraint conflict`（约束冲突）或严重的渲染布局错误。

---

## 🔐 6. 登录注册与本地数据闭环规则

本项目登录注册模块采用**本地状态闭环方案**。

### 6.1 固定测试账号

账号：wemua@gmail.com    密码：45674567

### 6.2 欢迎页面与合规 EULA 规则

1. **首次激活冷启动：** 用户首次进入欢迎页时，必须自动弹出专门 **EULA（最终用户许可协议）**。
2. **EULA 文案核心要求：** 内容结合 Wemua 应用描述和 Apple 审核要求编写，包含用户行为规范、账号注册门槛、年龄与当地身份合法性检查、举报与拉黑机制、内容审查和违规处理规则，并覆盖帖子、群聊、私信、视频及抽卡相关功能。不得声称已实现实际不存在的审核或身份验证能力。
3. **状态绑定：** 用户点击“Agree（同意）”后，立刻将同意状态写入本地（如 `wemuaEULAAccepted`）。同时，欢迎页底部的“已阅读并同意”复选框必须自动同步勾选。用户在界面上手动勾选/取消，也必须双向绑定至这一本地持久化键值中。
4. **条款跳转：** 欢迎页底部的“隐私政策（Privacy Policy）”与“用户条款（Terms of Service）”按钮必须保证可用，点击后能够平滑跳转至对应的路由页面。

### 6.3 登录流程与逻辑分支

1. 用户在 UI 交互层输入 `email` 和 `password`。
2. 客户端非空校验：若为空，给出相应的提示，且中断后续逻辑。
3. 调用本地模拟登录服务。登录成功后，从模拟响应字典中解析并保存 `userID`、`Token` 等基础凭证，不请求真实服务器。
4. **非测试账号分支：** 检查本地持久化存储（如本地数据库/沙盒缓存）中是否存在该 `email` 的注册记录：
   * 若本地完全没有该邮箱记录，明确提示“账号不存在”（英语为 `Account does not exist`，泰语使用对应本地化文案）。
   * 若本地存在该邮箱记录但密码错误，明确提示“密码错误”（英语为 `Incorrect password`，泰语使用对应本地化文案）。
   * 严禁将上述两种提示合并或模糊化处理为“账号或密码错误”。
5. **登录成功：** 状态机变更，保存登录态及用户信息，紧接着平滑切换或推入 App 的主 Tab 主页面。
   已验证但资料或首次天气未完成的账号应恢复对应引导；待完成注册会话与完整登录态分开保存，启动时先检查可恢复引导，避免因完整登录标记仍为 false 而丢失进度。

### 6.4 注册流程与逻辑

1. 用户输入 `email` 和 `password`。
2. 格式合法性校验：严格检验 `email` 的规范格式，且限制 `password` 的长度**至少为 8 位**；UI、提示及本地服务层一致。
3. **防重注册校验：** 检索本地，若该 `email` 已存在注册记录，弹出提示。
4. **完善资料：** 若邮箱无重复，完成蓝湖中的验证码与资料设置步骤，字段和顺序以设计为准。昵称、头像、简介和兴趣使用 Wemua 业务命名与主题数据，初始头像选择来自账户包含的 4 个天气角色。
5. **落盘持久化：** 注册流程完毕后，将用户数据同步写入本地，将 `wemuaIsLoggedIn` 设为 `true`，`wemuaCurrentEmail` 设为当前邮箱，`wemuaCurrentUserID` 设为当前用户 ID；账号资料按用户 ID 保存。
6. **状态重启恢复：** 确保应用彻底杀死重启后，依然能够不间断读取到当前登录的用户状态与资料。

### 6.5 个人中心展示与登出

* **读取规则：** 个人中心、我的页面和自己的资料卡，**必须优先**读取本地当前登录的用户数据；他人资料卡按对应用户 ID 读取，不能误用当前账号资料。若沙盒内暂无字段数据，必须使用兜底的默认占位符或默认头像，**严禁发生致命崩溃（Crash）**。
* **退出登录规则：** 点击退出登录后，仅将 `wemuaIsLoggedIn` 设为 `false`，**绝对禁止删除或抹除**本地已经注册的用户资料、动态、关系、收藏及其他业务数据。


## 📱 7. 原生容器特别要求

原生容器采用 UIKit，必须遵守以下底线；Vue 页面布局按上方最新技术基线执行：

* **最低系统基线：** iOS 17.0、iPhone 竖屏。2026-11-10 核对 Project/Target 的 Debug/Release 部署值已统一为 17.0；须继续审查 API 可用性，不能将构建通过等同于全部系统验证。本轮迁移使用专用 SE 第三代/iOS 17.5 与 17 Pro Max/iOS 26.5 验收，17.0 边界另补实际证据，不改动已有其他模拟器的数据。
* **动画基线：** 原始动态资源未提供时执行业务规则第 10 节的默认原生动效规格，记录源文件缺项；遵循 Reduce Motion，扣费/写入不依赖动画完成回调。
* **视图约束：** 视图层级严禁死写坐标轴。必须全部使用 `safeAreaLayoutGuide` 锚点和 Auto Layout 自动布局进行相对约束。
* **键盘通知监听：** 必须注册并处理 `keyboardWillShow` 与 `keyboardWillHide` 通知，动态计算 `UIKeyboardFrameEndUserInfoKey`，平滑抬高输入容器。
* **滚动轴边距更新：** 键盘推起或拉回时，需配合正确修正 `scrollView.contentInset` 和 `scrollIndicatorInsets` 的边距，保证滚动通畅。
* **持久化选型：** 本地数据存储必须优先沿用项目中现有的持久化工具类。若原项目无现成方案，方可使用标准 `UserDefaults` 或者是等价的安全沙盒方案。

---

## 🚫 8. 核心禁止事项 (Strictly Prohibited)

* **禁止硬接真实服务器：** 绝对不要直接去对接真实的商业化线上后端，也不允许去接入 Firebase、Supabase 或其他的云数据库，除非得到明确指示。
* **禁止擅自删除业务流程：** 用户已明确授权移除旧 UIKit 页面；不得因此删除 Vue 中对应的业务入口、原生 Bridge、数据服务或本地持久化链路，不能将尚未实现的能力伪装为清理完成。
* **禁止文本交叉污染：** 严禁直接复制其他毫不相干应用的标题、描述、内购关键词、协议条款或页面名字过来。
* **禁止不完整的 UI 还原：** 绝不能仅仅做个好看的 UI 壳子，而不去实现本地数据的读写逻辑闭环。
* **禁止硬编码适配：** 严禁使用大量写死尺寸（如固定宽高、硬编码固定偏移量）导致的小屏设备适配失败。

---

## 🔐 9. 主模块的二级界面

进入所有二级界面需要隐藏底部的 TabBar，返回一级界面再显示 TabBar。

## 🔄 10. 任务执行与回复规范 (Workflow & Reply Template)

### 10.1 开始前的强制前置检查

Codex 每次接手并开始动手修改代码前，必须先按顺序自检以下 5 项：

1. 是否已通读并完全理解本 `AGENTS.md` 的全部规则？
2. 是否已对齐 Wemua 标题、描述以及天气情绪相关命名词汇范围？
3. 即将编写的功能是否契合天气情绪匿名社交、社区分享或天气角色收藏主题？
4. 当前修改会不会对登录注册流程、本地用户数据落盘或个人中心读取造成破坏？
5. 当前编写的 UI 约束是否完美覆盖了 SafeArea、键盘遮挡和大/小屏 iPhone 适配？

### 10.2 修改完成后的结构化回复要求

每次代码修改、逻辑微调或页面提交完成后，Codex 必须在回复的最上方，依照以下结构汇报。仅修改文档时，明确标注未修改代码、未执行运行时验证。

```markdown
### 📢 任务修改执行报告

1. **修改了哪些文件：** (列出受影响的文件并提供可点击链接)
2. **每个文件解决了什么问题：** (请简要说明修改的目的与修复的缺陷)
3. **是否影响登录注册流程：** (是/否，并说明影响范围)
4. **是否影响本地用户数据：** (是/否，是否破坏了本地持久化闭环)
5. **是否检查了 iOS 适配和键盘交互：** (请确认大小屏、SafeArea 及键盘遮挡自检结果)
6. **如何测试本次修改：** (请给出具体的黑盒/白盒测试步骤，以便开发者快速验证)
```
