# H2 动态详情键盘收尾：证据

最终当前批次以 [FINAL_CHECK.md](FINAL_CHECK.md)、[final-results.json](final-results.json)、[FINAL_SCREENSHOTS.md](FINAL_SCREENSHOTS.md) 为准：26/26详情专项及同源码359项全量WebKit通过（不相加），SE Release2/2，Max文字/投票及照片分批通过。原中断与入口失败保留；Max本批完整软件键盘仍只有工具栏，继续待Mac解锁后补验，不关闭完整H2。115个包文件及双机Release可执行文件已核对，旧数据对照见final-data-integrity.json。

此前当前源码复测见 [CURRENT_CHECK.md](CURRENT_CHECK.md)、[current-results.json](current-results.json) 和 [CURRENT_SCREENSHOTS.md](CURRENT_SCREENSHOTS.md)：299项WebKit通过，SE专项通过，Max设备用例分批通过；Max冷启动完整软件键盘的可见按键仍待补验。额外重复批次中断不计通过。以下保留原批次记录，不混加计数。

本轮修改说明见 [验收记录](../../WEMUA_H2_MOMENT_KEYBOARD_VERIFICATION.md)。原始运行结果见 results.json；前后/蓝湖与实际运行截图见 SCREENSHOTS.md。

- 旧产物回归在375英文字帖失败，标题y=-88＜20；before-browser与before-regression-valid.log保留证据。before-regression.log为首次JSON import attribute配置错误，未实际执行，不作为缺陷复现证据。
- 初版修正通过标题/焦点断言后，鼠标拖动触发默认body聚焦导致失败（after-initial.log）；限定鼠标按下时保留焦点，触摸仍原生滚动。最终16组文字/投票专项通过（moment-tests.log），8组照片专项通过（photo-tests.log）。
- 全量312项通过（web-all-tests.log，web-final/results.json）；新增照片8项独立通过，两批合计320个不同用例，不声称单批320。首次原生SE/Max因在最后字符渲染前采样输入，冷恢复断言失败；明确等待完整值后重跑。Max另有准备阶段早读空WKWebView/同名退出按钮定位问题，测试助手等待Vue路由并用弹层说明下方按钮定位；失败批次保留。
- 系统Reduce Motion通过实际Settings操作，不用浏览器媒体仿真替代。SE文字/投票主场景和照片补验分别通过，Max以最终设备批次结果为准。
- Release仅编译，真实UI为Debug；浏览器缩短视口是布局验证，真实系统键盘以XCTest原图为准。没有更改系统时间、原生业务或旧账号数据结构。

完整Schema、L17同名切图、精确字体版本与渐变缺项不关闭；原设计照片无独立素材的既有差异继续登记，当前演示仍是本地天气插画。未验证真机/iOS17.0/Release运行时，不提前标全部H2完成。

最终有效结果：312项全量回归＋8项照片＋2项失败重试，共322个不同用例分批通过。SE的05/06、Max最终批次05/06分别通过；两台系统Reduce Motion在首批实际操作通过。105个payload＋1个manifest在dist、同步、Debug、Release和双机安装包完全一致。旧账号/凭证/收藏/天气/目录/Mind及原帖回复保留，QA新增回复/草稿和导航变化见data-integrity.json。
