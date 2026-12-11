# 私信表情截图与原稿

结果、版本边界和未完成项见 [README](README.md)。设计原图仅用于对照，不作为页面；实际昵称、历史消息和时间来自 QA 账号。

- [L26 私信原稿](design/L26-original.png)、[L52 网格原稿](design/L52-original.png)、[L75 动画原稿](design/L75-original.png)。750×1624原始图、375×812逻辑尺寸，详细来源/摘要及版本见 design/review.json。
- [375 英文网格](web/375-en-grid.png)、[375 英文确认](web/375-en-confirm.png)、[375 英文静态前景](web/375-en-static.png)、[375 英文本地动画](web/375-en-animation.png)。同375×812用于原图尺寸对照；动画截图帧不同，不当作静态逐像素同帧。
- [320 泰语确认](web/320-th-confirm.png)、[320 泰语静态前景](web/320-th-static.png)、[430 泰语网格](web/430-th-grid.png)。web目录共25张（英泰四宽度三状态及普通动画），由最后回归生成。
- [SE 实际网格](native-se/recovery/screenshots/DX01-private-original-expression-grid.png)、[SE 确认前不发消息](native-se/recovery/screenshots/DX02-private-explicit-confirm-no-room-join.png)、[SE 杀进程恢复](native-se/recovery/screenshots/DX03-private-candidate-after-process-restart.png)、[SE B不见A候选/文字](native-se/recovery/screenshots/DX04-recipient-does-not-see-candidate-or-text.png)、[SE 泰语同一候选](native-se/recovery/screenshots/DX05-thai-same-candidate.png)。实际375×667，使用滚动而非拉伸/删除内容。
- [Max 实际网格](native-max/recovery/screenshots/DX01-private-original-expression-grid.png)、[Max 冷恢复](native-max/recovery/screenshots/DX03-private-candidate-after-process-restart.png)、[Max 泰语同一候选](native-max/recovery/screenshots/DX05-thai-same-candidate.png)。实际440×956，不冒充430宽。
- [SE 泰语发送确认](native-se/send/screenshots/DX07-thai-before-explicit-send.png)、[SE 保存后静态前景](native-se/send/screenshots/DX08-saved-expression-static-Reduce-Motion.png)、[SE 发送方冷恢复重播](native-se/send/screenshots/DX10-sender-static-replay.png)、[SE 接收方重播](native-se/send/screenshots/DX12-recipient-static-replay.png)。
- [Max 泰语确认](native-max/send/screenshots/DX07-thai-before-explicit-send.png)、[Max 保存后静态前景](native-max/send/screenshots/DX08-saved-expression-static-Reduce-Motion.png)、[Max 接收方重播](native-max/send/screenshots/DX12-recipient-static-replay.png)。发送与候选流程属于初组产物，见 ui-initial-build-digest.json；最后仅改 Vue 遗留冲突丢弃校验，未改 UI/CSS/资源/原生生产代码。
- [SE 首组实际动画](native-se/animation/screenshots/DX14-actual-local-VAP-animation.png)、[Max 首组实际动画](native-max/animation/screenshots/DX14-actual-local-VAP-animation.png)，实际视频到达结尾后自动关闭，不是测试脚本手动触发结束。
- [SE 最终产物动画](native-se/animation-final/screenshots/DX14-actual-local-VAP-animation.png)、[Max 最终产物动画](native-max/animation-final/screenshots/DX14-actual-local-VAP-animation.png)。最终仅重播原消息，未新增发送。

各 screenshots.json 保留设备、时间与图像摘要；所有实际动画均来源本地 VAP 资源，不涉及真实视频通话。系统 Reduce Motion 开/关分别留证，当前截图不代表旧 Max 键盘矩阵、精确字体/渐变、实体机或完整视觉验收。
