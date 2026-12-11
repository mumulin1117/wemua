# H2 详情键盘最终补验

日期：2026-11-12。范围仍为 L10/L17/L18 与共用回复组件；未扩展发布、聊天、抽卡或内购。

## 结论

Pro Max 英泰文字/投票四种冷启动恢复状态均已取得并逐张查看完整软件键盘截图，标题/返回位于安全区，输入及发送位于键盘上方，只有主题紫色焦点。关闭此前“仅有工具栏、缺完整按键”的门槛。SE 同产品版本的完整键盘与冷恢复证据继续有效。完整 H2、实体 iPhone、iOS17.0 和设计参数缺项未关闭。

本次产品源码未再修改。UITest 可选人工检查窗口上限由30增至60秒，默认仍为0、不进入App；[Runner构建](../resumed-cold60/test-build.log)通过。两次检查窗口流程各1/1通过，分别见[30秒批次](../resumed-cold/summary.json)和[60秒批次](../resumed-cold60/summary.json)，这些截图仍为历史诊断，不能代替最终证据。`resumed-cold/th-poll-before-menu.png`实际为退出弹层，明确不算冷启动键盘截图。

人工使用专用 Max 的 Simulator 菜单及快捷键检查软件键盘，曾临时连接硬件键盘，最终恢复 `ConnectHardwareKeyboard=false`；没有用JS模拟键盘或改变原生键盘避让。先实际打开照片详情，输入已知QA草稿、杀进程恢复、重新轻点输入框，取得[完整键盘原始帧](../resumed-direct/en-photo-cold-full-keyboard.png)，随后通过编辑控件清空这份新建QA草稿，未发送。共享Simulator窗口曾切到另一项目，一次未重新核对窗口的快捷键返回了该窗口；未在那里执行App数据操作，后续均先选择具名Wemua设备。不声称所有其他Simulator偏好未变。

最后使用普通 xctestrun、**检查窗口0秒、期间无人工键盘干预**，在实际 Release WKWebView 完整运行 `test05MomentKeyboardSafeAreaEnglishThaiTextAndPoll`：[1/1通过](summary.json)，原断言未降低。英泰分别执行输入→拖动→空白收起→再聚焦→杀进程→恢复草稿→再聚焦→真实发送→返回；最终切回英语并退出。四个 `K-cold-*` 原始附件均有完整按键，见[截图索引](SCREENSHOTS.md)。系统键盘布局保持英语，实际输入/保存的泰文和泰语界面已验证；不将其称为泰语系统输入法专项。

## 分项证据

- **编译/产物：** 同产品版本的[生产构建](../editing/baseline-production-build.log)、[资源同步](../editing/baseline-sync-ios.log)、[Debug](../editing/baseline-debug-build.log)、[Release](../editing/baseline-release-build.log)通过。最新[115文件对照](bundle-check.json)确认dist、同步、Debug/Release与双机安装一致，安装可执行文件为Release。无新产品代码，因此未重复生产构建。103项本地图片/字体的[既有完整性核对](../editing/asset-integrity.json)仍有效。
- **Web交互：** 同产品源码的[401项完整WebKit回归](../editing/awake-verified-run/coverage.json)无遗漏、重试或跳过；包括英泰320/375/390/430、认证/注册/搜索回归、指针清理、失败/取消/重试、草稿与账号隔离。旧失败不改写；该一次通过不证明已找到早前主机坐标异常根因。
- **设备交互：** SE与Max既有四项实际专项各4/4，覆盖照片、系统选字/Copy/Paste、快速返回及清空冷恢复。本次Max再独立运行同一test05，重复用例不累加为不同测试。[系统Reduce Motion读回](system-motion.json)双机均为1。
- **视觉：** [修正前M02b](../before/SE-reply-keyboard.png)与[相同SE尺寸修正后](../editing/se-baseline/F91526D6-E7F4-4A0B-9FF0-84B810A751B5.png)可直接比对标题与焦点。[375×812组件前后](../editing/SCREENSHOTS.md)验证L18字段y711→722、244×47，发送44×44及18×18原切图。Max实际440pt，不能当作430pt设备证据。真实数据/系统键盘与原稿不同，不伪造示例票数，也不宣称全页像素一致。
- **数据：** [最终对照](data-integrity.json)确认账号含凭证、schema1、旧帖/回复、天气、Mind、目录、主发布草稿及其他账号回复草稿保留。本次三批Max共新增12条真实QA回复，SE未新增；从editing开始累计SE20、Max40。人工照片草稿已清空，保留其空草稿条目；未清除安装或业务库。快照仅存工程外受限文件，不将凭证写入报告。
- **清理：** 所有测试终止，临时显示唤醒断言随进程释放，见[status](status.json)与[power断言](power-assertion.json)。[源码指纹](source-hashes.json)相对前检查点仅UITest等待上限变化；原生产品边界不变。

## 尚存事项

完整DDS Schema权限、独立L17切图、精确字体版本及渐变参数继续登记；实体iPhone和iOS17.0未验。早前Max照片Back偶发失败的根因仍未确立，当前独立专项通过记录保留。检查窗口中看到的Settings退出弹层Cancel换行属于范围外视觉缺口，本轮未改。

仅关闭本轮详情安全区、输入焦点及完整键盘证据子项；不标整个H2或项目完成。旧锁屏审计为历史记录，本批已解除该检查条件，不能继续据它声称当前阻塞。

## 复测

1. 需要重新出包时在`h5`运行`npm run build`、`npm run sync:ios`，普通App Scheme构建Debug/Release；先核对安装包指纹，不卸载/清库。
2. 使用status中的实际命令，在专用Max运行test05；普通运行不设置`WEMUA_QA_COLD_INSPECTION_SECONDS`。同时保留每种状态的原始截图，不能只看AX或绿色测试结果。
3. 在专用SE复查同流程，并运行test06、test11、test12检查照片及系统Copy/Paste；已有数据应先备份、检查目标草稿只含已知QA内容。
4. 英泰320/375/390/430的Web布局与触摸检查仍用原测试，缩短视口不算系统键盘。登录、注册、搜索公共回归保持独立门槛；不改设备系统时间。
