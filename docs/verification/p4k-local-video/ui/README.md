# P4-K：Vue 本地视频预览页（2026-11-16）

本批接 L19 的本地预览状态、资料与私信入口，复用上一批系统能力。远端通信未接入；没有人物替身、接通计时、在线承诺、通话记录或消息。真实镜头/麦克风正结果、精确视觉及设备门槛独立保留，不关闭完整 P4-K/P4/H3/H2。

**本批 Vue 本地流程已分项通过：最终完整 Web 881 项、当前平台专项双机各14项、实际触摸双机各1/1；普通 Release/215资源/数据审计一致。真实采集和精确视觉仍未完成。** [截图索引](SCREENSHOTS.md)

## 页面与业务

- `connections.video` 从旧未开放反馈改为纯资格校验，依然从当前受保护数据重查本人/真实目标/双向限制/两条关注边。不写关系或创建任何通话实体。资料页和私信页按同一个稳定 userID 打开同一容器。
- 每次明确启动、镜头/麦克风控制、布局/心跳前重新校验；资格失效时停止并刷新公开 DTO。所有采集仍经同一个 `wemua` handler，20 项/schema 1 不变；本批没有生产 Swift 或 NativeStore 新增。
- 冷启动可以恢复合法视频路由，**不自动采集**。用户点击 Start preview 才创建临时 VideoSession，相机开启、麦克风初始关闭；控制按实际原生回执回显，拒绝或失败不能假装已切换。
- busy/disabled/取消/错误/重试均可操作。停止中不假装结束，停止失败保留页面、禁用新启动/控件并允许同 context 重试；确认 stop 后才返回。heartbeat 观察到 `stopping` 也等待实际清理，不能卡在空闲。
- 标题区的更多操作先停采集，再开同一安全菜单，目标与原 userID 一致。拉黑或账号变化清理预览；原举报/拉黑持久化语义不变。
- 正常关闭返回资料或私信来源；私信原文字草稿和来源导航由同一 Vue 服务保存。私信标题仍是收键盘空白目标，实际资料入口是作者头像；没有为测试改变这项既有交互。
- 没有录制/发送文件、远端流、消费、未读增加、自动关注或 Web 数据库。原生只处理本机能力，麦克风样本丢弃，不构成匿名保证。

## 设计与布局

本批重新查看 86 稿清单、L19 version 1 原图、24 层回退属性与四项切图清单。完整 DDS 依旧鉴权失败，遵守用户暂不登录的决定；没有再次要求登录。

已知值按 375×812 逻辑尺寸使用：本机小窗 x254/y132，106×154；控件 54×54，Mic/Camera/End 使用原独立 PNG（216×216，4×）。标题 x66/y58、18/700；底部三个控件 x20/160.5/301、y709。其他设备以安全区加固定内边距/两端对齐适配，不用缩略图尺寸布局或整页背景图。

返回和更多的外观圆为 38 点、触摸为 44 点；不缩小原点击区域。输入文字区在必要状态内部滚动，三控件、返回和安全区不随其滚动；此页没有输入框，不新增键盘抬升。来源私信键盘及草稿仍沿原逻辑处理。所有操作复用处理完整 pointer 生命周期的 TouchButton，Reduce Motion 无新增运动效果。

原生预览只透出本机圆角窗口；Vue 以该窗口的外扩平面背景覆盖其余透明祖先区域，避免浏览器默认底色与原生底色混用。退出移除该页面专用透明标记，其他页面仍不透明。

### 尚存视觉差异

- 原稿是**已接通双人状态**；本地版本用明确未连接/本地预览文案占据状态区域，远端区域显示说明，不显示示例人物、绿色在线点、信号质量或 04:18。是必要业务状态差异，不称已接通稿精确还原。
- Noto Sans KR 标题字体版本没有取得，使用现有本地字体；完整根渐变/上下 scrim、精确圆角、阴影缺少可信值，延续现有色板与 16 点窗口圆角，不能称原参数。
- 返回/更多复用本地切图，缺 L19 专用 glyph；切镜头使用明确文字按钮而不虚构新图标。静音/关相机斜线是必要状态标识，无独立原状态切图，继续登记。
- 三个底部图标本身为真实原素材；没有把缺少的图层默默当成精确完成。见 [变更记录](CHANGES.md) 和设计证据目录。

## Web 与平台结果

- 完整 Web **879/879**，0 跳过/失败/flaky，发生在最后触摸范围/heartbeat/Direct 修正前。保留完整 stdout 与派生摘要；归档脚本误期待 880 后，原始全量 JSON 被相关运行覆盖，**不称原始 JSON 已保存**。[全量日志](web/full.log)、[摘要及哈希](web/full-log-summary.json)。
- 最终生产源码相关 **70/70**，随后完整 **881/881**，0失败/跳过/flaky，完整原始JSON与日志已保存：[最终全量](web/full-final-results.json)、[日志](web/full-final.log)。私信新入口验证已有文字草稿、无自动采集、返回来源和关系失效。[相关结果](web/direct-final-related-results.json)。较早 43/45/48/49 范围单独留存，不合计成全量；原879归档错误不影响这次881的原始证据。
- 原生完整所选双机 **166/166**，显式排除两个旧定位门槛；发生在 Vue heartbeat/Direct 收尾前。最新生产 H5 对应的 **14 专项各通过**；不合计为 180 项全量。[SE](platform-artifacts/se-direct-final-summary.json)、[Max](platform-artifacts/max-direct-final-summary.json)。
- 当前生产 Vue 页面 → 唯一 Bridge → 临时 NativeStore 的圆角窗口、控件和关闭已通过，只有导航变化；实际 UIKit 合成红面在小窗内可见并受限。但这是注入测试驱动，**不是真实镜头**。相机真实 SDK 双机均不可用，拒绝 ready 且不申请权限。[SE 页面证明](platform-artifacts/se-direct-final-production-page-proof.json)、[Max 页面证明](platform-artifacts/max-direct-final-production-page-proof.json)。
- 生产构建、资源校验、sync:ios、QA 及普通 Release 构建通过。215 文件在 dist/同步/QA/普通产物/双机实际安装完全一致，已装可执行文件与普通 Release 相同。[最终审计](ordinary-release/final-audit.json)。实际完整触摸使用 QA Release 的默认系统驱动；普通 Release 另作安装/启动观察，不把二者混称同一二进制全流程。

## 实际测试与数据边界

仅专用 SE3 iOS17.5（375×667）及 17 Pro Max iOS26.5（440×956，不是 430），无实体机操作。Web 英泰分别检查 320/375/390/430；不能把它当四台实际 iPhone。

平台测试前后主/备份/媒体/回执完全一致：账号4/6、房间各19、私信各8、保护文件20/16。[SE 平台审计](platform-artifacts/se-final-data-audit.json)、[Max 平台审计](platform-artifacts/max-final-data-audit.json)。实际触摸临时建立了本轮 QA A↔B 关注，最终用真实界面显式撤销，最后 EN/退出。只读审计证实两台全部保护文件（含主 JSON）与最初基线逐字节相同；没有替换/恢复文件。[SE 产品审计](native-se/data-check.json)、[Max 产品审计](native-max/data-check.json)。

首次双机触摸失败在误认资料页，未新增关注；第二次进入真实预览页后，把 aria-pressed 控件当普通按钮查询导致失败，留下本轮两条 QA 关系。失败记录和后续显式取消步骤都保留，不覆盖成一次成功。第三次完整流程各1/1通过，覆盖英文资料来源、泰文私信来源、真实无摄像头/重试、冷启动不自动采集、同目标安全菜单、返回、两方向取消关注和实际系统Reduce Motion。[SE](native-se/summary.json)、[Max](native-max/summary.json)。

## 重复验收步骤

1. `h5` 内运行 `npm test -- tests/video-ui.spec.ts tests/video-client.spec.ts tests/connections-business.spec.ts tests/touch-capture.spec.ts tests/direct-ui.spec.ts`。
2. `npm run build`、`npm run sync:ios`；需要更新原生夹具时运行 `node tests/fixtures/generate-video-ui.mjs`、`generate-video-probe.mjs`、`generate-connections-probe.mjs`，再构建 QA。
3. `WemuaAuthQA` / Release 构建后，在两台指定设备分别选 `testVideoPreview…` 14 项。涉及临时存储的实际产品组件测试不冒充真实用户触摸或镜头。
4. 对真实专用 QA A/B，通过作者头像进入资料：单向提示→双向关注→明确启动→本机无摄像头错误→重试→冷启动不自动采集→安全菜单→挂断返回。切泰语后从私信视频进入相同目标，再取消本轮两方向关注并退出至 EN。
5. 使用 `verify-video-ui-qa.py --stage product` 检查原业务/原媒体保留，关系回到原值；只允许这两名 QA 的导航、原同会话空草稿元数据和单调已读变化。严禁替换基线 JSON 掩盖失败。
6. 安装普通 Release 后，运行 `verify-video-ui-bundle.py` 比对最终数据、215资源和普通可执行文件；保留实际截图。原始结果路径与源码哈希见 `SOURCE_BOUNDARIES.json`。复核命令如下（只读，不恢复数据）：

```sh
python3 h5/scripts/verify-video-ui-qa.py --device se --stage product \
  --baseline /tmp/wemua-video-ui-before --output /tmp/wemua-video-se-recheck.json
python3 h5/scripts/verify-video-ui-bundle.py \
  --ordinary-app /tmp/wemua-video-ui-production/Build/Products/Release-iphonesimulator/WemuanoneBed.app \
  --qa-app /tmp/wemua-video-ui-qa/Build/Products/Release-iphonesimulator/WemuanoneBed.app \
  --evidence docs/verification/p4k-local-video/ui --output /tmp/wemua-video-install-recheck.json
```

## 后续门槛

真实相机/麦克风、系统权限实际语言/拒绝/中断、真实听感/扬声器等未验；两台无镜头不能补齐这些正结果。用户暂不使用实体机的决定继续有效。精确 DDS/字体/渐变/glyph、iOS17.0、其他设备、辅助功能，以及历史 Max 键盘/标题/启动问题继续保留。无真实远端音视频、StoreKit 或 P5 交付声明。
