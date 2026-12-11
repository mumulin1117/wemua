# 修改文件与用途

- [MainPage.vue](../../../../h5/src/components/MainPage.vue)：输入立即进入既有业务队列；离开前等待/重试最后草稿，失败保留原页；只停止离页后的本地反馈，不跳过已输入的保存。导航期间禁用输入和操作；保留uncertain异常分类与读取对账入口，成功发送清理旧失败反馈，幂等逻辑沿用。
- [MainApp.vue](../../../../h5/src/components/MainApp.vue)：导航前调用详情的草稿准备；失败不改变Tab/页面栈，不叠加第二份失败浮层。其他页面准备方法无副作用。
- [main.css](../../../../h5/src/styles/main.css)：依据L18明确标注对齐47px高度、x57/y722/244px基准、safe-bottom上9px、18px发送切图、占位色和阴影，保留44px实际触摸目标；详情导航状态进入正常布局，反馈长文可滚动，不盖住输入/按钮。根Tab的提示位置不改。
- [viewport.ts](../../../../h5/src/composables/viewport.ts)：本轮前段对详情contained输入只更新视口测量，避免把含导航的外层页面再次滚动；原生仍只调整一次可用高度。
- [blankTapDismiss.ts](../../../../h5/src/composables/blankTapDismiss.ts)：本轮前段区分空白轻点和超过9px的拖动，处理pointercancel/lostpointercapture及离页清理；输入及选字、复制粘贴保留系统行为。
- [moment-fixture.ts](../../../../h5/tests/moment-fixture.ts)：抽取原详情测试夹具供布局/键盘共用，不进入生产。
- [moment-layout.spec.ts](../../../../h5/tests/moment-layout.spec.ts)：24组四宽度布局与6组设计基准检查，明确不冒充触摸和系统键盘。
- [moment-keyboard.spec.ts](../../../../h5/tests/moment-keyboard.spec.ts)：保留原手势门槛；增加慢写入快速返回、失败返回保护、取消对账、实际命中与离页清理用例。
- [layout.spec.ts](../../../../h5/tests/layout.spec.ts)：布局夹具用真实键盘导航打开登录页，分离鼠标驱动故障与布局验证；独立手势用例不删减。
- [platform.json](../../../../h5/tests/fixtures/platform.json)：新增测试专用选字/复制探针；由H5测试资源拥有，不放原生业务源码。
- [probe-webkit-input.mjs](../../../../h5/scripts/probe-webkit-input.mjs)、[package.json](../../../../h5/package.json)：可复跑的独立坐标前置检查，失败退出1，不补偿生产坐标或降低断言。续做将探针扩展到固定建页/后续缩放、上下触点与headless/headed共40组，避免只构建目标尺寸的覆盖盲点；单次通过不替代完整回归。
- [WemuaH5UITests.swift](../../../../WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift)：真实系统选字/Copy/Paste、快速返回与冷启动清空检查；照片查看器关闭和Back就绪等待及失败诊断。最新仅加可选冷启动检查窗口，环境参数默认0、上限60秒，原断言全部保留，不进入App产品代码。
- [本批记录](README.md)、测试/构建日志、截图、源文件/产物指纹及JSON结果：分开记录中间源码、失败批次和最终源码；不跨重跑累加。

Vue生产产物重新构建同步到原生H5目录。原生容器、NativeStore、业务schema、账号凭证、Bundle ID与部署基线没有改动。此前未接通录音源码的工程外检查点保留，本批不恢复或接入。

- [最终补验记录](../resumed-final-max/README.md)、[截图](../resumed-final-max/SCREENSHOTS.md)及最终数据/产物/源码对照：关闭Max四种冷启动完整按键门槛，旧失败批次保留。
