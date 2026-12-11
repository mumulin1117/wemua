# P5-D3E：Vue 钱包确认与真实本地 StoreKit 联调

2026-11-17。承接 D3D，产品购买通过同一个 `wemua` handler 的 `iap.purchase`（26项）连接。Vue负责选包、审核、确认、状态和返回，原生只负责系统资格/报价重查、Scene付款、持久认领、验签与原子到账。正式配置 `productionEnabled=false` 保持；Continue仅在原生可信资格允许时启用，目前可验证环境为已验签Xcode本地测试，不是Sandbox或正式付款开放。

## 交互闭环

- 选包不创建交易；明确Continue后先保存review，才打开共用Vue确认弹层。取消未确认审核只记录取消，不付款、扣币、加币或抽卡。
- 确认保存成功后才调用系统能力；只传稳定intentID。原生从当前账号已确认记录读SKU/报价，重新获取SDK价格、保存唯一认领和原生token后才分发；不接受客户端金额或成功状态。
- UIKit使用当前WK所属Scene的 `purchase(confirmIn:options:)`（iOS17起可用），不随意选择其他窗口。见[Apple API](https://developer.apple.com/documentation/storekit/product/purchase(confirmIn:options:)-6dj6y)。App持有任务，长系统等待不占用Vue BusinessRuntime队列。
- `iap.status`增加签名环境/构建策略决定的purchaseAllowed和systemBusy；存储envelope中的purchaseResults仍是只读两字段版本，不向Vue输出token/digest/JWS。AppTransaction来源见[官方文档](https://developer.apple.com/documentation/storekit/apptransaction/shared)。没有Debug变量、H5参数或环境变量付款绕过。
- 资格查询合并并发等待，12秒截止；系统准备12秒截止前原子检查尚未签发permit才可停止。已分发、磁盘不确定和待批准不能被截止伪装取消。旧worker用独立nonce清理，不能结束新任务。
- 页面停止等待、离页、后台或卸载只取消JS等待，不调用Apple付款取消。尚未分发的明确Cancel request由NativeStore原子判定；若分发已发生，返回原状态，不篡改系统结果。
- 系统取消、pending、unknown、credited与撤销未决分别展示。成功只来自下一次本人受保护存储读取；返回载荷中的金额不能加币。未知/待批准只能检查交付，不能自动再次购买。
- SDK价格变化不付款，禁用旧报价的Continue，明确重新加载后保存新的审核并再次确认。失败保留选包/请求；保存等待可取消，迟到回执通过bootstrap恢复同ID，不重复创建。
- 本人原生变化刷新余额/结果/资格；后台返前台和账号/删号边界补交付恢复。旧账号回执不能变成当前账号结果。新Web上下文可恢复审核/待批准；仍不把它称为杀进程验收。
- 所有Coins消费仍按既有入口/执行双校验；本批不改变10Coins抽卡、每日免费、头像资格、收藏或动画。不加退款入口，不实施未经授权冲币、负债或角色回收；revocationPending只提示未决，不称处理成功。

## 设计与适配

重新取得86稿目录、L23版本3原图/56层回退及4切图。当前原图与D2原图SHA256完全相同，见design/original-comparison.json。原图750×1624对应375×812逻辑尺寸，不按187.5×406目录缩略图布局，不绘制系统状态栏或Home Indicator。七档数值沿用用户商品配置，覆盖原稿六档示例，原37/82pt金币、标题/卡片/间距与底部按钮保留。

确认/待批准/未知等没有专门原稿，沿用既有弹层与L23钱包紫色渐变主按钮，必须记作必要状态延伸，不声称有原稿精确参数。首次视觉检查发现沿用抽卡金色主按钮，已改为钱包原主按钮；旧截图/对应版本保留。完整DDS仍登录权限失败，字体版本、根渐变等缺口不关闭；用户暂不登录蓝湖、不用实体机继续有效。

## 当前证据与范围

- 相关Web **348项通过**，不是全部Web全量。含业务/认证/删除/安全/动态/房间/私信回归，新增19项钱包UI与10项购买客户端，英泰320/375/390/430、指针拖动/取消/lost capture、防重复、取消审核、待批准/未知、价格变化、保存失败/迟到回执、停止系统等待/离页、冷Web上下文恢复与禁用资格。Web支付驱动为明确夹具，不当作SDK验签或实际付款。
- 两台17.5首轮6项与追加7项各通过：当前生产Vue→唯一Bridge→临时NativeStore→实际本地StoreKit，英泰审核/一次到账、系统取消、待批准、真实到账写入失败后保留unknown再交付恢复、同ID不重买；待批准重建NativeStore/WK不自动购买。SDK对话框关闭、DOM驱动，不是物理触摸/真实付款sheet或OS杀进程。
- 原生最终所选完整核心 SE17.5 **215/215**、430宽Max17.5 **215/215**、440宽Max26.5 **197/197** 通过。17.5明确排除两项旧定位及已finish消耗品退款事件；26.5明确排除两项定位、原4项、D3C10项、D3D1项与本批4项SDK场景，详见每台exclusions.json。未将所选核心称为全部平台通过。
- 完整核心后仅加强测试等待/截图，不改生产代码：两台17.5四项SDK UI各再次通过。先加DOM idle断言仍可能捕获UIKit上一帧，旧的检查中/按钮灰态图片保留；最终增加当前DOM控件位置的真实UIKit亮色文本像素门槛，14个合成门槛全真，最终恢复图实际显示500、无检查中状态、主按钮可用。不能仅用DOM绿色当实际画面通过。版本边界与附件见SOURCE_BOUNDARIES.json、SCREENSHOTS.md。
- 普通Release构建、三台重装启动和最终只读审计通过：328个产物在dist/同步/QA/普通包/已装包一致，可执行文件与普通Release相同，普通包无StoreKitTest/.storekit/.xctest。实际 **20/1/16个保护文件**（整份主JSON/备份/媒体/回执）逐字节与本批前一致，仍4/1/6账号、19/14/19房间消息、8/0/8私信，EN/退出状态。没有实际意图、claim、充值、扣币或抽卡；测试到账仅临时文件。见final-pixel-data-install-audit.json。

首次工具/构建问题保留：StoreKit导入缺失、测试错误枚举写为Product.PurchaseError.userCancelled（修为StoreKit通用取消）；一次含泰语的终端Python输入编码失败导致Locale审计失败，改用apply_patch补齐；PIL缺失未安装，原图直接字节SHA已证明相同。没有因此修改业务规则、降低断言或抹去失败。

## 继续开放的门槛

实际指针/系统Reduce Motion/支付UI杀进程矩阵、真实付款sheet、Sandbox/正式商品归属与地区价格、已finish消耗品退款事件、26.5 StoreKit、实体/最低iOS17.0、精确DDS/字体/渐变和历史键盘/标题/启动问题，均按独立证据验收。不关闭完整P5/H4或整个项目；下一批优先补产品触摸与冷进程证据。
