# P6-D 截图索引

[L84原图](design/L84.png)为750×2314，逻辑375×1157；底部TabBar由现有导航提供，系统状态栏/Home Indicator由iOS提供。不能把长稿压成SE首屏或按187.5缩略图布局。

## 最终实际 WK · v6 / 生产v13

每台12张，使用普通隔离QA App，非DOM驱动页面；全部业务样例数据不写原App。

SE375×667/iOS17.5：

- [真实账号、1500既有Coins与0/5](screenshots/se-v6/P6D-english-real-account-empty-collection.png)
- [滚到底部，空态高于TabBar、顶部资料不透入状态栏](screenshots/se-v6/P6D-scrolled-empty-moments-visible.png)
- [真实Following空态](screenshots/se-v6/P6D-english-empty-following.png)、[真实Friends空态](screenshots/se-v6/P6D-english-empty-friends.png)
- [我的动态二级页](screenshots/se-v6/P6D-my-moments-secondary-no-tabbar.png)、[实际进程重启](screenshots/se-v6/P6D-my-moments-real-process-restart.png)
- [泰语个人中心](screenshots/se-v6/P6D-thai-real-account-empty-collection.png)、[泰语名单空态](screenshots/se-v6/P6D-thai-empty-following.png)
- [实际登录A](screenshots/se-v6/P6D-account-A-real-identity.png)、[返回B后实际进程重启](screenshots/se-v6/P6D-account-B-real-process-restart.png)
- 系统Reduce Motion [开启](screenshots/se-v6/P6D-system-reduce-motion-on.png) / [恢复](screenshots/se-v6/P6D-system-reduce-motion-off.png)

Pro Max430×932/iOS17.5：

- [真实账号与真实余额/收藏](screenshots/max17-v6/P6D-english-real-account-empty-collection.png)
- [底部空态与安全区](screenshots/max17-v6/P6D-scrolled-empty-moments-visible.png)
- [Following](screenshots/max17-v6/P6D-english-empty-following.png)、[Friends](screenshots/max17-v6/P6D-english-empty-friends.png)
- [我的动态](screenshots/max17-v6/P6D-my-moments-secondary-no-tabbar.png)、[进程恢复](screenshots/max17-v6/P6D-my-moments-real-process-restart.png)
- [泰语Me](screenshots/max17-v6/P6D-thai-real-account-empty-collection.png)、[泰语空名单](screenshots/max17-v6/P6D-thai-empty-following.png)
- [A账号](screenshots/max17-v6/P6D-account-A-real-identity.png)、[B账号冷恢复](screenshots/max17-v6/P6D-account-B-real-process-restart.png)
- Reduce Motion [开启](screenshots/max17-v6/P6D-system-reduce-motion-on.png) / [恢复](screenshots/max17-v6/P6D-system-reduce-motion-off.png)

## Web 四宽及原标注比较

[最终Web](web-final-v13)包含320/375/390/430的英泰已收藏夹具、375真实空态、320长泰语与滚动安全区像素状态。375有收藏夹具保持原图主要布局尺寸：标题/余额/头像/统计/三列收藏/本人动态；只有此测试夹具拥有三个抽得角色，用来验证Use和版式。它不是实际QA账号资产，不宣称生产用户已获得角色。

- [375英文、有真实夹具数据](web-final-v13/375-en-owned.png)
- [375泰语](web-final-v13/375-th-owned.png)
- [320长泰语](web-final-v13/320-th-long.png)
- [320滚动后的状态栏安全区](web-final-v13/320-en-scrolled-safe-area.png)
- [空收藏](web-final-v13/375-en-empty.png)

相关反馈/通知/资料/抽卡回归分别在同级`*-final-v13`目录。浏览器没有真实iOS键盘/系统状态栏，不能替代上面的实际设备图；本批没有输入框，不据此关闭其他页面键盘问题。

## 保留的中间证据

- [v4 SE](screenshots/se-v4)、[v4 Max](screenshots/max17-v4)：最后图片恢复时机修正前，双机各1/1；不算最终v13通过。
- [v5 SE底部图](screenshots/se-v5/P6D-scrolled-empty-moments-visible.png)曾显示资料滚入系统状态栏。原图保留，不能因为用例绿色就称视觉通过；v13补Safe Area固定背景，最终v6重新操作核对。
- `web-v1-failure/web-v5-failure/web-v7-failure/web-v8-failure/web-v9-failure/web-verified-failure/web-final-current-failure`保存不同测试版本的trace/错误上下文，原日志与每轮结果分开保留。
- 原App的`original`目录只证明安装普通Release、原路由启动及资源审计；不是用原账号操作反馈或Me。

完整DDS、精确根渐变/部分圆角/字体版本及专用隐藏圆头像仍缺。原稿示例正文/统计/收藏不代替账号真实数据；有意的平台伸缩、长文换行和必要空态与已知素材参数缺口分别记录，不宣称完整L84逐像素通过。
