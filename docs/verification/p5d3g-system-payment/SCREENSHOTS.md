# 系统付款与最终钱包

原始XCUIScreen截图，SE750×1334像素/375×667pt，Max1290×2796像素/430×932pt。51张含失败/中间版本，完整索引与时间戳见screenshot-index.json和各用例manifest。

- [SE真实系统购买窗](screenshots/se/v5/buy/D3G-native-payment-before-buy.png)、[Max真实系统购买窗](screenshots/max17/v7/buy/D3G-native-payment-before-buy.png)：Xcode、500 Coins、$0.99及不实际扣费说明。
- [SE原生成功OK](screenshots/se/v5/buy/D3G-native-success-acknowledgement-required.png)、[Max原生成功OK](screenshots/max17/v7/buy/D3G-native-success-acknowledgement-required.png)：必须明确确认，不把后方余额可读取当作弹层已关闭。
- [SE最终1000且无遮挡](screenshots/se/v5/buy/D3G-native-buy-cold-final-no-repurchase.png)、[Max最终1000且无遮挡](screenshots/max17/v7/buy/D3G-native-buy-cold-final-no-repurchase.png)：已有v4明确购买500，本次再明确购买500；进程重启没有第三次加币。未选择商品时Continue禁用为预期。
- [SE系统取消冷恢复](screenshots/se/v5/cancel/D3G-native-cancel-final-no-credit.png)、[Max系统取消冷恢复](screenshots/max17/v7/cancel/D3G-native-cancel-final-no-credit.png)：保留购买前余额，没有加币。
- [宿主已结束但系统窗仍在](screenshots/se/v2/D3G-previous-host-ended-sheet-still-visible.png)、[A未决请求保留](screenshots/se/v2/D3G-original-qa-account-after-interrupted-dialog.png)：不能当作最终取消或购买成功。
- [Max v4被成功提示遮挡的旧图](screenshots/max17/v4/D3G-native-buy-cold-final-no-repurchase.png)不作最终钱包视觉通过证据；[Max v6只读就绪诊断](screenshots/max17/v6/diagnostic/D3G-diagnostic-selected-pack-no-new-intent.png)不作真实付款或已解释间歇原因的证据。

蓝湖比较使用[缓存L23版本3](../p5d3e-wallet-purchase/design/L23-current-original.png)。钱包原素材与布局未改，7档为用户配置；Apple系统付款UI不按蓝湖重画。DDS/字体/渐变、其他设备/语言SDK矩阵继续保留。
