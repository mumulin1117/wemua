# P4-D 系统位置依赖验收

**同日后续：** Vue位置业务与公开投影/删除的独立批次见[记录](../vue-business/README.md)。当前页面/系统权限/正常地点匹配仍未全部完成；本文件保留前一99项批次的失败事实。

2026-11-13。本批已落地同一Bridge的系统定位/地图边界，**未完成产品位置流程，且正常地点匹配仍有一个未通过验收**。不关闭P4-D/H3/H2或项目。用户暂不登录蓝湖、暂不使用实体机继续有效。

## 实现与影响

- 新 `NativeLocationCoordinator` 只负责CLLocationManager一次定位、MapKit地图/搜索/反查、权限/精度与内存任务清理；没有候选、加入、消息或其他业务方法。严格DTO、输入/图像上限、单current/最多4任务、超时、迟到结果和owner/epoch保护详见[生效契约](../FOUNDATION.md)。
- `H5ContainerController` 沿同一主frame/可信origin的 `wemua` handler增加 `location.status/request/cancel`，共17项；绑定预期账号、合并在途重复请求、取消旧会话，不缓存完成坐标/地图响应。
- H5 `bridgeCall` 保留普通业务语义，为位置读取提供对应超时/自动同Bridge取消，避免把位置取消误当成不确定业务提交而锁住后续操作。8条错误文案来自同一EN/TH JSON；语言入口不变。
- Info.plist/en/th InfoPlist.strings仅增加使用期间位置用途说明，不申请后台/Always/临时全精度。当前产品入口仍未开放，普通启动不请求位置。
- 测试数据/QA脚本仍在 `h5/tests`，系统状态测试使用注入source并明确标识；实际系统单次回调、真实地图服务及真实WK Bridge分别另验，不混为同一证据。

未改NativeStore/业务模型、schema1或业务JSON字段，未增加App地图缓存、Web库、后端或第二Bridge。没有房间候选/发送/删除归属实现被默认为完成。

## 编译

- 最终[Debug测试构建](native-build.log)、[补WK图测试构建](native-WK-map-build.log)、[Release](release-build.log)通过。新位置源码的actor警告已修正；Release保留既有PhotoPicker Swift6捕获警告，未顺带改相册业务。AppIntents无依赖提取提示也不当作构建失败。
- [H5生产构建/资源审计](h5-build.log)、[typecheck](h5-typecheck.log)、[sync](h5-sync.log)通过。194审计载荷+manifest共195文件；本次JS包含新增位置取消/超时和错误翻译，不能说产物与上一批完全没变。
- 测试宿主结束后只在两台专用模拟器安装本批Release，不卸载或擦除。最终dist/同步/Release/已装H5逐文件一致，主可执行文件也一致，见[审计](bundle-data-check.json)。

## 测试结果（分别计数）

- [Web](web.log)：26/26，涵盖原业务服务及位置abort→原生cancel、只读超时/坏响应不污染业务不确定状态；已有不确定写入期间允许status/cancel，禁止新位置请求。未运行完整Web套件，未以这26项宣称所有页面通过。
- SE3/iOS17.5/375pt：[最终99项](se-final-summary.json) **98通过、1失败、0跳过**，见[原日志](se-final.log)。
- iPhone17 Pro Max/iOS26.5/**440pt**：[最终99项](max-final-summary.json) **98通过、1失败、0跳过**，见[原日志](max-final.log)。
- 最后只扩充测试代码以验证真实地图payload经过生产Bridge后实际绘制：双机分别[1/1](se-wk-map-summary.json)、[1/1](max-wk-map-summary.json)，见[SE日志](se-wk-map.log)、[Max日志](max-wk-map.log)。这不是把失败的地点匹配用例复跑成绿；99项批次与该专项分开。

99项包括既有86项和新增13项位置边界测试；新增12项通过，真实地点匹配一项失败（两个正结果断言）。已通过的覆盖范围：权限未决定/拒绝/受限、单次采集、旧/未来时间与无效精度、取消前权限回调、显式操作重试/忙状态、Task取消/超时/主动suspend、账号替换/旧信封、类型/尺寸白名单、实际WK owner拒绝/在途去重/完成响应不缓存及退出撤销。模拟状态源不证明实际系统授权弹窗或真实后台/路由流程。

### 实际系统采集证据

两台明确使用CLI只给本QA App授予位置权限，并设置公开QA坐标37.3349/-122.0090；原实际权限均为notDetermined，见[设置](system-setup.json)及[SE原状态](diagnostics/se-pregrant-provider-progress.json)/[Max原状态](diagnostics/max-pregrant-provider-progress.json)。真实 `SystemLocationSource` 调用CLLocationManager.requestLocation/delegate，未注入位置source；结果与指定坐标一致、系统时间戳新鲜、实际horizontalAccuracy=5，见[SE回调](se/Location-actual-system-one-shot.json)、[Max回调](max/Location-actual-system-one-shot.json)。

**这是实际API读取模拟定位，不是实体GPS，也不是L51授权弹窗通过。** 未因测试取得位置而建立成员、发送消息或保存位置。测试后已clear模拟坐标，并只reset本App的位置权限以恢复此前未决定状态，命令均成功，见[清理](system-cleanup.json)；未重置相机/麦克风或其他设备权限。

### 真实地图与实际WK证据

实际MKMapSnapshotter返回有街道/地名/系统署名的PNG；同一生产handler将Data URI完整返回WK，`Image.decode`像素与返回DTO一致，等待绘制后的实际WK位图也有地图内容。专项JSON：[SE](se/Location-boundary-actual-bridge.json)、[Max](max/Location-boundary-actual-bridge.json)。

已逐张查看[SE实际WK图](se/Location-boundary-actual-WK-bridge-map-not-product.png)、[Max实际WK图](max/Location-boundary-actual-WK-bridge-map-not-product.png)。这是带明确QA标题的临时诊断页，不是L50产品UI：没有通过蓝湖整页、输入、键盘、安全区、英泰样式或触摸手势验收。前批原始标记/光环与投影的证据仍在[探针](../PLATFORM_PROBE.md)，未用该临时页替代产品页面。

### 未通过：正常地点匹配

真实Alpha区域的原查询Apple Park、追加宽泛查询coffee及该点反查，两台均返回实际空结果。代码仅将SDK明确“无地点”错误映射为空列表，没有补固定地址；网络、服务器、限流仍是失败。原门槛要求真实正结果，**仍未通过**，没有删除断言、skip、注入地点或写死结果来变绿。

最终结构化证据：SE的[完整处理记录](se/Location-boundary-real-provider-progress.json)、Max的[完整处理记录](max/Location-boundary-real-provider-progress.json)。其中phase=complete只表示调用链结束，不表示验收通过；各places数组真实为空。地图本身可用不证明搜索/反查服务正常。

首SE96项95通过/1失败见[summary](se-first-summary.json)/[日志](se-first.log)；诊断得到[MKErrorDomain/4](se-provider-diagnostic.log)，后续修正空结果语义后正结果仍失败，见[第二诊断](se-provider-second.log)。Max首批[95/96](max-first-summary.json)也保留。没有反复重启设备、改变系统时间或改用其他后端补齐。

## 数据影响

[只读审计](bundle-data-check.json)将两台**整份**解析后JSON与原受保护工程外基线比较，并比较全部媒体文件SHA：SE4账号/18消息/14媒体文件，Max6账号/18消息/10媒体文件均不变；schema1、EN、已退出保持。媒体计数含侧车。天气、旧草稿、收藏、钱包及其他账号字段均包含在整份比较中。

原JSON含凭证，仍只留工程外权限0700/文件0600的私有基线目录，不进仓库。测试中的fixture账号/业务写入只发生在每个XCTest自己的临时NativeStore；不能把这些fixture写入当成产品位置发布。

## 下一批与缺口

1. 保留搜索/反查正结果门槛，后续在可返回地点的系统服务环境补验EN/TH真实查询及坐标/名称一致性。现有两台同样空结果，原因未证实，不擅自归因网络/国家或请求GPS来绕过。
2. 继续依赖已满足的Vue工作：位置候选/独立文字草稿、明确确认/原子消息、公开字段与删除归属；再接L50/L49页面、真实系统L51及失败/空结果/重试。没有正结果时不显示示例地点，不伪造发送。
3. 产品全流程仍需320/375/390/430英泰、Safe Area/键盘、pointerdown/move/up/cancel/lostcapture、取消/离页/后台/换账号/冷恢复、Reduce Motion与实际系统授权允许/拒绝。Max设备本身440pt不能替代430pt矩阵。
4. 精确Schema/字体/渐变、实体机、iOS17.0、系统弹窗与内部语言选择的实际关系，以及旧键盘/辅助功能缺口仍保留。静态原资源和SDK动态地图差异按产品批次逐项核对。

## 复现步骤

先读[契约](../FOUNDATION.md)，只选择本报告两台专用UUID；不要运行带一次性加入/发送副作用的UI用例。

1. `node h5/tests/fixtures/generate-location-probe.mjs`生成Vue侧平台数据；在h5依次运行`npm run build`、`npm run sync:ios`、`npm test -- tests/location-bridge.spec.ts tests/business.spec.ts --workers=1`。
2. 用WemuaAuthQA、Debug和专用SE执行build-for-testing，见[native-build](native-build.log)。从生成xctestrun复制配置，只移除WemuaAuthUITests目标。实际系统用例必须明确设置WemuaStoreTests.EnvironmentVariables.WEMUA_LOCATION_SYSTEM_QA=1，并只给本QA App grant location、设置上述QA坐标；未指定时该方法会skip，不能当实际系统通过。
3. 分别对两UUID `test-without-building -parallel-testing-enabled NO -only-testing:WemuaStoreTests`，输出新唯一xcresult路径。当前预期会保留正常地点匹配失败；不得删断言后宣称通过。SDK权限/坐标前置步骤与结果分开存档。
4. 若只补实际Bridge地图图片，选择`testLocationCommandsUseOnlyActualWKBridgeAndDoNotReplayPrivateResults`。它用fixture位置源验证生命周期，地图本身实际调用系统SDK；不会请求系统GPS权限或写App业务数据。
5. 结束后clear模拟坐标、reset本App location，构建并install当前Release（不uninstall/erase），再运行只读审计脚本，指定该Release、输出路径及本批scope。基线已含后续用户操作时停止旧基线比较，不写回备份强行通过。

原构建/执行命令均在日志开头，源码SHA与产物记录见[source-hashes](source-hashes.json)。本批没有自动提交或更改实体设备。
