# 登录占位与共用反馈样式

2026-12-01。采用用户确认的预览。Loading没有Cancel按钮，Toast没有重试或其他操作按钮。

## 已实现

- 英语登录页邮箱占位为 `Enter your email`，密码占位为 `Enter your password`；泰语使用对应翻译，注册页占位沿用既有文案。
- 全局唯一反馈层位于可见视口中央。深色半透明卡片、16px圆角、13px文字；成功紫色勾、失败粉色叉、Loading紫色旋转环。长文自动换行，保留屏幕与安全区边距。
- Toast默认2000ms自动消失，新提示替换旧提示并清理旧定时器。同一错误可再次提示。错误与业务状态分离，隐藏提示不清除未确认写入、不自动重提。
- Loading在任务持续150ms后显示，结束即关闭，多个共用任务合并显示一个反馈层；快速本地读写不闪屏。没有Cancel按钮，不抢输入焦点。原页面的busy禁用、防重复提交及离页取消逻辑保留。
- 根层复用现有visualViewport尺寸和位移，不二次抬升页面；Reduce Motion下旋转环静止。切后台、换账号、销毁组件时清理对应提示或任务，成功提示可跨保存后的正常返回显示至到期。
- `useTask`和`TaskStatus`统一接入反馈层，导航提示由旧确认弹层改为两秒信息Toast，钱包目录读取使用共用Loading。清理导航/抽卡页旧提示占位容器，避免空卡片。
- 登录完成、天气保存、资料保存、通知偏好保存、文字回复、投票、角色使用和动态提交，在业务服务成功返回后显示成功Toast。已有注册成功页、发布成功页、反馈收据等业务结果页面保留。
- 结果未知时的“检查已保存状态”按钮留在原页面。页面级加载失败、缺失媒体、购买审批/交易状态和明确的取消编辑等业务控件保留，用于恢复和真实结果核对。Toast与Loading卡片内部均无按钮。

## 修改文件与完整源码

- [FeedbackHost.vue](../../../h5/src/components/FeedbackHost.vue) 为唯一反馈展示组件。
- [feedback.ts](../../../h5/src/services/feedback.ts) 管理瞬时提示、计时器及加载任务集合。
- [TaskStatus.vue](../../../h5/src/components/TaskStatus.vue)、[task.ts](../../../h5/src/composables/task.ts) 接入共用状态，保留未知写入核对。
- [App.vue](../../../h5/src/App.vue) 挂载共用反馈层及启动状态。
- [AuthFlow.vue](../../../h5/src/components/AuthFlow.vue) 设置双语占位。
- [MainApp.vue](../../../h5/src/components/MainApp.vue)、[SkySecretsPage.vue](../../../h5/src/components/SkySecretsPage.vue)、[WalletPage.vue](../../../h5/src/components/WalletPage.vue) 迁移通用提示及空容器。
- [modalIsolation.ts](../../../h5/src/composables/modalIsolation.ts) 允许非交互反馈层作为弹层外的可访问播报区域。
- [state.ts](../../../h5/src/services/state.ts) 在已完成的业务操作后提示成功，不将购买意图/审批当到账。
- [base.css](../../../h5/src/styles/base.css)、[英语](../../../h5/src/locales/en.json)、[泰语](../../../h5/src/locales/th.json) 提供样式和文案。
- [layout.spec.ts](../../../h5/tests/layout.spec.ts) 补充反馈专项。

## 验证及版本边界

- 首轮相关78项通过，见 `web-first.log`。
- 含业务规则的相关315项通过，见 `web-final.log`。此批最后两处导航/抽卡旧空容器条件尚未修改；不得据此声称所有页面的旧UI测试通过。
- 空容器收尾版本11项反馈专项通过，见 `web-current.log`。人工截图核对随后指出Loading显示旧原始键名，补齐独立英泰文案及精确文案断言；最终文案版11项见 `web-localized.log`。覆盖英泰四宽、占位文字、错误两秒消失、重复提示、新提示替换旧计时器、输入保留、离页清理、单次写入、无按钮Loading、保存后成功、未知写入后页面核对、短视口及Reduce Motion。
- 生产构建、类型检查、英泰/本地资源审计、sync:ios通过，见 `production-build.log`、`sync-ios.log`。
- 最终普通模拟器Release编译通过，见 `ios-build-localized.log`。dist、iOS同步目录和编译包中的文件哈希比较见 `bundle-audit.json`。
- 四宽为320/375/390/430，最终截图保留在 `web-localized/`，中间版本截图保留在 `web-current/`；认证布局及业务规则批次截图在 `web-final/`。

## 数据与限制

只有Vue显示及共用UI状态改变，没有Swift/Bridge/持久化schema变化。未新增依赖、业务数据库或支付服务，账号、钱包、抽卡权重和内购安全边界沿用原实现。测试使用专用平台夹具，没有改动已安装App或模拟器账号数据。

本轮没有安装到模拟器操作或使用实体机，实际WKWebView键盘/系统权限/付款页覆盖和VoiceOver播报待设备复验。旧UI用例中依赖`.cancel-task`、Toast内Retry按钮或旧局部错误容器的断言需按已确认的新交互更新，本轮没有将完整WebUI套件标为通过。

样式来自用户确认的预览，未重新获取蓝湖精确标注。现有字体版本/渐变等历史设计缺口继续保留。

## 人工复测

1. 编译普通iOS Scheme。在英语登录页确认两个占位，切换泰语后确认翻译。
2. 空邮箱或错误密码提交，确认居中粉色错误提示约2秒消失，输入保留，页面可再次提交。
3. 正确登录或保存天气，确认完成后才显示紫色成功提示，返回后提示正常到期。
4. 在专用夹具延迟读写，确认只有一个居中Loading，卡片内无取消按钮，提交禁用，完成后消失。
5. 专用夹具模拟未知写入，提示消失后从原页面核对已保存状态，避免重复提交。
6. 英泰四宽、短视口/实际软件键盘、Reduce Motion和切后台返回分别复查位置及清理。
