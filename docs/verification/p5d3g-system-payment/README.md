# P5-D3G：真实本地系统付款界面

2026-11-17，承接D3F。只改UI测试、H5测试夹具、测试启动/只读审计工具及记录；生产Vue/Swift业务、26项唯一Bridge、schema1和productionEnabled=false保持。普通可执行文件与328个H5产物逐字节等于D3F版本。

## 完成范围

现有隔离Bundle `com.lisBuatoia.WemuaPurchaseQAHarness`，相同生产代码/素材/原生安全边界，没有新增Target、测试启动参数、QA Bridge、业务库或产品支付绕过。原App数据不参与交易。

本地StoreKitTest启用系统对话框，先由Vue保存审核、确认，再真实进入SpringBoard的 `SBTransientOverlayWindow`。测试检查Xcode标题、500 Coins、$0.99、本地免扣款说明，再通过系统触摸关闭或购买。取消来自SDK结果，成功仍来自受保护的原子信用/回执/认领。原生系统“购买/关闭”随设备语言显示，不将Apple系统控件重画为H5。

系统购买还产生含 `[Environment: Xcode]` 的成功OK提示。测试必须明确按OK、等待消失，才验钱包可操作并实际结束/重启进程；不能只读弹层背后的DOM余额。StoreKitTest对话框配置见[Apple文档](https://developer.apple.com/documentation/storekittest/sktestsession/disabledialogs)。这些均为Xcode本地测试，无真实扣款、Sandbox或正式支付开放。

## 编译与交互证据

- H5生产构建、资源/英泰/本地引用审计、sync:ios、UI Release构建、普通Release构建通过。既有Vite大chunk提示保留，不称性能验收关闭。
- 相关Web **43/43**，包含英泰320/375/390/430、购买审核、取消/失败/未知、指针与冷Web恢复等；不是全部Web，也不替代系统SDK验签。
- v2两台各 **2/2**：实际关闭SE遗留系统窗；原QA账号1500保留；经现有注册/验证码/角色昵称/18+/天气完整UI建立第二QA账号，初始余额0；该账号真实系统取消后保存并冷恢复仍0。这些属于准备版本，不另加为最终独立覆盖数。
- 最终系统取消/确认专项：SE17.5 **v5 2/2**，430宽Max17.5 **v7 2/2**。明确SDK取消不加币；明确原生购买按钮后一次500；明确成功OK；实际杀进程再启动不重复购买或到账，且钱包返回可触达、没有系统成功提示遮挡。
- SE v5之后的v6/v7仅新增只读诊断用例及控件未就绪时截图/AX记录，支付测试函数不变。生产代码全程不变；不把SE结果写成跑过v7。
- 未重复完整原生存储核心；旧D3E的215/215/197与排除清单属于原版本独立证据，不累加成本批结果。26.5 SDK仍未过，不用17.5结果代替。

## 数据审计

见 final-v7-original-data-install-audit.json：三台原App **20/1/16** 保护文件含主备JSON/媒体/回执逐字节不变，账号与消息保持，EN/退出状态；没有原App充值、消费、抽卡或初始化。普通包无StoreKitTest/.storekit/.xctest，安装可执行和H5仍与普通Release一致。

隔离容器各2账号。原QA账号A保留3笔信用及1500；新增B经两次明确原生购买各500，最终1000。每台共5个唯一信用/原生回执，3个SDK取消认领，抽卡0；旧A信用/认领/回执的规范化字节摘要均未变化。v4的真实本地500没有因随后视觉验证不足而回滚；v5/v7在此基础上再明确购买一次。见 final-v7-isolated-finance-audit.json，不将这些称为真实资金或原App发币。

**SE另保留1个claimed未决请求：** v1已打开真实系统窗，测试误按Alert查找而失败并结束宿主进程；系统窗仍存在，v2明确关闭后冷启动没有可信最终回调。代码没有捏造取消、到账、退款或重新购买，A的旧1500不变，B仍可独立操作。此路径只证明保守保留与账号隔离，**不代表无回执请求的恢复闭环已经完成**。

## 失败与限制

1. SE v1真实界面是SpringBoard独立窗口，非UIKit Alert，原断言失败。保留原日志/截图/未决认领，后按真实窗口及已观察的系统标签定位。
2. v4两台2/2的SDK/账本断言通过，但人工截图发现原生成功OK仍覆盖钱包。v4图保留，撤回“无遮挡流程结束”的视觉判断，v5加入真实OK与消失/可操作检查。
3. Max v5两个用例在Continue未就绪时失败，未发起新付款。v6只读诊断1/1，实际控件exists/enabled/hittable全真，余额500且无新请求/交易；v7再跑取消/确认2/2通过。未取得v5失败时足够状态解释，**间歇原因不关闭**，不以复跑解释旧启动门槛。
4. 系统UI付款仅英文产品元数据/当前设备系统语言实操；App英泰四宽来自上述Web及D3F系统实操，不宣称本批重跑完整泰语SDK/Reduce Motion/键盘矩阵。
5. Sandbox/正式商品归属/地区售价、已到账平台撤销处理、17.0/实体、26.5 SDK、精确DDS/字体/渐变及历史键盘/标题/启动继续开放。用户暂不登录蓝湖、不用实体机保持。

## 视觉与截图

系统付款使用实际Apple UI，不用蓝湖图伪装；钱包仍参照缓存L23版本3原图、原82/37pt金币、三列卡片与紫渐变。未改生产布局，必要审核/错误状态仍没有专门原稿，精确视觉缺口不称完成。按SafeArea差异比较375设计逻辑宽与SE375/Max430，不拉伸整页。

见 [SCREENSHOTS.md](SCREENSHOTS.md) 及 screenshot-index.json（含历史共51图，按设备/版本/用例分目录）。最终清晰钱包仅选SE v5、Max v7；v4成功提示遮挡图专门保留为不足证据。

## 复验与下一步

只用专用SE `7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F` 和430宽Max `7FFAAE90-E053-4A88-A6F1-BA6D8556BD40`。现有隔离容器已经准备B，不重复注册。测试会保留旧账，成功用例每次经明确系统购买新增500本地信用；不得清历史或还原数据。

1. 运行H5夹具生成器，构建WemuaAuthQA的Release测试；使用既有普通Scheme/隔离Bundle构建同代码App。
2. `prepare-purchase-touch-run.py --source <AuthQA.xctestrun> --isolated-app <隔离App> --output <新路径> --test testLocalPaymentSystemDialogCancellationDoesNotCreditAndRestores --test testLocalPaymentSystemDialogConfirmationCreditsOnceAndColdRestores`。
3. `xcodebuild test-without-building -xctestrun <新配置> -destination id=<专用UDID> -parallel-testing-enabled NO -resultBundlePath <新路径>`。首次空隔离容器才单独跑test00PrepareSecondPaymentQAAccountWithoutChangingOriginalCredit，不能对已有B重复创建。
4. 使用原App只读审计及 `verify-purchase-dialog-qa.py --baseline <本批基线> --output <新路径>` 对照；脚本当前严格匹配本批最终次数，后续多次购买必须按实际证据更新预期，不能为通过而删账。

下一子项：补无可信结果的未决提示准确性/可操作恢复；验证真实到账写入失败后保留unfinished，在实际进程重启后一次交付（现有基础层注入证据不能替代该UI/OS门槛）。不关闭完整P5/H4/H3/H2或项目。
