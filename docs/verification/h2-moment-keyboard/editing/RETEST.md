# 可复测步骤与剩余门槛

保留安装及现有数据，仅使用本记录两台QA设备。不运行卸载重装的fresh验证脚本，不调整系统时间。

1. 在`h5`执行`npm run build`、`npm run sync:ios`。资源审计应为114本地文件；含manifest共115文件与iOS包一致。
2. 执行`npm run test:input-preflight -- /tmp/wemua-pointer-probe.json`。当前脚本遍历headless/headed、五种viewport、固定建页/建页后缩放、上/下触点共40组。原10组曾通过，42项原手势随后通过，但完整401回归又因坐标异常停止，增强空白HTML40组均失败；根因未确定。前置失败先记录，不偏移生产坐标，单次通过也不能替代实际测试。
3. 专项执行`npx playwright test tests/moment-layout.spec.ts tests/moment-keyboard.spec.ts`；跨页执行`npx playwright test tests/layout.spec.ts`。保持原手势断言，布局/逻辑与失败/未执行手势分别报告，不宣称整套通过。
4. 运行WemuaAuthQA中WemuaH5UITests的test05、test06、test11、test12。实际执行的完整命令在`baseline-debug-build.log`、`baseline-release-build.log`和双机`*-baseline-tests.log`首行。本机临时xctestrun将UITarget指向Release，只有Runner为Debug；若/tmp被清理，须重新构建并生成配置，不沿用旧包截图。
5. 黑盒：登录→广场→文字/照片/投票详情；输入英泰→拖动正文→轻点标题空白收键盘→重新聚焦→返回再进；杀进程恢复草稿→发送→返回来源。检查状态栏、Home Indicator和输入/发送命中。照片查看器打开/关闭后返回。Settings切英泰，系统Reduce Motion保持开启。
6. 在实际文字上选字→系统Copy→清空→插入点Paste，核对值与发送入口；草稿快速返回、冷恢复、清空后快速返回再冷恢复。只清空专用QA探针，不替换其他已有输入。
7. Web专用夹具验证首写延迟后连续输入、写失败、丢回执、取消与重试，检查最终内容、实际命中目标和单条回复。夹具不进入生产，没有新Bridge或Web业务库。

续做42项原手势/公共交互通过；随后完整回归224通过/1失败/176未运行，不宣称全套通过。产品源码没有修改；前置诊断已扩充，失败批次全部保留。重跑时仍先检查输入前置。

最新完整401项已在经过验证的临时显示唤醒条件下通过，见[逐ID覆盖](awake-verified-run/coverage.json)。断言只在测试进程期间持有，结束后释放；具体参数和进程记录在同目录`power-assertion.json`、`status.json`，不改持久系统偏好，也不证明已确立此前主机异常根因。

Pro Max四种英泰文字/投票冷启动完整按键已在[最终普通流程](../resumed-final-max/README.md)核实。复跑使用该目录status中的命令，正常不设置人工检查窗口；需要诊断时Runner支持WEMUA_QA_COLD_INSPECTION_SECONDS（默认0，最大60秒）。只在具名专用设备上操作键盘菜单，操作前再次核对当前窗口，并在结束时恢复原偏好。每次都检查实际渲染按键，AX frame或测试通过不能替代截图。
