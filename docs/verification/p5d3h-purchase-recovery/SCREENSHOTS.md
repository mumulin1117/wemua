# 真实I/O与进程恢复截图

当前两台各6张系统截图，共12张，索引/时间在screenshot-index.json。SE375×667逻辑尺寸/750×1334像素，Max430×932/1290×2796。英文SE与泰文Max，未用整页蓝湖图覆盖页面。

- [SE拒写前系统付款窗](screenshots/se/D3H-real-write-denial-system-sheet-ready.png)、[Max同状态](screenshots/max17/D3H-real-write-denial-system-sheet-ready.png)：当时唯一新claim已保存，尚未系统购买。
- [SE付款成功但拒写/1000不变](screenshots/se/D3H-actual-sdk-purchased-protected-write-denied.png)、[Max泰文同状态](screenshots/max17/D3H-actual-sdk-purchased-protected-write-denied.png)：新未决说明、检查入口、禁止重买；SDK已purchased，原文件SHA和余额不变。不能把系统付款成功当作Coins已保存。
- [SE实际进程恢复交付](screenshots/se/D3H-unfinished-delivered-after-actual-process-restart.png)、[Max泰文交付](screenshots/max17/D3H-unfinished-delivered-after-actual-process-restart.png)：恢复权限后通过原交付路径保存500。
- [SE最终1500](screenshots/se/D3H-real-write-denial-final-no-repurchase.png)、[Max最终1500](screenshots/max17/D3H-real-write-denial-final-no-repurchase.png)：再次重启不新增第二笔SDK购买/信用。未重新选包时Continue禁用是预期，返回可操作。

Xcode成功OK已实际确认并消失；图片结合io-*/events.json的errno13、0400/0500、相同SHA、无运行宿主、0644/0755恢复顺序及最终财务审计判断。Web四宽英泰补充在web-final。

参照[缓存L23](../p5d3e-wallet-purchase/design/L23-current-original.png)按SafeArea差异与控件逻辑尺寸比较，原金币/字体/颜色/布局未改；必要未决状态无独立稿，DDS/字体版本/精确渐变仍有缺口。键盘、其他设备与真实资金未由此完成。
