# P4-G 页面与截图口径

## 蓝湖参照

L26与L1原图见[依赖批次design](../foundation/design/)，本轮重新读取的86稿目录/两稿回退标注见[design](design/)。原图750×1624，对应375×812逻辑画布；187.5×406是目录缩略信息。42/68层回退属性不代表取得完整Schema。

L26返回/附件/关闭三张独立切图与现有本地素材hash相同；字体版本、根渐变、完整气泡圆角及L26专用video glyph仍缺。Video使用L19现有本地glyph，差异保留。不能把系统状态栏、真实昵称/消息与设计示例不同当作业务造假，也不能把这些差异说成精确像素全部相同。

## Web可比尺寸

`web/375-en-history.png`与L26逻辑尺寸375×812比较导航、气泡、时间、prompt及底部输入。320/375/390/430 × EN/TH分别history/compact两态，共16张；`320-th-long-name-limit-failure.png`为长泰语姓名/正文超限与写入失败边界，另1张。

独立已知设计锚点：SafeTop44/SafeBottom34，back图x15/y53、输入x56/y719/189×45、首入站气泡x73/y109/高64、下一出站y193/高61；字体13/21及两色断言见direct-ui.spec.ts。小屏伸缩保持字级和触摸范围，不整页等比缩小。

Web无真实状态栏、刘海或系统键盘；compact视口不能替代iOS键盘验收。选中/禁用/失败/只读/未互关等由相应用例断言，不把仅有两态PNG称所有状态截图齐全。

## 实际WKWebView

SE为375×667（iOS17.5），17 Pro Max为440×956（iOS26.5）；430仅由Web覆盖。全部仅专用模拟器，没有实体机。

- `se-DM01…DM09-EN/TH.png`：严格test43首轮，真实Profile Chat、草稿、收起、terminate/launch、同ID发送、B读取/回复、A读取。键盘阶段各29个真实可触达键，系统Reduce Motion前后图为同批。此批早于保存消息方向aria分组/举报flush修正，不能说和最终JS字节完全相同。
- `se-DM-current-*.png`：当前H5 test44，保存的接收气泡分组、探针草稿冷恢复和完整软件键盘。清除探针文字，可能保留空草稿的稳定ID元数据。
- `se-DM-report-*.png`、`max-DM-report-*.png`：最终举报菜单→真实Report→取消返回；未提交举报/拉黑。目标userID与草稿由Web独立验证，Report页不伪造设计不存在的对象姓名。
- `max-DM01…DM09-EN/TH.png`：test46明确的业务补验。真实四条消息/双方读取与回复，所有键盘阶段文件名带`business-only-keyboard-unverified`。它不是软件键盘通过，真实落盘还须bundle-data-check.json。
- `first-max-touch/`、max-first-touch、max-accessible-touch保留严格test43失败；不能用后来业务通过覆盖失败。误把textarea文本当消息的中断复跑仅保存日志/summary，不计通过。

## 聚焦几何专项与尚存问题

人工复查旧`max-DM04-refocused-keyboard-EN-business-only-keyboard-unverified.png`发现标题/返回区上移至状态栏附近，必须保留为间歇性异常。

`geometry-debug-empty`、`geometry-debug-typed`、`geometry-debug-motion`为临时Debug遥测，空输入/文字草稿/Reduce Motion分别检查；遥测记录safeTop62、header62、back68、页面/原生offset0，未复现旧图。Debug日志片段已留证，生产Swift还原，不添加新Bridge或长期轮询。

最终`geometry-se`与`geometry-max`为普通Release配置test47、真实中央点击、输入和冷恢复再聚焦，同一源版本各1/1。SE back保持y26、Max y68。截图已人工检查；本次导航几何通过不等于旧间歇异常修复，也不等于Max完整键盘通过。Max冷恢复截图仍只有系统输入工具栏/屏外键盘AX；Mac锁屏导致Simulator菜单无法检查。

所有PNG对应同目录的screenshots.json（时间/设备/SHA）；同尺寸同状态才能比较，不能直接把SE或Max截图当375×812等尺寸原稿。完整Schema、字体/渐变、泰文IME、实体设备/iOS17.0及其他既有门槛继续保留。

## 探针清理与最终安装

cleanup-select-all-failed保存两机要求Select All而实际无可触达菜单的失败；cleanup-se/max为明确末行末尾退格、实际空输入/保存/冷恢复专项，各1/1。图片名before-selection沿自首轮，仅表示清理前，不是选区/复制成功证明。最后以受保护文件审计确认没有剩余QA草稿文字，4条已保存消息保留。

se/max-final-ordinary-release-welcome.png为最终普通Release安装后正常启动；两台恢复EN/退出登录。它们不替代私信产品或键盘证据。
