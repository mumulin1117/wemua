# P4-H 私信照片截图与核对边界

以下均为专用模拟器的实际 WKWebView/XCTest 截图。原始附件来源、设备、时刻和 SHA 见 [前阶段清单](screenshots-first-phases.json)。不是 Web 夹具截图，也不是实体机权限证据。

## 最终28色值版（2026-11-16）

- SE：[英文托盘](srgb28-se-actual/00-DP-final-tray-EN.png)、[泰语托盘](srgb28-se-actual/03-DP-final-tray-TH.png)、[泰语实际全图](srgb28-se-actual/04-DP-viewer-TH.png)、[接收方照片](srgb28-se-actual/07-DP-final-recipient-photo.png)；[全部8张及摘要](srgb28-se-actual/screenshots.json)。
- Max：[英文托盘](srgb28-max-actual/00-DP-final-tray-EN.png)、[泰语托盘](srgb28-max-actual/03-DP-final-tray-TH.png)、[泰语实际全图](srgb28-max-actual/04-DP-viewer-TH.png)、[接收方照片](srgb28-max-actual/07-DP-final-recipient-photo.png)；[全部8张及摘要](srgb28-max-actual/screenshots.json)。

原图及双机两语实际截图经 ImageIO 读入同一 sRGB context，五个样本均为 [28,28,28]，见 [最终比较](srgb28-final-color-check.json)。实际检查托盘本地图标/文案、照片裁切与全图比例、Safe Area 及关闭按钮；没有以颜色单点相同推导整个页面像素精确。

旧 `final-se-screens` 属于37中间色值，不能当最终颜色通过；其偏差在 `final-tray-imageio-comparison.json` 留证。`srgb28-se/max-screens` 是通用导出器碰到重复 viewer-EN 名称后留下的不完整目录，不作为最终清单；以上 actual 目录以时刻/序号保留重复查看动作，不覆盖原附件。

## 已操作的产品流程

- SE：[实际选图候选](screenshots/se-stage49-002-DP04-actual-private-photo-candidate.png)、[泰语明确发送确认](screenshots/se-stage50-014-DP07-thai-private-confirmation.png)、[保存后照片及保留文字](screenshots/se-stage50-013-DP08-thai-saved-photo-and-preserved-text.png)、[接收方查看](screenshots/se-stage50-007-DP11-recipient-reads-actual-selected-photo.png)。
- Max：[实际选图候选](screenshots/max-stage49-021-DP04-actual-private-photo-candidate.png)、[泰语明确发送确认](screenshots/max-stage50-033-DP07-thai-private-confirmation.png)、[保存后照片及保留文字](screenshots/max-stage50-032-DP08-thai-saved-photo-and-preserved-text.png)、[接收方查看](screenshots/max-stage50-026-DP11-recipient-reads-actual-selected-photo.png)。

test49 另留系统取消/相机不可用、同候选冷恢复和 B 无法看到 A 候选/文字；test50 留实际系统 Reduce Motion 开启/恢复、保存后摘要和进程重启；test51 留第二次候选丢弃及原已存附件仍可读。完整 38 张见清单，不将中途失败批次的图当完成证据。

## 与蓝湖比较

源稿：L26 私信头部/容器、L72 照片聊天状态、L74 附件托盘。原图与回退属性重查见 [design/analysis.md](design/analysis.md)；本地独立图标与文件摘要见 [local-assets.json](design/local-assets.json)。原稿逻辑尺寸 375×812，750×1624 PNG 按 2 倍读取；设计目录缩略尺寸 187.5×406 不用于布局。

照片气泡按已知 116×150、10 圆角裁切，保持图像比例并使用 object-fit；原照片全图在共用查看器内等比显示。产品测试照片来自专用相册实际选择的 QA 天空图，不冒充设计示例照片。账号名、时间和真实消息数量由数据决定。

托盘 icon/label 尺寸、关系与原图核对；长泰语允许换行增高，避免保留设计示例短文本的固定高度造成裁切。最终背景按 ImageIO 尊重内嵌 sRGB 重绘，原图值为 28。先前 AppKit 校准转换得 37 的结论已撤销，旧采样记录保留并标记无效；见 [原图/实际截图比较](final-tray-imageio-comparison.json)。完整 DDS 填充仍未取得。

SE375×667 与 Max440×956 截图对照须按相同逻辑宽度检查局部，不把不同安全区/设备尺寸整页拉伸后比较。Web 四宽度与两语属于布局边界回归，不能替代原生实际页面、系统选图或权限验证。

## 尚存差异

完整 DDS、精确字体版本/根渐变/部分专用 glyph 仍缺；本批共用照片确认弹层没有独立私信原稿，沿用现有视觉规范，不宣称像素级精确。用户暂不登录蓝湖、暂不使用实体机，缺口保持。

照片查看/托盘通过不代表 Max 冷聚焦完整软件键盘、旧标题间歇上移、Thai IME、实体相机/麦克风/位置或 iOS17.0 已验。旧门槛继续按其独立记录保留。
