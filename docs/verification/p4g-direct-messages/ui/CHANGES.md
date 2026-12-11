# P4-G Vue私信页面文件与影响

本批承接既有directMessages.ts/NativeStore依赖，不新增私信原生方法、Web库或schema版本。仓库原有未提交改动保持，不整包stage/commit。

- `h5/src/components/DirectChatPage.vue`、`h5/src/styles/direct.css`：L26文字页、真实头像/消息/时间、草稿、原子发送反馈、可见消息已读、只读/失效/失败、菜单与互关提示、内部滚动和输入聚焦。
- `h5/src/components/MutualFollowDialog.vue`：从Profile提取同一弹窗，保留真实本地装饰与英泰文案；两个入口共用，不重复互关业务。
- `h5/src/components/ProfilePage.vue`：Chat接保存后会话导航，等待/取消/失败不伪造结果。
- `h5/src/components/MainApp.vue`：direct路由/独立滚动与返回前草稿flush、菜单隔离及安全目标。
- `h5/src/components/MainPage.vue`：L1真实私信/房间摘要、真实未读和失败重试；仅有消息的会话入摘要；补回横幅副文案与已知颜色/内阴影。
- `h5/src/services/state.ts`、`business/rules.ts`、`main.ts`：角色肖像视觉映射、合法路由与CSS入口。角色ID/天气/头像归属不变。
- `h5/src/locales/en.json`、`th.json`：本批页面、错误/只读/未开放提示与保存消息方向可访问名称；语言仍仅Settings。
- `h5/tests/direct-ui.spec.ts`、`profile-ui.spec.ts`：两语四宽度、真实服务交互、失败/取消/重试、冷恢复、隔离菜单、准确锚点及长泰语边界。
- `h5/tests/fixtures/generate-direct-ui.mjs`、`platform.json`：H5统一拥有测试标签/文本，生成专用A/B UI夹具，不进生产H5。
- `WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift`：test43严格键盘、44当前保存分组/冷草稿、45举报导航、46明确不接受键盘的业务补验、47独立聚焦几何、48末行末尾退格、实际空输入与保存空草稿冷恢复（全选菜单失败另留证）。消息断言只匹配已保存分组，不能匹配textarea原文。
- `h5/scripts/verify-direct-ui-qa.py`：只读审计本批4条消息/已读与全部无关数据/其他保护文件，核对普通Release实际安装；不会输出凭证或重写数据。
- `h5/dist`、`WemuanoneBed/WemuanoneBed/H5`：生产构建与同步产物。计划/契约/清单只更新证据充分的子项。

认证：共用弹窗提取未改变认证服务或恢复路由。UI测试使用已有专用A/B账号；不新增账号或重建演示数据。

数据：每台刻意保留1个A/B会话和4条真实QA文字消息、双方已读及可能的空草稿元数据；其他业务/账号/关系/媒体/备份不得变化，最终审计见bundle-data-check.json。未接私信媒体文件读取或真实通信。

iOS：保持同一容器单次键盘避让，实际SE375与Max440，Web另检320/375/390/430。Pro Max完整软件键盘失败和旧聚焦上移截图分开登记，不报完整视觉/输入适配通过。临时Debug几何日志仅用于诊断，已还原生产Swift源文件；本批生产Swift无变化。
