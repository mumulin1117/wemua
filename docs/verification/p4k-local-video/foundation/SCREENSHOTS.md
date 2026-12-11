# P4-K 平台依赖截图

## 蓝湖原稿与独立资源

- [L19 原图](design/L19-original.png)：750×1624 / 375×812，双人接通态，仅作设计证据，未进入生产。
- [版本/属性复查](design/review.json)、[原始回退属性](design/analysis.md)、[切图哈希](design/assets.json)。Mic/Camera/End 独立切图位于同目录，尚未接产品 UI。
- 完整 DDS、字体版本/根渐变及返回/更多/信号/切相机的独立素材和状态仍缺。

## 当前 Vue 与原生实际合成（测试色块，不是真实相机）

- [SE 最终合成](platform-artifacts/se-delivery-native-fixture-underlay.png)：原生红面、H5 绿控件在其上；实际重叠区 400 个绿色像素。
- [Max 最终合成](platform-artifacts/max-delivery-native-fixture-underlay.png)：相同逻辑关系，实际重叠区 900 个绿色像素。
- [SE 往返](platform-artifacts/se-delivery-vue-platform-composite.json) / [Max 往返](platform-artifacts/max-delivery-vue-platform-composite.json)：八标志全真、无业务写入、真实相机正结果 false。
- [SE SDK](platform-artifacts/se-delivery-actual-sdk-no-camera.json) / [Max SDK](platform-artifacts/max-delivery-actual-sdk-no-camera.json)：实际无摄像头，权限未请求，不伪造 ready。

以上来自真正 UIKit 合成而非只拍 WKWebView，因此能检查原生在透明页面下、H5 控件覆盖原生。它不含产品按钮或蓝湖视觉，不能与 L19 并列宣称页面还原通过。此前 `*-final-*` 及无后缀附件留作历史。

## 最终普通 Release 实际启动

- [SE 欢迎](ordinary-release/se-welcome.png)：750×1334，即 375×667；滚动页面首屏观察，不代表整页或认证键盘矩阵重新验收。
- [Max 欢迎](ordinary-release/max-welcome.png)：1320×2868，即 440×956（不是 430）；灵动岛、安全区、普通不透明页面背景启动观察。
- [最终资源/数据审计](ordinary-release/final-audit.json)：212 文件与普通可执行文件一致；主/备份/媒体/回执逐字节不变。

本批尚无 Vue L19 产品页截图、EN/TH 四宽布局、实际权限弹窗或真实镜头/麦克风画面。没有通过删除组件、静态人物、伪造接通/计时来补齐截图。历史键盘/字体/渐变/其他设备门槛保持。
