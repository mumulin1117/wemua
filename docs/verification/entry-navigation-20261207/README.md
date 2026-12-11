# 2026-12-07 首页与 Connection 导航调整

## 实现与影响

- 首页 Find people 改为调用现有 Tab 切换事件，选择 Circle。内部稳定 ID 仍为 `plaza`，保留已有文案和样式，不重命名路由。
- Connection（内部 `messages`）的 Just One Question 改为打开现有 `mindTests` 列表，二级页隐藏底栏，返回恢复 Connection。
- 两个入口在导航保存期间禁用，复用 MainApp 的持久保存、独立导航栈、来源滚动位置与草稿提交机制。
- 没有改动登录注册、翻译、CSS、素材、Vue 业务规则、Swift、Bridge、数据结构或支付开关。未实现新找人服务或问题发布业务。

## 修改文件

- `h5/src/components/MainPage.vue`：两处入口绑定、导航禁用状态及稳定测试标识。
- `h5/tests/entry-navigation.spec.ts`：英泰四宽真实 Vue 导航集成测试。
- `docs/WEMUA_H5_MIGRATION_PLAN.md`：登记本轮入口调整。
- `docs/verification/p7a-20261201/README.md`：为历史未开放入口附上本轮后续状态，保留原批次结果。
- 本目录：实际运行证据与仅用于隔离 QA 的 XCTest 源码。生产构建产物已经同步到 `WemuanoneBed/WemuanoneBed/H5`。

## 验证结果

### WebKit

8/8 通过，零跳过：英语、泰语分别检查 320/375/390/430 宽度。验证 Find people 选择 Circle Tab、Connection 打开三套测试列表、隐藏底栏、返回来源 Connection、再回首页及无水平溢出。浏览器使用既有原生边界夹具，业务与导航由真实 Vue 执行。

结果：`web-results.json`；8 张浏览器截图在 `web/`。

```sh
cd /Users/linqian/Documents/wemua/h5
npx playwright test tests/entry-navigation.spec.ts --output=/private/tmp/wemua-entry-nav-web-new
```

首次本地服务器启动被沙盒端口权限限制，随后在允许本地服务器的环境重新执行，以上为最终完整运行结果。

### 实际 iOS WKWebView

仅使用既有专用模拟器及隔离 QA 包 `com.lisBuatoia.WemuaP7Auth20261201`，没有安装覆盖原 App、删除数据或使用实体机：

- SE3 / iOS 17.5 / 375：Release 构建及实际触摸测试 1/1 通过，包含英泰连续流程。
- 15 Pro Max / iOS 17.5 / 430：复用同一 Release 产物，实际触摸测试 1/1 通过，包含英泰连续流程。
- 每台操作：从原状态返回根页 → Settings 选语言 → 首页 Find people → Circle → Connection → Just One Question → Mind Test → 返回 Connection，英泰各一次，最终恢复原英语偏好。
- 12 张独立系统截图：每台各含英泰 Circle、Mind Test、返回后的 Connection；原始导出映射保留于各自 `manifest.json`。稳定文件名副本便于查看，不额外计作截图数。

截图：

- [SE Circle 英文](se/en-circle.png)、[Mind Test 英文](se/en-mind-test.png)、[返回 Connection 英文](se/en-connection-return.png)。
- [SE Circle 泰文](se/th-circle.png)、[Mind Test 泰文](se/th-mind-test.png)、[返回 Connection 泰文](se/th-connection-return.png)。
- [Pro Max Circle 英文](pro-max/en-circle.png)、[Mind Test 英文](pro-max/en-mind-test.png)、[返回 Connection 英文](pro-max/en-connection-return.png)。
- [Pro Max Circle 泰文](pro-max/th-circle.png)、[Mind Test 泰文](pro-max/th-mind-test.png)、[返回 Connection 泰文](pro-max/th-connection-return.png)。

人工查看了 SE 英文 Circle 和 Pro Max 泰文 Mind Test 系统截图：Circle 底部选中图标与目标内容相符；测试列表隐藏底栏，标题、返回及内容避开安全区。页面未改动视觉参数；未重新取得蓝湖完整标注，不宣称精确视觉验收完成。

测试源码：`qa/P7JourneyTests.swift`，只加入临时 QA 工程，未给生产工程增加 Target。首次临时工程生成脚本对已有目录软链接重复执行，误建自引用软链接导致重复产物构建失败；已移除本轮误建链接并完整重建。首次失败日志与最终成功日志分别保留，本轮没有借此修改生产工程。使用该旧脚本生成临时工程时，应先核对已有目标软链接，避免重复创建目录内部链接。

原始结果包：`/private/tmp/wemua-entry-nav-se.xcresult`（首次构建失败）、`/private/tmp/wemua-entry-nav-se-v2.xcresult`（最终通过）、`/private/tmp/wemua-entry-nav-max.xcresult`（最终通过）。日志副本在本目录。

### 数据核对

`data-audit.json` 对比实际运行前后隔离 QA 主 JSON：两台均只有 `h5NavigationByAccount` 改变；完整 accounts、安装级语言及其余所有顶层业务域保持相同。没有注册、创作、抽卡、加扣币或支付操作。此结论针对本轮被操作的两份 QA 主 JSON，不扩大成全设备所有文件的字节审计。

### 构建与资源

- `npm run build`：通过，含 Vue/TypeScript 检查、英泰文案校验和本地资源审计，332 个本地产物。
- `npm run sync:ios`：通过。
- iOS Release 隔离 QA 编译和双机安装运行：通过；不是普通包签名或 App Store 支付验证。
- 构建保留既有主 JS chunk 大于 500 kB 的体积提示，没有构建错误。

## 人工复验步骤与限制

1. 在已登录首页点击 Find people，确认进入 Circle、底部对应图标选中。
2. 切换 Connection，点击 Just One Question，确认出现三套 Mind Test，底栏隐藏。
3. 点击返回，确认恢复 Connection 及底栏，再切首页确认入口正常。
4. 在 Settings 切换泰语重复上述操作，最后恢复原语言。

本轮不修改输入组件，不新增键盘路径；没有重新验收所有输入键盘、完整答题计分、账号切换、冷启动或其他模块。旧精确素材/字体/渐变、实体机、iOS 17.0/26.5、正式支付等门槛继续开放。只关闭以上两个入口的导航接线与本轮有证据的验证项，不关闭完整 P7/H2 或其他阶段。
