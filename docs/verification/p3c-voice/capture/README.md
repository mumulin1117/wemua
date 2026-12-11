# 采集平台：本批最终验收

2026-11-12。实现范围见 [CAPTURE_PLATFORM.md](../CAPTURE_PLATFORM.md)，完整文件清单见 [FILES.md](FILES.md)，机器结果见 [results.json](results.json)。本批没有录音产品页面、变声、语音草稿或语音发布交付；不将夹具驱动称为系统麦克风验收。

## 编译与产物

生产构建/资源审计、sync:ios、当前 Debug build-for-testing 和 Release 均通过。dist、原生同步目录、Debug、Release、两台最终安装 H5 的 **115 文件**逐字节一致（114 payload 加 manifest）；两台最终安装可执行文件均与本批 Release 相同。见 [bundle-check.json](bundle-check.json)。生产不含 platform.json、probe 或 fixtures。

使用 `WemuaAuthQA` Scheme 构建测试、`WemuanoneBed` Scheme 构建 Release；当前源文件指纹见 [source-hashes.json](source-hashes.json)。未为测试改 Bundle ID、部署版本、生产 CSP 或签名/entitlement。

## 交互

- 原生平台 SE3/iOS17.5、17 Pro Max/iOS26.5 各 **35/35**，无跳过；包括系统能力协调器、完成回执、旧照片/存储边界及真实 WKWebView handler。实际 handler 发送 capture/status/receipt，cancel 在协调器及前端测试验证。录音器和授权结果由测试夹具提供，未实际弹出系统麦克风许可或采集声音。
- WebKit **28/28** 定向业务/照片测试通过，无重试、跳过或失败；不把此前401项旧结果称为本版全量重新通过。
- 最终 **Release** 双机各 **1/1** 实际 UI：登录→广场照片详情→英泰回复输入/完整键盘→空白收起→查看器/关闭→来源返回→Settings切换→退出。测试没有发送回复或发布。见 [SE](actual-release-ui-se-summary.json)、[Max](actual-release-ui-max-summary.json)。

## 视觉与数据

已实际查看最终双机英泰键盘、返回前详情及查看器截图，见 [SCREENSHOTS.md](SCREENSHOTS.md)。标题/返回避开状态栏和灵动岛；输入、发送按钮在完整键盘之上；泰语正文换行，图片保持比例，返回后编辑内容保留。本批未调整 CSS、产品组件或素材，截图是已有页面回归，不能充当未来录音页面还原证据。

仍保留完整 Schema、精确字体版本/部分渐变与切图缺口，用户选择暂不登录蓝湖。实体机和 iOS17.0 未验，用户选择暂不使用实体机。320/375/390/430的全页面新矩阵没有在本批重跑，已有H2证据按原版本保留。

实际QA两台业务JSON最终与前置备份**语义完全一致**，schema仍1。SE原12个、Max原8个媒体/元数据条目字节全部保留，无新增生产媒体。账号/凭证、天气、Mind Test、目录、主发布草稿、帖子/回复未重置；见 [data-check.json](data-check.json)。平台测试使用独立临时目录；凭证与原始业务备份留工程外，不进入本报告。

## 失败批次和限制

1. `bridge-test-build.log`：测试代码把 await 放进布尔自闭包而编译失败；分开求值后重新构建通过，未删除断言。最终以 `current-test-build.log` 为准。
2. `release-ui-se.log`：移动 xctestrun 后 TESTROOT 未解析，未执行用例。修正后SE通过，但下一项审计发现其实际仍为Debug，不能算最终Release。
3. `release-ui-fixed-se.log`、`release-ui-max.log`：目标路径虽改Release，DependentProductPaths仍重新安装Debug。SE通过；Max在Settings点击后没有进入语言页而失败。保留原结果与附件；失败根因未确认，不能简单归因于Debug。正确配置的最终Release双机通过，本轮不增加自动重试掩盖该失败。
4. 最终配置 `/tmp/wemua-p3c-capture-actual-release-ui.xctestrun` 只保留UITest并将产品依赖指向Release；安装哈希已核对。最终日志为 `actual-release-ui-se.log` / `actual-release-ui-max.log`，不得混用前几批截图。
5. 既有PhotoPicker的Swift6并发捕获警告、AppIntents元数据跳过和WebKit/RBS诊断仍登记；未加不适用entitlement。实际系统麦克风、权限、听感、真实中断、录音后HTMLAudio播放和产品录音触摸仍待后续，不能由fixture或构建代替。

## 可复测步骤

1. 工程根目录：`xcodebuild -project WemuanoneBed/WemuanoneBed.xcodeproj -scheme WemuaAuthQA -configuration Debug -destination 'platform=iOS Simulator,id=7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F' -derivedDataPath /tmp/wemua-p3c-capture-build build-for-testing CODE_SIGNING_ALLOWED=NO`。使用生成的xctestrun仅运行WemuaStoreTests，再对专用Max执行；不要修改其他模拟器。
2. `h5` 内执行 `npx playwright test tests/business.spec.ts tests/photos-business.spec.ts --workers=1`、`npm run build`、`npm run sync:ios`，随后以WemuanoneBed Scheme构建Release。
3. UI使用已核对的actual-release-ui配置，对同一专用设备运行 `test06PhotoDetailKeyboardAndViewerEnglishThai`。首次准备新配置时必须同时核对UITargetAppPath与DependentProductPaths；不能只看日志文件名。将新结果写入新的xcresult路径，保留失败结果。
4. 保留安装升级，不卸载或清空数据；比对原JSON和媒体哈希，只导出布尔/计数证据。系统Reduce Motion继续开启。

下一业务仍按原计划：离线变声→Vue共用录音/试听→主草稿/语音发布；实际系统能力与完整业务另验，完整P3-C/H3/H2保持未完成。
