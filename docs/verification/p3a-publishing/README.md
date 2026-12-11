# P3-A 发布证据

主说明：[WEMUA_P3A_PUBLISHING_VERIFICATION.md](../../WEMUA_P3A_PUBLISHING_VERIFICATION.md)。仅文字/话题/二选项投票及主草稿，不标整个P3完成。

- `lanhu-annotations.txt`：本轮重新获取的六稿回退标注；完整Schema权限失败保留。
- `L57/L58/L60/L61/L76/L81.png`：按原始imageID取得并人工查看的蓝湖原图。
- `lanhu-slices.json` / `asset-intake.json`：切图尺寸、层级和本地资源映射，保留原始来源供审计；不是生产远程资源。
- `web/compare-*`：375×812、44/34安全区、英语可比状态；`web/320/375/390/430-*`：英泰及键盘/失败状态。
- `build.log` / `sync-ios.log` / `ios-build.log` / `ios-release-build.log`：生产构建、资源审计、同步和原生Debug/Release编译。
- `web-regression/results.json`：稳定产物的337项通过；其后布局/焦点/排序修正另见最终批次，不以旧hash冒充最终产物。
- `web-publishing/results.json`：中间42项发布+详情专项通过，与全量重叠，不累加为独立用例。
- `se-*.log` / `max-*.log`：实际专用WKWebView操作，保留失败与重跑；最终总结只引用通过的最终批次。
- 原始 `.xcresult` 路径、包/源码hash和数据保留结果在最终 `results.json` 记录。

每项构建、交互和视觉分别判断；系统ReduceMotion读取值1不替代在该设置下操作流程。QA原始沙盒只存/tmp，不复制凭证进仓库。

## 最终结果

完整WebKit339/339，末次专项43/43（重叠，不累加）；SE 11/11（含平台9项与UI2项），Pro Max UI2/2。最终36张实际截图、114文件五份产物hash一致、原有账号与业务数据保留，详见results.json。照片/录音及原始视觉参数缺口继续保留，不标完整H2/P3完成。
