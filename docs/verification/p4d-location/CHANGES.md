# P4-D 地图探针修改范围

## 同日系统依赖后续

- 新`WemuanoneBed/WemuanoneBed/NativeLocationCoordinator.swift`：实际iOS一次采集/地图/搜索反查及内存任务清理、预期owner/epoch、资源边界；不承担Vue位置业务。
- `H5ContainerController.swift`：同handler追加3方法、在途去重/不缓存完成坐标图像、旧账号/容器清理。
- `Info.plist`及en/th `InfoPlist.strings`：仅使用期间位置用途。
- `h5/src/services/bridge.ts`：位置只读超时、自动同Bridge取消、不污染业务未知提交状态；`h5/src/locales/en.json/th.json`：8条错误。
- `WemuaStoreTests.swift`与Vue侧`generate-location-probe.mjs/platform.json`：13项位置平台测试/QA数据；最后附加实际地图经生产Bridge的WK位图检查。`h5/tests/location-bridge.spec.ts/business.spec.ts`：只读取消/超时/不确定写入保护。
- 只读审计脚本增加可选scope，旧探针默认语义保留；同步当前195文件产物，测试后安装本批Release而非回退旧原生包。
- 契约、清单、主计划和[验收](foundation/README.md)更新：双机99项各98通过/1失败，正常地点匹配仍未验过，产品候选/消息/UI未接；业务文件/媒体不变。

## 前一地图探针批次（保留）

2026-11-13。本批未修改生产Swift、Vue业务/UI、Bridge方法、Info.plist或schema。

- `WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift`：仅测试目标加入MapKit/CoreLocation/CryptoKit引用、真实系统地图/投影/原CSP/同源和Data URI显示/缺图/取消测试；补实际WK位图门槛。
- `h5/tests/fixtures/location-probe.js`：临时页解码/布局/原切图锚点/绘制与同源度量；不进入生产包。
- `h5/tests/fixtures/generate-location-probe.mjs`、`platform.json`：Vue侧拥有QA任意坐标、超时参数、原图SHA和探针脚本/样式；非业务演示数据。
- `h5/scripts/verify-location-map-probe-qa.py`：只读校验专用双机整份业务JSON、媒体SHA、dist/同步/Release/已装App一致，不导出原始凭证文件。
- `docs/verification/p4d-location`：实时设计清单/原始切图、两批日志与截图、通过及未通过视觉证据、精确缺口和下一步依赖。
- `AGENTS.md`、`docs/WEMUA_APP_FLOW.md`、`docs/WEMUA_H5_MIGRATION_PLAN.md`、`docs/WEMUA_H5_MIGRATION_VERIFICATION.md`、`docs/h5-migration/contracts.json`、`docs/lanhu-design-inventory.json`：补分项进度；仍14项Bridge，无位置产品流程完成声明。

H5生产build与sync未改变195个已有产物；不把重新运行构建当作新增业务实现。账号、天气、草稿、收藏、钱包、关系、消息、语言/EULA均保持原值，详见只读审计。没有实体机操作、登录蓝湖、设备时间修改、卸载/擦除或自动提交。
