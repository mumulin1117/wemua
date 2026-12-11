# 截图索引与可比条件

最新确认恢复流程与居中/安全区修正见[recovery截图索引](recovery/SCREENSHOTS.md)；下方为前批与历史状态。

本目录区分Web布局夹具、实际Release触摸、原生临时库诊断及历史失败。Web截图不能代替系统能力；历史通过也不能覆盖后续失败。完整原始xcresult在本机专用/tmp批次路径，关键截图与汇总同步保留在本目录。

## 原稿与375pt布局锚点

- [L52 750×1624原稿](design/L52.png)：按375×812逻辑尺寸核对4列3行；不作为页面背景。
- [L75 750×1624原稿](design/L75.png)：仅静态帧，精确运动与图层Schema缺失。
- [375×812，原稿16pt底边条件](web/375-en-source-gutter-grid.png)：三行y522/615/708、x4/97/190/283，88×88、5pt间隔。房间人数/会话内容/本地提示使用实际数据，不能伪造为设计示例。现代设备34pt安全区版本相应上移18pt。

## 最终Web四宽英泰

Web截图为本地真实资源和Vue页面，布局夹具设置相应Safe Area；没有系统状态栏/真正权限或iOS键盘，不能视为实体设备验收。

- 320 en：[表情网格](web/320-en-grid.png)、[Reduce Motion静态前景](web/320-en-reduced.png)。
- 320 th：[表情网格](web/320-th-grid.png)、[Reduce Motion静态前景](web/320-th-reduced.png)。
- 375 en：[表情网格](web/375-en-grid.png)、[Reduce Motion静态前景](web/375-en-reduced.png)。
- 375 th：[表情网格](web/375-th-grid.png)、[Reduce Motion静态前景](web/375-th-reduced.png)。
- 390 en：[表情网格](web/390-en-grid.png)、[Reduce Motion静态前景](web/390-en-reduced.png)。
- 390 th：[表情网格](web/390-th-grid.png)、[Reduce Motion静态前景](web/390-th-reduced.png)。
- 430 en：[表情网格](web/430-en-grid.png)、[Reduce Motion静态前景](web/430-en-reduced.png)。
- 430 th：[表情网格](web/430-th-grid.png)、[Reduce Motion静态前景](web/430-th-reduced.png)。

## 最终实际WKWebView画面

SE375×667/iOS17.5、Max440×956/iOS26.5。保持各自原始尺寸，不把不同屏幕拉伸后称像素一致。375×812可比网格以Web原稿底边锚点截图为准；房间原有真实消息、人数、提示与原稿示例不同。

### closeout-se-off

- [Expression-system-Reduce-Motion-0](native/closeout-se-off/2430BB4D-62CE-4932-B4B5-DECFC4319312.png)

### closeout-se-normal

- [EX10-normal-replay-explicit-close](native/closeout-se-normal/06FC307B-E394-44CD-8370-8ACEC96344F5.png)
- [EX09-normal-animation-ended](native/closeout-se-normal/BE238D72-F72E-460C-BB88-6F56CEDBC768.png)
- [EX08-normal-animation-start](native/closeout-se-normal/DEEA764E-517C-4DDE-B760-8A962534D4CC.png)

### closeout-se-on

- [Expression-system-Reduce-Motion-1](native/closeout-se-on/9E19B4A9-EE77-4BA8-8A8F-82599C804C5D.png)

### resume-se-reduced

- [EX12-final-grid-safe-area](native/resume-se-reduced/8D377620-3A20-4D90-BE7B-A26F30FA5E0E.png)
- [EX11-original-foreground-reduced](native/resume-se-reduced/79DC0CB2-8821-4BCD-B874-FFAE57954ED7.png)

### resume-max-off

- [Expression-system-Reduce-Motion-0](native/resume-max-off/7AD30823-4654-4F01-B5A6-7684AD59C5CF.png)

### resume-max-normal

- [EX10-normal-replay-explicit-close](native/resume-max-normal/94A4E5A6-797A-425E-92A6-65E84C65F11C.png)
- [EX09-normal-animation-ended](native/resume-max-normal/865BAD9E-21FD-4EC1-9BC3-FD13A80F7CF0.png)
- [EX08-normal-animation-start](native/resume-max-normal/8D6EE1AE-5884-42E6-AD12-E7F3866B94F7.png)

### resume-max-on

- [Expression-system-Reduce-Motion-1](native/resume-max-on/BD49B2D7-566E-44D1-84BD-5AE353CB1C61.png)

### resume-max-reduced

- [EX12-final-grid-safe-area](native/resume-max-reduced/BC46305A-5A58-44DE-9B7E-86B1C9C93AEC.png)
- [EX11-original-foreground-reduced](native/resume-max-reduced/BBC14B5A-8A5F-470F-9DE4-29BD5BD0B3CD.png)

### touch-static-se

- [TX05-supported-expression-not-listed-as-unavailable-th](native/touch-static-se/45905A7E-9C0D-4A45-90F7-59F60552B6EA.png)
- [TX04-supported-expression-not-listed-as-unavailable-en](native/touch-static-se/0A318368-0E2F-4CD1-ADE5-E0474C5C4B7C.png)
- [TX03-search-focus-and-cancel](native/touch-static-se/8AD2CE51-EA0E-4BE9-BD52-C44A4015A6BD.png)
- [TX02-registration-entry-3](native/touch-static-se/4C1EE16B-2726-4939-889B-E8725522AF2B.png)
- [TX01-login-entry-3](native/touch-static-se/B337D5ED-322F-4200-A68F-8A19616511DD.png)
- [TX02-registration-entry-2](native/touch-static-se/556F5680-B4A6-4ABB-982C-A9E372AA43CF.png)
- [TX01-login-entry-2](native/touch-static-se/13E9D994-FF0E-4CF3-B51E-9406A2A743BF.png)
- [TX02-registration-entry-1](native/touch-static-se/51C644E9-5D95-47EC-8B93-40377890B09F.png)
- [TX01-login-entry-1](native/touch-static-se/594F56A0-C880-4488-B796-9E9B7CE714A3.png)

各检查实际结果见[native/motion-closeout-runs.json](native/motion-closeout-runs.json)，认证回归见对应summary；4个系统设置检查与4个产品检查分开计数。SE最终静态案例通过后进一步在Max加入3秒持续原始PNG断言（长于2.15秒源片），通过。

## 历史业务写入、修复与回归画面


SE为375×667/iOS17.5；Pro Max为440×956/iOS26.5。它不等于430pt Web矩阵；430仍由浏览器布局专项覆盖。SE/Max来源、系统状态栏、刘海/灵动岛和Home Indicator由真实模拟系统生成。

### se-send

一次性真实发送/英泰/冷恢复/A-B公开访问（早期布局）；每台只新增1条表情，不能再次运行test27。

- [EX07-other-account-public-replay](native/se-send/67488263-094A-4951-B2B1-F1EB808697DB.png)
- [EX06-cold-same-expression](native/se-send/F904B92F-C22A-4F24-A940-9766FE54F7CE.png)
- [EX05-thai-reduced-replay](native/se-send/7D9EB32F-AF5B-4732-9EA5-C7D8BDEDFB2B.png)
- [EX04-expression-grid-th](native/se-send/FCC5BAD1-57A7-4CAA-9928-7159D4AA855B.png)
- [EX03-one-saved-expression](native/se-send/58B2123D-C7AA-4920-A4EC-B23B683E1902.png)
- [EX02-saved-reduced-expression](native/se-send/8E38CBF4-88E2-44D7-8A24-F6CAFE45A6D3.png)
- [EX01-expression-grid-en](native/se-send/8D58373C-8951-4D7A-8F2D-7DE0C6D8125E.png)
### max-send

同一真实链路（早期布局），原首批欢迎停留失败另存。

- [EX07-other-account-public-replay](native/max-send/3EF131C3-81EA-4283-A630-E0AC92EF3423.png)
- [EX06-cold-same-expression](native/max-send/38D8FA04-C1AF-4285-8854-C16416ECAB6B.png)
- [EX05-thai-reduced-replay](native/max-send/CD046DED-4DC7-47E4-BD0F-0EEAC5C1CD09.png)
- [EX04-expression-grid-th](native/max-send/9DA3C64B-DBAA-4485-BFA8-E04D207B11C8.png)
- [EX03-one-saved-expression](native/max-send/B3FD38B8-A057-41AD-8D58-0003A6CA6AA7.png)
- [EX02-saved-reduced-expression](native/max-send/49CEFF08-BB51-4446-A6B7-43BBFB1B41ED.png)
- [EX01-expression-grid-en](native/max-send/F0D37562-7195-4435-9242-5FBFD2F75949.png)
### layers-se

修复居中/层级后的实际静态前景与可触达关闭。

- [EX11-original-foreground-reduced](native/layers-se/1CAC5AA5-48C4-46E4-AC13-550E437BA67A.png)
### touch-static-max

触摸坐标快照回归：认证/注册三轮、搜索、英泰附件提示；没有注册提交或发送消息。

- [TX05-supported-expression-not-listed-as-unavailable-th](native/touch-static-max/ADA29C2F-D991-41CD-B84E-3F1AF6BED113.png)
- [TX04-supported-expression-not-listed-as-unavailable-en](native/touch-static-max/2E5179D1-7EE2-4A16-B65A-0411A8231AE0.png)
- [TX03-search-focus-and-cancel](native/touch-static-max/7AA3E2EC-4DC3-43B6-84C6-A06797A44448.png)
- [TX02-registration-entry-3](native/touch-static-max/EEDFF06B-B125-4636-8DD9-8B7A94D8E0FF.png)
- [TX01-login-entry-3](native/touch-static-max/991F29AB-90F0-42B3-B1D4-A28D2E13E953.png)
- [TX02-registration-entry-2](native/touch-static-max/613447E5-ABCD-488F-81F4-A7BCCB08048A.png)
- [TX01-login-entry-2](native/touch-static-max/AA6870C9-EC6C-4956-BCD5-D9D032A5B72E.png)
- [TX02-registration-entry-1](native/touch-static-max/CB022B80-2AF7-4D08-B69D-EAB65906A703.png)
- [TX01-login-entry-1](native/touch-static-max/E05587F3-034A-4CA6-9B99-0C47CD9236E7.png)

## 仍待补充的视觉证据

最终面板修订后的双机截图已在上方同步。运行中系统Reduce Motion更新、精确L75运动/比例、完整蓝湖Schema与字体参数、实体设备、iOS17.0和既有Max完整键盘缺口仍保留。

## 保留的失败画面

- [SE系统面板片段（录像约40秒）](native/closeout-se-reduced-first/recording-near-40s-system-panel.png)、[稍后仍为房间](native/closeout-se-reduced-first/recording-near-47s-room.png)、[当次AX](native/closeout-se-reduced-first/failure-AX.txt)。该批未打开播放器；结果为失败，不能因后来通过覆盖。
- Max首次Home目标偏离、SE并行首片playFailed及早期GPU/布局/关闭时序问题保留各原批summary和日志；原始xcresult路径见对应日志。
