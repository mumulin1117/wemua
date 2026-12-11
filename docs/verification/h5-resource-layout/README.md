# H5 资源整理验收

2026-12-10。旧流程将 Xcode 图片集复制到 Vue 产物，Xcode 又将图片集编入原生资源包。此次将 86 个仅供页面使用的图片集移入 [H5 源资源](../../../h5/resources)，保留原始文件字节、图片 ID 和页面引用路径。

| 用途 | 维护位置 |
| --- | --- |
| 页面图片、蓝湖切图和字体 | `h5/resources/images/`、`h5/resources/fonts/`，其他已登记图片沿用 H5 源目录 |
| 聊天表情、抽卡序列帧、完成动画、演示音频 | `h5/resources/` 下对应素材目录 |
| Vue 直接导入的 SVG | `h5/src/assets/` |
| App 图标、系统强调色、系统启动屏背景 | `WemuanoneBed/WemuanoneBed/Assets.xcassets/` |
| Xcode 随包分发的 Vue 产物 | `WemuanoneBed/WemuanoneBed/H5/`，由 `sync:ios` 更新 |

## 构建与文件核对

- 执行 `npm --prefix h5 run build` 和 `npm --prefix h5 run sync:ios`。另将 H5 源目录单独复制到空目录，共用已安装的 Node 依赖，重新生成全部资源，两次生产产物逐文件相同。
- 在全新构建目录编译普通模拟器 Release，另完成通用 iOS 设备 Release 未签名构建，设备构建包内的 H5 目录也与 Vue 产物相同。产物清单登记 337 个文件，Vue 产物、Xcode 同步目录、普通 App 及两台专用 QA 模拟器内的 H5 目录一致。
- 对照迁移前资源清单，保留的 321 项资源和配置 SHA-256 全部相同。仅系统启动背景移出 H5，启动 storyboard 仍使用原始图片。150 个页面图片 ID 及路径与之前一致。
- 原生资源目录仅剩 AppIcon、AuthLaunchBackground 和 AccentColor。该次模拟器 Release 的 Assets.car 从 10,869,960 降至 1,039,928 字节。8 份字体及 5 份许可证位于 H5/fonts，下发的 CSS 直接引用该目录，移除了旧的 6 份重复字体及原生字体注册。
- 验证 90 张抽卡序列帧与源文件逐字节相同，配置为播放一次、共 4 秒。商品目录以 H5 文件为唯一来源，原文档路径保留兼容链接，打包的商品映射与之前逐字节相同。

## 页面与数据

WebKit 在 320、375、390、430 四种宽度均解码了 150 张登记图片与 11 个组件 SVG，加载了四种字重的 Poppins、Inter 和 Noto Sans Thai。

所选 WebKit 回归首轮共 304 项，299 项通过，5 项抽卡断言在导航转场时同时匹配了新页和正在退场的旧页。调整测试定位后，抽卡序列及完成动画两个文件单独完整复跑，34/34 通过。此次修正仅影响测试定位。

iOS 17.5 专用模拟器中实际冷启动，进入 Circle，打开照片，关闭查看器再返回列表。SE 英语、Pro Max 泰语各通过一遍。前后核对两台 QA 的 `wemua-state-v1.json`，所有字段一致。此次覆盖资源交付和相关页面，设备证据来自模拟器。

| 设备 | 首页 | Circle | 照片详情 |
| --- | --- | --- | --- |
| SE，375 pt，英语 | [首页](se-en-home.jpg) | [列表](se-en-circle.jpg) | [晴天花市](se-en-circle-full.jpg) |
| Pro Max，430 pt，泰语 | [首页](max-th-home.jpg) | [列表](max-th-circle.jpg) | [雨天公交](max-th-circle-full.jpg) |
