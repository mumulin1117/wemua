# 清空范围纠正为登录注册

2026-12-01。用户明确“清空只是登录注册模块，其他模块不要动”。此记录替代之前将清空扩大到所有模块的实现结论。

## 当前行为

- 登录页返回后，重进时邮箱与密码为空。
- 注册页返回或切换到登录后，清空该注册表单的未提交输入。验证码页返回清空已输入验证码；注册资料及首次天气步骤仅清理未提交候选，保留已保存账号资料和验证资格。
- 验证码有效期、重发冷却、凭证、EULA同意及已保存资料继续保留。清理失败留在原页并允许重试。
- 恢复回复、群聊、私信、反馈、搜索、Mind Test、发布与媒体候选的原有保留行为。资料编辑返回恢复原确认弹层，发布恢复Save draft / Discard / Keep editing，媒体恢复Keep for later。
- 移除全模块navigation.back/resetPageInput实现，主导航恢复navigation.save及原草稿flush机制。没有给其他模块新增清空操作。

## 修改范围

保留认证改动于 `h5/src/components/AuthFlow.vue`、`h5/src/App.vue`、`h5/src/business/runtime.ts` 中的registration.leave与认证切页保护。未增加Bridge或持久化schema。

撤回前轮在MainApp、MainPage、RoomChatPage、DirectChatPage、FeedbackSheet、ProfileEditPage、ComposePage、MindPage、ChatPhotoComposer、ChatVoiceComposer、ChatExpressionDrawer和LocationSelector中的清空改动。删除仅服务于全模块清空的pageInput.ts及两份试验测试源，历史试验日志与截图保留并明确标注已撤回。

更新产品规则与H5契约，将范围限定为认证模块；测试使用 `auth-input-reset.spec.ts`、`auth-reset-scope-ui.spec.ts` 及既有layout/business测试。

## 验证

- 相关WebKit/业务回归280项通过，见 `web.log`。包含英泰认证返回、注册转登录、EULA入口，以及其他模块保留草稿的正向交互。
- 认证专项校验验证码期限/冷却与账号凭证不变、未提交资料/天气候选清理、写入失败原数据保留。
- 个人资料编辑原取消确认流程单独复验见 `profile.log`。
- 生产构建、类型检查、本地资源校验及sync:ios通过，见 `build.log`、`sync.log`。
- 普通模拟器Release编译通过，见 `ios-build.log`。dist、同步目录、编译包一致性见 `bundle-audit.json`。

本轮及此前全模块清空试验均使用临时夹具，原有安装中的用户草稿、账号和资产未被这些测试写入。

实际WKWebView键盘、系统相机/麦克风及原生文件回收未在本轮复验；本轮不标完整WebUI、实体设备或项目已全部通过。
