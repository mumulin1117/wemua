# 聊天室举报

Room 和 Group 聊天室右上角的更多按钮直接进入举报页。表单沿用 L48 用户举报页的布局、原切图、单选样式和固定提交按钮，回执沿用已有举报回执组件。英语和泰语各提供五个理由，涵盖骚扰或仇恨言论、垃圾广告或诈骗、有害或不当内容、泄露隐私和其他。补充说明选填。

页面和服务均按当前 roomID 绑定目标。保存前校验目录、理由及提交 ID，聊天室请求若带拉黑指令会被拒绝。返回不产生举报，写入失败保留输入。成功后回执显示所选原因，点 OK 返回来源聊天室。报告保存在当前账号的本机数据中。

## 修改位置

- 页面入口及表单在 h5/src/components/RoomChatPage.vue、MainApp.vue、SafetyPage.vue。
- 类型、导航校验、业务校验和回执使用 h5/src/services/state.ts、h5/src/business/rules.ts 和 socialSafety.ts。复用原有私有报告集合，无数据迁移。
- 文案在 h5/src/locales/en.json 和 th.json。能力约定和迁移进度在 docs/h5-migration/contracts.json 和 docs/WEMUA_H5_MIGRATION_PLAN.md。
- 生产产物位于 h5/dist 和 WemuanoneBed/WemuanoneBed/H5。

## 验证

- 构建通过 TypeScript、Vue 生产构建、英泰资源校验、sync:ios 和普通 iOS Simulator Release。校对 341 项资源，iOS 资源目录、普通 Release 及两台 QA 安装包均与生产清单一致。本次同步包含上一轮留在源码中的弹层底色修正。
- 交互方面，room-report、social-safety-business、safety-navigation、safety-ui、navigation-motion 五个测试文件最终 43/43 通过。聊天室流程在英泰 320、375、390、430 四宽分别测试，覆盖两种目录类型、返回、未选禁用、保存失败重试及回执。另验证服务层拒绝失效房间、不适用理由和拉黑请求，重试只落一条，切账号看不到他人回执。首轮两处失败分别是历史断言拒绝 room 类型，以及拖动测试读取了转场中的坐标，调整测试后完整重跑。
- iOS 17.5 专用 SE 和 iPhone 15 Pro Max 各通过 1/1 实际 WKWebView 流程。每台在独立 QA 安装包登录测试账号，从首页进入房间，打开更多，选择诈骗/垃圾广告，提交，查看回执并返回。直接读取两个 QA 容器，均有一条目标为实际房间的举报、零条拉黑记录。
- 视觉核对覆盖标题、单选卡、返回按钮、底部提交和回执。SE 表单正文可滚动，较长理由换行显示。英语系统截图见 [SE](se) 和 [Pro Max](pro-max)。泰语覆盖来自 WebKit；实体机和精确蓝湖参数沿用既有验收边界。

## 复现

在 h5 目录执行 `npm run build`、`npm run sync:ios`，然后运行：

```sh
npx playwright test tests/room-report.spec.ts tests/social-safety-business.spec.ts tests/safety-navigation.spec.ts tests/safety-ui.spec.ts tests/navigation-motion.spec.ts
```

系统触摸用例见同目录 RoomReportUITests.swift，运行于临时独立 QA Target。产品原生代码和 Bridge 接口未改动。
