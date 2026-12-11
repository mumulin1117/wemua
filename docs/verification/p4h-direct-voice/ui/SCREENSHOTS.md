# 私信语音截图索引

所有图片为独立证据，不作为页面背景。完整测试结果及失败语义见 [README](README.md)。

- [L26 原稿](design/L26-original.png)、[L69 原稿](design/L69-original.png)、[L77 初始](design/L77-original.png)、[L78 录音中](design/L78-original.png)、[L79 试听](design/L79-original.png)。原始字节/来源/hash 见 design/originals.json；逻辑375×812，原始750×1624，不按缩略图布局。
- [375 英文初始 Web](web/375-en-idle.png)、[375 英文录音中 Web](web/375-en-recording.png)、[375 英文试听 Web](web/375-en-preview.png)：与原稿同375×812。Web 录音状态由测试平台驱动，不代表系统采集；试听音频为真实 AAC 夹具。
- [320 泰语试听](web/320-th-preview.png)、[320 泰语确认](web/320-th-confirm.png)、[430 泰语已发送](web/430-th-sent.png)。完整四宽度英泰共40张在 web；自动测试会随最终回归生成当前截图。
- [SE 实际初始](native-se/negative/screenshots/DV01-private-recorder-idle.png)、[SE 实际权限拒绝](native-se/negative/screenshots/DV03-real-capture-refusal-not-success.png)、[SE editor 冷恢复](native-se/negative/screenshots/DV04-private-editor-after-process-restart.png)、[SE B 不见 A 私有 editor](native-se/negative/screenshots/DV05-B-does-not-see-A-private-editor-or-text.png)、[SE 泰语继续](native-se/negative/screenshots/DV06-thai-resumed-private-editor.png)。SE实际375×667，底部固定、正文内滚动，不拉伸为原稿高度。
- [SE QA AAC 试听](native-se/positive/screenshots/DV07-QA-imported-clip-preview-not-system-capture.png)、[SE 真实变声就绪](native-se/positive/screenshots/DV09-real-native-offline-disguise-ready.png)、[SE 泰语确认](native-se/positive/screenshots/DV10-thai-private-voice-confirmation-no-join.png)、[SE 发送后冷恢复](native-se/positive/screenshots/DV13-saved-voice-after-process-restart.png)。这些是原 test55 的通过步骤，整项后来在接收方触摸失败，不能据图片将整项标绿。
- [SE 接收方播放前按钮几何](native-se/positive-recovery/screenshots/DV15-recipient-inner-scroll-actual-selected-AAC-before-play-touch.png)、[SE 接收方实际播放](native-se/positive-recovery/screenshots/DV15-recipient-inner-scroll-actual-selected-AAC.png)：独立 test56 补验，无重复发送。
- [Max 实际初始](native-max/negative-motion-retry/screenshots/DV01-private-recorder-idle.png)、[Max 泰语继续](native-max/negative-motion-retry/screenshots/DV06-thai-resumed-private-editor.png)、[Max QA AAC 试听](native-max/positive/screenshots/DV07-QA-imported-clip-preview-not-system-capture.png)、[Max 泰语确认](native-max/positive/screenshots/DV10-thai-private-voice-confirmation-no-join.png)、[Max 接收方实际播放](native-max/positive/screenshots/DV14-recipient-actually-plays-selected-AAC.png)。Max实际440×956，不冒充430。

各 screenshots/screenshots.json 记录设备、时间、文件摘要。原 xcresult 留在 /tmp，result-path.txt 指向原始测试包；没有把原始业务 JSON 放进证据。真实录音成功/实体机/听感没有截图，不用夹具状态替代。

[SE 普通 Release 欢迎页](ordinary-se-welcome.png)与[Max 普通 Release 欢迎页](ordinary-max-welcome.png)仅证明最终无参数普通启动、退出登录状态；不冒充语音或键盘验收。
