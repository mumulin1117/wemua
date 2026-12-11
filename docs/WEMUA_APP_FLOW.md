# Wemua 业务流程与设计还原计划

**2026-12-10 启动与切回。** 已完成注册且登录有效，重新启动 App 进入 Home 顶部。各 Tab 从根页开始，已有账号筛选偏好保留。后台切回原窗口继续当前页面；主动打开业务功能后可继续已保存的草稿或测试进度。未登录、未完成注册及账号删除中的恢复各走原流程。此规则取代旧记录中“冷启动直接打开上次浏览页面”的约定。

**2026-12-01 P7-A 当前规则与执行：** 认证离页清空仅限登录/注册；其余模块继续沿既有草稿、路由与滚动恢复。欢迎底部不再有同意区，首次未同意自动弹75% EULA；未同意的登录/注册也拦截。Privacy/Terms分别位于Cancel/Agree上方，协议阅读隐藏X；登录无EULA按钮。全局Toast居中2秒无操作按钮，Loading不含Cancel；未知保存须在页面明确核对，不把超时等同已取消。旧第8节认证描述以此为准。P7-A本轮已按子项留证收尾，[记录](verification/p7a-20261201/README.md)按业务/交互/视觉/构建分别留证，不关闭完整P7或历史素材、正式支付、设备等门槛。

**2026-11-18 P6-D：** L84根页接同账号真实身份/公开资料、Coins、三统计/真实关系名单、已抽收藏与既有Use、本人动态；根Back选择首页Tab并沿既有导航保存状态。头像继续通往四初始授权及已收藏角色页，收藏0/5不算初始授权；没有关系/帖子/收藏如实空态，不套稿例。Settings Back真实覆盖问题已修，先前仅点按不作返回成功；滚动状态栏透字经真实截图否定后修正。最终98相关Web、SE375/430 Max17.5各v6 1/1、三台原App/隔离数据与素材版本边界见[记录](verification/p6d-me/README.md)。只关闭证据支持的个人中心功能子项，完整P6/L84视觉、P7及历史门槛保持；下一步进入跨模块连贯回归与剩余风险核对，不能按旧段落重复实现已完成业务。

**2026-11-17 P6-C：** Me→Settings→Feedback进入同一Vue L3填写/L4空态表单；可选邮箱/正文→私有草稿保存→明确Save feedback→受保护保存成功后本地收据→Done返回原Settings，Maybe later保留草稿但不提交。失败/未知保留输入和原ID先重读，冷进程继续草稿或原收据；A/B独立，通用文案明确未发客服。双机真实键盘/触摸/进程恢复/英泰及数据边界见[验收](verification/p6c-feedback/README.md)。没有生产Swift/Bridge/schema变化；仅关闭有证据的本地反馈子项，完整L84/P6/P7及历史门槛保持开放。下方“反馈下一批”描述此前历史。

**2026-11-17 P6-B：** Me→Settings→Notifications已接通Vue本地五类偏好，保存成功更新、失败重试/取消目标、未知重读、总开关保留分类、账号隔离与冷恢复。系统推送/授权与首页铃铛分开，未新增真实服务。双机真实触摸A/B/EN-TH/进程与Reduce Motion及数据边界见[验收](verification/p6b-notifications/README.md)。反馈L3填写/L4空态已用各自原图重新区分，表单不是成功页；下一批接通反馈，不将整P6标完成。

**2026-11-17 P6-A：** Me编辑图标→同一Vue L8表单→昵称/简介/兴趣及授权角色候选→明确保存→返回原Me；取消仅丢弃本地未保存表单，失败保留输入，未知回执先重读。保存身份由稳定账号ID承接公开资料和作者显示，私有历史不自动公开。SE/430 Max真实键盘与进程恢复、本批边界与视觉限制见[验收](verification/p6a-profile-edit/README.md)。仅关闭有证据的资料编辑子项，完整L84/P6和历史门槛仍开放；简介200/兴趣5暂为建议默认。

**2026-11-17 P5-D3E：** 购买页由Vue保存审核/确认后明确调用系统，原生仅SKU/报价/资格/Scene/认领/验签/原子文件与交付。取消审核、停止等待、从未分发的明确放弃及Apple真实取消相互区分；unknown/pending只恢复不自动重买。正式开关false，实际触摸/冷进程/正式SDK与精确视觉等门槛保留，[本批证据](verification/p5d3e-wallet-purchase/README.md)仅关闭有证据子项。

**2026-11-17 P5-D3D 实施：** Vue保留购买意图/页面/反馈归属，原生仅提供本人可信结果、明确从未分发时的原子放弃及App级交付恢复；同一25项Bridge/schema1，无新库。确认后的未知/待批准请求不会因页面取消而重买；真正结束后可使用新ID创建下一请求。付款UI及完整冷页面恢复未开放，[验收记录](verification/p5d3d-purchase-results/README.md)分别报告，完整P5/H4保持开放。

**2026-11-17 P5-D3C 依赖进度：** 原生系统购买已具备一次持久认领、原账号摘要绑定、真实SDK结果/原子到账、claimed-only监听和存储层冷恢复；Vue业务归属及唯一22项Bridge/schema1保持。产品付款、可信本人结果承接、App生命周期与完整UI冷恢复尚未接通，Continue保持禁用。已finish消耗品退款事件实际SDK未返回，不能以额外中断窗口测试关闭该门槛。详见[记录](verification/p5d3c-native-claims/README.md)，仅登记系统依赖，不标完整P5/H4完成。

**2026-11-17 用户消费约束补充：** 额外抽卡仍10 Coins；进入收费选卡和最终确认均检查余额，不足先显示可取消的充值弹窗，保留原选择并接同一钱包，返回不自动消费。App内不设退款入口，不采用未获授权的自动冲回/负债/回收；Apple侧撤销仍单独识别。付款Continue继续禁用，系统claim/结果关联/冷补偿继续后续，不关闭P5/H4。见[本批记录](verification/p5d3b-spend-guard/README.md)。

**2026-11-17 P5-D3A Vue 购买意图依赖：** BusinessRuntime 已有 purchase.begin/confirm/cancel/observe，同22项 Bridge/schema1落盘。稳定ID、SKU/展示报价文本、先保存review、一次确认、确认前取消、幂等/失败/未知回执/冷读/英泰和账号隔离已验；确认只表示 awaitingSystem，不是SDK支付或发币。NativeStore仅补本人投影、他人保留、类型/不可变历史及请求ID完整性，删除沿同一H5清单清主/备份。相关Web262通过；11个相关探针重生成后，所选核心SE/430宽Max17.5/Max26.5分别190/190/186通过，原定位及26.5四SDK门槛明确排除。三台当前Vue→唯一Bridge→临时文件15标志及主/备份删除/冷重读全真。328产物/普通Release安装一致，实际业务目录逐字节不变，没有实际购买意图、credit或抽卡。系统claim、SDK结果关联/更新监听/重启补偿尚未接通，Continue仍禁用；退款、真实付款/设备/精确视觉与历史门槛保留，不关闭P5/H4。 [Evidence](verification/p5d3a-purchase-intents/README.md).

**2026-11-17 P5-D2 Vue 钱包与只读商品目录：** L23 已接真实账号余额、七档商品、原82/37pt金币和 SDK displayPrice。唯一 wemua handler 20→22 项，仅新增 iap.products/cancel；schema1、Vue业务归属和 NativeStore 写入边界不变。原生处理账号/epoch、12秒截止、取消先到保护及迟到回调，Continue 明确禁用，未发起购买或发币。完整Web973通过，追加非零余额断言后相关23通过；最终所选原生SE17.5/430宽Max17.5/Max26.5分别186/186/182通过，两个旧定位及26.5四项SDK门槛明确排除。一次Max17旧启动帧0金币像素失败保留，补有界实际合成等待且不降门槛后全量重验；不关闭旧启动问题。328产物/普通Release安装一致，三台业务目录逐字节不变。退款、真实触摸/付款/Sandbox/实体/精确视觉继续开放，不关闭完整P5/H4。 [Evidence](verification/p5d2-wallet-catalog/README.md).

**2026-11-17 P5-D1 StoreKit安全依赖：** 原生仅系统验签/受保护原子到账，商品映射来自同一H5构建配置；Vue业务与20项Bridge/schema1不变，未开放钱包/购买入口或自动交易监听。SE17.5与新增专用430×932 ProMax17.5当前核心各181通过（4项真实本地SDK内购是子集），仍排除两个旧定位门槛；原26.5 Max所选178通过，七商品SDK仍Code3/空商品，另外两项SDK未验，三项均明确排除，不以新设备替代26.5门槛。覆盖7商品/原账号token/一次到账/重复/保存失败unfinished冷恢复/跨账号/删号、真实取消/pending/updates批准拒绝/SDK验签失败/数量2/冲突账目；到账前撤销先存最小摘要，再finish，冷旧verified回调不能发币。最终补齐UUID规范化及旧ID大小写绕过保护后，三台所选核心重新各181/181/178通过，修复前记录独立保留；不重写旧账号数据。已到账退款策略已询问待答，仅阻塞相关处理。326产物/普通Release安装与可执行一致，原4/6账号和20/16保护文件逐字节不变、无实际充值抽卡；新QA仅缺失初始化1测试账号，默认库credit空/抽卡0。独立WemuaStoreKitQA及项目文件引用不进入普通App资源；普通包无StoreKitTest/.storekit/.xctest，未接入口的SDK代码可被剥离。L23原图/回退/4切图已复核并补原金币PNG/SVG，未接产品，视觉不称通过。下一批继续同Bridge价格能力/Vue钱包及持久购买编排；退款、Max SDK环境、Sandbox/实体/精确素材等各自保留，不关闭P5/H4或项目。见[本批记录](verification/p5d-storekit-foundation/README.md)。

**2026-11-17 P5-C2 用户4秒序列：** Vue已接90张原PNG，保存选卡意图后播放一次4000ms，按时钟追帧、至多3解码槽、失败/明确重试/跳过、返回取消、离页后台清理和冷恢复不重播；不提前扣免费或Coins，四完成视频参数不改。最终Web13通过（四宽英泰实际90解码/3峰值槽/零残留）；补光晕前Web70和原生核心双机各178通过，明确排除两个历史定位及未通过StoreKit七商品SDK，另误包含手动QA类1项skip不计核心通过。光晕后双机两专项各通过，真实Settings开启/关闭与实际Reduce Motion零解码另留证，不合并计数。326产物、90原帧SHA和最终安装/数据审计见[本批记录](verification/p5c-sky-shuffle/README.md)。构图/视觉尺寸、精确渐变/字体、泰语烘焙卡背和全进程峰值仍缺；当前P5-D1安全草稿另有NativeStore变化及SDK环境失败，[独立记录](verification/p5d-storekit-foundation/README.md)，未接购买页/Bridge。不关闭完整P5/H4/P4/H3/H2；不登录蓝湖/不用实体机决定继续有效。

**2026-11-17 P5-C 已有完成视频：** Vue在confirm/reveal保存成功后，按稳定角色ID播放Cloud/Moon/Aurora/Eclipse四套原MP4/JSON；复用单静音VapPlayer，原20fps/125帧/6.25秒、透明合成、跳过/失败重试/自然结束/离页后台清理、冷启动静态恢复及Reduce Motion，无生产Swift/NativeStore新增，仍20项Bridge/schema1。最终固定Web938通过；当前完整所选原生双机各176通过（继续明确排除两个旧定位门槛，包含四片实际WK解码/alpha/合成截图/释放/冷恢复）。系统Settings实际开启/关闭和同一专项reduced环境各1/1，四角色均真实matchMedia开启、零play、先保存后静态；分项不相加为177。235产物/同步/QA/普通Release/安装及普通可执行一致；原4/6账号、各19房间/8私信、20/16受保护文件连同主JSON/备份/媒体/回执全部逐字节与本批基线相同，无实际新增抽卡/credit。首轮15测试失败为观察时间及短于原片时长的断言，原记录保留；人工发现透底及隐藏角色名称键名后，改用不透底背景与统一英泰目录，并纳入最终全量。90帧fps/循环已询问待答、Frost完成视频/无字泰语卡面、声音/峰值内存/实际用户触摸动画仍缺；旧精确素材与设备/Max键盘标题启动门槛不关闭。用户暂不登录蓝湖、不用实体机，分享目标仍待答；不关闭完整P5/H4/P4/H3/H2。 [P5-C](verification/p5c-sky-completions/README.md).

**2026-11-17 P5-B Vue静态产品闭环：** 同一SkySecretsPage/SkyCard接通广场与Me入口、免费/收费选择/最终确认、不足/已存恢复/结果、收藏筛选/详情及四starter+已抽得角色使用；characters.use在Vue重查并保存，真实头像DTO统一，未新增生产Swift/20项Bridge/schema1。原卡背/卡组SVG保留图层与渐变，仅分离英泰说明；首页直接用原组合切图，3隐藏原PNG及L25四starter原字节已注册。最终固定Web917通过；原生完整所选双机各175通过（仍明确排除两旧定位门槛），175后发现Max DOM绿但渲染附件仍是旧加载帧，保留并加强实际角色像素门槛，最终175项在双机全量重验通过，早期独立1/1另留证不相加为176项。64双机泰语/取消冷恢复/实际Reduce Motion通过；65 SE完整在最后视觉修正前、Max当前完整通过；最终66/67英泰只读各1/1，不重抽。首轮AX换行/Max登录后Tab等待、重复导航/错误覆盖重试/未知回执误用写重读/测试错认Current/分享目标宽度不足等失败与修正分开留证；中断全量及遗留预览端口零用例不计通过。227产物/同步/QA/普通Release/双机安装及普通可执行一致；原4/6账号、各19房间/8私信、20/16保护文件保持，每台仅QA A于11-16新增1次免费结果，B为0，无实际credit/收费，原头像经UI恢复，原备份/媒体/回执及其他业务不变，主JSON因本批账本/收藏/导航而变化。普通角色P5姿态/隐藏小头像、DDS/字体/根与按钮渐变/分享glyph、动画/钱包/StoreKit及旧设备/键盘/启动门槛仍缺；L66分享目标已询问待答，用户不登录蓝湖/不用实体机继续，不关闭完整P5/H4/P4/H3/H2。 [P5-B记录](verification/p5b-sky-secrets-ui/README.md).

**2026-11-16 P5-A 抽卡事务依赖：** Vue已拥有secrets.observe/begin/select/cancel/requote/confirm/reveal/characterViewed，稳定五角色/60票权重、固定账号时区每日免费/10Coins、明确选择与报价、保存后揭晓、幂等/未知回执/冷恢复、重复计数/NEW和独立四头像权限。NativeStore只补本人财务投影、credits只读、历史/收藏增量/余额完整性；仍20项Bridge/schema1，删号复用唯一H5清单。最终完整Web899通过，当前所选原生双机各174通过（明确排除两个旧定位门槛），当前Vue→唯一Bridge→临时保护文件16标志及主/备份删号/冷重读全真。首轮Web12/2为测试错认既有头像/天气，修为实际基线比较，失败保留。215产物/普通Release/实际安装/可执行文件一致；原4/6账号、各19房间/8私信及20/16保护文件逐字节不变，没有实际抽卡、初始化钱包或发放测试Coins。17稿原图/回退/切图已复查，从L67原SVG提取3隐藏角色原PNG并验证alpha，但尚未入产品；DDS/字体/渐变、90帧fps/循环、Frost完成动画/泰语卡面等缺口保留。用户暂不登录蓝湖、不用实体机；本批未接产品抽卡/Use/动画/分享/钱包/StoreKit，20Coins仅临时原生夹具，离线向未来改时钟防护与后续交易重放账目未闭合，不关闭完整P5/H4/P4/H3/H2。 [P5-A记录](verification/p5a-sky-secrets/foundation/README.md).

**2026-11-16 P4-K Vue页面后续：** L19共用本地预览页已接资料/私信入口，Vue负责新鲜互关/双向限制重查、明确启动、控件/切镜头、busy/取消/失败/停止重试、冷路由不自动采集、安全菜单与来源返回，保留私信文字草稿。三项54点控件用原切图，44点触摸范围；圆角透明本机窗口实际透出原生，其他区域平面遮罩。无生产Swift/NativeStore新增，仍20项Bridge/schema1，无远端/接通计时/通话行/媒体文件。最终完整Web881通过，相关70另留证；原生完整所选双机各166通过在最后Vue修正前，最终14专项各通过（仍明确排除两个旧定位门槛）。实际双机test63最终各1/1：EN资料/TH私信来源、真实SDK无镜头/重试、冷启动、安全菜单、返回和系统Reduce Motion；首次误点标题冒认资料、第二次将aria-pressed开关仅查Button而失败均保留，同时补齐Direct.video新路由。QA两方向关注通过实际UI新增/撤销后，主JSON/备份/20与16保护文件逐字节与基线相同，原4/6账号、各19房间/8私信不变；215产物/普通Release/安装及可执行文件一致。测试红面只代表注入驱动，不当真实采集；用户暂不登录蓝湖、不用实体机继续有效。精确DDS/字体/渐变/专用glyph、真实镜头/麦克风/系统权限、历史Max键盘/标题/启动及其他设备门槛保留，不关闭完整P4-K/P4/H3/H2。 [P4-K UI](verification/p4k-local-video/ui/README.md).

**2026-11-16 P4-K本地视频预览依赖：** 同一wemua handler追加video.status/request/cancel（17→20项），原生仅负责AVCaptureSession/PreviewLayer/权限/串行配置与实际停止，Vue拥有临时VideoSession，未接产品通话页/远端通信/接通计时。owner+epoch、离页/后台/中断/租期/媒体互斥、并发cancel及退出/启动重读等待真实stop已覆盖；无新文件、业务行或数据库，schema1不变。完整Web861通过；原生完整所选双机各165/165（显式排除两个旧定位门槛）发生在最终原生清理等待/输入构造调整前，最终13专项双机各通过，分开留证；首次双机12/1为测试越界矩形先于closed校验的期待错误，修夹具不放松保护。实际SDK双机无摄像头，不伪造ready；当前Vue→唯一Bridge→原生/H5像素合成八标志全真，但色块为注入驱动，非真实相机/产品视觉。212产物/普通Release/双机安装一致，原4/6账号、各19房间/8私信及主JSON/备份/20与16保护文件逐字节不变。L19版本1原图/24层回退及三项独立54逻辑尺寸控件已补取，完整DDS/字体/渐变/其他glyph仍缺；用户暂不登录蓝湖、不用实体机继续有效。下一批接Vue L19/互关重查/本地预览与明确失败及关闭，不以静态人物/在线/时长伪装远端通话；真实采集、产品英泰四宽/触摸、历史Max键盘/标题/启动及其他设备门槛保留，不关闭完整P4-K/P4/H3/H2。 [P4-K](verification/p4k-local-video/foundation/README.md).

**2026-11-16 P4-J Vue私信位置：** L26复用L49/L50/L51同一选择器/真实MapKit，Vue拥有独立候选、明确替换/保留/丢弃/幂等发送、真实卡片/摘要/可见已读；不加入房间、不清其他草稿。NativeStore仅补六字段类型及所选四字段保护，仍17项Bridge/schema1/唯一删除清单，无新增媒体或公开授权。完整Web849通过于收尾前；最终修继续入口翻译键、复位按钮补偿20px面板上叠，并增加EN/TH构建键校验，相关78通过，版本边界分别留证。原生全量所选Max152/152、SE151/152（表情09单次像素采样失败）；最终双机位置五项各通过，当前Vue→唯一Bridge→临时存储14标志全真，SE原表情专项独立通过但间歇原因未关闭。首轮探针键顺序失败、test60双机翻译夹具强解包失败保留；原候选跨版本test62各1/1恢复/A-B/泰语丢弃，最终test61各1/1明确发送/冷启动/接收方只读地图/真实Reduce Motion。212产物/普通Release/安装及可执行文件一致，原4/6账号、19/19房间消息及其他业务保留，每台仅刻意新增1条QA位置私信7→8；保护文件仍20/16，原备份/媒体/回执及前7私信内容/顺序保持，主JSON因消息/候选/已读/空草稿/导航变化而不同。见[本批验收](verification/p4j-direct-locations/README.md)。用户暂不登录蓝湖、不用实体机继续有效，精确DDS/字体/渐变、真实搜索/反查、Max旧键盘/标题/启动及设备等门槛保留；通话及P5/P6仍后续，不关闭完整P4-J/P4/H3/H2。

**2026-11-16 P4-I Vue私信表情：** L26复用L52本地12表情网格与L75同一VAP/静态播放器，Vue拥有独立候选/保留/丢弃/明确幂等发送、真实消息/摘要/可见已读；私信不加入房间，不清其他草稿。NativeStore只补六字段类型投影与既有参与者/发送者/不可变保护，仍17项Bridge/schema1/唯一删除清单，未新增媒体授权或文件。最终Web821全量、所选原生双机各147通过（新增5，仍明确排除两个定位用例）；每台当前Vue→唯一Bridge→临时存储14标志全真。实际双机57/58/59各1/1完成英泰、候选冷恢复/A-B/丢弃、明确发送/静态重播/接收方已读、真实本地动画自动结束；最后只修遗留ID冲突的本人丢弃校验，当前产物59只读各1/1补验，不重复发送。原生首轮146/1为在旧夹具首次Vue初始化前取nil目录基线，修为真实bootstrap后严格比较完整目录，失败保留；Web夹具/旧断言/取消响应等失败与修正分开记录。212产物/普通Release/安装及可执行文件一致，原4/6账号、19/19房间消息及其他业务保留，每台仅刻意新增1条QA表情私信6→7；保护文件数量仍20/16，原备份/照片/语音/回执逐字节不变；主JSON因本批消息及私有/已读/导航元数据而变化，无新增媒体。见[本批验收](verification/p4i-direct-expressions/README.md)。精确DDS/字体/渐变/L75运动与原Max键盘/标题/启动、设备/麦克风/位置门槛继续开放；用户暂不登录蓝湖、不用实体机。私信位置与通话仍后续，不关闭完整P4-I/P4/H3/H2。

**2026-11-16 P4-H Vue私信语音产品后续：** 共用ChatVoiceComposer已接L26麦克风、独立editor/候选、试听/实际离线变声、保留/丢弃、明确幂等发送、真实VoiceNote和摘要，文字独立；未增生产Swift、17项Bridge/schema1。最终Web794全量及77定向通过，双机所选原生核心各142通过（仍排除两个旧定位用例）。双机实际权限拒绝/保留/冷恢复/A-B/泰语丢弃各最终1/1，Max首次系统Reduce Motion触摸未生效失败保留；显式9秒QA AAC导入各1/1不代表麦克风。Max完整试听/真实DSP/泰语发送/冷恢复/接收方播放1/1；SE相同链路在接收方旧列表外沿触摸失败，原记录保留，改严格列表内几何后的接收方单独1/1补验且未再次发送，不将原test55标绿。212产物/普通Release/已装可执行文件一致，原4/6账号、19/19房间消息及其他业务保留，每台仅刻意新增1条QA语音私信5→6和所选AAC/sidecar，最终保护文件20/16；原备份/媒体/回执逐字节相同，主JSON因消息/已读/空草稿/导航变化而不同。见[本批UI验收](verification/p4h-direct-voice/ui/README.md)。真实麦克风/60秒/中断/听感、精确素材/字体/渐变、Max旧启动/键盘/标题及设备门槛继续保留。用户暂不登录蓝湖、不使用实体机；不关闭完整P4-H/P4/H3/H2。下段产品UI未开放为前批依赖历史。

**2026-11-16 P4-H私信语音依赖：** Vue已拥有独立editor/候选、版本/显式替换、同操作幂等发送及真实AAC proof，和房间共用pending/ready/ack边界；原音/处理状态仅发送者私有。NativeStore仅补所选AAC会话参与者读取、类型/所有权/元数据一致与不可变行保护，未增17项Bridge/schema1。H5同一删除清单补失效会话语音候选/editor，保留对方创作与原音/无关附件。完整Web779、定向55及专用双机所选原生各142通过（8项新用例，仍排除两个旧定位门槛）；末次仅加强旧/新音轨与删除后读取的测试夹具，双机2项补验各通过，不合并成144独立用例。当前Vue→唯一Bridge→临时保护文件/生产origin真实AAC读取与HTMLAudio元数据解码，各17个标志全真；不是实际系统采集、私信UI或听感验收。212产物/普通Release/安装一致，原4/6账号、19/19房间消息、各5条私信及全部主JSON/备份/媒体/回执逐字节保持，未新增实际语音消息。见[本批依赖验收](verification/p4h-direct-voice/foundation/README.md)。产品麦克风/editor/试听/语音气泡仍下一批，现仅Voice note类型回退及摘要；L78同名切图错配/完整Schema等缺口保留。用户暂不登录蓝湖、不用实体机继续有效；真实麦克风、Max启动/键盘与原设备门槛仍开放，不关闭完整P4-H/P4/H3/H2。

**2026-11-16 P4-H Vue私信照片后续：** 共用ChatPhotoComposer已接Photos/Camera、私有候选保留/冷恢复/丢弃、明确发送、真实照片气泡/查看器和接收方读取；文字草稿独立，私信不执行房间加入。最终Web762全量通过，所选原生双机各134通过（仍排除两个旧定位用例）；最终28色值版英泰/A-B只读页面各1/1及落盘审计通过。NativeStore仅修无变化天气投影重排顺序，不增加17项Bridge/schema1；首次顺序变化与失败记录保留，不称整份主JSON逐字节不变。原4/6账号、19/19房间消息保留，每台仅刻意新增1条QA照片私信（4→5）及所选JPEG/sidecar；原备份/媒体/回执字节保持。212产物与普通Release及最终安装一致。原图/实际截图在ImageIO同一sRGB中均为28，先前AppKit推导37已撤销并留证；完整Schema/字体/渐变仍缺。Max首次安装等待取消、随后本地页启动失败独立保留，最终成功不解释或关闭启动/完整键盘旧门槛。详见[本批产品验收](verification/p4h-direct-photos/ui/README.md)。用户暂不登录蓝湖、不用实体机继续有效；私信语音授权/GC/删号归属及Vue录音另分批，不把公开房间音频直接放行。不关闭完整P4-H/P4/H3/H2。下方“产品UI未开放”为依赖批次历史。

**2026-11-13 P4-H私信照片依赖：** Vue已拥有direct.photo.begin/resolve/cancel/send、私有操作恢复、实际proof校验、独立文字草稿和明确幂等发送；NativeStore只补已登录会话参与者的所选JPEG读取、发送者/不可变字段保护、GC与归属扫描，未增加17项Bridge/schema1或Web库。私信文件不加入公开房间/动态白名单，接收方不能inspect/release发送者文件；H5唯一删号清单清理失效会话照片候选，主/备份清本人创作并保留他人附件。最终Web749全量、独立Photo类型回退/摘要1项及定向41项通过，专用双机所选原生各133通过（8项新用例，仍排除两个旧定位用例）；首轮132/1错误释放断言保留，修测试不放松保护。当前Vue→唯一Bridge→生产resource origin实际读取JPEG/第三方拒绝有双机证据，见[本批依赖验收](verification/p4h-direct-photos/foundation/README.md)。212产物/普通Release/安装包一致，原4/6账号、19/19房间消息、各4条私信、整份JSON/备份/媒体/回执逐字节保持；未新增实际照片消息。产品Photos/Camera、图片气泡/查看器尚未接通，现仅有类型回退，不把平台探针当系统权限或视觉验收。下一批接Vue选图/候选/确认发送/真实照片展示；语音另分批。用户暂不登录蓝湖、不用实体机，Max完整键盘、旧标题间歇异常、精确素材/字体/渐变及其他设备/麦克风/位置门槛保留，不关闭完整P4-H/P4/H3/H2。


**2026-11-13 P4-G Vue私信文字后续：** Profile Chat、L1真实私信摘要与L26文字/草稿/发送/可见消息已读/只读/安全菜单已接通，同一Vue服务、17项Bridge/schema1；本批无生产Swift新增，媒体/真实通信未开放。最终Web737全量及独立长泰语1项、定向45项、专用双机所选存储各125通过（排除两个既有定位用例）；SE英泰严格链路及当前键盘补验、双机举报返回/Release聚焦几何/空草稿冷恢复分项留证，Max英泰A/B真实业务另验，不能当键盘通过。Max冷恢复完整软件矩阵仍失败，旧标题上移截图补测未复现且未解释，均保留；系统Select All清理探针失败与后续末行退格成功分开记。212产物/普通Release/已装可执行文件及只读审计一致，原4/6账号、19/19房间消息、其他业务/备份/媒体/回执保留；每台仅新增1个QA会话、4条真实私信及已读/空草稿元数据/A-B导航，最终EN/退出登录。见[本批UI验收](verification/p4g-direct-messages/ui/README.md)。用户暂不登录蓝湖、不用实体机，精确字体/渐变/专用glyph及独立设备等缺口继续保留；不关闭完整P4/H3/H2。下一业务依赖为私信媒体的参与者授权/GC/删除归属，再接Vue照片/语音，不直接放行公开房间媒体。下段“UI未开放”是依赖批次历史。


**2026-11-13 P4-G私信依赖：** Vue已拥有direct.open/draft/send/read/dismissPrompt、稳定双人会话、幂等文字发送、独立草稿、明确消息范围已读及双向限制。NativeStore只补已登录参与者投影、不可变历史/发送方权限和保留隐藏会话的原子合并，未增17项Bridge/schema1。H5唯一删除清单清理删号者发送的私信、其私有记录、无效对方草稿/已读引用，保留对方创作历史和无关会话；归档保留最小UUID会话头，不复活已删账号。最终Web718与专用双机所选原生各125通过（明确排除两个定位门槛），含当前Vue→唯一Bridge→临时保护文件/换账号/新Runtime及冷NativeStore往返，见[依赖验收](verification/p4g-direct-messages/foundation/README.md)。212产物与普通Release及最终安装一致，原4/6账号、19/19房间消息、全部主JSON/备份/媒体/回执逐字节不变。L26/L1原图、42/68层回退属性及L26三切图已复查；完整Schema仍缺。Profile Chat、L1私信摘要和L26输入/键盘/触摸尚未开放，不把依赖层当产品UI/视觉或完整P4/H3/H2通过；下一批接这些Vue页面，不将公开房间媒体直接用于私信授权。

**2026-11-13 P4-F Vue资料后续：** L2/L27/L28共用资料页、动态/回复真实作者入口、保存后关注/取消、真实Me计数及服务层重查的互关提示已接通；安全菜单绑定同userID。独立演示简介/兴趣由H5提供，真实账号缺少公开资料时显示未分享，不读取私有天气/测试或套用示例身份。四角色使用L25原装饰及SVG渐变背景，未互关弹窗分离铃铛/背景与英泰HTML，局部紫色焦点保留可辨识性；专用glyph、完整Schema、根渐变及字体版本仍缺。最终Web702、专用双机所选原生各114（明确排除两个定位用例）及当前生产H5英泰真实触摸/冷启动各1/1通过，见[本批UI验收](verification/p4f-connections/ui/README.md)。212产物与普通Release及安装一致，原4/6账号、19/19消息、14/10媒体文件、关系及全部业务/备份/回执保持。未新增生产Swift/17项Bridge/schema1；L8公开资料编辑、房间资料入口协调、L26私信及实际通话继续后续，A/B实际页面矩阵、设备/麦克风/键盘/位置正结果等独立门槛保留。下段“产品UI待接”为前批历史，不标完整P4/P6/H3/H2完成。

**2026-11-13 P4-F关系依赖：** Vue已拥有connections.follow期望状态、单向/互关/去重计数及不含私有资料的profiles DTO，Following读取同一关系；NativeStore仅补首次关系表发送方/字段权限，不增17项Bridge/schema1。实际往返发现并修复旧空作者目录初始化未知房间发言的兼容问题，只初始化现存独立演示身份，不冒充真实账号。固定Web674、定向24及专用双机所选原生各114通过（仍明确排除两个定位门槛），见[依赖验收](verification/p4f-connections/foundation/README.md)；首次113/1失败及键顺序断言失败保留。两台整份JSON/备份/媒体/回执逐字节不变，201产物及普通Release安装一致。L2取得45层回退属性，L27/L28同名切图返回L2的歧义登记；完整Schema仍缺。资料/关注产品UI、公开简介/兴趣/天气路径、私信和通话继续下一批，不把服务层或探针当页面/键盘/完整P4/H3/H2通过。

**2026-11-13 P4-E Vue录音后续：** 房间麦克风/独立录音editor已接共用录音、试听、变声、保留/丢弃、明确附件/加入/幂等发送、真实语音气泡与摘要；Vue校验未完成与同context原生ready回执，不能用旧原音伪装重录完成。等待正文保存可取消，SE错误反馈改为内部滚动并检查实际几何可见。未增生产Swift、17项Bridge或schema1版本。固定全量Web661、定向60、专用双机所选原生各110（显式排除两个既有定位用例）及真实触摸各1/1通过，见[本批UI验收](verification/p4e-room-voice/ui/README.md)。正向文件/DSP/HTMLAudio使用测试AAC录音器，不代表实际系统讲话；真实触摸覆盖权限拒绝、英泰、保留、杀进程继续、丢弃与系统Reduce Motion。原4/6账号、19/19消息、14/10媒体文件及全部业务域不变，仅QA A导航可变；201产物和普通生产Release安装一致。精确素材/字体、真实麦克风/60秒/中断/听感、早期Max冷Continue一次未解释失败及既有位置/设备/键盘门槛继续保留，不关闭完整P4-E/P4/H3/H2。下段“UI尚未接通”为依赖批次历史。

**2026-11-13 P4-E语音附件依赖：** Vue已增加独立已确认语音候选、明确替换/丢弃、真实AAC元数据校验、确认加入与原子幂等发送；公开消息仅选用mediaID/duration/disguise。NativeStore只补公开字段/音频归属读取边界，复用GC与唯一删除清单，不增17项Bridge/schema1。完整Web639、定向15及专用双机所选原生各109项通过（明确排除此前位置正结果失败及未设环境的单次定位用例），含实际Vue→同Bridge→临时保护文件往返，见[依赖记录](verification/p4e-room-voice/foundation/README.md)。双机原4/6账号、19/19消息、14/10媒体和整份JSON不变，201产物与普通生产Release一致。房间麦克风/录音editor、语音气泡/摘要尚未接通；新Runtime重读及QA AAC不等于产品冷启动或真实系统采集。下一批先补房间录音进度/回执与服务层未完成保护再接UI，精确素材、真实麦克风、既有位置/设备门槛继续保留，不关闭完整P4-E/P4/H3/H2。

**2026-11-13 P4-D来源补验：** Vue增加可见性版本与时钟刷新，后台清除Current元数据，保留所选地点并丢弃迟到结果。Web631全量及23定向通过；严格版专用双机Release各1/1完成真实系统允许、CLLocationManager读取显式模拟坐标、真实30秒降级/再采集、Home后台返回与冷启动，见[记录](verification/p4d-location/current/README.md)。不是实体GPS；首轮Max额外重试有AX歧义，保留但不称真实失败证据。全部业务域/媒体与本批前相同，仅QA A导航变化，仍17项Bridge/schema1/201文件。等待中真实取消、正结果服务、精确素材与原设备等门槛保留，不关闭完整P4-D/H3/H2。

**2026-11-13 P4-D Vue页面后续：** L50选择/地点搜索、私有候选继续、明确加入/幂等发送、L49卡片/只读地图及L1真实摘要已接Vue，仍17项Bridge/schema1，无新增生产Swift。修正嵌套弹窗隔离、可访问重载按钮、世界边界浮点值及CLLocation秒单位。最终全量Web629项通过，专用双机A/B/C/D分批各4项最终通过；Release英泰搜索/空白收起/再聚焦、真实无结果、摘要/卡片/只读回读均实操，完整英文软件键矩阵在两种应用语言下各见29/35键；未称泰文IME已验。见[本批验收](verification/p4d-location/ui/README.md)。每台仅QA A加入并新增同候选一条位置消息18→19，原4/6账号与14/10媒体字节保留；201产物（200载荷+清单）和普通生产Release安装一致。真实地点正结果、允许定位后的产品新鲜度/后台、精确素材及既有设备门槛保留，不关闭完整P4-D/H3/H2。下方未开放描述为先前依赖批次历史。

**2026-11-13 P4-D Vue业务依赖：** 已实现账号私有位置候选、明确替换/丢弃、首次加入/原子消息、稳定ID与拉黑/删除归属，原生仅公开白名单，仍17项Bridge/schema1。Web92、专用双机已选102各通过，真实Vue经Bridge操作临时NativeStore四阶段验证保存/跨账号/主文件与备份删除，见[记录](verification/p4d-location/vue-business/README.md)。两项系统服务/采集用例按日志明确未选，地点正结果失败仍保留，不说全104项通过。实际App数据/媒体不变；下一批L50/L49/真实L51及卡片/摘要、触摸/键盘仍待，完整P4/H3/H2不关闭。

**2026-11-13 P4-D系统能力后续：** location.status/request/cancel沿同handler接系统定位/地图/搜索/反查及取消，共17项Bridge，无新增业务字段。双机最终99项各98通过/1失败，正结果查询/反查真实为空，保留失败；实际模拟坐标的CLLocationManager和生产Bridge地图WK分别留证，见[验收](verification/p4d-location/foundation/README.md)。CLI授权不等于L51/实体GPS。下一批Vue位置候选/独立草稿、明确确认/原子消息、公开字段/删除归属和L50/L49页面仍待；不自动加入/发送，不用示例地点补失败。数据/媒体完整保留，完整P4/H3/H2与既有缺口不关闭。

**2026-11-13 P4-D地图探针：** L49/L50/L51原图及版本2清单已复查，原始标记/光环取得；专用SE/Max真实地图内容、SDK投影、同源/Data URI实际WK位图、缺图及SDK取消各2/2通过，见[报告](verification/p4d-location/PLATFORM_PROBE.md)与[截图](verification/p4d-location/SCREENSHOTS.md)。首批仅DOM绿色/截图空白未计视觉通过，补位图门槛后再验。只增加测试及证据，未接位置产品入口、权限、候选或消息，仍14项Bridge/schema1，账号及全部业务/媒体不变。下一批先实现同handler系统单次定位/地图能力与取消边界，再接Vue候选/发送/删除归属和L50/L49；精确Schema、实体机、iOS17.0及既有键盘等缺口继续保留，不关闭P4/H3/H2。

**2026-11-13 P4-C确认恢复补验：** 双机首次加入表情四阶段各4/4、各阶段真实落盘审计通过；候选冷恢复/英泰/取消/丢弃/A-B隔离和确认后同ID发送已实际操作。修正房间确认弹层居中与安全区，最终双机视觉各1/1、范围Web38项及补充14项通过，见[补验](verification/p4c-expressions/recovery/README.md)。本轮每台仅新增QA账号A在既有目标房间的加入、一条Wink及保留文字草稿，17→18条，账号4/6与原媒体/其他数据保留；不增原生方法或schema。精确L75/系统偏好实时更新/键盘/设备等旧门槛继续保留，不关闭整个P4/H3/H2。

**2026-11-13 P4-C表情进度：** L52/L75共用Vue网格、账号私有候选、确认加入/原子幂等发送、真实表情消息/摘要与不新增消息/消费的重播已接通。12套本地视频按VAP配置透明合成，静态使用蓝湖SVG内嵌的原始前景PNG，不把网格底板放大。Web完整595项及最终22项，双机平台各84项与分段Release流程见[本批验收](verification/p4c-expressions/README.md)。精确L75动画层、系统偏好运行中更新与既有键盘/实体机等缺口保留；首批失败不抹除，不关闭整个P4/H3/H2。下一子项仍按房间位置、私信/关注/通话等既定计划分开实施，不接真实通信。

更新日期：2026-11-03（Asia/Shanghai）

Wemua 以天气表达情绪，以动态、房间和共同兴趣建立联系，以消息、互关视频和天气角色收藏延续互动。后续实现应沿“进入 App → 表达自己 → 发现内容与人 → 交流 → 收藏与个人管理”建立完整的本地数据闭环。

本计划用于 UIKit 开发与逐阶段验收。各节保留最初规划依据；当前实现进度以 P1 节及验收记录为准，未将全 App 规划视为已实现。

**2026-11-02 业务补全：** 用户确认注册密码至少 8 位，并委托补齐角色资格、发布限制、测试题库、治理与删除、账号时区和兼容/动画规则。具体执行 [本地版本业务规则 v1](WEMUA_PRODUCT_RULES.md)。下文已同步关键结论，新增产品规则与蓝湖原始设计事实分别标注。

**P0 核对交付：** 见 [P0 开发前核对与 P1 交接](WEMUA_P0_AUDIT.md)。已给 86 张稿补全实现归属和分项证据状态；详情级覆盖 48 张，部分图层标注覆盖 30 张，独立切图清单命中 78 张，8 张同名稿未独立验证导出。P0 仅核对，不代表素材齐全或视觉验收完成。

**2026-11-03 新增资源：** 已检查 12 套房间表情视频、90 张抽卡序列帧和 4 套完成视频；文件可解码，未接入 App。详见 [动画资源接收核对](WEMUA_ANIMATION_RESOURCE_INTAKE.md)，补充 P4/P5/P7 依赖，不改变阶段完成状态。

## 1 依据与阅读范围

- 产品信息：Wemua: Moods Under One Sky；副标题 Weather Pals & Shared Moments；用户提供的应用描述。
- 开发规范：[AGENTS.md](../AGENTS.md)。
- 设计来源：[蓝湖项目](https://lanhuapp.com/web/#/item/project/stage?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&see=all)。
- 查看方式：Chrome 浏览器画布全览、分组滚动、关键页面详情；蓝湖连接器补全精确名称、设计 ID 和目录。
- 目录包含 **86 张设计稿**，混合独立页面、弹窗、键盘或媒体状态、动画静帧和背景素材，不能按 86 个独立控制器实现。
- 初次浏览器详情核对 34 张；P0 补充连接器单稿/图层详情后，详情级记录共 48 张，通知与黑名单已补查。原标注仅 30 张取得回退 CSS，完整 Schema 权限校验失败；其余 38 张仍只有总览记录。各维度覆盖状态见清单 p0Audit，不把详情阅读当作像素验收。
- 浏览器查看的是设计稿，不能把稿件排列视为已经运行验证的页面跳转。下文标明“设计事实”“MD 要求”“实施建议”“待确认”，分别代表不同依据。
- 完整清单：[lanhu-design-inventory.json](lanhu-design-inventory.json)，含每张设计的准确 ID、链接、所属开发组和查看范围。分组是本计划的开发拆分，蓝湖原目录为未分组。

现有工程是 UIKit 初始模板，使用 AppDelegate、SceneDelegate、Main.storyboard 和空 ViewController。尚无业务数据层、主 Tab、登录或双语实现。工程名为 WemuanoneBed，当前 Bundle Identifier 为 `com.lisBuatoia.WemuanoneBed`，实际最低部署值为 `26.5`；本次制定的实施基线为 iOS 17.0，后续编码时统一工程配置并审查 API。本轮不更改工程；正式上架标识仍待确认。

## 2 主导航与业务结构

底部是 **4 个内容 Tab + 1 个居中的发布动作**：

1. **首页**：今日天气情绪、For you / Following 动态卡片、Room / Group 列表、搜索及 Find people 入口。
2. **广场**：搜索入口、Mind Test、Sky Secrets 和社区动态信息流。
3. **发布动作**：打开 Share a moment 编辑器；发布结束回到来源页面，不创建没有内容的“发布 Tab 根页面”。
4. **消息**：私信会话列表、最后一条消息、时间及未读状态。
5. **个人中心**：自己的资料、统计、收藏角色使用、自己的动态、钱包与设置。

二级页面进入时隐藏 TabBar，返回时恢复来源 Tab 和滚动位置。全屏通话、录音、弹窗使用独立展示状态，不能形成多个重复根导航栈。

设计依据：[L11 首页](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=7ea0a4cf-5178-48cf-8a1f-d10e5ffe94d3)、[L43 广场](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=5560bdc1-f7fb-4057-8ce4-fe16efa7e8ce)、[L1 消息](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=0a889a1a-ecf6-4bfa-8676-cf32465d2ee3)、[L84 个人主页](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=c0ff9518-40d9-4084-971f-3b6b20e62587)。

## 3 从启动 App 开始的完整流程

### 3.1 启动判断

**MD 要求：** 首次安装选择英语或泰语；已有偏好优先；已登录用户恢复资料；首次欢迎页弹出 EULA。

**实施建议：** 由一个启动路由统一执行下列判断，避免每个控制器自行切换根页面：

1. 系统 LaunchScreen 显示结束，读取本地语言偏好并加载相应资源。
2. EULA 尚未同意：进入欢迎页并展示 EULA。取消或关闭后停留欢迎页，不进入主业务。
3. 先检查本安装有效的待完成注册会话：邮箱已验证但资料或首次天气未完成，恢复尚未完成的步骤；与完整登录标记分开保存。
4. 完整登录会话有效且账号/资料/天气均完成：恢复主 Tab；账号不存在或已删除时清理失效会话指针。
5. 没有上述有效会话：进入欢迎 / 登录流程。登录校验成功但资料未完成时也进入引导，不能在检查待完成会话之前因 isLoggedIn 为 false 而直接丢失恢复入口。

未见独立的“启动页”设计条目，LaunchScreen 的品牌素材需在 P0 确认；不能将欢迎页、系统启动页和登录页混为一个页面，也不增加人为等待时长。

### 3.2 欢迎与 EULA

**当前规则（2026-12-01，覆盖早期欢迎页底部协议/勾选方案）：** 欢迎底部不再显示同意按钮、文字及协议链接；Privacy/Terms进入EULA底部。登录、注册没有By continuing协议区；登录右上无EULA。语言入口仅在个人中心Settings，首次按系统偏好/既有回退初始化并持久化英语或泰语。早期上移30pt的欢迎协议按钮已被最新方案替代，不再作为当前实施要求。

- 欢迎页提供 Sign in、已有账号 Log in、EULA 入口和 18+ 社区提示。
- 未同意时启动自动弹EULA；未同意的登录/注册入口也弹出。同意后沿原意图继续；取消或关闭停留来源，不修改同意状态。
- Agree成功写入 `wemuaEULAAccepted` 后继续；没有欢迎底部复选框绑定。弹层高度为可见视口75%，内容可滚动，底部操作可见。
- Privacy位于Cancel正上方居中、Terms位于Agree正上方居中。阅读协议隐藏右上X、保留返回；回EULA恢复X并保留原意图。
- EULA 同意与账号的 18+ 声明分开记录，不能用一个布尔值混代两种确认。
- 认证离页仅清空离开的登录/注册表单；其他模块既有草稿与返回状态不清空。居中Toast约2秒无操作按钮；Loading无Cancel，未知保存核对留在原页面。

设计依据：[L86 欢迎](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=1c6bfb63-94b3-44b4-8548-78fe16ad8b42)、[L14 Eula](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=f1949d1e-3d17-4b59-9bc8-8fc23955b26d)、[L20 User Agreement](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=bb03a943-7712-4237-80fc-a5c8ca501787)、[L21 Privacy Policy](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=0fab7eb6-471c-42c3-9376-0fdf12e77848)。

### 3.3 已有账号登录

欢迎页 → 登录页 → 本地校验 → 恢复账号 → 主页面或待完成引导。

- 邮箱和密码非空；账号不存在与密码错误分别提示，提示随语言切换。
- 固定测试账号：`wemua@gmail.com`，密码：`45674567`；固定账号数据初始化一次，不能每次登录重置业务数据。
- 普通账号读取当前安装内的注册记录。
- 成功后保存用户 ID、当前邮箱、本地模拟凭证与登录态。
- 登录页“忘记密码”虽在设计中出现，按 MD 的明确要求移除。
- 登录失败留在原页并保留邮箱；连续点击期间只执行一次提交。
- 已有账号不重复赠送角色、金币或当日免费次数。

设计依据：[L15 登录](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=1799f683-57f9-4c5b-a02c-5768ba29190f)、[L83 登录](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=3fffe853-bd7b-4575-bb5e-84c058b1c71f)。

### 3.4 新账号注册

欢迎 / 登录页注册入口 → 邮箱与密码 → 6 位验证码 → 验证成功 → 角色与昵称 → 今日天气 → 主页面。

- 注册前校验邮箱格式、邮箱是否已注册、密码长度。
- 用户已确认密码至少 **8 位**，AGENTS.md 已同步；UI、本地校验和错误提示保持一致，不擅自增加强制复杂度。
- 验证码按 MD 使用 `987899`，不发送真实邮件，不在输入框中预填或显示正确答案。
- 有效期 10 分钟；P0 单稿标注已确认 L13 为 Resend code in 60s、L82 为可重发状态。重发冷却 60 秒并持久化截止时刻，重进/重启不重新领取或跳过冷却。
- 支持 6 位粘贴、数字输入、清除与退格；错误时留在本页。
- 邮箱验证成功与资料完成分开持久化，返回或中断后恢复尚未完成的步骤。
- 资料第 1 步：横向选择 4 个初始天气角色之一，填写昵称，确认 18+ 与社区条款。
- 两张“设置资料”是同一步骤的不同角色选择 / 横向位置状态，不是两个先后填写页。
- 资料第 2 步：Sunny / Cloudy / Rainy / Quiet 单选，点击 Enter 后保存并进入首页。
- 简介与兴趣在个人资料编辑中完善，不增加设计没有要求的注册必填步骤。
- 注册完成才置 `wemuaIsLoggedIn = true`，保存当前用户资料及引导完成标记。

设计依据：[L65 注册](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=1e54c968-5af0-4e74-9aba-f8ca0cf18130)、[L13 发送验证码](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=1c51a63b-7a41-4b07-9a38-11c3736fd0b2)、[L82 发送验证码](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=ff398047-e804-40ae-9e35-6c52bc63ed5f)、[L64 验证成功](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=631f5301-a136-4794-8e5f-c93a589e4bb6)、[L62 设置资料](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=ed424377-1162-4b56-aa57-03e471264399)、[L63 设置资料](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=fe14ab32-284a-40f4-8841-e7d025d9249a)、[L12 选天气](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=dda085bb-5670-4360-80d4-f491eeee67db)。

## 4 主业务流程与状态变化

### 4.1 天气情绪和首页

**设计事实：** 首页包含情绪条、For you / Following、横向动态卡、Room / Group 切换、房间卡和搜索入口。

- 情绪条 → 天气选择 → 保存 → 返回首页并更新提示。
- 天气情绪与个人角色头像是两个独立属性；改变心情不强制更换角色。
- 实施建议：已发布动态保留发布时的情绪，避免改变今日心情后重写历史动态。
- For you 与 Following 复用帖子数据；Following 依赖真实的本地关注关系。
- 未关注任何人时给出可继续浏览的入口，不生成虚假的关注记录。
- 动态卡 → 对应文字 / 照片 / 投票详情；作者头像 → 对应用户资料。
- 点赞、评论、投票后更新首页、广场、详情和自己的动态统计。
- Room / Group 切换是同一首页的列表类型状态，保留各自的滚动位置。
- 房间卡进入对应会话；房间人数、标题和消息需要使用同一个 roomID。
- 首页的 Find people 和铃铛入口没有独立完整跳转说明，目标在差异清单明确后再固定。

### 4.2 动态详情与互动

- 文字、照片和投票详情复用基础容器，按帖子类型加载内容。
- 展示作者、发布时间、情绪、话题、正文或媒体、点赞与回复。
- 文字评论输入区避开键盘，发送后按当前 postID 追加并同步计数。Moment 详情只保留文字输入和发送按钮。
- 投票设计为两个选项、每人一票、发布后 24 小时结束；已投票显示个人选择与百分比，结束后停止接受新投票。
- 点赞反复点击保持一个用户一个点赞状态；音频播放互斥，离开页面停止或按既定规则暂停。
- 举报从具体用户、帖子或消息上下文进入，保存正确目标 ID，不能只保存页面标题。

设计依据：[L10 帖子详情](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=652b0f5e-bf10-4bde-856e-d63f94342e42)、[L17 帖子详情](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=883be0ba-4c13-459d-b52b-3fd999b83ec7)、[L18 投票帖子](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=b83479cb-3431-43d2-9420-182799c65ec3)。

### 4.3 发布动态

来源 Tab → Share a moment → 选择附加内容 → 编辑器预览状态 → 提交 → 发布成功 → 返回来源并显示新动态。

- 编辑器读取当前登录用户头像和昵称，不复制设计稿中的固定用户信息。
- 本次补全：正文最多 500 个用户可见字符；支持纯文字，或文字搭配照片 / 语音 / 投票其中一种，话题可选 1 个。照片至多 6 张，三种附件互斥；有有效附件时正文可空，只有话题不能发布。
- 天气标签默认取当前心情；话题为可选单选，支持搜索与替换。
- Photo → 选择相册或相机 → 权限判断 → 本地媒体保存 → 编辑器回显；取消选择不清空正文。
- Voice → 未录制 → 录制中 → 暂停 / 停止 → 试听或重录 → 使用该录音 → 编辑器回显。
- P0 纠正归属：L61 是主发布编辑器；L78 虽原名“发帖”但实际为录音中，L79“预览”为录音试听/重录/使用，均归语音录制状态机。
- 语音最长 **60 秒**，有 Voice disguise 开关；处理后的音频与试听、发布使用一致资源。
- Poll → 填题目及 A / B 两项 → Add poll → 编辑器显示投票摘要。题目或选项为空时留在编辑页提示。
- 提交前进行内容有效性检查；提交过程中禁重复点击。
- 本地写入成功后才显示发布成功；写入失败保留草稿与媒体供重试。
- 本次补全：每个账号 1 份主发布草稿，不自动过期；内容变化后自动保存，返回提供保存草稿 / 放弃 / 继续编辑。取消、权限拒绝或替换附件失败保留原内容；草稿按账号隔离，重启恢复。
- 发布成功后首页、广场和个人动态立即读取同一新 postID；再次进入不能重复发布上一条。
- 发布采用唯一提交 ID，避免写入已成功但界面中断后再次发布；完整媒体上限、投票字段和恢复规则见业务规则第 4 节。

设计依据：[L61 发帖](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=111000d9-d1e3-4df1-bfdd-e09ab854491b)、[L78 发帖](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=01fb9da9-5a82-415c-a06d-6fd31eb153d6)、[L81 发帖-输入](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=07f141ee-b8b1-4523-99e2-8f3055fa0ed0)、[L80 发帖-添加照片-相机权限](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=80be7bcc-a850-43a0-83c1-d5380166fa90)、[L9 照片样式](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=a38fffbf-3dc8-47e0-aa9d-3a53d5ba201b)、[L77 声音发帖](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=7e34e3f3-a0cf-42a3-8546-3c975b22662c)、[L69 声音发帖-交互](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=608166b9-2429-4b9b-8434-4d32e1a5b053)、[L79 预览](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=01d78568-c520-4ee4-a2ae-57a62b208185)、[L60 添加话题](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=19a0fbab-9d5c-4339-8d0c-c41cb77c73a9)、[L58 发起投票](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=5983a564-10fd-4a56-a04b-5fd4765b4ec5)、[L76 有投票的样式](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=19d17688-8959-4d15-8f7e-e5210669b7f1)、[L59 有声音样式](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=d5a37569-dd4f-4dda-a949-b90f7aa0f513)、[L57 发布成功](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=733f0f3d-a70c-405d-a1c9-62928aa5f8fc)。

### 4.4 广场、搜索与趣味测试

广场复用动态数据，另有 **Mind Test** 与 **Sky Secrets** 两个功能入口。

搜索：
- 入口来自广场或首页；进入搜索页后支持输入、清空、取消和返回。
- 设计结果页展示匹配房间、Group 标签、人数、简介和推荐关键词；空结果使用“空状态”稿。
- 点击结果进入同一个房间会话；点击推荐词重新搜索。
- 不将“搜索房间”擅自扩展为搜索所有用户或全站内容。

Mind Test：
- 测试列表 → 选择测试 → 逐题选择 → 结果弹层。
- 列表和答题页的导航栏仅提供返回。重新测试从当前测试的结果弹层进入，确认后开始新的作答。
- 题目稿显示 1/4 和四个单选选项；未选择时不进入下一题，返回可保留已选答案。
- 本次补全：第四选项改为 D，三个测试分别为 What makes a good conversation?、Your conversation rhythm、Your everyday connection style；业务规则第 5 节给出全部 12 题和英泰文案。
- 四类结果为 The gentle listener、The quiet companion、The sunny spark、The space keeper。按选项维度累计，平局按从末题向前的答案确定，不随机生成。
- Meet kindred people 进入按结果标签和兴趣排序的推荐房间列表，复用 L45 组件；进入房间再返回保持列表，推荐页返回测试列表。
- 作答进度与结果按账号、题库版本保存；结果默认仅本人可见，不自动改公开标签。不宣称心理诊断或科学准确率，列表原准确率文案相应调整。

设计依据：[L43 广场](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=5560bdc1-f7fb-4057-8ce4-fe16efa7e8ce)、[L46 搜索房间](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=771f34c2-0cba-4d45-9aa8-519b31f0b608)、[L45 搜索结果](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=447176f1-24e0-42e0-b14a-ec49bbcaab89)、[L44 空状态](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=b395be06-b4be-40f1-9f01-8f73e7e2e38b)、[L70 测试主页](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=5fa2ccb0-8514-4dc8-a423-30b57b2bc1ec)、[L55 题目选择](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=af1f4dbd-3774-401d-a5d3-1865f6c20b02)、[L54 测试结果](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=1ad2808b-f233-4cb4-8055-450685db1c47)。

L71 搜索输入键盘状态：[L71 输入](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=70b9bef4-49e7-4f33-bcb3-d5a203c914dc)。2026-11-12 原图复核确认它属于 Search rooms，并非群聊；原 P4 归属已纠正，未据此新增视觉通过项。

### 4.5 群聊、照片、表情与位置

首页房间 / 群组或搜索结果 → 群聊 → 多种消息 → 更多操作 → 返回原列表。

- 会话头部展示房间名、人数和类型；自己消息在右侧，其他人消息在左侧。
- 普通文本、语音、照片、表情、位置使用统一的消息记录，保留发送者、时间、会话 ID 和内容类型。
- 加号展开 Photos、Camera、Expression、Location；关闭后恢复普通输入区。
- 表情选择有网格与全屏动画状态；2026-11-03 已收到 12 套动态素材，仍需对照 L52/L75 确认顺序、缩略图、透明播放及发送/重播边界，不能以文件到位代替交互验收。
- 位置发送分为请求权限 → 地图选择 → 确认发送 → 会话内位置卡；拒绝权限时不能伪造用户定位。
- 相册 / 相机 / 麦克风权限只在用户触发功能时申请，拒绝后其他聊天功能仍可使用。
- 键盘与加号 / 表情面板相互切换，不能叠加遮挡输入区；取消选媒体返回原会话和草稿。
- AI 对话引导卡在当前版本使用本地话题数据，支持关闭；是否点击填入输入框作为实施建议，未从静态稿确认。
- 更多菜单的 Report User / Block User 应针对被操作用户。群聊如何选定该用户的入口需要在消息长按或头像上下文中明确。
- 当前不接入真实消息或 AI 服务；本地演示消息与会话列表摘要同步保存。

设计依据：[L53 群聊房间+Ai话题引导](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=0869eaa0-1a4d-47f1-ad42-cd6ff957714f)、[L74 群聊房间-加号](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=db69eab9-5f41-4118-8863-c6f6fd7a8a79)、[L73 相册权限](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=a64e9ca2-3fbd-4147-ad49-03a210f34ba1)、[L72 发送照片](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=b78c8e44-cf2b-4ddd-959d-2cd76928f385)、[L52 表情](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=eca97a2e-836a-462e-abcf-04827d6c5099)、[L75 表情动画-全屏（找我）](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=96fea1ea-388b-4073-a6ba-8bf08a84efd6)、[L51 位置权限](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=879cba05-aa2f-4001-a8cb-60dd54c0d65b)、[L50 发送位置](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=b27b1cb6-0fcd-4701-bad6-ec1e912f79e9)、[L49 发送定位](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=333a585f-ddbe-4aaa-a29a-c3080253583a)。

### 4.6 消息、资料、关注与视频

- 消息 Tab → 会话列表 → 私聊；进入会话清理已读范围，返回更新未读数和最后消息。
- 他人资料按对方 userID 展示角色、昵称、简介、兴趣、对话引导和关注状态。
- Follow 与 Followed 是同一个关系状态的不同呈现；不能用 Followed 单向状态直接判定互关。
- 视频按钮先检查 A 关注 B 且 B 关注 A，再检查黑名单及本地权限状态。
- 非互关显示 Mutual Follow Required 弹窗，关闭后回原资料页，不发起通话。
- 互关后进入视频页面，覆盖麦克风、摄像头、切换摄像头、挂断与返回来源。
- 拨号页显示对方头像、当前账号头像和 Connecting...。本地拨号等待 4 秒后挂断，返回发起拨号的资料页或私信，并提示对方离线。手动挂断或返回会取消提示；相机和麦克风仍需用户主动开启。
- 实施建议：关闭或离开通话时统一结束会话并释放本地媒体资源；取消关注或拉黑后再次发起应重新校验。
- 消息顶部 Just One Question 横幅与首页 Find people 的准确目标未明确，不各自新增一套不相关功能。

设计依据：[L1 消息](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=0a889a1a-ecf6-4bfa-8676-cf32465d2ee3)、[L2 他人资料卡](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=88e4746a-78a7-4846-b0f9-fe56a6b87e87)、[L27 他人资料卡](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=839aa14b-735b-4150-9a2a-381ae123cada)、[L28 他人资料卡](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=53ae8d79-0543-4ef0-91a1-6eb193a160e5)、[L26 1对1 聊天](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=8f8d99c3-8908-4b48-9fc5-bedfd30be478)、[L19 视频通话](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=651b554f-a492-4781-8f1f-0fcd561456a0)。

### 4.7 Sky Secrets 免费与金币抽卡

广场 Sky Secrets → 抽卡首页 / 规则 / 收藏 → 洗牌 → 六选一 → 放大已选牌 → 最终确认翻牌 → 结果 → 收藏或再抽。

**设计已明确的规则：**
- 每个账号每天首抽免费，按**账号时区 00:00** 重置。
- 额外每次 **10 金币**；免费与金币抽卡概率相同。
- 普通款总计 **90%**：Cloud Friend、Moon Dreamer 各 **45%**。
- 隐藏款总计 **10%**：Frost Empress、Aurora Muse、Eclipse Prince 各 **3⅓%**。
- 每次从 6 个视觉卡位中选 1 个；确认之前可更换。6 个卡位不是 6 种角色，收藏稿的卡池是 5 种角色。
- 重复角色增加拥有数量，不兑换或补偿为设计未说明的奖励。
- 只有最终 Confirm & flip 消耗免费次数或 10 金币；进入页面、洗牌、选牌、查看消费说明均不扣费。
- 余额不足不扣币、不发角色；提供返回免费抽卡或查看收藏的去向，按稿件呈现。
- “抽奖中”实际包含中断恢复状态：已选卡与结果保存，Resume reveal 不再次收费。

**实施建议：**
- 抽卡记录用唯一 drawID；免费消耗或扣币、结果、收藏增加作为一个持久化事务提交。
- 结果在确认时生成并保存，动画只揭晓已保存结果；退出重进或重复回调不能重抽、重扣或再次发放。
- 重新进入先恢复未揭晓记录，再开启新抽卡。
- 本次补全：账号第一次邮箱验证成功建立时固定系统 IANA 时区，无效时使用 UTC；旅行、设备时区或语言变化不修改。规则页显示账号时区，按当地公历日期消耗，夏令时用日历计算，防回拨与本地时间局限见业务规则第 8 节。
- 可用整数权重 27、27、2、2、2 表达上述精确概率，避免将三个隐藏款各自四舍五入导致总概率偏差。

**收藏与角色：**
- 收藏按 All / Common / Hidden 过滤，显示已发现种类数、重复拥有数、锁定与 NEW 状态。
- 本次补全：账号注册后获得全部 4 个初始头像使用资格；收藏固定 2 个普通款 + 3 个隐藏款，新账号为 0/5。初始资格不计抽卡发现；同一角色统一 ID，抽卡数量单独累计，首次抽到才增加 discovered，重复只增加 ×N。
- 个人中心 Use / Using 更新当前角色，同步自己的资料、发帖和消息头像。
- 隐藏款详情有未发现与已发现状态；分享页由系统分享面板承接，不在页面内伪造“已分享”。
- 已拥有数据落盘后才进入结果页；分享取消与返回不影响拥有记录。

设计依据：[L67 抽卡牌首页](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=20532a41-fe38-49f8-b737-3735376a771f)、[L68 规则](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=bc183c38-be90-47e5-976f-29019c412a08)、[L42 抽卡动画](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=e9736700-f0fd-4050-82ef-e4c159e60c94)、[L41 选择卡牌](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=e495c6c5-b2eb-4ac8-838f-b5ae09812038)、[L40 选择好了之后 展开放大](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=13c8b6ae-348b-41f4-9b46-c6c93ee586ba)、[L39 结果页面（动画）](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=17a058fd-f95d-41f9-93db-b786be47aab1)、[L38 隐藏款](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=3667d3db-7843-44dd-b8d2-ad101364c1cf)、[L37 隐藏1](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=0d6bef53-835b-4f4e-80a2-4521d2a195e4)、[L36 隐藏2](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=f0ba8102-ca4d-42eb-83a6-00920a1b28eb)、[L35 我的收藏](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=0762b48d-8ba0-48b2-9ba9-9166258b3ff3)、[L34 用金币（按钮变化](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=8e0cdff7-7c61-4e5b-bf19-42b983876e8c)、[L33 消费确认](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=f77193cd-7a04-4956-89f9-39013d09feec)、[L32 选卡](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=15fef2bd-2f16-4f69-be08-4862c85187fa)、[L31 确定](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=6eb4993b-0d31-474d-b815-a97f95208f6b)、[L30 金币不足](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=0c7b709e-9f74-474d-96e1-c80d6985715e)、[L29 抽奖中](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=9b77154d-c4e9-45ec-a1c3-462d45d572d3)、[L66 分享页面](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=898e0b4a-1e3d-40ec-af1b-8c7206409646)。

### 4.8 个人中心、钱包与设置

个人中心：
- 资料、动态数、Following 与 Friends 使用当前账号数据，不照搬设计中的用户名或数字。
- My collection 的 Use / Using 与抽卡收藏共享角色拥有记录；My moments 仅显示本人动态。
- 编辑资料支持昵称、简介与兴趣标签增删；保存后所有读取该用户的页面刷新，取消不覆盖旧资料。
- 本次补全：头像相机图标打开天气角色选择，读取初始授权与抽卡资格，不新增真人相册头像功能。
- 统计数字的列表跳转尚无单独稿件，先列出页面缺口，不能放置无反馈的可点击外观。

钱包：
- 入口为个人中心金币余额；显示余额、10 金币对应一次额外抽卡和套餐选择。
- 设计套餐为 100 / 300 / 600 / 1200 / 3000 / 6000 金币，对应示例价格 $0.99 / $2.99 / $5.99 / $11.99 / $29.99 / $59.99。
- 上述 6 档是原设计展示值。2026-11-11 用户提供的 7 档 ID/数量覆盖这些业务示例，确认“钻石数”1:1 计入 Coins、额外抽卡仍为 10 Coins；见 [内购配置](WEMUA_IAP_CONFIGURATION.md)。实际售价取 StoreKit 返回；保留原卡片风格并适配第 7 档，尚未接通购买。
- 本地版本只模拟交易与余额；取消或失败不增加余额，同一成功记录不重复入账。
- 一次性购买，不新增订阅、提现或转赠流程。

设置：
- 包含 Notifications、Privacy Policy、Blocked people、Feedback、User Agreement、Log out，以及删除账户相关流程。
- 语言切换为 MD 明确要求，设计缺少单独入口及页面，需沿既有设置样式补齐。
- 通知稿为开关设置，不等同于首页铃铛可能对应的“互动通知列表”；两者不能未经核对合并。
- P0 已完整补查 L5，五类开关为 Push notifications、Messages、Replies & mentions、Live & room updates、Product updates。当前业务不含直播，第四项建议改为 Room updates，沿原风格实现本地偏好，不新增直播能力。
- 通知偏好与系统授权分开处理，不能仅修改 UI 开关就宣称系统推送已开启。
- 黑名单删除图标表示移除拉黑关系，不删除对方账号。
- 反馈为表单 / 提交状态，当前稿包含 voice effect 文案，通用反馈入口需要按来源调整语境；本地保存后展示对应反馈状态。
- 协议入口使用独立本地阅读页；尚未提供线上链接时不填写伪造 URL。
- P0 在 L20 条款发现 Live streaming 残留；协议正文需要按 Wemua 当前实际功能、本地数据和治理边界重写，不把无关直播承诺照搬进 App。

退出与删除：
- 退出登录有确认弹层；确认后退出会话，保留已注册账号与所有业务数据，再次登录恢复。
- 本次补全：删除页 → 当前密码验证及最终确认 → 可恢复的本地删除事务 → 完成后欢迎页；保留账号与取消返回原流程。
- 删除当前账号、创作内容、媒体、关系、草稿、测试、收藏、模拟钱包及相关引用；其他账号及独立内容、安装级语言/EULA 保留。历史引用清除已删内容，不能只退出、不能把测试账号重新初始化复活；详细边界与失败恢复见业务规则第 7 节。
- 用户未确认删除时保留原数据与登录态。

设计依据：[L84 个人主页](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=c0ff9518-40d9-4084-971f-3b6b20e62587)、[L8 编辑资料](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=c9a9b81d-3525-400a-8326-acbe599e7ac6)、[L23 钱包](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=4a705876-b816-4d13-a201-3521e335b78e)、[L6 设置](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=1ce89367-2531-47a2-b78f-e8248f248391)、[L5 消息通知](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=c715e2db-4725-4884-a0e5-23da98090ca7)、[L22 黑名单](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=2ed797cd-a43d-490d-8ed2-c10cb8906c2d)、[L3 意见反馈](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=eef527ff-d903-4b2b-81f1-6040d616452f)、[L4 意见反馈](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=0b17b171-6a81-4a9b-86e1-9ec2d186158e)、[L24 退出](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=d3430510-6fce-4f34-a62c-7dbb343097a8)、[L7 删除账户](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=2028aefd-b21b-4d07-a309-2c72cc574937)。

### 4.9 举报与拉黑

- 用户 / 帖子 / 消息上下文 → 更多操作 → 举报 → 选择原因 → 可选详情 → 可选同时拉黑 → 提交成功 → 返回来源。
- 原因包括 Harassment、Spam、Fake profile、Inappropriate content、Other。
- 举报记录保存举报人、目标用户与目标内容、原因、详情、是否拉黑和时间。
- 举报与拉黑是两项独立操作；只举报时不自动拉黑，取消时不产生记录。
- 本地保存成功不等于远端审核已完成，不能展示实际未发生的处罚结果。
- 本次补全：任一方向拉黑即限制双向新互动、移除双方关注、互相隐藏公开资料和内容；私信记录保留并从界面隐藏、共处房间时隐藏对方发言并保留成员资格；拉黑保存成功后返回最近可见来源并刷新列表。解除仅移除当前账号的拉黑边，不重建关注；对方仍拉黑时限制保留。详细范围见业务规则第 6 节。
- 黑名单变化后返回原页面能立即看到状态更新，重启仍保持。

设计依据：[L48 举报拉黑](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=bdf1b53e-75d4-4746-9376-6e0ebc1c6760)、[L85 举报](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=0deef289-49ec-4868-ad47-d164944ef6b8)、[L47 提交成功](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=c9812a77-5f5d-494d-9288-6c0dd56f7690)、[L22 黑名单](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=2ed797cd-a43d-490d-8ed2-c10cb8906c2d)。

## 5 本地数据设计与跨页面一致性

以下是实施建议，沿用工程未来确定的持久化工具，不强制引入第三方库。

- **安装级状态**：所选语言、EULA 同意及版本；卸载后按首次安装处理。
- **账号与引导**：userID、规范化邮箱、验证状态、资料完成状态、18+ 声明、登录态。密码及凭证不能输出到日志。
- **用户资料与情绪**：昵称、简介、兴趣、当前 avatarID、日期情绪记录；情绪与角色分开。
- **动态与互动**：postID、authorID、类型、话题、情绪快照、媒体引用、创建时间、点赞关系、评论和投票记录。
- **关系**：有向关注边；双向关注推导互关；按账号存储拉黑关系。
- **会话与媒体**：conversationID、roomID、发送者、消息类型、时间、内容、未读游标；录音、照片等存入沙盒文件，用相对引用关联，避免写成大段 UserDefaults 数据。
- **趣味测试**：testID、题库版本、attemptID、题目、选项、维度得分、结果映射、作答进度与最终结果。
- **角色与抽卡**：统一角色目录、初始使用授权、卡池、独立的抽卡获得数量、drawID、选中卡位、结果、日免费记录、固定账号时区、是否已揭晓。
- **金币与购买**：账号余额、交易 ID、类型、增减数量、状态、关联 drawID；以流水保证重复回调不重复变更余额。
- **治理与偏好**：举报、反馈、通知设置，目标 ID 必须准确，状态按账号隔离。

演示种子数据只在缺失时建立，不能在启动、切 Tab 或换语言时覆盖用户发布、消息、关系、金币与收藏。切换账号后不能读到上一账号的私人数据。

## 6 交互与展示验收标准

每个页面需记录入口、返回目标、主要动作、成功 / 空 / 失败状态、数据读写和权限依赖。模块完成以可操作与状态正确作为标准，不能只检查截图。

- 所有按钮都有动作或明确不可用反馈；提交期间防重复执行。
- 返回恢复原 Tab、筛选、滚动位置与尚未放弃的输入；取消弹窗不产生业务修改。
- 新账号空状态有可继续的路径；媒体丢失或本地数据缺字段时有稳定占位。
- 输入页面支持滚动、点击空白收键盘；键盘、面板和底部安全区变化不遮住输入或提交按钮。
- 日期、计时、投票占比、金币、未读与收藏使用实际本地状态，不能写死示例数字。
- 所有二级页隐藏 TabBar，返回一级页恢复；发布中心动作完成后回到正确来源。
- 英 / 泰即时切换覆盖文案、系统权限说明、演示内容与带文字资源；用户输入不自动翻译，长泰语不截断关键按钮。
- 拒绝相册、相机、麦克风或定位后可取消并继续其他功能；重新授权后状态恢复。
- 冷启动、杀进程重启、前后台切换、退出再登录、多账号切换后验证状态一致。
- 最低版本实施基线为 iOS 17.0；当前机器具备 SE 第三代/iOS 17.5、15 Pro/iOS 17.5、17 Pro Max/iOS 26.5 模拟器。逐类检查 SafeArea、长内容和键盘，17.0 边界与真机硬件验证单列；本轮未运行 App。
- 颜色、字体、渐变、圆角、间距、图层完整性在开发时逐项对标蓝湖标注；缩略图的 187.5 × 406 不能直接当作 UIKit 的最终点尺寸。
- 背景和天气角色使用蓝湖真实素材；动画静帧不能当作已交付完整动画。缺少源文件时采用业务规则第 10 节新制定的原生动效时序，并检查 Reduce Motion，区分默认方案和原动画精确复刻。

## 7 按依赖推进的实施计划

### P0 设计与配置基线

范围：86 张稿的模块映射、重复状态合并、正式工程标识、最低系统版本、素材与字体、差异项。

交付：页面/状态归属与实际证据覆盖、可获取标注和切图清单、已有视觉参数及缺项、差异阶段影响、工程/设备基线和 P1 验收脚本，见 P0 核对文档。完整素材、全部标注及全量英泰文案尚未齐备时如实列出；本轮不改最低部署或其他工程配置。

验收：每个设计 ID 有实现归属；背景 / 角色 / 图标可以本地读取；不拿截图估算数值，不把不同状态重复建页。

### P1 启动、账号与基础数据

**2026-11-03 P1-E / 最小 P1-F 承接：** 已替换原账号承接页，建立首页 / 广场 / 消息 / 个人中心四个独立导航栈与中央发布动作。L11 / L56 合并为首页 Room / Group 状态；读取当前账号，使用四初始头像权与真实 0/5 收藏；每日天气按账号固定时区保存、保留历史与首次记录，取消不修改、写入失败可重试。Settings 保留即时英泰切换与退出，注册 / 登录 / 启动恢复接通主导航，未完成账号仍恢复引导。来源、双机型测试、截图和视觉差异见 [P1-E 核对与验收](WEMUA_P1_NAVIGATION_VERIFICATION.md)。完整帖子流 / 搜索 / 房间 / 聊天 / 测试 / 抽卡 / 完整设置继续留 P2–P6；**全 P1 仍未标完成**，原渐变 / 光效等视觉缺口及未验设备边界继续跟踪。

**2026-11-02 注册子任务：** 已实现 L65 注册、L13/L82 合并验证码、L64 验证成功、L62/L63 合并角色昵称及 L12 首次天气，接通欢迎和登录的注册入口；绝对期限、账号草稿、阶段恢复及最终事务落盘。当轮完成后进入原有账号承接页（已由 2026-11-03 P1-E 主导航替换）。具体构建、交互、截图、原素材与视觉缺口见 [P1 注册闭环验收](WEMUA_P1_REGISTRATION_VERIFICATION.md)。该轮尚未实施首页与 Tab；当前以以上 P1-E 记录为准，**整个 P1 未完成**。昵称已于 2026-11-03 经用户确认：去首尾空白后 2–20 个用户可见字符、允许重名；独立 18+ 声明不由 EULA 代替。

**2026-11-02 首个实现子任务：** 已实施欢迎 L86、EULA L14、单一登录页 L15/L83、英泰语言、本地账号与完整测试账号会话恢复。该首个子任务当时尚未实施注册、资料天气与主 Tab；登录后为本轮账号承接页，不等于完整 P1 已完成。逐项结果、截图、视觉差异和后续依赖见 [P1 登录闭环验收](WEMUA_P1_AUTH_VERIFICATION.md)。

范围：本地数据服务、持久化、语言、启动路由、欢迎 / EULA、登录注册、角色昵称、首次天气和主导航。

细分为 P1-A 工程/语言/必要存储、P1-B 欢迎与协议、P1-C 登录注册验证、P1-D 资料天气、P1-E 会话恢复与最小主导航、P1-F 必要语言/退出验证入口。具体来源 ID、依赖及 12 项可执行验收见 [P0 交接第 7 节](WEMUA_P0_AUDIT.md)。P1 才将当前 26.5 部署配置统一至 17.0 并审查 API，之后 SE/17.5 与 15 Pro/17.5 才可作为本 Scheme 的验收目标。

验收：测试账号及新注册账号均能进入主界面；错误分支准确；EULA 和 18+ 状态正确；杀进程与退出再登录可恢复；切换语言不丢账号数据。

### P2 浏览、详情、搜索与测试

**2026-11-03 P2-C 子任务：** 已接通广场 Mind Test，三套英泰题库共用答题与私人结果弹层；稳定 ID / mind-test-v1、确定性计分和平局、原子作答保存、返回/退出/冷启动恢复、重测保留旧结果及失败重试均已落地。推荐标签独立于搜索话题，按真实兴趣交集和 roomID 排序，经同一 roomID 打开既有房间；推荐目标在关闭结果动画前保存，快速进入按原生过渡排队。双机主验收各 47 项通过，另有原有流程、真实目录失败、最终双语与默认态截图补验；证据与明确视觉差异见 [P2-C 验收](WEMUA_P2C_MIND_TESTS_VERIFICATION.md)。**完整 P1、P2、P4 仍未标完成**：结果金色插画/叶片、渐变与精确字体等视觉缺口继续登记。以下 P2-A / P2-B 中“Mind Test 留后续”为其当时范围，当前以本段为准。

**2026-11-10 技术迁移：** 用户已确认采用 Vue 本地 H5 + 现有 UIKit/WKWebView 壳，仅英语/泰语，授权建立统一 `wemua` Bridge。以 [迁移计划](WEMUA_H5_MIGRATION_PLAN.md) 的 H0–H5 分步实施，原生 WemuaStore 继续作为唯一业务数据源；认证和首批主业务已有 Vue 实现，构建/实际交互/视觉差异及未验项见 [迁移验收](WEMUA_H5_MIGRATION_VERIFICATION.md)。通过 `WemuaH5` Scheme 运行新产物，默认 UIKit 在全量验收前保留。本次技术迁移不重置原业务数据、不把原 P1/P2/P4 提前标完成，也不把原生未实现的发布、聊天、安全或内购当作已迁移完成。

**2026-11-11 原生页面清理：** 用户明确选择移除旧 UIKit 业务页面、默认改为 H5，覆盖上一段的临时默认 UIKit 安排。普通启动直接进入 WKWebView，保留单一 Bridge、本地数据服务及旧数据/导航兼容；移除旧控制器、原生控件与其专用 UI 测试/脚本。当前结果和仍未完成的 H5 视觉/业务矩阵见 [原生清理记录](WEMUA_NATIVE_CLEANUP.md)，不将入口切换等同于 H2–H5 全部完成。

**2026-11-11 Vue 优先子项：** 按用户要求将房间搜索、查询规范化、推荐标签过滤及真实兴趣/稳定 roomID 排序迁入 Vue，移除对应 Swift 计算和两个原生 Bridge 方法。原生继续提供已校验目录、安全元数据与唯一持久化服务；搜索/推荐页面沿用现有布局与本地素材，语言入口仍仅个人中心 Settings。旧结果对照、实际流程与尚存视觉差异见 [本轮验收](WEMUA_VUE_ROOMS_MIGRATION.md)。不修改业务规则，不标记完整 H2、P2 或 P4 完成。

**2026-11-11 H2 房间收尾子项：** 已按 L44/L45/L46 重新核对标注与独立素材，在 Vue 搜索/推荐页面修正卡片、空态、聚焦及滚动承接，补入实际目录话题关键词；键盘保持单次避让，空态正文可滚动且主要按钮可达。编译、英泰四宽度、实际 QA 流程、截图及尚存差异见 [H2 房间收尾验收](WEMUA_H2_ROOMS_UI_VERIFICATION.md)。仅关闭有证据的子项，完整 H2/P1/P2/P4 仍未标完成。

**2026-11-03 P2-B 子任务：** 已建立首页 Room / Group 原生目录卡片、首页与广场共用搜索（输入/结果/无结果/失败重试）及只读房间承接。4 Room / 3 Group 与 3 话题通过稳定 roomID/topicID 关联，人数来自实际演示成员；浏览不加入、不生成消息或关注。搜索与路由按账号/来源保存，失效 ID 可返回；修复 TabBar 返回导致的根页滚动偏移。原始标注/独立素材、双机型验收与明确视觉差异见 [P2-B 验收](WEMUA_P2B_ROOMS_VERIFICATION.md)。Mind Test、发布、聊天/加入和后续角色业务仍按原计划实施；**完整 P1、P2、P4 均未标完成**。以下 P2-A 记录中的“搜索留后续”为其当时范围，当前以本段及 P2-B 记录为准。

**2026-11-03 P2-A 子任务：** 已接首页动态横向卡、广场列表和文字/图片/投票共用详情，按稳定 postID 共享点赞、回复和投票；回复草稿按账号/帖子隔离、提交幂等，投票校验每账号一次及 24 小时截止，冷启动可恢复详情。原型人物照片缺独立源图，图片帖使用明确的本地天气插画演示；渐变和精确字体差异继续登记。实际运行、截图和分项结果见 [P2-A 验收](WEMUA_P2A_MOMENTS_VERIFICATION.md)。Following 只读实际关系并提供无关注空态；搜索、Mind Test、关注管理、房间交流及发布留后续。**完整 P1/P2 仍未标完成**。

范围：首页两类列表、For you / Following、广场、动态详情、点赞回复、搜索结果与空状态、Mind Test。

验收：列表 → 详情 → 返回闭环；天气和关注筛选生效；投票只计一次且按期结束；三套题及平局规则结果可复现，作答可恢复，结果推荐房间可进入并正确返回。

**2026-11-11 全业务 Vue 迁移：** 现有认证注册、天气、动态互动、目录、Mind Test、导航与演示/测试数据归 Vue BusinessRuntime / data / tests；旧原生Store/Models/H5Service已删除。NativeStore仅保留受保护文件操作、凭证、CAS和账号访问隔离，仍使用原schema1文件。此前“原生唯一业务服务”的段落为历史；当前证据见 [全业务迁移](WEMUA_VUE_BUSINESS_MIGRATION.md)。H阶段是技术维度，P阶段是业务维度；本轮迁移不新增发布/聊天/抽卡/安全，不因迁移关闭全部视觉验收。

此前SE动态键盘标题进入状态区、回复框蓝环两项已由本轮H2详情收尾修复并双机验证。下一业务建议实施P3-A文字/话题/投票/主草稿，再分P3-B照片和P3-C录音；平台能力按入口接唯一Bridge。非阻塞素材参数缺项继续登记，避免把H2全部完成作为无法补齐素材时无限延期新业务的条件。

**2026-11-11 H2详情键盘收尾：** 证据见 [独立验收记录](WEMUA_H2_MOMENT_KEYBOARD_VERIFICATION.md)。仅Vue详情布局、焦点和手势调整，业务/原生边界不变；其他视觉和设备缺口保留，不标完整H2完成。

### P3 发布与真实本地媒体

范围：文字草稿、照片、权限、录音、60 秒上限、试听 / 重录 / 变声、单话题、二选项投票、发布成功。

验收：相册 / 相机与录音产出本地可读取资源；取消不丢正文；重试不重复发帖；成功后首页、广场及本人动态一致；权限拒绝路径可返回。

### P4 社区交流与用户关系

范围：群聊、私信、消息类型、表情 / 位置、未读、个人资料、关注 / 互关、视频状态、举报与拉黑。

资源依赖补充：12 套 MP4/JSON 表情已到位；按配置处理透明区域，建立稳定 emojiID，补缩略图和双语可访问名称。发送与播放分离，重播不重复发消息；具体规格见资源接收核对。

验收：消息写入、列表摘要与未读一致；互关才进入视频；拉黑规则各入口一致；举报保存目标准确；本地话题不请求外部 AI 服务。

### P5 抽卡、钱包与角色使用

范围：免费 / 金币两分支、规则、洗牌 / 选牌 / 翻牌、结果、隐藏款、收藏、分享与本地钱包交易。

资源依赖补充：90 帧抽卡序列与 4 套 6.25 秒结果视频已到位；序列帧帧率/循环、四套角色映射、Frost Empress 视频及英泰卡面仍需闭合。事务保存先于动画，跳过/中断不重复扣费；P7 补透明合成、内存、音频与 Reduce Motion 设备验收。

验收：10 金币只扣一次；确认前不消耗；中断恢复不重新收费；重复角色计数正确；免费跨日按账号时区处理；Use / Using 与个人头像同步。

### P6 个人管理与设置

范围：编辑资料、兴趣、通知设置、语言入口、黑名单、反馈、协议、退出与删除账户完整流程。

验收：资料保存后各页面同步；解除拉黑不删用户；退出保留数据；删除仅按确认范围作用当前账号；协议与设置有真实可用的本地页面。

### P7 连贯演示与视觉验收

范围：连贯操作、缺省 / 失败状态、英泰、大小屏、SafeArea、键盘、前后台与重启、逐页视觉对比。

验收脚本：
1. 全新安装 → EULA → 注册验证 → 选角色昵称 → 天气 → 首页。
2. 首页改天气 → 浏览动态 → 点赞评论 / 投票 → 切广场查看同一数据。
3. 发布照片 / 语音 / 投票 → 成功 → 个人动态 → 杀进程重启仍存在。
4. 搜索房间 → 聊天发媒体 → 返回 → 会话摘要和未读更新。
5. 他人资料 → 单向关注 → 视频被拦截 → 本地互关样本 → 视频状态 → 挂断返回。
6. 免费抽卡 → 收藏 → 金币抽卡确认前返回不扣币 → 确认后中断 → 重启继续揭晓不再扣。
7. 举报并拉黑 → 黑名单查看 → 解除 → 切账号确认数据隔离。
8. 英泰切换 → 重启 → 退出再登录 → 最后在专用本地测试账号上验证删除。

## 8 差异决策与剩余缺项

本节区分产品规则已经补齐与素材/外部配置仍待取得；完整规则见 [WEMUA_PRODUCT_RULES.md](WEMUA_PRODUCT_RULES.md)。规则已定不代表代码已经实现。

1. **密码：已定**。用户明确至少 8 位，已同步 AGENTS.md。
2. **EULA：最新规则已实施并回归**。未同意时启动自动弹出、登录/注册入口继续拦截；取消停留，同意后沿意图继续。欢迎底部同意区已移除；75%底部弹层内Privacy/Terms分别居Cancel/Agree上方，阅读协议隐藏X、返回EULA显示X；登录无EULA入口。见[P7-A](verification/p7a-20261201/README.md)。
3. **语言：P1 已实施，字体版本/译文审校仍有缺口**。仅在个人中心 Settings 切换英语/泰语并立即持久化，首次语言遵循既定系统偏好规则；英文使用 Poppins/Inter 等既有字体，泰语已采用 Noto Sans Thai，无泰语原稿，仍需母语审校。
4. **角色：规则已定、基础资源已接入，精确素材缺口保留**。四个初始头像使用权与五类抽卡收藏分开，新账号0/5。P5已补取并注册Frost/Eclipse/Aurora原PNG、卡背/卡组SVG及四初始角色素材；不再沿用“隐藏角色和卡背尚未取得”。普通P5姿态、部分隐藏圆头像、无烘字泰语卡面、字体/渐变及完整DDS仍待补。
5. **Mind Test：规则已定，本地功能已实现**。三套测试，每套四题、共十二题，固定四维计分、并列决胜、私人进度/结果及真实房间推荐沿既定规则。P7-A完整Web及双机英文结果/推荐串联有新增证据；不将所有平台或视觉门槛一并关闭。
6. **入口目标与缺稿：区分当前状态**。Following/Friends只读名单已在P6-D实现并可进入真实资料。2026-12-07 用户指定 Find people 进入 Circle Tab，Just One Question 进入 Mind Test，首页铃铛进入带返回的系统消息列表（当前“暂无通知”空态）；右上头像入口移除，个人中心保留底部 Tab。动态详情按最新规则仅支持文字评论，发现分享目标仍未开放；系统消息实际内容来源和远程推送未接入，设置中的本地通知偏好已实现且保持独立。见[系统消息记录](verification/system-messages-20261207/README.md)。
7. **发布：已定**。500 字符、6 照片、照片/语音/投票互斥、单话题、本地草稿不过期；字段和媒体细则见规则第 4 节。
8. **头像编辑：已定**。相机图标进入天气角色选择，本版不提供真人照片头像。
9. **治理与删除：本地功能已实现，验收边界保留**。双向限制、受限私信会话和群聊消息隐藏、密码验证的可恢复删除与其他账号保护沿既有规则。P6-C通用反馈已明确只保存在本机、未送客服。P7-A新增举报/拉黑/解除及删号错密取消实操，未执行实际永久删除，不替代历史原生删除/备份/媒体边界测试的复跑。
10. **时区及Coins：规则已定，本地StoreKit闭环已有实现**。账号建立时固定IANA时区；七档商品按1:1计Coins、额外抽卡10 Coins，消费前与执行时校验。已有钱包/本地系统购买/验签原子到账及恢复，不再写成“StoreKit尚待实施”。正式支付开关仍false，正式商品、Sandbox/地区价格、平台撤销及历史SDK设备门槛未关闭。本批未充值或扣币。
11. **兼容：最低iOS17.0，未验边界继续开放**。P7-A实际运行专用SE3/17.5（375×667）与15 Pro Max/17.5（430×932），普通Release及四宽英泰Web通过。320/390为浏览器布局测试，不当成原生设备证据。实体机、17.0边界与26.5完整产品/SDK不扩写成已验；正式上架标识及线上协议配置继续按既有发布清单处理。
12. **动态效果：原资源已接入，余项分开登记**。12套表情、90PNG序列一次4秒、Cloud/Moon/Aurora/Eclipse四套原完成视频已有Vue实现及历史分项证据；不再把用户已确认的序列时长列为待答。Frost完成视频、泰语烘字卡面、运动精确标注/音效及实际峰值等缺口保留。P7-A双机免费抽卡保存/收藏冷恢复与系统Reduce Motion有新证据，不代表整个动画或P5阶段精确验收完成。

P0 新增：昵称去首尾空白后 2–20 个用户可见字符且允许重名（P1，2026-11-03 用户已确认）；登录已采用 L83 白字版并沿用最新 UI 修订（P1，原 P0 为建议）；验证码 60 秒重发由 L13 原标注确认（P1，已定）；直播残留协议/通知文案按当前业务修正（P1/P6）。完整的已定/建议/外部配置及阶段影响见 P0 核对第 5 节。

## 9 设计覆盖索引

### 启动与首次使用 11 张

[L12 选天气](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=dda085bb-5670-4360-80d4-f491eeee67db)、[L13 发送验证码](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=1c51a63b-7a41-4b07-9a38-11c3736fd0b2)、[L14 Eula](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=f1949d1e-3d17-4b59-9bc8-8fc23955b26d)、[L15 登录](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=1799f683-57f9-4c5b-a02c-5768ba29190f)、[L62 设置资料](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=ed424377-1162-4b56-aa57-03e471264399)、[L63 设置资料](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=fe14ab32-284a-40f4-8841-e7d025d9249a)、[L64 验证成功](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=631f5301-a136-4794-8e5f-c93a589e4bb6)、[L65 注册](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=1e54c968-5af0-4e74-9aba-f8ca0cf18130)、[L82 发送验证码](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=ff398047-e804-40ae-9e35-6c52bc63ed5f)、[L83 登录](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=3fffe853-bd7b-4575-bb5e-84c058b1c71f)、[L86 欢迎](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=1c6bfb63-94b3-44b4-8548-78fe16ad8b42)。

### 首页与动态发布 18 张

[L9 照片样式](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=a38fffbf-3dc8-47e0-aa9d-3a53d5ba201b)、[L10 帖子详情](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=652b0f5e-bf10-4bde-856e-d63f94342e42)、[L11 首页](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=7ea0a4cf-5178-48cf-8a1f-d10e5ffe94d3)、[L17 帖子详情](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=883be0ba-4c13-459d-b52b-3fd999b83ec7)、[L18 投票帖子](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=b83479cb-3431-43d2-9420-182799c65ec3)、[L56 首页-群组](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=77d6af78-c079-43a9-a730-3949465f3e7b)、[L57 发布成功](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=733f0f3d-a70c-405d-a1c9-62928aa5f8fc)、[L58 发起投票](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=5983a564-10fd-4a56-a04b-5fd4765b4ec5)、[L59 有声音样式](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=d5a37569-dd4f-4dda-a949-b90f7aa0f513)、[L60 添加话题](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=19a0fbab-9d5c-4339-8d0c-c41cb77c73a9)、[L61 发帖](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=111000d9-d1e3-4df1-bfdd-e09ab854491b)、[L69 声音发帖-交互](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=608166b9-2429-4b9b-8434-4d32e1a5b053)、[L76 有投票的样式](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=19d17688-8959-4d15-8f7e-e5210669b7f1)、[L77 声音发帖](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=7e34e3f3-a0cf-42a3-8546-3c975b22662c)、[L78 发帖](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=01fb9da9-5a82-415c-a06d-6fd31eb153d6)、[L79 预览](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=01d78568-c520-4ee4-a2ae-57a62b208185)、[L80 发帖-添加照片-相机权限](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=80be7bcc-a850-43a0-83c1-d5380166fa90)、[L81 发帖-输入](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=07f141ee-b8b1-4523-99e2-8f3055fa0ed0)。

### 广场搜索与趣味测试 8 张

[L43 广场](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=5560bdc1-f7fb-4057-8ce4-fe16efa7e8ce)、[L44 空状态](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=b395be06-b4be-40f1-9f01-8f73e7e2e38b)、[L45 搜索结果](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=447176f1-24e0-42e0-b14a-ec49bbcaab89)、[L46 搜索房间](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=771f34c2-0cba-4d45-9aa8-519b31f0b608)、[L54 测试结果](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=1ad2808b-f233-4cb4-8055-450685db1c47)、[L55 题目选择](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=af1f4dbd-3774-401d-a5d3-1865f6c20b02)、[L70 测试主页](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=5fa2ccb0-8514-4dc8-a423-30b57b2bc1ec)。

[L71 输入](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=70b9bef4-49e7-4f33-bcb3-d5a203c914dc)（搜索输入键盘状态，原分组误置，已于2026-11-12纠正）。

### 群聊与媒体互动 9 张

[L49 发送定位](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=333a585f-ddbe-4aaa-a29a-c3080253583a)、[L50 发送位置](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=b27b1cb6-0fcd-4701-bad6-ec1e912f79e9)、[L51 位置权限](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=879cba05-aa2f-4001-a8cb-60dd54c0d65b)、[L52 表情](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=eca97a2e-836a-462e-abcf-04827d6c5099)、[L53 群聊房间+Ai话题引导](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=0869eaa0-1a4d-47f1-ad42-cd6ff957714f)、[L72 发送照片](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=b78c8e44-cf2b-4ddd-959d-2cd76928f385)、[L73 相册权限](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=a64e9ca2-3fbd-4147-ad49-03a210f34ba1)、[L74 群聊房间-加号](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=db69eab9-5f41-4118-8863-c6f6fd7a8a79)、[L75 表情动画-全屏（找我）](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=96fea1ea-388b-4073-a6ba-8bf08a84efd6)。

### 抽卡与角色收藏 17 张

[L29 抽奖中](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=9b77154d-c4e9-45ec-a1c3-462d45d572d3)、[L30 金币不足](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=0c7b709e-9f74-474d-96e1-c80d6985715e)、[L31 确定](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=6eb4993b-0d31-474d-b815-a97f95208f6b)、[L32 选卡](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=15fef2bd-2f16-4f69-be08-4862c85187fa)、[L33 消费确认](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=f77193cd-7a04-4956-89f9-39013d09feec)、[L34 用金币（按钮变化](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=8e0cdff7-7c61-4e5b-bf19-42b983876e8c)、[L35 我的收藏](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=0762b48d-8ba0-48b2-9ba9-9166258b3ff3)、[L36 隐藏2](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=f0ba8102-ca4d-42eb-83a6-00920a1b28eb)、[L37 隐藏1](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=0d6bef53-835b-4f4e-80a2-4521d2a195e4)、[L38 隐藏款](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=3667d3db-7843-44dd-b8d2-ad101364c1cf)、[L39 结果页面（动画）](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=17a058fd-f95d-41f9-93db-b786be47aab1)、[L40 选择好了之后 展开放大](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=13c8b6ae-348b-41f4-9b46-c6c93ee586ba)、[L41 选择卡牌](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=e495c6c5-b2eb-4ac8-838f-b5ae09812038)、[L42 抽卡动画](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=e9736700-f0fd-4050-82ef-e4c159e60c94)、[L66 分享页面](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=898e0b4a-1e3d-40ec-af1b-8c7206409646)、[L67 抽卡牌首页](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=20532a41-fe38-49f8-b737-3735376a771f)、[L68 规则](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=bc183c38-be90-47e5-976f-29019c412a08)。

### 消息关系与视频 6 张

[L1 消息](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=0a889a1a-ecf6-4bfa-8676-cf32465d2ee3)、[L2 他人资料卡](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=88e4746a-78a7-4846-b0f9-fe56a6b87e87)、[L19 视频通话](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=651b554f-a492-4781-8f1f-0fcd561456a0)、[L26 1对1 聊天](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=8f8d99c3-8908-4b48-9fc5-bedfd30be478)、[L27 他人资料卡](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=839aa14b-735b-4150-9a2a-381ae123cada)、[L28 他人资料卡](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=53ae8d79-0543-4ef0-91a1-6eb193a160e5)。

### 个人中心与设置 12 张

[L3 意见反馈](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=eef527ff-d903-4b2b-81f1-6040d616452f)、[L4 意见反馈](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=0b17b171-6a81-4a9b-86e1-9ec2d186158e)、[L5 消息通知](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=c715e2db-4725-4884-a0e5-23da98090ca7)、[L6 设置](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=1ce89367-2531-47a2-b78f-e8248f248391)、[L7 删除账户](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=2028aefd-b21b-4d07-a309-2c72cc574937)、[L8 编辑资料](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=c9a9b81d-3525-400a-8326-acbe599e7ac6)、[L20 User Agreement](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=bb03a943-7712-4237-80fc-a5c8ca501787)、[L21 Privacy Policy](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=0fab7eb6-471c-42c3-9376-0fdf12e77848)、[L22 黑名单](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=2ed797cd-a43d-490d-8ed2-c10cb8906c2d)、[L23 钱包](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=4a705876-b816-4d13-a201-3521e335b78e)、[L24 退出](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=d3430510-6fce-4f34-a62c-7dbb343097a8)、[L84 个人主页](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=c0ff9518-40d9-4084-971f-3b6b20e62587)。

### 举报与拉黑 3 张

[L47 提交成功](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=c9812a77-5f5d-494d-9288-6c0dd56f7690)、[L48 举报拉黑](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=bdf1b53e-75d4-4746-9376-6e0ebc1c6760)、[L85 举报](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=0deef289-49ec-4868-ad47-d164944ef6b8)。

### 独立背景素材 2 张

[L16 首页背景](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=f41247a0-d38d-492a-bcca-abbbe97929f1)、[L25 资料背景切图](https://lanhuapp.com/web/#/item/project/detailDetach?pid=156b8d7a-dafb-466b-aa77-fbdba6b7cda7&tid=8c379c32-0bd6-44ae-ab3b-cfb09ffccdbf&image_id=780d9451-f597-4cb3-8ca5-7082d638c11b)。

## 10 后续开发使用方式

每次开始一个阶段，先阅读 AGENTS.md、本计划对应业务段及 WEMUA_PRODUCT_RULES.md，再打开该模块的准确蓝湖 ID 获取标注和素材。按“公共组件 → 数据与状态 → 页面 → 返回与异常分支 → 视觉对照 → 该阶段验收脚本”的顺序完成。

最初规划轮次仅完善文档；当前代码与运行时验证进度见 P1 节及对应验收记录。各未实施业务仍不宣称完成，不接入未授权外部服务。既有流程画布作为初次设计阅读概览，新增规则以本计划和业务规则 v1 为准。


**2026-11-11 P3-A子项：** Vue文字/单话题/二选项投票、账号主草稿、原子发布及成功回执与本人动态承接已实现，详见 [独立验收](WEMUA_P3A_PUBLISHING_VERIFICATION.md)。四宽度英泰、失败/幂等、双机冷启动与A/B分别留证；新增可选schema1私有发布字典，保留旧账号与既有业务数据。仅关闭有证据的本批子项，照片P3-B、录音P3-C及完整P3、H2、P1/P2/P4不提前标完成。

### P3-B照片分项进度（2026-11-11）

Vue照片选择编排/预览/顺序/移除/草稿/发布与统一Bridge最小系统选图能力已实施，详见[验收](WEMUA_P3B_PHOTOS_VERIFICATION.md)。双机Release及平台/WebKit证据分批登记；实体相机权限与拍摄、素材参数和完整阶段仍未验。下一子项为P3-C（L59/L69/L77/L78/L79共用录音状态），不把L78误作独立发布页。

### P3-C Vue语音分项进度（2026-11-12）

共用Vue录音/试听、实际离线变声选用、私有候选与主发布草稿、互斥和幂等语音发布已接通，详见[实现](verification/p3c-voice/VUE_IMPLEMENTATION.md)及[验收](verification/p3c-voice/vue/README.md)。WebKit定向90项、双机各48项平台与生产Vue/实际Bridge/文件集成通过；录音驱动属于夹具。实际Release已验证无输入重试、系统拒绝及英泰返回，原账号/媒体保留。宿主无输入设备，真实讲话/60秒/实际中断及冷恢复后试听仍未通过；用户暂不登录蓝湖、暂不使用实体机的决定有效。仅关闭有证据的语音子项，完整P3-C/H3/H2不标完成；独立社交安全业务可按既定规则后续推进。


### 社交安全依赖分项（2026-11-12）

**同日UI后续优先：** 动态/回复真实作者菜单→原因/可选拉黑→本地原子保存→实际回执→返回来源，以及Settings→真实黑名单→取消/确认解除均已接通。冷启动按独立reportID读取已保存回执。详见[安全UI验收](verification/social-safety/ui/README.md)。471项完整Web与最终45项范围分别报告；双机实际英语键盘/冷恢复/泰语解除通过，不冒称真实泰语举报键盘或完整A/B页面矩阵已验。L7删除、用户资料/消息上下文、L24原稿与全部阶段仍未完成；下文“UI待接”为历史基础批次安排。

举报/拉黑/解除拉黑的Vue校验、原子幂等、双向内容限制与当前账号私有存储已实施，未开放产品入口；详见[分项验收](verification/social-safety/foundation/README.md)。定向WebKit72项、双机各51项平台测试与Release分项回归独立记录，不累计重跑数。Settings退出确认另修同名控件隔离、失败反馈、等宽触摸按钮与紫色焦点。未增加原生业务方法、Web数据库或后端，旧账号/媒体及schema1保留。

下一子项为L48/L85/L47/L22与L6必要入口：真实举报上下文、原因/可选拉黑、保存回执、黑名单解除与返回恢复；根页面弹窗及外层Tab隔离须补查。L7密码确认、可恢复账号删除与媒体清理随后独立实施。聊天/通话限制在对应业务接同一限制，当前不称已验。原素材/完整Schema、实际录音、实体设备及完整H2/H3/P4/P6仍保持未完成。


### L7 事务依赖进度（2026-11-12）

Vue唯一归属清单、纯函数清理计划和同Bridge的受保护删除事务已实现；原生负责当前密码证明、CAS、其他账号私有引用、旧迁移备份及文件清理恢复，未恢复原生产品业务服务。定向Web74项、双机各63项原生测试见[事务验收](verification/account-removal/platform/README.md)。删除后不会自动进入另一账号的注册进度，数据仍保留在该账号私有草稿。当前Settings删除入口继续明确未开放。下一子项接BusinessRuntime删除/继续/确认、bootstrap与Snapshot恢复，再做L7说明与密码最终确认、真实专用QA账号删除及英泰设备验收；未完成前不标L7/P6/H3完成。

### L7 Vue与实际账号后续（2026-11-12）

已接Settings→L7四块说明/两个入口→当前密码最终确认→清理/重试→完成回执→欢迎。冷启动优先任务，不承接部分删除账号；只有全部清理落盘才能显示完成，已提交停止等待后先对账。专用双机A/B/C实际验证照片草稿、错误/取消、泰语删除、完成冷恢复、旧账号不存在、其他账号保留及同邮箱新ID/四头像/0收藏。原3/5账号删除后仍3/5，重注册后4/6，新增是刻意保留的QA账号。[验收](verification/account-removal/ui/README.md)登记完整508项和最终范围37项的不同源码/测试范围；旧“入口未开放”为上一批历史。

当前功能分项已实现，完整软件键盘仍未通过：两台密码截图仅工具栏/空白键区，不能用keyboard frame断言冒充完整按键。字体/渐变完整标注、17.0、辅助功能、实体机及未来模型清理均保留。先补实际键盘收尾，再继续既定业务，不关闭完整L7/P6/H3/H2或项目。

**实际键盘后续：** SE强按键交互通过但渲染矩阵未证实，Max专项因屏外键盘失败，零用例批次不计。产品代码未改、账号与媒体保持；Mac锁屏的桌面核查等待手动解锁，详见[本批核查](verification/account-removal/keyboard/README.md)。该条件只阻塞相关设备视觉项，其他满足依赖的业务继续；下一范围先核对P4-A房间文字讨论的原稿、显式加入/发送边界与同一删除归属清单，不提前关闭阶段。


**2026-11-12 P4-A 依赖批次：** 房间文字服务、独立演示消息、私有草稿/已读、首次发送确认、加入与消息原子落盘、拉黑折叠及账号删除归属已实现；原生只补充当前账号写权限和私有投影。产品房间页面仍为只读承接，尚未接通发送与消息摘要；不能将服务测试计作产品交互通过。L53/L74 原图、回退图层与13个独立PNG已取得，完整Schema及精确参数继续保留缺口。详见[依赖验收](verification/p4a-room-chat/README.md)。后续接Vue共用文字讨论容器并实际验收，不关闭完整P4/H3/H2。

**2026-11-12 P4-A文字页面后续：** 同L53/L74 Vue容器、独立草稿、确认加入/原子发送、可见已读、L1真实房间摘要与作者安全目标已接通；不增加原生业务方法。首页横向动态区方向仲裁及小可用高度失败反馈遮挡已修正。最终完整Web541项、大屏完整链路1/1、SE发送分段及补验2/2、双机聚焦各1/1，147产物与已装Release一致，账号4/6及原媒体12/8保持，详见[UI验收](verification/p4a-room-chat/ui/README.md)。每台仅一次QA确认加入/发送，其他账号仅只读公开消息、看不到私有草稿或摘要；原失败批次保留。SE房间矩阵现可见，Max仍只有工具栏，不关闭旧键盘问题或完整P4/H3/H2。后续按既定P4分批接媒体、表情、位置、私信/通话；先扩同一公开授权、GC与删除归属再开放入口，不接真实通信。

### 2026-11-13 P4-B照片前置进度

L72是同房间的单图消息状态，L73是系统照片权限参考，不新增独立Vue权限弹窗。单图候选/确认发送服务及原生资源边界已实现，产品Photos/Camera入口和照片查看仍待下一子批接通；流程为保存私有操作→系统选择→恢复/校验候选→明确确认发送（首次加入一并确认）→同一roomID消息/摘要更新。取消不动文字草稿/成员，保存失败保留同操作重试。补充规则为实现决策，非蓝湖隐藏业务事实；详见[依赖验收](verification/p4b-room-photos/README.md)。

### 2026-11-13 P4-B照片页面承接

本轮将上一批服务接入Vue产品页面：同房间加号→系统Photos/Camera→私有候选→保留/丢弃/恢复→明确加入与发送→真实照片消息/摘要→查看与关闭。文字草稿保持原文，UI没有画L73权限弹窗；相机实际能力未以模拟器不可用替代实体通过。验收与分批失败/补验见[UI记录](verification/p4b-room-photos/ui/README.md)，不提前关闭完整P4。
