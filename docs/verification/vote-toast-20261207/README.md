# 2026-12-07 投票成功提示

本轮只调整投票成功Toast。`moment.vote`成功后单独使用`feedback.voteSuccess`：英语“Voted successfully”，泰语“โหวตสำเร็จ”。其余保存操作仍用原提示。所有提示仍在实际业务调用成功后出现，复用原居中无按钮Toast及2秒消失逻辑。

修改：`h5/src/services/state.ts`、`h5/src/locales/en.json`、`th.json`及生产H5同步产物，无业务规则、数据或Swift变化。

验证：复用现有投票规则及天气保存提示两项测试，2/2通过；另以本地产物和专用WebKit夹具分别实际点击英泰投票，注入一次存储失败确认无成功提示，重试后仅保存一票、显示专用成功文案、自动消失。见ui-check.json、en-vote-success.png、th-vote-success.png。未向项目新增单元测试，也未在实际账号添加选票。

生产构建、英泰文案/资源检查、sync:ios及普通iOS Release通过，341个manifest文件与原生H5匹配。没有重跑整套回归或SE/Pro Max系统流程；本轮是文案分流，未改变布局和交互。
