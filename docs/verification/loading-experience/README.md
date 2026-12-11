# Wemua 加载体验验收

2026-12-10。范围覆盖凭据提交、Circle 和消息列表、动态详情。改动均在 Vue、测试及随包 H5 资源中。

后续启动规则已调整。新进程恢复登录后从首页进入，下文的旧页面冷启动截图保留作历史对照。[最新启动验收](../launch-home/README.md)

## 业务与触摸

- 登录和注册共用服务层的凭据格式校验。手动提交有效格式时，从点击起计约 400 ms，待完成的注册草稿写入包含在这段时间里。返回可以取消尚未派发的提交；开始凭据检查后由原有真实结果决定跳转和 Toast。验证码校验和重发沿用持久化时间。
- Circle 首批和每次追加均最多 8 条。刷新读取立即开始，快读时顶部反馈维持至约 350 ms，追加时底部反馈至约 250 ms。慢读完成后直接呈现；失败保留列表，重试走相同入口。消息刷新继续保留未读。局部状态覆盖读取和随后分页位置保存的全过程。
- 冷启动的第一次受保护读取确认账号后，才允许输出恢复页面的类型和语言。完整快照仍在准备且超过 150 ms 时，Circle、消息和动态详情可出现无个人内容的静态骨架。原子快照就绪后立即替换。正常从列表进入详情时，正文、投票和已有评论立即显示。
- 详情图片在最大 223 × 240 的区域中保持比例。WebKit 解码期间其余页面可操作；图片失败时在原位重试，成功后点击可查看大图。私有图片每次进入和重试都沿用原生媒体授权地址。本轮直接复用同一张本地素材；当前资源没有单独的低清缩略图文件。

## 测试与证据

- 最终生产构建通过资源准备、TypeScript、Vite、英泰文案和本地资源校验；已执行 `sync:ios` 和普通 iOS Simulator Release 构建。Vue 产物、同步目录、Release 以及两台实际安装的 QA 包各 341 个清单文件逐一匹配。[SHA-256 核对](bundle-audit.json)
- WebKit 和业务专项一次 **92 项通过**，覆盖认证规则与临界过期、按下后返回、重复提交、2 秒慢读取、分页、失败重试、保护未读、账号隔离、三种冷恢复骨架、图片失败重试及四宽度英泰详情。手机尺寸和原有居中提示另一次 **19 项通过**；补充真实指针按下、松开与取消的 **2 项通过**。各批次包含重复用例。[网页截图](web)
- iOS 17.5 专用 SE（375）及 Pro Max（430）各完成一条真实触摸旅程。使用专用账号容器，从注册表单进入验证码页，返回后使用既有测试账号登录，刷新 Circle、打开照片动态与大图、关闭、结束进程后恢复详情，再返回消息页刷新。SE 使用英语，Pro Max 最终旅程使用泰语。两台均通过系统设置开启 Reduce Motion，并在结束时回读和恢复原值。[SE 截图](se) · [Pro Max 截图](pro-max) · [触摸测试源码](LoadingJourneyTests.swift)
- 两台另各通过一条错误密码纠错旅程，在同一表单提交错误密码、核对本地化提示与原邮箱，再编辑密码并登录成功。[SE 错误提示](se/07-en-login-error.png) · [Pro Max 纠错后登录](pro-max/08-th-login-recovered.png)
- 首轮旧列表手势测试同时命中了返回动画中的两个页面，另一次消息故障注入发生在上一轮分页状态保存期间。测试已改为定位可交互页，并等待上轮结束后注入。慢图测试曾因夹具同时等待整页资源和字体而超时，最终在测试中单独控制真实图片元素的解码完成或失败，真实本地图片解码与查看另由模拟器核验。一次 Pro Max 运行启动了旧 QA Bundle ID，已排除；使用独立 Runner 和构建目录重跑，确认启动的是清单已核对的包。

## 主要修改文件

- `h5/src/components/AuthFlow.vue`、`h5/src/business/rules.ts`、`h5/src/business/runtime.ts`、`h5/src/composables/task.ts`、`h5/src/composables/loadingTime.ts` 负责即时校验、定时、取消及局部任务反馈。
- `h5/src/App.vue`、`h5/src/services/state.ts`、`h5/src/components/MainApp.vue`、`h5/src/components/MainPage.vue` 负责可信冷恢复、列表刷新与分页。
- `h5/src/components/MomentCard.vue`、`h5/src/components/MomentDetailPhoto.vue`、`h5/src/components/PhotoImage.vue`、`h5/src/styles/main.css` 负责图片解码、尺寸、占位及重试。
- `h5/tests/loading-experience.spec.ts`、`h5/tests/list-refresh.spec.ts`、`h5/tests/moment-fixture.ts` 及本目录的 XCUITest 覆盖时序和触摸。生产 H5 同步至 `WemuanoneBed/WemuanoneBed/H5`。

## 数据与验证边界

业务数据沿用现有持久化结构。加载计时器、媒体展示状态与冷启动骨架均仅驻留内存，不引入网络端点、Bridge 方法或存储迁移。模拟器操作使用隔离 QA 包，实际写入均来自正常注册、登录、设置与导航。物理设备、真实网络延时分布和整套无关功能未在本轮复验。快照已有数据时直接展示；实际操作慢于目标时，用户等待时间取决于业务完成时刻。
