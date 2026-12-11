# 私信语音依赖：文件与影响

- `h5/src/business/directVoices.ts`：七项 Vue editor/候选/明确发送方法，版本校验、确认替换、原操作幂等、拉黑/删除限制，独立文字/照片保护。
- `h5/src/business/directVoiceRecords.ts`：可选私有记录、候选 origin、严格损坏数据识别；不自动初始化旧账号。
- `h5/src/business/directMessages.ts`：typed voice 行、私有 editor/selection Snapshot；文字 ID 不能借用音频或编辑器 ID，旧无kind文字和照片继续兼容。
- `h5/src/business/submissionIDs.ts`、`directPhotos.ts`：共用提交标识扫描，包含 origin.editorID，防止跨文字/照片/语音/房间/发布操作借用 ID。
- `h5/src/business/runtime.ts`：同一服务分发 direct.voice；原生实际 media.inspect proof；提取 verifyVoiceEditorTransition 供房间与私信共用，不复制回执业务。
- `h5/src/business/voicePolicy.ts`、`roomVoiceEditors.ts`：共用持久化 VoiceEditing 形状校验，房间原行为保留。
- `h5/src/data/ownership-schema-v1.json`：同一删除归属清单增加失效私信会话 voiceSelections/voiceEditors 的 key 清理，原 schema1 不升级。
- `WemuanoneBed/WemuanoneBed/NativeStore.swift`：私信 typed AAC 投影、所选文件参与者读取、发送者与不可变 payload、原生元数据一致性保护；publicRoomVoice 改为共用 selectedVoicePayload，公开/私有读取授权仍分开。不增加 Bridge、原生产品流程或第二业务库。
- `h5/src/components/DirectChatPage.vue`、`MainPage.vue`：仅增加英泰语音类型回退/真实摘要，避免未来有效 voice DTO 显示空白。麦克风产品流程和播放器仍未接通，不显示伪造播放。
- `h5/tests/direct-voices-business.spec.ts`：15项业务用例，涵盖保存失败、未知结果、并发幂等、回执、冷恢复、账号隔离、时间/格式资格、双向限制、唯一删除策略等。
- `h5/tests/direct-voice-fallback.spec.ts`：2项英泰类型与摘要回归，不当录音/播放器验收。
- `h5/tests/fixtures/direct-voice.json`、`direct-voice-runtime-probe.ts`、`generate-direct-voice-probe.mjs`：H5拥有的稳定QA参数、当前Vue/Bridge/真实AAC资源探针及17个结果标志。原 direct/direct-photo/room-voice 生成器重生成当前 Runtime，platform.json 不进入生产H5。
- `WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift`：8项私信AAC文件/权限/GC/不可变历史/失败/双副本删除/当前生产origin测试。末次两项加强为对方两个不同音轨及删除后读取、旧原音与新ready回执文件不同；没有放松断言或修改产品策略。
- `h5/scripts/verify-private-voice-qa.py`：仅两台专用模拟器，只读比较整份主JSON、备份、媒体/回执的字节及当前安装资源/可执行文件。不会初始化、恢复或改写真实App数据。
- `h5/dist`、`WemuanoneBed/WemuanoneBed/H5`：生产构建与同步产物，212文件含资源清单。计划/契约/清单只登记本依赖子项。

认证规则未改变；启动/登录/注册/语言等沿现有服务，在完整Web回归中覆盖。无新增实际账号/消息/媒体文件；主文件与所有原保护文件必须与本批前基线逐字节相同，不把前批天气顺序历史变化追溯抹去。英泰仅显示变化，语言入口仍仅Settings。

本批不是私信录音/试听页面交付，未执行新的产品键盘/触摸/实体权限验收。原Max启动、完整键盘、旧标题、真实麦克风、地点正结果、iOS17.0/实体机、字体/根渐变/完整Schema缺口继续保留，不能由服务/临时探针覆盖。
