# 本批文件与职责

- `h5/src/business/connections.ts`：唯一Vue关注期望状态、稳定ID/自身/存在性校验、方向/互关推导、公开身份及去重计数；安全过滤，不公开私有资料。
- `h5/src/business/runtime.ts`：接`connections.follow`、输出profiles/profileError、Following用同一关系DTO；修复旧空作者目录仍初始化未知房间发言人的兼容问题，只用存在且不与真实账号ID冲突的演示身份。
- `h5/src/services/state.ts`：新增可选Snapshot关系DTO/错误标志，不新增持久化字段、Web库或路由。
- `h5/src/locales/en.json`、`th.json`：四条关系校验/失败文案，Settings唯一语言入口不变。
- `WemuanoneBed/WemuanoneBed/NativeStore.swift`：原有sender/recipient权限合并适用于首次关系表；当前账号边仅允许两个UUID字段。没有原生关注/资料业务方法，17项Bridge不变。
- `h5/tests/connections-business.spec.ts`：13项关系/数据/隐私/失败/旧数据定向测试；复用已有H5账号与安全夹具。
- `h5/tests/fixtures/connections.json`、`connections-runtime-probe.ts`、`generate-connections-probe.mjs`、`platform.json`：H5拥有实际WK往返探针和输入，不在Swift另建业务规则或演示用户；探针只打包在测试bundle。
- `WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift`：新增首次关系表/匿名/私有字段保护三项与实际Vue+Bridge+保护文件往返一项。
- `h5/scripts/verify-connections-qa.py`：只读核对全部保护文件与普通生产H5/可执行文件，敏感基线不入库。
- `h5/dist`、`WemuanoneBed/WemuanoneBed/H5`：生产构建及同步产物。
- `AGENTS.md`、现有流程/迁移计划/业务规则/契约/设计清单和本目录：更新已实现的依赖和仍未开放的产品UI边界。

原`community.follows`、schema1、wemua-state-v1.json及唯一删除归属清单不变；没有重建账号/演示作者，也没有新建关注/私信数据存储。临时NativeStore正向测试与现有QA账号数据分别审计；产品资料/关注/私信入口仍待下一批。
