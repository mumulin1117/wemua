# 私信语音依赖契约（P4-H，schema1）

本批为既定私信媒体的后续依赖，沿用 Vue BusinessRuntime、同一 wemua handler 和原 wemua-state-v1.json。不会因为依赖层通过而开放麦克风/录音页面或声称真实系统录音已经验收。

## Vue 方法与数据

- direct.voice.openEditor：稳定 conversationID/editorID。未存在时保存独立 editor，已存在只允许同 ID 重进，不覆盖另一次编辑。
- direct.voice.saveEditor：同 editorID/revision 的完整编辑状态；版本匹配后原子增加 revision。使用共用 VoiceEditor、VoiceAttachment 和 VoiceEditing 校验，不复制原生录音业务。
- direct.voice.useEditor：所有采集/处理已结束、真实文件合格后，明确将 editor 转为候选；旧候选需要 replacesSubmissionID。候选记录 origin.editorID/revision，未知结果重试必须匹配原操作，不清理较新的 editor。
- direct.voice.discardEditor：停止当前生产者、处理已有回执后清除本编辑。存储失败保留持久化 editor 供重试；不删除独立文字、照片或已发送消息。
- direct.voice.select / discard：明确保存、替换或丢弃已确认候选；有未完成 editor 时不直接发送。文件引用的 proof 由 Runtime 查询真实 media.inspect，调用者不能自报证明。
- direct.voice.send：核对同一候选和实际自有 AAC，保存消息与移除候选在同一 CAS。消息仅含基础 ID/时刻、kind:voice 和 voice{mediaID,duration,disguise}；不保存原音、另一个音轨、处理 ID 或录音状态。文字草稿独立保留。

directByAccount[owner].voiceEditors/voiceSelections 均为可选字段；旧账号 bootstrap 不自动初始化。编辑器、候选、文字、照片、其他会话与房间/发布操作不得借用彼此的提交 ID。翻译只影响显示，关联使用稳定 UUID。语音产品资格仍为1–60秒，系统 AAC 资源安全上限120秒不是产品规则。

保存、失败重试、不确定结果重读与账号 epoch 沿现有 Runtime。已保存同 ID/同所选公开 payload 可幂等重放，不采纳重放参数里的新私有引用；改变所选文件/时长/变声状态或借用另一作者/会话 ID 会拒绝。任一方向拉黑/账号删除禁止新交互，允许自己丢弃候选和只读历史。

## 回执与原生最少职责

房间和私信的 capturePending→ready、确认使用与丢弃共用 Runtime 的 verifyVoiceEditorTransition。当前录音 pending 不能靠旧原音文件清除：必须有同 contextID/captureID、ready 且匹配新原音的原生回执。先落盘文件引用再 ack，确认使用前本 context 不得残留回执。丢弃先取消生产者，再按既有规则 discard/ack 回执；写入失败不伪造成功。

NativeStore 仅增加 typed 私信音频行的白名单、发送者/不可变字段保护、实际 AAC 所有权与时长元数据一致性；原生不决定1–60秒资格或变声开关。共用 selectedVoicePayload 仅投影 mediaID/duration/disguise，旧嵌套私有字段不会导出，新写入不接受这些字段。

同一 wemua-app://bundle/media/<UUID>.m4a 通道只让当前完整登录会话参与者读取已保存且属于作者的所选 AAC。未发送候选、原音和其他处理文件不进入该授权，也不加入公开动态/房间白名单；接收方读取不等于 inspect/release 所有权。匿名、仅凭证验证及第三账号均不能借用此授权。作者另外明确公开同一文件时，仍独立遵守既有公开授权，不宣称私信文件永远不能被其作者公开。

原始/所选/编辑器引用沿现有私有扫描及 NativeCaptureJournal 保留，普通释放不得删除被引用文件。复用 H5 唯一 ownership-schema-v1.json 清理失效会话的双方候选/editor；删除者创作与其文件从主文件和迁移备份清除，对方创作、无关会话、文件与账号继续保护。不增加第二业务库/删除清单或 Bridge 方法。

## 设计与后续页面边界

已复查 L26、L59、L69、L77、L78、L79 原图及回退属性（42/41/62/56/60/56层）；完整 DDS 仍失败。L77 初始、L69/L78 录音中、L79 试听属于共用录音状态；L59 是已选语音的发布表现，不新增私信独立页面。L78 同名“发帖”的切图接口返回了另一个 imageID，即使使用精确 detailDetach URL 仍不匹配；不将该返回当 L78 独立素材。见 design/review.json 和 L78-targeted-slices.json。

本地 VoiceStart/Pause/Play/Cancel/Stop/Wave 与 MomentMicrophone 沿既有可追溯 PNG，本批不生成替代图标，也不使用设计底图当组件。完整字体版本/根渐变/精确参数继续缺失；用户暂不登录蓝湖、暂不使用实体机。

本批产品仅对有效 voice DTO 显示英泰“Voice note”类型回退及真实摘要，避免空白；不伪造播放控件或麦克风成功。下一批将现有共用录音器与 RoomVoiceComposer 提取为目标化组件，接私信 editor/候选/确认发送、实际语音气泡/试听，再验两语四宽度、双机触摸和恢复。真正系统麦克风、60秒/中断/听感、实体权限与已有 Max 键盘/启动等门槛分开保留，不关闭完整 P4-H/P4/H3/H2。
