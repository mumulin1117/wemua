# P7-A 视觉核对边界

本轮生产没有修改字体、渐变、间距或切图文件。移除重复错误段落后，保留用户确认的居中2秒提示；不把布局回归等同于86稿精确验收。

## L45同状态对照

- [原始L45 PNG](../h2-rooms-ui/design/L45.png)：750×1624，对应375×812逻辑尺寸，2x资源。
- [SE实际Small steps结果](screenshots/se-visual/41-L45-results-canonical.png)：750×1334，对应375×667、2x。
- [Pro Max实际同群组结果](screenshots/max-visual/41-L45-results-canonical.png)：1290×2796，对应430×932、3x。
- 两机test11分别1/1，实际输入、收键盘、点标题失焦后截取，未注入页面或写入伪数据。

比较采用同宽组件与安全区后的相对位置，不把整页缩放到相同高度。SE安全区20pt，原稿状态区域44pt，主体约整体上移24pt符合适配；标题/搜索框/卡片/推荐词区按相同组件顺序与逻辑尺寸复核。Pro Max保持字体逻辑尺寸，卡片随可用宽度增宽，简介自然由两行变一行。

Small steps卡面背景、云图标、箭头、Group标签、推荐词背景均沿既有本地资源。原稿关键词small与实际small steps、原示例12人与实际目录3人是已说明的数据差异；不改搜索语义、成员记录或显示人数来凑图。搜索取消后返回来源，浏览未加入群组。

已复看关键颜色、字体层级、卡片圆角、切图裁切及空白间距；完整DDS、精确字体版本/渐变/阴影等仍缺，不给逐像素一致结论。

## 其他实际截图

- [EULA阅读隐私政策](screenshots/se-auth-initial/02-privacy-no-close.png)：75%底部视图、左上返回、无右上X；回到EULA恢复X。协议按钮位置为用户最新覆盖原稿。
- [SE泰语回复](screenshots/se-business/17-reply-saved-th.png)：导航在系统状态栏下，回复/发送区在安全区内，成功Toast居中。
- [SE泰语真实键盘搜索](screenshots/se-continuity/15-search-keyboard-th.png)：输入/清空/取消可触达，内容可滚动，单次避让；未把英文系统键盘当成Thai IME通过。
- [Max删号错密Toast](screenshots/max-auth-accounts/36-delete-error-center.png)：单一居中无按钮提示，密码保留且可取消；OCR校验内容与中心位置，未用StaticText类型查询失败替代视觉事实。
- 系统Reduce Motion最终关闭截图在se-motion/max-motion的40号，两个最终test08均确认原值0。历史失败批次误命名的恢复图不进入通过索引。

完整可比截图见[截图索引](SCREENSHOTS.md)。无泰语同版完整原稿/母语审校、精确标注、VoiceOver、其他系统及实体设备的缺口继续登记。
