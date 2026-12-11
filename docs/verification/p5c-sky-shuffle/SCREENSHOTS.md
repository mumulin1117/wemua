# 截图、指标及对应状态

## 最终本地资源与实际WKWebView

- [SE 英文](native-se/en-playing.png)、[SE 泰文](native-se/th-playing.png)，实际375×667 UIKit/WKWebView渲染输出750×1334；不是浏览器viewport或实体机，不包含系统状态栏绘制。
- [Max 英文](native-max/en-playing.png)、[Max 泰文](native-max/th-playing.png)，实际440×956渲染输出1320×2868。不能把它称为430宽设备证据。
- `native-*/normal`中的manifest、原始txt及同目录`*-metrics.json`记录实际canvas alpha、几何、按钮44pt/命中、安全区、4秒时钟、解码数量与释放。`native-*/reduced`保留真实系统Reduce Motion零解码证据。
- `before-shadow/native-*`为补底部光晕前的178项批次局部截图，不冒充最终视觉。

## 可比逻辑尺寸

- [L42原图](design/L42-original.png)750×1624，逻辑375×812。
- [375英文](web/375-en-playing.png)、[375泰文](web/375-th-playing.png)为相同逻辑尺寸；PNG动画是运行中的不同姿态，并非固定设计静帧的精确像素匹配。
- [320泰文](web/320-th-playing.png)、[390英文](web/390-en-playing.png)、[430泰文](web/430-th-playing.png)及同目录其余组合覆盖四宽英泰；Safe Area由测试夹具明确设置，不能替代以上实际容器证据。
- [失败可重试](web/320-th-failure.png)仅注入丢失首帧，不是伪造网络；说明、重试、继续均保留。
- `*-metrics.json`记录首帧到canvas释放的真实WebKit时间，不包含导航保存/自动化轮询耗时。

## 已发现仍保留的视觉差异

- 原序列的卡组张数、姿态和透明画布与L42静帧不同；完整contain未拉伸/裁去原帧，视觉卡片更小。该区域未关闭精确还原门槛。
- 根背景、金色按钮、底部椭圆的精确渐变与精确Poppins版本未获得；沿用P5既有近似，不声称是原标注。
- HTML说明已英泰，原PNG烘焙卡背仍是英文；缺无字/泰语源文件。
- 原图的系统9:41/图标/Home Indicator交由iOS，不画进H5。短屏使用可伸缩动画区域，未删文案或按钮。
