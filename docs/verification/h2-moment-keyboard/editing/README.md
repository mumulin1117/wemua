# H2 输入、草稿与编辑菜单续做

**最终补验（2026-11-12）：** [最新说明](../resumed-final-max/README.md)与[前后截图](../resumed-final-max/SCREENSHOTS.md)已补齐Max四种英泰文字/投票冷启动完整键盘：普通零暂停流程1/1通过，原始截图逐张核对。当前产品源码与401项回归相同，双机115文件一致。此子项已关闭，旧锁屏审计为历史；完整H2和设计/实体设备缺口保留。以下按批次保留，旧“仍需解锁”不代表当前状态。

日期：2026-11-11—2026-11-12。仅 L10/L17/L18 与共用回复输入、导航离开时保存；未扩展发布、聊天、抽卡或内购。此前 [scoped-recheck](../scoped-recheck/README.md) 保留为历史批次，本批有新的 Vue 修正。

## 原因与实现

1. 蓝湖 L18 回退标注明确给出输入 x57、244×47、字11、背景rgba(34,34,45,1)、占位rgba(165,166,185,1)、阴影0/8/20/rgba(0,0,0,0.3)。本批直接使用这些参数，375宽度下对齐位置与尺寸，其余宽度保留相同边距并弹性伸缩。语音按钮使用32px布局槽但真实按钮44px宽，以负外边距扩展触摸范围；没有用伪元素代替实际按钮或缩小命中范围。原图、标注与切图来源沿用上批已重新核对的86稿目录；不因已有明确数值还缺完整Schema而继续保留46/47差异。字体版本、其他渐变参数和L17独立切图缺口继续登记。
2. 新测试实证：第一笔草稿写入被暂缓时继续输入并返回，英泰均只恢复到`WemuaSky2`而非最后的`WemuaSky3`。原页面本地Promise链在卸载后跳过后续保存。现在每次输入立即进入唯一BusinessRuntime队列，继续由它执行账号检查、CAS和原子提交；页面只停止离页后的本地提示，不丢弃已输入的保存意图。
3. 导航离开先等待最后草稿；保存失败时保留原页和输入，下一次离开会重试，成功后才提交导航。导航期间输入/发送/语音入口禁用，取消仍走既有Task逻辑。没有增加持久化字段、Web数据库或原生业务；发送幂等及稳定postID/userID不改。
4. 英泰界面使用真实系统编辑菜单：在实际文字上双击选字→Copy→清空→在插入点唤出Paste→粘贴值断言→清空并冷启动恢复。没有JS剪贴板替身、原生Clipboard Bridge或新权限。探针文案来自H5测试夹具，不进入生产包。
5. 保存失败时，原先详情和导航同时报错；进一步命中检查证实导航错误浮层挡住输入/发送，虽然它们的frame仍在视口内。现在草稿失败由原页提示并阻止返回，不再生成重复导航错误；详情中的导航busy/取消/对账反馈进入正常flex布局，正文和反馈文字可以滚动，编辑器与取消/重试保留实际命中区域。其他Tab的导航提示规则不变，不删除提示组件。

6. 草稿保存的异常保留既有BridgeError分类及uncertain标志；不能把“可能已经写入、回执丢失”降成普通失败。英泰故障注入先证实缺少Retry入口，再验证读取对账前不重放写入、输入保留。发送在等待中的草稿失败后仍能独立成功，成功后清理旧失败反馈，只产生一条回复。
7. 新增375×812、Safe Area 44/34的基准检查，修正前L18输入y711而标注y722。详情继承的公共页面底留白与回复栏padding叠加；现限定详情底部为safe-bottom+9，回复栏不再重复加底padding，发送按标注对齐y724、44×44，原切图按18×18显示。英泰三类详情6项基准均通过。没有改导航行为、原生键盘高度或Auth页面留白，其他宽度继续伸缩。

## 当前源码验证

- **最新iOS补验：** [显示唤醒Max批次](awake-max/summary.json)1/1通过，英泰普通输入完整软件键盘已实际查看；[可选检查窗口批次](manual-cold/README.md)又独立1/1通过，但四个冷启动点即使等待30秒仍只有工具栏。主机菜单曾短暂可操作，检查窗口中再次锁屏，未执行键盘切换。新增的仅是UITest可选等待（默认0、最多30秒），测试Runner重新构建通过，产品代码不变。两批新增8条Max QA回复，旧数据保留。完整H2及冷启动键盘视觉门槛继续开放。
- **最新完整WebKit回归：** [awake-verified-run](awake-verified-run/web/results.json)为401/401通过、无跳过、无重试；[逐ID覆盖](awake-verified-run/coverage.json)与完整清单401个ID完全相同，无遗漏/重复/额外项，产品源码指纹未变。执行时用macOS自带caffeinate持有临时显示唤醒断言，实测断言覆盖整个单worker测试过程，结束后已释放；未改持久系统偏好。该条件下通过一次不证明已确立此前坐标故障根因。
- 此前[八个独立串行分片](serial-shards/coverage.json)为266通过/4失败/131未运行；401个ID选择完整但未全部执行通过，不将其合并成全绿。第五/六片失焦，第七/八片点击超时（trace有HTML拦截），均保留。显示唤醒试验首次准备时未正确验证断言，未启动测试，原记录在`awake-assertion-unverified`，不计作产品失败。
- **续做重测：** 同一源码的[五视口输入前置](resume-input-preflight.json)10/10通过，随后[原手势与公共交互](resume-gesture/results.json)42/42通过（38项详情、4项此前失败的公共交互）。本次使用单worker，未降低断言、偏移产品坐标或替换触摸。此前失败保持原结果；驱动根因未确立，不将一次恢复描述成环境永久修复。以下失败条目按批次理解，已经有本次独立通过证据。
- **完整回归未通过：** 随后同一产物执行401项单worker回归，[结果](resume-full/results.json)为224通过/1失败/176未运行；max-failures=1在公共指针测试停止。该测试trace显示HTML拦截点击，不能将42项独立通过扩展为完整回归通过。单worker仍复现，不能断言并发就是根因。
- **前置探针补强：** 原探针只按目标尺寸创建页面，遗漏测试中的建页后缩放及底部触点。现覆盖两种建页方式、五视口、上/下触点与headless/headed共40组；[独立空白HTML](resize-input-preflight.json)40组均偏移，失败退出1，语法检查通过。没有Vue、Bridge或产品样式参与，不能为此修改产品命中坐标。扩大覆盖不等于已定位系统根因。
- 此次只修改上述测试诊断脚本及记录，产品源码/构建未变，没有新增iOS运行截图；[当前源码指纹](resume-source-hashes.json)与[检查点](resume-checkpoint.json)确认两台数据文件字节未变。上一轮生产构建、双机4/4及原始截图仍属于同一产品版本，未重新计数。
- [baseline-final-web/results.json](baseline-final-web/results.json) 60/60：24四宽度英泰三类详情布局、6蓝湖基准、16跨页详情状态、12草稿/失败/取消/不确定结果/清理行为、2既有业务和账号隔离。此批是定向检查，缩短Web视口不等于系统键盘。
- 构建：[production](baseline-production-build.log)、[sync](baseline-sync-ios.log)、[Debug](baseline-debug-build.log)、[Release](baseline-release-build.log)已通过。当前源码指纹见[baseline-source-hashes.json](baseline-source-hashes.json)。设备及完整手势批次完成后单独登记，不沿用之前源码的通过结果。
- 独立[单次输入前置](final-input-preflight.json)曾通过，但恢复不稳定。随后[多视口空白HTML](context-input-preflight.json)在headless/headed均再次偏移，不再将单次通过视为解除阻塞。脚本扩展至五种viewport，退出码保留失败语义；首次调用参数错误单独留在[日志](preflight-invocation-error.log)，不计作产品或驱动失败。
- [当前跨页面回归](current-crosspage/results.json)为202通过/4失败：200组英泰四宽度页面布局、Bridge缺失保护和输入选择样式通过；四项鼠标驱动交互失败。认证/注册/搜索/Settings的布局已查，完整触摸回归不能称全部通过。
- [原详情手势专项](current-gesture/results.json)首项拖动后焦点断言失败，按max-failures=1停止，余37项未运行；同批独立HTML复现坐标异常。原断言未降低，失败/未运行不计通过，需修复主机输入环境后重跑。
- 当前Release在SE3/iOS17.5与17 Pro Max/iOS26.5各4/4通过，见[SE summary](se-baseline-summary.json)、[Max summary](max-baseline-summary.json)和相应`*-baseline-tests.log`。覆盖英泰文字/投票、滚动/收起/再聚焦/冷恢复/发送/返回、照片键盘/查看器、实际系统Copy/Paste和快速返回/清空冷恢复。原生系统Reduce Motion[读回](system-motion.json)均为1。
- [截图](SCREENSHOTS.md)已实际查看：SE完整键盘和冷聚焦正常；Max英泰系统Paste有完整按键且控件可见，但普通聚焦及冷启动仍只有工具栏。这两种状态分开报告，不将Paste证明扩展为冷启动完整键盘已验。
- [包对照](installed-bundle-check.json)：dist、同步目录、Debug、Release及双机安装的115文件一致，安装可执行文件与Release相同。[资源](asset-integrity.json)103项原图/字体字节未变，QA探针不在生产包。原生产品源码无变化。
- [数据对照](data-integrity.json)：两台各新增20条实际QA回复（多轮真实发送），旧回复/帖子、账号含凭证、天气、Mind、目录、主发布草稿及其他账号回复草稿保持不变；QA账号空回复草稿新增一个条目。没有迁移schema或清空安装。[重跑步骤](RETEST.md)与[机器结果](results.json)区分每批证据，不跨批累计。

## 验证批次及边界

- 首轮28项WebKit测试为2通过/26失败。事件轨迹及独立空白HTML证明鼠标注入坐标错误：请求(80,90)，headless实际约(-1164,1211)，headed亦有偏移。该空白HTML没有Wemua样式、Vue或Bridge，不据这批失败宣称App布局回归，也不将失败改写为通过。
- 新增 `npm run test:input-preflight`，独立核对CSS视口坐标，失败退出1；不偏移生产命中坐标、不降低原手势断言。此前preflight失败，见 [input-preflight.json](input-preflight.json) / [独立对照](coordinate-probe.json)。[Playwright Mouse文档](https://playwright.dev/docs/api/class-mouse)说明其坐标应为主框架CSS视口坐标；这里只据本机实测确定驱动异常，不断言已找到系统根因。
- 原综合键盘/手势用例仍保留，连同新增逻辑检查现38项。新增独立布局专项，明确只验证渲染/几何与缩短视口，不将其称为真实触摸或系统键盘。布局fixture的登录入口使用支持的键盘导航；鼠标/触摸仍按独立门槛验收。
- `rapid-leave-before`英泰2/2失败是实际草稿丢最后输入的证据，与鼠标异常无关；对应测试只用键盘导航及测试专用低层I/O暂停。修正后4项通过，再补失败离开保护后6项通过。
- `component-web`48项及`final-web`48项为先前源码批次。进一步命中检查`failure-hit-check`英泰2/2失败，实际截图显示重复浮层挡住编辑器；日志/截图/trace保留，原reporter JSON因一次复制路径错误未单独留存，不以其他批次结果冒充。
- 中间源码 [navigation-layout-web/results.json](navigation-layout-web/results.json) 为50/50：24组四宽度×英泰×三类详情精确输入与安全区布局、16组详情跨页布局、8项草稿/失败/取消/清理行为、2项既有业务与A/B隔离。命中检查使用DOM实际最上层元素，补足“frame在屏幕内但被遮挡”的盲点；不等同于系统触摸测试。真实触摸、系统键盘和磁盘落盘另由设备批次证明。先前200项跨页面布局通过，属于最终回复横向位置调整前的批次，不与50项相加；受影响详情已在50项中重查。
- 原生编辑菜单首轮双机均因长按空白中心未取得Copy而失败；改为实际文字双击后Copy可用。SE第二轮因未在插入点唤出Paste失败，改为插入点轻点后英泰完整流程通过。失败日志、截图与xcresult均保留。错误UUID的调用在设备启动前中止，不计为测试。
- 47px输入的中间源码双机详情通过，SE系统编辑1/1、Max详情+编辑3/3；这些记录不冒充最终草稿保护与横向指标调整后的设备结果。最终设备批次单独记录。
- `component`设备批次SE为3通过/1失败、Max为2通过/2失败。test12第一次快速返回/冷启动已取回探针，清空部分失败；原测试假设冷恢复后的单击会把光标放末尾，未先确认清空动作。现在使用实际选字/Select All并明确断言已清空，再检查保存与冷启动。独立`return`重跑SE的test12及Max的test06/test12通过，不能把原批次改写为4/4。
- Max `component`照片在关闭查看器后的一次Back未返回。视频末帧仍是详情且无可见保存错误，实际合成触点为(31,88)；根因未确立。测试增加查看器关闭及Back可操作的明确等待、返回前截图及失败AX诊断，独立重跑通过；不将重跑成功描述成已找到并修复生产根因。见 [未修改的视频末帧](max-return-failure-frame.png) / [来源](max-return-frame-provenance.json)。

生产构建、114项本地资源校验、sync:ios、Debug/Release及各阶段结果均保留在本目录。原生产品源码、唯一Bridge及schema1不改。仅两台专用设备保留安装升级，未卸载或清理其他设备。私有开始快照在 `/tmp/wemua-h2-editing-before`，凭证不进入仓库报告。

## 剩余门槛

Max英泰文字/投票冷启动完整按键已由[最终零暂停流程](../resumed-final-max/README.md)证明，旧锁屏审计已标为历史并链接解除证据。完整DDS Schema、精确字体/渐变、L17独立切图、实体iPhone及iOS17.0继续待验；早前Max照片Back及主机坐标异常根因未确立。仅关闭本轮有证据的详情子项，不标整个H2完成。
