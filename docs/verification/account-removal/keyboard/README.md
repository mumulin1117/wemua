# L7 系统键盘专项核查

2026-11-12。承接[删除 UI 验收](../ui/README.md)。本批**没有修改产品 Vue、CSS、原生容器或业务规则**；新增真实系统按键测试、夹具标签、专用模拟器配置与证据。未将工具栏、AX 节点或测试绿色结果当作完整键盘视觉通过。

## 修改与操作

- [WemuaH5UITests.swift](../../../../WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift)新增 `test20RemovalFullSoftwareKeysTouchDismissRefocusAndCancel`：先登录上批保留的专用 QA 身份并核对邮箱，再从 Settings 进入 L7。每种应用语言必须找到至少20个按键、实际可触达的 a/A、轻点产生一个字符，检查输入与主要按钮位置、空白收起、重新聚焦和取消清空。**不点击 Delete account，不执行删除。**
- [platform.json](../../../../h5/tests/fixtures/platform.json)仅补充已有英泰显示标签；不复制到生产 H5，不改变业务测试身份或产品数据。
- 为失败分支增加诊断截图和明确输出，失败前通过实际 Cancel/Back/Settings/Logout 清理 QA 会话，不手改 JSON。主断言保持失败，不能因为完成清理就记作通过。
- 只为专用 SE `7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F` 设置 `ConnectHardwareKeyboard=false` 并正常重启；Max `6238E15B-1AA1-4A31-8981-C743DD1F2791` 已有同设置，本批亦正常重启以重查测试运行。没有卸载、擦除 App 或操作其他模拟器/实体机。[配置审计](configuration.json)确认其他设备、SE其他偏好及全局偏好在修改时未变化。配置不等于键盘通过。

## 实际结果

**SE：交互分支1/1通过，完整可见键盘仍未通过。** [结果](se-summary.json)、[日志](se.log)记录 EN/TH 均有29个按键，a实际可触达；轻点后出现一个字符，输入和动作在键盘上方，空白收起、重新聚焦及取消清空通过。然而[实际截图](SCREENSHOTS.md)仍显示工具栏和空白键区。不能由AX命中与输入成功推断按键矩阵已正确绘制。后续失败清理分支的增加不修改已执行的SE正常分支。

**Max：最终专项0/1，未通过。** [最终结果](max-diagnostic-summary.json)、[日志](max-diagnostic.log)。出现35个按键节点，但a不可触达。AX keyboard frame为 `x0/y1034/w440/h243`，而该设备屏幕为 `440×956`，键盘节点位于屏幕外。保留强断言，未轻点隐藏坐标或伪造键盘。

为排除只由XCTest截图链路造成的缺图，在实际失败状态输出标记后，使用官方 `simctl io screenshot` 直接读取同一专用设备的framebuffer：[采集元数据](max-framebuffer-capture.json)、[直接截图](max-live-framebuffer.png)。截图同样没有可见按键矩阵；停留6秒后的截图也未恢复。当前证据不足以确认具体根因，不能武断归为Vue布局、硬件键盘偏好或Mac锁屏的某一种。

Max首批显示命令成功但**执行0项**，见[max-zero-summary.json](max-zero-summary.json)；明确排除，不算通过。检查时已安装的测试二进制与构建产物相同；专用Max重启后正确发现并执行1项，但键盘强断言失败，见[重启后结果](max-restarted-summary.json)。最终又验证同一断言并完成失败清理，仍是失败，不能把重复运行累计为独立覆盖。

电脑控制工具返回 `The Mac is locked and automatic unlock could not unlock it.`，已向用户请求手动解锁以检查专用Simulator的Keyboard菜单。该桌面核查尚不能执行；没有通过其他UI链路绕过锁屏，没有要求登录蓝湖或使用实体机。上述framebuffer/API与专用设备测试均在既有授权范围内执行，不代表桌面菜单已经核对。

## 构建、数据和视觉状态

- [测试构建](diagnostic-test-build.log)通过；生产代码未改，未重复生成相同H5。[包核对](bundle-check.json)确认同步目录、Release、两台实际安装H5仍等于上批135项产物，App二进制仍等于Release。未将本轮测试构建说成新的产品修复或新的全仓回归。
- [数据审计](data-check.json)确认账号仍为4/6个，全部账号字段、情绪逐ID值、社区、目录、测试、发布、安全与注册记录保持；媒体字节及数量不变，无删除任务/回执。两台均通过真实界面正常退出，语言恢复英语，EULA保持。仅允许本轮登录/设置/导航操作的正常持久化；未恢复原始JSON字节顺序。
- [截图清单](SCREENSHOTS.md)按语言和状态登记，明确区分SE行为通过、大屏失败及可见矩阵未通过；没有制作假键盘、覆盖缺失区域、修改Safe Area或删去原设计控件。

## 复验与后续

1. 用户手动解锁Mac后，只检查上述专用Simulator的Keyboard菜单和当前软件键盘显示状态；不要改其他设备或全局输入偏好。应先实际看到完整按键，再继续该专项。
2. `WemuaAuthQA`执行Debug `build-for-testing`，用同一测试runner绑定已核对的Release App，分别只运行上述test20。必须检查真实 `totalTestCount==1`、按键可触达、实际字符输入与截图；命令退出0或AX节点不够。
3. 专项使用上批保留的新QA账号，不重新注册、不执行删除，不使用原有用户的敏感输入。取消、返回和退出必须通过界面完成；失败也保留真实诊断。
4. 本记录不关闭L7/H2/H3/P6或项目。桌面键盘核查等待手动解锁，期间继续既定计划中不依赖该条件的业务；下一业务范围先核对P4-A房间文字讨论的原稿、加入/发送边界、账号隔离及删除归属模型，再实施。不能为了等待键盘而重复重启设备或反复跑同一失败。
