# 蓝湖参照与实际截图

用户暂不登录蓝湖；本批复看已缓存原图，不声称取得新的完整Schema或独立素材。截图必须区分实际系统触摸、测试录音器集成及Web夹具，不能互相代替。

## 设计参照

- [L53房间入口](../../p4a-room-chat/design/L53.png)、[L74房间状态](../../p4a-room-chat/design/L74.png)：房间结构、麦克风入口及消息容器。
- [L77录音初始](../../p3c-voice/L77.png)、[L78录音中](../../p3c-voice/L78.png)、[L69暂停](../../p3c-voice/L69.png)、[L79试听](../../p3c-voice/L79.png)：共享录音器；不能按旧文件名把L78/L79当发布页面。
- [L59语音卡](../../p3c-voice/L59.png)：共用VoiceNote视觉基础。群聊确认/继续及气泡没有独立精确Schema，必要状态复用现有规范，不宣称像素级蓝湖验收完成。

## 375×812可比状态（WebKit夹具）

- [初始](web/375-en-idle.png)、[录音](web/375-en-recording.png)、[试听](web/375-en-preview.png)、[发送后](web/375-en-sent.png)。同目录含320/375/390/430×EN/TH各状态。
- [SE高度泰语拒绝反馈](web/375x667-th-refusal-visible.png)：仅Web夹具；验证反馈在内部滚动区可见，不替代真实系统拒绝。
- 原图375×812与Web375×812只比较相同状态、内容区和本地素材。Web无真实系统状态栏；不要把状态栏差异计作页面还原完成或缺陷。
- 本批preview为实际测试变声已开启、1秒AAC，L79示例为开关关闭、24秒；计时文字与开关状态属于不同业务输入，不能声称同状态逐像素一致。两者均为试听容器，录音圆钮/卡片/底部按钮的纵向锚点与本地素材可比较；精确字体字重和渐变参数仍不关闭。

## 实际NativeStore、Bridge、DSP与HTMLAudio（测试录音器输入）

SE与Max分别保存`se-RV01…RV07`、`max-RV01…RV07`：

1. RV01初始录音器。
2. RV02采集中：输入来自测试录音器AAC，不是实际讲话。
3. RV03真实原生DSP处理后试听；HTMLAudio播放断言实际执行，截图本身不证明听感。
4. RV04明确加入/发送确认，保存前不造消息。
5. RV05保存后真实消息气泡，公开字段仅所选音频。
6. RV06消息页真实voice摘要。
7. RV07泰语语音气泡。

对应`se/max-product-real-platform.json`和平台summary；这些使用临时Store与WKWebView，截图不含宿主完整系统栏，也不代表真实指针触摸。候选通过新文档reload恢复；真正kill/relaunch由下面系统触摸另证。

## 实际系统权限拒绝与冷恢复（完整App触摸）

SE 375×667与Pro Max 440×956，全屏PNG分别以`se-`、`max-`开头。Pro Max不是430宽，430由Web矩阵覆盖，不能混报。

- RUI01-recorder-idle-EN/TH：正常App录音入口、英泰、安全区。
- RUI02-real-system-microphone-prompt：真实iOS麦克风授权弹窗，实际触摸拒绝。
- RUI03-real-refusal-actionable-EN/TH：真实拒绝提示、Retry与主操作；最终版新增错误几何断言。SE内部滚动后顶部文案可滚回，没有删组件。
- RUI04-cold-private-operation-kept-EN/TH：保留后真实terminate/launch，再进入同房间继续。
- RUI05-explicit-discard-no-message-EN/TH：明确丢弃，未加入、未发送；完成退出登录、恢复EN。

该专项实际开启系统Reduce Motion并在结束后恢复。本机无可用输入设备，不把拒绝链路和测试录音器正向链路合并成“真实系统采集通过”。

## 修正前后与仍有差异

此前SE图片`se-RUI03-real-refusal-actionable-TH.png`虽AX断言通过，人工查看发现错误在折叠区之外；旧图保存于`before-error-reveal/`。最终同状态截图中错误与Retry在导航和主按钮之间，组件都保留。几何检查与实际图共同支持本次修正。

尚缺精确字体版本、完整Schema、渐变/阴影、L69灰麦克风独立切图及群聊专用状态标注；TH必要文案适配沿既有规范。录音波形是现有本地波形按真实level调opacity，不宣称与原运动参数一致。完整软件键盘/泰文IME、运行中系统偏好变化、真实麦克风/中断/60秒及实体机另验。
