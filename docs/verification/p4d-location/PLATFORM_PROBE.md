# P4-D 地图能力探针：实际 MapKit → WKWebView

**同日后续另见[系统依赖](foundation/README.md)：** 现已增加3项同Bridge系统方法，但地点正结果门槛仍未通过、产品页面未接。本文保持前一探针的14项/无生产改动事实，不将其回写成后续实现结果。

2026-11-13。本批只增加测试代码、可追溯切图和验收记录；未增加生产 Swift/Bridge 方法、权限用途键、业务字段或产品入口。用户暂不登录蓝湖、暂不使用实体机的决定继续有效。**这不是 L49/L50/L51 产品流程通过，也不关闭 P4/H3/H2。**

## 设计核对

重新读取蓝湖86稿目录、L49/L50/L51版本2切图清单，并重新查看三张750×1624原图；ID与既有清单一致，见[本次目录记录](design/live-check.json)。完整 DDS Schema 仍不可用，未重新要求登录。独立清单7/7/8项不等于全部素材已取得。

探针下载了原始[紫色标记](design/slices/map-pin.png)与[定位光环](design/slices/map-halo.png)，来源层ID/URL见[来源](design/probe-assets.json)。PNG为154×167及96×96，SHA见[source-hashes](platform/source-hashes.json)。回退标注分别为38×41和24×24；前者与文件像素不是严格整数倍关系，探针用 `object-fit:contain` 保持原始比例。光环中心与标记底部14pt关系只来自可用回退标注，不能称完整Schema精确还原。

L49/L50示例分别呈现首尔/纽约地图而文字地点为成都，不能照搬为实际定位。L51模拟系统弹窗的Wemea品牌、附近朋友用途也不作为真实功能依据。后续只申请用户明确触发的位置分享所需使用期间权限；不扩展附近的人或后台定位。

## 编译与执行证据

- 测试目标 `WemuaStoreTests` 新增两个方法：`testMapKitRealSnapshotsProjectCoordinatesAndLoadWithProductionCSP`、`testMapKitSnapshotCancelStopsLoadingWithoutRequestingGPS`。`build-for-testing`通过，见[构建日志](platform/native-test-build.log)。没有把此前84项累加为本批通过数。
- SE3/iOS17.5/375pt：最终2/2通过，0失败/跳过，见[summary](platform/se-summary.json)、[日志](platform/se.log)。
- iPhone17 Pro Max/iOS26.5/**440pt**：最终2/2通过，0失败/跳过，见[summary](platform/max-summary.json)、[日志](platform/max.log)。此设备不是430pt，不用其结果冒充430pt全页验收。
- H5生产构建、资源审计、`sync:ios`通过，见[构建](platform/h5-build.log)、[同步](platform/h5-sync.log)。194个审计载荷文件，加manifest共195文件；重建产物、已同步资源和此前已验Release逐文件相同。测试后两台重新安装该Release保留原数据，未执行卸载/擦除，见[只读产物与数据审计](platform/bundle-data-check.json)。

两个坐标明确是公开、任意QA输入，不是GPS结果，不写入演示目录或业务文件。原生实际调用 `MKMapSnapshotter`，没有注入地图渲染器；一个区域在纬37.3349/经-122.0090，另一个在纬13.7563/经100.5018。原生请求逻辑375×456和430×456，返回实际scale在SE为2、Max为3。后续应使用返回的实际像素/scale，不假定输入trait一定控制输出scale。

白盒检查与实际截图分别验证：

1. 两区域地图均包含实际街道/地名与系统署名，图像彼此不同，原始PNG与实际WK位图均有足量色彩样本，避免纯灰占位或只有标记时也通过。
2. SDK `point(for:)` 的中心及MapRect两角分别对应图像中心及边角；H5使用同一坐标和尺寸缩放原始标记/光环。最终中心锚点误差最大0.0078125 CSS px，未出现水平溢出。此结论仅针对当前中心/角点及两区域，不等于世界范围/跨日期线/交互地图全部通过。
3. Alpha经现有 `wemua-app://bundle` 加载真实PNG；Beta经同一系统PNG的Data URI加载。使用生产原有完整CSP（含 `img-src 'self' data:`）和实际 `H5BundleHandler`，没有放宽CSP或引入远程脚本、HTTP服务/MapKit JS。临时测试页通过结构化 `callAsyncJavaScript` 接收参数；它不在生产包，也不是新增产品Bridge。
4. 缺少本地地图PNG时实际 `Image.decode()` 返回 `EncodingError`，尺寸为0、没有标记；没有复用固定城市图或伪造坐标。**这是资源缺失失败，不是断网/系统地图服务错误已验。**
5. 另一个测试在SDK `isLoading == true`后实际cancel，最终false；两台观察200ms均没有回调图像。定位授权前后相同，未请求GPS。这里只验证SDK取消能力，尚未验证生产任务代际、账号切换、离页迟到回调或资源回收协调器。

结构化结果：SE的[地图/投影/缺图](platform/se/MapKit-WK-real-capability-results.json)、[取消](platform/se/MapKit-real-cancel-results.json)；Max的[地图/投影/缺图](platform/max/MapKit-WK-real-capability-results.json)、[取消](platform/max/MapKit-real-cancel-results.json)。[截图索引](SCREENSHOTS.md)明确区分探针与产品页面。

## 首批不足与修正

SE首批两个XCTest断言通过，但第二张实际WK截图只有标题/空白。DOM `decode()`、几何及同源通过不足以证明画面已绘制；该批保留[原summary](platform/se-first-summary.json)、[原日志](platform/se-first.log)和[原空白图](platform/se-first/map-beta-WK-blank-before-paint-gate.png)，不计为视觉通过。

测试补充双 `requestAnimationFrame`、等待提交屏幕更新后捕获实际WK位图，并增加按实际显示比例计算的色彩覆盖门槛；随后双机两区域实际位图均显示地图。还补充了缺资源失败断言。此等待只在测试探针中，不以人为延迟代替生产加载反馈；未改产品代码。四张最终实际WK图已逐张查看，地图、原始紫色标记、光环及系统署名可见。

## 数据影响与后续契约

只读审计比较整份解析后原schema1 JSON与受保护的工程外基线，及全部原媒体文件SHA。两台分别保留4/6账号、18/18房间消息和14/10媒体文件（含侧车），全部业务字段不变；保持EN/已退出。不存在新增候选、加入、消息、钱包消费或收藏。原始凭证文件只留在权限0700目录/0600文件的 `/tmp/wemua-p4d-platform-before`，不复制进仓库。系统地图数据属于本次实际系统服务读取；没有新增App业务库或持久化地图缓存。

探针结果支持下一批采用“原生返回系统地图图像与投影所需安全DTO，Vue拥有位置页面、标记、手势、选中/确认、草稿与消息”的方向。Data URI在现有CSP下已实际可见，可优先评估其大小/内存上限和取消生命周期，避免为地图恢复原生业务页面。**本记录不将拟定能力名称加入已生效的14项Bridge契约。**

后续按依赖实施：

1. 先定义同handler的最小定位/地图DTO、系统错误、尺寸/坐标/图像资源上限及账号/页面任务代际；实现单次定位、权限/取消与真实地图render/search/reverse的系统边界。原生不判断加入/发送，不保存第二份业务状态。
2. Vue服务拥有私有位置候选、明确确认加入/幂等发送、公开字段最小化和删除归属，独立保留现有文字草稿。获取权限/浏览/选点不发送，不用示例地址补失败。
3. L50共用位置容器、L49位置消息、真实系统L51及EN/TH用途说明；Vue实现pointer全生命周期、离页清理、busy/取消/失败/重试与地图坐标一致性。原生和H5维持单次键盘避让。
4. 分别验证系统授权/拒绝、实际模拟定位、地点搜索/反查、离线/服务失败、取消/迟到结果/换账号、候选恢复/发送/删除、320/375/390/430英泰、多尺寸真实WK、Reduce Motion。当前探针没有搜索框，**未验键盘或产品英泰切换**。

完整Schema、字体/渐变精确参数、实体机和iOS17.0，以及旧Max键盘/辅助功能等缺口继续保留；不把地图动态内容、探针黑底留白或系统标签语言当作已完成的蓝湖UI。系统地图样式/地名与原稿示例有差异，后续视觉逐项登记。

## 复现

在项目根执行以下命令（只使用专用QA设备；禁止选择一遍发送的表情UI测试）：

```sh
node h5/tests/fixtures/generate-location-probe.mjs
xcodebuild build-for-testing -project WemuanoneBed/WemuanoneBed.xcodeproj -scheme WemuaAuthQA -configuration Debug -destination 'platform=iOS Simulator,id=7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F' -derivedDataPath /tmp/wemua-p4d-tests ONLY_ACTIVE_ARCH=YES
```

将生成的 `.xctestrun` 复制为 `Map-Capability.xctestrun`，只移除顶层 `WemuaAuthUITests` 项，保留 `WemuaStoreTests` 与元数据；原始文件不改。随后使用 `test-without-building`、`-parallel-testing-enabled NO`，并仅选择上述两个方法。分别使用本报告SE/Max UUID，输出到新的唯一xcresult路径；不要覆盖历史批次。原命令见各日志。

测试宿主会装Debug；完成后只对这两台终止本App，`simctl install`此前已验Release（不uninstall），再执行 `python3 h5/scripts/verify-location-map-probe-qa.py`。此脚本只读，比较当前数据与本批受保护基线、当前dist/同步资源/Release/已装App，不修改业务文件。基线不存在或已有后续用户操作时应停止本批旧基线审计，不能写回备份强行通过。

系统接口依据：[MKMapSnapshotter](https://developer.apple.com/documentation/mapkit/mkmapsnapshotter)、[Snapshot.point(for:)](https://developer.apple.com/documentation/mapkit/mkmapsnapshotter/snapshot/point%28for%3A%29)、[cancel()](https://developer.apple.com/documentation/mapkit/mkmapsnapshotter/cancel%28%29)。实际地图能否得到、显示、取消分别以上述运行结果为准。
