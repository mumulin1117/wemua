# P5-D3F：钱包系统触摸与进程恢复

2026-11-17。承接 D3E，只新增 QA 测试、夹具、只读审计脚本和记录，未修改生产 Vue/Swift 业务。继续保留 App 无退款入口、消费入口及最终扣币双校验、余额不足可取消充值提示；不自动充值、重试消费、冲币、负债或收回角色。正式支付开关仍为 false，26 项唯一 Bridge/schema 1 不变。

## 方法与边界

使用现有普通 App Scheme，以命令行 `PRODUCT_BUNDLE_IDENTIFIER=com.lisBuatoia.WemuaPurchaseQAHarness` 构建独立安装包与数据容器。代码和 H5 资源与生产相同，不新增 Target、启动数据目录参数、QA Bridge、业务库或 Vue 注入驱动。复制 xctestrun 后只保留隔离 App 和新 UI 测试，不安装或操作原 App。

XCUITest 根据实际控件几何发送系统触摸事件，从广场进入 Sky Secrets/钱包。真实本地 StoreKitTest 开启 Ask to Buy，产品 UI 明确确认后才产生交易；批准由测试 SDK 模拟。`disableDialogs=true`，不冒称 Apple 付款 sheet、真实扣款、Sandbox、人工手指或实体机验收。该设置见[Apple 文档](https://developer.apple.com/documentation/storekittest/sktestsession)。

每次 `XCUIApplication.terminate()` 后断言 notRunning，再 launch，是实际结束/重启 App 进程，不只是重建 WKWebView。实际打开系统 Settings 的 Reduce Motion 并读取开关值，在开启期间操作钱包，结束后恢复原值。未修改系统时间、清空交易或还原业务数据。

## 结果

- **编译：** H5 生产构建、资源与英泰/本地引用审计、sync:ios、隔离普通 Release、UI 测试构建及原 Bundle 普通 Release 通过。Vite 既有大于500kB chunk 提示仍在，不称性能门槛关闭。
- **交互：** 相关 Web **43/43**，不是全部 Web。包含英泰320/375/390/430、审核、指针/取消/失去捕获、失败/迟到回执和待批准恢复。最终 v7 源版本的专用 SE17.5 **1/1**、430宽 Pro Max17.5 **1/1**完整 UI 用例均通过。
- 每台最终用例完成：英文真实本地价格选包、审核冷启动恢复、明确取消且SDK交易数不变、实际 Reduce Motion、明确确认、pending 冷启动/检查不重买、批准自动保存到账、到账冷启动不重复、Settings切泰语、泰语审核取消及冷启动。每台四次实际进程重启，见日志和 test-summary。
- **原 App 数据：** 三台 **20/1/16** 保护文件（主/备份JSON、媒体、回执）全部逐字节不变；仍 EN/退出状态，账号与消息原样。328个产物在 dist/同步/SDK QA/普通Release/原已装App一致，可执行与普通Release相同，普通包无StoreKitTest/.storekit/.xctest。
- **隔离数据：** 每台1测试账号、3条各500 Coins本地验签信用、3个唯一交易/认领/回执，共1500，抽卡0。前两条来自 v5/v6 的明确UI确认，失败发生在后续步骤，没有回滚或清历史。v7从已有1000开始，一次500后固定1500；重启、检查和取消没有第四笔。见 isolated-finance-audit.json。它们不是原App充值、人工发币或真实资金。
- 本批不重跑未改动的完整原生核心；D3E的215/215/197及其排除清单属于当时版本的独立记录。26.5 StoreKit、旧定位等门槛没有被两台17.5替代。

## 视觉

复看 D3E 缓存的 L23版本3原图750×1624，没有取得新DDS或要求用户登录。375×812设计逻辑尺寸与SE375×667、Max430×932按控件逻辑尺寸/相同状态比较，不拉伸整页。金币为原82/37pt切图；三列商品、紫渐变按钮、独立滚动和底部安全区保持。七档数量及SDK售价采用用户配置，覆盖原稿六档示例。

人工检查22张系统合成截图：英泰审核文字、54pt确认按钮、至少44pt高取消操作、SE长文、状态栏、Home Indicator、余额及选中状态，未见本批新增遮挡或横向溢出。审核弹层无专门原稿，只能称必要状态沿用钱包规范。DDS、字体版本、根渐变、付款sheet、真实设备/17.0仍未完成。Settings既有图标触摸宽度和其他历史键盘/标题/启动门槛不由本批关闭。

见 [SCREENSHOTS.md](SCREENSHOTS.md) 与[缓存L23](../p5d3e-wallet-purchase/design/L23-current-original.png)。初始cold截图只代表进程恢复时刻；最终状态结合随后断言、final/credited截图与落盘审计判定。

## 失败保留

1. 首次编译误用不存在的 XCUIApplication.bundleID，修测试常量核对；生产无变化。
2. SE v1未滚动到欢迎登录；v3未合并设计换行；v4滚动助手无法向上恢复目标。均修测试，未改页面设计。
3. v5两台已完成pending冷恢复及500到账，但脚本点击已被自动到账替换的旧检查按钮而失败。改为等待权威结果；余额断言同时改为首个数值文本与初始余额增量，避免误读500商品卡。
4. v6 Max完整通过；SE完成1000到账/冷恢复后，在已滚出的Settings返回控件等待失败。补双向滚动和经真实Settings归一语言后，v7两台完整通过。v6 Max不另加覆盖数，SE v6不改成绿色。

原始失败/最终日志、build摘要与 SOURCE_BOUNDARIES.json 保留。不关闭完整P5/H4/H3/H2或项目。

## 可执行复验

只用专用SE `7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F` 与430宽Max `7FFAAE90-E053-4A88-A6F1-BA6D8556BD40`，不操作实体机或其他App数据。

1. `node h5/tests/fixtures/generate-purchase-touch-ui.mjs`；使用WemuaAuthQA、Release、ENABLE_TESTABILITY=YES build-for-testing；单独用普通Scheme及上述QA Bundle ID构建隔离App。
2. `python3 h5/scripts/prepare-purchase-touch-run.py --source <AuthQA.xctestrun> --isolated-app <隔离App> --output <不存在的新xctestrun>`。脚本检查隔离ID、生产H5一致、无单元测试/StoreKit配置打包，只保留新UI测试。
3. `xcodebuild test-without-building -xctestrun <新配置> -destination id=<专用UDID> -parallel-testing-enabled NO -only-testing:WemuaAuthUITests/WemuaPurchaseTouchUITests -resultBundlePath <新路径>`。重复运行保留旧账，新增一次明确确认的500本地交易，不清数据。
4. 既有 verify-wallet-catalog.py 审计原App，新 verify-purchase-touch-qa.py 审计隔离容器。expected-credits传实际本地次数（本批3），输出路径必须不存在。结合JSON/回执/系统截图核对。

下一项优先验证本地系统付款sheet明确取消/确认与支付期间进程结束。正式商品/Sandbox、已到账平台撤销策略、实体/17.0、26.5 SDK及其他设计/设备门槛分别保留。
