# 注册页底部登录入口

2026-12-01。注册页验证码按钮下方的“Already have an account? Log in”明确进入登录页。

## 实现

`h5/src/components/AuthFlow.vue` 为该入口增加稳定的 `register.login` 标识。点击后先等待邮箱草稿写入，暂停注册进度，成功后进入登录页；失败留在原页并支持重试。已有邮箱与验证码期限等注册数据沿用原服务保存，不重新初始化账号。

测试发现暂停注册产生的默认welcome路由会抢先销毁当前表单，覆盖登录切页。`h5/src/App.vue` 增加仅用于界面切换的临时标志，在本次操作期间忽略中间welcome路由，最终目标仍由保存后的明确导航决定；finally清理标志。未新增持久化字段或改动业务服务。

## 验证

- 首轮 `web.log` 复现5通过/9失败，失败上下文显示回到欢迎页，原证据保留。
- 路由修复后22项通过，见 `web-final.log`，包含英泰320/375/390/430实际点击底部文字进入登录、返回注册时邮箱保留、保存失败停留及重试，以及原EULA登录/注册拦截与认证/注册恢复规则。
- `build.log`、`sync.log` 为最终生产构建和iOS同步记录；`ios-build-final.log` 为普通模拟器Release编译；`bundle-audit.json` 为三份产物哈希核对。
- 最终截图位于 `web-final/` 各注册登录入口用例目录中的 `login.png`。

修改源码为 `AuthFlow.vue`、`App.vue` 和 `h5/tests/layout.spec.ts`，iOS H5目录为同步生成。无Swift、Bridge或数据schema变化，没有重置用户资料或操作已安装App数据。

本轮用隔离WebKit夹具验证实际Vue交互，未执行实际WKWebView模拟器内触摸或实体机验收。页面视觉布局沿用当前实现，本轮只调整入口逻辑，未重新获取蓝湖标注。
