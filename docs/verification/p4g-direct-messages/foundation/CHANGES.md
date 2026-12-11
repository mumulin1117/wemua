# P4-G依赖批次文件

2026-11-13。本批新增私信业务/存储前置层，没有改产品页面或系统键盘布局，现有Profile Chat未开放提示保持。仓库原有改动不重置、不整包stage/commit。

- [directMessages.ts](../../../../h5/src/business/directMessages.ts)：稳定双人会话、原文消息、草稿、幂等发送、明确已读范围、限制与安全DTO。
- [models.ts](../../../../h5/src/business/models.ts)：schema1两个可选字段的类型；[runtime.ts](../../../../h5/src/business/runtime.ts)：同一BusinessRuntime dispatch/快照和局部损坏反馈；[state.ts](../../../../h5/src/services/state.ts)：页面可使用的安全direct DTO。
- [en.json](../../../../h5/src/locales/en.json)、[th.json](../../../../h5/src/locales/th.json)：所有新错误文案只在原本地化来源，未新增语言入口。
- [ownership-schema-v1.json](../../../../h5/src/data/ownership-schema-v1.json)：唯一归属清单增加删号者私信、私有记录、无效草稿/已读引用清理；保留对方创作和最小共享归档头，不复制一套Swift删除规则。
- [NativeStore.swift](../../../../WemuanoneBed/WemuanoneBed/NativeStore.swift)：仅参与者投影、发送方/不可变行保护、私有合并、损坏投影保留和CAS边界；没有direct.* Bridge业务方法，没有新增生产Swift文件。
- [direct-messages-business.spec.ts](../../../../h5/tests/direct-messages-business.spec.ts)：16个新Web业务用例；[memory-platform.ts](../../../../h5/tests/memory-platform.ts)：仅测试用参与者视图/私有合并，不当作真实原生权限证明。
- [direct-messages.json](../../../../h5/tests/fixtures/direct-messages.json)、[generate-direct-probe.mjs](../../../../h5/tests/fixtures/generate-direct-probe.mjs)、[direct-runtime-probe.ts](../../../../h5/tests/fixtures/direct-runtime-probe.ts)、platform.json：测试数据/探针由H5拥有，生成当前Vue runtime测试bundle，不进生产H5。
- [WemuaStoreTests.swift](../../../../WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift)：11个新原生边界/真实Vue-Bridge往返与冷文件读取测试，所有Store为临时目录。
- [verify-direct-qa.py](../../../../h5/scripts/verify-direct-qa.py)：只读比较专用两机保护文件及最终普通Release安装，不读取输出凭证，不覆盖用户数据。
- h5/dist与iOS H5产物：正式构建和sync:ios，同212文件/普通Release可核验。
- AGENTS、流程/规则、迁移计划/验收、Vue全量迁移、contracts和86稿清单只补依赖分项，不关闭完整P4/H3/H2。原设计/切图、日志、测试结果与SHA见本目录。

业务影响：将后续L26的校验与保存统一在Vue；当前产品尚不能发私信。数据影响：新字段可选，不自动建私信表/会话/回复；实际4/6账号及全部原保护文件保持。iOS影响：唯一原生容器/17项Bridge/schema1不变，未接私信媒体公开授权，没有真实通信、通知或支付接入。
