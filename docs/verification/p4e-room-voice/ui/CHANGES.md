# 本批修改清单

接续P4-E依赖层；本批不新增生产Swift、Bridge方法、数据库或schema版本。完整源hash另见`source-hashes.json`；固定运行输入见`tested-source-hashes.json`。

## Vue业务与数据

- `h5/src/business/roomVoiceEditors.ts`：每账号/房间的独立录音editor、revision及四个业务方法；明确确认/替换/丢弃，停止生产者后再清引用。
- `h5/src/business/models.ts`、`roomChat.ts`、`runtime.ts`：私有editor投影、稳定ID冲突检查、未完成保护、实际AAC校验及原子保存。清除capturePending需同context/capture的原生ready回执与原音ID匹配，不能将旧原音伪装成重录完成；同context存在任何未决回执均不能确认附件。
- `h5/src/business/voicePolicy.ts`：可选capturePending；未完成不产生可发送附件。1–60秒仍是Vue产品规则，120秒只属于原生资源上限。
- `h5/src/services/state.ts`、`voice.ts`：私有数据形状与VoiceSession复用，采集前保存pending，保存ready再ack；取消恢复旧片段，启动失败重新采集，闭合片段保存失败恢复同回执。

## Vue页面与视觉

- `h5/src/components/RoomVoiceComposer.vue`：共用录音/试听、确认附件、加入/发送、保留/丢弃及失败对账；editor写入串行化，取消不会抢用旧revision；底层弹窗隔离。
- `h5/src/components/RoomChatPage.vue`：麦克风/继续入口、真实语音气泡、独立文字草稿和候选。等待文字保存可取消，取消不清文字，也不在迟到完成后突然打开录音页；成功发送后刷新/滚至消息并按可见规则已读。
- `h5/src/components/VoiceRecorder.vue`：共用状态、超短/超长资格提示、错误反馈内部滚动。SE错误和Retry实际出现在导航与主操作之间，不以AX存在冒充可见。
- `h5/src/components/VoiceNote.vue`、`MomentCard.vue`：公开音频使用Tap to listen，草稿继续使用ready；HTMLAudio实际事件控制播放、失败重试，禁用/离页/后台暂停。
- `h5/src/components/MainPage.vue`：真实voice摘要；Room/Group导航保存中禁用，避免快速切换被忽略。
- `h5/src/styles/voice.css`：小屏内部滚动/确认区/语音气泡，聊天容器中共用标题保持14px/21px，不被作者12px样式污染。
- `h5/src/locales/en.json`、`th.json`：群聊录音/未完成/公开试听文案；仅EN/TH，不新增语言入口。
- `h5/dist`、`WemuanoneBed/WemuanoneBed/H5`：生产构建并sync:ios生成，同一组本地资源，无远程设计URL。

## 测试与证据

- `h5/tests/room-voices-business.spec.ts`、`room-voice-ui.spec.ts`、`voice-session.spec.ts`、`memory-platform.ts`、`voice-fixture.ts`：私有/公开边界、revision、待定回执、旧附件保护、失败重试、取消竞态、EN/TH×四宽度、SE真实可见范围、61秒不可使用原因；普通语音发布回归。
- `h5/tests/fixtures/voice-room-runtime-probe.ts`、`generate-room-voice-probe.mjs`、`generate-room-voice-ui.mjs`、`platform.json`：H5拥有实际业务探针、UI文案与夹具，Swift不另建业务题库/翻译/演示数据。
- `WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift`：测试录音器产生AAC，经实际NativeStore/Bridge/DSP/HTMLAudio与生产Vue，校验私有保存、reload、确认发送和冷文件读取；只属于测试。
- `WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift`：真实触摸系统拒绝、英泰、实际kill/relaunch、保留/丢弃与系统Reduce Motion；增加错误在可见范围的几何断言，只属于测试。
- `h5/scripts/verify-room-voice-ui-qa.py`：只读核对原业务域、他人导航、媒体/回执字节、最终普通Release与安装产物，不导出凭证/原始账号文件。
- 计划、业务规则、契约、设计清单及本目录：记录分项范围/证据/历史失败。既有缺口继续保留，不将本批标为完整P4-E/P4/H3/H2。

## 数据影响

继续原`wemua-state-v1.json`/schema1；voiceEditors为可选私有字段，旧账号未操作不初始化。文件归属、GC及删除沿既有唯一清单，不增加另一套业务存储。只有明确use/send才产生确认附件/消息；保留/取消不加入或发消息。模拟器实际触摸仅使用既有QA A，完成后丢弃本批空录音editor并退出；数据结果以`bundle-data-check.json`为准。正向发送使用临时测试Store，不向现存用户消息库注入语音。
