# P4-H：Vue 私信照片产品闭环

2026-11-13 实施/分阶段实操；2026-11-16 续验最终产物（本子批证据已收尾，完整阶段仍开放）。承接[照片权限与事务依赖](../foundation/README.md)，本批开放 L26 Photos/Camera、单图候选/确认、真实照片气泡及查看器。Vue 优先，复用唯一 wemua Bridge（17 项）、原 schema1 JSON 和原生受保护媒体边界。不开放私信语音/表情/位置或真实通信，不标完整 P4-H/P4/H3/H2 完成。

用户再次确认暂不登录蓝湖、暂不使用实体机。完整 Schema/精确素材及实体能力缺口继续保留，不以回退属性或测试平台探针替代。

## 实现与视觉依据

房间单图组件提取为共用 `ChatPhotoComposer`，通过 target.kind/id 分别使用原 Vue chat.photo/direct.photo 服务；没有第二套照片业务、第二 Bridge 或 Web 库。私信无需加入房间。先保存私有操作，再系统选择并验证真实文件；保留/重进恢复同一候选，明确发送后才创建消息并更新摘要，失败保留且允许重试，不确定结果重读同 ID。文字草稿独立，照片发送不清空文字。

Photos/Camera 托盘使用实际本地切图。L26 私信容器与头部、L72 的 116×150 照片、L74 的附件托盘共用状态，未把整页截图作为 UI。重新查询 86 稿目录，L26/L72/L74 取得 42/46/62 层回退属性；完整 DDS 仍因登录失败缺失。详见 [设计检查](design/analysis.md)、[本地资源摘要](design/local-assets.json)及[截图核对](SCREENSHOTS.md)。

原图逻辑 375×812，750×1624 PNG 为 2 倍，目录缩略 187.5×406 不参与布局。托盘颜色经 ImageIO 按 PNG 内嵌 sRGB 重绘为 28，CSS 为 rgba(28,28,28,1)。此前 AppKit 校准转换得到 37 的结论错误：可比实际截图复核显示当前37确实比原图28偏亮，已撤销并保留错误采样证据，见 final-tray-imageio-comparison.json。最终28已独立构建/双机实拍，原图与双机两语五个样本均为28，见 srgb28-final-color-check.json；原 DDS 填充仍未取得。长泰语/小可用高度延用伸缩和滚动，未删除图标/文字。

私信照片使用相同 PhotoImage/PhotoViewer，失败有真实反馈和重新读取。为避免 WebKit 已解码图片在重新挂载/账号/重试时复用，媒体 URL 加临时 view/account/attempt query；业务仍只落稳定 mediaID，原生仍按当前登录参与者验证资源，伪造 query 不授权。输入框保留编辑能力，弹层使用祖先链 inert 隔离，关闭后恢复可见消息已读。

原生仅另修无变化天气投影提交重排整表的兼容问题：相同当前账号天气行保持既有数组顺序，实际天气修改仍沿原所有者合并。没有增加原生发送规则或削弱参与者/文件所有权保护。

## 编译与 Web 验证

- 最终28色值版 resources/typecheck/build/产物校验、sync:ios、WemuaAuthQA Release 测试构建及普通 Release 通过，日志为 srgb28-h5-build/srgb28-h5-sync/srgb28-native-qa-build/srgb28-release-build.log。此前 h5-build 等为37中间版。
- 28最终版完整 Web **762/762**，0 失败/跳过/flaky，见 [最终原始结果](web-full-762-srgb28.json)。37中间版结果 web-full-762-final.json 单独保留，不是最终色值证据。包含英泰×320/375/390/430、照片选择/保留/发送/冷恢复、失败重试、拉黑历史、输入独立、URL 隔离，以及原房间/发布/认证/天气/目录/测试/安全/私信文字回归。新增照片页面用例 13 项。
- 先前目标集 **65/65** 与色值更改前全量 **762/762** 保留；最终结果以上述当前颜色版为准，不合并成额外独立覆盖。
- 首轮目标集 47通过/3失败：长文字导致输入高度增长，原测试底部预期不成立；图片重新挂载复用已解码缓存。重复未修改运行及第三轮 11通过/1失败均保留。随后修正生产临时资源视图与夹具 jpg query 匹配；被主动中断的定位运行不计通过。
- 首次完整运行磁盘耗尽没有有效结果，清理仅本线程旧构建缓存（保留 Products、xcresult、源文件和所有 App 数据）。下一全量 761通过/1失败为共用弹层重复报错文案；修正为单次声明后全量通过。清理与首轮系统安装失败见 build-cache-cleanup/disk-full-first-run.json。
- 续验首次启动被旧 Wemua Vite 占用 4173 阻止，0 项执行；核对所属进程后只停止该预览，未操作另一项目的服务器/测试。新运行 762 全过，见 [续验环境记录](resumed-infrastructure/README.json)。

## 所选原生与最终产物

专用双机所选 WemuaStoreTests 各 **134/134**（0失败/跳过），包含新增天气数组顺序回归，仍明确排除真实地点正结果和未设环境的单次定位两项；不能称全部136项通过。当前 Vue→唯一 Bridge→生产资源 origin 探针各15个标志全真，包含实际 JPEG 解码和伪造 account query 仍拒绝第三方，见 [SE](platform-artifacts/se-direct-photo-current-runtime.json) / [Max](platform-artifacts/max-direct-photo-current-runtime.json)。测试 Store 为临时保护目录。

SE134发生于最终CSS色值修正前；之后仅托盘CSS和UI测试53包装变化，NativeStore、BusinessRuntime、StoreTests及安全JS没有变化，见 [源码差异](srgb28-source-delta.json)，没有为色值重复无关存储回归。Max134在最终28产物执行。最终双机53与Web全量分别覆盖当前UI，计数不混为同一次全环境运行。

最终普通 Release 已重新安装并无参数正常启动两台；212个 dist/同步/普通Release/实际已装资源逐文件相同，可执行文件也一致，见 [最终只读审计](installed-srgb28-bundle-data.json)。最终当前源码摘要为 srgb28-tested-source-hashes.json；tested-source-hashes.json为较早37版。未修改transport方法、schema1或安全源，不因后续文档更新重新构建资源。

## 实际 WKWebView 操作

只使用专用 SE3/iOS17.5（375×667）与 17 Pro Max/iOS26.5（440×956）。没有修改设备时间、清空 App、卸载、重建账号或重置其他模拟器。

- test49：系统相册取消、相机不可用明确反馈、真实选择图片、Keep、杀进程恢复同候选；B 看不到 A 的候选或文字。after-space 分批各 1/1。
- test50：实际系统 Reduce Motion 开启并恢复；A 泰语明确发送真实候选，文字仍在；照片/摘要/杀进程后图像仍可读；仅清空专用 QA 文本；B 实际读取并查看。completion 分批各 1/1。
- test51：创建第二候选并丢弃，原已存附件仍可查看。completion 分批各 1/1。
- test52：37中间版只读取原保存照片，检查英泰托盘各四入口可触达、发送者查看及 B 查看，不新增消息。SE 1/1；Max先安装中断、后Vue启动失败均保留。test53以最终28产物、显式允许现有本地页重试再验，不覆盖52失败；最终53双机各 **1/1**，同时通过同一基线数据审计；本次未触发原生错误页重试，不把最终正常启动称为已复现/解释先前失败。

前阶段 38 张实际截图及 final 截图分别保留来源/hash，见 [SCREENSHOTS](SCREENSHOTS.md)。49 较早版本仍有重复错误分支；50/51 已含单次错误和天气顺序修正，37中间颜色由52、最终28由53独立复核，不能把早期图当最终颜色图。

Max 续验首次停在 CoreSimulator installApplication/host MIG 等待、未进入 test52 方法；进程采样和实际 Home 截图已留。明确取消后 xcresult 报 0通过/1个 runner 错误（Testing was canceled），不称产品通过或 0/0。仅重启专用 Max 后另批复验；观察循环在关闭期间遇到容器变化已补 CalledProcessError 容错，实际测试退出/结果/数据断言不放松。

## 数据审计

每台仅刻意保留一条 QA 私信照片（原4条→5条），同 test49 选取的 operationID/mediaID；保留所选 JPEG+sidecar 两个文件。第二候选无残余，文字草稿先实际保留后在输入框清空。账号仍4/6、房间消息仍19/19，其他账号/业务/备份/旧媒体/回执逐项检查。所有平台 Store 测试在临时目录，不能拿测试注入当作实际系统选图。

**顺序变化单独披露：** 最早实操触发既有天气投影重排数组，4/6 行的字段内容完全相同，但顺序及整份主 JSON 字节已变化。见 [前后摘要](mood-order-compatibility.json)。没有恢复原 JSON 掩盖问题；修复后要求内容保持且顺序与首次变化后的 checkpoint 一致。不能沿用依赖批次“整份主 JSON 逐字节不变”的结论。其他原保护文件继续逐字节相同；导航、A/B 可见消息已读和本批照片是授权变化。

## 未完成项与下一步

模拟器 Camera 不可用，不能证明实体相机/权限通过。Max 曾实际出现本地页面启动失败/原15秒watchdog错误页；最终正常运行没有解释其根因，也未触发实际Try again，不关闭启动稳定性门槛。

私信语音另需参与者 AAC 授权、私有原音/处理候选、GC 与同一删号清单，再接 Vue 共用录音/试听/明确发送；不能直接公开房间音频。Expression/Location 暂不开放，提供可关闭反馈，不伪造执行成功。

Max 冷聚焦完整软件键矩阵失败、旧标题间歇上移未解释、精确字体/根渐变/完整 Schema、实际麦克风讲话/60秒/中断/听感、真实地点正结果、Thai IME、iOS17.0/实体机/辅助功能独立门槛仍保留。本批照片及局部视觉不能关闭这些门槛。

## 可执行复验

1. h5 执行 npm run build、npm run sync:ios、npm test；原生先 build-for-testing WemuaAuthQA，再 build 普通 Release。资源必须为本地产物；对照本目录 srgb28-tested-source-hashes 和最终产物审计。
2. Web 单独运行 direct-photos-ui、direct-ui、room-photos-ui、photos-ui 与对应 business 测试。检查错误后候选/输入保留、重试只有同一条消息；取消不发送、不自动加入/关注。
3. 专用双机已有本批 QA 照片时，用 run-direct-photo-ui-qa.py 的 --stage 53 只读重验（显式允许已有本地页面失败的 Try again，一次失败及是否实际重试单独记录）；49–51 会刻意选择并发送 QA 内容，不能在未知用户设备盲跑或重复发送，也不能通过直接编辑 JSON 初始化。
4. 所选 WemuaStoreTests 必须明确排除两个未满足环境/真实地点正结果的既有位置用例，不能称全部原生用例通过。检查当前 Vue→唯一 Bridge→生产 origin 的实际 JPEG 解码与第三方 query 伪造拒绝。
5. 普通 Release 装回两台专用模拟器并正常启动，再运行 verify-direct-photo-ui-bundle.py；它只读核对原文件、稳定照片/操作 ID、账号/消息数量、无关业务、数组顺序和安装资源/可执行文件，不恢复或写入数据。

最终普通启动截图为 srgb28-se/max-ordinary-release-welcome.png，仅证明普通启动，不替代上述照片截图。

完整文件与业务影响见 [CHANGES](CHANGES.md)。仅关闭有证据子项；后续结果须附原始输出，不以本文预期代替实测。
