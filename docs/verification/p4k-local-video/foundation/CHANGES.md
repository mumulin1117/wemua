# P4-K 预览依赖：文件与版本边界

## 生产实现

- `WemuanoneBed/WemuanoneBed/NativeVideoPreviewCoordinator.swift`：唯一系统采集边界，PreviewLayer/串行队列/权限/取消/停止/租期/owner-epoch；不写业务文件。
- `WemuanoneBed/WemuanoneBed/H5ContainerController.swift`：同一 handler 三项视频能力、透明 H5 下的原生宿主、音频/照片互斥、scope 变化及并发重读等待 stop、原生 inactive hint。
- `WemuanoneBed/WemuanoneBed/Info.plist`、`en.lproj/InfoPlist.strings`、`th.lproj/InfoPlist.strings`：用途说明包含本地预览及私信位置；实际系统弹窗语言待验。
- `h5/src/services/video.ts`：账号绑定的临时 VideoSession、严格 DTO、busy/取消/超时/迟到结果/停止确认/离页清理；无持久化或远端连接。
- `h5/src/services/bridge.ts`：同 Bridge 视频临时操作，不将临时采集错误污染业务提交对账。
- `h5/src/locales/en.json`、`th.json`：16 项错误文案；入口位置不变。
- `docs/h5-migration/contracts.json`：17→20 项，新增平台依赖契约；UI/真实相机正结果 false，schema 1 不变。
- `WemuanoneBed/WemuanoneBed/H5/*`：生产构建同步输出，212 文件。没有生产人物视频或测试色块注入。

本批没有改 NativeStore、数据归属清单、关系规则、现有注册/天气/动态/房间/私信/收藏或钱包服务；登录的清理响应时序增强，不改变凭证校验。没有新后端、通信、支付或 Web 业务库。

## 测试与证据

- `h5/tests/video-client.spec.ts`：12 项客户端与真实 Bridge 临时语义。
- `h5/tests/fixtures/video-preview.json`、`video-runtime-probe.ts`、`generate-video-probe.mjs`、`platform.json`：H5 所有的系统夹具/当前生产客户端 bundle/源码哈希；固定红绿面仅测试 target 使用。
- `WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift`：13 项平台测试和注入驱动；旧 tests 未删减。完整所选排除的两个定位门槛明确保留。
- `h5/scripts/verify-video-foundation.py`：只读审计两个固定 QA 设备，全保护文件/212资源/普通可执行文件一致性。
- 本目录保存原图/回退属性/三控件切图及其哈希、全量 Web、首次/核心/最终原生结果、合成 PNG、SDK 与实际 logout 往返、普通启动截图及审计。

## 测试版本边界

1. 首轮相关 Web 21 项通过；当前完整 Web 861 项通过。后续不改 Web 生产源码，只有平台 probe 追加并发读取断言及原生修正。
2. 首次原生 13 项：双机 12/1，非法矩形先于 closed 的测试期待错误；恢复合法 host 后原生完整所选 165/165 各通过。初次编译的 actor 默认闭包、可选绑定/比较语法修复后才运行，不称初次编译通过。
3. 合成探针补 `initial-scale=1`，确保 CSS px 与 native point 相同，且实际 UIKit 合成检查绿色覆盖红色重叠区；曾误加到旧关系 HTML 的 meta 已撤回。最初错误引用整份 platform fixture 的递归打包已修正，最终仅导入所需独立夹具。
4. 增加并发 bootstrap 等待实际 stop 的门槛，双机 13/13 `*-final-*` 通过；随后只将真实 AVDeviceInput 构造移入串行队列，再构建并跑最终 `*-delivery-*`，双机 13/13 通过。完整 165 发生在最后两项原生变化之前，不能冒称最终二进制完整全量重跑。
5. 最终普通 Release 构建/安装及审计绑定本批 delivery 二进制和 212 个 H5 文件。所有实际业务保护字节不变；没有 restore 掩盖变更。

日志、当前源码哈希、结果路径及 SDK/fixture 区别见 `SOURCE_BOUNDARIES.json`。临时原始 xcresult 位于 `/tmp/wemua-local-video-{se,max}-{first,current,final,delivery}.xcresult`；核心汇总/最终附件已复制进仓库，避免只依赖临时结果。
