# 私信表情：文件与影响

2026-11-16。沿原 P4 的私信消息类型范围继续实施，P4-I 是本批记录名。未新增 Bridge 方法、Web 数据库、真实通信、支付或媒体文件能力；完成状态只以 [验收记录](README.md) 和实际分项证据为准。

- `h5/src/business/directExpressions.ts`：Vue 拥有 select/send/discard、私有候选、明确发送、稳定 ID 校验、双向限制、同结果重试及独立文字语义。私信不加入房间，不用重播执行发送。已保存旧请求不能擦除新候选；本人旧候选遇到其他草稿的遗留 ID 冲突时仍可安全丢弃，发送冲突校验保留。
- `directMessages.ts`：严格的可选 expressionSelections、类型化 kind/emojiID 消息及 Snapshot；旧账号未操作时不初始化，损坏状态明确读取失败、不静默重建。`directPhotos.ts`、`directVoices.ts` 和文字服务补双向 ID 占用保护。
- `business/runtime.ts`：新 Vue 意图仍经同 BusinessRuntime 和 storage.commit 原子执行；没有原生 direct.expression 方法。
- `data/ownership-schema-v1.json`：同一归属清单增加私信表情候选的会话键清理；删本人创作、清失效对方候选，保留对方/无关会话消息，主文件与迁移备份同规则。
- `WemuanoneBed/NativeStore.swift`：仅在既有私信结构校验/字段投影增加 expression 的六字段类型。继续执行参与者可见、发送者权限、不可变历史和原子合并；表情目录、可发送资格、候选、文案、播放、已读与业务去重仍由 Vue 拥有。未把私信消息加入公开房间表，也未新增资源授权。
- `RoomExpressionDrawer.vue` 提取为 `ChatExpressionDrawer.vue`；房间沿用已加入时直接发送/未加入确认的既有行为，私信选择后明确确认发送，Keep仅保留候选。共享取消/忙碌/错误/重读对账，受限会话不能选新表情或发送，仍可丢弃本人候选。
- `RoomChatPage.vue` 使用共用抽屉。`DirectChatPage.vue` 接托盘入口、候选继续/冷恢复、消息缩略图和同一 ExpressionPlayback；保留独立草稿 flush 和取消等待、弹层隔离、播放/选择期间不提前标可见已读。所有异步任务和播放器沿既有离页清理路径。
- `MainPage.vue` 以真实表情类型生成私信摘要。`styles/direct.css` 仅将既有88尺寸本地缩略图置入L26消息行，保留头像/长文本/伸缩布局；不生成替代图标或新增整页截图背景。
- `locales/en.json`、`th.json` 将私信尚未开放说明收窄至位置；语言仍仅在 Settings，不改变 emojiID 或用户内容。
- `tests/direct-expressions-business.spec.ts`、`direct-expressions-ui.spec.ts` 及 H5-owned `fixtures/direct-expressions.json`：13项服务用例、14项页面用例，含两语言四宽度、独立候选、并发/未知结果、失败/重试、双向拉黑、ID冲突与遗留冲突清理、主/备份删除归属、真实本地VAP播放及触摸/等待取消。写入已成功但响应未返回时取消，须重读对账后才展示保存结果，不再发送一次。
- `tests/direct-ui.spec.ts`、原生既有私信 UI 回归及其 H5 标签生成器：保留未开放位置反馈测试，表情改由真实新流程测试，不继续断言旧“表情未开放”。
- `fixtures/direct-expression-runtime-probe.ts`、`generate-direct-expression-probe.mjs`、`platform.json` 提供当前 Vue→唯一 Bridge→临时 NativeStore 的实际类型/私有往返，以及从 H5 文案和稳定 ID 派生的实际 UI 标签。照片/语音当前运行探针重生但不改变其保护语义；所有 QA 源均不进入产品产物。
- `WemuaStoreTests.swift` 增加5项原生边界测试。旧认证夹具缺少房间目录，先实际 Vue bootstrap，再将完整目录作为表情操作的不变基线；不删目录断言或把初始化假装成无数据变化。
- `WemuaH5UITests.swift` 增加 test57/58/59：候选保留/冷恢复/A-B/泰语丢弃、明确发送/静态重播/接收方读取、普通动态重播结束。点击现有消息前校验其完整位于导航与输入框之间，仅在列表内滚动，不点屏外 AX 节点。
- `scripts/run-direct-expression-ui-qa.py` 仅接受两台专用模拟器，操作后只读比对所有原业务/媒体/回执；不覆盖、恢复或直接写业务 JSON。`verify-direct-expression-ui-qa.py` 核对最后成功审计与普通 Release/已装资源及可执行文件。
- `h5/dist`、`WemuanoneBed/WemuanoneBed/H5` 为已校验本地产物；design目录原图、当前切图清单、回退标注与50个本地资源/清单摘要仅为追溯证据，不作为页面。

认证、注册、天气、收藏、钱包和真实通信边界未改。实际数据变化与完整结果在 README 中单独报告；不能把新的表情子项标为完整 P4/H3/H2 或项目完成。
