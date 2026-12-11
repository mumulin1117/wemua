# 截图索引与视觉边界

- [蓝湖L30原图750×1624](../p5a-sky-secrets/foundation/design/L30-original.png)：375×812逻辑完整不足页面，原组件保留；不是新弹窗的专用设计稿。
- [320泰语弹窗](web/320-th-prompt.png)、[375英文弹窗](web/375-en-prompt.png)、[390泰语弹窗](web/390-th-prompt.png)、[430泰语弹窗](web/430-th-prompt.png)：最终WebKit四宽英泰测试输出，同目录也有其余语言组合；Safe Area为浏览器夹具，不当系统设备证据。
- [SE实际WK英文首页不足](native-se/prompt-en.png)、[SE实际WK泰语最终确认不足](native-se/prompt-th.png)：实际375×667视口、2x UIKit合成；临时6 Coins夹具，无实际账号充值。
- [430宽Max17.5实际WK英文](native-max17/prompt-en.png)、[同设备泰语已选卡片不足](native-max17/prompt-th.png)：实际430×932、3x合成。
- [原Max26.5实际WK英文](native-max26/prompt-en.png)、[原Max26.5泰语](native-max26/prompt-th.png)：实际440×956、3x合成，不能冒称430宽。

各设备prompt-en/th.json保留当前Vue原图读取、实际金币像素、布局、安全区、44pt按钮、背景隔离及取消/钱包/返回后账目不变的断言；同目录prompt-final/manifest.json可追溯原xcresult附件。原生截图是实际WK/UIView合成，不包含独立系统状态栏抓图，DOM操作不冒称XCUITest物理触摸。

没有删除L30卡片、说明、返回免费或收藏组件。新增充值弹窗遵循用户最新交互指令，复用原37pt金币、既有色值/文字/卡片/抽卡按钮；原图没有该弹窗的精确层级、圆角/间距/渐变专用标注，登记为必要状态适配。DDS、字体版本、根及按钮渐变等旧缺口继续保留。没有将截图整体作为页面或生产背景，也没有用近似视觉宣布精确还原。
