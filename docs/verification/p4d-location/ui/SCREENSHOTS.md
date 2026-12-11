# P4-D 位置页面截图索引

36张成功实际流程截图，另2张普通生产启动截图。SE为375×667逻辑点/iOS17.5（2x）；Max为440×956/iOS26.5（3x）。原图L49/L50为750×1624，对应375×812；原生图按真实安全区适配，不能按整页同高直接宣称像素一致。375×812 Web夹具图仅用于可比布局，不替代真实地图/定位证据。

## SE A：系统拒绝、选点、候选与冷恢复

- [LUI05-same-saved-point-after-cold-start.png](se-A/LUI05-same-saved-point-after-cold-start.png)
- [LUI04-before-first-join-confirmation.png](se-A/LUI04-before-first-join-confirmation.png)
- [LUI03-selected-real-map-point.png](se-A/LUI03-selected-real-map-point.png)
- [LUI02-denied-no-selected-location.png](se-A/LUI02-denied-no-selected-location.png)
- [LUI01-actual-system-location-permission.png](se-A/LUI01-actual-system-location-permission.png)

## SE B：确认发送、冷启动与另一账号只读

- [LUI08-other-account-reads-public-point-only.png](se-B/LUI08-other-account-reads-public-point-only.png)
- [LUI07-read-only-map-after-cold-start.png](se-B/LUI07-read-only-map-after-cold-start.png)
- [LUI06-location-card-only-after-save.png](se-B/LUI06-location-card-only-after-save.png)

## SE C：Release英泰搜索与完整按键

- [LUI10-real-query-empty-TH.png](se-C/LUI10-real-query-empty-TH.png)
- [LUI09-search-keyboard-TH.png](se-C/LUI09-search-keyboard-TH.png)
- [LUI10-real-query-empty-EN.png](se-C/LUI10-real-query-empty-EN.png)
- [LUI09-search-keyboard-EN.png](se-C/LUI09-search-keyboard-EN.png)

## SE D：Release英泰摘要、卡片与只读地图

- [LUI13-read-only-map-TH.png](se-D/LUI13-read-only-map-TH.png)
- [LUI12-existing-location-card-TH.png](se-D/LUI12-existing-location-card-TH.png)
- [LUI11-real-inbox-location-summary-TH.png](se-D/LUI11-real-inbox-location-summary-TH.png)
- [LUI13-read-only-map-EN.png](se-D/LUI13-read-only-map-EN.png)
- [LUI12-existing-location-card-EN.png](se-D/LUI12-existing-location-card-EN.png)
- [LUI11-real-inbox-location-summary-EN.png](se-D/LUI11-real-inbox-location-summary-EN.png)

## Max A：系统拒绝、重载、选点与冷恢复

- [LUI05-same-saved-point-after-cold-start.png](max-A/LUI05-same-saved-point-after-cold-start.png)
- [LUI04-before-first-join-confirmation.png](max-A/LUI04-before-first-join-confirmation.png)
- [LUI03-selected-real-map-point.png](max-A/LUI03-selected-real-map-point.png)
- [LUI02-denied-no-selected-location.png](max-A/LUI02-denied-no-selected-location.png)
- [LUI01-actual-system-location-permission.png](max-A/LUI01-actual-system-location-permission.png)

## Max B：Release确认发送与另一账号只读

- [LUI08-other-account-reads-public-point-only.png](max-B/LUI08-other-account-reads-public-point-only.png)
- [LUI07-read-only-map-after-cold-start.png](max-B/LUI07-read-only-map-after-cold-start.png)
- [LUI06-location-card-only-after-save.png](max-B/LUI06-location-card-only-after-save.png)

## Max C/D：Release英泰输入、摘要及地图

- [LUI10-real-query-empty-TH.png](max-CD/LUI10-real-query-empty-TH.png)
- [LUI09-search-keyboard-TH.png](max-CD/LUI09-search-keyboard-TH.png)
- [LUI10-real-query-empty-EN.png](max-CD/LUI10-real-query-empty-EN.png)
- [LUI09-search-keyboard-EN.png](max-CD/LUI09-search-keyboard-EN.png)
- [LUI13-read-only-map-TH.png](max-CD/LUI13-read-only-map-TH.png)
- [LUI12-existing-location-card-TH.png](max-CD/LUI12-existing-location-card-TH.png)
- [LUI11-real-inbox-location-summary-TH.png](max-CD/LUI11-real-inbox-location-summary-TH.png)
- [LUI13-read-only-map-EN.png](max-CD/LUI13-read-only-map-EN.png)
- [LUI12-existing-location-card-EN.png](max-CD/LUI12-existing-location-card-EN.png)
- [LUI11-real-inbox-location-summary-EN.png](max-CD/LUI11-real-inbox-location-summary-EN.png)

## 最终普通生产包启动

- [SE普通生产启动](se-production-welcome.png)
- [Max普通生产启动](max-production-welcome.png)

## 原图、Web及失败批次

- [L49原图](../design/L49.png)、[L50原图](../design/L50.png)、[L51原图](../design/L51.png)。
- [Web四宽/英泰与短视口目录](web/)，含375×812可比布局与long-thai-place-320.png；原图不同地理示例不做假城市像素对齐。
- first-se/first-max、max-map-retry-failed、max-float-boundary-failed等失败批次及原始日志保留。
- map-cancelled-during-permission-se.png为失败现场，不混作最终绿色结果。
