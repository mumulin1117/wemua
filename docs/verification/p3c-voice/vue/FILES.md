# 本批文件与职责

生产业务/UI：

- [voicePolicy.ts](../../../../h5/src/business/voicePolicy.ts)：1–60 秒、私有候选、已选附件和公开音频结构。
- [models.ts](../../../../h5/src/business/models.ts)、[publishing.ts](../../../../h5/src/business/publishing.ts)、[runtime.ts](../../../../h5/src/business/runtime.ts)：兼容旧 schema 的语音草稿、实际文件校验、互斥和原子幂等发布。
- [voice.ts](../../../../h5/src/services/voice.ts)：唯一 Bridge 上的 Vue 采集/变声/回执编排；开始失败重采，保存失败恢复。
- [audioPlayback.ts](../../../../h5/src/composables/audioPlayback.ts)：同源 HTMLAudio、实际进度、失败与离页清理。
- [VoiceRecorder.vue](../../../../h5/src/components/VoiceRecorder.vue)、[VoiceNote.vue](../../../../h5/src/components/VoiceNote.vue)、[voice.css](../../../../h5/src/styles/voice.css)：合并录音/试听状态、真实切图、选用音频和短屏滚动。
- [ComposePage.vue](../../../../h5/src/components/ComposePage.vue)：接通 Voice、候选恢复、替换确认、取消、移除和失败重试；弹窗背景 inert。
- [MomentCard.vue](../../../../h5/src/components/MomentCard.vue)、[state.ts](../../../../h5/src/services/state.ts)：列表/详情读取同一帖子所选音频。
- [main.ts](../../../../h5/src/main.ts)、[英语](../../../../h5/src/locales/en.json)、[泰语](../../../../h5/src/locales/th.json)：样式接入及唯一业务文案来源。

资源与原生边界：

- [local-images.json](../../../../h5/resources/local-images.json)、[prepare-resources.py](../../../../h5/scripts/prepare-resources.py)：六个新增原始独立切图的可追溯映射；产物及 iOS H5 副本重新生成同步。
- [NativeCaptureCoordinator.swift](../../../../WemuanoneBed/WemuanoneBed/NativeCaptureCoordinator.swift)：实际前台/权限顺序、会话恢复和采集启动错误分类；未添加原生发布业务。
- [NativeStore.swift](../../../../WemuanoneBed/WemuanoneBed/NativeStore.swift)：公开 DTO 剔除私有 voiceEditor。

测试和记录：

- [voice-business.spec.ts](../../../../h5/tests/voice-business.spec.ts)、[voice-session.spec.ts](../../../../h5/tests/voice-session.spec.ts)、[voice-ui.spec.ts](../../../../h5/tests/voice-ui.spec.ts)：业务、异步、取消、替换、失败、英泰四宽度、原稿坐标与触摸拖离。
- [voice-fixture.ts](../../../../h5/tests/voice-fixture.ts)、[voice.json](../../../../h5/tests/fixtures/voice.json)、[memory-platform.ts](../../../../h5/tests/memory-platform.ts)、[platform.json](../../../../h5/tests/fixtures/platform.json)：测试输入归 H5 测试目录，不进入生产产物。
- [WemuaStoreTests.swift](../../../../WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift)：48 项平台边界及实际生产 Vue/Bridge/原子存储/离线 DSP 集成，录音输入明确使用夹具。
- [WemuaH5UITests.swift](../../../../WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift)：实际系统授权/失败/拒绝；真实录音成功用例保留硬件失败记录，没有改成夹具通过。
- [实施报告](../VUE_IMPLEMENTATION.md)、[验收入口](README.md)、[截图索引](SCREENSHOTS.md)、[迁移计划](../../../WEMUA_H5_MIGRATION_PLAN.md)、[设计清单](../../../lanhu-design-inventory.json)、[Bridge 契约](../../../h5-migration/contracts.json)、[AGENTS.md](../../../../AGENTS.md)：当前实现、证据边界和未完成事项。

生成的 H5 资源为 `h5/public/images/Voice*.png`、资源/构建 manifest、`h5/dist/` 及 `WemuanoneBed/WemuanoneBed/H5/`。源码摘要及包比对由本目录 JSON 记录；这些清单只描述本批范围，不代表整个已存在工作区的修改。
