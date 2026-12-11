# P4-C 房间表情：实施与验证检查点

**同日后续已完成确认恢复补验及弹层修正：** 最新8项业务操作、8阶段审计、2项视觉专项和38/14项Web范围记录见[recovery/README.md](recovery/README.md)，最终截图见[补验截图](recovery/SCREENSHOTS.md)。当前两台账号仍4/6，消息均为18，新增仅本轮QA A的明确加入/1条Wink/保留文字草稿；原有数据和媒体保留。下方16→17及“前批”计数为历史证据，当前产物/数据以[最新审计](recovery/bundle-data-check.json)为准。

2026-11-13，沿既定 P4 计划推进 L52/L75。本批记录已取得的实际双机证据及剩余门槛，不标完整 P4/H3/H2 或项目完成。

## 设计与资源依据

- 当前目录共86稿，本批重新取得 L52「表情」版本2、L75「表情动画-全屏（找我）」版本1的原始750×1624 PNG；逻辑参考375×812。原图、切图清单和回退图层见 [design](design/)。完整DDS Schema仍因登录权限失败不可读；用户已选择暂不登录，不反复要求登录。
- L52独立清单17项，去重后包含12个88×88表情单元、返回/更多、一个嵌套独立图。按坐标排序为4列3行：x4/97/190/283，y522/615/708，间隔5。直接使用真实本地单元PNG，原生控件/文字及房间内容仍由Vue渲染，不使用整页图片。
- 用户提供的`表情资源/1号`至`12号`各有H.264 MP4和VAP配置。稳定ID采用`weather-expression-01`至`12`；文件序号对应L52行优先顺序，依据可见形象/状态核对，不把编号或双语辅助名称说成蓝湖原命名。动画中的表情变化与静态稿不完全同帧。
- 每帧1136×1344，RGB `[0,0,750,1334]`，alpha `[754,0,375,667]`。Vue单视频+WebGL按真实矩形合成，保留750×1334输出比例；不直接显示带RGB/alpha分区的原视频。没有新播放器SDK、HTTP服务、Blob生产放行或第二Bridge。
- 原时长4.8/7.5/2.25/2.25/2.25/2.15/7.1/3.25/1.35/4.6/2.35/1.75秒，播放一次，结束回会话。Reduce Motion显示原始SVG中内嵌的前景PNG，不解码播放；重播只打开播放器。12个前景PNG从image节点原样提取，消除了放大单元3%底板；没有重画、颜色或透明度阈值处理，可用`h5/scripts/extract-expression-posters.py`离线复现。
- 尚存视觉差异：L52底部按真实Safe Area上移，内容高度随设备/长文及实际消息变化；L75完整动画图层未取得独立切图/运动标注，当前动画保持源文件比例并在可用区居中，主体大小/位置及静态帧与原稿尚不能称精确一致。关闭按钮沿用已有本地切图，必要失败/保留/确认状态沿用现有组件。字体精确版本、完整渐变参数等旧缺口保留。

- 进一步修正：L52面板原稿顶部9pt、底部16pt；旧实现额外沿用输入栏14pt留白。当前表情模式单独按max(真实Safe Area,16pt)布局，375×812且16pt原稿底边条件下三行y522/615/708逐一断言通过；现代34pt安全区则三行整体向上18pt，未缩小或拉伸图标。位置修订版完整595项通过；随后将面板背景延伸至全屏宽度、网格仍保留4pt边距，最终22项专项再次通过（含面板x0/宽375/y513断言）。

## 本地业务边界

- 唯一BusinessRuntime拥有select/send/discard、候选私有归属、首次加入确认、UUID提交去重。JSON仍schema1、原文件；新增可选`expressionSelections`与`kind=expression/emojiID`消息，不改变旧文字/照片格式。
- 已加入房间：轻点单元先保存候选，再发送；未加入：明确确认后将成员与消息一次保存。选择、失败或保留不自动加入。只有写入成功才播放。重播不调用发送，不新增消息/扣费；房间原有的可见已读和导航位置保存照常，不把这些记录称为消息重发。
- 候选与文字/照片草稿分开；保留/关闭不丢输入，冷启动可从“Continue your expression”继续。明确丢弃才移除候选。提交结果不确定必须bootstrap核对，不凭动画或按钮禁用当作成功。
- NativeStore只扩展公开消息字段白名单/账号写权限，不复制表情目录或发送业务。原生容器仅开启必要inline media；同14项Bridge、同资源scheme，不增加原生业务方法。
- 拉黑仍折叠整个消息且不输出emojiID，公开消息和个人候选分开。既有账号删除归属清单已覆盖同房间消息/私有记录，未另加删除规则副本。

## 已取得及待补证据

- 面板位置修订版完整WebKit **595/595** 通过，0跳过、0重试、0失败；日志与结果见 [latest-full-tests.log](latest-full-tests.log)、[latest-full-results.json](latest-full-results.json)。含320/375/390/430英泰、5项真实BusinessRuntime业务验收、14项表情UI/真实视频/失败恢复/系统偏好模拟切换，以及3项触摸捕获异常专项。前批588/591/594及专项记录保留为历史，不把分次通过相加为独立用例总数。
- 真实WKWebView探针使用生产CSP、实际wemua-app资源handler与默认手势策略；双机12套均解码、合成透明/彩色像素、时间推进、ended与释放通过。最终串行Native平台双机各 **84/84** 通过（含新增只读偏好与临时库布局诊断），见native/closeout-se-platform-summary.json与closeout-max-platform-summary.json；诊断程序点击不能当作实际手指交互。SE并行批次83/84、首片playFailed的原失败保留于native/platform-centralized-se-summary.json，不把该批改写为成功；串行批次使用同一生产播放器。原始12套解码结果见composition-se-closeout.json与composition-max-closeout.json。
- 上一批Release已加入账号A每台只发送1条表情消息，英泰网格/消息/重播/冷恢复与账号B公开访问各1项通过；B没有因此加入房间。**未加入确认与候选冷恢复已由后续recovery双机实际补验承接，不能再视为仅有Web证据。** 不重跑一次性发送验收来制造更多消息。
- 后续修复L75继承底对齐、Canvas普通流影响居中和静态前景图层问题；Canvas绝对定位在底层、原始前景与关闭/失败控件分别置于明确图层。PNG失败有明确反馈/重试；GPU失败使用新画布，不能复用已经释放的上下文。相同尺寸截图索引见 [SCREENSHOTS.md](SCREENSHOTS.md)。
- 共用TouchButton保留pointerdown/move/up/cancel/lostpointercapture全流程、移出/移动取消、防忙碌重复操作和辅助功能click；增加系统无法取得capture时的窗口追踪以及不同pointer的延迟取消隔离。第一次移除capture前置检查导致“主动释放捕获后不得激活”的既有测试失败，已纠正为“实际取得过捕获则仍须保持”；原失败日志保留在 [touch-before-cancel-fix.log](touch-before-cancel-fix.log)，完整595项和最终22项为修正后的结果。
- 原生测试前批出现欢迎入口不跳转、同一进程切换系统偏好后仍静态、短片播放结束前来不及点Close等失败，均保留原批记录。系统设置与普通/减弱动态产品验收拆为独立进程，关闭采用即时真实触摸，不延长源片。运行中系统偏好实时更新仍未关闭，不增加原生偏好副本绕过验证。
- 新增认证/注册入口反复进入、实际登录、搜索聚焦/取消和英泰未开放附件说明的产品回归。首次Max在Home触摸后停于Conversation starters提示，尚未执行搜索；保留录屏与AX。测试助手改为在核实控件后固定屏幕坐标，再执行真实触摸，避免coordinate调用重解析目标；同一产品版本的双机认证/搜索/英泰提示回归各1项通过。此流程不提交注册、不新增账号或消息。双机见native/touch-static-se-summary.json与touch-static-max-summary.json。
- SE最新静态补验首批未打开播放器，录像约40秒出现系统面板、之后仍为房间；结果与AX见native/closeout-se-reduced-first-summary.json和同名目录。表情重播助手仍使用控件相对坐标，已与其他入口统一为固定屏幕坐标后触摸；产品播放器与触摸规则未因该批失败改写。屏幕坐标修订后的SE静态/网格补验已通过（native/resume-se-reduced-summary.json）；Max静态/网格补验也通过（native/resume-max-reduced-summary.json），且明确等待3秒后验证原始前景PNG与Close仍在，超过本次2.15秒源片时长。不能以普通播放通过推断静态通过。
- H5生产构建、资源校验、sync:ios与Release编译通过；完整包195文件（资源校验器报告194个payload）。已装产物及用户数据检查以 [bundle-check.json](bundle-check.json)、[data-check.json](data-check.json) 的最终时间/哈希为准，不凭构建日志推断已装版本。
- 既有Max完整软件键盘、实体机/iOS17.0、真实泰语IME/VoiceOver仍未验；用户已明确暂不使用实体机、暂不登录蓝湖。完整DDS/精确L75层参数、字体版本和渐变缺口继续保留，不关闭整个P4/H3/H2。

## 前批交付核对（确认恢复补验前）

**编译：通过。** 最终`npm run build`包含类型检查、资源校验；`sync:ios`及iOS Release/QA测试构建通过，见production-build.log、ios-release-build.log。位置修订版全量595项、最终背景边缘修订后22项均0失败/0跳过/0重试；分别见两个结果文件，不把22项说成又一次全量。

**交互：分项通过。** 双机平台84/84；真实系统设置与产品分进程的8个检查均通过（4个Settings、4个普通/静态产品案例），见[native/motion-closeout-runs.json](native/motion-closeout-runs.json)。两台认证/注册入口/搜索/英泰提示专项各1/1；此前一次性已加入账号发送、英泰、重启、B公开访问证据保留。该批尚未覆盖的未加入确认/候选冷恢复现已由后续recovery实际补验取得证据。

**视觉：已核对所列状态，部分参数未闭合。** L52原始独立切图、4列/3行、375pt锚点、背景全宽和Safe Area修订有截图与断言；SE及Max最终网格/静态前景、普通播放/返回均留图。L75精确运动/主体比例、完整DDS、字体版本/渐变仍缺，不称精确还原。各尺寸/各状态截图及历史失败见[SCREENSHOTS.md](SCREENSHOTS.md)。

**数据与产物：通过。** `bundle-check.json`确认195个文件在dist、同步目录、Release及两台已装App相同，主可执行文件也相同。`data-check.json`逐项核对：账号保持4/6、原16条消息逐条保留，每台仅新增1条A账号确认的Sleepy表情；原媒体文件14/10逐字节不变，其他账号私有数据、成员、天气、资料、收藏、钱包、EULA均保留。A原文字草稿未丢，只增加该消息的已读记录/空候选表和正常导航状态。最终正常退出、EN、系统Reduce Motion开启；未清除或改写其他设备/账号数据。

文件与职责见[CHANGES.md](CHANGES.md)，前批源文件哈希见source-hashes.json，最新补验源文件哈希见recovery/source-hashes.json。没有自动提交、重置或删除工作区其他改动。

未加入/私有候选的实际iOS补验现已完成对应范围；下一可执行P4-D只已完成[位置前置核对](../p4d-location/PREFLIGHT.md)，地图/系统定位/位置消息尚未实现，不能因为能点入口或本地演示就称定位成功。继续沿原计划分批推进，不关闭整个P4/H3/H2或项目。

## 复验入口

在`h5`执行`npm run build`、`npm run sync:ios`、`npm test -- --workers=1`。原生平台用`WemuaAuthQA` Debug测试；产品运行`WemuanoneBed` Release。UI xctestrun必须同时绑定Release的UITargetAppPath和DependentProductPaths，并移除StoreTests依赖，避免实际安装Debug而误称Release。

只用专用SE `7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F`、Max `6238E15B-1AA1-4A31-8981-C743DD1F2791`；不卸载、擦除、改系统时间或触碰其他设备。test27是仅一次发送验收，已有消息后不可重跑；test28只读重播。测试结束恢复EN、正常退出、Reduce Motion开启。
