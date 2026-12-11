# 本批视觉回归证据

本批修改原生交易安全依赖，没有新增或调整产品页面。付款按钮仍禁用；以下截图不能作为购买成功、系统付款 sheet 或物理触摸通过的证据。

- [430×932 EN 实际 WKWebView](max17-wallet-en-actual-wk.png)
- [430×932 TH 实际 WKWebView](max17-wallet-th-actual-wk.png)
- [375×667 EN 实际 WKWebView](se-wallet-en-actual-wk.png)
- [375×667 TH 实际 WKWebView](se-wallet-th-actual-wk.png)
- `wallet-regression/`：320/375/390/430 CSS 宽度英泰浏览器回归，包含七商品滚动展示；是 Web 布局证据，不冒称这些宽度均为独立 iPhone 实机。
- `native-max17/wallet-wk/`：原始 XCTest 附件与实际 SDK displayPrice、同一 Bridge、临时受保护存储及合成像素证明。

实际 WK 截图为 1290×2796 像素，对应 430×932 逻辑尺寸。泰语标题、七档商品、原金币素材、禁用 Continue、底部安全区可见，没有新增横向溢出。页面内容与本批前相同，沿用 L23 版本3已取得的原图/回退/本地切图。用户暂不登录蓝湖，完整 DDS、字体版本与渐变参数缺口仍保留，不能声称精确视觉全部通过。

SE 最终运行附件在 `native-se/final-wallet-wk/`，小屏需要正常滚动浏览七档，不通过压缩字体或删除商品适配。本批没有输入框或键盘策略改动，不重报既有 Max 冷启动键盘/标题问题已解决。
