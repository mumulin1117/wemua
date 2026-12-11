# 本批修改文件

- `h5/src/business/roomLocations.ts`：唯一位置业务规则服务，候选、严格公共数据、替换/幂等/加入/发送/丢弃。
- `models.ts`、`roomChat.ts`、`runtime.ts`：可选数据模型、校验/消息snapshot及私有当前账号投影；`services/state.ts`：对应Vue DTO类型。
- `roomPhotos.ts`、`roomExpressions.ts`及roomChat文字分支：禁止占用待发位置ID，不改变独立草稿/候选语义。
- `h5/src/locales/en.json/th.json`：五个位置业务文案键；无新语言入口。
- `WemuanoneBed/WemuanoneBed/NativeStore.swift`：公开字段类型/白名单和原未知字段保护；无原生位置发布/校验业务。
- `h5/tests/room-locations-business.spec.ts`：10个业务场景；`fixtures/room-location.json`、`location-runtime-probe.ts`、`generate-room-location-probe.mjs`、`platform.json`：合成QA数据及当前业务服务的临时IIFE。
- `WemuaStoreTests.swift`：5项平台/真实Bridge落盘往返与主文件/备份删除检查，仅测试临时Store。
- H5产物按生产构建同步；规则、契约、清单、计划和本目录更新分项进度，普通产品入口仍未开放。

无新增生产Swift文件、Bridge方法、Native业务Models、Web库、后台接口、动画资源或页面样式；仍17项Bridge/schema1。原有未提交工作未重置、暂存或自动提交。
