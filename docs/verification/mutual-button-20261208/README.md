# 互关提示弹窗的 Got It 按钮

参考为用户提供的 750 × 1624「他人资料卡」。以 375 × 812 的逻辑尺寸核对，按钮位于 (106, 464)，外观为 163 × 42，圆角 12，距面板底部 26。按钮采用水平三段紫蓝渐变和 14 点粗体白字，触摸高度为 44 点。较长的译文可以撑高面板。

[参考图与英文 WebKit 等尺寸对照，左参考、右运行](reference-left-webkit-right.png) · [375 点英文全图](375-en-video.png) · [320 点泰语全图](320-th-video.png)

两张图使用相同的逻辑坐标，在 y=475 比较按钮背景的八个采样点，RGB 各通道最大差值为 1。白色字形边缘有约 1 个逻辑像素的栅格化差异。

修改集中在 Vue 的 MutualFollowDialog.vue、profile.css 以及 profile-ui.spec.ts。聊天和视频共用同一个关闭按钮，沿用既有互关校验与本地化文案。

WebKit 相关回归最终 37/37 通过，覆盖两种语言、320/375/390/430 四种宽度、关闭和键盘焦点。初轮两例分别在入场动画的不同帧读取面板与按钮，改为同帧测量并等待布局稳定后全组重跑。生产构建通过，341 个本地资源已校验，同步到 iOS 后与 dist 逐文件核对一致；模拟器 Release 构建通过。

iOS 17.5 专用 SE 与 Pro Max 的 WKWebView 各通过一次完整流程。用实际点按从广场进入他人资料，在英语和泰语下分别打开聊天、视频提示，再点击 Got It 返回资料页。两台设备均测得 163 × 44 点触摸框。使用隔离 QA App，结束后将 QA 语言恢复为英语。

| 模拟器 | 英文 | 泰文 |
| --- | --- | --- |
| iPhone SE | [视频](se-en-video.png) · [聊天](se-en-chat.png) | [视频](se-th-video.png) · [聊天](se-th-chat.png) |
| iPhone Pro Max | [视频](max-en-video.png) · [聊天](max-en-chat.png) | [视频](max-th-video.png) · [聊天](max-th-chat.png) |
