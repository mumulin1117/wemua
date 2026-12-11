# P7-A 最新规则回归与实操验收（2026-12-01）

本轮可验证子项已完成，完整P7、H2/H3/H4、P5/P6以及历史设计/SDK/设备门槛不标整体完成。结果按测试方法分别认领；混有失败的xcresult不写成整套通过。

## 业务结果

- 最新完整WebKit：**1200通过、0失败、0跳过、0不稳定用例**，见[full-final报告](full-final/report.json)及[日志](full-final.log)。前次full-v6亦1200通过，不相加为2400。
- 认证专属离页清空、非认证草稿保留、稳定ID/账号隔离、投票/发布/聊天/抽卡/购买恢复等当前Web服务和界面用例均在集合内。浏览器平台为测试夹具，不能冒称真实SDK付款或采集。
- 双机独立Final QA真实写入：各保留3条测试创作、2条新房间消息（初始14条演示房间消息保留）、1次免费抽卡；SE/Max分别保留1/2条本地举报。失败批次已真实保存的测试记录同样保留。未充值、未付费抽卡、未真实购买、未永久删号。
- 四个新QA容器各两个账号，schema1；旧原App与既有QA四目录**25个文件逐字节保持**。见[保护核对](protected-after.json)、[隔离数据审计](isolated-data-after.json)。

## 实际WKWebView交互结果

设备仅为专用SE3 iOS17.5（375×667）与15 Pro Max iOS17.5（430×932）。使用当前生产源码、独立Bundle与容器、真实系统触摸/键盘/进程停止重启；没有H5预置登录或业务JS注入。

每台以下六类各有独立通过项，来自不同批次，不声称某个包含失败的旧suite为6/6：

1. 全新容器一次连续EULA→协议阅读/取消→注册拦截/同意→验证码→角色昵称/18+→天气→首页/Settings。SE为ui-se-accounts-v2/test07，Max为ui-max-accounts-v2/test07，均1/1。
2. 英泰设置切换/真实进程重启/天气取消及保存/搜索键盘/真实房间返回。SE ui-se-final-v4/test02，Max ui-max-final-v2/test02，均1/1。
3. 英泰点赞切换、回复、非认证回复草稿冷恢复、文字发布、本人动态冷恢复、房间加入发送、会话摘要。SE ui-se-business-v5/test03，Max ui-max-business-v2/test03，均1/1。
4. 英文Mind Test结果/真实推荐房间、安全举报并拉黑/解除、免费抽卡保存/收藏冷恢复/不足提示取消。两机同上business批次test04，均1/1。
5. 错误登录、返回后表单清空、真实A/B凭证登录/资料隔离、删号错密提示与取消、语言冷恢复。SE ui-se-accounts-final/test05，Max ui-max-accounts-v2/test05，均1/1；未提交正确密码删除。
6. 实际系统设置开启Reduce Motion→WK搜索操作→重启设置后恢复原始关闭值并读回/截图。ui-se-motion-final与ui-max-motion-final各test08为1/1。此前恢复失败与修正单列保留，最终原值0有完整证据。

## 视觉结果

- [104张已认领系统截图索引](SCREENSHOTS.md)只包含上述通过的方法；同批其他失败截图继续保留，不混入正向索引。
- 已人工复看SE泰语回复/键盘搜索、协议阅读X显隐、75% EULA及双链接位置、Max首页/安全区和居中错误提示。关键页面没有本轮新增的横向白边、全页水平溢出或主操作被系统安全区覆盖。四宽英泰浏览器断言另见完整回归，不等于所有86稿逐像素验收。
- 弹层内短时Toast的原生静态文本查询未稳定命中，改用真实截图OCR校验内容及居中位置，仍要求同样的错误文案，未删除校验；不据此认定VoiceOver已通过或不可用。
- 本轮没有重新取得蓝湖登录后的DDS/字体版本/精确渐变、圆角和阴影参数。已有原切图/字体继续使用；无新增替代图或整页截图。欢迎/EULA/Toast按用户最新确认覆盖旧稿，属于批准差异。
- 双机另各通过test11同群组搜索结果对照；[视觉核对依据及差异](VISUAL_REVIEW.md)说明同宽、安全区和真实人数的区别，不用截图缩放掩盖布局。
- 参考归档：L45/L46在docs/verification/h2-rooms-ui/design；L11/L84在docs/verification/p1-navigation/references；L14/认证按既有原图及最新修订。泰语没有同版完整原稿，母语审校继续缺。

## 构建结果

- 生产build（含本地资源与英泰键校验、vue-tsc、dist检查）、sync:ios、普通iOS模拟器Release均通过。
- 332项资源清单在dist、原生H5、普通Release与两机四个实际QA安装包逐项相同。见[bundle-audit](bundle-audit.json)及[已安装包核对](installed-bundle-audit.json)。
- 生产Swift、唯一wemua handler的26项方法、schema1、正式支付false均保持。生产工程未新增测试Target；UI测试工程在/private/tmp生成。
- 历史原生核心/StoreKit QA scheme引用的测试源和Target当前不齐，未把过去约200项的数字当成本批全量原生结果。当前新增可复现UI runner不替代这些原生负向边界测试。

## 修改及风险

- h5/src/components/AccountRemovalPage.vue：去掉与全局Toast重复的两处错误段落。
- h5/src/components/FeedbackSheet.vue：去掉与全局Toast重复的导航错误段落。
- h5/src/services/photos.ts：选择器等待异常/超时也按同一operationID清理，abort/catch只发送一次取消。结果仍须检查，不把超时说成业务已取消；保留原异常与账号归属。
- h5/tests/task-feedback.ts及22个既有测试文件：旧Loading Cancel/页内提示改为按钮为空、真实Bridge超时、未知保存核对、失败重试与离页清理。虚拟时钟仅装在超时专项，不改设备时间。7个旧用例标题同步更名。
- AGENTS.md、业务流程、迁移计划、contracts与设计清单补充本批事实和未闭项。完整内容变化见[current-changes](current-changes.json)。
- 不改变业务规则、数据模型、账号初始化或支付策略。资源清理是异步行为修复，真实硬件选择器的长时超时仍未在实体设备复验；可访问性播报仍待单测。

## 剩余功能与验证缺口

- 本批当时未开放入口：Find people、首页通知内容、Just One Question、动态语音回复、发现分享目标。Follow/Friends只读名单、本地资料编辑/反馈/通知偏好已实现，不重新列作待开发。2026-12-07 用户指定 Find people 改为 Circle Tab 入口、Just One Question 改为 Mind Test 入口，后续状态以[导航调整记录](../entry-navigation-20261207/README.md)为准；本批历史测试结果不随之改写。

  后续同日首页铃铛已接系统消息列表空态，右上头像入口移除，见[系统消息记录](../system-messages-20261207/README.md)。未接入实际通知来源或远程推送，不把空态页面视为这些业务完成。
- 边界：当前本地通信与本机视频预览不等于远程聊天/视频；通知偏好不等于远程推送；正式支付开关未开放。按既定要求不接新后台、通信、支付或AI服务。
- 本批未新增实操通过项：照片/语音/投票发布及房间媒体、互关本地视频、非零余额付费抽卡与付款中断、实际永久删除/备份/媒体清理。Web/历史证据与本批设备实操分开。
- 新UI负向仍未逐项实操：验证码过期/冷却/重复邮箱/不存在账号、文件权限失败及unknown补偿全矩阵。完整Web通过不能替代真实OS场景。
- 实体机、iOS17.0、26.5完整产品与SDK、真实相机/麦克风/定位服务、Thai IME/母语与VoiceOver、性能/峰值内存、正式商品/Sandbox/平台撤销继续开放。
- 完整86稿的精确视觉、普通抽卡姿态/部分隐藏圆头像、泰语无烘字卡面、Frost完成动画等沿原缺口，不提前关闭。

## 复验方式

[QA源码与说明](qa/README.md)保留临时工程生成器、实际XCTest与完整Web配置。先确认设备ID/原数据保护，先build/sync，再普通Release；以独立QA Bundle跑所列方法，输出新目录，禁止覆盖本批证据、清除模拟器/原账号、补发Coins或修改设备时间。免费抽卡和新注册脚本依赖新隔离账号，不能把重置旧账号当测试准备。

[执行经过与失败边界](EXECUTION_HISTORY.md)及所有first/targeted/full-v3/历史UI日志均保留。当前没有需要用户重新确认的既定规则；暂不登录蓝湖、暂不使用实体机继续有效。
