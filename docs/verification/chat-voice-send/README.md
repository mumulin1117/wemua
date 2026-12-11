# 聊天录音单次发送

Audio Room 和可发送的私信共用录音页。停止后可以试听或变声，点击 Use recording 提交选定音频，成功后回到原会话显示语音气泡。首次发送到 Audio Room 时，录音预览会说明该操作同时加入房间。文字草稿单独保存。

Vue 的 `chat.voice.sendEditor` 和 `direct.voice.sendEditor` 复用已有编辑版本、录音回执、文件归属及消息 ID 校验。选用音频、写入消息、清理相应编辑器及必要的房间成员变更在一次持久化提交中完成。失败后可原地重试，写入结果未知时按原消息 ID 核对。升级前已经保存的语音候选仍可手动继续或丢弃。Group 群组保留原有输入方式，发布动态继续使用独立录音附件。

## 验证

- Vue 生产构建、337 个产物文件的构建校验、同步到 iOS、普通模拟器 Release 构建通过。
- 最终 77 项 WebKit 与业务回归全部通过，覆盖英泰、320/375/390/430 宽度、房间和私信、写入失败后保留录音、回执丢失后重读、重复操作、变声播放、Group 输入边界、旧草稿恢复及发帖附件。测试使用隔离的音频平台和 AAC 样本。
- iOS 17.5 专用 SE 英语、Pro Max 泰语用独立 QA App 在实际 WKWebView 中打开已有录音预览，各点一次 Use recording，分别完成 Audio Room 与私信发送。SE 验证首次加入，Pro Max 验证已经加入的房间。每个目标会话各新增一条消息。Pro Max 房间截图还保留上一轮已发送的语音。新增消息的媒体 ID 与当次预览一致，编辑器已清理，文字草稿逐字段一致。
- 模拟器使用导入的本地 AAC 验证从录音预览到发送的路径。此次未采集实体机麦克风音频，也未使用远端通信服务。

| 模拟器 | 录音预览 | 房间发送后 | 私信发送后 |
| --- | --- | --- | --- |
| SE，英语 | [预览](se-en-recording-ready.jpg) | [房间](se-en-voice-sent.jpg) | [私信](se-en-private-voice-sent.jpg) |
| Pro Max，泰语 | [预览](max-th-recording-ready.jpg) | [房间](max-th-voice-sent.jpg) | [私信](max-th-private-voice-sent.jpg) |
