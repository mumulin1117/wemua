# 最终截图与状态边界

最终产品UI来自专用iOS17.5 SE（375×667，2x）与ProMax（430×932，3x）的实际WK/UIKit合成。系统StoreKit对话框关闭，操作为DOM驱动；不冒称真实手指触摸、付款sheet或杀进程。

- [SE 泰语确认](pixel-se-review-th.png) / [Max 英语确认](pixel-max17-review-en.png)
- [SE 英语到账](pixel-se-credited-en.png) / [Max 泰语到账](pixel-max17-credited-th.png)
- [SE 写入失败未知状态](pixel-se-unknown-en-before-retry.png) / [恢复到账且按钮可用](pixel-se-recovered-en.png)
- [Max 写入失败恢复](pixel-max17-recovered-en.png)
- [SE 待批准](pixel-se-pending-th.png) / [重建NativeStore与WK后仍待批准](pixel-se-pending-recreated-wk-th.png)
- [SE 系统取消](pixel-se-cancelled-en.png) / [Max 系统取消](pixel-max17-cancelled-en.png)
- `web/`：英泰320/375/390/430确认、夹具到账及交互截图，文件明确标记browser-driver，不作实际SDK证据。
- `native-*/pixel-*`：最终四项实际SDK用例的原始附件/清单；`actual-compositor-gates.json`含14个当前控件位置的实际UIKit像素门槛。

编译、交互、视觉分开：生产与原生构建通过；业务/SDK结果按README范围通过；上述画面核对原金币、本地字体、间距、紫色主按钮、安全区、滚动和选中/禁用状态。L23版本3原图SHA与此前相同，位于design；新确认/未知等为缺少专门原稿的必要状态延伸。

`previous-core-*`、未带pixel前缀图片及`native-*/idle-*`保留早期版本。DOM已idle时UIKit仍可能是一帧之前的Checking画面；这些不作最终完成态截图。最终门槛要求实际可用控件亮色文字，不以金色金币已出现或DOM断言替代。

没有修改全局输入/键盘规则。完整DDS、字体版本/根渐变、旧标题/软件键盘/启动、实体/最低系统、实际触摸/Reduce Motion/冷进程及正式付款门槛不因本批关闭。
