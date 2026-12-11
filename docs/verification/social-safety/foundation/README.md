# H3 / P4-P6 社交安全：业务与存储依赖层

2026-11-12。本批是举报、拉黑、黑名单 UI 前的必要依赖，不代表上述产品入口或完整 H3/P4/P6 已完成。沿用 Vue BusinessRuntime、唯一 wemua Bridge 与 schema 1 文件。没有接后端、远端审核、真实通信或支付。

## 实现与修改文件

- [socialSafety.ts](../../../../h5/src/business/socialSafety.ts)：稳定举报目标/原因 ID、实际作者与父帖绑定、并发幂等、可选同时拉黑、双向限制及解除不恢复关注。`post`、`reply`、`user` 分别校验，不把房间 ID 当成用户 ID。
- [models.ts](../../../../h5/src/business/models.ts)、[runtime.ts](../../../../h5/src/business/runtime.ts)、[state.ts](../../../../h5/src/services/state.ts)：新增可选 `socialSafetyByAccount`；列表与详情共享过滤；可见评论及数量一起过滤；点赞/投票旧记录保留；新互动在服务层拒绝。房间成员与人数不因拉黑改变。
- [NativeStore.swift](../../../../WemuanoneBed/WemuanoneBed/NativeStore.swift)：当前账号私有安全字典的读写隔离、不可由 H5 伪造的中性 `unavailableUserIDs` 信封字段、关系参与方的删除权限。没有恢复原生举报或拉黑业务方法。
- [英语](../../../../h5/src/locales/en.json)、[泰语](../../../../h5/src/locales/th.json)：错误文案唯一来源；不可用状态不说明拉黑方向。
- [MainPage.vue](../../../../h5/src/components/MainPage.vue)、[main.css](../../../../h5/src/styles/main.css)：修复回归发现的 Settings 退出确认问题，弹窗期间用 inert 与 aria-hidden 隔离底层同名按钮，取消后恢复；写入失败提示保留在弹窗内。操作区改为等宽双按钮，避免320宽泰语取消断字并保留至少44px触摸区域；保留现有紫色2px可见焦点；其余Settings设计仍待还原。本批隔离覆盖MainPage内部，根Me页外层TabBar尚须独立核对。
- [social-safety-business.spec.ts](../../../../h5/tests/social-safety-business.spec.ts)、[memory-platform.ts](../../../../h5/tests/memory-platform.ts)、[social-safety.json](../../../../h5/tests/fixtures/social-safety.json)、[platform.json](../../../../h5/tests/fixtures/platform.json)：H5 拥有测试数据与业务测试；内存平台仅模拟本批私有投影，不能替代原生保护验证。
- [modal-ownership.spec.ts](../../../../h5/tests/modal-ownership.spec.ts)、[WemuaStoreTests.swift](../../../../WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift)：实际失败分支、四宽度英泰弹窗与受保护原子文件测试。

## 权限与事务边界

举报和拉黑均由 Vue 决定目标、校验、并发幂等和状态变化；重试比较字段值，不依赖原生JSON键顺序；举报加 Also block 在同一次 storage.commit 中保存。写入失败不生成新记录、不移除关注，重试沿用同一 submissionID。取消尚未执行的请求没有写入。

私有安全记录按当前账号投影与合并，不能从另一个账号读取举报详情或覆盖其黑名单。原生只返回双向限制的中性用户 ID 集合，不返回他人的举报、原因、详情或有向拉黑边。该集合在信封中，不能作为 document 字段伪造或落盘。

原生只实施共享关系的访问权：发送方可创建自己的关注边，任一参与方可删除涉及自己的边，其他边保持原样。Vue 拉黑仅删除该双方的两条关注边。这个通用存储权限不决定何时拉黑，不承担原因校验、内容过滤或恢复关注业务。

原始公开记录仍共享保存；当前 Vue DTO 与互动服务按限制过滤，不把拉黑当作删除旧帖子、点赞或投票。未来私信只读/房间消息折叠/通话终止须在对应业务实施时接同一限制，当前尚无完整消息/通话实现，不能称为已验。

举报详情目前沿用 5000 个用户可见字符的服务入参保护，不将它描述为蓝湖规定的产品字数或新增 UI 计数器。报告页实际布局、输入规则和取消/恢复状态在下一子项核对。本批未开放新 UI，因此协议中“举报/拉黑未开放”暂不改成已可用。

## 编译与测试

生产构建、类型检查、120 项本地 payload 审计和同步通过：[build](focus-production-build.log)、[sync](focus-sync-ios.log)。最终 Debug 测试构建及 Release 见 [Debug](focus-test-build.log)、[Release](focus-release-build.log)。既有 PhotoPicker Swift 6 捕获警告、AppIntents 与 WebKit/RBS 诊断保留，未承诺零诊断。

- 最终 WebKit **72/72**：见 [focus-corrected-web.json](focus-corrected-web.json)。其中业务 **61/61**，含原有50项与新增11项；另有弹窗UI11项。覆盖原子失败重试、稳定实际作者、并发去重、A/B 私有记录、任一方向限制、逐边解除、旧点赞/投票保留、真实成员不变、冷重读及语言不改 ID/用户文本。
- 弹窗最终 **11/11**：见 [focus-corrected-web.json](focus-corrected-web.json) 的 modal-ownership 分组。英泰正常取消/确认，320/375/390/430 的写入失败、错误实际可见、账号保留、防水平溢出及重试成功。增加JSON键顺序回归及等宽按钮断言后的最终72项覆盖旧批次，不累计旧63项或独立10项。焦点用例验证显式键盘模态下的紫色可见样式；不证明Tab顺序。旧focus-web失败源于对宿主WebKit Tab至按钮偏好的错误假设，失败证据保留。
- 原生两台各 **51/51**：见 [SE](scoped-platform-se-summary.json)、[Max](scoped-platform-max-summary.json)。原 48 项加三项隐私/关系权限/失败回滚；最初新增用例错误在 B 验证后提交 A 会话而被正确拒绝，修正测试会话后通过，原 `platform-*.log` 失败保留。
- 随后因退出弹窗修正改变 H5，使用最终产物重跑现有生产 Vue/实际 Bridge/受保护文件/离线 DSP 的集成用例，两台各 **1/1**：[SE](h5-final-product-se-summary.json)、[Max](h5-final-product-max-summary.json)。这是 51 项中已有用例的重跑，不累计为 52；音频输入为夹具，不是系统麦克风。
- 实际 Release 详情回归两台各 **1/1**：[SE](accessible-ui-se-summary.json)、[Max](accessible-ui-max-summary.json)。登录→照片详情→英泰真实键盘输入/收起→查看器/关闭→返回→Settings 英泰→退出。没有发送回复、举报、拉黑或发布新内容。该详情批次早于最终等宽按钮和焦点CSS；后续test17另验最终退出弹窗。

最终生产CSS的退出专项test17：SE [1/1](focus-ui-se-summary.json)、Max [1/1](dismissed-ui-max-summary.json)，英泰取消/确认、按钮至少44px且等宽均通过。Max最新专项先轻点空白收键盘，再提交登录；此前focus-ui-max在登录准备阶段未触发提交，保留原失败记录。这不等于键盘仍打开时直接点登录的稳定性已修复；该项须单独定位视口与触摸时序。测试准备更新见[dismissed-setup-test-build.log](dismissed-setup-test-build.log)，不改变生产代码。

第一次退出回归 Max 停留在确认框：同名底层 Log out 被 AX 选中。首次仅设置 inert 时，Web 角色查询仍包含底层控件；补 aria-hidden 和恢复逻辑后通过。旧 `release-ui-max.log`、`modal-web.json`、`modal-diagnostic-web.json` 保留，不以放宽断言掩盖。

## 数据与 iOS 验证

[data-check.json](data-check.json)：两台原 schema 1、各两个账号及凭证、社区、天气、目录、Mind Test、发布字典、语言/EULA 和全部顶层业务字段语义不变；SE 原 12、Max 原 8 个媒体/元数据条目字节不变，无新增媒体或未决采集回执。默认启动不初始化空安全字典，只有实际调用安全业务才新增该账号记录。原始备份只在受限临时目录，不导出私有账号内容到文档。

[bundle-check.json](bundle-check.json)：dist、同步目录、Debug、Release 与两台安装 H5 共 121 文件一致；安装可执行文件匹配 Release，测试夹具/音频不进入生产包。新增切图先留设计证据目录，未伪称已接入产品。

专用 SE3/iOS17.5、17 Pro Max/iOS26.5，Reduce Motion 均为 1。未使用实体机、未修改系统时间或清除设备数据。iOS17.0 边界仍未验。截图及可比状态见 [SCREENSHOTS.md](SCREENSHOTS.md)。本批四宽度矩阵只覆盖修改的退出失败弹窗，不称为新安全页面的四宽度验收；原有完整语音/搜索/详情矩阵沿用各自证据。

## 设计复核与下一顺序

先复核 L6/L7/L22/L47/L48/L85，退出回归另补 L24。已保存七张原 PNG、回退标注、逐稿切图清单及 14 张去重真实 PNG：[设计审阅](../design/review.json)。原稿尺寸采用回退标注明确的 375pt 画布，不能由目录 187.5px 缩略尺寸直接布局。完整 Schema、精确字体版本/渐变仍缺。

当前 Settings/退出为既有最小容器，与 L6/L24 的完整菜单及白色底部确认稿仍有差异；本批仅修复交互隔离及失败反馈，不声称已精确还原。L22 的角色整卡不是独立切图，后续须用真实角色本地素材与原生文字/按钮构建，不能截整卡；L47 审核团队承诺须改为真实本地保存反馈，不删其必要状态容器。黑名单垃圾桶只解除拉黑。

下一子项接 L48 操作菜单、L85 原生 HTML 表单、L47 真实保存回执、L22 黑名单和 L6 必要入口；统一举报上下文、选中/禁用/失败/取消/返回，并核对根页面弹窗与 Tab 的隔离。新成功状态必须来自本批已保存记录。之后独立实施 L7 密码验证、可恢复账号删除与媒体清理；不把普通 logout 或省略账号行当作删除。

保留语音真实录制、素材、实体机等既有延期，不阻塞以上独立 Vue 工作；不重复索取已被用户延期的蓝湖登录或实体机授权。完整 H2/H3/P4/P6/项目均未完成。

## 复测

1. `h5` 执行 `npm run build`、`npm run sync:ios`；定向运行 business、publishing-business、photos-business、voice-business、voice-session、social-safety-business 与 modal-ownership，按实际文件分组记录数量。
2. WemuaAuthQA build-for-testing，专用两台分别运行 WemuaStoreTests；新用例仅使用隔离临时目录。
3. Release UI xctestrun 同时绑定 UITargetAppPath 与 DependentProductPaths，避免 Debug 覆盖；运行 test06PhotoDetailKeyboardAndViewerEnglishThai，核对英泰键盘、安全区、查看器和退出；test17LogoutDialogEnglishThaiCancelAndConfirm另验等宽按钮、取消和确认。
4. 对照包/数据审计。安全页面尚未接入，不能用当前手动 UI 步骤假称已完成举报或黑名单流程。
