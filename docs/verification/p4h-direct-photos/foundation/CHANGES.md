# 本批文件与职责

- `h5/src/business/directPhotos.ts`：私信照片候选、真实证明、明确发送、幂等/失败/取消及独立文字草稿。
- `h5/src/business/directMessages.ts`：兼容原无kind文字、单图消息与可选私有候选校验、安全DTO和共享会话资格。旧文本不迁移重写。
- `h5/src/business/runtime.ts`：同一Vue服务编排已有media.inspect/cancel，拒绝caller proof；不增加Bridge方法。
- `h5/src/business/roomPhotos.ts`：复用单图proof校验，并防止借用现有私信照片操作ID；原房间单图语义不变。
- `h5/src/data/ownership-schema-v1.json`：唯一归属清单清理删除参与者会话的私有photoSelections，Native通用删除器不复制业务清单。
- `WemuanoneBed/WemuanoneBed/NativeStore.swift`：参与者文件读取白名单、真实JPEG/发送者所有权、不可变共享行，以及私有operation的GC保留；未增加新通信方案或原生发布业务。
- `h5/src/components/DirectChatPage.vue`、`MainPage.vue`：有效照片DTO的现有英泰Photo类型回退与摘要，避免空白；不把该回退称照片气泡/查看器已实现，附件入口继续明确未开放。
- `h5/tests/direct-photos-business.spec.ts`：11项新业务测试；`direct-ui.spec.ts`增加独立照片类型回退/摘要补验；最终749全量与该独立1项补验分开记录。
- `h5/tests/fixtures/direct-photos.json`、`direct-photo-runtime-probe.ts`、`generate-direct-photo-probe.mjs`及platform.json：所有新增测试ID/消息模板/当前Vue探针由H5拥有，不进生产H5；`generate-direct-probe.mjs`重新生成既有当前Vue往返夹具。
- `WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift`：8项新边界测试，全部使用临时Store。真实JPEG与生产资源origin读取分项，未调用真实Photos/Camera权限。
- `h5/scripts/verify-direct-photo-qa.py`：只读核对两台专用QA全部保护文件逐字节保持、原计数与普通Release安装产物，不输出凭证或恢复/重写旧数据。
- h5/dist和iOS H5目录：正式构建及sync:ios；计划/契约/86稿清单只更新本批依赖进度。

认证未修改。实际App的4/6账号、19/19房间消息、各4条既有私信、原JSON/备份/媒体/回执全部逐字节保持；本批不创建实际私信照片或候选，测试只写临时Store。英语/泰语沿原locales来源，语言入口仍Settings。

原生仅增加必要的文件保留与访问保护，不将搜索、推荐、聊天发送等业务迁回Swift；唯一wemua handler仍17项，JSON/schema1不变。系统麦克风/相册/相机、Max键盘和精确视觉缺口沿前批记录保留。
