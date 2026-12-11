# P4-B照片截图与状态索引

[L72照片消息原稿](../design/L72.png)、[L73系统权限参考](../design/L73.png)、[回退属性](../design/annotations.txt)。PNG原稿750×1624，Web375×812为可比逻辑尺寸；SE为375×667、Max为440×956实际适配状态，不能缩放成同高宣称整页像素一致。

## Web可比状态

- 320 en: [候选](320-en-preview.png) · [照片消息](320-en-sent.png) · [完整查看](320-en-viewer.png)
- 320 th: [候选](320-th-preview.png) · [照片消息](320-th-sent.png) · [完整查看](320-th-viewer.png)
- 375 en: [候选](375-en-preview.png) · [照片消息](375-en-sent.png) · [完整查看](375-en-viewer.png)
- 375 th: [候选](375-th-preview.png) · [照片消息](375-th-sent.png) · [完整查看](375-th-viewer.png)
- 390 en: [候选](390-en-preview.png) · [照片消息](390-en-sent.png) · [完整查看](390-en-viewer.png)
- 390 th: [候选](390-th-preview.png) · [照片消息](390-th-sent.png) · [完整查看](390-th-viewer.png)
- 430 en: [候选](430-en-preview.png) · [照片消息](430-en-sent.png) · [完整查看](430-en-viewer.png)
- 430 th: [候选](430-th-preview.png) · [照片消息](430-th-sent.png) · [完整查看](430-th-viewer.png)

[320泰语冷恢复](320-th-cold-recovered.png)、[写入失败](send-write-failed.png)、[缺文件](320-th-missing-file.png)、[短可用视口](320-th-short-viewport.png)、[短视口含待决与长草稿](320-th-short-pending-long-draft.png)。这些为Web平台夹具，不是系统权限/磁盘错误。

## 原生实际分段

### private se

- [RP01-system-library-cancel](screenshots/private-se/682F1A98-0E19-48B6-AB6B-BF13AC90A3C3.png)
- [RP02-cancel-keeps-text](screenshots/private-se/FFC0A4CB-A3D1-44A7-8E43-FD5D59D3B61E.png)
- [RP03-system-camera-unavailable](screenshots/private-se/CD430DF0-9601-4101-BEDF-C77E72D93BAE.png)
- [RP04-real-selected-private-preview](screenshots/private-se/DF787B85-225D-4A96-B127-DB8A5C59A3F4.png)
- [RP05-cold-same-private-candidate](screenshots/private-se/B6C622CF-6F0C-47C0-B633-2191208DF4DA.png)
- [RP06-other-account-cannot-see-candidate](screenshots/private-se/CD2B4938-7610-4BD1-94CD-02B97DCBECB8.png)

### private max

- [RP01-system-library-cancel](screenshots/private-max/4BF1FE9A-C040-4310-99F1-0499B805EB86.png)
- [RP02-cancel-keeps-text](screenshots/private-max/51565994-DE75-4332-B1CD-53D3CC1C4D02.png)
- [RP03-system-camera-unavailable](screenshots/private-max/84568018-D159-46E7-8D99-E73935691C52.png)
- [RP04-real-selected-private-preview](screenshots/private-max/7E208D90-1F10-483B-9B33-C954CC6D9367.png)
- [RP05-cold-same-private-candidate](screenshots/private-max/2FC97DEE-9B19-4C94-AD08-2913D85B4D1D.png)
- [RP06-other-account-cannot-see-candidate](screenshots/private-max/E0900D71-DB04-47C2-BE72-74C002378234.png)

### send se

- [RP07-thai-private-confirmation](screenshots/send-se/AF45B22C-EF1A-4F27-BB6E-41903D676288.png)
- [RP08-thai-saved-photo-message](screenshots/send-se/9A22723D-FDA2-4975-A285-BCF73E6DDA97.png)
- [RP09-full-photo-viewer](screenshots/send-se/79C6AC0A-BE63-44C0-A706-5546DF4F8001.png)
- [RP10-photo-inbox-summary](screenshots/send-se/553D24A4-3044-470E-82BE-BBBE7CCBAFD1.png)
- [RP11-cold-published-photo](screenshots/send-se/76CD024E-3E36-4BC7-8882-0937D00B1FDC.png)

### send max

- [RP07-thai-private-confirmation](screenshots/send-max/0D9E4EAD-0087-4F2D-B930-9C24B645A345.png)
- [RP08-thai-saved-photo-message](screenshots/send-max/BD806D20-0F4E-4F71-9CD9-67C660CF7EBC.png)
- [RP09-full-photo-viewer](screenshots/send-max/D903DA74-B238-4476-98FC-6F13A50317CF.png)
- [RP10-photo-inbox-summary](screenshots/send-max/08CAF197-764A-4C80-AF74-E3F7CE7AAAD9.png)
- [RP11-cold-published-photo](screenshots/send-max/A8571C9A-FF34-4AA6-8967-C565F4F570EC.png)
- [RP12-other-account-public-photo](screenshots/send-max/1D6D1B4E-63D7-4812-B7DB-85A3F99EB6D6.png)

### continuation se

- [V01-final-room-en](screenshots/continuation-se/FB2F0D39-6E2C-41A3-A2C3-5D126E0AC42A.png)
- [V04-final-focus-EN-1](screenshots/continuation-se/48E464E2-1D65-4E0A-B635-122CB9DEEFC7.png)
- [V04-final-focus-EN-2](screenshots/continuation-se/3C599C8E-8973-4C17-BB13-C173BC886F8F.png)
- [V02-final-room-th](screenshots/continuation-se/12B700FD-F6E9-4A5F-B880-5D966AE83264.png)
- [V04-final-focus-TH-1](screenshots/continuation-se/F8E5C070-B6B8-404F-B322-7C7F37763843.png)
- [V04-final-focus-TH-2](screenshots/continuation-se/C3B618F2-ABDB-4CE5-8431-44C9803950D0.png)
- [V03-final-room-tray-th](screenshots/continuation-se/76175C89-1170-4956-9F87-065A05064DF6.png)
- [RP13-visible-photo-touch-target-EN](screenshots/continuation-se/6F1CB09F-7B0F-4B74-9532-0F764C496D41.png)
- [RP14-other-account-public-photo-continuation](screenshots/continuation-se/0A83236D-73E1-47C6-89FC-87AF94AF5596.png)

### continuation max

- [V01-final-room-en](screenshots/continuation-max/EC0BB954-16B5-4C77-BAB7-AA3338AEB0DC.png)
- [V04-final-focus-EN-1](screenshots/continuation-max/8CAE9ECE-44F8-45C5-91B8-D738611D56C9.png)
- [V04-final-focus-EN-2](screenshots/continuation-max/4B147407-AD35-41D2-9F27-DDD93E1195BF.png)
- [V02-final-room-th](screenshots/continuation-max/B947037D-FEAE-400D-BDB6-0CFA95B01B16.png)
- [V04-final-focus-TH-1](screenshots/continuation-max/B9D4431D-4BF7-4D72-9385-E2B53164A085.png)
- [V04-final-focus-TH-2](screenshots/continuation-max/30E5CD1C-D073-4B2D-BA54-35A016B0E26F.png)
- [V03-final-room-tray-th](screenshots/continuation-max/8A9585BF-2D5A-44F5-8820-235B2EDB8B40.png)

### final se

- [RP13-visible-photo-touch-target-EN](screenshots/final-se/8CA71055-2578-4FD6-ABED-2540DE922D02.png)
- [RP14-other-account-public-photo-continuation](screenshots/final-se/E9787098-CD70-4EBF-8A21-E6088023A753.png)

### final max

- [RP13-visible-photo-touch-target-EN](screenshots/final-max/48B162FA-C150-4C92-A879-58D59ABFA0E8.png)
- [RP14-other-account-public-photo-continuation](screenshots/final-max/E94741A8-3C93-46F7-A604-045A1E837938.png)

private阶段为正文pending入口收尾前构建；send阶段为其后构建；continuation为只读补验/焦点，final为最终缩略图重读产物的只读查看。SE send原批在RP11后失败，不能以已存RP08/RP09等截图把整批记通过。详见[分项记录](README.md)。

## 最终目录恢复保护版本的只读运行

- se [RP14-other-account-public-photo-continuation](screenshots/availability-se/6582D048-6E13-4E45-9321-485BB5A80A7E.png)
- se [RP13-visible-photo-touch-target-EN](screenshots/availability-se/A1E16FBB-5BED-4816-AFF2-64DA810124FD.png)
- max [RP14-other-account-public-photo-continuation](screenshots/availability-max/6C55DD1D-A8E6-450C-B1D3-BFCEB09E3F67.png)
- max [RP13-visible-photo-touch-target-EN](screenshots/availability-max/AF619084-A30F-4277-B5A6-0DA81B1F7885.png)
