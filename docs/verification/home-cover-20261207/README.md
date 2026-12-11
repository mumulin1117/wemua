# 2026-12-07 首页动态封面与双行标题

## 按用户指定的规格调整

For you / Following 使用同一 MomentCard 首页预览分支：

- 封面距卡片左、右、顶部各 **8 CSS px**。
- 封面固定高度 **162px**，圆角 **15px**，保留现有真实本地素材和 contain 比例，不拉伸角色。
- 原作者名保留为封面叠加标签，位置仍在卡片左上8px处，不再在普通文档流中把封面往下推。
- 底部标题最多两行，保留原字体、18px行高、文字背景与外层内边距；用无内边距的内层做两行裁切和36px最大高度，避免旧的带padding裁切露出第三行。
- 外卡片15px圆角、现有背景素材、稳定postID、分类筛选及导航逻辑保持。没有改动广场/详情的非首页卡片布局或业务数据。

## 修改文件

- `h5/src/components/MomentCard.vue`：首页封面容器、作者叠加与标题内层。
- `h5/src/styles/main.css`：封面162/15、作者定位、标题最多两行。
- `h5/tests/home-feed.spec.ts`：扩展原有真实分类测试，直接测量For you和Following的渲染边界。
- `docs/WEMUA_H5_MIGRATION_PLAN.md`：记录本次指定规格。
- 本目录：Web与实际WKWebView截图、结果及只用于临时QA工程的测试源；生产产物已同步iOS H5。

## Web 验证

**17/17通过，零跳过**：原首页分类9项与入口导航8项。英泰分别检查320/375/390/430宽度，在For you与有真实关注关系的Following中分别测量：

- 封面与卡片实际DOM矩形左/右/顶部差均为8。
- 封面和图片元素高度均为162，封面圆角15px，图片保持contain。
- 长正文标题实际高度不超过36，内容滚动高度大于显示高度，二行裁切有效，没有页面水平溢出。
- 原关注筛选、取消关注后空态、For you恢复、分类保存失败重试及Circle/Mind Test入口继续通过。

结果为 `web-results.json`；每种语言/宽度分别有For you与Following截图，位于 `web/`。测试只使用既有浏览器原生边界夹具，不修改实际账号。

```sh
cd /Users/linqian/Documents/wemua/h5
npx playwright test tests/home-feed.spec.ts tests/entry-navigation.spec.ts --output=/private/tmp/wemua-home-cover-web-new
```

## 构建与实际 WKWebView 范围

- 生产构建、Vue/TypeScript、英泰文案及本地资源校验通过，332个清单产物；保留原主JS大于500kB提示。
- `sync:ios`通过，无原生Swift、Bridge、schema或业务服务变化。
- 仅使用专用SE3/iOS17.5（375）与15 Pro Max/iOS17.5（430）、隔离包 `com.lisBuatoia.WemuaP7Auth20261201`，不覆盖原App、不用实体机、不清数据。
- `qa/P7JourneyTests.swift` 英泰实际切换首页For you，查看已有短标题卡片，横向滑动到已有演示内容查看双行标题；确认横向触摸没有误入详情。实际QA无关注，Following仍为真实空态，再切回For you；非空Following的几何由上述Web真实关系夹具验证，不制造实际关注数据。
- 仅查看、滑动及切页面，结束恢复原英语偏好，不创建帖子、加入房间、修改关注或财务数据。

双机各 **1/1通过，零跳过**，均含英泰查看与实际横向滑动。SE为Release构建并测试，Pro Max复用同一产物；日志为 `ios-se.log`、`ios-pro-max.log`，结果包为 `/private/tmp/wemua-home-cover-se.xcresult`、`/private/tmp/wemua-home-cover-max.xcresult`。

共8张独立系统截图，稳定名称副本不重复计数：

- SE：[英文封面](se/en-for-you-cover.png)、[英文长标题](se/en-long-title-cover.png)、[泰文封面](se/th-for-you-cover.png)、[泰文长标题](se/th-long-title-cover.png)。
- Pro Max：[英文封面](pro-max/en-for-you-cover.png)、[英文长标题](pro-max/en-long-title-cover.png)、[泰文封面](pro-max/th-for-you-cover.png)、[泰文长标题](pro-max/th-long-title-cover.png)。

人工查看SE英文与Pro Max泰文横向滑动后的截图：封面/作者叠加关系正常，现有角色比例保持，底部标题最多两行，未露出第三行；触摸滑动仍留在首页。精确三边距/高度/圆角由上述实际Web渲染测量提供，系统截图用于实际WKWebView状态与视觉核对，不把截图像素估算冒充原始设计标注。

`data-audit.json`：双机QA主JSON全部顶层域与本轮开始前一致（`changedRootKeys=[]`），账号、旧帖子、之前的QA投票、关注、每日情绪、发布记录及财务数据保持，语言与导航最终恢复原状态。没有新增测试内容。此结论限本轮两份被操作主JSON的结构值，不扩大为全设备所有文件字节审计。当前H5与iOS产物亦逐文件核对一致。

## 人工复验与限制

1. 首页For you查看卡片：封面三边距8、高162、圆角15。
2. 横向滑动查看长标题，确认最多两行，裁切处没有第三行文字露出。
3. 切到Following，有关注内容时同样应用规格；无关注时保持原空态。
4. 切换泰语重复查看，返回与Tab切换仍正常。

本轮按用户最新明确尺寸修改，没有重新获取完整蓝湖标注，不称全页精确视觉还原。保留当前图片数据来源及背景；没有新增照片封面选择规则。未重新验收键盘、所有二级业务、实体机或iOS17.0/26.5。仅关闭本轮有证据的首页卡片规格项，不关闭完整其他阶段。
