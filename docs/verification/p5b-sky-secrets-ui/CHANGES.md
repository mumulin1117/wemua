# P5-B 文件与职责

- h5/src/components/SkySecretsPage.vue：同一Vue容器承接主页、免费/收费选卡、选中确认、额外消费预览、不足、已存揭晓恢复、结果、收藏筛选、角色详情、规则和头像选择。没有每张设计各建一套业务。
- h5/src/components/SkyCard.vue、h5/src/assets/SkyCardBase.svg / SkyDeckBase.svg：使用原始独立SVG图层，保留品牌路径、轮廓和渐变；只分离说明文字为英泰HTML。原始卡组变换保留，不用CSS重画卡组。
- h5/src/styles/sky-secrets.css：按375×812逻辑标注还原；单独安全区导航、内部纵向滚动、44点触摸范围和可辨识焦点。失败反馈占真实空间，避免遮住重试动作。
- h5/src/business/characters.ts：统一七角色的头像/身体资源映射与使用资格。隐藏角色不再退化成Cloud；四starter与抽卡资格分开。
- h5/src/business/skySecrets.ts：增加明确角色使用校验；结果DTO衍生首次发现/当时数量，查看NEW或后续重复不改旧结果含义。
- h5/src/business/runtime.ts / connections.ts、h5/src/services/state.ts：同一Vue业务服务接characters.use，当前资料、公开资料、动态/回复、房间与私信头像同步。补正Sunny/Rain动态小角色曾退回Cloud的显示；不改历史天气。
- h5/src/business/rules.ts：新增合法稳定路由；h5/src/components/MainApp.vue：接同一组件与来源栈/滚动恢复，替换时消除重复Sky主页。
- h5/src/components/MainPage.vue：接广场Sky Secrets、Me收藏及头像入口；资料编辑其他字段仍后续。
- h5/src/locales/en.json / th.json：实际英泰文案及错误/恢复/未开放说明；入口仍仅Settings。
- h5/resources/local-images.json、h5/src/generated/assets.json、h5/public/images与同步H5：注册原始角色、Back/Coin及三角色组合切图；无设计CDN或开发机路径。最终文件数见产物审计。
- h5/tests/sky-secrets-business.spec.ts、sky-secrets-ui.spec.ts：角色使用与结果不变性、英泰四宽、失败重试/未知回执、冷恢复、指针取消、收费夹具、锁定/失效ID、过日报价与收费预览恢复。
- h5/tests/fixtures/generate-sky-secrets-ui.mjs、sky-secrets-runtime-probe.ts、generate-sky-secrets-probe.mjs、platform.json：H5拥有本轮所有业务/平台夹具和英泰AX标签；原生只读夹具执行平台断言。20 Coins只在临时文件/浏览器替身中显式测试，不是StoreKit。
- WemuanoneBed/WemuaStoreTests/WemuaStoreTests.swift：当前生产Vue真实WK视口/原始素材渲染测试，复用现有完整性测试；本批无生产Swift/NativeStore/Bridge新增。
- WemuanoneBed/WemuaAuthUITests/WemuaH5UITests.swift：64取消/Reduce Motion、65实际一次免费抽取及A/B、66只读复核、67已认证QA冷启动只读。没有重复发放或直接恢复JSON。
- h5/scripts/verify-sky-secrets-ui.py：只读审计主文件允许差异、旧备份/媒体/回执、其他账号、安装包与产物；不恢复、重置或注入实际余额。

主计划、契约、清单和本目录记录区分业务、真实触摸、渲染及素材精度，完整P5/H4/P4/H3/H2仍不标完成。
