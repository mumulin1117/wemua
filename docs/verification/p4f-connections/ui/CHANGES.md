# 本批文件与影响

2026-11-13，P4-F资料查看与关注UI批次，接续foundation冻结源码。原生边界修改属于前批，本批没有增加或修改生产Swift。仓库原有大量未提交文件保持，不以整个git状态冒充本批变更。

## 产品实现

- [ProfilePage.vue](../../../../h5/src/components/ProfilePage.vue)：L2/L27/L28共用资料、明确关注状态、保存/失败/取消、互关提示、当前userID安全菜单、自身/失效/限制/读取失败及独立滚动。
- [MainApp.vue](../../../../h5/src/components/MainApp.vue)：profile路由、来源栈、滚动保存与二级页隐藏Tab。
- [MainPage.vue](../../../../h5/src/components/MainPage.vue)：动态/回复真实作者入口、Me昵称入口、真实关系计数；未知不显示0。
- [MomentCard.vue](../../../../h5/src/components/MomentCard.vue)：作者按钮和列表Follow/Followed与同一关系服务绑定，不给自己显示关注。
- [connections.ts](../../../../h5/src/business/connections.ts)、[runtime.ts](../../../../h5/src/business/runtime.ts)：公开DTO的独立演示简介/兴趣，真实账号不借用演示信息；connections.video仅守卫与未开放反馈，不创建通话。
- [rules.ts](../../../../h5/src/business/rules.ts)：profile合法路由及无效ID可返回，未改变原认证/注册分步路由。
- [demo-profiles.json](../../../../h5/src/data/demo-profiles.json)：只给已有三个独立演示身份提供公开英泰简介/兴趣；没有创建账号、作者或关注，目录缺项不复活。
- [en.json](../../../../h5/src/locales/en.json)、[th.json](../../../../h5/src/locales/th.json)：资料、关系、守卫、缺项、失败和未开放说明；语言入口仍仅Settings。
- [profile.css](../../../../h5/src/styles/profile.css)、[main.ts](../../../../h5/src/main.ts)：局部布局、原背景参数、内部滚动、长泰语、安全区及可辨识紫色焦点，未改通用键盘协议。

## 资源与产物

- [local-images.json](../../../../h5/resources/local-images.json)：接入四角色真实无文字装饰和独立铃铛；generated/assets.json、public本地资源随脚本更新。
- h5/src/assets/ProfileSunnyPanel.svg、ProfileRainPanel.svg、ProfileMoonPanel.svg、ProfileCloudPanel.svg：原L25 SVG矩形与渐变提取；ProfileMutualPanel.svg为原弹窗矩形/内阴影；ProfileVideo.svg来自原L19。取样出处、尺寸、hash见design/hero-panel-derivation.json和slice-downloads.json，不称它们为完整L27专用glyph。
- h5/dist与WemuanoneBed/WemuanoneBed/H5：生产构建并sync:ios，212文件（含清单）与普通Release/两机安装逐项一致。

## 测试与证据

- [profile-ui.spec.ts](../../../../h5/tests/profile-ui.spec.ts)26项；[connections-business.spec.ts](../../../../h5/tests/connections-business.spec.ts)15项（与前批重叠）：四宽度英泰、四角色原SVG锚点、所有权/失败/取消/冷恢复/拉黑/损坏与focus-visible。
- [generate-profile-ui.mjs](../../../../h5/tests/fixtures/generate-profile-ui.mjs)及platform.json：从既有演示目录/双语文案生成真实目标和标签，未改变产品身份来满足测试。
- [WemuaH5UITests.swift](../../../../WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift)：仅测试test42，实际App英泰关注/取消、未互关、杀进程恢复和来源返回；系统Reduce Motion实际开启并恢复。
- [verify-profile-ui-qa.py](../../../../h5/scripts/verify-profile-ui-qa.py)：只读比较专用两机前后数据/媒体/备份与普通Release安装，基线不入库、不写回用户文件。
- 本目录保存最终Web702、所选原生各114、实际触摸各1/1、构建日志、20张App图、26张Web图、焦点修正前4图、hash和失败记录。范围、明确排除项与未验证门槛见[README](README.md)和[截图说明](SCREENSHOTS.md)。
- AGENTS.md、业务流程/规则、H5迁移计划/验收、Vue全量迁移、contracts.json与86稿inventory仅补本批进度，未关闭完整P4/P6/H3/H2。

## 数据与未实现部分

旧schema1、原JSON和唯一17项Bridge保持；关注沿现有community.follows，新增静态公开目录不是持久化业务库。无新增生产Swift，无重置/清库。QA本批仅临时建立再明确取消同一条关注，最终业务域与保护文件基线完全保持。

L8编辑与真实公开字段写入、房间直达资料、关注管理、L26私信和实际通话仍待后续。精确字体/完整Schema/根渐变/L27专用图标、真实A/B页面矩阵、实体机/iOS17.0/泰文IME及既有录音/位置正结果门槛继续保留。
