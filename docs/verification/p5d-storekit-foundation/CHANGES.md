# 本批文件与影响

- WemuanoneBed/WemuanoneBed/NativeStoreKitFoundation.swift：真实StoreKit系统验证能力、包内商品白名单、SKU/原账号/数量校验，落盘后finish及显式unfinished恢复。尚无普通产品入口或自动监听。
- WemuanoneBed/WemuanoneBed/NativeStore.swift：受保护同文件到账与防重摘要；私有投影/提交拒绝、重放/冲突账目/到账前撤销/退休UUID保护；退休摘要规范化UUID，新账号与Vue一样使用规范UUID，拒绝大小写绕过；删除沿同一归属清单。业务选择、抽卡概率、每日和10Coins仍在Vue。
- h5/scripts/prepare-resources.py：由同一用户商品映射生成iap-products.json，不包含参考售价或可由Web自报发放的接口。
- h5/tests/fixtures/generate-iap-foundation.mjs、WemuaIAP.storekit、platform.json：Vue/H5侧拥有的7档本地测试配置与测试数据，明确USD/USA只作夹具。
- WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift：4项内购专项；实际SDK的购买、失败/取消/pending/updates/验签/数量/撤销以及原子存储/删除/重放。修正异常unfinished交易隔离，保留原失败与版本边界。
- WemuanoneBed/WemuanoneBed.xcodeproj/xcshareddata/xcschemes/WemuaStoreKitQA.xcscheme：独立本地测试Scheme，只有App与核心测试目标；普通/原认证QA Scheme未改。
- WemuanoneBed/WemuanoneBed.xcodeproj/project.pbxproj：仅增加测试.storekit文件引用，未加入任何App资源构建成员；包检查确认无测试配置或测试框架。
- docs/WEMUA_PRODUCT_RULES.md：补齐用户已确认4秒序列的最新说明，旧待答记录为历史。本批未擅自确认退款规则。
- AGENTS、迁移计划、流程、IAP配置及本目录：分项进度、实际SDK/失败/构建/源码/数据证据，不提前标记整个阶段完成。

未修改Vue页面、登录注册校验、键盘逻辑、语言入口或抽卡时序。当前真实账号未执行购买/抽卡/发币；Native SDK及删号测试全在临时目录。金融安全摘要是schema1可选私有字段；账号删除后最小摘要保留用于防重放，具体变化在README说明。
