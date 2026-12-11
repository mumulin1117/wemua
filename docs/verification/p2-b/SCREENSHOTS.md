# P2-B 截图与蓝湖对应

SE：375×667pt / iOS 17.5；17 Pro Max：440×956pt / iOS 26.5。以原生安全区比较，素材和字号按逻辑 pt 核对，不将系统状态栏、实际数据差异或长泰语自适应计算成像素还原率。

最终外观优先看 C01–C10；B01–B11 为最后目录/搜索闭环批次；B12–B19 和 M/R 为完整业务批次。各图来源及用例见 screenshots.json，业务批次早于最后行高/简介宽度/间距及测试命中位置修正，未宣称所有场景在同一二进制全量重跑。

设计对应：C01/C02、B01 → L11；C03/C08、B03/B12 → L56；C05、B04 → L46；C06/C09、B05/B08/B13 → L45；C07/B09 → L44；C04/C10、B02/B06/B10/B14 → L53 本轮只读范围。B07 返回恢复，B11 来源隔离，B15/B16 A/B，B17–B19 失败重试及失效路由。M01–M14 / R01–R04 为 P2-A 及认证回归。

native-keyboard 为 simctl 原生合成截图，补足 XCUITest 键盘截图可能不完整的情况。系统键盘颜色、候选词、状态栏和安全区依设备/OS，不伪造设计系统控件。

## SE

- [B01-home-room-native-cards](se/screenshots/B01-home-room-native-cards.png) — `se-visual-final`
- [B02-room-basic-info](se/screenshots/B02-room-basic-info.png) — `se-visual-final`
- [B03-home-group-native-cards](se/screenshots/B03-home-group-native-cards.png) — `se-visual-final`
- [B04-search-initial-keyboard](se/screenshots/B04-search-initial-keyboard.png) — `se-visual-final`
- [B05-search-recommended-results](se/screenshots/B05-search-recommended-results.png) — `se-visual-final`
- [B06-room-cold-restored](se/screenshots/B06-room-cold-restored.png) — `se-visual-final`
- [B07-search-return-restored](se/screenshots/B07-search-return-restored.png) — `se-visual-final`
- [B08-case-and-trim-match](se/screenshots/B08-case-and-trim-match.png) — `se-visual-final`
- [B09-search-no-result](se/screenshots/B09-search-no-result.png) — `se-visual-final`
- [B10-search-group-same-directory](se/screenshots/B10-search-group-same-directory.png) — `se-visual-final`
- [B11-origin-specific-search-restored](se/screenshots/B11-origin-specific-search-restored.png) — `se-visual-final`
- [B12-thai-home-long-group](se/screenshots/B12-thai-home-long-group.png) — `se-final`
- [B13-thai-topic-match](se/screenshots/B13-thai-topic-match.png) — `se-final`
- [B14-thai-room-info](se/screenshots/B14-thai-room-info.png) — `se-final`
- [B15-account-b-isolated](se/screenshots/B15-account-b-isolated.png) — `se-final`
- [B16-account-a-preserved](se/screenshots/B16-account-a-preserved.png) — `se-final`
- [B17-load-failure-preserves-query](se/screenshots/B17-load-failure-preserves-query.png) — `se-final`
- [B18-load-retry-recovered](se/screenshots/B18-load-retry-recovered.png) — `se-final`
- [B19-invalid-room-returnable](se/screenshots/B19-invalid-room-returnable.png) — `se-final`
- [C01-home-top](se/screenshots/C01-home-top.png) — `se-visual-final`
- [C02-home-room](se/screenshots/C02-home-room.png) — `se-visual-final`
- [C03-home-group](se/screenshots/C03-home-group.png) — `se-visual-final`
- [C04-room-info](se/screenshots/C04-room-info.png) — `se-visual-final`
- [C05-search-input-keyboard](se/screenshots/C05-search-input-keyboard.png) — `se-visual-final`
- [C06-search-result](se/screenshots/C06-search-result.png) — `se-visual-final`
- [C07-search-no-result](se/screenshots/C07-search-no-result.png) — `se-visual-final`
- [C08-thai-group](se/screenshots/C08-thai-group.png) — `se-visual-final`
- [C09-thai-results](se/screenshots/C09-thai-results.png) — `se-visual-final`
- [C10-thai-room](se/screenshots/C10-thai-room.png) — `se-visual-final`
- [M01-home-cards](se/screenshots/M01-home-cards.png) — `se-final`
- [M02-following-empty](se/screenshots/M02-following-empty.png) — `se-final`
- [M03-text-detail](se/screenshots/M03-text-detail.png) — `se-final`
- [M04-plaza-shared-like](se/screenshots/M04-plaza-shared-like.png) — `se-final`
- [M05-reply-keyboard](se/screenshots/M05-reply-keyboard.png) — `se-final`
- [M06-draft-cold-restored](se/screenshots/M06-draft-cold-restored.png) — `se-final`
- [M07-reply-write-failed](se/screenshots/M07-reply-write-failed.png) — `se-final`
- [M08-reply-retry-saved](se/screenshots/M08-reply-retry-saved.png) — `se-final`
- [M09-image-detail](se/screenshots/M09-image-detail.png) — `se-final`
- [M10-image-viewer](se/screenshots/M10-image-viewer.png) — `se-final`
- [M11-plaza-scroll-return](se/screenshots/M11-plaza-scroll-return.png) — `se-final`
- [M12-poll-unvoted-zero](se/screenshots/M12-poll-unvoted-zero.png) — `se-final`
- [M13-poll-voted](se/screenshots/M13-poll-voted.png) — `se-final`
- [M14-poll-ended-zero](se/screenshots/M14-poll-ended-zero.png) — `se-final`
- [R01-eula-cancel](se/screenshots/R01-eula-cancel.png) — `se-final`
- [R02-missing-account](se/screenshots/R02-missing-account.png) — `se-final`
- [R03-wrong-password](se/screenshots/R03-wrong-password.png) — `se-final`
- [R04-login-cold-restored](se/screenshots/R04-login-cold-restored.png) — `se-final`
- [native-keyboard](se/screenshots/native-keyboard.png) — `se-visual-final`

## Pro Max

- [B01-home-room-native-cards](max/screenshots/B01-home-room-native-cards.png) — `max-visual-final`
- [B02-room-basic-info](max/screenshots/B02-room-basic-info.png) — `max-visual-final`
- [B03-home-group-native-cards](max/screenshots/B03-home-group-native-cards.png) — `max-visual-final`
- [B04-search-initial-keyboard](max/screenshots/B04-search-initial-keyboard.png) — `max-visual-final`
- [B05-search-recommended-results](max/screenshots/B05-search-recommended-results.png) — `max-visual-final`
- [B06-room-cold-restored](max/screenshots/B06-room-cold-restored.png) — `max-visual-final`
- [B07-search-return-restored](max/screenshots/B07-search-return-restored.png) — `max-visual-final`
- [B08-case-and-trim-match](max/screenshots/B08-case-and-trim-match.png) — `max-visual-final`
- [B09-search-no-result](max/screenshots/B09-search-no-result.png) — `max-visual-final`
- [B10-search-group-same-directory](max/screenshots/B10-search-group-same-directory.png) — `max-visual-final`
- [B11-origin-specific-search-restored](max/screenshots/B11-origin-specific-search-restored.png) — `max-visual-final`
- [B12-thai-home-long-group](max/screenshots/B12-thai-home-long-group.png) — `max-verified`
- [B13-thai-topic-match](max/screenshots/B13-thai-topic-match.png) — `max-verified`
- [B14-thai-room-info](max/screenshots/B14-thai-room-info.png) — `max-verified`
- [B15-account-b-isolated](max/screenshots/B15-account-b-isolated.png) — `max-verified`
- [B16-account-a-preserved](max/screenshots/B16-account-a-preserved.png) — `max-verified`
- [B17-load-failure-preserves-query](max/screenshots/B17-load-failure-preserves-query.png) — `max-verified`
- [B18-load-retry-recovered](max/screenshots/B18-load-retry-recovered.png) — `max-verified`
- [B19-invalid-room-returnable](max/screenshots/B19-invalid-room-returnable.png) — `max-verified`
- [C01-home-top](max/screenshots/C01-home-top.png) — `max-visual-final`
- [C02-home-room](max/screenshots/C02-home-room.png) — `max-visual-final`
- [C03-home-group](max/screenshots/C03-home-group.png) — `max-visual-final`
- [C04-room-info](max/screenshots/C04-room-info.png) — `max-visual-final`
- [C05-search-input-keyboard](max/screenshots/C05-search-input-keyboard.png) — `max-visual-final`
- [C06-search-result](max/screenshots/C06-search-result.png) — `max-visual-final`
- [C07-search-no-result](max/screenshots/C07-search-no-result.png) — `max-visual-final`
- [C08-thai-group](max/screenshots/C08-thai-group.png) — `max-visual-final`
- [C09-thai-results](max/screenshots/C09-thai-results.png) — `max-visual-final`
- [C10-thai-room](max/screenshots/C10-thai-room.png) — `max-visual-final`
- [M01-home-cards](max/screenshots/M01-home-cards.png) — `max-verified`
- [M02-following-empty](max/screenshots/M02-following-empty.png) — `max-verified`
- [M03-text-detail](max/screenshots/M03-text-detail.png) — `max-verified`
- [M04-plaza-shared-like](max/screenshots/M04-plaza-shared-like.png) — `max-verified`
- [M05-reply-keyboard](max/screenshots/M05-reply-keyboard.png) — `max-verified`
- [M06-draft-cold-restored](max/screenshots/M06-draft-cold-restored.png) — `max-verified`
- [M07-reply-write-failed](max/screenshots/M07-reply-write-failed.png) — `max-verified`
- [M08-reply-retry-saved](max/screenshots/M08-reply-retry-saved.png) — `max-verified`
- [M09-image-detail](max/screenshots/M09-image-detail.png) — `max-verified`
- [M10-image-viewer](max/screenshots/M10-image-viewer.png) — `max-verified`
- [M11-plaza-scroll-return](max/screenshots/M11-plaza-scroll-return.png) — `max-verified`
- [M12-poll-unvoted-zero](max/screenshots/M12-poll-unvoted-zero.png) — `max-verified`
- [M13-poll-voted](max/screenshots/M13-poll-voted.png) — `max-verified`
- [M14-poll-ended-zero](max/screenshots/M14-poll-ended-zero.png) — `max-verified`
- [R01-eula-cancel](max/screenshots/R01-eula-cancel.png) — `max-verified`
- [R02-missing-account](max/screenshots/R02-missing-account.png) — `max-verified`
- [R03-wrong-password](max/screenshots/R03-wrong-password.png) — `max-verified`
- [R04-login-cold-restored](max/screenshots/R04-login-cold-restored.png) — `max-verified`
- [native-keyboard](max/screenshots/native-keyboard.png) — `max-visual-final`


## 可比尺寸对照

- [L45 结果卡：原稿 / SE / Pro Max](comparisons/L45-search-results.png)
- [L44 空结果：原稿 / SE / Pro Max](comparisons/L44-no-results.png)
- [L46 输入及键盘：原稿 / SE / Pro Max](comparisons/L46-input-keyboard.png)

保留原生逻辑宽度 375 / 375 / 440pt，按各自 SafeArea 顶部对齐；查询词、成员数与系统键盘来自真实状态。不得据此计算整页还原百分比。
