# 私信语音产品页面：文件与影响

2026-11-16。本批承接[私信 AAC 依赖](../foundation/README.md)，产品入口与录音、播放由 Vue 拥有。未新增生产 Swift、17 项 Bridge、schema1 版本、Web 数据库或真实通信。所有实际结果以本目录 README 和各阶段 summary/data-check 为准。

- `h5/src/components/RoomVoiceComposer.vue` 提取为 `ChatVoiceComposer.vue`，房间和私信使用稳定目标 ID 共用 editor、试听、变声、保留/丢弃、候选及幂等发送；私信不执行房间加入。`RoomChatPage.vue` 改用同一组件。
- `DirectChatPage.vue` 接麦克风、Continue voice、共用录音器及真实 VoiceNote；先 flush 独立文字草稿，打开等待可以取消，迟到结果不能突然打开录音器。弹窗期间锁定底层入口及可见消息已读，关闭后重新核查。受限会话仅能清理本人候选、读取既有历史，不能新录音或发送。
- `styles/voice.css` 仅将共用聊天容器从 room 命名改为 chat；保留 L69/L77/L78/L79 原有尺寸和短屏内部滚动。`styles/direct.css` 将共用 L59 语音内容嵌入 L26 原私信布局，保留头像及长泰语伸缩；没有独立私信语音气泡标注，不能把继承规范称作新增原稿的精确还原。
- `composables/audioPlayback.ts` 给本地 AAC URL 加每次挂载/当前账号/重试查询标识，重新经过原生当前会话授权；持久化仍仅 mediaID，参数不授予权限。页面隐藏、pagehide、源/账号改变、卸载均停止播放，取消异步 play 后迟到响应不得恢复播放。同页只播放一个音轨。
- `VoiceNote.vue`、`VoiceRecorder.vue` 增加加载期间取消播放入口；复用既有忙碌/失败/重试及可辨识焦点，输入编辑、复制粘贴行为未修改。录音页 pagehide 复用既有停止与回执机制。
- `tests/direct-voice-ui.spec.ts` 增加 15 项：八组英泰四宽度、真实夹具 AAC 播放、独立文字、失败/取消/冷恢复/限制历史/触摸取消/迟到响应。`direct-ui.spec.ts` 将八组旧“语音未开放”断言更新为实际录音入口和返回；原草稿、历史、安全与导航检查保留。`direct-voice-fallback.spec.ts` 两项历史文件名保留，断言已改实际共享播放器与摘要。
- `tests/fixtures/voice-fixture.ts` 的测试媒体路由适配查询参数，私信与房间复用同一故障注入，不放宽产品资源 origin/CSP。
- `tests/fixtures/generate-direct-voice-ui.mjs`、`direct-voice-product-preparation.ts/json`、`platform.json` 由 H5 提供测试身份/英泰标签与准备操作，均不打包到生产产物。
- `WemuaAuthUITests/WemuaH5UITests.swift` 增加 test54/55 及接收方分段补验 test56。真实权限失败与 AAC 导入后试听/真实离线变声/候选/泰语发送/冷启动/接收方播放分阶段留证。补验点击前严格要求按钮完整位于导航下、输入框上，在实际列表内部拖动，不再用外沿手势。系统 Reduce Motion 首次触摸无变化时截图并记录第二次明确触摸，最终仍须实际值正确。
- `WemuaStoreTests/WemuaStoreTests.swift` 的独立 `WemuaDedicatedQADataOperations` 类是显式、环境变量和双模拟器 ID 三重限制的手动 QA 准备操作；经实际 Vue/同 Bridge 保存真实解码的 9 秒测试 AAC，不写业务 JSON，不代表系统采集。它不属于 142 项核心回归；核心按类选择，继续排除两个既有定位门槛。
- `scripts/run-direct-voice-ui-qa.py` 分阶段运行后只读检查现有账号/成员/消息/业务、原始备份/媒体/回执与独立草稿；不能清除、覆盖或恢复 App JSON。`verify-private-voice-ui-qa.py` 比对成功 UI 审计、普通 Release/已装可执行文件及全部本地 H5 产物。
- `h5/dist` 与 `WemuanoneBed/WemuanoneBed/H5` 是校验后的本地产物；设计原图和日志仅在验收目录，不进入产品。历史失败记录保留，不用重跑结果覆盖。

认证/注册、凭证、天气、收藏、钱包和其他业务规则未更改。实际 QA 数据变化、最终计数和未验证门槛见 [README](README.md)；不能把 Web 夹具或测试音频导入视作真实麦克风、实体机或听感验收。
