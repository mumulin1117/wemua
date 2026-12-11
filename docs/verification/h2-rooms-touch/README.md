# H2 续做：真实触摸范围及最终产物

2026-11-11；限定房间搜索与推荐共用区域，不扩大聊天或其他阶段。

## 修改与依据

- `h5/src/styles/rooms.css`：清空图标的实际按钮扩大至 44×44，负边距保持原图标坐标；feeling 按钮实际高度 44，可见背景仍为 34，保持原布局和文字位置。
- `h5/tests/rooms.spec.ts`：8 项四宽度/英泰真实边缘点击回归。先在旧产物复现点击无效，再修复，不用中心点击冒充边缘验收。
- `WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift`：现有双语键盘场景增加原生触摸边缘、实际按钮尺寸与结果检查。
- `docs/WEMUA_H2_ROOMS_UI_VERIFICATION.md`、`docs/WEMUA_H5_MIGRATION_PLAN.md`：补记本次进度。`h5/dist` 与 iOS `H5` 是重新构建/同步的产物。

未改共享 TouchButton、房间算法、Swift 生产代码、Bridge、数据服务或 schema；[源文件校验](unchanged-source-before.sha256)。没有数据库迁移、自动加入、发消息、关注或新增收费逻辑。QA 数据升级前备份到 `/tmp/wemua-h2-touch-before`，不卸载账号、不更改其他模拟器。

蓝湖再次返回 86 稿及 L44/L46 版本2、L45 版本1；完整 Schema 仍登录校验失败。原始重查返回保存在 [lanhu-recheck.json](lanhu-recheck.json)，原图沿用 [L44](../h2-rooms-ui/design/L44.png)、[L45](../h2-rooms-ui/design/L45.png)、[L46](../h2-rooms-ui/design/L46.png)。浏览器控制连接失败，未声称取得浏览器标注。当前本地 [字体版本与 SHA](local-fonts.json) 已明确，设计端字体版本仍未知。未猜填渐变停点或生成替代箭头。

## 编译、交互与视觉分别报告

- **编译**：Vue 生产构建/类型检查/本地资源审计、sync:ios、[Debug 测试构建](debug-build.log)、[普通 App Release 模拟器构建](release-build.log) 通过。实际运行 Debug；Release 仅编译。
- **WebKit 交互**：[房间 67/67](web/results.json) + [布局 205/205](layout-results.json)，为不同用例集，共 272 项，无失败、跳过或重试。修改前 [边缘点击确实失败](reproduced/web-results.json)。
- **真实 WKWebView**：首批 SE、Max 各2/2；测试复用已有 A/B QA 账号，操作搜索、共享房间返回、杀进程恢复、A/B 切换、Settings 英泰、空态正文实际拖动、键盘收起和底部动作。归档时发现首批 Max 的一张图旧查询未清空而被拼接，旧断言未覆盖；因此保留该批证据，补充确切输入值与清空状态断言，再单独验证双语场景。最新机器结果与截图优先使用补充断言后的批次，重复用例不累计为新增用例。系统 Reduce Motion 继续开启，[实际系统偏好核对](system-motion.json)，未用浏览器 mock 替代。
- **视觉**：L44/L45 标注锚点通过；8 组 L45 截图解码位图与上一轮完全一致，见 [visual-stability.json](visual-stability.json)。这证明触摸修正不移动可见图层，不表示原有蓝湖差异已全部关闭。实际 SE375pt、Max440pt，WebKit另测320/375/390/430 × EN/TH；不把 Max 实际宽度写成430。

最新 [results.json](results.json) 分别记录 SE/Max、数据前后核对和产物一致性。普通 iOS 包、Debug、Release 和两台安装包应各包含104个 payload文件及1个清单，合计105；[逐文件校验](bundle-consistency.json)。

补充确切查询值断言后的双语场景：SE17.5、Max26.5 各1/1通过，无失败或跳过；首批2/2不与专项重复相加。最新 [截图索引](SCREENSHOTS.md) 的F/T图来自严格断言批次，R图来自首批搜索/账号隔离场景。两台设备的业务JSON在最终退出后与备份完全一致，见 [数据核对](data-integrity.json)。

## 可执行复测

1. 在 `h5` 执行 `npm run build`、`npm run sync:ios`、`npm test`，确认生产资源无远程蓝湖地址/开发机路径。
2. 在指定 SE/Max QA 安装最新构建，保留沙盒。登录后搜索 `small steps club`；点击清空图标右侧约6px，必须清空并显示 Explore a little。
3. 再次输入相同查询并收起键盘；点击 Quiet 可见背景上方约3px，必须实际查询 Quiet moments，显示4个真实目录项。泰语对应同一 topicID。
4. 输入 `moon picnic`：输入、取消和底部清空始终可达；拖动插画/说明时键盘不关闭，空白轻点关闭；切泰语后重复。点击/拖动取消不应产生误激活。
5. 打开房间返回、杀进程重开，检查查询恢复；A退出再登录B检查状态隔离，Settings切英泰后重启检查语言。所有人数取真实记录。

## 尚存差异与未验证

黑色箭头仍为原标注 CSS 回退，缺独立切图；按钮精确渐变、部分完整形状参数及设计端字体版本仍不可得。真实查询/人数、原生光标和系统键盘/状态栏差异保留，不为匹配截图伪造数据。蓝湖暂无泰语精确排版标注，沿用本地 Noto Sans Thai 与可滚动适配。

本轮未重做全新安装EULA/注册全矩阵、真机、iOS17.0边界及完整H2所有业务/失败矩阵；前轮证据见主验收记录。聊天、发布、社交安全、抽卡、支付和 L54/L55旧缺项不在本轮，不提前标H2完成。
