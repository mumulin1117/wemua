# 录音页面截图与原稿核对

2026-11-12。原始图片和独立素材不做重绘；本索引区分原稿、Web夹具和实际WKWebView。

## 原稿与同尺寸基准

- [L77 原稿：750×1624，逻辑375×812](../L77.png) 对照 [375×812 英文未录制](web/375x812-en-original-idle.png)。真实切图和主锚点已核对，系统栏由运行环境提供。
- [L78 录音](../L78.png)、[L69 变声录音](../L69.png)、[L79 试听](../L79.png)、[L59 已选附件](../L59.png)。完整Schema、精确字体版本/渐变和L69灰色麦克风仍缺。

## WebKit四宽度、英泰

以下33张为Web测试音频驱动，不能称为实际系统录音；短屏保留滚动，截图可能只显示当前可视部分。
- 320 / en: [idle](web/320-en-idle.png) · [recording](web/320-en-recording.png) · [preview](web/320-en-preview.png) · [attachment](web/320-en-attachment.png)
- 320 / th: [idle](web/320-th-idle.png) · [recording](web/320-th-recording.png) · [preview](web/320-th-preview.png) · [attachment](web/320-th-attachment.png)
- 375 / en: [idle](web/375-en-idle.png) · [recording](web/375-en-recording.png) · [preview](web/375-en-preview.png) · [attachment](web/375-en-attachment.png)
- 375 / th: [idle](web/375-th-idle.png) · [recording](web/375-th-recording.png) · [preview](web/375-th-preview.png) · [attachment](web/375-th-attachment.png)
- 390 / en: [idle](web/390-en-idle.png) · [recording](web/390-en-recording.png) · [preview](web/390-en-preview.png) · [attachment](web/390-en-attachment.png)
- 390 / th: [idle](web/390-th-idle.png) · [recording](web/390-th-recording.png) · [preview](web/390-th-preview.png) · [attachment](web/390-th-attachment.png)
- 430 / en: [idle](web/430-en-idle.png) · [recording](web/430-en-recording.png) · [preview](web/430-en-preview.png) · [attachment](web/430-en-attachment.png)
- 430 / th: [idle](web/430-th-idle.png) · [recording](web/430-th-recording.png) · [preview](web/430-th-preview.png) · [attachment](web/430-th-attachment.png)

## 实际Release：SE3 / iOS17.5

最终加强可见性断言后的英语/泰语拒绝流程：
- [VN07-thai-permission-denied](visible-feedback-se-attachments/D3EAA185-9718-475C-8CC9-DC0FD2359015.png)
- [VN06-thai-idle](visible-feedback-se-attachments/D39055A5-814E-4C33-9BD4-5E538AC80213.png)
- [VN05-denial-preserved-compose](visible-feedback-se-attachments/C34B12AC-1E84-4EEC-8876-728329F39104.png)
- [VN03-permission-denied](visible-feedback-se-attachments/A61C8BF0-DD62-4B1F-B421-14EF1E36B603.png)
- [VN02-system-deny](visible-feedback-se-attachments/64EA1333-517F-4618-8CA3-DE2AE0CD6969.png)
- [VN01-denial-idle](visible-feedback-se-attachments/83E772D2-A915-4EE5-B8C1-9DC955359471.png)

SE错误文案已通过真实向上拖动出现在固定按钮上方；标题/返回不随内部滚动进入状态栏，底部按钮持续可见。首屏设置卡可滚动读取，不删除说明。

## 实际Release：17 Pro Max / iOS26.5

采用已完整通过的denial-fixed-ui-max；实际宽440。其后visible-feedback-max仅为加强断言的重复运行，因XCTest连续60秒空闲等待中止，不能计为通过。两批产品Release二进制相同。
- [VN07-thai-permission-denied](denial-fixed-ui-max-attachments/30CB4DFF-6A38-4332-BB62-66849366F713.png)
- [VN06-thai-idle](denial-fixed-ui-max-attachments/B68A6F1C-F95D-49E0-9855-C154019B3293.png)
- [VN05-denial-preserved-compose](denial-fixed-ui-max-attachments/77D92EE5-B34A-40F2-83EB-52852372D79C.png)
- [VN03-permission-denied](denial-fixed-ui-max-attachments/749FF5EE-DFB7-49FC-AC78-CD83CFBCEBF5.png)
- [VN02-system-deny](denial-fixed-ui-max-attachments/D40B1C08-A327-4D52-99C9-CFD16689148F.png)
- [VN01-denial-idle](denial-fixed-ui-max-attachments/75A55C91-A82C-4B0C-A426-6A2C7D47F9B8.png)

## 实际采集启动失败与历史问题

- [SE启动失败重试](modal-noinput-se-attachments/D2F2E635-60C4-4E74-A3D9-74151EC58AC5.png)，[返回保留编辑器](modal-noinput-se-attachments/AF503A73-260B-491E-B3EA-D4AFADEE958E.png)。
- [Max启动失败重试](modal-noinput-max-attachments/73CD9500-FD59-431F-836D-9A025CB0DD3B.png)。这批首次进入可能回显前次失败，不将它作为干净idle原稿对照。
- [首次系统Allow提示](actual-visible-se-attachments/CEB5E0F1-F922-465C-BE79-00FC5A31CA0C.png)。允许后实际0通道AAC失败，未产生可用语音。
- [初始原生加载失败视频帧](se-initial-failure-frame.png)及相应日志保留，根因未证实。

视觉结论：本地关键切图、主要尺寸/位置、英泰和短屏滚动有分项证据；不声称字体/渐变/L69状态精确还原。真实录制、实际讲话试听/变声听感尚无通过截图。
