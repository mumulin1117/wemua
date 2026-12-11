# P5-D1 StoreKit 安全基础：尚未验收完成

2026-11-17。此独立依赖批次在用户确认序列动画4秒前启动；用户确认后先完成动画。不能把本文件当作购买流程已完成。

## 当前修改

- `NativeStoreKitFoundation.swift`读取不可由Web修改的7档bundle配置，只有系统verified且商品、bundle、consumable、数量和原账号token一致时才能构造到账能力。
- `NativeStore`同一次受保护原子写保存到账行与交易摘要；写入失败不finish。私有`nativePurchaseProtection`不投影给Vue，Web不得提交。删除账号时保留最小SHA256摘要以拒绝重放/旧账号ID重建，主文件与迁移备份复用同一删除流程；schema仍1，无第二业务库。
- 生成`H5/iap-products.json`和H5拥有的本地`.storekit`测试配置。参考美元价格只用于显式USD/USA本地夹具；实际产品页必须使用SDK displayPrice。
- 未增加Bridge方法、购买入口、自动交易监听或真实扣款；仍20方法。配置productionEnabled=false。尚未验证退款后的已到账回收、跨安装/跨设备恢复、未知购买意图与完整Vue产品反馈。

## 已执行和失败

- 原生Release QA编译通过。首轮两次编译分别暴露跨模块属性访问和UInt参数错误，已修；原日志在`/tmp/wemua-p5d-qa-first.log`、`/tmp/wemua-p5d-qa-second.log`。
- Max本地SDK两项：私有投影/伪造拒绝/退休账号ID拒绝及新UUID注册通过；七商品SDK交易项失败，实际Product.products返回空，SKTestSession报SKInternalErrorDomain Code3。没有改成mock成功或删商品断言。[原失败](native-max/first/SDK.log)。原始结果`/tmp/wemua-p5d-max-first.xcresult`。
- 因本地SDK测试环境未正确建立，未执行到真实本地购买、verified到账、原子失败后的unfinished恢复及删除后重放主断言；这些全是待验，不可据测试源码宣称通过。
- 后续动画批次的原生回归明确排除此未通过SDK用例及两个历史定位门槛；私有投影/退休ID测试在SE/Max各实际通过。未对真实QA账号发放Coins，后续完整文件审计另见序列批次记录。

## 后续

先建立能实际读取七商品的隔离StoreKitTest配置环境，再验证购买/取消/pending/系统验签失败/撤销/数量、保存失败/未知回执、重放及删号。通过后才接同一Bridge与Vue钱包，不因为Native基础文件存在而开放支付或标记P5-D/H4完成。

参考Apple官方文档：[SKTestSession](https://developer.apple.com/documentation/storekittest/sktestsession)、[appAccountToken](https://developer.apple.com/documentation/storekit/transaction/appaccounttoken)、[unfinished](https://developer.apple.com/documentation/storekit/transaction/unfinished)。本地SDK夹具不代表Sandbox/正式商品状态、付款或实体机验收。
