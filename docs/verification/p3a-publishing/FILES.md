# 本批文件与职责

以下链接相对此证据目录。完整源码 SHA256 见 [source-hashes.json](source-hashes.json)，生产产物见 [bundle-consistency.json](bundle-consistency.json)。保留仓库此前的全部 staged/untracked 工作，未 reset、stage 或提交。

- [publishing.ts](../../../h5/src/business/publishing.ts)：账号主草稿、版本冲突、话题/投票/正文校验、原子发布/成功回执、防重复和来源导航事务。
- [models.ts](../../../h5/src/business/models.ts)：可选发布字典、草稿/回执/投票字段及旧帖子兼容字段。
- [runtime.ts](../../../h5/src/business/runtime.ts)：同一业务队列接入发布意图、隔离DTO、日期转换、话题显示与按时刻排序；不引入原生业务方法。
- [rules.ts](../../../h5/src/business/rules.ts)：允许compose和myMoments合法恢复路由。
- [moment-topics.json](../../../h5/src/data/moment-topics.json)：五个稳定话题及英泰标题，独立于房间搜索/推荐。
- [state.ts](../../../h5/src/services/state.ts)：可选发布DTO，离开/完成时接收原子导航状态。
- [ComposePage.vue](../../../h5/src/components/ComposePage.vue)：共用编辑器、话题、投票、成功状态与草稿/取消/重试/冷恢复；后台防抖、输入焦点和手势清理。
- [publishing.css](../../../h5/src/styles/publishing.css)：蓝湖尺寸/颜色/阴影、内部滚动、主题焦点、安全区和键盘底部操作；不改认证和搜索样式。
- [MainApp.vue](../../../h5/src/components/MainApp.vue)：中央发布动作进入编辑器，Tab不改变；退出编辑器采用已保存来源状态。
- [MainPage.vue](../../../h5/src/components/MainPage.vue)：真实本人动态列表、动态统计入口/数量；其余未实现统计仍明确说明。
- [main.ts](../../../h5/src/main.ts)：加载发布专用样式。
- [en.json](../../../h5/src/locales/en.json)、[th.json](../../../h5/src/locales/th.json)：发布完整状态与校验文案，语言入口仍只Settings。
- [NativeStore.swift](../../../WemuanoneBed/WemuanoneBed/NativeStore.swift)：仅把publishingByAccount加入既有私有投影和账号范围合并，各一处；原子IO/安全边界未移到Web。
- [publishing-business.spec.ts](../../../h5/tests/publishing-business.spec.ts)：保存/提交失败、字符/投票规则、幂等、旧schema、A/B隔离、冷恢复、源导航和物理行顺序对照。
- [publishing-ui.spec.ts](../../../h5/tests/publishing-ui.spec.ts)：四宽度英泰触摸、话题取消、投票、草稿恢复、键盘/焦点、失败重试、可比设计状态。
- [platform.json](../../../h5/tests/fixtures/platform.json)：共享测试数据、其他账号私有发布数据与专用QA输入，仅测试Target引用。
- [WemuaStoreTests.swift](../../../WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift)：确认其他账号私有发布字典既不导出也不能覆盖。
- [WemuaH5UITests.swift](../../../WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift)：实际双机英泰发布/草稿与成功回执冷启动，A/B草稿隔离、丢弃；校正AX类型、模态起点和可见区域坐标。
- [assets.json](../../../h5/src/generated/assets.json)：构建时生成本地真实切图映射。

新增八组本地蓝湖切图位于 [Assets.xcassets](../../../WemuanoneBed/WemuanoneBed/Assets.xcassets)：PublishSuccess、PublishSuccessBase（源图子层）、PublishPhoto、PublishVoice、PublishPoll、PublishTopicCheck、PublishTopicHash、PublishSearch。每组PNG/Contents.json，来源、尺寸、父子关系见asset-intake.json；实际成功页用完整PublishSuccess组，不叠加重复子层。

生成与同步文件：`h5/public/images`、`h5/dist` 与 `WemuanoneBed/WemuanoneBed/H5`；字体文件沿用已有本地字体。实际总数和逐文件一致性以bundle-consistency.json为准，不把所有旧图片列为本轮新制作。

文档：[主验收](../../WEMUA_P3A_PUBLISHING_VERIFICATION.md)、本目录README/SCREENSHOTS/results、既有APP_FLOW/H5_MIGRATION_PLAN/VUE_BUSINESS_MIGRATION、[contracts.json](../../h5-migration/contracts.json) 与设计清单补充本轮进度，不提前关闭整个H2/P3。
