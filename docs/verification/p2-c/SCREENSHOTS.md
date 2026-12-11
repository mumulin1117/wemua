# P2-C 截图与蓝湖对照

已保留 150 张实际模拟器截图；物理截图完整保留，不在 App 中使用整页设计图。

SE：375×667 / iOS 17.5；Pro Max：440×956 / iOS 26.5。比较图按实际逻辑 pt 归一，去掉系统安全区后对齐内容原点，保留字号；宽屏和可视高度差异明确标出，不使用缩略图布局，也不声明像素还原百分比。

## 主要可比状态

- L70 无历史结果的默认列表：[SE](se/screenshots/M40-final-default-list.png) / [Pro Max](max/screenshots/M40-final-default-list.png)。
- L55 第一题已选 A：[SE](se/screenshots/M42-final-default-question-selected.png) / [Pro Max](max/screenshots/M42-final-default-question-selected.png)。
- L54 已保存的 L 结果：[SE](se/screenshots/M33-final-result-english.png) / [Pro Max](max/screenshots/M33-final-result-english.png)。
- 非空推荐列表，真实 roomID / 人数：[SE](se/screenshots/M34-final-recommendations-english.png) / [Pro Max](max/screenshots/M34-final-recommendations-english.png)。
- 泰语列表与旧结果/继续入口：[SE](se/screenshots/M35-final-list-thai.png) / [Pro Max](max/screenshots/M35-final-list-thai.png)。
- 泰语答题与选中状态：[SE](se/screenshots/M36-final-question-thai.png) / [Pro Max](max/screenshots/M36-final-question-thai.png)。
- 泰语私人结果：[SE](se/screenshots/M37-final-result-thai.png) / [Pro Max](max/screenshots/M37-final-result-thai.png)。
- 泰语非空推荐：[SE](se/screenshots/M38-final-recommendations-thai.png) / [Pro Max](max/screenshots/M38-final-recommendations-thai.png)。

## 原稿对照

- [L70 / se 可比安全区](comparisons/L70-se-safe-content.png)。
- [L55 / se 可比安全区](comparisons/L55-se-safe-content.png)。
- [L54 / se 可比安全区](comparisons/L54-se-safe-content.png)。
- [L45 共用目录卡片 / se](comparisons/L45-se-reused-cards.png)：核对卡片、字体与素材；推荐页没有搜索输入框，实际标题、人数与原稿示例有意不同。
- [L70 / max 可比安全区](comparisons/L70-max-safe-content.png)。
- [L55 / max 可比安全区](comparisons/L55-max-safe-content.png)。
- [L54 / max 可比安全区](comparisons/L54-max-safe-content.png)。
- [L45 共用目录卡片 / max](comparisons/L45-max-reused-cards.png)：核对卡片、字体与素材；推荐页没有搜索输入框，实际标题、人数与原稿示例有意不同。

## 业务状态证据

- 中途冷启动恢复：[SE](se/screenshots/M04-question-cold-resumed.png) / [Pro Max](max/screenshots/M04-question-cold-resumed.png)。
- 推荐房间冷启动及返回：[SE](se/screenshots/M08-recommended-room-cold-restored.png) / [Pro Max](max/screenshots/M08-recommended-room-cold-restored.png)。
- 两维平局：[SE](se/screenshots/M11-two-way-tie.png) / [Pro Max](max/screenshots/M11-two-way-tie.png)。
- 四维平局：[SE](se/screenshots/M12-four-way-tie.png) / [Pro Max](max/screenshots/M12-four-way-tie.png)。
- 取消重测：[SE](se/screenshots/M13a-restart-cancel-list.png) / [Pro Max](max/screenshots/M13a-restart-cancel-list.png)。
- 新作答期间保留旧结果：[SE](se/screenshots/M13-old-result-during-new-attempt.png) / [Pro Max](max/screenshots/M13-old-result-during-new-attempt.png)。
- 真实写入失败保留答案：[SE](se/screenshots/M14-complete-write-failed-answers-kept.png) / [Pro Max](max/screenshots/M14-complete-write-failed-answers-kept.png)。
- 恢复写权限后重试完成：[SE](se/screenshots/M15-complete-retry-once.png) / [Pro Max](max/screenshots/M15-complete-retry-once.png)。
- 无匹配：[SE](se/screenshots/M21-no-matches.png) / [Pro Max](max/screenshots/M21-no-matches.png)。
- 实际全部目录：[SE](se/screenshots/M22-browse-all-actual-directory.png) / [Pro Max](max/screenshots/M22-browse-all-actual-directory.png)。
- 推荐元数据失败：[SE](se/screenshots/M23-metadata-read-failure.png) / [Pro Max](max/screenshots/M23-metadata-read-failure.png)。
- 实际房间目录失败：[SE](se/screenshots/M23-recommendation-read-failure.png) / [Pro Max](max/screenshots/M23-recommendation-read-failure.png)。
- 失效房间 ID：[SE](se/screenshots/M24-invalid-recommended-room.png) / [Pro Max](max/screenshots/M24-invalid-recommended-room.png)。
- 失效测试 ID：[SE](se/screenshots/M25-invalid-test-returnable.png) / [Pro Max](max/screenshots/M25-invalid-test-returnable.png)。
- 系统实际打开 Reduce Motion：[SE](se/screenshots/M26-system-reduce-motion-on.png) / [Pro Max](max/screenshots/M26-system-reduce-motion-on.png)。
- 五轮快速进入与返回：[SE](se/screenshots/M39-rapid-navigation-stack-stable.png) / [Pro Max](max/screenshots/M39-rapid-navigation-stack-stable.png)。

全部截图及来源测试用例、批次、SHA256 见 [screenshots.json](screenshots.json)。原始设计与回退标注见 [references](references/)。截图差异以验收报告为准，L54 缺失金色图标不能被认定为精确还原。
