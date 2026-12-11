# 2026-12-07 Share moment 一直禁用的修正

## 原因与本轮行为

原 `canPublish` 同时校验有效内容和已选情绪。当天没有打卡时新草稿的情绪为 null，即使完成照片、语音或投票，按钮仍被整体禁用，无法引导下一步。

- 有有效正文或已确认的照片/语音/投票，且文件检查完成后，Share moment 可点击，正文可按原规则为空。
- 缺情绪时，点击先收起键盘，打开已有情绪选择器。取消保留内容；选好情绪不自动发布，仍需再次明确点击 Share moment。
- 已有情绪时，点击直接沿用原保存与发布事务。
- `canPublish` 的默认行为仍要求情绪，只有按钮准备度检查传 `requireMood: false`。实际 `publishing.submit` 仍独立要求情绪、有效内容、真实媒体及稳定提交ID，不允许用该UI选项绕过事务校验。
- 空白/话题单独存在、超长文字、无效投票、未完成录音、失效媒体或处理中仍保留原禁用与失败反馈。
- 不伪造默认情绪，不要求用户先返回首页打卡，不把本条动态选择改写为每日记录。失败保留内容、提交幂等和账号隔离机制不变。

## 修改文件

- `h5/src/components/ComposePage.vue`：按钮内容准备度、缺情绪时的引导与收键盘、情绪取消测试标识。
- `h5/src/business/publishing.ts`：给既有纯校验函数增加可选 `requireMood` 参数，默认严格；事务发布校验未放宽。
- `h5/tests/publish-ready.spec.ts`：24种媒体/语言/宽度组合，无正文、无初始情绪时的准备、点击、取消、补选与真实保存。
- `docs/WEMUA_PRODUCT_RULES.md`、`docs/WEMUA_H5_MIGRATION_PLAN.md`：登记交互含义及业务边界。
- 本目录：当前验收结果与只用于临时QA工程的实际UI测试。产物已同步iOS H5资源。

## Web 验证

最终 **71/71 通过，零跳过**：本轮24项，以及原发布业务/发布UI/照片UI/语音UI共47项。生产最终代码含打开情绪选择前收键盘；不是把早一版的71项重复相加。

本轮24项为照片/语音/投票 × 英泰 × 320/375/390/430：从正文为空、当天情绪为空的新草稿操作，完成实际Vue附件准备后检查按钮启用；点击打开情绪选择，取消后内容保留；补选 quiet 后再次确认发布，保存一条正确作者、空正文和对应媒体的帖子，情绪快照为 quiet，每日记录保持原空数组。

原套件覆盖空内容、文字字素上限、投票规则、照片选择/排序/删除/媒体互斥、录音/试听/变声/拒绝权限、处理/写入失败保留与重试等。Web使用既有原生边界夹具，Vue执行生产业务规则，不把浏览器模拟采集当成实际iOS麦克风录音。

结果为 `web-results.json`，24张新截图在 `web/`。

```sh
cd /Users/linqian/Documents/wemua/h5
npx playwright test tests/publish-ready.spec.ts tests/publishing-business.spec.ts tests/publishing-ui.spec.ts tests/photos-ui.spec.ts tests/voice-ui.spec.ts --output=/private/tmp/wemua-publish-ready-web-new
```

## 构建与实际 WKWebView 验证

- 生产构建、Vue/TypeScript、英泰键和资源审计通过，332个清单产物。保留原主JS大于500kB的体积提示，无构建错误。
- `sync:ios` 通过，无生产Swift、Bridge或存储schema变更。
- 仅专用SE3/iOS17.5（375）、15 Pro Max/iOS17.5（430）及隔离包 `com.lisBuatoia.WemuaP7Auth20261201`，未覆盖原App、未使用实体机、未清数据。
- 本轮开始已确认隔离当前账号原无发布草稿、无活跃成功回执、无本人帖子。实际测试明确新增带 `QA share readiness EN/TH` 标记的投票，原账号/帖子保留。
- `qa/P7JourneyTests.swift` 实际操作英泰：空编辑器禁用 → 建立完整投票 → Share moment 启用 → 点击弹出情绪选择 → 取消保留 → 再选quiet → 再确认分享 → 原生保存成功页 → 返回来源。实际新增内容与结果以本目录最终数据核对为准。

### 过程中的失败与零用例

- 首轮SE脚本按卡片完整框中心点击被底部裁切的Poll区域，实际未进入投票页；缺少阶段断言导致把QA题目误填进正文。未生成帖子，失败附件在 `se-initial-failure/`，日志 `ios-se-initial.log`。
- 调整后的SE v2虽然xcodebuild退出成功，却实际执行0项；导出空清单在 `se-zero-tests/`，日志 `ios-se-zero-tests.log`。不记为通过。最终改用全新QA构建目录并选择完整测试Target，要求实际用例与截图证据。
- Pro Max首轮按高层tap/持续键盘路径在第二选项不可触达处失败，未生成帖子；失败附件在 `pro-max-initial-failure/`，日志 `ios-pro-max-initial.log`。最终QA改回系统坐标触摸、先将媒体控件滚入可见区、等待正确投票页、每个字段完成后真实点Done收起键盘。
- 仅通过实际界面丢弃上述已确认属于本轮脚本、此前原本不存在的QA草稿，不直接清业务文件或其他账号草稿。生产滚动/设计布局没有因脚本失败被改动。

最终v3双机各 **1/1 通过**，均含英泰完整实际投票发布流程，零跳过。SE实际执行147秒、Pro Max146秒，均有非零用例、截图及持久数据证据；日志为 `ios-se-final.log`、`ios-pro-max-final.log`，结果包为 `/private/tmp/wemua-publish-ready-se-v3.xcresult`、`/private/tmp/wemua-publish-ready-max-v3.xcresult`。不把失败批次或零用例改称通过。

最终12张独立系统截图，稳定名称副本不重复计数：

- SE英文：[附件就绪可分享](se/en-poll-share-enabled.png)、[选择情绪](se/en-choose-feeling-before-publish.png)、[发布成功](se/en-poll-published.png)。
- SE泰文：[附件就绪可分享](se/th-poll-share-enabled.png)、[选择情绪](se/th-choose-feeling-before-publish.png)、[发布成功](se/th-poll-published.png)。
- Pro Max英文：[附件就绪可分享](pro-max/en-poll-share-enabled.png)、[选择情绪](pro-max/en-choose-feeling-before-publish.png)、[发布成功](pro-max/en-poll-published.png)。
- Pro Max泰文：[附件就绪可分享](pro-max/th-poll-share-enabled.png)、[选择情绪](pro-max/th-choose-feeling-before-publish.png)、[发布成功](pro-max/th-poll-published.png)。

人工查看SE英文附件就绪页及Pro Max泰文成功页：正文为空、情绪未选时 Share moment 已为现有启用渐变状态；实际点击可进入选择，之后成功页为保存后的结果。成功截图含尚在显示的既定2秒保存成功Toast，不把它当作无遮挡成功页的精确排版证据。原素材、布局和其他组件保持，不以该状态核对声称全页面精确视觉还原。

### 实际数据影响

`data-audit.json`：每台隔离QA仅新增2条空正文、quiet情绪、两选项、截止时间为提交后24小时的QA投票及相应发布记录。原帖子内容和顺序、其他社区字段、所有账号、每日情绪记录、其他账号发布记录、其余顶层域均保持；结束无未完成草稿或活跃成功回执，英语偏好恢复。最终顶层变化只有 `community` 与 `publishingByAccount`，导航最终回到原状态。没有实际照片/语音文件、聊天消息、Coins消费、充值或抽卡操作。此核对限本轮被操作的两份QA主JSON，不扩大为全部设备文件字节审计；原App没有安装覆盖。H5与iOS同步产物亦已逐文件核对一致。

## 人工复验与未验证范围

1. 当天未打卡时进入 Share a moment，正文留空，分别完成 Photo、Voice 或 Poll 的确认步骤。
2. 确认 Share moment 已可点。若尚未选情绪，点击应出现选择器；取消后附件保留。
3. 选好情绪，再点分享，只有真实保存成功后才进入成功页；已有情绪时应直接提交。
4. 移除所有内容、留下无效投票或未完成录音时，按钮仍应禁用；失效媒体按原有提示重试。

没有重新取得蓝湖完整标注，不称全页精确还原；控件沿用现有素材、字体、间距与状态样式。实际iOS验收本轮仅投票，照片/语音完整输入发布通过Web原生边界夹具验证，未新验真实iOS相册/麦克风、媒体权限、中断或泰文IME输入。键盘实际录入为ASCII QA文案与Done路径，不替代全部系统软键盘场景。实体机、iOS17.0/26.5及其他阶段旧门槛保留。
