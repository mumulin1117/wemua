# P4-D 探针截图（不是产品UI验收）

同日新增的生产Bridge地图实际WK图：[SE](foundation/se/Location-boundary-actual-WK-bridge-map-not-product.png)、[Max](foundation/max/Location-boundary-actual-WK-bridge-map-not-product.png)。对应[系统依赖验收](foundation/README.md)，仍是明确标识的临时诊断页，不是L50产品页面；下方为前一直接图像探针。

2026-11-13，所有文件直接导出实际XCTest附件。QA坐标不代表设备定位；黑底标题页是临时诊断页，未进入生产H5。未用这些图替代蓝湖组件。

- SE/iOS17.5：Alpha[实际MapKit](platform/se/map-alpha-actual-MapKit.png)、[实际WK](platform/se/map-alpha-actual-WK-probe-not-product-page.png)；Beta[实际MapKit](platform/se/map-beta-actual-MapKit.png)、[实际WK](platform/se/map-beta-actual-WK-probe-not-product-page.png)。
- Max/iOS26.5/440pt：Alpha[实际MapKit](platform/max/map-alpha-actual-MapKit.png)、[实际WK](platform/max/map-alpha-actual-WK-probe-not-product-page.png)；Beta[实际MapKit](platform/max/map-beta-actual-MapKit.png)、[实际WK](platform/max/map-beta-actual-WK-probe-not-product-page.png)。
- 未通过视觉门槛的SE首批：[Alpha](platform/se-first/map-alpha-WK-first.png)、[Beta空白](platform/se-first/map-beta-WK-blank-before-paint-gate.png)。断言曾通过，不能计为显示通过，原因与补充位图门槛见[探针报告](PLATFORM_PROBE.md)。
- 已复查的蓝湖参考：[L49](design/L49.png)、[L50](design/L50.png)、[L51](design/L51.png)。当前没有产品位置页面，不制作误导的整页像素差异结论；仅检查原始标记/光环和SDK投影锚点关系。

各附件原导出名与时间：SE[attachments](platform/se/attachments.json)、Max[attachments](platform/max/attachments.json)。四张最终WK图均已逐张查看，地图/原始标记可见；精确图层、动态底图样式、字体与系统标签语言仍须产品批次核对。
