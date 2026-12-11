# 本轮修改文件

以下路径相对项目根目录。工作区原有 staged/untracked 内容未重置、暂存或提交。

- `h5/src/services/rooms.ts`：Vue 搜索规范化/匹配、查询长度边界、推荐过滤和排序。
- `h5/src/services/room-case-fold.json`：64 个原 Foundation 规则的大小写折叠例外。
- `h5/src/components/RoomsPage.vue`：使用 Vue 计算结果，保留目录加载/失败/取消/重试。
- `h5/src/services/state.ts`：新增安全元数据类型和当前账号兴趣字段，删除不再使用的通用 read 包装。
- `h5/src/services/bridge.ts`：清除已经退役的搜索/推荐消息分类。
- `h5/src/composables/task.ts`：读取取消反馈与旧任务清理隔离，保留业务写入对账语义。
- `h5/src/generated/en.json`、`th.json`：由现有本地语言源生成取消说明。
- `WemuanoneBed/WemuanoneBed/H5Models.swift`：最小 DTO 补充及目录读取契约，删除两个原生计算入口。
- `WemuanoneBed/WemuanoneBed/RoomModels.swift`：删除原生搜索计算，保留目录模型/校验/原有存储兼容。
- `WemuanoneBed/WemuanoneBed/MindTestModels.swift`：删除原生推荐计算和已无调用的结果标签映射，保留计分/正式完成校验。
- `WemuanoneBed/WemuanoneBed/WemuaStore.swift`：推荐读取改为返回校验后的元数据，不负责排序。
- `WemuanoneBed/WemuanoneBed/en.lproj/Localizable.strings`、`th.lproj/Localizable.strings`：双语读取取消说明，沿用当前语言生成来源。
- `h5/tests/rooms.spec.ts`：独立 Swift 期望值对照、Vue 页面/失败/取消/查询上限测试。
- `h5/tests/layout.spec.ts`：移除伪原生搜索/推荐结果替身，使用真实可匹配文本与元数据。
- `WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift`：把已迁移计算测试移到 H5，补充元数据/兴趣安全归属和旧方法关闭检查。
- `WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift`：真实搜索/恢复/换账号流程；等待退出弹层与持久化完成后的欢迎页，防止下一测试提前杀进程。
- `WemuanoneBed/WemuanoneBed/H5/`：生成的 Vue 生产产物、入口与 hash 清单；不手动编辑。
- `AGENTS.md`、`h5/README.md`、`docs/WEMUA_APP_FLOW.md`、`docs/WEMUA_H5_MIGRATION_PLAN.md`、`docs/h5-migration/contracts.json`、`docs/lanhu-design-inventory.json`：职责、契约、已完成子项与未完成门槛。
- `docs/WEMUA_VUE_ROOMS_MIGRATION.md` 及当前目录：范围、旧结果、蓝湖来源、构建/测试结果、截图和检查证据。

未改 Xcode 工程配置、签名、Bundle ID、iOS 最低版本、发布/通信/支付配置、页面样式或本地素材。四个相关生产 Swift 文件共从 774 行减少至 752 行；这是删除原生纯计算及调用后的行数变化，不代表所有原生业务已迁走。
