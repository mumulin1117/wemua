# 2026-12-07 Circle分页、列表刷新与主页Chat互关门禁

2026-12-10 复验了移除 Circle 常驻刷新按钮后的界面和手势。WebKit 列表及骨架测试 24/24 通过，覆盖英泰四种宽度、每批 8 条、下拉刷新及失败重试。普通模拟器 Release 构建通过，两个专用模拟器均操作了下拉和切换 Tab。首轮模拟器测试未能按换行标题定位 Mind Test，改用搜索入口验证页面可操作后，两台各通过 1/1。[SE 英文截图](se/20261210-en-circle.png) · [Pro Max 泰文截图](pro-max/20261210-th-circle.png)

## 本轮行为

- Circle首批8条，每次向下滚动接近底部再追加8条；不足8条显示剩余，最后显示No more moments。保留可点击的Load more作为辅助操作入口。
- Circle 顶部下拉，2026-12-10 起移除常驻 Refresh 按钮；达到阈值后释放才刷新；成功后回到最新首批8条。短拉、取消、丢失捕获和离页不会误刷新。
- Connection 消息列表支持顶部下拉刷新。2026-12-10 移除了常驻 Refresh 按钮，刷新失败时保留重试入口。下拉时重新读取会话、摘要和未读，但不新增消息、加入房间、标记已读或清除草稿。消息列表本轮不分页。
- 分页/刷新均有busy、禁用、失败及重试；读取失败保留列表，分页导航写入失败不提前追加。没有人为等待或虚构网络结果。Toast仍复用2秒居中提示，加载更多及下拉阶段使用列表内状态。
- Circle范围用当前账号H5导航的可选circleLimit保存，详情返回、Tab切换和持续登录下的冷恢复保留范围与滚动位置；退出仍按既定规则清理导航，不把A的范围带给B。
- 首页横向推荐、两个演示池、真实用户动态共享、真实关注筛选及已完成圆角布局保持。

## 数据与通信边界

本轮是现有本地快照的分页展示与重新读取。底层仍由统一Vue业务快照和受保护JSON提供详情、统计与互动，不把整个存储伪装成已经接入的服务端8条分页API。没有接入后端或新增原生列表接口。

新增Vue业务命令direct.profileOpen。它在当前读取的关系上校验双方互关、真实目标及双向限制，再原子打开或创建会话；已有会话也不能绕过主页Chat门禁。未互关显示现有Mutual Follow Required弹窗，正文使用聊天专用英泰文案。

消息列表打开历史继续沿用direct.open，历史消息保留；视频继续使用原互关规则及视频文案。不为测试自动关注任何人，不伪造互关关系，也不将这次入口门禁扩展成删除历史或改写所有旧消息行为。

仅Vue拥有业务和列表手势。唯一wemua Bridge仍26项、schema1、正式支付关闭，没有生产Swift、第二通信协议、数据库或测试资产变更。

## 实现文件

- h5/src/components/MainPage.vue：Circle按页显示、滚动追加、两个列表刷新与状态、取消、保存后追加、来源恢复。
- h5/src/composables/pullRefresh.ts：pointerdown/move/up/cancel/lostcapture及清理；WKWebView原生触摸平移会取消Pointer流，因此用同一手势状态的Touch补充处理顶部下拉，保留普通原生滚动及动量。
- h5/src/components/MainApp.vue：既有导航更新增加可选完成回调，只有实际保存成功才确认分页范围。
- h5/src/services/state.ts、h5/src/business/rules.ts：可选分页范围及整数/8条步长/上限校验，旧数据缺省8，不修改业务schema。
- h5/src/business/connections.ts、h5/src/business/directMessages.ts：共用新鲜互关校验及主页Chat专用入口，原历史入口保持。
- h5/src/components/ProfilePage.vue、MutualFollowDialog.vue：主页点击真实校验，聊天/视频提示区分，离页和账号检查保持。
- h5/src/styles/main.css、h5/src/locales/en.json、th.json：沿用暗底紫色样式的刷新、末页、空态、失败重试及英泰文案；Reduce Motion时停止列表spinner动画。
- h5/tests/list-refresh.spec.ts、profile-chat-gate.spec.ts：分页、取消、失败、范围隔离、消息新内容/未读/草稿保护及互关状态变化。
- h5/tests/profile-ui.spec.ts、feed-diversity.spec.ts：更新被新规则替代的原测试，保留原资料、回复、角色、语音及来源返回检查。
- docs/h5-migration/contracts.json、产品规则及计划：登记Vue命令和既定边界。
- h5/dist、原生H5目录：生产构建并同步。本目录qa仅用于临时XCTest Target，不增加生产Target。

## 验证结果

编译：生产构建、TypeScript、英泰文案审计、341项本地manifest、sync:ios及普通iOS Release通过。原生目录、普通Release与两台实际安装包的H5逐项匹配。

交互：最终相关Web176/176、零跳过，见web-final-results.json。新增非空消息及分页保存失败断言后，列表/互关专项22/22补验通过，见web-supplement-results.json。两批有重叠，不合称198个独立测试，也没有重跑整套1264项。

覆盖英泰320/375/390/430宽：首批8、上拉8、35条末页、重复触发、范围及滚动恢复、持续登录冷恢复、注销清理/A-B隔离、短拉/取消/lostcapture、读取失败/写入失败重试、离页取消、主页非互关/单向/双向/已有历史/过时关系/双向限制、历史私信和视频。专门验证收到新消息后刷新更新摘要及未读数，而原已读ID与草稿不变。

实际WKWebView：专用SE375与430 Pro Max、iOS17.5各1/1通过；每项均包含英泰两个完整流程，不是DOM驱动。专用QA Circle有14条可见帖子，首批8条含6个独立作者Follow按钮，全部14条时为12个；真实上滑追加后，下拉又回首批6个，配合Web的按postID/数量检查。两台均真实进入他人主页Chat并显示聊天专用互关提示、关闭并返回；消息根页真实下拉刷新。最终各10张系统图在se/和pro-max/。

业务：data-audit.json确认两台各22条原帖子及所有社区互动、关系、账号、天气、收藏、钱包、草稿、消息、已读等业务域相等，只有h5NavigationByAccount改变。备份/媒体等非主文件、原App和旧QA四目录保持原SHA。实际QA未新增互关或会话，正向互关及会话创建由专用Web夹具和真实双账号Vue业务测试覆盖，不冒称已在当前系统QA账号操作正向关系。

视觉：已实际查看SE和Pro Max的Circle末页、聊天弹窗、消息刷新页面及英泰文案；列表额外状态沿现有视觉规范新增，没有新专用设计稿，不称这些新增状态已经逐像素对照蓝湖。保留历史字体、渐变、根列表滚动穿状态栏及其他视觉门槛，不关闭完整H2/P7。

## 复现步骤

```sh
cd /Users/linqian/Documents/wemua/h5
npm run build
npm run sync:ios
npx playwright test tests/list-refresh.spec.ts tests/profile-chat-gate.spec.ts tests/profile-ui.spec.ts tests/direct-messages-business.spec.ts tests/connections-business.spec.ts tests/feed-diversity.spec.ts tests/video-ui.spec.ts tests/home-feed.spec.ts tests/entry-navigation.spec.ts tests/moment-layout.spec.ts tests/direct-ui.spec.ts
```

1. 登录已完成账号，进入Circle，确认首批8条。
2. 向上滑至末端，确认追加8条；重复至末页，确认没有重复postID和空白点击。
3. 下拉不足阈值后释放不刷新；顶部下拉到Release to refresh再释放，回首批8条。
4. 加载多页后进入详情返回、切Tab及杀进程，确认当前账号范围和位置恢复。
5. 消息页下拉刷新，对比未读、摘要和草稿；已有会话不被标读或清空。
6. 他人主页点击Chat：无关注/单向关注显示Mutual Follow Required；双向互关才能进入，旧会话也重查。
7. 双账号和失败验证使用Web专用数据；不修改设备时间，不清除其他模拟器，不接入网络或支付。

## 历史失败及未验证项

- 首轮88通过/1失败：桌面WebKit没有Touch构造器，属于测试事件夹具问题。改用同形事件字段后再验；实际触摸由两台XCUITest验证。
- 次轮108通过/1失败：新增测试错误要求注销后保留分页范围，与既定注销清理规则冲突。修正测试预期，产品保持原规则；最终176项通过。
- SE首轮临时XCTest将单元素当Query使用count，编译失败、零流程执行；修正测试后se-v2通过。没有因此修改生产Swift。
- 专用模拟器出现Shutdown时，不清数据；最终审计通过唯一系统容器元数据只读定位，保留首次读取失败。SE的私有业务基线在其操作前已取得，未被后续读取覆盖。
- 不登录蓝湖、不使用实体机的决定继续有效。没有正式后台数据或分页API，也未测试真实远端消息、正式支付、17.0/26.5产品、系统实际Reduce Motion开关等旧门槛。
