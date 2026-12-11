# 修改文件

- `WemuanoneBed/WemuanoneBed/NativeStoreKitFoundation.swift`：认领安全记录类型、实际AppTransaction/Xcode开关、当前SDK报价重查、只签发一次的内部购买、typed系统结果、claimed-only更新与恢复；没有增加UIKit业务页或另一通信方案。
- `WemuanoneBed/WemuanoneBed/NativeStore.swift`：同一受保护JSON中持久认领/原子到账/原账号摘要解析，隐藏且禁止H5改写安全记录，防止跨账号/删号重放，已到账撤销保持未决。
- `WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift`：新增原生完整性和真实SDK用例；业务夹具复用H5数据，历史兼容SKU测试显式选择旧模式；保留已finish退款失败测试。
- `h5/scripts/prepare-resources.py`：同一商品Map输出可信生产启用布尔策略，不输出参考价格。
- `h5/scripts/verify-wallet-catalog.py`：增加生产开关仍为false且与源配置一致的只读审计。
- `h5/tests/fixtures/platform.json`：重新生成11个依赖当前BusinessRuntime/商品Map的测试探针，没有实际账号操作。
- `h5/tests/fixtures/generate-purchase-intent-probe.mjs`、`storekit-owned-cleanup.json`：测试目标独有的已记录 Xcode 模拟交易清理规格。维护测试须显式环境开关，逐项匹配专用设备、当前 Bundle、SKU、交易 ID 和 token；不进入普通 App，不改业务文件。
- `docs/h5-migration/iap-product-catalog.json`：说明构建策略输出；商品ID、Coins、参考金额与productionEnabled=false不变。
- `h5/public`、`h5/src/generated`、`h5/dist`与原生`H5`：按生产构建/资源审计/sync生成，不手写复制业务。
- `AGENTS.md`、既有迁移/业务计划、内购配置、contracts与本目录：补充真实证据、剩余门槛和下一依赖，不标全项目完成。

不增加业务数据库、schema版本或Bridge方法；没有新的Vue付款界面/真实支付入口。实际用户资料、余额、收藏、天气、房间、私信和媒体是否保持，按最终只读字节审计结论报告，不以编译代替。
