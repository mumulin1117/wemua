# Wemua 内购配置接收记录

**2026-12-11 钱包与购买流程。** 钱包按《钱包.png》显示三列商品和底部 Continue。页面价格和金币数量来自同一份商品配置，第七档可向下滚动查看。选择商品后，点 Continue 才按所选 ID 调用 Apple 内购，最终价格由 Apple 在付款确认时显示。App 使用同一条购买路径，已移除原有的构建和环境开关。[商品配置](../h5/resources/iap-product-catalog.json)

**2026-11-17 P5-D3E：** 用户7档映射及正式生产开关false不改。只有Native实际签名环境/构建资格允许时，Vue Continue才启用；本地Xcode SDK联调不是Sandbox/正式商品归属或实际付款开放。当前Scene购买与原子到账、重试/unknown/pending与恢复范围见[本批](verification/p5d3e-wallet-purchase/README.md)，不增加退款入口或未经授权冲币/负债。

**2026-11-17 P5-D3D 实施：** 商品配置、七SKU/Coins及正式开关false不变。新增系统结果只读投影、未分发放弃和App启动/前台交付恢复，不开放实际付款。语言只影响展示，余额/状态以当前账号原生可信读取为准；详见[本批记录](verification/p5d3d-purchase-results/README.md)。

**2026-11-17 P5-D3C 原生系统依赖：** 同一构建Map现在包含productionEnabled布尔策略，当前仍false，7档ID/Coins/参考金额不改。内部SDK调用先检查真实已验证Xcode AppTransaction及当前SDK报价，保存一次认领后才执行；所有普通处理/恢复默认claimed-only。未接付款Bridge、Vue按钮或App启动恢复，不把内部SDK本地测试当真实支付UI。已finish消耗品退款提供方门槛及正式/Sandbox/实体等继续保留，见[本批记录](verification/p5d3c-native-claims/README.md)。

**2026-11-17 用户确认：** App 内无退款入口；所有 Coins 消费在进入付费流程及最终执行前校验，不足显示可取消的充值弹窗并进入钱包，不自动充值/抽卡。未采用自动冲回、负债、抵扣或回收角色方案；Apple 平台撤销识别继续保留，已到账撤销改账策略单列未决，不把“App 无入口”写成平台绝不能退款。当前唯一10 Coins收费业务为额外抽卡，钱包付款仍未开放。见[本批记录](verification/p5d3b-spend-guard/README.md)和[业务规则第27节](WEMUA_PRODUCT_RULES.md)。旧批次“退款待答”为当时状态，本条为最新约束。

**2026-11-17 P5-D3A Vue 购买意图依赖：** BusinessRuntime 已有 purchase.begin/confirm/cancel/observe，同22项 Bridge/schema1落盘。稳定ID、SKU/展示报价文本、先保存review、一次确认、确认前取消、幂等/失败/未知回执/冷读/英泰和账号隔离已验；确认只表示 awaitingSystem，不是SDK支付或发币。NativeStore仅补本人投影、他人保留、类型/不可变历史及请求ID完整性，删除沿同一H5清单清主/备份。相关Web262通过；11个相关探针重生成后，所选核心SE/430宽Max17.5/Max26.5分别190/190/186通过，原定位及26.5四SDK门槛明确排除。三台当前Vue→唯一Bridge→临时文件15标志及主/备份删除/冷重读全真。328产物/普通Release安装一致，实际业务目录逐字节不变，没有实际购买意图、credit或抽卡。系统claim、SDK结果关联/更新监听/重启补偿尚未接通，Continue仍禁用；退款、真实付款/设备/精确视觉与历史门槛保留，不关闭P5/H4。 [Evidence](verification/p5d3a-purchase-intents/README.md).

**2026-11-17 P5-D2 Vue 钱包与只读商品目录：** L23 已接真实账号余额、七档商品、原82/37pt金币和 SDK displayPrice。唯一 wemua handler 20→22 项，仅新增 iap.products/cancel；schema1、Vue业务归属和 NativeStore 写入边界不变。原生处理账号/epoch、12秒截止、取消先到保护及迟到回调，Continue 明确禁用，未发起购买或发币。完整Web973通过，追加非零余额断言后相关23通过；最终所选原生SE17.5/430宽Max17.5/Max26.5分别186/186/182通过，两个旧定位及26.5四项SDK门槛明确排除。一次Max17旧启动帧0金币像素失败保留，补有界实际合成等待且不降门槛后全量重验；不关闭旧启动问题。328产物/普通Release安装一致，三台业务目录逐字节不变。退款、真实触摸/付款/Sandbox/实体/精确视觉继续开放，不关闭完整P5/H4。 [Evidence](verification/p5d2-wallet-catalog/README.md).

**2026-11-17 P5-D1 StoreKit安全依赖：** 原生仅系统验签/受保护原子到账，商品映射来自同一H5构建配置；Vue业务与20项Bridge/schema1不变，未开放钱包/购买入口或自动交易监听。SE17.5与新增专用430×932 ProMax17.5当前核心各181通过（4项真实本地SDK内购是子集），仍排除两个旧定位门槛；原26.5 Max所选178通过，七商品SDK仍Code3/空商品，另外两项SDK未验，三项均明确排除，不以新设备替代26.5门槛。覆盖7商品/原账号token/一次到账/重复/保存失败unfinished冷恢复/跨账号/删号、真实取消/pending/updates批准拒绝/SDK验签失败/数量2/冲突账目；到账前撤销先存最小摘要，再finish，冷旧verified回调不能发币。最终补齐UUID规范化及旧ID大小写绕过保护后，三台所选核心重新各181/181/178通过，修复前记录独立保留；不重写旧账号数据。已到账退款策略已询问待答，仅阻塞相关处理。326产物/普通Release安装与可执行一致，原4/6账号和20/16保护文件逐字节不变、无实际充值抽卡；新QA仅缺失初始化1测试账号，默认库credit空/抽卡0。独立WemuaStoreKitQA及项目文件引用不进入普通App资源；普通包无StoreKitTest/.storekit/.xctest，未接入口的SDK代码可被剥离。L23原图/回退/4切图已复核并补原金币PNG/SVG，未接产品，视觉不称通过。下一批继续同Bridge价格能力/Vue钱包及持久购买编排；退款、Max SDK环境、Sandbox/实体/精确素材等各自保留，不关闭P5/H4或项目。见[本批记录](verification/p5d-storekit-foundation/README.md)。

日期：2026-11-11（Asia/Shanghai）。用于迁移计划 H4；本次仅记录配置与规则，未接通购买。

## 已确认

- 用户提供 7 个 Apple 商品 ID、对应数量与参考金额。
- 用户确认表中的“钻石数”按 **1:1 计入现有 Coins**；不建立 Diamonds 第二钱包，不重命名现有货币。
- 额外抽卡仍为 **10 Coins / 次**，每天一次免费及固定账号时区规则保持。
- 构建从商品配置生成 iOS 和 Vue 共用的 ID 与 Coins 映射，以及钱包显示的价格。[商品配置](../h5/resources/iap-product-catalog.json)

## 2026-12-11 现行商品映射

- `zww_1` 对应 500 Coins，参考金额 `$0.99`。
- `zww_2` 对应 900 Coins，参考金额 `$1.99`。
- `zww_3` 对应 2,600 Coins，参考金额 `$4.99`。
- `zww_4` 对应 5,300 Coins，参考金额 `$9.99`。
- `zww_5` 对应 11,000 Coins，参考金额 `$19.99`。
- `zww_6` 对应 25,000 Coins，参考金额 `$49.99`。
- `zww_7` 对应 52,000 Coins，参考金额 `$99.99`。

钱包以同一组件展示现行七档商品，卡片、图层和底部按钮按《钱包.png》还原。

## 价格与语言

钱包卡片和 Continue 显示配置中的 `providedPrice`。切换英语、泰语或简体中文只改变界面文案。点 Continue 后由 StoreKit 获取所选商品并启动购买。最终付款金额以 Apple 确认页为准。商品不可用时钱包显示购买失败提示。[Apple StoreKit 文档](https://developer.apple.com/documentation/storekit/product/displayprice)

## H4 实施与验证门槛

1. 沿既定 H0–H5 顺序推进，不因收到商品配置跳过 H2/H3。H4 先完成本地钱包、抽卡/收藏事务和账号归属，再接同一个 `wemua` Bridge。
2. 这 7 项计划作为消耗型商品；仍须在 StoreKit 实际读取并核对 ID、商品类型、App 所属与地区价格。当前未登录 App Store Connect 核实，不能写成已上架或可购买。
3. 本地 StoreKit 配置使用相同 ID/数量，明确与 Sandbox、正式交易分开。分别验证读取失败、取消、pending、未验证交易、不重复发放、落盘失败重试和重启补偿。
4. 用户选定商品后，仅通过原生按白名单获取数量。H5 不能提交任意 Coins 数量或价格来决定发放。交易绑定账号，按 transaction ID 去重；验证且原子落盘成功后 finish；离页或动画结束不能作为发币依据。
5. Sandbox/真机还需确认 App Store Connect 商品状态、当前 Bundle ID 的归属及可用测试环境。当前未建立服务器验单，不声称具备跨设备账号钱包同步。

## 2026-11-11 接收批次验证范围

已执行并通过配置校验：7 档 ID/数量/参考金额逐项与用户输入一致、ID 无重复、数量为正整数、1:1 映射与 10 Coins 抽卡规则一致，JSON 格式有效，运行时启用标记为 false。未修改业务代码或本地用户数据；没有发起真实购买、充值或扣币，未执行 App 构建、UI 或 StoreKit 运行时验收。此前 H5 编译和测试证据仍为 2026-11-10 批次，本次不追加虚假的支付通过记录。
