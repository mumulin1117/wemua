# 本批修改与产物

- [WemuaH5UITests.swift](../../../../WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift)：照片入口先将实际点击中心滚入浮动TabBar上方，避免AX部分可见却误点发布动作；仅测试修改。
- [迁移计划](../../../WEMUA_H5_MIGRATION_PLAN.md)：当前任务按最新指令回到H2专项；保留其他阶段既有证据与未验门槛。
- [H2验收](../../../WEMUA_H2_MOMENT_KEYBOARD_VERIFICATION.md)：追加本批构建、分批交互、数据与视觉结论。
- [设计清单](../../../lanhu-design-inventory.json)：H2当前证据指向本批，分开记录设备交互与完整软件键盘门槛，保留历史批次。
- [本批记录](README.md)、[截图索引](SCREENSHOTS.md)、[机器结果](results.json)：分别登记编译、交互、视觉、失败及待验事项。
- `design-refresh.json` / `detail-slices.json`：实时蓝湖目录、分析文本与切图返回；不进入生产包。
- `production-build.log` / `sync-ios.log` / `debug-build.log` / `release-build.log` / `diagnostic-build.log`：构建与同步原日志。
- `web/` / `web-tests.log`：26项专项结果与72张状态图，缩短浏览器视口不替代系统键盘。
- `se/` / `max/` / `se-photo/` 及对应summary、测试和导出日志：真实Release App运行证据；SE原失败独立保留。
- `source-hashes.json` / `bundle-build-check.json` / `installed-bundle-check.json` / `data-integrity.json` / `layout-console-*.log`：源码、115文件包、真实安装可执行文件、数据与限定日志查询。
- [范围检查点](scope-checkpoint.json)：`NativeCaptureJournal.swift`、`NativeCaptureCoordinator.swift` 两份未接通的录音草稿源码移出App自动编译目录，原字节保存在 `/tmp/wemua-h2-scoped-20261111`；尚未接入/测试为录音能力。

生产详情组件、样式、视口、空白触摸、Vue业务服务、唯一Bridge、原生数据结构及素材均未在本批重新修改。H5重新构建同步后字节一致；没有改工程配置、Bundle ID或部署基线。完整H2仍未标完成。
