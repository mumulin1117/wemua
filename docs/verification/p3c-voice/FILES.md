# 本批文件及用途

## 新增平台验证

- [WemuaStoreTests.swift](../../../WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift)：新增真实WKWebView本地AAC播放探针，复用生产资源handler；原14项平台测试保持。
- [platform.json](../../../h5/tests/fixtures/platform.json)：新增测试专用AAC字节/来源及HTML场景，仍由H5拥有测试数据，只进测试Target。
- [audio-probe.html](../../../h5/tests/fixtures/audio-probe.html)：可读的直接/Blob播放、暂停、跳转、结束及清理探针。
- [generate-audio-probe.py](../../../h5/tests/fixtures/generate-audio-probe.py)：在macOS使用afconvert重新生成测试音频和JSON负载，本批只检查脚本语法，既有fixture已实测。

## 计划与证据

- [照片报告](../../WEMUA_P3B_PHOTOS_VERIFICATION.md)、[照片证据目录](../p3b-photos/README.md)：归档现有359项WebKit、14项平台与双机Release通过结果、截图、源码指纹和真实媒体数据对照；实体相机和完整阶段保留门槛。
- [H5迁移计划](../../WEMUA_H5_MIGRATION_PLAN.md)：纠正H3仍未实施的过时描述，登记P3-B分项状态和P3-C当前执行位置。
- [业务流程](../../WEMUA_APP_FLOW.md)：补照片交接及下一录音子项，不重排既定业务顺序。
- [contracts.json](../../h5-migration/contracts.json)：照片验收状态更新；录音仅前置通过，不新增未实现Bridge方法。
- [routes.json](../../h5-migration/routes.json)：将已完成的P3-A容器从过时未实施状态改为有证据的实现，标记录音稿已复核但未实现。
- [设计清单](../../lanhu-design-inventory.json)：登记照片分项与五张录音前置核对、八份素材和未完成门槛。
- [录音记录](README.md)、[机器结果](audio-transport-results.json)、[资源排除证明](resource-exclusion-proof.json)：记录当前测试范围和限制，生产业务JSON未改；原图/标注/切图与失败原始记录不覆盖。

本批生产Vue/Swift业务源码、权限、存储schema和原生Bridge未改；H5生产构建/sync仅验证115个既有文件保持字节一致。后续采集、受保护音频、变声与完整UI另实施。

## 本次音频基础层追加

- [NativeMediaFiles.swift](../../../WemuanoneBed/WemuanoneBed/NativeMediaFiles.swift)：向后兼容的JPEG/AAC元数据、实际AAC解码准备、原子保存/回滚、保护读取/释放及GC。
- [NativeStore.swift](../../../WemuanoneBed/WemuanoneBed/NativeStore.swift)：音频引用及所选公开资源访问，私有原音DTO保护，保留异常业务结构供既有校验处理。
- [H5ContainerController.swift](../../../WemuanoneBed/WemuanoneBed/H5ContainerController.swift)：同一个scheme handler扩展严格UUID.m4a与类型绑定，不新增播放器或通信方式。
- [audio-probe.js](../../../h5/tests/fixtures/audio-probe.js)：从HTML分离外部脚本，支持真实受保护路径并加载生产CSP；platform.json和生成脚本同步保留测试数据。
- 原平台测试新增4项，最终19项双机通过；原生测试/fixture仍由H5测试数据拥有。AGENTS、契约、迁移计划及清单补充已实施/未实施边界。
- [MEDIA_FOUNDATION.md](MEDIA_FOUNDATION.md)、[机器结果](media-foundation-results.json)、[回归截图](MEDIA_SCREENSHOTS.md)：当前源码指纹、构建、平台、WebKit、双机UI与数据证据；旧探针记录保留历史。

前文“本批生产源码未改”仅适用于此前播放探针批次；本次确已修改上述3个原生生产文件，未改Vue业务/页面或存储schema。
