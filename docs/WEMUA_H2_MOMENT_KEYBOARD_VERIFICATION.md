# H2 动态详情键盘、安全区与焦点收尾

**用户决定（2026-11-12，当前基线）：** 用户选择“暂不登录，保留素材缺口”和“暂不使用实体机”。因此蓝湖登录与QA手机指定不再是等待用户回复的当前执行阻塞，保留为延期/未验证事项，不再自动轮询或重复索取。后续授权范围内沿用现有可追溯本地资源和专用SE/Pro Max模拟器；不得编造缺失标注，不将延期写成精确还原、真机或iOS17.0已验。L10/L17/L18键盘/安全区/焦点的已有通过证据保持有效，整个H2/项目不提前标完成。本次仅更新记录，未修改代码、未新增运行时验证。下方登录/设备等待描述为此前批次。

**设计与设备补核（2026-11-12）：** 已按编号正确补核L17的49层、L18的56层回退标注，三稿原PNG未变，回复栏关键参数与已验实现一致。独立L17切图接口仍错返L10，Chrome确切详情提示重新登录，完整Schema/字体版本/渐变缺口保留。真机SDK的未签名arm64 Release编译通过且115个H5文件一致；当前连接的两台实体iPhone尚未被指定为专用QA，未安装或运行。见[补核记录](verification/h2-moment-keyboard/design-refresh/README.md)。本次未改代码、未新增运行时通过项；上一轮完整键盘门槛保持已验，整个H2仍不提前关闭。

**最终补验（2026-11-12 11:16）：** 本轮L10/L17/L18详情安全区、主题焦点、草稿/失败保护与完整键盘证据子项已闭环。Pro Max英泰文字/投票四种冷启动状态在检查窗口0秒、无人工键盘干预的实际Release流程中1/1通过，已逐张查看完整按键，标题/返回与输入/发送均可见；SE同产品版本证据继续有效。当前401项完整WebKit回归通过，生产/资源/sync/Debug/Release与115文件一致性已核对。见[最终说明](verification/h2-moment-keyboard/resumed-final-max/README.md)、[前后截图](verification/h2-moment-keyboard/resumed-final-max/SCREENSHOTS.md)。本次仅UITest可选等待上限30→60秒，默认仍0，产品源码未再改；Max本次三批新增12条QA回复、旧数据保留。旧锁屏阻塞已解除；以下为历史批次，不能据旧文字继续认为冷键盘待验。完整H2、精确字体/渐变/Schema/L17切图、实体iPhone及iOS17.0仍未关闭。

**最新验收与交接（2026-11-12）：** 当前产品在经过验证的临时显示唤醒条件下，单进程完整WebKit回归401/401通过、无跳过/重试，测试ID与完整清单一致。随后Max两批实际Release流程各1/1通过（同一用例重跑，不相加）；普通英泰完整键盘已核实，四个冷启动状态在30秒可选检查窗口后仍只有工具栏。主机曾短暂可操作菜单，窗口内再次锁屏且自动解锁失败，不能关闭冷启动完整键盘门槛。

本轮产品源码未改，仅给UITest增加默认0、上限30秒的检查窗口；Runner重新构建通过。115文件及双机Release可执行文件仍一致，旧数据保留，本轮Max新增8条专用QA回复。临时显示断言已释放，所有测试结束；同一锁屏阻塞至少三轮，需要手动解锁并在补验期间保持可操作。见[最新说明](verification/h2-moment-keyboard/editing/manual-cold/README.md)、[完整回归覆盖](verification/h2-moment-keyboard/editing/awake-verified-run/coverage.json)、[阻塞审计](verification/h2-moment-keyboard/editing/blocked-audit.json)。以下为历史阶段，失败记录保留，数字不混加。完整H2不标完成。

**续做验收（2026-11-12）：** 产品源码及两台设备数据未改。原手势/公共交互42/42独立通过；随后401项完整单worker回归在指针异常处停止，224通过/1失败/176未运行。扩充空白HTML探针至固定建页/后续缩放与上下触点40组均复现偏移，不能认为环境已稳定，也不能将42项通过当成全套通过。当前Mac仍锁屏，Max普通/冷启动完整键盘继续待验。见[本批记录](verification/h2-moment-keyboard/editing/README.md)、[检查点](verification/h2-moment-keyboard/editing/resume-checkpoint.json)。仅改诊断脚本与记录，未重跑iOS构建或设备流程；上一轮同产品源码证据保留。

**当前交付（2026-11-12）：** 本轮继续修正L10/L17/L18共用回复输入。Vue输入即时进入已有业务队列，返回前等待最新草稿；保存失败保留原页，不确定结果保留读取对账入口。错误/忙碌/取消反馈参与详情布局，避免覆盖输入与发送。按L18明确标注对齐375×812基准：字段x57/y722/244×47，发送x316/y724/44×44，切图18×18；详情底部留白改为safe-bottom+9，消除原11px偏差，未修改导航行为、原生容器或键盘高度。原先标题安全区、单紫焦点与轻点/拖动区分修正继续保留。

- **编译：** 生产/114项资源审计/sync、Debug/Release通过；115包文件在dist、同步、构建和双机安装一致，可执行文件为Release。103项图片/字体字节未变。
- **交互：** 当前定向60/60；跨页面202通过/4个鼠标驱动项失败，其中200英泰四宽度页面布局通过。原详情手势首项失败、余37未运行；独立空白HTML同样坐标偏移，单次恢复不稳定，不降低断言或宣称整套通过。实际Release双机各4/4：英泰详情、滚动/收起/再聚焦/发送/返回、草稿冷恢复、照片查看、系统选字/Copy/Paste、快速返回及清空冷恢复；系统Reduce Motion均开启。
- **视觉：** SE完整键盘及冷启动正常；Max英泰系统Paste已见完整按键和正确操作区，但普通/冷启动聚焦仍只有工具栏，保留此门槛。完整Schema、精确字体版本/渐变及L17独立切图仍缺，不宣称全页精确完成。
- **数据：** schema1不改；原账号含凭证、旧帖/回复、天气、Mind、目录、主发布草稿、其他账号草稿保留。多轮验证两台各新增20条真实QA回复，QA空回复草稿条目新增一个，没有清除安装或其他设备。

以[当前记录](verification/h2-moment-keyboard/editing/README.md)、[修改文件](verification/h2-moment-keyboard/editing/FILES.md)、[前后截图](verification/h2-moment-keyboard/editing/SCREENSHOTS.md)、[机器结果](verification/h2-moment-keyboard/editing/results.json)及[复测步骤](verification/h2-moment-keyboard/editing/RETEST.md)为本轮依据。Mac仍锁屏，需手动解锁后检查专用Max软件键盘和主机输入环境，再补剩余交互；解锁不自动等于验收通过。不关闭完整H2。以下均为历史批次，46px等旧描述不再代表当前实现，数字不跨批相加。

**最新指令复核（2026-11-11）：** 已重新核对当前源码与三稿，生产/资源/sync及Debug/Release构建通过，四宽度英泰专项26/26。Max实际Release流程2/2；SE文字/投票通过，照片初批误触浮动发布按钮失败，修正测试滚动位置后独立1/1通过，原失败保留。双机115文件及可执行文件与Release一致，原数据保留，各新增4条QA回复。没有重新改详情样式或原生业务；Max完整软件键盘仍待Mac解锁补验。见[本批记录](verification/h2-moment-keyboard/scoped-recheck/README.md)、[修正前后截图](verification/h2-moment-keyboard/scoped-recheck/SCREENSHOTS.md)。不关闭完整H2。

**最终Release复核补充（2026-11-11）：** 当前源码26/26详情专项及同源码359项全量WebKit回归通过；生产构建、114项资源审计和sync通过。115个包文件一致，双机安装可执行文件确认与Release相同。SE Release两项专项2/2通过；Max文字/投票、照片分批通过，原中断及照片入口失败均保留。当前Max冷启动与照片聚焦截图仍只有工具栏，完整软件键盘布局继续待Mac解锁补验，不关闭完整H2。证据以[最终复核](verification/h2-moment-keyboard/FINAL_CHECK.md)、[修正前后截图](verification/h2-moment-keyboard/FINAL_SCREENSHOTS.md)和[最终结果](verification/h2-moment-keyboard/final-results.json)为准；下文为先前批次，数字不混加。

**当前源码复测补充（2026-11-11）：** 生产/资源审计/sync、Debug/Release编译和299项WebKit回归通过；当前115个包文件一致。SE两项设备专项通过；Max文字/投票与照片专项分批通过。视觉复核发现部分Max冷启动截图仅显示输入工具栏，不能凭AX几何断言称完整软件键盘通过；此项待Mac手动解锁后补验。失败/中断批次、数据对照和截图见[当前复核记录](verification/h2-moment-keyboard/CURRENT_CHECK.md)及[当前截图](verification/h2-moment-keyboard/CURRENT_SCREENSHOTS.md)。下文106文件、322用例等数字保留为原批次记录，不与当前批次混加，不关闭完整H2。

日期：2026-11-11（Asia/Shanghai）。本轮仅 L10 照片详情、L17 文字详情、L18 投票详情及共用回复组件；不扩展发布、聊天、抽卡或内购。延续 Vue BusinessRuntime、单一 wemua Bridge 与 schema1 文件，未修改原生容器/存储、业务规则、账号数据结构或本地素材。

## 原因与实现

原 `.page` 同时滚动 PageHeader、帖子/回复和 sticky 回复栏，Safe Area 仅为可被滚走的 padding。全局 focus/visualViewport 逻辑又滚动这个整页，导致导航进入状态栏。旧产物的375英文字帖回归实际失败，标题 y=-88，小于要求的20；前轮 SE 的 M02b 原始截图也明确显示标题重叠与蓝环。

`MainPage.vue` 将详情页分为同一个容器内的导航、`.moment-scroll` 正文、回复栏三个区域：顶部/底部保留原安全区和组件参数，正文承担剩余高度与滚动；不是新页面，不新增截图背景或改变返回路由。滚动读取/恢复改为正文元素，继续用同一账号/来源/routeKey持久化。`viewport.ts` 对标记为contained的详情输入只更新视口测量，不再滚外层页面；其他认证/搜索路径不改，原生仍只缩短一次可用高度。

`main.css` 的修正仅作用于 `.moment-page`。回复输入保留原本地字体、46px高、25px圆角与颜色，移除UA appearance/默认蓝环，改为1.5px主题紫色focus与紫色caret；按钮仍有2px `:focus-visible`。紫环复用现有搜索输入主题规范，是必要焦点状态适配，不称为蓝湖已有焦点标注。其余卡片/图片/按钮可见尺寸、边距、字体、背景不重做。

`blankTapDismiss.ts` 只处理详情空白轻点：pointerdown记录，超过9px判为移动，pointerup才收键盘；pointercancel/lostpointercapture/blur及离页清理监听。触摸保持原生pan，鼠标空白按下时避免默认body焦点转移提前结束编辑。输入/选字/复制粘贴、按钮和链接不进入空白拦截。没有为本轮新增原生能力或Bridge方法。

## 蓝湖核对与证据边界

实时目录仍86稿。直接取得并查看 L10/L17/L18 原图，确认照片/文字/投票共用容器；375×812为逻辑画布，187.5×406是目录缩略值，不据其布局。L18标注标题17px/Poppins700，回复字段背景rgba(34,34,45,1)、字11px、发送44px，与现有组件逐项比对；安全区由iOS实际值代替绘制的状态栏/Home Indicator。

L10切图版本3/7项，L18版本2/9项；完整DDS Schema仍登录权限校验失败。L17同名切图请求仍错误命中L10，不能当作独立L17素材验证通过。批量分析的预览也混淆了同名稿；本轮直接原图复核纠正，不把L10照片稿误称文字稿。原图、原始标注、切图完整返回及限制见 [设计核对](verification/h2-moment-keyboard/design-check.json)。既有本地切图继续使用，没有重绘或替换图标。

## 构建、交互与视觉

- 编译：生产构建、资源审计、sync:ios、Debug/Release App构建通过。106个包文件在源码产物、同步目录、两种构建及双机安装包逐项一致，图片/字体与前轮字节一致。
- 交互：全量312项、照片8项、失败重试2项分别通过，共322个不同WebKit用例。双机实际系统Reduce Motion、英泰文字/投票键盘冷恢复/发送返回、照片焦点/查看器分别通过。原生注册新账号全流程本轮未重做；认证/注册/搜索通过WebKit状态回归，设备实际验证登录/Settings。原生复制粘贴菜单未单独操作，输入选区/编辑及允许复制粘贴的样式保持并检查。
- 视觉：标题/返回不进入状态区、紫色单焦点、键盘上方操作区已逐状态核对。原图与真实数据、系统键盘、动态Safe Area差异单独说明，不据此称全页像素级完成。

测试与截图按批次独立登记于 [证据目录](verification/h2-moment-keyboard/README.md) / [机器结果](verification/h2-moment-keyboard/results.json)，不将失败改写成通过或跨重跑累加。

本轮不新增业务字段。专用QA操作产生真实回复/草稿、语言与导航变化；旧账号资料、凭证、收藏、天气、原帖、旧回复、Mind结果和其他账号私有内容必须保留。备份在工程外 `/tmp/wemua-h2-moment-before`；不得清除其他设备的数据。

原有精确字体版本、渐变停点、L17独立切图等证据缺项继续保留。本轮不把整页文字、卡片高度、演示照片内容或所有UI差异称为精确还原；真实昵称、人数和回复数不照搬示例。真机、iOS17.0边界和Release运行时仍另记未验。仅关闭有证据的当前子项，不标整个H2/P1/P2/P4完成。

## 可执行复测

1. `h5` 执行 `npm run build`、`npm run sync:ios`、`npm test`。专项 `tests/moment-keyboard.spec.ts` 覆盖320/375/390/430×英泰×文字/照片/投票；全量布局回归认证、注册、搜索、Settings及既有业务。
2. 使用专用SE3/iOS17.5与Pro Max/iOS26.5保留安装升级，实际开启系统Reduce Motion。登录→广场→三类详情；键盘开/关/再聚焦，拖动正文后检查标题、返回、输入、发送和安全区。
3. 输入英/泰回复，完整文字进入控件后保存；杀进程重开确认草稿与来源，发送后输入清空、回复写入；返回恢复广场。照片打开/关闭查看器后返回正常。
4. 不改设备时间、不注入生产假服务；失败/重复提交继续由既有Vue业务测试覆盖。核对dist、同步目录、Debug/Release和双机已安装App的逐文件hash。
