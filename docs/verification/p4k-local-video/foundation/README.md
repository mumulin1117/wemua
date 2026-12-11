# P4-K：本地视频预览平台依赖（2026-11-16）

本批完成系统采集边界和当前 Vue 客户端的实际 Bridge 往返，**尚未开放产品通话页**。`connections.video` 的互关资格与未开放反馈保持原行为；没有远端音视频、在线状态、接通、通话时长或通话记录。下批接 Vue L19 本地预览界面及入口，不能用本批平台探针代替产品验收。用户暂不登录蓝湖、暂不使用实体机的决定继续有效。

## 实现边界

- 同一个 `wemua` handler 增加 `video.request/status/cancel` 三项系统能力，17→20 项；schema 1、资源 origin、受保护 JSON、唯一删除归属清单不变。旧批次的 17 项记录是历史状态。
- `NativeVideoPreviewCoordinator` 只负责 AVCaptureSession、相机/麦克风权限、前后摄像头、预览矩形、停止及生命周期。所有输入构造、配置、启动和停止在同一串行采集队列；UIKit 仅显示 PreviewLayer。没有照片/视频文件输出，麦克风样本直接丢弃，不传输音视频。
- 原生预览在透明 WKWebView 下；Vue 后续负责按钮、关系资格、页面、触摸、文案、返回等业务。没有 `getUserMedia`、第二 Bridge、远端服务或 Web 数据库。
- 矩形以 scale 1 的 CSS px / WebView point 对应，必须在实际容器内，圆角不超过短边一半。`start`、`camera`、`microphone`、`switch`、`layout` 严格校验参数；以 contextID/operationID 防重复或冲突，已成功操作重放不重新开启摄像头。
- 登录 owner + 原生 epoch 隔离。账号变化立即隐藏旧画面，退出/删除等 scope 变化的响应以及并发启动重读，均等待旧驱动实际停止。迟到权限和旧中断不能影响新 context；`NativeStore` 不增加业务代码。
- 15 秒心跳租期、权限/配置等待 120 秒、单 context 最多 256 个操作、32 个结束快照是平台保护参数，不是蓝湖原参数。后台、中断、越界、失效账号、真实离页和释放均停止，不自动恢复采集。权限弹窗导致的原生 inactive 与真实离页分开处理。
- 关闭正在停止时返回 `stopping`，并发 cancel 等待同一个 stop；实际结束后才确认 `closed`。相册、录音和本地视频互斥；Vue 客户端取消、超时、迟到结果不污染持久化业务对账状态。
- EN/TH 错误文案及相机/麦克风/位置用途说明已更新；语言入口仍仅 Settings。系统权限弹窗的实际显示语言未在本批验收。

Apple API 依据：[PreviewLayer](https://developer.apple.com/documentation/avfoundation/avcapturevideopreviewlayer)、[startRunning](https://developer.apple.com/documentation/avfoundation/avcapturesession/startrunning%28%29)、[采集中断](https://developer.apple.com/documentation/avfoundation/avcapturesession/interruptionreason)。

## 设计核对

已重新读取 86 稿清单及 L19 version 1 原图、24 层回退属性和四项切图清单。原图 750×1624，逻辑 375×812；187.5×406 缩略图不用于布局。L19 是双人接通态，示例人物、绿色在线点和 4:18 不得用于伪造实时连接。

无需登录即取得 Mic/Camera/End 三项独立 PNG/SVG，PNG 为 216×216（逻辑 54×54，4×）；目前仅入库到本批设计证据，未当作产品页面接通。完整 DDS、精确字体版本/根渐变及独立返回/更多/信号/切相机 glyph 和状态仍缺。没有下载或使用示例远端人物当作预览。见 [设计复查](design/review.json)、[切图哈希](design/assets.json)、[截图索引](SCREENSHOTS.md)。

## 编译与测试证据

1. 生产 H5 `resources → typecheck → vite build → verify-dist`、`sync:ios`、QA build-for-testing 及普通 Release 构建通过。最终 212 文件在 dist、同步目录、QA、普通 Release、双机安装完全一致，普通可执行文件也一致。见 [最终审计](ordinary-release/final-audit.json)。
2. 完整 Web **861/861**，0 跳过/失败/flaky；包含 12 项新客户端测试。之前的相关 21 项也通过。Web 源码在该次全量后未改变；原生清理等待与串行队列的最终调整另由下述专项覆盖。见 [Web 结果](web/full-results.json)。
3. 原生完整所选 **SE 165/165、Max 165/165**，显式排除两个既有定位门槛 `testLocationSystemMapSearchReverseUseActualProviderAndLeaveBusinessUntouched`、`testLocationActualSimulatorOneShotWithExplicitSetup`。没有把排除用例称为通过，未将本批标为所有原生测试通过。见 `platform-artifacts/*-core-summary.json`。
4. 随后补齐“并发 bootstrap 不能绕过硬件停止等待”和设备输入构造串行化；最终当前二进制 **13/13 各通过**。此结果与之前的 165 分别登记，不合计成一个全量批次。最终证据为 `*-delivery-*`，较早 `*-final-*` / 无后缀证据保留。见 [SE](platform-artifacts/se-delivery-summary.json)、[Max](platform-artifacts/max-delivery-summary.json)。
5. 当前 Vue VideoSession → 唯一 Bridge → 注入平台驱动实际往返，八项标志全真；覆盖 owner、媒体互斥、取消和无假连接。实际 UIKit 合成 PNG 中原生红色测试面可见，H5 绿色控件在重叠区域覆盖原生（SE 400 / Max 900 个像素），不是只检查两个分离色块。**色块是测试驱动，不能当真实摄像头或 L19 视觉验收。**
6. 实际系统 SDK 两台均 `cameraAvailable:false`，正确失败且不申请权限、不生成 ready、不写业务。真实相机/麦克风正结果仍未验，不能以夹具通过替代。Vue logout + 并发 storage.read 的最终证据同时确认立即隐藏及等待实际 stop。[SE SDK](platform-artifacts/se-delivery-actual-sdk-no-camera.json)、[Max SDK](platform-artifacts/max-delivery-actual-sdk-no-camera.json)。
7. 首轮 13 项两台各 **12 过/1 失败**：租期/布局测试先把 host 缩至 100 宽，再用原 210 宽矩形期待 `video.closed`，实际被正确的越界校验先拒绝。修测试恢复合法 host 后再验证 closed，不放宽产品校验。首次结果/日志保留。早期编译语法与 probe meta 修正也记录在 [变更与版本边界](CHANGES.md)。

## 数据与实际安装

仅使用专用 SE3 iOS17.5（375×667）及 17 Pro Max iOS26.5（440×956；不是 430）。所有平台写入在临时受保护测试文件内执行；没有对实际账号创建通话/消息/媒体。普通 Release 重新安装（没有卸载、抹除、恢复或改写数据），实际启动并截图；最后为 EN、退出登录。

前后审计对主 JSON、迁移备份、全部媒体/元数据/回执逐字节比较：SE 20 文件、Max 16 文件全部一致；账号 4/6、房间消息各 19、私信各 8 保持。原始基线只在 `/tmp/wemua-local-video-before` 0700/0600，不复制到仓库；仓库仅存哈希和非个人统计。审计脚本只读，见 [最终审计](ordinary-release/final-audit.json)。

## 可重复执行的验收

先在 `h5` 运行 `npm test -- tests/video-client.spec.ts tests/location-bridge.spec.ts` 或完整 `npm test`，然后 `npm run build && npm run sync:ios`。`node tests/fixtures/generate-video-probe.mjs` 仅重建 H5 所有的 QA fixture，并须重建 QA 测试包。

QA 用 `WemuaAuthQA` / Release / `ENABLE_TESTABILITY=YES` 构建，明确只选 `WemuaStoreTests/WemuaStoreTests/testVideoPreview…` 的 13 项，在上述两个专用 simulator ID 上 `test-without-building`。不要与同 DerivedData 的 build-for-testing 并发。预期实际 SDK 没摄像头，不能通过删除断言变成预览成功。

安装普通 Release 后运行：

```sh
python3 h5/scripts/verify-video-foundation.py \
  --release-app /tmp/wemua-local-video-production/Build/Products/Release-iphonesimulator/WemuanoneBed.app \
  --qa-app /tmp/wemua-local-video-qa/Build/Products/Release-iphonesimulator/WemuanoneBed.app \
  --baseline /tmp/wemua-local-video-before \
  --output /tmp/wemua-local-video-readonly-audit.json
```

## 尚未完成与下一批

- Vue L19 页面、资料入口承接、关系重查、实际按钮/触摸、安全菜单、明确本地预览提示、权限拒绝/取消/失败和返回，留下一批；目前产品入口仍显示未开放。
- 下一批使用真实本地三控件素材，不显示远端人物、接通计时或在线状态。重新核对 scope/互关/双向拉黑后才请求能力；不能因已完成平台依赖跳过业务校验。
- EN/TH 320/375/390/430 页面矩阵、SE/Max 产品触摸/Reduce Motion/Safe Area 与新页面无键盘干扰，尚未开展；本批只是两个尺寸的原生/H5 合成与普通欢迎启动观察。既有 Max 软件键盘/标题/启动问题也未被本批关闭。
- 真实相机、真实麦克风、系统权限/中断、听感/扬声器、实体机及其余系统版本留待可用环境。两台 simulator 无相机不是实体能力失败证据，也不是正结果验收。
- 精确 DDS、字体、渐变、缺失 glyph、真实地点搜索/反查及历史设备等门槛保持；不关闭完整 P4-K/P4/H3/H2、P5/P6。
