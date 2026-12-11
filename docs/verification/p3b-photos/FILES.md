# P3-B 文件及用途

- Vue业务、媒体服务、schema1兼容及资源策略：照片参数、互斥/顺序/草稿/提交/校验。
- Vue组件/样式：系统入口编排、真实图片、失败重试、预览、排序、空白正文和触摸布局。
- 原生四个能力/存储文件：系统选择器与相机、规范图片、受保护媒体、所有权/会话和现有scheme。
- Info及英泰资源：相机真实用途；不把未实施视频描述为权限用途。
- 测试：低层平台与生产BusinessRuntime分开，全部场景数据来自h5/tests。

- [h5/src/business/photoPolicy.ts](../../../h5/src/business/photoPolicy.ts)
- [h5/src/business/models.ts](../../../h5/src/business/models.ts)
- [h5/src/business/publishing.ts](../../../h5/src/business/publishing.ts)
- [h5/src/business/runtime.ts](../../../h5/src/business/runtime.ts)
- [h5/src/services/photos.ts](../../../h5/src/services/photos.ts)
- [h5/src/services/bridge.ts](../../../h5/src/services/bridge.ts)
- [h5/src/services/state.ts](../../../h5/src/services/state.ts)
- [h5/src/components/ComposePage.vue](../../../h5/src/components/ComposePage.vue)
- [h5/src/components/MomentCard.vue](../../../h5/src/components/MomentCard.vue)
- [h5/src/components/MainPage.vue](../../../h5/src/components/MainPage.vue)
- [h5/src/components/PhotoImage.vue](../../../h5/src/components/PhotoImage.vue)
- [h5/src/components/PhotoViewer.vue](../../../h5/src/components/PhotoViewer.vue)
- [h5/src/styles/publishing.css](../../../h5/src/styles/publishing.css)
- [h5/src/locales/en.json](../../../h5/src/locales/en.json)
- [h5/src/locales/th.json](../../../h5/src/locales/th.json)
- [WemuanoneBed/WemuanoneBed/NativeMediaFiles.swift](../../../WemuanoneBed/WemuanoneBed/NativeMediaFiles.swift)
- [WemuanoneBed/WemuanoneBed/NativeStore.swift](../../../WemuanoneBed/WemuanoneBed/NativeStore.swift)
- [WemuanoneBed/WemuanoneBed/PhotoPickerCoordinator.swift](../../../WemuanoneBed/WemuanoneBed/PhotoPickerCoordinator.swift)
- [WemuanoneBed/WemuanoneBed/H5ContainerController.swift](../../../WemuanoneBed/WemuanoneBed/H5ContainerController.swift)
- [WemuanoneBed/WemuanoneBed/Info.plist](../../../WemuanoneBed/WemuanoneBed/Info.plist)
- [WemuanoneBed/WemuanoneBed/en.lproj/InfoPlist.strings](../../../WemuanoneBed/WemuanoneBed/en.lproj/InfoPlist.strings)
- [WemuanoneBed/WemuanoneBed/th.lproj/InfoPlist.strings](../../../WemuanoneBed/WemuanoneBed/th.lproj/InfoPlist.strings)
- [WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift](../../../WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift)
- [WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift](../../../WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift)
- [h5/tests/photos-business.spec.ts](../../../h5/tests/photos-business.spec.ts)
- [h5/tests/photo-fixture.ts](../../../h5/tests/photo-fixture.ts)
- [h5/tests/photos-ui.spec.ts](../../../h5/tests/photos-ui.spec.ts)
- [h5/tests/fixtures/platform.json](../../../h5/tests/fixtures/platform.json)

另有本地PublishPhotoRemove.imageset及资源管线生成的H5图片/manifest、AGENTS/契约/routes/计划/清单和本阶段报告。源码hash为归档时点；后续阶段新增能力时保留此批证据。
