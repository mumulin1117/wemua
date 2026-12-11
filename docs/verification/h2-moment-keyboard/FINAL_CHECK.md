# H2 动态详情最终专项复核

日期：2026-11-11。范围为 L10 照片、L17 文字、L18 投票详情及共用回复输入；工作区其他业务不属于本记录的完成声明。原批次、失败及中断记录保留，本文补充当前源码的构建和 Release 验证。

## 修正内容与原因

原来详情整页滚动包含导航，安全区 padding 随页面滚走；聚焦时视口逻辑再次滚动外层，导致 SE 的 M02b 标题进入状态栏。现在 `MainPage.vue` 保留同一页面和返回路由，将正文放入 `.moment-scroll`；导航和回复栏不参与正文滚动。滚动保存、恢复继续使用原 routeKey 和账号导航数据。

`viewport.ts` 对详情的 contained 输入只测量视口，不再抬升或滚动外层。Native 容器继续只缩短一次可用高度；没有为 H2 增加 Bridge 方法、原生业务或第二份持久化。

`main.css` 将回复输入的系统蓝环替换为单一 1.5px 主题紫色焦点，保留输入46px、圆角25px、字体11px和44px发送按钮。按钮仍有可辨识的 `:focus-visible`，没有全局删除焦点。焦点适配沿用现有主题，并非蓝湖已提供的独立焦点稿。

`blankTapDismiss.ts` 在 pointerup 判定完成空白轻点后收键盘；移动超过9px、pointercancel、lostpointercapture和离页均清理手势，不误作点击。详情阻止原全局 pointerdown 提前失焦，保留输入选择、编辑及系统复制粘贴能力。WebKit 已验证选区编辑；原生复制粘贴菜单未逐项操作，不将样式检查写成菜单验收。

## 设计与视觉证据

重新核对原图 [L10](L10.png)、[L17](L17.png)、[L18](L18.png)、原始回退标注、独立切图记录和[修正前 SE M02b](before/SE-reply-keyboard.png)。实时目录仍86稿，相关 ID/更新时间见 [final-design-catalog.json](final-design-catalog.json)。750×1624原图按375×812逻辑画布核对；目录187.5×406为缩略值，不作布局依据。系统状态栏、键盘及实际安全区由平台提供。

SE Release 冷启动英/泰文字和投票、照片键盘截图已实际查看：标题/返回留在安全区，紫色单焦点正常，输入与发送完整位于键盘上方。320泰语投票及430英语照片的 WebKit 滚动截图也已查看，无横向溢出。全部状态图见 [FINAL_SCREENSHOTS.md](FINAL_SCREENSHOTS.md)。

**Pro Max完整软件键盘布局（含冷启动）仍待补验。** 本批冷启动和照片聚焦截图均仅见输入工具栏；AX keyboard frame/测试通过不能替代可见按键。Mac仍锁屏，CUA自动解锁失败，尚不能操作Simulator菜单核对实际软件键盘开关。仅为专用Max设备写入 `ConnectHardwareKeyboard=false` 并重启该设备，其他设备偏好保持一致；这项环境准备不等于键盘验收通过，见 [配置证据](qa-keyboard-configuration.json)。[Chromium的同类专用设备配置实现](https://chromium.googlesource.com/chromium/src/+/93b31d4424cb0fddb7cb5a901f21eb9859270658/ios/build/bots/scripts/iossim_util.py)用于核对偏好作用域；最终仍以真实截图为准。

完整DDS Schema仍不可取；L17同名切图接口命中L10，未独立验证。精确字体版本、渐变停点和设计人物照片独立资源仍缺；本轮不替换图标、不删除组件，也不声称全页像素一致。

## 编译与资源

- [final-production-build.log](final-production-build.log)：资源准备、类型检查、生产构建及114项本地资源审计通过。
- [final-sync.log](final-sync.log)：`npm run sync:ios` 通过。
- 当前源码 Debug、Release 编译成功日志分别为 [Debug](../p3b-photos/body-final-debug-build.log)、[Release](../p3b-photos/body-final-release-build.log)。仅引用其构建结果，不将日志所属业务阶段纳入 H2 范围。
- [final-bundle-consistency.json](final-bundle-consistency.json)：包括manifest的115文件在dist、同步目录、Debug、Release及双机安装包逐文件一致；两台已安装可执行文件SHA与Release相同。实际设备专项运行的是Release App，Debug测试Runner只负责操作。

源码指纹见 [final-source-hashes.json](final-source-hashes.json)。仅构建/同步不代表所有交互与视觉状态通过。

## 交互证据与批次边界

[最终详情专项](final-detail-web/results.json)为26/26通过：四宽度320/375/390/430 × EN/TH × 三类详情共24组，加英泰回复写入失败/保留输入/重试各1项。日志为 [final-detail-web.log](final-detail-web.log)，同目录有72张状态截图。缩短浏览器视口不是系统键盘测试。

当前同源码已有[359项全量WebKit回归](../p3b-photos/body-final-web-tests.log)，含认证、注册、搜索、Settings及共用按钮/输入行为。此26项为专项复测，不与359相加或称385个不同用例。

SE3/iOS17.5实际WKWebView Release批次为2/2通过，见 [release-se-summary.json](release-se-summary.json)、[日志](release-se-tests.log)：文字/投票英泰、输入、正文拖动、空白收起、重新聚焦、草稿杀进程恢复、真实发送、返回，以及照片键盘/查看器。系统Reduce Motion读回1；实际打开系统开关的历史截图保留于既有证据。

Pro Max首次Release批次在XCTest多次等待动画通知超时、只有工具栏的状态下中断，结果为Failed（0通过/1失败），见 [中断summary](release-max-interrupted-summary.json)、[原日志](release-max-tests.log)。没有改写为通过；专用设备重启后的批次另行登记，不合并计数。

专用Max重启后的 [Release批次](release-max-keyboard-summary.json) 为1通过/1失败：test05文字/投票通过，test06在照片列表入口轻点后未找到回复框。该失败尚不能归因于业务或测试点击；已为test06补充入口截图与失败AX层级诊断，并独立复测。测试Runner重新[构建通过](final-diagnostic-test-build.log)，App生产代码未为此次诊断改动。`release-max-after-teardown-home.png`是测试退出后的主屏幕，不当作入口失败画面。

补充诊断后的[独立照片专项](release-max-photo-diagnostic-summary.json)为1/1通过：[原日志](release-max-photo-diagnostic-tests.log)，实际英泰进入详情、输入、空白收起、图片查看/关闭及返回均通过。入口截图已查看，失败未在独立批次重现；不据此编造原失败根因，不将原混合批次改写为2/2。当前Max的test05与test06是分批取得交互通过证据，软件键盘视觉限制依然存在。

控制台10分钟查询未检出App进程的overflow/constraint conflict/Unable to simultaneously satisfy条目，见 [SE](final-layout-console-se.log)、[Max](final-layout-console-max.log)。日志查询范围不等于全系统永久无警报。

## 数据影响与复测

没有为H2新增业务字段或改变schema。QA操作会保存真实回复、回复草稿、导航及语言/会话；仅使用既有两台专用设备，未卸载或清空用户数据。原始私有基线在工程外 `/tmp/wemua-h2-release-before`，凭证不写入仓库报告。[最终数据对照](final-data-integrity.json)确认账号、天气、Mind、目录、主发布草稿、原帖、原回复、关系、点赞、投票及媒体字节均保留，其他账号回复草稿未变，schema仍1；本批SE和Max各新增4条真实QA回复，结束时语言为英语。

1. 在 `h5` 执行 `npm run build`、`npm run sync:ios`、`npx playwright test tests/moment-keyboard.spec.ts`，检查26项及四宽度截图；共用组件有新修改时再回归受影响页面。
2. 专用SE及Max保留安装升级、开启系统Reduce Motion；登录→广场→文字/照片/投票详情，输入英泰文字、拖动、空白轻点、重新聚焦，核对标题/返回与发送。
3. 等草稿保存后杀进程重开，核对内容/来源/滚动，重新聚焦并截图完整软件键盘；发送后核对清空、真实回复和返回来源。
4. Mac解锁后仅在专用Max窗口检查Simulator的Keyboard设置，再补冷启动完整按键截图。不能用工具栏、AX几何或录入成功代替软件键盘显示验证。

仅关闭标题进入状态区、系统蓝环及已有证据支持的手势/保存子项；不关闭完整H2。物理iPhone、iOS17.0边界、原生复制粘贴菜单及上述素材参数缺口继续登记。
