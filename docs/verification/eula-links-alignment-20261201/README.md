# EULA 链接对齐和正文关闭按钮

2026-12-01。隐私政策在左侧Cancel按钮正上方居中，用户协议在右侧Agree按钮正上方居中。两个链接与下方按钮共用等宽两列、8px间距，保留原字体、颜色和44px触摸高度。

阅读任一协议正文时隐藏右上角X，保留左上返回；返回EULA后恢复X。EULA的75%高度、首次弹出和未同意前登录/注册拦截沿用原流程。

修改文件为 `h5/src/components/LegalSheet.vue`、`h5/src/styles/base.css` 和现有 `h5/tests/layout.spec.ts`。补充链接/按钮中心横坐标断言，以及正文X隐藏、返回X恢复断言。

英泰320/375/390/430相关10项通过，见 `web.log`，截图在 `web/`。生产构建、英泰和本地资源审计、sync:ios及普通模拟器Release编译通过，见 `build.log`、`sync.log`、`ios-build.log`。产物一致性见 `bundle-audit.json`。

本轮无业务数据或原生代码变化，其他模块的原有草稿行为保留；验证使用隔离WebKit夹具，未在实际WKWebView中重新触摸验收。
