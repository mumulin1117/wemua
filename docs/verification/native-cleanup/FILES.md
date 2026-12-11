# 清理文件与用途

删除的30个文件、原始行数/hash及工程外备份见 [removal-manifest.json](removal-manifest.json)。未重置或修改 Git 索引；已有工作区修改继续保留。

## 原生与工程

- [SceneDelegate.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/SceneDelegate.swift)：默认 H5，删除原生路由、注册协调器和四栈引用，保留安全读取失败及重试。
- [AppDelegate.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/AppDelegate.swift)：移除无行为的模板回调，保留 Scene 配置。
- [H5ContainerController.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/H5ContainerController.swift)：保留单一 Bridge、WebView 与键盘能力；分离壳背景色，WebKit 生命周期清理回到 MainActor。
- [RegistrationModels.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/RegistrationModels.swift)：承接原主题中的稳定角色→头像素材映射，无 UIKit 依赖。
- [CommunityModels.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/CommunityModels.swift)、[H5Models.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed/H5Models.swift)：调用模型中的相同映射，保留真实作者、当前账号及 DTO 边界。
- [project.pbxproj](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed.xcodeproj/project.pbxproj)：移除旧 UI 测试文件的 Sources/文件组引用，改为新 H5 测试源文件。原生业务文件属于同步根组，删除后不再编译。
- [WemuaH5.xcscheme](/Users/linqian/Documents/wemua/WemuanoneBed/WemuanoneBed.xcodeproj/xcshareddata/xcschemes/WemuaH5.xcscheme)：移除不再需要的 H5 启动参数，作为普通 Scheme 的兼容入口保留。

## 测试与脚本

- [WemuaH5UITests.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift)：从旧混合文件迁出两条 H5 场景，不使用特性参数；使用真实中心点点击和空白边距滚动。
- [WemuaStoreTests.swift](/Users/linqian/Documents/wemua/WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift)：替换已删除原生控件的几何/字体专用断言，保留存储/兼容/账号隔离覆盖，新增包内 SHA、DTO、真实资源与原子天气失败重试检查。
- [verify-wemua-h5.sh](/Users/linqian/Documents/wemua/scripts/verify-wemua-h5.sh)：增加本轮两台专用 QA 设备白名单；不允许任意用户设备进入 fresh 清理流程。
- 已删除的10个旧 QA 脚本只针对已移除的 UIKit 测试；当前统一使用上述 H5 脚本。

## 当前规范和文档

- [AGENTS.md](/Users/linqian/Documents/wemua/AGENTS.md)：登记用户明确的默认切换与删除授权，更新当前技术要求。
- [h5/README.md](/Users/linqian/Documents/wemua/h5/README.md)：普通启动、遗留数据兼容及当前测试说明。
- [迁移计划](/Users/linqian/Documents/wemua/docs/WEMUA_H5_MIGRATION_PLAN.md)、[原迁移验收](/Users/linqian/Documents/wemua/docs/WEMUA_H5_MIGRATION_VERIFICATION.md)：区分旧批次与本次明确切换，保留未完成项。
- [业务流程](/Users/linqian/Documents/wemua/docs/WEMUA_APP_FLOW.md)、[业务规则](/Users/linqian/Documents/wemua/docs/WEMUA_PRODUCT_RULES.md)：补充当前入口，历史规则和数据边界不变。
- [设计清单](/Users/linqian/Documents/wemua/docs/lanhu-design-inventory.json)、[Bridge 契约](/Users/linqian/Documents/wemua/docs/h5-migration/contracts.json)：记录当前默认 H5、原生页面移除和旧导航兼容，既有业务方法不变。
- [清理记录](/Users/linqian/Documents/wemua/docs/WEMUA_NATIVE_CLEANUP.md)及本目录 results、summary、hash、截图：当前构建、交互和视觉证据。

## 保留且未更改的关键依赖

WemuaStore.swift 与101个前端生产文件的 SHA-256 均和上一通过批次一致。业务文件名/schema、稳定 ID、账号凭证、素材/字体原件、LaunchScreen、题库及 IAP 配置保留。没有删除项目资源来源来节省目录体积。
