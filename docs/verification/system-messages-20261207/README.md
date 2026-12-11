# 2026-12-07 首页通知与系统消息列表

## 本轮实现

- 首页标题栏移除右上角头像/个人中心跳转，只保留本地 HomeBell 通知图标；个人中心底部 Tab 保留。
- 通知点击从临时 Toast 改为打开独立 `systemMessages` 二级路由，不改变当前 Home Tab。
- 新页包含现有 PageHeader 返回按钮、居中标题和“暂无通知”空态。按现有英泰语言显示 `System messages` / `ข้อความระบบ` 与 `No notifications yet.` / `ยังไม่มีการแจ้งเตือน`，没有新增中文语言包。
- 样式沿用项目本地字体、现有深色紫黑渐变、次级灰色文案和 44px 返回触摸范围；空态文案在标题下的可用区域居中，使用 Flex 与现有 Safe Area，不使用整页截图或新远程素材。
- 与 Settings 的 `notifications` 通知偏好路由保持独立，没有修改偏好开关或把其作为消息列表。
- 返回复用原导航保存和来源状态恢复，二级页隐藏底栏；`systemMessages` 加入 Vue 导航白名单，支持持久保存和冷启动恢复，保存失败留在原页可重试。
- 当前只实现用户要求的空列表，不生成虚构通知、未读数、系统消息行或网络请求，不接推送服务、后端或新增 Bridge。

## 修改文件

- `h5/src/components/MainPage.vue`：删除首页头像入口、铃铛跳转、系统消息页面。
- `h5/src/business/rules.ts`：合法导航页面增加 `systemMessages`，不改变其他路由意义或存储 schema。
- `h5/src/styles/main.css`：移除无其他引用的头像样式，补充本页布局与空态样式。
- `h5/src/locales/en.json`、`h5/src/locales/th.json`：本页英泰文案。
- `h5/tests/system-messages.spec.ts`：本轮导航、空态、返回、冷恢复和失败测试。
- `docs/WEMUA_PRODUCT_RULES.md`、`docs/WEMUA_H5_MIGRATION_PLAN.md`、`docs/WEMUA_APP_FLOW.md`：登记最新入口与实现范围。
- `docs/verification/p7a-20261201/README.md`：附上后续实现链接，不重写历史测试结果。
- 本目录：系统截图、Web 结果与仅用于临时 QA 工程的 UI 测试源码；生产产物已同步到 iOS H5 目录。

## Web 验证

**29/29 通过，零跳过**：本轮系统消息9项、原首页入口8项、通知偏好12项。英语/泰语分别检查320/375/390/430宽度：

- 首页标题栏仅一个通知按钮，底部 Me 仍可见。
- 点击进入正确标题和空态，底栏隐藏，返回触摸区域不小于44px，无页面水平溢出。
- 返回仍为首页 Following/Group 原选择。
- 将已保存文件交给新的 Vue 运行实例，正确恢复系统消息页并可返回；不是在原页面内存中模拟恢复。
- 导航保存失败不提前跳页，留在首页提示失败，重试成功。
- 设置通知开关及原 Circle/Mind Test 入口回归通过，没有混用通知偏好路由。

结果为 `web-results.json`；本轮8张浏览器截图在 `web/`。

```sh
cd /Users/linqian/Documents/wemua/h5
npx playwright test tests/system-messages.spec.ts tests/entry-navigation.spec.ts tests/notification-settings-ui.spec.ts --output=/private/tmp/wemua-system-messages-web-new
```

## 构建与 iOS 验证范围

- 生产 H5 构建、Vue/TypeScript、英泰键及本地资源审计通过：332个清单产物，保留原主 JS 大于500kB体积提示。
- `sync:ios` 通过。无生产Swift、新Bridge、数据结构或支付开关变化。
- 仅使用专用SE3/iOS17.5（375）与15 Pro Max/iOS17.5（430）隔离包 `com.lisBuatoia.WemuaP7Auth20261201`，不覆盖原App、不清数据、不用实体机。
- `qa/P7JourneyTests.swift` 在临时工程内执行英泰首页入口检查 → 系统消息空态 → 实际终止App进程 → 重启恢复系统消息 → 返回首页。结束恢复原英语，没有录音、消息发送、通知偏好修改或财务操作。

双机各 **1/1 通过**，均含英泰流程、每种语言一次真实终止/重启，零跳过。SE为Release构建并测试、Pro Max复用同一产物。日志是 `ios-se.log`、`ios-pro-max.log`，原始结果包为 `/private/tmp/wemua-system-messages-se.xcresult`、`/private/tmp/wemua-system-messages-max.xcresult`。不以Web原生边界夹具代替实际进程重启。

共12张独立系统截图，稳定文件名副本不重复计数：

- SE英文：[首页标题栏](se/en-home-header.png)、[系统消息](se/en-system-messages.png)、[重启恢复](se/en-cold-system-messages.png)。
- SE泰文：[首页标题栏](se/th-home-header.png)、[系统消息](se/th-system-messages.png)、[重启恢复](se/th-cold-system-messages.png)。
- Pro Max英文：[首页标题栏](pro-max/en-home-header.png)、[系统消息](pro-max/en-system-messages.png)、[重启恢复](pro-max/en-cold-system-messages.png)。
- Pro Max泰文：[首页标题栏](pro-max/th-home-header.png)、[系统消息](pro-max/th-system-messages.png)、[重启恢复](pro-max/th-cold-system-messages.png)。

人工查看SE英文系统消息页与Pro Max泰文首页：标题/返回避开系统状态栏，空态在可用内容区域居中、底栏隐藏，首页右上仅有通知图标；沿用现有本地字体、渐变和灰色文案，未删除其他首页组件。

`data-audit.json` 对比两份被操作的QA主JSON：仅 `h5NavigationByAccount` 变化，完整账号与其他所有顶层业务域一致，语言恢复英语，没有改变通知偏好或生成系统消息。此结论限本轮两份主JSON，不扩大为全部设备文件字节审计。当前H5和iOS资源亦已逐文件核对一致。

## 人工复验与限制

1. 进入首页，确认右上仅通知图标，底部个人中心Tab可用。
2. 点通知，确认进入系统消息页，有标题、暂无通知文案和返回按钮，底栏隐藏。
3. 返回，确认回到原首页分类；再次进入系统消息并杀进程重启，确认仍在该页且能返回。
4. Settings切换泰语重复验证，确认Settings通知偏好仍是独立页面，最后恢复语言偏好。

本页是用户要求按现有项目风格补充的空态页面，没有专用新蓝湖稿，不称为对应原稿的精确还原。真实通知来源、非空列表、远程推送、实体机、iOS17.0/26.5及既有视觉门槛未在本轮关闭。没有新增输入组件或改变键盘机制，完整软键盘未重验；没有扩大到其他业务阶段。
